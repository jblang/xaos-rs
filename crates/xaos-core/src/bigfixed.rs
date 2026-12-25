// SPDX-License-Identifier: GPL-2.0-or-later
//
// xaos-rs — real-time interactive fractal zoomer
// Copyright (C) 2026 J.B. Langston
//
// This program is free software; you can redistribute it and/or modify
// it under the terms of the GNU General Public License as published by
// the Free Software Foundation; either version 2 of the License, or
// (at your option) any later version.
//
// This program is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
// GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License
// along with this program; if not, see <https://www.gnu.org/licenses/>.

//! Pure-Rust arbitrary-precision signed fixed-point arithmetic tailored for Mandelbrot
//! coordinates and perturbation reference orbits (values bounded by `|x| < 2^63`).
//!
//! Layout: little-endian `limbs` where `limbs[0..frac_limbs]` store fractional bits
//! and `limbs[frac_limbs]` stores the integer magnitude limb. Value is:
//! `(-1)^neg * sum_{k=0}^{frac_limbs} limbs[k] * 2^(64 * (k - frac_limbs))`.

use core::cmp::Ordering;

/// Maximum number of fractional limbs supported on the stack during multiplication
/// (20 fractional + 1 integer = 21 limbs -> 42 product limbs; scratch buffer has 48).
pub const MAX_FRAC_LIMBS: usize = 20;

/// Signed arbitrary-precision fixed-point number with a single 64-bit integer limb.
#[derive(Clone, Debug)]
pub struct BigFixed {
    neg: bool,
    limbs: Vec<u64>,
}

impl BigFixed {
    /// Returns the number of fractional 64-bit limbs.
    #[inline(always)]
    pub fn frac_limbs(&self) -> usize {
        self.limbs.len() - 1
    }

    /// Zero-allocation exact zero test across all limbs.
    #[inline(always)]
    pub fn is_zero(&self) -> bool {
        self.limbs.iter().all(|&w| w == 0)
    }

    /// How many bits the part before the binary point needs.
    #[inline(always)]
    pub fn integer_bits(&self) -> u32 {
        self.limbs.last().map_or(0, |w| 64 - w.leading_zeros())
    }

    /// Copies `other`, without allocating if the precision matches.
    #[inline(always)]
    pub fn copy_from(&mut self, other: &Self) {
        other.abs_into(self);
        self.neg = other.neg;
        self.normalize_sign();
    }

    /// Sets the value to zero and keeps the precision.
    #[inline(always)]
    pub fn set_zero(&mut self) {
        self.neg = false;
        self.limbs.fill(0);
    }

    /// Exact numerical equality across possibly different fractional precisions
    /// (treating `+0` and `-0` as equal).
    pub fn exact_eq(&self, other: &Self) -> bool {
        let a_zero = self.limbs.iter().all(|&w| w == 0);
        let b_zero = other.limbs.iter().all(|&w| w == 0);
        if a_zero && b_zero {
            return true;
        }
        if a_zero || b_zero || self.neg != other.neg {
            return false;
        }
        let af = self.frac_limbs();
        let bf = other.frac_limbs();
        if self.limbs[af] != other.limbs[bf] {
            return false;
        }
        let max_f = af.max(bf);
        for k in 0..max_f {
            let aw = if k < af { self.limbs[af - 1 - k] } else { 0 };
            let bw = if k < bf { other.limbs[bf - 1 - k] } else { 0 };
            if aw != bw {
                return false;
            }
        }
        true
    }

    /// Creates zero with `frac_limbs` fractional limbs (clamped to `2..=MAX_FRAC_LIMBS`).
    pub fn zero(frac_limbs: usize) -> Self {
        let f = frac_limbs.clamp(2, MAX_FRAC_LIMBS);
        Self {
            neg: false,
            limbs: vec![0; f + 1],
        }
    }

    /// Computes the number of fractional 64-bit limbs needed to accurately represent
    /// viewport coordinates with complex span `span`, including >= 128 guard bits.
    pub fn required_frac_limbs(span: f64) -> usize {
        if !(span.is_finite() && span > 0.0) {
            return 3;
        }
        let depth_bits = (-span.log2()).max(0.0) as usize;
        ((depth_bits + 128).div_ceil(64)).clamp(3, MAX_FRAC_LIMBS)
    }

    /// Recommended number of fractional decimal digits to preserve full precision for `span`.
    pub fn decimal_digits_for_span(span: f64) -> usize {
        if !(span.is_finite() && span > 0.0) {
            return 18;
        }
        ((-span.log10()).ceil().max(0.0) as usize + 8).clamp(16, 385)
    }

    /// Estimates the fractional 64-bit limbs required to represent a decimal string accurately.
    pub fn required_frac_limbs_for_decimal(s: &str) -> usize {
        let s = s.trim();
        let mant = s.split(['e', 'E']).next().unwrap_or(s);
        let exp: i64 = s
            .split(['e', 'E'])
            .nth(1)
            .and_then(|e| e.trim().parse().ok())
            .unwrap_or(0);
        let frac_digits = mant
            .split_once('.')
            .map(|(_, f)| f.trim_end_matches('0').len())
            .unwrap_or(0) as i64;
        let needed_dec = frac_digits.saturating_sub(exp).clamp(0, 1024) as usize;
        // add 128 guard bits
        let bits = (needed_dec as f64 * core::f64::consts::LOG2_10).ceil() as usize + 128;
        bits.div_ceil(64).clamp(3, MAX_FRAC_LIMBS)
    }

