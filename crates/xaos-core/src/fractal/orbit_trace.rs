// SPDX-License-Identifier: GPL-2.0-or-later
//
// xaos-rs — real-time interactive fractal zoomer
// Copyright (C) 2026 J.B. Langston
//
// Partly ported from XaoS, with changes:
//   https://github.com/xaos-project/XaoS/blob/1c4bedad5cd3c285a484839c1ab19d4776b72649/src/engine/formulas.cpp
// The original says:
//   XaoS, a fast portable realtime fractal zoomer
//   Copyright (C) 1996,1997 by
//     Jan Hubicka          (hubicka@paru.cas.cz)
//     Thomas Marsh         (tmarsh@austin.ibm.com)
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

//! Diagnostic complex orbit tracer for the interactive Orbit Inspector overlay.
//!
//! Kept separate from the SIMD kernel loops so zero overhead is added to rendering.

use super::kernels::UserKernel;
use super::{Formula, FormulaId, FractalSpec, KernelParams};

const POLE_EPS: f64 = 1e-30;
const NEWTON_CONV_EPS_SQ: f64 = 1e-6;
const MAGNET_INF_BAILOUT: f64 = 100.0 * 100.0;

/// Recorded sequence of complex iterates `(z_re, z_im)` for a single starting coordinate.
#[derive(Clone, Debug)]
pub struct OrbitTrace {
    pub points: Vec<(f64, f64)>,
    pub initial_c: (f64, f64),
    pub escaped: bool,
    pub converged: bool,
}

