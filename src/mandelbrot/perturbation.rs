//! Perturbation-theory Mandelbrot evaluator with Zhuoran rebasing, automatic rescaling,
//! BLA skipping, and deepest-pixel exhaustion tracking.

use std::sync::atomic::{AtomicBool, AtomicU32, Ordering};
use std::sync::Mutex;

use crate::palette::{TrueColor, TrueColorPalette};

use super::orbit::ReferenceOrbit;

/// Lock-free-fast-path tracker recording the **deepest** pixel offset that outlived an
/// escaped perturbation reference orbit (breaking ties closer to the viewport center).
pub struct ExhaustionTracker {
    best_iter: AtomicU32,
    hit: AtomicBool,
    coords: Mutex<Option<(f64, f64, u32)>>,
}

impl ExhaustionTracker {
    pub fn new() -> Self {
        Self {
            best_iter: AtomicU32::new(0),
            hit: AtomicBool::new(false),
            coords: Mutex::new(None),
        }
    }

    #[inline(always)]
    pub fn record(&self, dx: f64, dy: f64, iter: u32) {
        let prev = self.best_iter.load(Ordering::Relaxed);
        if self.hit.load(Ordering::Relaxed) && iter < prev {
            return;
        }
        if let Ok(mut guard) = self.coords.lock() {
            let replace = match *guard {
                None => true,
                Some((pdx, pdy, piter)) => {
                    iter > piter || (iter == piter && (dx * dx + dy * dy) < (pdx * pdx + pdy * pdy))
                }
            };
            if replace {
                *guard = Some((dx, dy, iter));
                self.best_iter.store(iter, Ordering::Relaxed);
                self.hit.store(true, Ordering::Relaxed);
            }
        }
    }

    pub fn take(&self) -> Option<(f64, f64)> {
        if !self.hit.load(Ordering::Relaxed) {
            return None;
        }
        self.coords
            .lock()
            .ok()
            .and_then(|mut g| g.take().map(|(dx, dy, _)| (dx, dy)))
    }
}

impl Default for ExhaustionTracker {
    fn default() -> Self {
        Self::new()
    }
}

#[inline(always)]
fn max_mag2_4(re: [f64; 4], im: [f64; 4]) -> f64 {
    let mut best = 0.0_f64;
    for lane in 0..4 {
        let m2 = re[lane] * re[lane] + im[lane] * im[lane];
        if m2 > best {
            best = m2;
        }
    }
    best
}

/// Perturbation-theory Mandelbrot evaluator with Zhuoran rebasing and automatic rescaling
/// for zooms down to `~1e-250` (far past `f64`'s `~1e-13` precision wall).
#[derive(Clone, Copy)]
pub struct PerturbationEvaluator<'a> {
    pub orbit: &'a ReferenceOrbit,
    pub ref_offset_x: f64,
    pub ref_offset_y: f64,
    /// `1.0` for spans >= `1e-130`; otherwise set to the viewport scale to avoid `f64` underflow.
    pub scale: f64,
    pub max_iterations: u32,
    pub bailout_sq: f64,
    pub palette: &'a TrueColorPalette,
    /// Optional tracker invoked only when `orbit.escaped` and a pixel hits `ref_idx == ref_max`.
    pub exhaustion: Option<&'a ExhaustionTracker>,
}

impl<'a> PerturbationEvaluator<'a> {
    /// Transition threshold where rescaled `|u * scale| >= 1e-110` can safely hand off to
    /// the fast unscaled loop without risking `dz^2` underflow.
    const UNSCALE_MAG_THRESHOLD: f64 = 1e-110;

    #[inline(always)]
    fn use_bla(&self) -> bool {
        self.orbit.bla.num_levels() > 0 && self.bailout_sq >= self.orbit.bailout_sq
    }

    #[inline(always)]
    fn finish_color(&self, dx: f64, dy: f64, (iter, hit_exhausted): (u32, bool)) -> TrueColor {
        if hit_exhausted {
            if let Some(tracker) = self.exhaustion {
                tracker.record(dx, dy, iter);
            }
        }
        if iter >= self.max_iterations {
            self.palette.interior()
        } else {
            self.palette.exterior(iter)
        }
    }