    /// Formats this value as an exact-rounded decimal string with up to `decimal_places`
    /// fractional digits (trailing fractional zeros trimmed).
    pub fn to_decimal_string(&self, decimal_places: usize) -> String {
        if self.limbs.iter().all(|&w| w == 0) {
            return "0".to_string();
        }

        const BASE: u128 = 1_000_000_000;
        let f = self.frac_limbs();
        let mut int_part: u128 = self.limbs[f] as u128;

        let mut frac = self.limbs[..f].to_vec();
        let need_digits = decimal_places.saturating_add(1);
        let mut digits = Vec::with_capacity(need_digits + 9);
        while digits.len() < need_digits {
            if frac.iter().all(|&w| w == 0) {
                break;
            }
            let mut carry = 0u128;
            for limb in &mut frac {
                let prod = (*limb as u128) * BASE + carry;
                *limb = prod as u64;
                carry = prod >> 64;
            }
            let block = carry as u32;
            let mut buf = [b'0'; 9];
            let mut v = block;
            for slot in buf.iter_mut().rev() {
                *slot = b'0' + (v % 10) as u8;
                v /= 10;
            }
            digits.extend_from_slice(&buf);
        }

        let round_up = digits.get(decimal_places).is_some_and(|&d| d >= b'5');
        digits.truncate(decimal_places);

        if round_up {
            let mut carry = true;
            for d in digits.iter_mut().rev() {
                if !carry {
                    break;
                }
                if *d == b'9' {
                    *d = b'0';
                } else {
                    *d += 1;
                    carry = false;
                }
            }
            if carry {
                int_part += 1;
            }
        }

        while digits.last() == Some(&b'0') {
            digits.pop();
        }

        let mut out = String::with_capacity(2 + 20 + digits.len() + 1);
        if self.neg && (int_part != 0 || !digits.is_empty()) {
            out.push('-');
        }
        out.push_str(&int_part.to_string());
        if !digits.is_empty() {
            out.push('.');
            out.push_str(core::str::from_utf8(&digits).unwrap());
        }
        out
    }

    /// Parses a signed decimal string (supporting optional fractional part and scientific
    /// notation such as `-7.436e-1` or `2.5e-50`) into a `BigFixed` with `frac_limbs`.
    pub fn from_decimal_str(s: &str, frac_limbs: usize) -> Result<Self, String> {
        let trimmed = s.trim();
        if trimmed.is_empty() {
            return Err("empty coordinate".to_string());
        }

        let (neg, unsigned) = if let Some(rest) = trimmed.strip_prefix('-') {
            (true, rest)
        } else if let Some(rest) = trimmed.strip_prefix('+') {
            (false, rest)
        } else {
            (false, trimmed)
        };

        if unsigned.is_empty() {
            return Err(format!("invalid coordinate '{trimmed}'"));
        }

        let (mantissa, exp): (&str, i64) = if let Some(pos) = unsigned.find(['e', 'E']) {
            let exp_str = &unsigned[pos + 1..];
            let parsed_exp: i64 = exp_str
                .parse()
                .map_err(|_| format!("invalid exponent in '{trimmed}'"))?;
            (&unsigned[..pos], parsed_exp)
        } else {
            (unsigned, 0)
        };

        let (int_str, frac_str) = if let Some(pos) = mantissa.find('.') {
            let rest = &mantissa[pos + 1..];
            if rest.contains('.') {
                return Err(format!("multiple decimal points in '{trimmed}'"));
            }
            (&mantissa[..pos], rest)
        } else {
            (mantissa, "")
        };

        if (int_str.is_empty() && frac_str.is_empty())
            || !int_str.bytes().all(|b| b.is_ascii_digit())
            || !frac_str.bytes().all(|b| b.is_ascii_digit())
        {
            return Err(format!("invalid decimal number '{trimmed}'"));
        }

        let mut all_digits = Vec::with_capacity(int_str.len() + frac_str.len());
        all_digits.extend_from_slice(int_str.as_bytes());
        all_digits.extend_from_slice(frac_str.as_bytes());

        // Decimal point position measured from the start of `all_digits`.
        let mut point_pos = (int_str.len() as i64)
            .checked_add(exp)
            .ok_or_else(|| format!("exponent overflow in '{trimmed}'"))?;

        let first_nz = match all_digits.iter().position(|&b| b != b'0') {
            Some(i) => i,
            None => return Ok(Self::zero(frac_limbs)),
        };
        point_pos = point_pos
            .checked_sub(first_nz as i64)
            .ok_or_else(|| format!("exponent underflow in '{trimmed}'"))?;
        let sig = &all_digits[first_nz..];

        let f = frac_limbs.clamp(2, MAX_FRAC_LIMBS);
        let mut result = Self::zero(f);
        result.neg = neg;

        if point_pos > 20 {
            return Err(format!("value '{trimmed}' exceeds BigFixed integer range"));
        }

        let mut int_val: u64 = 0;
        let frac_leading_zeros: usize;
        let frac_sig: &[u8];

        if point_pos > 0 {
            let int_len = point_pos as usize;
            let take = int_len.min(sig.len());
            for &b in &sig[..take] {
                int_val = int_val
                    .checked_mul(10)
                    .and_then(|v| v.checked_add((b - b'0') as u64))
                    .ok_or_else(|| format!("value '{trimmed}' exceeds BigFixed integer range"))?;
            }
            for _ in take..int_len {
                int_val = int_val
                    .checked_mul(10)
                    .ok_or_else(|| format!("value '{trimmed}' exceeds BigFixed integer range"))?;
            }
            frac_leading_zeros = 0;
            frac_sig = &sig[take..];
        } else {
            let z = point_pos.unsigned_abs() as usize;
            frac_leading_zeros = z;
            frac_sig = sig;
        }

        result.limbs[f] = int_val;

        // Pack fractional decimal digits into big-endian base-10^9 chunks.
        let max_frac_digits = f * 20 + 20;
        if frac_leading_zeros < max_frac_digits && !frac_sig.is_empty() {
            let take_sig = frac_sig
                .len()
                .min(max_frac_digits.saturating_sub(frac_leading_zeros));
            let total_digits = frac_leading_zeros + take_sig;
            let padded_len = total_digits.div_ceil(9) * 9;
            let mut dec_buf = vec![0u8; padded_len];
            for (i, &b) in frac_sig[..take_sig].iter().enumerate() {
                dec_buf[frac_leading_zeros + i] = b - b'0';
            }

            const BASE: u128 = 1_000_000_000;
            let mut chunks = Vec::with_capacity(padded_len / 9);
            for block in dec_buf.as_chunks::<9>().0 {
                let mut val = 0u32;
                for &d in block {
                    val = val * 10 + d as u32;
                }
                chunks.push(val);
            }

            // Extract 64-bit binary fractional limbs from MSB down to LSB.
            for k in (0..f).rev() {
                let mut carry = 0u128;
                for chunk in chunks.iter_mut().rev() {
                    let t = ((*chunk as u128) << 64) + carry;
                    *chunk = (t % BASE) as u32;
                    carry = t / BASE;
                }
                result.limbs[k] = carry as u64;
            }

            // Half-up rounding of the final residual bit into `limbs[0..=f]`.
            if (chunks[0] as u128) * 2 >= BASE {
                let mut carry = 1u64;
                for limb in &mut result.limbs[..f] {
                    let (v, ov) = limb.overflowing_add(carry);
                    *limb = v;
                    carry = u64::from(ov);
                    if carry == 0 {
                        break;
                    }
                }
                if carry != 0 {
                    result.limbs[f] = result.limbs[f].checked_add(1).ok_or_else(|| {
                        format!("value '{trimmed}' exceeds BigFixed integer range")
                    })?;
                }
            }
        }

        result.normalize_sign();
        Ok(result)
    }

