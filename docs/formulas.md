# Fractal formulas and plane transforms

This reference documents all **32 built-in fractal formulas** (31 ported from [XaoS](https://github.com/xaos-project/XaoS) plus **Burning Ship**) and **7 conformal plane transforms** supported by `xaos-rs`, with rendered mathematical definitions, initialization and termination rules matching the engine, capability flags, and links to external mathematical documentation.

- For how the engine evaluates, accelerates, and colors these formulas, see the [algorithm guide](algorithms.md) and the [architecture guide](architecture.md).
- For selecting formulas, planes, and Julia seeds interactively or from scripts, see the [user guide](user-guide.md) and the [type declarations](../types/xaos.d.ts).

## Contents

- [Coordinate pipeline and initialization rules](#coordinate-pipeline-and-initialization-rules)
- [User formulas](#user-formulas)
- [Plane transforms](#plane-transforms)
- [Formula summary](#formula-summary)
- [Multibrots and folded powers](#multibrots-and-folded-powers)
- [Newton fractals](#newton-fractals)
- [Barnsley fractals](#barnsley-fractals)
- [Classic, multi-state and rational fractals](#classic-multi-state-and-rational-fractals)
- [Geometric and IFS fractals](#geometric-and-ifs-fractals)

## Coordinate pipeline and initialization rules

For every pixel, its complex viewport coordinate $\mu = x + iy$ is first mapped through the active **plane transform** $w = P(\mu)$. The mapped coordinate $w$ then initializes the orbit state $(z_{\text{init}}, p)$ according to the active mode and the formula's `start_zero` metadata flag:

- **Julia mode** (fixed seed $s \in \mathbb{C}$, stored in arbitrary-precision `BigFixed`):

```math
z_{\text{init}} = w, \qquad p = s
```

- **Parameter mode with `start_zero = true`** (`newton`, `newton4`, `barnsley`, `barnsley2`, `barnsley3`, `octo`, `magnet`, `magnet2`):

```math
z_{\text{init}} = \delta_{z_0}, \qquad p = w
```

- **Parameter mode with `start_zero = false`** (begins at the first iterate from $0$, e.g. $0^d + c = c$):

```math
z_{\text{init}} = w + \delta_{z_0}, \qquad p = w
```

where $\delta_{z_0}$ is the user-configurable `z0_offset` (default $0 + 0i$).

> **Note on XaoS initialization swaps:** Four kernels (`newton`, `newton4`, `octo`, `mlambda`) swap $(z_{\text{init}}, p)$ on entry to match upstream `XaoS/src/engine/formulas.cpp`. Each formula section below states the resulting effective $(z_0, c)$ or $(z_0, \lambda)$ directly.

You can also [write your own formula](user-guide.md#write-your-own-formula). See [user formulas](#user-formulas) for the language.

## User formulas

The formula ID `user` stands for a formula written in the language of the original XaoS. It has two expressions: the **formula** computes the next $z$, and the **initial value** computes the first one. The defaults, which XaoS files can leave out, are `(abs(re(z))+i*abs(im(z)))^2+c` and `0`. An orbit escapes when $\lvert z \rvert^2$ reaches the bailout, 4 by default, or is no longer a number.

User formulas work in every plane, in Julia mode and with every coloring mode. Distance estimation needs a formula with deep zoom and without `re`, `im`, `abs`, `rabs`, `exp`, `sin`, `cos`, `sinh`, `cosh` and division by anything that contains `z` or `c`. User formulas have no boundary tracing.

A user formula has deep zoom if both expressions use only `z`, `c`, constants, `+`, `-`, `*`, positive integer powers and division by constants. The formula, but not the initial value, can also use `re`, `im`, `rabs`, `abs` of a real value, `exp`, `sin`, `cos`, `sinh`, `cosh`, division by any value and negative integer powers. Each different one counts as one, a division as two, and the limit is eight. `sin` and `cos` of the same value count as two together, and so do `sinh` and `cosh`. A negative power doesn't work with an initial value of `0`. `(abs(re(z))+i*abs(im(z)))^2+c` has deep zoom, `abs(z)+c` doesn't, because it takes the absolute value of a complex number. As for `mandel`, the plane must be `mu` and the offset zero. High powers can exceed the limit on the number of terms: `z^9+c` has deep zoom, `z^60+c` doesn't. Real parts and absolute values go up to the eighth power. Deep views are accurate but several times slower than those of built-in formulas, and often slower still with `re`, `im`, `abs`, `rabs`, functions or division. Where `exp` or another function takes a quotient, as in `exp(1/z)`, a few pixels can be wrong if their orbits come very close to the pole.

A formula mirrors across the real axis, which saves time, if all its constants are real and it uses only arithmetic, integer powers, `re`, `abs`, `rabs`, `exp`, and trigonometric and hyperbolic functions other than inverses. The initial value must meet the same conditions, and so must the plane, offset and Julia seed as for `mandel`.

| Element | Meaning |
| --- | --- |
| `z`, `c`, `p`, `n` | Current value, plane point or Julia seed, previous `z` (first 0), and iteration number, which is 1, 1, 2, 3 and so on |
| `i`, `e`, `pi`, `pi_2`, `pi2` | Constants. `pi_2` is half of pi and `pi2` is twice pi |
| `rnd`, `rand(x)` | A constant that depends on the formula's text, and a random number for each point and step |
| `{3,2}` or `[3;2]` | The complex number $3 + 2i$ |
| `+ - * / ^` | Operators. All of them group from the left, so `2^3^2` is 64 |
| `2z`, `z(z+c)` | Implied multiplication, which ranks with `*`, so `1/2z` is `(1/2)*z` |
| `re`, `im`, `abs`, `rabs` | Real part, imaginary part, modulus, and absolute value of the real part |
| `sqr`, `sqrt`, `inv`, `pow(z,x)` | Square, square root, reciprocal and power. `powi`, `powd` and `powdc` are variants of `pow` |
| `rtni(z,n,k)` | The k-th n-th root |
| `exp`, `log`, `log2`, `log10`, `logn(b,z)` | Exponential and logarithms. `ln` is the same as `log`, and `logcn` the same as `logn` |
| `sin`, `cos`, `tan`, `cot`, `asin`, `acos`, `atan`, `acot` | Trigonometry |
| `sinh`, `cosh`, `tanh`, `coth` | Hyperbolic functions |

Upper and lower case are the same. Arguments are separated by `,` or `;`. A sign at the start or after `(`, `*`, `/` or `^` belongs to the number that follows, so `-2^2` is 4 but `-z^2` is `-(z^2)`. `0^0` is 1, and any other power of zero is 0.

If the initial value is empty, the orbit starts at `c` plus `z0_offset`. The built-in Mandelbrot formulas start there too. With `0`, `z^2+c` draws the same shapes, but each point takes one more step, which shifts the colors. In Julia mode it always starts at the pixel.

Most XaoS formulas give the same image. These differ on purpose:

- **`n`** always starts at 1. In XaoS, a formula with an initial value starts with whatever the previous pixel left behind.
- **`p` and the first escape test** follow the actual orbit when there is an initial value.
- **`sqr`, `inv` and `rtni`** work as named. In XaoS they are broken, which also affects its `heart` example.
- **Julia mode** ignores the initial value. In XaoS a constant one makes the whole image a single color.
- **`rand` and `rnd`** give the same values every time, so exports match the screen.
- **`atan2`, `ceil`, `floor`, `sign`, `trunc`, `rad` and `deg`** are errors. XaoS accepts them but never implemented them.
- **`z**2`** is an error, with a hint to use `^`. XaoS reads it as `z*2`.

## Plane transforms

Before evaluation, `PlaneTransform` maps each viewport coordinate $\mu = x + iy$ into the formula plane $w = P(\mu)$. Complex reciprocals use Smith's overflow-safe algorithm. For all planes with a pole at $\mu = 0$, finite inputs satisfying $`\max(\lvert \mathrm{Re}\mu \rvert, \lvert \mathrm{Im}\mu \rvert) < 10^{-12}`$ (or producing non-finite output) return exterior iteration $0$ for divergent formulas and interior for convergent formulas (`newton`, `newton4`).

| Plane ID | UI Label | Formula $w = P(\mu)$ | Notes & References |
| --- | --- | --- | --- |
| `mu` | `μ` | $w = \mu$ | Identity Cartesian plane. Required for deep-zoom perturbation. |
| `inv-mu` | `1/μ` | $w = \dfrac{1}{\mu}$ | Complex inversion exchanging $0 \leftrightarrow \infty$. Pole at $\mu = 0$. |
| `inv-mu-plus-quarter` | `1/(μ + 0.25)` | $w = \dfrac{1}{\mu} + \dfrac{1}{4}$ | Inversion centered at the Mandelbrot cusp $c = \tfrac{1}{4}$, unfolding it into parabolic bands (note: label reflects XaoS naming; code computes $1/\mu + 0.25$). Pole at $\mu = 0$. |
| `lambda` | `λ` | $w = \dfrac{\mu}{2} - \dfrac{\mu^2}{4} = \dfrac{\mu(2 - \mu)}{4}$ | Quadratic conjugation relating the [logistic map](https://en.wikipedia.org/wiki/Logistic_map) parameter $\mu$ to Mandelbrot $c$. |
| `inv-lambda` | `1/λ` | $w = \dfrac{1}{2\mu} - \dfrac{1}{4\mu^2}$ | Logistic conjugation composed with reciprocal inversion. Pole at $\mu = 0$. |
| `inv-lambda-minus-one` | `1/(λ - 1)` | $w = \dfrac{1/\mu + 1}{2} - \dfrac{(1/\mu + 1)^2}{4} = \dfrac{1 - 1/\mu^2}{4}$ | Shifted reciprocal logistic plane (note: label reflects XaoS naming; code computes `to_lambda(1/μ + 1)`). Pole at $\mu = 0$. |
| `inv-mu-minus-feigenbaum` | `1/(μ - 1.40115)` | $w = \dfrac{1}{\mu} - 1.40115$ | Inversion centered near the Myrberg–Feigenbaum accumulation point $`c_\infty \approx -1.401155\ldots`$ ([Feigenbaum constants](https://en.wikipedia.org/wiki/Feigenbaum_constants)). Note: label reflects XaoS naming; code computes $1/\mu - 1.40115$. Pole at $\mu = 0$. |

## Formula summary

IDs match the `shortname` strings accepted by saved positions and `xaos.selectFormula(...)`. Perturbation requires the `mu` plane and $\delta_{z_0} = 0$. Boundary tracing (`btrace`) requires the `mu` plane and Parameter mode. Periodicity detection runs only in Parameter mode without perturbation, so a "Yes" has no effect in a Julia default view.

| ID | Display Name | Category | Default Mode (Seed) | Default $R^2$ | Perturb + BLA | Analytic DE | `btrace` | Periodicity | Smooth Mode |
| --- | --- | --- | --- | --- | :---: | :---: | :---: | :---: | --- |
| `mandel` | Mandelbrot | Mandelbrot Powers | Param | `4` | Yes ($\mathbb{C}$) | Yes | Yes | Yes | Degree $2$ |
| `mandel3` | Mandelbrot³ | Mandelbrot Powers | Param | `4` | Yes ($\mathbb{C}$) | Yes | Yes | Yes | Degree $3$ |
| `mandel4` | Mandelbrot⁴ | Mandelbrot Powers | Param | `4` | Yes ($\mathbb{C}$) | Yes | Yes | Yes | Degree $4$ |
| `mandel5` | Mandelbrot⁵ | Mandelbrot Powers | Param | `4` | Yes ($\mathbb{C}$) | Yes | Yes | Yes | Degree $5$ |
| `mandel6` | Mandelbrot⁶ | Mandelbrot Powers | Param | `4` | Yes ($\mathbb{C}$) | Yes | Yes | Yes | Degree $6$ |
| `mandel9` | Mandelbrot⁹ | Mandelbrot Powers | Param | `4` | Yes ($\mathbb{C}$) | Yes | Yes | Yes | Degree $9$ |
| `mbar` | Mandelbar | Mandelbrot Variants | Param | `4` | Yes ($\mathbb{R}^{2\times 2}$) | No | No | Yes | Degree $2$ |
| `burningship` | Burning Ship | Mandelbrot Variants | Param | `4` | Yes ($\mathbb{R}^{2\times 2}$) | No | No | Yes | Degree $2$ |
| `mlambda` | Lambda | Mandelbrot Variants | Julia ($0.5$) | `4` | No | No | No | No | Log-ratio |
| `trice` | Triceratops | Mandelbrot Variants | Param | `4` | No | No | No | Yes | Log-ratio |
| `phoenix` | Phoenix | Memory | Julia ($0.56667 - 0.5i$) | `4` | No | No | No | Yes | Log-ratio |
| `manowar` | Manowar | Memory | Param | `4` | No | No | No | No | Log-ratio |
| `spider` | Spider | Memory | Param | `4` | No | No | No | No | Log-ratio |
| `octo` | Octo | Memory | Param | `4` | No | No | No | No | Log-ratio |
| `magnet` | Magnet 1 | Magnet | Param | `4` | No | No | No | Yes | Log-ratio |
| `magnet2` | Magnet 2 | Magnet | Param | `4` | No | No | No | Yes | Log-ratio |
| `catseye` | Catseye | Other | Param | `4` | No | No | No | Yes | Log-ratio |
| `beryl` | Beryl | Other | Julia ($1$) | `4` (fixed) | No | No | No | No | Discrete |
| `newton` | Newton ($z^3 - 1$) | Newton | Param | `4` | No | No | No | No | Log-ratio |
| `newton4` | Newton ($z^4 - 1$) | Newton | Param | `4` | No | No | No | No | Log-ratio |
| `sier` | Sierpinski | Sierpinski | Julia ($0.5 + 0.8660254i$) | `4` (fixed) | No | No | No | No | Discrete |
| `goldsier` | Golden Sierpinski | Sierpinski | Julia ($0.5 + 0.8660254i$) | `4` (fixed) | No | No | No | No | Discrete |
| `carpet` | Sierpinski Carpet | Sierpinski | Julia ($1 + i$) | `4` (fixed) | No | No | No | No | Discrete |
| `carpet4` | Carpet 4 | Sierpinski | Julia ($1 + i$) | `4` (fixed) | No | No | No | No | Discrete |
| `barnsley` | Barnsley 1 | Barnsley | Julia ($-0.6 + 1.1i$) | `4` | No | No | No | No | Log-ratio |
| `barnsley2` | Barnsley 2 | Barnsley | Julia ($-0.6 + 1.1i$) | `4` | No | No | No | No | Log-ratio |
| `barnsley3` | Barnsley 3 | Barnsley | Julia ($0.4i$) | `4` | No | No | No | No | Log-ratio |
| `symbarn` | Symmetric Barnsley | Barnsley | Julia ($1.3 + 1.3i$) | `4` (scaled) | No | No | No | No | Log-ratio |
| `koch` | Koch Snowflake | Snowflakes & Circles | Param | `4` (fixed) | No | No | No | No | Discrete |
| `hornflake` | Hornflake | Snowflakes & Circles | Param | `4` (fixed) | No | No | No | No | Discrete |
| `circle7` | Circle 7 | Snowflakes & Circles | Julia ($0$) | `4` (fixed) | No | No | No | No | Discrete |
| `clock` | Clock | Snowflakes & Circles | Julia ($0$) | `4` (fixed) | No | No | No | No | Discrete |

## Multibrots and folded powers

### `mandel`: Mandelbrot

```math
z_{n+1} = z_n^2 + c
```

With $z_n = x_n + i y_n$ and $c = c_r + i c_i$:

```math
x_{n+1} = x_n^2 - y_n^2 + c_r, \qquad y_{n+1} = 2 x_n y_n + c_i
```

- **Default view:** center $(-0.75, 0)$, span $2.5 \times 2.5$, bailout $R^2 = 4$.
- **Initialization:** Parameter mode sets $`z_0 = w + \delta_{z_0},\; c = w`$; Julia mode sets $`z_0 = w,\; c = s`$.
- **Analytical interior checks** (when $R^2 \ge 4$, Parameter mode, $\delta_{z_0} = 0$):
  - **Main cardioid:** with $x_m = c_r - \tfrac{1}{4}$ and $q = x_m^2 + c_i^2$, inside if $q(q + x_m) \le \tfrac{1}{4} c_i^2$.
  - **Period-2 bulb:** inside if $(c_r + 1)^2 + c_i^2 \le \tfrac{1}{16}$.
- **Capabilities:** Deep-zoom perturbation with conformal $\mathbb{C}$ BLA, analytic DE, boundary tracing, periodicity detection, degree-2 smooth potential.
- **Documentation:** [Mandelbrot set — Wikipedia](https://en.wikipedia.org/wiki/Mandelbrot_set) · [Julia set — Wikipedia](https://en.wikipedia.org/wiki/Julia_set) · [Mandelbrot Set — Wolfram MathWorld](https://mathworld.wolfram.com/MandelbrotSet.html) · [The Mandelbrot at a Glance — Paul Bourke](https://paulbourke.net/fractals/mandelbrot/) · [Mu-Ency — Robert Munafo](https://mrob.com/pub/muency/)

### `mandel3`, `mandel4`, `mandel5`, `mandel6`, `mandel9`: Higher-Power Multibrot Sets

```math
z_{n+1} = z_n^d + c, \qquad d \in \{3, 4, 5, 6, 9\}
```

Closed-form real/imaginary expansions avoid transcendental calls in the inner loop (writing $`x = x_n,\; y = y_n,\; r = x^2,\; s = y^2`$):

- **`mandel3` ($d = 3$, 2-fold symmetry):**

```math
x_{n+1} = x(r - 3s) + c_r, \qquad y_{n+1} = y(3r - s) + c_i
```

- **`mandel4` ($d = 4$, 3-fold symmetry):**

```math
x_{n+1} = r^2 - 6rs + s^2 + c_r, \qquad y_{n+1} = 4xy(r - s) + c_i
```

- **`mandel5` ($d = 5$, 4-fold symmetry):** Computed as $z \cdot z^4 + c$ with $`(r_4, i_4) = \bigl(r^2 - 6rs + s^2,\; 4xy(r - s)\bigr)`$:

```math
x_{n+1} = x r_4 - y i_4 + c_r, \qquad y_{n+1} = x i_4 + y r_4 + c_i
```

- **`mandel6` ($d = 6$, 5-fold symmetry):** Computed as $(z^3)^2 + c$ with $`(r_3, i_3) = \bigl(x(r - 3s),\; y(3r - s)\bigr)`$:

```math
x_{n+1} = r_3^2 - i_3^2 + c_r, \qquad y_{n+1} = 2 r_3 i_3 + c_i
```

- **`mandel9` ($d = 9$, 8-fold symmetry):** Computed as $(z^3)^3 + c$ (added to XaoS by Zoltán Kovács):

```math
x_{n+1} = r_3(r_3^2 - 3 i_3^2) + c_r, \qquad y_{n+1} = i_3(3 r_3^2 - i_3^2) + c_i
```

- **Default view:** center $(0, 0)$, span $2.5 \times 2.5$, bailout $R^2 = 4$.
- **Capabilities:** All five support deep-zoom perturbation with conformal $\mathbb{C}$ BLA, analytic DE, boundary tracing, periodicity detection, and degree-$`d`$ smooth potential.
- **Documentation:** [Multibrot set — Wikipedia](https://en.wikipedia.org/wiki/Multibrot_set) · [Fractal Types — XaoS GitHub Wiki](https://github.com/xaos-project/XaoS/wiki/Fractal-Types)

### `burningship`: Burning Ship

First described by Michael Michelitsch and Otto E. Rössler (1992). Added to `xaos-rs` as a bonus formula beyond XaoS's original 31.

```math
z_{n+1} = \bigl(\lvert \mathrm{Re}(z_n) \rvert + i\,\lvert \mathrm{Im}(z_n) \rvert\bigr)^2 + c
```

```math
x_{n+1} = x_n^2 - y_n^2 + c_r, \qquad y_{n+1} = 2 \lvert x_n \rvert \lvert y_n \rvert + c_i
```

- **Default view:** center $(-0.4, -0.5)$, span $3.2 \times 3.2$, bailout $R^2 = 4$.
- **Capabilities:** Non-conformal folding prevents complex-scalar BLA and analytic DE; deep-zoom perturbation uses `RealBlaTable` ($2 \times 2$ real Jacobian matrices with fold-axis radius clamping). Supports periodicity detection and degree-2 smooth potential.
- **Documentation:** [Burning Ship fractal — Wikipedia](https://en.wikipedia.org/wiki/Burning_Ship_fractal) · [Burning Ship Fractal — Paul Bourke](https://paulbourke.net/fractals/burnship/)

## Newton fractals

Newton fractals apply the [Newton–Raphson method](https://en.wikipedia.org/wiki/Newton%27s_method) to $f(z) = z^k - 1 = 0$, coloring points by iterations required to converge (or by basin root under **Color Decomposition**). Both formulas swap $(z_{\text{init}}, p)$ on entry so Parameter mode starts at $z_0 = w$ with perturbation offset $p = \delta_{z_0}$ (default $0$).

- **Termination:** Converges when $\lvert z_{n+1} - z_n \rvert^2 \le 10^{-6}$ (`CONVERGENCE_EPS_SQ`), or classifies as interior if iterations exhaust or the denominator hits the pole guard ($\le 10^{-30}$).
- **Julia mode:** Disabled (`supports_julia = false`).
- **Smoothing:** Log-ratio convergence smoothing.

### `newton`: Newton ($z^3 - 1$)

```math
z_{n+1} = z_n - \frac{z_n^3 - 1}{3 z_n^2} + p = \frac{2}{3} z_n + \frac{1}{3 z_n^2} + p
```

With $d = (x_n^2 + y_n^2)^2$ (pole guard $d \le 10^{-30}$):

```math
x_{n+1} = \frac{2}{3} x_n + \frac{x_n^2 - y_n^2}{3d} + p_r, \qquad y_{n+1} = \frac{2}{3} y_n - \frac{2 x_n y_n}{3d} + p_i
```

- **Roots (for $p = 0$):** $`1,\; -\tfrac{1}{2} + i\tfrac{\sqrt{3}}{2},\; -\tfrac{1}{2} - i\tfrac{\sqrt{3}}{2}`$.
- **Default view:** center $(0, 0)$, span $2.5 \times 2.5$.
- **Documentation:** [Newton fractal — Wikipedia](https://en.wikipedia.org/wiki/Newton_fractal) · [Newton's Method — Wolfram MathWorld](https://mathworld.wolfram.com/NewtonsMethod.html)

### `newton4`: Newton ($z^4 - 1$)

Added to XaoS by Andreas Madritsch.

```math
z_{n+1} = z_n - \frac{z_n^4 - 1}{4 z_n^3} + p = \frac{3}{4} z_n + \frac{1}{4 z_n^3} + p
```

With $d = (x_n^2 + y_n^2)^3$ (pole guard $d \le 10^{-30}$):

```math
x_{n+1} = \frac{x_n}{4}\!\left(3 + \frac{x_n^2 - 3 y_n^2}{d}\right) + p_r, \qquad y_{n+1} = \frac{y_n}{4}\!\left(3 + \frac{y_n^2 - 3 x_n^2}{d}\right) + p_i
```

- **Roots (for $p = 0$):** $`\pm 1,\; \pm i`$.
- **Default view:** center $(0, 0)$, span $2.5 \times 2.5$.
- **Documentation:** [Newton fractal — Wikipedia](https://en.wikipedia.org/wiki/Newton_fractal) · [Newton's Method — Wolfram MathWorld](https://mathworld.wolfram.com/NewtonsMethod.html)

## Barnsley fractals

Inspired by Michael Barnsley's *Fractals Everywhere* (1988) and popularized in Fractint, these discontinuous complex maps split the plane along a sign boundary. All four default to **Julia mode**, use bailout $R^2 = 4$, and use log-ratio escape smoothing. In Parameter mode, `barnsley`, `barnsley2`, and `barnsley3` set `start_zero = true` ($`z_0 = \delta_{z_0},\; c = w`$), while `symbarn` starts at $z_0 = w + \delta_{z_0}$.

### `barnsley`: Barnsley 1

```math
z_{n+1} = \begin{cases}
(z_n - 1)\,c & \text{if } \mathrm{Re}(z_n) \ge 0 \\
(z_n + 1)\,c & \text{if } \mathrm{Re}(z_n) < 0
\end{cases}
```

- **Default view:** Julia mode ($c = -0.6 + 1.1i$), center $(0, 0)$, span $2.5 \times 2.5$.

### `barnsley2`: Barnsley 2

Added to XaoS by Andreas Madritsch. Switches branches on the sign of $`\mathrm{Im}(z_n c) = x_n c_i + y_n c_r`$:

```math
z_{n+1} = \begin{cases}
(z_n - 1)\,c & \text{if } \mathrm{Im}(z_n c) \ge 0 \\
(z_n + 1)\,c & \text{if } \mathrm{Im}(z_n c) < 0
\end{cases}
```

- **Default view:** Julia mode ($c = -0.6 + 1.1i$), center $(0, 0)$, span $2.5 \times 5.5$.

### `barnsley3`: Barnsley 3

Added to XaoS by Árpád Fekete (matching XaoS's exact $`\mathrm{Re}(z_n) \le 0`$ branch):

```math
z_{n+1} = \begin{cases}
z_n^2 - 1 & \text{if } \mathrm{Re}(z_n) > 0 \\
z_n^2 - 1 + c\,\mathrm{Re}(z_n) & \text{if } \mathrm{Re}(z_n) \le 0
\end{cases}
```

- **Default view:** Julia mode ($c = 0.4i$), center $(0, 0)$, span $2.5 \times 3.5$.

### `symbarn`: Symmetric Barnsley

Added to XaoS by Árpád Fekete. Applies sign folding symmetrically to both real and imaginary axes:

```math
z_{n+1} = \bigl[z_n - \sigma(\mathrm{Re} z_n) - i\,\sigma(\mathrm{Im} z_n)\bigr]\,c, \qquad
\sigma(t) = \begin{cases} +1 & \text{if } t \ge 0 \\ -1 & \text{if } t < 0 \end{cases}
```

- **Bailout:** Scaled magnitude check $\tfrac{1}{4}\lvert z_n \rvert^2 \ge R^2$ (default $R^2 = 4$, i.e. escape radius $\lvert z_n \rvert \ge 4$).
- **Default view:** Julia mode ($c = 1.3 + 1.3i$), center $(0, 0)$, span $8.0 \times 1.0$.

- **Documentation (Barnsley family):** [Michael Barnsley — Wikipedia](https://en.wikipedia.org/wiki/Michael_Barnsley) · [Fractint Official Documentation](https://fractint.org/) · [Fractal Types — XaoS GitHub Wiki](https://github.com/xaos-project/XaoS/wiki/Fractal-Types)

## Classic, multi-state and rational fractals

### `mbar`: Mandelbar (Tricorn)

Studied by Crowe, Hasson, Rippon, and Strain (1989); added to XaoS by Árpád Fekete. Replaces $z_n$ with its complex conjugate $`\bar{z}_n`$, giving 3-fold symmetry:

```math
z_{n+1} = \bar{z}_n^2 + c
```

```math
x_{n+1} = x_n^2 - y_n^2 + c_r, \qquad y_{n+1} = -2 x_n y_n + c_i
```

- **Default view:** Parameter mode, center $(0, 0)$, span $2.5 \times 3.5$, bailout $R^2 = 4$.
- **Capabilities:** Deep-zoom perturbation with non-conformal `RealBlaTable` ($\mathbb{R}^{2\times 2}$), periodicity detection, degree-2 smooth potential.
- **Documentation:** [Tricorn (mathematics) — Wikipedia](https://en.wikipedia.org/wiki/Tricorn_(mathematics)) · [Tricorn Fractal — Paul Bourke](https://paulbourke.net/fractals/tricorn/)

### `mlambda`: Lambda (Complex Logistic Map)

Complex extension of the logistic population map, added to XaoS by Árpád Fekete (from Fractint):

```math
z_{n+1} = \lambda\, z_n (1 - z_n)
```

- **Initialization (swapped $`(z, p)`$):** Default Julia mode (`seed` $= 0.5$) starts at the critical point $z_0 = s = \tfrac{1}{2}$ and varies $\lambda = w$ across the plane (**MandelLambda**). Switching to Parameter mode sets $z_0 = w$ and $\lambda = w + \delta_{z_0}$.
- **Default view:** center $(0, 0)$, span $2.5 \times 5.5$, bailout $R^2 = 4$.
- **Documentation:** [Logistic map — Wikipedia](https://en.wikipedia.org/wiki/Logistic_map) · [Fractint Official Documentation](https://fractint.org/)

### `phoenix`: Phoenix

Discovered by Shigehiro Ushiki (1988). A quadratic map with one-step orbit memory $z_{n-1}$:

```math
z_{n+1} = z_n^2 + \mathrm{Re}(p) + \mathrm{Im}(p)\, z_{n-1}, \qquad z_{-1} = 0
```

Note that the real and imaginary parts of $p$ act as two **real** scalar coefficients multiplying $1$ and $z_{n-1}$, respectively.

- **Default view:** Julia mode ($p = 0.56667 - 0.5i$), center $(0, 0)$, span $2.5 \times 2.5$, bailout $R^2 = 4$.
- **Capabilities:** Periodicity detection in Parameter mode, log-ratio smoothing.
- **Documentation:** [Phoenix Julia — Paul Bourke](https://paulbourke.net/fractals/phoenix_julia/) · [Julia set — Wikipedia](https://en.wikipedia.org/wiki/Julia_set) · [Fractint Official Documentation](https://fractint.org/)

### `manowar`: Manowar

Classic Fractint formula (Scott Taylor and Lee Skinner), added to XaoS by Árpád Fekete. Adds the previous iterate $z_{n-1}$ as a memory term:

```math
z_{n+1} = z_n^2 + z_{n-1} + c, \qquad z_{-1} = z_0
```

- **Default view:** Parameter mode, center $(0, 0)$, span $2.5 \times 2.5$, bailout $R^2 = 4$.
- **Documentation:** [Fractint Official Documentation](https://fractint.org/) · [Fractal Types — XaoS GitHub Wiki](https://github.com/xaos-project/XaoS/wiki/Fractal-Types)

### `spider`: Spider

Classic Fractint formula (Scott Taylor and Lee Skinner), added to XaoS by Árpád Fekete. Couples the iterate with a dynamically updated parameter $c_n$:

```math
z_{n+1} = z_n^2 + c_n, \qquad c_{n+1} = \frac{c_n}{2} + z_{n+1}
```

- **Initialization:** $c_0 = w$ in Parameter mode; $c_0 = s$ in Julia mode.
- **Default view:** Parameter mode, center $(0, 0)$, span $2.5 \times 4.5$, bailout $R^2 = 4$.
- **Documentation:** [Fractint Official Documentation](https://fractint.org/) · [Fractal Types — XaoS GitHub Wiki](https://github.com/xaos-project/XaoS/wiki/Fractal-Types)

### `octo`: Octo

Cubic recurrence with delayed linear feedback and eightfold-like symmetry:

```math
z_{n+1} = z_n^3 + u_n, \qquad u_{n+1} = z_n + c, \qquad u_0 = 0
```

Equivalently, $z_1 = z_0^3$ and $z_{n+1} = z_n^3 + z_{n-1} + c$ for $n \ge 1$.

- **Initialization (swapped $`(z, p)`$):** Parameter mode sets $`z_0 = w,\; c = \delta_{z_0}`$; Julia mode sets $`z_0 = s,\; c = w`$.
- **Bailout:** Tests $\lvert u_n \rvert^2 \ge R^2$ (default $R^2 = 4$).
- **Default view:** center $(0, 0)$, span $2.5 \times 2.5$.
- **Documentation:** [Fractal Types — XaoS GitHub Wiki](https://github.com/xaos-project/XaoS/wiki/Fractal-Types)

### `trice`: Triceratops

Added to XaoS by Árpád Fekete:

```math
z_{n+1} = \frac{z_n(z_n + 1)}{2} + c
```

```math
x_{n+1} = \frac{x_n^2 - y_n^2 + x_n}{2} + c_r, \qquad y_{n+1} = x_n y_n + \frac{y_n}{2} + c_i
```

- **Default view:** Parameter mode, center $(0, 0)$, span $2.5 \times 4.5$, bailout $R^2 = 4$.
- **Capabilities:** Periodicity detection, log-ratio smoothing.
- **Documentation:** [Fractal Types — XaoS GitHub Wiki](https://github.com/xaos-project/XaoS/wiki/Fractal-Types)

### `catseye`: Catseye

Added to XaoS by Árpád Fekete. Rational map balancing a variable and its reciprocal:

```math
z_{n+1} = \frac{z_n}{c} + \frac{c}{z_n}
```

- **Pole guards & bailout:** Returns interior immediately if $\lvert c \rvert^2 \le 10^{-30}$, and exterior discrete if $\lvert z_n \rvert^2 \le 10^{-30}$. Escapes when $\lvert z_n \rvert^2 - 10^{-8} \ge R^2$ (default $R^2 = 4$, reproducing XaoS's workaround avoiding an empty circle at $R^2 = 4$).
- **Default view:** Parameter mode, center $(0, 0)$, span $2.5 \times 4.5$.
- **Documentation:** [Fractal Types — XaoS GitHub Wiki](https://github.com/xaos-project/XaoS/wiki/Fractal-Types)

### `magnet`: Magnet 1

Derived from statistical-mechanics renormalization transformations on hierarchical Ising lattices (related to the [Lee–Yang theorem](https://en.wikipedia.org/wiki/Lee%E2%80%93Yang_theorem)), popularized in Peitgen & Richter's *The Beauty of Fractals* (1986):

```math
z_{n+1} = \left(\frac{z_n^2 + c - 1}{2 z_n + c - 2}\right)^2
```

- **Initialization:** $`z_0 = \delta_{z_0},\; c = w`$ in Parameter mode; $`z_0 = w,\; c = s`$ in Julia mode.
- **Dual termination:** Stops on escape to $\infty$ ($`\lvert z_n \rvert^2 \ge 10\,000`$), convergence to the ferromagnetic fixed point $z = 1$ ($\lvert z_n - 1 \rvert^2 \le 0.04 / R^2$, default $R^2 = 4$), or denominator pole ($\le 10^{-30}$). $R^2$ affects only the convergence threshold.
- **Iteration count:** Points that converge report the number of steps taken. Points that escape or hit a pole report the number of steps *remaining*, minus one, so their colors shift when the iteration limit changes.
- **Default view:** center $(1.5, 0)$, span $3.0 \times 4.4$.
- **Documentation:** [Magnet 1 — Paul Bourke](https://paulbourke.net/fractals/magnet/) · [Lee–Yang theorem — Wikipedia](https://en.wikipedia.org/wiki/Lee%E2%80%93Yang_theorem) · [Fractint Official Documentation](https://fractint.org/)

### `magnet2`: Magnet 2

Higher-order magnetic renormalization map, added to XaoS by Andreas Madritsch:

```math
z_{n+1} = \left(\frac{z_n^3 + 3(c - 1)z_n + (c - 1)(c - 2)}{3 z_n^2 + 3(c - 2)z_n + (c - 1)(c - 2) + 1}\right)^2
```

- **Dual termination:** Identical to `magnet` (escape $`\lvert z_n \rvert^2 \ge 10\,000`$, convergence $\lvert z_n - 1 \rvert^2 \le 0.04 / R^2$, pole guard $\le 10^{-30}$).
- **Default view:** center $(1.0, 0)$, span $3.0 \times 3.2$.
- **Documentation:** [Magnet 1 & Magnet Fractals — Paul Bourke](https://paulbourke.net/fractals/magnet/) · [Fractint Official Documentation](https://fractint.org/)

### `beryl`: Beryl

Added to XaoS by Samuel Bizien. Coupled additive–multiplicative map:

```math
z_{n+1} = z_n + y_n, \qquad y_{n+1} = z_n\, y_n
```

- **Initialization:** $y_0 = s$ (default Julia seed $s = 1 + 0i$) and $z_0 = w$; in Parameter mode $y_0 = w$ and $z_0 = w + \delta_{z_0}$.
- **Termination:** Escapes when **both** $\lvert z_n \rvert^2 \ge 9$ and $\lvert y_n \rvert^2 \ge 4\lvert z_n \rvert^2$. Discrete iteration coloring.
- **Default view:** center $(-0.6, 0)$, span $2.0 \times 2.0$.
- **Documentation:** [Fractal Types — XaoS GitHub Wiki](https://github.com/xaos-project/XaoS/wiki/Fractal-Types)

## Geometric and IFS fractals

Rather than sampling a random chaos game, these formulas evaluate classical self-similar fractals deterministically via **inverse-IFS domain folding**: each iteration scales the plane outward, folds points back into surviving sub-regions, and stops as soon as a point lands in a removed "hole." All 8 use discrete iteration coloring and disable `btrace`, periodicity, perturbation, and Julia mode toggling (fixed parameters use the formula's default seed).

### `sier`: Sierpinski

Added to XaoS by Árpád Fekete (method from Fractint). Parameterized by the triangle apex $p = p_r + i\lvert p_i \rvert$ (default $`0.5 + 0.8660254\,i \approx \tfrac{1}{2} + i\tfrac{\sqrt{3}}{2}`$, forming an equilateral triangle with base $[0, 1]$):

- **Continue while:** $\lvert p_i \rvert x_n + (1 - p_r) y_n < \lvert p_i \rvert$.
- **Fold step:**

```math
(x, y) \leftarrow 2(x_n, y_n), \quad
\text{if } p_i x - p_r y > p_i: \; x \leftarrow x - 1, \quad
\text{if } y > p_i: \; (x, y) \leftarrow (x - p_r,\; y - p_i)
```

- **Default view:** center $(0.5, 0.43)$, span $1.5 \times 1.0$.
- **Documentation:** [Sierpiński triangle — Wikipedia](https://en.wikipedia.org/wiki/Sierpi%C5%84ski_triangle) · [Sierpiński Sieve — Wolfram MathWorld](https://mathworld.wolfram.com/SierpinskiSieve.html)

### `goldsier`: Golden Sierpinski

Added to XaoS by Árpád Fekete. Replaces the scale-$`2`$ / shift-$`1`$ factors of `sier` with the golden ratio $\varphi \approx 1.6180339$ and its reciprocal $\varphi^{-1} \approx 0.6180339$:

- **Continue while:** $\lvert p_i \rvert x_n + (1 - p_r) y_n < \lvert p_i \rvert$.
- **Fold step:**

```math
(x, y) \leftarrow \varphi(x_n, y_n), \quad
\text{if } p_i x - p_r y > p_i \varphi^{-1}: \; x \leftarrow x - \varphi^{-1}, \quad
\text{if } y > p_i \varphi^{-1}: \; (x, y) \leftarrow (x - p_r \varphi^{-1},\; y - p_i \varphi^{-1})
```

- **Default view:** center $(0.5, 0.43)$, span $1.5 \times 1.0$.
- **Documentation:** [Golden ratio — Wikipedia](https://en.wikipedia.org/wiki/Golden_ratio) · [Sierpiński triangle — Wikipedia](https://en.wikipedia.org/wiki/Sierpi%C5%84ski_triangle) · [Fractal Types — XaoS GitHub Wiki](https://github.com/xaos-project/XaoS/wiki/Fractal-Types)

### `carpet`: Sierpinski Carpet

Added to XaoS by Árpád Fekete. Evaluates the rectangle $[0, \lvert p_r \rvert] \times [0, \lvert p_i \rvert]$ (default $[0, 1]^2$), with Hausdorff dimension $\frac{\log 8}{\log 3} \approx 1.8928$:

- **Continue while:** $`x_n \notin [\tfrac{1}{3} p_r,\; \tfrac{2}{3} p_r]`$ or $`y_n \notin [\tfrac{1}{3} p_i,\; \tfrac{2}{3} p_i]`$ (outside the removed central ninth).
- **Fold step:**

```math
x_{n+1} = 3 x_n \bmod p_r, \qquad y_{n+1} = 3 y_n \bmod p_i
```

- **Default view:** center $(0.5, 0.5)$, span $1.5 \times 1.5$.
- **Documentation:** [Sierpiński carpet — Wikipedia](https://en.wikipedia.org/wiki/Sierpi%C5%84ski_carpet) · [Sierpiński Carpet — Wolfram MathWorld](https://mathworld.wolfram.com/SierpinskiCarpet.html)

### `carpet4`: Carpet 4

Added to XaoS by Zoltán Kovács. Generalizes the carpet to a $4 \times 4$ grid removing the central $2 \times 2$ hole (12 surviving perimeter sub-squares, Hausdorff dimension $\frac{\log 12}{\log 4} \approx 1.7925$):

- **Continue while:** $`x_n \notin [\tfrac{1}{4} p_r,\; \tfrac{3}{4} p_r]`$ or $`y_n \notin [\tfrac{1}{4} p_i,\; \tfrac{3}{4} p_i]`$.
- **Fold step:**

```math
x_{n+1} = 4 x_n \bmod p_r, \qquad y_{n+1} = 4 y_n \bmod p_i
```

- **Default view:** center $(0.5, 0.5)$, span $1.5 \times 1.5$.
- **Documentation:** [Sierpiński carpet — Wikipedia](https://en.wikipedia.org/wiki/Sierpi%C5%84ski_carpet) · [Fractal Types — XaoS GitHub Wiki](https://github.com/xaos-project/XaoS/wiki/Fractal-Types)

### `koch`: Koch Snowflake

Added to XaoS by Árpád Fekete. Escapes when entering the central Star of David hexagram (the union of two opposing equilateral triangles):

- **Continue while:** with $a = \tfrac{3}{2} x_n + \tfrac{\sqrt{3}}{2} y_n$ and $b = \tfrac{\sqrt{3}}{2} y_n - \tfrac{3}{2} x_n$:

```math
\Bigl(a > \tfrac{\sqrt{3}}{2} \;\lor\; b > \tfrac{\sqrt{3}}{2} \;\lor\; y_n < -\tfrac{1}{2}\Bigr) \;\land\; \Bigl(a < -\tfrac{\sqrt{3}}{2} \;\lor\; b < -\tfrac{\sqrt{3}}{2} \;\lor\; y_n > \tfrac{1}{2}\Bigr)
```

- **Fold step:** Scales $(x, y) \leftarrow 3(x_n, y_n)$ and shifts back by one of the 6 hexagonal sector vectors $`v \in \bigl\{(0, \pm 2),\; (\pm\sqrt{3}, \pm 1)\bigr\}`$.
- **Default view:** center $(0, 0)$, span $2.5 \times 2.5$.
- **Documentation:** [Koch snowflake — Wikipedia](https://en.wikipedia.org/wiki/Koch_snowflake) · [Koch Snowflake — Wolfram MathWorld](https://mathworld.wolfram.com/KochSnowflake.html)

### `hornflake`: Hornflake (Spidron Hornflake)

Added to XaoS by Zoltán Kovács, inspired by Dániel Erdély's *Spidron* geometry. Reflects across the real axis ($`z_0 = (\mathrm{Re} w,\; \lvert \mathrm{Im} w \rvert)`$) and applies a $`\sqrt{3}`$-scale, $-30^\circ$ rotation-translation:

- **Continue while:** NOT inside the $30^\circ\text{–}60^\circ\text{–}90^\circ$ cutout triangle $`\{x_n < 0,\; y_n > 0,\; -x_n + \sqrt{3}\,y_n < \sqrt{3}\}`$.
- **Affine step** (matching XaoS's 3-digit `0.866` constant for exact parity):

```math
\begin{pmatrix} x_{n+1} \\ y_{n+1} \end{pmatrix} =
\begin{pmatrix} 1.5 & 0.866 \\ -0.866 & 1.5 \end{pmatrix}
\begin{pmatrix} x_n \\ y_n \end{pmatrix} -
\begin{pmatrix} 0.866 \\ 1.5 \end{pmatrix}
```

- **Default view:** center $(-0.75, 0)$, span $3.8756 \times 3.8756$.
- **Documentation:** [Spidron — Wikipedia](https://en.wikipedia.org/wiki/Spidron) · [Fractal Types — XaoS GitHub Wiki](https://github.com/xaos-project/XaoS/wiki/Fractal-Types)

### `circle7`: Circle 7

Added to XaoS by Árpád Fekete. Recursive 7-circle hexagonal packing inside the unit disk:

- **Continue while:** $x_n^2 + y_n^2 < 1$.
- **Fold step:** Scales $(x, y) \leftarrow 3(x_n, y_n)$, then sequentially tests each of the 6 outer unit disks centered at $`v \in \bigl\{(0, \pm 2),\; (\pm\sqrt{3}, \pm 1)\bigr\}`$; if $\lVert (x, y) - v \rVert^2 < 1$, shifts $(x, y) \leftarrow (x, y) - v$.
- **Default view:** center $(0, 0)$, span $2.5 \times 2.5$.
- **Documentation:** [Circle packing in a circle — Wikipedia](https://en.wikipedia.org/wiki/Circle_packing_in_a_circle) · [Fractal Types — XaoS GitHub Wiki](https://github.com/xaos-project/XaoS/wiki/Fractal-Types)

### `clock`: Clock

Added to XaoS by `prrt714`. Recursive 12-hour clock-face circle arrangement:

- **Continue while:** $`x_n^2 + y_n^2 < \left(\tfrac{5}{6}\right)^2 = 0.694444\ldots`$
- **Fold step:** Scales $(x, y) \leftarrow 3(x_n, y_n)$, then sequentially tests the 12 disks of radius $r = \tfrac{1}{2}$ ($r^2 = 0.25$) centered at the clock-hour positions

```math
v_k = 2\!\left(\cos\frac{k\pi}{6},\; \sin\frac{k\pi}{6}\right), \qquad k = 0, 1, \dots, 11
```

  shifting $(x, y) \leftarrow (x, y) - v_k$ whenever $\lVert (x, y) - v_k \rVert^2 < 0.25$.
- **Default view:** center $(0, 0)$, span $2.5 \times 2.5$.
- **Documentation:** [Fractal Types — XaoS GitHub Wiki](https://github.com/xaos-project/XaoS/wiki/Fractal-Types)