    #[inline]
    pub fn evaluate_pixel(&self, dx_from_origin: f64, dy_from_origin: f64) -> TrueColor {
        let res = self.evaluate_iterations(dx_from_origin, dy_from_origin);
        self.finish_color(dx_from_origin, dy_from_origin, res)
    }

    /// Evaluates `(escape_iter_or_max, exhausted_escaped_ref)` for reference-orbit probing
    /// and pixel rendering.
    #[inline]
    pub fn evaluate_iterations(&self, dx_from_origin: f64, dy_from_origin: f64) -> (u32, bool) {
        let dc_re = dx_from_origin - self.ref_offset_x;
        let dc_im = dy_from_origin - self.ref_offset_y;

        if self.scale == 1.0 {
            self.trace_unscaled(dc_re, dc_im, dc_re, dc_im, 1, 0, false)
        } else {
            let inv_s = 1.0 / self.scale;
            let delta_re = dc_re * inv_s;
            let delta_im = dc_im * inv_s;
            self.trace_rescaled(dc_re, dc_im, delta_re, delta_im, delta_re, delta_im, 1, 0)
        }
    }

    /// Evaluates 4 pixels in lockstep using BLA skipping when valid, diverging cleanly to
    /// scalar completion once any lane escapes, rebases, or transitions to unscaled mode.
    #[inline]
    pub fn evaluate_4_pixels(&self, dx: [f64; 4], dy: [f64; 4]) -> [TrueColor; 4] {
        let dc_re = [
            dx[0] - self.ref_offset_x,
            dx[1] - self.ref_offset_x,
            dx[2] - self.ref_offset_x,
            dx[3] - self.ref_offset_x,
        ];
        let dc_im = [
            dy[0] - self.ref_offset_y,
            dy[1] - self.ref_offset_y,
            dy[2] - self.ref_offset_y,
            dy[3] - self.ref_offset_y,
        ];

        let ref_re = &self.orbit.z_re;
        let ref_im = &self.orbit.z_im;
        let ref_max = ref_re.len() - 1;
        let max_iter = self.max_iterations;
        let bailout = self.bailout_sq;
        let use_bla = self.use_bla();

        if self.scale != 1.0 {
            let s = self.scale;
            let inv_s = 1.0 / s;
            let delta_re = [
                dc_re[0] * inv_s,
                dc_re[1] * inv_s,
                dc_re[2] * inv_s,
                dc_re[3] * inv_s,
            ];
            let delta_im = [
                dc_im[0] * inv_s,
                dc_im[1] * inv_s,
                dc_im[2] * inv_s,
                dc_im[3] * inv_s,
            ];
            let mut u_re = delta_re;
            let mut u_im = delta_im;
            let dc_mag_max = s * max_mag2_4(delta_re, delta_im).sqrt();
            let transition_u_sq = (Self::UNSCALE_MAG_THRESHOLD * inv_s).powi(2);

            let mut ref_idx = 1usize;
            let mut iter = 0u32;

            while iter < max_iter && ref_idx < ref_max {
                if use_bla && ref_idx >= 1 {
                    let max_u2 = max_mag2_4(u_re, u_im);
                    let max_skip = ((max_iter - iter) as usize).min(ref_max - ref_idx);
                    if let Some((node, skip)) = self
                        .orbit
                        .bla
                        .find_rescaled(ref_idx, max_skip, max_u2, inv_s, dc_mag_max)
                    {
                        let mut any_transition = false;
                        for lane in 0..4 {
                            let ur = u_re[lane];
                            let ui = u_im[lane];
                            let nr = node.a_re * ur - node.a_im * ui + node.b_re * delta_re[lane]
                                - node.b_im * delta_im[lane];
                            let ni = node.a_re * ui
                                + node.a_im * ur
                                + node.b_re * delta_im[lane]
                                + node.b_im * delta_re[lane];
                            u_re[lane] = nr;
                            u_im[lane] = ni;
                            let nm2 = nr * nr + ni * ni;
                            if nm2 >= transition_u_sq || !nm2.is_finite() {
                                any_transition = true;
                            }
                        }
                        ref_idx += skip;
                        iter += skip as u32;
                        if any_transition {
                            break;
                        }
                        continue;
                    }
                }

                let zr = ref_re[ref_idx];
                let zi = ref_im[ref_idx];
                let mut any_diverge = false;
                let mut next_u_re = [0.0; 4];
                let mut next_u_im = [0.0; 4];

                for lane in 0..4 {
                    let ur = u_re[lane];
                    let ui = u_im[lane];
                    let dz_r = s * ur;
                    let dz_i = s * ui;
                    let z_r = zr + dz_r;
                    let z_i = zi + dz_i;
                    let z_mag2 = z_r * z_r + z_i * z_i;
                    let dz_mag2 = dz_r * dz_r + dz_i * dz_i;
                    if !(z_mag2 < bailout) || z_mag2 < dz_mag2 {
                        any_diverge = true;
                    }
                    let nr = 2.0 * (zr * ur - zi * ui) + s * (ur * ur - ui * ui) + delta_re[lane];
                    let ni = 2.0 * (zr * ui + zi * ur + s * ur * ui) + delta_im[lane];
                    next_u_re[lane] = nr;
                    next_u_im[lane] = ni;
                    let nm2 = nr * nr + ni * ni;
                    if nm2 >= transition_u_sq || !nm2.is_finite() {
                        any_diverge = true;
                    }
                }

                if any_diverge {
                    break;
                }

                u_re = next_u_re;
                u_im = next_u_im;
                ref_idx += 1;
                iter += 1;
            }

            return core::array::from_fn(|lane| {
                let res = self.trace_rescaled(
                    dc_re[lane],
                    dc_im[lane],
                    delta_re[lane],
                    delta_im[lane],
                    u_re[lane],
                    u_im[lane],
                    ref_idx,
                    iter,
                );
                self.finish_color(dx[lane], dy[lane], res)
            });
        }

        let mut dz_re = dc_re;
        let mut dz_im = dc_im;
        let dc_mag_max = max_mag2_4(dc_re, dc_im).sqrt();
        let mut ref_idx = 1usize;
        let mut iter = 0u32;

        while iter < max_iter && ref_idx < ref_max {
            if use_bla && ref_idx >= 1 {
                let max_dz2 = max_mag2_4(dz_re, dz_im);
                let max_skip = ((max_iter - iter) as usize).min(ref_max - ref_idx);
                if let Some((node, skip)) = self
                    .orbit
                    .bla
                    .find_unscaled(ref_idx, max_skip, max_dz2, dc_mag_max)
                {
                    for lane in 0..4 {
                        let dr = dz_re[lane];
                        let di = dz_im[lane];
                        dz_re[lane] = node.a_re * dr - node.a_im * di + node.b_re * dc_re[lane]
                            - node.b_im * dc_im[lane];
                        dz_im[lane] = node.a_re * di
                            + node.a_im * dr
                            + node.b_re * dc_im[lane]
                            + node.b_im * dc_re[lane];
                    }
                    ref_idx += skip;
                    iter += skip as u32;
                    continue;
                }
            }

            let zr = ref_re[ref_idx];
            let zi = ref_im[ref_idx];
            let mut any_diverge = false;
            let mut next_re = [0.0; 4];
            let mut next_im = [0.0; 4];

            for lane in 0..4 {
                let d_r = dz_re[lane];
                let d_i = dz_im[lane];
                let z_r = zr + d_r;
                let z_i = zi + d_i;
                let z_mag2 = z_r * z_r + z_i * z_i;
                let dz_mag2 = d_r * d_r + d_i * d_i;
                if !(z_mag2 < bailout) || z_mag2 < dz_mag2 {
                    any_diverge = true;
                }
                next_re[lane] = (2.0 * zr + d_r) * d_r - (2.0 * zi + d_i) * d_i + dc_re[lane];
                next_im[lane] = 2.0 * (zr * d_i + zi * d_r + d_r * d_i) + dc_im[lane];
            }

            if any_diverge {
                break;
            }

            dz_re = next_re;
            dz_im = next_im;
            ref_idx += 1;
            iter += 1;
        }

        core::array::from_fn(|lane| {
            let res = self.trace_unscaled(
                dc_re[lane],
                dc_im[lane],
                dz_re[lane],
                dz_im[lane],
                ref_idx,
                iter,
                false,
            );
            self.finish_color(dx[lane], dy[lane], res)
        })
    }