    /// Constructs a `BigFixed` from an `f64`, accurately handling values from `~1e-290`
    /// up to `< 2^63`.
    pub fn from_f64(value: f64, frac_limbs: usize) -> Self {
        let f = frac_limbs.clamp(2, MAX_FRAC_LIMBS);
        let mut result = Self::zero(f);
        if value == 0.0 || !value.is_finite() {
            return result;
        }

        result.neg = value.is_sign_negative();
        let abs = value.abs();

        // Extract exact IEEE-754 significand and base-2 exponent: abs = mant * 2^exp.
        let bits = abs.to_bits();
        let biased_exp = ((bits >> 52) & 0x7ff) as i32;
        let frac = bits & ((1u64 << 52) - 1);

        let (mant, exp2) = if biased_exp == 0 {
            // Subnormal number: value = frac * 2^(-1074).
            (frac, -1074)
        } else {
            // Normal number: value = (2^52 + frac) * 2^(biased_exp - 1023 - 52).
            ((1u64 << 52) | frac, biased_exp - 1075)
        };

        // Bit position of mant's LSB relative to limb[0]'s LSB.
        let lsb_bit_pos = exp2 + (f as i32) * 64;
        if biased_exp >= 1023 + 64 || lsb_bit_pos >= ((f + 1) as i32) * 64 {
            // Saturate all limbs if magnitude exceeds the 64-bit integer limb range.
            result.limbs.fill(u64::MAX);
            return result;
        }

        if lsb_bit_pos >= 0 {
            let limb_idx = (lsb_bit_pos / 64) as usize;
            let bit_shift = (lsb_bit_pos % 64) as u32;
            result.limbs[limb_idx] |= mant << bit_shift;
            if bit_shift > 0 && limb_idx < f {
                result.limbs[limb_idx + 1] |= mant >> (64 - bit_shift);
            }
        } else {
            // Value is smaller than 2^(-64*f); shift right, keeping any bits still in range.
            let right_shift = (-lsb_bit_pos) as u32;
            if right_shift < 64 {
                result.limbs[0] = mant >> right_shift;
            }
        }

        result.normalize_sign();
        result
    }

    /// Converts to the nearest `f64`, preserving full 53-bit precision even for tiny values
    /// such as `1e-250` and subnormals at high limb counts (`f >= 17`).
    #[inline]
    pub fn to_f64(&self) -> f64 {
        limbs_to_f64(self.neg, &self.limbs)
    }

    /// Returns a copy resized to `new_frac_limbs` fractional limbs (zero-padding or truncating
    /// the least-significant fractional limbs).
    pub fn with_precision(&self, new_frac_limbs: usize) -> Self {
        let nf = new_frac_limbs.clamp(2, MAX_FRAC_LIMBS);
        let of = self.frac_limbs();
        if nf == of {
            return self.clone();
        }
        let mut limbs = vec![0u64; nf + 1];
        let copy_frac = of.min(nf);
        for k in 0..copy_frac {
            limbs[nf - 1 - k] = self.limbs[of - 1 - k];
        }
        limbs[nf] = self.limbs[of];
        let mut out = Self {
            neg: self.neg,
            limbs,
        };
        out.normalize_sign();
        out
    }

    #[inline(always)]
    pub fn neg(&self) -> Self {
        let mut out = self.clone();
        if out.limbs.iter().any(|&w| w != 0) {
            out.neg = !out.neg;
        }
        out
    }

    /// Negates `self` in place without allocating.
    #[inline(always)]
    pub fn neg_in_place(&mut self) {
        if self.limbs.iter().any(|&w| w != 0) {
            self.neg = !self.neg;
        }
    }

    /// Copies `|self|` into `out` (zero heap allocation when `out` has matching precision).
    #[inline(always)]
    pub fn abs_into(&self, out: &mut Self) {
        if out.limbs.len() == self.limbs.len() {
            out.limbs.copy_from_slice(&self.limbs);
        } else {
            *out = self.with_precision(out.frac_limbs());
        }
        out.neg = false;
    }

