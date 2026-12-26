# Mathematics review

- **Status:** Planned (written 2026-12-23, not yet sent to a reviewer)
- **Scope:** Questions about the mathematics in the [algorithm guide](../algorithms.md) for a mathematician to review at the level of ideas, without reading code.
- **Dependencies:** Best sent after the `user-formula-compiler` branch merges, because that branch changes the guide and two questions refer to its results

## Contents

- [What is asked](#what-is-asked)
- [Why it is needed](#why-it-is-needed)
- [How to read the guide](#how-to-read-the-guide)
- [Questions](#questions)
- [Other things worth a second opinion](#other-things-worth-a-second-opinion)
- [What to send back](#what-to-send-back)
- [Record](#record)

## What is asked

Read the parts of the algorithm guide listed below and say, for each question, whether the mathematics is sound, wrong, or missing a condition. No Rust is involved. The guide states its formulas without file paths, and its math renders on GitHub.

The questions are ordered by how much depends on the answer. The first five matter most. Any subset is useful.

## Why it is needed

AI agents wrote the code and the guide. The maintainer understands complex numbers and the ideas behind the central algorithm, but is not a mathematician and cannot judge a derivation.

Two kinds of checks exist today:

- **Tests against exact arithmetic.** The fast methods are compared with slow evaluation in high precision, pixel by pixel. These show that the code computes the right picture at the tested locations.
- **Nothing for the reasoning.** No one with mathematical training has read the guide. A formula can pass its tests at the sampled points and still rest on an argument that is wrong, or valid only under a condition nobody wrote down.

This review covers the second kind. It checks the document, not the code. The tests remain what ties the code to the mathematics.

## How to read the guide

- **Start with** [deep-zoom perturbation and BLA](../algorithms.md#deep-zoom-perturbation-and-bla). Questions 1 to 5 are about it.
- **Names:** $`Z_n`$ is the reference orbit, computed in high precision. $`\delta z_n`$ is a pixel's difference from it, held in `f64`. $`\delta c`$ is the pixel's offset from the reference point. "BLA" means bilinear approximation: a stored linear map that replaces many iterations at once. The guide calls using one a skip.
- **Exact equations** for all 32 formulas are in the [formula reference](../formulas.md).
- **Words in `code font`** are names of constants in the source. Their values are given beside them.

## Questions

### 1. Are the skip radii and their merge rule sound?

In [bilinear approximation](../algorithms.md#conformal-and-non-conformal-bilinear-approximation-bla), each leaf replaces one step by $`\delta z' \approx A\,\delta z + B\,\delta c`$ and is declared valid while $`\lvert\delta z\rvert`$ stays below a radius $`r_z`$. Two leaves merge into one map with new radii $`r_z`$ and $`r_c`$.

- Is the merge rule for $`r_z`$ and $`r_c`$ a correct sufficient condition for the merged map to stay within the tolerance of both halves?
- The leaf radius is $`\varepsilon\,k_p\,\lvert Z_n\rvert`$, with $`k_p = 2`$ for degree 2 falling to $`9/502`$ for degree 9. The guide doesn't derive $`k_p`$. What should it be for degree $`p`$, and do the stated values agree?
- The safety factor is 0.49 in parameter mode and 0.98 in Julia mode, justified by "$`B = 0`$ doubles the usable radius per merge". Is that justified?
- For Burning Ship and the conjugate formula, the maps are real $`2\times 2`$ matrices bounded by Frobenius norms. Is that bound valid, and is clamping $`r_z`$ to $`\min(\lvert Z_r\rvert, \lvert Z_i\rvert)`$ enough to keep a skip from crossing a fold?

### 2. Is "too small to see" a valid argument for the skip tolerance?

The tolerance $`\varepsilon`$ was relaxed from $`10^{-12}`$ to $`10^{-7}`$ for speed. The formula branch then measured the result against exact arithmetic: the built-in Mandelbrot was wrong in 133 to 302 of 5,760 pixels at spans from $`10^{-11}`$ to $`10^{-30}`$. About 96% of those pixels also change when the pixel is moved by $`10^{-5}`$ of its width. The conclusion drawn is that the tolerance acts like such a shift and the error is invisible.

- Is that a sound way to reason about the error?
- Is there a bound that relates $`\varepsilon`$ to an equivalent displacement of the pixel, so that the tolerance could be chosen from the pixel size and not by trial?

### 3. Does the rebasing rule remove the need for more reference orbits?

In [rebasing](../algorithms.md#zhuoran-rebasing-and-julia-mode-cancellation-avoidance), a pixel restarts at the beginning of the reference orbit when $`\lvert Z_n + \delta z_n\rvert^2 < \lvert\delta z_n\rvert^2`$, taking $`Z_n + \delta z_n`$ as its new difference.

- Is this criterion enough to keep the difference accurate everywhere, or are there orbits where precision is still lost?
- The Julia variant compares against $`(Z_n - Z_0) + \delta z_n`$, with $`Z_n - Z_0`$ stored in high precision. Is that the right generalization when $`Z_0 \ne 0`$?
- When a pixel outlives the reference orbit, parameter mode rebases and Julia mode continues in plain `f64`. Is the second choice safe at depths where `f64` can't separate neighboring pixels?

### 4. Are the difference recurrences algebraically correct?

[Perturbation delta recurrences](../algorithms.md#perturbation-delta-recurrences) states the recurrences for each formula family. The rescaled forms with $`u_n = \delta z_n / s`$, which this review checked, were [removed](complete/core-code-reduction.md#the-rescaled-loops) on 2026-12-25.

These are identities and can be checked by a computer algebra system:

- The quadratic recurrence and its rescaled real and imaginary parts.
- The higher-degree expansions of $`(Z + \delta z)^p - Z^p`$ for $`p = 3, 4, 5, 6, 9`$.
- The conjugate formula, and the Burning Ship form built on $`\lvert a + b\rvert - \lvert a\rvert`$.
- The three-squaring form of $`z^2 + c`$ used for the reference orbit.

A check in any system would be an independent confirmation that shares nothing with the Rust code or its tests.

### 5. Is the coefficient method for user formulas right, and what are its limits?

The formula branch gives deep zoom to polynomials that the user types. For each reference step it computes, in high precision, the coefficients of

```math
\delta' = \sum_{j+k>0} a_{jk}\,\delta z^j\,\delta c^k
```

and rounds them only at the end. Its plan says that giving each operation its own difference rule fails near a critical point that isn't zero, where the slope nearly cancels, as in $`c\,z\,(1-z)`$ near $`z = 0.5`$. A prototype had up to 119 wrong pixels of 144 with rules and none with coefficients.

- Is that explanation of the failure correct?
- The method is limited to degree 8 in $`c`$ and 48 coefficients. Is anything lost besides the formulas excluded?
- Folds whose axis isn't at zero, such as $`\lvert\mathrm{Re}(z) - 1\rvert`$, are untested. Would the same problem be expected there?
- Skips for these formulas are the next step. What validity condition replaces the one in question 1 when $`c`$ is not simply added?

### 6. How many guard bits does a reference orbit need?

[Guard-bit sizing](../algorithms.md#representation-and-guard-bit-sizing) keeps about 128 bits beyond the depth of the view, whatever the number of iterations.

- Rounding errors in a chaotic orbit grow with every step. Is a fixed number of guard bits justified, for example because a slightly wrong reference orbit is the exact orbit of a nearby point?
- If not, how should the precision depend on the iteration count?

### 7. Are the symmetry rules correct?

[Symmetry](../algorithms.md#reconstruction-interpolation-and-symmetry) lists when a picture mirrors across an axis or through the origin, depending on the degree, the Julia seed and the plane.

- Are the stated cases right, in particular for odd degrees with real or purely imaginary seeds?
- Which of the seven [plane transforms](../algorithms.md#conformal-plane-transforms) preserve which symmetries? The guide says "reflection-preserving planes" without listing them.

### 8. Is the distance estimate valid where it is used?

[Distance estimation](../algorithms.md#analytic-distance-estimation) uses $`d = 0.5\,\lvert z\rvert\,\ln\lvert z\rvert^2 / \lvert dz\rvert`$ for all polynomial degrees.

- Does the same expression hold for degree $`p > 2`$, or does it need a factor that depends on $`p`$?
- On transformed planes the pixel size is multiplied by a finite-difference estimate of the transform's derivative. Is that correct for the planes with a pole at zero?

### 9. Smaller checks

- **Interior tests:** the [cardioid and bulb](../algorithms.md#cardioid-and-period-2-bulb-rejection) inequalities for the Mandelbrot set.
- **Cycle detection:** comparing an iterate with a saved one within a tolerance. Can it call a slowly escaping point interior?
- **Smooth coloring:** the estimators in [smooth coloring](../algorithms.md#smooth-coloring-and-palettes).
- **Reference choice:** the search in [reference orbit selection](../algorithms.md#reference-orbit-selection-and-exhaustion-criterion) takes the candidate that lasts longest. Is "longest-lived" the right goal?

## Other things worth a second opinion

These are not mathematics. They suit a reviewer who also knows the original XaoS and its users.

- **The reuse algorithm:** [pixel reuse](../algorithms.md#pixel-reuse-and-symmetry) describes Hubička's approximation step as a dynamic program with a squared-distance cost. Is the description correct, and is there a simpler way to explain it? The maintainer has found it hard to follow for years.
- **Shared links:** this program writes links that begin with the address of the original's web version. [Loose end 7](loose-ends.md#7-shared-links-point-to-upstreams-site) records that nobody has checked whether that site accepts them.
- **How the two projects relate:** this program reads the original's files and reuses its examples and tutorials. Whether it is a successor, a sibling or an experiment has not been discussed with the XaoS maintainers.

## What to send back

Any form is fine: notes, an email, comments on the guide. For each question, the most useful answers are:

- **Sound,** if the reasoning holds.
- **Wrong,** with the step that fails or a counterexample.
- **Missing a condition,** with the condition.
- **Can't tell from the text,** which means the guide needs rewriting there.

Scripts from a computer algebra system are welcome and can be kept in the repository as an independent check.

## Record

Add the date and outcome as answers arrive. A correction goes into the algorithm guide. A mathematical error that affects pictures also goes into [loose ends](loose-ends.md) with a test location.

| Question | Outcome |
| --- | --- |
| 1. Skip radii and merge rule | Not reviewed |
| 2. Skip tolerance argument | Not reviewed |
| 3. Rebasing rule | Not reviewed |
| 4. Difference recurrences | Not reviewed |
| 5. Coefficient method | Not reviewed |
| 6. Guard bits | Not reviewed |
| 7. Symmetry rules | Not reviewed |
| 8. Distance estimate | Not reviewed |
| 9. Smaller checks | Not reviewed |