    #[allow(clippy::too_many_arguments)]
    #[inline(always)]
    fn trace_unscaled(
        &self,
        dc_re: f64,
        dc_im: f64,
        mut dz_re: f64,
        mut dz_im: f64,
        mut ref_idx: usize,
        mut iter: u32,
        mut hit_exhausted: bool,
    ) -> (u32, bool) {
        let ref_re = &self.orbit.z_re;
        let ref_im = &self.orbit.z_im;
        let ref_max = ref_re.len() - 1;
        let max_iter = self.max_iterations;
        let bailout = self.bailout_sq;
        let ref_escaped = self.orbit.escaped;
        let use_bla = self.use_bla();
        let dc_mag = (dc_re * dc_re + dc_im * dc_im).sqrt();

        while iter < max_iter {
            if use_bla && ref_idx >= 1 {
                let max_skip = ((max_iter - iter) as usize).min(ref_max.saturating_sub(ref_idx));
                let dz_mag2 = dz_re * dz_re + dz_im * dz_im;
                if let Some((node, skip)) = self
                    .orbit
                    .bla
                    .find_unscaled(ref_idx, max_skip, dz_mag2, dc_mag)
                {
                    let next_re = node.a_re * dz_re - node.a_im * dz_im + node.b_re * dc_re
                        - node.b_im * dc_im;
                    let next_im = node.a_re * dz_im
                        + node.a_im * dz_re
                        + node.b_re * dc_im
                        + node.b_im * dc_re;
                    dz_re = next_re;
                    dz_im = next_im;
                    ref_idx += skip;
                    iter += skip as u32;
                    continue;
                }
            }

            let mut zr = ref_re[ref_idx];
            let mut zi = ref_im[ref_idx];
            let z_r = zr + dz_re;
            let z_i = zi + dz_im;
            let z_mag2 = z_r * z_r + z_i * z_i;

            if !(z_mag2 < bailout) {
                return (iter, hit_exhausted);
            }

            let dz_mag2 = dz_re * dz_re + dz_im * dz_im;
            if z_mag2 < dz_mag2 || ref_idx == ref_max {
                if ref_idx == ref_max && ref_escaped {
                    hit_exhausted = true;
                }
                // Zhuoran rebase: restart delta from Z_0 = 0 so `|dz|` stays tiny.
                dz_re = z_r;
                dz_im = z_i;
                ref_idx = 0;
                zr = 0.0;
                zi = 0.0;
            }

            let next_re = (2.0 * zr + dz_re) * dz_re - (2.0 * zi + dz_im) * dz_im + dc_re;
            let next_im = 2.0 * (zr * dz_im + zi * dz_re + dz_re * dz_im) + dc_im;
            dz_re = next_re;
            dz_im = next_im;
            ref_idx += 1;
            iter += 1;
        }

        (max_iter, hit_exhausted)
    }