    /// Returns `self + rhs` at `max(self.frac_limbs(), rhs.frac_limbs())` precision.
    pub fn add(&self, rhs: &Self) -> Self {
        let nf = self.frac_limbs().max(rhs.frac_limbs());
        let mut out = Self::zero(nf);
        self.add_into(rhs, &mut out);
        out
    }

    /// Returns `self - rhs` at `max(self.frac_limbs(), rhs.frac_limbs())` precision.
    pub fn sub(&self, rhs: &Self) -> Self {
        let nf = self.frac_limbs().max(rhs.frac_limbs());
        let mut out = Self::zero(nf);
        self.sub_into(rhs, &mut out);
        out
    }

    /// Computes `self + rhs` into `out` (zero allocation when `out` has matching precision).
    pub fn add_into(&self, rhs: &Self, out: &mut Self) {
        let f = out.frac_limbs();
        if self.neg == rhs.neg {
            out.neg = self.neg;
            add_mag_into(self, rhs, f, &mut out.limbs);
        } else {
            match cmp_mag(self, rhs, f) {
                Ordering::Greater => {
                    out.neg = self.neg;
                    sub_mag_into(self, rhs, f, &mut out.limbs);
                }
                Ordering::Less => {
                    out.neg = rhs.neg;
                    sub_mag_into(rhs, self, f, &mut out.limbs);
                }
                Ordering::Equal => {
                    out.neg = false;
                    out.limbs.fill(0);
                }
            }
        }
        out.normalize_sign();
    }

    /// Computes `self - rhs` into `out` (zero allocation when `out` has matching precision).
    pub fn sub_into(&self, rhs: &Self, out: &mut Self) {
        let f = out.frac_limbs();
        if self.neg != rhs.neg {
            out.neg = self.neg;
            add_mag_into(self, rhs, f, &mut out.limbs);
        } else {
            match cmp_mag(self, rhs, f) {
                Ordering::Greater => {
                    out.neg = self.neg;
                    sub_mag_into(self, rhs, f, &mut out.limbs);
                }
                Ordering::Less => {
                    out.neg = !rhs.neg;
                    sub_mag_into(rhs, self, f, &mut out.limbs);
                }
                Ordering::Equal => {
                    out.neg = false;
                    out.limbs.fill(0);
                }
            }
        }
        out.normalize_sign();
    }

    /// Computes `self + delta` where `delta` is an `f64`.
    pub fn add_f64(&self, delta: f64) -> Self {
        if delta == 0.0 {
            return self.clone();
        }
        let d = Self::from_f64(delta, self.frac_limbs());
        self.add(&d)
    }

    /// Computes `(self - rhs)` directly as an `f64` on the stack (zero heap allocation)
    /// without losing precision to cancellation.
    pub fn sub_to_f64(&self, rhs: &Self) -> f64 {
        let f = self.frac_limbs().max(rhs.frac_limbs());
        debug_assert!(f <= MAX_FRAC_LIMBS);
        let mut buf = [0u64; MAX_FRAC_LIMBS + 1];
        let out = &mut buf[..f + 1];
        let neg = if self.neg != rhs.neg {
            add_mag_into(self, rhs, f, out);
            self.neg
        } else {
            match cmp_mag(self, rhs, f) {
                Ordering::Greater => {
                    sub_mag_into(self, rhs, f, out);
                    self.neg
                }
                Ordering::Less => {
                    sub_mag_into(rhs, self, f, out);
                    !rhs.neg
                }
                Ordering::Equal => return 0.0,
            }
        };
        limbs_to_f64(neg, out)
    }

    /// Computes `self * rhs` into `out` using stack scratch arrays (zero heap allocation).
    /// Uses equal-precision direct slice access, zero-limb trimming, and a 2-guard-limb
    /// truncated schoolbook cutoff for `f >= 4` (max error <= 1 ULP at `2^(-64*f)`).
    pub fn mul_into(&self, rhs: &Self, out: &mut Self) {
        let f = out.frac_limbs();
        let n = f + 1;
        debug_assert!(f <= MAX_FRAC_LIMBS);
        let mut a_buf = [0u64; MAX_FRAC_LIMBS + 1];
        let mut b_buf = [0u64; MAX_FRAC_LIMBS + 1];
        let a_slice: &[u64] = if self.limbs.len() == n {
            &self.limbs
        } else {
            for (k, slot) in a_buf.iter_mut().enumerate().take(n) {
                *slot = limb_aligned(self, k, f);
            }
            &a_buf[..n]
        };
        let b_slice: &[u64] = if rhs.limbs.len() == n {
            &rhs.limbs
        } else {
            for (k, slot) in b_buf.iter_mut().enumerate().take(n) {
                *slot = limb_aligned(rhs, k, f);
            }
            &b_buf[..n]
        };

        let (Some(a_lo), Some(a_hi)) = (
            a_slice.iter().position(|&w| w != 0),
            a_slice.iter().rposition(|&w| w != 0),
        ) else {
            out.limbs.fill(0);
            out.neg = false;
            return;
        };
        let (Some(b_lo), Some(b_hi)) = (
            b_slice.iter().position(|&w| w != 0),
            b_slice.iter().rposition(|&w| w != 0),
        ) else {
            out.limbs.fill(0);
            out.neg = false;
            return;
        };

        let min_sum = if f >= 4 { f - 2 } else { 0 };
        let mut prod = [0u64; (MAX_FRAC_LIMBS + 1) * 2 + 2];
        for (i, &aw) in a_slice.iter().enumerate().take(a_hi + 1).skip(a_lo) {
            let av = aw as u128;
            if av == 0 {
                continue;
            }
            let j_start = b_lo.max(min_sum.saturating_sub(i));
            if j_start > b_hi {
                continue;
            }
            let mut carry: u128 = 0;
            for (j, &bw) in b_slice.iter().enumerate().take(b_hi + 1).skip(j_start) {
                let idx = i + j;
                let sum = prod[idx] as u128 + av * (bw as u128) + carry;
                prod[idx] = sum as u64;
                carry = sum >> 64;
            }
            let mut idx = i + b_hi + 1;
            while carry != 0 {
                let sum = prod[idx] as u128 + carry;
                prod[idx] = sum as u64;
                carry = sum >> 64;
                idx += 1;
            }
        }

        // Fixed-point result starts at word offset `f` (since we multiplied two Q(64*f) values).
        let overflow = prod[f + n..].iter().any(|&w| w != 0);
        if overflow {
            out.limbs.fill(u64::MAX);
        } else {
            out.limbs.copy_from_slice(&prod[f..f + n]);
        }
        out.neg = self.neg != rhs.neg;
        out.normalize_sign();
    }