/// Traces up to `max_steps` iterates for pixel coordinate `(x, y)` under `spec`.
pub fn trace_orbit(spec: &FractalSpec, x: f64, y: f64, max_steps: usize) -> OrbitTrace {
    let Some((px, py)) = spec.plane.apply(x, y) else {
        return OrbitTrace {
            points: Vec::new(),
            initial_c: (x, y),
            escaped: false,
            converged: false,
        };
    };

    let limit = max_steps.min(spec.max_iterations as usize).min(2048);
    let formula = match &spec.formula {
        Formula::BuiltIn(id) => *id,
        Formula::User(user) => {
            let (c, points, escaped) = UserKernel::new(user, spec).trace(px, py, limit);
            return OrbitTrace {
                points,
                initial_c: (c.re, c.im),
                escaped,
                converged: false,
            };
        }
    };
    let params = KernelParams::new(formula, spec, 0.0);
    let (mut zr, mut zi, mut pr, mut pi) = params.init_zp(px, py);
    let bailout = spec.bailout_sq.max(0.0);

    // Formula-specific INIT matching XaoS and `kernels/`.
    let (mut aux_r, mut aux_i) = (0.0_f64, 0.0_f64);
    let (mut inre, mut inim) = (0.0_f64, 0.0_f64);
    match formula {
        FormulaId::Newton | FormulaId::Newton4 | FormulaId::Octo | FormulaId::Mlambda => {
            core::mem::swap(&mut zr, &mut pr);
            core::mem::swap(&mut zi, &mut pi);
        }
        FormulaId::Manowar => {
            aux_r = zr;
            aux_i = zi;
        }
        FormulaId::Spider | FormulaId::Beryl => {
            aux_r = pr;
            aux_i = pi;
        }
        FormulaId::Magnet2 => {
            inre = pr * pr - pi * pi - 3.0 * pr;
            inim = 2.0 * pr * pi - 3.0 * pi;
        }
        FormulaId::Sier | FormulaId::Goldsier => {
            if zr == pr && zi == pi {
                pr = 0.5;
                pi = 0.866_025_4;
            }
            pi = pi.abs();
            if (pi * zr - pr * zi) < 0.0 || zi < 0.0 {
                zr = 2.0 * pr + 2.0;
                zi = 2.0 * pi;
            }
        }
        FormulaId::Carpet => {
            if zr == pr && zi == pi {
                pr = 1.0;
                pi = 1.0;
            }
            pr = pr.abs();
            pi = pi.abs();
            if zr < 0.0 || zr > pr || zi < 0.0 || zi > pi {
                zr = pr * 0.5;
                zi = pi * 0.5;
            }
        }
        FormulaId::Carpet4 => {
            if zr == pr && zi == pi {
                pr = 1.0;
                pi = 1.0;
            }
            pr = pr.abs();
            pi = pi.abs();
            if zr < 0.0 || zr > pr || zi < 0.0 || zi > pi {
                zr = pr * 0.25;
                zi = pi * 0.25;
            }
        }
        FormulaId::Hornflake => {
            pi = pi.abs();
            zr = pr;
            zi = pi;
        }
        _ => {}
    }

    let mut points = Vec::with_capacity(limit.min(256) + 1);
    let initial_c = (pr, pi);
    if zr.is_finite() && zi.is_finite() {
        points.push((zr, zi));
    } else {
        return OrbitTrace {
            points,
            initial_c,
            escaped: false,
            converged: false,
        };
    }

    let mut escaped = false;
    let mut converged = false;
    let mut n_prev = 1.0_f64;

    for _ in 0..limit {
        let rp = zr * zr;
        let ip = zi * zi;
        if !(rp.is_finite() && ip.is_finite()) {
            escaped = true;
            break;
        }

        match formula {
            FormulaId::Mandel => {
                if rp + ip >= bailout {
                    escaped = true;
                    break;
                }
                zi = 2.0 * zr * zi + pi;
                zr = rp - ip + pr;
            }
            FormulaId::Mandel3 => {
                if rp + ip >= bailout {
                    escaped = true;
                    break;
                }
                let nr = zr * (rp - 3.0 * ip) + pr;
                zi = zi * (3.0 * rp - ip) + pi;
                zr = nr;
            }
            FormulaId::Mandel4 => {
                if rp + ip >= bailout {
                    escaped = true;
                    break;
                }
                let nr = rp * rp - 6.0 * rp * ip + ip * ip + pr;
                zi = 4.0 * zr * zi * (rp - ip) + pi;
                zr = nr;
            }
            FormulaId::Mandel5 => {
                if rp + ip >= bailout {
                    escaped = true;
                    break;
                }
                let r4 = rp * rp - 6.0 * rp * ip + ip * ip;
                let i4 = 4.0 * zr * zi * (rp - ip);
                let nr = zr * r4 - zi * i4 + pr;
                zi = zr * i4 + zi * r4 + pi;
                zr = nr;
            }
            FormulaId::Mandel6 => {
                if rp + ip >= bailout {
                    escaped = true;
                    break;
                }
                let r3 = zr * (rp - 3.0 * ip);
                let i3 = zi * (3.0 * rp - ip);
                let nr = r3 * r3 - i3 * i3 + pr;
                zi = 2.0 * r3 * i3 + pi;
                zr = nr;
            }
            FormulaId::Mandel9 => {
                if rp + ip >= bailout {
                    escaped = true;
                    break;
                }
                let r3 = zr * (rp - 3.0 * ip);
                let i3 = zi * (3.0 * rp - ip);
                let r3s = r3 * r3;
                let i3s = i3 * i3;
                let nr = r3 * (r3s - 3.0 * i3s) + pr;
                zi = i3 * (3.0 * r3s - i3s) + pi;
                zr = nr;
            }
            FormulaId::BurningShip => {
                if rp + ip >= bailout {
                    escaped = true;
                    break;
                }
                let ar = zr.abs();
                let ai = zi.abs();
                zi = 2.0 * ar * ai + pi;
                zr = rp - ip + pr;
            }
            FormulaId::Mbar => {
                if rp + ip >= bailout {
                    escaped = true;
                    break;
                }
                zi = -2.0 * zr * zi + pi;
                zr = rp - ip + pr;
            }
            FormulaId::Mlambda => {
                if rp + ip >= bailout {
                    escaped = true;
                    break;
                }
                let a = ip - rp + zr;
                let b = zi - 2.0 * zr * zi;
                zr = a * pr - b * pi;
                zi = a * pi + b * pr;
            }
            FormulaId::Trice => {
                if rp + ip >= bailout {
                    escaped = true;
                    break;
                }
                let nz = zr * zi + 0.5 * zi + pi;
                zr = 0.5 * (rp - ip + zr) + pr;
                zi = nz;
            }
            FormulaId::Catseye => {
                if rp + ip - 1e-8 >= bailout {
                    escaped = true;
                    break;
                }
                let pmag2 = pr * pr + pi * pi;
                let zmag2 = rp + ip;
                if pmag2 <= POLE_EPS || zmag2 <= POLE_EPS || !pmag2.is_finite() {
                    break;
                }
                let inv_p = 1.0 / pmag2;
                let inv_z = 1.0 / zmag2;
                let nr = (pr * zr + pi * zi) * inv_z + (zr * pr + zi * pi) * inv_p;
                let ni = (pi * zr - pr * zi) * inv_z + (zi * pr - zr * pi) * inv_p;
                zr = nr;
                zi = ni;
            }
            FormulaId::Newton => {
                if n_prev <= NEWTON_CONV_EPS_SQ {
                    converged = true;
                    break;
                }
                let sqrr = rp - ip;
                let sqri = rp + ip;
                let denom = sqri * sqri;
                if denom <= POLE_EPS || !denom.is_finite() {
                    break;
                }
                let inv = (1.0 / 3.0) / denom;
                let nzi = (2.0 / 3.0) * zi - (zr + zr) * zi * inv + pi;
                let nzr = (2.0 / 3.0) * zr + sqrr * inv + pr;
                let dzr = zr - nzr;
                let dzi = zi - nzi;
                n_prev = dzr * dzr + dzi * dzi;
                zr = nzr;
                zi = nzi;
            }
            FormulaId::Newton4 => {
                if n_prev <= NEWTON_CONV_EPS_SQ {
                    converged = true;
                    break;
                }
                let sum = rp + ip;
                let denom = sum * sum * sum;
                if denom <= POLE_EPS || !denom.is_finite() {
                    break;
                }
                let inv = 1.0 / denom;
                let nzi = 0.25 * zi * (3.0 + (ip - 3.0 * rp) * inv) + pi;
                let nzr = 0.25 * zr * (3.0 + (rp - 3.0 * ip) * inv) + pr;
                let dzr = zr - nzr;
                let dzi = zi - nzi;
                n_prev = dzr * dzr + dzi * dzi;
                zr = nzr;
                zi = nzi;
            }
            FormulaId::Barnsley => {
                if rp + ip >= bailout {
                    escaped = true;
                    break;
                }
                let rx = if zr < 0.0 { zr + 1.0 } else { zr - 1.0 };
                let nr = rx * pr - zi * pi;
                zi = rx * pi + zi * pr;
                zr = nr;
            }
            FormulaId::Barnsley2 => {
                if rp + ip >= bailout {
                    escaped = true;
                    break;
                }
                let rx = if zr * pi + zi * pr < 0.0 {
                    zr + 1.0
                } else {
                    zr - 1.0
                };
                let nr = rx * pr - zi * pi;
                zi = rx * pi + zi * pr;
                zr = nr;
            }
            FormulaId::Barnsley3 => {
                if rp + ip >= bailout {
                    escaped = true;
                    break;
                }
                if zr <= 0.0 {
                    zi = 2.0 * zr * zi + pi * zr;
                    zr = rp - ip - 1.0 + pr * zr;
                } else {
                    zi *= 2.0 * zr;
                    zr = rp - ip - 1.0;
                }
            }
            FormulaId::Symbarn => {
                if (rp + ip) * 0.25 >= bailout {
                    escaped = true;
                    break;
                }
                let rx = if zr < 0.0 { zr + 1.0 } else { zr - 1.0 };
                let ry = if zi < 0.0 { zi + 1.0 } else { zi - 1.0 };
                zr = rx * pr - ry * pi;
                zi = rx * pi + ry * pr;
            }
            FormulaId::Manowar => {
                if rp + ip >= bailout {
                    escaped = true;
                    break;
                }
                let (zr2, zi2) = (zr, zi);
                zi = 2.0 * zr * zi + pi + aux_i;
                zr = rp - ip + pr + aux_r;
                aux_r = zr2;
                aux_i = zi2;
            }
            FormulaId::Spider => {
                if rp + ip >= bailout {
                    escaped = true;
                    break;
                }
                zi = 2.0 * zr * zi + aux_i;
                zr = rp - ip + aux_r;
                aux_r = 0.5 * aux_r + zr;
                aux_i = 0.5 * aux_i + zi;
            }
            FormulaId::Phoenix => {
                if rp + ip >= bailout {
                    escaped = true;
                    break;
                }
                let nr = rp - ip + pr + pi * aux_r;
                let ni = 2.0 * zr * zi + pi * aux_i;
                aux_r = zr;
                aux_i = zi;
                zr = nr;
                zi = ni;
            }
            FormulaId::Octo => {
                if aux_r * aux_r + aux_i * aux_i >= bailout {
                    escaped = true;
                    break;
                }
                let (rp1, ip1) = (zr, zi);
                let r3 = zr * (rp - 3.0 * ip);
                let i3 = zi * (3.0 * rp - ip);
                zr = r3 + aux_r;
                zi = i3 + aux_i;
                aux_r = rp1 + pr;
                aux_i = ip1 + pi;
            }
            FormulaId::Magnet => {
                let conv_thresh = 0.04 / bailout.max(1e-12);
                if rp + ip >= MAGNET_INF_BAILOUT {
                    escaped = true;
                    break;
                }
                if rp - 2.0 * zr + 1.0 + ip <= conv_thresh {
                    converged = true;
                    break;
                }
                let br = zr + zr + pr - 2.0;
                let bi = zi + zi + pi;
                let denom = br * br + bi * bi;
                if denom <= POLE_EPS || !denom.is_finite() {
                    escaped = true;
                    break;
                }
                let nr = rp - ip + pr - 1.0;
                let ni = 2.0 * zr * zi + pi;
                let inv = 1.0 / denom;
                let qr = (nr * br + ni * bi) * inv;
                let qi = (ni * br - nr * bi) * inv;
                zr = (qr + qi) * (qr - qi);
                zi = 2.0 * qr * qi;
            }
            FormulaId::Magnet2 => {
                let conv_thresh = 0.04 / bailout.max(1e-12);
                if rp + ip >= MAGNET_INF_BAILOUT {
                    escaped = true;
                    break;
                }
                if rp - 2.0 * zr + 1.0 + ip <= conv_thresh {
                    converged = true;
                    break;
                }
                let t1r = rp - ip;
                let t2r = zr * pr - zi * pi - zr;
                let dnre = t1r * 3.0 + t2r * 3.0 - zr * 3.0 + inre + 3.0;
                let nmre = zr * rp - 3.0 * zr * ip + t2r * 3.0 + inre + 2.0;
                let t1i = zr * zi;
                let t2i = zr * pi + zi * pr - zi;
                let dnim = t1i * 6.0 + t2i * 3.0 - zi * 3.0 + inim;
                let nmi = zi * rp * 3.0 - zi * ip + t2i * 3.0 + inim;
                let denom = dnre * dnre + dnim * dnim;
                if denom <= POLE_EPS || !denom.is_finite() {
                    escaped = true;
                    break;
                }
                let inv = 1.0 / denom;
                let qr = (nmre * dnre + nmi * dnim) * inv;
                let qi = (nmi * dnre - nmre * dnim) * inv;
                zr = (qr + qi) * (qr - qi);
                zi = 2.0 * qr * qi;
            }
            FormulaId::Beryl => {
                if !(rp + ip < 9.0 || (aux_r * aux_r + aux_i * aux_i) < 4.0 * (rp + ip)) {
                    escaped = true;
                    break;
                }
                let (r1, r2, i1) = (zr, aux_r, zi);
                zr = r1 + aux_r;
                zi = i1 + aux_i;
                aux_r = r1 * r2 - i1 * aux_i;
                aux_i = r1 * aux_i + r2 * i1;
            }
            FormulaId::Sier => {
                if (pi * zr + (1.0 - pr) * zi) >= pi {
                    escaped = true;
                    break;
                }
                zr *= 2.0;
                zi *= 2.0;
                if (pi * zr - pr * zi) > pi {
                    zr -= 1.0;
                }
                if zi > pi {
                    zi -= pi;
                    zr -= pr;
                }
            }
            FormulaId::Goldsier => {
                #[allow(clippy::approx_constant)] // XaoS 7-digit literal for exact parity
                const PHI: f64 = 1.618_033_9;
                const INV_PHI: f64 = 0.618_033_9;
                if (pi * zr + (1.0 - pr) * zi) >= pi {
                    escaped = true;
                    break;
                }
                zr *= PHI;
                zi *= PHI;
                if (pi * zr - pr * zi) > pi * INV_PHI {
                    zr -= INV_PHI;
                }
                if zi > pi * INV_PHI {
                    zi -= pi * INV_PHI;
                    zr -= pr * INV_PHI;
                }
            }
            FormulaId::Carpet => {
                if !(zr < pr / 3.0
                    || zr > 2.0 * pr / 3.0
                    || zi < pi / 3.0
                    || zi > 2.0 * pi / 3.0)
                {
                    escaped = true;
                    break;
                }
                zr *= 3.0;
                zi *= 3.0;
                if zr > 2.0 * pr {
                    zr -= 2.0 * pr;
                } else if zr > pr {
                    zr -= pr;
                }
                if zi > 2.0 * pi {
                    zi -= 2.0 * pi;
                } else if zi > pi {
                    zi -= pi;
                }
            }
            FormulaId::Carpet4 => {
                if !(zr < pr * 0.25 || zr > pr * 0.75 || zi < pi * 0.25 || zi > pi * 0.75) {
                    escaped = true;
                    break;
                }
                zr *= 4.0;
                zi *= 4.0;
                if zr > 3.0 * pr {
                    zr -= 3.0 * pr;
                } else if zr > 2.0 * pr {
                    zr -= 2.0 * pr;
                } else if zr > pr {
                    zr -= pr;
                }
                if zi > 3.0 * pi {
                    zi -= 3.0 * pi;
                } else if zi > 2.0 * pi {
                    zi -= 2.0 * pi;
                } else if zi > pi {
                    zi -= pi;
                }
            }
            FormulaId::Koch => {
                const SQRT3_2: f64 = 0.866_025_403_8;
                const INV_SQRT3: f64 = 0.288_675_134_6;
                const SQRT3: f64 = 1.732_050_808;
                let a = 1.5 * zr + SQRT3_2 * zi;
                let b = SQRT3_2 * zi - 1.5 * zr;
                let keep = (a > SQRT3_2 || b > SQRT3_2 || zi < -0.5)
                    && (a < -SQRT3_2 || b < -SQRT3_2 || zi > 0.5);
                if !keep {
                    escaped = true;
                    break;
                }
                zr *= 3.0;
                zi *= 3.0;
                if (INV_SQRT3 * zi - 0.5 * zr) > 0.0 {
                    if (INV_SQRT3 * zi + 0.5 * zr) > 0.0 {
                        zi -= 2.0;
                    } else if zi > 0.0 {
                        zr += SQRT3;
                        zi -= 1.0;
                    } else {
                        zr += SQRT3;
                        zi += 1.0;
                    }
                } else if (INV_SQRT3 * zi + 0.5 * zr) < 0.0 {
                    zi += 2.0;
                } else if zi > 0.0 {
                    zr -= SQRT3;
                    zi -= 1.0;
                } else {
                    zr -= SQRT3;
                    zi += 1.0;
                }
            }
            FormulaId::Hornflake => {
                if zr < 0.0 && zi > 0.0 && (-zr + 1.732_050_808 * zi) < 1.732_050_808 {
                    escaped = true;
                    break;
                }
                let z1 = 1.5 * zr - 0.866 + 0.866 * zi;
                zi = -1.5 + 1.5 * zi - 0.866 * zr;
                zr = z1;
            }
            FormulaId::Circle7 => {
                const SQRT3: f64 = 1.732_050_8;
                if rp + ip >= 1.0 {
                    escaped = true;
                    break;
                }
                zr *= 3.0;
                zi *= 3.0;
                if (zi - 2.0) * (zi - 2.0) + zr * zr < 1.0 {
                    zi -= 2.0;
                }
                if (zi + 2.0) * (zi + 2.0) + zr * zr < 1.0 {
                    zi += 2.0;
                }
                if (zi - 1.0) * (zi - 1.0) + (zr - SQRT3) * (zr - SQRT3) < 1.0 {
                    zi -= 1.0;
                    zr -= SQRT3;
                }
                if (zi + 1.0) * (zi + 1.0) + (zr - SQRT3) * (zr - SQRT3) < 1.0 {
                    zi += 1.0;
                    zr -= SQRT3;
                }
                if (zi - 1.0) * (zi - 1.0) + (zr + SQRT3) * (zr + SQRT3) < 1.0 {
                    zi -= 1.0;
                    zr += SQRT3;
                }
                if (zi + 1.0) * (zi + 1.0) + (zr + SQRT3) * (zr + SQRT3) < 1.0 {
                    zi += 1.0;
                    zr += SQRT3;
                }
            }
            FormulaId::Clock => {
                const RD: f64 = 0.25;
                const SQRT3: f64 = 1.732_050_807_568_877_2;
                if rp + ip >= 0.694_444_444_444_444_5 {
                    escaped = true;
                    break;
                }
                zr *= 3.0;
                zi *= 3.0;
                if (zi + 2.0) * (zi + 2.0) + zr * zr < RD {
                    zi += 2.0;
                }
                if (zi + SQRT3) * (zi + SQRT3) + (zr + 1.0) * (zr + 1.0) < RD {
                    zi += SQRT3;
                    zr += 1.0;
                }
                if (zi + 1.0) * (zi + 1.0) + (zr + SQRT3) * (zr + SQRT3) < RD {
                    zi += 1.0;
                    zr += SQRT3;
                }
                if (zr + 2.0) * (zr + 2.0) + zi * zi < RD {
                    zr += 2.0;
                }
                if (zi - 1.0) * (zi - 1.0) + (zr + SQRT3) * (zr + SQRT3) < RD {
                    zi -= 1.0;
                    zr += SQRT3;
                }
                if (zi - SQRT3) * (zi - SQRT3) + (zr + 1.0) * (zr + 1.0) < RD {
                    zi -= SQRT3;
                    zr += 1.0;
                }
                if (zi - 2.0) * (zi - 2.0) + zr * zr < RD {
                    zi -= 2.0;
                }
                if (zi - SQRT3) * (zi - SQRT3) + (zr - 1.0) * (zr - 1.0) < RD {
                    zi -= SQRT3;
                    zr -= 1.0;
                }
                if (zi - 1.0) * (zi - 1.0) + (zr - SQRT3) * (zr - SQRT3) < RD {
                    zi -= 1.0;
                    zr -= SQRT3;
                }
                if (zr - 2.0) * (zr - 2.0) + zi * zi < RD {
                    zr -= 2.0;
                }
                if (zi + 1.0) * (zi + 1.0) + (zr - SQRT3) * (zr - SQRT3) < RD {
                    zi += 1.0;
                    zr -= SQRT3;
                }
                if (zi + SQRT3) * (zi + SQRT3) + (zr - 1.0) * (zr - 1.0) < RD {
                    zi += SQRT3;
                    zr -= 1.0;
                }
            }
        }

        if zr.is_finite() && zi.is_finite() {
            points.push((zr, zi));
        } else {
            escaped = true;
            break;
        }
    }

    OrbitTrace {
        points,
        initial_c,
        escaped,
        converged,
    }
}
