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
        ((depth_bits + 128 + 63) / 64).clamp(3, MAX_FRAC_LIMBS)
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
        if lsb_bit_pos >= ((f + 1) as i32) * 64 {
            // Saturate integer limb if magnitude exceeds representable range.
            result.limbs[f] = u64::MAX;
            return result;
        }

        if lsb_bit_pos >= 0 {
            let limb_idx = (lsb_bit_pos / 64) as usize;
            let bit_shift = (lsb_bit_pos % 64) as u32;
            result.limbs[limb_idx] |= mant << bit_shift;
            if bit_shift > 0 && limb_idx + 1 <= f {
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
    /// such as `1e-250`.
    pub fn to_f64(&self) -> f64 {
        let f = self.frac_limbs() as i32;
        let top = match self.limbs.iter().rposition(|&w| w != 0) {
            Some(idx) => idx,
            None => return 0.0,
        };

        let mut val = (self.limbs[top] as f64) * 2.0_f64.powi(64 * (top as i32 - f));
        if top > 0 {
            val += (self.limbs[top - 1] as f64) * 2.0_f64.powi(64 * (top as i32 - 1 - f));
        }
        if self.neg {
            -val
        } else {
            val
        }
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

    /// Computes `(self - rhs)` directly as an `f64` without losing precision to cancellation.
    pub fn sub_to_f64(&self, rhs: &Self) -> f64 {
        let diff = self.sub(rhs);
        diff.to_f64()
    }

    /// Computes `self * rhs` into `out` using a stack scratch array (zero heap allocation).
    pub fn mul_into(&self, rhs: &Self, out: &mut Self) {
        let f = out.frac_limbs();
        let n = f + 1;
        debug_assert!(f <= MAX_FRAC_LIMBS);
        let mut prod = [0u64; (MAX_FRAC_LIMBS + 1) * 2 + 2];

        for i in 0..n {
            let a = limb_aligned(self, i, f) as u128;
            if a == 0 {
                continue;
            }
            let mut carry: u128 = 0;
            for j in 0..n {
                let b = limb_aligned(rhs, j, f) as u128;
                let idx = i + j;
                let sum = prod[idx] as u128 + a * b + carry;
                prod[idx] = sum as u64;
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

        // Fixed-point result starts at word offset `f` (since we multiplied two Q(64*f) values).
        out.limbs.copy_from_slice(&prod[f..f + n]);
        out.neg = self.neg != rhs.neg;
        out.normalize_sign();
    }

    /// Computes `self * self` into `out` using symmetric squaring (`O(n(n+1)/2)` limb
    /// products instead of `n^2`) on a stack scratch array (zero heap allocation).
    pub fn square_into(&self, out: &mut Self) {
        let f = out.frac_limbs();
        let n = f + 1;
        debug_assert!(f <= MAX_FRAC_LIMBS);
        let mut prod = [0u64; (MAX_FRAC_LIMBS + 1) * 2 + 2];

        // Accumulate upper-triangle cross products (i < j) first, then double them.
        for i in 0..n {
            let a = limb_aligned(self, i, f) as u128;
            if a == 0 {
                continue;
            }
            let mut carry: u128 = 0;
            for j in (i + 1)..n {
                let b = limb_aligned(self, j, f) as u128;
                let idx = i + j;
                let sum = prod[idx] as u128 + a * b + carry;
                prod[idx] = sum as u64;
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

        // Double the accumulated cross products in place (left shift by 1 bit).
        let total = 2 * n;
        let mut shift_carry = 0u64;
        for word in &mut prod[..total + 1] {
            let next_carry = *word >> 63;
            *word = (*word << 1) | shift_carry;
            shift_carry = next_carry;
        }

        // Add the diagonal terms (a_i * a_i).
        let mut carry: u128 = 0;
        for i in 0..n {
            let a = limb_aligned(self, i, f) as u128;
            let sq = a * a;
            let idx = 2 * i;
            let lo = prod[idx] as u128 + (sq as u64) as u128 + carry;
            prod[idx] = lo as u64;
            let hi = prod[idx + 1] as u128 + (sq >> 64) + (lo >> 64);
            prod[idx + 1] = hi as u64;
            carry = hi >> 64;
            if carry != 0 && idx + 2 < prod.len() {
                let mut k = idx + 2;
                while carry != 0 {
                    let s = prod[k] as u128 + carry;
                    prod[k] = s as u64;
                    carry = s >> 64;
                    k += 1;
                }
            }
        }

        out.limbs.copy_from_slice(&prod[f..f + n]);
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
    }

    #[inline(always)]
    fn normalize_sign(&mut self) {
        if self.limbs.iter().all(|&w| w == 0) {
            self.neg = false;
        }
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
    let mut carry = 0u128;
    for k in 0..=frac_limbs {
        let sum =
            limb_aligned(a, k, frac_limbs) as u128 + limb_aligned(b, k, frac_limbs) as u128 + carry;
        out[k] = sum as u64;
        carry = sum >> 64;
    }
}

fn sub_mag_into(a: &BigFixed, b: &BigFixed, frac_limbs: usize, out: &mut [u64]) {
    let mut borrow = 0i128;
    for k in 0..=frac_limbs {
        let diff = limb_aligned(a, k, frac_limbs) as i128
            - limb_aligned(b, k, frac_limbs) as i128
            - borrow;
        if diff < 0 {
            out[k] = (diff + (1i128 << 64)) as u64;
            borrow = 1;
        } else {
            out[k] = diff as u64;
            borrow = 0;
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
            3.141592653589793,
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
}