    /// Computes `self * self` into `out` using equal-precision direct slice access,
    /// zero-limb trimming, symmetric squaring, and a 2-guard-limb truncated cutoff
    /// for `f >= 4` (zero heap allocation; bit-exact with `self.mul_into(self, out)`).
    pub fn square_into(&self, out: &mut Self) {
        let f = out.frac_limbs();
        let n = f + 1;
        debug_assert!(f <= MAX_FRAC_LIMBS);
        let mut a_buf = [0u64; MAX_FRAC_LIMBS + 1];
        let a_slice: &[u64] = if self.limbs.len() == n {
            &self.limbs
        } else {
            for (k, slot) in a_buf.iter_mut().enumerate().take(n) {
                *slot = limb_aligned(self, k, f);
            }
            &a_buf[..n]
        };

        let (Some(a_lo), Some(a_hi)) = (
            a_slice.iter().position(|&w| w != 0),
            a_slice.iter().rposition(|&w| w != 0),
        ) else {
            out.limbs.fill(0);
            out.neg = false;
            return;
        };

        let min_sum = if f >= 4 { f - 2 } else { 0 };
        let mut prod = [0u64; (MAX_FRAC_LIMBS + 1) * 2 + 2];

        // Accumulate upper-triangle cross products (i < j, i + j >= min_sum), then double them.
        for i in a_lo..=a_hi {
            let av = a_slice[i] as u128;
            if av == 0 {
                continue;
            }
            let j_start = (i + 1).max(min_sum.saturating_sub(i));
            if j_start > a_hi {
                continue;
            }
            let mut carry: u128 = 0;
            for (j, &aj) in a_slice.iter().enumerate().take(a_hi + 1).skip(j_start) {
                let idx = i + j;
                let sum = prod[idx] as u128 + av * (aj as u128) + carry;
                prod[idx] = sum as u64;
                carry = sum >> 64;
            }
            let mut idx = i + a_hi + 1;
            while carry != 0 {
                let sum = prod[idx] as u128 + carry;
                prod[idx] = sum as u64;
                carry = sum >> 64;
                idx += 1;
            }
        }

        // Double the accumulated cross products in place (left shift by 1 bit).
        let dbl_end = (2 * a_hi + 1).min(2 * n);
        if min_sum <= dbl_end {
            let mut shift_carry = 0u64;
            for word in &mut prod[min_sum..=dbl_end] {
                let next_carry = *word >> 63;
                *word = (*word << 1) | shift_carry;
                shift_carry = next_carry;
            }
        }

        // Add diagonal terms (a_i * a_i) where 2 * i >= min_sum.
        let diag_start = a_lo.max(min_sum.div_ceil(2));
        let mut carry: u128 = 0;
        for (i, &ai) in a_slice.iter().enumerate().take(a_hi + 1).skip(diag_start) {
            let av = ai as u128;
            let sq = av * av;
            let idx = 2 * i;
            let lo = prod[idx] as u128 + (sq as u64) as u128 + carry;
            prod[idx] = lo as u64;
            let hi = prod[idx + 1] as u128 + (sq >> 64) + (lo >> 64);
            prod[idx + 1] = hi as u64;
            carry = hi >> 64;
            let mut k = idx + 2;
            while carry != 0 && k < prod.len() {
                let s = prod[k] as u128 + carry;
                prod[k] = s as u64;
                carry = s >> 64;
                k += 1;
            }
        }

        let overflow = prod[f + n..].iter().any(|&w| w != 0);
        if overflow {
            out.limbs.fill(u64::MAX);
        } else {
            out.limbs.copy_from_slice(&prod[f..f + n]);
        }
        out.neg = false;
    }

    /// Shifts `self` left by 1 bit (`self * 2`) in place.
    pub fn shl1_in_place(&mut self) {
        let mut carry = 0u64;
        for limb in &mut self.limbs {
            let next_carry = *limb >> 63;
            *limb = (*limb << 1) | carry;
            carry = next_carry;
        }
        self.normalize_sign();
    }

    /// Divides `self` by a small number in place, and rounds toward zero.
    pub fn div_small_in_place(&mut self, divisor: u64) {
        let mut rest = 0u128;
        for limb in self.limbs.iter_mut().rev() {
            let part = rest << 64 | u128::from(*limb);
            *limb = (part / u128::from(divisor)) as u64;
            rest = part % u128::from(divisor);
        }
        self.normalize_sign();
    }

    /// Divides `self` by `2^bits` in place, and rounds toward zero.
    pub fn shr_in_place(&mut self, bits: u32) {
        let (whole, bits) = ((bits / 64) as usize, bits % 64);
        for i in 0..self.limbs.len() {
            let at = |i: usize| self.limbs.get(i).copied().unwrap_or(0);
            let (low, high) = (at(i + whole), at(i + whole + 1));
            self.limbs[i] = ((u128::from(high) << 64 | u128::from(low)) >> bits) as u64;
        }
        self.normalize_sign();
    }