    #[allow(clippy::too_many_arguments)]
    #[inline(always)]
    fn trace_rescaled(
        &self,
        dc_re: f64,
        dc_im: f64,
        delta_re: f64,
        delta_im: f64,
        mut u_re: f64,
        mut u_im: f64,
        mut ref_idx: usize,
        mut iter: u32,
    ) -> (u32, bool) {
        let s = self.scale;
        let inv_s = 1.0 / s;

        let ref_re = &self.orbit.z_re;
        let ref_im = &self.orbit.z_im;
        let ref_max = ref_re.len() - 1;
        let max_iter = self.max_iterations;
        let bailout = self.bailout_sq;
        let ref_escaped = self.orbit.escaped;
        let use_bla = self.use_bla();
        let dc_mag = s * (delta_re * delta_re + delta_im * delta_im).sqrt();
        let transition_u_sq = (Self::UNSCALE_MAG_THRESHOLD * inv_s).powi(2);

        let mut hit_exhausted = false;
        let initial_u_mag2 = u_re * u_re + u_im * u_im;
        if iter < max_iter && (initial_u_mag2 >= transition_u_sq || !initial_u_mag2.is_finite()) {
            return self.trace_unscaled(dc_re, dc_im, s * u_re, s * u_im, ref_idx, iter, false);
        }

        while iter < max_iter {
            if use_bla && ref_idx >= 1 {
                let max_skip = ((max_iter - iter) as usize).min(ref_max.saturating_sub(ref_idx));
                let u_mag2 = u_re * u_re + u_im * u_im;
                if let Some((node, skip)) = self
                    .orbit
                    .bla
                    .find_rescaled(ref_idx, max_skip, u_mag2, inv_s, dc_mag)
                {
                    let next_u_re = node.a_re * u_re - node.a_im * u_im + node.b_re * delta_re
                        - node.b_im * delta_im;
                    let next_u_im = node.a_re * u_im
                        + node.a_im * u_re
                        + node.b_re * delta_im
                        + node.b_im * delta_re;
                    u_re = next_u_re;
                    u_im = next_u_im;
                    ref_idx += skip;
                    iter += skip as u32;
                    let new_u_mag2 = u_re * u_re + u_im * u_im;
                    if iter < max_iter && (new_u_mag2 >= transition_u_sq || !new_u_mag2.is_finite())
                    {
                        return self.trace_unscaled(
                            dc_re,
                            dc_im,
                            s * u_re,
                            s * u_im,
                            ref_idx,
                            iter,
                            hit_exhausted,
                        );
                    }
                    continue;
                }
            }

            let mut zr = ref_re[ref_idx];
            let mut zi = ref_im[ref_idx];
            let dz_r = s * u_re;
            let dz_i = s * u_im;
            let z_r = zr + dz_r;
            let z_i = zi + dz_i;
            let z_mag2 = z_r * z_r + z_i * z_i;

            if !(z_mag2 < bailout) {
                return (iter, hit_exhausted);
            }

            let dz_mag2 = dz_r * dz_r + dz_i * dz_i;
            if z_mag2 < dz_mag2 || ref_idx == ref_max {
                if ref_idx == ref_max && ref_escaped {
                    hit_exhausted = true;
                }
                if z_mag2 >= Self::UNSCALE_MAG_THRESHOLD * Self::UNSCALE_MAG_THRESHOLD
                    || !z_mag2.is_finite()
                {
                    return self.trace_unscaled(dc_re, dc_im, z_r, z_i, 0, iter, hit_exhausted);
                }
                u_re = z_r * inv_s;
                u_im = z_i * inv_s;
                ref_idx = 0;
                zr = 0.0;
                zi = 0.0;
            }

            let next_u_re =
                2.0 * (zr * u_re - zi * u_im) + s * (u_re * u_re - u_im * u_im) + delta_re;
            let next_u_im = 2.0 * (zr * u_im + zi * u_re + s * u_re * u_im) + delta_im;
            u_re = next_u_re;
            u_im = next_u_im;
            ref_idx += 1;
            iter += 1;

            let u_mag2 = u_re * u_re + u_im * u_im;
            if u_mag2 >= transition_u_sq || !u_mag2.is_finite() {
                return self.trace_unscaled(
                    dc_re,
                    dc_im,
                    s * u_re,
                    s * u_im,
                    ref_idx,
                    iter,
                    hit_exhausted,
                );
            }
        }

        (max_iter, hit_exhausted)
    }
}
