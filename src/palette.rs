/// Packed 32-bit truecolor pixel in `0x00RRGGBB` format (compatible with `minifb`).
pub type TrueColor = u32;

/// Number of interpolation steps between consecutive color stops in XaoS's default palette.
const SEGMENT_SIZE: usize = 8;

/// XaoS's default 31-stop RGB palette (`colors1` from `src/util/palette.cpp`).
const DEFAULT_STOPS: [[u8; 3]; 31] = [
    [0, 0, 0],
    [120, 119, 238],
    [24, 7, 25],
    [197, 66, 28],
    [29, 18, 11],
    [135, 46, 71],
    [24, 27, 13],
    [241, 230, 128],
    [17, 31, 24],
    [240, 162, 139],
    [11, 4, 30],
    [106, 87, 189],
    [29, 21, 14],
    [12, 140, 118],
    [10, 6, 29],
    [50, 144, 77],
    [22, 0, 24],
    [148, 188, 243],
    [4, 32, 7],
    [231, 146, 14],
    [10, 13, 20],
    [184, 147, 68],
    [13, 28, 3],
    [169, 248, 152],
    [4, 0, 34],
    [62, 83, 48],
    [7, 21, 22],
    [152, 97, 184],
    [8, 3, 12],
    [247, 92, 235],
    [31, 32, 16],
];

/// Precomputed truecolor lookup table mapping iteration counts to packed `0x00RRGGBB` values.
///
/// Index `0` is reserved for points inside the Mandelbrot set (black).
/// Indices `1..colors.len()` cycle smoothly through exterior escape colors.
#[derive(Clone, Debug)]
pub struct TrueColorPalette {
    colors: Vec<TrueColor>,
}

impl TrueColorPalette {
    /// Builds XaoS's default smooth palette (`mkdefaultpalette` / `mksmooth` in `palette.cpp`).
    ///
    /// Matches the original C behavior: 31 stops interpolated with 8 steps per segment,
    /// wrapping the last segment back to stop 0.
    pub fn xaos_default() -> Self {
        let stop_count = DEFAULT_STOPS.len();
        let mut colors = Vec::with_capacity(stop_count * SEGMENT_SIZE);

        for i in 0..stop_count {
            let start = DEFAULT_STOPS[i];
            let end = DEFAULT_STOPS[(i + 1) % stop_count];

            let mut r = start[0] as f32;
            let mut g = start[1] as f32;
            let mut b = start[2] as f32;

            let dr = (end[0] as f32 - r) / SEGMENT_SIZE as f32;
            let dg = (end[1] as f32 - g) / SEGMENT_SIZE as f32;
            let db = (end[2] as f32 - b) / SEGMENT_SIZE as f32;

            for _ in 0..SEGMENT_SIZE {
                colors.push(pack_rgb(r as u8, g as u8, b as u8));
                r += dr;
                g += dg;
                b += db;
            }
        }

        // Ensure interior color is strictly black regardless of rounding.
        colors[0] = 0x0000_0000;
        Self { colors }
    }

    /// Returns the packed color used for interior (non-escaping) points.
    #[inline(always)]
    pub fn interior(&self) -> TrueColor {
        self.colors[0]
    }

    /// Maps an exterior escape iteration count to a packed truecolor pixel.
    #[inline(always)]
    pub fn exterior(&self, iterations: u32) -> TrueColor {
        let cycle_len = self.colors.len() - 1;
        self.colors[(iterations as usize % cycle_len) + 1]
    }

    /// Total number of palette entries including the interior entry at index 0.
    #[inline(always)]
    pub fn len(&self) -> usize {
        self.colors.len()
    }

    #[inline(always)]
    pub fn is_empty(&self) -> bool {
        self.colors.is_empty()
    }
}

impl Default for TrueColorPalette {
    fn default() -> Self {
        Self::xaos_default()
    }
}

#[inline(always)]
pub const fn pack_rgb(r: u8, g: u8, b: u8) -> TrueColor {
    ((r as u32) << 16) | ((g as u32) << 8) | (b as u32)
}