    #[inline(always)]
    fn normalize_sign(&mut self) {
        if self.limbs.iter().all(|&w| w == 0) {
            self.neg = false;
        }
    }
}

#[inline(always)]
fn pow2_f64(exp: i32) -> f64 {
    debug_assert!((-1022..=1023).contains(&exp));
    f64::from_bits(((exp + 1023) as u64) << 52)
}

fn limbs_to_f64(neg: bool, limbs: &[u64]) -> f64 {
    let f = (limbs.len() - 1) as i32;
    let top = match limbs.iter().rposition(|&w| w != 0) {
        Some(idx) => idx,
        None => return 0.0,
    };

    let hi = limbs[top];
    let lz = hi.leading_zeros();
    let lo = if top > 0 { limbs[top - 1] } else { 0 };
    let top64 = if lz == 0 {
        hi
    } else {
        (hi << lz) | (lo >> (64 - lz))
    };
    let exp = 64 * (top as i32 - f) - lz as i32;
    let mut val = top64 as f64;
    if exp < -1022 {
        val *= pow2_f64(-1022);
        let rem = exp + 1022;
        val = if rem < -1022 {
            0.0
        } else {
            val * pow2_f64(rem)
        };
    } else if exp <= 1023 {
        val *= pow2_f64(exp);
    } else {
        val *= 2.0_f64.powi(exp);
    }
    if neg {
        -val
    } else {
        val
    }
}

/// Reads the `k`-th limb of `x` aligned to `target_frac_limbs` fractional limbs.
#[inline(always)]
fn limb_aligned(x: &BigFixed, k: usize, target_frac_limbs: usize) -> u64 {
    let xf = x.frac_limbs();
    let src_isize = k as isize + xf as isize - target_frac_limbs as isize;
    if src_isize < 0 || src_isize >= x.limbs.len() as isize {
        0
    } else {
        x.limbs[src_isize as usize]
    }
}

fn cmp_mag(a: &BigFixed, b: &BigFixed, frac_limbs: usize) -> Ordering {
    let n = frac_limbs + 1;
    if a.limbs.len() == n && b.limbs.len() == n {
        for k in (0..n).rev() {
            if a.limbs[k] != b.limbs[k] {
                return a.limbs[k].cmp(&b.limbs[k]);
            }
        }
        return Ordering::Equal;
    }
    for k in (0..=frac_limbs).rev() {
        let la = limb_aligned(a, k, frac_limbs);
        let lb = limb_aligned(b, k, frac_limbs);
        if la != lb {
            return la.cmp(&lb);
        }
    }
    Ordering::Equal
}

fn add_mag_into(a: &BigFixed, b: &BigFixed, frac_limbs: usize, out: &mut [u64]) {
    let n = frac_limbs + 1;
    let mut carry = 0u128;
    if a.limbs.len() == n && b.limbs.len() == n {
        for (k, slot) in out.iter_mut().enumerate().take(n) {
            let sum = a.limbs[k] as u128 + b.limbs[k] as u128 + carry;
            *slot = sum as u64;
            carry = sum >> 64;
        }
    } else {
        for (k, slot) in out.iter_mut().enumerate().take(n) {
            let sum = limb_aligned(a, k, frac_limbs) as u128
                + limb_aligned(b, k, frac_limbs) as u128
                + carry;
            *slot = sum as u64;
            carry = sum >> 64;
        }
    }
    if carry != 0 {
        out[..n].fill(u64::MAX);
    }
}

