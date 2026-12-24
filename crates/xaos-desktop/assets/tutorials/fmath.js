// Converted from XaoS tutorial/fmath.xaf
// SPDX-License-Identifier: GPL-2.0-or-later

await xaos.resetTutorial();
overlay.clearScreen();
overlay.setSubtitle("Keys:\n\nS - stop replay\nSpace - skip frame (can take a while)\nLeft/Right - adjust speed of subtitles", { pos: "center", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.clearScreen();
overlay.setSubtitle("The math behind fractals", { pos: "center", align: "center" });
await overlay.textSleep();
overlay.setSubtitle("Fractals are a very new field\nof math, so there are still lots\nof unsolved questions.", { pos: "center", align: "center" });
await overlay.textSleep();
overlay.setSubtitle("Even the definitions are not clean", { pos: "center", align: "center" });
await overlay.textSleep();
overlay.setSubtitle("We usually call something a fractal \nif some self-similarity can be found", { pos: "center", align: "center" });
await overlay.textSleep();
overlay.setSubtitle("One of the possible definitions is...", { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle("Benoit Mandelbrot's definition:\na fractal is a set for which the\nHausdorff Besicovich dimension\nstrictly exceeds the\ntopological dimension.", { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle("Benoit Mandelbrot's definition:\na fractal is a set for which the\nHausdorff Besicovich dimension\nstrictly exceeds the\ntopological dimension.", { pos: "top", align: "center" });
overlay.setSubtitle("What does this mean?", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.setSubtitle("To explain it we first need\nto understand what the topological and\nHausdorff Besicovich dimensions are.", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.setSubtitle("", { pos: "bottom", align: "center" });
await sleep(2.000);
overlay.setSubtitle("The topological dimension\nis the \"normal\" dimension.", { pos: "bottom", align: "center" });
await overlay.textSleep();
const _ln0 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.5, x2: 0.5, y2: 0.5, color: "#ff7070" });
overlay.setSubtitle("A point has 0 dimensions", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle("A line has 1", { pos: "bottom", align: "center", color: "#f5f7fc" });
await _ln0.morphTo({ mode: "scaled", x1: 0.3, y1: 0.5, x2: 0.7, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle("A surface has 2, etc...", { pos: "bottom", align: "center", color: "#f5f7fc" });
const _ln1 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.5, x2: 0.7, y2: 0.5, color: "#ff7070" });
const _ln2 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.5, x2: 0.7, y2: 0.5, color: "#ff7070" });
const _ln3 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.5, x2: 0.3, y2: 0.5, color: "#ff7070" });
const _ln4 = overlay.addLine({ mode: "scaled", x1: 0.7, y1: 0.5, x2: 0.7, y2: 0.5, color: "#ff7070" });
await Promise.all([
  _ln1.morphTo({ mode: "scaled", x1: 0.3, y1: 0.3, x2: 0.7, y2: 0.3 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2.morphTo({ mode: "scaled", x1: 0.3, y1: 0.7, x2: 0.7, y2: 0.7 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln3.morphTo({ mode: "scaled", x1: 0.3, y1: 0.3, x2: 0.3, y2: 0.7 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln4.morphTo({ mode: "scaled", x1: 0.7, y1: 0.3, x2: 0.7, y2: 0.7 }, { duration: 1.000, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
overlay.setSubtitle("", { pos: "bottom", align: "center", color: "#f5f7fc" });
await sleep(2.000);
overlay.setSubtitle("The definition of the\nHausdorff Besicovich dimension\ncomes from the simple fact that:", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle("A line that is zoomed so that it doubles\nin length is twice as long as it was.", { pos: "bottom", align: "center", color: "#f5f7fc" });
overlay.clearLines();
const _ln5 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.5, x2: 0.6, y2: 0.5, color: "#ff7070" });
const _ln6 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.49, x2: 0.4, y2: 0.51, color: "#ff7070" });
const _ln7 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.49, x2: 0.6, y2: 0.51, color: "#ff7070" });
await overlay.textSleep();
await Promise.all([
  _ln5.morphTo({ mode: "scaled", x1: 0.3, y1: 0.5, x2: 0.7, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln6.morphTo({ mode: "scaled", x1: 0.3, y1: 0.49, x2: 0.3, y2: 0.51 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln7.morphTo({ mode: "scaled", x1: 0.7, y1: 0.49, x2: 0.7, y2: 0.51 }, { duration: 1.000, easing: ease.smoothInOut }),
]);
const _ln8 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.49, x2: 0.5, y2: 0.49, color: "#f5f7fc" });
await _ln8.morphTo({ mode: "scaled", x1: 0.5, y1: 0.49, x2: 0.5, y2: 0.51 }, { duration: 0.500, easing: ease.smoothInOut });
await sleep(1.000);
overlay.setSubtitle("On the other hand, the size\nof a square that is similarly zoomed\ngrows by four times.", { pos: "bottom", align: "center", color: "#f5f7fc" });
overlay.clearLines();
const _ln9 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.4, x2: 0.6, y2: 0.4, color: "#ff7070" });
const _ln10 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.6, x2: 0.6, y2: 0.6, color: "#ff7070" });
const _ln11 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.4, x2: 0.4, y2: 0.6, color: "#ff7070" });
const _ln12 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.4, x2: 0.6, y2: 0.6, color: "#ff7070" });
await overlay.textSleep();
await Promise.all([
  _ln9.morphTo({ mode: "scaled", x1: 0.3, y1: 0.3, x2: 0.7, y2: 0.3 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln10.morphTo({ mode: "scaled", x1: 0.3, y1: 0.7, x2: 0.7, y2: 0.7 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln11.morphTo({ mode: "scaled", x1: 0.3, y1: 0.3, x2: 0.3, y2: 0.7 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln12.morphTo({ mode: "scaled", x1: 0.7, y1: 0.3, x2: 0.7, y2: 0.7 }, { duration: 1.000, easing: ease.smoothInOut }),
]);
const _ln13 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.5, x2: 0.3, y2: 0.5, color: "#f5f7fc" });
const _ln14 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.3, x2: 0.5, y2: 0.3, color: "#f5f7fc" });
await Promise.all([
  _ln13.morphTo({ mode: "scaled", x1: 0.3, y1: 0.5, x2: 0.7, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln14.morphTo({ mode: "scaled", x1: 0.5, y1: 0.3, x2: 0.5, y2: 0.7 }, { duration: 1.000, easing: ease.smoothInOut }),
]);
overlay.setSubtitle("Similar rules work in higher\ndimensions too.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
const _ln15 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.3, x2: 0.3, y2: 0.3, color: "#ff7070" });
const _ln16 = overlay.addLine({ mode: "scaled", x1: 0.7, y1: 0.3, x2: 0.7, y2: 0.3, color: "#ff7070" });
const _ln17 = overlay.addLine({ mode: "scaled", x1: 0.7, y1: 0.7, x2: 0.7, y2: 0.7, color: "#ff7070" });
const _ln18 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.3, x2: 0.7, y2: 0.3, color: "#ff7070" });
const _ln19 = overlay.addLine({ mode: "scaled", x1: 0.7, y1: 0.3, x2: 0.7, y2: 0.7, color: "#ff7070" });
await Promise.all([
  _ln15.morphTo({ mode: "scaled", x1: 0.3, y1: 0.3, x2: 0.4, y2: 0.2 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln16.morphTo({ mode: "scaled", x1: 0.7, y1: 0.3, x2: 0.8, y2: 0.2 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln17.morphTo({ mode: "scaled", x1: 0.7, y1: 0.7, x2: 0.8, y2: 0.6 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln18.morphTo({ mode: "scaled", x1: 0.4, y1: 0.2, x2: 0.8, y2: 0.2 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln19.morphTo({ mode: "scaled", x1: 0.8, y1: 0.2, x2: 0.8, y2: 0.6 }, { duration: 1.000, easing: ease.smoothInOut }),
]);
const _ln20 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.3, x2: 0.5, y2: 0.3, color: "#f5f7fc" });
const _ln21 = overlay.addLine({ mode: "scaled", x1: 0.7, y1: 0.5, x2: 0.7, y2: 0.5, color: "#f5f7fc" });
const _ln22 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.25, x2: 0.35, y2: 0.25, color: "#f5f7fc" });
const _ln23 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.25, x2: 0.75, y2: 0.25, color: "#f5f7fc" });
await Promise.all([
  _ln20.morphTo({ mode: "scaled", x1: 0.5, y1: 0.3, x2: 0.6, y2: 0.2 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln21.morphTo({ mode: "scaled", x1: 0.7, y1: 0.5, x2: 0.8, y2: 0.4 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln22.morphTo({ mode: "scaled", x1: 0.35, y1: 0.25, x2: 0.75, y2: 0.25 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln23.morphTo({ mode: "scaled", x1: 0.75, y1: 0.25, x2: 0.75, y2: 0.65 }, { duration: 1.000, easing: ease.smoothInOut }),
]);
overlay.setSubtitle("To calculate dimensions from\nthis fact, you can use the\nfollowing equation:", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle("dimension = log s / log z\nwhere z is the zoom change and\ns is the size change", { pos: "bottom", align: "center", color: "#f5f7fc" });
overlay.clearLines();
await overlay.textSleep();
overlay.setSubtitle("dimension = log s / log z\nwhere z is the zoom change and\ns is the size change", { pos: "top", align: "center", color: "#f5f7fc" });
overlay.setSubtitle("for a line with zoom 2,\nthe size change is also 2.\nlog 2 / log 2 = 1", { pos: "bottom", align: "center", color: "#f5f7fc" });
overlay.clearLines();
const _ln24 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.5, x2: 0.6, y2: 0.5, color: "#ff7070" });
const _ln25 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.49, x2: 0.4, y2: 0.51, color: "#ff7070" });
const _ln26 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.49, x2: 0.6, y2: 0.51, color: "#ff7070" });
await overlay.textSleep();
await Promise.all([
  _ln24.morphTo({ mode: "scaled", x1: 0.3, y1: 0.5, x2: 0.7, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln25.morphTo({ mode: "scaled", x1: 0.3, y1: 0.49, x2: 0.3, y2: 0.51 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln26.morphTo({ mode: "scaled", x1: 0.7, y1: 0.49, x2: 0.7, y2: 0.51 }, { duration: 1.000, easing: ease.smoothInOut }),
]);
const _ln27 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.49, x2: 0.5, y2: 0.49, color: "#f5f7fc" });
await _ln27.morphTo({ mode: "scaled", x1: 0.5, y1: 0.49, x2: 0.5, y2: 0.51 }, { duration: 0.500, easing: ease.smoothInOut });
await sleep(1.000);
overlay.setSubtitle("for a square with zoom 2,\nthe size change is 4.\nlog 4 / log 2 = 2", { pos: "bottom", align: "center", color: "#f5f7fc" });
overlay.clearLines();
overlay.clearLines();
const _ln28 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.4, x2: 0.6, y2: 0.4, color: "#ff7070" });
const _ln29 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.6, x2: 0.6, y2: 0.6, color: "#ff7070" });
const _ln30 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.4, x2: 0.4, y2: 0.6, color: "#ff7070" });
const _ln31 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.4, x2: 0.6, y2: 0.6, color: "#ff7070" });
await overlay.textSleep();
await Promise.all([
  _ln28.morphTo({ mode: "scaled", x1: 0.3, y1: 0.3, x2: 0.7, y2: 0.3 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln29.morphTo({ mode: "scaled", x1: 0.3, y1: 0.7, x2: 0.7, y2: 0.7 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln30.morphTo({ mode: "scaled", x1: 0.3, y1: 0.3, x2: 0.3, y2: 0.7 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln31.morphTo({ mode: "scaled", x1: 0.7, y1: 0.3, x2: 0.7, y2: 0.7 }, { duration: 1.000, easing: ease.smoothInOut }),
]);
const _ln32 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.5, x2: 0.3, y2: 0.5, color: "#f5f7fc" });
const _ln33 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.3, x2: 0.5, y2: 0.3, color: "#f5f7fc" });
await Promise.all([
  _ln32.morphTo({ mode: "scaled", x1: 0.3, y1: 0.5, x2: 0.7, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln33.morphTo({ mode: "scaled", x1: 0.5, y1: 0.3, x2: 0.5, y2: 0.7 }, { duration: 1.000, easing: ease.smoothInOut }),
]);
overlay.setSubtitle("", { pos: "bottom", align: "center", color: "#f5f7fc" });
await sleep(1.000);
overlay.setSubtitle("So this definition gives\nthe same results for normal shapes", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle("Things will become more interesting\nwith fractals...", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle("Consider a snowflake curve", { pos: "bottom", align: "center", color: "#f5f7fc" });
overlay.clearLines();
const _ln34 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.061, y2: 0.5, color: "#ff7070" });
const _ln35 = overlay.addLine({ mode: "scaled", x1: 0.061, y1: 0.5, x2: 0.067, y2: 0.5, color: "#ff7070" });
const _ln36 = overlay.addLine({ mode: "scaled", x1: 0.067, y1: 0.5, x2: 0.072, y2: 0.5, color: "#ff7070" });
const _ln37 = overlay.addLine({ mode: "scaled", x1: 0.072, y1: 0.5, x2: 0.083, y2: 0.5, color: "#ff7070" });
const _ln38 = overlay.addLine({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.089, y2: 0.49, color: "#ff7070" });
const _ln39 = overlay.addLine({ mode: "scaled", x1: 0.089, y1: 0.49, x2: 0.092, y2: 0.486, color: "#ff7070" });
const _ln40 = overlay.addLine({ mode: "scaled", x1: 0.092, y1: 0.486, x2: 0.094, y2: 0.481, color: "#ff7070" });
const _ln41 = overlay.addLine({ mode: "scaled", x1: 0.094, y1: 0.481, x2: 0.1, y2: 0.471, color: "#ff7070" });
const _ln42 = overlay.addLine({ mode: "scaled", x1: 0.1, y1: 0.471, x2: 0.106, y2: 0.481, color: "#ff7070" });
const _ln43 = overlay.addLine({ mode: "scaled", x1: 0.106, y1: 0.481, x2: 0.108, y2: 0.486, color: "#ff7070" });
const _ln44 = overlay.addLine({ mode: "scaled", x1: 0.108, y1: 0.486, x2: 0.111, y2: 0.49, color: "#ff7070" });
const _ln45 = overlay.addLine({ mode: "scaled", x1: 0.111, y1: 0.49, x2: 0.117, y2: 0.5, color: "#ff7070" });
const _ln46 = overlay.addLine({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.128, y2: 0.5, color: "#ff7070" });
const _ln47 = overlay.addLine({ mode: "scaled", x1: 0.128, y1: 0.5, x2: 0.133, y2: 0.5, color: "#ff7070" });
const _ln48 = overlay.addLine({ mode: "scaled", x1: 0.133, y1: 0.5, x2: 0.139, y2: 0.5, color: "#ff7070" });
const _ln49 = overlay.addLine({ mode: "scaled", x1: 0.139, y1: 0.5, x2: 0.15, y2: 0.5, color: "#ff7070" });
const _ln50 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.156, y2: 0.49, color: "#ff7070" });
const _ln51 = overlay.addLine({ mode: "scaled", x1: 0.156, y1: 0.49, x2: 0.158, y2: 0.486, color: "#ff7070" });
const _ln52 = overlay.addLine({ mode: "scaled", x1: 0.158, y1: 0.486, x2: 0.161, y2: 0.481, color: "#ff7070" });
const _ln53 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.481, x2: 0.167, y2: 0.471, color: "#ff7070" });
const _ln54 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.161, y2: 0.462, color: "#ff7070" });
const _ln55 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.462, x2: 0.158, y2: 0.457, color: "#ff7070" });
const _ln56 = overlay.addLine({ mode: "scaled", x1: 0.158, y1: 0.457, x2: 0.156, y2: 0.452, color: "#ff7070" });
const _ln57 = overlay.addLine({ mode: "scaled", x1: 0.156, y1: 0.452, x2: 0.15, y2: 0.442, color: "#ff7070" });
const _ln58 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.442, x2: 0.161, y2: 0.442, color: "#ff7070" });
const _ln59 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.442, x2: 0.167, y2: 0.442, color: "#ff7070" });
const _ln60 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.442, x2: 0.172, y2: 0.442, color: "#ff7070" });
const _ln61 = overlay.addLine({ mode: "scaled", x1: 0.172, y1: 0.442, x2: 0.183, y2: 0.442, color: "#ff7070" });
const _ln62 = overlay.addLine({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.189, y2: 0.433, color: "#ff7070" });
const _ln63 = overlay.addLine({ mode: "scaled", x1: 0.189, y1: 0.433, x2: 0.192, y2: 0.428, color: "#ff7070" });
const _ln64 = overlay.addLine({ mode: "scaled", x1: 0.192, y1: 0.428, x2: 0.194, y2: 0.423, color: "#ff7070" });
const _ln65 = overlay.addLine({ mode: "scaled", x1: 0.194, y1: 0.423, x2: 0.2, y2: 0.413, color: "#ff7070" });
const _ln66 = overlay.addLine({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.206, y2: 0.423, color: "#ff7070" });
const _ln67 = overlay.addLine({ mode: "scaled", x1: 0.206, y1: 0.423, x2: 0.208, y2: 0.428, color: "#ff7070" });
const _ln68 = overlay.addLine({ mode: "scaled", x1: 0.208, y1: 0.428, x2: 0.211, y2: 0.433, color: "#ff7070" });
const _ln69 = overlay.addLine({ mode: "scaled", x1: 0.211, y1: 0.433, x2: 0.217, y2: 0.442, color: "#ff7070" });
const _ln70 = overlay.addLine({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.228, y2: 0.442, color: "#ff7070" });
const _ln71 = overlay.addLine({ mode: "scaled", x1: 0.228, y1: 0.442, x2: 0.233, y2: 0.442, color: "#ff7070" });
const _ln72 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.442, x2: 0.239, y2: 0.442, color: "#ff7070" });
const _ln73 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.442, x2: 0.25, y2: 0.442, color: "#ff7070" });
const _ln74 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.442, x2: 0.244, y2: 0.452, color: "#ff7070" });
const _ln75 = overlay.addLine({ mode: "scaled", x1: 0.244, y1: 0.452, x2: 0.242, y2: 0.457, color: "#ff7070" });
const _ln76 = overlay.addLine({ mode: "scaled", x1: 0.242, y1: 0.457, x2: 0.239, y2: 0.462, color: "#ff7070" });
const _ln77 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.462, x2: 0.233, y2: 0.471, color: "#ff7070" });
const _ln78 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.239, y2: 0.481, color: "#ff7070" });
const _ln79 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.481, x2: 0.242, y2: 0.486, color: "#ff7070" });
const _ln80 = overlay.addLine({ mode: "scaled", x1: 0.242, y1: 0.486, x2: 0.244, y2: 0.49, color: "#ff7070" });
const _ln81 = overlay.addLine({ mode: "scaled", x1: 0.244, y1: 0.49, x2: 0.25, y2: 0.5, color: "#ff7070" });
const _ln82 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.261, y2: 0.5, color: "#ff7070" });
const _ln83 = overlay.addLine({ mode: "scaled", x1: 0.261, y1: 0.5, x2: 0.267, y2: 0.5, color: "#ff7070" });
const _ln84 = overlay.addLine({ mode: "scaled", x1: 0.267, y1: 0.5, x2: 0.272, y2: 0.5, color: "#ff7070" });
const _ln85 = overlay.addLine({ mode: "scaled", x1: 0.272, y1: 0.5, x2: 0.283, y2: 0.5, color: "#ff7070" });
const _ln86 = overlay.addLine({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.289, y2: 0.49, color: "#ff7070" });
const _ln87 = overlay.addLine({ mode: "scaled", x1: 0.289, y1: 0.49, x2: 0.292, y2: 0.486, color: "#ff7070" });
const _ln88 = overlay.addLine({ mode: "scaled", x1: 0.292, y1: 0.486, x2: 0.294, y2: 0.481, color: "#ff7070" });
const _ln89 = overlay.addLine({ mode: "scaled", x1: 0.294, y1: 0.481, x2: 0.3, y2: 0.471, color: "#ff7070" });
const _ln90 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.471, x2: 0.306, y2: 0.481, color: "#ff7070" });
const _ln91 = overlay.addLine({ mode: "scaled", x1: 0.306, y1: 0.481, x2: 0.308, y2: 0.486, color: "#ff7070" });
const _ln92 = overlay.addLine({ mode: "scaled", x1: 0.308, y1: 0.486, x2: 0.311, y2: 0.49, color: "#ff7070" });
const _ln93 = overlay.addLine({ mode: "scaled", x1: 0.311, y1: 0.49, x2: 0.317, y2: 0.5, color: "#ff7070" });
const _ln94 = overlay.addLine({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.328, y2: 0.5, color: "#ff7070" });
const _ln95 = overlay.addLine({ mode: "scaled", x1: 0.328, y1: 0.5, x2: 0.333, y2: 0.5, color: "#ff7070" });
const _ln96 = overlay.addLine({ mode: "scaled", x1: 0.333, y1: 0.5, x2: 0.339, y2: 0.5, color: "#ff7070" });
const _ln97 = overlay.addLine({ mode: "scaled", x1: 0.339, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ff7070" });
const _ln98 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.356, y2: 0.49, color: "#ff7070" });
const _ln99 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.49, x2: 0.358, y2: 0.486, color: "#ff7070" });
const _ln100 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.486, x2: 0.361, y2: 0.481, color: "#ff7070" });
const _ln101 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.481, x2: 0.367, y2: 0.471, color: "#ff7070" });
const _ln102 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.361, y2: 0.462, color: "#ff7070" });
const _ln103 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.462, x2: 0.358, y2: 0.457, color: "#ff7070" });
const _ln104 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.457, x2: 0.356, y2: 0.452, color: "#ff7070" });
const _ln105 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.452, x2: 0.35, y2: 0.442, color: "#ff7070" });
const _ln106 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.442, x2: 0.361, y2: 0.442, color: "#ff7070" });
const _ln107 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.442, x2: 0.367, y2: 0.442, color: "#ff7070" });
const _ln108 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.442, x2: 0.372, y2: 0.442, color: "#ff7070" });
const _ln109 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.442, x2: 0.383, y2: 0.442, color: "#ff7070" });
const _ln110 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.389, y2: 0.433, color: "#ff7070" });
const _ln111 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.433, x2: 0.392, y2: 0.428, color: "#ff7070" });
const _ln112 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.428, x2: 0.394, y2: 0.423, color: "#ff7070" });
const _ln113 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.423, x2: 0.4, y2: 0.413, color: "#ff7070" });
const _ln114 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.394, y2: 0.404, color: "#ff7070" });
const _ln115 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.404, x2: 0.392, y2: 0.399, color: "#ff7070" });
const _ln116 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.399, x2: 0.389, y2: 0.394, color: "#ff7070" });
const _ln117 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.394, x2: 0.383, y2: 0.385, color: "#ff7070" });
const _ln118 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.372, y2: 0.385, color: "#ff7070" });
const _ln119 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.385, x2: 0.367, y2: 0.385, color: "#ff7070" });
const _ln120 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.385, x2: 0.361, y2: 0.385, color: "#ff7070" });
const _ln121 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.385, x2: 0.35, y2: 0.385, color: "#ff7070" });
const _ln122 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.385, x2: 0.356, y2: 0.375, color: "#ff7070" });
const _ln123 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.375, x2: 0.358, y2: 0.37, color: "#ff7070" });
const _ln124 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.37, x2: 0.361, y2: 0.365, color: "#ff7070" });
const _ln125 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.365, x2: 0.367, y2: 0.356, color: "#ff7070" });
const _ln126 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.361, y2: 0.346, color: "#ff7070" });
const _ln127 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.346, x2: 0.358, y2: 0.341, color: "#ff7070" });
const _ln128 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.341, x2: 0.356, y2: 0.336, color: "#ff7070" });
const _ln129 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.336, x2: 0.35, y2: 0.327, color: "#ff7070" });
const _ln130 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.361, y2: 0.327, color: "#ff7070" });
const _ln131 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.327, x2: 0.367, y2: 0.327, color: "#ff7070" });
const _ln132 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.327, x2: 0.372, y2: 0.327, color: "#ff7070" });
const _ln133 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.327, x2: 0.383, y2: 0.327, color: "#ff7070" });
const _ln134 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.389, y2: 0.317, color: "#ff7070" });
const _ln135 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.317, x2: 0.392, y2: 0.312, color: "#ff7070" });
const _ln136 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.312, x2: 0.394, y2: 0.308, color: "#ff7070" });
const _ln137 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.308, x2: 0.4, y2: 0.298, color: "#ff7070" });
const _ln138 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.298, x2: 0.406, y2: 0.308, color: "#ff7070" });
const _ln139 = overlay.addLine({ mode: "scaled", x1: 0.406, y1: 0.308, x2: 0.408, y2: 0.312, color: "#ff7070" });
const _ln140 = overlay.addLine({ mode: "scaled", x1: 0.408, y1: 0.312, x2: 0.411, y2: 0.317, color: "#ff7070" });
const _ln141 = overlay.addLine({ mode: "scaled", x1: 0.411, y1: 0.317, x2: 0.417, y2: 0.327, color: "#ff7070" });
const _ln142 = overlay.addLine({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.428, y2: 0.327, color: "#ff7070" });
const _ln143 = overlay.addLine({ mode: "scaled", x1: 0.428, y1: 0.327, x2: 0.433, y2: 0.327, color: "#ff7070" });
const _ln144 = overlay.addLine({ mode: "scaled", x1: 0.433, y1: 0.327, x2: 0.439, y2: 0.327, color: "#ff7070" });
const _ln145 = overlay.addLine({ mode: "scaled", x1: 0.439, y1: 0.327, x2: 0.45, y2: 0.327, color: "#ff7070" });
const _ln146 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.456, y2: 0.317, color: "#ff7070" });
const _ln147 = overlay.addLine({ mode: "scaled", x1: 0.456, y1: 0.317, x2: 0.458, y2: 0.312, color: "#ff7070" });
const _ln148 = overlay.addLine({ mode: "scaled", x1: 0.458, y1: 0.312, x2: 0.461, y2: 0.308, color: "#ff7070" });
const _ln149 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.308, x2: 0.467, y2: 0.298, color: "#ff7070" });
const _ln150 = overlay.addLine({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.461, y2: 0.288, color: "#ff7070" });
const _ln151 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.288, x2: 0.458, y2: 0.283, color: "#ff7070" });
const _ln152 = overlay.addLine({ mode: "scaled", x1: 0.458, y1: 0.283, x2: 0.456, y2: 0.279, color: "#ff7070" });
const _ln153 = overlay.addLine({ mode: "scaled", x1: 0.456, y1: 0.279, x2: 0.45, y2: 0.269, color: "#ff7070" });
const _ln154 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.269, x2: 0.461, y2: 0.269, color: "#ff7070" });
const _ln155 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.269, x2: 0.467, y2: 0.269, color: "#ff7070" });
const _ln156 = overlay.addLine({ mode: "scaled", x1: 0.467, y1: 0.269, x2: 0.472, y2: 0.269, color: "#ff7070" });
const _ln157 = overlay.addLine({ mode: "scaled", x1: 0.472, y1: 0.269, x2: 0.483, y2: 0.269, color: "#ff7070" });
const _ln158 = overlay.addLine({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.489, y2: 0.259, color: "#ff7070" });
const _ln159 = overlay.addLine({ mode: "scaled", x1: 0.489, y1: 0.259, x2: 0.492, y2: 0.255, color: "#ff7070" });
const _ln160 = overlay.addLine({ mode: "scaled", x1: 0.492, y1: 0.255, x2: 0.494, y2: 0.25, color: "#ff7070" });
const _ln161 = overlay.addLine({ mode: "scaled", x1: 0.494, y1: 0.25, x2: 0.5, y2: 0.24, color: "#ff7070" });
const _ln162 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.506, y2: 0.25, color: "#ff7070" });
const _ln163 = overlay.addLine({ mode: "scaled", x1: 0.506, y1: 0.25, x2: 0.508, y2: 0.255, color: "#ff7070" });
const _ln164 = overlay.addLine({ mode: "scaled", x1: 0.508, y1: 0.255, x2: 0.511, y2: 0.259, color: "#ff7070" });
const _ln165 = overlay.addLine({ mode: "scaled", x1: 0.511, y1: 0.259, x2: 0.517, y2: 0.269, color: "#ff7070" });
const _ln166 = overlay.addLine({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.528, y2: 0.269, color: "#ff7070" });
const _ln167 = overlay.addLine({ mode: "scaled", x1: 0.528, y1: 0.269, x2: 0.533, y2: 0.269, color: "#ff7070" });
const _ln168 = overlay.addLine({ mode: "scaled", x1: 0.533, y1: 0.269, x2: 0.539, y2: 0.269, color: "#ff7070" });
const _ln169 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.269, x2: 0.55, y2: 0.269, color: "#ff7070" });
const _ln170 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.269, x2: 0.544, y2: 0.279, color: "#ff7070" });
const _ln171 = overlay.addLine({ mode: "scaled", x1: 0.544, y1: 0.279, x2: 0.542, y2: 0.283, color: "#ff7070" });
const _ln172 = overlay.addLine({ mode: "scaled", x1: 0.542, y1: 0.283, x2: 0.539, y2: 0.288, color: "#ff7070" });
const _ln173 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.288, x2: 0.533, y2: 0.298, color: "#ff7070" });
const _ln174 = overlay.addLine({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.539, y2: 0.308, color: "#ff7070" });
const _ln175 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.308, x2: 0.542, y2: 0.312, color: "#ff7070" });
const _ln176 = overlay.addLine({ mode: "scaled", x1: 0.542, y1: 0.312, x2: 0.544, y2: 0.317, color: "#ff7070" });
const _ln177 = overlay.addLine({ mode: "scaled", x1: 0.544, y1: 0.317, x2: 0.55, y2: 0.327, color: "#ff7070" });
const _ln178 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.561, y2: 0.327, color: "#ff7070" });
const _ln179 = overlay.addLine({ mode: "scaled", x1: 0.561, y1: 0.327, x2: 0.567, y2: 0.327, color: "#ff7070" });
const _ln180 = overlay.addLine({ mode: "scaled", x1: 0.567, y1: 0.327, x2: 0.572, y2: 0.327, color: "#ff7070" });
const _ln181 = overlay.addLine({ mode: "scaled", x1: 0.572, y1: 0.327, x2: 0.583, y2: 0.327, color: "#ff7070" });
const _ln182 = overlay.addLine({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.589, y2: 0.317, color: "#ff7070" });
const _ln183 = overlay.addLine({ mode: "scaled", x1: 0.589, y1: 0.317, x2: 0.592, y2: 0.312, color: "#ff7070" });
const _ln184 = overlay.addLine({ mode: "scaled", x1: 0.592, y1: 0.312, x2: 0.594, y2: 0.308, color: "#ff7070" });
const _ln185 = overlay.addLine({ mode: "scaled", x1: 0.594, y1: 0.308, x2: 0.6, y2: 0.298, color: "#ff7070" });
const _ln186 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.298, x2: 0.606, y2: 0.308, color: "#ff7070" });
const _ln187 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.308, x2: 0.608, y2: 0.312, color: "#ff7070" });
const _ln188 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.312, x2: 0.611, y2: 0.317, color: "#ff7070" });
const _ln189 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.317, x2: 0.617, y2: 0.327, color: "#ff7070" });
const _ln190 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.628, y2: 0.327, color: "#ff7070" });
const _ln191 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.327, x2: 0.633, y2: 0.327, color: "#ff7070" });
const _ln192 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.327, x2: 0.639, y2: 0.327, color: "#ff7070" });
const _ln193 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.327, x2: 0.65, y2: 0.327, color: "#ff7070" });
const _ln194 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.644, y2: 0.336, color: "#ff7070" });
const _ln195 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.336, x2: 0.642, y2: 0.341, color: "#ff7070" });
const _ln196 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.341, x2: 0.639, y2: 0.346, color: "#ff7070" });
const _ln197 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.346, x2: 0.633, y2: 0.356, color: "#ff7070" });
const _ln198 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.639, y2: 0.365, color: "#ff7070" });
const _ln199 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.365, x2: 0.642, y2: 0.37, color: "#ff7070" });
const _ln200 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.37, x2: 0.644, y2: 0.375, color: "#ff7070" });
const _ln201 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.375, x2: 0.65, y2: 0.385, color: "#ff7070" });
const _ln202 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.385, x2: 0.639, y2: 0.385, color: "#ff7070" });
const _ln203 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.385, x2: 0.633, y2: 0.385, color: "#ff7070" });
const _ln204 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.385, x2: 0.628, y2: 0.385, color: "#ff7070" });
const _ln205 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.385, x2: 0.617, y2: 0.385, color: "#ff7070" });
const _ln206 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.611, y2: 0.394, color: "#ff7070" });
const _ln207 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.394, x2: 0.608, y2: 0.399, color: "#ff7070" });
const _ln208 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.399, x2: 0.606, y2: 0.404, color: "#ff7070" });
const _ln209 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.404, x2: 0.6, y2: 0.413, color: "#ff7070" });
const _ln210 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.606, y2: 0.423, color: "#ff7070" });
const _ln211 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.423, x2: 0.608, y2: 0.428, color: "#ff7070" });
const _ln212 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.428, x2: 0.611, y2: 0.433, color: "#ff7070" });
const _ln213 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.433, x2: 0.617, y2: 0.442, color: "#ff7070" });
const _ln214 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.628, y2: 0.442, color: "#ff7070" });
const _ln215 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.442, x2: 0.633, y2: 0.442, color: "#ff7070" });
const _ln216 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.442, x2: 0.639, y2: 0.442, color: "#ff7070" });
const _ln217 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.442, x2: 0.65, y2: 0.442, color: "#ff7070" });
const _ln218 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.442, x2: 0.644, y2: 0.452, color: "#ff7070" });
const _ln219 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.452, x2: 0.642, y2: 0.457, color: "#ff7070" });
const _ln220 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.457, x2: 0.639, y2: 0.462, color: "#ff7070" });
const _ln221 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.462, x2: 0.633, y2: 0.471, color: "#ff7070" });
const _ln222 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.639, y2: 0.481, color: "#ff7070" });
const _ln223 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.481, x2: 0.642, y2: 0.486, color: "#ff7070" });
const _ln224 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.486, x2: 0.644, y2: 0.49, color: "#ff7070" });
const _ln225 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.49, x2: 0.65, y2: 0.5, color: "#ff7070" });
const _ln226 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.661, y2: 0.5, color: "#ff7070" });
const _ln227 = overlay.addLine({ mode: "scaled", x1: 0.661, y1: 0.5, x2: 0.667, y2: 0.5, color: "#ff7070" });
const _ln228 = overlay.addLine({ mode: "scaled", x1: 0.667, y1: 0.5, x2: 0.672, y2: 0.5, color: "#ff7070" });
const _ln229 = overlay.addLine({ mode: "scaled", x1: 0.672, y1: 0.5, x2: 0.683, y2: 0.5, color: "#ff7070" });
const _ln230 = overlay.addLine({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.689, y2: 0.49, color: "#ff7070" });
const _ln231 = overlay.addLine({ mode: "scaled", x1: 0.689, y1: 0.49, x2: 0.692, y2: 0.486, color: "#ff7070" });
const _ln232 = overlay.addLine({ mode: "scaled", x1: 0.692, y1: 0.486, x2: 0.694, y2: 0.481, color: "#ff7070" });
const _ln233 = overlay.addLine({ mode: "scaled", x1: 0.694, y1: 0.481, x2: 0.7, y2: 0.471, color: "#ff7070" });
const _ln234 = overlay.addLine({ mode: "scaled", x1: 0.7, y1: 0.471, x2: 0.706, y2: 0.481, color: "#ff7070" });
const _ln235 = overlay.addLine({ mode: "scaled", x1: 0.706, y1: 0.481, x2: 0.708, y2: 0.486, color: "#ff7070" });
const _ln236 = overlay.addLine({ mode: "scaled", x1: 0.708, y1: 0.486, x2: 0.711, y2: 0.49, color: "#ff7070" });
const _ln237 = overlay.addLine({ mode: "scaled", x1: 0.711, y1: 0.49, x2: 0.717, y2: 0.5, color: "#ff7070" });
const _ln238 = overlay.addLine({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.728, y2: 0.5, color: "#ff7070" });
const _ln239 = overlay.addLine({ mode: "scaled", x1: 0.728, y1: 0.5, x2: 0.733, y2: 0.5, color: "#ff7070" });
const _ln240 = overlay.addLine({ mode: "scaled", x1: 0.733, y1: 0.5, x2: 0.739, y2: 0.5, color: "#ff7070" });
const _ln241 = overlay.addLine({ mode: "scaled", x1: 0.739, y1: 0.5, x2: 0.75, y2: 0.5, color: "#ff7070" });
const _ln242 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.756, y2: 0.49, color: "#ff7070" });
const _ln243 = overlay.addLine({ mode: "scaled", x1: 0.756, y1: 0.49, x2: 0.758, y2: 0.486, color: "#ff7070" });
const _ln244 = overlay.addLine({ mode: "scaled", x1: 0.758, y1: 0.486, x2: 0.761, y2: 0.481, color: "#ff7070" });
const _ln245 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.481, x2: 0.767, y2: 0.471, color: "#ff7070" });
const _ln246 = overlay.addLine({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.761, y2: 0.462, color: "#ff7070" });
const _ln247 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.462, x2: 0.758, y2: 0.457, color: "#ff7070" });
const _ln248 = overlay.addLine({ mode: "scaled", x1: 0.758, y1: 0.457, x2: 0.756, y2: 0.452, color: "#ff7070" });
const _ln249 = overlay.addLine({ mode: "scaled", x1: 0.756, y1: 0.452, x2: 0.75, y2: 0.442, color: "#ff7070" });
const _ln250 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.442, x2: 0.761, y2: 0.442, color: "#ff7070" });
const _ln251 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.442, x2: 0.767, y2: 0.442, color: "#ff7070" });
const _ln252 = overlay.addLine({ mode: "scaled", x1: 0.767, y1: 0.442, x2: 0.772, y2: 0.442, color: "#ff7070" });
const _ln253 = overlay.addLine({ mode: "scaled", x1: 0.772, y1: 0.442, x2: 0.783, y2: 0.442, color: "#ff7070" });
const _ln254 = overlay.addLine({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.789, y2: 0.433, color: "#ff7070" });
const _ln255 = overlay.addLine({ mode: "scaled", x1: 0.789, y1: 0.433, x2: 0.792, y2: 0.428, color: "#ff7070" });
const _ln256 = overlay.addLine({ mode: "scaled", x1: 0.792, y1: 0.428, x2: 0.794, y2: 0.423, color: "#ff7070" });
const _ln257 = overlay.addLine({ mode: "scaled", x1: 0.794, y1: 0.423, x2: 0.8, y2: 0.413, color: "#ff7070" });
const _ln258 = overlay.addLine({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.806, y2: 0.423, color: "#ff7070" });
const _ln259 = overlay.addLine({ mode: "scaled", x1: 0.806, y1: 0.423, x2: 0.808, y2: 0.428, color: "#ff7070" });
const _ln260 = overlay.addLine({ mode: "scaled", x1: 0.808, y1: 0.428, x2: 0.811, y2: 0.433, color: "#ff7070" });
const _ln261 = overlay.addLine({ mode: "scaled", x1: 0.811, y1: 0.433, x2: 0.817, y2: 0.442, color: "#ff7070" });
const _ln262 = overlay.addLine({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.828, y2: 0.442, color: "#ff7070" });
const _ln263 = overlay.addLine({ mode: "scaled", x1: 0.828, y1: 0.442, x2: 0.833, y2: 0.442, color: "#ff7070" });
const _ln264 = overlay.addLine({ mode: "scaled", x1: 0.833, y1: 0.442, x2: 0.839, y2: 0.442, color: "#ff7070" });
const _ln265 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.442, x2: 0.85, y2: 0.442, color: "#ff7070" });
const _ln266 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.442, x2: 0.844, y2: 0.452, color: "#ff7070" });
const _ln267 = overlay.addLine({ mode: "scaled", x1: 0.844, y1: 0.452, x2: 0.842, y2: 0.457, color: "#ff7070" });
const _ln268 = overlay.addLine({ mode: "scaled", x1: 0.842, y1: 0.457, x2: 0.839, y2: 0.462, color: "#ff7070" });
const _ln269 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.462, x2: 0.833, y2: 0.471, color: "#ff7070" });
const _ln270 = overlay.addLine({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.839, y2: 0.481, color: "#ff7070" });
const _ln271 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.481, x2: 0.842, y2: 0.486, color: "#ff7070" });
const _ln272 = overlay.addLine({ mode: "scaled", x1: 0.842, y1: 0.486, x2: 0.844, y2: 0.49, color: "#ff7070" });
const _ln273 = overlay.addLine({ mode: "scaled", x1: 0.844, y1: 0.49, x2: 0.85, y2: 0.5, color: "#ff7070" });
const _ln274 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.861, y2: 0.5, color: "#ff7070" });
const _ln275 = overlay.addLine({ mode: "scaled", x1: 0.861, y1: 0.5, x2: 0.867, y2: 0.5, color: "#ff7070" });
const _ln276 = overlay.addLine({ mode: "scaled", x1: 0.867, y1: 0.5, x2: 0.872, y2: 0.5, color: "#ff7070" });
const _ln277 = overlay.addLine({ mode: "scaled", x1: 0.872, y1: 0.5, x2: 0.883, y2: 0.5, color: "#ff7070" });
const _ln278 = overlay.addLine({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.889, y2: 0.49, color: "#ff7070" });
const _ln279 = overlay.addLine({ mode: "scaled", x1: 0.889, y1: 0.49, x2: 0.892, y2: 0.486, color: "#ff7070" });
const _ln280 = overlay.addLine({ mode: "scaled", x1: 0.892, y1: 0.486, x2: 0.894, y2: 0.481, color: "#ff7070" });
const _ln281 = overlay.addLine({ mode: "scaled", x1: 0.894, y1: 0.481, x2: 0.9, y2: 0.471, color: "#ff7070" });
const _ln282 = overlay.addLine({ mode: "scaled", x1: 0.9, y1: 0.471, x2: 0.906, y2: 0.481, color: "#ff7070" });
const _ln283 = overlay.addLine({ mode: "scaled", x1: 0.906, y1: 0.481, x2: 0.908, y2: 0.486, color: "#ff7070" });
const _ln284 = overlay.addLine({ mode: "scaled", x1: 0.908, y1: 0.486, x2: 0.911, y2: 0.49, color: "#ff7070" });
const _ln285 = overlay.addLine({ mode: "scaled", x1: 0.911, y1: 0.49, x2: 0.917, y2: 0.5, color: "#ff7070" });
const _ln286 = overlay.addLine({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.928, y2: 0.5, color: "#ff7070" });
const _ln287 = overlay.addLine({ mode: "scaled", x1: 0.928, y1: 0.5, x2: 0.933, y2: 0.5, color: "#ff7070" });
const _ln288 = overlay.addLine({ mode: "scaled", x1: 0.933, y1: 0.5, x2: 0.939, y2: 0.5, color: "#ff7070" });
const _ln289 = overlay.addLine({ mode: "scaled", x1: 0.939, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln290 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln291 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln292 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln293 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln294 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln295 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln296 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln297 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln298 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln299 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln300 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln301 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln302 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln303 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln304 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln305 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln306 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln307 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln308 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln309 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln310 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln311 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln312 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln313 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln314 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln315 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln316 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln317 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln318 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln319 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln320 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln321 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln322 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln323 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln324 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln325 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln326 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln327 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln328 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln329 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln330 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln331 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln332 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln333 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln334 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln335 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln336 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln337 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln338 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln339 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln340 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln341 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln342 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln343 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln344 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln345 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln346 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln347 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln348 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln349 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln350 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln351 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln352 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln353 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln354 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln355 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln356 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln357 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln358 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln359 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln360 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln361 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln362 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln363 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln364 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln365 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln366 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln367 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln368 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln369 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln370 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln371 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln372 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln373 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln374 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln375 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln376 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln377 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln378 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln379 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln380 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln381 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln382 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln383 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln384 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln385 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln386 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln387 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln388 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln389 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln390 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln391 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln392 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln393 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln394 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln395 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln396 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln397 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln398 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln399 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln400 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln401 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln402 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln403 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln404 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln405 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln406 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln407 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln408 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln409 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln410 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln411 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln412 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln413 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln414 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln415 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln416 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln417 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln418 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln419 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln420 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln421 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln422 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln423 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln424 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln425 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln426 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln427 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln428 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln429 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln430 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln431 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln432 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln433 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln434 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln435 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln436 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln437 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln438 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln439 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln440 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln441 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln442 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln443 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln444 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln445 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln446 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln447 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln448 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln449 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln450 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln451 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln452 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln453 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln454 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln455 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln456 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln457 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln458 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln459 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln460 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln461 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln462 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln463 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln464 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln465 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln466 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln467 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln468 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln469 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln470 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln471 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln472 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln473 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln474 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln475 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln476 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln477 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln478 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln479 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln480 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln481 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln482 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln483 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln484 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln485 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln486 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln487 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln488 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln489 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln490 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln491 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln492 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln493 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln494 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln495 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln496 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln497 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln498 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln499 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln500 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln501 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln502 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln503 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln504 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln505 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln506 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln507 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln508 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln509 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln510 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln511 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln512 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln513 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln514 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln515 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln516 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln517 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln518 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln519 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln520 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln521 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln522 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln523 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln524 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln525 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln526 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln527 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln528 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln529 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln530 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln531 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln532 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln533 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln534 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln535 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln536 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln537 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln538 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln539 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln540 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln541 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln542 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln543 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln544 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln545 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln546 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln547 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln548 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln549 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln550 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln551 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln552 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln553 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln554 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln555 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln556 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln557 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln558 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln559 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln560 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln561 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln562 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln563 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln564 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln565 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln566 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln567 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln568 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln569 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln570 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln571 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln572 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln573 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln574 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln575 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln576 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln577 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln578 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln579 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln580 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln581 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln582 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln583 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln584 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln585 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln586 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln587 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln588 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln589 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln590 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln591 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln592 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln593 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln594 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln595 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln596 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln597 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln598 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln599 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln600 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln601 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln602 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln603 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln604 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln605 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln606 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln607 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln608 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln609 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln610 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln611 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln612 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln613 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln614 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln615 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln616 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln617 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln618 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln619 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln620 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln621 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln622 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln623 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln624 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln625 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln626 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln627 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln628 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln629 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln630 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln631 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln632 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln633 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln634 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln635 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln636 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln637 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln638 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln639 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln640 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln641 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln642 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln643 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln644 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln645 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln646 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln647 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln648 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln649 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln650 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln651 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln652 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln653 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln654 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln655 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln656 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln657 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln658 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln659 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln660 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln661 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln662 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln663 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln664 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln665 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln666 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln667 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln668 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln669 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln670 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln671 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln672 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln673 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln674 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln675 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln676 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln677 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln678 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln679 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln680 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln681 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln682 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln683 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln684 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln685 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln686 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln687 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln688 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln689 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln690 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln691 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln692 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln693 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln694 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln695 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln696 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln697 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln698 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln699 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln700 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln701 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln702 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln703 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln704 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln705 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln706 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln707 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln708 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln709 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln710 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln711 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln712 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln713 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln714 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln715 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln716 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln717 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln718 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln719 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln720 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln721 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln722 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln723 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln724 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln725 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln726 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln727 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln728 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln729 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln730 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln731 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln732 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln733 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln734 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln735 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln736 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln737 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln738 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln739 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln740 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln741 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln742 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln743 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln744 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln745 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln746 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln747 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln748 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln749 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln750 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln751 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln752 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln753 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln754 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln755 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln756 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln757 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln758 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln759 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln760 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln761 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln762 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln763 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln764 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln765 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln766 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln767 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln768 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln769 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln770 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln771 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln772 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln773 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln774 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln775 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln776 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln777 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln778 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln779 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln780 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln781 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln782 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln783 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln784 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln785 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln786 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln787 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln788 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln789 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln790 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln791 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln792 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln793 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln794 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln795 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln796 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln797 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln798 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln799 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln800 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln801 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
await Promise.all([
  _ln34.morphTo({ mode: "scaled", x1: 0.2, y1: 0.3, x2: 0.207, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln35.morphTo({ mode: "scaled", x1: 0.207, y1: 0.3, x2: 0.211, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln36.morphTo({ mode: "scaled", x1: 0.211, y1: 0.294, x2: 0.215, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln37.morphTo({ mode: "scaled", x1: 0.215, y1: 0.3, x2: 0.222, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln38.morphTo({ mode: "scaled", x1: 0.222, y1: 0.3, x2: 0.226, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln39.morphTo({ mode: "scaled", x1: 0.226, y1: 0.294, x2: 0.222, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln40.morphTo({ mode: "scaled", x1: 0.222, y1: 0.287, x2: 0.23, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln41.morphTo({ mode: "scaled", x1: 0.23, y1: 0.287, x2: 0.233, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln42.morphTo({ mode: "scaled", x1: 0.233, y1: 0.281, x2: 0.237, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln43.morphTo({ mode: "scaled", x1: 0.237, y1: 0.287, x2: 0.244, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln44.morphTo({ mode: "scaled", x1: 0.244, y1: 0.287, x2: 0.241, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln45.morphTo({ mode: "scaled", x1: 0.241, y1: 0.294, x2: 0.244, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln46.morphTo({ mode: "scaled", x1: 0.244, y1: 0.3, x2: 0.252, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln47.morphTo({ mode: "scaled", x1: 0.252, y1: 0.3, x2: 0.256, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln48.morphTo({ mode: "scaled", x1: 0.256, y1: 0.294, x2: 0.259, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln49.morphTo({ mode: "scaled", x1: 0.259, y1: 0.3, x2: 0.267, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln50.morphTo({ mode: "scaled", x1: 0.267, y1: 0.3, x2: 0.27, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln51.morphTo({ mode: "scaled", x1: 0.27, y1: 0.294, x2: 0.267, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln52.morphTo({ mode: "scaled", x1: 0.267, y1: 0.287, x2: 0.274, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln53.morphTo({ mode: "scaled", x1: 0.274, y1: 0.287, x2: 0.278, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln54.morphTo({ mode: "scaled", x1: 0.278, y1: 0.281, x2: 0.274, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln55.morphTo({ mode: "scaled", x1: 0.274, y1: 0.274, x2: 0.267, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln56.morphTo({ mode: "scaled", x1: 0.267, y1: 0.274, x2: 0.27, y2: 0.268 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln57.morphTo({ mode: "scaled", x1: 0.27, y1: 0.268, x2: 0.267, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln58.morphTo({ mode: "scaled", x1: 0.267, y1: 0.262, x2: 0.274, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln59.morphTo({ mode: "scaled", x1: 0.274, y1: 0.262, x2: 0.278, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln60.morphTo({ mode: "scaled", x1: 0.278, y1: 0.255, x2: 0.281, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln61.morphTo({ mode: "scaled", x1: 0.281, y1: 0.262, x2: 0.289, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln62.morphTo({ mode: "scaled", x1: 0.289, y1: 0.262, x2: 0.293, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln63.morphTo({ mode: "scaled", x1: 0.293, y1: 0.255, x2: 0.289, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln64.morphTo({ mode: "scaled", x1: 0.289, y1: 0.249, x2: 0.296, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln65.morphTo({ mode: "scaled", x1: 0.296, y1: 0.249, x2: 0.3, y2: 0.242 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln66.morphTo({ mode: "scaled", x1: 0.3, y1: 0.242, x2: 0.304, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln67.morphTo({ mode: "scaled", x1: 0.304, y1: 0.249, x2: 0.311, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln68.morphTo({ mode: "scaled", x1: 0.311, y1: 0.249, x2: 0.307, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln69.morphTo({ mode: "scaled", x1: 0.307, y1: 0.255, x2: 0.311, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln70.morphTo({ mode: "scaled", x1: 0.311, y1: 0.262, x2: 0.319, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln71.morphTo({ mode: "scaled", x1: 0.319, y1: 0.262, x2: 0.322, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln72.morphTo({ mode: "scaled", x1: 0.322, y1: 0.255, x2: 0.326, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln73.morphTo({ mode: "scaled", x1: 0.326, y1: 0.262, x2: 0.333, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln74.morphTo({ mode: "scaled", x1: 0.333, y1: 0.262, x2: 0.33, y2: 0.268 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln75.morphTo({ mode: "scaled", x1: 0.33, y1: 0.268, x2: 0.333, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln76.morphTo({ mode: "scaled", x1: 0.333, y1: 0.274, x2: 0.326, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln77.morphTo({ mode: "scaled", x1: 0.326, y1: 0.274, x2: 0.322, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln78.morphTo({ mode: "scaled", x1: 0.322, y1: 0.281, x2: 0.326, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln79.morphTo({ mode: "scaled", x1: 0.326, y1: 0.287, x2: 0.333, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln80.morphTo({ mode: "scaled", x1: 0.333, y1: 0.287, x2: 0.33, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln81.morphTo({ mode: "scaled", x1: 0.33, y1: 0.294, x2: 0.333, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln82.morphTo({ mode: "scaled", x1: 0.333, y1: 0.3, x2: 0.341, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln83.morphTo({ mode: "scaled", x1: 0.341, y1: 0.3, x2: 0.344, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln84.morphTo({ mode: "scaled", x1: 0.344, y1: 0.294, x2: 0.348, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln85.morphTo({ mode: "scaled", x1: 0.348, y1: 0.3, x2: 0.356, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln86.morphTo({ mode: "scaled", x1: 0.356, y1: 0.3, x2: 0.359, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln87.morphTo({ mode: "scaled", x1: 0.359, y1: 0.294, x2: 0.356, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln88.morphTo({ mode: "scaled", x1: 0.356, y1: 0.287, x2: 0.363, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln89.morphTo({ mode: "scaled", x1: 0.363, y1: 0.287, x2: 0.367, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln90.morphTo({ mode: "scaled", x1: 0.367, y1: 0.281, x2: 0.37, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln91.morphTo({ mode: "scaled", x1: 0.37, y1: 0.287, x2: 0.378, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln92.morphTo({ mode: "scaled", x1: 0.378, y1: 0.287, x2: 0.374, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln93.morphTo({ mode: "scaled", x1: 0.374, y1: 0.294, x2: 0.378, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln94.morphTo({ mode: "scaled", x1: 0.378, y1: 0.3, x2: 0.385, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln95.morphTo({ mode: "scaled", x1: 0.385, y1: 0.3, x2: 0.389, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln96.morphTo({ mode: "scaled", x1: 0.389, y1: 0.294, x2: 0.393, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln97.morphTo({ mode: "scaled", x1: 0.393, y1: 0.3, x2: 0.4, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln98.morphTo({ mode: "scaled", x1: 0.4, y1: 0.3, x2: 0.404, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln99.morphTo({ mode: "scaled", x1: 0.404, y1: 0.294, x2: 0.4, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln100.morphTo({ mode: "scaled", x1: 0.4, y1: 0.287, x2: 0.407, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln101.morphTo({ mode: "scaled", x1: 0.407, y1: 0.287, x2: 0.411, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln102.morphTo({ mode: "scaled", x1: 0.411, y1: 0.281, x2: 0.407, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln103.morphTo({ mode: "scaled", x1: 0.407, y1: 0.274, x2: 0.4, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln104.morphTo({ mode: "scaled", x1: 0.4, y1: 0.274, x2: 0.404, y2: 0.268 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln105.morphTo({ mode: "scaled", x1: 0.404, y1: 0.268, x2: 0.4, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln106.morphTo({ mode: "scaled", x1: 0.4, y1: 0.262, x2: 0.407, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln107.morphTo({ mode: "scaled", x1: 0.407, y1: 0.262, x2: 0.411, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln108.morphTo({ mode: "scaled", x1: 0.411, y1: 0.255, x2: 0.415, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln109.morphTo({ mode: "scaled", x1: 0.415, y1: 0.262, x2: 0.422, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln110.morphTo({ mode: "scaled", x1: 0.422, y1: 0.262, x2: 0.426, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln111.morphTo({ mode: "scaled", x1: 0.426, y1: 0.255, x2: 0.422, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln112.morphTo({ mode: "scaled", x1: 0.422, y1: 0.249, x2: 0.43, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln113.morphTo({ mode: "scaled", x1: 0.43, y1: 0.249, x2: 0.433, y2: 0.242 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln114.morphTo({ mode: "scaled", x1: 0.433, y1: 0.242, x2: 0.43, y2: 0.236 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln115.morphTo({ mode: "scaled", x1: 0.43, y1: 0.236, x2: 0.422, y2: 0.236 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln116.morphTo({ mode: "scaled", x1: 0.422, y1: 0.236, x2: 0.426, y2: 0.229 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln117.morphTo({ mode: "scaled", x1: 0.426, y1: 0.229, x2: 0.422, y2: 0.223 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln118.morphTo({ mode: "scaled", x1: 0.422, y1: 0.223, x2: 0.415, y2: 0.223 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln119.morphTo({ mode: "scaled", x1: 0.415, y1: 0.223, x2: 0.411, y2: 0.229 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln120.morphTo({ mode: "scaled", x1: 0.411, y1: 0.229, x2: 0.407, y2: 0.223 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln121.morphTo({ mode: "scaled", x1: 0.407, y1: 0.223, x2: 0.4, y2: 0.223 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln122.morphTo({ mode: "scaled", x1: 0.4, y1: 0.223, x2: 0.404, y2: 0.217 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln123.morphTo({ mode: "scaled", x1: 0.404, y1: 0.217, x2: 0.4, y2: 0.21 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln124.morphTo({ mode: "scaled", x1: 0.4, y1: 0.21, x2: 0.407, y2: 0.21 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln125.morphTo({ mode: "scaled", x1: 0.407, y1: 0.21, x2: 0.411, y2: 0.204 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln126.morphTo({ mode: "scaled", x1: 0.411, y1: 0.204, x2: 0.407, y2: 0.197 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln127.morphTo({ mode: "scaled", x1: 0.407, y1: 0.197, x2: 0.4, y2: 0.197 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln128.morphTo({ mode: "scaled", x1: 0.4, y1: 0.197, x2: 0.404, y2: 0.191 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln129.morphTo({ mode: "scaled", x1: 0.404, y1: 0.191, x2: 0.4, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln130.morphTo({ mode: "scaled", x1: 0.4, y1: 0.185, x2: 0.407, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln131.morphTo({ mode: "scaled", x1: 0.407, y1: 0.185, x2: 0.411, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln132.morphTo({ mode: "scaled", x1: 0.411, y1: 0.178, x2: 0.415, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln133.morphTo({ mode: "scaled", x1: 0.415, y1: 0.185, x2: 0.422, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln134.morphTo({ mode: "scaled", x1: 0.422, y1: 0.185, x2: 0.426, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln135.morphTo({ mode: "scaled", x1: 0.426, y1: 0.178, x2: 0.422, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln136.morphTo({ mode: "scaled", x1: 0.422, y1: 0.172, x2: 0.43, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln137.morphTo({ mode: "scaled", x1: 0.43, y1: 0.172, x2: 0.433, y2: 0.165 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln138.morphTo({ mode: "scaled", x1: 0.433, y1: 0.165, x2: 0.437, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln139.morphTo({ mode: "scaled", x1: 0.437, y1: 0.172, x2: 0.444, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln140.morphTo({ mode: "scaled", x1: 0.444, y1: 0.172, x2: 0.441, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln141.morphTo({ mode: "scaled", x1: 0.441, y1: 0.178, x2: 0.444, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln142.morphTo({ mode: "scaled", x1: 0.444, y1: 0.185, x2: 0.452, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln143.morphTo({ mode: "scaled", x1: 0.452, y1: 0.185, x2: 0.456, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln144.morphTo({ mode: "scaled", x1: 0.456, y1: 0.178, x2: 0.459, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln145.morphTo({ mode: "scaled", x1: 0.459, y1: 0.185, x2: 0.467, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln146.morphTo({ mode: "scaled", x1: 0.467, y1: 0.185, x2: 0.47, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln147.morphTo({ mode: "scaled", x1: 0.47, y1: 0.178, x2: 0.467, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln148.morphTo({ mode: "scaled", x1: 0.467, y1: 0.172, x2: 0.474, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln149.morphTo({ mode: "scaled", x1: 0.474, y1: 0.172, x2: 0.478, y2: 0.165 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln150.morphTo({ mode: "scaled", x1: 0.478, y1: 0.165, x2: 0.474, y2: 0.159 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln151.morphTo({ mode: "scaled", x1: 0.474, y1: 0.159, x2: 0.467, y2: 0.159 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln152.morphTo({ mode: "scaled", x1: 0.467, y1: 0.159, x2: 0.47, y2: 0.152 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln153.morphTo({ mode: "scaled", x1: 0.47, y1: 0.152, x2: 0.467, y2: 0.146 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln154.morphTo({ mode: "scaled", x1: 0.467, y1: 0.146, x2: 0.474, y2: 0.146 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln155.morphTo({ mode: "scaled", x1: 0.474, y1: 0.146, x2: 0.478, y2: 0.14 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln156.morphTo({ mode: "scaled", x1: 0.478, y1: 0.14, x2: 0.481, y2: 0.146 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln157.morphTo({ mode: "scaled", x1: 0.481, y1: 0.146, x2: 0.489, y2: 0.146 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln158.morphTo({ mode: "scaled", x1: 0.489, y1: 0.146, x2: 0.493, y2: 0.14 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln159.morphTo({ mode: "scaled", x1: 0.493, y1: 0.14, x2: 0.489, y2: 0.133 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln160.morphTo({ mode: "scaled", x1: 0.489, y1: 0.133, x2: 0.496, y2: 0.133 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln161.morphTo({ mode: "scaled", x1: 0.496, y1: 0.133, x2: 0.5, y2: 0.127 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln162.morphTo({ mode: "scaled", x1: 0.5, y1: 0.127, x2: 0.504, y2: 0.133 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln163.morphTo({ mode: "scaled", x1: 0.504, y1: 0.133, x2: 0.511, y2: 0.133 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln164.morphTo({ mode: "scaled", x1: 0.511, y1: 0.133, x2: 0.507, y2: 0.14 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln165.morphTo({ mode: "scaled", x1: 0.507, y1: 0.14, x2: 0.511, y2: 0.146 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln166.morphTo({ mode: "scaled", x1: 0.511, y1: 0.146, x2: 0.519, y2: 0.146 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln167.morphTo({ mode: "scaled", x1: 0.519, y1: 0.146, x2: 0.522, y2: 0.14 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln168.morphTo({ mode: "scaled", x1: 0.522, y1: 0.14, x2: 0.526, y2: 0.146 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln169.morphTo({ mode: "scaled", x1: 0.526, y1: 0.146, x2: 0.533, y2: 0.146 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln170.morphTo({ mode: "scaled", x1: 0.533, y1: 0.146, x2: 0.53, y2: 0.152 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln171.morphTo({ mode: "scaled", x1: 0.53, y1: 0.152, x2: 0.533, y2: 0.159 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln172.morphTo({ mode: "scaled", x1: 0.533, y1: 0.159, x2: 0.526, y2: 0.159 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln173.morphTo({ mode: "scaled", x1: 0.526, y1: 0.159, x2: 0.522, y2: 0.165 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln174.morphTo({ mode: "scaled", x1: 0.522, y1: 0.165, x2: 0.526, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln175.morphTo({ mode: "scaled", x1: 0.526, y1: 0.172, x2: 0.533, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln176.morphTo({ mode: "scaled", x1: 0.533, y1: 0.172, x2: 0.53, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln177.morphTo({ mode: "scaled", x1: 0.53, y1: 0.178, x2: 0.533, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln178.morphTo({ mode: "scaled", x1: 0.533, y1: 0.185, x2: 0.541, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln179.morphTo({ mode: "scaled", x1: 0.541, y1: 0.185, x2: 0.544, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln180.morphTo({ mode: "scaled", x1: 0.544, y1: 0.178, x2: 0.548, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln181.morphTo({ mode: "scaled", x1: 0.548, y1: 0.185, x2: 0.556, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln182.morphTo({ mode: "scaled", x1: 0.556, y1: 0.185, x2: 0.559, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln183.morphTo({ mode: "scaled", x1: 0.559, y1: 0.178, x2: 0.556, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln184.morphTo({ mode: "scaled", x1: 0.556, y1: 0.172, x2: 0.563, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln185.morphTo({ mode: "scaled", x1: 0.563, y1: 0.172, x2: 0.567, y2: 0.165 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln186.morphTo({ mode: "scaled", x1: 0.567, y1: 0.165, x2: 0.57, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln187.morphTo({ mode: "scaled", x1: 0.57, y1: 0.172, x2: 0.578, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln188.morphTo({ mode: "scaled", x1: 0.578, y1: 0.172, x2: 0.574, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln189.morphTo({ mode: "scaled", x1: 0.574, y1: 0.178, x2: 0.578, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln190.morphTo({ mode: "scaled", x1: 0.578, y1: 0.185, x2: 0.585, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln191.morphTo({ mode: "scaled", x1: 0.585, y1: 0.185, x2: 0.589, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln192.morphTo({ mode: "scaled", x1: 0.589, y1: 0.178, x2: 0.593, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln193.morphTo({ mode: "scaled", x1: 0.593, y1: 0.185, x2: 0.6, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln194.morphTo({ mode: "scaled", x1: 0.6, y1: 0.185, x2: 0.596, y2: 0.191 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln195.morphTo({ mode: "scaled", x1: 0.596, y1: 0.191, x2: 0.6, y2: 0.197 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln196.morphTo({ mode: "scaled", x1: 0.6, y1: 0.197, x2: 0.593, y2: 0.197 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln197.morphTo({ mode: "scaled", x1: 0.593, y1: 0.197, x2: 0.589, y2: 0.204 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln198.morphTo({ mode: "scaled", x1: 0.589, y1: 0.204, x2: 0.593, y2: 0.21 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln199.morphTo({ mode: "scaled", x1: 0.593, y1: 0.21, x2: 0.6, y2: 0.21 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln200.morphTo({ mode: "scaled", x1: 0.6, y1: 0.21, x2: 0.596, y2: 0.217 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln201.morphTo({ mode: "scaled", x1: 0.596, y1: 0.217, x2: 0.6, y2: 0.223 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln202.morphTo({ mode: "scaled", x1: 0.6, y1: 0.223, x2: 0.593, y2: 0.223 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln203.morphTo({ mode: "scaled", x1: 0.593, y1: 0.223, x2: 0.589, y2: 0.229 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln204.morphTo({ mode: "scaled", x1: 0.589, y1: 0.229, x2: 0.585, y2: 0.223 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln205.morphTo({ mode: "scaled", x1: 0.585, y1: 0.223, x2: 0.578, y2: 0.223 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln206.morphTo({ mode: "scaled", x1: 0.578, y1: 0.223, x2: 0.574, y2: 0.229 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln207.morphTo({ mode: "scaled", x1: 0.574, y1: 0.229, x2: 0.578, y2: 0.236 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln208.morphTo({ mode: "scaled", x1: 0.578, y1: 0.236, x2: 0.57, y2: 0.236 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln209.morphTo({ mode: "scaled", x1: 0.57, y1: 0.236, x2: 0.567, y2: 0.242 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln210.morphTo({ mode: "scaled", x1: 0.567, y1: 0.242, x2: 0.57, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln211.morphTo({ mode: "scaled", x1: 0.57, y1: 0.249, x2: 0.578, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln212.morphTo({ mode: "scaled", x1: 0.578, y1: 0.249, x2: 0.574, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln213.morphTo({ mode: "scaled", x1: 0.574, y1: 0.255, x2: 0.578, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln214.morphTo({ mode: "scaled", x1: 0.578, y1: 0.262, x2: 0.585, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln215.morphTo({ mode: "scaled", x1: 0.585, y1: 0.262, x2: 0.589, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln216.morphTo({ mode: "scaled", x1: 0.589, y1: 0.255, x2: 0.593, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln217.morphTo({ mode: "scaled", x1: 0.593, y1: 0.262, x2: 0.6, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln218.morphTo({ mode: "scaled", x1: 0.6, y1: 0.262, x2: 0.596, y2: 0.268 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln219.morphTo({ mode: "scaled", x1: 0.596, y1: 0.268, x2: 0.6, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln220.morphTo({ mode: "scaled", x1: 0.6, y1: 0.274, x2: 0.593, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln221.morphTo({ mode: "scaled", x1: 0.593, y1: 0.274, x2: 0.589, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln222.morphTo({ mode: "scaled", x1: 0.589, y1: 0.281, x2: 0.593, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln223.morphTo({ mode: "scaled", x1: 0.593, y1: 0.287, x2: 0.6, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln224.morphTo({ mode: "scaled", x1: 0.6, y1: 0.287, x2: 0.596, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln225.morphTo({ mode: "scaled", x1: 0.596, y1: 0.294, x2: 0.6, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln226.morphTo({ mode: "scaled", x1: 0.6, y1: 0.3, x2: 0.607, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln227.morphTo({ mode: "scaled", x1: 0.607, y1: 0.3, x2: 0.611, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln228.morphTo({ mode: "scaled", x1: 0.611, y1: 0.294, x2: 0.615, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln229.morphTo({ mode: "scaled", x1: 0.615, y1: 0.3, x2: 0.622, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln230.morphTo({ mode: "scaled", x1: 0.622, y1: 0.3, x2: 0.626, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln231.morphTo({ mode: "scaled", x1: 0.626, y1: 0.294, x2: 0.622, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln232.morphTo({ mode: "scaled", x1: 0.622, y1: 0.287, x2: 0.63, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln233.morphTo({ mode: "scaled", x1: 0.63, y1: 0.287, x2: 0.633, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln234.morphTo({ mode: "scaled", x1: 0.633, y1: 0.281, x2: 0.637, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln235.morphTo({ mode: "scaled", x1: 0.637, y1: 0.287, x2: 0.644, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln236.morphTo({ mode: "scaled", x1: 0.644, y1: 0.287, x2: 0.641, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln237.morphTo({ mode: "scaled", x1: 0.641, y1: 0.294, x2: 0.644, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln238.morphTo({ mode: "scaled", x1: 0.644, y1: 0.3, x2: 0.652, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln239.morphTo({ mode: "scaled", x1: 0.652, y1: 0.3, x2: 0.656, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln240.morphTo({ mode: "scaled", x1: 0.656, y1: 0.294, x2: 0.659, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln241.morphTo({ mode: "scaled", x1: 0.659, y1: 0.3, x2: 0.667, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln242.morphTo({ mode: "scaled", x1: 0.667, y1: 0.3, x2: 0.67, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln243.morphTo({ mode: "scaled", x1: 0.67, y1: 0.294, x2: 0.667, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln244.morphTo({ mode: "scaled", x1: 0.667, y1: 0.287, x2: 0.674, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln245.morphTo({ mode: "scaled", x1: 0.674, y1: 0.287, x2: 0.678, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln246.morphTo({ mode: "scaled", x1: 0.678, y1: 0.281, x2: 0.674, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln247.morphTo({ mode: "scaled", x1: 0.674, y1: 0.274, x2: 0.667, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln248.morphTo({ mode: "scaled", x1: 0.667, y1: 0.274, x2: 0.67, y2: 0.268 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln249.morphTo({ mode: "scaled", x1: 0.67, y1: 0.268, x2: 0.667, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln250.morphTo({ mode: "scaled", x1: 0.667, y1: 0.262, x2: 0.674, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln251.morphTo({ mode: "scaled", x1: 0.674, y1: 0.262, x2: 0.678, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln252.morphTo({ mode: "scaled", x1: 0.678, y1: 0.255, x2: 0.681, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln253.morphTo({ mode: "scaled", x1: 0.681, y1: 0.262, x2: 0.689, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln254.morphTo({ mode: "scaled", x1: 0.689, y1: 0.262, x2: 0.693, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln255.morphTo({ mode: "scaled", x1: 0.693, y1: 0.255, x2: 0.689, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln256.morphTo({ mode: "scaled", x1: 0.689, y1: 0.249, x2: 0.696, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln257.morphTo({ mode: "scaled", x1: 0.696, y1: 0.249, x2: 0.7, y2: 0.242 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln258.morphTo({ mode: "scaled", x1: 0.7, y1: 0.242, x2: 0.704, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln259.morphTo({ mode: "scaled", x1: 0.704, y1: 0.249, x2: 0.711, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln260.morphTo({ mode: "scaled", x1: 0.711, y1: 0.249, x2: 0.707, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln261.morphTo({ mode: "scaled", x1: 0.707, y1: 0.255, x2: 0.711, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln262.morphTo({ mode: "scaled", x1: 0.711, y1: 0.262, x2: 0.719, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln263.morphTo({ mode: "scaled", x1: 0.719, y1: 0.262, x2: 0.722, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln264.morphTo({ mode: "scaled", x1: 0.722, y1: 0.255, x2: 0.726, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln265.morphTo({ mode: "scaled", x1: 0.726, y1: 0.262, x2: 0.733, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln266.morphTo({ mode: "scaled", x1: 0.733, y1: 0.262, x2: 0.73, y2: 0.268 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln267.morphTo({ mode: "scaled", x1: 0.73, y1: 0.268, x2: 0.733, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln268.morphTo({ mode: "scaled", x1: 0.733, y1: 0.274, x2: 0.726, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln269.morphTo({ mode: "scaled", x1: 0.726, y1: 0.274, x2: 0.722, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln270.morphTo({ mode: "scaled", x1: 0.722, y1: 0.281, x2: 0.726, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln271.morphTo({ mode: "scaled", x1: 0.726, y1: 0.287, x2: 0.733, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln272.morphTo({ mode: "scaled", x1: 0.733, y1: 0.287, x2: 0.73, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln273.morphTo({ mode: "scaled", x1: 0.73, y1: 0.294, x2: 0.733, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln274.morphTo({ mode: "scaled", x1: 0.733, y1: 0.3, x2: 0.741, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln275.morphTo({ mode: "scaled", x1: 0.741, y1: 0.3, x2: 0.744, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln276.morphTo({ mode: "scaled", x1: 0.744, y1: 0.294, x2: 0.748, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln277.morphTo({ mode: "scaled", x1: 0.748, y1: 0.3, x2: 0.756, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln278.morphTo({ mode: "scaled", x1: 0.756, y1: 0.3, x2: 0.759, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln279.morphTo({ mode: "scaled", x1: 0.759, y1: 0.294, x2: 0.756, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln280.morphTo({ mode: "scaled", x1: 0.756, y1: 0.287, x2: 0.763, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln281.morphTo({ mode: "scaled", x1: 0.763, y1: 0.287, x2: 0.767, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln282.morphTo({ mode: "scaled", x1: 0.767, y1: 0.281, x2: 0.77, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln283.morphTo({ mode: "scaled", x1: 0.77, y1: 0.287, x2: 0.778, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln284.morphTo({ mode: "scaled", x1: 0.778, y1: 0.287, x2: 0.774, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln285.morphTo({ mode: "scaled", x1: 0.774, y1: 0.294, x2: 0.778, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln286.morphTo({ mode: "scaled", x1: 0.778, y1: 0.3, x2: 0.785, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln287.morphTo({ mode: "scaled", x1: 0.785, y1: 0.3, x2: 0.789, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln288.morphTo({ mode: "scaled", x1: 0.789, y1: 0.294, x2: 0.793, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln289.morphTo({ mode: "scaled", x1: 0.793, y1: 0.3, x2: 0.8, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln290.morphTo({ mode: "scaled", x1: 0.8, y1: 0.3, x2: 0.796, y2: 0.306 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln291.morphTo({ mode: "scaled", x1: 0.796, y1: 0.306, x2: 0.8, y2: 0.313 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln292.morphTo({ mode: "scaled", x1: 0.8, y1: 0.313, x2: 0.793, y2: 0.313 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln293.morphTo({ mode: "scaled", x1: 0.793, y1: 0.313, x2: 0.789, y2: 0.319 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln294.morphTo({ mode: "scaled", x1: 0.789, y1: 0.319, x2: 0.793, y2: 0.326 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln295.morphTo({ mode: "scaled", x1: 0.793, y1: 0.326, x2: 0.8, y2: 0.326 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln296.morphTo({ mode: "scaled", x1: 0.8, y1: 0.326, x2: 0.796, y2: 0.332 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln297.morphTo({ mode: "scaled", x1: 0.796, y1: 0.332, x2: 0.8, y2: 0.338 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln298.morphTo({ mode: "scaled", x1: 0.8, y1: 0.338, x2: 0.793, y2: 0.338 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln299.morphTo({ mode: "scaled", x1: 0.793, y1: 0.338, x2: 0.789, y2: 0.345 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln300.morphTo({ mode: "scaled", x1: 0.789, y1: 0.345, x2: 0.785, y2: 0.338 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln301.morphTo({ mode: "scaled", x1: 0.785, y1: 0.338, x2: 0.778, y2: 0.338 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln302.morphTo({ mode: "scaled", x1: 0.778, y1: 0.338, x2: 0.774, y2: 0.345 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln303.morphTo({ mode: "scaled", x1: 0.774, y1: 0.345, x2: 0.778, y2: 0.351 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln304.morphTo({ mode: "scaled", x1: 0.778, y1: 0.351, x2: 0.77, y2: 0.351 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln305.morphTo({ mode: "scaled", x1: 0.77, y1: 0.351, x2: 0.767, y2: 0.358 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln306.morphTo({ mode: "scaled", x1: 0.767, y1: 0.358, x2: 0.77, y2: 0.364 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln307.morphTo({ mode: "scaled", x1: 0.77, y1: 0.364, x2: 0.778, y2: 0.364 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln308.morphTo({ mode: "scaled", x1: 0.778, y1: 0.364, x2: 0.774, y2: 0.371 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln309.morphTo({ mode: "scaled", x1: 0.774, y1: 0.371, x2: 0.778, y2: 0.377 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln310.morphTo({ mode: "scaled", x1: 0.778, y1: 0.377, x2: 0.785, y2: 0.377 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln311.morphTo({ mode: "scaled", x1: 0.785, y1: 0.377, x2: 0.789, y2: 0.371 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln312.morphTo({ mode: "scaled", x1: 0.789, y1: 0.371, x2: 0.793, y2: 0.377 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln313.morphTo({ mode: "scaled", x1: 0.793, y1: 0.377, x2: 0.8, y2: 0.377 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln314.morphTo({ mode: "scaled", x1: 0.8, y1: 0.377, x2: 0.796, y2: 0.383 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln315.morphTo({ mode: "scaled", x1: 0.796, y1: 0.383, x2: 0.8, y2: 0.39 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln316.morphTo({ mode: "scaled", x1: 0.8, y1: 0.39, x2: 0.793, y2: 0.39 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln317.morphTo({ mode: "scaled", x1: 0.793, y1: 0.39, x2: 0.789, y2: 0.396 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln318.morphTo({ mode: "scaled", x1: 0.789, y1: 0.396, x2: 0.793, y2: 0.403 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln319.morphTo({ mode: "scaled", x1: 0.793, y1: 0.403, x2: 0.8, y2: 0.403 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln320.morphTo({ mode: "scaled", x1: 0.8, y1: 0.403, x2: 0.796, y2: 0.409 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln321.morphTo({ mode: "scaled", x1: 0.796, y1: 0.409, x2: 0.8, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln322.morphTo({ mode: "scaled", x1: 0.8, y1: 0.415, x2: 0.793, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln323.morphTo({ mode: "scaled", x1: 0.793, y1: 0.415, x2: 0.789, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln324.morphTo({ mode: "scaled", x1: 0.789, y1: 0.422, x2: 0.785, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln325.morphTo({ mode: "scaled", x1: 0.785, y1: 0.415, x2: 0.778, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln326.morphTo({ mode: "scaled", x1: 0.778, y1: 0.415, x2: 0.774, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln327.morphTo({ mode: "scaled", x1: 0.774, y1: 0.422, x2: 0.778, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln328.morphTo({ mode: "scaled", x1: 0.778, y1: 0.428, x2: 0.77, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln329.morphTo({ mode: "scaled", x1: 0.77, y1: 0.428, x2: 0.767, y2: 0.435 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln330.morphTo({ mode: "scaled", x1: 0.767, y1: 0.435, x2: 0.763, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln331.morphTo({ mode: "scaled", x1: 0.763, y1: 0.428, x2: 0.756, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln332.morphTo({ mode: "scaled", x1: 0.756, y1: 0.428, x2: 0.759, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln333.morphTo({ mode: "scaled", x1: 0.759, y1: 0.422, x2: 0.756, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln334.morphTo({ mode: "scaled", x1: 0.756, y1: 0.415, x2: 0.748, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln335.morphTo({ mode: "scaled", x1: 0.748, y1: 0.415, x2: 0.744, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln336.morphTo({ mode: "scaled", x1: 0.744, y1: 0.422, x2: 0.741, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln337.morphTo({ mode: "scaled", x1: 0.741, y1: 0.415, x2: 0.733, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln338.morphTo({ mode: "scaled", x1: 0.733, y1: 0.415, x2: 0.73, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln339.morphTo({ mode: "scaled", x1: 0.73, y1: 0.422, x2: 0.733, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln340.morphTo({ mode: "scaled", x1: 0.733, y1: 0.428, x2: 0.726, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln341.morphTo({ mode: "scaled", x1: 0.726, y1: 0.428, x2: 0.722, y2: 0.435 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln342.morphTo({ mode: "scaled", x1: 0.722, y1: 0.435, x2: 0.726, y2: 0.441 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln343.morphTo({ mode: "scaled", x1: 0.726, y1: 0.441, x2: 0.733, y2: 0.441 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln344.morphTo({ mode: "scaled", x1: 0.733, y1: 0.441, x2: 0.73, y2: 0.448 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln345.morphTo({ mode: "scaled", x1: 0.73, y1: 0.448, x2: 0.733, y2: 0.454 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln346.morphTo({ mode: "scaled", x1: 0.733, y1: 0.454, x2: 0.726, y2: 0.454 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln347.morphTo({ mode: "scaled", x1: 0.726, y1: 0.454, x2: 0.722, y2: 0.46 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln348.morphTo({ mode: "scaled", x1: 0.722, y1: 0.46, x2: 0.719, y2: 0.454 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln349.morphTo({ mode: "scaled", x1: 0.719, y1: 0.454, x2: 0.711, y2: 0.454 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln350.morphTo({ mode: "scaled", x1: 0.711, y1: 0.454, x2: 0.707, y2: 0.46 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln351.morphTo({ mode: "scaled", x1: 0.707, y1: 0.46, x2: 0.711, y2: 0.467 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln352.morphTo({ mode: "scaled", x1: 0.711, y1: 0.467, x2: 0.704, y2: 0.467 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln353.morphTo({ mode: "scaled", x1: 0.704, y1: 0.467, x2: 0.7, y2: 0.473 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln354.morphTo({ mode: "scaled", x1: 0.7, y1: 0.473, x2: 0.704, y2: 0.48 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln355.morphTo({ mode: "scaled", x1: 0.704, y1: 0.48, x2: 0.711, y2: 0.48 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln356.morphTo({ mode: "scaled", x1: 0.711, y1: 0.48, x2: 0.707, y2: 0.486 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln357.morphTo({ mode: "scaled", x1: 0.707, y1: 0.486, x2: 0.711, y2: 0.492 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln358.morphTo({ mode: "scaled", x1: 0.711, y1: 0.492, x2: 0.719, y2: 0.492 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln359.morphTo({ mode: "scaled", x1: 0.719, y1: 0.492, x2: 0.722, y2: 0.486 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln360.morphTo({ mode: "scaled", x1: 0.722, y1: 0.486, x2: 0.726, y2: 0.492 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln361.morphTo({ mode: "scaled", x1: 0.726, y1: 0.492, x2: 0.733, y2: 0.492 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln362.morphTo({ mode: "scaled", x1: 0.733, y1: 0.492, x2: 0.73, y2: 0.499 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln363.morphTo({ mode: "scaled", x1: 0.73, y1: 0.499, x2: 0.733, y2: 0.505 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln364.morphTo({ mode: "scaled", x1: 0.733, y1: 0.505, x2: 0.726, y2: 0.505 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln365.morphTo({ mode: "scaled", x1: 0.726, y1: 0.505, x2: 0.722, y2: 0.512 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln366.morphTo({ mode: "scaled", x1: 0.722, y1: 0.512, x2: 0.726, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln367.morphTo({ mode: "scaled", x1: 0.726, y1: 0.518, x2: 0.733, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln368.morphTo({ mode: "scaled", x1: 0.733, y1: 0.518, x2: 0.73, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln369.morphTo({ mode: "scaled", x1: 0.73, y1: 0.525, x2: 0.733, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln370.morphTo({ mode: "scaled", x1: 0.733, y1: 0.531, x2: 0.741, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln371.morphTo({ mode: "scaled", x1: 0.741, y1: 0.531, x2: 0.744, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln372.morphTo({ mode: "scaled", x1: 0.744, y1: 0.525, x2: 0.748, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln373.morphTo({ mode: "scaled", x1: 0.748, y1: 0.531, x2: 0.756, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln374.morphTo({ mode: "scaled", x1: 0.756, y1: 0.531, x2: 0.759, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln375.morphTo({ mode: "scaled", x1: 0.759, y1: 0.525, x2: 0.756, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln376.morphTo({ mode: "scaled", x1: 0.756, y1: 0.518, x2: 0.763, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln377.morphTo({ mode: "scaled", x1: 0.763, y1: 0.518, x2: 0.767, y2: 0.512 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln378.morphTo({ mode: "scaled", x1: 0.767, y1: 0.512, x2: 0.77, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln379.morphTo({ mode: "scaled", x1: 0.77, y1: 0.518, x2: 0.778, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln380.morphTo({ mode: "scaled", x1: 0.778, y1: 0.518, x2: 0.774, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln381.morphTo({ mode: "scaled", x1: 0.774, y1: 0.525, x2: 0.778, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln382.morphTo({ mode: "scaled", x1: 0.778, y1: 0.531, x2: 0.785, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln383.morphTo({ mode: "scaled", x1: 0.785, y1: 0.531, x2: 0.789, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln384.morphTo({ mode: "scaled", x1: 0.789, y1: 0.525, x2: 0.793, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln385.morphTo({ mode: "scaled", x1: 0.793, y1: 0.531, x2: 0.8, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln386.morphTo({ mode: "scaled", x1: 0.8, y1: 0.531, x2: 0.796, y2: 0.537 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln387.morphTo({ mode: "scaled", x1: 0.796, y1: 0.537, x2: 0.8, y2: 0.544 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln388.morphTo({ mode: "scaled", x1: 0.8, y1: 0.544, x2: 0.793, y2: 0.544 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln389.morphTo({ mode: "scaled", x1: 0.793, y1: 0.544, x2: 0.789, y2: 0.55 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln390.morphTo({ mode: "scaled", x1: 0.789, y1: 0.55, x2: 0.793, y2: 0.557 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln391.morphTo({ mode: "scaled", x1: 0.793, y1: 0.557, x2: 0.8, y2: 0.557 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln392.morphTo({ mode: "scaled", x1: 0.8, y1: 0.557, x2: 0.796, y2: 0.563 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln393.morphTo({ mode: "scaled", x1: 0.796, y1: 0.563, x2: 0.8, y2: 0.569 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln394.morphTo({ mode: "scaled", x1: 0.8, y1: 0.569, x2: 0.793, y2: 0.569 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln395.morphTo({ mode: "scaled", x1: 0.793, y1: 0.569, x2: 0.789, y2: 0.576 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln396.morphTo({ mode: "scaled", x1: 0.789, y1: 0.576, x2: 0.785, y2: 0.569 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln397.morphTo({ mode: "scaled", x1: 0.785, y1: 0.569, x2: 0.778, y2: 0.569 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln398.morphTo({ mode: "scaled", x1: 0.778, y1: 0.569, x2: 0.774, y2: 0.576 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln399.morphTo({ mode: "scaled", x1: 0.774, y1: 0.576, x2: 0.778, y2: 0.582 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln400.morphTo({ mode: "scaled", x1: 0.778, y1: 0.582, x2: 0.77, y2: 0.582 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln401.morphTo({ mode: "scaled", x1: 0.77, y1: 0.582, x2: 0.767, y2: 0.589 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln402.morphTo({ mode: "scaled", x1: 0.767, y1: 0.589, x2: 0.77, y2: 0.595 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln403.morphTo({ mode: "scaled", x1: 0.77, y1: 0.595, x2: 0.778, y2: 0.595 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln404.morphTo({ mode: "scaled", x1: 0.778, y1: 0.595, x2: 0.774, y2: 0.602 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln405.morphTo({ mode: "scaled", x1: 0.774, y1: 0.602, x2: 0.778, y2: 0.608 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln406.morphTo({ mode: "scaled", x1: 0.778, y1: 0.608, x2: 0.785, y2: 0.608 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln407.morphTo({ mode: "scaled", x1: 0.785, y1: 0.608, x2: 0.789, y2: 0.602 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln408.morphTo({ mode: "scaled", x1: 0.789, y1: 0.602, x2: 0.793, y2: 0.608 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln409.morphTo({ mode: "scaled", x1: 0.793, y1: 0.608, x2: 0.8, y2: 0.608 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln410.morphTo({ mode: "scaled", x1: 0.8, y1: 0.608, x2: 0.796, y2: 0.614 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln411.morphTo({ mode: "scaled", x1: 0.796, y1: 0.614, x2: 0.8, y2: 0.621 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln412.morphTo({ mode: "scaled", x1: 0.8, y1: 0.621, x2: 0.793, y2: 0.621 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln413.morphTo({ mode: "scaled", x1: 0.793, y1: 0.621, x2: 0.789, y2: 0.627 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln414.morphTo({ mode: "scaled", x1: 0.789, y1: 0.627, x2: 0.793, y2: 0.634 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln415.morphTo({ mode: "scaled", x1: 0.793, y1: 0.634, x2: 0.8, y2: 0.634 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln416.morphTo({ mode: "scaled", x1: 0.8, y1: 0.634, x2: 0.796, y2: 0.64 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln417.morphTo({ mode: "scaled", x1: 0.796, y1: 0.64, x2: 0.8, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln418.morphTo({ mode: "scaled", x1: 0.8, y1: 0.646, x2: 0.793, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln419.morphTo({ mode: "scaled", x1: 0.793, y1: 0.646, x2: 0.789, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln420.morphTo({ mode: "scaled", x1: 0.789, y1: 0.653, x2: 0.785, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln421.morphTo({ mode: "scaled", x1: 0.785, y1: 0.646, x2: 0.778, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln422.morphTo({ mode: "scaled", x1: 0.778, y1: 0.646, x2: 0.774, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln423.morphTo({ mode: "scaled", x1: 0.774, y1: 0.653, x2: 0.778, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln424.morphTo({ mode: "scaled", x1: 0.778, y1: 0.659, x2: 0.77, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln425.morphTo({ mode: "scaled", x1: 0.77, y1: 0.659, x2: 0.767, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln426.morphTo({ mode: "scaled", x1: 0.767, y1: 0.666, x2: 0.763, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln427.morphTo({ mode: "scaled", x1: 0.763, y1: 0.659, x2: 0.756, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln428.morphTo({ mode: "scaled", x1: 0.756, y1: 0.659, x2: 0.759, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln429.morphTo({ mode: "scaled", x1: 0.759, y1: 0.653, x2: 0.756, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln430.morphTo({ mode: "scaled", x1: 0.756, y1: 0.646, x2: 0.748, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln431.morphTo({ mode: "scaled", x1: 0.748, y1: 0.646, x2: 0.744, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln432.morphTo({ mode: "scaled", x1: 0.744, y1: 0.653, x2: 0.741, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln433.morphTo({ mode: "scaled", x1: 0.741, y1: 0.646, x2: 0.733, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln434.morphTo({ mode: "scaled", x1: 0.733, y1: 0.646, x2: 0.73, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln435.morphTo({ mode: "scaled", x1: 0.73, y1: 0.653, x2: 0.733, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln436.morphTo({ mode: "scaled", x1: 0.733, y1: 0.659, x2: 0.726, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln437.morphTo({ mode: "scaled", x1: 0.726, y1: 0.659, x2: 0.722, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln438.morphTo({ mode: "scaled", x1: 0.722, y1: 0.666, x2: 0.726, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln439.morphTo({ mode: "scaled", x1: 0.726, y1: 0.672, x2: 0.733, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln440.morphTo({ mode: "scaled", x1: 0.733, y1: 0.672, x2: 0.73, y2: 0.678 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln441.morphTo({ mode: "scaled", x1: 0.73, y1: 0.678, x2: 0.733, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln442.morphTo({ mode: "scaled", x1: 0.733, y1: 0.685, x2: 0.726, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln443.morphTo({ mode: "scaled", x1: 0.726, y1: 0.685, x2: 0.722, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln444.morphTo({ mode: "scaled", x1: 0.722, y1: 0.691, x2: 0.719, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln445.morphTo({ mode: "scaled", x1: 0.719, y1: 0.685, x2: 0.711, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln446.morphTo({ mode: "scaled", x1: 0.711, y1: 0.685, x2: 0.707, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln447.morphTo({ mode: "scaled", x1: 0.707, y1: 0.691, x2: 0.711, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln448.morphTo({ mode: "scaled", x1: 0.711, y1: 0.698, x2: 0.704, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln449.morphTo({ mode: "scaled", x1: 0.704, y1: 0.698, x2: 0.7, y2: 0.704 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln450.morphTo({ mode: "scaled", x1: 0.7, y1: 0.704, x2: 0.696, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln451.morphTo({ mode: "scaled", x1: 0.696, y1: 0.698, x2: 0.689, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln452.morphTo({ mode: "scaled", x1: 0.689, y1: 0.698, x2: 0.693, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln453.morphTo({ mode: "scaled", x1: 0.693, y1: 0.691, x2: 0.689, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln454.morphTo({ mode: "scaled", x1: 0.689, y1: 0.685, x2: 0.681, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln455.morphTo({ mode: "scaled", x1: 0.681, y1: 0.685, x2: 0.678, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln456.morphTo({ mode: "scaled", x1: 0.678, y1: 0.691, x2: 0.674, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln457.morphTo({ mode: "scaled", x1: 0.674, y1: 0.685, x2: 0.667, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln458.morphTo({ mode: "scaled", x1: 0.667, y1: 0.685, x2: 0.67, y2: 0.678 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln459.morphTo({ mode: "scaled", x1: 0.67, y1: 0.678, x2: 0.667, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln460.morphTo({ mode: "scaled", x1: 0.667, y1: 0.672, x2: 0.674, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln461.morphTo({ mode: "scaled", x1: 0.674, y1: 0.672, x2: 0.678, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln462.morphTo({ mode: "scaled", x1: 0.678, y1: 0.666, x2: 0.674, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln463.morphTo({ mode: "scaled", x1: 0.674, y1: 0.659, x2: 0.667, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln464.morphTo({ mode: "scaled", x1: 0.667, y1: 0.659, x2: 0.67, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln465.morphTo({ mode: "scaled", x1: 0.67, y1: 0.653, x2: 0.667, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln466.morphTo({ mode: "scaled", x1: 0.667, y1: 0.646, x2: 0.659, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln467.morphTo({ mode: "scaled", x1: 0.659, y1: 0.646, x2: 0.656, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln468.morphTo({ mode: "scaled", x1: 0.656, y1: 0.653, x2: 0.652, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln469.morphTo({ mode: "scaled", x1: 0.652, y1: 0.646, x2: 0.644, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln470.morphTo({ mode: "scaled", x1: 0.644, y1: 0.646, x2: 0.641, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln471.morphTo({ mode: "scaled", x1: 0.641, y1: 0.653, x2: 0.644, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln472.morphTo({ mode: "scaled", x1: 0.644, y1: 0.659, x2: 0.637, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln473.morphTo({ mode: "scaled", x1: 0.637, y1: 0.659, x2: 0.633, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln474.morphTo({ mode: "scaled", x1: 0.633, y1: 0.666, x2: 0.63, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln475.morphTo({ mode: "scaled", x1: 0.63, y1: 0.659, x2: 0.622, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln476.morphTo({ mode: "scaled", x1: 0.622, y1: 0.659, x2: 0.626, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln477.morphTo({ mode: "scaled", x1: 0.626, y1: 0.653, x2: 0.622, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln478.morphTo({ mode: "scaled", x1: 0.622, y1: 0.646, x2: 0.615, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln479.morphTo({ mode: "scaled", x1: 0.615, y1: 0.646, x2: 0.611, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln480.morphTo({ mode: "scaled", x1: 0.611, y1: 0.653, x2: 0.607, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln481.morphTo({ mode: "scaled", x1: 0.607, y1: 0.646, x2: 0.6, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln482.morphTo({ mode: "scaled", x1: 0.6, y1: 0.646, x2: 0.596, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln483.morphTo({ mode: "scaled", x1: 0.596, y1: 0.653, x2: 0.6, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln484.morphTo({ mode: "scaled", x1: 0.6, y1: 0.659, x2: 0.593, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln485.morphTo({ mode: "scaled", x1: 0.593, y1: 0.659, x2: 0.589, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln486.morphTo({ mode: "scaled", x1: 0.589, y1: 0.666, x2: 0.593, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln487.morphTo({ mode: "scaled", x1: 0.593, y1: 0.672, x2: 0.6, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln488.morphTo({ mode: "scaled", x1: 0.6, y1: 0.672, x2: 0.596, y2: 0.678 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln489.morphTo({ mode: "scaled", x1: 0.596, y1: 0.678, x2: 0.6, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln490.morphTo({ mode: "scaled", x1: 0.6, y1: 0.685, x2: 0.593, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln491.morphTo({ mode: "scaled", x1: 0.593, y1: 0.685, x2: 0.589, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln492.morphTo({ mode: "scaled", x1: 0.589, y1: 0.691, x2: 0.585, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln493.morphTo({ mode: "scaled", x1: 0.585, y1: 0.685, x2: 0.578, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln494.morphTo({ mode: "scaled", x1: 0.578, y1: 0.685, x2: 0.574, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln495.morphTo({ mode: "scaled", x1: 0.574, y1: 0.691, x2: 0.578, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln496.morphTo({ mode: "scaled", x1: 0.578, y1: 0.698, x2: 0.57, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln497.morphTo({ mode: "scaled", x1: 0.57, y1: 0.698, x2: 0.567, y2: 0.704 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln498.morphTo({ mode: "scaled", x1: 0.567, y1: 0.704, x2: 0.57, y2: 0.711 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln499.morphTo({ mode: "scaled", x1: 0.57, y1: 0.711, x2: 0.578, y2: 0.711 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln500.morphTo({ mode: "scaled", x1: 0.578, y1: 0.711, x2: 0.574, y2: 0.717 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln501.morphTo({ mode: "scaled", x1: 0.574, y1: 0.717, x2: 0.578, y2: 0.723 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln502.morphTo({ mode: "scaled", x1: 0.578, y1: 0.723, x2: 0.585, y2: 0.723 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln503.morphTo({ mode: "scaled", x1: 0.585, y1: 0.723, x2: 0.589, y2: 0.717 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln504.morphTo({ mode: "scaled", x1: 0.589, y1: 0.717, x2: 0.593, y2: 0.723 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln505.morphTo({ mode: "scaled", x1: 0.593, y1: 0.723, x2: 0.6, y2: 0.723 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln506.morphTo({ mode: "scaled", x1: 0.6, y1: 0.723, x2: 0.596, y2: 0.73 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln507.morphTo({ mode: "scaled", x1: 0.596, y1: 0.73, x2: 0.6, y2: 0.736 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln508.morphTo({ mode: "scaled", x1: 0.6, y1: 0.736, x2: 0.593, y2: 0.736 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln509.morphTo({ mode: "scaled", x1: 0.593, y1: 0.736, x2: 0.589, y2: 0.743 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln510.morphTo({ mode: "scaled", x1: 0.589, y1: 0.743, x2: 0.593, y2: 0.749 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln511.morphTo({ mode: "scaled", x1: 0.593, y1: 0.749, x2: 0.6, y2: 0.749 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln512.morphTo({ mode: "scaled", x1: 0.6, y1: 0.749, x2: 0.596, y2: 0.755 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln513.morphTo({ mode: "scaled", x1: 0.596, y1: 0.755, x2: 0.6, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln514.morphTo({ mode: "scaled", x1: 0.6, y1: 0.762, x2: 0.593, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln515.morphTo({ mode: "scaled", x1: 0.593, y1: 0.762, x2: 0.589, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln516.morphTo({ mode: "scaled", x1: 0.589, y1: 0.768, x2: 0.585, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln517.morphTo({ mode: "scaled", x1: 0.585, y1: 0.762, x2: 0.578, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln518.morphTo({ mode: "scaled", x1: 0.578, y1: 0.762, x2: 0.574, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln519.morphTo({ mode: "scaled", x1: 0.574, y1: 0.768, x2: 0.578, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln520.morphTo({ mode: "scaled", x1: 0.578, y1: 0.775, x2: 0.57, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln521.morphTo({ mode: "scaled", x1: 0.57, y1: 0.775, x2: 0.567, y2: 0.781 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln522.morphTo({ mode: "scaled", x1: 0.567, y1: 0.781, x2: 0.563, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln523.morphTo({ mode: "scaled", x1: 0.563, y1: 0.775, x2: 0.556, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln524.morphTo({ mode: "scaled", x1: 0.556, y1: 0.775, x2: 0.559, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln525.morphTo({ mode: "scaled", x1: 0.559, y1: 0.768, x2: 0.556, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln526.morphTo({ mode: "scaled", x1: 0.556, y1: 0.762, x2: 0.548, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln527.morphTo({ mode: "scaled", x1: 0.548, y1: 0.762, x2: 0.544, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln528.morphTo({ mode: "scaled", x1: 0.544, y1: 0.768, x2: 0.541, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln529.morphTo({ mode: "scaled", x1: 0.541, y1: 0.762, x2: 0.533, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln530.morphTo({ mode: "scaled", x1: 0.533, y1: 0.762, x2: 0.53, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln531.morphTo({ mode: "scaled", x1: 0.53, y1: 0.768, x2: 0.533, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln532.morphTo({ mode: "scaled", x1: 0.533, y1: 0.775, x2: 0.526, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln533.morphTo({ mode: "scaled", x1: 0.526, y1: 0.775, x2: 0.522, y2: 0.781 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln534.morphTo({ mode: "scaled", x1: 0.522, y1: 0.781, x2: 0.526, y2: 0.788 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln535.morphTo({ mode: "scaled", x1: 0.526, y1: 0.788, x2: 0.533, y2: 0.788 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln536.morphTo({ mode: "scaled", x1: 0.533, y1: 0.788, x2: 0.53, y2: 0.794 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln537.morphTo({ mode: "scaled", x1: 0.53, y1: 0.794, x2: 0.533, y2: 0.8 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln538.morphTo({ mode: "scaled", x1: 0.533, y1: 0.8, x2: 0.526, y2: 0.8 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln539.morphTo({ mode: "scaled", x1: 0.526, y1: 0.8, x2: 0.522, y2: 0.807 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln540.morphTo({ mode: "scaled", x1: 0.522, y1: 0.807, x2: 0.519, y2: 0.8 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln541.morphTo({ mode: "scaled", x1: 0.519, y1: 0.8, x2: 0.511, y2: 0.8 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln542.morphTo({ mode: "scaled", x1: 0.511, y1: 0.8, x2: 0.507, y2: 0.807 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln543.morphTo({ mode: "scaled", x1: 0.507, y1: 0.807, x2: 0.511, y2: 0.813 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln544.morphTo({ mode: "scaled", x1: 0.511, y1: 0.813, x2: 0.504, y2: 0.813 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln545.morphTo({ mode: "scaled", x1: 0.504, y1: 0.813, x2: 0.5, y2: 0.82 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln546.morphTo({ mode: "scaled", x1: 0.5, y1: 0.82, x2: 0.496, y2: 0.813 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln547.morphTo({ mode: "scaled", x1: 0.496, y1: 0.813, x2: 0.489, y2: 0.813 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln548.morphTo({ mode: "scaled", x1: 0.489, y1: 0.813, x2: 0.493, y2: 0.807 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln549.morphTo({ mode: "scaled", x1: 0.493, y1: 0.807, x2: 0.489, y2: 0.8 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln550.morphTo({ mode: "scaled", x1: 0.489, y1: 0.8, x2: 0.481, y2: 0.8 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln551.morphTo({ mode: "scaled", x1: 0.481, y1: 0.8, x2: 0.478, y2: 0.807 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln552.morphTo({ mode: "scaled", x1: 0.478, y1: 0.807, x2: 0.474, y2: 0.8 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln553.morphTo({ mode: "scaled", x1: 0.474, y1: 0.8, x2: 0.467, y2: 0.8 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln554.morphTo({ mode: "scaled", x1: 0.467, y1: 0.8, x2: 0.47, y2: 0.794 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln555.morphTo({ mode: "scaled", x1: 0.47, y1: 0.794, x2: 0.467, y2: 0.788 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln556.morphTo({ mode: "scaled", x1: 0.467, y1: 0.788, x2: 0.474, y2: 0.788 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln557.morphTo({ mode: "scaled", x1: 0.474, y1: 0.788, x2: 0.478, y2: 0.781 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln558.morphTo({ mode: "scaled", x1: 0.478, y1: 0.781, x2: 0.474, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln559.morphTo({ mode: "scaled", x1: 0.474, y1: 0.775, x2: 0.467, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln560.morphTo({ mode: "scaled", x1: 0.467, y1: 0.775, x2: 0.47, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln561.morphTo({ mode: "scaled", x1: 0.47, y1: 0.768, x2: 0.467, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln562.morphTo({ mode: "scaled", x1: 0.467, y1: 0.762, x2: 0.459, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln563.morphTo({ mode: "scaled", x1: 0.459, y1: 0.762, x2: 0.456, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln564.morphTo({ mode: "scaled", x1: 0.456, y1: 0.768, x2: 0.452, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln565.morphTo({ mode: "scaled", x1: 0.452, y1: 0.762, x2: 0.444, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln566.morphTo({ mode: "scaled", x1: 0.444, y1: 0.762, x2: 0.441, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln567.morphTo({ mode: "scaled", x1: 0.441, y1: 0.768, x2: 0.444, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln568.morphTo({ mode: "scaled", x1: 0.444, y1: 0.775, x2: 0.437, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln569.morphTo({ mode: "scaled", x1: 0.437, y1: 0.775, x2: 0.433, y2: 0.781 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln570.morphTo({ mode: "scaled", x1: 0.433, y1: 0.781, x2: 0.43, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln571.morphTo({ mode: "scaled", x1: 0.43, y1: 0.775, x2: 0.422, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln572.morphTo({ mode: "scaled", x1: 0.422, y1: 0.775, x2: 0.426, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln573.morphTo({ mode: "scaled", x1: 0.426, y1: 0.768, x2: 0.422, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln574.morphTo({ mode: "scaled", x1: 0.422, y1: 0.762, x2: 0.415, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln575.morphTo({ mode: "scaled", x1: 0.415, y1: 0.762, x2: 0.411, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln576.morphTo({ mode: "scaled", x1: 0.411, y1: 0.768, x2: 0.407, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln577.morphTo({ mode: "scaled", x1: 0.407, y1: 0.762, x2: 0.4, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln578.morphTo({ mode: "scaled", x1: 0.4, y1: 0.762, x2: 0.404, y2: 0.755 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln579.morphTo({ mode: "scaled", x1: 0.404, y1: 0.755, x2: 0.4, y2: 0.749 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln580.morphTo({ mode: "scaled", x1: 0.4, y1: 0.749, x2: 0.407, y2: 0.749 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln581.morphTo({ mode: "scaled", x1: 0.407, y1: 0.749, x2: 0.411, y2: 0.743 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln582.morphTo({ mode: "scaled", x1: 0.411, y1: 0.743, x2: 0.407, y2: 0.736 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln583.morphTo({ mode: "scaled", x1: 0.407, y1: 0.736, x2: 0.4, y2: 0.736 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln584.morphTo({ mode: "scaled", x1: 0.4, y1: 0.736, x2: 0.404, y2: 0.73 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln585.morphTo({ mode: "scaled", x1: 0.404, y1: 0.73, x2: 0.4, y2: 0.723 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln586.morphTo({ mode: "scaled", x1: 0.4, y1: 0.723, x2: 0.407, y2: 0.723 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln587.morphTo({ mode: "scaled", x1: 0.407, y1: 0.723, x2: 0.411, y2: 0.717 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln588.morphTo({ mode: "scaled", x1: 0.411, y1: 0.717, x2: 0.415, y2: 0.723 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln589.morphTo({ mode: "scaled", x1: 0.415, y1: 0.723, x2: 0.422, y2: 0.723 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln590.morphTo({ mode: "scaled", x1: 0.422, y1: 0.723, x2: 0.426, y2: 0.717 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln591.morphTo({ mode: "scaled", x1: 0.426, y1: 0.717, x2: 0.422, y2: 0.711 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln592.morphTo({ mode: "scaled", x1: 0.422, y1: 0.711, x2: 0.43, y2: 0.711 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln593.morphTo({ mode: "scaled", x1: 0.43, y1: 0.711, x2: 0.433, y2: 0.704 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln594.morphTo({ mode: "scaled", x1: 0.433, y1: 0.704, x2: 0.43, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln595.morphTo({ mode: "scaled", x1: 0.43, y1: 0.698, x2: 0.422, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln596.morphTo({ mode: "scaled", x1: 0.422, y1: 0.698, x2: 0.426, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln597.morphTo({ mode: "scaled", x1: 0.426, y1: 0.691, x2: 0.422, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln598.morphTo({ mode: "scaled", x1: 0.422, y1: 0.685, x2: 0.415, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln599.morphTo({ mode: "scaled", x1: 0.415, y1: 0.685, x2: 0.411, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln600.morphTo({ mode: "scaled", x1: 0.411, y1: 0.691, x2: 0.407, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln601.morphTo({ mode: "scaled", x1: 0.407, y1: 0.685, x2: 0.4, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln602.morphTo({ mode: "scaled", x1: 0.4, y1: 0.685, x2: 0.404, y2: 0.678 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln603.morphTo({ mode: "scaled", x1: 0.404, y1: 0.678, x2: 0.4, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln604.morphTo({ mode: "scaled", x1: 0.4, y1: 0.672, x2: 0.407, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln605.morphTo({ mode: "scaled", x1: 0.407, y1: 0.672, x2: 0.411, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln606.morphTo({ mode: "scaled", x1: 0.411, y1: 0.666, x2: 0.407, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln607.morphTo({ mode: "scaled", x1: 0.407, y1: 0.659, x2: 0.4, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln608.morphTo({ mode: "scaled", x1: 0.4, y1: 0.659, x2: 0.404, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln609.morphTo({ mode: "scaled", x1: 0.404, y1: 0.653, x2: 0.4, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln610.morphTo({ mode: "scaled", x1: 0.4, y1: 0.646, x2: 0.393, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln611.morphTo({ mode: "scaled", x1: 0.393, y1: 0.646, x2: 0.389, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln612.morphTo({ mode: "scaled", x1: 0.389, y1: 0.653, x2: 0.385, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln613.morphTo({ mode: "scaled", x1: 0.385, y1: 0.646, x2: 0.378, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln614.morphTo({ mode: "scaled", x1: 0.378, y1: 0.646, x2: 0.374, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln615.morphTo({ mode: "scaled", x1: 0.374, y1: 0.653, x2: 0.378, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln616.morphTo({ mode: "scaled", x1: 0.378, y1: 0.659, x2: 0.37, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln617.morphTo({ mode: "scaled", x1: 0.37, y1: 0.659, x2: 0.367, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln618.morphTo({ mode: "scaled", x1: 0.367, y1: 0.666, x2: 0.363, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln619.morphTo({ mode: "scaled", x1: 0.363, y1: 0.659, x2: 0.356, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln620.morphTo({ mode: "scaled", x1: 0.356, y1: 0.659, x2: 0.359, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln621.morphTo({ mode: "scaled", x1: 0.359, y1: 0.653, x2: 0.356, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln622.morphTo({ mode: "scaled", x1: 0.356, y1: 0.646, x2: 0.348, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln623.morphTo({ mode: "scaled", x1: 0.348, y1: 0.646, x2: 0.344, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln624.morphTo({ mode: "scaled", x1: 0.344, y1: 0.653, x2: 0.341, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln625.morphTo({ mode: "scaled", x1: 0.341, y1: 0.646, x2: 0.333, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln626.morphTo({ mode: "scaled", x1: 0.333, y1: 0.646, x2: 0.33, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln627.morphTo({ mode: "scaled", x1: 0.33, y1: 0.653, x2: 0.333, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln628.morphTo({ mode: "scaled", x1: 0.333, y1: 0.659, x2: 0.326, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln629.morphTo({ mode: "scaled", x1: 0.326, y1: 0.659, x2: 0.322, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln630.morphTo({ mode: "scaled", x1: 0.322, y1: 0.666, x2: 0.326, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln631.morphTo({ mode: "scaled", x1: 0.326, y1: 0.672, x2: 0.333, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln632.morphTo({ mode: "scaled", x1: 0.333, y1: 0.672, x2: 0.33, y2: 0.678 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln633.morphTo({ mode: "scaled", x1: 0.33, y1: 0.678, x2: 0.333, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln634.morphTo({ mode: "scaled", x1: 0.333, y1: 0.685, x2: 0.326, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln635.morphTo({ mode: "scaled", x1: 0.326, y1: 0.685, x2: 0.322, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln636.morphTo({ mode: "scaled", x1: 0.322, y1: 0.691, x2: 0.319, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln637.morphTo({ mode: "scaled", x1: 0.319, y1: 0.685, x2: 0.311, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln638.morphTo({ mode: "scaled", x1: 0.311, y1: 0.685, x2: 0.307, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln639.morphTo({ mode: "scaled", x1: 0.307, y1: 0.691, x2: 0.311, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln640.morphTo({ mode: "scaled", x1: 0.311, y1: 0.698, x2: 0.304, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln641.morphTo({ mode: "scaled", x1: 0.304, y1: 0.698, x2: 0.3, y2: 0.704 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln642.morphTo({ mode: "scaled", x1: 0.3, y1: 0.704, x2: 0.296, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln643.morphTo({ mode: "scaled", x1: 0.296, y1: 0.698, x2: 0.289, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln644.morphTo({ mode: "scaled", x1: 0.289, y1: 0.698, x2: 0.293, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln645.morphTo({ mode: "scaled", x1: 0.293, y1: 0.691, x2: 0.289, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln646.morphTo({ mode: "scaled", x1: 0.289, y1: 0.685, x2: 0.281, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln647.morphTo({ mode: "scaled", x1: 0.281, y1: 0.685, x2: 0.278, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln648.morphTo({ mode: "scaled", x1: 0.278, y1: 0.691, x2: 0.274, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln649.morphTo({ mode: "scaled", x1: 0.274, y1: 0.685, x2: 0.267, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln650.morphTo({ mode: "scaled", x1: 0.267, y1: 0.685, x2: 0.27, y2: 0.678 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln651.morphTo({ mode: "scaled", x1: 0.27, y1: 0.678, x2: 0.267, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln652.morphTo({ mode: "scaled", x1: 0.267, y1: 0.672, x2: 0.274, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln653.morphTo({ mode: "scaled", x1: 0.274, y1: 0.672, x2: 0.278, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln654.morphTo({ mode: "scaled", x1: 0.278, y1: 0.666, x2: 0.274, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln655.morphTo({ mode: "scaled", x1: 0.274, y1: 0.659, x2: 0.267, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln656.morphTo({ mode: "scaled", x1: 0.267, y1: 0.659, x2: 0.27, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln657.morphTo({ mode: "scaled", x1: 0.27, y1: 0.653, x2: 0.267, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln658.morphTo({ mode: "scaled", x1: 0.267, y1: 0.646, x2: 0.259, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln659.morphTo({ mode: "scaled", x1: 0.259, y1: 0.646, x2: 0.256, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln660.morphTo({ mode: "scaled", x1: 0.256, y1: 0.653, x2: 0.252, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln661.morphTo({ mode: "scaled", x1: 0.252, y1: 0.646, x2: 0.244, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln662.morphTo({ mode: "scaled", x1: 0.244, y1: 0.646, x2: 0.241, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln663.morphTo({ mode: "scaled", x1: 0.241, y1: 0.653, x2: 0.244, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln664.morphTo({ mode: "scaled", x1: 0.244, y1: 0.659, x2: 0.237, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln665.morphTo({ mode: "scaled", x1: 0.237, y1: 0.659, x2: 0.233, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln666.morphTo({ mode: "scaled", x1: 0.233, y1: 0.666, x2: 0.23, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln667.morphTo({ mode: "scaled", x1: 0.23, y1: 0.659, x2: 0.222, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln668.morphTo({ mode: "scaled", x1: 0.222, y1: 0.659, x2: 0.226, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln669.morphTo({ mode: "scaled", x1: 0.226, y1: 0.653, x2: 0.222, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln670.morphTo({ mode: "scaled", x1: 0.222, y1: 0.646, x2: 0.215, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln671.morphTo({ mode: "scaled", x1: 0.215, y1: 0.646, x2: 0.211, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln672.morphTo({ mode: "scaled", x1: 0.211, y1: 0.653, x2: 0.207, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln673.morphTo({ mode: "scaled", x1: 0.207, y1: 0.646, x2: 0.2, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln674.morphTo({ mode: "scaled", x1: 0.2, y1: 0.646, x2: 0.204, y2: 0.64 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln675.morphTo({ mode: "scaled", x1: 0.204, y1: 0.64, x2: 0.2, y2: 0.634 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln676.morphTo({ mode: "scaled", x1: 0.2, y1: 0.634, x2: 0.207, y2: 0.634 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln677.morphTo({ mode: "scaled", x1: 0.207, y1: 0.634, x2: 0.211, y2: 0.627 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln678.morphTo({ mode: "scaled", x1: 0.211, y1: 0.627, x2: 0.207, y2: 0.621 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln679.morphTo({ mode: "scaled", x1: 0.207, y1: 0.621, x2: 0.2, y2: 0.621 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln680.morphTo({ mode: "scaled", x1: 0.2, y1: 0.621, x2: 0.204, y2: 0.614 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln681.morphTo({ mode: "scaled", x1: 0.204, y1: 0.614, x2: 0.2, y2: 0.608 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln682.morphTo({ mode: "scaled", x1: 0.2, y1: 0.608, x2: 0.207, y2: 0.608 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln683.morphTo({ mode: "scaled", x1: 0.207, y1: 0.608, x2: 0.211, y2: 0.602 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln684.morphTo({ mode: "scaled", x1: 0.211, y1: 0.602, x2: 0.215, y2: 0.608 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln685.morphTo({ mode: "scaled", x1: 0.215, y1: 0.608, x2: 0.222, y2: 0.608 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln686.morphTo({ mode: "scaled", x1: 0.222, y1: 0.608, x2: 0.226, y2: 0.602 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln687.morphTo({ mode: "scaled", x1: 0.226, y1: 0.602, x2: 0.222, y2: 0.595 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln688.morphTo({ mode: "scaled", x1: 0.222, y1: 0.595, x2: 0.23, y2: 0.595 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln689.morphTo({ mode: "scaled", x1: 0.23, y1: 0.595, x2: 0.233, y2: 0.589 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln690.morphTo({ mode: "scaled", x1: 0.233, y1: 0.589, x2: 0.23, y2: 0.582 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln691.morphTo({ mode: "scaled", x1: 0.23, y1: 0.582, x2: 0.222, y2: 0.582 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln692.morphTo({ mode: "scaled", x1: 0.222, y1: 0.582, x2: 0.226, y2: 0.576 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln693.morphTo({ mode: "scaled", x1: 0.226, y1: 0.576, x2: 0.222, y2: 0.569 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln694.morphTo({ mode: "scaled", x1: 0.222, y1: 0.569, x2: 0.215, y2: 0.569 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln695.morphTo({ mode: "scaled", x1: 0.215, y1: 0.569, x2: 0.211, y2: 0.576 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln696.morphTo({ mode: "scaled", x1: 0.211, y1: 0.576, x2: 0.207, y2: 0.569 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln697.morphTo({ mode: "scaled", x1: 0.207, y1: 0.569, x2: 0.2, y2: 0.569 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln698.morphTo({ mode: "scaled", x1: 0.2, y1: 0.569, x2: 0.204, y2: 0.563 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln699.morphTo({ mode: "scaled", x1: 0.204, y1: 0.563, x2: 0.2, y2: 0.557 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln700.morphTo({ mode: "scaled", x1: 0.2, y1: 0.557, x2: 0.207, y2: 0.557 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln701.morphTo({ mode: "scaled", x1: 0.207, y1: 0.557, x2: 0.211, y2: 0.55 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln702.morphTo({ mode: "scaled", x1: 0.211, y1: 0.55, x2: 0.207, y2: 0.544 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln703.morphTo({ mode: "scaled", x1: 0.207, y1: 0.544, x2: 0.2, y2: 0.544 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln704.morphTo({ mode: "scaled", x1: 0.2, y1: 0.544, x2: 0.204, y2: 0.537 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln705.morphTo({ mode: "scaled", x1: 0.204, y1: 0.537, x2: 0.2, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln706.morphTo({ mode: "scaled", x1: 0.2, y1: 0.531, x2: 0.207, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln707.morphTo({ mode: "scaled", x1: 0.207, y1: 0.531, x2: 0.211, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln708.morphTo({ mode: "scaled", x1: 0.211, y1: 0.525, x2: 0.215, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln709.morphTo({ mode: "scaled", x1: 0.215, y1: 0.531, x2: 0.222, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln710.morphTo({ mode: "scaled", x1: 0.222, y1: 0.531, x2: 0.226, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln711.morphTo({ mode: "scaled", x1: 0.226, y1: 0.525, x2: 0.222, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln712.morphTo({ mode: "scaled", x1: 0.222, y1: 0.518, x2: 0.23, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln713.morphTo({ mode: "scaled", x1: 0.23, y1: 0.518, x2: 0.233, y2: 0.512 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln714.morphTo({ mode: "scaled", x1: 0.233, y1: 0.512, x2: 0.237, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln715.morphTo({ mode: "scaled", x1: 0.237, y1: 0.518, x2: 0.244, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln716.morphTo({ mode: "scaled", x1: 0.244, y1: 0.518, x2: 0.241, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln717.morphTo({ mode: "scaled", x1: 0.241, y1: 0.525, x2: 0.244, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln718.morphTo({ mode: "scaled", x1: 0.244, y1: 0.531, x2: 0.252, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln719.morphTo({ mode: "scaled", x1: 0.252, y1: 0.531, x2: 0.256, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln720.morphTo({ mode: "scaled", x1: 0.256, y1: 0.525, x2: 0.259, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln721.morphTo({ mode: "scaled", x1: 0.259, y1: 0.531, x2: 0.267, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln722.morphTo({ mode: "scaled", x1: 0.267, y1: 0.531, x2: 0.27, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln723.morphTo({ mode: "scaled", x1: 0.27, y1: 0.525, x2: 0.267, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln724.morphTo({ mode: "scaled", x1: 0.267, y1: 0.518, x2: 0.274, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln725.morphTo({ mode: "scaled", x1: 0.274, y1: 0.518, x2: 0.278, y2: 0.512 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln726.morphTo({ mode: "scaled", x1: 0.278, y1: 0.512, x2: 0.274, y2: 0.505 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln727.morphTo({ mode: "scaled", x1: 0.274, y1: 0.505, x2: 0.267, y2: 0.505 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln728.morphTo({ mode: "scaled", x1: 0.267, y1: 0.505, x2: 0.27, y2: 0.499 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln729.morphTo({ mode: "scaled", x1: 0.27, y1: 0.499, x2: 0.267, y2: 0.492 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln730.morphTo({ mode: "scaled", x1: 0.267, y1: 0.492, x2: 0.274, y2: 0.492 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln731.morphTo({ mode: "scaled", x1: 0.274, y1: 0.492, x2: 0.278, y2: 0.486 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln732.morphTo({ mode: "scaled", x1: 0.278, y1: 0.486, x2: 0.281, y2: 0.492 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln733.morphTo({ mode: "scaled", x1: 0.281, y1: 0.492, x2: 0.289, y2: 0.492 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln734.morphTo({ mode: "scaled", x1: 0.289, y1: 0.492, x2: 0.293, y2: 0.486 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln735.morphTo({ mode: "scaled", x1: 0.293, y1: 0.486, x2: 0.289, y2: 0.48 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln736.morphTo({ mode: "scaled", x1: 0.289, y1: 0.48, x2: 0.296, y2: 0.48 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln737.morphTo({ mode: "scaled", x1: 0.296, y1: 0.48, x2: 0.3, y2: 0.473 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln738.morphTo({ mode: "scaled", x1: 0.3, y1: 0.473, x2: 0.296, y2: 0.467 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln739.morphTo({ mode: "scaled", x1: 0.296, y1: 0.467, x2: 0.289, y2: 0.467 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln740.morphTo({ mode: "scaled", x1: 0.289, y1: 0.467, x2: 0.293, y2: 0.46 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln741.morphTo({ mode: "scaled", x1: 0.293, y1: 0.46, x2: 0.289, y2: 0.454 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln742.morphTo({ mode: "scaled", x1: 0.289, y1: 0.454, x2: 0.281, y2: 0.454 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln743.morphTo({ mode: "scaled", x1: 0.281, y1: 0.454, x2: 0.278, y2: 0.46 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln744.morphTo({ mode: "scaled", x1: 0.278, y1: 0.46, x2: 0.274, y2: 0.454 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln745.morphTo({ mode: "scaled", x1: 0.274, y1: 0.454, x2: 0.267, y2: 0.454 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln746.morphTo({ mode: "scaled", x1: 0.267, y1: 0.454, x2: 0.27, y2: 0.448 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln747.morphTo({ mode: "scaled", x1: 0.27, y1: 0.448, x2: 0.267, y2: 0.441 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln748.morphTo({ mode: "scaled", x1: 0.267, y1: 0.441, x2: 0.274, y2: 0.441 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln749.morphTo({ mode: "scaled", x1: 0.274, y1: 0.441, x2: 0.278, y2: 0.435 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln750.morphTo({ mode: "scaled", x1: 0.278, y1: 0.435, x2: 0.274, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln751.morphTo({ mode: "scaled", x1: 0.274, y1: 0.428, x2: 0.267, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln752.morphTo({ mode: "scaled", x1: 0.267, y1: 0.428, x2: 0.27, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln753.morphTo({ mode: "scaled", x1: 0.27, y1: 0.422, x2: 0.267, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln754.morphTo({ mode: "scaled", x1: 0.267, y1: 0.415, x2: 0.259, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln755.morphTo({ mode: "scaled", x1: 0.259, y1: 0.415, x2: 0.256, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln756.morphTo({ mode: "scaled", x1: 0.256, y1: 0.422, x2: 0.252, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln757.morphTo({ mode: "scaled", x1: 0.252, y1: 0.415, x2: 0.244, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln758.morphTo({ mode: "scaled", x1: 0.244, y1: 0.415, x2: 0.241, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln759.morphTo({ mode: "scaled", x1: 0.241, y1: 0.422, x2: 0.244, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln760.morphTo({ mode: "scaled", x1: 0.244, y1: 0.428, x2: 0.237, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln761.morphTo({ mode: "scaled", x1: 0.237, y1: 0.428, x2: 0.233, y2: 0.435 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln762.morphTo({ mode: "scaled", x1: 0.233, y1: 0.435, x2: 0.23, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln763.morphTo({ mode: "scaled", x1: 0.23, y1: 0.428, x2: 0.222, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln764.morphTo({ mode: "scaled", x1: 0.222, y1: 0.428, x2: 0.226, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln765.morphTo({ mode: "scaled", x1: 0.226, y1: 0.422, x2: 0.222, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln766.morphTo({ mode: "scaled", x1: 0.222, y1: 0.415, x2: 0.215, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln767.morphTo({ mode: "scaled", x1: 0.215, y1: 0.415, x2: 0.211, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln768.morphTo({ mode: "scaled", x1: 0.211, y1: 0.422, x2: 0.207, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln769.morphTo({ mode: "scaled", x1: 0.207, y1: 0.415, x2: 0.2, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln770.morphTo({ mode: "scaled", x1: 0.2, y1: 0.415, x2: 0.204, y2: 0.409 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln771.morphTo({ mode: "scaled", x1: 0.204, y1: 0.409, x2: 0.2, y2: 0.403 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln772.morphTo({ mode: "scaled", x1: 0.2, y1: 0.403, x2: 0.207, y2: 0.403 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln773.morphTo({ mode: "scaled", x1: 0.207, y1: 0.403, x2: 0.211, y2: 0.396 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln774.morphTo({ mode: "scaled", x1: 0.211, y1: 0.396, x2: 0.207, y2: 0.39 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln775.morphTo({ mode: "scaled", x1: 0.207, y1: 0.39, x2: 0.2, y2: 0.39 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln776.morphTo({ mode: "scaled", x1: 0.2, y1: 0.39, x2: 0.204, y2: 0.383 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln777.morphTo({ mode: "scaled", x1: 0.204, y1: 0.383, x2: 0.2, y2: 0.377 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln778.morphTo({ mode: "scaled", x1: 0.2, y1: 0.377, x2: 0.207, y2: 0.377 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln779.morphTo({ mode: "scaled", x1: 0.207, y1: 0.377, x2: 0.211, y2: 0.371 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln780.morphTo({ mode: "scaled", x1: 0.211, y1: 0.371, x2: 0.215, y2: 0.377 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln781.morphTo({ mode: "scaled", x1: 0.215, y1: 0.377, x2: 0.222, y2: 0.377 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln782.morphTo({ mode: "scaled", x1: 0.222, y1: 0.377, x2: 0.226, y2: 0.371 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln783.morphTo({ mode: "scaled", x1: 0.226, y1: 0.371, x2: 0.222, y2: 0.364 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln784.morphTo({ mode: "scaled", x1: 0.222, y1: 0.364, x2: 0.23, y2: 0.364 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln785.morphTo({ mode: "scaled", x1: 0.23, y1: 0.364, x2: 0.233, y2: 0.358 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln786.morphTo({ mode: "scaled", x1: 0.233, y1: 0.358, x2: 0.23, y2: 0.351 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln787.morphTo({ mode: "scaled", x1: 0.23, y1: 0.351, x2: 0.222, y2: 0.351 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln788.morphTo({ mode: "scaled", x1: 0.222, y1: 0.351, x2: 0.226, y2: 0.345 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln789.morphTo({ mode: "scaled", x1: 0.226, y1: 0.345, x2: 0.222, y2: 0.338 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln790.morphTo({ mode: "scaled", x1: 0.222, y1: 0.338, x2: 0.215, y2: 0.338 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln791.morphTo({ mode: "scaled", x1: 0.215, y1: 0.338, x2: 0.211, y2: 0.345 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln792.morphTo({ mode: "scaled", x1: 0.211, y1: 0.345, x2: 0.207, y2: 0.338 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln793.morphTo({ mode: "scaled", x1: 0.207, y1: 0.338, x2: 0.2, y2: 0.338 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln794.morphTo({ mode: "scaled", x1: 0.2, y1: 0.338, x2: 0.204, y2: 0.332 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln795.morphTo({ mode: "scaled", x1: 0.204, y1: 0.332, x2: 0.2, y2: 0.326 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln796.morphTo({ mode: "scaled", x1: 0.2, y1: 0.326, x2: 0.207, y2: 0.326 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln797.morphTo({ mode: "scaled", x1: 0.207, y1: 0.326, x2: 0.211, y2: 0.319 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln798.morphTo({ mode: "scaled", x1: 0.211, y1: 0.319, x2: 0.207, y2: 0.313 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln799.morphTo({ mode: "scaled", x1: 0.207, y1: 0.313, x2: 0.2, y2: 0.313 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln800.morphTo({ mode: "scaled", x1: 0.2, y1: 0.313, x2: 0.204, y2: 0.306 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln801.morphTo({ mode: "scaled", x1: 0.204, y1: 0.306, x2: 0.2, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
await sleep(2.000);
overlay.setSubtitle("which is created by repeatedly\nsplitting a line into four lines.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.clearLines();
const _ln802 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
await _ln802.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut });
overlay.clearLines();
const _ln803 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ff7070" });
const _ln804 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.5, y2: 0.5, color: "#ff7070" });
const _ln805 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.5, x2: 0.65, y2: 0.5, color: "#ff7070" });
const _ln806 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
await Promise.all([
  _ln803.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.35, y2: 0.5 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln804.morphTo({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.5, y2: 0.24 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln805.morphTo({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.65, y2: 0.5 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln806.morphTo({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 2.000, easing: ease.smoothInOut }),
]);
overlay.clearLines();
const _ln807 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.15, y2: 0.5, color: "#ff7070" });
const _ln808 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.2, y2: 0.5, color: "#ff7070" });
const _ln809 = overlay.addLine({ mode: "scaled", x1: 0.2, y1: 0.5, x2: 0.25, y2: 0.5, color: "#ff7070" });
const _ln810 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ff7070" });
const _ln811 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.4, y2: 0.413, color: "#ff7070" });
const _ln812 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.425, y2: 0.37, color: "#ff7070" });
const _ln813 = overlay.addLine({ mode: "scaled", x1: 0.425, y1: 0.37, x2: 0.45, y2: 0.327, color: "#ff7070" });
const _ln814 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.5, y2: 0.24, color: "#ff7070" });
const _ln815 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.55, y2: 0.327, color: "#ff7070" });
const _ln816 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.575, y2: 0.37, color: "#ff7070" });
const _ln817 = overlay.addLine({ mode: "scaled", x1: 0.575, y1: 0.37, x2: 0.6, y2: 0.413, color: "#ff7070" });
const _ln818 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.65, y2: 0.5, color: "#ff7070" });
const _ln819 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.75, y2: 0.5, color: "#ff7070" });
const _ln820 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.8, y2: 0.5, color: "#ff7070" });
const _ln821 = overlay.addLine({ mode: "scaled", x1: 0.8, y1: 0.5, x2: 0.85, y2: 0.5, color: "#ff7070" });
const _ln822 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
await Promise.all([
  _ln807.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.15, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln808.morphTo({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.2, y2: 0.413 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln809.morphTo({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.25, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln810.morphTo({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.35, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln811.morphTo({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.4, y2: 0.413 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln812.morphTo({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.35, y2: 0.327 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln813.morphTo({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.45, y2: 0.327 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln814.morphTo({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.5, y2: 0.24 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln815.morphTo({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.55, y2: 0.327 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln816.morphTo({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.65, y2: 0.327 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln817.morphTo({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.6, y2: 0.413 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln818.morphTo({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.65, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln819.morphTo({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.75, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln820.morphTo({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.8, y2: 0.413 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln821.morphTo({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.85, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln822.morphTo({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
]);
overlay.clearLines();
const _ln823 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.083, y2: 0.5, color: "#ff7070" });
const _ln824 = overlay.addLine({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.1, y2: 0.5, color: "#ff7070" });
const _ln825 = overlay.addLine({ mode: "scaled", x1: 0.1, y1: 0.5, x2: 0.117, y2: 0.5, color: "#ff7070" });
const _ln826 = overlay.addLine({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.15, y2: 0.5, color: "#ff7070" });
const _ln827 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.167, y2: 0.471, color: "#ff7070" });
const _ln828 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.175, y2: 0.457, color: "#ff7070" });
const _ln829 = overlay.addLine({ mode: "scaled", x1: 0.175, y1: 0.457, x2: 0.183, y2: 0.442, color: "#ff7070" });
const _ln830 = overlay.addLine({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.2, y2: 0.413, color: "#ff7070" });
const _ln831 = overlay.addLine({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.217, y2: 0.442, color: "#ff7070" });
const _ln832 = overlay.addLine({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.225, y2: 0.457, color: "#ff7070" });
const _ln833 = overlay.addLine({ mode: "scaled", x1: 0.225, y1: 0.457, x2: 0.233, y2: 0.471, color: "#ff7070" });
const _ln834 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.25, y2: 0.5, color: "#ff7070" });
const _ln835 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.283, y2: 0.5, color: "#ff7070" });
const _ln836 = overlay.addLine({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.3, y2: 0.5, color: "#ff7070" });
const _ln837 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.5, x2: 0.317, y2: 0.5, color: "#ff7070" });
const _ln838 = overlay.addLine({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ff7070" });
const _ln839 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.367, y2: 0.471, color: "#ff7070" });
const _ln840 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.375, y2: 0.457, color: "#ff7070" });
const _ln841 = overlay.addLine({ mode: "scaled", x1: 0.375, y1: 0.457, x2: 0.383, y2: 0.442, color: "#ff7070" });
const _ln842 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.4, y2: 0.413, color: "#ff7070" });
const _ln843 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.383, y2: 0.385, color: "#ff7070" });
const _ln844 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.375, y2: 0.37, color: "#ff7070" });
const _ln845 = overlay.addLine({ mode: "scaled", x1: 0.375, y1: 0.37, x2: 0.367, y2: 0.356, color: "#ff7070" });
const _ln846 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.35, y2: 0.327, color: "#ff7070" });
const _ln847 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.383, y2: 0.327, color: "#ff7070" });
const _ln848 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.4, y2: 0.327, color: "#ff7070" });
const _ln849 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.327, x2: 0.417, y2: 0.327, color: "#ff7070" });
const _ln850 = overlay.addLine({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.45, y2: 0.327, color: "#ff7070" });
const _ln851 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.467, y2: 0.298, color: "#ff7070" });
const _ln852 = overlay.addLine({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.475, y2: 0.283, color: "#ff7070" });
const _ln853 = overlay.addLine({ mode: "scaled", x1: 0.475, y1: 0.283, x2: 0.483, y2: 0.269, color: "#ff7070" });
const _ln854 = overlay.addLine({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.5, y2: 0.24, color: "#ff7070" });
const _ln855 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.517, y2: 0.269, color: "#ff7070" });
const _ln856 = overlay.addLine({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.525, y2: 0.283, color: "#ff7070" });
const _ln857 = overlay.addLine({ mode: "scaled", x1: 0.525, y1: 0.283, x2: 0.533, y2: 0.298, color: "#ff7070" });
const _ln858 = overlay.addLine({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.55, y2: 0.327, color: "#ff7070" });
const _ln859 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.583, y2: 0.327, color: "#ff7070" });
const _ln860 = overlay.addLine({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.6, y2: 0.327, color: "#ff7070" });
const _ln861 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.327, x2: 0.617, y2: 0.327, color: "#ff7070" });
const _ln862 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.65, y2: 0.327, color: "#ff7070" });
const _ln863 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.633, y2: 0.356, color: "#ff7070" });
const _ln864 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.625, y2: 0.37, color: "#ff7070" });
const _ln865 = overlay.addLine({ mode: "scaled", x1: 0.625, y1: 0.37, x2: 0.617, y2: 0.385, color: "#ff7070" });
const _ln866 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.6, y2: 0.413, color: "#ff7070" });
const _ln867 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.617, y2: 0.442, color: "#ff7070" });
const _ln868 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.625, y2: 0.457, color: "#ff7070" });
const _ln869 = overlay.addLine({ mode: "scaled", x1: 0.625, y1: 0.457, x2: 0.633, y2: 0.471, color: "#ff7070" });
const _ln870 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.65, y2: 0.5, color: "#ff7070" });
const _ln871 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.683, y2: 0.5, color: "#ff7070" });
const _ln872 = overlay.addLine({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.7, y2: 0.5, color: "#ff7070" });
const _ln873 = overlay.addLine({ mode: "scaled", x1: 0.7, y1: 0.5, x2: 0.717, y2: 0.5, color: "#ff7070" });
const _ln874 = overlay.addLine({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.75, y2: 0.5, color: "#ff7070" });
const _ln875 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.767, y2: 0.471, color: "#ff7070" });
const _ln876 = overlay.addLine({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.775, y2: 0.457, color: "#ff7070" });
const _ln877 = overlay.addLine({ mode: "scaled", x1: 0.775, y1: 0.457, x2: 0.783, y2: 0.442, color: "#ff7070" });
const _ln878 = overlay.addLine({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.8, y2: 0.413, color: "#ff7070" });
const _ln879 = overlay.addLine({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.817, y2: 0.442, color: "#ff7070" });
const _ln880 = overlay.addLine({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.825, y2: 0.457, color: "#ff7070" });
const _ln881 = overlay.addLine({ mode: "scaled", x1: 0.825, y1: 0.457, x2: 0.833, y2: 0.471, color: "#ff7070" });
const _ln882 = overlay.addLine({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.85, y2: 0.5, color: "#ff7070" });
const _ln883 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.883, y2: 0.5, color: "#ff7070" });
const _ln884 = overlay.addLine({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.9, y2: 0.5, color: "#ff7070" });
const _ln885 = overlay.addLine({ mode: "scaled", x1: 0.9, y1: 0.5, x2: 0.917, y2: 0.5, color: "#ff7070" });
const _ln886 = overlay.addLine({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
await Promise.all([
  _ln823.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.083, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln824.morphTo({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.1, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln825.morphTo({ mode: "scaled", x1: 0.1, y1: 0.471, x2: 0.117, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln826.morphTo({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.15, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln827.morphTo({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.167, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln828.morphTo({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.15, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln829.morphTo({ mode: "scaled", x1: 0.15, y1: 0.442, x2: 0.183, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln830.morphTo({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.2, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln831.morphTo({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.217, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln832.morphTo({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.25, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln833.morphTo({ mode: "scaled", x1: 0.25, y1: 0.442, x2: 0.233, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln834.morphTo({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.25, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln835.morphTo({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.283, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln836.morphTo({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.3, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln837.morphTo({ mode: "scaled", x1: 0.3, y1: 0.471, x2: 0.317, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln838.morphTo({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.35, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln839.morphTo({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.367, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln840.morphTo({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.35, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln841.morphTo({ mode: "scaled", x1: 0.35, y1: 0.442, x2: 0.383, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln842.morphTo({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.4, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln843.morphTo({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.383, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln844.morphTo({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.35, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln845.morphTo({ mode: "scaled", x1: 0.35, y1: 0.385, x2: 0.367, y2: 0.356 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln846.morphTo({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.35, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln847.morphTo({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.383, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln848.morphTo({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.4, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln849.morphTo({ mode: "scaled", x1: 0.4, y1: 0.298, x2: 0.417, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln850.morphTo({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.45, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln851.morphTo({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.467, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln852.morphTo({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.45, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln853.morphTo({ mode: "scaled", x1: 0.45, y1: 0.269, x2: 0.483, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln854.morphTo({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.5, y2: 0.24 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln855.morphTo({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.517, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln856.morphTo({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.55, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln857.morphTo({ mode: "scaled", x1: 0.55, y1: 0.269, x2: 0.533, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln858.morphTo({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.55, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln859.morphTo({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.583, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln860.morphTo({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.6, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln861.morphTo({ mode: "scaled", x1: 0.6, y1: 0.298, x2: 0.617, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln862.morphTo({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.65, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln863.morphTo({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.633, y2: 0.356 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln864.morphTo({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.65, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln865.morphTo({ mode: "scaled", x1: 0.65, y1: 0.385, x2: 0.617, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln866.morphTo({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.6, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln867.morphTo({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.617, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln868.morphTo({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.65, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln869.morphTo({ mode: "scaled", x1: 0.65, y1: 0.442, x2: 0.633, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln870.morphTo({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.65, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln871.morphTo({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.683, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln872.morphTo({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.7, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln873.morphTo({ mode: "scaled", x1: 0.7, y1: 0.471, x2: 0.717, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln874.morphTo({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.75, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln875.morphTo({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.767, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln876.morphTo({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.75, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln877.morphTo({ mode: "scaled", x1: 0.75, y1: 0.442, x2: 0.783, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln878.morphTo({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.8, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln879.morphTo({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.817, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln880.morphTo({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.85, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln881.morphTo({ mode: "scaled", x1: 0.85, y1: 0.442, x2: 0.833, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln882.morphTo({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.85, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln883.morphTo({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.883, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln884.morphTo({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.9, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln885.morphTo({ mode: "scaled", x1: 0.9, y1: 0.471, x2: 0.917, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln886.morphTo({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
]);
overlay.clearLines();
const _ln887 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.061, y2: 0.5, color: "#ff7070" });
const _ln888 = overlay.addLine({ mode: "scaled", x1: 0.061, y1: 0.5, x2: 0.067, y2: 0.5, color: "#ff7070" });
const _ln889 = overlay.addLine({ mode: "scaled", x1: 0.067, y1: 0.5, x2: 0.072, y2: 0.5, color: "#ff7070" });
const _ln890 = overlay.addLine({ mode: "scaled", x1: 0.072, y1: 0.5, x2: 0.083, y2: 0.5, color: "#ff7070" });
const _ln891 = overlay.addLine({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.089, y2: 0.49, color: "#ff7070" });
const _ln892 = overlay.addLine({ mode: "scaled", x1: 0.089, y1: 0.49, x2: 0.092, y2: 0.486, color: "#ff7070" });
const _ln893 = overlay.addLine({ mode: "scaled", x1: 0.092, y1: 0.486, x2: 0.094, y2: 0.481, color: "#ff7070" });
const _ln894 = overlay.addLine({ mode: "scaled", x1: 0.094, y1: 0.481, x2: 0.1, y2: 0.471, color: "#ff7070" });
const _ln895 = overlay.addLine({ mode: "scaled", x1: 0.1, y1: 0.471, x2: 0.106, y2: 0.481, color: "#ff7070" });
const _ln896 = overlay.addLine({ mode: "scaled", x1: 0.106, y1: 0.481, x2: 0.108, y2: 0.486, color: "#ff7070" });
const _ln897 = overlay.addLine({ mode: "scaled", x1: 0.108, y1: 0.486, x2: 0.111, y2: 0.49, color: "#ff7070" });
const _ln898 = overlay.addLine({ mode: "scaled", x1: 0.111, y1: 0.49, x2: 0.117, y2: 0.5, color: "#ff7070" });
const _ln899 = overlay.addLine({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.128, y2: 0.5, color: "#ff7070" });
const _ln900 = overlay.addLine({ mode: "scaled", x1: 0.128, y1: 0.5, x2: 0.133, y2: 0.5, color: "#ff7070" });
const _ln901 = overlay.addLine({ mode: "scaled", x1: 0.133, y1: 0.5, x2: 0.139, y2: 0.5, color: "#ff7070" });
const _ln902 = overlay.addLine({ mode: "scaled", x1: 0.139, y1: 0.5, x2: 0.15, y2: 0.5, color: "#ff7070" });
const _ln903 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.156, y2: 0.49, color: "#ff7070" });
const _ln904 = overlay.addLine({ mode: "scaled", x1: 0.156, y1: 0.49, x2: 0.158, y2: 0.486, color: "#ff7070" });
const _ln905 = overlay.addLine({ mode: "scaled", x1: 0.158, y1: 0.486, x2: 0.161, y2: 0.481, color: "#ff7070" });
const _ln906 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.481, x2: 0.167, y2: 0.471, color: "#ff7070" });
const _ln907 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.161, y2: 0.462, color: "#ff7070" });
const _ln908 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.462, x2: 0.158, y2: 0.457, color: "#ff7070" });
const _ln909 = overlay.addLine({ mode: "scaled", x1: 0.158, y1: 0.457, x2: 0.156, y2: 0.452, color: "#ff7070" });
const _ln910 = overlay.addLine({ mode: "scaled", x1: 0.156, y1: 0.452, x2: 0.15, y2: 0.442, color: "#ff7070" });
const _ln911 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.442, x2: 0.161, y2: 0.442, color: "#ff7070" });
const _ln912 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.442, x2: 0.167, y2: 0.442, color: "#ff7070" });
const _ln913 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.442, x2: 0.172, y2: 0.442, color: "#ff7070" });
const _ln914 = overlay.addLine({ mode: "scaled", x1: 0.172, y1: 0.442, x2: 0.183, y2: 0.442, color: "#ff7070" });
const _ln915 = overlay.addLine({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.189, y2: 0.433, color: "#ff7070" });
const _ln916 = overlay.addLine({ mode: "scaled", x1: 0.189, y1: 0.433, x2: 0.192, y2: 0.428, color: "#ff7070" });
const _ln917 = overlay.addLine({ mode: "scaled", x1: 0.192, y1: 0.428, x2: 0.194, y2: 0.423, color: "#ff7070" });
const _ln918 = overlay.addLine({ mode: "scaled", x1: 0.194, y1: 0.423, x2: 0.2, y2: 0.413, color: "#ff7070" });
const _ln919 = overlay.addLine({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.206, y2: 0.423, color: "#ff7070" });
const _ln920 = overlay.addLine({ mode: "scaled", x1: 0.206, y1: 0.423, x2: 0.208, y2: 0.428, color: "#ff7070" });
const _ln921 = overlay.addLine({ mode: "scaled", x1: 0.208, y1: 0.428, x2: 0.211, y2: 0.433, color: "#ff7070" });
const _ln922 = overlay.addLine({ mode: "scaled", x1: 0.211, y1: 0.433, x2: 0.217, y2: 0.442, color: "#ff7070" });
const _ln923 = overlay.addLine({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.228, y2: 0.442, color: "#ff7070" });
const _ln924 = overlay.addLine({ mode: "scaled", x1: 0.228, y1: 0.442, x2: 0.233, y2: 0.442, color: "#ff7070" });
const _ln925 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.442, x2: 0.239, y2: 0.442, color: "#ff7070" });
const _ln926 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.442, x2: 0.25, y2: 0.442, color: "#ff7070" });
const _ln927 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.442, x2: 0.244, y2: 0.452, color: "#ff7070" });
const _ln928 = overlay.addLine({ mode: "scaled", x1: 0.244, y1: 0.452, x2: 0.242, y2: 0.457, color: "#ff7070" });
const _ln929 = overlay.addLine({ mode: "scaled", x1: 0.242, y1: 0.457, x2: 0.239, y2: 0.462, color: "#ff7070" });
const _ln930 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.462, x2: 0.233, y2: 0.471, color: "#ff7070" });
const _ln931 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.239, y2: 0.481, color: "#ff7070" });
const _ln932 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.481, x2: 0.242, y2: 0.486, color: "#ff7070" });
const _ln933 = overlay.addLine({ mode: "scaled", x1: 0.242, y1: 0.486, x2: 0.244, y2: 0.49, color: "#ff7070" });
const _ln934 = overlay.addLine({ mode: "scaled", x1: 0.244, y1: 0.49, x2: 0.25, y2: 0.5, color: "#ff7070" });
const _ln935 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.261, y2: 0.5, color: "#ff7070" });
const _ln936 = overlay.addLine({ mode: "scaled", x1: 0.261, y1: 0.5, x2: 0.267, y2: 0.5, color: "#ff7070" });
const _ln937 = overlay.addLine({ mode: "scaled", x1: 0.267, y1: 0.5, x2: 0.272, y2: 0.5, color: "#ff7070" });
const _ln938 = overlay.addLine({ mode: "scaled", x1: 0.272, y1: 0.5, x2: 0.283, y2: 0.5, color: "#ff7070" });
const _ln939 = overlay.addLine({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.289, y2: 0.49, color: "#ff7070" });
const _ln940 = overlay.addLine({ mode: "scaled", x1: 0.289, y1: 0.49, x2: 0.292, y2: 0.486, color: "#ff7070" });
const _ln941 = overlay.addLine({ mode: "scaled", x1: 0.292, y1: 0.486, x2: 0.294, y2: 0.481, color: "#ff7070" });
const _ln942 = overlay.addLine({ mode: "scaled", x1: 0.294, y1: 0.481, x2: 0.3, y2: 0.471, color: "#ff7070" });
const _ln943 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.471, x2: 0.306, y2: 0.481, color: "#ff7070" });
const _ln944 = overlay.addLine({ mode: "scaled", x1: 0.306, y1: 0.481, x2: 0.308, y2: 0.486, color: "#ff7070" });
const _ln945 = overlay.addLine({ mode: "scaled", x1: 0.308, y1: 0.486, x2: 0.311, y2: 0.49, color: "#ff7070" });
const _ln946 = overlay.addLine({ mode: "scaled", x1: 0.311, y1: 0.49, x2: 0.317, y2: 0.5, color: "#ff7070" });
const _ln947 = overlay.addLine({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.328, y2: 0.5, color: "#ff7070" });
const _ln948 = overlay.addLine({ mode: "scaled", x1: 0.328, y1: 0.5, x2: 0.333, y2: 0.5, color: "#ff7070" });
const _ln949 = overlay.addLine({ mode: "scaled", x1: 0.333, y1: 0.5, x2: 0.339, y2: 0.5, color: "#ff7070" });
const _ln950 = overlay.addLine({ mode: "scaled", x1: 0.339, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ff7070" });
const _ln951 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.356, y2: 0.49, color: "#ff7070" });
const _ln952 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.49, x2: 0.358, y2: 0.486, color: "#ff7070" });
const _ln953 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.486, x2: 0.361, y2: 0.481, color: "#ff7070" });
const _ln954 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.481, x2: 0.367, y2: 0.471, color: "#ff7070" });
const _ln955 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.361, y2: 0.462, color: "#ff7070" });
const _ln956 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.462, x2: 0.358, y2: 0.457, color: "#ff7070" });
const _ln957 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.457, x2: 0.356, y2: 0.452, color: "#ff7070" });
const _ln958 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.452, x2: 0.35, y2: 0.442, color: "#ff7070" });
const _ln959 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.442, x2: 0.361, y2: 0.442, color: "#ff7070" });
const _ln960 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.442, x2: 0.367, y2: 0.442, color: "#ff7070" });
const _ln961 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.442, x2: 0.372, y2: 0.442, color: "#ff7070" });
const _ln962 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.442, x2: 0.383, y2: 0.442, color: "#ff7070" });
const _ln963 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.389, y2: 0.433, color: "#ff7070" });
const _ln964 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.433, x2: 0.392, y2: 0.428, color: "#ff7070" });
const _ln965 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.428, x2: 0.394, y2: 0.423, color: "#ff7070" });
const _ln966 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.423, x2: 0.4, y2: 0.413, color: "#ff7070" });
const _ln967 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.394, y2: 0.404, color: "#ff7070" });
const _ln968 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.404, x2: 0.392, y2: 0.399, color: "#ff7070" });
const _ln969 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.399, x2: 0.389, y2: 0.394, color: "#ff7070" });
const _ln970 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.394, x2: 0.383, y2: 0.385, color: "#ff7070" });
const _ln971 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.372, y2: 0.385, color: "#ff7070" });
const _ln972 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.385, x2: 0.367, y2: 0.385, color: "#ff7070" });
const _ln973 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.385, x2: 0.361, y2: 0.385, color: "#ff7070" });
const _ln974 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.385, x2: 0.35, y2: 0.385, color: "#ff7070" });
const _ln975 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.385, x2: 0.356, y2: 0.375, color: "#ff7070" });
const _ln976 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.375, x2: 0.358, y2: 0.37, color: "#ff7070" });
const _ln977 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.37, x2: 0.361, y2: 0.365, color: "#ff7070" });
const _ln978 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.365, x2: 0.367, y2: 0.356, color: "#ff7070" });
const _ln979 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.361, y2: 0.346, color: "#ff7070" });
const _ln980 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.346, x2: 0.358, y2: 0.341, color: "#ff7070" });
const _ln981 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.341, x2: 0.356, y2: 0.336, color: "#ff7070" });
const _ln982 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.336, x2: 0.35, y2: 0.327, color: "#ff7070" });
const _ln983 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.361, y2: 0.327, color: "#ff7070" });
const _ln984 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.327, x2: 0.367, y2: 0.327, color: "#ff7070" });
const _ln985 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.327, x2: 0.372, y2: 0.327, color: "#ff7070" });
const _ln986 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.327, x2: 0.383, y2: 0.327, color: "#ff7070" });
const _ln987 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.389, y2: 0.317, color: "#ff7070" });
const _ln988 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.317, x2: 0.392, y2: 0.312, color: "#ff7070" });
const _ln989 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.312, x2: 0.394, y2: 0.308, color: "#ff7070" });
const _ln990 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.308, x2: 0.4, y2: 0.298, color: "#ff7070" });
const _ln991 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.298, x2: 0.406, y2: 0.308, color: "#ff7070" });
const _ln992 = overlay.addLine({ mode: "scaled", x1: 0.406, y1: 0.308, x2: 0.408, y2: 0.312, color: "#ff7070" });
const _ln993 = overlay.addLine({ mode: "scaled", x1: 0.408, y1: 0.312, x2: 0.411, y2: 0.317, color: "#ff7070" });
const _ln994 = overlay.addLine({ mode: "scaled", x1: 0.411, y1: 0.317, x2: 0.417, y2: 0.327, color: "#ff7070" });
const _ln995 = overlay.addLine({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.428, y2: 0.327, color: "#ff7070" });
const _ln996 = overlay.addLine({ mode: "scaled", x1: 0.428, y1: 0.327, x2: 0.433, y2: 0.327, color: "#ff7070" });
const _ln997 = overlay.addLine({ mode: "scaled", x1: 0.433, y1: 0.327, x2: 0.439, y2: 0.327, color: "#ff7070" });
const _ln998 = overlay.addLine({ mode: "scaled", x1: 0.439, y1: 0.327, x2: 0.45, y2: 0.327, color: "#ff7070" });
const _ln999 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.456, y2: 0.317, color: "#ff7070" });
const _ln1000 = overlay.addLine({ mode: "scaled", x1: 0.456, y1: 0.317, x2: 0.458, y2: 0.312, color: "#ff7070" });
const _ln1001 = overlay.addLine({ mode: "scaled", x1: 0.458, y1: 0.312, x2: 0.461, y2: 0.308, color: "#ff7070" });
const _ln1002 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.308, x2: 0.467, y2: 0.298, color: "#ff7070" });
const _ln1003 = overlay.addLine({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.461, y2: 0.288, color: "#ff7070" });
const _ln1004 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.288, x2: 0.458, y2: 0.283, color: "#ff7070" });
const _ln1005 = overlay.addLine({ mode: "scaled", x1: 0.458, y1: 0.283, x2: 0.456, y2: 0.279, color: "#ff7070" });
const _ln1006 = overlay.addLine({ mode: "scaled", x1: 0.456, y1: 0.279, x2: 0.45, y2: 0.269, color: "#ff7070" });
const _ln1007 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.269, x2: 0.461, y2: 0.269, color: "#ff7070" });
const _ln1008 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.269, x2: 0.467, y2: 0.269, color: "#ff7070" });
const _ln1009 = overlay.addLine({ mode: "scaled", x1: 0.467, y1: 0.269, x2: 0.472, y2: 0.269, color: "#ff7070" });
const _ln1010 = overlay.addLine({ mode: "scaled", x1: 0.472, y1: 0.269, x2: 0.483, y2: 0.269, color: "#ff7070" });
const _ln1011 = overlay.addLine({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.489, y2: 0.259, color: "#ff7070" });
const _ln1012 = overlay.addLine({ mode: "scaled", x1: 0.489, y1: 0.259, x2: 0.492, y2: 0.255, color: "#ff7070" });
const _ln1013 = overlay.addLine({ mode: "scaled", x1: 0.492, y1: 0.255, x2: 0.494, y2: 0.25, color: "#ff7070" });
const _ln1014 = overlay.addLine({ mode: "scaled", x1: 0.494, y1: 0.25, x2: 0.5, y2: 0.24, color: "#ff7070" });
const _ln1015 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.506, y2: 0.25, color: "#ff7070" });
const _ln1016 = overlay.addLine({ mode: "scaled", x1: 0.506, y1: 0.25, x2: 0.508, y2: 0.255, color: "#ff7070" });
const _ln1017 = overlay.addLine({ mode: "scaled", x1: 0.508, y1: 0.255, x2: 0.511, y2: 0.259, color: "#ff7070" });
const _ln1018 = overlay.addLine({ mode: "scaled", x1: 0.511, y1: 0.259, x2: 0.517, y2: 0.269, color: "#ff7070" });
const _ln1019 = overlay.addLine({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.528, y2: 0.269, color: "#ff7070" });
const _ln1020 = overlay.addLine({ mode: "scaled", x1: 0.528, y1: 0.269, x2: 0.533, y2: 0.269, color: "#ff7070" });
const _ln1021 = overlay.addLine({ mode: "scaled", x1: 0.533, y1: 0.269, x2: 0.539, y2: 0.269, color: "#ff7070" });
const _ln1022 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.269, x2: 0.55, y2: 0.269, color: "#ff7070" });
const _ln1023 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.269, x2: 0.544, y2: 0.279, color: "#ff7070" });
const _ln1024 = overlay.addLine({ mode: "scaled", x1: 0.544, y1: 0.279, x2: 0.542, y2: 0.283, color: "#ff7070" });
const _ln1025 = overlay.addLine({ mode: "scaled", x1: 0.542, y1: 0.283, x2: 0.539, y2: 0.288, color: "#ff7070" });
const _ln1026 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.288, x2: 0.533, y2: 0.298, color: "#ff7070" });
const _ln1027 = overlay.addLine({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.539, y2: 0.308, color: "#ff7070" });
const _ln1028 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.308, x2: 0.542, y2: 0.312, color: "#ff7070" });
const _ln1029 = overlay.addLine({ mode: "scaled", x1: 0.542, y1: 0.312, x2: 0.544, y2: 0.317, color: "#ff7070" });
const _ln1030 = overlay.addLine({ mode: "scaled", x1: 0.544, y1: 0.317, x2: 0.55, y2: 0.327, color: "#ff7070" });
const _ln1031 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.561, y2: 0.327, color: "#ff7070" });
const _ln1032 = overlay.addLine({ mode: "scaled", x1: 0.561, y1: 0.327, x2: 0.567, y2: 0.327, color: "#ff7070" });
const _ln1033 = overlay.addLine({ mode: "scaled", x1: 0.567, y1: 0.327, x2: 0.572, y2: 0.327, color: "#ff7070" });
const _ln1034 = overlay.addLine({ mode: "scaled", x1: 0.572, y1: 0.327, x2: 0.583, y2: 0.327, color: "#ff7070" });
const _ln1035 = overlay.addLine({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.589, y2: 0.317, color: "#ff7070" });
const _ln1036 = overlay.addLine({ mode: "scaled", x1: 0.589, y1: 0.317, x2: 0.592, y2: 0.312, color: "#ff7070" });
const _ln1037 = overlay.addLine({ mode: "scaled", x1: 0.592, y1: 0.312, x2: 0.594, y2: 0.308, color: "#ff7070" });
const _ln1038 = overlay.addLine({ mode: "scaled", x1: 0.594, y1: 0.308, x2: 0.6, y2: 0.298, color: "#ff7070" });
const _ln1039 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.298, x2: 0.606, y2: 0.308, color: "#ff7070" });
const _ln1040 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.308, x2: 0.608, y2: 0.312, color: "#ff7070" });
const _ln1041 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.312, x2: 0.611, y2: 0.317, color: "#ff7070" });
const _ln1042 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.317, x2: 0.617, y2: 0.327, color: "#ff7070" });
const _ln1043 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.628, y2: 0.327, color: "#ff7070" });
const _ln1044 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.327, x2: 0.633, y2: 0.327, color: "#ff7070" });
const _ln1045 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.327, x2: 0.639, y2: 0.327, color: "#ff7070" });
const _ln1046 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.327, x2: 0.65, y2: 0.327, color: "#ff7070" });
const _ln1047 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.644, y2: 0.336, color: "#ff7070" });
const _ln1048 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.336, x2: 0.642, y2: 0.341, color: "#ff7070" });
const _ln1049 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.341, x2: 0.639, y2: 0.346, color: "#ff7070" });
const _ln1050 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.346, x2: 0.633, y2: 0.356, color: "#ff7070" });
const _ln1051 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.639, y2: 0.365, color: "#ff7070" });
const _ln1052 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.365, x2: 0.642, y2: 0.37, color: "#ff7070" });
const _ln1053 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.37, x2: 0.644, y2: 0.375, color: "#ff7070" });
const _ln1054 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.375, x2: 0.65, y2: 0.385, color: "#ff7070" });
const _ln1055 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.385, x2: 0.639, y2: 0.385, color: "#ff7070" });
const _ln1056 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.385, x2: 0.633, y2: 0.385, color: "#ff7070" });
const _ln1057 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.385, x2: 0.628, y2: 0.385, color: "#ff7070" });
const _ln1058 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.385, x2: 0.617, y2: 0.385, color: "#ff7070" });
const _ln1059 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.611, y2: 0.394, color: "#ff7070" });
const _ln1060 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.394, x2: 0.608, y2: 0.399, color: "#ff7070" });
const _ln1061 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.399, x2: 0.606, y2: 0.404, color: "#ff7070" });
const _ln1062 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.404, x2: 0.6, y2: 0.413, color: "#ff7070" });
const _ln1063 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.606, y2: 0.423, color: "#ff7070" });
const _ln1064 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.423, x2: 0.608, y2: 0.428, color: "#ff7070" });
const _ln1065 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.428, x2: 0.611, y2: 0.433, color: "#ff7070" });
const _ln1066 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.433, x2: 0.617, y2: 0.442, color: "#ff7070" });
const _ln1067 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.628, y2: 0.442, color: "#ff7070" });
const _ln1068 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.442, x2: 0.633, y2: 0.442, color: "#ff7070" });
const _ln1069 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.442, x2: 0.639, y2: 0.442, color: "#ff7070" });
const _ln1070 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.442, x2: 0.65, y2: 0.442, color: "#ff7070" });
const _ln1071 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.442, x2: 0.644, y2: 0.452, color: "#ff7070" });
const _ln1072 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.452, x2: 0.642, y2: 0.457, color: "#ff7070" });
const _ln1073 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.457, x2: 0.639, y2: 0.462, color: "#ff7070" });
const _ln1074 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.462, x2: 0.633, y2: 0.471, color: "#ff7070" });
const _ln1075 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.639, y2: 0.481, color: "#ff7070" });
const _ln1076 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.481, x2: 0.642, y2: 0.486, color: "#ff7070" });
const _ln1077 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.486, x2: 0.644, y2: 0.49, color: "#ff7070" });
const _ln1078 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.49, x2: 0.65, y2: 0.5, color: "#ff7070" });
const _ln1079 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.661, y2: 0.5, color: "#ff7070" });
const _ln1080 = overlay.addLine({ mode: "scaled", x1: 0.661, y1: 0.5, x2: 0.667, y2: 0.5, color: "#ff7070" });
const _ln1081 = overlay.addLine({ mode: "scaled", x1: 0.667, y1: 0.5, x2: 0.672, y2: 0.5, color: "#ff7070" });
const _ln1082 = overlay.addLine({ mode: "scaled", x1: 0.672, y1: 0.5, x2: 0.683, y2: 0.5, color: "#ff7070" });
const _ln1083 = overlay.addLine({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.689, y2: 0.49, color: "#ff7070" });
const _ln1084 = overlay.addLine({ mode: "scaled", x1: 0.689, y1: 0.49, x2: 0.692, y2: 0.486, color: "#ff7070" });
const _ln1085 = overlay.addLine({ mode: "scaled", x1: 0.692, y1: 0.486, x2: 0.694, y2: 0.481, color: "#ff7070" });
const _ln1086 = overlay.addLine({ mode: "scaled", x1: 0.694, y1: 0.481, x2: 0.7, y2: 0.471, color: "#ff7070" });
const _ln1087 = overlay.addLine({ mode: "scaled", x1: 0.7, y1: 0.471, x2: 0.706, y2: 0.481, color: "#ff7070" });
const _ln1088 = overlay.addLine({ mode: "scaled", x1: 0.706, y1: 0.481, x2: 0.708, y2: 0.486, color: "#ff7070" });
const _ln1089 = overlay.addLine({ mode: "scaled", x1: 0.708, y1: 0.486, x2: 0.711, y2: 0.49, color: "#ff7070" });
const _ln1090 = overlay.addLine({ mode: "scaled", x1: 0.711, y1: 0.49, x2: 0.717, y2: 0.5, color: "#ff7070" });
const _ln1091 = overlay.addLine({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.728, y2: 0.5, color: "#ff7070" });
const _ln1092 = overlay.addLine({ mode: "scaled", x1: 0.728, y1: 0.5, x2: 0.733, y2: 0.5, color: "#ff7070" });
const _ln1093 = overlay.addLine({ mode: "scaled", x1: 0.733, y1: 0.5, x2: 0.739, y2: 0.5, color: "#ff7070" });
const _ln1094 = overlay.addLine({ mode: "scaled", x1: 0.739, y1: 0.5, x2: 0.75, y2: 0.5, color: "#ff7070" });
const _ln1095 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.756, y2: 0.49, color: "#ff7070" });
const _ln1096 = overlay.addLine({ mode: "scaled", x1: 0.756, y1: 0.49, x2: 0.758, y2: 0.486, color: "#ff7070" });
const _ln1097 = overlay.addLine({ mode: "scaled", x1: 0.758, y1: 0.486, x2: 0.761, y2: 0.481, color: "#ff7070" });
const _ln1098 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.481, x2: 0.767, y2: 0.471, color: "#ff7070" });
const _ln1099 = overlay.addLine({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.761, y2: 0.462, color: "#ff7070" });
const _ln1100 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.462, x2: 0.758, y2: 0.457, color: "#ff7070" });
const _ln1101 = overlay.addLine({ mode: "scaled", x1: 0.758, y1: 0.457, x2: 0.756, y2: 0.452, color: "#ff7070" });
const _ln1102 = overlay.addLine({ mode: "scaled", x1: 0.756, y1: 0.452, x2: 0.75, y2: 0.442, color: "#ff7070" });
const _ln1103 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.442, x2: 0.761, y2: 0.442, color: "#ff7070" });
const _ln1104 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.442, x2: 0.767, y2: 0.442, color: "#ff7070" });
const _ln1105 = overlay.addLine({ mode: "scaled", x1: 0.767, y1: 0.442, x2: 0.772, y2: 0.442, color: "#ff7070" });
const _ln1106 = overlay.addLine({ mode: "scaled", x1: 0.772, y1: 0.442, x2: 0.783, y2: 0.442, color: "#ff7070" });
const _ln1107 = overlay.addLine({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.789, y2: 0.433, color: "#ff7070" });
const _ln1108 = overlay.addLine({ mode: "scaled", x1: 0.789, y1: 0.433, x2: 0.792, y2: 0.428, color: "#ff7070" });
const _ln1109 = overlay.addLine({ mode: "scaled", x1: 0.792, y1: 0.428, x2: 0.794, y2: 0.423, color: "#ff7070" });
const _ln1110 = overlay.addLine({ mode: "scaled", x1: 0.794, y1: 0.423, x2: 0.8, y2: 0.413, color: "#ff7070" });
const _ln1111 = overlay.addLine({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.806, y2: 0.423, color: "#ff7070" });
const _ln1112 = overlay.addLine({ mode: "scaled", x1: 0.806, y1: 0.423, x2: 0.808, y2: 0.428, color: "#ff7070" });
const _ln1113 = overlay.addLine({ mode: "scaled", x1: 0.808, y1: 0.428, x2: 0.811, y2: 0.433, color: "#ff7070" });
const _ln1114 = overlay.addLine({ mode: "scaled", x1: 0.811, y1: 0.433, x2: 0.817, y2: 0.442, color: "#ff7070" });
const _ln1115 = overlay.addLine({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.828, y2: 0.442, color: "#ff7070" });
const _ln1116 = overlay.addLine({ mode: "scaled", x1: 0.828, y1: 0.442, x2: 0.833, y2: 0.442, color: "#ff7070" });
const _ln1117 = overlay.addLine({ mode: "scaled", x1: 0.833, y1: 0.442, x2: 0.839, y2: 0.442, color: "#ff7070" });
const _ln1118 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.442, x2: 0.85, y2: 0.442, color: "#ff7070" });
const _ln1119 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.442, x2: 0.844, y2: 0.452, color: "#ff7070" });
const _ln1120 = overlay.addLine({ mode: "scaled", x1: 0.844, y1: 0.452, x2: 0.842, y2: 0.457, color: "#ff7070" });
const _ln1121 = overlay.addLine({ mode: "scaled", x1: 0.842, y1: 0.457, x2: 0.839, y2: 0.462, color: "#ff7070" });
const _ln1122 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.462, x2: 0.833, y2: 0.471, color: "#ff7070" });
const _ln1123 = overlay.addLine({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.839, y2: 0.481, color: "#ff7070" });
const _ln1124 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.481, x2: 0.842, y2: 0.486, color: "#ff7070" });
const _ln1125 = overlay.addLine({ mode: "scaled", x1: 0.842, y1: 0.486, x2: 0.844, y2: 0.49, color: "#ff7070" });
const _ln1126 = overlay.addLine({ mode: "scaled", x1: 0.844, y1: 0.49, x2: 0.85, y2: 0.5, color: "#ff7070" });
const _ln1127 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.861, y2: 0.5, color: "#ff7070" });
const _ln1128 = overlay.addLine({ mode: "scaled", x1: 0.861, y1: 0.5, x2: 0.867, y2: 0.5, color: "#ff7070" });
const _ln1129 = overlay.addLine({ mode: "scaled", x1: 0.867, y1: 0.5, x2: 0.872, y2: 0.5, color: "#ff7070" });
const _ln1130 = overlay.addLine({ mode: "scaled", x1: 0.872, y1: 0.5, x2: 0.883, y2: 0.5, color: "#ff7070" });
const _ln1131 = overlay.addLine({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.889, y2: 0.49, color: "#ff7070" });
const _ln1132 = overlay.addLine({ mode: "scaled", x1: 0.889, y1: 0.49, x2: 0.892, y2: 0.486, color: "#ff7070" });
const _ln1133 = overlay.addLine({ mode: "scaled", x1: 0.892, y1: 0.486, x2: 0.894, y2: 0.481, color: "#ff7070" });
const _ln1134 = overlay.addLine({ mode: "scaled", x1: 0.894, y1: 0.481, x2: 0.9, y2: 0.471, color: "#ff7070" });
const _ln1135 = overlay.addLine({ mode: "scaled", x1: 0.9, y1: 0.471, x2: 0.906, y2: 0.481, color: "#ff7070" });
const _ln1136 = overlay.addLine({ mode: "scaled", x1: 0.906, y1: 0.481, x2: 0.908, y2: 0.486, color: "#ff7070" });
const _ln1137 = overlay.addLine({ mode: "scaled", x1: 0.908, y1: 0.486, x2: 0.911, y2: 0.49, color: "#ff7070" });
const _ln1138 = overlay.addLine({ mode: "scaled", x1: 0.911, y1: 0.49, x2: 0.917, y2: 0.5, color: "#ff7070" });
const _ln1139 = overlay.addLine({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.928, y2: 0.5, color: "#ff7070" });
const _ln1140 = overlay.addLine({ mode: "scaled", x1: 0.928, y1: 0.5, x2: 0.933, y2: 0.5, color: "#ff7070" });
const _ln1141 = overlay.addLine({ mode: "scaled", x1: 0.933, y1: 0.5, x2: 0.939, y2: 0.5, color: "#ff7070" });
const _ln1142 = overlay.addLine({ mode: "scaled", x1: 0.939, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
await Promise.all([
  _ln887.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.061, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln888.morphTo({ mode: "scaled", x1: 0.061, y1: 0.5, x2: 0.067, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln889.morphTo({ mode: "scaled", x1: 0.067, y1: 0.49, x2: 0.072, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln890.morphTo({ mode: "scaled", x1: 0.072, y1: 0.5, x2: 0.083, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln891.morphTo({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.089, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln892.morphTo({ mode: "scaled", x1: 0.089, y1: 0.49, x2: 0.083, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln893.morphTo({ mode: "scaled", x1: 0.083, y1: 0.481, x2: 0.094, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln894.morphTo({ mode: "scaled", x1: 0.094, y1: 0.481, x2: 0.1, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln895.morphTo({ mode: "scaled", x1: 0.1, y1: 0.471, x2: 0.106, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln896.morphTo({ mode: "scaled", x1: 0.106, y1: 0.481, x2: 0.117, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln897.morphTo({ mode: "scaled", x1: 0.117, y1: 0.481, x2: 0.111, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln898.morphTo({ mode: "scaled", x1: 0.111, y1: 0.49, x2: 0.117, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln899.morphTo({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.128, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln900.morphTo({ mode: "scaled", x1: 0.128, y1: 0.5, x2: 0.133, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln901.morphTo({ mode: "scaled", x1: 0.133, y1: 0.49, x2: 0.139, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln902.morphTo({ mode: "scaled", x1: 0.139, y1: 0.5, x2: 0.15, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln903.morphTo({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.156, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln904.morphTo({ mode: "scaled", x1: 0.156, y1: 0.49, x2: 0.15, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln905.morphTo({ mode: "scaled", x1: 0.15, y1: 0.481, x2: 0.161, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln906.morphTo({ mode: "scaled", x1: 0.161, y1: 0.481, x2: 0.167, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln907.morphTo({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.161, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln908.morphTo({ mode: "scaled", x1: 0.161, y1: 0.462, x2: 0.15, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln909.morphTo({ mode: "scaled", x1: 0.15, y1: 0.462, x2: 0.156, y2: 0.452 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln910.morphTo({ mode: "scaled", x1: 0.156, y1: 0.452, x2: 0.15, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln911.morphTo({ mode: "scaled", x1: 0.15, y1: 0.442, x2: 0.161, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln912.morphTo({ mode: "scaled", x1: 0.161, y1: 0.442, x2: 0.167, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln913.morphTo({ mode: "scaled", x1: 0.167, y1: 0.433, x2: 0.172, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln914.morphTo({ mode: "scaled", x1: 0.172, y1: 0.442, x2: 0.183, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln915.morphTo({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.189, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln916.morphTo({ mode: "scaled", x1: 0.189, y1: 0.433, x2: 0.183, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln917.morphTo({ mode: "scaled", x1: 0.183, y1: 0.423, x2: 0.194, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln918.morphTo({ mode: "scaled", x1: 0.194, y1: 0.423, x2: 0.2, y2: 0.413 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln919.morphTo({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.206, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln920.morphTo({ mode: "scaled", x1: 0.206, y1: 0.423, x2: 0.217, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln921.morphTo({ mode: "scaled", x1: 0.217, y1: 0.423, x2: 0.211, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln922.morphTo({ mode: "scaled", x1: 0.211, y1: 0.433, x2: 0.217, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln923.morphTo({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.228, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln924.morphTo({ mode: "scaled", x1: 0.228, y1: 0.442, x2: 0.233, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln925.morphTo({ mode: "scaled", x1: 0.233, y1: 0.433, x2: 0.239, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln926.morphTo({ mode: "scaled", x1: 0.239, y1: 0.442, x2: 0.25, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln927.morphTo({ mode: "scaled", x1: 0.25, y1: 0.442, x2: 0.244, y2: 0.452 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln928.morphTo({ mode: "scaled", x1: 0.244, y1: 0.452, x2: 0.25, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln929.morphTo({ mode: "scaled", x1: 0.25, y1: 0.462, x2: 0.239, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln930.morphTo({ mode: "scaled", x1: 0.239, y1: 0.462, x2: 0.233, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln931.morphTo({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.239, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln932.morphTo({ mode: "scaled", x1: 0.239, y1: 0.481, x2: 0.25, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln933.morphTo({ mode: "scaled", x1: 0.25, y1: 0.481, x2: 0.244, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln934.morphTo({ mode: "scaled", x1: 0.244, y1: 0.49, x2: 0.25, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln935.morphTo({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.261, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln936.morphTo({ mode: "scaled", x1: 0.261, y1: 0.5, x2: 0.267, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln937.morphTo({ mode: "scaled", x1: 0.267, y1: 0.49, x2: 0.272, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln938.morphTo({ mode: "scaled", x1: 0.272, y1: 0.5, x2: 0.283, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln939.morphTo({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.289, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln940.morphTo({ mode: "scaled", x1: 0.289, y1: 0.49, x2: 0.283, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln941.morphTo({ mode: "scaled", x1: 0.283, y1: 0.481, x2: 0.294, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln942.morphTo({ mode: "scaled", x1: 0.294, y1: 0.481, x2: 0.3, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln943.morphTo({ mode: "scaled", x1: 0.3, y1: 0.471, x2: 0.306, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln944.morphTo({ mode: "scaled", x1: 0.306, y1: 0.481, x2: 0.317, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln945.morphTo({ mode: "scaled", x1: 0.317, y1: 0.481, x2: 0.311, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln946.morphTo({ mode: "scaled", x1: 0.311, y1: 0.49, x2: 0.317, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln947.morphTo({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.328, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln948.morphTo({ mode: "scaled", x1: 0.328, y1: 0.5, x2: 0.333, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln949.morphTo({ mode: "scaled", x1: 0.333, y1: 0.49, x2: 0.339, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln950.morphTo({ mode: "scaled", x1: 0.339, y1: 0.5, x2: 0.35, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln951.morphTo({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.356, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln952.morphTo({ mode: "scaled", x1: 0.356, y1: 0.49, x2: 0.35, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln953.morphTo({ mode: "scaled", x1: 0.35, y1: 0.481, x2: 0.361, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln954.morphTo({ mode: "scaled", x1: 0.361, y1: 0.481, x2: 0.367, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln955.morphTo({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.361, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln956.morphTo({ mode: "scaled", x1: 0.361, y1: 0.462, x2: 0.35, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln957.morphTo({ mode: "scaled", x1: 0.35, y1: 0.462, x2: 0.356, y2: 0.452 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln958.morphTo({ mode: "scaled", x1: 0.356, y1: 0.452, x2: 0.35, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln959.morphTo({ mode: "scaled", x1: 0.35, y1: 0.442, x2: 0.361, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln960.morphTo({ mode: "scaled", x1: 0.361, y1: 0.442, x2: 0.367, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln961.morphTo({ mode: "scaled", x1: 0.367, y1: 0.433, x2: 0.372, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln962.morphTo({ mode: "scaled", x1: 0.372, y1: 0.442, x2: 0.383, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln963.morphTo({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.389, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln964.morphTo({ mode: "scaled", x1: 0.389, y1: 0.433, x2: 0.383, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln965.morphTo({ mode: "scaled", x1: 0.383, y1: 0.423, x2: 0.394, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln966.morphTo({ mode: "scaled", x1: 0.394, y1: 0.423, x2: 0.4, y2: 0.413 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln967.morphTo({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.394, y2: 0.404 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln968.morphTo({ mode: "scaled", x1: 0.394, y1: 0.404, x2: 0.383, y2: 0.404 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln969.morphTo({ mode: "scaled", x1: 0.383, y1: 0.404, x2: 0.389, y2: 0.394 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln970.morphTo({ mode: "scaled", x1: 0.389, y1: 0.394, x2: 0.383, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln971.morphTo({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.372, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln972.morphTo({ mode: "scaled", x1: 0.372, y1: 0.385, x2: 0.367, y2: 0.394 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln973.morphTo({ mode: "scaled", x1: 0.367, y1: 0.394, x2: 0.361, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln974.morphTo({ mode: "scaled", x1: 0.361, y1: 0.385, x2: 0.35, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln975.morphTo({ mode: "scaled", x1: 0.35, y1: 0.385, x2: 0.356, y2: 0.375 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln976.morphTo({ mode: "scaled", x1: 0.356, y1: 0.375, x2: 0.35, y2: 0.365 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln977.morphTo({ mode: "scaled", x1: 0.35, y1: 0.365, x2: 0.361, y2: 0.365 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln978.morphTo({ mode: "scaled", x1: 0.361, y1: 0.365, x2: 0.367, y2: 0.356 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln979.morphTo({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.361, y2: 0.346 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln980.morphTo({ mode: "scaled", x1: 0.361, y1: 0.346, x2: 0.35, y2: 0.346 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln981.morphTo({ mode: "scaled", x1: 0.35, y1: 0.346, x2: 0.356, y2: 0.336 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln982.morphTo({ mode: "scaled", x1: 0.356, y1: 0.336, x2: 0.35, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln983.morphTo({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.361, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln984.morphTo({ mode: "scaled", x1: 0.361, y1: 0.327, x2: 0.367, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln985.morphTo({ mode: "scaled", x1: 0.367, y1: 0.317, x2: 0.372, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln986.morphTo({ mode: "scaled", x1: 0.372, y1: 0.327, x2: 0.383, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln987.morphTo({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.389, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln988.morphTo({ mode: "scaled", x1: 0.389, y1: 0.317, x2: 0.383, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln989.morphTo({ mode: "scaled", x1: 0.383, y1: 0.308, x2: 0.394, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln990.morphTo({ mode: "scaled", x1: 0.394, y1: 0.308, x2: 0.4, y2: 0.298 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln991.morphTo({ mode: "scaled", x1: 0.4, y1: 0.298, x2: 0.406, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln992.morphTo({ mode: "scaled", x1: 0.406, y1: 0.308, x2: 0.417, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln993.morphTo({ mode: "scaled", x1: 0.417, y1: 0.308, x2: 0.411, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln994.morphTo({ mode: "scaled", x1: 0.411, y1: 0.317, x2: 0.417, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln995.morphTo({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.428, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln996.morphTo({ mode: "scaled", x1: 0.428, y1: 0.327, x2: 0.433, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln997.morphTo({ mode: "scaled", x1: 0.433, y1: 0.317, x2: 0.439, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln998.morphTo({ mode: "scaled", x1: 0.439, y1: 0.327, x2: 0.45, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln999.morphTo({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.456, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1000.morphTo({ mode: "scaled", x1: 0.456, y1: 0.317, x2: 0.45, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1001.morphTo({ mode: "scaled", x1: 0.45, y1: 0.308, x2: 0.461, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1002.morphTo({ mode: "scaled", x1: 0.461, y1: 0.308, x2: 0.467, y2: 0.298 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1003.morphTo({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.461, y2: 0.288 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1004.morphTo({ mode: "scaled", x1: 0.461, y1: 0.288, x2: 0.45, y2: 0.288 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1005.morphTo({ mode: "scaled", x1: 0.45, y1: 0.288, x2: 0.456, y2: 0.279 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1006.morphTo({ mode: "scaled", x1: 0.456, y1: 0.279, x2: 0.45, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1007.morphTo({ mode: "scaled", x1: 0.45, y1: 0.269, x2: 0.461, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1008.morphTo({ mode: "scaled", x1: 0.461, y1: 0.269, x2: 0.467, y2: 0.259 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1009.morphTo({ mode: "scaled", x1: 0.467, y1: 0.259, x2: 0.472, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1010.morphTo({ mode: "scaled", x1: 0.472, y1: 0.269, x2: 0.483, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1011.morphTo({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.489, y2: 0.259 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1012.morphTo({ mode: "scaled", x1: 0.489, y1: 0.259, x2: 0.483, y2: 0.25 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1013.morphTo({ mode: "scaled", x1: 0.483, y1: 0.25, x2: 0.494, y2: 0.25 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1014.morphTo({ mode: "scaled", x1: 0.494, y1: 0.25, x2: 0.5, y2: 0.24 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1015.morphTo({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.506, y2: 0.25 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1016.morphTo({ mode: "scaled", x1: 0.506, y1: 0.25, x2: 0.517, y2: 0.25 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1017.morphTo({ mode: "scaled", x1: 0.517, y1: 0.25, x2: 0.511, y2: 0.259 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1018.morphTo({ mode: "scaled", x1: 0.511, y1: 0.259, x2: 0.517, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1019.morphTo({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.528, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1020.morphTo({ mode: "scaled", x1: 0.528, y1: 0.269, x2: 0.533, y2: 0.259 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1021.morphTo({ mode: "scaled", x1: 0.533, y1: 0.259, x2: 0.539, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1022.morphTo({ mode: "scaled", x1: 0.539, y1: 0.269, x2: 0.55, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1023.morphTo({ mode: "scaled", x1: 0.55, y1: 0.269, x2: 0.544, y2: 0.279 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1024.morphTo({ mode: "scaled", x1: 0.544, y1: 0.279, x2: 0.55, y2: 0.288 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1025.morphTo({ mode: "scaled", x1: 0.55, y1: 0.288, x2: 0.539, y2: 0.288 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1026.morphTo({ mode: "scaled", x1: 0.539, y1: 0.288, x2: 0.533, y2: 0.298 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1027.morphTo({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.539, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1028.morphTo({ mode: "scaled", x1: 0.539, y1: 0.308, x2: 0.55, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1029.morphTo({ mode: "scaled", x1: 0.55, y1: 0.308, x2: 0.544, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1030.morphTo({ mode: "scaled", x1: 0.544, y1: 0.317, x2: 0.55, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1031.morphTo({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.561, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1032.morphTo({ mode: "scaled", x1: 0.561, y1: 0.327, x2: 0.567, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1033.morphTo({ mode: "scaled", x1: 0.567, y1: 0.317, x2: 0.572, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1034.morphTo({ mode: "scaled", x1: 0.572, y1: 0.327, x2: 0.583, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1035.morphTo({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.589, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1036.morphTo({ mode: "scaled", x1: 0.589, y1: 0.317, x2: 0.583, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1037.morphTo({ mode: "scaled", x1: 0.583, y1: 0.308, x2: 0.594, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1038.morphTo({ mode: "scaled", x1: 0.594, y1: 0.308, x2: 0.6, y2: 0.298 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1039.morphTo({ mode: "scaled", x1: 0.6, y1: 0.298, x2: 0.606, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1040.morphTo({ mode: "scaled", x1: 0.606, y1: 0.308, x2: 0.617, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1041.morphTo({ mode: "scaled", x1: 0.617, y1: 0.308, x2: 0.611, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1042.morphTo({ mode: "scaled", x1: 0.611, y1: 0.317, x2: 0.617, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1043.morphTo({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.628, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1044.morphTo({ mode: "scaled", x1: 0.628, y1: 0.327, x2: 0.633, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1045.morphTo({ mode: "scaled", x1: 0.633, y1: 0.317, x2: 0.639, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1046.morphTo({ mode: "scaled", x1: 0.639, y1: 0.327, x2: 0.65, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1047.morphTo({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.644, y2: 0.336 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1048.morphTo({ mode: "scaled", x1: 0.644, y1: 0.336, x2: 0.65, y2: 0.346 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1049.morphTo({ mode: "scaled", x1: 0.65, y1: 0.346, x2: 0.639, y2: 0.346 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1050.morphTo({ mode: "scaled", x1: 0.639, y1: 0.346, x2: 0.633, y2: 0.356 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1051.morphTo({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.639, y2: 0.365 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1052.morphTo({ mode: "scaled", x1: 0.639, y1: 0.365, x2: 0.65, y2: 0.365 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1053.morphTo({ mode: "scaled", x1: 0.65, y1: 0.365, x2: 0.644, y2: 0.375 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1054.morphTo({ mode: "scaled", x1: 0.644, y1: 0.375, x2: 0.65, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1055.morphTo({ mode: "scaled", x1: 0.65, y1: 0.385, x2: 0.639, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1056.morphTo({ mode: "scaled", x1: 0.639, y1: 0.385, x2: 0.633, y2: 0.394 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1057.morphTo({ mode: "scaled", x1: 0.633, y1: 0.394, x2: 0.628, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1058.morphTo({ mode: "scaled", x1: 0.628, y1: 0.385, x2: 0.617, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1059.morphTo({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.611, y2: 0.394 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1060.morphTo({ mode: "scaled", x1: 0.611, y1: 0.394, x2: 0.617, y2: 0.404 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1061.morphTo({ mode: "scaled", x1: 0.617, y1: 0.404, x2: 0.606, y2: 0.404 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1062.morphTo({ mode: "scaled", x1: 0.606, y1: 0.404, x2: 0.6, y2: 0.413 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1063.morphTo({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.606, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1064.morphTo({ mode: "scaled", x1: 0.606, y1: 0.423, x2: 0.617, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1065.morphTo({ mode: "scaled", x1: 0.617, y1: 0.423, x2: 0.611, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1066.morphTo({ mode: "scaled", x1: 0.611, y1: 0.433, x2: 0.617, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1067.morphTo({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.628, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1068.morphTo({ mode: "scaled", x1: 0.628, y1: 0.442, x2: 0.633, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1069.morphTo({ mode: "scaled", x1: 0.633, y1: 0.433, x2: 0.639, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1070.morphTo({ mode: "scaled", x1: 0.639, y1: 0.442, x2: 0.65, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1071.morphTo({ mode: "scaled", x1: 0.65, y1: 0.442, x2: 0.644, y2: 0.452 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1072.morphTo({ mode: "scaled", x1: 0.644, y1: 0.452, x2: 0.65, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1073.morphTo({ mode: "scaled", x1: 0.65, y1: 0.462, x2: 0.639, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1074.morphTo({ mode: "scaled", x1: 0.639, y1: 0.462, x2: 0.633, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1075.morphTo({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.639, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1076.morphTo({ mode: "scaled", x1: 0.639, y1: 0.481, x2: 0.65, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1077.morphTo({ mode: "scaled", x1: 0.65, y1: 0.481, x2: 0.644, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1078.morphTo({ mode: "scaled", x1: 0.644, y1: 0.49, x2: 0.65, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1079.morphTo({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.661, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1080.morphTo({ mode: "scaled", x1: 0.661, y1: 0.5, x2: 0.667, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1081.morphTo({ mode: "scaled", x1: 0.667, y1: 0.49, x2: 0.672, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1082.morphTo({ mode: "scaled", x1: 0.672, y1: 0.5, x2: 0.683, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1083.morphTo({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.689, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1084.morphTo({ mode: "scaled", x1: 0.689, y1: 0.49, x2: 0.683, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1085.morphTo({ mode: "scaled", x1: 0.683, y1: 0.481, x2: 0.694, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1086.morphTo({ mode: "scaled", x1: 0.694, y1: 0.481, x2: 0.7, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1087.morphTo({ mode: "scaled", x1: 0.7, y1: 0.471, x2: 0.706, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1088.morphTo({ mode: "scaled", x1: 0.706, y1: 0.481, x2: 0.717, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1089.morphTo({ mode: "scaled", x1: 0.717, y1: 0.481, x2: 0.711, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1090.morphTo({ mode: "scaled", x1: 0.711, y1: 0.49, x2: 0.717, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1091.morphTo({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.728, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1092.morphTo({ mode: "scaled", x1: 0.728, y1: 0.5, x2: 0.733, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1093.morphTo({ mode: "scaled", x1: 0.733, y1: 0.49, x2: 0.739, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1094.morphTo({ mode: "scaled", x1: 0.739, y1: 0.5, x2: 0.75, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1095.morphTo({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.756, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1096.morphTo({ mode: "scaled", x1: 0.756, y1: 0.49, x2: 0.75, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1097.morphTo({ mode: "scaled", x1: 0.75, y1: 0.481, x2: 0.761, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1098.morphTo({ mode: "scaled", x1: 0.761, y1: 0.481, x2: 0.767, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1099.morphTo({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.761, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1100.morphTo({ mode: "scaled", x1: 0.761, y1: 0.462, x2: 0.75, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1101.morphTo({ mode: "scaled", x1: 0.75, y1: 0.462, x2: 0.756, y2: 0.452 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1102.morphTo({ mode: "scaled", x1: 0.756, y1: 0.452, x2: 0.75, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1103.morphTo({ mode: "scaled", x1: 0.75, y1: 0.442, x2: 0.761, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1104.morphTo({ mode: "scaled", x1: 0.761, y1: 0.442, x2: 0.767, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1105.morphTo({ mode: "scaled", x1: 0.767, y1: 0.433, x2: 0.772, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1106.morphTo({ mode: "scaled", x1: 0.772, y1: 0.442, x2: 0.783, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1107.morphTo({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.789, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1108.morphTo({ mode: "scaled", x1: 0.789, y1: 0.433, x2: 0.783, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1109.morphTo({ mode: "scaled", x1: 0.783, y1: 0.423, x2: 0.794, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1110.morphTo({ mode: "scaled", x1: 0.794, y1: 0.423, x2: 0.8, y2: 0.413 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1111.morphTo({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.806, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1112.morphTo({ mode: "scaled", x1: 0.806, y1: 0.423, x2: 0.817, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1113.morphTo({ mode: "scaled", x1: 0.817, y1: 0.423, x2: 0.811, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1114.morphTo({ mode: "scaled", x1: 0.811, y1: 0.433, x2: 0.817, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1115.morphTo({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.828, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1116.morphTo({ mode: "scaled", x1: 0.828, y1: 0.442, x2: 0.833, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1117.morphTo({ mode: "scaled", x1: 0.833, y1: 0.433, x2: 0.839, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1118.morphTo({ mode: "scaled", x1: 0.839, y1: 0.442, x2: 0.85, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1119.morphTo({ mode: "scaled", x1: 0.85, y1: 0.442, x2: 0.844, y2: 0.452 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1120.morphTo({ mode: "scaled", x1: 0.844, y1: 0.452, x2: 0.85, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1121.morphTo({ mode: "scaled", x1: 0.85, y1: 0.462, x2: 0.839, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1122.morphTo({ mode: "scaled", x1: 0.839, y1: 0.462, x2: 0.833, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1123.morphTo({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.839, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1124.morphTo({ mode: "scaled", x1: 0.839, y1: 0.481, x2: 0.85, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1125.morphTo({ mode: "scaled", x1: 0.85, y1: 0.481, x2: 0.844, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1126.morphTo({ mode: "scaled", x1: 0.844, y1: 0.49, x2: 0.85, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1127.morphTo({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.861, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1128.morphTo({ mode: "scaled", x1: 0.861, y1: 0.5, x2: 0.867, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1129.morphTo({ mode: "scaled", x1: 0.867, y1: 0.49, x2: 0.872, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1130.morphTo({ mode: "scaled", x1: 0.872, y1: 0.5, x2: 0.883, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1131.morphTo({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.889, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1132.morphTo({ mode: "scaled", x1: 0.889, y1: 0.49, x2: 0.883, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1133.morphTo({ mode: "scaled", x1: 0.883, y1: 0.481, x2: 0.894, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1134.morphTo({ mode: "scaled", x1: 0.894, y1: 0.481, x2: 0.9, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1135.morphTo({ mode: "scaled", x1: 0.9, y1: 0.471, x2: 0.906, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1136.morphTo({ mode: "scaled", x1: 0.906, y1: 0.481, x2: 0.917, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1137.morphTo({ mode: "scaled", x1: 0.917, y1: 0.481, x2: 0.911, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1138.morphTo({ mode: "scaled", x1: 0.911, y1: 0.49, x2: 0.917, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1139.morphTo({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.928, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1140.morphTo({ mode: "scaled", x1: 0.928, y1: 0.5, x2: 0.933, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1141.morphTo({ mode: "scaled", x1: 0.933, y1: 0.49, x2: 0.939, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1142.morphTo({ mode: "scaled", x1: 0.939, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
]);
await sleep(1.000);
overlay.clearLines();
const _ln1143 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ff7070" });
const _ln1144 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.5, y2: 0.5, color: "#ff7070" });
const _ln1145 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.5, x2: 0.65, y2: 0.5, color: "#ff7070" });
const _ln1146 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
overlay.setSubtitle("The new lines are 1/3 the size of\nthe original line", { pos: "bottom", align: "center", color: "#f5f7fc" });
await Promise.all([
  _ln1143.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.35, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1144.morphTo({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.5, y2: 0.24 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1145.morphTo({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.65, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1146.morphTo({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
overlay.setSubtitle("After zooming 3 times, these lines will\nbecome exactly as big as the\noriginal lines.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.clearLines();
const _ln1147 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.061, y2: 0.5, color: "#ff7070" });
const _ln1148 = overlay.addLine({ mode: "scaled", x1: 0.061, y1: 0.5, x2: 0.067, y2: 0.5, color: "#ff7070" });
const _ln1149 = overlay.addLine({ mode: "scaled", x1: 0.067, y1: 0.5, x2: 0.072, y2: 0.5, color: "#ff7070" });
const _ln1150 = overlay.addLine({ mode: "scaled", x1: 0.072, y1: 0.5, x2: 0.083, y2: 0.5, color: "#ff7070" });
const _ln1151 = overlay.addLine({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.089, y2: 0.49, color: "#ff7070" });
const _ln1152 = overlay.addLine({ mode: "scaled", x1: 0.089, y1: 0.49, x2: 0.092, y2: 0.486, color: "#ff7070" });
const _ln1153 = overlay.addLine({ mode: "scaled", x1: 0.092, y1: 0.486, x2: 0.094, y2: 0.481, color: "#ff7070" });
const _ln1154 = overlay.addLine({ mode: "scaled", x1: 0.094, y1: 0.481, x2: 0.1, y2: 0.471, color: "#ff7070" });
const _ln1155 = overlay.addLine({ mode: "scaled", x1: 0.1, y1: 0.471, x2: 0.106, y2: 0.481, color: "#ff7070" });
const _ln1156 = overlay.addLine({ mode: "scaled", x1: 0.106, y1: 0.481, x2: 0.108, y2: 0.486, color: "#ff7070" });
const _ln1157 = overlay.addLine({ mode: "scaled", x1: 0.108, y1: 0.486, x2: 0.111, y2: 0.49, color: "#ff7070" });
const _ln1158 = overlay.addLine({ mode: "scaled", x1: 0.111, y1: 0.49, x2: 0.117, y2: 0.5, color: "#ff7070" });
const _ln1159 = overlay.addLine({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.128, y2: 0.5, color: "#ff7070" });
const _ln1160 = overlay.addLine({ mode: "scaled", x1: 0.128, y1: 0.5, x2: 0.133, y2: 0.5, color: "#ff7070" });
const _ln1161 = overlay.addLine({ mode: "scaled", x1: 0.133, y1: 0.5, x2: 0.139, y2: 0.5, color: "#ff7070" });
const _ln1162 = overlay.addLine({ mode: "scaled", x1: 0.139, y1: 0.5, x2: 0.15, y2: 0.5, color: "#ff7070" });
const _ln1163 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.156, y2: 0.49, color: "#ff7070" });
const _ln1164 = overlay.addLine({ mode: "scaled", x1: 0.156, y1: 0.49, x2: 0.158, y2: 0.486, color: "#ff7070" });
const _ln1165 = overlay.addLine({ mode: "scaled", x1: 0.158, y1: 0.486, x2: 0.161, y2: 0.481, color: "#ff7070" });
const _ln1166 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.481, x2: 0.167, y2: 0.471, color: "#ff7070" });
const _ln1167 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.161, y2: 0.462, color: "#ff7070" });
const _ln1168 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.462, x2: 0.158, y2: 0.457, color: "#ff7070" });
const _ln1169 = overlay.addLine({ mode: "scaled", x1: 0.158, y1: 0.457, x2: 0.156, y2: 0.452, color: "#ff7070" });
const _ln1170 = overlay.addLine({ mode: "scaled", x1: 0.156, y1: 0.452, x2: 0.15, y2: 0.442, color: "#ff7070" });
const _ln1171 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.442, x2: 0.161, y2: 0.442, color: "#ff7070" });
const _ln1172 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.442, x2: 0.167, y2: 0.442, color: "#ff7070" });
const _ln1173 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.442, x2: 0.172, y2: 0.442, color: "#ff7070" });
const _ln1174 = overlay.addLine({ mode: "scaled", x1: 0.172, y1: 0.442, x2: 0.183, y2: 0.442, color: "#ff7070" });
const _ln1175 = overlay.addLine({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.189, y2: 0.433, color: "#ff7070" });
const _ln1176 = overlay.addLine({ mode: "scaled", x1: 0.189, y1: 0.433, x2: 0.192, y2: 0.428, color: "#ff7070" });
const _ln1177 = overlay.addLine({ mode: "scaled", x1: 0.192, y1: 0.428, x2: 0.194, y2: 0.423, color: "#ff7070" });
const _ln1178 = overlay.addLine({ mode: "scaled", x1: 0.194, y1: 0.423, x2: 0.2, y2: 0.413, color: "#ff7070" });
const _ln1179 = overlay.addLine({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.206, y2: 0.423, color: "#ff7070" });
const _ln1180 = overlay.addLine({ mode: "scaled", x1: 0.206, y1: 0.423, x2: 0.208, y2: 0.428, color: "#ff7070" });
const _ln1181 = overlay.addLine({ mode: "scaled", x1: 0.208, y1: 0.428, x2: 0.211, y2: 0.433, color: "#ff7070" });
const _ln1182 = overlay.addLine({ mode: "scaled", x1: 0.211, y1: 0.433, x2: 0.217, y2: 0.442, color: "#ff7070" });
const _ln1183 = overlay.addLine({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.228, y2: 0.442, color: "#ff7070" });
const _ln1184 = overlay.addLine({ mode: "scaled", x1: 0.228, y1: 0.442, x2: 0.233, y2: 0.442, color: "#ff7070" });
const _ln1185 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.442, x2: 0.239, y2: 0.442, color: "#ff7070" });
const _ln1186 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.442, x2: 0.25, y2: 0.442, color: "#ff7070" });
const _ln1187 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.442, x2: 0.244, y2: 0.452, color: "#ff7070" });
const _ln1188 = overlay.addLine({ mode: "scaled", x1: 0.244, y1: 0.452, x2: 0.242, y2: 0.457, color: "#ff7070" });
const _ln1189 = overlay.addLine({ mode: "scaled", x1: 0.242, y1: 0.457, x2: 0.239, y2: 0.462, color: "#ff7070" });
const _ln1190 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.462, x2: 0.233, y2: 0.471, color: "#ff7070" });
const _ln1191 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.239, y2: 0.481, color: "#ff7070" });
const _ln1192 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.481, x2: 0.242, y2: 0.486, color: "#ff7070" });
const _ln1193 = overlay.addLine({ mode: "scaled", x1: 0.242, y1: 0.486, x2: 0.244, y2: 0.49, color: "#ff7070" });
const _ln1194 = overlay.addLine({ mode: "scaled", x1: 0.244, y1: 0.49, x2: 0.25, y2: 0.5, color: "#ff7070" });
const _ln1195 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.261, y2: 0.5, color: "#ff7070" });
const _ln1196 = overlay.addLine({ mode: "scaled", x1: 0.261, y1: 0.5, x2: 0.267, y2: 0.5, color: "#ff7070" });
const _ln1197 = overlay.addLine({ mode: "scaled", x1: 0.267, y1: 0.5, x2: 0.272, y2: 0.5, color: "#ff7070" });
const _ln1198 = overlay.addLine({ mode: "scaled", x1: 0.272, y1: 0.5, x2: 0.283, y2: 0.5, color: "#ff7070" });
const _ln1199 = overlay.addLine({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.289, y2: 0.49, color: "#ff7070" });
const _ln1200 = overlay.addLine({ mode: "scaled", x1: 0.289, y1: 0.49, x2: 0.292, y2: 0.486, color: "#ff7070" });
const _ln1201 = overlay.addLine({ mode: "scaled", x1: 0.292, y1: 0.486, x2: 0.294, y2: 0.481, color: "#ff7070" });
const _ln1202 = overlay.addLine({ mode: "scaled", x1: 0.294, y1: 0.481, x2: 0.3, y2: 0.471, color: "#ff7070" });
const _ln1203 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.471, x2: 0.306, y2: 0.481, color: "#ff7070" });
const _ln1204 = overlay.addLine({ mode: "scaled", x1: 0.306, y1: 0.481, x2: 0.308, y2: 0.486, color: "#ff7070" });
const _ln1205 = overlay.addLine({ mode: "scaled", x1: 0.308, y1: 0.486, x2: 0.311, y2: 0.49, color: "#ff7070" });
const _ln1206 = overlay.addLine({ mode: "scaled", x1: 0.311, y1: 0.49, x2: 0.317, y2: 0.5, color: "#ff7070" });
const _ln1207 = overlay.addLine({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.328, y2: 0.5, color: "#ff7070" });
const _ln1208 = overlay.addLine({ mode: "scaled", x1: 0.328, y1: 0.5, x2: 0.333, y2: 0.5, color: "#ff7070" });
const _ln1209 = overlay.addLine({ mode: "scaled", x1: 0.333, y1: 0.5, x2: 0.339, y2: 0.5, color: "#ff7070" });
const _ln1210 = overlay.addLine({ mode: "scaled", x1: 0.339, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ff7070" });
const _ln1211 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.356, y2: 0.49, color: "#ff7070" });
const _ln1212 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.49, x2: 0.358, y2: 0.486, color: "#ff7070" });
const _ln1213 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.486, x2: 0.361, y2: 0.481, color: "#ff7070" });
const _ln1214 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.481, x2: 0.367, y2: 0.471, color: "#ff7070" });
const _ln1215 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.361, y2: 0.462, color: "#ff7070" });
const _ln1216 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.462, x2: 0.358, y2: 0.457, color: "#ff7070" });
const _ln1217 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.457, x2: 0.356, y2: 0.452, color: "#ff7070" });
const _ln1218 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.452, x2: 0.35, y2: 0.442, color: "#ff7070" });
const _ln1219 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.442, x2: 0.361, y2: 0.442, color: "#ff7070" });
const _ln1220 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.442, x2: 0.367, y2: 0.442, color: "#ff7070" });
const _ln1221 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.442, x2: 0.372, y2: 0.442, color: "#ff7070" });
const _ln1222 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.442, x2: 0.383, y2: 0.442, color: "#ff7070" });
const _ln1223 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.389, y2: 0.433, color: "#ff7070" });
const _ln1224 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.433, x2: 0.392, y2: 0.428, color: "#ff7070" });
const _ln1225 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.428, x2: 0.394, y2: 0.423, color: "#ff7070" });
const _ln1226 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.423, x2: 0.4, y2: 0.413, color: "#ff7070" });
const _ln1227 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.394, y2: 0.404, color: "#ff7070" });
const _ln1228 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.404, x2: 0.392, y2: 0.399, color: "#ff7070" });
const _ln1229 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.399, x2: 0.389, y2: 0.394, color: "#ff7070" });
const _ln1230 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.394, x2: 0.383, y2: 0.385, color: "#ff7070" });
const _ln1231 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.372, y2: 0.385, color: "#ff7070" });
const _ln1232 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.385, x2: 0.367, y2: 0.385, color: "#ff7070" });
const _ln1233 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.385, x2: 0.361, y2: 0.385, color: "#ff7070" });
const _ln1234 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.385, x2: 0.35, y2: 0.385, color: "#ff7070" });
const _ln1235 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.385, x2: 0.356, y2: 0.375, color: "#ff7070" });
const _ln1236 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.375, x2: 0.358, y2: 0.37, color: "#ff7070" });
const _ln1237 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.37, x2: 0.361, y2: 0.365, color: "#ff7070" });
const _ln1238 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.365, x2: 0.367, y2: 0.356, color: "#ff7070" });
const _ln1239 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.361, y2: 0.346, color: "#ff7070" });
const _ln1240 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.346, x2: 0.358, y2: 0.341, color: "#ff7070" });
const _ln1241 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.341, x2: 0.356, y2: 0.336, color: "#ff7070" });
const _ln1242 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.336, x2: 0.35, y2: 0.327, color: "#ff7070" });
const _ln1243 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.361, y2: 0.327, color: "#ff7070" });
const _ln1244 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.327, x2: 0.367, y2: 0.327, color: "#ff7070" });
const _ln1245 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.327, x2: 0.372, y2: 0.327, color: "#ff7070" });
const _ln1246 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.327, x2: 0.383, y2: 0.327, color: "#ff7070" });
const _ln1247 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.389, y2: 0.317, color: "#ff7070" });
const _ln1248 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.317, x2: 0.392, y2: 0.312, color: "#ff7070" });
const _ln1249 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.312, x2: 0.394, y2: 0.308, color: "#ff7070" });
const _ln1250 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.308, x2: 0.4, y2: 0.298, color: "#ff7070" });
const _ln1251 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.298, x2: 0.406, y2: 0.308, color: "#ff7070" });
const _ln1252 = overlay.addLine({ mode: "scaled", x1: 0.406, y1: 0.308, x2: 0.408, y2: 0.312, color: "#ff7070" });
const _ln1253 = overlay.addLine({ mode: "scaled", x1: 0.408, y1: 0.312, x2: 0.411, y2: 0.317, color: "#ff7070" });
const _ln1254 = overlay.addLine({ mode: "scaled", x1: 0.411, y1: 0.317, x2: 0.417, y2: 0.327, color: "#ff7070" });
const _ln1255 = overlay.addLine({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.428, y2: 0.327, color: "#ff7070" });
const _ln1256 = overlay.addLine({ mode: "scaled", x1: 0.428, y1: 0.327, x2: 0.433, y2: 0.327, color: "#ff7070" });
const _ln1257 = overlay.addLine({ mode: "scaled", x1: 0.433, y1: 0.327, x2: 0.439, y2: 0.327, color: "#ff7070" });
const _ln1258 = overlay.addLine({ mode: "scaled", x1: 0.439, y1: 0.327, x2: 0.45, y2: 0.327, color: "#ff7070" });
const _ln1259 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.456, y2: 0.317, color: "#ff7070" });
const _ln1260 = overlay.addLine({ mode: "scaled", x1: 0.456, y1: 0.317, x2: 0.458, y2: 0.312, color: "#ff7070" });
const _ln1261 = overlay.addLine({ mode: "scaled", x1: 0.458, y1: 0.312, x2: 0.461, y2: 0.308, color: "#ff7070" });
const _ln1262 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.308, x2: 0.467, y2: 0.298, color: "#ff7070" });
const _ln1263 = overlay.addLine({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.461, y2: 0.288, color: "#ff7070" });
const _ln1264 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.288, x2: 0.458, y2: 0.283, color: "#ff7070" });
const _ln1265 = overlay.addLine({ mode: "scaled", x1: 0.458, y1: 0.283, x2: 0.456, y2: 0.279, color: "#ff7070" });
const _ln1266 = overlay.addLine({ mode: "scaled", x1: 0.456, y1: 0.279, x2: 0.45, y2: 0.269, color: "#ff7070" });
const _ln1267 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.269, x2: 0.461, y2: 0.269, color: "#ff7070" });
const _ln1268 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.269, x2: 0.467, y2: 0.269, color: "#ff7070" });
const _ln1269 = overlay.addLine({ mode: "scaled", x1: 0.467, y1: 0.269, x2: 0.472, y2: 0.269, color: "#ff7070" });
const _ln1270 = overlay.addLine({ mode: "scaled", x1: 0.472, y1: 0.269, x2: 0.483, y2: 0.269, color: "#ff7070" });
const _ln1271 = overlay.addLine({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.489, y2: 0.259, color: "#ff7070" });
const _ln1272 = overlay.addLine({ mode: "scaled", x1: 0.489, y1: 0.259, x2: 0.492, y2: 0.255, color: "#ff7070" });
const _ln1273 = overlay.addLine({ mode: "scaled", x1: 0.492, y1: 0.255, x2: 0.494, y2: 0.25, color: "#ff7070" });
const _ln1274 = overlay.addLine({ mode: "scaled", x1: 0.494, y1: 0.25, x2: 0.5, y2: 0.24, color: "#ff7070" });
const _ln1275 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.506, y2: 0.25, color: "#ff7070" });
const _ln1276 = overlay.addLine({ mode: "scaled", x1: 0.506, y1: 0.25, x2: 0.508, y2: 0.255, color: "#ff7070" });
const _ln1277 = overlay.addLine({ mode: "scaled", x1: 0.508, y1: 0.255, x2: 0.511, y2: 0.259, color: "#ff7070" });
const _ln1278 = overlay.addLine({ mode: "scaled", x1: 0.511, y1: 0.259, x2: 0.517, y2: 0.269, color: "#ff7070" });
const _ln1279 = overlay.addLine({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.528, y2: 0.269, color: "#ff7070" });
const _ln1280 = overlay.addLine({ mode: "scaled", x1: 0.528, y1: 0.269, x2: 0.533, y2: 0.269, color: "#ff7070" });
const _ln1281 = overlay.addLine({ mode: "scaled", x1: 0.533, y1: 0.269, x2: 0.539, y2: 0.269, color: "#ff7070" });
const _ln1282 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.269, x2: 0.55, y2: 0.269, color: "#ff7070" });
const _ln1283 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.269, x2: 0.544, y2: 0.279, color: "#ff7070" });
const _ln1284 = overlay.addLine({ mode: "scaled", x1: 0.544, y1: 0.279, x2: 0.542, y2: 0.283, color: "#ff7070" });
const _ln1285 = overlay.addLine({ mode: "scaled", x1: 0.542, y1: 0.283, x2: 0.539, y2: 0.288, color: "#ff7070" });
const _ln1286 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.288, x2: 0.533, y2: 0.298, color: "#ff7070" });
const _ln1287 = overlay.addLine({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.539, y2: 0.308, color: "#ff7070" });
const _ln1288 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.308, x2: 0.542, y2: 0.312, color: "#ff7070" });
const _ln1289 = overlay.addLine({ mode: "scaled", x1: 0.542, y1: 0.312, x2: 0.544, y2: 0.317, color: "#ff7070" });
const _ln1290 = overlay.addLine({ mode: "scaled", x1: 0.544, y1: 0.317, x2: 0.55, y2: 0.327, color: "#ff7070" });
const _ln1291 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.561, y2: 0.327, color: "#ff7070" });
const _ln1292 = overlay.addLine({ mode: "scaled", x1: 0.561, y1: 0.327, x2: 0.567, y2: 0.327, color: "#ff7070" });
const _ln1293 = overlay.addLine({ mode: "scaled", x1: 0.567, y1: 0.327, x2: 0.572, y2: 0.327, color: "#ff7070" });
const _ln1294 = overlay.addLine({ mode: "scaled", x1: 0.572, y1: 0.327, x2: 0.583, y2: 0.327, color: "#ff7070" });
const _ln1295 = overlay.addLine({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.589, y2: 0.317, color: "#ff7070" });
const _ln1296 = overlay.addLine({ mode: "scaled", x1: 0.589, y1: 0.317, x2: 0.592, y2: 0.312, color: "#ff7070" });
const _ln1297 = overlay.addLine({ mode: "scaled", x1: 0.592, y1: 0.312, x2: 0.594, y2: 0.308, color: "#ff7070" });
const _ln1298 = overlay.addLine({ mode: "scaled", x1: 0.594, y1: 0.308, x2: 0.6, y2: 0.298, color: "#ff7070" });
const _ln1299 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.298, x2: 0.606, y2: 0.308, color: "#ff7070" });
const _ln1300 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.308, x2: 0.608, y2: 0.312, color: "#ff7070" });
const _ln1301 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.312, x2: 0.611, y2: 0.317, color: "#ff7070" });
const _ln1302 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.317, x2: 0.617, y2: 0.327, color: "#ff7070" });
const _ln1303 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.628, y2: 0.327, color: "#ff7070" });
const _ln1304 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.327, x2: 0.633, y2: 0.327, color: "#ff7070" });
const _ln1305 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.327, x2: 0.639, y2: 0.327, color: "#ff7070" });
const _ln1306 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.327, x2: 0.65, y2: 0.327, color: "#ff7070" });
const _ln1307 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.644, y2: 0.336, color: "#ff7070" });
const _ln1308 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.336, x2: 0.642, y2: 0.341, color: "#ff7070" });
const _ln1309 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.341, x2: 0.639, y2: 0.346, color: "#ff7070" });
const _ln1310 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.346, x2: 0.633, y2: 0.356, color: "#ff7070" });
const _ln1311 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.639, y2: 0.365, color: "#ff7070" });
const _ln1312 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.365, x2: 0.642, y2: 0.37, color: "#ff7070" });
const _ln1313 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.37, x2: 0.644, y2: 0.375, color: "#ff7070" });
const _ln1314 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.375, x2: 0.65, y2: 0.385, color: "#ff7070" });
const _ln1315 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.385, x2: 0.639, y2: 0.385, color: "#ff7070" });
const _ln1316 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.385, x2: 0.633, y2: 0.385, color: "#ff7070" });
const _ln1317 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.385, x2: 0.628, y2: 0.385, color: "#ff7070" });
const _ln1318 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.385, x2: 0.617, y2: 0.385, color: "#ff7070" });
const _ln1319 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.611, y2: 0.394, color: "#ff7070" });
const _ln1320 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.394, x2: 0.608, y2: 0.399, color: "#ff7070" });
const _ln1321 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.399, x2: 0.606, y2: 0.404, color: "#ff7070" });
const _ln1322 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.404, x2: 0.6, y2: 0.413, color: "#ff7070" });
const _ln1323 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.606, y2: 0.423, color: "#ff7070" });
const _ln1324 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.423, x2: 0.608, y2: 0.428, color: "#ff7070" });
const _ln1325 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.428, x2: 0.611, y2: 0.433, color: "#ff7070" });
const _ln1326 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.433, x2: 0.617, y2: 0.442, color: "#ff7070" });
const _ln1327 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.628, y2: 0.442, color: "#ff7070" });
const _ln1328 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.442, x2: 0.633, y2: 0.442, color: "#ff7070" });
const _ln1329 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.442, x2: 0.639, y2: 0.442, color: "#ff7070" });
const _ln1330 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.442, x2: 0.65, y2: 0.442, color: "#ff7070" });
const _ln1331 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.442, x2: 0.644, y2: 0.452, color: "#ff7070" });
const _ln1332 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.452, x2: 0.642, y2: 0.457, color: "#ff7070" });
const _ln1333 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.457, x2: 0.639, y2: 0.462, color: "#ff7070" });
const _ln1334 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.462, x2: 0.633, y2: 0.471, color: "#ff7070" });
const _ln1335 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.639, y2: 0.481, color: "#ff7070" });
const _ln1336 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.481, x2: 0.642, y2: 0.486, color: "#ff7070" });
const _ln1337 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.486, x2: 0.644, y2: 0.49, color: "#ff7070" });
const _ln1338 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.49, x2: 0.65, y2: 0.5, color: "#ff7070" });
const _ln1339 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.661, y2: 0.5, color: "#ff7070" });
const _ln1340 = overlay.addLine({ mode: "scaled", x1: 0.661, y1: 0.5, x2: 0.667, y2: 0.5, color: "#ff7070" });
const _ln1341 = overlay.addLine({ mode: "scaled", x1: 0.667, y1: 0.5, x2: 0.672, y2: 0.5, color: "#ff7070" });
const _ln1342 = overlay.addLine({ mode: "scaled", x1: 0.672, y1: 0.5, x2: 0.683, y2: 0.5, color: "#ff7070" });
const _ln1343 = overlay.addLine({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.689, y2: 0.49, color: "#ff7070" });
const _ln1344 = overlay.addLine({ mode: "scaled", x1: 0.689, y1: 0.49, x2: 0.692, y2: 0.486, color: "#ff7070" });
const _ln1345 = overlay.addLine({ mode: "scaled", x1: 0.692, y1: 0.486, x2: 0.694, y2: 0.481, color: "#ff7070" });
const _ln1346 = overlay.addLine({ mode: "scaled", x1: 0.694, y1: 0.481, x2: 0.7, y2: 0.471, color: "#ff7070" });
const _ln1347 = overlay.addLine({ mode: "scaled", x1: 0.7, y1: 0.471, x2: 0.706, y2: 0.481, color: "#ff7070" });
const _ln1348 = overlay.addLine({ mode: "scaled", x1: 0.706, y1: 0.481, x2: 0.708, y2: 0.486, color: "#ff7070" });
const _ln1349 = overlay.addLine({ mode: "scaled", x1: 0.708, y1: 0.486, x2: 0.711, y2: 0.49, color: "#ff7070" });
const _ln1350 = overlay.addLine({ mode: "scaled", x1: 0.711, y1: 0.49, x2: 0.717, y2: 0.5, color: "#ff7070" });
const _ln1351 = overlay.addLine({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.728, y2: 0.5, color: "#ff7070" });
const _ln1352 = overlay.addLine({ mode: "scaled", x1: 0.728, y1: 0.5, x2: 0.733, y2: 0.5, color: "#ff7070" });
const _ln1353 = overlay.addLine({ mode: "scaled", x1: 0.733, y1: 0.5, x2: 0.739, y2: 0.5, color: "#ff7070" });
const _ln1354 = overlay.addLine({ mode: "scaled", x1: 0.739, y1: 0.5, x2: 0.75, y2: 0.5, color: "#ff7070" });
const _ln1355 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.756, y2: 0.49, color: "#ff7070" });
const _ln1356 = overlay.addLine({ mode: "scaled", x1: 0.756, y1: 0.49, x2: 0.758, y2: 0.486, color: "#ff7070" });
const _ln1357 = overlay.addLine({ mode: "scaled", x1: 0.758, y1: 0.486, x2: 0.761, y2: 0.481, color: "#ff7070" });
const _ln1358 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.481, x2: 0.767, y2: 0.471, color: "#ff7070" });
const _ln1359 = overlay.addLine({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.761, y2: 0.462, color: "#ff7070" });
const _ln1360 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.462, x2: 0.758, y2: 0.457, color: "#ff7070" });
const _ln1361 = overlay.addLine({ mode: "scaled", x1: 0.758, y1: 0.457, x2: 0.756, y2: 0.452, color: "#ff7070" });
const _ln1362 = overlay.addLine({ mode: "scaled", x1: 0.756, y1: 0.452, x2: 0.75, y2: 0.442, color: "#ff7070" });
const _ln1363 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.442, x2: 0.761, y2: 0.442, color: "#ff7070" });
const _ln1364 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.442, x2: 0.767, y2: 0.442, color: "#ff7070" });
const _ln1365 = overlay.addLine({ mode: "scaled", x1: 0.767, y1: 0.442, x2: 0.772, y2: 0.442, color: "#ff7070" });
const _ln1366 = overlay.addLine({ mode: "scaled", x1: 0.772, y1: 0.442, x2: 0.783, y2: 0.442, color: "#ff7070" });
const _ln1367 = overlay.addLine({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.789, y2: 0.433, color: "#ff7070" });
const _ln1368 = overlay.addLine({ mode: "scaled", x1: 0.789, y1: 0.433, x2: 0.792, y2: 0.428, color: "#ff7070" });
const _ln1369 = overlay.addLine({ mode: "scaled", x1: 0.792, y1: 0.428, x2: 0.794, y2: 0.423, color: "#ff7070" });
const _ln1370 = overlay.addLine({ mode: "scaled", x1: 0.794, y1: 0.423, x2: 0.8, y2: 0.413, color: "#ff7070" });
const _ln1371 = overlay.addLine({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.806, y2: 0.423, color: "#ff7070" });
const _ln1372 = overlay.addLine({ mode: "scaled", x1: 0.806, y1: 0.423, x2: 0.808, y2: 0.428, color: "#ff7070" });
const _ln1373 = overlay.addLine({ mode: "scaled", x1: 0.808, y1: 0.428, x2: 0.811, y2: 0.433, color: "#ff7070" });
const _ln1374 = overlay.addLine({ mode: "scaled", x1: 0.811, y1: 0.433, x2: 0.817, y2: 0.442, color: "#ff7070" });
const _ln1375 = overlay.addLine({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.828, y2: 0.442, color: "#ff7070" });
const _ln1376 = overlay.addLine({ mode: "scaled", x1: 0.828, y1: 0.442, x2: 0.833, y2: 0.442, color: "#ff7070" });
const _ln1377 = overlay.addLine({ mode: "scaled", x1: 0.833, y1: 0.442, x2: 0.839, y2: 0.442, color: "#ff7070" });
const _ln1378 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.442, x2: 0.85, y2: 0.442, color: "#ff7070" });
const _ln1379 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.442, x2: 0.844, y2: 0.452, color: "#ff7070" });
const _ln1380 = overlay.addLine({ mode: "scaled", x1: 0.844, y1: 0.452, x2: 0.842, y2: 0.457, color: "#ff7070" });
const _ln1381 = overlay.addLine({ mode: "scaled", x1: 0.842, y1: 0.457, x2: 0.839, y2: 0.462, color: "#ff7070" });
const _ln1382 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.462, x2: 0.833, y2: 0.471, color: "#ff7070" });
const _ln1383 = overlay.addLine({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.839, y2: 0.481, color: "#ff7070" });
const _ln1384 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.481, x2: 0.842, y2: 0.486, color: "#ff7070" });
const _ln1385 = overlay.addLine({ mode: "scaled", x1: 0.842, y1: 0.486, x2: 0.844, y2: 0.49, color: "#ff7070" });
const _ln1386 = overlay.addLine({ mode: "scaled", x1: 0.844, y1: 0.49, x2: 0.85, y2: 0.5, color: "#ff7070" });
const _ln1387 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.861, y2: 0.5, color: "#ff7070" });
const _ln1388 = overlay.addLine({ mode: "scaled", x1: 0.861, y1: 0.5, x2: 0.867, y2: 0.5, color: "#ff7070" });
const _ln1389 = overlay.addLine({ mode: "scaled", x1: 0.867, y1: 0.5, x2: 0.872, y2: 0.5, color: "#ff7070" });
const _ln1390 = overlay.addLine({ mode: "scaled", x1: 0.872, y1: 0.5, x2: 0.883, y2: 0.5, color: "#ff7070" });
const _ln1391 = overlay.addLine({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.889, y2: 0.49, color: "#ff7070" });
const _ln1392 = overlay.addLine({ mode: "scaled", x1: 0.889, y1: 0.49, x2: 0.892, y2: 0.486, color: "#ff7070" });
const _ln1393 = overlay.addLine({ mode: "scaled", x1: 0.892, y1: 0.486, x2: 0.894, y2: 0.481, color: "#ff7070" });
const _ln1394 = overlay.addLine({ mode: "scaled", x1: 0.894, y1: 0.481, x2: 0.9, y2: 0.471, color: "#ff7070" });
const _ln1395 = overlay.addLine({ mode: "scaled", x1: 0.9, y1: 0.471, x2: 0.906, y2: 0.481, color: "#ff7070" });
const _ln1396 = overlay.addLine({ mode: "scaled", x1: 0.906, y1: 0.481, x2: 0.908, y2: 0.486, color: "#ff7070" });
const _ln1397 = overlay.addLine({ mode: "scaled", x1: 0.908, y1: 0.486, x2: 0.911, y2: 0.49, color: "#ff7070" });
const _ln1398 = overlay.addLine({ mode: "scaled", x1: 0.911, y1: 0.49, x2: 0.917, y2: 0.5, color: "#ff7070" });
const _ln1399 = overlay.addLine({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.928, y2: 0.5, color: "#ff7070" });
const _ln1400 = overlay.addLine({ mode: "scaled", x1: 0.928, y1: 0.5, x2: 0.933, y2: 0.5, color: "#ff7070" });
const _ln1401 = overlay.addLine({ mode: "scaled", x1: 0.933, y1: 0.5, x2: 0.939, y2: 0.5, color: "#ff7070" });
const _ln1402 = overlay.addLine({ mode: "scaled", x1: 0.939, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
await Promise.all([
  _ln1147.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.061, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1148.morphTo({ mode: "scaled", x1: 0.061, y1: 0.5, x2: 0.067, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1149.morphTo({ mode: "scaled", x1: 0.067, y1: 0.49, x2: 0.072, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1150.morphTo({ mode: "scaled", x1: 0.072, y1: 0.5, x2: 0.083, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1151.morphTo({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.089, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1152.morphTo({ mode: "scaled", x1: 0.089, y1: 0.49, x2: 0.083, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1153.morphTo({ mode: "scaled", x1: 0.083, y1: 0.481, x2: 0.094, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1154.morphTo({ mode: "scaled", x1: 0.094, y1: 0.481, x2: 0.1, y2: 0.471 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1155.morphTo({ mode: "scaled", x1: 0.1, y1: 0.471, x2: 0.106, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1156.morphTo({ mode: "scaled", x1: 0.106, y1: 0.481, x2: 0.117, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1157.morphTo({ mode: "scaled", x1: 0.117, y1: 0.481, x2: 0.111, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1158.morphTo({ mode: "scaled", x1: 0.111, y1: 0.49, x2: 0.117, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1159.morphTo({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.128, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1160.morphTo({ mode: "scaled", x1: 0.128, y1: 0.5, x2: 0.133, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1161.morphTo({ mode: "scaled", x1: 0.133, y1: 0.49, x2: 0.139, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1162.morphTo({ mode: "scaled", x1: 0.139, y1: 0.5, x2: 0.15, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1163.morphTo({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.156, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1164.morphTo({ mode: "scaled", x1: 0.156, y1: 0.49, x2: 0.15, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1165.morphTo({ mode: "scaled", x1: 0.15, y1: 0.481, x2: 0.161, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1166.morphTo({ mode: "scaled", x1: 0.161, y1: 0.481, x2: 0.167, y2: 0.471 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1167.morphTo({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.161, y2: 0.462 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1168.morphTo({ mode: "scaled", x1: 0.161, y1: 0.462, x2: 0.15, y2: 0.462 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1169.morphTo({ mode: "scaled", x1: 0.15, y1: 0.462, x2: 0.156, y2: 0.452 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1170.morphTo({ mode: "scaled", x1: 0.156, y1: 0.452, x2: 0.15, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1171.morphTo({ mode: "scaled", x1: 0.15, y1: 0.442, x2: 0.161, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1172.morphTo({ mode: "scaled", x1: 0.161, y1: 0.442, x2: 0.167, y2: 0.433 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1173.morphTo({ mode: "scaled", x1: 0.167, y1: 0.433, x2: 0.172, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1174.morphTo({ mode: "scaled", x1: 0.172, y1: 0.442, x2: 0.183, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1175.morphTo({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.189, y2: 0.433 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1176.morphTo({ mode: "scaled", x1: 0.189, y1: 0.433, x2: 0.183, y2: 0.423 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1177.morphTo({ mode: "scaled", x1: 0.183, y1: 0.423, x2: 0.194, y2: 0.423 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1178.morphTo({ mode: "scaled", x1: 0.194, y1: 0.423, x2: 0.2, y2: 0.413 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1179.morphTo({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.206, y2: 0.423 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1180.morphTo({ mode: "scaled", x1: 0.206, y1: 0.423, x2: 0.217, y2: 0.423 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1181.morphTo({ mode: "scaled", x1: 0.217, y1: 0.423, x2: 0.211, y2: 0.433 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1182.morphTo({ mode: "scaled", x1: 0.211, y1: 0.433, x2: 0.217, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1183.morphTo({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.228, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1184.morphTo({ mode: "scaled", x1: 0.228, y1: 0.442, x2: 0.233, y2: 0.433 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1185.morphTo({ mode: "scaled", x1: 0.233, y1: 0.433, x2: 0.239, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1186.morphTo({ mode: "scaled", x1: 0.239, y1: 0.442, x2: 0.25, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1187.morphTo({ mode: "scaled", x1: 0.25, y1: 0.442, x2: 0.244, y2: 0.452 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1188.morphTo({ mode: "scaled", x1: 0.244, y1: 0.452, x2: 0.25, y2: 0.462 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1189.morphTo({ mode: "scaled", x1: 0.25, y1: 0.462, x2: 0.239, y2: 0.462 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1190.morphTo({ mode: "scaled", x1: 0.239, y1: 0.462, x2: 0.233, y2: 0.471 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1191.morphTo({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.239, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1192.morphTo({ mode: "scaled", x1: 0.239, y1: 0.481, x2: 0.25, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1193.morphTo({ mode: "scaled", x1: 0.25, y1: 0.481, x2: 0.244, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1194.morphTo({ mode: "scaled", x1: 0.244, y1: 0.49, x2: 0.25, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1195.morphTo({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.261, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1196.morphTo({ mode: "scaled", x1: 0.261, y1: 0.5, x2: 0.267, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1197.morphTo({ mode: "scaled", x1: 0.267, y1: 0.49, x2: 0.272, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1198.morphTo({ mode: "scaled", x1: 0.272, y1: 0.5, x2: 0.283, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1199.morphTo({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.289, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1200.morphTo({ mode: "scaled", x1: 0.289, y1: 0.49, x2: 0.283, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1201.morphTo({ mode: "scaled", x1: 0.283, y1: 0.481, x2: 0.294, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1202.morphTo({ mode: "scaled", x1: 0.294, y1: 0.481, x2: 0.3, y2: 0.471 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1203.morphTo({ mode: "scaled", x1: 0.3, y1: 0.471, x2: 0.306, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1204.morphTo({ mode: "scaled", x1: 0.306, y1: 0.481, x2: 0.317, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1205.morphTo({ mode: "scaled", x1: 0.317, y1: 0.481, x2: 0.311, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1206.morphTo({ mode: "scaled", x1: 0.311, y1: 0.49, x2: 0.317, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1207.morphTo({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.328, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1208.morphTo({ mode: "scaled", x1: 0.328, y1: 0.5, x2: 0.333, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1209.morphTo({ mode: "scaled", x1: 0.333, y1: 0.49, x2: 0.339, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1210.morphTo({ mode: "scaled", x1: 0.339, y1: 0.5, x2: 0.35, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1211.morphTo({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.356, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1212.morphTo({ mode: "scaled", x1: 0.356, y1: 0.49, x2: 0.35, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1213.morphTo({ mode: "scaled", x1: 0.35, y1: 0.481, x2: 0.361, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1214.morphTo({ mode: "scaled", x1: 0.361, y1: 0.481, x2: 0.367, y2: 0.471 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1215.morphTo({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.361, y2: 0.462 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1216.morphTo({ mode: "scaled", x1: 0.361, y1: 0.462, x2: 0.35, y2: 0.462 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1217.morphTo({ mode: "scaled", x1: 0.35, y1: 0.462, x2: 0.356, y2: 0.452 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1218.morphTo({ mode: "scaled", x1: 0.356, y1: 0.452, x2: 0.35, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1219.morphTo({ mode: "scaled", x1: 0.35, y1: 0.442, x2: 0.361, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1220.morphTo({ mode: "scaled", x1: 0.361, y1: 0.442, x2: 0.367, y2: 0.433 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1221.morphTo({ mode: "scaled", x1: 0.367, y1: 0.433, x2: 0.372, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1222.morphTo({ mode: "scaled", x1: 0.372, y1: 0.442, x2: 0.383, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1223.morphTo({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.389, y2: 0.433 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1224.morphTo({ mode: "scaled", x1: 0.389, y1: 0.433, x2: 0.383, y2: 0.423 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1225.morphTo({ mode: "scaled", x1: 0.383, y1: 0.423, x2: 0.394, y2: 0.423 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1226.morphTo({ mode: "scaled", x1: 0.394, y1: 0.423, x2: 0.4, y2: 0.413 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1227.morphTo({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.394, y2: 0.404 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1228.morphTo({ mode: "scaled", x1: 0.394, y1: 0.404, x2: 0.383, y2: 0.404 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1229.morphTo({ mode: "scaled", x1: 0.383, y1: 0.404, x2: 0.389, y2: 0.394 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1230.morphTo({ mode: "scaled", x1: 0.389, y1: 0.394, x2: 0.383, y2: 0.385 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1231.morphTo({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.372, y2: 0.385 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1232.morphTo({ mode: "scaled", x1: 0.372, y1: 0.385, x2: 0.367, y2: 0.394 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1233.morphTo({ mode: "scaled", x1: 0.367, y1: 0.394, x2: 0.361, y2: 0.385 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1234.morphTo({ mode: "scaled", x1: 0.361, y1: 0.385, x2: 0.35, y2: 0.385 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1235.morphTo({ mode: "scaled", x1: 0.35, y1: 0.385, x2: 0.356, y2: 0.375 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1236.morphTo({ mode: "scaled", x1: 0.356, y1: 0.375, x2: 0.35, y2: 0.365 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1237.morphTo({ mode: "scaled", x1: 0.35, y1: 0.365, x2: 0.361, y2: 0.365 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1238.morphTo({ mode: "scaled", x1: 0.361, y1: 0.365, x2: 0.367, y2: 0.356 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1239.morphTo({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.361, y2: 0.346 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1240.morphTo({ mode: "scaled", x1: 0.361, y1: 0.346, x2: 0.35, y2: 0.346 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1241.morphTo({ mode: "scaled", x1: 0.35, y1: 0.346, x2: 0.356, y2: 0.336 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1242.morphTo({ mode: "scaled", x1: 0.356, y1: 0.336, x2: 0.35, y2: 0.327 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1243.morphTo({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.361, y2: 0.327 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1244.morphTo({ mode: "scaled", x1: 0.361, y1: 0.327, x2: 0.367, y2: 0.317 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1245.morphTo({ mode: "scaled", x1: 0.367, y1: 0.317, x2: 0.372, y2: 0.327 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1246.morphTo({ mode: "scaled", x1: 0.372, y1: 0.327, x2: 0.383, y2: 0.327 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1247.morphTo({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.389, y2: 0.317 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1248.morphTo({ mode: "scaled", x1: 0.389, y1: 0.317, x2: 0.383, y2: 0.308 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1249.morphTo({ mode: "scaled", x1: 0.383, y1: 0.308, x2: 0.394, y2: 0.308 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1250.morphTo({ mode: "scaled", x1: 0.394, y1: 0.308, x2: 0.4, y2: 0.298 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1251.morphTo({ mode: "scaled", x1: 0.4, y1: 0.298, x2: 0.406, y2: 0.308 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1252.morphTo({ mode: "scaled", x1: 0.406, y1: 0.308, x2: 0.417, y2: 0.308 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1253.morphTo({ mode: "scaled", x1: 0.417, y1: 0.308, x2: 0.411, y2: 0.317 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1254.morphTo({ mode: "scaled", x1: 0.411, y1: 0.317, x2: 0.417, y2: 0.327 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1255.morphTo({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.428, y2: 0.327 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1256.morphTo({ mode: "scaled", x1: 0.428, y1: 0.327, x2: 0.433, y2: 0.317 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1257.morphTo({ mode: "scaled", x1: 0.433, y1: 0.317, x2: 0.439, y2: 0.327 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1258.morphTo({ mode: "scaled", x1: 0.439, y1: 0.327, x2: 0.45, y2: 0.327 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1259.morphTo({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.456, y2: 0.317 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1260.morphTo({ mode: "scaled", x1: 0.456, y1: 0.317, x2: 0.45, y2: 0.308 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1261.morphTo({ mode: "scaled", x1: 0.45, y1: 0.308, x2: 0.461, y2: 0.308 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1262.morphTo({ mode: "scaled", x1: 0.461, y1: 0.308, x2: 0.467, y2: 0.298 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1263.morphTo({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.461, y2: 0.288 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1264.morphTo({ mode: "scaled", x1: 0.461, y1: 0.288, x2: 0.45, y2: 0.288 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1265.morphTo({ mode: "scaled", x1: 0.45, y1: 0.288, x2: 0.456, y2: 0.279 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1266.morphTo({ mode: "scaled", x1: 0.456, y1: 0.279, x2: 0.45, y2: 0.269 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1267.morphTo({ mode: "scaled", x1: 0.45, y1: 0.269, x2: 0.461, y2: 0.269 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1268.morphTo({ mode: "scaled", x1: 0.461, y1: 0.269, x2: 0.467, y2: 0.259 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1269.morphTo({ mode: "scaled", x1: 0.467, y1: 0.259, x2: 0.472, y2: 0.269 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1270.morphTo({ mode: "scaled", x1: 0.472, y1: 0.269, x2: 0.483, y2: 0.269 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1271.morphTo({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.489, y2: 0.259 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1272.morphTo({ mode: "scaled", x1: 0.489, y1: 0.259, x2: 0.483, y2: 0.25 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1273.morphTo({ mode: "scaled", x1: 0.483, y1: 0.25, x2: 0.494, y2: 0.25 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1274.morphTo({ mode: "scaled", x1: 0.494, y1: 0.25, x2: 0.5, y2: 0.24 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1275.morphTo({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.506, y2: 0.25 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1276.morphTo({ mode: "scaled", x1: 0.506, y1: 0.25, x2: 0.517, y2: 0.25 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1277.morphTo({ mode: "scaled", x1: 0.517, y1: 0.25, x2: 0.511, y2: 0.259 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1278.morphTo({ mode: "scaled", x1: 0.511, y1: 0.259, x2: 0.517, y2: 0.269 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1279.morphTo({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.528, y2: 0.269 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1280.morphTo({ mode: "scaled", x1: 0.528, y1: 0.269, x2: 0.533, y2: 0.259 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1281.morphTo({ mode: "scaled", x1: 0.533, y1: 0.259, x2: 0.539, y2: 0.269 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1282.morphTo({ mode: "scaled", x1: 0.539, y1: 0.269, x2: 0.55, y2: 0.269 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1283.morphTo({ mode: "scaled", x1: 0.55, y1: 0.269, x2: 0.544, y2: 0.279 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1284.morphTo({ mode: "scaled", x1: 0.544, y1: 0.279, x2: 0.55, y2: 0.288 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1285.morphTo({ mode: "scaled", x1: 0.55, y1: 0.288, x2: 0.539, y2: 0.288 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1286.morphTo({ mode: "scaled", x1: 0.539, y1: 0.288, x2: 0.533, y2: 0.298 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1287.morphTo({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.539, y2: 0.308 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1288.morphTo({ mode: "scaled", x1: 0.539, y1: 0.308, x2: 0.55, y2: 0.308 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1289.morphTo({ mode: "scaled", x1: 0.55, y1: 0.308, x2: 0.544, y2: 0.317 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1290.morphTo({ mode: "scaled", x1: 0.544, y1: 0.317, x2: 0.55, y2: 0.327 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1291.morphTo({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.561, y2: 0.327 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1292.morphTo({ mode: "scaled", x1: 0.561, y1: 0.327, x2: 0.567, y2: 0.317 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1293.morphTo({ mode: "scaled", x1: 0.567, y1: 0.317, x2: 0.572, y2: 0.327 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1294.morphTo({ mode: "scaled", x1: 0.572, y1: 0.327, x2: 0.583, y2: 0.327 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1295.morphTo({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.589, y2: 0.317 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1296.morphTo({ mode: "scaled", x1: 0.589, y1: 0.317, x2: 0.583, y2: 0.308 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1297.morphTo({ mode: "scaled", x1: 0.583, y1: 0.308, x2: 0.594, y2: 0.308 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1298.morphTo({ mode: "scaled", x1: 0.594, y1: 0.308, x2: 0.6, y2: 0.298 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1299.morphTo({ mode: "scaled", x1: 0.6, y1: 0.298, x2: 0.606, y2: 0.308 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1300.morphTo({ mode: "scaled", x1: 0.606, y1: 0.308, x2: 0.617, y2: 0.308 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1301.morphTo({ mode: "scaled", x1: 0.617, y1: 0.308, x2: 0.611, y2: 0.317 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1302.morphTo({ mode: "scaled", x1: 0.611, y1: 0.317, x2: 0.617, y2: 0.327 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1303.morphTo({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.628, y2: 0.327 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1304.morphTo({ mode: "scaled", x1: 0.628, y1: 0.327, x2: 0.633, y2: 0.317 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1305.morphTo({ mode: "scaled", x1: 0.633, y1: 0.317, x2: 0.639, y2: 0.327 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1306.morphTo({ mode: "scaled", x1: 0.639, y1: 0.327, x2: 0.65, y2: 0.327 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1307.morphTo({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.644, y2: 0.336 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1308.morphTo({ mode: "scaled", x1: 0.644, y1: 0.336, x2: 0.65, y2: 0.346 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1309.morphTo({ mode: "scaled", x1: 0.65, y1: 0.346, x2: 0.639, y2: 0.346 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1310.morphTo({ mode: "scaled", x1: 0.639, y1: 0.346, x2: 0.633, y2: 0.356 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1311.morphTo({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.639, y2: 0.365 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1312.morphTo({ mode: "scaled", x1: 0.639, y1: 0.365, x2: 0.65, y2: 0.365 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1313.morphTo({ mode: "scaled", x1: 0.65, y1: 0.365, x2: 0.644, y2: 0.375 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1314.morphTo({ mode: "scaled", x1: 0.644, y1: 0.375, x2: 0.65, y2: 0.385 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1315.morphTo({ mode: "scaled", x1: 0.65, y1: 0.385, x2: 0.639, y2: 0.385 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1316.morphTo({ mode: "scaled", x1: 0.639, y1: 0.385, x2: 0.633, y2: 0.394 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1317.morphTo({ mode: "scaled", x1: 0.633, y1: 0.394, x2: 0.628, y2: 0.385 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1318.morphTo({ mode: "scaled", x1: 0.628, y1: 0.385, x2: 0.617, y2: 0.385 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1319.morphTo({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.611, y2: 0.394 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1320.morphTo({ mode: "scaled", x1: 0.611, y1: 0.394, x2: 0.617, y2: 0.404 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1321.morphTo({ mode: "scaled", x1: 0.617, y1: 0.404, x2: 0.606, y2: 0.404 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1322.morphTo({ mode: "scaled", x1: 0.606, y1: 0.404, x2: 0.6, y2: 0.413 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1323.morphTo({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.606, y2: 0.423 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1324.morphTo({ mode: "scaled", x1: 0.606, y1: 0.423, x2: 0.617, y2: 0.423 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1325.morphTo({ mode: "scaled", x1: 0.617, y1: 0.423, x2: 0.611, y2: 0.433 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1326.morphTo({ mode: "scaled", x1: 0.611, y1: 0.433, x2: 0.617, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1327.morphTo({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.628, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1328.morphTo({ mode: "scaled", x1: 0.628, y1: 0.442, x2: 0.633, y2: 0.433 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1329.morphTo({ mode: "scaled", x1: 0.633, y1: 0.433, x2: 0.639, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1330.morphTo({ mode: "scaled", x1: 0.639, y1: 0.442, x2: 0.65, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1331.morphTo({ mode: "scaled", x1: 0.65, y1: 0.442, x2: 0.644, y2: 0.452 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1332.morphTo({ mode: "scaled", x1: 0.644, y1: 0.452, x2: 0.65, y2: 0.462 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1333.morphTo({ mode: "scaled", x1: 0.65, y1: 0.462, x2: 0.639, y2: 0.462 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1334.morphTo({ mode: "scaled", x1: 0.639, y1: 0.462, x2: 0.633, y2: 0.471 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1335.morphTo({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.639, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1336.morphTo({ mode: "scaled", x1: 0.639, y1: 0.481, x2: 0.65, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1337.morphTo({ mode: "scaled", x1: 0.65, y1: 0.481, x2: 0.644, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1338.morphTo({ mode: "scaled", x1: 0.644, y1: 0.49, x2: 0.65, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1339.morphTo({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.661, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1340.morphTo({ mode: "scaled", x1: 0.661, y1: 0.5, x2: 0.667, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1341.morphTo({ mode: "scaled", x1: 0.667, y1: 0.49, x2: 0.672, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1342.morphTo({ mode: "scaled", x1: 0.672, y1: 0.5, x2: 0.683, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1343.morphTo({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.689, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1344.morphTo({ mode: "scaled", x1: 0.689, y1: 0.49, x2: 0.683, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1345.morphTo({ mode: "scaled", x1: 0.683, y1: 0.481, x2: 0.694, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1346.morphTo({ mode: "scaled", x1: 0.694, y1: 0.481, x2: 0.7, y2: 0.471 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1347.morphTo({ mode: "scaled", x1: 0.7, y1: 0.471, x2: 0.706, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1348.morphTo({ mode: "scaled", x1: 0.706, y1: 0.481, x2: 0.717, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1349.morphTo({ mode: "scaled", x1: 0.717, y1: 0.481, x2: 0.711, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1350.morphTo({ mode: "scaled", x1: 0.711, y1: 0.49, x2: 0.717, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1351.morphTo({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.728, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1352.morphTo({ mode: "scaled", x1: 0.728, y1: 0.5, x2: 0.733, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1353.morphTo({ mode: "scaled", x1: 0.733, y1: 0.49, x2: 0.739, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1354.morphTo({ mode: "scaled", x1: 0.739, y1: 0.5, x2: 0.75, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1355.morphTo({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.756, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1356.morphTo({ mode: "scaled", x1: 0.756, y1: 0.49, x2: 0.75, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1357.morphTo({ mode: "scaled", x1: 0.75, y1: 0.481, x2: 0.761, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1358.morphTo({ mode: "scaled", x1: 0.761, y1: 0.481, x2: 0.767, y2: 0.471 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1359.morphTo({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.761, y2: 0.462 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1360.morphTo({ mode: "scaled", x1: 0.761, y1: 0.462, x2: 0.75, y2: 0.462 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1361.morphTo({ mode: "scaled", x1: 0.75, y1: 0.462, x2: 0.756, y2: 0.452 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1362.morphTo({ mode: "scaled", x1: 0.756, y1: 0.452, x2: 0.75, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1363.morphTo({ mode: "scaled", x1: 0.75, y1: 0.442, x2: 0.761, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1364.morphTo({ mode: "scaled", x1: 0.761, y1: 0.442, x2: 0.767, y2: 0.433 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1365.morphTo({ mode: "scaled", x1: 0.767, y1: 0.433, x2: 0.772, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1366.morphTo({ mode: "scaled", x1: 0.772, y1: 0.442, x2: 0.783, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1367.morphTo({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.789, y2: 0.433 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1368.morphTo({ mode: "scaled", x1: 0.789, y1: 0.433, x2: 0.783, y2: 0.423 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1369.morphTo({ mode: "scaled", x1: 0.783, y1: 0.423, x2: 0.794, y2: 0.423 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1370.morphTo({ mode: "scaled", x1: 0.794, y1: 0.423, x2: 0.8, y2: 0.413 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1371.morphTo({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.806, y2: 0.423 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1372.morphTo({ mode: "scaled", x1: 0.806, y1: 0.423, x2: 0.817, y2: 0.423 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1373.morphTo({ mode: "scaled", x1: 0.817, y1: 0.423, x2: 0.811, y2: 0.433 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1374.morphTo({ mode: "scaled", x1: 0.811, y1: 0.433, x2: 0.817, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1375.morphTo({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.828, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1376.morphTo({ mode: "scaled", x1: 0.828, y1: 0.442, x2: 0.833, y2: 0.433 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1377.morphTo({ mode: "scaled", x1: 0.833, y1: 0.433, x2: 0.839, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1378.morphTo({ mode: "scaled", x1: 0.839, y1: 0.442, x2: 0.85, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1379.morphTo({ mode: "scaled", x1: 0.85, y1: 0.442, x2: 0.844, y2: 0.452 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1380.morphTo({ mode: "scaled", x1: 0.844, y1: 0.452, x2: 0.85, y2: 0.462 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1381.morphTo({ mode: "scaled", x1: 0.85, y1: 0.462, x2: 0.839, y2: 0.462 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1382.morphTo({ mode: "scaled", x1: 0.839, y1: 0.462, x2: 0.833, y2: 0.471 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1383.morphTo({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.839, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1384.morphTo({ mode: "scaled", x1: 0.839, y1: 0.481, x2: 0.85, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1385.morphTo({ mode: "scaled", x1: 0.85, y1: 0.481, x2: 0.844, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1386.morphTo({ mode: "scaled", x1: 0.844, y1: 0.49, x2: 0.85, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1387.morphTo({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.861, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1388.morphTo({ mode: "scaled", x1: 0.861, y1: 0.5, x2: 0.867, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1389.morphTo({ mode: "scaled", x1: 0.867, y1: 0.49, x2: 0.872, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1390.morphTo({ mode: "scaled", x1: 0.872, y1: 0.5, x2: 0.883, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1391.morphTo({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.889, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1392.morphTo({ mode: "scaled", x1: 0.889, y1: 0.49, x2: 0.883, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1393.morphTo({ mode: "scaled", x1: 0.883, y1: 0.481, x2: 0.894, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1394.morphTo({ mode: "scaled", x1: 0.894, y1: 0.481, x2: 0.9, y2: 0.471 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1395.morphTo({ mode: "scaled", x1: 0.9, y1: 0.471, x2: 0.906, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1396.morphTo({ mode: "scaled", x1: 0.906, y1: 0.481, x2: 0.917, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1397.morphTo({ mode: "scaled", x1: 0.917, y1: 0.481, x2: 0.911, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1398.morphTo({ mode: "scaled", x1: 0.911, y1: 0.49, x2: 0.917, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1399.morphTo({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.928, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1400.morphTo({ mode: "scaled", x1: 0.928, y1: 0.5, x2: 0.933, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1401.morphTo({ mode: "scaled", x1: 0.933, y1: 0.49, x2: 0.939, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1402.morphTo({ mode: "scaled", x1: 0.939, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
]);
overlay.setSubtitle("Because of the self similarity created\nby the infinite repeating\nof this metamorphosis,", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle("each of these parts will\nbecome an exact copy of the original\nfractal.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
const _ln1403 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.061, y2: 0.5, color: "#f5f7fc" });
const _ln1404 = overlay.addLine({ mode: "scaled", x1: 0.061, y1: 0.5, x2: 0.067, y2: 0.49, color: "#f5f7fc" });
const _ln1405 = overlay.addLine({ mode: "scaled", x1: 0.067, y1: 0.49, x2: 0.072, y2: 0.5, color: "#f5f7fc" });
const _ln1406 = overlay.addLine({ mode: "scaled", x1: 0.072, y1: 0.5, x2: 0.083, y2: 0.5, color: "#f5f7fc" });
const _ln1407 = overlay.addLine({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.089, y2: 0.49, color: "#f5f7fc" });
const _ln1408 = overlay.addLine({ mode: "scaled", x1: 0.089, y1: 0.49, x2: 0.083, y2: 0.481, color: "#f5f7fc" });
const _ln1409 = overlay.addLine({ mode: "scaled", x1: 0.083, y1: 0.481, x2: 0.094, y2: 0.481, color: "#f5f7fc" });
const _ln1410 = overlay.addLine({ mode: "scaled", x1: 0.094, y1: 0.481, x2: 0.1, y2: 0.471, color: "#f5f7fc" });
const _ln1411 = overlay.addLine({ mode: "scaled", x1: 0.1, y1: 0.471, x2: 0.106, y2: 0.481, color: "#f5f7fc" });
const _ln1412 = overlay.addLine({ mode: "scaled", x1: 0.106, y1: 0.481, x2: 0.117, y2: 0.481, color: "#f5f7fc" });
const _ln1413 = overlay.addLine({ mode: "scaled", x1: 0.117, y1: 0.481, x2: 0.111, y2: 0.49, color: "#f5f7fc" });
const _ln1414 = overlay.addLine({ mode: "scaled", x1: 0.111, y1: 0.49, x2: 0.117, y2: 0.5, color: "#f5f7fc" });
const _ln1415 = overlay.addLine({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.128, y2: 0.5, color: "#f5f7fc" });
const _ln1416 = overlay.addLine({ mode: "scaled", x1: 0.128, y1: 0.5, x2: 0.133, y2: 0.49, color: "#f5f7fc" });
const _ln1417 = overlay.addLine({ mode: "scaled", x1: 0.133, y1: 0.49, x2: 0.139, y2: 0.5, color: "#f5f7fc" });
const _ln1418 = overlay.addLine({ mode: "scaled", x1: 0.139, y1: 0.5, x2: 0.15, y2: 0.5, color: "#f5f7fc" });
const _ln1419 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.156, y2: 0.49, color: "#f5f7fc" });
const _ln1420 = overlay.addLine({ mode: "scaled", x1: 0.156, y1: 0.49, x2: 0.15, y2: 0.481, color: "#f5f7fc" });
const _ln1421 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.481, x2: 0.161, y2: 0.481, color: "#f5f7fc" });
const _ln1422 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.481, x2: 0.167, y2: 0.471, color: "#f5f7fc" });
const _ln1423 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.161, y2: 0.462, color: "#f5f7fc" });
const _ln1424 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.462, x2: 0.15, y2: 0.462, color: "#f5f7fc" });
const _ln1425 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.462, x2: 0.156, y2: 0.452, color: "#f5f7fc" });
const _ln1426 = overlay.addLine({ mode: "scaled", x1: 0.156, y1: 0.452, x2: 0.15, y2: 0.442, color: "#f5f7fc" });
const _ln1427 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.442, x2: 0.161, y2: 0.442, color: "#f5f7fc" });
const _ln1428 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.442, x2: 0.167, y2: 0.433, color: "#f5f7fc" });
const _ln1429 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.433, x2: 0.172, y2: 0.442, color: "#f5f7fc" });
const _ln1430 = overlay.addLine({ mode: "scaled", x1: 0.172, y1: 0.442, x2: 0.183, y2: 0.442, color: "#f5f7fc" });
const _ln1431 = overlay.addLine({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.189, y2: 0.433, color: "#f5f7fc" });
const _ln1432 = overlay.addLine({ mode: "scaled", x1: 0.189, y1: 0.433, x2: 0.183, y2: 0.423, color: "#f5f7fc" });
const _ln1433 = overlay.addLine({ mode: "scaled", x1: 0.183, y1: 0.423, x2: 0.194, y2: 0.423, color: "#f5f7fc" });
const _ln1434 = overlay.addLine({ mode: "scaled", x1: 0.194, y1: 0.423, x2: 0.2, y2: 0.413, color: "#f5f7fc" });
const _ln1435 = overlay.addLine({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.206, y2: 0.423, color: "#f5f7fc" });
const _ln1436 = overlay.addLine({ mode: "scaled", x1: 0.206, y1: 0.423, x2: 0.217, y2: 0.423, color: "#f5f7fc" });
const _ln1437 = overlay.addLine({ mode: "scaled", x1: 0.217, y1: 0.423, x2: 0.211, y2: 0.433, color: "#f5f7fc" });
const _ln1438 = overlay.addLine({ mode: "scaled", x1: 0.211, y1: 0.433, x2: 0.217, y2: 0.442, color: "#f5f7fc" });
const _ln1439 = overlay.addLine({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.228, y2: 0.442, color: "#f5f7fc" });
const _ln1440 = overlay.addLine({ mode: "scaled", x1: 0.228, y1: 0.442, x2: 0.233, y2: 0.433, color: "#f5f7fc" });
const _ln1441 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.433, x2: 0.239, y2: 0.442, color: "#f5f7fc" });
const _ln1442 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.442, x2: 0.25, y2: 0.442, color: "#f5f7fc" });
const _ln1443 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.442, x2: 0.244, y2: 0.452, color: "#f5f7fc" });
const _ln1444 = overlay.addLine({ mode: "scaled", x1: 0.244, y1: 0.452, x2: 0.25, y2: 0.462, color: "#f5f7fc" });
const _ln1445 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.462, x2: 0.239, y2: 0.462, color: "#f5f7fc" });
const _ln1446 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.462, x2: 0.233, y2: 0.471, color: "#f5f7fc" });
const _ln1447 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.239, y2: 0.481, color: "#f5f7fc" });
const _ln1448 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.481, x2: 0.25, y2: 0.481, color: "#f5f7fc" });
const _ln1449 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.481, x2: 0.244, y2: 0.49, color: "#f5f7fc" });
const _ln1450 = overlay.addLine({ mode: "scaled", x1: 0.244, y1: 0.49, x2: 0.25, y2: 0.5, color: "#f5f7fc" });
const _ln1451 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.261, y2: 0.5, color: "#f5f7fc" });
const _ln1452 = overlay.addLine({ mode: "scaled", x1: 0.261, y1: 0.5, x2: 0.267, y2: 0.49, color: "#f5f7fc" });
const _ln1453 = overlay.addLine({ mode: "scaled", x1: 0.267, y1: 0.49, x2: 0.272, y2: 0.5, color: "#f5f7fc" });
const _ln1454 = overlay.addLine({ mode: "scaled", x1: 0.272, y1: 0.5, x2: 0.283, y2: 0.5, color: "#f5f7fc" });
const _ln1455 = overlay.addLine({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.289, y2: 0.49, color: "#f5f7fc" });
const _ln1456 = overlay.addLine({ mode: "scaled", x1: 0.289, y1: 0.49, x2: 0.283, y2: 0.481, color: "#f5f7fc" });
const _ln1457 = overlay.addLine({ mode: "scaled", x1: 0.283, y1: 0.481, x2: 0.294, y2: 0.481, color: "#f5f7fc" });
const _ln1458 = overlay.addLine({ mode: "scaled", x1: 0.294, y1: 0.481, x2: 0.3, y2: 0.471, color: "#f5f7fc" });
const _ln1459 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.471, x2: 0.306, y2: 0.481, color: "#f5f7fc" });
const _ln1460 = overlay.addLine({ mode: "scaled", x1: 0.306, y1: 0.481, x2: 0.317, y2: 0.481, color: "#f5f7fc" });
const _ln1461 = overlay.addLine({ mode: "scaled", x1: 0.317, y1: 0.481, x2: 0.311, y2: 0.49, color: "#f5f7fc" });
const _ln1462 = overlay.addLine({ mode: "scaled", x1: 0.311, y1: 0.49, x2: 0.317, y2: 0.5, color: "#f5f7fc" });
const _ln1463 = overlay.addLine({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.328, y2: 0.5, color: "#f5f7fc" });
const _ln1464 = overlay.addLine({ mode: "scaled", x1: 0.328, y1: 0.5, x2: 0.333, y2: 0.49, color: "#f5f7fc" });
const _ln1465 = overlay.addLine({ mode: "scaled", x1: 0.333, y1: 0.49, x2: 0.339, y2: 0.5, color: "#f5f7fc" });
const _ln1466 = overlay.addLine({ mode: "scaled", x1: 0.339, y1: 0.5, x2: 0.35, y2: 0.5, color: "#f5f7fc" });
await sleep(2.000);
overlay.setSubtitle("Because there are four such copies, the\nfractal size grows by 4X", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle("", { pos: "bottom", align: "center", color: "#f5f7fc" });
await sleep(2.000);
overlay.setSubtitle("After putting these values in equations:\nlog 4 / log 3 = 1.261", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle("We get a value greater than 1\n(The topological dimension\nof the curve)", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle("The Hausdorff Besicovich dimension\n(1.261) is greater than the\ntopological dimension.", { pos: "bottom", align: "center", color: "#f5f7fc" });
const _ln1467 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.061, y2: 0.5, color: "#ff7070" });
const _ln1468 = overlay.addLine({ mode: "scaled", x1: 0.061, y1: 0.5, x2: 0.067, y2: 0.5, color: "#ff7070" });
const _ln1469 = overlay.addLine({ mode: "scaled", x1: 0.067, y1: 0.5, x2: 0.072, y2: 0.5, color: "#ff7070" });
const _ln1470 = overlay.addLine({ mode: "scaled", x1: 0.072, y1: 0.5, x2: 0.083, y2: 0.5, color: "#ff7070" });
const _ln1471 = overlay.addLine({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.089, y2: 0.49, color: "#ff7070" });
const _ln1472 = overlay.addLine({ mode: "scaled", x1: 0.089, y1: 0.49, x2: 0.092, y2: 0.486, color: "#ff7070" });
const _ln1473 = overlay.addLine({ mode: "scaled", x1: 0.092, y1: 0.486, x2: 0.094, y2: 0.481, color: "#ff7070" });
const _ln1474 = overlay.addLine({ mode: "scaled", x1: 0.094, y1: 0.481, x2: 0.1, y2: 0.471, color: "#ff7070" });
const _ln1475 = overlay.addLine({ mode: "scaled", x1: 0.1, y1: 0.471, x2: 0.106, y2: 0.481, color: "#ff7070" });
const _ln1476 = overlay.addLine({ mode: "scaled", x1: 0.106, y1: 0.481, x2: 0.108, y2: 0.486, color: "#ff7070" });
const _ln1477 = overlay.addLine({ mode: "scaled", x1: 0.108, y1: 0.486, x2: 0.111, y2: 0.49, color: "#ff7070" });
const _ln1478 = overlay.addLine({ mode: "scaled", x1: 0.111, y1: 0.49, x2: 0.117, y2: 0.5, color: "#ff7070" });
const _ln1479 = overlay.addLine({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.128, y2: 0.5, color: "#ff7070" });
const _ln1480 = overlay.addLine({ mode: "scaled", x1: 0.128, y1: 0.5, x2: 0.133, y2: 0.5, color: "#ff7070" });
const _ln1481 = overlay.addLine({ mode: "scaled", x1: 0.133, y1: 0.5, x2: 0.139, y2: 0.5, color: "#ff7070" });
const _ln1482 = overlay.addLine({ mode: "scaled", x1: 0.139, y1: 0.5, x2: 0.15, y2: 0.5, color: "#ff7070" });
const _ln1483 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.156, y2: 0.49, color: "#ff7070" });
const _ln1484 = overlay.addLine({ mode: "scaled", x1: 0.156, y1: 0.49, x2: 0.158, y2: 0.486, color: "#ff7070" });
const _ln1485 = overlay.addLine({ mode: "scaled", x1: 0.158, y1: 0.486, x2: 0.161, y2: 0.481, color: "#ff7070" });
const _ln1486 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.481, x2: 0.167, y2: 0.471, color: "#ff7070" });
const _ln1487 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.161, y2: 0.462, color: "#ff7070" });
const _ln1488 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.462, x2: 0.158, y2: 0.457, color: "#ff7070" });
const _ln1489 = overlay.addLine({ mode: "scaled", x1: 0.158, y1: 0.457, x2: 0.156, y2: 0.452, color: "#ff7070" });
const _ln1490 = overlay.addLine({ mode: "scaled", x1: 0.156, y1: 0.452, x2: 0.15, y2: 0.442, color: "#ff7070" });
const _ln1491 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.442, x2: 0.161, y2: 0.442, color: "#ff7070" });
const _ln1492 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.442, x2: 0.167, y2: 0.442, color: "#ff7070" });
const _ln1493 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.442, x2: 0.172, y2: 0.442, color: "#ff7070" });
const _ln1494 = overlay.addLine({ mode: "scaled", x1: 0.172, y1: 0.442, x2: 0.183, y2: 0.442, color: "#ff7070" });
const _ln1495 = overlay.addLine({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.189, y2: 0.433, color: "#ff7070" });
const _ln1496 = overlay.addLine({ mode: "scaled", x1: 0.189, y1: 0.433, x2: 0.192, y2: 0.428, color: "#ff7070" });
const _ln1497 = overlay.addLine({ mode: "scaled", x1: 0.192, y1: 0.428, x2: 0.194, y2: 0.423, color: "#ff7070" });
const _ln1498 = overlay.addLine({ mode: "scaled", x1: 0.194, y1: 0.423, x2: 0.2, y2: 0.413, color: "#ff7070" });
const _ln1499 = overlay.addLine({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.206, y2: 0.423, color: "#ff7070" });
const _ln1500 = overlay.addLine({ mode: "scaled", x1: 0.206, y1: 0.423, x2: 0.208, y2: 0.428, color: "#ff7070" });
const _ln1501 = overlay.addLine({ mode: "scaled", x1: 0.208, y1: 0.428, x2: 0.211, y2: 0.433, color: "#ff7070" });
const _ln1502 = overlay.addLine({ mode: "scaled", x1: 0.211, y1: 0.433, x2: 0.217, y2: 0.442, color: "#ff7070" });
const _ln1503 = overlay.addLine({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.228, y2: 0.442, color: "#ff7070" });
const _ln1504 = overlay.addLine({ mode: "scaled", x1: 0.228, y1: 0.442, x2: 0.233, y2: 0.442, color: "#ff7070" });
const _ln1505 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.442, x2: 0.239, y2: 0.442, color: "#ff7070" });
const _ln1506 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.442, x2: 0.25, y2: 0.442, color: "#ff7070" });
const _ln1507 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.442, x2: 0.244, y2: 0.452, color: "#ff7070" });
const _ln1508 = overlay.addLine({ mode: "scaled", x1: 0.244, y1: 0.452, x2: 0.242, y2: 0.457, color: "#ff7070" });
const _ln1509 = overlay.addLine({ mode: "scaled", x1: 0.242, y1: 0.457, x2: 0.239, y2: 0.462, color: "#ff7070" });
const _ln1510 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.462, x2: 0.233, y2: 0.471, color: "#ff7070" });
const _ln1511 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.239, y2: 0.481, color: "#ff7070" });
const _ln1512 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.481, x2: 0.242, y2: 0.486, color: "#ff7070" });
const _ln1513 = overlay.addLine({ mode: "scaled", x1: 0.242, y1: 0.486, x2: 0.244, y2: 0.49, color: "#ff7070" });
const _ln1514 = overlay.addLine({ mode: "scaled", x1: 0.244, y1: 0.49, x2: 0.25, y2: 0.5, color: "#ff7070" });
const _ln1515 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.261, y2: 0.5, color: "#ff7070" });
const _ln1516 = overlay.addLine({ mode: "scaled", x1: 0.261, y1: 0.5, x2: 0.267, y2: 0.5, color: "#ff7070" });
const _ln1517 = overlay.addLine({ mode: "scaled", x1: 0.267, y1: 0.5, x2: 0.272, y2: 0.5, color: "#ff7070" });
const _ln1518 = overlay.addLine({ mode: "scaled", x1: 0.272, y1: 0.5, x2: 0.283, y2: 0.5, color: "#ff7070" });
const _ln1519 = overlay.addLine({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.289, y2: 0.49, color: "#ff7070" });
const _ln1520 = overlay.addLine({ mode: "scaled", x1: 0.289, y1: 0.49, x2: 0.292, y2: 0.486, color: "#ff7070" });
const _ln1521 = overlay.addLine({ mode: "scaled", x1: 0.292, y1: 0.486, x2: 0.294, y2: 0.481, color: "#ff7070" });
const _ln1522 = overlay.addLine({ mode: "scaled", x1: 0.294, y1: 0.481, x2: 0.3, y2: 0.471, color: "#ff7070" });
const _ln1523 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.471, x2: 0.306, y2: 0.481, color: "#ff7070" });
const _ln1524 = overlay.addLine({ mode: "scaled", x1: 0.306, y1: 0.481, x2: 0.308, y2: 0.486, color: "#ff7070" });
const _ln1525 = overlay.addLine({ mode: "scaled", x1: 0.308, y1: 0.486, x2: 0.311, y2: 0.49, color: "#ff7070" });
const _ln1526 = overlay.addLine({ mode: "scaled", x1: 0.311, y1: 0.49, x2: 0.317, y2: 0.5, color: "#ff7070" });
const _ln1527 = overlay.addLine({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.328, y2: 0.5, color: "#ff7070" });
const _ln1528 = overlay.addLine({ mode: "scaled", x1: 0.328, y1: 0.5, x2: 0.333, y2: 0.5, color: "#ff7070" });
const _ln1529 = overlay.addLine({ mode: "scaled", x1: 0.333, y1: 0.5, x2: 0.339, y2: 0.5, color: "#ff7070" });
const _ln1530 = overlay.addLine({ mode: "scaled", x1: 0.339, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ff7070" });
const _ln1531 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.356, y2: 0.49, color: "#ff7070" });
const _ln1532 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.49, x2: 0.358, y2: 0.486, color: "#ff7070" });
const _ln1533 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.486, x2: 0.361, y2: 0.481, color: "#ff7070" });
const _ln1534 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.481, x2: 0.367, y2: 0.471, color: "#ff7070" });
const _ln1535 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.361, y2: 0.462, color: "#ff7070" });
const _ln1536 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.462, x2: 0.358, y2: 0.457, color: "#ff7070" });
const _ln1537 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.457, x2: 0.356, y2: 0.452, color: "#ff7070" });
const _ln1538 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.452, x2: 0.35, y2: 0.442, color: "#ff7070" });
const _ln1539 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.442, x2: 0.361, y2: 0.442, color: "#ff7070" });
const _ln1540 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.442, x2: 0.367, y2: 0.442, color: "#ff7070" });
const _ln1541 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.442, x2: 0.372, y2: 0.442, color: "#ff7070" });
const _ln1542 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.442, x2: 0.383, y2: 0.442, color: "#ff7070" });
const _ln1543 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.389, y2: 0.433, color: "#ff7070" });
const _ln1544 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.433, x2: 0.392, y2: 0.428, color: "#ff7070" });
const _ln1545 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.428, x2: 0.394, y2: 0.423, color: "#ff7070" });
const _ln1546 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.423, x2: 0.4, y2: 0.413, color: "#ff7070" });
const _ln1547 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.394, y2: 0.404, color: "#ff7070" });
const _ln1548 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.404, x2: 0.392, y2: 0.399, color: "#ff7070" });
const _ln1549 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.399, x2: 0.389, y2: 0.394, color: "#ff7070" });
const _ln1550 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.394, x2: 0.383, y2: 0.385, color: "#ff7070" });
const _ln1551 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.372, y2: 0.385, color: "#ff7070" });
const _ln1552 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.385, x2: 0.367, y2: 0.385, color: "#ff7070" });
const _ln1553 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.385, x2: 0.361, y2: 0.385, color: "#ff7070" });
const _ln1554 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.385, x2: 0.35, y2: 0.385, color: "#ff7070" });
const _ln1555 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.385, x2: 0.356, y2: 0.375, color: "#ff7070" });
const _ln1556 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.375, x2: 0.358, y2: 0.37, color: "#ff7070" });
const _ln1557 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.37, x2: 0.361, y2: 0.365, color: "#ff7070" });
const _ln1558 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.365, x2: 0.367, y2: 0.356, color: "#ff7070" });
const _ln1559 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.361, y2: 0.346, color: "#ff7070" });
const _ln1560 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.346, x2: 0.358, y2: 0.341, color: "#ff7070" });
const _ln1561 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.341, x2: 0.356, y2: 0.336, color: "#ff7070" });
const _ln1562 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.336, x2: 0.35, y2: 0.327, color: "#ff7070" });
const _ln1563 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.361, y2: 0.327, color: "#ff7070" });
const _ln1564 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.327, x2: 0.367, y2: 0.327, color: "#ff7070" });
const _ln1565 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.327, x2: 0.372, y2: 0.327, color: "#ff7070" });
const _ln1566 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.327, x2: 0.383, y2: 0.327, color: "#ff7070" });
const _ln1567 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.389, y2: 0.317, color: "#ff7070" });
const _ln1568 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.317, x2: 0.392, y2: 0.312, color: "#ff7070" });
const _ln1569 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.312, x2: 0.394, y2: 0.308, color: "#ff7070" });
const _ln1570 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.308, x2: 0.4, y2: 0.298, color: "#ff7070" });
const _ln1571 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.298, x2: 0.406, y2: 0.308, color: "#ff7070" });
const _ln1572 = overlay.addLine({ mode: "scaled", x1: 0.406, y1: 0.308, x2: 0.408, y2: 0.312, color: "#ff7070" });
const _ln1573 = overlay.addLine({ mode: "scaled", x1: 0.408, y1: 0.312, x2: 0.411, y2: 0.317, color: "#ff7070" });
const _ln1574 = overlay.addLine({ mode: "scaled", x1: 0.411, y1: 0.317, x2: 0.417, y2: 0.327, color: "#ff7070" });
const _ln1575 = overlay.addLine({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.428, y2: 0.327, color: "#ff7070" });
const _ln1576 = overlay.addLine({ mode: "scaled", x1: 0.428, y1: 0.327, x2: 0.433, y2: 0.327, color: "#ff7070" });
const _ln1577 = overlay.addLine({ mode: "scaled", x1: 0.433, y1: 0.327, x2: 0.439, y2: 0.327, color: "#ff7070" });
const _ln1578 = overlay.addLine({ mode: "scaled", x1: 0.439, y1: 0.327, x2: 0.45, y2: 0.327, color: "#ff7070" });
const _ln1579 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.456, y2: 0.317, color: "#ff7070" });
const _ln1580 = overlay.addLine({ mode: "scaled", x1: 0.456, y1: 0.317, x2: 0.458, y2: 0.312, color: "#ff7070" });
const _ln1581 = overlay.addLine({ mode: "scaled", x1: 0.458, y1: 0.312, x2: 0.461, y2: 0.308, color: "#ff7070" });
const _ln1582 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.308, x2: 0.467, y2: 0.298, color: "#ff7070" });
const _ln1583 = overlay.addLine({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.461, y2: 0.288, color: "#ff7070" });
const _ln1584 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.288, x2: 0.458, y2: 0.283, color: "#ff7070" });
const _ln1585 = overlay.addLine({ mode: "scaled", x1: 0.458, y1: 0.283, x2: 0.456, y2: 0.279, color: "#ff7070" });
const _ln1586 = overlay.addLine({ mode: "scaled", x1: 0.456, y1: 0.279, x2: 0.45, y2: 0.269, color: "#ff7070" });
const _ln1587 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.269, x2: 0.461, y2: 0.269, color: "#ff7070" });
const _ln1588 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.269, x2: 0.467, y2: 0.269, color: "#ff7070" });
const _ln1589 = overlay.addLine({ mode: "scaled", x1: 0.467, y1: 0.269, x2: 0.472, y2: 0.269, color: "#ff7070" });
const _ln1590 = overlay.addLine({ mode: "scaled", x1: 0.472, y1: 0.269, x2: 0.483, y2: 0.269, color: "#ff7070" });
const _ln1591 = overlay.addLine({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.489, y2: 0.259, color: "#ff7070" });
const _ln1592 = overlay.addLine({ mode: "scaled", x1: 0.489, y1: 0.259, x2: 0.492, y2: 0.255, color: "#ff7070" });
const _ln1593 = overlay.addLine({ mode: "scaled", x1: 0.492, y1: 0.255, x2: 0.494, y2: 0.25, color: "#ff7070" });
const _ln1594 = overlay.addLine({ mode: "scaled", x1: 0.494, y1: 0.25, x2: 0.5, y2: 0.24, color: "#ff7070" });
const _ln1595 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.506, y2: 0.25, color: "#ff7070" });
const _ln1596 = overlay.addLine({ mode: "scaled", x1: 0.506, y1: 0.25, x2: 0.508, y2: 0.255, color: "#ff7070" });
const _ln1597 = overlay.addLine({ mode: "scaled", x1: 0.508, y1: 0.255, x2: 0.511, y2: 0.259, color: "#ff7070" });
const _ln1598 = overlay.addLine({ mode: "scaled", x1: 0.511, y1: 0.259, x2: 0.517, y2: 0.269, color: "#ff7070" });
const _ln1599 = overlay.addLine({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.528, y2: 0.269, color: "#ff7070" });
const _ln1600 = overlay.addLine({ mode: "scaled", x1: 0.528, y1: 0.269, x2: 0.533, y2: 0.269, color: "#ff7070" });
const _ln1601 = overlay.addLine({ mode: "scaled", x1: 0.533, y1: 0.269, x2: 0.539, y2: 0.269, color: "#ff7070" });
const _ln1602 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.269, x2: 0.55, y2: 0.269, color: "#ff7070" });
const _ln1603 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.269, x2: 0.544, y2: 0.279, color: "#ff7070" });
const _ln1604 = overlay.addLine({ mode: "scaled", x1: 0.544, y1: 0.279, x2: 0.542, y2: 0.283, color: "#ff7070" });
const _ln1605 = overlay.addLine({ mode: "scaled", x1: 0.542, y1: 0.283, x2: 0.539, y2: 0.288, color: "#ff7070" });
const _ln1606 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.288, x2: 0.533, y2: 0.298, color: "#ff7070" });
const _ln1607 = overlay.addLine({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.539, y2: 0.308, color: "#ff7070" });
const _ln1608 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.308, x2: 0.542, y2: 0.312, color: "#ff7070" });
const _ln1609 = overlay.addLine({ mode: "scaled", x1: 0.542, y1: 0.312, x2: 0.544, y2: 0.317, color: "#ff7070" });
const _ln1610 = overlay.addLine({ mode: "scaled", x1: 0.544, y1: 0.317, x2: 0.55, y2: 0.327, color: "#ff7070" });
const _ln1611 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.561, y2: 0.327, color: "#ff7070" });
const _ln1612 = overlay.addLine({ mode: "scaled", x1: 0.561, y1: 0.327, x2: 0.567, y2: 0.327, color: "#ff7070" });
const _ln1613 = overlay.addLine({ mode: "scaled", x1: 0.567, y1: 0.327, x2: 0.572, y2: 0.327, color: "#ff7070" });
const _ln1614 = overlay.addLine({ mode: "scaled", x1: 0.572, y1: 0.327, x2: 0.583, y2: 0.327, color: "#ff7070" });
const _ln1615 = overlay.addLine({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.589, y2: 0.317, color: "#ff7070" });
const _ln1616 = overlay.addLine({ mode: "scaled", x1: 0.589, y1: 0.317, x2: 0.592, y2: 0.312, color: "#ff7070" });
const _ln1617 = overlay.addLine({ mode: "scaled", x1: 0.592, y1: 0.312, x2: 0.594, y2: 0.308, color: "#ff7070" });
const _ln1618 = overlay.addLine({ mode: "scaled", x1: 0.594, y1: 0.308, x2: 0.6, y2: 0.298, color: "#ff7070" });
const _ln1619 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.298, x2: 0.606, y2: 0.308, color: "#ff7070" });
const _ln1620 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.308, x2: 0.608, y2: 0.312, color: "#ff7070" });
const _ln1621 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.312, x2: 0.611, y2: 0.317, color: "#ff7070" });
const _ln1622 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.317, x2: 0.617, y2: 0.327, color: "#ff7070" });
const _ln1623 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.628, y2: 0.327, color: "#ff7070" });
const _ln1624 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.327, x2: 0.633, y2: 0.327, color: "#ff7070" });
const _ln1625 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.327, x2: 0.639, y2: 0.327, color: "#ff7070" });
const _ln1626 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.327, x2: 0.65, y2: 0.327, color: "#ff7070" });
const _ln1627 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.644, y2: 0.336, color: "#ff7070" });
const _ln1628 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.336, x2: 0.642, y2: 0.341, color: "#ff7070" });
const _ln1629 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.341, x2: 0.639, y2: 0.346, color: "#ff7070" });
const _ln1630 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.346, x2: 0.633, y2: 0.356, color: "#ff7070" });
const _ln1631 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.639, y2: 0.365, color: "#ff7070" });
const _ln1632 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.365, x2: 0.642, y2: 0.37, color: "#ff7070" });
const _ln1633 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.37, x2: 0.644, y2: 0.375, color: "#ff7070" });
const _ln1634 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.375, x2: 0.65, y2: 0.385, color: "#ff7070" });
const _ln1635 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.385, x2: 0.639, y2: 0.385, color: "#ff7070" });
const _ln1636 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.385, x2: 0.633, y2: 0.385, color: "#ff7070" });
const _ln1637 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.385, x2: 0.628, y2: 0.385, color: "#ff7070" });
const _ln1638 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.385, x2: 0.617, y2: 0.385, color: "#ff7070" });
const _ln1639 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.611, y2: 0.394, color: "#ff7070" });
const _ln1640 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.394, x2: 0.608, y2: 0.399, color: "#ff7070" });
const _ln1641 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.399, x2: 0.606, y2: 0.404, color: "#ff7070" });
const _ln1642 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.404, x2: 0.6, y2: 0.413, color: "#ff7070" });
const _ln1643 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.606, y2: 0.423, color: "#ff7070" });
const _ln1644 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.423, x2: 0.608, y2: 0.428, color: "#ff7070" });
const _ln1645 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.428, x2: 0.611, y2: 0.433, color: "#ff7070" });
const _ln1646 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.433, x2: 0.617, y2: 0.442, color: "#ff7070" });
const _ln1647 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.628, y2: 0.442, color: "#ff7070" });
const _ln1648 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.442, x2: 0.633, y2: 0.442, color: "#ff7070" });
const _ln1649 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.442, x2: 0.639, y2: 0.442, color: "#ff7070" });
const _ln1650 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.442, x2: 0.65, y2: 0.442, color: "#ff7070" });
const _ln1651 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.442, x2: 0.644, y2: 0.452, color: "#ff7070" });
const _ln1652 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.452, x2: 0.642, y2: 0.457, color: "#ff7070" });
const _ln1653 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.457, x2: 0.639, y2: 0.462, color: "#ff7070" });
const _ln1654 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.462, x2: 0.633, y2: 0.471, color: "#ff7070" });
const _ln1655 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.639, y2: 0.481, color: "#ff7070" });
const _ln1656 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.481, x2: 0.642, y2: 0.486, color: "#ff7070" });
const _ln1657 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.486, x2: 0.644, y2: 0.49, color: "#ff7070" });
const _ln1658 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.49, x2: 0.65, y2: 0.5, color: "#ff7070" });
const _ln1659 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.661, y2: 0.5, color: "#ff7070" });
const _ln1660 = overlay.addLine({ mode: "scaled", x1: 0.661, y1: 0.5, x2: 0.667, y2: 0.5, color: "#ff7070" });
const _ln1661 = overlay.addLine({ mode: "scaled", x1: 0.667, y1: 0.5, x2: 0.672, y2: 0.5, color: "#ff7070" });
const _ln1662 = overlay.addLine({ mode: "scaled", x1: 0.672, y1: 0.5, x2: 0.683, y2: 0.5, color: "#ff7070" });
const _ln1663 = overlay.addLine({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.689, y2: 0.49, color: "#ff7070" });
const _ln1664 = overlay.addLine({ mode: "scaled", x1: 0.689, y1: 0.49, x2: 0.692, y2: 0.486, color: "#ff7070" });
const _ln1665 = overlay.addLine({ mode: "scaled", x1: 0.692, y1: 0.486, x2: 0.694, y2: 0.481, color: "#ff7070" });
const _ln1666 = overlay.addLine({ mode: "scaled", x1: 0.694, y1: 0.481, x2: 0.7, y2: 0.471, color: "#ff7070" });
const _ln1667 = overlay.addLine({ mode: "scaled", x1: 0.7, y1: 0.471, x2: 0.706, y2: 0.481, color: "#ff7070" });
const _ln1668 = overlay.addLine({ mode: "scaled", x1: 0.706, y1: 0.481, x2: 0.708, y2: 0.486, color: "#ff7070" });
const _ln1669 = overlay.addLine({ mode: "scaled", x1: 0.708, y1: 0.486, x2: 0.711, y2: 0.49, color: "#ff7070" });
const _ln1670 = overlay.addLine({ mode: "scaled", x1: 0.711, y1: 0.49, x2: 0.717, y2: 0.5, color: "#ff7070" });
const _ln1671 = overlay.addLine({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.728, y2: 0.5, color: "#ff7070" });
const _ln1672 = overlay.addLine({ mode: "scaled", x1: 0.728, y1: 0.5, x2: 0.733, y2: 0.5, color: "#ff7070" });
const _ln1673 = overlay.addLine({ mode: "scaled", x1: 0.733, y1: 0.5, x2: 0.739, y2: 0.5, color: "#ff7070" });
const _ln1674 = overlay.addLine({ mode: "scaled", x1: 0.739, y1: 0.5, x2: 0.75, y2: 0.5, color: "#ff7070" });
const _ln1675 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.756, y2: 0.49, color: "#ff7070" });
const _ln1676 = overlay.addLine({ mode: "scaled", x1: 0.756, y1: 0.49, x2: 0.758, y2: 0.486, color: "#ff7070" });
const _ln1677 = overlay.addLine({ mode: "scaled", x1: 0.758, y1: 0.486, x2: 0.761, y2: 0.481, color: "#ff7070" });
const _ln1678 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.481, x2: 0.767, y2: 0.471, color: "#ff7070" });
const _ln1679 = overlay.addLine({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.761, y2: 0.462, color: "#ff7070" });
const _ln1680 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.462, x2: 0.758, y2: 0.457, color: "#ff7070" });
const _ln1681 = overlay.addLine({ mode: "scaled", x1: 0.758, y1: 0.457, x2: 0.756, y2: 0.452, color: "#ff7070" });
const _ln1682 = overlay.addLine({ mode: "scaled", x1: 0.756, y1: 0.452, x2: 0.75, y2: 0.442, color: "#ff7070" });
const _ln1683 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.442, x2: 0.761, y2: 0.442, color: "#ff7070" });
const _ln1684 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.442, x2: 0.767, y2: 0.442, color: "#ff7070" });
const _ln1685 = overlay.addLine({ mode: "scaled", x1: 0.767, y1: 0.442, x2: 0.772, y2: 0.442, color: "#ff7070" });
const _ln1686 = overlay.addLine({ mode: "scaled", x1: 0.772, y1: 0.442, x2: 0.783, y2: 0.442, color: "#ff7070" });
const _ln1687 = overlay.addLine({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.789, y2: 0.433, color: "#ff7070" });
const _ln1688 = overlay.addLine({ mode: "scaled", x1: 0.789, y1: 0.433, x2: 0.792, y2: 0.428, color: "#ff7070" });
const _ln1689 = overlay.addLine({ mode: "scaled", x1: 0.792, y1: 0.428, x2: 0.794, y2: 0.423, color: "#ff7070" });
const _ln1690 = overlay.addLine({ mode: "scaled", x1: 0.794, y1: 0.423, x2: 0.8, y2: 0.413, color: "#ff7070" });
const _ln1691 = overlay.addLine({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.806, y2: 0.423, color: "#ff7070" });
const _ln1692 = overlay.addLine({ mode: "scaled", x1: 0.806, y1: 0.423, x2: 0.808, y2: 0.428, color: "#ff7070" });
const _ln1693 = overlay.addLine({ mode: "scaled", x1: 0.808, y1: 0.428, x2: 0.811, y2: 0.433, color: "#ff7070" });
const _ln1694 = overlay.addLine({ mode: "scaled", x1: 0.811, y1: 0.433, x2: 0.817, y2: 0.442, color: "#ff7070" });
const _ln1695 = overlay.addLine({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.828, y2: 0.442, color: "#ff7070" });
const _ln1696 = overlay.addLine({ mode: "scaled", x1: 0.828, y1: 0.442, x2: 0.833, y2: 0.442, color: "#ff7070" });
const _ln1697 = overlay.addLine({ mode: "scaled", x1: 0.833, y1: 0.442, x2: 0.839, y2: 0.442, color: "#ff7070" });
const _ln1698 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.442, x2: 0.85, y2: 0.442, color: "#ff7070" });
const _ln1699 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.442, x2: 0.844, y2: 0.452, color: "#ff7070" });
const _ln1700 = overlay.addLine({ mode: "scaled", x1: 0.844, y1: 0.452, x2: 0.842, y2: 0.457, color: "#ff7070" });
const _ln1701 = overlay.addLine({ mode: "scaled", x1: 0.842, y1: 0.457, x2: 0.839, y2: 0.462, color: "#ff7070" });
const _ln1702 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.462, x2: 0.833, y2: 0.471, color: "#ff7070" });
const _ln1703 = overlay.addLine({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.839, y2: 0.481, color: "#ff7070" });
const _ln1704 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.481, x2: 0.842, y2: 0.486, color: "#ff7070" });
const _ln1705 = overlay.addLine({ mode: "scaled", x1: 0.842, y1: 0.486, x2: 0.844, y2: 0.49, color: "#ff7070" });
const _ln1706 = overlay.addLine({ mode: "scaled", x1: 0.844, y1: 0.49, x2: 0.85, y2: 0.5, color: "#ff7070" });
const _ln1707 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.861, y2: 0.5, color: "#ff7070" });
const _ln1708 = overlay.addLine({ mode: "scaled", x1: 0.861, y1: 0.5, x2: 0.867, y2: 0.5, color: "#ff7070" });
const _ln1709 = overlay.addLine({ mode: "scaled", x1: 0.867, y1: 0.5, x2: 0.872, y2: 0.5, color: "#ff7070" });
const _ln1710 = overlay.addLine({ mode: "scaled", x1: 0.872, y1: 0.5, x2: 0.883, y2: 0.5, color: "#ff7070" });
const _ln1711 = overlay.addLine({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.889, y2: 0.49, color: "#ff7070" });
const _ln1712 = overlay.addLine({ mode: "scaled", x1: 0.889, y1: 0.49, x2: 0.892, y2: 0.486, color: "#ff7070" });
const _ln1713 = overlay.addLine({ mode: "scaled", x1: 0.892, y1: 0.486, x2: 0.894, y2: 0.481, color: "#ff7070" });
const _ln1714 = overlay.addLine({ mode: "scaled", x1: 0.894, y1: 0.481, x2: 0.9, y2: 0.471, color: "#ff7070" });
const _ln1715 = overlay.addLine({ mode: "scaled", x1: 0.9, y1: 0.471, x2: 0.906, y2: 0.481, color: "#ff7070" });
const _ln1716 = overlay.addLine({ mode: "scaled", x1: 0.906, y1: 0.481, x2: 0.908, y2: 0.486, color: "#ff7070" });
const _ln1717 = overlay.addLine({ mode: "scaled", x1: 0.908, y1: 0.486, x2: 0.911, y2: 0.49, color: "#ff7070" });
const _ln1718 = overlay.addLine({ mode: "scaled", x1: 0.911, y1: 0.49, x2: 0.917, y2: 0.5, color: "#ff7070" });
const _ln1719 = overlay.addLine({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.928, y2: 0.5, color: "#ff7070" });
const _ln1720 = overlay.addLine({ mode: "scaled", x1: 0.928, y1: 0.5, x2: 0.933, y2: 0.5, color: "#ff7070" });
const _ln1721 = overlay.addLine({ mode: "scaled", x1: 0.933, y1: 0.5, x2: 0.939, y2: 0.5, color: "#ff7070" });
const _ln1722 = overlay.addLine({ mode: "scaled", x1: 0.939, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1723 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1724 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1725 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1726 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1727 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1728 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1729 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1730 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1731 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1732 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1733 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1734 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1735 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1736 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1737 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1738 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1739 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1740 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1741 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1742 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1743 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1744 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1745 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1746 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1747 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1748 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1749 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1750 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1751 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1752 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1753 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1754 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1755 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1756 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1757 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1758 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1759 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1760 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1761 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1762 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1763 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1764 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1765 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1766 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1767 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1768 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1769 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1770 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1771 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1772 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1773 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1774 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1775 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1776 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1777 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1778 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1779 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1780 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1781 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1782 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1783 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1784 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1785 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1786 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1787 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1788 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1789 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1790 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1791 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1792 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1793 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1794 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1795 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1796 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1797 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1798 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1799 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1800 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1801 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1802 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1803 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1804 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1805 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1806 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1807 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1808 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1809 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1810 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1811 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1812 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1813 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1814 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1815 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1816 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1817 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1818 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1819 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1820 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1821 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1822 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1823 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1824 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1825 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1826 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1827 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1828 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1829 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1830 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1831 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1832 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1833 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1834 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1835 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1836 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1837 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1838 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1839 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1840 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1841 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1842 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1843 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1844 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1845 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1846 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1847 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1848 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1849 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1850 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1851 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1852 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1853 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1854 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1855 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1856 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1857 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1858 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1859 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1860 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1861 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1862 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1863 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1864 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1865 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1866 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1867 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1868 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1869 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1870 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1871 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1872 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1873 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1874 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1875 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1876 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1877 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1878 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1879 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1880 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1881 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1882 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1883 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1884 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1885 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1886 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1887 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1888 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1889 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1890 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1891 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1892 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1893 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1894 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1895 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1896 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1897 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1898 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1899 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1900 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1901 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1902 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1903 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1904 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1905 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1906 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1907 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1908 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1909 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1910 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1911 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1912 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1913 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1914 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1915 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1916 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1917 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1918 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1919 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1920 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1921 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1922 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1923 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1924 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1925 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1926 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1927 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1928 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1929 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1930 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1931 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1932 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1933 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1934 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1935 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1936 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1937 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1938 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1939 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1940 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1941 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1942 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1943 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1944 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1945 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1946 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1947 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1948 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1949 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1950 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1951 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1952 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1953 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1954 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1955 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1956 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1957 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1958 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1959 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1960 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1961 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1962 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1963 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1964 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1965 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1966 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1967 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1968 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1969 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1970 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1971 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1972 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1973 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1974 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1975 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1976 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1977 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1978 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1979 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1980 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1981 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1982 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1983 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1984 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1985 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1986 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1987 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1988 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1989 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1990 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1991 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1992 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1993 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1994 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1995 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1996 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1997 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1998 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1999 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2000 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2001 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2002 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2003 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2004 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2005 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2006 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2007 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2008 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2009 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2010 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2011 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2012 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2013 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2014 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2015 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2016 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2017 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2018 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2019 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2020 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2021 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2022 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2023 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2024 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2025 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2026 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2027 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2028 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2029 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2030 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2031 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2032 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2033 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2034 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2035 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2036 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2037 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2038 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2039 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2040 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2041 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2042 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2043 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2044 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2045 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2046 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2047 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2048 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2049 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2050 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2051 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2052 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2053 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2054 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2055 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2056 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2057 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2058 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2059 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2060 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2061 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2062 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2063 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2064 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2065 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2066 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2067 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2068 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2069 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2070 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2071 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2072 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2073 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2074 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2075 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2076 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2077 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2078 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2079 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2080 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2081 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2082 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2083 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2084 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2085 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2086 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2087 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2088 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2089 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2090 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2091 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2092 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2093 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2094 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2095 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2096 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2097 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2098 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2099 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2100 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2101 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2102 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2103 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2104 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2105 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2106 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2107 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2108 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2109 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2110 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2111 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2112 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2113 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2114 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2115 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2116 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2117 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2118 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2119 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2120 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2121 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2122 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2123 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2124 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2125 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2126 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2127 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2128 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2129 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2130 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2131 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2132 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2133 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2134 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2135 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2136 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2137 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2138 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2139 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2140 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2141 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2142 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2143 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2144 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2145 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2146 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2147 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2148 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2149 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2150 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2151 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2152 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2153 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2154 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2155 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2156 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2157 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2158 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2159 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2160 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2161 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2162 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2163 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2164 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2165 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2166 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2167 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2168 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2169 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2170 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2171 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2172 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2173 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2174 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2175 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2176 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2177 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2178 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2179 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2180 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2181 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2182 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2183 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2184 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2185 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2186 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2187 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2188 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2189 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2190 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2191 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2192 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2193 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2194 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2195 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2196 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2197 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2198 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2199 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2200 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2201 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2202 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2203 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2204 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2205 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2206 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2207 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2208 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2209 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2210 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2211 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2212 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2213 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2214 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2215 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2216 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2217 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2218 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2219 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2220 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2221 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2222 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2223 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2224 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2225 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2226 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2227 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2228 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2229 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2230 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2231 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2232 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2233 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2234 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
await Promise.all([
  _ln1467.morphTo({ mode: "scaled", x1: 0.2, y1: 0.3, x2: 0.207, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1468.morphTo({ mode: "scaled", x1: 0.207, y1: 0.3, x2: 0.211, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1469.morphTo({ mode: "scaled", x1: 0.211, y1: 0.294, x2: 0.215, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1470.morphTo({ mode: "scaled", x1: 0.215, y1: 0.3, x2: 0.222, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1471.morphTo({ mode: "scaled", x1: 0.222, y1: 0.3, x2: 0.226, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1472.morphTo({ mode: "scaled", x1: 0.226, y1: 0.294, x2: 0.222, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1473.morphTo({ mode: "scaled", x1: 0.222, y1: 0.287, x2: 0.23, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1474.morphTo({ mode: "scaled", x1: 0.23, y1: 0.287, x2: 0.233, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1475.morphTo({ mode: "scaled", x1: 0.233, y1: 0.281, x2: 0.237, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1476.morphTo({ mode: "scaled", x1: 0.237, y1: 0.287, x2: 0.244, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1477.morphTo({ mode: "scaled", x1: 0.244, y1: 0.287, x2: 0.241, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1478.morphTo({ mode: "scaled", x1: 0.241, y1: 0.294, x2: 0.244, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1479.morphTo({ mode: "scaled", x1: 0.244, y1: 0.3, x2: 0.252, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1480.morphTo({ mode: "scaled", x1: 0.252, y1: 0.3, x2: 0.256, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1481.morphTo({ mode: "scaled", x1: 0.256, y1: 0.294, x2: 0.259, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1482.morphTo({ mode: "scaled", x1: 0.259, y1: 0.3, x2: 0.267, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1483.morphTo({ mode: "scaled", x1: 0.267, y1: 0.3, x2: 0.27, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1484.morphTo({ mode: "scaled", x1: 0.27, y1: 0.294, x2: 0.267, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1485.morphTo({ mode: "scaled", x1: 0.267, y1: 0.287, x2: 0.274, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1486.morphTo({ mode: "scaled", x1: 0.274, y1: 0.287, x2: 0.278, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1487.morphTo({ mode: "scaled", x1: 0.278, y1: 0.281, x2: 0.274, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1488.morphTo({ mode: "scaled", x1: 0.274, y1: 0.274, x2: 0.267, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1489.morphTo({ mode: "scaled", x1: 0.267, y1: 0.274, x2: 0.27, y2: 0.268 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1490.morphTo({ mode: "scaled", x1: 0.27, y1: 0.268, x2: 0.267, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1491.morphTo({ mode: "scaled", x1: 0.267, y1: 0.262, x2: 0.274, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1492.morphTo({ mode: "scaled", x1: 0.274, y1: 0.262, x2: 0.278, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1493.morphTo({ mode: "scaled", x1: 0.278, y1: 0.255, x2: 0.281, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1494.morphTo({ mode: "scaled", x1: 0.281, y1: 0.262, x2: 0.289, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1495.morphTo({ mode: "scaled", x1: 0.289, y1: 0.262, x2: 0.293, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1496.morphTo({ mode: "scaled", x1: 0.293, y1: 0.255, x2: 0.289, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1497.morphTo({ mode: "scaled", x1: 0.289, y1: 0.249, x2: 0.296, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1498.morphTo({ mode: "scaled", x1: 0.296, y1: 0.249, x2: 0.3, y2: 0.242 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1499.morphTo({ mode: "scaled", x1: 0.3, y1: 0.242, x2: 0.304, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1500.morphTo({ mode: "scaled", x1: 0.304, y1: 0.249, x2: 0.311, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1501.morphTo({ mode: "scaled", x1: 0.311, y1: 0.249, x2: 0.307, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1502.morphTo({ mode: "scaled", x1: 0.307, y1: 0.255, x2: 0.311, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1503.morphTo({ mode: "scaled", x1: 0.311, y1: 0.262, x2: 0.319, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1504.morphTo({ mode: "scaled", x1: 0.319, y1: 0.262, x2: 0.322, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1505.morphTo({ mode: "scaled", x1: 0.322, y1: 0.255, x2: 0.326, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1506.morphTo({ mode: "scaled", x1: 0.326, y1: 0.262, x2: 0.333, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1507.morphTo({ mode: "scaled", x1: 0.333, y1: 0.262, x2: 0.33, y2: 0.268 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1508.morphTo({ mode: "scaled", x1: 0.33, y1: 0.268, x2: 0.333, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1509.morphTo({ mode: "scaled", x1: 0.333, y1: 0.274, x2: 0.326, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1510.morphTo({ mode: "scaled", x1: 0.326, y1: 0.274, x2: 0.322, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1511.morphTo({ mode: "scaled", x1: 0.322, y1: 0.281, x2: 0.326, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1512.morphTo({ mode: "scaled", x1: 0.326, y1: 0.287, x2: 0.333, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1513.morphTo({ mode: "scaled", x1: 0.333, y1: 0.287, x2: 0.33, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1514.morphTo({ mode: "scaled", x1: 0.33, y1: 0.294, x2: 0.333, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1515.morphTo({ mode: "scaled", x1: 0.333, y1: 0.3, x2: 0.341, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1516.morphTo({ mode: "scaled", x1: 0.341, y1: 0.3, x2: 0.344, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1517.morphTo({ mode: "scaled", x1: 0.344, y1: 0.294, x2: 0.348, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1518.morphTo({ mode: "scaled", x1: 0.348, y1: 0.3, x2: 0.356, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1519.morphTo({ mode: "scaled", x1: 0.356, y1: 0.3, x2: 0.359, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1520.morphTo({ mode: "scaled", x1: 0.359, y1: 0.294, x2: 0.356, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1521.morphTo({ mode: "scaled", x1: 0.356, y1: 0.287, x2: 0.363, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1522.morphTo({ mode: "scaled", x1: 0.363, y1: 0.287, x2: 0.367, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1523.morphTo({ mode: "scaled", x1: 0.367, y1: 0.281, x2: 0.37, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1524.morphTo({ mode: "scaled", x1: 0.37, y1: 0.287, x2: 0.378, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1525.morphTo({ mode: "scaled", x1: 0.378, y1: 0.287, x2: 0.374, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1526.morphTo({ mode: "scaled", x1: 0.374, y1: 0.294, x2: 0.378, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1527.morphTo({ mode: "scaled", x1: 0.378, y1: 0.3, x2: 0.385, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1528.morphTo({ mode: "scaled", x1: 0.385, y1: 0.3, x2: 0.389, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1529.morphTo({ mode: "scaled", x1: 0.389, y1: 0.294, x2: 0.393, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1530.morphTo({ mode: "scaled", x1: 0.393, y1: 0.3, x2: 0.4, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1531.morphTo({ mode: "scaled", x1: 0.4, y1: 0.3, x2: 0.404, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1532.morphTo({ mode: "scaled", x1: 0.404, y1: 0.294, x2: 0.4, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1533.morphTo({ mode: "scaled", x1: 0.4, y1: 0.287, x2: 0.407, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1534.morphTo({ mode: "scaled", x1: 0.407, y1: 0.287, x2: 0.411, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1535.morphTo({ mode: "scaled", x1: 0.411, y1: 0.281, x2: 0.407, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1536.morphTo({ mode: "scaled", x1: 0.407, y1: 0.274, x2: 0.4, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1537.morphTo({ mode: "scaled", x1: 0.4, y1: 0.274, x2: 0.404, y2: 0.268 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1538.morphTo({ mode: "scaled", x1: 0.404, y1: 0.268, x2: 0.4, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1539.morphTo({ mode: "scaled", x1: 0.4, y1: 0.262, x2: 0.407, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1540.morphTo({ mode: "scaled", x1: 0.407, y1: 0.262, x2: 0.411, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1541.morphTo({ mode: "scaled", x1: 0.411, y1: 0.255, x2: 0.415, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1542.morphTo({ mode: "scaled", x1: 0.415, y1: 0.262, x2: 0.422, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1543.morphTo({ mode: "scaled", x1: 0.422, y1: 0.262, x2: 0.426, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1544.morphTo({ mode: "scaled", x1: 0.426, y1: 0.255, x2: 0.422, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1545.morphTo({ mode: "scaled", x1: 0.422, y1: 0.249, x2: 0.43, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1546.morphTo({ mode: "scaled", x1: 0.43, y1: 0.249, x2: 0.433, y2: 0.242 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1547.morphTo({ mode: "scaled", x1: 0.433, y1: 0.242, x2: 0.43, y2: 0.236 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1548.morphTo({ mode: "scaled", x1: 0.43, y1: 0.236, x2: 0.422, y2: 0.236 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1549.morphTo({ mode: "scaled", x1: 0.422, y1: 0.236, x2: 0.426, y2: 0.229 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1550.morphTo({ mode: "scaled", x1: 0.426, y1: 0.229, x2: 0.422, y2: 0.223 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1551.morphTo({ mode: "scaled", x1: 0.422, y1: 0.223, x2: 0.415, y2: 0.223 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1552.morphTo({ mode: "scaled", x1: 0.415, y1: 0.223, x2: 0.411, y2: 0.229 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1553.morphTo({ mode: "scaled", x1: 0.411, y1: 0.229, x2: 0.407, y2: 0.223 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1554.morphTo({ mode: "scaled", x1: 0.407, y1: 0.223, x2: 0.4, y2: 0.223 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1555.morphTo({ mode: "scaled", x1: 0.4, y1: 0.223, x2: 0.404, y2: 0.217 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1556.morphTo({ mode: "scaled", x1: 0.404, y1: 0.217, x2: 0.4, y2: 0.21 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1557.morphTo({ mode: "scaled", x1: 0.4, y1: 0.21, x2: 0.407, y2: 0.21 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1558.morphTo({ mode: "scaled", x1: 0.407, y1: 0.21, x2: 0.411, y2: 0.204 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1559.morphTo({ mode: "scaled", x1: 0.411, y1: 0.204, x2: 0.407, y2: 0.197 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1560.morphTo({ mode: "scaled", x1: 0.407, y1: 0.197, x2: 0.4, y2: 0.197 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1561.morphTo({ mode: "scaled", x1: 0.4, y1: 0.197, x2: 0.404, y2: 0.191 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1562.morphTo({ mode: "scaled", x1: 0.404, y1: 0.191, x2: 0.4, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1563.morphTo({ mode: "scaled", x1: 0.4, y1: 0.185, x2: 0.407, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1564.morphTo({ mode: "scaled", x1: 0.407, y1: 0.185, x2: 0.411, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1565.morphTo({ mode: "scaled", x1: 0.411, y1: 0.178, x2: 0.415, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1566.morphTo({ mode: "scaled", x1: 0.415, y1: 0.185, x2: 0.422, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1567.morphTo({ mode: "scaled", x1: 0.422, y1: 0.185, x2: 0.426, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1568.morphTo({ mode: "scaled", x1: 0.426, y1: 0.178, x2: 0.422, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1569.morphTo({ mode: "scaled", x1: 0.422, y1: 0.172, x2: 0.43, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1570.morphTo({ mode: "scaled", x1: 0.43, y1: 0.172, x2: 0.433, y2: 0.165 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1571.morphTo({ mode: "scaled", x1: 0.433, y1: 0.165, x2: 0.437, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1572.morphTo({ mode: "scaled", x1: 0.437, y1: 0.172, x2: 0.444, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1573.morphTo({ mode: "scaled", x1: 0.444, y1: 0.172, x2: 0.441, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1574.morphTo({ mode: "scaled", x1: 0.441, y1: 0.178, x2: 0.444, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1575.morphTo({ mode: "scaled", x1: 0.444, y1: 0.185, x2: 0.452, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1576.morphTo({ mode: "scaled", x1: 0.452, y1: 0.185, x2: 0.456, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1577.morphTo({ mode: "scaled", x1: 0.456, y1: 0.178, x2: 0.459, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1578.morphTo({ mode: "scaled", x1: 0.459, y1: 0.185, x2: 0.467, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1579.morphTo({ mode: "scaled", x1: 0.467, y1: 0.185, x2: 0.47, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1580.morphTo({ mode: "scaled", x1: 0.47, y1: 0.178, x2: 0.467, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1581.morphTo({ mode: "scaled", x1: 0.467, y1: 0.172, x2: 0.474, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1582.morphTo({ mode: "scaled", x1: 0.474, y1: 0.172, x2: 0.478, y2: 0.165 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1583.morphTo({ mode: "scaled", x1: 0.478, y1: 0.165, x2: 0.474, y2: 0.159 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1584.morphTo({ mode: "scaled", x1: 0.474, y1: 0.159, x2: 0.467, y2: 0.159 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1585.morphTo({ mode: "scaled", x1: 0.467, y1: 0.159, x2: 0.47, y2: 0.152 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1586.morphTo({ mode: "scaled", x1: 0.47, y1: 0.152, x2: 0.467, y2: 0.146 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1587.morphTo({ mode: "scaled", x1: 0.467, y1: 0.146, x2: 0.474, y2: 0.146 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1588.morphTo({ mode: "scaled", x1: 0.474, y1: 0.146, x2: 0.478, y2: 0.14 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1589.morphTo({ mode: "scaled", x1: 0.478, y1: 0.14, x2: 0.481, y2: 0.146 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1590.morphTo({ mode: "scaled", x1: 0.481, y1: 0.146, x2: 0.489, y2: 0.146 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1591.morphTo({ mode: "scaled", x1: 0.489, y1: 0.146, x2: 0.493, y2: 0.14 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1592.morphTo({ mode: "scaled", x1: 0.493, y1: 0.14, x2: 0.489, y2: 0.133 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1593.morphTo({ mode: "scaled", x1: 0.489, y1: 0.133, x2: 0.496, y2: 0.133 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1594.morphTo({ mode: "scaled", x1: 0.496, y1: 0.133, x2: 0.5, y2: 0.127 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1595.morphTo({ mode: "scaled", x1: 0.5, y1: 0.127, x2: 0.504, y2: 0.133 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1596.morphTo({ mode: "scaled", x1: 0.504, y1: 0.133, x2: 0.511, y2: 0.133 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1597.morphTo({ mode: "scaled", x1: 0.511, y1: 0.133, x2: 0.507, y2: 0.14 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1598.morphTo({ mode: "scaled", x1: 0.507, y1: 0.14, x2: 0.511, y2: 0.146 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1599.morphTo({ mode: "scaled", x1: 0.511, y1: 0.146, x2: 0.519, y2: 0.146 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1600.morphTo({ mode: "scaled", x1: 0.519, y1: 0.146, x2: 0.522, y2: 0.14 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1601.morphTo({ mode: "scaled", x1: 0.522, y1: 0.14, x2: 0.526, y2: 0.146 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1602.morphTo({ mode: "scaled", x1: 0.526, y1: 0.146, x2: 0.533, y2: 0.146 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1603.morphTo({ mode: "scaled", x1: 0.533, y1: 0.146, x2: 0.53, y2: 0.152 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1604.morphTo({ mode: "scaled", x1: 0.53, y1: 0.152, x2: 0.533, y2: 0.159 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1605.morphTo({ mode: "scaled", x1: 0.533, y1: 0.159, x2: 0.526, y2: 0.159 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1606.morphTo({ mode: "scaled", x1: 0.526, y1: 0.159, x2: 0.522, y2: 0.165 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1607.morphTo({ mode: "scaled", x1: 0.522, y1: 0.165, x2: 0.526, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1608.morphTo({ mode: "scaled", x1: 0.526, y1: 0.172, x2: 0.533, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1609.morphTo({ mode: "scaled", x1: 0.533, y1: 0.172, x2: 0.53, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1610.morphTo({ mode: "scaled", x1: 0.53, y1: 0.178, x2: 0.533, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1611.morphTo({ mode: "scaled", x1: 0.533, y1: 0.185, x2: 0.541, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1612.morphTo({ mode: "scaled", x1: 0.541, y1: 0.185, x2: 0.544, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1613.morphTo({ mode: "scaled", x1: 0.544, y1: 0.178, x2: 0.548, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1614.morphTo({ mode: "scaled", x1: 0.548, y1: 0.185, x2: 0.556, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1615.morphTo({ mode: "scaled", x1: 0.556, y1: 0.185, x2: 0.559, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1616.morphTo({ mode: "scaled", x1: 0.559, y1: 0.178, x2: 0.556, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1617.morphTo({ mode: "scaled", x1: 0.556, y1: 0.172, x2: 0.563, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1618.morphTo({ mode: "scaled", x1: 0.563, y1: 0.172, x2: 0.567, y2: 0.165 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1619.morphTo({ mode: "scaled", x1: 0.567, y1: 0.165, x2: 0.57, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1620.morphTo({ mode: "scaled", x1: 0.57, y1: 0.172, x2: 0.578, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1621.morphTo({ mode: "scaled", x1: 0.578, y1: 0.172, x2: 0.574, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1622.morphTo({ mode: "scaled", x1: 0.574, y1: 0.178, x2: 0.578, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1623.morphTo({ mode: "scaled", x1: 0.578, y1: 0.185, x2: 0.585, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1624.morphTo({ mode: "scaled", x1: 0.585, y1: 0.185, x2: 0.589, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1625.morphTo({ mode: "scaled", x1: 0.589, y1: 0.178, x2: 0.593, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1626.morphTo({ mode: "scaled", x1: 0.593, y1: 0.185, x2: 0.6, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1627.morphTo({ mode: "scaled", x1: 0.6, y1: 0.185, x2: 0.596, y2: 0.191 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1628.morphTo({ mode: "scaled", x1: 0.596, y1: 0.191, x2: 0.6, y2: 0.197 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1629.morphTo({ mode: "scaled", x1: 0.6, y1: 0.197, x2: 0.593, y2: 0.197 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1630.morphTo({ mode: "scaled", x1: 0.593, y1: 0.197, x2: 0.589, y2: 0.204 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1631.morphTo({ mode: "scaled", x1: 0.589, y1: 0.204, x2: 0.593, y2: 0.21 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1632.morphTo({ mode: "scaled", x1: 0.593, y1: 0.21, x2: 0.6, y2: 0.21 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1633.morphTo({ mode: "scaled", x1: 0.6, y1: 0.21, x2: 0.596, y2: 0.217 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1634.morphTo({ mode: "scaled", x1: 0.596, y1: 0.217, x2: 0.6, y2: 0.223 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1635.morphTo({ mode: "scaled", x1: 0.6, y1: 0.223, x2: 0.593, y2: 0.223 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1636.morphTo({ mode: "scaled", x1: 0.593, y1: 0.223, x2: 0.589, y2: 0.229 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1637.morphTo({ mode: "scaled", x1: 0.589, y1: 0.229, x2: 0.585, y2: 0.223 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1638.morphTo({ mode: "scaled", x1: 0.585, y1: 0.223, x2: 0.578, y2: 0.223 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1639.morphTo({ mode: "scaled", x1: 0.578, y1: 0.223, x2: 0.574, y2: 0.229 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1640.morphTo({ mode: "scaled", x1: 0.574, y1: 0.229, x2: 0.578, y2: 0.236 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1641.morphTo({ mode: "scaled", x1: 0.578, y1: 0.236, x2: 0.57, y2: 0.236 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1642.morphTo({ mode: "scaled", x1: 0.57, y1: 0.236, x2: 0.567, y2: 0.242 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1643.morphTo({ mode: "scaled", x1: 0.567, y1: 0.242, x2: 0.57, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1644.morphTo({ mode: "scaled", x1: 0.57, y1: 0.249, x2: 0.578, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1645.morphTo({ mode: "scaled", x1: 0.578, y1: 0.249, x2: 0.574, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1646.morphTo({ mode: "scaled", x1: 0.574, y1: 0.255, x2: 0.578, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1647.morphTo({ mode: "scaled", x1: 0.578, y1: 0.262, x2: 0.585, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1648.morphTo({ mode: "scaled", x1: 0.585, y1: 0.262, x2: 0.589, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1649.morphTo({ mode: "scaled", x1: 0.589, y1: 0.255, x2: 0.593, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1650.morphTo({ mode: "scaled", x1: 0.593, y1: 0.262, x2: 0.6, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1651.morphTo({ mode: "scaled", x1: 0.6, y1: 0.262, x2: 0.596, y2: 0.268 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1652.morphTo({ mode: "scaled", x1: 0.596, y1: 0.268, x2: 0.6, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1653.morphTo({ mode: "scaled", x1: 0.6, y1: 0.274, x2: 0.593, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1654.morphTo({ mode: "scaled", x1: 0.593, y1: 0.274, x2: 0.589, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1655.morphTo({ mode: "scaled", x1: 0.589, y1: 0.281, x2: 0.593, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1656.morphTo({ mode: "scaled", x1: 0.593, y1: 0.287, x2: 0.6, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1657.morphTo({ mode: "scaled", x1: 0.6, y1: 0.287, x2: 0.596, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1658.morphTo({ mode: "scaled", x1: 0.596, y1: 0.294, x2: 0.6, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1659.morphTo({ mode: "scaled", x1: 0.6, y1: 0.3, x2: 0.607, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1660.morphTo({ mode: "scaled", x1: 0.607, y1: 0.3, x2: 0.611, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1661.morphTo({ mode: "scaled", x1: 0.611, y1: 0.294, x2: 0.615, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1662.morphTo({ mode: "scaled", x1: 0.615, y1: 0.3, x2: 0.622, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1663.morphTo({ mode: "scaled", x1: 0.622, y1: 0.3, x2: 0.626, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1664.morphTo({ mode: "scaled", x1: 0.626, y1: 0.294, x2: 0.622, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1665.morphTo({ mode: "scaled", x1: 0.622, y1: 0.287, x2: 0.63, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1666.morphTo({ mode: "scaled", x1: 0.63, y1: 0.287, x2: 0.633, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1667.morphTo({ mode: "scaled", x1: 0.633, y1: 0.281, x2: 0.637, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1668.morphTo({ mode: "scaled", x1: 0.637, y1: 0.287, x2: 0.644, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1669.morphTo({ mode: "scaled", x1: 0.644, y1: 0.287, x2: 0.641, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1670.morphTo({ mode: "scaled", x1: 0.641, y1: 0.294, x2: 0.644, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1671.morphTo({ mode: "scaled", x1: 0.644, y1: 0.3, x2: 0.652, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1672.morphTo({ mode: "scaled", x1: 0.652, y1: 0.3, x2: 0.656, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1673.morphTo({ mode: "scaled", x1: 0.656, y1: 0.294, x2: 0.659, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1674.morphTo({ mode: "scaled", x1: 0.659, y1: 0.3, x2: 0.667, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1675.morphTo({ mode: "scaled", x1: 0.667, y1: 0.3, x2: 0.67, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1676.morphTo({ mode: "scaled", x1: 0.67, y1: 0.294, x2: 0.667, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1677.morphTo({ mode: "scaled", x1: 0.667, y1: 0.287, x2: 0.674, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1678.morphTo({ mode: "scaled", x1: 0.674, y1: 0.287, x2: 0.678, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1679.morphTo({ mode: "scaled", x1: 0.678, y1: 0.281, x2: 0.674, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1680.morphTo({ mode: "scaled", x1: 0.674, y1: 0.274, x2: 0.667, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1681.morphTo({ mode: "scaled", x1: 0.667, y1: 0.274, x2: 0.67, y2: 0.268 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1682.morphTo({ mode: "scaled", x1: 0.67, y1: 0.268, x2: 0.667, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1683.morphTo({ mode: "scaled", x1: 0.667, y1: 0.262, x2: 0.674, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1684.morphTo({ mode: "scaled", x1: 0.674, y1: 0.262, x2: 0.678, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1685.morphTo({ mode: "scaled", x1: 0.678, y1: 0.255, x2: 0.681, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1686.morphTo({ mode: "scaled", x1: 0.681, y1: 0.262, x2: 0.689, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1687.morphTo({ mode: "scaled", x1: 0.689, y1: 0.262, x2: 0.693, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1688.morphTo({ mode: "scaled", x1: 0.693, y1: 0.255, x2: 0.689, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1689.morphTo({ mode: "scaled", x1: 0.689, y1: 0.249, x2: 0.696, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1690.morphTo({ mode: "scaled", x1: 0.696, y1: 0.249, x2: 0.7, y2: 0.242 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1691.morphTo({ mode: "scaled", x1: 0.7, y1: 0.242, x2: 0.704, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1692.morphTo({ mode: "scaled", x1: 0.704, y1: 0.249, x2: 0.711, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1693.morphTo({ mode: "scaled", x1: 0.711, y1: 0.249, x2: 0.707, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1694.morphTo({ mode: "scaled", x1: 0.707, y1: 0.255, x2: 0.711, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1695.morphTo({ mode: "scaled", x1: 0.711, y1: 0.262, x2: 0.719, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1696.morphTo({ mode: "scaled", x1: 0.719, y1: 0.262, x2: 0.722, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1697.morphTo({ mode: "scaled", x1: 0.722, y1: 0.255, x2: 0.726, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1698.morphTo({ mode: "scaled", x1: 0.726, y1: 0.262, x2: 0.733, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1699.morphTo({ mode: "scaled", x1: 0.733, y1: 0.262, x2: 0.73, y2: 0.268 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1700.morphTo({ mode: "scaled", x1: 0.73, y1: 0.268, x2: 0.733, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1701.morphTo({ mode: "scaled", x1: 0.733, y1: 0.274, x2: 0.726, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1702.morphTo({ mode: "scaled", x1: 0.726, y1: 0.274, x2: 0.722, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1703.morphTo({ mode: "scaled", x1: 0.722, y1: 0.281, x2: 0.726, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1704.morphTo({ mode: "scaled", x1: 0.726, y1: 0.287, x2: 0.733, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1705.morphTo({ mode: "scaled", x1: 0.733, y1: 0.287, x2: 0.73, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1706.morphTo({ mode: "scaled", x1: 0.73, y1: 0.294, x2: 0.733, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1707.morphTo({ mode: "scaled", x1: 0.733, y1: 0.3, x2: 0.741, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1708.morphTo({ mode: "scaled", x1: 0.741, y1: 0.3, x2: 0.744, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1709.morphTo({ mode: "scaled", x1: 0.744, y1: 0.294, x2: 0.748, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1710.morphTo({ mode: "scaled", x1: 0.748, y1: 0.3, x2: 0.756, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1711.morphTo({ mode: "scaled", x1: 0.756, y1: 0.3, x2: 0.759, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1712.morphTo({ mode: "scaled", x1: 0.759, y1: 0.294, x2: 0.756, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1713.morphTo({ mode: "scaled", x1: 0.756, y1: 0.287, x2: 0.763, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1714.morphTo({ mode: "scaled", x1: 0.763, y1: 0.287, x2: 0.767, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1715.morphTo({ mode: "scaled", x1: 0.767, y1: 0.281, x2: 0.77, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1716.morphTo({ mode: "scaled", x1: 0.77, y1: 0.287, x2: 0.778, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1717.morphTo({ mode: "scaled", x1: 0.778, y1: 0.287, x2: 0.774, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1718.morphTo({ mode: "scaled", x1: 0.774, y1: 0.294, x2: 0.778, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1719.morphTo({ mode: "scaled", x1: 0.778, y1: 0.3, x2: 0.785, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1720.morphTo({ mode: "scaled", x1: 0.785, y1: 0.3, x2: 0.789, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1721.morphTo({ mode: "scaled", x1: 0.789, y1: 0.294, x2: 0.793, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1722.morphTo({ mode: "scaled", x1: 0.793, y1: 0.3, x2: 0.8, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1723.morphTo({ mode: "scaled", x1: 0.8, y1: 0.3, x2: 0.796, y2: 0.306 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1724.morphTo({ mode: "scaled", x1: 0.796, y1: 0.306, x2: 0.8, y2: 0.313 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1725.morphTo({ mode: "scaled", x1: 0.8, y1: 0.313, x2: 0.793, y2: 0.313 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1726.morphTo({ mode: "scaled", x1: 0.793, y1: 0.313, x2: 0.789, y2: 0.319 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1727.morphTo({ mode: "scaled", x1: 0.789, y1: 0.319, x2: 0.793, y2: 0.326 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1728.morphTo({ mode: "scaled", x1: 0.793, y1: 0.326, x2: 0.8, y2: 0.326 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1729.morphTo({ mode: "scaled", x1: 0.8, y1: 0.326, x2: 0.796, y2: 0.332 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1730.morphTo({ mode: "scaled", x1: 0.796, y1: 0.332, x2: 0.8, y2: 0.338 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1731.morphTo({ mode: "scaled", x1: 0.8, y1: 0.338, x2: 0.793, y2: 0.338 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1732.morphTo({ mode: "scaled", x1: 0.793, y1: 0.338, x2: 0.789, y2: 0.345 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1733.morphTo({ mode: "scaled", x1: 0.789, y1: 0.345, x2: 0.785, y2: 0.338 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1734.morphTo({ mode: "scaled", x1: 0.785, y1: 0.338, x2: 0.778, y2: 0.338 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1735.morphTo({ mode: "scaled", x1: 0.778, y1: 0.338, x2: 0.774, y2: 0.345 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1736.morphTo({ mode: "scaled", x1: 0.774, y1: 0.345, x2: 0.778, y2: 0.351 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1737.morphTo({ mode: "scaled", x1: 0.778, y1: 0.351, x2: 0.77, y2: 0.351 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1738.morphTo({ mode: "scaled", x1: 0.77, y1: 0.351, x2: 0.767, y2: 0.358 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1739.morphTo({ mode: "scaled", x1: 0.767, y1: 0.358, x2: 0.77, y2: 0.364 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1740.morphTo({ mode: "scaled", x1: 0.77, y1: 0.364, x2: 0.778, y2: 0.364 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1741.morphTo({ mode: "scaled", x1: 0.778, y1: 0.364, x2: 0.774, y2: 0.371 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1742.morphTo({ mode: "scaled", x1: 0.774, y1: 0.371, x2: 0.778, y2: 0.377 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1743.morphTo({ mode: "scaled", x1: 0.778, y1: 0.377, x2: 0.785, y2: 0.377 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1744.morphTo({ mode: "scaled", x1: 0.785, y1: 0.377, x2: 0.789, y2: 0.371 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1745.morphTo({ mode: "scaled", x1: 0.789, y1: 0.371, x2: 0.793, y2: 0.377 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1746.morphTo({ mode: "scaled", x1: 0.793, y1: 0.377, x2: 0.8, y2: 0.377 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1747.morphTo({ mode: "scaled", x1: 0.8, y1: 0.377, x2: 0.796, y2: 0.383 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1748.morphTo({ mode: "scaled", x1: 0.796, y1: 0.383, x2: 0.8, y2: 0.39 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1749.morphTo({ mode: "scaled", x1: 0.8, y1: 0.39, x2: 0.793, y2: 0.39 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1750.morphTo({ mode: "scaled", x1: 0.793, y1: 0.39, x2: 0.789, y2: 0.396 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1751.morphTo({ mode: "scaled", x1: 0.789, y1: 0.396, x2: 0.793, y2: 0.403 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1752.morphTo({ mode: "scaled", x1: 0.793, y1: 0.403, x2: 0.8, y2: 0.403 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1753.morphTo({ mode: "scaled", x1: 0.8, y1: 0.403, x2: 0.796, y2: 0.409 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1754.morphTo({ mode: "scaled", x1: 0.796, y1: 0.409, x2: 0.8, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1755.morphTo({ mode: "scaled", x1: 0.8, y1: 0.415, x2: 0.793, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1756.morphTo({ mode: "scaled", x1: 0.793, y1: 0.415, x2: 0.789, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1757.morphTo({ mode: "scaled", x1: 0.789, y1: 0.422, x2: 0.785, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1758.morphTo({ mode: "scaled", x1: 0.785, y1: 0.415, x2: 0.778, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1759.morphTo({ mode: "scaled", x1: 0.778, y1: 0.415, x2: 0.774, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1760.morphTo({ mode: "scaled", x1: 0.774, y1: 0.422, x2: 0.778, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1761.morphTo({ mode: "scaled", x1: 0.778, y1: 0.428, x2: 0.77, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1762.morphTo({ mode: "scaled", x1: 0.77, y1: 0.428, x2: 0.767, y2: 0.435 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1763.morphTo({ mode: "scaled", x1: 0.767, y1: 0.435, x2: 0.763, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1764.morphTo({ mode: "scaled", x1: 0.763, y1: 0.428, x2: 0.756, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1765.morphTo({ mode: "scaled", x1: 0.756, y1: 0.428, x2: 0.759, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1766.morphTo({ mode: "scaled", x1: 0.759, y1: 0.422, x2: 0.756, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1767.morphTo({ mode: "scaled", x1: 0.756, y1: 0.415, x2: 0.748, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1768.morphTo({ mode: "scaled", x1: 0.748, y1: 0.415, x2: 0.744, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1769.morphTo({ mode: "scaled", x1: 0.744, y1: 0.422, x2: 0.741, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1770.morphTo({ mode: "scaled", x1: 0.741, y1: 0.415, x2: 0.733, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1771.morphTo({ mode: "scaled", x1: 0.733, y1: 0.415, x2: 0.73, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1772.morphTo({ mode: "scaled", x1: 0.73, y1: 0.422, x2: 0.733, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1773.morphTo({ mode: "scaled", x1: 0.733, y1: 0.428, x2: 0.726, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1774.morphTo({ mode: "scaled", x1: 0.726, y1: 0.428, x2: 0.722, y2: 0.435 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1775.morphTo({ mode: "scaled", x1: 0.722, y1: 0.435, x2: 0.726, y2: 0.441 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1776.morphTo({ mode: "scaled", x1: 0.726, y1: 0.441, x2: 0.733, y2: 0.441 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1777.morphTo({ mode: "scaled", x1: 0.733, y1: 0.441, x2: 0.73, y2: 0.448 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1778.morphTo({ mode: "scaled", x1: 0.73, y1: 0.448, x2: 0.733, y2: 0.454 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1779.morphTo({ mode: "scaled", x1: 0.733, y1: 0.454, x2: 0.726, y2: 0.454 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1780.morphTo({ mode: "scaled", x1: 0.726, y1: 0.454, x2: 0.722, y2: 0.46 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1781.morphTo({ mode: "scaled", x1: 0.722, y1: 0.46, x2: 0.719, y2: 0.454 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1782.morphTo({ mode: "scaled", x1: 0.719, y1: 0.454, x2: 0.711, y2: 0.454 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1783.morphTo({ mode: "scaled", x1: 0.711, y1: 0.454, x2: 0.707, y2: 0.46 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1784.morphTo({ mode: "scaled", x1: 0.707, y1: 0.46, x2: 0.711, y2: 0.467 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1785.morphTo({ mode: "scaled", x1: 0.711, y1: 0.467, x2: 0.704, y2: 0.467 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1786.morphTo({ mode: "scaled", x1: 0.704, y1: 0.467, x2: 0.7, y2: 0.473 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1787.morphTo({ mode: "scaled", x1: 0.7, y1: 0.473, x2: 0.704, y2: 0.48 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1788.morphTo({ mode: "scaled", x1: 0.704, y1: 0.48, x2: 0.711, y2: 0.48 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1789.morphTo({ mode: "scaled", x1: 0.711, y1: 0.48, x2: 0.707, y2: 0.486 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1790.morphTo({ mode: "scaled", x1: 0.707, y1: 0.486, x2: 0.711, y2: 0.492 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1791.morphTo({ mode: "scaled", x1: 0.711, y1: 0.492, x2: 0.719, y2: 0.492 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1792.morphTo({ mode: "scaled", x1: 0.719, y1: 0.492, x2: 0.722, y2: 0.486 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1793.morphTo({ mode: "scaled", x1: 0.722, y1: 0.486, x2: 0.726, y2: 0.492 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1794.morphTo({ mode: "scaled", x1: 0.726, y1: 0.492, x2: 0.733, y2: 0.492 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1795.morphTo({ mode: "scaled", x1: 0.733, y1: 0.492, x2: 0.73, y2: 0.499 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1796.morphTo({ mode: "scaled", x1: 0.73, y1: 0.499, x2: 0.733, y2: 0.505 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1797.morphTo({ mode: "scaled", x1: 0.733, y1: 0.505, x2: 0.726, y2: 0.505 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1798.morphTo({ mode: "scaled", x1: 0.726, y1: 0.505, x2: 0.722, y2: 0.512 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1799.morphTo({ mode: "scaled", x1: 0.722, y1: 0.512, x2: 0.726, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1800.morphTo({ mode: "scaled", x1: 0.726, y1: 0.518, x2: 0.733, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1801.morphTo({ mode: "scaled", x1: 0.733, y1: 0.518, x2: 0.73, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1802.morphTo({ mode: "scaled", x1: 0.73, y1: 0.525, x2: 0.733, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1803.morphTo({ mode: "scaled", x1: 0.733, y1: 0.531, x2: 0.741, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1804.morphTo({ mode: "scaled", x1: 0.741, y1: 0.531, x2: 0.744, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1805.morphTo({ mode: "scaled", x1: 0.744, y1: 0.525, x2: 0.748, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1806.morphTo({ mode: "scaled", x1: 0.748, y1: 0.531, x2: 0.756, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1807.morphTo({ mode: "scaled", x1: 0.756, y1: 0.531, x2: 0.759, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1808.morphTo({ mode: "scaled", x1: 0.759, y1: 0.525, x2: 0.756, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1809.morphTo({ mode: "scaled", x1: 0.756, y1: 0.518, x2: 0.763, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1810.morphTo({ mode: "scaled", x1: 0.763, y1: 0.518, x2: 0.767, y2: 0.512 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1811.morphTo({ mode: "scaled", x1: 0.767, y1: 0.512, x2: 0.77, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1812.morphTo({ mode: "scaled", x1: 0.77, y1: 0.518, x2: 0.778, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1813.morphTo({ mode: "scaled", x1: 0.778, y1: 0.518, x2: 0.774, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1814.morphTo({ mode: "scaled", x1: 0.774, y1: 0.525, x2: 0.778, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1815.morphTo({ mode: "scaled", x1: 0.778, y1: 0.531, x2: 0.785, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1816.morphTo({ mode: "scaled", x1: 0.785, y1: 0.531, x2: 0.789, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1817.morphTo({ mode: "scaled", x1: 0.789, y1: 0.525, x2: 0.793, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1818.morphTo({ mode: "scaled", x1: 0.793, y1: 0.531, x2: 0.8, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1819.morphTo({ mode: "scaled", x1: 0.8, y1: 0.531, x2: 0.796, y2: 0.537 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1820.morphTo({ mode: "scaled", x1: 0.796, y1: 0.537, x2: 0.8, y2: 0.544 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1821.morphTo({ mode: "scaled", x1: 0.8, y1: 0.544, x2: 0.793, y2: 0.544 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1822.morphTo({ mode: "scaled", x1: 0.793, y1: 0.544, x2: 0.789, y2: 0.55 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1823.morphTo({ mode: "scaled", x1: 0.789, y1: 0.55, x2: 0.793, y2: 0.557 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1824.morphTo({ mode: "scaled", x1: 0.793, y1: 0.557, x2: 0.8, y2: 0.557 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1825.morphTo({ mode: "scaled", x1: 0.8, y1: 0.557, x2: 0.796, y2: 0.563 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1826.morphTo({ mode: "scaled", x1: 0.796, y1: 0.563, x2: 0.8, y2: 0.569 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1827.morphTo({ mode: "scaled", x1: 0.8, y1: 0.569, x2: 0.793, y2: 0.569 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1828.morphTo({ mode: "scaled", x1: 0.793, y1: 0.569, x2: 0.789, y2: 0.576 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1829.morphTo({ mode: "scaled", x1: 0.789, y1: 0.576, x2: 0.785, y2: 0.569 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1830.morphTo({ mode: "scaled", x1: 0.785, y1: 0.569, x2: 0.778, y2: 0.569 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1831.morphTo({ mode: "scaled", x1: 0.778, y1: 0.569, x2: 0.774, y2: 0.576 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1832.morphTo({ mode: "scaled", x1: 0.774, y1: 0.576, x2: 0.778, y2: 0.582 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1833.morphTo({ mode: "scaled", x1: 0.778, y1: 0.582, x2: 0.77, y2: 0.582 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1834.morphTo({ mode: "scaled", x1: 0.77, y1: 0.582, x2: 0.767, y2: 0.589 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1835.morphTo({ mode: "scaled", x1: 0.767, y1: 0.589, x2: 0.77, y2: 0.595 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1836.morphTo({ mode: "scaled", x1: 0.77, y1: 0.595, x2: 0.778, y2: 0.595 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1837.morphTo({ mode: "scaled", x1: 0.778, y1: 0.595, x2: 0.774, y2: 0.602 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1838.morphTo({ mode: "scaled", x1: 0.774, y1: 0.602, x2: 0.778, y2: 0.608 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1839.morphTo({ mode: "scaled", x1: 0.778, y1: 0.608, x2: 0.785, y2: 0.608 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1840.morphTo({ mode: "scaled", x1: 0.785, y1: 0.608, x2: 0.789, y2: 0.602 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1841.morphTo({ mode: "scaled", x1: 0.789, y1: 0.602, x2: 0.793, y2: 0.608 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1842.morphTo({ mode: "scaled", x1: 0.793, y1: 0.608, x2: 0.8, y2: 0.608 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1843.morphTo({ mode: "scaled", x1: 0.8, y1: 0.608, x2: 0.796, y2: 0.614 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1844.morphTo({ mode: "scaled", x1: 0.796, y1: 0.614, x2: 0.8, y2: 0.621 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1845.morphTo({ mode: "scaled", x1: 0.8, y1: 0.621, x2: 0.793, y2: 0.621 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1846.morphTo({ mode: "scaled", x1: 0.793, y1: 0.621, x2: 0.789, y2: 0.627 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1847.morphTo({ mode: "scaled", x1: 0.789, y1: 0.627, x2: 0.793, y2: 0.634 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1848.morphTo({ mode: "scaled", x1: 0.793, y1: 0.634, x2: 0.8, y2: 0.634 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1849.morphTo({ mode: "scaled", x1: 0.8, y1: 0.634, x2: 0.796, y2: 0.64 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1850.morphTo({ mode: "scaled", x1: 0.796, y1: 0.64, x2: 0.8, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1851.morphTo({ mode: "scaled", x1: 0.8, y1: 0.646, x2: 0.793, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1852.morphTo({ mode: "scaled", x1: 0.793, y1: 0.646, x2: 0.789, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1853.morphTo({ mode: "scaled", x1: 0.789, y1: 0.653, x2: 0.785, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1854.morphTo({ mode: "scaled", x1: 0.785, y1: 0.646, x2: 0.778, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1855.morphTo({ mode: "scaled", x1: 0.778, y1: 0.646, x2: 0.774, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1856.morphTo({ mode: "scaled", x1: 0.774, y1: 0.653, x2: 0.778, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1857.morphTo({ mode: "scaled", x1: 0.778, y1: 0.659, x2: 0.77, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1858.morphTo({ mode: "scaled", x1: 0.77, y1: 0.659, x2: 0.767, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1859.morphTo({ mode: "scaled", x1: 0.767, y1: 0.666, x2: 0.763, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1860.morphTo({ mode: "scaled", x1: 0.763, y1: 0.659, x2: 0.756, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1861.morphTo({ mode: "scaled", x1: 0.756, y1: 0.659, x2: 0.759, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1862.morphTo({ mode: "scaled", x1: 0.759, y1: 0.653, x2: 0.756, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1863.morphTo({ mode: "scaled", x1: 0.756, y1: 0.646, x2: 0.748, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1864.morphTo({ mode: "scaled", x1: 0.748, y1: 0.646, x2: 0.744, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1865.morphTo({ mode: "scaled", x1: 0.744, y1: 0.653, x2: 0.741, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1866.morphTo({ mode: "scaled", x1: 0.741, y1: 0.646, x2: 0.733, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1867.morphTo({ mode: "scaled", x1: 0.733, y1: 0.646, x2: 0.73, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1868.morphTo({ mode: "scaled", x1: 0.73, y1: 0.653, x2: 0.733, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1869.morphTo({ mode: "scaled", x1: 0.733, y1: 0.659, x2: 0.726, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1870.morphTo({ mode: "scaled", x1: 0.726, y1: 0.659, x2: 0.722, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1871.morphTo({ mode: "scaled", x1: 0.722, y1: 0.666, x2: 0.726, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1872.morphTo({ mode: "scaled", x1: 0.726, y1: 0.672, x2: 0.733, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1873.morphTo({ mode: "scaled", x1: 0.733, y1: 0.672, x2: 0.73, y2: 0.678 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1874.morphTo({ mode: "scaled", x1: 0.73, y1: 0.678, x2: 0.733, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1875.morphTo({ mode: "scaled", x1: 0.733, y1: 0.685, x2: 0.726, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1876.morphTo({ mode: "scaled", x1: 0.726, y1: 0.685, x2: 0.722, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1877.morphTo({ mode: "scaled", x1: 0.722, y1: 0.691, x2: 0.719, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1878.morphTo({ mode: "scaled", x1: 0.719, y1: 0.685, x2: 0.711, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1879.morphTo({ mode: "scaled", x1: 0.711, y1: 0.685, x2: 0.707, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1880.morphTo({ mode: "scaled", x1: 0.707, y1: 0.691, x2: 0.711, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1881.morphTo({ mode: "scaled", x1: 0.711, y1: 0.698, x2: 0.704, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1882.morphTo({ mode: "scaled", x1: 0.704, y1: 0.698, x2: 0.7, y2: 0.704 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1883.morphTo({ mode: "scaled", x1: 0.7, y1: 0.704, x2: 0.696, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1884.morphTo({ mode: "scaled", x1: 0.696, y1: 0.698, x2: 0.689, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1885.morphTo({ mode: "scaled", x1: 0.689, y1: 0.698, x2: 0.693, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1886.morphTo({ mode: "scaled", x1: 0.693, y1: 0.691, x2: 0.689, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1887.morphTo({ mode: "scaled", x1: 0.689, y1: 0.685, x2: 0.681, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1888.morphTo({ mode: "scaled", x1: 0.681, y1: 0.685, x2: 0.678, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1889.morphTo({ mode: "scaled", x1: 0.678, y1: 0.691, x2: 0.674, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1890.morphTo({ mode: "scaled", x1: 0.674, y1: 0.685, x2: 0.667, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1891.morphTo({ mode: "scaled", x1: 0.667, y1: 0.685, x2: 0.67, y2: 0.678 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1892.morphTo({ mode: "scaled", x1: 0.67, y1: 0.678, x2: 0.667, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1893.morphTo({ mode: "scaled", x1: 0.667, y1: 0.672, x2: 0.674, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1894.morphTo({ mode: "scaled", x1: 0.674, y1: 0.672, x2: 0.678, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1895.morphTo({ mode: "scaled", x1: 0.678, y1: 0.666, x2: 0.674, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1896.morphTo({ mode: "scaled", x1: 0.674, y1: 0.659, x2: 0.667, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1897.morphTo({ mode: "scaled", x1: 0.667, y1: 0.659, x2: 0.67, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1898.morphTo({ mode: "scaled", x1: 0.67, y1: 0.653, x2: 0.667, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1899.morphTo({ mode: "scaled", x1: 0.667, y1: 0.646, x2: 0.659, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1900.morphTo({ mode: "scaled", x1: 0.659, y1: 0.646, x2: 0.656, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1901.morphTo({ mode: "scaled", x1: 0.656, y1: 0.653, x2: 0.652, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1902.morphTo({ mode: "scaled", x1: 0.652, y1: 0.646, x2: 0.644, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1903.morphTo({ mode: "scaled", x1: 0.644, y1: 0.646, x2: 0.641, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1904.morphTo({ mode: "scaled", x1: 0.641, y1: 0.653, x2: 0.644, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1905.morphTo({ mode: "scaled", x1: 0.644, y1: 0.659, x2: 0.637, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1906.morphTo({ mode: "scaled", x1: 0.637, y1: 0.659, x2: 0.633, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1907.morphTo({ mode: "scaled", x1: 0.633, y1: 0.666, x2: 0.63, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1908.morphTo({ mode: "scaled", x1: 0.63, y1: 0.659, x2: 0.622, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1909.morphTo({ mode: "scaled", x1: 0.622, y1: 0.659, x2: 0.626, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1910.morphTo({ mode: "scaled", x1: 0.626, y1: 0.653, x2: 0.622, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1911.morphTo({ mode: "scaled", x1: 0.622, y1: 0.646, x2: 0.615, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1912.morphTo({ mode: "scaled", x1: 0.615, y1: 0.646, x2: 0.611, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1913.morphTo({ mode: "scaled", x1: 0.611, y1: 0.653, x2: 0.607, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1914.morphTo({ mode: "scaled", x1: 0.607, y1: 0.646, x2: 0.6, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1915.morphTo({ mode: "scaled", x1: 0.6, y1: 0.646, x2: 0.596, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1916.morphTo({ mode: "scaled", x1: 0.596, y1: 0.653, x2: 0.6, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1917.morphTo({ mode: "scaled", x1: 0.6, y1: 0.659, x2: 0.593, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1918.morphTo({ mode: "scaled", x1: 0.593, y1: 0.659, x2: 0.589, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1919.morphTo({ mode: "scaled", x1: 0.589, y1: 0.666, x2: 0.593, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1920.morphTo({ mode: "scaled", x1: 0.593, y1: 0.672, x2: 0.6, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1921.morphTo({ mode: "scaled", x1: 0.6, y1: 0.672, x2: 0.596, y2: 0.678 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1922.morphTo({ mode: "scaled", x1: 0.596, y1: 0.678, x2: 0.6, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1923.morphTo({ mode: "scaled", x1: 0.6, y1: 0.685, x2: 0.593, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1924.morphTo({ mode: "scaled", x1: 0.593, y1: 0.685, x2: 0.589, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1925.morphTo({ mode: "scaled", x1: 0.589, y1: 0.691, x2: 0.585, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1926.morphTo({ mode: "scaled", x1: 0.585, y1: 0.685, x2: 0.578, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1927.morphTo({ mode: "scaled", x1: 0.578, y1: 0.685, x2: 0.574, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1928.morphTo({ mode: "scaled", x1: 0.574, y1: 0.691, x2: 0.578, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1929.morphTo({ mode: "scaled", x1: 0.578, y1: 0.698, x2: 0.57, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1930.morphTo({ mode: "scaled", x1: 0.57, y1: 0.698, x2: 0.567, y2: 0.704 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1931.morphTo({ mode: "scaled", x1: 0.567, y1: 0.704, x2: 0.57, y2: 0.711 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1932.morphTo({ mode: "scaled", x1: 0.57, y1: 0.711, x2: 0.578, y2: 0.711 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1933.morphTo({ mode: "scaled", x1: 0.578, y1: 0.711, x2: 0.574, y2: 0.717 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1934.morphTo({ mode: "scaled", x1: 0.574, y1: 0.717, x2: 0.578, y2: 0.723 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1935.morphTo({ mode: "scaled", x1: 0.578, y1: 0.723, x2: 0.585, y2: 0.723 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1936.morphTo({ mode: "scaled", x1: 0.585, y1: 0.723, x2: 0.589, y2: 0.717 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1937.morphTo({ mode: "scaled", x1: 0.589, y1: 0.717, x2: 0.593, y2: 0.723 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1938.morphTo({ mode: "scaled", x1: 0.593, y1: 0.723, x2: 0.6, y2: 0.723 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1939.morphTo({ mode: "scaled", x1: 0.6, y1: 0.723, x2: 0.596, y2: 0.73 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1940.morphTo({ mode: "scaled", x1: 0.596, y1: 0.73, x2: 0.6, y2: 0.736 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1941.morphTo({ mode: "scaled", x1: 0.6, y1: 0.736, x2: 0.593, y2: 0.736 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1942.morphTo({ mode: "scaled", x1: 0.593, y1: 0.736, x2: 0.589, y2: 0.743 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1943.morphTo({ mode: "scaled", x1: 0.589, y1: 0.743, x2: 0.593, y2: 0.749 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1944.morphTo({ mode: "scaled", x1: 0.593, y1: 0.749, x2: 0.6, y2: 0.749 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1945.morphTo({ mode: "scaled", x1: 0.6, y1: 0.749, x2: 0.596, y2: 0.755 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1946.morphTo({ mode: "scaled", x1: 0.596, y1: 0.755, x2: 0.6, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1947.morphTo({ mode: "scaled", x1: 0.6, y1: 0.762, x2: 0.593, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1948.morphTo({ mode: "scaled", x1: 0.593, y1: 0.762, x2: 0.589, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1949.morphTo({ mode: "scaled", x1: 0.589, y1: 0.768, x2: 0.585, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1950.morphTo({ mode: "scaled", x1: 0.585, y1: 0.762, x2: 0.578, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1951.morphTo({ mode: "scaled", x1: 0.578, y1: 0.762, x2: 0.574, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1952.morphTo({ mode: "scaled", x1: 0.574, y1: 0.768, x2: 0.578, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1953.morphTo({ mode: "scaled", x1: 0.578, y1: 0.775, x2: 0.57, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1954.morphTo({ mode: "scaled", x1: 0.57, y1: 0.775, x2: 0.567, y2: 0.781 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1955.morphTo({ mode: "scaled", x1: 0.567, y1: 0.781, x2: 0.563, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1956.morphTo({ mode: "scaled", x1: 0.563, y1: 0.775, x2: 0.556, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1957.morphTo({ mode: "scaled", x1: 0.556, y1: 0.775, x2: 0.559, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1958.morphTo({ mode: "scaled", x1: 0.559, y1: 0.768, x2: 0.556, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1959.morphTo({ mode: "scaled", x1: 0.556, y1: 0.762, x2: 0.548, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1960.morphTo({ mode: "scaled", x1: 0.548, y1: 0.762, x2: 0.544, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1961.morphTo({ mode: "scaled", x1: 0.544, y1: 0.768, x2: 0.541, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1962.morphTo({ mode: "scaled", x1: 0.541, y1: 0.762, x2: 0.533, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1963.morphTo({ mode: "scaled", x1: 0.533, y1: 0.762, x2: 0.53, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1964.morphTo({ mode: "scaled", x1: 0.53, y1: 0.768, x2: 0.533, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1965.morphTo({ mode: "scaled", x1: 0.533, y1: 0.775, x2: 0.526, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1966.morphTo({ mode: "scaled", x1: 0.526, y1: 0.775, x2: 0.522, y2: 0.781 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1967.morphTo({ mode: "scaled", x1: 0.522, y1: 0.781, x2: 0.526, y2: 0.788 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1968.morphTo({ mode: "scaled", x1: 0.526, y1: 0.788, x2: 0.533, y2: 0.788 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1969.morphTo({ mode: "scaled", x1: 0.533, y1: 0.788, x2: 0.53, y2: 0.794 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1970.morphTo({ mode: "scaled", x1: 0.53, y1: 0.794, x2: 0.533, y2: 0.8 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1971.morphTo({ mode: "scaled", x1: 0.533, y1: 0.8, x2: 0.526, y2: 0.8 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1972.morphTo({ mode: "scaled", x1: 0.526, y1: 0.8, x2: 0.522, y2: 0.807 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1973.morphTo({ mode: "scaled", x1: 0.522, y1: 0.807, x2: 0.519, y2: 0.8 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1974.morphTo({ mode: "scaled", x1: 0.519, y1: 0.8, x2: 0.511, y2: 0.8 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1975.morphTo({ mode: "scaled", x1: 0.511, y1: 0.8, x2: 0.507, y2: 0.807 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1976.morphTo({ mode: "scaled", x1: 0.507, y1: 0.807, x2: 0.511, y2: 0.813 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1977.morphTo({ mode: "scaled", x1: 0.511, y1: 0.813, x2: 0.504, y2: 0.813 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1978.morphTo({ mode: "scaled", x1: 0.504, y1: 0.813, x2: 0.5, y2: 0.82 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1979.morphTo({ mode: "scaled", x1: 0.5, y1: 0.82, x2: 0.496, y2: 0.813 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1980.morphTo({ mode: "scaled", x1: 0.496, y1: 0.813, x2: 0.489, y2: 0.813 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1981.morphTo({ mode: "scaled", x1: 0.489, y1: 0.813, x2: 0.493, y2: 0.807 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1982.morphTo({ mode: "scaled", x1: 0.493, y1: 0.807, x2: 0.489, y2: 0.8 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1983.morphTo({ mode: "scaled", x1: 0.489, y1: 0.8, x2: 0.481, y2: 0.8 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1984.morphTo({ mode: "scaled", x1: 0.481, y1: 0.8, x2: 0.478, y2: 0.807 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1985.morphTo({ mode: "scaled", x1: 0.478, y1: 0.807, x2: 0.474, y2: 0.8 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1986.morphTo({ mode: "scaled", x1: 0.474, y1: 0.8, x2: 0.467, y2: 0.8 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1987.morphTo({ mode: "scaled", x1: 0.467, y1: 0.8, x2: 0.47, y2: 0.794 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1988.morphTo({ mode: "scaled", x1: 0.47, y1: 0.794, x2: 0.467, y2: 0.788 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1989.morphTo({ mode: "scaled", x1: 0.467, y1: 0.788, x2: 0.474, y2: 0.788 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1990.morphTo({ mode: "scaled", x1: 0.474, y1: 0.788, x2: 0.478, y2: 0.781 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1991.morphTo({ mode: "scaled", x1: 0.478, y1: 0.781, x2: 0.474, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1992.morphTo({ mode: "scaled", x1: 0.474, y1: 0.775, x2: 0.467, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1993.morphTo({ mode: "scaled", x1: 0.467, y1: 0.775, x2: 0.47, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1994.morphTo({ mode: "scaled", x1: 0.47, y1: 0.768, x2: 0.467, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1995.morphTo({ mode: "scaled", x1: 0.467, y1: 0.762, x2: 0.459, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1996.morphTo({ mode: "scaled", x1: 0.459, y1: 0.762, x2: 0.456, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1997.morphTo({ mode: "scaled", x1: 0.456, y1: 0.768, x2: 0.452, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1998.morphTo({ mode: "scaled", x1: 0.452, y1: 0.762, x2: 0.444, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1999.morphTo({ mode: "scaled", x1: 0.444, y1: 0.762, x2: 0.441, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2000.morphTo({ mode: "scaled", x1: 0.441, y1: 0.768, x2: 0.444, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2001.morphTo({ mode: "scaled", x1: 0.444, y1: 0.775, x2: 0.437, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2002.morphTo({ mode: "scaled", x1: 0.437, y1: 0.775, x2: 0.433, y2: 0.781 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2003.morphTo({ mode: "scaled", x1: 0.433, y1: 0.781, x2: 0.43, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2004.morphTo({ mode: "scaled", x1: 0.43, y1: 0.775, x2: 0.422, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2005.morphTo({ mode: "scaled", x1: 0.422, y1: 0.775, x2: 0.426, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2006.morphTo({ mode: "scaled", x1: 0.426, y1: 0.768, x2: 0.422, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2007.morphTo({ mode: "scaled", x1: 0.422, y1: 0.762, x2: 0.415, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2008.morphTo({ mode: "scaled", x1: 0.415, y1: 0.762, x2: 0.411, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2009.morphTo({ mode: "scaled", x1: 0.411, y1: 0.768, x2: 0.407, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2010.morphTo({ mode: "scaled", x1: 0.407, y1: 0.762, x2: 0.4, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2011.morphTo({ mode: "scaled", x1: 0.4, y1: 0.762, x2: 0.404, y2: 0.755 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2012.morphTo({ mode: "scaled", x1: 0.404, y1: 0.755, x2: 0.4, y2: 0.749 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2013.morphTo({ mode: "scaled", x1: 0.4, y1: 0.749, x2: 0.407, y2: 0.749 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2014.morphTo({ mode: "scaled", x1: 0.407, y1: 0.749, x2: 0.411, y2: 0.743 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2015.morphTo({ mode: "scaled", x1: 0.411, y1: 0.743, x2: 0.407, y2: 0.736 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2016.morphTo({ mode: "scaled", x1: 0.407, y1: 0.736, x2: 0.4, y2: 0.736 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2017.morphTo({ mode: "scaled", x1: 0.4, y1: 0.736, x2: 0.404, y2: 0.73 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2018.morphTo({ mode: "scaled", x1: 0.404, y1: 0.73, x2: 0.4, y2: 0.723 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2019.morphTo({ mode: "scaled", x1: 0.4, y1: 0.723, x2: 0.407, y2: 0.723 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2020.morphTo({ mode: "scaled", x1: 0.407, y1: 0.723, x2: 0.411, y2: 0.717 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2021.morphTo({ mode: "scaled", x1: 0.411, y1: 0.717, x2: 0.415, y2: 0.723 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2022.morphTo({ mode: "scaled", x1: 0.415, y1: 0.723, x2: 0.422, y2: 0.723 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2023.morphTo({ mode: "scaled", x1: 0.422, y1: 0.723, x2: 0.426, y2: 0.717 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2024.morphTo({ mode: "scaled", x1: 0.426, y1: 0.717, x2: 0.422, y2: 0.711 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2025.morphTo({ mode: "scaled", x1: 0.422, y1: 0.711, x2: 0.43, y2: 0.711 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2026.morphTo({ mode: "scaled", x1: 0.43, y1: 0.711, x2: 0.433, y2: 0.704 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2027.morphTo({ mode: "scaled", x1: 0.433, y1: 0.704, x2: 0.43, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2028.morphTo({ mode: "scaled", x1: 0.43, y1: 0.698, x2: 0.422, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2029.morphTo({ mode: "scaled", x1: 0.422, y1: 0.698, x2: 0.426, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2030.morphTo({ mode: "scaled", x1: 0.426, y1: 0.691, x2: 0.422, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2031.morphTo({ mode: "scaled", x1: 0.422, y1: 0.685, x2: 0.415, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2032.morphTo({ mode: "scaled", x1: 0.415, y1: 0.685, x2: 0.411, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2033.morphTo({ mode: "scaled", x1: 0.411, y1: 0.691, x2: 0.407, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2034.morphTo({ mode: "scaled", x1: 0.407, y1: 0.685, x2: 0.4, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2035.morphTo({ mode: "scaled", x1: 0.4, y1: 0.685, x2: 0.404, y2: 0.678 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2036.morphTo({ mode: "scaled", x1: 0.404, y1: 0.678, x2: 0.4, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2037.morphTo({ mode: "scaled", x1: 0.4, y1: 0.672, x2: 0.407, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2038.morphTo({ mode: "scaled", x1: 0.407, y1: 0.672, x2: 0.411, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2039.morphTo({ mode: "scaled", x1: 0.411, y1: 0.666, x2: 0.407, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2040.morphTo({ mode: "scaled", x1: 0.407, y1: 0.659, x2: 0.4, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2041.morphTo({ mode: "scaled", x1: 0.4, y1: 0.659, x2: 0.404, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2042.morphTo({ mode: "scaled", x1: 0.404, y1: 0.653, x2: 0.4, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2043.morphTo({ mode: "scaled", x1: 0.4, y1: 0.646, x2: 0.393, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2044.morphTo({ mode: "scaled", x1: 0.393, y1: 0.646, x2: 0.389, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2045.morphTo({ mode: "scaled", x1: 0.389, y1: 0.653, x2: 0.385, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2046.morphTo({ mode: "scaled", x1: 0.385, y1: 0.646, x2: 0.378, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2047.morphTo({ mode: "scaled", x1: 0.378, y1: 0.646, x2: 0.374, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2048.morphTo({ mode: "scaled", x1: 0.374, y1: 0.653, x2: 0.378, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2049.morphTo({ mode: "scaled", x1: 0.378, y1: 0.659, x2: 0.37, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2050.morphTo({ mode: "scaled", x1: 0.37, y1: 0.659, x2: 0.367, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2051.morphTo({ mode: "scaled", x1: 0.367, y1: 0.666, x2: 0.363, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2052.morphTo({ mode: "scaled", x1: 0.363, y1: 0.659, x2: 0.356, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2053.morphTo({ mode: "scaled", x1: 0.356, y1: 0.659, x2: 0.359, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2054.morphTo({ mode: "scaled", x1: 0.359, y1: 0.653, x2: 0.356, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2055.morphTo({ mode: "scaled", x1: 0.356, y1: 0.646, x2: 0.348, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2056.morphTo({ mode: "scaled", x1: 0.348, y1: 0.646, x2: 0.344, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2057.morphTo({ mode: "scaled", x1: 0.344, y1: 0.653, x2: 0.341, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2058.morphTo({ mode: "scaled", x1: 0.341, y1: 0.646, x2: 0.333, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2059.morphTo({ mode: "scaled", x1: 0.333, y1: 0.646, x2: 0.33, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2060.morphTo({ mode: "scaled", x1: 0.33, y1: 0.653, x2: 0.333, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2061.morphTo({ mode: "scaled", x1: 0.333, y1: 0.659, x2: 0.326, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2062.morphTo({ mode: "scaled", x1: 0.326, y1: 0.659, x2: 0.322, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2063.morphTo({ mode: "scaled", x1: 0.322, y1: 0.666, x2: 0.326, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2064.morphTo({ mode: "scaled", x1: 0.326, y1: 0.672, x2: 0.333, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2065.morphTo({ mode: "scaled", x1: 0.333, y1: 0.672, x2: 0.33, y2: 0.678 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2066.morphTo({ mode: "scaled", x1: 0.33, y1: 0.678, x2: 0.333, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2067.morphTo({ mode: "scaled", x1: 0.333, y1: 0.685, x2: 0.326, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2068.morphTo({ mode: "scaled", x1: 0.326, y1: 0.685, x2: 0.322, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2069.morphTo({ mode: "scaled", x1: 0.322, y1: 0.691, x2: 0.319, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2070.morphTo({ mode: "scaled", x1: 0.319, y1: 0.685, x2: 0.311, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2071.morphTo({ mode: "scaled", x1: 0.311, y1: 0.685, x2: 0.307, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2072.morphTo({ mode: "scaled", x1: 0.307, y1: 0.691, x2: 0.311, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2073.morphTo({ mode: "scaled", x1: 0.311, y1: 0.698, x2: 0.304, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2074.morphTo({ mode: "scaled", x1: 0.304, y1: 0.698, x2: 0.3, y2: 0.704 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2075.morphTo({ mode: "scaled", x1: 0.3, y1: 0.704, x2: 0.296, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2076.morphTo({ mode: "scaled", x1: 0.296, y1: 0.698, x2: 0.289, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2077.morphTo({ mode: "scaled", x1: 0.289, y1: 0.698, x2: 0.293, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2078.morphTo({ mode: "scaled", x1: 0.293, y1: 0.691, x2: 0.289, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2079.morphTo({ mode: "scaled", x1: 0.289, y1: 0.685, x2: 0.281, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2080.morphTo({ mode: "scaled", x1: 0.281, y1: 0.685, x2: 0.278, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2081.morphTo({ mode: "scaled", x1: 0.278, y1: 0.691, x2: 0.274, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2082.morphTo({ mode: "scaled", x1: 0.274, y1: 0.685, x2: 0.267, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2083.morphTo({ mode: "scaled", x1: 0.267, y1: 0.685, x2: 0.27, y2: 0.678 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2084.morphTo({ mode: "scaled", x1: 0.27, y1: 0.678, x2: 0.267, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2085.morphTo({ mode: "scaled", x1: 0.267, y1: 0.672, x2: 0.274, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2086.morphTo({ mode: "scaled", x1: 0.274, y1: 0.672, x2: 0.278, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2087.morphTo({ mode: "scaled", x1: 0.278, y1: 0.666, x2: 0.274, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2088.morphTo({ mode: "scaled", x1: 0.274, y1: 0.659, x2: 0.267, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2089.morphTo({ mode: "scaled", x1: 0.267, y1: 0.659, x2: 0.27, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2090.morphTo({ mode: "scaled", x1: 0.27, y1: 0.653, x2: 0.267, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2091.morphTo({ mode: "scaled", x1: 0.267, y1: 0.646, x2: 0.259, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2092.morphTo({ mode: "scaled", x1: 0.259, y1: 0.646, x2: 0.256, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2093.morphTo({ mode: "scaled", x1: 0.256, y1: 0.653, x2: 0.252, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2094.morphTo({ mode: "scaled", x1: 0.252, y1: 0.646, x2: 0.244, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2095.morphTo({ mode: "scaled", x1: 0.244, y1: 0.646, x2: 0.241, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2096.morphTo({ mode: "scaled", x1: 0.241, y1: 0.653, x2: 0.244, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2097.morphTo({ mode: "scaled", x1: 0.244, y1: 0.659, x2: 0.237, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2098.morphTo({ mode: "scaled", x1: 0.237, y1: 0.659, x2: 0.233, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2099.morphTo({ mode: "scaled", x1: 0.233, y1: 0.666, x2: 0.23, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2100.morphTo({ mode: "scaled", x1: 0.23, y1: 0.659, x2: 0.222, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2101.morphTo({ mode: "scaled", x1: 0.222, y1: 0.659, x2: 0.226, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2102.morphTo({ mode: "scaled", x1: 0.226, y1: 0.653, x2: 0.222, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2103.morphTo({ mode: "scaled", x1: 0.222, y1: 0.646, x2: 0.215, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2104.morphTo({ mode: "scaled", x1: 0.215, y1: 0.646, x2: 0.211, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2105.morphTo({ mode: "scaled", x1: 0.211, y1: 0.653, x2: 0.207, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2106.morphTo({ mode: "scaled", x1: 0.207, y1: 0.646, x2: 0.2, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2107.morphTo({ mode: "scaled", x1: 0.2, y1: 0.646, x2: 0.204, y2: 0.64 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2108.morphTo({ mode: "scaled", x1: 0.204, y1: 0.64, x2: 0.2, y2: 0.634 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2109.morphTo({ mode: "scaled", x1: 0.2, y1: 0.634, x2: 0.207, y2: 0.634 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2110.morphTo({ mode: "scaled", x1: 0.207, y1: 0.634, x2: 0.211, y2: 0.627 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2111.morphTo({ mode: "scaled", x1: 0.211, y1: 0.627, x2: 0.207, y2: 0.621 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2112.morphTo({ mode: "scaled", x1: 0.207, y1: 0.621, x2: 0.2, y2: 0.621 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2113.morphTo({ mode: "scaled", x1: 0.2, y1: 0.621, x2: 0.204, y2: 0.614 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2114.morphTo({ mode: "scaled", x1: 0.204, y1: 0.614, x2: 0.2, y2: 0.608 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2115.morphTo({ mode: "scaled", x1: 0.2, y1: 0.608, x2: 0.207, y2: 0.608 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2116.morphTo({ mode: "scaled", x1: 0.207, y1: 0.608, x2: 0.211, y2: 0.602 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2117.morphTo({ mode: "scaled", x1: 0.211, y1: 0.602, x2: 0.215, y2: 0.608 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2118.morphTo({ mode: "scaled", x1: 0.215, y1: 0.608, x2: 0.222, y2: 0.608 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2119.morphTo({ mode: "scaled", x1: 0.222, y1: 0.608, x2: 0.226, y2: 0.602 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2120.morphTo({ mode: "scaled", x1: 0.226, y1: 0.602, x2: 0.222, y2: 0.595 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2121.morphTo({ mode: "scaled", x1: 0.222, y1: 0.595, x2: 0.23, y2: 0.595 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2122.morphTo({ mode: "scaled", x1: 0.23, y1: 0.595, x2: 0.233, y2: 0.589 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2123.morphTo({ mode: "scaled", x1: 0.233, y1: 0.589, x2: 0.23, y2: 0.582 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2124.morphTo({ mode: "scaled", x1: 0.23, y1: 0.582, x2: 0.222, y2: 0.582 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2125.morphTo({ mode: "scaled", x1: 0.222, y1: 0.582, x2: 0.226, y2: 0.576 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2126.morphTo({ mode: "scaled", x1: 0.226, y1: 0.576, x2: 0.222, y2: 0.569 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2127.morphTo({ mode: "scaled", x1: 0.222, y1: 0.569, x2: 0.215, y2: 0.569 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2128.morphTo({ mode: "scaled", x1: 0.215, y1: 0.569, x2: 0.211, y2: 0.576 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2129.morphTo({ mode: "scaled", x1: 0.211, y1: 0.576, x2: 0.207, y2: 0.569 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2130.morphTo({ mode: "scaled", x1: 0.207, y1: 0.569, x2: 0.2, y2: 0.569 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2131.morphTo({ mode: "scaled", x1: 0.2, y1: 0.569, x2: 0.204, y2: 0.563 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2132.morphTo({ mode: "scaled", x1: 0.204, y1: 0.563, x2: 0.2, y2: 0.557 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2133.morphTo({ mode: "scaled", x1: 0.2, y1: 0.557, x2: 0.207, y2: 0.557 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2134.morphTo({ mode: "scaled", x1: 0.207, y1: 0.557, x2: 0.211, y2: 0.55 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2135.morphTo({ mode: "scaled", x1: 0.211, y1: 0.55, x2: 0.207, y2: 0.544 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2136.morphTo({ mode: "scaled", x1: 0.207, y1: 0.544, x2: 0.2, y2: 0.544 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2137.morphTo({ mode: "scaled", x1: 0.2, y1: 0.544, x2: 0.204, y2: 0.537 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2138.morphTo({ mode: "scaled", x1: 0.204, y1: 0.537, x2: 0.2, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2139.morphTo({ mode: "scaled", x1: 0.2, y1: 0.531, x2: 0.207, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2140.morphTo({ mode: "scaled", x1: 0.207, y1: 0.531, x2: 0.211, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2141.morphTo({ mode: "scaled", x1: 0.211, y1: 0.525, x2: 0.215, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2142.morphTo({ mode: "scaled", x1: 0.215, y1: 0.531, x2: 0.222, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2143.morphTo({ mode: "scaled", x1: 0.222, y1: 0.531, x2: 0.226, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2144.morphTo({ mode: "scaled", x1: 0.226, y1: 0.525, x2: 0.222, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2145.morphTo({ mode: "scaled", x1: 0.222, y1: 0.518, x2: 0.23, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2146.morphTo({ mode: "scaled", x1: 0.23, y1: 0.518, x2: 0.233, y2: 0.512 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2147.morphTo({ mode: "scaled", x1: 0.233, y1: 0.512, x2: 0.237, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2148.morphTo({ mode: "scaled", x1: 0.237, y1: 0.518, x2: 0.244, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2149.morphTo({ mode: "scaled", x1: 0.244, y1: 0.518, x2: 0.241, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2150.morphTo({ mode: "scaled", x1: 0.241, y1: 0.525, x2: 0.244, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2151.morphTo({ mode: "scaled", x1: 0.244, y1: 0.531, x2: 0.252, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2152.morphTo({ mode: "scaled", x1: 0.252, y1: 0.531, x2: 0.256, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2153.morphTo({ mode: "scaled", x1: 0.256, y1: 0.525, x2: 0.259, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2154.morphTo({ mode: "scaled", x1: 0.259, y1: 0.531, x2: 0.267, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2155.morphTo({ mode: "scaled", x1: 0.267, y1: 0.531, x2: 0.27, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2156.morphTo({ mode: "scaled", x1: 0.27, y1: 0.525, x2: 0.267, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2157.morphTo({ mode: "scaled", x1: 0.267, y1: 0.518, x2: 0.274, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2158.morphTo({ mode: "scaled", x1: 0.274, y1: 0.518, x2: 0.278, y2: 0.512 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2159.morphTo({ mode: "scaled", x1: 0.278, y1: 0.512, x2: 0.274, y2: 0.505 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2160.morphTo({ mode: "scaled", x1: 0.274, y1: 0.505, x2: 0.267, y2: 0.505 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2161.morphTo({ mode: "scaled", x1: 0.267, y1: 0.505, x2: 0.27, y2: 0.499 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2162.morphTo({ mode: "scaled", x1: 0.27, y1: 0.499, x2: 0.267, y2: 0.492 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2163.morphTo({ mode: "scaled", x1: 0.267, y1: 0.492, x2: 0.274, y2: 0.492 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2164.morphTo({ mode: "scaled", x1: 0.274, y1: 0.492, x2: 0.278, y2: 0.486 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2165.morphTo({ mode: "scaled", x1: 0.278, y1: 0.486, x2: 0.281, y2: 0.492 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2166.morphTo({ mode: "scaled", x1: 0.281, y1: 0.492, x2: 0.289, y2: 0.492 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2167.morphTo({ mode: "scaled", x1: 0.289, y1: 0.492, x2: 0.293, y2: 0.486 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2168.morphTo({ mode: "scaled", x1: 0.293, y1: 0.486, x2: 0.289, y2: 0.48 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2169.morphTo({ mode: "scaled", x1: 0.289, y1: 0.48, x2: 0.296, y2: 0.48 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2170.morphTo({ mode: "scaled", x1: 0.296, y1: 0.48, x2: 0.3, y2: 0.473 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2171.morphTo({ mode: "scaled", x1: 0.3, y1: 0.473, x2: 0.296, y2: 0.467 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2172.morphTo({ mode: "scaled", x1: 0.296, y1: 0.467, x2: 0.289, y2: 0.467 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2173.morphTo({ mode: "scaled", x1: 0.289, y1: 0.467, x2: 0.293, y2: 0.46 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2174.morphTo({ mode: "scaled", x1: 0.293, y1: 0.46, x2: 0.289, y2: 0.454 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2175.morphTo({ mode: "scaled", x1: 0.289, y1: 0.454, x2: 0.281, y2: 0.454 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2176.morphTo({ mode: "scaled", x1: 0.281, y1: 0.454, x2: 0.278, y2: 0.46 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2177.morphTo({ mode: "scaled", x1: 0.278, y1: 0.46, x2: 0.274, y2: 0.454 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2178.morphTo({ mode: "scaled", x1: 0.274, y1: 0.454, x2: 0.267, y2: 0.454 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2179.morphTo({ mode: "scaled", x1: 0.267, y1: 0.454, x2: 0.27, y2: 0.448 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2180.morphTo({ mode: "scaled", x1: 0.27, y1: 0.448, x2: 0.267, y2: 0.441 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2181.morphTo({ mode: "scaled", x1: 0.267, y1: 0.441, x2: 0.274, y2: 0.441 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2182.morphTo({ mode: "scaled", x1: 0.274, y1: 0.441, x2: 0.278, y2: 0.435 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2183.morphTo({ mode: "scaled", x1: 0.278, y1: 0.435, x2: 0.274, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2184.morphTo({ mode: "scaled", x1: 0.274, y1: 0.428, x2: 0.267, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2185.morphTo({ mode: "scaled", x1: 0.267, y1: 0.428, x2: 0.27, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2186.morphTo({ mode: "scaled", x1: 0.27, y1: 0.422, x2: 0.267, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2187.morphTo({ mode: "scaled", x1: 0.267, y1: 0.415, x2: 0.259, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2188.morphTo({ mode: "scaled", x1: 0.259, y1: 0.415, x2: 0.256, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2189.morphTo({ mode: "scaled", x1: 0.256, y1: 0.422, x2: 0.252, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2190.morphTo({ mode: "scaled", x1: 0.252, y1: 0.415, x2: 0.244, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2191.morphTo({ mode: "scaled", x1: 0.244, y1: 0.415, x2: 0.241, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2192.morphTo({ mode: "scaled", x1: 0.241, y1: 0.422, x2: 0.244, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2193.morphTo({ mode: "scaled", x1: 0.244, y1: 0.428, x2: 0.237, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2194.morphTo({ mode: "scaled", x1: 0.237, y1: 0.428, x2: 0.233, y2: 0.435 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2195.morphTo({ mode: "scaled", x1: 0.233, y1: 0.435, x2: 0.23, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2196.morphTo({ mode: "scaled", x1: 0.23, y1: 0.428, x2: 0.222, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2197.morphTo({ mode: "scaled", x1: 0.222, y1: 0.428, x2: 0.226, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2198.morphTo({ mode: "scaled", x1: 0.226, y1: 0.422, x2: 0.222, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2199.morphTo({ mode: "scaled", x1: 0.222, y1: 0.415, x2: 0.215, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2200.morphTo({ mode: "scaled", x1: 0.215, y1: 0.415, x2: 0.211, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2201.morphTo({ mode: "scaled", x1: 0.211, y1: 0.422, x2: 0.207, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2202.morphTo({ mode: "scaled", x1: 0.207, y1: 0.415, x2: 0.2, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2203.morphTo({ mode: "scaled", x1: 0.2, y1: 0.415, x2: 0.204, y2: 0.409 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2204.morphTo({ mode: "scaled", x1: 0.204, y1: 0.409, x2: 0.2, y2: 0.403 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2205.morphTo({ mode: "scaled", x1: 0.2, y1: 0.403, x2: 0.207, y2: 0.403 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2206.morphTo({ mode: "scaled", x1: 0.207, y1: 0.403, x2: 0.211, y2: 0.396 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2207.morphTo({ mode: "scaled", x1: 0.211, y1: 0.396, x2: 0.207, y2: 0.39 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2208.morphTo({ mode: "scaled", x1: 0.207, y1: 0.39, x2: 0.2, y2: 0.39 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2209.morphTo({ mode: "scaled", x1: 0.2, y1: 0.39, x2: 0.204, y2: 0.383 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2210.morphTo({ mode: "scaled", x1: 0.204, y1: 0.383, x2: 0.2, y2: 0.377 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2211.morphTo({ mode: "scaled", x1: 0.2, y1: 0.377, x2: 0.207, y2: 0.377 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2212.morphTo({ mode: "scaled", x1: 0.207, y1: 0.377, x2: 0.211, y2: 0.371 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2213.morphTo({ mode: "scaled", x1: 0.211, y1: 0.371, x2: 0.215, y2: 0.377 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2214.morphTo({ mode: "scaled", x1: 0.215, y1: 0.377, x2: 0.222, y2: 0.377 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2215.morphTo({ mode: "scaled", x1: 0.222, y1: 0.377, x2: 0.226, y2: 0.371 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2216.morphTo({ mode: "scaled", x1: 0.226, y1: 0.371, x2: 0.222, y2: 0.364 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2217.morphTo({ mode: "scaled", x1: 0.222, y1: 0.364, x2: 0.23, y2: 0.364 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2218.morphTo({ mode: "scaled", x1: 0.23, y1: 0.364, x2: 0.233, y2: 0.358 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2219.morphTo({ mode: "scaled", x1: 0.233, y1: 0.358, x2: 0.23, y2: 0.351 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2220.morphTo({ mode: "scaled", x1: 0.23, y1: 0.351, x2: 0.222, y2: 0.351 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2221.morphTo({ mode: "scaled", x1: 0.222, y1: 0.351, x2: 0.226, y2: 0.345 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2222.morphTo({ mode: "scaled", x1: 0.226, y1: 0.345, x2: 0.222, y2: 0.338 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2223.morphTo({ mode: "scaled", x1: 0.222, y1: 0.338, x2: 0.215, y2: 0.338 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2224.morphTo({ mode: "scaled", x1: 0.215, y1: 0.338, x2: 0.211, y2: 0.345 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2225.morphTo({ mode: "scaled", x1: 0.211, y1: 0.345, x2: 0.207, y2: 0.338 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2226.morphTo({ mode: "scaled", x1: 0.207, y1: 0.338, x2: 0.2, y2: 0.338 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2227.morphTo({ mode: "scaled", x1: 0.2, y1: 0.338, x2: 0.204, y2: 0.332 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2228.morphTo({ mode: "scaled", x1: 0.204, y1: 0.332, x2: 0.2, y2: 0.326 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2229.morphTo({ mode: "scaled", x1: 0.2, y1: 0.326, x2: 0.207, y2: 0.326 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2230.morphTo({ mode: "scaled", x1: 0.207, y1: 0.326, x2: 0.211, y2: 0.319 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2231.morphTo({ mode: "scaled", x1: 0.211, y1: 0.319, x2: 0.207, y2: 0.313 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2232.morphTo({ mode: "scaled", x1: 0.207, y1: 0.313, x2: 0.2, y2: 0.313 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2233.morphTo({ mode: "scaled", x1: 0.2, y1: 0.313, x2: 0.204, y2: 0.306 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2234.morphTo({ mode: "scaled", x1: 0.204, y1: 0.306, x2: 0.2, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
overlay.setSubtitle("According to this definition, \nthe snowflake is a fractal.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.clearScreen();
await sleep(1.000);
overlay.setSubtitle("This definition, however, is not\nperfect since it excludes lots of\nshapes which are fractals.", { pos: "center", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle("But it shows one of the\ninteresting properties of fractals,", { pos: "center", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle("and it is quite popular.", { pos: "center", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle("The Hausdorff Besicovich dimension\nis also often called a \n\"fractal dimension\"", { pos: "center", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
await xaos.resetTutorial();
overlay.clearScreen();
overlay.setSubtitle("The math behind fractals\n\nchapter 2 - Escape time fractals", { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle("Some fractals (like snowflake)\nare created by simple subdivision\nand repetition.", { pos: "bottom", align: "center" });
const _ln2235 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ff7070" });
const _ln2236 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.5, y2: 0.5, color: "#ff7070" });
const _ln2237 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.5, x2: 0.65, y2: 0.5, color: "#ff7070" });
const _ln2238 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
await Promise.all([
  _ln2235.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.35, y2: 0.5 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln2236.morphTo({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.5, y2: 0.24 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln2237.morphTo({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.65, y2: 0.5 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln2238.morphTo({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 2.000, easing: ease.smoothInOut }),
]);
overlay.clearLines();
const _ln2239 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.15, y2: 0.5, color: "#ff7070" });
const _ln2240 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.2, y2: 0.5, color: "#ff7070" });
const _ln2241 = overlay.addLine({ mode: "scaled", x1: 0.2, y1: 0.5, x2: 0.25, y2: 0.5, color: "#ff7070" });
const _ln2242 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ff7070" });
const _ln2243 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.4, y2: 0.413, color: "#ff7070" });
const _ln2244 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.425, y2: 0.37, color: "#ff7070" });
const _ln2245 = overlay.addLine({ mode: "scaled", x1: 0.425, y1: 0.37, x2: 0.45, y2: 0.327, color: "#ff7070" });
const _ln2246 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.5, y2: 0.24, color: "#ff7070" });
const _ln2247 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.55, y2: 0.327, color: "#ff7070" });
const _ln2248 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.575, y2: 0.37, color: "#ff7070" });
const _ln2249 = overlay.addLine({ mode: "scaled", x1: 0.575, y1: 0.37, x2: 0.6, y2: 0.413, color: "#ff7070" });
const _ln2250 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.65, y2: 0.5, color: "#ff7070" });
const _ln2251 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.75, y2: 0.5, color: "#ff7070" });
const _ln2252 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.8, y2: 0.5, color: "#ff7070" });
const _ln2253 = overlay.addLine({ mode: "scaled", x1: 0.8, y1: 0.5, x2: 0.85, y2: 0.5, color: "#ff7070" });
const _ln2254 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
await Promise.all([
  _ln2239.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.15, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2240.morphTo({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.2, y2: 0.413 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2241.morphTo({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.25, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2242.morphTo({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.35, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2243.morphTo({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.4, y2: 0.413 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2244.morphTo({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.35, y2: 0.327 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2245.morphTo({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.45, y2: 0.327 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2246.morphTo({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.5, y2: 0.24 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2247.morphTo({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.55, y2: 0.327 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2248.morphTo({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.65, y2: 0.327 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2249.morphTo({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.6, y2: 0.413 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2250.morphTo({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.65, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2251.morphTo({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.75, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2252.morphTo({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.8, y2: 0.413 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2253.morphTo({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.85, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2254.morphTo({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
]);
overlay.clearLines();
const _ln2255 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.083, y2: 0.5, color: "#ff7070" });
const _ln2256 = overlay.addLine({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.1, y2: 0.5, color: "#ff7070" });
const _ln2257 = overlay.addLine({ mode: "scaled", x1: 0.1, y1: 0.5, x2: 0.117, y2: 0.5, color: "#ff7070" });
const _ln2258 = overlay.addLine({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.15, y2: 0.5, color: "#ff7070" });
const _ln2259 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.167, y2: 0.471, color: "#ff7070" });
const _ln2260 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.175, y2: 0.457, color: "#ff7070" });
const _ln2261 = overlay.addLine({ mode: "scaled", x1: 0.175, y1: 0.457, x2: 0.183, y2: 0.442, color: "#ff7070" });
const _ln2262 = overlay.addLine({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.2, y2: 0.413, color: "#ff7070" });
const _ln2263 = overlay.addLine({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.217, y2: 0.442, color: "#ff7070" });
const _ln2264 = overlay.addLine({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.225, y2: 0.457, color: "#ff7070" });
const _ln2265 = overlay.addLine({ mode: "scaled", x1: 0.225, y1: 0.457, x2: 0.233, y2: 0.471, color: "#ff7070" });
const _ln2266 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.25, y2: 0.5, color: "#ff7070" });
const _ln2267 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.283, y2: 0.5, color: "#ff7070" });
const _ln2268 = overlay.addLine({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.3, y2: 0.5, color: "#ff7070" });
const _ln2269 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.5, x2: 0.317, y2: 0.5, color: "#ff7070" });
const _ln2270 = overlay.addLine({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ff7070" });
const _ln2271 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.367, y2: 0.471, color: "#ff7070" });
const _ln2272 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.375, y2: 0.457, color: "#ff7070" });
const _ln2273 = overlay.addLine({ mode: "scaled", x1: 0.375, y1: 0.457, x2: 0.383, y2: 0.442, color: "#ff7070" });
const _ln2274 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.4, y2: 0.413, color: "#ff7070" });
const _ln2275 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.383, y2: 0.385, color: "#ff7070" });
const _ln2276 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.375, y2: 0.37, color: "#ff7070" });
const _ln2277 = overlay.addLine({ mode: "scaled", x1: 0.375, y1: 0.37, x2: 0.367, y2: 0.356, color: "#ff7070" });
const _ln2278 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.35, y2: 0.327, color: "#ff7070" });
const _ln2279 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.383, y2: 0.327, color: "#ff7070" });
const _ln2280 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.4, y2: 0.327, color: "#ff7070" });
const _ln2281 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.327, x2: 0.417, y2: 0.327, color: "#ff7070" });
const _ln2282 = overlay.addLine({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.45, y2: 0.327, color: "#ff7070" });
const _ln2283 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.467, y2: 0.298, color: "#ff7070" });
const _ln2284 = overlay.addLine({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.475, y2: 0.283, color: "#ff7070" });
const _ln2285 = overlay.addLine({ mode: "scaled", x1: 0.475, y1: 0.283, x2: 0.483, y2: 0.269, color: "#ff7070" });
const _ln2286 = overlay.addLine({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.5, y2: 0.24, color: "#ff7070" });
const _ln2287 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.517, y2: 0.269, color: "#ff7070" });
const _ln2288 = overlay.addLine({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.525, y2: 0.283, color: "#ff7070" });
const _ln2289 = overlay.addLine({ mode: "scaled", x1: 0.525, y1: 0.283, x2: 0.533, y2: 0.298, color: "#ff7070" });
const _ln2290 = overlay.addLine({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.55, y2: 0.327, color: "#ff7070" });
const _ln2291 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.583, y2: 0.327, color: "#ff7070" });
const _ln2292 = overlay.addLine({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.6, y2: 0.327, color: "#ff7070" });
const _ln2293 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.327, x2: 0.617, y2: 0.327, color: "#ff7070" });
const _ln2294 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.65, y2: 0.327, color: "#ff7070" });
const _ln2295 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.633, y2: 0.356, color: "#ff7070" });
const _ln2296 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.625, y2: 0.37, color: "#ff7070" });
const _ln2297 = overlay.addLine({ mode: "scaled", x1: 0.625, y1: 0.37, x2: 0.617, y2: 0.385, color: "#ff7070" });
const _ln2298 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.6, y2: 0.413, color: "#ff7070" });
const _ln2299 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.617, y2: 0.442, color: "#ff7070" });
const _ln2300 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.625, y2: 0.457, color: "#ff7070" });
const _ln2301 = overlay.addLine({ mode: "scaled", x1: 0.625, y1: 0.457, x2: 0.633, y2: 0.471, color: "#ff7070" });
const _ln2302 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.65, y2: 0.5, color: "#ff7070" });
const _ln2303 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.683, y2: 0.5, color: "#ff7070" });
const _ln2304 = overlay.addLine({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.7, y2: 0.5, color: "#ff7070" });
const _ln2305 = overlay.addLine({ mode: "scaled", x1: 0.7, y1: 0.5, x2: 0.717, y2: 0.5, color: "#ff7070" });
const _ln2306 = overlay.addLine({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.75, y2: 0.5, color: "#ff7070" });
const _ln2307 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.767, y2: 0.471, color: "#ff7070" });
const _ln2308 = overlay.addLine({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.775, y2: 0.457, color: "#ff7070" });
const _ln2309 = overlay.addLine({ mode: "scaled", x1: 0.775, y1: 0.457, x2: 0.783, y2: 0.442, color: "#ff7070" });
const _ln2310 = overlay.addLine({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.8, y2: 0.413, color: "#ff7070" });
const _ln2311 = overlay.addLine({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.817, y2: 0.442, color: "#ff7070" });
const _ln2312 = overlay.addLine({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.825, y2: 0.457, color: "#ff7070" });
const _ln2313 = overlay.addLine({ mode: "scaled", x1: 0.825, y1: 0.457, x2: 0.833, y2: 0.471, color: "#ff7070" });
const _ln2314 = overlay.addLine({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.85, y2: 0.5, color: "#ff7070" });
const _ln2315 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.883, y2: 0.5, color: "#ff7070" });
const _ln2316 = overlay.addLine({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.9, y2: 0.5, color: "#ff7070" });
const _ln2317 = overlay.addLine({ mode: "scaled", x1: 0.9, y1: 0.5, x2: 0.917, y2: 0.5, color: "#ff7070" });
const _ln2318 = overlay.addLine({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
await Promise.all([
  _ln2255.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.083, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2256.morphTo({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.1, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2257.morphTo({ mode: "scaled", x1: 0.1, y1: 0.471, x2: 0.117, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2258.morphTo({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.15, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2259.morphTo({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.167, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2260.morphTo({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.15, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2261.morphTo({ mode: "scaled", x1: 0.15, y1: 0.442, x2: 0.183, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2262.morphTo({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.2, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2263.morphTo({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.217, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2264.morphTo({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.25, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2265.morphTo({ mode: "scaled", x1: 0.25, y1: 0.442, x2: 0.233, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2266.morphTo({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.25, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2267.morphTo({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.283, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2268.morphTo({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.3, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2269.morphTo({ mode: "scaled", x1: 0.3, y1: 0.471, x2: 0.317, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2270.morphTo({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.35, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2271.morphTo({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.367, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2272.morphTo({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.35, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2273.morphTo({ mode: "scaled", x1: 0.35, y1: 0.442, x2: 0.383, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2274.morphTo({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.4, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2275.morphTo({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.383, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2276.morphTo({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.35, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2277.morphTo({ mode: "scaled", x1: 0.35, y1: 0.385, x2: 0.367, y2: 0.356 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2278.morphTo({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.35, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2279.morphTo({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.383, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2280.morphTo({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.4, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2281.morphTo({ mode: "scaled", x1: 0.4, y1: 0.298, x2: 0.417, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2282.morphTo({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.45, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2283.morphTo({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.467, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2284.morphTo({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.45, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2285.morphTo({ mode: "scaled", x1: 0.45, y1: 0.269, x2: 0.483, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2286.morphTo({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.5, y2: 0.24 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2287.morphTo({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.517, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2288.morphTo({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.55, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2289.morphTo({ mode: "scaled", x1: 0.55, y1: 0.269, x2: 0.533, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2290.morphTo({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.55, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2291.morphTo({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.583, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2292.morphTo({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.6, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2293.morphTo({ mode: "scaled", x1: 0.6, y1: 0.298, x2: 0.617, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2294.morphTo({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.65, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2295.morphTo({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.633, y2: 0.356 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2296.morphTo({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.65, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2297.morphTo({ mode: "scaled", x1: 0.65, y1: 0.385, x2: 0.617, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2298.morphTo({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.6, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2299.morphTo({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.617, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2300.morphTo({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.65, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2301.morphTo({ mode: "scaled", x1: 0.65, y1: 0.442, x2: 0.633, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2302.morphTo({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.65, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2303.morphTo({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.683, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2304.morphTo({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.7, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2305.morphTo({ mode: "scaled", x1: 0.7, y1: 0.471, x2: 0.717, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2306.morphTo({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.75, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2307.morphTo({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.767, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2308.morphTo({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.75, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2309.morphTo({ mode: "scaled", x1: 0.75, y1: 0.442, x2: 0.783, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2310.morphTo({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.8, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2311.morphTo({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.817, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2312.morphTo({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.85, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2313.morphTo({ mode: "scaled", x1: 0.85, y1: 0.442, x2: 0.833, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2314.morphTo({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.85, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2315.morphTo({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.883, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2316.morphTo({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.9, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2317.morphTo({ mode: "scaled", x1: 0.9, y1: 0.471, x2: 0.917, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2318.morphTo({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
]);
overlay.clearLines();
const _ln2319 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.061, y2: 0.5, color: "#ff7070" });
const _ln2320 = overlay.addLine({ mode: "scaled", x1: 0.061, y1: 0.5, x2: 0.067, y2: 0.5, color: "#ff7070" });
const _ln2321 = overlay.addLine({ mode: "scaled", x1: 0.067, y1: 0.5, x2: 0.072, y2: 0.5, color: "#ff7070" });
const _ln2322 = overlay.addLine({ mode: "scaled", x1: 0.072, y1: 0.5, x2: 0.083, y2: 0.5, color: "#ff7070" });
const _ln2323 = overlay.addLine({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.089, y2: 0.49, color: "#ff7070" });
const _ln2324 = overlay.addLine({ mode: "scaled", x1: 0.089, y1: 0.49, x2: 0.092, y2: 0.486, color: "#ff7070" });
const _ln2325 = overlay.addLine({ mode: "scaled", x1: 0.092, y1: 0.486, x2: 0.094, y2: 0.481, color: "#ff7070" });
const _ln2326 = overlay.addLine({ mode: "scaled", x1: 0.094, y1: 0.481, x2: 0.1, y2: 0.471, color: "#ff7070" });
const _ln2327 = overlay.addLine({ mode: "scaled", x1: 0.1, y1: 0.471, x2: 0.106, y2: 0.481, color: "#ff7070" });
const _ln2328 = overlay.addLine({ mode: "scaled", x1: 0.106, y1: 0.481, x2: 0.108, y2: 0.486, color: "#ff7070" });
const _ln2329 = overlay.addLine({ mode: "scaled", x1: 0.108, y1: 0.486, x2: 0.111, y2: 0.49, color: "#ff7070" });
const _ln2330 = overlay.addLine({ mode: "scaled", x1: 0.111, y1: 0.49, x2: 0.117, y2: 0.5, color: "#ff7070" });
const _ln2331 = overlay.addLine({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.128, y2: 0.5, color: "#ff7070" });
const _ln2332 = overlay.addLine({ mode: "scaled", x1: 0.128, y1: 0.5, x2: 0.133, y2: 0.5, color: "#ff7070" });
const _ln2333 = overlay.addLine({ mode: "scaled", x1: 0.133, y1: 0.5, x2: 0.139, y2: 0.5, color: "#ff7070" });
const _ln2334 = overlay.addLine({ mode: "scaled", x1: 0.139, y1: 0.5, x2: 0.15, y2: 0.5, color: "#ff7070" });
const _ln2335 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.156, y2: 0.49, color: "#ff7070" });
const _ln2336 = overlay.addLine({ mode: "scaled", x1: 0.156, y1: 0.49, x2: 0.158, y2: 0.486, color: "#ff7070" });
const _ln2337 = overlay.addLine({ mode: "scaled", x1: 0.158, y1: 0.486, x2: 0.161, y2: 0.481, color: "#ff7070" });
const _ln2338 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.481, x2: 0.167, y2: 0.471, color: "#ff7070" });
const _ln2339 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.161, y2: 0.462, color: "#ff7070" });
const _ln2340 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.462, x2: 0.158, y2: 0.457, color: "#ff7070" });
const _ln2341 = overlay.addLine({ mode: "scaled", x1: 0.158, y1: 0.457, x2: 0.156, y2: 0.452, color: "#ff7070" });
const _ln2342 = overlay.addLine({ mode: "scaled", x1: 0.156, y1: 0.452, x2: 0.15, y2: 0.442, color: "#ff7070" });
const _ln2343 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.442, x2: 0.161, y2: 0.442, color: "#ff7070" });
const _ln2344 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.442, x2: 0.167, y2: 0.442, color: "#ff7070" });
const _ln2345 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.442, x2: 0.172, y2: 0.442, color: "#ff7070" });
const _ln2346 = overlay.addLine({ mode: "scaled", x1: 0.172, y1: 0.442, x2: 0.183, y2: 0.442, color: "#ff7070" });
const _ln2347 = overlay.addLine({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.189, y2: 0.433, color: "#ff7070" });
const _ln2348 = overlay.addLine({ mode: "scaled", x1: 0.189, y1: 0.433, x2: 0.192, y2: 0.428, color: "#ff7070" });
const _ln2349 = overlay.addLine({ mode: "scaled", x1: 0.192, y1: 0.428, x2: 0.194, y2: 0.423, color: "#ff7070" });
const _ln2350 = overlay.addLine({ mode: "scaled", x1: 0.194, y1: 0.423, x2: 0.2, y2: 0.413, color: "#ff7070" });
const _ln2351 = overlay.addLine({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.206, y2: 0.423, color: "#ff7070" });
const _ln2352 = overlay.addLine({ mode: "scaled", x1: 0.206, y1: 0.423, x2: 0.208, y2: 0.428, color: "#ff7070" });
const _ln2353 = overlay.addLine({ mode: "scaled", x1: 0.208, y1: 0.428, x2: 0.211, y2: 0.433, color: "#ff7070" });
const _ln2354 = overlay.addLine({ mode: "scaled", x1: 0.211, y1: 0.433, x2: 0.217, y2: 0.442, color: "#ff7070" });
const _ln2355 = overlay.addLine({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.228, y2: 0.442, color: "#ff7070" });
const _ln2356 = overlay.addLine({ mode: "scaled", x1: 0.228, y1: 0.442, x2: 0.233, y2: 0.442, color: "#ff7070" });
const _ln2357 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.442, x2: 0.239, y2: 0.442, color: "#ff7070" });
const _ln2358 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.442, x2: 0.25, y2: 0.442, color: "#ff7070" });
const _ln2359 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.442, x2: 0.244, y2: 0.452, color: "#ff7070" });
const _ln2360 = overlay.addLine({ mode: "scaled", x1: 0.244, y1: 0.452, x2: 0.242, y2: 0.457, color: "#ff7070" });
const _ln2361 = overlay.addLine({ mode: "scaled", x1: 0.242, y1: 0.457, x2: 0.239, y2: 0.462, color: "#ff7070" });
const _ln2362 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.462, x2: 0.233, y2: 0.471, color: "#ff7070" });
const _ln2363 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.239, y2: 0.481, color: "#ff7070" });
const _ln2364 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.481, x2: 0.242, y2: 0.486, color: "#ff7070" });
const _ln2365 = overlay.addLine({ mode: "scaled", x1: 0.242, y1: 0.486, x2: 0.244, y2: 0.49, color: "#ff7070" });
const _ln2366 = overlay.addLine({ mode: "scaled", x1: 0.244, y1: 0.49, x2: 0.25, y2: 0.5, color: "#ff7070" });
const _ln2367 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.261, y2: 0.5, color: "#ff7070" });
const _ln2368 = overlay.addLine({ mode: "scaled", x1: 0.261, y1: 0.5, x2: 0.267, y2: 0.5, color: "#ff7070" });
const _ln2369 = overlay.addLine({ mode: "scaled", x1: 0.267, y1: 0.5, x2: 0.272, y2: 0.5, color: "#ff7070" });
const _ln2370 = overlay.addLine({ mode: "scaled", x1: 0.272, y1: 0.5, x2: 0.283, y2: 0.5, color: "#ff7070" });
const _ln2371 = overlay.addLine({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.289, y2: 0.49, color: "#ff7070" });
const _ln2372 = overlay.addLine({ mode: "scaled", x1: 0.289, y1: 0.49, x2: 0.292, y2: 0.486, color: "#ff7070" });
const _ln2373 = overlay.addLine({ mode: "scaled", x1: 0.292, y1: 0.486, x2: 0.294, y2: 0.481, color: "#ff7070" });
const _ln2374 = overlay.addLine({ mode: "scaled", x1: 0.294, y1: 0.481, x2: 0.3, y2: 0.471, color: "#ff7070" });
const _ln2375 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.471, x2: 0.306, y2: 0.481, color: "#ff7070" });
const _ln2376 = overlay.addLine({ mode: "scaled", x1: 0.306, y1: 0.481, x2: 0.308, y2: 0.486, color: "#ff7070" });
const _ln2377 = overlay.addLine({ mode: "scaled", x1: 0.308, y1: 0.486, x2: 0.311, y2: 0.49, color: "#ff7070" });
const _ln2378 = overlay.addLine({ mode: "scaled", x1: 0.311, y1: 0.49, x2: 0.317, y2: 0.5, color: "#ff7070" });
const _ln2379 = overlay.addLine({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.328, y2: 0.5, color: "#ff7070" });
const _ln2380 = overlay.addLine({ mode: "scaled", x1: 0.328, y1: 0.5, x2: 0.333, y2: 0.5, color: "#ff7070" });
const _ln2381 = overlay.addLine({ mode: "scaled", x1: 0.333, y1: 0.5, x2: 0.339, y2: 0.5, color: "#ff7070" });
const _ln2382 = overlay.addLine({ mode: "scaled", x1: 0.339, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ff7070" });
const _ln2383 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.356, y2: 0.49, color: "#ff7070" });
const _ln2384 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.49, x2: 0.358, y2: 0.486, color: "#ff7070" });
const _ln2385 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.486, x2: 0.361, y2: 0.481, color: "#ff7070" });
const _ln2386 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.481, x2: 0.367, y2: 0.471, color: "#ff7070" });
const _ln2387 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.361, y2: 0.462, color: "#ff7070" });
const _ln2388 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.462, x2: 0.358, y2: 0.457, color: "#ff7070" });
const _ln2389 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.457, x2: 0.356, y2: 0.452, color: "#ff7070" });
const _ln2390 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.452, x2: 0.35, y2: 0.442, color: "#ff7070" });
const _ln2391 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.442, x2: 0.361, y2: 0.442, color: "#ff7070" });
const _ln2392 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.442, x2: 0.367, y2: 0.442, color: "#ff7070" });
const _ln2393 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.442, x2: 0.372, y2: 0.442, color: "#ff7070" });
const _ln2394 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.442, x2: 0.383, y2: 0.442, color: "#ff7070" });
const _ln2395 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.389, y2: 0.433, color: "#ff7070" });
const _ln2396 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.433, x2: 0.392, y2: 0.428, color: "#ff7070" });
const _ln2397 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.428, x2: 0.394, y2: 0.423, color: "#ff7070" });
const _ln2398 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.423, x2: 0.4, y2: 0.413, color: "#ff7070" });
const _ln2399 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.394, y2: 0.404, color: "#ff7070" });
const _ln2400 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.404, x2: 0.392, y2: 0.399, color: "#ff7070" });
const _ln2401 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.399, x2: 0.389, y2: 0.394, color: "#ff7070" });
const _ln2402 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.394, x2: 0.383, y2: 0.385, color: "#ff7070" });
const _ln2403 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.372, y2: 0.385, color: "#ff7070" });
const _ln2404 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.385, x2: 0.367, y2: 0.385, color: "#ff7070" });
const _ln2405 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.385, x2: 0.361, y2: 0.385, color: "#ff7070" });
const _ln2406 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.385, x2: 0.35, y2: 0.385, color: "#ff7070" });
const _ln2407 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.385, x2: 0.356, y2: 0.375, color: "#ff7070" });
const _ln2408 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.375, x2: 0.358, y2: 0.37, color: "#ff7070" });
const _ln2409 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.37, x2: 0.361, y2: 0.365, color: "#ff7070" });
const _ln2410 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.365, x2: 0.367, y2: 0.356, color: "#ff7070" });
const _ln2411 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.361, y2: 0.346, color: "#ff7070" });
const _ln2412 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.346, x2: 0.358, y2: 0.341, color: "#ff7070" });
const _ln2413 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.341, x2: 0.356, y2: 0.336, color: "#ff7070" });
const _ln2414 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.336, x2: 0.35, y2: 0.327, color: "#ff7070" });
const _ln2415 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.361, y2: 0.327, color: "#ff7070" });
const _ln2416 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.327, x2: 0.367, y2: 0.327, color: "#ff7070" });
const _ln2417 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.327, x2: 0.372, y2: 0.327, color: "#ff7070" });
const _ln2418 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.327, x2: 0.383, y2: 0.327, color: "#ff7070" });
const _ln2419 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.389, y2: 0.317, color: "#ff7070" });
const _ln2420 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.317, x2: 0.392, y2: 0.312, color: "#ff7070" });
const _ln2421 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.312, x2: 0.394, y2: 0.308, color: "#ff7070" });
const _ln2422 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.308, x2: 0.4, y2: 0.298, color: "#ff7070" });
const _ln2423 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.298, x2: 0.406, y2: 0.308, color: "#ff7070" });
const _ln2424 = overlay.addLine({ mode: "scaled", x1: 0.406, y1: 0.308, x2: 0.408, y2: 0.312, color: "#ff7070" });
const _ln2425 = overlay.addLine({ mode: "scaled", x1: 0.408, y1: 0.312, x2: 0.411, y2: 0.317, color: "#ff7070" });
const _ln2426 = overlay.addLine({ mode: "scaled", x1: 0.411, y1: 0.317, x2: 0.417, y2: 0.327, color: "#ff7070" });
const _ln2427 = overlay.addLine({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.428, y2: 0.327, color: "#ff7070" });
const _ln2428 = overlay.addLine({ mode: "scaled", x1: 0.428, y1: 0.327, x2: 0.433, y2: 0.327, color: "#ff7070" });
const _ln2429 = overlay.addLine({ mode: "scaled", x1: 0.433, y1: 0.327, x2: 0.439, y2: 0.327, color: "#ff7070" });
const _ln2430 = overlay.addLine({ mode: "scaled", x1: 0.439, y1: 0.327, x2: 0.45, y2: 0.327, color: "#ff7070" });
const _ln2431 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.456, y2: 0.317, color: "#ff7070" });
const _ln2432 = overlay.addLine({ mode: "scaled", x1: 0.456, y1: 0.317, x2: 0.458, y2: 0.312, color: "#ff7070" });
const _ln2433 = overlay.addLine({ mode: "scaled", x1: 0.458, y1: 0.312, x2: 0.461, y2: 0.308, color: "#ff7070" });
const _ln2434 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.308, x2: 0.467, y2: 0.298, color: "#ff7070" });
const _ln2435 = overlay.addLine({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.461, y2: 0.288, color: "#ff7070" });
const _ln2436 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.288, x2: 0.458, y2: 0.283, color: "#ff7070" });
const _ln2437 = overlay.addLine({ mode: "scaled", x1: 0.458, y1: 0.283, x2: 0.456, y2: 0.279, color: "#ff7070" });
const _ln2438 = overlay.addLine({ mode: "scaled", x1: 0.456, y1: 0.279, x2: 0.45, y2: 0.269, color: "#ff7070" });
const _ln2439 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.269, x2: 0.461, y2: 0.269, color: "#ff7070" });
const _ln2440 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.269, x2: 0.467, y2: 0.269, color: "#ff7070" });
const _ln2441 = overlay.addLine({ mode: "scaled", x1: 0.467, y1: 0.269, x2: 0.472, y2: 0.269, color: "#ff7070" });
const _ln2442 = overlay.addLine({ mode: "scaled", x1: 0.472, y1: 0.269, x2: 0.483, y2: 0.269, color: "#ff7070" });
const _ln2443 = overlay.addLine({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.489, y2: 0.259, color: "#ff7070" });
const _ln2444 = overlay.addLine({ mode: "scaled", x1: 0.489, y1: 0.259, x2: 0.492, y2: 0.255, color: "#ff7070" });
const _ln2445 = overlay.addLine({ mode: "scaled", x1: 0.492, y1: 0.255, x2: 0.494, y2: 0.25, color: "#ff7070" });
const _ln2446 = overlay.addLine({ mode: "scaled", x1: 0.494, y1: 0.25, x2: 0.5, y2: 0.24, color: "#ff7070" });
const _ln2447 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.506, y2: 0.25, color: "#ff7070" });
const _ln2448 = overlay.addLine({ mode: "scaled", x1: 0.506, y1: 0.25, x2: 0.508, y2: 0.255, color: "#ff7070" });
const _ln2449 = overlay.addLine({ mode: "scaled", x1: 0.508, y1: 0.255, x2: 0.511, y2: 0.259, color: "#ff7070" });
const _ln2450 = overlay.addLine({ mode: "scaled", x1: 0.511, y1: 0.259, x2: 0.517, y2: 0.269, color: "#ff7070" });
const _ln2451 = overlay.addLine({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.528, y2: 0.269, color: "#ff7070" });
const _ln2452 = overlay.addLine({ mode: "scaled", x1: 0.528, y1: 0.269, x2: 0.533, y2: 0.269, color: "#ff7070" });
const _ln2453 = overlay.addLine({ mode: "scaled", x1: 0.533, y1: 0.269, x2: 0.539, y2: 0.269, color: "#ff7070" });
const _ln2454 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.269, x2: 0.55, y2: 0.269, color: "#ff7070" });
const _ln2455 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.269, x2: 0.544, y2: 0.279, color: "#ff7070" });
const _ln2456 = overlay.addLine({ mode: "scaled", x1: 0.544, y1: 0.279, x2: 0.542, y2: 0.283, color: "#ff7070" });
const _ln2457 = overlay.addLine({ mode: "scaled", x1: 0.542, y1: 0.283, x2: 0.539, y2: 0.288, color: "#ff7070" });
const _ln2458 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.288, x2: 0.533, y2: 0.298, color: "#ff7070" });
const _ln2459 = overlay.addLine({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.539, y2: 0.308, color: "#ff7070" });
const _ln2460 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.308, x2: 0.542, y2: 0.312, color: "#ff7070" });
const _ln2461 = overlay.addLine({ mode: "scaled", x1: 0.542, y1: 0.312, x2: 0.544, y2: 0.317, color: "#ff7070" });
const _ln2462 = overlay.addLine({ mode: "scaled", x1: 0.544, y1: 0.317, x2: 0.55, y2: 0.327, color: "#ff7070" });
const _ln2463 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.561, y2: 0.327, color: "#ff7070" });
const _ln2464 = overlay.addLine({ mode: "scaled", x1: 0.561, y1: 0.327, x2: 0.567, y2: 0.327, color: "#ff7070" });
const _ln2465 = overlay.addLine({ mode: "scaled", x1: 0.567, y1: 0.327, x2: 0.572, y2: 0.327, color: "#ff7070" });
const _ln2466 = overlay.addLine({ mode: "scaled", x1: 0.572, y1: 0.327, x2: 0.583, y2: 0.327, color: "#ff7070" });
const _ln2467 = overlay.addLine({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.589, y2: 0.317, color: "#ff7070" });
const _ln2468 = overlay.addLine({ mode: "scaled", x1: 0.589, y1: 0.317, x2: 0.592, y2: 0.312, color: "#ff7070" });
const _ln2469 = overlay.addLine({ mode: "scaled", x1: 0.592, y1: 0.312, x2: 0.594, y2: 0.308, color: "#ff7070" });
const _ln2470 = overlay.addLine({ mode: "scaled", x1: 0.594, y1: 0.308, x2: 0.6, y2: 0.298, color: "#ff7070" });
const _ln2471 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.298, x2: 0.606, y2: 0.308, color: "#ff7070" });
const _ln2472 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.308, x2: 0.608, y2: 0.312, color: "#ff7070" });
const _ln2473 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.312, x2: 0.611, y2: 0.317, color: "#ff7070" });
const _ln2474 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.317, x2: 0.617, y2: 0.327, color: "#ff7070" });
const _ln2475 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.628, y2: 0.327, color: "#ff7070" });
const _ln2476 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.327, x2: 0.633, y2: 0.327, color: "#ff7070" });
const _ln2477 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.327, x2: 0.639, y2: 0.327, color: "#ff7070" });
const _ln2478 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.327, x2: 0.65, y2: 0.327, color: "#ff7070" });
const _ln2479 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.644, y2: 0.336, color: "#ff7070" });
const _ln2480 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.336, x2: 0.642, y2: 0.341, color: "#ff7070" });
const _ln2481 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.341, x2: 0.639, y2: 0.346, color: "#ff7070" });
const _ln2482 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.346, x2: 0.633, y2: 0.356, color: "#ff7070" });
const _ln2483 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.639, y2: 0.365, color: "#ff7070" });
const _ln2484 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.365, x2: 0.642, y2: 0.37, color: "#ff7070" });
const _ln2485 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.37, x2: 0.644, y2: 0.375, color: "#ff7070" });
const _ln2486 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.375, x2: 0.65, y2: 0.385, color: "#ff7070" });
const _ln2487 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.385, x2: 0.639, y2: 0.385, color: "#ff7070" });
const _ln2488 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.385, x2: 0.633, y2: 0.385, color: "#ff7070" });
const _ln2489 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.385, x2: 0.628, y2: 0.385, color: "#ff7070" });
const _ln2490 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.385, x2: 0.617, y2: 0.385, color: "#ff7070" });
const _ln2491 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.611, y2: 0.394, color: "#ff7070" });
const _ln2492 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.394, x2: 0.608, y2: 0.399, color: "#ff7070" });
const _ln2493 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.399, x2: 0.606, y2: 0.404, color: "#ff7070" });
const _ln2494 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.404, x2: 0.6, y2: 0.413, color: "#ff7070" });
const _ln2495 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.606, y2: 0.423, color: "#ff7070" });
const _ln2496 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.423, x2: 0.608, y2: 0.428, color: "#ff7070" });
const _ln2497 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.428, x2: 0.611, y2: 0.433, color: "#ff7070" });
const _ln2498 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.433, x2: 0.617, y2: 0.442, color: "#ff7070" });
const _ln2499 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.628, y2: 0.442, color: "#ff7070" });
const _ln2500 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.442, x2: 0.633, y2: 0.442, color: "#ff7070" });
const _ln2501 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.442, x2: 0.639, y2: 0.442, color: "#ff7070" });
const _ln2502 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.442, x2: 0.65, y2: 0.442, color: "#ff7070" });
const _ln2503 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.442, x2: 0.644, y2: 0.452, color: "#ff7070" });
const _ln2504 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.452, x2: 0.642, y2: 0.457, color: "#ff7070" });
const _ln2505 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.457, x2: 0.639, y2: 0.462, color: "#ff7070" });
const _ln2506 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.462, x2: 0.633, y2: 0.471, color: "#ff7070" });
const _ln2507 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.639, y2: 0.481, color: "#ff7070" });
const _ln2508 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.481, x2: 0.642, y2: 0.486, color: "#ff7070" });
const _ln2509 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.486, x2: 0.644, y2: 0.49, color: "#ff7070" });
const _ln2510 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.49, x2: 0.65, y2: 0.5, color: "#ff7070" });
const _ln2511 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.661, y2: 0.5, color: "#ff7070" });
const _ln2512 = overlay.addLine({ mode: "scaled", x1: 0.661, y1: 0.5, x2: 0.667, y2: 0.5, color: "#ff7070" });
const _ln2513 = overlay.addLine({ mode: "scaled", x1: 0.667, y1: 0.5, x2: 0.672, y2: 0.5, color: "#ff7070" });
const _ln2514 = overlay.addLine({ mode: "scaled", x1: 0.672, y1: 0.5, x2: 0.683, y2: 0.5, color: "#ff7070" });
const _ln2515 = overlay.addLine({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.689, y2: 0.49, color: "#ff7070" });
const _ln2516 = overlay.addLine({ mode: "scaled", x1: 0.689, y1: 0.49, x2: 0.692, y2: 0.486, color: "#ff7070" });
const _ln2517 = overlay.addLine({ mode: "scaled", x1: 0.692, y1: 0.486, x2: 0.694, y2: 0.481, color: "#ff7070" });
const _ln2518 = overlay.addLine({ mode: "scaled", x1: 0.694, y1: 0.481, x2: 0.7, y2: 0.471, color: "#ff7070" });
const _ln2519 = overlay.addLine({ mode: "scaled", x1: 0.7, y1: 0.471, x2: 0.706, y2: 0.481, color: "#ff7070" });
const _ln2520 = overlay.addLine({ mode: "scaled", x1: 0.706, y1: 0.481, x2: 0.708, y2: 0.486, color: "#ff7070" });
const _ln2521 = overlay.addLine({ mode: "scaled", x1: 0.708, y1: 0.486, x2: 0.711, y2: 0.49, color: "#ff7070" });
const _ln2522 = overlay.addLine({ mode: "scaled", x1: 0.711, y1: 0.49, x2: 0.717, y2: 0.5, color: "#ff7070" });
const _ln2523 = overlay.addLine({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.728, y2: 0.5, color: "#ff7070" });
const _ln2524 = overlay.addLine({ mode: "scaled", x1: 0.728, y1: 0.5, x2: 0.733, y2: 0.5, color: "#ff7070" });
const _ln2525 = overlay.addLine({ mode: "scaled", x1: 0.733, y1: 0.5, x2: 0.739, y2: 0.5, color: "#ff7070" });
const _ln2526 = overlay.addLine({ mode: "scaled", x1: 0.739, y1: 0.5, x2: 0.75, y2: 0.5, color: "#ff7070" });
const _ln2527 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.756, y2: 0.49, color: "#ff7070" });
const _ln2528 = overlay.addLine({ mode: "scaled", x1: 0.756, y1: 0.49, x2: 0.758, y2: 0.486, color: "#ff7070" });
const _ln2529 = overlay.addLine({ mode: "scaled", x1: 0.758, y1: 0.486, x2: 0.761, y2: 0.481, color: "#ff7070" });
const _ln2530 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.481, x2: 0.767, y2: 0.471, color: "#ff7070" });
const _ln2531 = overlay.addLine({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.761, y2: 0.462, color: "#ff7070" });
const _ln2532 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.462, x2: 0.758, y2: 0.457, color: "#ff7070" });
const _ln2533 = overlay.addLine({ mode: "scaled", x1: 0.758, y1: 0.457, x2: 0.756, y2: 0.452, color: "#ff7070" });
const _ln2534 = overlay.addLine({ mode: "scaled", x1: 0.756, y1: 0.452, x2: 0.75, y2: 0.442, color: "#ff7070" });
const _ln2535 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.442, x2: 0.761, y2: 0.442, color: "#ff7070" });
const _ln2536 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.442, x2: 0.767, y2: 0.442, color: "#ff7070" });
const _ln2537 = overlay.addLine({ mode: "scaled", x1: 0.767, y1: 0.442, x2: 0.772, y2: 0.442, color: "#ff7070" });
const _ln2538 = overlay.addLine({ mode: "scaled", x1: 0.772, y1: 0.442, x2: 0.783, y2: 0.442, color: "#ff7070" });
const _ln2539 = overlay.addLine({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.789, y2: 0.433, color: "#ff7070" });
const _ln2540 = overlay.addLine({ mode: "scaled", x1: 0.789, y1: 0.433, x2: 0.792, y2: 0.428, color: "#ff7070" });
const _ln2541 = overlay.addLine({ mode: "scaled", x1: 0.792, y1: 0.428, x2: 0.794, y2: 0.423, color: "#ff7070" });
const _ln2542 = overlay.addLine({ mode: "scaled", x1: 0.794, y1: 0.423, x2: 0.8, y2: 0.413, color: "#ff7070" });
const _ln2543 = overlay.addLine({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.806, y2: 0.423, color: "#ff7070" });
const _ln2544 = overlay.addLine({ mode: "scaled", x1: 0.806, y1: 0.423, x2: 0.808, y2: 0.428, color: "#ff7070" });
const _ln2545 = overlay.addLine({ mode: "scaled", x1: 0.808, y1: 0.428, x2: 0.811, y2: 0.433, color: "#ff7070" });
const _ln2546 = overlay.addLine({ mode: "scaled", x1: 0.811, y1: 0.433, x2: 0.817, y2: 0.442, color: "#ff7070" });
const _ln2547 = overlay.addLine({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.828, y2: 0.442, color: "#ff7070" });
const _ln2548 = overlay.addLine({ mode: "scaled", x1: 0.828, y1: 0.442, x2: 0.833, y2: 0.442, color: "#ff7070" });
const _ln2549 = overlay.addLine({ mode: "scaled", x1: 0.833, y1: 0.442, x2: 0.839, y2: 0.442, color: "#ff7070" });
const _ln2550 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.442, x2: 0.85, y2: 0.442, color: "#ff7070" });
const _ln2551 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.442, x2: 0.844, y2: 0.452, color: "#ff7070" });
const _ln2552 = overlay.addLine({ mode: "scaled", x1: 0.844, y1: 0.452, x2: 0.842, y2: 0.457, color: "#ff7070" });
const _ln2553 = overlay.addLine({ mode: "scaled", x1: 0.842, y1: 0.457, x2: 0.839, y2: 0.462, color: "#ff7070" });
const _ln2554 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.462, x2: 0.833, y2: 0.471, color: "#ff7070" });
const _ln2555 = overlay.addLine({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.839, y2: 0.481, color: "#ff7070" });
const _ln2556 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.481, x2: 0.842, y2: 0.486, color: "#ff7070" });
const _ln2557 = overlay.addLine({ mode: "scaled", x1: 0.842, y1: 0.486, x2: 0.844, y2: 0.49, color: "#ff7070" });
const _ln2558 = overlay.addLine({ mode: "scaled", x1: 0.844, y1: 0.49, x2: 0.85, y2: 0.5, color: "#ff7070" });
const _ln2559 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.861, y2: 0.5, color: "#ff7070" });
const _ln2560 = overlay.addLine({ mode: "scaled", x1: 0.861, y1: 0.5, x2: 0.867, y2: 0.5, color: "#ff7070" });
const _ln2561 = overlay.addLine({ mode: "scaled", x1: 0.867, y1: 0.5, x2: 0.872, y2: 0.5, color: "#ff7070" });
const _ln2562 = overlay.addLine({ mode: "scaled", x1: 0.872, y1: 0.5, x2: 0.883, y2: 0.5, color: "#ff7070" });
const _ln2563 = overlay.addLine({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.889, y2: 0.49, color: "#ff7070" });
const _ln2564 = overlay.addLine({ mode: "scaled", x1: 0.889, y1: 0.49, x2: 0.892, y2: 0.486, color: "#ff7070" });
const _ln2565 = overlay.addLine({ mode: "scaled", x1: 0.892, y1: 0.486, x2: 0.894, y2: 0.481, color: "#ff7070" });
const _ln2566 = overlay.addLine({ mode: "scaled", x1: 0.894, y1: 0.481, x2: 0.9, y2: 0.471, color: "#ff7070" });
const _ln2567 = overlay.addLine({ mode: "scaled", x1: 0.9, y1: 0.471, x2: 0.906, y2: 0.481, color: "#ff7070" });
const _ln2568 = overlay.addLine({ mode: "scaled", x1: 0.906, y1: 0.481, x2: 0.908, y2: 0.486, color: "#ff7070" });
const _ln2569 = overlay.addLine({ mode: "scaled", x1: 0.908, y1: 0.486, x2: 0.911, y2: 0.49, color: "#ff7070" });
const _ln2570 = overlay.addLine({ mode: "scaled", x1: 0.911, y1: 0.49, x2: 0.917, y2: 0.5, color: "#ff7070" });
const _ln2571 = overlay.addLine({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.928, y2: 0.5, color: "#ff7070" });
const _ln2572 = overlay.addLine({ mode: "scaled", x1: 0.928, y1: 0.5, x2: 0.933, y2: 0.5, color: "#ff7070" });
const _ln2573 = overlay.addLine({ mode: "scaled", x1: 0.933, y1: 0.5, x2: 0.939, y2: 0.5, color: "#ff7070" });
const _ln2574 = overlay.addLine({ mode: "scaled", x1: 0.939, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
await Promise.all([
  _ln2319.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.061, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2320.morphTo({ mode: "scaled", x1: 0.061, y1: 0.5, x2: 0.067, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2321.morphTo({ mode: "scaled", x1: 0.067, y1: 0.49, x2: 0.072, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2322.morphTo({ mode: "scaled", x1: 0.072, y1: 0.5, x2: 0.083, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2323.morphTo({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.089, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2324.morphTo({ mode: "scaled", x1: 0.089, y1: 0.49, x2: 0.083, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2325.morphTo({ mode: "scaled", x1: 0.083, y1: 0.481, x2: 0.094, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2326.morphTo({ mode: "scaled", x1: 0.094, y1: 0.481, x2: 0.1, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2327.morphTo({ mode: "scaled", x1: 0.1, y1: 0.471, x2: 0.106, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2328.morphTo({ mode: "scaled", x1: 0.106, y1: 0.481, x2: 0.117, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2329.morphTo({ mode: "scaled", x1: 0.117, y1: 0.481, x2: 0.111, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2330.morphTo({ mode: "scaled", x1: 0.111, y1: 0.49, x2: 0.117, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2331.morphTo({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.128, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2332.morphTo({ mode: "scaled", x1: 0.128, y1: 0.5, x2: 0.133, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2333.morphTo({ mode: "scaled", x1: 0.133, y1: 0.49, x2: 0.139, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2334.morphTo({ mode: "scaled", x1: 0.139, y1: 0.5, x2: 0.15, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2335.morphTo({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.156, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2336.morphTo({ mode: "scaled", x1: 0.156, y1: 0.49, x2: 0.15, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2337.morphTo({ mode: "scaled", x1: 0.15, y1: 0.481, x2: 0.161, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2338.morphTo({ mode: "scaled", x1: 0.161, y1: 0.481, x2: 0.167, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2339.morphTo({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.161, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2340.morphTo({ mode: "scaled", x1: 0.161, y1: 0.462, x2: 0.15, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2341.morphTo({ mode: "scaled", x1: 0.15, y1: 0.462, x2: 0.156, y2: 0.452 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2342.morphTo({ mode: "scaled", x1: 0.156, y1: 0.452, x2: 0.15, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2343.morphTo({ mode: "scaled", x1: 0.15, y1: 0.442, x2: 0.161, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2344.morphTo({ mode: "scaled", x1: 0.161, y1: 0.442, x2: 0.167, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2345.morphTo({ mode: "scaled", x1: 0.167, y1: 0.433, x2: 0.172, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2346.morphTo({ mode: "scaled", x1: 0.172, y1: 0.442, x2: 0.183, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2347.morphTo({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.189, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2348.morphTo({ mode: "scaled", x1: 0.189, y1: 0.433, x2: 0.183, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2349.morphTo({ mode: "scaled", x1: 0.183, y1: 0.423, x2: 0.194, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2350.morphTo({ mode: "scaled", x1: 0.194, y1: 0.423, x2: 0.2, y2: 0.413 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2351.morphTo({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.206, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2352.morphTo({ mode: "scaled", x1: 0.206, y1: 0.423, x2: 0.217, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2353.morphTo({ mode: "scaled", x1: 0.217, y1: 0.423, x2: 0.211, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2354.morphTo({ mode: "scaled", x1: 0.211, y1: 0.433, x2: 0.217, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2355.morphTo({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.228, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2356.morphTo({ mode: "scaled", x1: 0.228, y1: 0.442, x2: 0.233, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2357.morphTo({ mode: "scaled", x1: 0.233, y1: 0.433, x2: 0.239, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2358.morphTo({ mode: "scaled", x1: 0.239, y1: 0.442, x2: 0.25, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2359.morphTo({ mode: "scaled", x1: 0.25, y1: 0.442, x2: 0.244, y2: 0.452 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2360.morphTo({ mode: "scaled", x1: 0.244, y1: 0.452, x2: 0.25, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2361.morphTo({ mode: "scaled", x1: 0.25, y1: 0.462, x2: 0.239, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2362.morphTo({ mode: "scaled", x1: 0.239, y1: 0.462, x2: 0.233, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2363.morphTo({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.239, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2364.morphTo({ mode: "scaled", x1: 0.239, y1: 0.481, x2: 0.25, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2365.morphTo({ mode: "scaled", x1: 0.25, y1: 0.481, x2: 0.244, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2366.morphTo({ mode: "scaled", x1: 0.244, y1: 0.49, x2: 0.25, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2367.morphTo({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.261, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2368.morphTo({ mode: "scaled", x1: 0.261, y1: 0.5, x2: 0.267, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2369.morphTo({ mode: "scaled", x1: 0.267, y1: 0.49, x2: 0.272, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2370.morphTo({ mode: "scaled", x1: 0.272, y1: 0.5, x2: 0.283, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2371.morphTo({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.289, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2372.morphTo({ mode: "scaled", x1: 0.289, y1: 0.49, x2: 0.283, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2373.morphTo({ mode: "scaled", x1: 0.283, y1: 0.481, x2: 0.294, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2374.morphTo({ mode: "scaled", x1: 0.294, y1: 0.481, x2: 0.3, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2375.morphTo({ mode: "scaled", x1: 0.3, y1: 0.471, x2: 0.306, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2376.morphTo({ mode: "scaled", x1: 0.306, y1: 0.481, x2: 0.317, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2377.morphTo({ mode: "scaled", x1: 0.317, y1: 0.481, x2: 0.311, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2378.morphTo({ mode: "scaled", x1: 0.311, y1: 0.49, x2: 0.317, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2379.morphTo({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.328, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2380.morphTo({ mode: "scaled", x1: 0.328, y1: 0.5, x2: 0.333, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2381.morphTo({ mode: "scaled", x1: 0.333, y1: 0.49, x2: 0.339, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2382.morphTo({ mode: "scaled", x1: 0.339, y1: 0.5, x2: 0.35, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2383.morphTo({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.356, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2384.morphTo({ mode: "scaled", x1: 0.356, y1: 0.49, x2: 0.35, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2385.morphTo({ mode: "scaled", x1: 0.35, y1: 0.481, x2: 0.361, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2386.morphTo({ mode: "scaled", x1: 0.361, y1: 0.481, x2: 0.367, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2387.morphTo({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.361, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2388.morphTo({ mode: "scaled", x1: 0.361, y1: 0.462, x2: 0.35, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2389.morphTo({ mode: "scaled", x1: 0.35, y1: 0.462, x2: 0.356, y2: 0.452 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2390.morphTo({ mode: "scaled", x1: 0.356, y1: 0.452, x2: 0.35, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2391.morphTo({ mode: "scaled", x1: 0.35, y1: 0.442, x2: 0.361, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2392.morphTo({ mode: "scaled", x1: 0.361, y1: 0.442, x2: 0.367, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2393.morphTo({ mode: "scaled", x1: 0.367, y1: 0.433, x2: 0.372, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2394.morphTo({ mode: "scaled", x1: 0.372, y1: 0.442, x2: 0.383, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2395.morphTo({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.389, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2396.morphTo({ mode: "scaled", x1: 0.389, y1: 0.433, x2: 0.383, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2397.morphTo({ mode: "scaled", x1: 0.383, y1: 0.423, x2: 0.394, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2398.morphTo({ mode: "scaled", x1: 0.394, y1: 0.423, x2: 0.4, y2: 0.413 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2399.morphTo({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.394, y2: 0.404 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2400.morphTo({ mode: "scaled", x1: 0.394, y1: 0.404, x2: 0.383, y2: 0.404 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2401.morphTo({ mode: "scaled", x1: 0.383, y1: 0.404, x2: 0.389, y2: 0.394 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2402.morphTo({ mode: "scaled", x1: 0.389, y1: 0.394, x2: 0.383, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2403.morphTo({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.372, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2404.morphTo({ mode: "scaled", x1: 0.372, y1: 0.385, x2: 0.367, y2: 0.394 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2405.morphTo({ mode: "scaled", x1: 0.367, y1: 0.394, x2: 0.361, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2406.morphTo({ mode: "scaled", x1: 0.361, y1: 0.385, x2: 0.35, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2407.morphTo({ mode: "scaled", x1: 0.35, y1: 0.385, x2: 0.356, y2: 0.375 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2408.morphTo({ mode: "scaled", x1: 0.356, y1: 0.375, x2: 0.35, y2: 0.365 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2409.morphTo({ mode: "scaled", x1: 0.35, y1: 0.365, x2: 0.361, y2: 0.365 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2410.morphTo({ mode: "scaled", x1: 0.361, y1: 0.365, x2: 0.367, y2: 0.356 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2411.morphTo({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.361, y2: 0.346 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2412.morphTo({ mode: "scaled", x1: 0.361, y1: 0.346, x2: 0.35, y2: 0.346 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2413.morphTo({ mode: "scaled", x1: 0.35, y1: 0.346, x2: 0.356, y2: 0.336 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2414.morphTo({ mode: "scaled", x1: 0.356, y1: 0.336, x2: 0.35, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2415.morphTo({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.361, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2416.morphTo({ mode: "scaled", x1: 0.361, y1: 0.327, x2: 0.367, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2417.morphTo({ mode: "scaled", x1: 0.367, y1: 0.317, x2: 0.372, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2418.morphTo({ mode: "scaled", x1: 0.372, y1: 0.327, x2: 0.383, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2419.morphTo({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.389, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2420.morphTo({ mode: "scaled", x1: 0.389, y1: 0.317, x2: 0.383, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2421.morphTo({ mode: "scaled", x1: 0.383, y1: 0.308, x2: 0.394, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2422.morphTo({ mode: "scaled", x1: 0.394, y1: 0.308, x2: 0.4, y2: 0.298 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2423.morphTo({ mode: "scaled", x1: 0.4, y1: 0.298, x2: 0.406, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2424.morphTo({ mode: "scaled", x1: 0.406, y1: 0.308, x2: 0.417, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2425.morphTo({ mode: "scaled", x1: 0.417, y1: 0.308, x2: 0.411, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2426.morphTo({ mode: "scaled", x1: 0.411, y1: 0.317, x2: 0.417, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2427.morphTo({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.428, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2428.morphTo({ mode: "scaled", x1: 0.428, y1: 0.327, x2: 0.433, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2429.morphTo({ mode: "scaled", x1: 0.433, y1: 0.317, x2: 0.439, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2430.morphTo({ mode: "scaled", x1: 0.439, y1: 0.327, x2: 0.45, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2431.morphTo({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.456, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2432.morphTo({ mode: "scaled", x1: 0.456, y1: 0.317, x2: 0.45, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2433.morphTo({ mode: "scaled", x1: 0.45, y1: 0.308, x2: 0.461, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2434.morphTo({ mode: "scaled", x1: 0.461, y1: 0.308, x2: 0.467, y2: 0.298 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2435.morphTo({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.461, y2: 0.288 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2436.morphTo({ mode: "scaled", x1: 0.461, y1: 0.288, x2: 0.45, y2: 0.288 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2437.morphTo({ mode: "scaled", x1: 0.45, y1: 0.288, x2: 0.456, y2: 0.279 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2438.morphTo({ mode: "scaled", x1: 0.456, y1: 0.279, x2: 0.45, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2439.morphTo({ mode: "scaled", x1: 0.45, y1: 0.269, x2: 0.461, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2440.morphTo({ mode: "scaled", x1: 0.461, y1: 0.269, x2: 0.467, y2: 0.259 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2441.morphTo({ mode: "scaled", x1: 0.467, y1: 0.259, x2: 0.472, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2442.morphTo({ mode: "scaled", x1: 0.472, y1: 0.269, x2: 0.483, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2443.morphTo({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.489, y2: 0.259 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2444.morphTo({ mode: "scaled", x1: 0.489, y1: 0.259, x2: 0.483, y2: 0.25 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2445.morphTo({ mode: "scaled", x1: 0.483, y1: 0.25, x2: 0.494, y2: 0.25 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2446.morphTo({ mode: "scaled", x1: 0.494, y1: 0.25, x2: 0.5, y2: 0.24 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2447.morphTo({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.506, y2: 0.25 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2448.morphTo({ mode: "scaled", x1: 0.506, y1: 0.25, x2: 0.517, y2: 0.25 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2449.morphTo({ mode: "scaled", x1: 0.517, y1: 0.25, x2: 0.511, y2: 0.259 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2450.morphTo({ mode: "scaled", x1: 0.511, y1: 0.259, x2: 0.517, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2451.morphTo({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.528, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2452.morphTo({ mode: "scaled", x1: 0.528, y1: 0.269, x2: 0.533, y2: 0.259 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2453.morphTo({ mode: "scaled", x1: 0.533, y1: 0.259, x2: 0.539, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2454.morphTo({ mode: "scaled", x1: 0.539, y1: 0.269, x2: 0.55, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2455.morphTo({ mode: "scaled", x1: 0.55, y1: 0.269, x2: 0.544, y2: 0.279 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2456.morphTo({ mode: "scaled", x1: 0.544, y1: 0.279, x2: 0.55, y2: 0.288 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2457.morphTo({ mode: "scaled", x1: 0.55, y1: 0.288, x2: 0.539, y2: 0.288 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2458.morphTo({ mode: "scaled", x1: 0.539, y1: 0.288, x2: 0.533, y2: 0.298 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2459.morphTo({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.539, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2460.morphTo({ mode: "scaled", x1: 0.539, y1: 0.308, x2: 0.55, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2461.morphTo({ mode: "scaled", x1: 0.55, y1: 0.308, x2: 0.544, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2462.morphTo({ mode: "scaled", x1: 0.544, y1: 0.317, x2: 0.55, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2463.morphTo({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.561, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2464.morphTo({ mode: "scaled", x1: 0.561, y1: 0.327, x2: 0.567, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2465.morphTo({ mode: "scaled", x1: 0.567, y1: 0.317, x2: 0.572, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2466.morphTo({ mode: "scaled", x1: 0.572, y1: 0.327, x2: 0.583, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2467.morphTo({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.589, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2468.morphTo({ mode: "scaled", x1: 0.589, y1: 0.317, x2: 0.583, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2469.morphTo({ mode: "scaled", x1: 0.583, y1: 0.308, x2: 0.594, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2470.morphTo({ mode: "scaled", x1: 0.594, y1: 0.308, x2: 0.6, y2: 0.298 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2471.morphTo({ mode: "scaled", x1: 0.6, y1: 0.298, x2: 0.606, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2472.morphTo({ mode: "scaled", x1: 0.606, y1: 0.308, x2: 0.617, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2473.morphTo({ mode: "scaled", x1: 0.617, y1: 0.308, x2: 0.611, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2474.morphTo({ mode: "scaled", x1: 0.611, y1: 0.317, x2: 0.617, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2475.morphTo({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.628, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2476.morphTo({ mode: "scaled", x1: 0.628, y1: 0.327, x2: 0.633, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2477.morphTo({ mode: "scaled", x1: 0.633, y1: 0.317, x2: 0.639, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2478.morphTo({ mode: "scaled", x1: 0.639, y1: 0.327, x2: 0.65, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2479.morphTo({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.644, y2: 0.336 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2480.morphTo({ mode: "scaled", x1: 0.644, y1: 0.336, x2: 0.65, y2: 0.346 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2481.morphTo({ mode: "scaled", x1: 0.65, y1: 0.346, x2: 0.639, y2: 0.346 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2482.morphTo({ mode: "scaled", x1: 0.639, y1: 0.346, x2: 0.633, y2: 0.356 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2483.morphTo({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.639, y2: 0.365 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2484.morphTo({ mode: "scaled", x1: 0.639, y1: 0.365, x2: 0.65, y2: 0.365 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2485.morphTo({ mode: "scaled", x1: 0.65, y1: 0.365, x2: 0.644, y2: 0.375 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2486.morphTo({ mode: "scaled", x1: 0.644, y1: 0.375, x2: 0.65, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2487.morphTo({ mode: "scaled", x1: 0.65, y1: 0.385, x2: 0.639, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2488.morphTo({ mode: "scaled", x1: 0.639, y1: 0.385, x2: 0.633, y2: 0.394 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2489.morphTo({ mode: "scaled", x1: 0.633, y1: 0.394, x2: 0.628, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2490.morphTo({ mode: "scaled", x1: 0.628, y1: 0.385, x2: 0.617, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2491.morphTo({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.611, y2: 0.394 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2492.morphTo({ mode: "scaled", x1: 0.611, y1: 0.394, x2: 0.617, y2: 0.404 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2493.morphTo({ mode: "scaled", x1: 0.617, y1: 0.404, x2: 0.606, y2: 0.404 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2494.morphTo({ mode: "scaled", x1: 0.606, y1: 0.404, x2: 0.6, y2: 0.413 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2495.morphTo({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.606, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2496.morphTo({ mode: "scaled", x1: 0.606, y1: 0.423, x2: 0.617, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2497.morphTo({ mode: "scaled", x1: 0.617, y1: 0.423, x2: 0.611, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2498.morphTo({ mode: "scaled", x1: 0.611, y1: 0.433, x2: 0.617, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2499.morphTo({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.628, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2500.morphTo({ mode: "scaled", x1: 0.628, y1: 0.442, x2: 0.633, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2501.morphTo({ mode: "scaled", x1: 0.633, y1: 0.433, x2: 0.639, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2502.morphTo({ mode: "scaled", x1: 0.639, y1: 0.442, x2: 0.65, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2503.morphTo({ mode: "scaled", x1: 0.65, y1: 0.442, x2: 0.644, y2: 0.452 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2504.morphTo({ mode: "scaled", x1: 0.644, y1: 0.452, x2: 0.65, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2505.morphTo({ mode: "scaled", x1: 0.65, y1: 0.462, x2: 0.639, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2506.morphTo({ mode: "scaled", x1: 0.639, y1: 0.462, x2: 0.633, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2507.morphTo({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.639, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2508.morphTo({ mode: "scaled", x1: 0.639, y1: 0.481, x2: 0.65, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2509.morphTo({ mode: "scaled", x1: 0.65, y1: 0.481, x2: 0.644, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2510.morphTo({ mode: "scaled", x1: 0.644, y1: 0.49, x2: 0.65, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2511.morphTo({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.661, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2512.morphTo({ mode: "scaled", x1: 0.661, y1: 0.5, x2: 0.667, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2513.morphTo({ mode: "scaled", x1: 0.667, y1: 0.49, x2: 0.672, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2514.morphTo({ mode: "scaled", x1: 0.672, y1: 0.5, x2: 0.683, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2515.morphTo({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.689, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2516.morphTo({ mode: "scaled", x1: 0.689, y1: 0.49, x2: 0.683, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2517.morphTo({ mode: "scaled", x1: 0.683, y1: 0.481, x2: 0.694, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2518.morphTo({ mode: "scaled", x1: 0.694, y1: 0.481, x2: 0.7, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2519.morphTo({ mode: "scaled", x1: 0.7, y1: 0.471, x2: 0.706, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2520.morphTo({ mode: "scaled", x1: 0.706, y1: 0.481, x2: 0.717, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2521.morphTo({ mode: "scaled", x1: 0.717, y1: 0.481, x2: 0.711, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2522.morphTo({ mode: "scaled", x1: 0.711, y1: 0.49, x2: 0.717, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2523.morphTo({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.728, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2524.morphTo({ mode: "scaled", x1: 0.728, y1: 0.5, x2: 0.733, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2525.morphTo({ mode: "scaled", x1: 0.733, y1: 0.49, x2: 0.739, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2526.morphTo({ mode: "scaled", x1: 0.739, y1: 0.5, x2: 0.75, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2527.morphTo({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.756, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2528.morphTo({ mode: "scaled", x1: 0.756, y1: 0.49, x2: 0.75, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2529.morphTo({ mode: "scaled", x1: 0.75, y1: 0.481, x2: 0.761, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2530.morphTo({ mode: "scaled", x1: 0.761, y1: 0.481, x2: 0.767, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2531.morphTo({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.761, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2532.morphTo({ mode: "scaled", x1: 0.761, y1: 0.462, x2: 0.75, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2533.morphTo({ mode: "scaled", x1: 0.75, y1: 0.462, x2: 0.756, y2: 0.452 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2534.morphTo({ mode: "scaled", x1: 0.756, y1: 0.452, x2: 0.75, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2535.morphTo({ mode: "scaled", x1: 0.75, y1: 0.442, x2: 0.761, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2536.morphTo({ mode: "scaled", x1: 0.761, y1: 0.442, x2: 0.767, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2537.morphTo({ mode: "scaled", x1: 0.767, y1: 0.433, x2: 0.772, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2538.morphTo({ mode: "scaled", x1: 0.772, y1: 0.442, x2: 0.783, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2539.morphTo({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.789, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2540.morphTo({ mode: "scaled", x1: 0.789, y1: 0.433, x2: 0.783, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2541.morphTo({ mode: "scaled", x1: 0.783, y1: 0.423, x2: 0.794, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2542.morphTo({ mode: "scaled", x1: 0.794, y1: 0.423, x2: 0.8, y2: 0.413 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2543.morphTo({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.806, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2544.morphTo({ mode: "scaled", x1: 0.806, y1: 0.423, x2: 0.817, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2545.morphTo({ mode: "scaled", x1: 0.817, y1: 0.423, x2: 0.811, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2546.morphTo({ mode: "scaled", x1: 0.811, y1: 0.433, x2: 0.817, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2547.morphTo({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.828, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2548.morphTo({ mode: "scaled", x1: 0.828, y1: 0.442, x2: 0.833, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2549.morphTo({ mode: "scaled", x1: 0.833, y1: 0.433, x2: 0.839, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2550.morphTo({ mode: "scaled", x1: 0.839, y1: 0.442, x2: 0.85, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2551.morphTo({ mode: "scaled", x1: 0.85, y1: 0.442, x2: 0.844, y2: 0.452 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2552.morphTo({ mode: "scaled", x1: 0.844, y1: 0.452, x2: 0.85, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2553.morphTo({ mode: "scaled", x1: 0.85, y1: 0.462, x2: 0.839, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2554.morphTo({ mode: "scaled", x1: 0.839, y1: 0.462, x2: 0.833, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2555.morphTo({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.839, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2556.morphTo({ mode: "scaled", x1: 0.839, y1: 0.481, x2: 0.85, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2557.morphTo({ mode: "scaled", x1: 0.85, y1: 0.481, x2: 0.844, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2558.morphTo({ mode: "scaled", x1: 0.844, y1: 0.49, x2: 0.85, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2559.morphTo({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.861, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2560.morphTo({ mode: "scaled", x1: 0.861, y1: 0.5, x2: 0.867, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2561.morphTo({ mode: "scaled", x1: 0.867, y1: 0.49, x2: 0.872, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2562.morphTo({ mode: "scaled", x1: 0.872, y1: 0.5, x2: 0.883, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2563.morphTo({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.889, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2564.morphTo({ mode: "scaled", x1: 0.889, y1: 0.49, x2: 0.883, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2565.morphTo({ mode: "scaled", x1: 0.883, y1: 0.481, x2: 0.894, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2566.morphTo({ mode: "scaled", x1: 0.894, y1: 0.481, x2: 0.9, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2567.morphTo({ mode: "scaled", x1: 0.9, y1: 0.471, x2: 0.906, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2568.morphTo({ mode: "scaled", x1: 0.906, y1: 0.481, x2: 0.917, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2569.morphTo({ mode: "scaled", x1: 0.917, y1: 0.481, x2: 0.911, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2570.morphTo({ mode: "scaled", x1: 0.911, y1: 0.49, x2: 0.917, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2571.morphTo({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.928, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2572.morphTo({ mode: "scaled", x1: 0.928, y1: 0.5, x2: 0.933, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2573.morphTo({ mode: "scaled", x1: 0.933, y1: 0.49, x2: 0.939, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2574.morphTo({ mode: "scaled", x1: 0.939, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("XaoS can generate a different\ncategory of fractals - called\nescape time fractals.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle("The method to generate them\nis somewhat different, but is also\nbased on using iteration.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle("They treat the whole screen as\na complex plane", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle("The real axis is placed horizontally", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
const _ln2575 = overlay.addLine({ mode: "complex", x1: "-3", y1: "0", x2: "-3", y2: "0", color: "#ff7070" });
await _ln2575.morphTo({ mode: "complex", x1: "-3", y1: "0", x2: "2", y2: "0" }, { duration: 1.000, easing: ease.smoothInOut });
await sleep(1.000);
overlay.setSubtitle("and the imaginary is placed vertically", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
const _ln2576 = overlay.addLine({ mode: "complex", x1: "0", y1: "-2", x2: "0", y2: "-2", color: "#ff7070" });
await _ln2576.morphTo({ mode: "complex", x1: "0", y1: "-2", x2: "0", y2: "2" }, { duration: 1.000, easing: ease.smoothInOut });
overlay.setSubtitle("", { pos: "bottom", align: "center", color: "#f5f7fc" });
await sleep(1.000);
overlay.display();
overlay.setSubtitle("Each point has its own orbit", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle("The trajectory of which is calculated\nusing the iterative function, f(z,c)\nwhere z is the previous position and c\nis the new position on the screen.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
await sleep(1.000);
overlay.setSubtitle("For example in the Mandelbrot\nset, the iterative function is z=z^2+c", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle("In case we want to examine\npoint 0 - 0.6i", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle("We assign this parameter to c", { pos: "bottom", align: "center", color: "#f5f7fc" });
const _ln2577 = overlay.addLine({ mode: "complex", x1: "-0.03", y1: "-0.63", x2: "0.03", y2: "-0.57", color: "#f5f7fc" });
const _ln2578 = overlay.addLine({ mode: "complex", x1: "0.03", y1: "-0.63", x2: "-0.03", y2: "-0.57", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle("Iteration of the orbit\nstarts at z=0+0i", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle("Then we repeatedly calculate\nthe iterative function, and we\nrepeatedly get a new z value for\nthe next iteration.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
const _ln2579 = overlay.addLine({ mode: "complex", x1: "0.000", y1: "-0.600", x2: "0.000", y2: "-1.200", color: "#f5f7fc" });
overlay.setSubtitle("z=z^2+c\nz=0,  c=0-0.6i\nz=(0+0i)^2-0.6i=-0.6i", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
await sleep(2.000);
const _ln2580 = overlay.addLine({ mode: "complex", x1: "0.000", y1: "-1.200", x2: "-0.360", y2: "-1.200", color: "#f5f7fc" });
overlay.setSubtitle("z=z^2+c\nz=0-0.6i,  c=0-0.6i\nz=(0-0.6i)^2-0.6i=-0.36-0.6i", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
await sleep(1.000);
const _ln2581 = overlay.addLine({ mode: "complex", x1: "-0.360", y1: "-1.200", x2: "-0.230", y2: "-0.768", color: "#f5f7fc" });
overlay.setSubtitle("z=z^2+c\nz=-0.36-0.6i,  c=0-0.6i\nz=(-0.36-0.6i)^2-0.6i=-0.23-0.16i", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
await sleep(1.000);
const _ln2582 = overlay.addLine({ mode: "complex", x1: "-0.230", y1: "-0.768", x2: "0.025", y2: "-1.123", color: "#f5f7fc" });
overlay.setSubtitle("We define the point that belongs to the\nset, in case the orbit stays finite.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
await sleep(0.100);
const _ln2583 = overlay.addLine({ mode: "complex", x1: "0.025", y1: "-1.123", x2: "-0.272", y2: "-1.226", color: "#f5f7fc" });
await sleep(0.100);
const _ln2584 = overlay.addLine({ mode: "complex", x1: "-0.272", y1: "-1.226", x2: "-0.318", y2: "-0.859", color: "#f5f7fc" });
await sleep(0.100);
const _ln2585 = overlay.addLine({ mode: "complex", x1: "-0.318", y1: "-0.859", x2: "0.034", y2: "-1.036", color: "#f5f7fc" });
await sleep(0.100);
const _ln2586 = overlay.addLine({ mode: "complex", x1: "0.034", y1: "-1.036", x2: "-0.189", y2: "-1.230", color: "#f5f7fc" });
await sleep(0.100);
const _ln2587 = overlay.addLine({ mode: "complex", x1: "-0.189", y1: "-1.230", x2: "-0.361", y2: "-0.963", color: "#f5f7fc" });
await sleep(0.100);
const _ln2588 = overlay.addLine({ mode: "complex", x1: "-0.361", y1: "-0.963", x2: "-0.001", y2: "-0.938", color: "#f5f7fc" });
await sleep(0.100);
const _ln2589 = overlay.addLine({ mode: "complex", x1: "-0.001", y1: "-0.938", x2: "-0.115", y2: "-1.199", color: "#f5f7fc" });
await sleep(0.100);
const _ln2590 = overlay.addLine({ mode: "complex", x1: "-0.115", y1: "-1.199", x2: "-0.346", y2: "-1.063", color: "#f5f7fc" });
await sleep(0.100);
const _ln2591 = overlay.addLine({ mode: "complex", x1: "-0.346", y1: "-1.063", x2: "-0.095", y2: "-0.880", color: "#f5f7fc" });
await sleep(0.100);
const _ln2592 = overlay.addLine({ mode: "complex", x1: "-0.095", y1: "-0.880", x2: "-0.069", y2: "-1.147", color: "#f5f7fc" });
await sleep(0.100);
const _ln2593 = overlay.addLine({ mode: "complex", x1: "-0.069", y1: "-1.147", x2: "-0.294", y2: "-1.124", color: "#f5f7fc" });
await sleep(0.100);
const _ln2594 = overlay.addLine({ mode: "complex", x1: "-0.294", y1: "-1.124", x2: "-0.188", y2: "-0.891", color: "#f5f7fc" });
await sleep(0.100);
const _ln2595 = overlay.addLine({ mode: "complex", x1: "-0.188", y1: "-0.891", x2: "-0.050", y2: "-1.090", color: "#f5f7fc" });
await sleep(0.100);
const _ln2596 = overlay.addLine({ mode: "complex", x1: "-0.050", y1: "-1.090", x2: "-0.238", y2: "-1.151", color: "#f5f7fc" });
await sleep(0.100);
const _ln2597 = overlay.addLine({ mode: "complex", x1: "-0.238", y1: "-1.151", x2: "-0.247", y2: "-0.937", color: "#f5f7fc" });
await sleep(0.100);
const _ln2598 = overlay.addLine({ mode: "complex", x1: "-0.247", y1: "-0.937", x2: "-0.053", y2: "-1.033", color: "#f5f7fc" });
await sleep(0.100);
const _ln2599 = overlay.addLine({ mode: "complex", x1: "-0.053", y1: "-1.033", x2: "-0.185", y2: "-1.154", color: "#f5f7fc" });
await sleep(0.100);
const _ln2600 = overlay.addLine({ mode: "complex", x1: "-0.185", y1: "-1.154", x2: "-0.273", y2: "-0.995", color: "#f5f7fc" });
await sleep(0.100);
const _ln2601 = overlay.addLine({ mode: "complex", x1: "-0.273", y1: "-0.995", x2: "-0.082", y2: "-0.984", color: "#f5f7fc" });
await sleep(0.100);
const _ln2602 = overlay.addLine({ mode: "complex", x1: "-0.082", y1: "-0.984", x2: "-0.141", y2: "-1.137", color: "#f5f7fc" });
await sleep(0.100);
const _ln2603 = overlay.addLine({ mode: "complex", x1: "-0.141", y1: "-1.137", x2: "-0.269", y2: "-1.049", color: "#f5f7fc" });
await sleep(0.100);
const _ln2604 = overlay.addLine({ mode: "complex", x1: "-0.269", y1: "-1.049", x2: "-0.129", y2: "-0.959", color: "#f5f7fc" });
await sleep(0.100);
const _ln2605 = overlay.addLine({ mode: "complex", x1: "-0.129", y1: "-0.959", x2: "-0.112", y2: "-1.108", color: "#f5f7fc" });
await sleep(0.100);
const _ln2606 = overlay.addLine({ mode: "complex", x1: "-0.112", y1: "-1.108", x2: "-0.245", y2: "-1.086", color: "#f5f7fc" });
await sleep(0.100);
const _ln2607 = overlay.addLine({ mode: "complex", x1: "-0.245", y1: "-1.086", x2: "-0.176", y2: "-0.962", color: "#f5f7fc" });
await sleep(0.100);
const _ln2608 = overlay.addLine({ mode: "complex", x1: "-0.176", y1: "-0.962", x2: "-0.100", y2: "-1.072", color: "#f5f7fc" });
await sleep(0.100);
const _ln2609 = overlay.addLine({ mode: "complex", x1: "-0.100", y1: "-1.072", x2: "-0.213", y2: "-1.106", color: "#f5f7fc" });
await sleep(0.100);
const _ln2610 = overlay.addLine({ mode: "complex", x1: "-0.213", y1: "-1.106", x2: "-0.210", y2: "-0.984", color: "#f5f7fc" });
await sleep(0.100);
const _ln2611 = overlay.addLine({ mode: "complex", x1: "-0.210", y1: "-0.984", x2: "-0.103", y2: "-1.038", color: "#f5f7fc" });
await sleep(0.100);
const _ln2612 = overlay.addLine({ mode: "complex", x1: "-0.103", y1: "-1.038", x2: "-0.181", y2: "-1.109", color: "#f5f7fc" });
await sleep(0.100);
const _ln2613 = overlay.addLine({ mode: "complex", x1: "-0.181", y1: "-1.109", x2: "-0.226", y2: "-1.015", color: "#f5f7fc" });
await sleep(0.100);
const _ln2614 = overlay.addLine({ mode: "complex", x1: "-0.226", y1: "-1.015", x2: "-0.121", y2: "-1.012", color: "#f5f7fc" });
await sleep(0.100);
const _ln2615 = overlay.addLine({ mode: "complex", x1: "-0.121", y1: "-1.012", x2: "-0.155", y2: "-1.100", color: "#f5f7fc" });
await sleep(0.100);
const _ln2616 = overlay.addLine({ mode: "complex", x1: "-0.155", y1: "-1.100", x2: "-0.226", y2: "-1.045", color: "#f5f7fc" });
await sleep(0.100);
const _ln2617 = overlay.addLine({ mode: "complex", x1: "-0.226", y1: "-1.045", x2: "-0.147", y2: "-0.999", color: "#f5f7fc" });
await sleep(0.100);
const _ln2618 = overlay.addLine({ mode: "complex", x1: "-0.147", y1: "-0.999", x2: "-0.137", y2: "-1.083", color: "#f5f7fc" });
await sleep(0.100);
const _ln2619 = overlay.addLine({ mode: "complex", x1: "-0.137", y1: "-1.083", x2: "-0.214", y2: "-1.067", color: "#f5f7fc" });
await sleep(0.100);
const _ln2620 = overlay.addLine({ mode: "complex", x1: "-0.214", y1: "-1.067", x2: "-0.172", y2: "-1.000", color: "#f5f7fc" });
await sleep(0.100);
const _ln2621 = overlay.addLine({ mode: "complex", x1: "-0.172", y1: "-1.000", x2: "-0.130", y2: "-1.062", color: "#f5f7fc" });
await sleep(0.100);
const _ln2622 = overlay.addLine({ mode: "complex", x1: "-0.130", y1: "-1.062", x2: "-0.197", y2: "-1.080", color: "#f5f7fc" });
await sleep(0.100);
const _ln2623 = overlay.addLine({ mode: "complex", x1: "-0.197", y1: "-1.080", x2: "-0.191", y2: "-1.011", color: "#f5f7fc" });
await sleep(0.100);
const _ln2624 = overlay.addLine({ mode: "complex", x1: "-0.191", y1: "-1.011", x2: "-0.132", y2: "-1.043", color: "#f5f7fc" });
await sleep(0.100);
const _ln2625 = overlay.addLine({ mode: "complex", x1: "-0.132", y1: "-1.043", x2: "-0.178", y2: "-1.083", color: "#f5f7fc" });
await sleep(0.100);
const _ln2626 = overlay.addLine({ mode: "complex", x1: "-0.178", y1: "-1.083", x2: "-0.201", y2: "-1.028", color: "#f5f7fc" });
await sleep(0.100);
const _ln2627 = overlay.addLine({ mode: "complex", x1: "-0.201", y1: "-1.028", x2: "-0.143", y2: "-1.028", color: "#f5f7fc" });
await sleep(0.100);
const _ln2628 = overlay.addLine({ mode: "complex", x1: "-0.143", y1: "-1.028", x2: "-0.163", y2: "-1.078", color: "#f5f7fc" });
await sleep(0.100);
overlay.setSubtitle("In this case it does...", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle("So this point is inside the set.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle("In other cases it would\ngo quickly to infinity.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle("(for example, the value 10+0i\nThe first iteration is 110, \nthe second 12110 etc..)", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle("So such points are outside the set.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
await sleep(1.000);
overlay.setSubtitle("We are still speaking about\ninfinite numbers and iterations\nof infinite numbers...", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle("But computers are\nfinite, so they can't\ncalculate fractals exactly.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle("It can be proved that in the\ncase where the orbit's distance from\nzero is more than 2, the orbit\nalways goes to inifinity.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle("So we can interrupt calculations\nafter the orbit fails this test.\n(This is called the bailout test)", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle("In cases where we calculate points\noutside the set, we now need just a\nfinite number of iterations.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle("This also creates the colorful\nstripes around the set.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle("They are colored according to the\nnumber of iterations of orbits needed\nto fall in the bailout set.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
await sleep(1.000);
overlay.setSubtitle("Inside the set we still\nneed infinite numbers of calculations", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle("The only way to do it is to interrupt\nthe calculations after a given\nnumber of iterations and\nuse the approximate results", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle("The maximal number of iterations\ntherefore specifies how exact \nthe approximation will be.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
await xaos.setPalette({ algo: "xaos-0", seed: 156627207, phase: 0.0000 });
await xaos.setView({ x: "0", y: "0", span: 4.000000000000e+00 });
await xaos.setMaxIterations(1);
overlay.setSubtitle("Without any iterations you would create\njust a circle with a radius of 2\n(because of the bailout condition)", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.setSubtitle("Greater numbers of iterations makes\nmore exact approximations, but\nit takes much longer to calculate.", { pos: "bottom", align: "center" });
await overlay.textSleep();
await xaos.setMaxIterations(1);
await sleep(0.100);
await xaos.setMaxIterations(2);
await sleep(0.100);
await xaos.setMaxIterations(3);
await sleep(0.100);
await xaos.setMaxIterations(4);
await sleep(0.100);
await xaos.setMaxIterations(5);
await sleep(0.100);
await xaos.setMaxIterations(8);
await sleep(0.100);
await xaos.setMaxIterations(12);
await sleep(0.100);
await xaos.setMaxIterations(18);
await sleep(0.100);
await xaos.setMaxIterations(30);
await sleep(0.100);
await xaos.setMaxIterations(170);
await sleep(1.000);
await xaos.resetTutorial();
overlay.setSubtitle("XaoS, by default, calculates\n170 iterations.", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.setSubtitle("In some areas you could zoom for a\nlong time without reaching this limit.", { pos: "bottom", align: "center" });
await overlay.textSleep();
await xaos.morphView({ x: "-1.9999999999999676", y: "1.2552775948625695E-14", span: 1.523738817413e-13, spanY: 1.523758250266e-13 }, { duration: 10.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await xaos.resetTutorial();
overlay.setSubtitle("In other areas you get\ninexact results quite soon.", { pos: "bottom", align: "center" });
await overlay.textSleep();
await xaos.morphView({ x: "-1.26634765", y: "-0.0442400569", span: 1.680406370000e-05 }, { duration: 5.000, easing: ease.smoothInOut });
overlay.setSubtitle("Images get quite boring\nwhen this happens.", { pos: "bottom", align: "center" });
await overlay.textSleep();
await xaos.waitComplete();
overlay.setSubtitle("But after increasing the number\nof iterations, you will get lots of new\nand exciting details.", { pos: "bottom", align: "center" });
await xaos.setMaxIterations(400);
await overlay.textSleep();
await xaos.resetTutorial();
overlay.clearScreen();
overlay.setSubtitle("Other fractals in XaoS are\ncalculated using different formulae\nand bailout tests, but the method\nis basically the same.", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.setSubtitle("So many calculations are required\nthat XaoS performs lots of\noptimizations.\n\nYou might want to read about\nthese in the documentation.", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