fn sub_mag_into(a: &BigFixed, b: &BigFixed, frac_limbs: usize, out: &mut [u64]) {
    let n = frac_limbs + 1;
    let mut borrow = 0i128;
    if a.limbs.len() == n && b.limbs.len() == n {
        for (k, slot) in out.iter_mut().enumerate().take(n) {
            let diff = a.limbs[k] as i128 - b.limbs[k] as i128 - borrow;
            if diff < 0 {
                *slot = (diff + (1i128 << 64)) as u64;
                borrow = 1;
            } else {
                *slot = diff as u64;
                borrow = 0;
            }
        }
    } else {
        for (k, slot) in out.iter_mut().enumerate().take(n) {
            let diff = limb_aligned(a, k, frac_limbs) as i128
                - limb_aligned(b, k, frac_limbs) as i128
                - borrow;
            if diff < 0 {
                *slot = (diff + (1i128 << 64)) as u64;
                borrow = 1;
            } else {
                *slot = diff as u64;
                borrow = 0;
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn round_trip_f64_values() {
        for &v in &[
            0.0,
            1.0,
            -1.0,
            -0.75,
            0.13182590420533,
            -1.7499576837060935,
            core::f64::consts::PI,
            1e-50,
            -1e-50,
            1e-200,
            -2.5e-250,
        ] {
            let bf = BigFixed::from_f64(v, 16);
            let back = bf.to_f64();
            if v == 0.0 {
                assert_eq!(back, 0.0);
            } else {
                let rel_err = ((back - v) / v).abs();
                assert!(
                    rel_err < 1e-15,
                    "v={v:e}, back={back:e}, rel_err={rel_err:e}"
                );
            }
        }
    }

    #[test]
    fn exact_high_precision_square_identity() {
        // (1 + 2^-100)^2 - 1 == 2^-99 + 2^-200
        let f = 6; // 384 fractional bits
        let one = BigFixed::from_f64(1.0, f);
        let eps = BigFixed::from_f64(2.0_f64.powi(-100), f);
        let x = one.add(&eps);
        let mut x2 = BigFixed::zero(f);
        x.square_into(&mut x2);
        let diff = x2.sub(&one);
        let expected = BigFixed::from_f64(2.0_f64.powi(-99), f)
            .add(&BigFixed::from_f64(2.0_f64.powi(-200), f));
        assert_eq!(diff.sub_to_f64(&expected), 0.0);
    }

    #[test]
    fn sub_to_f64_preserves_tiny_separation() {
        let f = 10; // 640 fractional bits
        let base = BigFixed::from_f64(-0.743643887037151, f);
        let delta = 1.25e-150;
        let shifted = base.add_f64(delta);
        let recovered = shifted.sub_to_f64(&base);
        let rel_err = ((recovered - delta) / delta).abs();
        assert!(
            rel_err < 1e-14,
            "expected {delta:e}, recovered {recovered:e}, rel_err={rel_err:e}"
        );
    }

    #[test]
    fn mul_and_add_match_f64() {
        let f = 4;
        let a = BigFixed::from_f64(-1.23456789, f);
        let b = BigFixed::from_f64(0.98765432, f);
        let mut prod = BigFixed::zero(f);
        a.mul_into(&b, &mut prod);
        assert!((prod.to_f64() - (-1.23456789 * 0.98765432)).abs() < 1e-15);
        assert!((a.add(&b).to_f64() - (-1.23456789 + 0.98765432)).abs() < 1e-15);
        assert!((a.sub(&b).to_f64() - (-1.23456789 - 0.98765432)).abs() < 1e-15);
    }

    #[test]
    fn symmetric_square_matches_mul_into() {
        for f in [3, 6, 12] {
            for &val in &[
                0.0,
                1.0,
                -1.75,
                0.13182590420531197,
                -2.3456789012345,
                1e-40,
            ] {
                let x = BigFixed::from_f64(val, f).add_f64(2.0_f64.powi(-100));
                let mut via_sq = BigFixed::zero(f);
                let mut via_mul = BigFixed::zero(f);
                x.square_into(&mut via_sq);
                x.mul_into(&x, &mut via_mul);
                assert_eq!(
                    via_sq.sub_to_f64(&via_mul),
                    0.0,
                    "square_into != mul_into at f={f}, val={val:e}"
                );
            }
        }
    }

    #[test]
    fn decimal_format_and_parse_round_trip_and_errors() {
        let f = 10; // 640 fractional bits (~192 decimal digits)
        for &(s, expected_fmt) in &[
            ("0", "0"),
            ("-0.000", "0"),
            ("1", "1"),
            ("-0.75", "-0.75"),
            ("-7.436e-1", "-0.7436"),
            (
                "2.5e-50",
                "0.000000000000000000000000000000000000000000000000025",
            ),
        ] {
            let bf = BigFixed::from_decimal_str(s, f).unwrap();
            assert_eq!(bf.to_decimal_string(60), expected_fmt, "input={s}");
        }

        // Half-up rounding carry into integer part.
        let almost_one = BigFixed::from_decimal_str("0.9999999", 4).unwrap();
        assert_eq!(almost_one.to_decimal_string(6), "1");

        // Deep 80+ digit Seahorse coordinate round-trip.
        let deep_s = "-0.7436438870371587047521915061147741234567890123456789012345678901234567890123456789123";
        let limbs = BigFixed::required_frac_limbs_for_decimal(deep_s);
        let parsed = BigFixed::from_decimal_str(deep_s, limbs).unwrap();
        let printed = parsed.to_decimal_string(90);
        let reparsed = BigFixed::from_decimal_str(&printed, limbs).unwrap();
        let diff = parsed.sub_to_f64(&reparsed).abs();
        assert!(
            diff < 1e-88,
            "deep round-trip error too large: {diff:e} (printed={printed})"
        );

        // Error cases.
        for bad in [
            "",
            "   ",
            "-",
            "abc",
            "1.2.3",
            "18446744073709551616",
            "1e99",
        ] {
            assert!(
                BigFixed::from_decimal_str(bad, 4).is_err(),
                "expected error for '{bad}'"
            );
        }
    }

    #[test]
    fn phase1_bigfixed_edge_cases() {
        // from_f64 overflow saturation in [2^64, 2^116)
        for exp in [64, 80, 100, 115, 200] {
            let v = 2.0_f64.powi(exp);
            let bf = BigFixed::from_f64(v, 4);
            assert!(
                bf.limbs.iter().all(|&w| w == u64::MAX),
                "expected full saturation for 2^{exp}"
            );
        }
        // NaN / Inf map to 0
        assert_eq!(BigFixed::from_f64(f64::NAN, 4).to_f64(), 0.0);
        assert_eq!(BigFixed::from_f64(f64::INFINITY, 4).to_f64(), 0.0);

        // to_f64 precision at f = 17..=20 including subnormals around 2^-1024
        for f in 17..=20 {
            for &v in &[
                1e-100,
                1e-250,
                2.0_f64.powi(-1024),
                f64::MIN_POSITIVE,
                1e-315,
            ] {
                let bf = BigFixed::from_f64(v, f);
                let rt = bf.to_f64();
                let rel_err = if v > 0.0 { ((rt - v) / v).abs() } else { 0.0 };
                assert!(
                    rel_err < 1e-6,
                    "f={f}, v={v:e}, rt={rt:e}, rel_err={rel_err:e}"
                );
            }
        }

        // Extreme negative exponent in from_decimal_str does not panic/wrap.
        let tiny = BigFixed::from_decimal_str("0.1e-9223372036854775808", 4);
        assert!(tiny.is_ok());

        // shl1_in_place normalizes -0 to +0.
        let mut neg_top = BigFixed::zero(2);
        neg_top.limbs[2] = 1u64 << 63;
        neg_top.neg = true;
        neg_top.shl1_in_place();
        assert!(!neg_top.neg);
        assert!(neg_top.limbs.iter().all(|&w| w == 0));

        // mul_into / square_into saturate instead of wrapping mod 2^64.
        let big = BigFixed::from_f64(2.0_f64.powi(40), 2);
        let mut sq = BigFixed::zero(2);
        big.square_into(&mut sq);
        assert!(sq.limbs.iter().all(|&w| w == u64::MAX));

        // Extreme exponent in required_frac_limbs_for_decimal clamps to MAX_FRAC_LIMBS without wrap.
        assert_eq!(
            BigFixed::required_frac_limbs_for_decimal("1e-6000000000000000000"),
            MAX_FRAC_LIMBS
        );
    }

    #[test]
    fn truncated_schoolbook_matches_reference_within_1ulp_and_sq_equals_mul() {
        let mut seed: u64 = 0x9E37_79B9_7F4A_7C15;
        let mut next_u64 = || -> u64 {
            seed = seed
                .wrapping_mul(6364136223846793005)
                .wrapping_add(1442695040888963407);
            seed
        };

        let ref_mul = |a: &BigFixed, b: &BigFixed, f: usize| -> BigFixed {
            let n = f + 1;
            let mut prod = [0u64; (MAX_FRAC_LIMBS + 1) * 2 + 2];
            for i in 0..n {
                let av = limb_aligned(a, i, f) as u128;
                let mut carry = 0u128;
                for j in 0..n {
                    let bv = limb_aligned(b, j, f) as u128;
                    let sum = prod[i + j] as u128 + av * bv + carry;
                    prod[i + j] = sum as u64;
                    carry = sum >> 64;
                }
                let mut idx = i + n;
                while carry != 0 {
                    let sum = prod[idx] as u128 + carry;
                    prod[idx] = sum as u64;
                    carry = sum >> 64;
                    idx += 1;
                }
            }
            let mut out = BigFixed::zero(f);
            if prod[f + n..].iter().any(|&w| w != 0) {
                out.limbs.fill(u64::MAX);
            } else {
                out.limbs.copy_from_slice(&prod[f..f + n]);
            }
            out.neg = a.neg != b.neg;
            out.normalize_sign();
            out
        };

        let assert_within_1ulp = |got: &BigFixed, expected: &BigFixed, f: usize, label: &str| {
            assert_eq!(got.neg, expected.neg, "{label} sign mismatch at f={f}");
            if f < 4 {
                assert_eq!(got.limbs, expected.limbs, "{label} exact mismatch at f={f}");
                return;
            }
            let mut diff = [0u64; MAX_FRAC_LIMBS + 1];
            let n = f + 1;
            let ord = cmp_mag(expected, got, f);
            assert_ne!(
                ord,
                Ordering::Less,
                "{label} truncated product exceeded exact reference at f={f}"
            );
            sub_mag_into(expected, got, f, &mut diff[..n]);
            assert!(
                diff[0] <= 1 && diff[1..n].iter().all(|&w| w == 0),
                "{label} error > 1 ULP at f={f}: diff={:?}",
                &diff[..n]
            );
        };

        for f in 2..=MAX_FRAC_LIMBS {
            let mut a = BigFixed::zero(f);
            let mut b = BigFixed::zero(f);
            for w in &mut a.limbs[..f] {
                *w = next_u64();
            }
            for w in &mut b.limbs[..f] {
                *w = next_u64();
            }
            a.limbs[f] = next_u64() & 1;
            b.limbs[f] = next_u64() & 1;
            a.neg = (next_u64() & 1) != 0;
            b.neg = (next_u64() & 1) != 0;

            let mut got_mul = BigFixed::zero(f);
            a.mul_into(&b, &mut got_mul);
            let exp_mul = ref_mul(&a, &b, f);
            assert_within_1ulp(&got_mul, &exp_mul, f, "mul");

            let mut got_sq = BigFixed::zero(f);
            let mut got_aa = BigFixed::zero(f);
            a.square_into(&mut got_sq);
            a.mul_into(&a, &mut got_aa);
            assert_eq!(got_sq.neg, got_aa.neg, "sq vs aa sign mismatch at f={f}");
            assert_eq!(
                got_sq.limbs, got_aa.limbs,
                "sq vs aa limb mismatch at f={f}"
            );
            let exp_sq = ref_mul(&a, &a, f);
            assert_within_1ulp(&got_sq, &exp_sq, f, "sq");

            // Sparse trailing/leading zeros test
            let mut sp = BigFixed::zero(f);
            sp.limbs[f / 2] = next_u64();
            sp.limbs[f - 1] = next_u64();
            sp.neg = true;
            let mut got_sp_sq = BigFixed::zero(f);
            let mut got_sp_aa = BigFixed::zero(f);
            sp.square_into(&mut got_sp_sq);
            sp.mul_into(&sp, &mut got_sp_aa);
            assert_eq!(got_sp_sq.limbs, got_sp_aa.limbs, "sparse sq!=aa at f={f}");
            let exp_sp_sq = ref_mul(&sp, &sp, f);
            assert_within_1ulp(&got_sp_sq, &exp_sp_sq, f, "sparse sq");

            // Mismatched precision test
            let f_other = if f >= 10 { f - 4 } else { f + 4 };
            let mut c = BigFixed::zero(f_other);
            for w in &mut c.limbs[..f_other] {
                *w = next_u64();
            }
            c.limbs[f_other] = 1;
            let mut got_mm = BigFixed::zero(f);
            a.mul_into(&c, &mut got_mm);
            let exp_mm = ref_mul(&a, &c, f);
            assert_within_1ulp(&got_mm, &exp_mm, f, "mismatch-prec mul");

            // Overflow saturation test
            let mut big = BigFixed::zero(f);
            big.limbs[f] = u64::MAX;
            let mut got_ov = BigFixed::zero(f);
            big.square_into(&mut got_ov);
            assert!(got_ov.limbs.iter().all(|&w| w == u64::MAX));
        }
    }
}
