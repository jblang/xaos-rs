// Converted from XaoS tutorial/fractal.xaf
// SPDX-License-Identifier: GPL-2.0-or-later

await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.resetTutorial();
overlay.clearScreen();
overlay.setSubtitle("Keys:\n\nS - stop replay\nSpace - skip frame (can take a while)\nLeft/Right - adjust speed of subtitles", { pos: "center", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setSolidGuessRange(50);
await xaos.setFormula("barnsley");
await xaos.setAngle(0.0000);
await xaos.setMaxIterations(7);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
await xaos.setView({ x: "0.63179", y: "0.75369", span: 4.193200000000e-01 });
overlay.clearScreen();
overlay.setSubtitle("...Fractals...", { pos: "center", align: "center" });
await sleep(5.000);
overlay.clearScreen();
overlay.setSubtitle("What is a fractal?", { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle("Benoit Mandelbrot's definition:\na fractal is a set for which the\nHausdorff Besicovich dimension\nstrictly exceeds the\ntopological dimension.", { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle("Still in the dark?", { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle("Don't worry.\nThis definition is only important if\nyou're a mathematician.", { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle("In English,\na fractal is a shape", { pos: "center", align: "center" });
await overlay.textSleep();
await xaos.setMaxIterations(9);
overlay.display();
overlay.setSubtitle("that is built from pieces", { pos: "center", align: "center" });
await overlay.textSleep();
await xaos.setMaxIterations(11);
overlay.setSubtitle("each of which is approximately a\nreduced size copy of the whole\nfractal.", { pos: "center", align: "center" });
await overlay.textSleep();
await xaos.setMaxIterations(12);
overlay.setSubtitle("This process repeats itself", { pos: "center", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setMaxIterations(13);
await sleep(1.000);
await xaos.setMaxIterations(14);
await sleep(0.500);
await xaos.setMaxIterations(15);
await sleep(0.200);
await xaos.setMaxIterations(17);
await sleep(0.200);
await xaos.setMaxIterations(20);
await sleep(0.200);
await xaos.setMaxIterations(25);
overlay.setSubtitle("to build the complete fractal.", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("There are many surprising\nfacts about fractals:", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await sleep(1.000);
overlay.setSubtitle("Fractals are independent of scale,", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.morphView({ x: "0.0", y: "0.0", span: 2.500000000000e+00 }, { duration: 6.000, easing: ease.smoothInOut });
await xaos.waitComplete();
overlay.display();
overlay.setSubtitle("they are self similar,", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("and they often resemble objects\nfound in the nature", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.display();
overlay.setSubtitle("There are also many\nmathematical structures\nthat define fractals,", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("like the one you see on the screen.", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await sleep(1.000);
overlay.clearScreen();
await sleep(1.000);
overlay.setSubtitle("Most fractals are\ncreated by an iterative process", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.setSubtitle("for example the fractal known\nas the von Koch curve", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle("is created by changing\none line", { pos: "bottom", align: "center" });
const _ln0 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
await _ln0.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut });
await overlay.textSleep();
overlay.clearScreen();
const _ln1 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ffe182" });
const _ln2 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.5, y2: 0.5, color: "#ffe182" });
const _ln3 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.5, x2: 0.65, y2: 0.5, color: "#ffe182" });
const _ln4 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
overlay.setSubtitle("into four lines", { pos: "bottom", align: "center" });
await Promise.all([
  _ln1.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.35, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2.morphTo({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.5, y2: 0.24 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln3.morphTo({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.65, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln4.morphTo({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
overlay.setSubtitle("This is the first\niteration of the process", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.setSubtitle("Then we repeat this change", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
const _ln5 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.15, y2: 0.5, color: "#ffe182" });
const _ln6 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.2, y2: 0.5, color: "#ffe182" });
const _ln7 = overlay.addLine({ mode: "scaled", x1: 0.2, y1: 0.5, x2: 0.25, y2: 0.5, color: "#ffe182" });
const _ln8 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ffe182" });
const _ln9 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.4, y2: 0.413, color: "#ffe182" });
const _ln10 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.425, y2: 0.37, color: "#ffe182" });
const _ln11 = overlay.addLine({ mode: "scaled", x1: 0.425, y1: 0.37, x2: 0.45, y2: 0.327, color: "#ffe182" });
const _ln12 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.5, y2: 0.24, color: "#ffe182" });
const _ln13 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.55, y2: 0.327, color: "#ffe182" });
const _ln14 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.575, y2: 0.37, color: "#ffe182" });
const _ln15 = overlay.addLine({ mode: "scaled", x1: 0.575, y1: 0.37, x2: 0.6, y2: 0.413, color: "#ffe182" });
const _ln16 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.65, y2: 0.5, color: "#ffe182" });
const _ln17 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.75, y2: 0.5, color: "#ffe182" });
const _ln18 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.8, y2: 0.5, color: "#ffe182" });
const _ln19 = overlay.addLine({ mode: "scaled", x1: 0.8, y1: 0.5, x2: 0.85, y2: 0.5, color: "#ffe182" });
const _ln20 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
overlay.setSubtitle("after 2 iterations...", { pos: "bottom", align: "center" });
await Promise.all([
  _ln5.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.15, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln6.morphTo({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.2, y2: 0.413 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln7.morphTo({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.25, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln8.morphTo({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.35, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln9.morphTo({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.4, y2: 0.413 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln10.morphTo({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.35, y2: 0.327 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln11.morphTo({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.45, y2: 0.327 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln12.morphTo({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.5, y2: 0.24 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln13.morphTo({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.55, y2: 0.327 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln14.morphTo({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.65, y2: 0.327 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln15.morphTo({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.6, y2: 0.413 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln16.morphTo({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.65, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln17.morphTo({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.75, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln18.morphTo({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.8, y2: 0.413 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln19.morphTo({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.85, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln20.morphTo({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
overlay.clearScreen();
const _ln21 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.083, y2: 0.5, color: "#ffe182" });
const _ln22 = overlay.addLine({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.1, y2: 0.5, color: "#ffe182" });
const _ln23 = overlay.addLine({ mode: "scaled", x1: 0.1, y1: 0.5, x2: 0.117, y2: 0.5, color: "#ffe182" });
const _ln24 = overlay.addLine({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.15, y2: 0.5, color: "#ffe182" });
const _ln25 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.167, y2: 0.471, color: "#ffe182" });
const _ln26 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.175, y2: 0.457, color: "#ffe182" });
const _ln27 = overlay.addLine({ mode: "scaled", x1: 0.175, y1: 0.457, x2: 0.183, y2: 0.442, color: "#ffe182" });
const _ln28 = overlay.addLine({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.2, y2: 0.413, color: "#ffe182" });
const _ln29 = overlay.addLine({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.217, y2: 0.442, color: "#ffe182" });
const _ln30 = overlay.addLine({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.225, y2: 0.457, color: "#ffe182" });
const _ln31 = overlay.addLine({ mode: "scaled", x1: 0.225, y1: 0.457, x2: 0.233, y2: 0.471, color: "#ffe182" });
const _ln32 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.25, y2: 0.5, color: "#ffe182" });
const _ln33 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.283, y2: 0.5, color: "#ffe182" });
const _ln34 = overlay.addLine({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.3, y2: 0.5, color: "#ffe182" });
const _ln35 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.5, x2: 0.317, y2: 0.5, color: "#ffe182" });
const _ln36 = overlay.addLine({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ffe182" });
const _ln37 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.367, y2: 0.471, color: "#ffe182" });
const _ln38 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.375, y2: 0.457, color: "#ffe182" });
const _ln39 = overlay.addLine({ mode: "scaled", x1: 0.375, y1: 0.457, x2: 0.383, y2: 0.442, color: "#ffe182" });
const _ln40 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.4, y2: 0.413, color: "#ffe182" });
const _ln41 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.383, y2: 0.385, color: "#ffe182" });
const _ln42 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.375, y2: 0.37, color: "#ffe182" });
const _ln43 = overlay.addLine({ mode: "scaled", x1: 0.375, y1: 0.37, x2: 0.367, y2: 0.356, color: "#ffe182" });
const _ln44 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.35, y2: 0.327, color: "#ffe182" });
const _ln45 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.383, y2: 0.327, color: "#ffe182" });
const _ln46 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.4, y2: 0.327, color: "#ffe182" });
const _ln47 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.327, x2: 0.417, y2: 0.327, color: "#ffe182" });
const _ln48 = overlay.addLine({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.45, y2: 0.327, color: "#ffe182" });
const _ln49 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.467, y2: 0.298, color: "#ffe182" });
const _ln50 = overlay.addLine({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.475, y2: 0.283, color: "#ffe182" });
const _ln51 = overlay.addLine({ mode: "scaled", x1: 0.475, y1: 0.283, x2: 0.483, y2: 0.269, color: "#ffe182" });
const _ln52 = overlay.addLine({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.5, y2: 0.24, color: "#ffe182" });
const _ln53 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.517, y2: 0.269, color: "#ffe182" });
const _ln54 = overlay.addLine({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.525, y2: 0.283, color: "#ffe182" });
const _ln55 = overlay.addLine({ mode: "scaled", x1: 0.525, y1: 0.283, x2: 0.533, y2: 0.298, color: "#ffe182" });
const _ln56 = overlay.addLine({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.55, y2: 0.327, color: "#ffe182" });
const _ln57 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.583, y2: 0.327, color: "#ffe182" });
const _ln58 = overlay.addLine({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.6, y2: 0.327, color: "#ffe182" });
const _ln59 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.327, x2: 0.617, y2: 0.327, color: "#ffe182" });
const _ln60 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.65, y2: 0.327, color: "#ffe182" });
const _ln61 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.633, y2: 0.356, color: "#ffe182" });
const _ln62 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.625, y2: 0.37, color: "#ffe182" });
const _ln63 = overlay.addLine({ mode: "scaled", x1: 0.625, y1: 0.37, x2: 0.617, y2: 0.385, color: "#ffe182" });
const _ln64 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.6, y2: 0.413, color: "#ffe182" });
const _ln65 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.617, y2: 0.442, color: "#ffe182" });
const _ln66 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.625, y2: 0.457, color: "#ffe182" });
const _ln67 = overlay.addLine({ mode: "scaled", x1: 0.625, y1: 0.457, x2: 0.633, y2: 0.471, color: "#ffe182" });
const _ln68 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.65, y2: 0.5, color: "#ffe182" });
const _ln69 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.683, y2: 0.5, color: "#ffe182" });
const _ln70 = overlay.addLine({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.7, y2: 0.5, color: "#ffe182" });
const _ln71 = overlay.addLine({ mode: "scaled", x1: 0.7, y1: 0.5, x2: 0.717, y2: 0.5, color: "#ffe182" });
const _ln72 = overlay.addLine({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.75, y2: 0.5, color: "#ffe182" });
const _ln73 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.767, y2: 0.471, color: "#ffe182" });
const _ln74 = overlay.addLine({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.775, y2: 0.457, color: "#ffe182" });
const _ln75 = overlay.addLine({ mode: "scaled", x1: 0.775, y1: 0.457, x2: 0.783, y2: 0.442, color: "#ffe182" });
const _ln76 = overlay.addLine({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.8, y2: 0.413, color: "#ffe182" });
const _ln77 = overlay.addLine({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.817, y2: 0.442, color: "#ffe182" });
const _ln78 = overlay.addLine({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.825, y2: 0.457, color: "#ffe182" });
const _ln79 = overlay.addLine({ mode: "scaled", x1: 0.825, y1: 0.457, x2: 0.833, y2: 0.471, color: "#ffe182" });
const _ln80 = overlay.addLine({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.85, y2: 0.5, color: "#ffe182" });
const _ln81 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.883, y2: 0.5, color: "#ffe182" });
const _ln82 = overlay.addLine({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.9, y2: 0.5, color: "#ffe182" });
const _ln83 = overlay.addLine({ mode: "scaled", x1: 0.9, y1: 0.5, x2: 0.917, y2: 0.5, color: "#ffe182" });
const _ln84 = overlay.addLine({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
overlay.setSubtitle("after 3 iterations...", { pos: "bottom", align: "center" });
await Promise.all([
  _ln21.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.083, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln22.morphTo({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.1, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln23.morphTo({ mode: "scaled", x1: 0.1, y1: 0.471, x2: 0.117, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln24.morphTo({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.15, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln25.morphTo({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.167, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln26.morphTo({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.15, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln27.morphTo({ mode: "scaled", x1: 0.15, y1: 0.442, x2: 0.183, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln28.morphTo({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.2, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln29.morphTo({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.217, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln30.morphTo({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.25, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln31.morphTo({ mode: "scaled", x1: 0.25, y1: 0.442, x2: 0.233, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln32.morphTo({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.25, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln33.morphTo({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.283, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln34.morphTo({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.3, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln35.morphTo({ mode: "scaled", x1: 0.3, y1: 0.471, x2: 0.317, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln36.morphTo({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.35, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln37.morphTo({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.367, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln38.morphTo({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.35, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln39.morphTo({ mode: "scaled", x1: 0.35, y1: 0.442, x2: 0.383, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln40.morphTo({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.4, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln41.morphTo({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.383, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln42.morphTo({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.35, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln43.morphTo({ mode: "scaled", x1: 0.35, y1: 0.385, x2: 0.367, y2: 0.356 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln44.morphTo({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.35, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln45.morphTo({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.383, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln46.morphTo({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.4, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln47.morphTo({ mode: "scaled", x1: 0.4, y1: 0.298, x2: 0.417, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln48.morphTo({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.45, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln49.morphTo({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.467, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln50.morphTo({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.45, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln51.morphTo({ mode: "scaled", x1: 0.45, y1: 0.269, x2: 0.483, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln52.morphTo({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.5, y2: 0.24 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln53.morphTo({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.517, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln54.morphTo({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.55, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln55.morphTo({ mode: "scaled", x1: 0.55, y1: 0.269, x2: 0.533, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln56.morphTo({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.55, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln57.morphTo({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.583, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln58.morphTo({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.6, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln59.morphTo({ mode: "scaled", x1: 0.6, y1: 0.298, x2: 0.617, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln60.morphTo({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.65, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln61.morphTo({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.633, y2: 0.356 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln62.morphTo({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.65, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln63.morphTo({ mode: "scaled", x1: 0.65, y1: 0.385, x2: 0.617, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln64.morphTo({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.6, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln65.morphTo({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.617, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln66.morphTo({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.65, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln67.morphTo({ mode: "scaled", x1: 0.65, y1: 0.442, x2: 0.633, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln68.morphTo({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.65, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln69.morphTo({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.683, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln70.morphTo({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.7, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln71.morphTo({ mode: "scaled", x1: 0.7, y1: 0.471, x2: 0.717, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln72.morphTo({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.75, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln73.morphTo({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.767, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln74.morphTo({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.75, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln75.morphTo({ mode: "scaled", x1: 0.75, y1: 0.442, x2: 0.783, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln76.morphTo({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.8, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln77.morphTo({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.817, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln78.morphTo({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.85, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln79.morphTo({ mode: "scaled", x1: 0.85, y1: 0.442, x2: 0.833, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln80.morphTo({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.85, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln81.morphTo({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.883, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln82.morphTo({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.9, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln83.morphTo({ mode: "scaled", x1: 0.9, y1: 0.471, x2: 0.917, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln84.morphTo({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
]);
overlay.clearScreen();
const _ln85 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.061, y2: 0.5, color: "#ffe182" });
const _ln86 = overlay.addLine({ mode: "scaled", x1: 0.061, y1: 0.5, x2: 0.067, y2: 0.5, color: "#ffe182" });
const _ln87 = overlay.addLine({ mode: "scaled", x1: 0.067, y1: 0.5, x2: 0.072, y2: 0.5, color: "#ffe182" });
const _ln88 = overlay.addLine({ mode: "scaled", x1: 0.072, y1: 0.5, x2: 0.083, y2: 0.5, color: "#ffe182" });
const _ln89 = overlay.addLine({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.089, y2: 0.49, color: "#ffe182" });
const _ln90 = overlay.addLine({ mode: "scaled", x1: 0.089, y1: 0.49, x2: 0.092, y2: 0.486, color: "#ffe182" });
const _ln91 = overlay.addLine({ mode: "scaled", x1: 0.092, y1: 0.486, x2: 0.094, y2: 0.481, color: "#ffe182" });
const _ln92 = overlay.addLine({ mode: "scaled", x1: 0.094, y1: 0.481, x2: 0.1, y2: 0.471, color: "#ffe182" });
const _ln93 = overlay.addLine({ mode: "scaled", x1: 0.1, y1: 0.471, x2: 0.106, y2: 0.481, color: "#ffe182" });
const _ln94 = overlay.addLine({ mode: "scaled", x1: 0.106, y1: 0.481, x2: 0.108, y2: 0.486, color: "#ffe182" });
const _ln95 = overlay.addLine({ mode: "scaled", x1: 0.108, y1: 0.486, x2: 0.111, y2: 0.49, color: "#ffe182" });
const _ln96 = overlay.addLine({ mode: "scaled", x1: 0.111, y1: 0.49, x2: 0.117, y2: 0.5, color: "#ffe182" });
const _ln97 = overlay.addLine({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.128, y2: 0.5, color: "#ffe182" });
const _ln98 = overlay.addLine({ mode: "scaled", x1: 0.128, y1: 0.5, x2: 0.133, y2: 0.5, color: "#ffe182" });
const _ln99 = overlay.addLine({ mode: "scaled", x1: 0.133, y1: 0.5, x2: 0.139, y2: 0.5, color: "#ffe182" });
const _ln100 = overlay.addLine({ mode: "scaled", x1: 0.139, y1: 0.5, x2: 0.15, y2: 0.5, color: "#ffe182" });
const _ln101 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.156, y2: 0.49, color: "#ffe182" });
const _ln102 = overlay.addLine({ mode: "scaled", x1: 0.156, y1: 0.49, x2: 0.158, y2: 0.486, color: "#ffe182" });
const _ln103 = overlay.addLine({ mode: "scaled", x1: 0.158, y1: 0.486, x2: 0.161, y2: 0.481, color: "#ffe182" });
const _ln104 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.481, x2: 0.167, y2: 0.471, color: "#ffe182" });
const _ln105 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.161, y2: 0.462, color: "#ffe182" });
const _ln106 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.462, x2: 0.158, y2: 0.457, color: "#ffe182" });
const _ln107 = overlay.addLine({ mode: "scaled", x1: 0.158, y1: 0.457, x2: 0.156, y2: 0.452, color: "#ffe182" });
const _ln108 = overlay.addLine({ mode: "scaled", x1: 0.156, y1: 0.452, x2: 0.15, y2: 0.442, color: "#ffe182" });
const _ln109 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.442, x2: 0.161, y2: 0.442, color: "#ffe182" });
const _ln110 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.442, x2: 0.167, y2: 0.442, color: "#ffe182" });
const _ln111 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.442, x2: 0.172, y2: 0.442, color: "#ffe182" });
const _ln112 = overlay.addLine({ mode: "scaled", x1: 0.172, y1: 0.442, x2: 0.183, y2: 0.442, color: "#ffe182" });
const _ln113 = overlay.addLine({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.189, y2: 0.433, color: "#ffe182" });
const _ln114 = overlay.addLine({ mode: "scaled", x1: 0.189, y1: 0.433, x2: 0.192, y2: 0.428, color: "#ffe182" });
const _ln115 = overlay.addLine({ mode: "scaled", x1: 0.192, y1: 0.428, x2: 0.194, y2: 0.423, color: "#ffe182" });
const _ln116 = overlay.addLine({ mode: "scaled", x1: 0.194, y1: 0.423, x2: 0.2, y2: 0.413, color: "#ffe182" });
const _ln117 = overlay.addLine({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.206, y2: 0.423, color: "#ffe182" });
const _ln118 = overlay.addLine({ mode: "scaled", x1: 0.206, y1: 0.423, x2: 0.208, y2: 0.428, color: "#ffe182" });
const _ln119 = overlay.addLine({ mode: "scaled", x1: 0.208, y1: 0.428, x2: 0.211, y2: 0.433, color: "#ffe182" });
const _ln120 = overlay.addLine({ mode: "scaled", x1: 0.211, y1: 0.433, x2: 0.217, y2: 0.442, color: "#ffe182" });
const _ln121 = overlay.addLine({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.228, y2: 0.442, color: "#ffe182" });
const _ln122 = overlay.addLine({ mode: "scaled", x1: 0.228, y1: 0.442, x2: 0.233, y2: 0.442, color: "#ffe182" });
const _ln123 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.442, x2: 0.239, y2: 0.442, color: "#ffe182" });
const _ln124 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.442, x2: 0.25, y2: 0.442, color: "#ffe182" });
const _ln125 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.442, x2: 0.244, y2: 0.452, color: "#ffe182" });
const _ln126 = overlay.addLine({ mode: "scaled", x1: 0.244, y1: 0.452, x2: 0.242, y2: 0.457, color: "#ffe182" });
const _ln127 = overlay.addLine({ mode: "scaled", x1: 0.242, y1: 0.457, x2: 0.239, y2: 0.462, color: "#ffe182" });
const _ln128 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.462, x2: 0.233, y2: 0.471, color: "#ffe182" });
const _ln129 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.239, y2: 0.481, color: "#ffe182" });
const _ln130 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.481, x2: 0.242, y2: 0.486, color: "#ffe182" });
const _ln131 = overlay.addLine({ mode: "scaled", x1: 0.242, y1: 0.486, x2: 0.244, y2: 0.49, color: "#ffe182" });
const _ln132 = overlay.addLine({ mode: "scaled", x1: 0.244, y1: 0.49, x2: 0.25, y2: 0.5, color: "#ffe182" });
const _ln133 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.261, y2: 0.5, color: "#ffe182" });
const _ln134 = overlay.addLine({ mode: "scaled", x1: 0.261, y1: 0.5, x2: 0.267, y2: 0.5, color: "#ffe182" });
const _ln135 = overlay.addLine({ mode: "scaled", x1: 0.267, y1: 0.5, x2: 0.272, y2: 0.5, color: "#ffe182" });
const _ln136 = overlay.addLine({ mode: "scaled", x1: 0.272, y1: 0.5, x2: 0.283, y2: 0.5, color: "#ffe182" });
const _ln137 = overlay.addLine({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.289, y2: 0.49, color: "#ffe182" });
const _ln138 = overlay.addLine({ mode: "scaled", x1: 0.289, y1: 0.49, x2: 0.292, y2: 0.486, color: "#ffe182" });
const _ln139 = overlay.addLine({ mode: "scaled", x1: 0.292, y1: 0.486, x2: 0.294, y2: 0.481, color: "#ffe182" });
const _ln140 = overlay.addLine({ mode: "scaled", x1: 0.294, y1: 0.481, x2: 0.3, y2: 0.471, color: "#ffe182" });
const _ln141 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.471, x2: 0.306, y2: 0.481, color: "#ffe182" });
const _ln142 = overlay.addLine({ mode: "scaled", x1: 0.306, y1: 0.481, x2: 0.308, y2: 0.486, color: "#ffe182" });
const _ln143 = overlay.addLine({ mode: "scaled", x1: 0.308, y1: 0.486, x2: 0.311, y2: 0.49, color: "#ffe182" });
const _ln144 = overlay.addLine({ mode: "scaled", x1: 0.311, y1: 0.49, x2: 0.317, y2: 0.5, color: "#ffe182" });
const _ln145 = overlay.addLine({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.328, y2: 0.5, color: "#ffe182" });
const _ln146 = overlay.addLine({ mode: "scaled", x1: 0.328, y1: 0.5, x2: 0.333, y2: 0.5, color: "#ffe182" });
const _ln147 = overlay.addLine({ mode: "scaled", x1: 0.333, y1: 0.5, x2: 0.339, y2: 0.5, color: "#ffe182" });
const _ln148 = overlay.addLine({ mode: "scaled", x1: 0.339, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ffe182" });
const _ln149 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.356, y2: 0.49, color: "#ffe182" });
const _ln150 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.49, x2: 0.358, y2: 0.486, color: "#ffe182" });
const _ln151 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.486, x2: 0.361, y2: 0.481, color: "#ffe182" });
const _ln152 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.481, x2: 0.367, y2: 0.471, color: "#ffe182" });
const _ln153 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.361, y2: 0.462, color: "#ffe182" });
const _ln154 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.462, x2: 0.358, y2: 0.457, color: "#ffe182" });
const _ln155 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.457, x2: 0.356, y2: 0.452, color: "#ffe182" });
const _ln156 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.452, x2: 0.35, y2: 0.442, color: "#ffe182" });
const _ln157 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.442, x2: 0.361, y2: 0.442, color: "#ffe182" });
const _ln158 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.442, x2: 0.367, y2: 0.442, color: "#ffe182" });
const _ln159 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.442, x2: 0.372, y2: 0.442, color: "#ffe182" });
const _ln160 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.442, x2: 0.383, y2: 0.442, color: "#ffe182" });
const _ln161 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.389, y2: 0.433, color: "#ffe182" });
const _ln162 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.433, x2: 0.392, y2: 0.428, color: "#ffe182" });
const _ln163 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.428, x2: 0.394, y2: 0.423, color: "#ffe182" });
const _ln164 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.423, x2: 0.4, y2: 0.413, color: "#ffe182" });
const _ln165 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.394, y2: 0.404, color: "#ffe182" });
const _ln166 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.404, x2: 0.392, y2: 0.399, color: "#ffe182" });
const _ln167 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.399, x2: 0.389, y2: 0.394, color: "#ffe182" });
const _ln168 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.394, x2: 0.383, y2: 0.385, color: "#ffe182" });
const _ln169 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.372, y2: 0.385, color: "#ffe182" });
const _ln170 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.385, x2: 0.367, y2: 0.385, color: "#ffe182" });
const _ln171 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.385, x2: 0.361, y2: 0.385, color: "#ffe182" });
const _ln172 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.385, x2: 0.35, y2: 0.385, color: "#ffe182" });
const _ln173 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.385, x2: 0.356, y2: 0.375, color: "#ffe182" });
const _ln174 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.375, x2: 0.358, y2: 0.37, color: "#ffe182" });
const _ln175 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.37, x2: 0.361, y2: 0.365, color: "#ffe182" });
const _ln176 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.365, x2: 0.367, y2: 0.356, color: "#ffe182" });
const _ln177 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.361, y2: 0.346, color: "#ffe182" });
const _ln178 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.346, x2: 0.358, y2: 0.341, color: "#ffe182" });
const _ln179 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.341, x2: 0.356, y2: 0.336, color: "#ffe182" });
const _ln180 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.336, x2: 0.35, y2: 0.327, color: "#ffe182" });
const _ln181 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.361, y2: 0.327, color: "#ffe182" });
const _ln182 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.327, x2: 0.367, y2: 0.327, color: "#ffe182" });
const _ln183 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.327, x2: 0.372, y2: 0.327, color: "#ffe182" });
const _ln184 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.327, x2: 0.383, y2: 0.327, color: "#ffe182" });
const _ln185 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.389, y2: 0.317, color: "#ffe182" });
const _ln186 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.317, x2: 0.392, y2: 0.312, color: "#ffe182" });
const _ln187 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.312, x2: 0.394, y2: 0.308, color: "#ffe182" });
const _ln188 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.308, x2: 0.4, y2: 0.298, color: "#ffe182" });
const _ln189 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.298, x2: 0.406, y2: 0.308, color: "#ffe182" });
const _ln190 = overlay.addLine({ mode: "scaled", x1: 0.406, y1: 0.308, x2: 0.408, y2: 0.312, color: "#ffe182" });
const _ln191 = overlay.addLine({ mode: "scaled", x1: 0.408, y1: 0.312, x2: 0.411, y2: 0.317, color: "#ffe182" });
const _ln192 = overlay.addLine({ mode: "scaled", x1: 0.411, y1: 0.317, x2: 0.417, y2: 0.327, color: "#ffe182" });
const _ln193 = overlay.addLine({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.428, y2: 0.327, color: "#ffe182" });
const _ln194 = overlay.addLine({ mode: "scaled", x1: 0.428, y1: 0.327, x2: 0.433, y2: 0.327, color: "#ffe182" });
const _ln195 = overlay.addLine({ mode: "scaled", x1: 0.433, y1: 0.327, x2: 0.439, y2: 0.327, color: "#ffe182" });
const _ln196 = overlay.addLine({ mode: "scaled", x1: 0.439, y1: 0.327, x2: 0.45, y2: 0.327, color: "#ffe182" });
const _ln197 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.456, y2: 0.317, color: "#ffe182" });
const _ln198 = overlay.addLine({ mode: "scaled", x1: 0.456, y1: 0.317, x2: 0.458, y2: 0.312, color: "#ffe182" });
const _ln199 = overlay.addLine({ mode: "scaled", x1: 0.458, y1: 0.312, x2: 0.461, y2: 0.308, color: "#ffe182" });
const _ln200 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.308, x2: 0.467, y2: 0.298, color: "#ffe182" });
const _ln201 = overlay.addLine({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.461, y2: 0.288, color: "#ffe182" });
const _ln202 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.288, x2: 0.458, y2: 0.283, color: "#ffe182" });
const _ln203 = overlay.addLine({ mode: "scaled", x1: 0.458, y1: 0.283, x2: 0.456, y2: 0.279, color: "#ffe182" });
const _ln204 = overlay.addLine({ mode: "scaled", x1: 0.456, y1: 0.279, x2: 0.45, y2: 0.269, color: "#ffe182" });
const _ln205 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.269, x2: 0.461, y2: 0.269, color: "#ffe182" });
const _ln206 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.269, x2: 0.467, y2: 0.269, color: "#ffe182" });
const _ln207 = overlay.addLine({ mode: "scaled", x1: 0.467, y1: 0.269, x2: 0.472, y2: 0.269, color: "#ffe182" });
const _ln208 = overlay.addLine({ mode: "scaled", x1: 0.472, y1: 0.269, x2: 0.483, y2: 0.269, color: "#ffe182" });
const _ln209 = overlay.addLine({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.489, y2: 0.259, color: "#ffe182" });
const _ln210 = overlay.addLine({ mode: "scaled", x1: 0.489, y1: 0.259, x2: 0.492, y2: 0.255, color: "#ffe182" });
const _ln211 = overlay.addLine({ mode: "scaled", x1: 0.492, y1: 0.255, x2: 0.494, y2: 0.25, color: "#ffe182" });
const _ln212 = overlay.addLine({ mode: "scaled", x1: 0.494, y1: 0.25, x2: 0.5, y2: 0.24, color: "#ffe182" });
const _ln213 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.506, y2: 0.25, color: "#ffe182" });
const _ln214 = overlay.addLine({ mode: "scaled", x1: 0.506, y1: 0.25, x2: 0.508, y2: 0.255, color: "#ffe182" });
const _ln215 = overlay.addLine({ mode: "scaled", x1: 0.508, y1: 0.255, x2: 0.511, y2: 0.259, color: "#ffe182" });
const _ln216 = overlay.addLine({ mode: "scaled", x1: 0.511, y1: 0.259, x2: 0.517, y2: 0.269, color: "#ffe182" });
const _ln217 = overlay.addLine({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.528, y2: 0.269, color: "#ffe182" });
const _ln218 = overlay.addLine({ mode: "scaled", x1: 0.528, y1: 0.269, x2: 0.533, y2: 0.269, color: "#ffe182" });
const _ln219 = overlay.addLine({ mode: "scaled", x1: 0.533, y1: 0.269, x2: 0.539, y2: 0.269, color: "#ffe182" });
const _ln220 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.269, x2: 0.55, y2: 0.269, color: "#ffe182" });
const _ln221 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.269, x2: 0.544, y2: 0.279, color: "#ffe182" });
const _ln222 = overlay.addLine({ mode: "scaled", x1: 0.544, y1: 0.279, x2: 0.542, y2: 0.283, color: "#ffe182" });
const _ln223 = overlay.addLine({ mode: "scaled", x1: 0.542, y1: 0.283, x2: 0.539, y2: 0.288, color: "#ffe182" });
const _ln224 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.288, x2: 0.533, y2: 0.298, color: "#ffe182" });
const _ln225 = overlay.addLine({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.539, y2: 0.308, color: "#ffe182" });
const _ln226 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.308, x2: 0.542, y2: 0.312, color: "#ffe182" });
const _ln227 = overlay.addLine({ mode: "scaled", x1: 0.542, y1: 0.312, x2: 0.544, y2: 0.317, color: "#ffe182" });
const _ln228 = overlay.addLine({ mode: "scaled", x1: 0.544, y1: 0.317, x2: 0.55, y2: 0.327, color: "#ffe182" });
const _ln229 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.561, y2: 0.327, color: "#ffe182" });
const _ln230 = overlay.addLine({ mode: "scaled", x1: 0.561, y1: 0.327, x2: 0.567, y2: 0.327, color: "#ffe182" });
const _ln231 = overlay.addLine({ mode: "scaled", x1: 0.567, y1: 0.327, x2: 0.572, y2: 0.327, color: "#ffe182" });
const _ln232 = overlay.addLine({ mode: "scaled", x1: 0.572, y1: 0.327, x2: 0.583, y2: 0.327, color: "#ffe182" });
const _ln233 = overlay.addLine({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.589, y2: 0.317, color: "#ffe182" });
const _ln234 = overlay.addLine({ mode: "scaled", x1: 0.589, y1: 0.317, x2: 0.592, y2: 0.312, color: "#ffe182" });
const _ln235 = overlay.addLine({ mode: "scaled", x1: 0.592, y1: 0.312, x2: 0.594, y2: 0.308, color: "#ffe182" });
const _ln236 = overlay.addLine({ mode: "scaled", x1: 0.594, y1: 0.308, x2: 0.6, y2: 0.298, color: "#ffe182" });
const _ln237 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.298, x2: 0.606, y2: 0.308, color: "#ffe182" });
const _ln238 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.308, x2: 0.608, y2: 0.312, color: "#ffe182" });
const _ln239 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.312, x2: 0.611, y2: 0.317, color: "#ffe182" });
const _ln240 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.317, x2: 0.617, y2: 0.327, color: "#ffe182" });
const _ln241 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.628, y2: 0.327, color: "#ffe182" });
const _ln242 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.327, x2: 0.633, y2: 0.327, color: "#ffe182" });
const _ln243 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.327, x2: 0.639, y2: 0.327, color: "#ffe182" });
const _ln244 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.327, x2: 0.65, y2: 0.327, color: "#ffe182" });
const _ln245 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.644, y2: 0.336, color: "#ffe182" });
const _ln246 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.336, x2: 0.642, y2: 0.341, color: "#ffe182" });
const _ln247 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.341, x2: 0.639, y2: 0.346, color: "#ffe182" });
const _ln248 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.346, x2: 0.633, y2: 0.356, color: "#ffe182" });
const _ln249 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.639, y2: 0.365, color: "#ffe182" });
const _ln250 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.365, x2: 0.642, y2: 0.37, color: "#ffe182" });
const _ln251 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.37, x2: 0.644, y2: 0.375, color: "#ffe182" });
const _ln252 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.375, x2: 0.65, y2: 0.385, color: "#ffe182" });
const _ln253 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.385, x2: 0.639, y2: 0.385, color: "#ffe182" });
const _ln254 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.385, x2: 0.633, y2: 0.385, color: "#ffe182" });
const _ln255 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.385, x2: 0.628, y2: 0.385, color: "#ffe182" });
const _ln256 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.385, x2: 0.617, y2: 0.385, color: "#ffe182" });
const _ln257 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.611, y2: 0.394, color: "#ffe182" });
const _ln258 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.394, x2: 0.608, y2: 0.399, color: "#ffe182" });
const _ln259 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.399, x2: 0.606, y2: 0.404, color: "#ffe182" });
const _ln260 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.404, x2: 0.6, y2: 0.413, color: "#ffe182" });
const _ln261 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.606, y2: 0.423, color: "#ffe182" });
const _ln262 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.423, x2: 0.608, y2: 0.428, color: "#ffe182" });
const _ln263 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.428, x2: 0.611, y2: 0.433, color: "#ffe182" });
const _ln264 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.433, x2: 0.617, y2: 0.442, color: "#ffe182" });
const _ln265 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.628, y2: 0.442, color: "#ffe182" });
const _ln266 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.442, x2: 0.633, y2: 0.442, color: "#ffe182" });
const _ln267 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.442, x2: 0.639, y2: 0.442, color: "#ffe182" });
const _ln268 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.442, x2: 0.65, y2: 0.442, color: "#ffe182" });
const _ln269 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.442, x2: 0.644, y2: 0.452, color: "#ffe182" });
const _ln270 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.452, x2: 0.642, y2: 0.457, color: "#ffe182" });
const _ln271 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.457, x2: 0.639, y2: 0.462, color: "#ffe182" });
const _ln272 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.462, x2: 0.633, y2: 0.471, color: "#ffe182" });
const _ln273 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.639, y2: 0.481, color: "#ffe182" });
const _ln274 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.481, x2: 0.642, y2: 0.486, color: "#ffe182" });
const _ln275 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.486, x2: 0.644, y2: 0.49, color: "#ffe182" });
const _ln276 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.49, x2: 0.65, y2: 0.5, color: "#ffe182" });
const _ln277 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.661, y2: 0.5, color: "#ffe182" });
const _ln278 = overlay.addLine({ mode: "scaled", x1: 0.661, y1: 0.5, x2: 0.667, y2: 0.5, color: "#ffe182" });
const _ln279 = overlay.addLine({ mode: "scaled", x1: 0.667, y1: 0.5, x2: 0.672, y2: 0.5, color: "#ffe182" });
const _ln280 = overlay.addLine({ mode: "scaled", x1: 0.672, y1: 0.5, x2: 0.683, y2: 0.5, color: "#ffe182" });
const _ln281 = overlay.addLine({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.689, y2: 0.49, color: "#ffe182" });
const _ln282 = overlay.addLine({ mode: "scaled", x1: 0.689, y1: 0.49, x2: 0.692, y2: 0.486, color: "#ffe182" });
const _ln283 = overlay.addLine({ mode: "scaled", x1: 0.692, y1: 0.486, x2: 0.694, y2: 0.481, color: "#ffe182" });
const _ln284 = overlay.addLine({ mode: "scaled", x1: 0.694, y1: 0.481, x2: 0.7, y2: 0.471, color: "#ffe182" });
const _ln285 = overlay.addLine({ mode: "scaled", x1: 0.7, y1: 0.471, x2: 0.706, y2: 0.481, color: "#ffe182" });
const _ln286 = overlay.addLine({ mode: "scaled", x1: 0.706, y1: 0.481, x2: 0.708, y2: 0.486, color: "#ffe182" });
const _ln287 = overlay.addLine({ mode: "scaled", x1: 0.708, y1: 0.486, x2: 0.711, y2: 0.49, color: "#ffe182" });
const _ln288 = overlay.addLine({ mode: "scaled", x1: 0.711, y1: 0.49, x2: 0.717, y2: 0.5, color: "#ffe182" });
const _ln289 = overlay.addLine({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.728, y2: 0.5, color: "#ffe182" });
const _ln290 = overlay.addLine({ mode: "scaled", x1: 0.728, y1: 0.5, x2: 0.733, y2: 0.5, color: "#ffe182" });
const _ln291 = overlay.addLine({ mode: "scaled", x1: 0.733, y1: 0.5, x2: 0.739, y2: 0.5, color: "#ffe182" });
const _ln292 = overlay.addLine({ mode: "scaled", x1: 0.739, y1: 0.5, x2: 0.75, y2: 0.5, color: "#ffe182" });
const _ln293 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.756, y2: 0.49, color: "#ffe182" });
const _ln294 = overlay.addLine({ mode: "scaled", x1: 0.756, y1: 0.49, x2: 0.758, y2: 0.486, color: "#ffe182" });
const _ln295 = overlay.addLine({ mode: "scaled", x1: 0.758, y1: 0.486, x2: 0.761, y2: 0.481, color: "#ffe182" });
const _ln296 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.481, x2: 0.767, y2: 0.471, color: "#ffe182" });
const _ln297 = overlay.addLine({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.761, y2: 0.462, color: "#ffe182" });
const _ln298 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.462, x2: 0.758, y2: 0.457, color: "#ffe182" });
const _ln299 = overlay.addLine({ mode: "scaled", x1: 0.758, y1: 0.457, x2: 0.756, y2: 0.452, color: "#ffe182" });
const _ln300 = overlay.addLine({ mode: "scaled", x1: 0.756, y1: 0.452, x2: 0.75, y2: 0.442, color: "#ffe182" });
const _ln301 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.442, x2: 0.761, y2: 0.442, color: "#ffe182" });
const _ln302 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.442, x2: 0.767, y2: 0.442, color: "#ffe182" });
const _ln303 = overlay.addLine({ mode: "scaled", x1: 0.767, y1: 0.442, x2: 0.772, y2: 0.442, color: "#ffe182" });
const _ln304 = overlay.addLine({ mode: "scaled", x1: 0.772, y1: 0.442, x2: 0.783, y2: 0.442, color: "#ffe182" });
const _ln305 = overlay.addLine({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.789, y2: 0.433, color: "#ffe182" });
const _ln306 = overlay.addLine({ mode: "scaled", x1: 0.789, y1: 0.433, x2: 0.792, y2: 0.428, color: "#ffe182" });
const _ln307 = overlay.addLine({ mode: "scaled", x1: 0.792, y1: 0.428, x2: 0.794, y2: 0.423, color: "#ffe182" });
const _ln308 = overlay.addLine({ mode: "scaled", x1: 0.794, y1: 0.423, x2: 0.8, y2: 0.413, color: "#ffe182" });
const _ln309 = overlay.addLine({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.806, y2: 0.423, color: "#ffe182" });
const _ln310 = overlay.addLine({ mode: "scaled", x1: 0.806, y1: 0.423, x2: 0.808, y2: 0.428, color: "#ffe182" });
const _ln311 = overlay.addLine({ mode: "scaled", x1: 0.808, y1: 0.428, x2: 0.811, y2: 0.433, color: "#ffe182" });
const _ln312 = overlay.addLine({ mode: "scaled", x1: 0.811, y1: 0.433, x2: 0.817, y2: 0.442, color: "#ffe182" });
const _ln313 = overlay.addLine({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.828, y2: 0.442, color: "#ffe182" });
const _ln314 = overlay.addLine({ mode: "scaled", x1: 0.828, y1: 0.442, x2: 0.833, y2: 0.442, color: "#ffe182" });
const _ln315 = overlay.addLine({ mode: "scaled", x1: 0.833, y1: 0.442, x2: 0.839, y2: 0.442, color: "#ffe182" });
const _ln316 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.442, x2: 0.85, y2: 0.442, color: "#ffe182" });
const _ln317 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.442, x2: 0.844, y2: 0.452, color: "#ffe182" });
const _ln318 = overlay.addLine({ mode: "scaled", x1: 0.844, y1: 0.452, x2: 0.842, y2: 0.457, color: "#ffe182" });
const _ln319 = overlay.addLine({ mode: "scaled", x1: 0.842, y1: 0.457, x2: 0.839, y2: 0.462, color: "#ffe182" });
const _ln320 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.462, x2: 0.833, y2: 0.471, color: "#ffe182" });
const _ln321 = overlay.addLine({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.839, y2: 0.481, color: "#ffe182" });
const _ln322 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.481, x2: 0.842, y2: 0.486, color: "#ffe182" });
const _ln323 = overlay.addLine({ mode: "scaled", x1: 0.842, y1: 0.486, x2: 0.844, y2: 0.49, color: "#ffe182" });
const _ln324 = overlay.addLine({ mode: "scaled", x1: 0.844, y1: 0.49, x2: 0.85, y2: 0.5, color: "#ffe182" });
const _ln325 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.861, y2: 0.5, color: "#ffe182" });
const _ln326 = overlay.addLine({ mode: "scaled", x1: 0.861, y1: 0.5, x2: 0.867, y2: 0.5, color: "#ffe182" });
const _ln327 = overlay.addLine({ mode: "scaled", x1: 0.867, y1: 0.5, x2: 0.872, y2: 0.5, color: "#ffe182" });
const _ln328 = overlay.addLine({ mode: "scaled", x1: 0.872, y1: 0.5, x2: 0.883, y2: 0.5, color: "#ffe182" });
const _ln329 = overlay.addLine({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.889, y2: 0.49, color: "#ffe182" });
const _ln330 = overlay.addLine({ mode: "scaled", x1: 0.889, y1: 0.49, x2: 0.892, y2: 0.486, color: "#ffe182" });
const _ln331 = overlay.addLine({ mode: "scaled", x1: 0.892, y1: 0.486, x2: 0.894, y2: 0.481, color: "#ffe182" });
const _ln332 = overlay.addLine({ mode: "scaled", x1: 0.894, y1: 0.481, x2: 0.9, y2: 0.471, color: "#ffe182" });
const _ln333 = overlay.addLine({ mode: "scaled", x1: 0.9, y1: 0.471, x2: 0.906, y2: 0.481, color: "#ffe182" });
const _ln334 = overlay.addLine({ mode: "scaled", x1: 0.906, y1: 0.481, x2: 0.908, y2: 0.486, color: "#ffe182" });
const _ln335 = overlay.addLine({ mode: "scaled", x1: 0.908, y1: 0.486, x2: 0.911, y2: 0.49, color: "#ffe182" });
const _ln336 = overlay.addLine({ mode: "scaled", x1: 0.911, y1: 0.49, x2: 0.917, y2: 0.5, color: "#ffe182" });
const _ln337 = overlay.addLine({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.928, y2: 0.5, color: "#ffe182" });
const _ln338 = overlay.addLine({ mode: "scaled", x1: 0.928, y1: 0.5, x2: 0.933, y2: 0.5, color: "#ffe182" });
const _ln339 = overlay.addLine({ mode: "scaled", x1: 0.933, y1: 0.5, x2: 0.939, y2: 0.5, color: "#ffe182" });
const _ln340 = overlay.addLine({ mode: "scaled", x1: 0.939, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
overlay.setSubtitle("after 4 iterations..", { pos: "bottom", align: "center" });
await Promise.all([
  _ln85.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.061, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln86.morphTo({ mode: "scaled", x1: 0.061, y1: 0.5, x2: 0.067, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln87.morphTo({ mode: "scaled", x1: 0.067, y1: 0.49, x2: 0.072, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln88.morphTo({ mode: "scaled", x1: 0.072, y1: 0.5, x2: 0.083, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln89.morphTo({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.089, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln90.morphTo({ mode: "scaled", x1: 0.089, y1: 0.49, x2: 0.083, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln91.morphTo({ mode: "scaled", x1: 0.083, y1: 0.481, x2: 0.094, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln92.morphTo({ mode: "scaled", x1: 0.094, y1: 0.481, x2: 0.1, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln93.morphTo({ mode: "scaled", x1: 0.1, y1: 0.471, x2: 0.106, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln94.morphTo({ mode: "scaled", x1: 0.106, y1: 0.481, x2: 0.117, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln95.morphTo({ mode: "scaled", x1: 0.117, y1: 0.481, x2: 0.111, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln96.morphTo({ mode: "scaled", x1: 0.111, y1: 0.49, x2: 0.117, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln97.morphTo({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.128, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln98.morphTo({ mode: "scaled", x1: 0.128, y1: 0.5, x2: 0.133, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln99.morphTo({ mode: "scaled", x1: 0.133, y1: 0.49, x2: 0.139, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln100.morphTo({ mode: "scaled", x1: 0.139, y1: 0.5, x2: 0.15, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln101.morphTo({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.156, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln102.morphTo({ mode: "scaled", x1: 0.156, y1: 0.49, x2: 0.15, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln103.morphTo({ mode: "scaled", x1: 0.15, y1: 0.481, x2: 0.161, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln104.morphTo({ mode: "scaled", x1: 0.161, y1: 0.481, x2: 0.167, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln105.morphTo({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.161, y2: 0.462 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln106.morphTo({ mode: "scaled", x1: 0.161, y1: 0.462, x2: 0.15, y2: 0.462 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln107.morphTo({ mode: "scaled", x1: 0.15, y1: 0.462, x2: 0.156, y2: 0.452 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln108.morphTo({ mode: "scaled", x1: 0.156, y1: 0.452, x2: 0.15, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln109.morphTo({ mode: "scaled", x1: 0.15, y1: 0.442, x2: 0.161, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln110.morphTo({ mode: "scaled", x1: 0.161, y1: 0.442, x2: 0.167, y2: 0.433 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln111.morphTo({ mode: "scaled", x1: 0.167, y1: 0.433, x2: 0.172, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln112.morphTo({ mode: "scaled", x1: 0.172, y1: 0.442, x2: 0.183, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln113.morphTo({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.189, y2: 0.433 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln114.morphTo({ mode: "scaled", x1: 0.189, y1: 0.433, x2: 0.183, y2: 0.423 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln115.morphTo({ mode: "scaled", x1: 0.183, y1: 0.423, x2: 0.194, y2: 0.423 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln116.morphTo({ mode: "scaled", x1: 0.194, y1: 0.423, x2: 0.2, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln117.morphTo({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.206, y2: 0.423 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln118.morphTo({ mode: "scaled", x1: 0.206, y1: 0.423, x2: 0.217, y2: 0.423 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln119.morphTo({ mode: "scaled", x1: 0.217, y1: 0.423, x2: 0.211, y2: 0.433 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln120.morphTo({ mode: "scaled", x1: 0.211, y1: 0.433, x2: 0.217, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln121.morphTo({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.228, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln122.morphTo({ mode: "scaled", x1: 0.228, y1: 0.442, x2: 0.233, y2: 0.433 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln123.morphTo({ mode: "scaled", x1: 0.233, y1: 0.433, x2: 0.239, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln124.morphTo({ mode: "scaled", x1: 0.239, y1: 0.442, x2: 0.25, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln125.morphTo({ mode: "scaled", x1: 0.25, y1: 0.442, x2: 0.244, y2: 0.452 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln126.morphTo({ mode: "scaled", x1: 0.244, y1: 0.452, x2: 0.25, y2: 0.462 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln127.morphTo({ mode: "scaled", x1: 0.25, y1: 0.462, x2: 0.239, y2: 0.462 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln128.morphTo({ mode: "scaled", x1: 0.239, y1: 0.462, x2: 0.233, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln129.morphTo({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.239, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln130.morphTo({ mode: "scaled", x1: 0.239, y1: 0.481, x2: 0.25, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln131.morphTo({ mode: "scaled", x1: 0.25, y1: 0.481, x2: 0.244, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln132.morphTo({ mode: "scaled", x1: 0.244, y1: 0.49, x2: 0.25, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln133.morphTo({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.261, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln134.morphTo({ mode: "scaled", x1: 0.261, y1: 0.5, x2: 0.267, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln135.morphTo({ mode: "scaled", x1: 0.267, y1: 0.49, x2: 0.272, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln136.morphTo({ mode: "scaled", x1: 0.272, y1: 0.5, x2: 0.283, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln137.morphTo({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.289, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln138.morphTo({ mode: "scaled", x1: 0.289, y1: 0.49, x2: 0.283, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln139.morphTo({ mode: "scaled", x1: 0.283, y1: 0.481, x2: 0.294, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln140.morphTo({ mode: "scaled", x1: 0.294, y1: 0.481, x2: 0.3, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln141.morphTo({ mode: "scaled", x1: 0.3, y1: 0.471, x2: 0.306, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln142.morphTo({ mode: "scaled", x1: 0.306, y1: 0.481, x2: 0.317, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln143.morphTo({ mode: "scaled", x1: 0.317, y1: 0.481, x2: 0.311, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln144.morphTo({ mode: "scaled", x1: 0.311, y1: 0.49, x2: 0.317, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln145.morphTo({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.328, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln146.morphTo({ mode: "scaled", x1: 0.328, y1: 0.5, x2: 0.333, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln147.morphTo({ mode: "scaled", x1: 0.333, y1: 0.49, x2: 0.339, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln148.morphTo({ mode: "scaled", x1: 0.339, y1: 0.5, x2: 0.35, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln149.morphTo({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.356, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln150.morphTo({ mode: "scaled", x1: 0.356, y1: 0.49, x2: 0.35, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln151.morphTo({ mode: "scaled", x1: 0.35, y1: 0.481, x2: 0.361, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln152.morphTo({ mode: "scaled", x1: 0.361, y1: 0.481, x2: 0.367, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln153.morphTo({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.361, y2: 0.462 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln154.morphTo({ mode: "scaled", x1: 0.361, y1: 0.462, x2: 0.35, y2: 0.462 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln155.morphTo({ mode: "scaled", x1: 0.35, y1: 0.462, x2: 0.356, y2: 0.452 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln156.morphTo({ mode: "scaled", x1: 0.356, y1: 0.452, x2: 0.35, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln157.morphTo({ mode: "scaled", x1: 0.35, y1: 0.442, x2: 0.361, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln158.morphTo({ mode: "scaled", x1: 0.361, y1: 0.442, x2: 0.367, y2: 0.433 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln159.morphTo({ mode: "scaled", x1: 0.367, y1: 0.433, x2: 0.372, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln160.morphTo({ mode: "scaled", x1: 0.372, y1: 0.442, x2: 0.383, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln161.morphTo({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.389, y2: 0.433 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln162.morphTo({ mode: "scaled", x1: 0.389, y1: 0.433, x2: 0.383, y2: 0.423 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln163.morphTo({ mode: "scaled", x1: 0.383, y1: 0.423, x2: 0.394, y2: 0.423 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln164.morphTo({ mode: "scaled", x1: 0.394, y1: 0.423, x2: 0.4, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln165.morphTo({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.394, y2: 0.404 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln166.morphTo({ mode: "scaled", x1: 0.394, y1: 0.404, x2: 0.383, y2: 0.404 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln167.morphTo({ mode: "scaled", x1: 0.383, y1: 0.404, x2: 0.389, y2: 0.394 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln168.morphTo({ mode: "scaled", x1: 0.389, y1: 0.394, x2: 0.383, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln169.morphTo({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.372, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln170.morphTo({ mode: "scaled", x1: 0.372, y1: 0.385, x2: 0.367, y2: 0.394 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln171.morphTo({ mode: "scaled", x1: 0.367, y1: 0.394, x2: 0.361, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln172.morphTo({ mode: "scaled", x1: 0.361, y1: 0.385, x2: 0.35, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln173.morphTo({ mode: "scaled", x1: 0.35, y1: 0.385, x2: 0.356, y2: 0.375 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln174.morphTo({ mode: "scaled", x1: 0.356, y1: 0.375, x2: 0.35, y2: 0.365 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln175.morphTo({ mode: "scaled", x1: 0.35, y1: 0.365, x2: 0.361, y2: 0.365 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln176.morphTo({ mode: "scaled", x1: 0.361, y1: 0.365, x2: 0.367, y2: 0.356 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln177.morphTo({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.361, y2: 0.346 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln178.morphTo({ mode: "scaled", x1: 0.361, y1: 0.346, x2: 0.35, y2: 0.346 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln179.morphTo({ mode: "scaled", x1: 0.35, y1: 0.346, x2: 0.356, y2: 0.336 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln180.morphTo({ mode: "scaled", x1: 0.356, y1: 0.336, x2: 0.35, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln181.morphTo({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.361, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln182.morphTo({ mode: "scaled", x1: 0.361, y1: 0.327, x2: 0.367, y2: 0.317 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln183.morphTo({ mode: "scaled", x1: 0.367, y1: 0.317, x2: 0.372, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln184.morphTo({ mode: "scaled", x1: 0.372, y1: 0.327, x2: 0.383, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln185.morphTo({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.389, y2: 0.317 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln186.morphTo({ mode: "scaled", x1: 0.389, y1: 0.317, x2: 0.383, y2: 0.308 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln187.morphTo({ mode: "scaled", x1: 0.383, y1: 0.308, x2: 0.394, y2: 0.308 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln188.morphTo({ mode: "scaled", x1: 0.394, y1: 0.308, x2: 0.4, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln189.morphTo({ mode: "scaled", x1: 0.4, y1: 0.298, x2: 0.406, y2: 0.308 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln190.morphTo({ mode: "scaled", x1: 0.406, y1: 0.308, x2: 0.417, y2: 0.308 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln191.morphTo({ mode: "scaled", x1: 0.417, y1: 0.308, x2: 0.411, y2: 0.317 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln192.morphTo({ mode: "scaled", x1: 0.411, y1: 0.317, x2: 0.417, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln193.morphTo({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.428, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln194.morphTo({ mode: "scaled", x1: 0.428, y1: 0.327, x2: 0.433, y2: 0.317 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln195.morphTo({ mode: "scaled", x1: 0.433, y1: 0.317, x2: 0.439, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln196.morphTo({ mode: "scaled", x1: 0.439, y1: 0.327, x2: 0.45, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln197.morphTo({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.456, y2: 0.317 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln198.morphTo({ mode: "scaled", x1: 0.456, y1: 0.317, x2: 0.45, y2: 0.308 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln199.morphTo({ mode: "scaled", x1: 0.45, y1: 0.308, x2: 0.461, y2: 0.308 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln200.morphTo({ mode: "scaled", x1: 0.461, y1: 0.308, x2: 0.467, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln201.morphTo({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.461, y2: 0.288 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln202.morphTo({ mode: "scaled", x1: 0.461, y1: 0.288, x2: 0.45, y2: 0.288 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln203.morphTo({ mode: "scaled", x1: 0.45, y1: 0.288, x2: 0.456, y2: 0.279 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln204.morphTo({ mode: "scaled", x1: 0.456, y1: 0.279, x2: 0.45, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln205.morphTo({ mode: "scaled", x1: 0.45, y1: 0.269, x2: 0.461, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln206.morphTo({ mode: "scaled", x1: 0.461, y1: 0.269, x2: 0.467, y2: 0.259 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln207.morphTo({ mode: "scaled", x1: 0.467, y1: 0.259, x2: 0.472, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln208.morphTo({ mode: "scaled", x1: 0.472, y1: 0.269, x2: 0.483, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln209.morphTo({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.489, y2: 0.259 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln210.morphTo({ mode: "scaled", x1: 0.489, y1: 0.259, x2: 0.483, y2: 0.25 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln211.morphTo({ mode: "scaled", x1: 0.483, y1: 0.25, x2: 0.494, y2: 0.25 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln212.morphTo({ mode: "scaled", x1: 0.494, y1: 0.25, x2: 0.5, y2: 0.24 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln213.morphTo({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.506, y2: 0.25 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln214.morphTo({ mode: "scaled", x1: 0.506, y1: 0.25, x2: 0.517, y2: 0.25 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln215.morphTo({ mode: "scaled", x1: 0.517, y1: 0.25, x2: 0.511, y2: 0.259 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln216.morphTo({ mode: "scaled", x1: 0.511, y1: 0.259, x2: 0.517, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln217.morphTo({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.528, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln218.morphTo({ mode: "scaled", x1: 0.528, y1: 0.269, x2: 0.533, y2: 0.259 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln219.morphTo({ mode: "scaled", x1: 0.533, y1: 0.259, x2: 0.539, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln220.morphTo({ mode: "scaled", x1: 0.539, y1: 0.269, x2: 0.55, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln221.morphTo({ mode: "scaled", x1: 0.55, y1: 0.269, x2: 0.544, y2: 0.279 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln222.morphTo({ mode: "scaled", x1: 0.544, y1: 0.279, x2: 0.55, y2: 0.288 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln223.morphTo({ mode: "scaled", x1: 0.55, y1: 0.288, x2: 0.539, y2: 0.288 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln224.morphTo({ mode: "scaled", x1: 0.539, y1: 0.288, x2: 0.533, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln225.morphTo({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.539, y2: 0.308 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln226.morphTo({ mode: "scaled", x1: 0.539, y1: 0.308, x2: 0.55, y2: 0.308 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln227.morphTo({ mode: "scaled", x1: 0.55, y1: 0.308, x2: 0.544, y2: 0.317 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln228.morphTo({ mode: "scaled", x1: 0.544, y1: 0.317, x2: 0.55, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln229.morphTo({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.561, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln230.morphTo({ mode: "scaled", x1: 0.561, y1: 0.327, x2: 0.567, y2: 0.317 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln231.morphTo({ mode: "scaled", x1: 0.567, y1: 0.317, x2: 0.572, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln232.morphTo({ mode: "scaled", x1: 0.572, y1: 0.327, x2: 0.583, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln233.morphTo({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.589, y2: 0.317 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln234.morphTo({ mode: "scaled", x1: 0.589, y1: 0.317, x2: 0.583, y2: 0.308 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln235.morphTo({ mode: "scaled", x1: 0.583, y1: 0.308, x2: 0.594, y2: 0.308 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln236.morphTo({ mode: "scaled", x1: 0.594, y1: 0.308, x2: 0.6, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln237.morphTo({ mode: "scaled", x1: 0.6, y1: 0.298, x2: 0.606, y2: 0.308 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln238.morphTo({ mode: "scaled", x1: 0.606, y1: 0.308, x2: 0.617, y2: 0.308 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln239.morphTo({ mode: "scaled", x1: 0.617, y1: 0.308, x2: 0.611, y2: 0.317 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln240.morphTo({ mode: "scaled", x1: 0.611, y1: 0.317, x2: 0.617, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln241.morphTo({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.628, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln242.morphTo({ mode: "scaled", x1: 0.628, y1: 0.327, x2: 0.633, y2: 0.317 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln243.morphTo({ mode: "scaled", x1: 0.633, y1: 0.317, x2: 0.639, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln244.morphTo({ mode: "scaled", x1: 0.639, y1: 0.327, x2: 0.65, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln245.morphTo({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.644, y2: 0.336 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln246.morphTo({ mode: "scaled", x1: 0.644, y1: 0.336, x2: 0.65, y2: 0.346 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln247.morphTo({ mode: "scaled", x1: 0.65, y1: 0.346, x2: 0.639, y2: 0.346 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln248.morphTo({ mode: "scaled", x1: 0.639, y1: 0.346, x2: 0.633, y2: 0.356 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln249.morphTo({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.639, y2: 0.365 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln250.morphTo({ mode: "scaled", x1: 0.639, y1: 0.365, x2: 0.65, y2: 0.365 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln251.morphTo({ mode: "scaled", x1: 0.65, y1: 0.365, x2: 0.644, y2: 0.375 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln252.morphTo({ mode: "scaled", x1: 0.644, y1: 0.375, x2: 0.65, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln253.morphTo({ mode: "scaled", x1: 0.65, y1: 0.385, x2: 0.639, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln254.morphTo({ mode: "scaled", x1: 0.639, y1: 0.385, x2: 0.633, y2: 0.394 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln255.morphTo({ mode: "scaled", x1: 0.633, y1: 0.394, x2: 0.628, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln256.morphTo({ mode: "scaled", x1: 0.628, y1: 0.385, x2: 0.617, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln257.morphTo({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.611, y2: 0.394 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln258.morphTo({ mode: "scaled", x1: 0.611, y1: 0.394, x2: 0.617, y2: 0.404 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln259.morphTo({ mode: "scaled", x1: 0.617, y1: 0.404, x2: 0.606, y2: 0.404 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln260.morphTo({ mode: "scaled", x1: 0.606, y1: 0.404, x2: 0.6, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln261.morphTo({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.606, y2: 0.423 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln262.morphTo({ mode: "scaled", x1: 0.606, y1: 0.423, x2: 0.617, y2: 0.423 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln263.morphTo({ mode: "scaled", x1: 0.617, y1: 0.423, x2: 0.611, y2: 0.433 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln264.morphTo({ mode: "scaled", x1: 0.611, y1: 0.433, x2: 0.617, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln265.morphTo({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.628, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln266.morphTo({ mode: "scaled", x1: 0.628, y1: 0.442, x2: 0.633, y2: 0.433 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln267.morphTo({ mode: "scaled", x1: 0.633, y1: 0.433, x2: 0.639, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln268.morphTo({ mode: "scaled", x1: 0.639, y1: 0.442, x2: 0.65, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln269.morphTo({ mode: "scaled", x1: 0.65, y1: 0.442, x2: 0.644, y2: 0.452 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln270.morphTo({ mode: "scaled", x1: 0.644, y1: 0.452, x2: 0.65, y2: 0.462 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln271.morphTo({ mode: "scaled", x1: 0.65, y1: 0.462, x2: 0.639, y2: 0.462 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln272.morphTo({ mode: "scaled", x1: 0.639, y1: 0.462, x2: 0.633, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln273.morphTo({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.639, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln274.morphTo({ mode: "scaled", x1: 0.639, y1: 0.481, x2: 0.65, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln275.morphTo({ mode: "scaled", x1: 0.65, y1: 0.481, x2: 0.644, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln276.morphTo({ mode: "scaled", x1: 0.644, y1: 0.49, x2: 0.65, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln277.morphTo({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.661, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln278.morphTo({ mode: "scaled", x1: 0.661, y1: 0.5, x2: 0.667, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln279.morphTo({ mode: "scaled", x1: 0.667, y1: 0.49, x2: 0.672, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln280.morphTo({ mode: "scaled", x1: 0.672, y1: 0.5, x2: 0.683, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln281.morphTo({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.689, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln282.morphTo({ mode: "scaled", x1: 0.689, y1: 0.49, x2: 0.683, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln283.morphTo({ mode: "scaled", x1: 0.683, y1: 0.481, x2: 0.694, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln284.morphTo({ mode: "scaled", x1: 0.694, y1: 0.481, x2: 0.7, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln285.morphTo({ mode: "scaled", x1: 0.7, y1: 0.471, x2: 0.706, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln286.morphTo({ mode: "scaled", x1: 0.706, y1: 0.481, x2: 0.717, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln287.morphTo({ mode: "scaled", x1: 0.717, y1: 0.481, x2: 0.711, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln288.morphTo({ mode: "scaled", x1: 0.711, y1: 0.49, x2: 0.717, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln289.morphTo({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.728, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln290.morphTo({ mode: "scaled", x1: 0.728, y1: 0.5, x2: 0.733, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln291.morphTo({ mode: "scaled", x1: 0.733, y1: 0.49, x2: 0.739, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln292.morphTo({ mode: "scaled", x1: 0.739, y1: 0.5, x2: 0.75, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln293.morphTo({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.756, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln294.morphTo({ mode: "scaled", x1: 0.756, y1: 0.49, x2: 0.75, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln295.morphTo({ mode: "scaled", x1: 0.75, y1: 0.481, x2: 0.761, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln296.morphTo({ mode: "scaled", x1: 0.761, y1: 0.481, x2: 0.767, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln297.morphTo({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.761, y2: 0.462 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln298.morphTo({ mode: "scaled", x1: 0.761, y1: 0.462, x2: 0.75, y2: 0.462 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln299.morphTo({ mode: "scaled", x1: 0.75, y1: 0.462, x2: 0.756, y2: 0.452 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln300.morphTo({ mode: "scaled", x1: 0.756, y1: 0.452, x2: 0.75, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln301.morphTo({ mode: "scaled", x1: 0.75, y1: 0.442, x2: 0.761, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln302.morphTo({ mode: "scaled", x1: 0.761, y1: 0.442, x2: 0.767, y2: 0.433 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln303.morphTo({ mode: "scaled", x1: 0.767, y1: 0.433, x2: 0.772, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln304.morphTo({ mode: "scaled", x1: 0.772, y1: 0.442, x2: 0.783, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln305.morphTo({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.789, y2: 0.433 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln306.morphTo({ mode: "scaled", x1: 0.789, y1: 0.433, x2: 0.783, y2: 0.423 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln307.morphTo({ mode: "scaled", x1: 0.783, y1: 0.423, x2: 0.794, y2: 0.423 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln308.morphTo({ mode: "scaled", x1: 0.794, y1: 0.423, x2: 0.8, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln309.morphTo({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.806, y2: 0.423 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln310.morphTo({ mode: "scaled", x1: 0.806, y1: 0.423, x2: 0.817, y2: 0.423 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln311.morphTo({ mode: "scaled", x1: 0.817, y1: 0.423, x2: 0.811, y2: 0.433 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln312.morphTo({ mode: "scaled", x1: 0.811, y1: 0.433, x2: 0.817, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln313.morphTo({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.828, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln314.morphTo({ mode: "scaled", x1: 0.828, y1: 0.442, x2: 0.833, y2: 0.433 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln315.morphTo({ mode: "scaled", x1: 0.833, y1: 0.433, x2: 0.839, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln316.morphTo({ mode: "scaled", x1: 0.839, y1: 0.442, x2: 0.85, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln317.morphTo({ mode: "scaled", x1: 0.85, y1: 0.442, x2: 0.844, y2: 0.452 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln318.morphTo({ mode: "scaled", x1: 0.844, y1: 0.452, x2: 0.85, y2: 0.462 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln319.morphTo({ mode: "scaled", x1: 0.85, y1: 0.462, x2: 0.839, y2: 0.462 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln320.morphTo({ mode: "scaled", x1: 0.839, y1: 0.462, x2: 0.833, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln321.morphTo({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.839, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln322.morphTo({ mode: "scaled", x1: 0.839, y1: 0.481, x2: 0.85, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln323.morphTo({ mode: "scaled", x1: 0.85, y1: 0.481, x2: 0.844, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln324.morphTo({ mode: "scaled", x1: 0.844, y1: 0.49, x2: 0.85, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln325.morphTo({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.861, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln326.morphTo({ mode: "scaled", x1: 0.861, y1: 0.5, x2: 0.867, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln327.morphTo({ mode: "scaled", x1: 0.867, y1: 0.49, x2: 0.872, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln328.morphTo({ mode: "scaled", x1: 0.872, y1: 0.5, x2: 0.883, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln329.morphTo({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.889, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln330.morphTo({ mode: "scaled", x1: 0.889, y1: 0.49, x2: 0.883, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln331.morphTo({ mode: "scaled", x1: 0.883, y1: 0.481, x2: 0.894, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln332.morphTo({ mode: "scaled", x1: 0.894, y1: 0.481, x2: 0.9, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln333.morphTo({ mode: "scaled", x1: 0.9, y1: 0.471, x2: 0.906, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln334.morphTo({ mode: "scaled", x1: 0.906, y1: 0.481, x2: 0.917, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln335.morphTo({ mode: "scaled", x1: 0.917, y1: 0.481, x2: 0.911, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln336.morphTo({ mode: "scaled", x1: 0.911, y1: 0.49, x2: 0.917, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln337.morphTo({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.928, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln338.morphTo({ mode: "scaled", x1: 0.928, y1: 0.5, x2: 0.933, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln339.morphTo({ mode: "scaled", x1: 0.933, y1: 0.49, x2: 0.939, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln340.morphTo({ mode: "scaled", x1: 0.939, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
overlay.setSubtitle("and after an infinite number of\niterations we get a fractal.", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.setSubtitle("Its shape looks like one third of\na snowflake.", { pos: "bottom", align: "center" });
await overlay.textSleep();
const _ln341 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln342 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln343 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln344 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln345 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln346 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln347 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln348 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln349 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln350 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln351 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln352 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln353 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln354 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln355 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln356 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln357 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln358 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln359 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln360 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln361 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln362 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln363 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln364 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln365 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln366 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln367 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln368 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln369 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln370 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln371 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln372 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln373 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln374 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln375 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln376 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln377 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln378 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln379 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln380 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln381 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln382 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln383 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln384 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln385 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln386 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln387 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln388 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln389 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln390 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln391 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln392 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln393 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln394 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln395 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln396 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln397 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln398 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln399 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln400 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln401 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln402 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln403 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln404 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln405 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln406 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln407 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln408 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln409 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln410 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln411 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln412 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln413 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln414 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln415 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln416 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln417 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln418 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln419 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln420 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln421 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln422 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln423 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln424 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln425 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln426 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln427 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln428 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln429 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln430 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln431 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln432 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln433 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln434 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln435 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln436 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln437 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln438 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln439 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln440 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln441 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln442 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln443 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln444 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln445 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln446 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln447 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln448 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln449 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln450 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln451 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln452 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln453 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln454 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln455 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln456 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln457 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln458 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln459 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln460 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln461 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln462 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln463 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln464 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln465 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln466 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln467 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln468 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln469 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln470 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln471 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln472 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln473 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln474 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln475 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln476 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln477 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln478 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln479 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln480 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln481 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln482 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln483 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln484 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln485 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln486 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln487 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln488 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln489 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln490 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln491 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln492 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln493 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln494 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln495 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln496 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln497 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln498 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln499 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln500 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln501 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln502 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln503 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln504 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln505 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln506 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln507 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln508 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln509 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln510 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln511 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln512 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln513 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln514 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln515 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln516 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln517 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln518 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln519 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln520 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln521 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln522 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln523 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln524 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln525 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln526 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln527 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln528 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln529 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln530 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln531 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln532 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln533 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln534 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln535 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln536 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln537 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln538 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln539 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln540 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln541 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln542 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln543 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln544 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln545 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln546 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln547 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln548 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln549 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln550 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln551 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln552 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln553 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln554 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln555 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln556 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln557 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln558 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln559 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln560 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln561 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln562 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln563 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln564 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln565 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln566 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln567 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln568 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln569 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln570 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln571 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln572 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln573 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln574 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln575 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln576 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln577 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln578 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln579 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln580 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln581 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln582 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln583 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln584 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln585 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln586 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln587 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln588 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln589 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln590 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln591 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln592 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln593 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln594 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln595 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln596 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln597 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln598 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln599 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln600 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln601 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln602 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln603 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln604 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln605 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln606 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln607 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln608 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln609 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln610 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln611 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln612 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln613 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln614 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln615 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln616 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln617 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln618 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln619 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln620 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln621 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln622 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln623 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln624 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln625 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln626 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln627 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln628 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln629 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln630 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln631 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln632 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln633 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln634 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln635 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln636 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln637 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln638 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln639 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln640 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln641 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln642 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln643 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln644 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln645 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln646 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln647 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln648 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln649 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln650 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln651 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln652 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln653 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln654 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln655 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln656 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln657 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln658 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln659 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln660 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln661 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln662 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln663 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln664 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln665 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln666 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln667 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln668 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln669 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln670 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln671 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln672 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln673 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln674 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln675 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln676 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln677 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln678 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln679 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln680 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln681 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln682 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln683 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln684 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln685 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln686 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln687 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln688 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln689 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln690 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln691 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln692 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln693 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln694 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln695 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln696 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln697 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln698 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln699 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln700 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln701 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln702 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln703 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln704 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln705 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln706 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln707 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln708 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln709 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln710 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln711 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln712 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln713 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln714 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln715 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln716 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln717 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln718 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln719 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln720 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln721 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln722 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln723 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln724 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln725 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln726 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln727 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln728 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln729 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln730 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln731 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln732 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln733 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln734 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln735 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln736 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln737 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln738 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln739 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln740 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln741 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln742 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln743 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln744 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln745 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln746 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln747 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln748 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln749 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln750 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln751 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln752 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln753 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln754 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln755 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln756 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln757 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln758 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln759 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln760 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln761 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln762 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln763 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln764 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln765 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln766 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln767 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln768 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln769 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln770 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln771 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln772 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln773 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln774 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln775 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln776 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln777 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln778 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln779 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln780 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln781 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln782 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln783 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln784 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln785 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln786 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln787 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln788 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln789 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln790 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln791 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln792 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln793 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln794 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln795 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln796 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln797 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln798 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln799 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln800 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln801 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln802 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln803 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln804 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln805 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln806 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln807 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln808 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln809 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln810 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln811 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln812 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln813 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln814 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln815 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln816 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln817 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln818 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln819 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln820 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln821 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln822 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln823 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln824 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln825 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln826 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln827 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln828 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln829 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln830 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln831 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln832 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln833 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln834 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln835 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln836 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln837 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln838 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln839 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln840 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln841 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln842 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln843 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln844 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln845 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln846 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln847 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln848 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln849 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln850 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln851 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln852 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
await Promise.all([
  _ln85.morphTo({ mode: "scaled", x1: 0.2, y1: 0.3, x2: 0.207, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln86.morphTo({ mode: "scaled", x1: 0.207, y1: 0.3, x2: 0.211, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln87.morphTo({ mode: "scaled", x1: 0.211, y1: 0.294, x2: 0.215, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln88.morphTo({ mode: "scaled", x1: 0.215, y1: 0.3, x2: 0.222, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln89.morphTo({ mode: "scaled", x1: 0.222, y1: 0.3, x2: 0.226, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln90.morphTo({ mode: "scaled", x1: 0.226, y1: 0.294, x2: 0.222, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln91.morphTo({ mode: "scaled", x1: 0.222, y1: 0.287, x2: 0.23, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln92.morphTo({ mode: "scaled", x1: 0.23, y1: 0.287, x2: 0.233, y2: 0.281 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln93.morphTo({ mode: "scaled", x1: 0.233, y1: 0.281, x2: 0.237, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln94.morphTo({ mode: "scaled", x1: 0.237, y1: 0.287, x2: 0.244, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln95.morphTo({ mode: "scaled", x1: 0.244, y1: 0.287, x2: 0.241, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln96.morphTo({ mode: "scaled", x1: 0.241, y1: 0.294, x2: 0.244, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln97.morphTo({ mode: "scaled", x1: 0.244, y1: 0.3, x2: 0.252, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln98.morphTo({ mode: "scaled", x1: 0.252, y1: 0.3, x2: 0.256, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln99.morphTo({ mode: "scaled", x1: 0.256, y1: 0.294, x2: 0.259, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln100.morphTo({ mode: "scaled", x1: 0.259, y1: 0.3, x2: 0.267, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln101.morphTo({ mode: "scaled", x1: 0.267, y1: 0.3, x2: 0.27, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln102.morphTo({ mode: "scaled", x1: 0.27, y1: 0.294, x2: 0.267, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln103.morphTo({ mode: "scaled", x1: 0.267, y1: 0.287, x2: 0.274, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln104.morphTo({ mode: "scaled", x1: 0.274, y1: 0.287, x2: 0.278, y2: 0.281 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln105.morphTo({ mode: "scaled", x1: 0.278, y1: 0.281, x2: 0.274, y2: 0.274 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln106.morphTo({ mode: "scaled", x1: 0.274, y1: 0.274, x2: 0.267, y2: 0.274 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln107.morphTo({ mode: "scaled", x1: 0.267, y1: 0.274, x2: 0.27, y2: 0.268 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln108.morphTo({ mode: "scaled", x1: 0.27, y1: 0.268, x2: 0.267, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln109.morphTo({ mode: "scaled", x1: 0.267, y1: 0.262, x2: 0.274, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln110.morphTo({ mode: "scaled", x1: 0.274, y1: 0.262, x2: 0.278, y2: 0.255 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln111.morphTo({ mode: "scaled", x1: 0.278, y1: 0.255, x2: 0.281, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln112.morphTo({ mode: "scaled", x1: 0.281, y1: 0.262, x2: 0.289, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln113.morphTo({ mode: "scaled", x1: 0.289, y1: 0.262, x2: 0.293, y2: 0.255 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln114.morphTo({ mode: "scaled", x1: 0.293, y1: 0.255, x2: 0.289, y2: 0.249 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln115.morphTo({ mode: "scaled", x1: 0.289, y1: 0.249, x2: 0.296, y2: 0.249 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln116.morphTo({ mode: "scaled", x1: 0.296, y1: 0.249, x2: 0.3, y2: 0.242 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln117.morphTo({ mode: "scaled", x1: 0.3, y1: 0.242, x2: 0.304, y2: 0.249 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln118.morphTo({ mode: "scaled", x1: 0.304, y1: 0.249, x2: 0.311, y2: 0.249 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln119.morphTo({ mode: "scaled", x1: 0.311, y1: 0.249, x2: 0.307, y2: 0.255 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln120.morphTo({ mode: "scaled", x1: 0.307, y1: 0.255, x2: 0.311, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln121.morphTo({ mode: "scaled", x1: 0.311, y1: 0.262, x2: 0.319, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln122.morphTo({ mode: "scaled", x1: 0.319, y1: 0.262, x2: 0.322, y2: 0.255 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln123.morphTo({ mode: "scaled", x1: 0.322, y1: 0.255, x2: 0.326, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln124.morphTo({ mode: "scaled", x1: 0.326, y1: 0.262, x2: 0.333, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln125.morphTo({ mode: "scaled", x1: 0.333, y1: 0.262, x2: 0.33, y2: 0.268 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln126.morphTo({ mode: "scaled", x1: 0.33, y1: 0.268, x2: 0.333, y2: 0.274 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln127.morphTo({ mode: "scaled", x1: 0.333, y1: 0.274, x2: 0.326, y2: 0.274 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln128.morphTo({ mode: "scaled", x1: 0.326, y1: 0.274, x2: 0.322, y2: 0.281 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln129.morphTo({ mode: "scaled", x1: 0.322, y1: 0.281, x2: 0.326, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln130.morphTo({ mode: "scaled", x1: 0.326, y1: 0.287, x2: 0.333, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln131.morphTo({ mode: "scaled", x1: 0.333, y1: 0.287, x2: 0.33, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln132.morphTo({ mode: "scaled", x1: 0.33, y1: 0.294, x2: 0.333, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln133.morphTo({ mode: "scaled", x1: 0.333, y1: 0.3, x2: 0.341, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln134.morphTo({ mode: "scaled", x1: 0.341, y1: 0.3, x2: 0.344, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln135.morphTo({ mode: "scaled", x1: 0.344, y1: 0.294, x2: 0.348, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln136.morphTo({ mode: "scaled", x1: 0.348, y1: 0.3, x2: 0.356, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln137.morphTo({ mode: "scaled", x1: 0.356, y1: 0.3, x2: 0.359, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln138.morphTo({ mode: "scaled", x1: 0.359, y1: 0.294, x2: 0.356, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln139.morphTo({ mode: "scaled", x1: 0.356, y1: 0.287, x2: 0.363, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln140.morphTo({ mode: "scaled", x1: 0.363, y1: 0.287, x2: 0.367, y2: 0.281 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln141.morphTo({ mode: "scaled", x1: 0.367, y1: 0.281, x2: 0.37, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln142.morphTo({ mode: "scaled", x1: 0.37, y1: 0.287, x2: 0.378, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln143.morphTo({ mode: "scaled", x1: 0.378, y1: 0.287, x2: 0.374, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln144.morphTo({ mode: "scaled", x1: 0.374, y1: 0.294, x2: 0.378, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln145.morphTo({ mode: "scaled", x1: 0.378, y1: 0.3, x2: 0.385, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln146.morphTo({ mode: "scaled", x1: 0.385, y1: 0.3, x2: 0.389, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln147.morphTo({ mode: "scaled", x1: 0.389, y1: 0.294, x2: 0.393, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln148.morphTo({ mode: "scaled", x1: 0.393, y1: 0.3, x2: 0.4, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln149.morphTo({ mode: "scaled", x1: 0.4, y1: 0.3, x2: 0.404, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln150.morphTo({ mode: "scaled", x1: 0.404, y1: 0.294, x2: 0.4, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln151.morphTo({ mode: "scaled", x1: 0.4, y1: 0.287, x2: 0.407, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln152.morphTo({ mode: "scaled", x1: 0.407, y1: 0.287, x2: 0.411, y2: 0.281 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln153.morphTo({ mode: "scaled", x1: 0.411, y1: 0.281, x2: 0.407, y2: 0.274 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln154.morphTo({ mode: "scaled", x1: 0.407, y1: 0.274, x2: 0.4, y2: 0.274 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln155.morphTo({ mode: "scaled", x1: 0.4, y1: 0.274, x2: 0.404, y2: 0.268 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln156.morphTo({ mode: "scaled", x1: 0.404, y1: 0.268, x2: 0.4, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln157.morphTo({ mode: "scaled", x1: 0.4, y1: 0.262, x2: 0.407, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln158.morphTo({ mode: "scaled", x1: 0.407, y1: 0.262, x2: 0.411, y2: 0.255 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln159.morphTo({ mode: "scaled", x1: 0.411, y1: 0.255, x2: 0.415, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln160.morphTo({ mode: "scaled", x1: 0.415, y1: 0.262, x2: 0.422, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln161.morphTo({ mode: "scaled", x1: 0.422, y1: 0.262, x2: 0.426, y2: 0.255 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln162.morphTo({ mode: "scaled", x1: 0.426, y1: 0.255, x2: 0.422, y2: 0.249 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln163.morphTo({ mode: "scaled", x1: 0.422, y1: 0.249, x2: 0.43, y2: 0.249 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln164.morphTo({ mode: "scaled", x1: 0.43, y1: 0.249, x2: 0.433, y2: 0.242 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln165.morphTo({ mode: "scaled", x1: 0.433, y1: 0.242, x2: 0.43, y2: 0.236 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln166.morphTo({ mode: "scaled", x1: 0.43, y1: 0.236, x2: 0.422, y2: 0.236 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln167.morphTo({ mode: "scaled", x1: 0.422, y1: 0.236, x2: 0.426, y2: 0.229 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln168.morphTo({ mode: "scaled", x1: 0.426, y1: 0.229, x2: 0.422, y2: 0.223 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln169.morphTo({ mode: "scaled", x1: 0.422, y1: 0.223, x2: 0.415, y2: 0.223 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln170.morphTo({ mode: "scaled", x1: 0.415, y1: 0.223, x2: 0.411, y2: 0.229 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln171.morphTo({ mode: "scaled", x1: 0.411, y1: 0.229, x2: 0.407, y2: 0.223 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln172.morphTo({ mode: "scaled", x1: 0.407, y1: 0.223, x2: 0.4, y2: 0.223 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln173.morphTo({ mode: "scaled", x1: 0.4, y1: 0.223, x2: 0.404, y2: 0.217 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln174.morphTo({ mode: "scaled", x1: 0.404, y1: 0.217, x2: 0.4, y2: 0.21 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln175.morphTo({ mode: "scaled", x1: 0.4, y1: 0.21, x2: 0.407, y2: 0.21 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln176.morphTo({ mode: "scaled", x1: 0.407, y1: 0.21, x2: 0.411, y2: 0.204 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln177.morphTo({ mode: "scaled", x1: 0.411, y1: 0.204, x2: 0.407, y2: 0.197 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln178.morphTo({ mode: "scaled", x1: 0.407, y1: 0.197, x2: 0.4, y2: 0.197 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln179.morphTo({ mode: "scaled", x1: 0.4, y1: 0.197, x2: 0.404, y2: 0.191 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln180.morphTo({ mode: "scaled", x1: 0.404, y1: 0.191, x2: 0.4, y2: 0.185 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln181.morphTo({ mode: "scaled", x1: 0.4, y1: 0.185, x2: 0.407, y2: 0.185 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln182.morphTo({ mode: "scaled", x1: 0.407, y1: 0.185, x2: 0.411, y2: 0.178 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln183.morphTo({ mode: "scaled", x1: 0.411, y1: 0.178, x2: 0.415, y2: 0.185 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln184.morphTo({ mode: "scaled", x1: 0.415, y1: 0.185, x2: 0.422, y2: 0.185 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln185.morphTo({ mode: "scaled", x1: 0.422, y1: 0.185, x2: 0.426, y2: 0.178 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln186.morphTo({ mode: "scaled", x1: 0.426, y1: 0.178, x2: 0.422, y2: 0.172 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln187.morphTo({ mode: "scaled", x1: 0.422, y1: 0.172, x2: 0.43, y2: 0.172 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln188.morphTo({ mode: "scaled", x1: 0.43, y1: 0.172, x2: 0.433, y2: 0.165 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln189.morphTo({ mode: "scaled", x1: 0.433, y1: 0.165, x2: 0.437, y2: 0.172 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln190.morphTo({ mode: "scaled", x1: 0.437, y1: 0.172, x2: 0.444, y2: 0.172 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln191.morphTo({ mode: "scaled", x1: 0.444, y1: 0.172, x2: 0.441, y2: 0.178 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln192.morphTo({ mode: "scaled", x1: 0.441, y1: 0.178, x2: 0.444, y2: 0.185 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln193.morphTo({ mode: "scaled", x1: 0.444, y1: 0.185, x2: 0.452, y2: 0.185 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln194.morphTo({ mode: "scaled", x1: 0.452, y1: 0.185, x2: 0.456, y2: 0.178 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln195.morphTo({ mode: "scaled", x1: 0.456, y1: 0.178, x2: 0.459, y2: 0.185 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln196.morphTo({ mode: "scaled", x1: 0.459, y1: 0.185, x2: 0.467, y2: 0.185 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln197.morphTo({ mode: "scaled", x1: 0.467, y1: 0.185, x2: 0.47, y2: 0.178 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln198.morphTo({ mode: "scaled", x1: 0.47, y1: 0.178, x2: 0.467, y2: 0.172 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln199.morphTo({ mode: "scaled", x1: 0.467, y1: 0.172, x2: 0.474, y2: 0.172 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln200.morphTo({ mode: "scaled", x1: 0.474, y1: 0.172, x2: 0.478, y2: 0.165 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln201.morphTo({ mode: "scaled", x1: 0.478, y1: 0.165, x2: 0.474, y2: 0.159 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln202.morphTo({ mode: "scaled", x1: 0.474, y1: 0.159, x2: 0.467, y2: 0.159 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln203.morphTo({ mode: "scaled", x1: 0.467, y1: 0.159, x2: 0.47, y2: 0.152 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln204.morphTo({ mode: "scaled", x1: 0.47, y1: 0.152, x2: 0.467, y2: 0.146 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln205.morphTo({ mode: "scaled", x1: 0.467, y1: 0.146, x2: 0.474, y2: 0.146 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln206.morphTo({ mode: "scaled", x1: 0.474, y1: 0.146, x2: 0.478, y2: 0.14 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln207.morphTo({ mode: "scaled", x1: 0.478, y1: 0.14, x2: 0.481, y2: 0.146 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln208.morphTo({ mode: "scaled", x1: 0.481, y1: 0.146, x2: 0.489, y2: 0.146 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln209.morphTo({ mode: "scaled", x1: 0.489, y1: 0.146, x2: 0.493, y2: 0.14 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln210.morphTo({ mode: "scaled", x1: 0.493, y1: 0.14, x2: 0.489, y2: 0.133 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln211.morphTo({ mode: "scaled", x1: 0.489, y1: 0.133, x2: 0.496, y2: 0.133 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln212.morphTo({ mode: "scaled", x1: 0.496, y1: 0.133, x2: 0.5, y2: 0.127 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln213.morphTo({ mode: "scaled", x1: 0.5, y1: 0.127, x2: 0.504, y2: 0.133 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln214.morphTo({ mode: "scaled", x1: 0.504, y1: 0.133, x2: 0.511, y2: 0.133 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln215.morphTo({ mode: "scaled", x1: 0.511, y1: 0.133, x2: 0.507, y2: 0.14 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln216.morphTo({ mode: "scaled", x1: 0.507, y1: 0.14, x2: 0.511, y2: 0.146 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln217.morphTo({ mode: "scaled", x1: 0.511, y1: 0.146, x2: 0.519, y2: 0.146 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln218.morphTo({ mode: "scaled", x1: 0.519, y1: 0.146, x2: 0.522, y2: 0.14 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln219.morphTo({ mode: "scaled", x1: 0.522, y1: 0.14, x2: 0.526, y2: 0.146 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln220.morphTo({ mode: "scaled", x1: 0.526, y1: 0.146, x2: 0.533, y2: 0.146 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln221.morphTo({ mode: "scaled", x1: 0.533, y1: 0.146, x2: 0.53, y2: 0.152 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln222.morphTo({ mode: "scaled", x1: 0.53, y1: 0.152, x2: 0.533, y2: 0.159 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln223.morphTo({ mode: "scaled", x1: 0.533, y1: 0.159, x2: 0.526, y2: 0.159 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln224.morphTo({ mode: "scaled", x1: 0.526, y1: 0.159, x2: 0.522, y2: 0.165 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln225.morphTo({ mode: "scaled", x1: 0.522, y1: 0.165, x2: 0.526, y2: 0.172 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln226.morphTo({ mode: "scaled", x1: 0.526, y1: 0.172, x2: 0.533, y2: 0.172 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln227.morphTo({ mode: "scaled", x1: 0.533, y1: 0.172, x2: 0.53, y2: 0.178 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln228.morphTo({ mode: "scaled", x1: 0.53, y1: 0.178, x2: 0.533, y2: 0.185 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln229.morphTo({ mode: "scaled", x1: 0.533, y1: 0.185, x2: 0.541, y2: 0.185 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln230.morphTo({ mode: "scaled", x1: 0.541, y1: 0.185, x2: 0.544, y2: 0.178 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln231.morphTo({ mode: "scaled", x1: 0.544, y1: 0.178, x2: 0.548, y2: 0.185 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln232.morphTo({ mode: "scaled", x1: 0.548, y1: 0.185, x2: 0.556, y2: 0.185 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln233.morphTo({ mode: "scaled", x1: 0.556, y1: 0.185, x2: 0.559, y2: 0.178 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln234.morphTo({ mode: "scaled", x1: 0.559, y1: 0.178, x2: 0.556, y2: 0.172 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln235.morphTo({ mode: "scaled", x1: 0.556, y1: 0.172, x2: 0.563, y2: 0.172 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln236.morphTo({ mode: "scaled", x1: 0.563, y1: 0.172, x2: 0.567, y2: 0.165 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln237.morphTo({ mode: "scaled", x1: 0.567, y1: 0.165, x2: 0.57, y2: 0.172 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln238.morphTo({ mode: "scaled", x1: 0.57, y1: 0.172, x2: 0.578, y2: 0.172 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln239.morphTo({ mode: "scaled", x1: 0.578, y1: 0.172, x2: 0.574, y2: 0.178 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln240.morphTo({ mode: "scaled", x1: 0.574, y1: 0.178, x2: 0.578, y2: 0.185 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln241.morphTo({ mode: "scaled", x1: 0.578, y1: 0.185, x2: 0.585, y2: 0.185 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln242.morphTo({ mode: "scaled", x1: 0.585, y1: 0.185, x2: 0.589, y2: 0.178 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln243.morphTo({ mode: "scaled", x1: 0.589, y1: 0.178, x2: 0.593, y2: 0.185 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln244.morphTo({ mode: "scaled", x1: 0.593, y1: 0.185, x2: 0.6, y2: 0.185 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln245.morphTo({ mode: "scaled", x1: 0.6, y1: 0.185, x2: 0.596, y2: 0.191 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln246.morphTo({ mode: "scaled", x1: 0.596, y1: 0.191, x2: 0.6, y2: 0.197 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln247.morphTo({ mode: "scaled", x1: 0.6, y1: 0.197, x2: 0.593, y2: 0.197 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln248.morphTo({ mode: "scaled", x1: 0.593, y1: 0.197, x2: 0.589, y2: 0.204 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln249.morphTo({ mode: "scaled", x1: 0.589, y1: 0.204, x2: 0.593, y2: 0.21 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln250.morphTo({ mode: "scaled", x1: 0.593, y1: 0.21, x2: 0.6, y2: 0.21 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln251.morphTo({ mode: "scaled", x1: 0.6, y1: 0.21, x2: 0.596, y2: 0.217 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln252.morphTo({ mode: "scaled", x1: 0.596, y1: 0.217, x2: 0.6, y2: 0.223 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln253.morphTo({ mode: "scaled", x1: 0.6, y1: 0.223, x2: 0.593, y2: 0.223 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln254.morphTo({ mode: "scaled", x1: 0.593, y1: 0.223, x2: 0.589, y2: 0.229 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln255.morphTo({ mode: "scaled", x1: 0.589, y1: 0.229, x2: 0.585, y2: 0.223 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln256.morphTo({ mode: "scaled", x1: 0.585, y1: 0.223, x2: 0.578, y2: 0.223 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln257.morphTo({ mode: "scaled", x1: 0.578, y1: 0.223, x2: 0.574, y2: 0.229 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln258.morphTo({ mode: "scaled", x1: 0.574, y1: 0.229, x2: 0.578, y2: 0.236 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln259.morphTo({ mode: "scaled", x1: 0.578, y1: 0.236, x2: 0.57, y2: 0.236 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln260.morphTo({ mode: "scaled", x1: 0.57, y1: 0.236, x2: 0.567, y2: 0.242 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln261.morphTo({ mode: "scaled", x1: 0.567, y1: 0.242, x2: 0.57, y2: 0.249 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln262.morphTo({ mode: "scaled", x1: 0.57, y1: 0.249, x2: 0.578, y2: 0.249 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln263.morphTo({ mode: "scaled", x1: 0.578, y1: 0.249, x2: 0.574, y2: 0.255 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln264.morphTo({ mode: "scaled", x1: 0.574, y1: 0.255, x2: 0.578, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln265.morphTo({ mode: "scaled", x1: 0.578, y1: 0.262, x2: 0.585, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln266.morphTo({ mode: "scaled", x1: 0.585, y1: 0.262, x2: 0.589, y2: 0.255 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln267.morphTo({ mode: "scaled", x1: 0.589, y1: 0.255, x2: 0.593, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln268.morphTo({ mode: "scaled", x1: 0.593, y1: 0.262, x2: 0.6, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln269.morphTo({ mode: "scaled", x1: 0.6, y1: 0.262, x2: 0.596, y2: 0.268 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln270.morphTo({ mode: "scaled", x1: 0.596, y1: 0.268, x2: 0.6, y2: 0.274 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln271.morphTo({ mode: "scaled", x1: 0.6, y1: 0.274, x2: 0.593, y2: 0.274 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln272.morphTo({ mode: "scaled", x1: 0.593, y1: 0.274, x2: 0.589, y2: 0.281 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln273.morphTo({ mode: "scaled", x1: 0.589, y1: 0.281, x2: 0.593, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln274.morphTo({ mode: "scaled", x1: 0.593, y1: 0.287, x2: 0.6, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln275.morphTo({ mode: "scaled", x1: 0.6, y1: 0.287, x2: 0.596, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln276.morphTo({ mode: "scaled", x1: 0.596, y1: 0.294, x2: 0.6, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln277.morphTo({ mode: "scaled", x1: 0.6, y1: 0.3, x2: 0.607, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln278.morphTo({ mode: "scaled", x1: 0.607, y1: 0.3, x2: 0.611, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln279.morphTo({ mode: "scaled", x1: 0.611, y1: 0.294, x2: 0.615, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln280.morphTo({ mode: "scaled", x1: 0.615, y1: 0.3, x2: 0.622, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln281.morphTo({ mode: "scaled", x1: 0.622, y1: 0.3, x2: 0.626, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln282.morphTo({ mode: "scaled", x1: 0.626, y1: 0.294, x2: 0.622, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln283.morphTo({ mode: "scaled", x1: 0.622, y1: 0.287, x2: 0.63, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln284.morphTo({ mode: "scaled", x1: 0.63, y1: 0.287, x2: 0.633, y2: 0.281 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln285.morphTo({ mode: "scaled", x1: 0.633, y1: 0.281, x2: 0.637, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln286.morphTo({ mode: "scaled", x1: 0.637, y1: 0.287, x2: 0.644, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln287.morphTo({ mode: "scaled", x1: 0.644, y1: 0.287, x2: 0.641, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln288.morphTo({ mode: "scaled", x1: 0.641, y1: 0.294, x2: 0.644, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln289.morphTo({ mode: "scaled", x1: 0.644, y1: 0.3, x2: 0.652, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln290.morphTo({ mode: "scaled", x1: 0.652, y1: 0.3, x2: 0.656, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln291.morphTo({ mode: "scaled", x1: 0.656, y1: 0.294, x2: 0.659, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln292.morphTo({ mode: "scaled", x1: 0.659, y1: 0.3, x2: 0.667, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln293.morphTo({ mode: "scaled", x1: 0.667, y1: 0.3, x2: 0.67, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln294.morphTo({ mode: "scaled", x1: 0.67, y1: 0.294, x2: 0.667, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln295.morphTo({ mode: "scaled", x1: 0.667, y1: 0.287, x2: 0.674, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln296.morphTo({ mode: "scaled", x1: 0.674, y1: 0.287, x2: 0.678, y2: 0.281 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln297.morphTo({ mode: "scaled", x1: 0.678, y1: 0.281, x2: 0.674, y2: 0.274 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln298.morphTo({ mode: "scaled", x1: 0.674, y1: 0.274, x2: 0.667, y2: 0.274 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln299.morphTo({ mode: "scaled", x1: 0.667, y1: 0.274, x2: 0.67, y2: 0.268 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln300.morphTo({ mode: "scaled", x1: 0.67, y1: 0.268, x2: 0.667, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln301.morphTo({ mode: "scaled", x1: 0.667, y1: 0.262, x2: 0.674, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln302.morphTo({ mode: "scaled", x1: 0.674, y1: 0.262, x2: 0.678, y2: 0.255 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln303.morphTo({ mode: "scaled", x1: 0.678, y1: 0.255, x2: 0.681, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln304.morphTo({ mode: "scaled", x1: 0.681, y1: 0.262, x2: 0.689, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln305.morphTo({ mode: "scaled", x1: 0.689, y1: 0.262, x2: 0.693, y2: 0.255 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln306.morphTo({ mode: "scaled", x1: 0.693, y1: 0.255, x2: 0.689, y2: 0.249 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln307.morphTo({ mode: "scaled", x1: 0.689, y1: 0.249, x2: 0.696, y2: 0.249 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln308.morphTo({ mode: "scaled", x1: 0.696, y1: 0.249, x2: 0.7, y2: 0.242 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln309.morphTo({ mode: "scaled", x1: 0.7, y1: 0.242, x2: 0.704, y2: 0.249 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln310.morphTo({ mode: "scaled", x1: 0.704, y1: 0.249, x2: 0.711, y2: 0.249 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln311.morphTo({ mode: "scaled", x1: 0.711, y1: 0.249, x2: 0.707, y2: 0.255 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln312.morphTo({ mode: "scaled", x1: 0.707, y1: 0.255, x2: 0.711, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln313.morphTo({ mode: "scaled", x1: 0.711, y1: 0.262, x2: 0.719, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln314.morphTo({ mode: "scaled", x1: 0.719, y1: 0.262, x2: 0.722, y2: 0.255 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln315.morphTo({ mode: "scaled", x1: 0.722, y1: 0.255, x2: 0.726, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln316.morphTo({ mode: "scaled", x1: 0.726, y1: 0.262, x2: 0.733, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln317.morphTo({ mode: "scaled", x1: 0.733, y1: 0.262, x2: 0.73, y2: 0.268 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln318.morphTo({ mode: "scaled", x1: 0.73, y1: 0.268, x2: 0.733, y2: 0.274 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln319.morphTo({ mode: "scaled", x1: 0.733, y1: 0.274, x2: 0.726, y2: 0.274 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln320.morphTo({ mode: "scaled", x1: 0.726, y1: 0.274, x2: 0.722, y2: 0.281 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln321.morphTo({ mode: "scaled", x1: 0.722, y1: 0.281, x2: 0.726, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln322.morphTo({ mode: "scaled", x1: 0.726, y1: 0.287, x2: 0.733, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln323.morphTo({ mode: "scaled", x1: 0.733, y1: 0.287, x2: 0.73, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln324.morphTo({ mode: "scaled", x1: 0.73, y1: 0.294, x2: 0.733, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln325.morphTo({ mode: "scaled", x1: 0.733, y1: 0.3, x2: 0.741, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln326.morphTo({ mode: "scaled", x1: 0.741, y1: 0.3, x2: 0.744, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln327.morphTo({ mode: "scaled", x1: 0.744, y1: 0.294, x2: 0.748, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln328.morphTo({ mode: "scaled", x1: 0.748, y1: 0.3, x2: 0.756, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln329.morphTo({ mode: "scaled", x1: 0.756, y1: 0.3, x2: 0.759, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln330.morphTo({ mode: "scaled", x1: 0.759, y1: 0.294, x2: 0.756, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln331.morphTo({ mode: "scaled", x1: 0.756, y1: 0.287, x2: 0.763, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln332.morphTo({ mode: "scaled", x1: 0.763, y1: 0.287, x2: 0.767, y2: 0.281 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln333.morphTo({ mode: "scaled", x1: 0.767, y1: 0.281, x2: 0.77, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln334.morphTo({ mode: "scaled", x1: 0.77, y1: 0.287, x2: 0.778, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln335.morphTo({ mode: "scaled", x1: 0.778, y1: 0.287, x2: 0.774, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln336.morphTo({ mode: "scaled", x1: 0.774, y1: 0.294, x2: 0.778, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln337.morphTo({ mode: "scaled", x1: 0.778, y1: 0.3, x2: 0.785, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln338.morphTo({ mode: "scaled", x1: 0.785, y1: 0.3, x2: 0.789, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln339.morphTo({ mode: "scaled", x1: 0.789, y1: 0.294, x2: 0.793, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln340.morphTo({ mode: "scaled", x1: 0.793, y1: 0.3, x2: 0.8, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln341.morphTo({ mode: "scaled", x1: 0.8, y1: 0.3, x2: 0.796, y2: 0.306 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln342.morphTo({ mode: "scaled", x1: 0.796, y1: 0.306, x2: 0.8, y2: 0.313 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln343.morphTo({ mode: "scaled", x1: 0.8, y1: 0.313, x2: 0.793, y2: 0.313 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln344.morphTo({ mode: "scaled", x1: 0.793, y1: 0.313, x2: 0.789, y2: 0.319 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln345.morphTo({ mode: "scaled", x1: 0.789, y1: 0.319, x2: 0.793, y2: 0.326 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln346.morphTo({ mode: "scaled", x1: 0.793, y1: 0.326, x2: 0.8, y2: 0.326 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln347.morphTo({ mode: "scaled", x1: 0.8, y1: 0.326, x2: 0.796, y2: 0.332 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln348.morphTo({ mode: "scaled", x1: 0.796, y1: 0.332, x2: 0.8, y2: 0.338 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln349.morphTo({ mode: "scaled", x1: 0.8, y1: 0.338, x2: 0.793, y2: 0.338 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln350.morphTo({ mode: "scaled", x1: 0.793, y1: 0.338, x2: 0.789, y2: 0.345 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln351.morphTo({ mode: "scaled", x1: 0.789, y1: 0.345, x2: 0.785, y2: 0.338 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln352.morphTo({ mode: "scaled", x1: 0.785, y1: 0.338, x2: 0.778, y2: 0.338 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln353.morphTo({ mode: "scaled", x1: 0.778, y1: 0.338, x2: 0.774, y2: 0.345 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln354.morphTo({ mode: "scaled", x1: 0.774, y1: 0.345, x2: 0.778, y2: 0.351 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln355.morphTo({ mode: "scaled", x1: 0.778, y1: 0.351, x2: 0.77, y2: 0.351 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln356.morphTo({ mode: "scaled", x1: 0.77, y1: 0.351, x2: 0.767, y2: 0.358 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln357.morphTo({ mode: "scaled", x1: 0.767, y1: 0.358, x2: 0.77, y2: 0.364 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln358.morphTo({ mode: "scaled", x1: 0.77, y1: 0.364, x2: 0.778, y2: 0.364 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln359.morphTo({ mode: "scaled", x1: 0.778, y1: 0.364, x2: 0.774, y2: 0.371 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln360.morphTo({ mode: "scaled", x1: 0.774, y1: 0.371, x2: 0.778, y2: 0.377 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln361.morphTo({ mode: "scaled", x1: 0.778, y1: 0.377, x2: 0.785, y2: 0.377 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln362.morphTo({ mode: "scaled", x1: 0.785, y1: 0.377, x2: 0.789, y2: 0.371 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln363.morphTo({ mode: "scaled", x1: 0.789, y1: 0.371, x2: 0.793, y2: 0.377 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln364.morphTo({ mode: "scaled", x1: 0.793, y1: 0.377, x2: 0.8, y2: 0.377 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln365.morphTo({ mode: "scaled", x1: 0.8, y1: 0.377, x2: 0.796, y2: 0.383 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln366.morphTo({ mode: "scaled", x1: 0.796, y1: 0.383, x2: 0.8, y2: 0.39 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln367.morphTo({ mode: "scaled", x1: 0.8, y1: 0.39, x2: 0.793, y2: 0.39 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln368.morphTo({ mode: "scaled", x1: 0.793, y1: 0.39, x2: 0.789, y2: 0.396 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln369.morphTo({ mode: "scaled", x1: 0.789, y1: 0.396, x2: 0.793, y2: 0.403 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln370.morphTo({ mode: "scaled", x1: 0.793, y1: 0.403, x2: 0.8, y2: 0.403 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln371.morphTo({ mode: "scaled", x1: 0.8, y1: 0.403, x2: 0.796, y2: 0.409 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln372.morphTo({ mode: "scaled", x1: 0.796, y1: 0.409, x2: 0.8, y2: 0.415 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln373.morphTo({ mode: "scaled", x1: 0.8, y1: 0.415, x2: 0.793, y2: 0.415 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln374.morphTo({ mode: "scaled", x1: 0.793, y1: 0.415, x2: 0.789, y2: 0.422 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln375.morphTo({ mode: "scaled", x1: 0.789, y1: 0.422, x2: 0.785, y2: 0.415 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln376.morphTo({ mode: "scaled", x1: 0.785, y1: 0.415, x2: 0.778, y2: 0.415 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln377.morphTo({ mode: "scaled", x1: 0.778, y1: 0.415, x2: 0.774, y2: 0.422 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln378.morphTo({ mode: "scaled", x1: 0.774, y1: 0.422, x2: 0.778, y2: 0.428 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln379.morphTo({ mode: "scaled", x1: 0.778, y1: 0.428, x2: 0.77, y2: 0.428 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln380.morphTo({ mode: "scaled", x1: 0.77, y1: 0.428, x2: 0.767, y2: 0.435 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln381.morphTo({ mode: "scaled", x1: 0.767, y1: 0.435, x2: 0.763, y2: 0.428 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln382.morphTo({ mode: "scaled", x1: 0.763, y1: 0.428, x2: 0.756, y2: 0.428 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln383.morphTo({ mode: "scaled", x1: 0.756, y1: 0.428, x2: 0.759, y2: 0.422 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln384.morphTo({ mode: "scaled", x1: 0.759, y1: 0.422, x2: 0.756, y2: 0.415 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln385.morphTo({ mode: "scaled", x1: 0.756, y1: 0.415, x2: 0.748, y2: 0.415 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln386.morphTo({ mode: "scaled", x1: 0.748, y1: 0.415, x2: 0.744, y2: 0.422 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln387.morphTo({ mode: "scaled", x1: 0.744, y1: 0.422, x2: 0.741, y2: 0.415 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln388.morphTo({ mode: "scaled", x1: 0.741, y1: 0.415, x2: 0.733, y2: 0.415 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln389.morphTo({ mode: "scaled", x1: 0.733, y1: 0.415, x2: 0.73, y2: 0.422 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln390.morphTo({ mode: "scaled", x1: 0.73, y1: 0.422, x2: 0.733, y2: 0.428 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln391.morphTo({ mode: "scaled", x1: 0.733, y1: 0.428, x2: 0.726, y2: 0.428 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln392.morphTo({ mode: "scaled", x1: 0.726, y1: 0.428, x2: 0.722, y2: 0.435 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln393.morphTo({ mode: "scaled", x1: 0.722, y1: 0.435, x2: 0.726, y2: 0.441 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln394.morphTo({ mode: "scaled", x1: 0.726, y1: 0.441, x2: 0.733, y2: 0.441 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln395.morphTo({ mode: "scaled", x1: 0.733, y1: 0.441, x2: 0.73, y2: 0.448 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln396.morphTo({ mode: "scaled", x1: 0.73, y1: 0.448, x2: 0.733, y2: 0.454 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln397.morphTo({ mode: "scaled", x1: 0.733, y1: 0.454, x2: 0.726, y2: 0.454 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln398.morphTo({ mode: "scaled", x1: 0.726, y1: 0.454, x2: 0.722, y2: 0.46 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln399.morphTo({ mode: "scaled", x1: 0.722, y1: 0.46, x2: 0.719, y2: 0.454 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln400.morphTo({ mode: "scaled", x1: 0.719, y1: 0.454, x2: 0.711, y2: 0.454 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln401.morphTo({ mode: "scaled", x1: 0.711, y1: 0.454, x2: 0.707, y2: 0.46 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln402.morphTo({ mode: "scaled", x1: 0.707, y1: 0.46, x2: 0.711, y2: 0.467 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln403.morphTo({ mode: "scaled", x1: 0.711, y1: 0.467, x2: 0.704, y2: 0.467 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln404.morphTo({ mode: "scaled", x1: 0.704, y1: 0.467, x2: 0.7, y2: 0.473 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln405.morphTo({ mode: "scaled", x1: 0.7, y1: 0.473, x2: 0.704, y2: 0.48 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln406.morphTo({ mode: "scaled", x1: 0.704, y1: 0.48, x2: 0.711, y2: 0.48 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln407.morphTo({ mode: "scaled", x1: 0.711, y1: 0.48, x2: 0.707, y2: 0.486 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln408.morphTo({ mode: "scaled", x1: 0.707, y1: 0.486, x2: 0.711, y2: 0.492 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln409.morphTo({ mode: "scaled", x1: 0.711, y1: 0.492, x2: 0.719, y2: 0.492 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln410.morphTo({ mode: "scaled", x1: 0.719, y1: 0.492, x2: 0.722, y2: 0.486 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln411.morphTo({ mode: "scaled", x1: 0.722, y1: 0.486, x2: 0.726, y2: 0.492 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln412.morphTo({ mode: "scaled", x1: 0.726, y1: 0.492, x2: 0.733, y2: 0.492 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln413.morphTo({ mode: "scaled", x1: 0.733, y1: 0.492, x2: 0.73, y2: 0.499 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln414.morphTo({ mode: "scaled", x1: 0.73, y1: 0.499, x2: 0.733, y2: 0.505 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln415.morphTo({ mode: "scaled", x1: 0.733, y1: 0.505, x2: 0.726, y2: 0.505 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln416.morphTo({ mode: "scaled", x1: 0.726, y1: 0.505, x2: 0.722, y2: 0.512 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln417.morphTo({ mode: "scaled", x1: 0.722, y1: 0.512, x2: 0.726, y2: 0.518 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln418.morphTo({ mode: "scaled", x1: 0.726, y1: 0.518, x2: 0.733, y2: 0.518 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln419.morphTo({ mode: "scaled", x1: 0.733, y1: 0.518, x2: 0.73, y2: 0.525 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln420.morphTo({ mode: "scaled", x1: 0.73, y1: 0.525, x2: 0.733, y2: 0.531 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln421.morphTo({ mode: "scaled", x1: 0.733, y1: 0.531, x2: 0.741, y2: 0.531 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln422.morphTo({ mode: "scaled", x1: 0.741, y1: 0.531, x2: 0.744, y2: 0.525 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln423.morphTo({ mode: "scaled", x1: 0.744, y1: 0.525, x2: 0.748, y2: 0.531 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln424.morphTo({ mode: "scaled", x1: 0.748, y1: 0.531, x2: 0.756, y2: 0.531 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln425.morphTo({ mode: "scaled", x1: 0.756, y1: 0.531, x2: 0.759, y2: 0.525 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln426.morphTo({ mode: "scaled", x1: 0.759, y1: 0.525, x2: 0.756, y2: 0.518 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln427.morphTo({ mode: "scaled", x1: 0.756, y1: 0.518, x2: 0.763, y2: 0.518 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln428.morphTo({ mode: "scaled", x1: 0.763, y1: 0.518, x2: 0.767, y2: 0.512 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln429.morphTo({ mode: "scaled", x1: 0.767, y1: 0.512, x2: 0.77, y2: 0.518 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln430.morphTo({ mode: "scaled", x1: 0.77, y1: 0.518, x2: 0.778, y2: 0.518 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln431.morphTo({ mode: "scaled", x1: 0.778, y1: 0.518, x2: 0.774, y2: 0.525 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln432.morphTo({ mode: "scaled", x1: 0.774, y1: 0.525, x2: 0.778, y2: 0.531 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln433.morphTo({ mode: "scaled", x1: 0.778, y1: 0.531, x2: 0.785, y2: 0.531 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln434.morphTo({ mode: "scaled", x1: 0.785, y1: 0.531, x2: 0.789, y2: 0.525 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln435.morphTo({ mode: "scaled", x1: 0.789, y1: 0.525, x2: 0.793, y2: 0.531 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln436.morphTo({ mode: "scaled", x1: 0.793, y1: 0.531, x2: 0.8, y2: 0.531 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln437.morphTo({ mode: "scaled", x1: 0.8, y1: 0.531, x2: 0.796, y2: 0.537 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln438.morphTo({ mode: "scaled", x1: 0.796, y1: 0.537, x2: 0.8, y2: 0.544 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln439.morphTo({ mode: "scaled", x1: 0.8, y1: 0.544, x2: 0.793, y2: 0.544 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln440.morphTo({ mode: "scaled", x1: 0.793, y1: 0.544, x2: 0.789, y2: 0.55 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln441.morphTo({ mode: "scaled", x1: 0.789, y1: 0.55, x2: 0.793, y2: 0.557 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln442.morphTo({ mode: "scaled", x1: 0.793, y1: 0.557, x2: 0.8, y2: 0.557 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln443.morphTo({ mode: "scaled", x1: 0.8, y1: 0.557, x2: 0.796, y2: 0.563 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln444.morphTo({ mode: "scaled", x1: 0.796, y1: 0.563, x2: 0.8, y2: 0.569 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln445.morphTo({ mode: "scaled", x1: 0.8, y1: 0.569, x2: 0.793, y2: 0.569 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln446.morphTo({ mode: "scaled", x1: 0.793, y1: 0.569, x2: 0.789, y2: 0.576 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln447.morphTo({ mode: "scaled", x1: 0.789, y1: 0.576, x2: 0.785, y2: 0.569 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln448.morphTo({ mode: "scaled", x1: 0.785, y1: 0.569, x2: 0.778, y2: 0.569 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln449.morphTo({ mode: "scaled", x1: 0.778, y1: 0.569, x2: 0.774, y2: 0.576 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln450.morphTo({ mode: "scaled", x1: 0.774, y1: 0.576, x2: 0.778, y2: 0.582 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln451.morphTo({ mode: "scaled", x1: 0.778, y1: 0.582, x2: 0.77, y2: 0.582 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln452.morphTo({ mode: "scaled", x1: 0.77, y1: 0.582, x2: 0.767, y2: 0.589 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln453.morphTo({ mode: "scaled", x1: 0.767, y1: 0.589, x2: 0.77, y2: 0.595 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln454.morphTo({ mode: "scaled", x1: 0.77, y1: 0.595, x2: 0.778, y2: 0.595 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln455.morphTo({ mode: "scaled", x1: 0.778, y1: 0.595, x2: 0.774, y2: 0.602 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln456.morphTo({ mode: "scaled", x1: 0.774, y1: 0.602, x2: 0.778, y2: 0.608 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln457.morphTo({ mode: "scaled", x1: 0.778, y1: 0.608, x2: 0.785, y2: 0.608 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln458.morphTo({ mode: "scaled", x1: 0.785, y1: 0.608, x2: 0.789, y2: 0.602 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln459.morphTo({ mode: "scaled", x1: 0.789, y1: 0.602, x2: 0.793, y2: 0.608 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln460.morphTo({ mode: "scaled", x1: 0.793, y1: 0.608, x2: 0.8, y2: 0.608 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln461.morphTo({ mode: "scaled", x1: 0.8, y1: 0.608, x2: 0.796, y2: 0.614 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln462.morphTo({ mode: "scaled", x1: 0.796, y1: 0.614, x2: 0.8, y2: 0.621 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln463.morphTo({ mode: "scaled", x1: 0.8, y1: 0.621, x2: 0.793, y2: 0.621 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln464.morphTo({ mode: "scaled", x1: 0.793, y1: 0.621, x2: 0.789, y2: 0.627 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln465.morphTo({ mode: "scaled", x1: 0.789, y1: 0.627, x2: 0.793, y2: 0.634 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln466.morphTo({ mode: "scaled", x1: 0.793, y1: 0.634, x2: 0.8, y2: 0.634 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln467.morphTo({ mode: "scaled", x1: 0.8, y1: 0.634, x2: 0.796, y2: 0.64 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln468.morphTo({ mode: "scaled", x1: 0.796, y1: 0.64, x2: 0.8, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln469.morphTo({ mode: "scaled", x1: 0.8, y1: 0.646, x2: 0.793, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln470.morphTo({ mode: "scaled", x1: 0.793, y1: 0.646, x2: 0.789, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln471.morphTo({ mode: "scaled", x1: 0.789, y1: 0.653, x2: 0.785, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln472.morphTo({ mode: "scaled", x1: 0.785, y1: 0.646, x2: 0.778, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln473.morphTo({ mode: "scaled", x1: 0.778, y1: 0.646, x2: 0.774, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln474.morphTo({ mode: "scaled", x1: 0.774, y1: 0.653, x2: 0.778, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln475.morphTo({ mode: "scaled", x1: 0.778, y1: 0.659, x2: 0.77, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln476.morphTo({ mode: "scaled", x1: 0.77, y1: 0.659, x2: 0.767, y2: 0.666 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln477.morphTo({ mode: "scaled", x1: 0.767, y1: 0.666, x2: 0.763, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln478.morphTo({ mode: "scaled", x1: 0.763, y1: 0.659, x2: 0.756, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln479.morphTo({ mode: "scaled", x1: 0.756, y1: 0.659, x2: 0.759, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln480.morphTo({ mode: "scaled", x1: 0.759, y1: 0.653, x2: 0.756, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln481.morphTo({ mode: "scaled", x1: 0.756, y1: 0.646, x2: 0.748, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln482.morphTo({ mode: "scaled", x1: 0.748, y1: 0.646, x2: 0.744, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln483.morphTo({ mode: "scaled", x1: 0.744, y1: 0.653, x2: 0.741, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln484.morphTo({ mode: "scaled", x1: 0.741, y1: 0.646, x2: 0.733, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln485.morphTo({ mode: "scaled", x1: 0.733, y1: 0.646, x2: 0.73, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln486.morphTo({ mode: "scaled", x1: 0.73, y1: 0.653, x2: 0.733, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln487.morphTo({ mode: "scaled", x1: 0.733, y1: 0.659, x2: 0.726, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln488.morphTo({ mode: "scaled", x1: 0.726, y1: 0.659, x2: 0.722, y2: 0.666 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln489.morphTo({ mode: "scaled", x1: 0.722, y1: 0.666, x2: 0.726, y2: 0.672 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln490.morphTo({ mode: "scaled", x1: 0.726, y1: 0.672, x2: 0.733, y2: 0.672 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln491.morphTo({ mode: "scaled", x1: 0.733, y1: 0.672, x2: 0.73, y2: 0.678 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln492.morphTo({ mode: "scaled", x1: 0.73, y1: 0.678, x2: 0.733, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln493.morphTo({ mode: "scaled", x1: 0.733, y1: 0.685, x2: 0.726, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln494.morphTo({ mode: "scaled", x1: 0.726, y1: 0.685, x2: 0.722, y2: 0.691 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln495.morphTo({ mode: "scaled", x1: 0.722, y1: 0.691, x2: 0.719, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln496.morphTo({ mode: "scaled", x1: 0.719, y1: 0.685, x2: 0.711, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln497.morphTo({ mode: "scaled", x1: 0.711, y1: 0.685, x2: 0.707, y2: 0.691 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln498.morphTo({ mode: "scaled", x1: 0.707, y1: 0.691, x2: 0.711, y2: 0.698 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln499.morphTo({ mode: "scaled", x1: 0.711, y1: 0.698, x2: 0.704, y2: 0.698 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln500.morphTo({ mode: "scaled", x1: 0.704, y1: 0.698, x2: 0.7, y2: 0.704 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln501.morphTo({ mode: "scaled", x1: 0.7, y1: 0.704, x2: 0.696, y2: 0.698 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln502.morphTo({ mode: "scaled", x1: 0.696, y1: 0.698, x2: 0.689, y2: 0.698 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln503.morphTo({ mode: "scaled", x1: 0.689, y1: 0.698, x2: 0.693, y2: 0.691 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln504.morphTo({ mode: "scaled", x1: 0.693, y1: 0.691, x2: 0.689, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln505.morphTo({ mode: "scaled", x1: 0.689, y1: 0.685, x2: 0.681, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln506.morphTo({ mode: "scaled", x1: 0.681, y1: 0.685, x2: 0.678, y2: 0.691 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln507.morphTo({ mode: "scaled", x1: 0.678, y1: 0.691, x2: 0.674, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln508.morphTo({ mode: "scaled", x1: 0.674, y1: 0.685, x2: 0.667, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln509.morphTo({ mode: "scaled", x1: 0.667, y1: 0.685, x2: 0.67, y2: 0.678 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln510.morphTo({ mode: "scaled", x1: 0.67, y1: 0.678, x2: 0.667, y2: 0.672 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln511.morphTo({ mode: "scaled", x1: 0.667, y1: 0.672, x2: 0.674, y2: 0.672 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln512.morphTo({ mode: "scaled", x1: 0.674, y1: 0.672, x2: 0.678, y2: 0.666 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln513.morphTo({ mode: "scaled", x1: 0.678, y1: 0.666, x2: 0.674, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln514.morphTo({ mode: "scaled", x1: 0.674, y1: 0.659, x2: 0.667, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln515.morphTo({ mode: "scaled", x1: 0.667, y1: 0.659, x2: 0.67, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln516.morphTo({ mode: "scaled", x1: 0.67, y1: 0.653, x2: 0.667, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln517.morphTo({ mode: "scaled", x1: 0.667, y1: 0.646, x2: 0.659, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln518.morphTo({ mode: "scaled", x1: 0.659, y1: 0.646, x2: 0.656, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln519.morphTo({ mode: "scaled", x1: 0.656, y1: 0.653, x2: 0.652, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln520.morphTo({ mode: "scaled", x1: 0.652, y1: 0.646, x2: 0.644, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln521.morphTo({ mode: "scaled", x1: 0.644, y1: 0.646, x2: 0.641, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln522.morphTo({ mode: "scaled", x1: 0.641, y1: 0.653, x2: 0.644, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln523.morphTo({ mode: "scaled", x1: 0.644, y1: 0.659, x2: 0.637, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln524.morphTo({ mode: "scaled", x1: 0.637, y1: 0.659, x2: 0.633, y2: 0.666 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln525.morphTo({ mode: "scaled", x1: 0.633, y1: 0.666, x2: 0.63, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln526.morphTo({ mode: "scaled", x1: 0.63, y1: 0.659, x2: 0.622, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln527.morphTo({ mode: "scaled", x1: 0.622, y1: 0.659, x2: 0.626, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln528.morphTo({ mode: "scaled", x1: 0.626, y1: 0.653, x2: 0.622, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln529.morphTo({ mode: "scaled", x1: 0.622, y1: 0.646, x2: 0.615, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln530.morphTo({ mode: "scaled", x1: 0.615, y1: 0.646, x2: 0.611, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln531.morphTo({ mode: "scaled", x1: 0.611, y1: 0.653, x2: 0.607, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln532.morphTo({ mode: "scaled", x1: 0.607, y1: 0.646, x2: 0.6, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln533.morphTo({ mode: "scaled", x1: 0.6, y1: 0.646, x2: 0.596, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln534.morphTo({ mode: "scaled", x1: 0.596, y1: 0.653, x2: 0.6, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln535.morphTo({ mode: "scaled", x1: 0.6, y1: 0.659, x2: 0.593, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln536.morphTo({ mode: "scaled", x1: 0.593, y1: 0.659, x2: 0.589, y2: 0.666 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln537.morphTo({ mode: "scaled", x1: 0.589, y1: 0.666, x2: 0.593, y2: 0.672 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln538.morphTo({ mode: "scaled", x1: 0.593, y1: 0.672, x2: 0.6, y2: 0.672 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln539.morphTo({ mode: "scaled", x1: 0.6, y1: 0.672, x2: 0.596, y2: 0.678 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln540.morphTo({ mode: "scaled", x1: 0.596, y1: 0.678, x2: 0.6, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln541.morphTo({ mode: "scaled", x1: 0.6, y1: 0.685, x2: 0.593, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln542.morphTo({ mode: "scaled", x1: 0.593, y1: 0.685, x2: 0.589, y2: 0.691 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln543.morphTo({ mode: "scaled", x1: 0.589, y1: 0.691, x2: 0.585, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln544.morphTo({ mode: "scaled", x1: 0.585, y1: 0.685, x2: 0.578, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln545.morphTo({ mode: "scaled", x1: 0.578, y1: 0.685, x2: 0.574, y2: 0.691 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln546.morphTo({ mode: "scaled", x1: 0.574, y1: 0.691, x2: 0.578, y2: 0.698 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln547.morphTo({ mode: "scaled", x1: 0.578, y1: 0.698, x2: 0.57, y2: 0.698 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln548.morphTo({ mode: "scaled", x1: 0.57, y1: 0.698, x2: 0.567, y2: 0.704 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln549.morphTo({ mode: "scaled", x1: 0.567, y1: 0.704, x2: 0.57, y2: 0.711 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln550.morphTo({ mode: "scaled", x1: 0.57, y1: 0.711, x2: 0.578, y2: 0.711 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln551.morphTo({ mode: "scaled", x1: 0.578, y1: 0.711, x2: 0.574, y2: 0.717 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln552.morphTo({ mode: "scaled", x1: 0.574, y1: 0.717, x2: 0.578, y2: 0.723 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln553.morphTo({ mode: "scaled", x1: 0.578, y1: 0.723, x2: 0.585, y2: 0.723 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln554.morphTo({ mode: "scaled", x1: 0.585, y1: 0.723, x2: 0.589, y2: 0.717 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln555.morphTo({ mode: "scaled", x1: 0.589, y1: 0.717, x2: 0.593, y2: 0.723 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln556.morphTo({ mode: "scaled", x1: 0.593, y1: 0.723, x2: 0.6, y2: 0.723 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln557.morphTo({ mode: "scaled", x1: 0.6, y1: 0.723, x2: 0.596, y2: 0.73 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln558.morphTo({ mode: "scaled", x1: 0.596, y1: 0.73, x2: 0.6, y2: 0.736 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln559.morphTo({ mode: "scaled", x1: 0.6, y1: 0.736, x2: 0.593, y2: 0.736 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln560.morphTo({ mode: "scaled", x1: 0.593, y1: 0.736, x2: 0.589, y2: 0.743 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln561.morphTo({ mode: "scaled", x1: 0.589, y1: 0.743, x2: 0.593, y2: 0.749 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln562.morphTo({ mode: "scaled", x1: 0.593, y1: 0.749, x2: 0.6, y2: 0.749 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln563.morphTo({ mode: "scaled", x1: 0.6, y1: 0.749, x2: 0.596, y2: 0.755 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln564.morphTo({ mode: "scaled", x1: 0.596, y1: 0.755, x2: 0.6, y2: 0.762 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln565.morphTo({ mode: "scaled", x1: 0.6, y1: 0.762, x2: 0.593, y2: 0.762 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln566.morphTo({ mode: "scaled", x1: 0.593, y1: 0.762, x2: 0.589, y2: 0.768 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln567.morphTo({ mode: "scaled", x1: 0.589, y1: 0.768, x2: 0.585, y2: 0.762 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln568.morphTo({ mode: "scaled", x1: 0.585, y1: 0.762, x2: 0.578, y2: 0.762 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln569.morphTo({ mode: "scaled", x1: 0.578, y1: 0.762, x2: 0.574, y2: 0.768 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln570.morphTo({ mode: "scaled", x1: 0.574, y1: 0.768, x2: 0.578, y2: 0.775 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln571.morphTo({ mode: "scaled", x1: 0.578, y1: 0.775, x2: 0.57, y2: 0.775 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln572.morphTo({ mode: "scaled", x1: 0.57, y1: 0.775, x2: 0.567, y2: 0.781 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln573.morphTo({ mode: "scaled", x1: 0.567, y1: 0.781, x2: 0.563, y2: 0.775 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln574.morphTo({ mode: "scaled", x1: 0.563, y1: 0.775, x2: 0.556, y2: 0.775 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln575.morphTo({ mode: "scaled", x1: 0.556, y1: 0.775, x2: 0.559, y2: 0.768 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln576.morphTo({ mode: "scaled", x1: 0.559, y1: 0.768, x2: 0.556, y2: 0.762 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln577.morphTo({ mode: "scaled", x1: 0.556, y1: 0.762, x2: 0.548, y2: 0.762 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln578.morphTo({ mode: "scaled", x1: 0.548, y1: 0.762, x2: 0.544, y2: 0.768 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln579.morphTo({ mode: "scaled", x1: 0.544, y1: 0.768, x2: 0.541, y2: 0.762 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln580.morphTo({ mode: "scaled", x1: 0.541, y1: 0.762, x2: 0.533, y2: 0.762 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln581.morphTo({ mode: "scaled", x1: 0.533, y1: 0.762, x2: 0.53, y2: 0.768 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln582.morphTo({ mode: "scaled", x1: 0.53, y1: 0.768, x2: 0.533, y2: 0.775 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln583.morphTo({ mode: "scaled", x1: 0.533, y1: 0.775, x2: 0.526, y2: 0.775 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln584.morphTo({ mode: "scaled", x1: 0.526, y1: 0.775, x2: 0.522, y2: 0.781 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln585.morphTo({ mode: "scaled", x1: 0.522, y1: 0.781, x2: 0.526, y2: 0.788 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln586.morphTo({ mode: "scaled", x1: 0.526, y1: 0.788, x2: 0.533, y2: 0.788 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln587.morphTo({ mode: "scaled", x1: 0.533, y1: 0.788, x2: 0.53, y2: 0.794 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln588.morphTo({ mode: "scaled", x1: 0.53, y1: 0.794, x2: 0.533, y2: 0.8 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln589.morphTo({ mode: "scaled", x1: 0.533, y1: 0.8, x2: 0.526, y2: 0.8 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln590.morphTo({ mode: "scaled", x1: 0.526, y1: 0.8, x2: 0.522, y2: 0.807 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln591.morphTo({ mode: "scaled", x1: 0.522, y1: 0.807, x2: 0.519, y2: 0.8 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln592.morphTo({ mode: "scaled", x1: 0.519, y1: 0.8, x2: 0.511, y2: 0.8 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln593.morphTo({ mode: "scaled", x1: 0.511, y1: 0.8, x2: 0.507, y2: 0.807 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln594.morphTo({ mode: "scaled", x1: 0.507, y1: 0.807, x2: 0.511, y2: 0.813 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln595.morphTo({ mode: "scaled", x1: 0.511, y1: 0.813, x2: 0.504, y2: 0.813 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln596.morphTo({ mode: "scaled", x1: 0.504, y1: 0.813, x2: 0.5, y2: 0.82 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln597.morphTo({ mode: "scaled", x1: 0.5, y1: 0.82, x2: 0.496, y2: 0.813 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln598.morphTo({ mode: "scaled", x1: 0.496, y1: 0.813, x2: 0.489, y2: 0.813 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln599.morphTo({ mode: "scaled", x1: 0.489, y1: 0.813, x2: 0.493, y2: 0.807 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln600.morphTo({ mode: "scaled", x1: 0.493, y1: 0.807, x2: 0.489, y2: 0.8 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln601.morphTo({ mode: "scaled", x1: 0.489, y1: 0.8, x2: 0.481, y2: 0.8 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln602.morphTo({ mode: "scaled", x1: 0.481, y1: 0.8, x2: 0.478, y2: 0.807 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln603.morphTo({ mode: "scaled", x1: 0.478, y1: 0.807, x2: 0.474, y2: 0.8 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln604.morphTo({ mode: "scaled", x1: 0.474, y1: 0.8, x2: 0.467, y2: 0.8 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln605.morphTo({ mode: "scaled", x1: 0.467, y1: 0.8, x2: 0.47, y2: 0.794 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln606.morphTo({ mode: "scaled", x1: 0.47, y1: 0.794, x2: 0.467, y2: 0.788 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln607.morphTo({ mode: "scaled", x1: 0.467, y1: 0.788, x2: 0.474, y2: 0.788 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln608.morphTo({ mode: "scaled", x1: 0.474, y1: 0.788, x2: 0.478, y2: 0.781 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln609.morphTo({ mode: "scaled", x1: 0.478, y1: 0.781, x2: 0.474, y2: 0.775 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln610.morphTo({ mode: "scaled", x1: 0.474, y1: 0.775, x2: 0.467, y2: 0.775 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln611.morphTo({ mode: "scaled", x1: 0.467, y1: 0.775, x2: 0.47, y2: 0.768 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln612.morphTo({ mode: "scaled", x1: 0.47, y1: 0.768, x2: 0.467, y2: 0.762 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln613.morphTo({ mode: "scaled", x1: 0.467, y1: 0.762, x2: 0.459, y2: 0.762 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln614.morphTo({ mode: "scaled", x1: 0.459, y1: 0.762, x2: 0.456, y2: 0.768 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln615.morphTo({ mode: "scaled", x1: 0.456, y1: 0.768, x2: 0.452, y2: 0.762 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln616.morphTo({ mode: "scaled", x1: 0.452, y1: 0.762, x2: 0.444, y2: 0.762 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln617.morphTo({ mode: "scaled", x1: 0.444, y1: 0.762, x2: 0.441, y2: 0.768 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln618.morphTo({ mode: "scaled", x1: 0.441, y1: 0.768, x2: 0.444, y2: 0.775 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln619.morphTo({ mode: "scaled", x1: 0.444, y1: 0.775, x2: 0.437, y2: 0.775 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln620.morphTo({ mode: "scaled", x1: 0.437, y1: 0.775, x2: 0.433, y2: 0.781 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln621.morphTo({ mode: "scaled", x1: 0.433, y1: 0.781, x2: 0.43, y2: 0.775 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln622.morphTo({ mode: "scaled", x1: 0.43, y1: 0.775, x2: 0.422, y2: 0.775 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln623.morphTo({ mode: "scaled", x1: 0.422, y1: 0.775, x2: 0.426, y2: 0.768 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln624.morphTo({ mode: "scaled", x1: 0.426, y1: 0.768, x2: 0.422, y2: 0.762 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln625.morphTo({ mode: "scaled", x1: 0.422, y1: 0.762, x2: 0.415, y2: 0.762 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln626.morphTo({ mode: "scaled", x1: 0.415, y1: 0.762, x2: 0.411, y2: 0.768 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln627.morphTo({ mode: "scaled", x1: 0.411, y1: 0.768, x2: 0.407, y2: 0.762 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln628.morphTo({ mode: "scaled", x1: 0.407, y1: 0.762, x2: 0.4, y2: 0.762 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln629.morphTo({ mode: "scaled", x1: 0.4, y1: 0.762, x2: 0.404, y2: 0.755 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln630.morphTo({ mode: "scaled", x1: 0.404, y1: 0.755, x2: 0.4, y2: 0.749 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln631.morphTo({ mode: "scaled", x1: 0.4, y1: 0.749, x2: 0.407, y2: 0.749 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln632.morphTo({ mode: "scaled", x1: 0.407, y1: 0.749, x2: 0.411, y2: 0.743 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln633.morphTo({ mode: "scaled", x1: 0.411, y1: 0.743, x2: 0.407, y2: 0.736 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln634.morphTo({ mode: "scaled", x1: 0.407, y1: 0.736, x2: 0.4, y2: 0.736 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln635.morphTo({ mode: "scaled", x1: 0.4, y1: 0.736, x2: 0.404, y2: 0.73 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln636.morphTo({ mode: "scaled", x1: 0.404, y1: 0.73, x2: 0.4, y2: 0.723 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln637.morphTo({ mode: "scaled", x1: 0.4, y1: 0.723, x2: 0.407, y2: 0.723 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln638.morphTo({ mode: "scaled", x1: 0.407, y1: 0.723, x2: 0.411, y2: 0.717 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln639.morphTo({ mode: "scaled", x1: 0.411, y1: 0.717, x2: 0.415, y2: 0.723 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln640.morphTo({ mode: "scaled", x1: 0.415, y1: 0.723, x2: 0.422, y2: 0.723 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln641.morphTo({ mode: "scaled", x1: 0.422, y1: 0.723, x2: 0.426, y2: 0.717 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln642.morphTo({ mode: "scaled", x1: 0.426, y1: 0.717, x2: 0.422, y2: 0.711 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln643.morphTo({ mode: "scaled", x1: 0.422, y1: 0.711, x2: 0.43, y2: 0.711 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln644.morphTo({ mode: "scaled", x1: 0.43, y1: 0.711, x2: 0.433, y2: 0.704 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln645.morphTo({ mode: "scaled", x1: 0.433, y1: 0.704, x2: 0.43, y2: 0.698 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln646.morphTo({ mode: "scaled", x1: 0.43, y1: 0.698, x2: 0.422, y2: 0.698 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln647.morphTo({ mode: "scaled", x1: 0.422, y1: 0.698, x2: 0.426, y2: 0.691 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln648.morphTo({ mode: "scaled", x1: 0.426, y1: 0.691, x2: 0.422, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln649.morphTo({ mode: "scaled", x1: 0.422, y1: 0.685, x2: 0.415, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln650.morphTo({ mode: "scaled", x1: 0.415, y1: 0.685, x2: 0.411, y2: 0.691 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln651.morphTo({ mode: "scaled", x1: 0.411, y1: 0.691, x2: 0.407, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln652.morphTo({ mode: "scaled", x1: 0.407, y1: 0.685, x2: 0.4, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln653.morphTo({ mode: "scaled", x1: 0.4, y1: 0.685, x2: 0.404, y2: 0.678 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln654.morphTo({ mode: "scaled", x1: 0.404, y1: 0.678, x2: 0.4, y2: 0.672 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln655.morphTo({ mode: "scaled", x1: 0.4, y1: 0.672, x2: 0.407, y2: 0.672 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln656.morphTo({ mode: "scaled", x1: 0.407, y1: 0.672, x2: 0.411, y2: 0.666 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln657.morphTo({ mode: "scaled", x1: 0.411, y1: 0.666, x2: 0.407, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln658.morphTo({ mode: "scaled", x1: 0.407, y1: 0.659, x2: 0.4, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln659.morphTo({ mode: "scaled", x1: 0.4, y1: 0.659, x2: 0.404, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln660.morphTo({ mode: "scaled", x1: 0.404, y1: 0.653, x2: 0.4, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln661.morphTo({ mode: "scaled", x1: 0.4, y1: 0.646, x2: 0.393, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln662.morphTo({ mode: "scaled", x1: 0.393, y1: 0.646, x2: 0.389, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln663.morphTo({ mode: "scaled", x1: 0.389, y1: 0.653, x2: 0.385, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln664.morphTo({ mode: "scaled", x1: 0.385, y1: 0.646, x2: 0.378, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln665.morphTo({ mode: "scaled", x1: 0.378, y1: 0.646, x2: 0.374, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln666.morphTo({ mode: "scaled", x1: 0.374, y1: 0.653, x2: 0.378, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln667.morphTo({ mode: "scaled", x1: 0.378, y1: 0.659, x2: 0.37, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln668.morphTo({ mode: "scaled", x1: 0.37, y1: 0.659, x2: 0.367, y2: 0.666 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln669.morphTo({ mode: "scaled", x1: 0.367, y1: 0.666, x2: 0.363, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln670.morphTo({ mode: "scaled", x1: 0.363, y1: 0.659, x2: 0.356, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln671.morphTo({ mode: "scaled", x1: 0.356, y1: 0.659, x2: 0.359, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln672.morphTo({ mode: "scaled", x1: 0.359, y1: 0.653, x2: 0.356, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln673.morphTo({ mode: "scaled", x1: 0.356, y1: 0.646, x2: 0.348, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln674.morphTo({ mode: "scaled", x1: 0.348, y1: 0.646, x2: 0.344, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln675.morphTo({ mode: "scaled", x1: 0.344, y1: 0.653, x2: 0.341, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln676.morphTo({ mode: "scaled", x1: 0.341, y1: 0.646, x2: 0.333, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln677.morphTo({ mode: "scaled", x1: 0.333, y1: 0.646, x2: 0.33, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln678.morphTo({ mode: "scaled", x1: 0.33, y1: 0.653, x2: 0.333, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln679.morphTo({ mode: "scaled", x1: 0.333, y1: 0.659, x2: 0.326, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln680.morphTo({ mode: "scaled", x1: 0.326, y1: 0.659, x2: 0.322, y2: 0.666 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln681.morphTo({ mode: "scaled", x1: 0.322, y1: 0.666, x2: 0.326, y2: 0.672 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln682.morphTo({ mode: "scaled", x1: 0.326, y1: 0.672, x2: 0.333, y2: 0.672 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln683.morphTo({ mode: "scaled", x1: 0.333, y1: 0.672, x2: 0.33, y2: 0.678 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln684.morphTo({ mode: "scaled", x1: 0.33, y1: 0.678, x2: 0.333, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln685.morphTo({ mode: "scaled", x1: 0.333, y1: 0.685, x2: 0.326, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln686.morphTo({ mode: "scaled", x1: 0.326, y1: 0.685, x2: 0.322, y2: 0.691 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln687.morphTo({ mode: "scaled", x1: 0.322, y1: 0.691, x2: 0.319, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln688.morphTo({ mode: "scaled", x1: 0.319, y1: 0.685, x2: 0.311, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln689.morphTo({ mode: "scaled", x1: 0.311, y1: 0.685, x2: 0.307, y2: 0.691 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln690.morphTo({ mode: "scaled", x1: 0.307, y1: 0.691, x2: 0.311, y2: 0.698 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln691.morphTo({ mode: "scaled", x1: 0.311, y1: 0.698, x2: 0.304, y2: 0.698 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln692.morphTo({ mode: "scaled", x1: 0.304, y1: 0.698, x2: 0.3, y2: 0.704 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln693.morphTo({ mode: "scaled", x1: 0.3, y1: 0.704, x2: 0.296, y2: 0.698 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln694.morphTo({ mode: "scaled", x1: 0.296, y1: 0.698, x2: 0.289, y2: 0.698 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln695.morphTo({ mode: "scaled", x1: 0.289, y1: 0.698, x2: 0.293, y2: 0.691 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln696.morphTo({ mode: "scaled", x1: 0.293, y1: 0.691, x2: 0.289, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln697.morphTo({ mode: "scaled", x1: 0.289, y1: 0.685, x2: 0.281, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln698.morphTo({ mode: "scaled", x1: 0.281, y1: 0.685, x2: 0.278, y2: 0.691 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln699.morphTo({ mode: "scaled", x1: 0.278, y1: 0.691, x2: 0.274, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln700.morphTo({ mode: "scaled", x1: 0.274, y1: 0.685, x2: 0.267, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln701.morphTo({ mode: "scaled", x1: 0.267, y1: 0.685, x2: 0.27, y2: 0.678 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln702.morphTo({ mode: "scaled", x1: 0.27, y1: 0.678, x2: 0.267, y2: 0.672 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln703.morphTo({ mode: "scaled", x1: 0.267, y1: 0.672, x2: 0.274, y2: 0.672 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln704.morphTo({ mode: "scaled", x1: 0.274, y1: 0.672, x2: 0.278, y2: 0.666 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln705.morphTo({ mode: "scaled", x1: 0.278, y1: 0.666, x2: 0.274, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln706.morphTo({ mode: "scaled", x1: 0.274, y1: 0.659, x2: 0.267, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln707.morphTo({ mode: "scaled", x1: 0.267, y1: 0.659, x2: 0.27, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln708.morphTo({ mode: "scaled", x1: 0.27, y1: 0.653, x2: 0.267, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln709.morphTo({ mode: "scaled", x1: 0.267, y1: 0.646, x2: 0.259, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln710.morphTo({ mode: "scaled", x1: 0.259, y1: 0.646, x2: 0.256, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln711.morphTo({ mode: "scaled", x1: 0.256, y1: 0.653, x2: 0.252, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln712.morphTo({ mode: "scaled", x1: 0.252, y1: 0.646, x2: 0.244, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln713.morphTo({ mode: "scaled", x1: 0.244, y1: 0.646, x2: 0.241, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln714.morphTo({ mode: "scaled", x1: 0.241, y1: 0.653, x2: 0.244, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln715.morphTo({ mode: "scaled", x1: 0.244, y1: 0.659, x2: 0.237, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln716.morphTo({ mode: "scaled", x1: 0.237, y1: 0.659, x2: 0.233, y2: 0.666 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln717.morphTo({ mode: "scaled", x1: 0.233, y1: 0.666, x2: 0.23, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln718.morphTo({ mode: "scaled", x1: 0.23, y1: 0.659, x2: 0.222, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln719.morphTo({ mode: "scaled", x1: 0.222, y1: 0.659, x2: 0.226, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln720.morphTo({ mode: "scaled", x1: 0.226, y1: 0.653, x2: 0.222, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln721.morphTo({ mode: "scaled", x1: 0.222, y1: 0.646, x2: 0.215, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln722.morphTo({ mode: "scaled", x1: 0.215, y1: 0.646, x2: 0.211, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln723.morphTo({ mode: "scaled", x1: 0.211, y1: 0.653, x2: 0.207, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln724.morphTo({ mode: "scaled", x1: 0.207, y1: 0.646, x2: 0.2, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln725.morphTo({ mode: "scaled", x1: 0.2, y1: 0.646, x2: 0.204, y2: 0.64 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln726.morphTo({ mode: "scaled", x1: 0.204, y1: 0.64, x2: 0.2, y2: 0.634 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln727.morphTo({ mode: "scaled", x1: 0.2, y1: 0.634, x2: 0.207, y2: 0.634 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln728.morphTo({ mode: "scaled", x1: 0.207, y1: 0.634, x2: 0.211, y2: 0.627 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln729.morphTo({ mode: "scaled", x1: 0.211, y1: 0.627, x2: 0.207, y2: 0.621 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln730.morphTo({ mode: "scaled", x1: 0.207, y1: 0.621, x2: 0.2, y2: 0.621 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln731.morphTo({ mode: "scaled", x1: 0.2, y1: 0.621, x2: 0.204, y2: 0.614 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln732.morphTo({ mode: "scaled", x1: 0.204, y1: 0.614, x2: 0.2, y2: 0.608 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln733.morphTo({ mode: "scaled", x1: 0.2, y1: 0.608, x2: 0.207, y2: 0.608 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln734.morphTo({ mode: "scaled", x1: 0.207, y1: 0.608, x2: 0.211, y2: 0.602 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln735.morphTo({ mode: "scaled", x1: 0.211, y1: 0.602, x2: 0.215, y2: 0.608 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln736.morphTo({ mode: "scaled", x1: 0.215, y1: 0.608, x2: 0.222, y2: 0.608 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln737.morphTo({ mode: "scaled", x1: 0.222, y1: 0.608, x2: 0.226, y2: 0.602 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln738.morphTo({ mode: "scaled", x1: 0.226, y1: 0.602, x2: 0.222, y2: 0.595 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln739.morphTo({ mode: "scaled", x1: 0.222, y1: 0.595, x2: 0.23, y2: 0.595 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln740.morphTo({ mode: "scaled", x1: 0.23, y1: 0.595, x2: 0.233, y2: 0.589 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln741.morphTo({ mode: "scaled", x1: 0.233, y1: 0.589, x2: 0.23, y2: 0.582 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln742.morphTo({ mode: "scaled", x1: 0.23, y1: 0.582, x2: 0.222, y2: 0.582 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln743.morphTo({ mode: "scaled", x1: 0.222, y1: 0.582, x2: 0.226, y2: 0.576 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln744.morphTo({ mode: "scaled", x1: 0.226, y1: 0.576, x2: 0.222, y2: 0.569 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln745.morphTo({ mode: "scaled", x1: 0.222, y1: 0.569, x2: 0.215, y2: 0.569 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln746.morphTo({ mode: "scaled", x1: 0.215, y1: 0.569, x2: 0.211, y2: 0.576 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln747.morphTo({ mode: "scaled", x1: 0.211, y1: 0.576, x2: 0.207, y2: 0.569 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln748.morphTo({ mode: "scaled", x1: 0.207, y1: 0.569, x2: 0.2, y2: 0.569 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln749.morphTo({ mode: "scaled", x1: 0.2, y1: 0.569, x2: 0.204, y2: 0.563 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln750.morphTo({ mode: "scaled", x1: 0.204, y1: 0.563, x2: 0.2, y2: 0.557 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln751.morphTo({ mode: "scaled", x1: 0.2, y1: 0.557, x2: 0.207, y2: 0.557 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln752.morphTo({ mode: "scaled", x1: 0.207, y1: 0.557, x2: 0.211, y2: 0.55 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln753.morphTo({ mode: "scaled", x1: 0.211, y1: 0.55, x2: 0.207, y2: 0.544 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln754.morphTo({ mode: "scaled", x1: 0.207, y1: 0.544, x2: 0.2, y2: 0.544 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln755.morphTo({ mode: "scaled", x1: 0.2, y1: 0.544, x2: 0.204, y2: 0.537 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln756.morphTo({ mode: "scaled", x1: 0.204, y1: 0.537, x2: 0.2, y2: 0.531 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln757.morphTo({ mode: "scaled", x1: 0.2, y1: 0.531, x2: 0.207, y2: 0.531 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln758.morphTo({ mode: "scaled", x1: 0.207, y1: 0.531, x2: 0.211, y2: 0.525 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln759.morphTo({ mode: "scaled", x1: 0.211, y1: 0.525, x2: 0.215, y2: 0.531 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln760.morphTo({ mode: "scaled", x1: 0.215, y1: 0.531, x2: 0.222, y2: 0.531 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln761.morphTo({ mode: "scaled", x1: 0.222, y1: 0.531, x2: 0.226, y2: 0.525 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln762.morphTo({ mode: "scaled", x1: 0.226, y1: 0.525, x2: 0.222, y2: 0.518 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln763.morphTo({ mode: "scaled", x1: 0.222, y1: 0.518, x2: 0.23, y2: 0.518 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln764.morphTo({ mode: "scaled", x1: 0.23, y1: 0.518, x2: 0.233, y2: 0.512 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln765.morphTo({ mode: "scaled", x1: 0.233, y1: 0.512, x2: 0.237, y2: 0.518 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln766.morphTo({ mode: "scaled", x1: 0.237, y1: 0.518, x2: 0.244, y2: 0.518 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln767.morphTo({ mode: "scaled", x1: 0.244, y1: 0.518, x2: 0.241, y2: 0.525 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln768.morphTo({ mode: "scaled", x1: 0.241, y1: 0.525, x2: 0.244, y2: 0.531 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln769.morphTo({ mode: "scaled", x1: 0.244, y1: 0.531, x2: 0.252, y2: 0.531 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln770.morphTo({ mode: "scaled", x1: 0.252, y1: 0.531, x2: 0.256, y2: 0.525 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln771.morphTo({ mode: "scaled", x1: 0.256, y1: 0.525, x2: 0.259, y2: 0.531 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln772.morphTo({ mode: "scaled", x1: 0.259, y1: 0.531, x2: 0.267, y2: 0.531 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln773.morphTo({ mode: "scaled", x1: 0.267, y1: 0.531, x2: 0.27, y2: 0.525 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln774.morphTo({ mode: "scaled", x1: 0.27, y1: 0.525, x2: 0.267, y2: 0.518 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln775.morphTo({ mode: "scaled", x1: 0.267, y1: 0.518, x2: 0.274, y2: 0.518 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln776.morphTo({ mode: "scaled", x1: 0.274, y1: 0.518, x2: 0.278, y2: 0.512 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln777.morphTo({ mode: "scaled", x1: 0.278, y1: 0.512, x2: 0.274, y2: 0.505 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln778.morphTo({ mode: "scaled", x1: 0.274, y1: 0.505, x2: 0.267, y2: 0.505 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln779.morphTo({ mode: "scaled", x1: 0.267, y1: 0.505, x2: 0.27, y2: 0.499 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln780.morphTo({ mode: "scaled", x1: 0.27, y1: 0.499, x2: 0.267, y2: 0.492 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln781.morphTo({ mode: "scaled", x1: 0.267, y1: 0.492, x2: 0.274, y2: 0.492 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln782.morphTo({ mode: "scaled", x1: 0.274, y1: 0.492, x2: 0.278, y2: 0.486 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln783.morphTo({ mode: "scaled", x1: 0.278, y1: 0.486, x2: 0.281, y2: 0.492 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln784.morphTo({ mode: "scaled", x1: 0.281, y1: 0.492, x2: 0.289, y2: 0.492 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln785.morphTo({ mode: "scaled", x1: 0.289, y1: 0.492, x2: 0.293, y2: 0.486 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln786.morphTo({ mode: "scaled", x1: 0.293, y1: 0.486, x2: 0.289, y2: 0.48 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln787.morphTo({ mode: "scaled", x1: 0.289, y1: 0.48, x2: 0.296, y2: 0.48 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln788.morphTo({ mode: "scaled", x1: 0.296, y1: 0.48, x2: 0.3, y2: 0.473 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln789.morphTo({ mode: "scaled", x1: 0.3, y1: 0.473, x2: 0.296, y2: 0.467 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln790.morphTo({ mode: "scaled", x1: 0.296, y1: 0.467, x2: 0.289, y2: 0.467 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln791.morphTo({ mode: "scaled", x1: 0.289, y1: 0.467, x2: 0.293, y2: 0.46 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln792.morphTo({ mode: "scaled", x1: 0.293, y1: 0.46, x2: 0.289, y2: 0.454 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln793.morphTo({ mode: "scaled", x1: 0.289, y1: 0.454, x2: 0.281, y2: 0.454 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln794.morphTo({ mode: "scaled", x1: 0.281, y1: 0.454, x2: 0.278, y2: 0.46 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln795.morphTo({ mode: "scaled", x1: 0.278, y1: 0.46, x2: 0.274, y2: 0.454 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln796.morphTo({ mode: "scaled", x1: 0.274, y1: 0.454, x2: 0.267, y2: 0.454 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln797.morphTo({ mode: "scaled", x1: 0.267, y1: 0.454, x2: 0.27, y2: 0.448 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln798.morphTo({ mode: "scaled", x1: 0.27, y1: 0.448, x2: 0.267, y2: 0.441 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln799.morphTo({ mode: "scaled", x1: 0.267, y1: 0.441, x2: 0.274, y2: 0.441 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln800.morphTo({ mode: "scaled", x1: 0.274, y1: 0.441, x2: 0.278, y2: 0.435 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln801.morphTo({ mode: "scaled", x1: 0.278, y1: 0.435, x2: 0.274, y2: 0.428 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln802.morphTo({ mode: "scaled", x1: 0.274, y1: 0.428, x2: 0.267, y2: 0.428 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln803.morphTo({ mode: "scaled", x1: 0.267, y1: 0.428, x2: 0.27, y2: 0.422 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln804.morphTo({ mode: "scaled", x1: 0.27, y1: 0.422, x2: 0.267, y2: 0.415 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln805.morphTo({ mode: "scaled", x1: 0.267, y1: 0.415, x2: 0.259, y2: 0.415 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln806.morphTo({ mode: "scaled", x1: 0.259, y1: 0.415, x2: 0.256, y2: 0.422 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln807.morphTo({ mode: "scaled", x1: 0.256, y1: 0.422, x2: 0.252, y2: 0.415 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln808.morphTo({ mode: "scaled", x1: 0.252, y1: 0.415, x2: 0.244, y2: 0.415 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln809.morphTo({ mode: "scaled", x1: 0.244, y1: 0.415, x2: 0.241, y2: 0.422 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln810.morphTo({ mode: "scaled", x1: 0.241, y1: 0.422, x2: 0.244, y2: 0.428 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln811.morphTo({ mode: "scaled", x1: 0.244, y1: 0.428, x2: 0.237, y2: 0.428 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln812.morphTo({ mode: "scaled", x1: 0.237, y1: 0.428, x2: 0.233, y2: 0.435 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln813.morphTo({ mode: "scaled", x1: 0.233, y1: 0.435, x2: 0.23, y2: 0.428 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln814.morphTo({ mode: "scaled", x1: 0.23, y1: 0.428, x2: 0.222, y2: 0.428 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln815.morphTo({ mode: "scaled", x1: 0.222, y1: 0.428, x2: 0.226, y2: 0.422 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln816.morphTo({ mode: "scaled", x1: 0.226, y1: 0.422, x2: 0.222, y2: 0.415 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln817.morphTo({ mode: "scaled", x1: 0.222, y1: 0.415, x2: 0.215, y2: 0.415 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln818.morphTo({ mode: "scaled", x1: 0.215, y1: 0.415, x2: 0.211, y2: 0.422 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln819.morphTo({ mode: "scaled", x1: 0.211, y1: 0.422, x2: 0.207, y2: 0.415 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln820.morphTo({ mode: "scaled", x1: 0.207, y1: 0.415, x2: 0.2, y2: 0.415 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln821.morphTo({ mode: "scaled", x1: 0.2, y1: 0.415, x2: 0.204, y2: 0.409 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln822.morphTo({ mode: "scaled", x1: 0.204, y1: 0.409, x2: 0.2, y2: 0.403 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln823.morphTo({ mode: "scaled", x1: 0.2, y1: 0.403, x2: 0.207, y2: 0.403 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln824.morphTo({ mode: "scaled", x1: 0.207, y1: 0.403, x2: 0.211, y2: 0.396 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln825.morphTo({ mode: "scaled", x1: 0.211, y1: 0.396, x2: 0.207, y2: 0.39 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln826.morphTo({ mode: "scaled", x1: 0.207, y1: 0.39, x2: 0.2, y2: 0.39 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln827.morphTo({ mode: "scaled", x1: 0.2, y1: 0.39, x2: 0.204, y2: 0.383 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln828.morphTo({ mode: "scaled", x1: 0.204, y1: 0.383, x2: 0.2, y2: 0.377 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln829.morphTo({ mode: "scaled", x1: 0.2, y1: 0.377, x2: 0.207, y2: 0.377 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln830.morphTo({ mode: "scaled", x1: 0.207, y1: 0.377, x2: 0.211, y2: 0.371 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln831.morphTo({ mode: "scaled", x1: 0.211, y1: 0.371, x2: 0.215, y2: 0.377 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln832.morphTo({ mode: "scaled", x1: 0.215, y1: 0.377, x2: 0.222, y2: 0.377 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln833.morphTo({ mode: "scaled", x1: 0.222, y1: 0.377, x2: 0.226, y2: 0.371 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln834.morphTo({ mode: "scaled", x1: 0.226, y1: 0.371, x2: 0.222, y2: 0.364 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln835.morphTo({ mode: "scaled", x1: 0.222, y1: 0.364, x2: 0.23, y2: 0.364 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln836.morphTo({ mode: "scaled", x1: 0.23, y1: 0.364, x2: 0.233, y2: 0.358 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln837.morphTo({ mode: "scaled", x1: 0.233, y1: 0.358, x2: 0.23, y2: 0.351 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln838.morphTo({ mode: "scaled", x1: 0.23, y1: 0.351, x2: 0.222, y2: 0.351 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln839.morphTo({ mode: "scaled", x1: 0.222, y1: 0.351, x2: 0.226, y2: 0.345 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln840.morphTo({ mode: "scaled", x1: 0.226, y1: 0.345, x2: 0.222, y2: 0.338 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln841.morphTo({ mode: "scaled", x1: 0.222, y1: 0.338, x2: 0.215, y2: 0.338 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln842.morphTo({ mode: "scaled", x1: 0.215, y1: 0.338, x2: 0.211, y2: 0.345 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln843.morphTo({ mode: "scaled", x1: 0.211, y1: 0.345, x2: 0.207, y2: 0.338 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln844.morphTo({ mode: "scaled", x1: 0.207, y1: 0.338, x2: 0.2, y2: 0.338 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln845.morphTo({ mode: "scaled", x1: 0.2, y1: 0.338, x2: 0.204, y2: 0.332 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln846.morphTo({ mode: "scaled", x1: 0.204, y1: 0.332, x2: 0.2, y2: 0.326 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln847.morphTo({ mode: "scaled", x1: 0.2, y1: 0.326, x2: 0.207, y2: 0.326 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln848.morphTo({ mode: "scaled", x1: 0.207, y1: 0.326, x2: 0.211, y2: 0.319 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln849.morphTo({ mode: "scaled", x1: 0.211, y1: 0.319, x2: 0.207, y2: 0.313 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln850.morphTo({ mode: "scaled", x1: 0.207, y1: 0.313, x2: 0.2, y2: 0.313 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln851.morphTo({ mode: "scaled", x1: 0.2, y1: 0.313, x2: 0.204, y2: 0.306 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln852.morphTo({ mode: "scaled", x1: 0.204, y1: 0.306, x2: 0.2, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
]);
overlay.setSubtitle("", { pos: "bottom", align: "center" });
await sleep(2.000);
overlay.setSubtitle("Lots of other shapes could\nbe constructed by similar methods.", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle("For example by changing a line\nin a different way", { pos: "bottom", align: "center" });
const _ln853 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.8, x2: 0.5, y2: 0.5, color: "#ffe182" });
const _ln854 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.5, x2: 0.5, y2: 0.2, color: "#ffe182" });
const _ln855 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.5, x2: 0.5, y2: 0.2, color: "#ffe182" });
await overlay.textSleep();
await Promise.all([
  _ln853.morphTo({ mode: "scaled", x1: 0.5, y1: 0.8, x2: 0.5, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln854.morphTo({ mode: "scaled", x1: 0.5, y1: 0.5, x2: 0.65, y2: 0.24 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln855.morphTo({ mode: "scaled", x1: 0.5, y1: 0.5, x2: 0.35, y2: 0.24 }, { duration: 1.000, easing: ease.smoothInOut }),
]);
await sleep(1.000);
overlay.clearScreen();
const _ln856 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.8, x2: 0.5, y2: 0.533, color: "#ffe182" });
const _ln857 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.533, x2: 0.602, y2: 0.388, color: "#ffe182" });
const _ln858 = overlay.addLine({ mode: "scaled", x1: 0.602, y1: 0.388, x2: 0.713, y2: 0.347, color: "#ffe182" });
const _ln859 = overlay.addLine({ mode: "scaled", x1: 0.713, y1: 0.347, x2: 0.79, y2: 0.368, color: "#ffe182" });
const _ln860 = overlay.addLine({ mode: "scaled", x1: 0.79, y1: 0.368, x2: 0.824, y2: 0.408, color: "#ffe182" });
const _ln861 = overlay.addLine({ mode: "scaled", x1: 0.824, y1: 0.408, x2: 0.827, y2: 0.443, color: "#ffe182" });
const _ln862 = overlay.addLine({ mode: "scaled", x1: 0.824, y1: 0.408, x2: 0.857, y2: 0.417, color: "#ffe182" });
const _ln863 = overlay.addLine({ mode: "scaled", x1: 0.79, y1: 0.368, x2: 0.839, y2: 0.35, color: "#ffe182" });
const _ln864 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.35, x2: 0.873, y2: 0.359, color: "#ffe182" });
const _ln865 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.35, x2: 0.859, y2: 0.321, color: "#ffe182" });
const _ln866 = overlay.addLine({ mode: "scaled", x1: 0.713, y1: 0.347, x2: 0.759, y2: 0.282, color: "#ffe182" });
const _ln867 = overlay.addLine({ mode: "scaled", x1: 0.759, y1: 0.282, x2: 0.808, y2: 0.264, color: "#ffe182" });
const _ln868 = overlay.addLine({ mode: "scaled", x1: 0.808, y1: 0.264, x2: 0.842, y2: 0.274, color: "#ffe182" });
const _ln869 = overlay.addLine({ mode: "scaled", x1: 0.808, y1: 0.264, x2: 0.828, y2: 0.236, color: "#ffe182" });
const _ln870 = overlay.addLine({ mode: "scaled", x1: 0.759, y1: 0.282, x2: 0.759, y2: 0.23, color: "#ffe182" });
const _ln871 = overlay.addLine({ mode: "scaled", x1: 0.759, y1: 0.23, x2: 0.779, y2: 0.201, color: "#ffe182" });
const _ln872 = overlay.addLine({ mode: "scaled", x1: 0.759, y1: 0.23, x2: 0.739, y2: 0.201, color: "#ffe182" });
const _ln873 = overlay.addLine({ mode: "scaled", x1: 0.602, y1: 0.388, x2: 0.602, y2: 0.269, color: "#ffe182" });
const _ln874 = overlay.addLine({ mode: "scaled", x1: 0.602, y1: 0.269, x2: 0.647, y2: 0.204, color: "#ffe182" });
const _ln875 = overlay.addLine({ mode: "scaled", x1: 0.647, y1: 0.204, x2: 0.697, y2: 0.186, color: "#ffe182" });
const _ln876 = overlay.addLine({ mode: "scaled", x1: 0.697, y1: 0.186, x2: 0.731, y2: 0.196, color: "#ffe182" });
const _ln877 = overlay.addLine({ mode: "scaled", x1: 0.697, y1: 0.186, x2: 0.717, y2: 0.158, color: "#ffe182" });
const _ln878 = overlay.addLine({ mode: "scaled", x1: 0.647, y1: 0.204, x2: 0.647, y2: 0.152, color: "#ffe182" });
const _ln879 = overlay.addLine({ mode: "scaled", x1: 0.647, y1: 0.152, x2: 0.667, y2: 0.123, color: "#ffe182" });
const _ln880 = overlay.addLine({ mode: "scaled", x1: 0.647, y1: 0.152, x2: 0.627, y2: 0.123, color: "#ffe182" });
const _ln881 = overlay.addLine({ mode: "scaled", x1: 0.602, y1: 0.269, x2: 0.557, y2: 0.204, color: "#ffe182" });
const _ln882 = overlay.addLine({ mode: "scaled", x1: 0.557, y1: 0.204, x2: 0.557, y2: 0.152, color: "#ffe182" });
const _ln883 = overlay.addLine({ mode: "scaled", x1: 0.557, y1: 0.152, x2: 0.577, y2: 0.123, color: "#ffe182" });
const _ln884 = overlay.addLine({ mode: "scaled", x1: 0.557, y1: 0.152, x2: 0.537, y2: 0.123, color: "#ffe182" });
const _ln885 = overlay.addLine({ mode: "scaled", x1: 0.557, y1: 0.204, x2: 0.507, y2: 0.186, color: "#ffe182" });
const _ln886 = overlay.addLine({ mode: "scaled", x1: 0.507, y1: 0.186, x2: 0.487, y2: 0.158, color: "#ffe182" });
const _ln887 = overlay.addLine({ mode: "scaled", x1: 0.507, y1: 0.186, x2: 0.473, y2: 0.196, color: "#ffe182" });
const _ln888 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.533, x2: 0.398, y2: 0.388, color: "#ffe182" });
const _ln889 = overlay.addLine({ mode: "scaled", x1: 0.398, y1: 0.388, x2: 0.398, y2: 0.269, color: "#ffe182" });
const _ln890 = overlay.addLine({ mode: "scaled", x1: 0.398, y1: 0.269, x2: 0.443, y2: 0.204, color: "#ffe182" });
const _ln891 = overlay.addLine({ mode: "scaled", x1: 0.443, y1: 0.204, x2: 0.493, y2: 0.186, color: "#ffe182" });
const _ln892 = overlay.addLine({ mode: "scaled", x1: 0.493, y1: 0.186, x2: 0.527, y2: 0.196, color: "#ffe182" });
const _ln893 = overlay.addLine({ mode: "scaled", x1: 0.493, y1: 0.186, x2: 0.513, y2: 0.158, color: "#ffe182" });
const _ln894 = overlay.addLine({ mode: "scaled", x1: 0.443, y1: 0.204, x2: 0.443, y2: 0.152, color: "#ffe182" });
const _ln895 = overlay.addLine({ mode: "scaled", x1: 0.443, y1: 0.152, x2: 0.463, y2: 0.123, color: "#ffe182" });
const _ln896 = overlay.addLine({ mode: "scaled", x1: 0.443, y1: 0.152, x2: 0.423, y2: 0.123, color: "#ffe182" });
const _ln897 = overlay.addLine({ mode: "scaled", x1: 0.398, y1: 0.269, x2: 0.353, y2: 0.204, color: "#ffe182" });
const _ln898 = overlay.addLine({ mode: "scaled", x1: 0.353, y1: 0.204, x2: 0.353, y2: 0.152, color: "#ffe182" });
const _ln899 = overlay.addLine({ mode: "scaled", x1: 0.353, y1: 0.152, x2: 0.373, y2: 0.123, color: "#ffe182" });
const _ln900 = overlay.addLine({ mode: "scaled", x1: 0.353, y1: 0.152, x2: 0.333, y2: 0.123, color: "#ffe182" });
const _ln901 = overlay.addLine({ mode: "scaled", x1: 0.353, y1: 0.204, x2: 0.303, y2: 0.186, color: "#ffe182" });
const _ln902 = overlay.addLine({ mode: "scaled", x1: 0.303, y1: 0.186, x2: 0.283, y2: 0.158, color: "#ffe182" });
const _ln903 = overlay.addLine({ mode: "scaled", x1: 0.303, y1: 0.186, x2: 0.269, y2: 0.196, color: "#ffe182" });
const _ln904 = overlay.addLine({ mode: "scaled", x1: 0.398, y1: 0.388, x2: 0.287, y2: 0.347, color: "#ffe182" });
const _ln905 = overlay.addLine({ mode: "scaled", x1: 0.287, y1: 0.347, x2: 0.241, y2: 0.282, color: "#ffe182" });
const _ln906 = overlay.addLine({ mode: "scaled", x1: 0.241, y1: 0.282, x2: 0.241, y2: 0.23, color: "#ffe182" });
const _ln907 = overlay.addLine({ mode: "scaled", x1: 0.241, y1: 0.23, x2: 0.261, y2: 0.201, color: "#ffe182" });
const _ln908 = overlay.addLine({ mode: "scaled", x1: 0.241, y1: 0.23, x2: 0.221, y2: 0.201, color: "#ffe182" });
const _ln909 = overlay.addLine({ mode: "scaled", x1: 0.241, y1: 0.282, x2: 0.192, y2: 0.264, color: "#ffe182" });
const _ln910 = overlay.addLine({ mode: "scaled", x1: 0.192, y1: 0.264, x2: 0.172, y2: 0.236, color: "#ffe182" });
const _ln911 = overlay.addLine({ mode: "scaled", x1: 0.192, y1: 0.264, x2: 0.158, y2: 0.274, color: "#ffe182" });
const _ln912 = overlay.addLine({ mode: "scaled", x1: 0.287, y1: 0.347, x2: 0.21, y2: 0.368, color: "#ffe182" });
const _ln913 = overlay.addLine({ mode: "scaled", x1: 0.21, y1: 0.368, x2: 0.161, y2: 0.35, color: "#ffe182" });
const _ln914 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.35, x2: 0.141, y2: 0.321, color: "#ffe182" });
const _ln915 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.35, x2: 0.127, y2: 0.359, color: "#ffe182" });
const _ln916 = overlay.addLine({ mode: "scaled", x1: 0.21, y1: 0.368, x2: 0.176, y2: 0.408, color: "#ffe182" });
const _ln917 = overlay.addLine({ mode: "scaled", x1: 0.176, y1: 0.408, x2: 0.143, y2: 0.417, color: "#ffe182" });
const _ln918 = overlay.addLine({ mode: "scaled", x1: 0.176, y1: 0.408, x2: 0.173, y2: 0.443, color: "#ffe182" });
overlay.setSubtitle("We can get a tree.", { pos: "bottom", align: "center" });
await sleep(3.000);
overlay.setSubtitle("", { pos: "bottom", align: "center" });
await sleep(2.000);
overlay.setSubtitle("Iterations can possibly\nintroduce random noise into a fractal", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle("By changing a line into two", { pos: "bottom", align: "center" });
const _ln919 = overlay.addLine({ mode: "scaled", x1: 0, y1: 0.5, x2: 0.5, y2: 0.5, color: "#ffe182" });
const _ln920 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.5, x2: 1, y2: 0.5, color: "#ffe182" });
await overlay.textSleep();
overlay.setSubtitle("lines and adding some small error", { pos: "bottom", align: "center" });
overlay.setSubtitle("lines and adding some small error", { pos: "bottom", align: "center" });
await Promise.all([
  _ln919.morphTo({ mode: "scaled", x1: 0, y1: 0.5, x2: 0.665, y2: 0.68 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln920.morphTo({ mode: "scaled", x1: 0.665, y1: 0.68, x2: 1, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
const _ln921 = overlay.addLine({ mode: "scaled", x1: 0, y1: 0.5, x2: 0.041, y2: 0.494, color: "#ffe182" });
const _ln922 = overlay.addLine({ mode: "scaled", x1: 0.041, y1: 0.494, x2: 0.058, y2: 0.483, color: "#ffe182" });
const _ln923 = overlay.addLine({ mode: "scaled", x1: 0.058, y1: 0.483, x2: 0.083, y2: 0.481, color: "#ffe182" });
const _ln924 = overlay.addLine({ mode: "scaled", x1: 0.083, y1: 0.481, x2: 0.103, y2: 0.49, color: "#ffe182" });
const _ln925 = overlay.addLine({ mode: "scaled", x1: 0.103, y1: 0.49, x2: 0.131, y2: 0.492, color: "#ffe182" });
const _ln926 = overlay.addLine({ mode: "scaled", x1: 0.131, y1: 0.492, x2: 0.149, y2: 0.501, color: "#ffe182" });
const _ln927 = overlay.addLine({ mode: "scaled", x1: 0.149, y1: 0.501, x2: 0.165, y2: 0.528, color: "#ffe182" });
const _ln928 = overlay.addLine({ mode: "scaled", x1: 0.165, y1: 0.528, x2: 0.208, y2: 0.541, color: "#ffe182" });
const _ln929 = overlay.addLine({ mode: "scaled", x1: 0.208, y1: 0.541, x2: 0.233, y2: 0.515, color: "#ffe182" });
const _ln930 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.515, x2: 0.251, y2: 0.504, color: "#ffe182" });
const _ln931 = overlay.addLine({ mode: "scaled", x1: 0.251, y1: 0.504, x2: 0.261, y2: 0.491, color: "#ffe182" });
const _ln932 = overlay.addLine({ mode: "scaled", x1: 0.261, y1: 0.491, x2: 0.267, y2: 0.483, color: "#ffe182" });
const _ln933 = overlay.addLine({ mode: "scaled", x1: 0.267, y1: 0.483, x2: 0.27, y2: 0.471, color: "#ffe182" });
const _ln934 = overlay.addLine({ mode: "scaled", x1: 0.27, y1: 0.471, x2: 0.281, y2: 0.456, color: "#ffe182" });
const _ln935 = overlay.addLine({ mode: "scaled", x1: 0.281, y1: 0.456, x2: 0.295, y2: 0.457, color: "#ffe182" });
const _ln936 = overlay.addLine({ mode: "scaled", x1: 0.295, y1: 0.457, x2: 0.304, y2: 0.453, color: "#ffe182" });
const _ln937 = overlay.addLine({ mode: "scaled", x1: 0.304, y1: 0.453, x2: 0.308, y2: 0.453, color: "#ffe182" });
const _ln938 = overlay.addLine({ mode: "scaled", x1: 0.308, y1: 0.453, x2: 0.315, y2: 0.457, color: "#ffe182" });
const _ln939 = overlay.addLine({ mode: "scaled", x1: 0.315, y1: 0.457, x2: 0.326, y2: 0.455, color: "#ffe182" });
const _ln940 = overlay.addLine({ mode: "scaled", x1: 0.326, y1: 0.455, x2: 0.331, y2: 0.455, color: "#ffe182" });
const _ln941 = overlay.addLine({ mode: "scaled", x1: 0.331, y1: 0.455, x2: 0.345, y2: 0.458, color: "#ffe182" });
const _ln942 = overlay.addLine({ mode: "scaled", x1: 0.345, y1: 0.458, x2: 0.376, y2: 0.452, color: "#ffe182" });
const _ln943 = overlay.addLine({ mode: "scaled", x1: 0.376, y1: 0.452, x2: 0.38, y2: 0.456, color: "#ffe182" });
const _ln944 = overlay.addLine({ mode: "scaled", x1: 0.38, y1: 0.456, x2: 0.391, y2: 0.465, color: "#ffe182" });
const _ln945 = overlay.addLine({ mode: "scaled", x1: 0.391, y1: 0.465, x2: 0.399, y2: 0.47, color: "#ffe182" });
const _ln946 = overlay.addLine({ mode: "scaled", x1: 0.399, y1: 0.47, x2: 0.404, y2: 0.471, color: "#ffe182" });
const _ln947 = overlay.addLine({ mode: "scaled", x1: 0.404, y1: 0.471, x2: 0.412, y2: 0.474, color: "#ffe182" });
const _ln948 = overlay.addLine({ mode: "scaled", x1: 0.412, y1: 0.474, x2: 0.415, y2: 0.472, color: "#ffe182" });
const _ln949 = overlay.addLine({ mode: "scaled", x1: 0.415, y1: 0.472, x2: 0.417, y2: 0.47, color: "#ffe182" });
const _ln950 = overlay.addLine({ mode: "scaled", x1: 0.417, y1: 0.47, x2: 0.418, y2: 0.47, color: "#ffe182" });
const _ln951 = overlay.addLine({ mode: "scaled", x1: 0.418, y1: 0.47, x2: 0.421, y2: 0.468, color: "#ffe182" });
const _ln952 = overlay.addLine({ mode: "scaled", x1: 0.421, y1: 0.468, x2: 0.426, y2: 0.469, color: "#ffe182" });
const _ln953 = overlay.addLine({ mode: "scaled", x1: 0.426, y1: 0.469, x2: 0.427, y2: 0.479, color: "#ffe182" });
const _ln954 = overlay.addLine({ mode: "scaled", x1: 0.427, y1: 0.479, x2: 0.435, y2: 0.485, color: "#ffe182" });
const _ln955 = overlay.addLine({ mode: "scaled", x1: 0.435, y1: 0.485, x2: 0.434, y2: 0.494, color: "#ffe182" });
const _ln956 = overlay.addLine({ mode: "scaled", x1: 0.434, y1: 0.494, x2: 0.435, y2: 0.501, color: "#ffe182" });
const _ln957 = overlay.addLine({ mode: "scaled", x1: 0.435, y1: 0.501, x2: 0.442, y2: 0.501, color: "#ffe182" });
const _ln958 = overlay.addLine({ mode: "scaled", x1: 0.442, y1: 0.501, x2: 0.445, y2: 0.506, color: "#ffe182" });
const _ln959 = overlay.addLine({ mode: "scaled", x1: 0.445, y1: 0.506, x2: 0.453, y2: 0.51, color: "#ffe182" });
const _ln960 = overlay.addLine({ mode: "scaled", x1: 0.453, y1: 0.51, x2: 0.457, y2: 0.51, color: "#ffe182" });
const _ln961 = overlay.addLine({ mode: "scaled", x1: 0.457, y1: 0.51, x2: 0.464, y2: 0.523, color: "#ffe182" });
const _ln962 = overlay.addLine({ mode: "scaled", x1: 0.464, y1: 0.523, x2: 0.471, y2: 0.526, color: "#ffe182" });
const _ln963 = overlay.addLine({ mode: "scaled", x1: 0.471, y1: 0.526, x2: 0.489, y2: 0.535, color: "#ffe182" });
const _ln964 = overlay.addLine({ mode: "scaled", x1: 0.489, y1: 0.535, x2: 0.515, y2: 0.54, color: "#ffe182" });
const _ln965 = overlay.addLine({ mode: "scaled", x1: 0.515, y1: 0.54, x2: 0.521, y2: 0.539, color: "#ffe182" });
const _ln966 = overlay.addLine({ mode: "scaled", x1: 0.521, y1: 0.539, x2: 0.53, y2: 0.543, color: "#ffe182" });
const _ln967 = overlay.addLine({ mode: "scaled", x1: 0.53, y1: 0.543, x2: 0.533, y2: 0.544, color: "#ffe182" });
const _ln968 = overlay.addLine({ mode: "scaled", x1: 0.533, y1: 0.544, x2: 0.539, y2: 0.541, color: "#ffe182" });
const _ln969 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.541, x2: 0.559, y2: 0.546, color: "#ffe182" });
const _ln970 = overlay.addLine({ mode: "scaled", x1: 0.559, y1: 0.546, x2: 0.571, y2: 0.575, color: "#ffe182" });
const _ln971 = overlay.addLine({ mode: "scaled", x1: 0.571, y1: 0.575, x2: 0.606, y2: 0.567, color: "#ffe182" });
const _ln972 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.567, x2: 0.618, y2: 0.583, color: "#ffe182" });
const _ln973 = overlay.addLine({ mode: "scaled", x1: 0.618, y1: 0.583, x2: 0.622, y2: 0.591, color: "#ffe182" });
const _ln974 = overlay.addLine({ mode: "scaled", x1: 0.622, y1: 0.591, x2: 0.626, y2: 0.598, color: "#ffe182" });
const _ln975 = overlay.addLine({ mode: "scaled", x1: 0.626, y1: 0.598, x2: 0.63, y2: 0.602, color: "#ffe182" });
const _ln976 = overlay.addLine({ mode: "scaled", x1: 0.63, y1: 0.602, x2: 0.643, y2: 0.6, color: "#ffe182" });
const _ln977 = overlay.addLine({ mode: "scaled", x1: 0.643, y1: 0.6, x2: 0.65, y2: 0.609, color: "#ffe182" });
const _ln978 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.609, x2: 0.659, y2: 0.627, color: "#ffe182" });
const _ln979 = overlay.addLine({ mode: "scaled", x1: 0.659, y1: 0.627, x2: 0.664, y2: 0.63, color: "#ffe182" });
const _ln980 = overlay.addLine({ mode: "scaled", x1: 0.664, y1: 0.63, x2: 0.669, y2: 0.636, color: "#ffe182" });
const _ln981 = overlay.addLine({ mode: "scaled", x1: 0.669, y1: 0.636, x2: 0.67, y2: 0.645, color: "#ffe182" });
const _ln982 = overlay.addLine({ mode: "scaled", x1: 0.67, y1: 0.645, x2: 0.663, y2: 0.651, color: "#ffe182" });
const _ln983 = overlay.addLine({ mode: "scaled", x1: 0.663, y1: 0.651, x2: 0.668, y2: 0.669, color: "#ffe182" });
const _ln984 = overlay.addLine({ mode: "scaled", x1: 0.668, y1: 0.669, x2: 0.665, y2: 0.68, color: "#ffe182" });
const _ln985 = overlay.addLine({ mode: "scaled", x1: 0.665, y1: 0.68, x2: 0.668, y2: 0.679, color: "#ffe182" });
const _ln986 = overlay.addLine({ mode: "scaled", x1: 0.668, y1: 0.679, x2: 0.674, y2: 0.681, color: "#ffe182" });
const _ln987 = overlay.addLine({ mode: "scaled", x1: 0.674, y1: 0.681, x2: 0.684, y2: 0.678, color: "#ffe182" });
const _ln988 = overlay.addLine({ mode: "scaled", x1: 0.684, y1: 0.678, x2: 0.7, y2: 0.669, color: "#ffe182" });
const _ln989 = overlay.addLine({ mode: "scaled", x1: 0.7, y1: 0.669, x2: 0.699, y2: 0.661, color: "#ffe182" });
const _ln990 = overlay.addLine({ mode: "scaled", x1: 0.699, y1: 0.661, x2: 0.705, y2: 0.657, color: "#ffe182" });
const _ln991 = overlay.addLine({ mode: "scaled", x1: 0.705, y1: 0.657, x2: 0.711, y2: 0.655, color: "#ffe182" });
const _ln992 = overlay.addLine({ mode: "scaled", x1: 0.711, y1: 0.655, x2: 0.714, y2: 0.65, color: "#ffe182" });
const _ln993 = overlay.addLine({ mode: "scaled", x1: 0.714, y1: 0.65, x2: 0.716, y2: 0.643, color: "#ffe182" });
const _ln994 = overlay.addLine({ mode: "scaled", x1: 0.716, y1: 0.643, x2: 0.712, y2: 0.639, color: "#ffe182" });
const _ln995 = overlay.addLine({ mode: "scaled", x1: 0.712, y1: 0.639, x2: 0.71, y2: 0.633, color: "#ffe182" });
const _ln996 = overlay.addLine({ mode: "scaled", x1: 0.71, y1: 0.633, x2: 0.712, y2: 0.628, color: "#ffe182" });
const _ln997 = overlay.addLine({ mode: "scaled", x1: 0.712, y1: 0.628, x2: 0.713, y2: 0.626, color: "#ffe182" });
const _ln998 = overlay.addLine({ mode: "scaled", x1: 0.713, y1: 0.626, x2: 0.717, y2: 0.623, color: "#ffe182" });
const _ln999 = overlay.addLine({ mode: "scaled", x1: 0.717, y1: 0.623, x2: 0.722, y2: 0.622, color: "#ffe182" });
const _ln1000 = overlay.addLine({ mode: "scaled", x1: 0.722, y1: 0.622, x2: 0.723, y2: 0.618, color: "#ffe182" });
const _ln1001 = overlay.addLine({ mode: "scaled", x1: 0.723, y1: 0.618, x2: 0.727, y2: 0.611, color: "#ffe182" });
const _ln1002 = overlay.addLine({ mode: "scaled", x1: 0.727, y1: 0.611, x2: 0.733, y2: 0.601, color: "#ffe182" });
const _ln1003 = overlay.addLine({ mode: "scaled", x1: 0.733, y1: 0.601, x2: 0.732, y2: 0.597, color: "#ffe182" });
const _ln1004 = overlay.addLine({ mode: "scaled", x1: 0.732, y1: 0.597, x2: 0.732, y2: 0.596, color: "#ffe182" });
const _ln1005 = overlay.addLine({ mode: "scaled", x1: 0.732, y1: 0.596, x2: 0.737, y2: 0.594, color: "#ffe182" });
const _ln1006 = overlay.addLine({ mode: "scaled", x1: 0.737, y1: 0.594, x2: 0.743, y2: 0.585, color: "#ffe182" });
const _ln1007 = overlay.addLine({ mode: "scaled", x1: 0.743, y1: 0.585, x2: 0.742, y2: 0.58, color: "#ffe182" });
const _ln1008 = overlay.addLine({ mode: "scaled", x1: 0.742, y1: 0.58, x2: 0.744, y2: 0.574, color: "#ffe182" });
const _ln1009 = overlay.addLine({ mode: "scaled", x1: 0.744, y1: 0.574, x2: 0.745, y2: 0.569, color: "#ffe182" });
const _ln1010 = overlay.addLine({ mode: "scaled", x1: 0.745, y1: 0.569, x2: 0.746, y2: 0.566, color: "#ffe182" });
const _ln1011 = overlay.addLine({ mode: "scaled", x1: 0.746, y1: 0.566, x2: 0.75, y2: 0.56, color: "#ffe182" });
const _ln1012 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.56, x2: 0.751, y2: 0.558, color: "#ffe182" });
const _ln1013 = overlay.addLine({ mode: "scaled", x1: 0.751, y1: 0.558, x2: 0.753, y2: 0.556, color: "#ffe182" });
const _ln1014 = overlay.addLine({ mode: "scaled", x1: 0.753, y1: 0.556, x2: 0.754, y2: 0.55, color: "#ffe182" });
const _ln1015 = overlay.addLine({ mode: "scaled", x1: 0.754, y1: 0.55, x2: 0.754, y2: 0.548, color: "#ffe182" });
const _ln1016 = overlay.addLine({ mode: "scaled", x1: 0.754, y1: 0.548, x2: 0.755, y2: 0.546, color: "#ffe182" });
const _ln1017 = overlay.addLine({ mode: "scaled", x1: 0.755, y1: 0.546, x2: 0.759, y2: 0.542, color: "#ffe182" });
const _ln1018 = overlay.addLine({ mode: "scaled", x1: 0.759, y1: 0.542, x2: 0.761, y2: 0.542, color: "#ffe182" });
const _ln1019 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.542, x2: 0.765, y2: 0.542, color: "#ffe182" });
const _ln1020 = overlay.addLine({ mode: "scaled", x1: 0.765, y1: 0.542, x2: 0.771, y2: 0.541, color: "#ffe182" });
const _ln1021 = overlay.addLine({ mode: "scaled", x1: 0.771, y1: 0.541, x2: 0.772, y2: 0.542, color: "#ffe182" });
const _ln1022 = overlay.addLine({ mode: "scaled", x1: 0.772, y1: 0.542, x2: 0.776, y2: 0.544, color: "#ffe182" });
const _ln1023 = overlay.addLine({ mode: "scaled", x1: 0.776, y1: 0.544, x2: 0.779, y2: 0.545, color: "#ffe182" });
const _ln1024 = overlay.addLine({ mode: "scaled", x1: 0.779, y1: 0.545, x2: 0.789, y2: 0.55, color: "#ffe182" });
const _ln1025 = overlay.addLine({ mode: "scaled", x1: 0.789, y1: 0.55, x2: 0.795, y2: 0.558, color: "#ffe182" });
const _ln1026 = overlay.addLine({ mode: "scaled", x1: 0.795, y1: 0.558, x2: 0.806, y2: 0.557, color: "#ffe182" });
const _ln1027 = overlay.addLine({ mode: "scaled", x1: 0.806, y1: 0.557, x2: 0.808, y2: 0.566, color: "#ffe182" });
const _ln1028 = overlay.addLine({ mode: "scaled", x1: 0.808, y1: 0.566, x2: 0.816, y2: 0.577, color: "#ffe182" });
const _ln1029 = overlay.addLine({ mode: "scaled", x1: 0.816, y1: 0.577, x2: 0.834, y2: 0.587, color: "#ffe182" });
const _ln1030 = overlay.addLine({ mode: "scaled", x1: 0.834, y1: 0.587, x2: 0.841, y2: 0.584, color: "#ffe182" });
const _ln1031 = overlay.addLine({ mode: "scaled", x1: 0.841, y1: 0.584, x2: 0.852, y2: 0.578, color: "#ffe182" });
const _ln1032 = overlay.addLine({ mode: "scaled", x1: 0.852, y1: 0.578, x2: 0.859, y2: 0.577, color: "#ffe182" });
const _ln1033 = overlay.addLine({ mode: "scaled", x1: 0.859, y1: 0.577, x2: 0.864, y2: 0.578, color: "#ffe182" });
const _ln1034 = overlay.addLine({ mode: "scaled", x1: 0.864, y1: 0.578, x2: 0.868, y2: 0.577, color: "#ffe182" });
const _ln1035 = overlay.addLine({ mode: "scaled", x1: 0.868, y1: 0.577, x2: 0.872, y2: 0.574, color: "#ffe182" });
const _ln1036 = overlay.addLine({ mode: "scaled", x1: 0.872, y1: 0.574, x2: 0.877, y2: 0.57, color: "#ffe182" });
const _ln1037 = overlay.addLine({ mode: "scaled", x1: 0.877, y1: 0.57, x2: 0.895, y2: 0.557, color: "#ffe182" });
const _ln1038 = overlay.addLine({ mode: "scaled", x1: 0.895, y1: 0.557, x2: 0.912, y2: 0.56, color: "#ffe182" });
const _ln1039 = overlay.addLine({ mode: "scaled", x1: 0.912, y1: 0.56, x2: 0.918, y2: 0.562, color: "#ffe182" });
const _ln1040 = overlay.addLine({ mode: "scaled", x1: 0.918, y1: 0.562, x2: 0.924, y2: 0.571, color: "#ffe182" });
const _ln1041 = overlay.addLine({ mode: "scaled", x1: 0.924, y1: 0.571, x2: 0.936, y2: 0.561, color: "#ffe182" });
const _ln1042 = overlay.addLine({ mode: "scaled", x1: 0.936, y1: 0.561, x2: 0.949, y2: 0.545, color: "#ffe182" });
const _ln1043 = overlay.addLine({ mode: "scaled", x1: 0.949, y1: 0.545, x2: 0.947, y2: 0.532, color: "#ffe182" });
const _ln1044 = overlay.addLine({ mode: "scaled", x1: 0.947, y1: 0.532, x2: 0.948, y2: 0.524, color: "#ffe182" });
const _ln1045 = overlay.addLine({ mode: "scaled", x1: 0.948, y1: 0.524, x2: 0.949, y2: 0.505, color: "#ffe182" });
const _ln1046 = overlay.addLine({ mode: "scaled", x1: 0.949, y1: 0.505, x2: 0.963, y2: 0.5, color: "#ffe182" });
const _ln1047 = overlay.addLine({ mode: "scaled", x1: 0.963, y1: 0.5, x2: 0.983, y2: 0.497, color: "#ffe182" });
const _ln1048 = overlay.addLine({ mode: "scaled", x1: 0.983, y1: 0.497, x2: 1, y2: 0.5, color: "#ffe182" });
overlay.setSubtitle("you can get fractals looking like\na coastline.", { pos: "bottom", align: "center" });
await Promise.all([
  _ln919.morphTo({ mode: "scaled", x1: 0, y1: 0.5, x2: 0, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln920.morphTo({ mode: "scaled", x1: 1, y1: 0.5, x2: 1, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
overlay.setSubtitle("", { pos: "bottom", align: "center" });
await sleep(1.000);
overlay.setSubtitle("A similar process could\ncreate clouds, mountains, and lots of\nother shapes from nature", { pos: "bottom", align: "center" });
await overlay.textSleep();
await xaos.resetTutorial();
await xaos.setSolidGuessRange(65536);
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFilter("stereogram", false);
await xaos.setFilter("dynres", false);
await xaos.setFilter("edge", true);
await xaos.setFilter("edge", true);
await xaos.setFilter("blur", true);
await xaos.setFormula("mandel");
overlay.display();
await xaos.setMaxIterations(1);
overlay.setSubtitle("Undoubtedly the most famous fractal is..", { pos: "bottom", align: "center" });
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.75", y: "0", span: 1.000000000000e-01 });
await xaos.waitComplete();
await xaos.setView({ x: "-0.75", y: "0", span: 2.500000000000e+00 });
await xaos.waitComplete();
await xaos.setMaxIterations(2);
await xaos.waitComplete();
await xaos.setMaxIterations(3);
await xaos.waitComplete();
await xaos.setMaxIterations(4);
await xaos.waitComplete();
await xaos.setMaxIterations(5);
await xaos.waitComplete();
await xaos.setMaxIterations(6);
await xaos.waitComplete();
overlay.display();
await xaos.setMaxIterations(8);
await xaos.waitComplete();
await xaos.setMaxIterations(10);
await xaos.waitComplete();
await xaos.setMaxIterations(12);
await xaos.waitComplete();
await xaos.setMaxIterations(14);
await xaos.waitComplete();
await xaos.setMaxIterations(20);
await xaos.waitComplete();
await xaos.setMaxIterations(30);
await xaos.waitComplete();
await xaos.setMaxIterations(200);
await xaos.waitComplete();
await xaos.setFilter("edge", false);
await xaos.waitComplete();
overlay.setSubtitle("The Mandelbrot Set", { pos: "bottom", align: "center" });
await sleep(3.000);
overlay.display();
await sleep(1.000);
overlay.display();
overlay.setSubtitle("It is generated from\na very simple formula,", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("z=z^2+c", { pos: "bottom", align: "center" });
await sleep(3.000);
overlay.display();
overlay.setSubtitle("but it is one of the\nmost beautiful fractals.", { pos: "bottom", align: "center" });
await overlay.textSleep();
await xaos.setView({ x: "-0", y: "0", span: 3.000000000000e-01 });
await xaos.waitComplete();
overlay.display();
await xaos.setView({ x: "0.0", y: "0.0", span: 3.000000000000e-01 });
overlay.setSubtitle("Since the Mandelbrot set is a fractal,", { pos: "bottom", align: "center" });
await xaos.setFilter("blur", false);
await xaos.morphView({ x: "-0.75", y: "0", span: 2.500000000000e+00 }, { duration: 5.000, easing: ease.smoothInOut });
overlay.display();
await xaos.waitComplete();
overlay.setSubtitle("its boundaries contain", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("miniature copies of\nthe whole set.", { pos: "bottom", align: "center" });
await xaos.setPeriodicity(false);
await xaos.morphView({ x: "-1.76329", y: "-0.00180622", span: 4.807620000000e-02 }, { duration: 4.000, easing: ease.smoothInOut });
overlay.display();
await xaos.waitComplete();
overlay.setSubtitle("This is the largest one, about 50\ntimes smaller than the entire set.", { pos: "bottom", align: "center" });
await overlay.textSleep();
await xaos.setPeriodicity(true);
overlay.display();
await sleep(1.000);
overlay.setSubtitle("The Mandelbrot set is\nnot completely self similar,", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("so each miniature\ncopy is different.", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.morphView({ x: "-1.78384796", y: "-0.0156186314", span: 3.286085530000e-05 }, { duration: 5.000, easing: ease.smoothInOut });
await xaos.waitComplete();
overlay.setSubtitle("This one is about 76,000 times\nsmaller than the whole.", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("Copies in different parts\nof the set differ more.", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ algo: "xaos-0", seed: 344773041, phase: 0.0000 });
await xaos.setPeriodicity(true);
await xaos.setMaxIterations(600);
await xaos.setAngle(206.0000);
await xaos.setView({ x: "-0.69697092226", y: "-0.44313598753", span: 2.110234259700e-07 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1322755214, phase: 0.0000 });
await xaos.setAngle(276.0000);
await xaos.setView({ x: "-0.1797721", y: "-0.8418266", span: 1.259123000000e-03 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-2", seed: 420905417, phase: 0.0000 });
await xaos.setAngle(0.0000);
await xaos.setFormula("mandel");
await xaos.setMaxIterations(520);
await xaos.setView({ x: "-0.76938957", y: "-0.11612439", span: 3.879837000000e-04 });
await sleep(3.000);
await xaos.setColoring({ out: "iter" });
await xaos.setPalette({ algo: "xaos-0", seed: 2003101440, phase: 0.0000 });
await xaos.setAngle(220.0000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(204);
await xaos.setView({ x: "0.3146669", y: "-0.02931828", span: 1.555872000000e-03 });
await sleep(3.000);
await xaos.setAngle(0.0000);
await xaos.setPalette({ algo: "xaos-0", seed: 739115845, phase: 0.0000 });
await xaos.setFormula("mandel");
await xaos.setMaxIterations(170);
overlay.display();
overlay.setSubtitle("The boundaries don't just contain\ncopies of the whole set,", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("but a truly infinite variety\nof different shapes.", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("Some of them are surprisingly\nsimilar to those found in nature:", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("you can see trees,", { pos: "bottom", align: "center" });
await xaos.morphView({ x: "-0.354983", y: "0.638129", span: 1.452660000000e-02 }, { duration: 7.000, easing: ease.smoothInOut });
overlay.display();
await xaos.waitComplete();
await sleep(1.000);
await xaos.setPalette({ algo: "xaos-0", seed: 650671357, phase: 0.0000 });
await xaos.setAngle(0.0000);
await xaos.setColoring({ out: "smooth" });
await xaos.setView({ x: "-0.209751", y: "-1.10856", span: 2.780410000000e-02 });
overlay.setSubtitle("rivers with lakes,", { pos: "bottom", align: "center", color: "#f5f7fc" });
await sleep(1.000);
await xaos.morphView({ x: "-0.075401", y: "-0.89142", span: 2.150100000000e-01 }, { duration: 10.000, easing: ease.smoothInOut });
await xaos.morphView({ x: "-0.08732", y: "-0.0515", span: 2.866000000000e+00 }, { duration: 5.000, easing: ease.smoothInOut });
overlay.display();
await xaos.waitComplete();
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFilter("starfield", true);
await xaos.setMaxIterations(139);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setView({ x: "0.23616578", y: "-0.56339523", span: 5.498264800000e-04 });
overlay.display();
overlay.setSubtitle("galaxies,", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
await xaos.setFilter("starfield", false);
await xaos.setFilter("palette", true);
await xaos.setPalette({ algo: "xaos-0", seed: 477945530, phase: 0.0000 });
await xaos.setPeriodicity(true);
await xaos.setPalette({ cycleSpeed: -17.0000, cycleEnabled: undefined });
await xaos.setAngle(0.0000);
await xaos.setMaxIterations(46);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zmag" });
await xaos.setSolidGuessRange(3);
await xaos.setPlane("mu");
await xaos.setView({ x: "-1.780499", y: "-0.002199366", span: 4.793186000000e-03 });
await xaos.waitComplete();
overlay.setSubtitle("and waterfalls.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await xaos.setPalette({ cycleEnabled: true });
await sleep(6.000);
overlay.display();
await xaos.setFilter("palette", false);
await xaos.setPalette({ cycleEnabled: false });
await xaos.setPalette({ algo: "xaos-0", seed: 155652149, phase: 0.0000 });
await xaos.setMaxIterations(127);
await xaos.setColoring({ in: "zero" });
await xaos.setView({ x: "0.19232992", y: "0.59284158", span: 1.547890100000e-04 });
overlay.setSubtitle("The Mandelbrot set also contains many\ncompletely novel shapes.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
await xaos.setMaxIterations(144);
await xaos.setColoring({ out: "iter+real" });
await xaos.setColoring({ in: "zero" });
await xaos.setView({ x: "0.294490997", y: "-0.0163372737", span: 1.387262420000e-05 });
await sleep(2.000);
await xaos.morphView({ x: "0.2944910925", y: "-0.01633561217", span: 1.083571743000e-06 }, { duration: 3.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1750754674, phase: 0.0000 });
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setView({ x: "-0.56159435", y: "0.64187615", span: 4.367015100000e-04 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1499405657, phase: 0.0000 });
await xaos.setAngle(7.2400);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter+real" });
await xaos.setColoring({ in: "zmag" });
await xaos.setPlane("mu");
await xaos.setView({ x: "-1.94257718066647", y: "-1.77233397601984E-05", span: 2.498640324592e-11, spanY: 2.498640334787e-11 });
await sleep(2.000);
await xaos.morphView({ x: "-1.9425771806688", y: "-1.7723339490488E-05", span: 1.477119637543e-10, spanY: 1.477119655456e-10 }, { duration: 4.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await xaos.setPalette({ algo: "xaos-0", seed: 780175578, phase: 0.0000 });
await xaos.setAngle(0.0000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setView({ x: "0.2989409252714", y: "-0.01731148436377", span: 1.153372743612e-09, spanY: 1.153372744112e-09 });
await sleep(3.000);
await sleep(1.000);
await xaos.waitComplete();
await xaos.morphView({ x: "-0.75", y: "0", span: 2.500000000000e+00 }, { duration: 25.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await xaos.resetTutorial();
await xaos.setSolidGuessRange(65536);
await xaos.setPalette({ algo: "xaos-1", seed: 1449951317, phase: 0.0000 });
await xaos.setView({ x: "-0.22311", y: "-0.018983", span: 5.477900000000e-01 });
overlay.setSubtitle("An introduction to fractals\n\nChapter 2-Julia", { pos: "center", align: "center" });
await sleep(5.000);
overlay.display();
await xaos.morphView({ x: "-0.75", y: "0.0", span: 2.500000000000e+00 }, { duration: 2.000, easing: ease.smoothInOut });
overlay.setSubtitle("The Mandelbrot set is not the only\nfractal generated by the formula:\nz=z^2+c", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("The other is...", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setFastJulia(true);
await xaos.setJuliaPreviewSeed({ re: "-0.75470740436081123169", im: "0.27208353381654335628" });
overlay.display();
overlay.setSubtitle("the Julia set", { pos: "bottom", align: "center" });
await sleep(3.000);
overlay.display();
overlay.setSubtitle("There is not just one Julia set,", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("but an infinite\nvariety of them.", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("Each is constructed from a \"seed\",", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("which is a point selected \nfrom the Mandelbrot set.", { pos: "bottom", align: "center" });
const _ln1049 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ffe182" });
const _ln1050 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ffe182" });
const _ln1051 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ffe182" });
const _ln1052 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ffe182" });
await Promise.all([
  _ln1049.morphTo({ mode: "complex", x1: "-0.788041", y1: "0.23875", x2: "-0.788041", y2: "0.305417" }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln1050.morphTo({ mode: "complex", x1: "-0.788041", y1: "0.305417", x2: "-0.721374", y2: "0.305417" }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln1051.morphTo({ mode: "complex", x1: "-0.788041", y1: "0.23875", x2: "-0.721374", y2: "0.23875" }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln1052.morphTo({ mode: "complex", x1: "-0.721374", y1: "0.305417", x2: "-0.721374", y2: "0.23875" }, { duration: 0.500, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
overlay.setSubtitle("The Mandelbrot set can be seen\nas a map of various Julia sets.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle("Points inside the Mandelbrot set\ncorrespond to Julias with large\nconnected black areas,", { pos: "bottom", align: "center", color: "#f5f7fc" });
await Promise.all([
  xaos.morphJulia({ re: "0", im: "0" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1049.morphTo({ mode: "complex", x1: "-0.0333333", y1: "-0.0333333", x2: "-0.0333333", y2: "0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1050.morphTo({ mode: "complex", x1: "-0.0333333", y1: "0.0333333", x2: "0.0333333", y2: "0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1051.morphTo({ mode: "complex", x1: "-0.0333333", y1: "-0.0333333", x2: "0.0333333", y2: "-0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1052.morphTo({ mode: "complex", x1: "0.0333333", y1: "0.0333333", x2: "0.0333333", y2: "-0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
overlay.setSubtitle("whereas points outside the Mandelbrot set\ncorrespond to disconnected Julias.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await Promise.all([
  xaos.morphJulia({ re: "-0.76053779069767441922", im: "-0.16250000000000001043" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1049.morphTo({ mode: "complex", x1: "-0.793871", y1: "-0.195833", x2: "-0.793871", y2: "-0.129167" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1050.morphTo({ mode: "complex", x1: "-0.793871", y1: "-0.129167", x2: "-0.727204", y2: "-0.129167" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1051.morphTo({ mode: "complex", x1: "-0.793871", y1: "-0.195833", x2: "-0.727204", y2: "-0.195833" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1052.morphTo({ mode: "complex", x1: "-0.727204", y1: "-0.129167", x2: "-0.727204", y2: "-0.195833" }, { duration: 1.000, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
overlay.setSubtitle("The most interesting Julias have\ntheir seed just at the boundaries of\nthe Mandelbrot set.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
await xaos.setJuliaPreviewSeed({ re: "0.36700581395348844398", im: "0.025" });
const _ln1053 = overlay.addLine({ mode: "complex", x1: "0.333672", y1: "-0.00833333", x2: "0.333672", y2: "0.0583333", color: "#f5f7fc" });
const _ln1054 = overlay.addLine({ mode: "complex", x1: "0.333672", y1: "0.0583333", x2: "0.400339", y2: "0.0583333", color: "#f5f7fc" });
const _ln1055 = overlay.addLine({ mode: "complex", x1: "0.333672", y1: "-0.00833333", x2: "0.400339", y2: "-0.00833333", color: "#f5f7fc" });
const _ln1056 = overlay.addLine({ mode: "complex", x1: "0.400339", y1: "0.0583333", x2: "0.400339", y2: "-0.00833333", color: "#f5f7fc" });
await Promise.all([
  xaos.morphJulia({ re: "0.33539244186046518622", im: "-0.0125" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1053.morphTo({ mode: "complex", x1: "0.302059", y1: "-0.0458333", x2: "0.302059", y2: "0.0208333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1054.morphTo({ mode: "complex", x1: "0.302059", y1: "0.0208333", x2: "0.368726", y2: "0.0208333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1055.morphTo({ mode: "complex", x1: "0.302059", y1: "-0.0458333", x2: "0.368726", y2: "-0.0458333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1056.morphTo({ mode: "complex", x1: "0.368726", y1: "0.0208333", x2: "0.368726", y2: "-0.0458333" }, { duration: 1.000, easing: ease.smoothInOut }),
]);
await Promise.all([
  xaos.morphJulia({ re: "0.3775436046511628633", im: "-0.6125" }, { duration: 1.000, easing: ease.linear }),
  _ln1053.morphTo({ mode: "complex", x1: "0.34421", y1: "-0.645833", x2: "0.34421", y2: "-0.579167" }, { duration: 1.000, easing: ease.linear }),
  _ln1054.morphTo({ mode: "complex", x1: "0.34421", y1: "-0.579167", x2: "0.410877", y2: "-0.579167" }, { duration: 1.000, easing: ease.linear }),
  _ln1055.morphTo({ mode: "complex", x1: "0.34421", y1: "-0.645833", x2: "0.410877", y2: "-0.645833" }, { duration: 1.000, easing: ease.linear }),
  _ln1056.morphTo({ mode: "complex", x1: "0.410877", y1: "-0.579167", x2: "0.410877", y2: "-0.645833" }, { duration: 1.000, easing: ease.linear }),
]);
await Promise.all([
  xaos.morphJulia({ re: "-0.086119186046511585078", im: "-0.975" }, { duration: 1.000, easing: ease.linear }),
  _ln1053.morphTo({ mode: "complex", x1: "-0.119453", y1: "-1.00833", x2: "-0.119453", y2: "-0.941667" }, { duration: 1.000, easing: ease.linear }),
  _ln1054.morphTo({ mode: "complex", x1: "-0.119453", y1: "-0.941667", x2: "-0.0527859", y2: "-0.941667" }, { duration: 1.000, easing: ease.linear }),
  _ln1055.morphTo({ mode: "complex", x1: "-0.119453", y1: "-1.00833", x2: "-0.0527859", y2: "-1.00833" }, { duration: 1.000, easing: ease.linear }),
  _ln1056.morphTo({ mode: "complex", x1: "-0.0527859", y1: "-0.941667", x2: "-0.0527859", y2: "-1.00833" }, { duration: 1.000, easing: ease.linear }),
]);
await Promise.all([
  xaos.morphJulia({ re: "-0.59193313953488371076", im: "-0.65" }, { duration: 1.000, easing: ease.linear }),
  _ln1053.morphTo({ mode: "complex", x1: "-0.625266", y1: "-0.683333", x2: "-0.625266", y2: "-0.616667" }, { duration: 1.000, easing: ease.linear }),
  _ln1054.morphTo({ mode: "complex", x1: "-0.625266", y1: "-0.616667", x2: "-0.5586", y2: "-0.616667" }, { duration: 1.000, easing: ease.linear }),
  _ln1055.morphTo({ mode: "complex", x1: "-0.625266", y1: "-0.683333", x2: "-0.5586", y2: "-0.683333" }, { duration: 1.000, easing: ease.linear }),
  _ln1056.morphTo({ mode: "complex", x1: "-0.5586", y1: "-0.616667", x2: "-0.5586", y2: "-0.683333" }, { duration: 1.000, easing: ease.linear }),
]);
await Promise.all([
  xaos.morphJulia({ re: "-0.76053779069767441922", im: "-0.1375" }, { duration: 1.000, easing: ease.linear }),
  _ln1053.morphTo({ mode: "complex", x1: "-0.793871", y1: "-0.170833", x2: "-0.793871", y2: "-0.104167" }, { duration: 1.000, easing: ease.linear }),
  _ln1054.morphTo({ mode: "complex", x1: "-0.793871", y1: "-0.104167", x2: "-0.727204", y2: "-0.104167" }, { duration: 1.000, easing: ease.linear }),
  _ln1055.morphTo({ mode: "complex", x1: "-0.793871", y1: "-0.170833", x2: "-0.727204", y2: "-0.170833" }, { duration: 1.000, easing: ease.linear }),
  _ln1056.morphTo({ mode: "complex", x1: "-0.727204", y1: "-0.104167", x2: "-0.727204", y2: "-0.170833" }, { duration: 1.000, easing: ease.linear }),
]);
await Promise.all([
  xaos.morphJulia({ re: "-0.77107558139534883854", im: "0.175" }, { duration: 1.000, easing: ease.linear }),
  _ln1053.morphTo({ mode: "complex", x1: "-0.804409", y1: "0.141667", x2: "-0.804409", y2: "0.208333" }, { duration: 1.000, easing: ease.linear }),
  _ln1054.morphTo({ mode: "complex", x1: "-0.804409", y1: "0.208333", x2: "-0.737742", y2: "0.208333" }, { duration: 1.000, easing: ease.linear }),
  _ln1055.morphTo({ mode: "complex", x1: "-0.804409", y1: "0.141667", x2: "-0.737742", y2: "0.141667" }, { duration: 1.000, easing: ease.linear }),
  _ln1056.morphTo({ mode: "complex", x1: "-0.737742", y1: "0.208333", x2: "-0.737742", y2: "0.141667" }, { duration: 1.000, easing: ease.linear }),
]);
await Promise.all([
  xaos.morphJulia({ re: "-0.57085755813953487222", im: "0.6625" }, { duration: 1.000, easing: ease.linear }),
  _ln1053.morphTo({ mode: "complex", x1: "-0.604191", y1: "0.629167", x2: "-0.604191", y2: "0.695833" }, { duration: 1.000, easing: ease.linear }),
  _ln1054.morphTo({ mode: "complex", x1: "-0.604191", y1: "0.695833", x2: "-0.537524", y2: "0.695833" }, { duration: 1.000, easing: ease.linear }),
  _ln1055.morphTo({ mode: "complex", x1: "-0.604191", y1: "0.629167", x2: "-0.537524", y2: "0.629167" }, { duration: 1.000, easing: ease.linear }),
  _ln1056.morphTo({ mode: "complex", x1: "-0.537524", y1: "0.695833", x2: "-0.537524", y2: "0.629167" }, { duration: 1.000, easing: ease.linear }),
]);
await Promise.all([
  xaos.morphJulia({ re: "-0.10719476744186042373", im: "0.925" }, { duration: 1.000, easing: ease.linear }),
  _ln1053.morphTo({ mode: "complex", x1: "-0.140528", y1: "0.891667", x2: "-0.140528", y2: "0.958333" }, { duration: 1.000, easing: ease.linear }),
  _ln1054.morphTo({ mode: "complex", x1: "-0.140528", y1: "0.958333", x2: "-0.0738614", y2: "0.958333" }, { duration: 1.000, easing: ease.linear }),
  _ln1055.morphTo({ mode: "complex", x1: "-0.140528", y1: "0.891667", x2: "-0.0738614", y2: "0.891667" }, { duration: 1.000, easing: ease.linear }),
  _ln1056.morphTo({ mode: "complex", x1: "-0.0738614", y1: "0.958333", x2: "-0.0738614", y2: "0.891667" }, { duration: 1.000, easing: ease.linear }),
]);
await Promise.all([
  xaos.morphJulia({ re: "0.34593023255813960533", im: "0.625" }, { duration: 1.000, easing: ease.linear }),
  _ln1053.morphTo({ mode: "complex", x1: "0.312597", y1: "0.591667", x2: "0.312597", y2: "0.658333" }, { duration: 1.000, easing: ease.linear }),
  _ln1054.morphTo({ mode: "complex", x1: "0.312597", y1: "0.658333", x2: "0.379264", y2: "0.658333" }, { duration: 1.000, easing: ease.linear }),
  _ln1055.morphTo({ mode: "complex", x1: "0.312597", y1: "0.591667", x2: "0.379264", y2: "0.591667" }, { duration: 1.000, easing: ease.linear }),
  _ln1056.morphTo({ mode: "complex", x1: "0.379264", y1: "0.658333", x2: "0.379264", y2: "0.591667" }, { duration: 1.000, easing: ease.linear }),
]);
await Promise.all([
  xaos.morphJulia({ re: "0.28270348837209308981", im: "0" }, { duration: 1.000, easing: ease.linear }),
  _ln1053.morphTo({ mode: "complex", x1: "0.24937", y1: "-0.0333333", x2: "0.24937", y2: "0.0333333" }, { duration: 1.000, easing: ease.linear }),
  _ln1054.morphTo({ mode: "complex", x1: "0.24937", y1: "0.0333333", x2: "0.316037", y2: "0.0333333" }, { duration: 1.000, easing: ease.linear }),
  _ln1055.morphTo({ mode: "complex", x1: "0.24937", y1: "-0.0333333", x2: "0.316037", y2: "-0.0333333" }, { duration: 1.000, easing: ease.linear }),
  _ln1056.morphTo({ mode: "complex", x1: "0.316037", y1: "0.0333333", x2: "0.316037", y2: "-0.0333333" }, { duration: 1.000, easing: ease.linear }),
]);
await Promise.all([
  xaos.morphJulia({ re: "0.36700581395348844398", im: "0.025" }, { duration: 1.000, easing: ease.linear }),
  _ln1053.morphTo({ mode: "complex", x1: "0.333672", y1: "-0.00833333", x2: "0.333672", y2: "0.0583333" }, { duration: 1.000, easing: ease.linear }),
  _ln1054.morphTo({ mode: "complex", x1: "0.333672", y1: "0.0583333", x2: "0.400339", y2: "0.0583333" }, { duration: 1.000, easing: ease.linear }),
  _ln1055.morphTo({ mode: "complex", x1: "0.333672", y1: "-0.00833333", x2: "0.400339", y2: "-0.00833333" }, { duration: 1.000, easing: ease.linear }),
  _ln1056.morphTo({ mode: "complex", x1: "0.400339", y1: "0.0583333", x2: "0.400339", y2: "-0.00833333" }, { duration: 1.000, easing: ease.linear }),
]);
await Promise.all([
  xaos.morphJulia({ re: "0.36700581395348844398", im: "0.025" }, { duration: 1.000, easing: ease.linear }),
  _ln1053.morphTo({ mode: "complex", x1: "0.333672", y1: "-0.00833333", x2: "0.333672", y2: "0.0583333" }, { duration: 1.000, easing: ease.linear }),
  _ln1054.morphTo({ mode: "complex", x1: "0.333672", y1: "0.0583333", x2: "0.400339", y2: "0.0583333" }, { duration: 1.000, easing: ease.linear }),
  _ln1055.morphTo({ mode: "complex", x1: "0.333672", y1: "-0.00833333", x2: "0.400339", y2: "-0.00833333" }, { duration: 1.000, easing: ease.linear }),
  _ln1056.morphTo({ mode: "complex", x1: "0.400339", y1: "0.0583333", x2: "0.400339", y2: "-0.00833333" }, { duration: 1.000, easing: ease.linear }),
]);
await xaos.setFastJulia(false);
await xaos.waitComplete();
overlay.setSubtitle("The theme of a Julia set also\ndepends heavily on the seed point\nyou choose.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await Promise.all([
  _ln1053.morphTo({ mode: "screen", x1: 1, y1: 0, x2: 1, y2: 0 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln1054.morphTo({ mode: "screen", x1: 1, y1: 0, x2: 1, y2: 0 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln1055.morphTo({ mode: "screen", x1: 1, y1: 0, x2: 1, y2: 0 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln1056.morphTo({ mode: "screen", x1: 1, y1: 0, x2: 1, y2: 0 }, { duration: 0.500, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("When you zoom in\nto the Mandelbrot set, you will get\na very thematically similar fractal", { pos: "bottom", align: "center", color: "#f5f7fc" });
await sleep(0.500);
await xaos.setPalette({ algo: "xaos-1", seed: 179327363, phase: 0.0000 });
await xaos.morphView({ x: "-0.563733", y: "-0.642253", span: 1.933720000000e-02 }, { duration: 5.000, easing: ease.smoothInOut });
overlay.display();
await xaos.waitComplete();
overlay.display();
overlay.setSubtitle("when switching to the\ncorresponding Julia.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
await xaos.setJuliaMode(true);
await xaos.setJuliaPreviewSeed({ re: "-0.56373290058361424286", im: "-0.64225330414353426158" });
overlay.setSubtitle("But zoom out again, and you discover", { pos: "bottom", align: "center", color: "#f5f7fc" });
await sleep(1.000);
await xaos.morphView({ x: "0", y: "0", span: 2.500000000000e+00 }, { duration: 4.000, easing: ease.smoothInOut });
overlay.display();
await xaos.waitComplete();
overlay.setSubtitle("that you are in a completely\ndifferent fractal.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("Julia sets may seem to be quite\nboring since they don't change themes", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("and remain faithful to the\nseed chosen from the Mandelbrot set.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await xaos.morphView({ x: "-0.0075841", y: "0.00025775", span: 1.274500000000e-01 }, { duration: 6.000, easing: ease.smoothInOut });
await xaos.waitComplete();
overlay.setSubtitle("But by carefully choosing the\nseed point you can generate", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("beautiful images.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ algo: "xaos-0", seed: 155652149, phase: 0.0000 });
await xaos.setPeriodicity(true);
await xaos.setJuliaPreviewSeed({ re: "0.29449576229535342093", im: "-0.016332967445424519366" });
await xaos.setMaxIterations(127);
await xaos.setColoring({ out: "iter+real" });
await xaos.setColoring({ in: "zero" });
await xaos.setJuliaMode(true);
await xaos.setView({ x: "0.000765158", y: "-0.000268691", span: 1.863720000000e-02 });
await sleep(1.000);
await xaos.morphView({ x: "0", y: "0", span: 2.500000000000e+00 }, { duration: 10.000, easing: ease.smoothInOut });
overlay.display();
await xaos.waitComplete();
await sleep(1.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1843312520, phase: 0.0000 });
await xaos.setJuliaPreviewSeed({ re: "-0.72892441860465116144", im: "-0.17500000000000001123" });
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter+real" });
await xaos.setColoring({ in: "zero" });
await xaos.setJuliaMode(true);
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0.462", y: "1.25", span: 5.620000000000e+01 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1191063399, phase: 0.0000 });
await xaos.setJuliaPreviewSeed({ re: "0.30305461922625852807", im: "0.4504536191559173757" });
await xaos.setAngle(0.0000);
await xaos.setMaxIterations(388);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.052981", y: "-0.50406", span: 1.303900000000e-01 });
await xaos.setPalette({ algo: "xaos-0", seed: 1112927008, phase: 0.0000 });
await xaos.setJuliaPreviewSeed({ re: "-0.08085029069767437552", im: "0.68229166666666671054" });
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter+real" });
await xaos.setColoring({ in: "zmag" });
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "0", y: "0", span: 2.500000000000e+00 });
await sleep(1.000);
await xaos.morphView({ x: "0.239593", y: "-0.462394", span: 5.749630000000e-02 }, { duration: 4.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await sleep(1.000);
await xaos.setPalette({ algo: "xaos-1", seed: 1442034059, phase: 0.0000 });
await xaos.setJuliaPreviewSeed({ re: "0.093023255813953431353", im: "-0.64999999999999995623" });
await xaos.setColoring({ out: "iter+imag" });
await xaos.setJuliaMode(true);
await xaos.setView({ x: "0.141299", y: "0.507061", span: 3.835280000000e-02 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1231368671, phase: 0.0000 });
await xaos.setJuliaPreviewSeed({ re: "-0.76746965570853886306", im: "0.067526146212247640361" });
await xaos.setAngle(-31.0990);
await xaos.setMaxIterations(290);
await xaos.setColoring({ out: "iter+imag" });
await xaos.setColoring({ in: "zmag" });
await xaos.setView({ x: "-0.49868", y: "0.045671", span: 2.835300000000e-01 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1034201341, phase: 0.0000 });
await xaos.setJuliaPreviewSeed({ re: "0.27541729708396692038", im: "-0.0067143955333554104651" });
await xaos.setAngle(-30.5590);
await xaos.setMaxIterations(227);
await xaos.setJuliaMode(true);
await xaos.setPlane("inv-lambda");
await xaos.setColoring({ in: "zero" });
await xaos.setSolidGuessRange(65536);
await xaos.setView({ x: "3.3489798", y: "1.1601067", span: 9.521958300000e-04 });
await xaos.morphView({ x: "0.396", y: "0.209", span: 1.910000000000e+01 }, { duration: 25.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await sleep(1.000);
await xaos.resetTutorial();
overlay.clearScreen();
overlay.setSubtitle("An introduction to fractals\n\nChapter 3-Higher power Mandelbrot sets", { pos: "center", align: "center" });
await sleep(5.000);
overlay.display();
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("mandel");
await xaos.setAngle(0.0000);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.75", y: "0", span: 2.500000000000e+00 });
overlay.setSubtitle("z^2+c is not the only\nformula that generates fractals.", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setFormula("mandel3");
overlay.setSubtitle("Just a slightly modified one: x^3+c\ngenerates a similar fractal.", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("And it is, of course, also\nfull of copies of the main set.", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.morphView({ x: "0.266403", y: "-1.26024", span: 3.885970000000e-02 }, { duration: 5.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await xaos.setPalette({ algo: "xaos-0", seed: 590960451, phase: 0.0000 });
await xaos.setFormula("mandel3");
await xaos.setMaxIterations(311);
await xaos.setColoring({ out: "iter+real" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
await xaos.setView({ x: "0.4441447404", y: "0.0215520724", span: 6.388399051000e-06 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1311787594, phase: 0.0000 });
await xaos.setAngle(-23.3000);
await xaos.setMaxIterations(168);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.584730623", y: "-0.221175898", span: 3.222281920000e-05 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1307004302, phase: 0.0000 });
await xaos.setAngle(-23.3000);
await xaos.setMaxIterations(168);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
await xaos.setView({ x: "0.41330684", y: "-0.64510606", span: 1.145949000000e-04 });
await sleep(2.000);
overlay.display();
await xaos.setPalette({ algo: "xaos-0", seed: 1307004302, phase: 0.0000 });
await xaos.setAngle(-23.3000);
await xaos.setAutoRotate(false);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setMaxIterations(400);
await xaos.setView({ x: "-0.451065423507224", y: "-0.022533000686388", span: 6.955553895436e-11, spanY: 6.955553895775e-11 });
await sleep(2.000);
await xaos.setPlane("mu");
await xaos.morphView({ x: "-0.4510654227194", y: "-0.02253299961891", span: 7.419813071352e-09, spanY: 7.419813071496e-09 }, { duration: 7.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await sleep(2.000);
overlay.setSubtitle("Similar fractals can be generated\nby slightly modified formulae", { pos: "bottom", align: "center" });
await overlay.textSleep();
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("mandel4");
await xaos.setAngle(0.0000);
overlay.display();
overlay.setSubtitle("z^4+c", { pos: "bottom", align: "center" });
await sleep(2.000);
await xaos.setFormula("mandel5");
overlay.display();
overlay.setSubtitle("z^5+c", { pos: "bottom", align: "center" });
await sleep(2.000);
await xaos.setFormula("mandel6");
overlay.display();
overlay.setSubtitle("z^6+c", { pos: "bottom", align: "center" });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1158270005, phase: 0.0000 });
overlay.display();
await xaos.setFormula("mandel5");
await xaos.setJuliaPreviewSeed({ re: "-0.51635174418604654479", im: "0.70000000000000004515" });
await xaos.setAngle(0.0000);
await xaos.setJuliaMode(true);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0.1249", y: "0.1893", span: 5.961000000000e+00 });
overlay.setSubtitle("and each has a corresponding series\nof Julia sets too.", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ algo: "xaos-0", seed: 1586552168, phase: 0.0000 });
await xaos.setFormula("mandel3");
await xaos.setJuliaPreviewSeed({ re: "0.36882267441860467488", im: "-0.66250000000000004263" });
await xaos.setAngle(0.0000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setJuliaMode(true);
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "-0.02118", y: "0.5241", span: 7.847000000000e+00 });
await sleep(2.000);
overlay.display();
await xaos.setFormula("mandel5");
await xaos.setPalette({ algo: "xaos-0", seed: 2087220895, phase: 0.0000 });
await xaos.setJuliaPreviewSeed({ re: "0.33669790083813088669", im: "-0.70478147175782891021" });
await xaos.setAngle(0.0000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setJuliaMode(true);
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0.092", y: "0.164", span: 1.120000000000e+01 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 111980511, phase: 0.0000 });
await xaos.setFormula("mandel5");
await xaos.setJuliaPreviewSeed({ re: "-0.62735732725661988549", im: "-0.50514451660129260405" });
await xaos.setAngle(0.0000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setJuliaMode(true);
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0.3083", y: "0.0967", span: 8.469000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1530690807, phase: 0.0000 });
await xaos.setFormula("mandel9");
await xaos.setJuliaPreviewSeed({ re: "0.51635174418604654479", im: "-0.50000000000000003215" });
await xaos.setJuliaMode(true);
await xaos.setAngle(0.0000);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0.07038", y: "0.1477", span: 6.786000000000e+00 });
await sleep(2.000);
await xaos.resetTutorial();
overlay.clearScreen();
overlay.setSubtitle("An introduction to fractals\n\nChapter 4-Newton's method", { pos: "center", align: "center" });
await sleep(5.000);
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("newton");
await xaos.setPeriodicity(true);
await xaos.setAngle(0.0000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
overlay.display();
overlay.setSubtitle("This fractal is generated by\na completely different formula:", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("Newton's numerical method for finding\nthe roots of a polynomial x^3=1.", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("It counts the number of iterations\nrequired to get the approximate root.", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("You can see the three roots\nas blue circles.", { pos: "bottom", align: "center" });
const _ln1057 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1058 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1059 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1060 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1061 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1062 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1063 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1064 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1065 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1066 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1067 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1068 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
await Promise.all([
  _ln1057.morphTo({ mode: "complex", x1: "0.966667", y1: "-0.0333333", x2: "0.966667", y2: "0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1058.morphTo({ mode: "complex", x1: "0.966667", y1: "0.0333333", x2: "1.03333", y2: "0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1059.morphTo({ mode: "complex", x1: "0.966667", y1: "-0.0333333", x2: "1.03333", y2: "-0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1060.morphTo({ mode: "complex", x1: "1.03333", y1: "0.0333333", x2: "1.03333", y2: "-0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1061.morphTo({ mode: "complex", x1: "-0.533415", y1: "0.83323", x2: "-0.533415", y2: "0.899896" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1062.morphTo({ mode: "complex", x1: "-0.533415", y1: "0.899896", x2: "-0.466749", y2: "0.899896" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1063.morphTo({ mode: "complex", x1: "-0.533415", y1: "0.83323", x2: "-0.466749", y2: "0.83323" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1064.morphTo({ mode: "complex", x1: "-0.466749", y1: "0.899896", x2: "-0.466749", y2: "0.83323" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1065.morphTo({ mode: "complex", x1: "-0.533415", y1: "-0.83323", x2: "-0.533415", y2: "-0.899896" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1066.morphTo({ mode: "complex", x1: "-0.533415", y1: "-0.899896", x2: "-0.466749", y2: "-0.899896" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1067.morphTo({ mode: "complex", x1: "-0.533415", y1: "-0.83323", x2: "-0.466749", y2: "-0.83323" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1068.morphTo({ mode: "complex", x1: "-0.466749", y1: "-0.899896", x2: "-0.466749", y2: "-0.83323" }, { duration: 1.000, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("The most interesting parts are in places\nwhere the starting point is almost\nequidistant from two or three roots.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
await xaos.morphView({ x: "-0.486472951", y: "-0.239423987", span: 3.400527810000e-05 }, { duration: 5.000, easing: ease.smoothInOut });
await xaos.waitComplete();
overlay.setSubtitle("This fractal is very self similar\nand not very interesting to explore.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("But XaoS is able to\ngenerate \"Julia-like\" sets,", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("where it uses the error in the\napproximation as the seed.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("This makes the Newton fractal\nmore interesting.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("newton");
await xaos.setJuliaPreviewSeed({ re: "1.0010901162790698318", im: "0" });
await xaos.setAngle(90.0000);
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.5467", y: "-0.02844", span: 1.927000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 959136425, phase: 0.0000 });
await xaos.waitComplete();
await xaos.morphView({ x: "-0.603817", y: "0.000543598", span: 6.292320000000e-02 }, { duration: 10.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await xaos.setPalette({ algo: "xaos-0", seed: 871883963, phase: 0.0000 });
await xaos.setFormula("newton");
await xaos.setJuliaPreviewSeed({ re: "-0.80087209302325586545", im: "0" });
await xaos.setAngle(-90.9000);
await xaos.setMaxIterations(256);
await xaos.setJuliaMode(true);
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "-2.254", y: "0.006638", span: 1.532000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1233017465, phase: 0.0000 });
await xaos.setFormula("newton");
await xaos.setJuliaPreviewSeed({ re: "-1.1275436046511628632", im: "0" });
await xaos.setAngle(92.0000);
await xaos.setMaxIterations(256);
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.33483", y: "0.0033715", span: 2.202900000000e-01 });
await xaos.setPalette({ algo: "xaos-0", seed: 1357086155, phase: 0.0000 });
await xaos.setJuliaPreviewSeed({ re: "-1.1275436046511628632", im: "0" });
await xaos.setAngle(90.0000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(256);
await xaos.setJuliaMode(true);
await xaos.setPlane("inv-mu-plus-quarter");
await xaos.setView({ x: "0.5762", y: "0.1221", span: 8.249000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1810645372, phase: 0.0000 });
await xaos.setFormula("newton");
await xaos.setJuliaPreviewSeed({ re: "-1.1275436046511628632", im: "0" });
await xaos.setAngle(92.0000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(256);
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.6110601", y: "-2.484229E-05", span: 6.533619000000e-03 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1281050362, phase: 0.0000 });
await xaos.setJuliaPreviewSeed({ re: "1.0010901162790698318", im: "0" });
await xaos.setAngle(98.0000);
await xaos.setMaxIterations(170);
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "0.252905", y: "-0.5152498", span: 4.158874000000e-03 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-1", seed: 448045853, phase: 0.0000 });
await xaos.setJuliaPreviewSeed({ re: "-0.57957848837209298431", im: "-1.084202172485504434E-19" });
await xaos.setAngle(90.0000);
await xaos.setView({ x: "-0.45641", y: "-0.0079525", span: 4.876600000000e-01 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 985867394, phase: 0.0000 });
await xaos.setJuliaPreviewSeed({ re: "0.0058931089247213081752", im: "0.0044899066259199158438" });
await xaos.setAngle(98.0000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(170);
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "0.04955468", y: "0.3812751", span: 4.336217000000e-03 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1233017465, phase: 0.0000 });
await xaos.setJuliaPreviewSeed({ re: "-1.1275436046511628632", im: "0" });
await xaos.setAngle(92.6000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(246);
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.33483", y: "0.0033715", span: 2.202900000000e-01 });
await sleep(2.000);
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("newton4");
await xaos.setPeriodicity(true);
await xaos.setAngle(0.0000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
overlay.display();
overlay.setSubtitle("XaoS can also generate an other\nNewton fractal.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("Newton's numerical method for finding\nthe roots of a polynomial x^4=1.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("You can see the four roots\nas blue circles.", { pos: "bottom", align: "center", color: "#f5f7fc" });
const _ln1069 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1070 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1071 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1072 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1073 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1074 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1075 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1076 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1077 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1078 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1079 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1080 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1081 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1082 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1083 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1084 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
await Promise.all([
  _ln1069.morphTo({ mode: "complex", x1: "0.966667", y1: "-0.0333333", x2: "0.966667", y2: "0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1070.morphTo({ mode: "complex", x1: "0.966667", y1: "0.0333333", x2: "1.03333", y2: "0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1071.morphTo({ mode: "complex", x1: "0.966667", y1: "-0.0333333", x2: "1.03333", y2: "-0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1072.morphTo({ mode: "complex", x1: "1.03333", y1: "0.0333333", x2: "1.03333", y2: "-0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1073.morphTo({ mode: "complex", x1: "-0.966667", y1: "-0.0333333", x2: "-0.966667", y2: "0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1074.morphTo({ mode: "complex", x1: "-0.966667", y1: "0.0333333", x2: "-1.03333", y2: "0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1075.morphTo({ mode: "complex", x1: "-0.966667", y1: "-0.0333333", x2: "-1.03333", y2: "-0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1076.morphTo({ mode: "complex", x1: "-1.03333", y1: "0.0333333", x2: "-1.03333", y2: "-0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1077.morphTo({ mode: "complex", x1: "-0.0333333", y1: "0.966667", x2: "0.0333333", y2: "0.966667" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1078.morphTo({ mode: "complex", x1: "0.0333333", y1: "0.966667", x2: "0.0333333", y2: "1.03333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1079.morphTo({ mode: "complex", x1: "-0.0333333", y1: "0.966667", x2: "-0.0333333", y2: "1.03333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1080.morphTo({ mode: "complex", x1: "0.0333333", y1: "1.03333", x2: "-0.0333333", y2: "1.03333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1081.morphTo({ mode: "complex", x1: "-0.0333333", y1: "-0.966667", x2: "0.0333333", y2: "-0.966667" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1082.morphTo({ mode: "complex", x1: "0.0333333", y1: "-0.966667", x2: "0.0333333", y2: "-1.03333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1083.morphTo({ mode: "complex", x1: "-0.0333333", y1: "-0.966667", x2: "-0.0333333", y2: "-1.03333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1084.morphTo({ mode: "complex", x1: "0.0333333", y1: "-1.03333", x2: "-0.0333333", y2: "-1.03333" }, { duration: 1.000, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
overlay.display();
await xaos.resetTutorial();
overlay.clearScreen();
overlay.setSubtitle("An introduction to fractals\n\nChapter 5-Barnsley's formula", { pos: "center", align: "center" });
await sleep(5.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1686618586, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setPalette({ cycleEnabled: false });
await xaos.setPeriodicity(true);
await xaos.setJuliaPreviewSeed({ re: "1.0010901162790698318", im: "-0.62500000000000004022" });
await xaos.setAngle(0.0000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setJuliaMode(false);
await xaos.setPlane("mu");
await xaos.setView({ x: "0", y: "0", span: 2.500000000000e+00 });
overlay.display();
overlay.setSubtitle("Another formula\nintroduced by Michael Barnsley", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("generates this strange fractal.", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("It is not very interesting\nto explore,", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
const _ln1085 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ffe182" });
const _ln1086 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ffe182" });
const _ln1087 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ffe182" });
const _ln1088 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ffe182" });
await xaos.setFastJulia(true);
await Promise.all([
  _ln1085.morphTo({ mode: "complex", x1: "0.97109", y1: "-0.655", x2: "1.03109", y2: "-0.655" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1086.morphTo({ mode: "complex", x1: "1.03109", y1: "-0.655", x2: "1.03109", y2: "-0.595" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1087.morphTo({ mode: "complex", x1: "0.97109", y1: "-0.595", x2: "1.03109", y2: "-0.595" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1088.morphTo({ mode: "complex", x1: "0.97109", y1: "-0.655", x2: "0.97109", y2: "-0.595" }, { duration: 1.000, easing: ease.smoothInOut }),
]);
overlay.setSubtitle("but it has beautiful Julias!", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
const _ln1089 = overlay.addLine({ mode: "complex", x1: "0.97109", y1: "-0.655", x2: "1.03109", y2: "-0.655", color: "#ffe182" });
const _ln1090 = overlay.addLine({ mode: "complex", x1: "1.03109", y1: "-0.655", x2: "1.03109", y2: "-0.595", color: "#ffe182" });
const _ln1091 = overlay.addLine({ mode: "complex", x1: "0.97109", y1: "-0.595", x2: "1.03109", y2: "-0.595", color: "#ffe182" });
const _ln1092 = overlay.addLine({ mode: "complex", x1: "0.97109", y1: "-0.655", x2: "0.97109", y2: "-0.595", color: "#ffe182" });
await Promise.all([
  xaos.morphJulia({ re: "1.0327", im: "0.5" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1089.morphTo({ mode: "complex", x1: "1.0027", y1: "0.47", x2: "1.0627", y2: "0.47" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1090.morphTo({ mode: "complex", x1: "1.0627", y1: "0.47", x2: "1.0627", y2: "0.53" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1091.morphTo({ mode: "complex", x1: "1.0027", y1: "0.53", x2: "1.0627", y2: "0.53" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1092.morphTo({ mode: "complex", x1: "1.0027", y1: "0.47", x2: "1.0027", y2: "0.53" }, { duration: 2.000, easing: ease.smoothInOut }),
]);
await Promise.all([
  xaos.morphJulia({ re: "0.3582", im: "1.237" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1089.morphTo({ mode: "complex", x1: "0.3282", y1: "1.207", x2: "0.3882", y2: "1.207" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1090.morphTo({ mode: "complex", x1: "0.3882", y1: "1.207", x2: "0.3882", y2: "1.267" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1091.morphTo({ mode: "complex", x1: "0.3282", y1: "1.267", x2: "0.3882", y2: "1.267" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1092.morphTo({ mode: "complex", x1: "0.3282", y1: "1.207", x2: "0.3282", y2: "1.267" }, { duration: 2.000, easing: ease.smoothInOut }),
]);
await Promise.all([
  xaos.morphJulia({ re: "-0.3582", im: "1.237" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1089.morphTo({ mode: "complex", x1: "-0.3882", y1: "1.207", x2: "-0.3282", y2: "1.207" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1090.morphTo({ mode: "complex", x1: "-0.3282", y1: "1.207", x2: "-0.3282", y2: "1.267" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1091.morphTo({ mode: "complex", x1: "-0.3882", y1: "1.267", x2: "-0.3282", y2: "1.267" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1092.morphTo({ mode: "complex", x1: "-0.3882", y1: "1.207", x2: "-0.3882", y2: "1.267" }, { duration: 2.000, easing: ease.smoothInOut }),
]);
await Promise.all([
  xaos.morphJulia({ re: "-1.0327", im: "0.65" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1089.morphTo({ mode: "complex", x1: "-1.0627", y1: "0.62", x2: "-1.0027", y2: "0.62" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1090.morphTo({ mode: "complex", x1: "-1.0027", y1: "0.62", x2: "-1.0027", y2: "0.68" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1091.morphTo({ mode: "complex", x1: "-1.0627", y1: "0.68", x2: "-1.0027", y2: "0.68" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1092.morphTo({ mode: "complex", x1: "-1.0627", y1: "0.62", x2: "-1.0627", y2: "0.68" }, { duration: 2.000, easing: ease.smoothInOut }),
]);
await Promise.all([
  xaos.morphJulia({ re: "-1.1591", im: "-0.6125" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1089.morphTo({ mode: "complex", x1: "-1.1891", y1: "-0.6425", x2: "-1.1291", y2: "-0.6425" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1090.morphTo({ mode: "complex", x1: "-1.1291", y1: "-0.6425", x2: "-1.1291", y2: "-0.5825" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1091.morphTo({ mode: "complex", x1: "-1.1891", y1: "-0.5825", x2: "-1.1291", y2: "-0.5825" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1092.morphTo({ mode: "complex", x1: "-1.1891", y1: "-0.6425", x2: "-1.1891", y2: "-0.5825" }, { duration: 2.000, easing: ease.smoothInOut }),
]);
await Promise.all([
  _ln1089.morphTo({ mode: "complex", x1: "-1.1591", y1: "-0.6125", x2: "-1.1591", y2: "-0.6125" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1090.morphTo({ mode: "complex", x1: "-1.1591", y1: "-0.6125", x2: "-1.1591", y2: "-0.6125" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1091.morphTo({ mode: "complex", x1: "-1.1591", y1: "-0.6125", x2: "-1.1591", y2: "-0.6125" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1092.morphTo({ mode: "complex", x1: "-1.1591", y1: "-0.6125", x2: "-1.1591", y2: "-0.6125" }, { duration: 1.000, easing: ease.smoothInOut }),
]);
overlay.display();
overlay.setSubtitle("It is interesting because it has\na \"crystalline\" structure,", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("rather than the \"organic\"\nstructure found in many other\nfractals.", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setFastJulia(false);
await xaos.setJuliaMode(true);
await xaos.setPalette({ algo: "xaos-0", seed: 1183407127, phase: 0.0000 });
await xaos.setJuliaPreviewSeed({ re: "1.0485101744186047187", im: "-0.04166666666666666934" });
await xaos.setMaxIterations(311);
await xaos.setColoring({ out: "iter+real" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "-0.1884", y: "-0.202", span: 7.146000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 25997414, phase: 0.0000 });
await xaos.setFilter("edge2", true);
await xaos.setJuliaPreviewSeed({ re: "-1.0472928330130634481", im: "-0.087398343635324930658" });
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "-0.1851", y: "-0.09928", span: 7.507000000000e+00 });
await sleep(2.000);
await xaos.setFilter("edge2", false);
await xaos.setPalette({ algo: "xaos-2", seed: 558734359, phase: 0.0000 });
await xaos.setJuliaPreviewSeed({ re: "0.82617606890462195329", im: "-0.59250450310750061547" });
await xaos.setMaxIterations(54);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zmag" });
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.5141", y: "0.2394", span: 1.840000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-1", seed: 1355057888, phase: 0.0000 });
await xaos.setJuliaPreviewSeed({ re: "-1.0221656976744186704", im: "-0.062500000000000004012" });
await xaos.setAngle(-310.0000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(33);
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "-0.78537", y: "0.20149", span: 4.353500000000e-01 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-1", seed: 1808462409, phase: 0.0000 });
await xaos.setJuliaPreviewSeed({ re: "0.58205451272674395567", im: "0.83592626580482287831" });
await xaos.setAngle(-405.0000);
await xaos.setMaxIterations(50);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zmag" });
await xaos.setPlane("lambda");
await xaos.setView({ x: "1.009", y: "0.04757", span: 2.973000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-2", seed: 2052922397, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "0.0054390291189111917214", im: "-1.0091451435058578867" });
await xaos.setMaxIterations(38);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "decomp" });
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "1.0166", y: "-0.015562", span: 5.597200000000e-01 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1686618586, phase: 0.0000 });
await xaos.setFormula("barnsley2");
await xaos.setPalette({ cycleEnabled: false });
await xaos.setPeriodicity(true);
await xaos.setJuliaPreviewSeed({ re: "1.0010901162790698318", im: "-0.62500000000000004022" });
await xaos.setAngle(0.0000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setJuliaMode(false);
await xaos.setPlane("mu");
await xaos.setView({ x: "0", y: "0", span: 2.500000000000e+00 });
overlay.display();
overlay.setSubtitle("Michael Barnsley has also introduced\nother formulas.", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("One of them generates this fractal.", { pos: "bottom", align: "center" });
await overlay.textSleep();
await xaos.resetTutorial();
overlay.clearScreen();
overlay.setSubtitle("An introduction to fractals\n\nChapter 6-Phoenix", { pos: "center", align: "center" });
await sleep(5.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1792966073, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setJuliaMode(false);
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.379", y: "0.2916", span: 3.284000000000e+00 });
overlay.display();
overlay.setSubtitle("This is the Mandelbrot set for\na formula known as Phoenix.", { pos: "bottom", align: "center" });
await overlay.textSleep();
await xaos.setPalette({ algo: "xaos-0", seed: 1324551901, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setJuliaMode(false);
await xaos.setPlane("mu");
await xaos.setView({ x: "0.188267", y: "0.923587", span: 1.009050000000e-02 });
overlay.display();
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1627920637, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setAngle(150.0000);
await xaos.setJuliaMode(false);
await xaos.setView({ x: "0.471443", y: "-0.296993", span: 3.020530000000e-02 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1627920637, phase: 0.0000 });
await xaos.morphView({ x: "0.390047", y: "-0.191011", span: 2.629580000000e-02 }, { duration: 6.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await xaos.setPalette({ algo: "xaos-0", seed: 18031315, phase: 0.0000 });
await xaos.setAngle(21.2000);
await xaos.setJuliaMode(false);
await xaos.setView({ x: "-1.7599358", y: "0.014872406", span: 1.697632400000e-04 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 257898815, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setColoring({ out: "decomp" });
await xaos.setJuliaMode(false);
await xaos.setView({ x: "0.25574", y: "0.45129", span: 1.979300000000e-01 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1729125249, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setAngle(177.0000);
await xaos.setJuliaMode(false);
await xaos.setView({ x: "0.22169", y: "0.75312", span: 1.761500000000e-01 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1090844670, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setAngle(21.2000);
await xaos.setColoring({ out: "iter" });
await xaos.setJuliaMode(false);
await xaos.setView({ x: "-1.6126147398", y: "-0.016209215424", span: 1.559293416500e-07 });
overlay.setSubtitle("It looks different than the other\nfractals in XaoS, but some similarity\nto the Mandelbrot set can be found:", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
await xaos.setPalette({ algo: "xaos-0", seed: 1729125249, phase: 0.0000 });
await xaos.setFormula("phoenix");
overlay.display();
await xaos.setAngle(159.0000);
await xaos.setJuliaMode(false);
await xaos.setView({ x: "-1.0903", y: "0.1781", span: 1.226300000000e-01 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1792966073, phase: 0.0000 });
await xaos.setAngle(0.0000);
await xaos.setFormula("phoenix");
await xaos.setJuliaMode(false);
await xaos.setView({ x: "-0.379", y: "0.2916", span: 3.284000000000e+00 });
overlay.display();
overlay.setSubtitle("the Phoenix set also contains a\n\"tail\" with miniature copies of\nthe whole set,", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.morphView({ x: "-1.75817", y: "-0.000301212", span: 3.783430000000e-02 }, { duration: 4.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await xaos.setPalette({ algo: "xaos-0", seed: 326098313, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setJuliaPreviewSeed({ re: "-1.7666199754006518578", im: "0.00687153883595452393" });
await xaos.setColoring({ out: "iter+real" });
await xaos.setPlane("mu");
await xaos.setView({ x: "-1.760882", y: "0.01045051", span: 3.687006000000e-03 });
overlay.setSubtitle("there is still a correspondence of\n\"theme\" between the Mandelbrot\nversion and the Julias,", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("but the Julias are very different.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setMaxIterations(271);
await xaos.setPlane("mu");
await xaos.setView({ x: "0.0068593", y: "-0.489751", span: 4.859720000000e-02 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 504531543, phase: 0.0000 });
await xaos.setJuliaPreviewSeed({ re: "0.14376580817539892084", im: "0.3944496374263076205" });
await xaos.setAngle(271.0000);
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0.7831", y: "0.2092", span: 6.044000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1794703246, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setFilter("edge2", true);
await xaos.setAngle(0.0000);
await xaos.setColoring({ out: "iter+imag" });
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.051043", y: "0.83791", span: 1.345500000000e-01 });
await sleep(3.000);
await xaos.setFilter("edge2", false);
await xaos.setPalette({ algo: "xaos-0", seed: 906148114, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setJuliaPreviewSeed({ re: "0.43390385732938146351", im: "-0.31608426045400182656" });
await xaos.setAngle(-270.0000);
await xaos.setColoring({ out: "iter" });
await xaos.setPlane("mu");
await xaos.setView({ x: "0.04333", y: "0.005463", span: 1.846000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1283437285, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setJuliaPreviewSeed({ re: "0.1901522684107088305", im: "0.76657698818178892958" });
await xaos.setAngle(-156.0000);
await xaos.setMaxIterations(331);
await xaos.setColoring({ out: "iter+real" });
await xaos.setPlane("mu");
await xaos.setView({ x: "0.29204", y: "0.63386", span: 1.613500000000e-01 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 245241219, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setJuliaPreviewSeed({ re: "0.086781190600191699449", im: "0.56503351835647285618" });
await xaos.setAngle(33.7000);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter+real+imag+real/imag" });
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "-0.9381658", y: "0.3498999", span: 3.672936000000e-03 });
await sleep(3.000);
await xaos.resetTutorial();
overlay.clearScreen();
overlay.setSubtitle("An introduction to fractals\n\nChapter 7-Octo", { pos: "center", align: "center" });
await sleep(5.000);
overlay.display();
overlay.setSubtitle("Octo is a less well known fractal.", { pos: "bottom", align: "center" });
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setPeriodicity(false);
await xaos.setFilter("edge", false);
await xaos.setFilter("edge2", false);
await xaos.setFilter("starfield", false);
await xaos.setFilter("stereogram", false);
await xaos.setFilter("dynres", false);
await xaos.setFilter("blur", true);
await xaos.setFormula("octo");
await xaos.setFastJulia(false);
await xaos.setPalette({ cycleEnabled: false });
await xaos.setAngle(0.0000);
await xaos.setFilter("rotate", true);
await xaos.setAutoRotate(true);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
await xaos.setAngle(1229.0000);
await xaos.setAutoRotate(true, 154.0000);
await xaos.setView({ x: "0", y: "0", span: 5.000000000000e-01 });
await xaos.morphView({ x: "0", y: "0", span: 2.500000000000e+00 }, { duration: 4.000, easing: ease.smoothInOut });
await sleep(0.246);
await xaos.setAutoRotate(true, 154.0000);
await sleep(0.344);
await xaos.setAutoRotate(true, 144.0000);
await sleep(0.342);
await xaos.setAutoRotate(true, 132.0000);
await sleep(0.310);
await xaos.setAutoRotate(true, 121.0000);
await sleep(0.309);
await xaos.setAutoRotate(true, 111.0000);
await sleep(0.339);
await xaos.setAutoRotate(true, 101.0000);
await sleep(0.347);
await xaos.setAutoRotate(true, 89.0000);
await sleep(0.341);
await xaos.setAutoRotate(true, 78.0000);
await sleep(0.307);
await xaos.setAutoRotate(true, 58.0000);
await sleep(0.306);
await xaos.setAutoRotate(true, 48.0000);
await sleep(0.308);
await xaos.setAutoRotate(true, 37.0000);
await sleep(0.314);
await xaos.setAutoRotate(true, 27.0000);
await sleep(0.323);
await xaos.setAutoRotate(true, 17.1000);
await sleep(0.325);
await xaos.setAutoRotate(true, 6.4000);
await sleep(0.325);
await xaos.setAutoRotate(true, 0.0000);
await xaos.animateView({ x: "0", y: "0", span: 2.500000000000e+00 });
await xaos.setAutoRotate(false);
overlay.display();
overlay.setSubtitle("We've chosen it for XaoS\nbecause of its unusual shape.", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setFilter("blur", false);
await xaos.setFilter("rotate", false);
await xaos.setPalette({ algo: "xaos-0", seed: 1272174002, phase: 0.0000 });
await xaos.setFormula("octo");
await xaos.setFastJulia(false);
await xaos.setPalette({ cycleEnabled: false });
await xaos.setAngle(91.8000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(120);
await xaos.setColoring({ out: "smooth" });
await xaos.setColoring({ in: "zmag" });
await xaos.setPlane("inv-mu-plus-quarter");
await xaos.setView({ x: "0.615", y: "0.734", span: 3.100000000000e+01 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 2020627370, phase: 0.0000 });
await xaos.setAngle(268.0000);
await xaos.setMaxIterations(100);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zmag" });
await xaos.setPlane("inv-lambda");
await xaos.setView({ x: "1.933", y: "0.04551", span: 1.146000000000e+00 });
await xaos.morphView({ x: "1.363", y: "0.01996", span: 3.548000000000e+00 }, { duration: 3.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await sleep(1.000);
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setAngle(0.0000);
await xaos.setMaxIterations(50);
await xaos.setPlane("inv-mu");
await xaos.setAngle(24.5000);
await xaos.setView({ x: "0.06508", y: "0.02173", span: 6.011000000000e+00 });
await xaos.waitComplete();
await xaos.morphView({ x: "0.1308", y: "-0.1578", span: 9.165000000000e+00 }, { duration: 2.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await xaos.setPalette({ algo: "xaos-0", seed: 1581679475, phase: 27.0000 });
await xaos.setMaxIterations(170);
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.07483202", y: "0.5429194", span: 9.544335000000e-03 });
await xaos.waitComplete();
await xaos.setPalette({ cycleSpeed: 47.0000, cycleEnabled: undefined });
await xaos.setFilter("palette", true);
await xaos.setPalette({ cycleEnabled: true });
overlay.setSubtitle("XaoS is also able\nto generate \"Julia-like\" sets,\nsimilar to those in the Newton set.", { pos: "bottom", align: "center" });
await overlay.textSleep();
await xaos.setPalette({ cycleEnabled: false });
await xaos.setFilter("palette", false);
overlay.display();
await xaos.setPalette({ algo: "xaos-0", seed: 2090959176, phase: 0.0000 });
await xaos.setFormula("octo");
await xaos.setJuliaPreviewSeed({ re: "0.010537790697674419326", im: "0.86250000000000005547" });
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "potential" });
await xaos.setColoring({ in: "zero" });
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "0.02298", y: "-0.9176", span: 2.769000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1251438586, phase: 0.0000 });
await xaos.setFormula("octo");
await xaos.setJuliaPreviewSeed({ re: "0.0013961132576639388808", im: "-0.42931197236250143498" });
await xaos.setAngle(0.0000);
await xaos.setMaxIterations(251);
await xaos.setColoring({ out: "potential" });
await xaos.setColoring({ in: "zmag" });
await xaos.setJuliaMode(true);
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0.05096", y: "-0.2509", span: 3.124000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ cycleSpeed: 10.0000, cycleEnabled: undefined });
await sleep(1.000);
await xaos.morphView({ x: "1.08", y: "1.35", span: 2.680000000000e+01 }, { duration: 8.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await sleep(1.000);
await xaos.setPeriodicity(true);
await xaos.resetTutorial();
overlay.clearScreen();
overlay.setSubtitle("An introduction to fractals\n\nChapter 8-Magnet", { pos: "center", align: "center" });
await sleep(5.000);
overlay.display();
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("magnet");
await xaos.setAngle(0.0000);
await xaos.setColoring({ out: "iter" });
await xaos.setPlane("mu");
await xaos.setView({ x: "2.0193", y: "-1.6338", span: 1.781200000000e-01, spanY: 2.612400000000e-01 });
overlay.setSubtitle("This is NOT the Mandelbrot set.", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.morphView({ x: "1.5", y: "0", span: 3.000000000000e+00, spanY: 4.400000000000e+00 }, { duration: 6.000, easing: ease.smoothInOut });
await xaos.waitComplete();
overlay.setSubtitle("This fractal is called \"magnet\"\nsince its formula comes\nfrom theoretical physics.", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("It is derived from the study\nof theoretical lattices in the\ncontext of magnetic renormalization\ntransformations.", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ algo: "xaos-0", seed: 2104064959, phase: 0.0000 });
await xaos.setFormula("magnet");
await xaos.setAngle(-361.0000);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setPlane("mu");
await xaos.setView({ x: "1.847209822", y: "-1.339254931", span: 7.031666521000e-06, spanY: 1.031311090000e-05 });
overlay.setSubtitle("Its similarity to the Mandelbrot set\nis interesting since this is a real\nworld formula.", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ algo: "xaos-0", seed: 1979730731, phase: 0.0000 });
await xaos.setFormula("magnet");
await xaos.setAngle(26.7000);
await xaos.setColoring({ out: "biomorphs" });
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.33728908", y: "-0.37438809", span: 1.885626800000e-04, spanY: 2.765586000000e-04 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 765726463, phase: 0.0000 });
await xaos.setFormula("magnet");
await xaos.setAngle(88.3000);
await xaos.setColoring({ out: "biomorphs" });
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.3371366", y: "-0.37663387", span: 6.943987800000e-04, spanY: 1.018451500000e-03 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1510803482, phase: 0.0000 });
await xaos.setFormula("magnet");
await xaos.setAngle(-269.0000);
await xaos.setColoring({ out: "iter+real" });
await xaos.setPlane("mu");
await xaos.setView({ x: "1.275", y: "0.006127", span: 1.402700000000e-01, spanY: 2.057300000000e-01 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1734551171, phase: 0.0000 });
await xaos.setFormula("magnet");
await xaos.setAngle(-88.8000);
await xaos.setColoring({ out: "decomp" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
await xaos.setView({ x: "2.095", y: "-0.01928", span: 1.292000000000e+00, spanY: 1.895000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 258644272, phase: 0.0000 });
await xaos.setFormula("magnet");
await xaos.setAngle(-540.0000);
await xaos.setColoring({ out: "iter" });
await xaos.setPlane("mu");
await xaos.setView({ x: "1.2689826", y: "-2.0404879", span: 2.588810000000e-04, spanY: 3.796921300000e-04 });
await sleep(1.000);
await xaos.morphView({ x: "1.5", y: "0", span: 3.000000000000e+00, spanY: 4.400000000000e+00 }, { duration: 10.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await xaos.setJuliaPreviewSeed({ re: "1.5404263026792413359", im: "1.2313365559633509793" });
await xaos.setFastJulia(true);
overlay.setSubtitle("Its julia sets are quite unusual.", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
const _ln1093 = overlay.addLine({ mode: "complex", x1: "1.5404263026792413359", y1: "1.2313365559633509793", x2: "1.5404263026792413359", y2: "1.2313365559633509793", color: "#ffe182" });
const _ln1094 = overlay.addLine({ mode: "complex", x1: "1.5404263026792413359", y1: "1.2313365559633509793", x2: "1.5404263026792413359", y2: "1.2313365559633509793", color: "#ffe182" });
const _ln1095 = overlay.addLine({ mode: "complex", x1: "1.5404263026792413359", y1: "1.2313365559633509793", x2: "1.5404263026792413359", y2: "1.2313365559633509793", color: "#ffe182" });
const _ln1096 = overlay.addLine({ mode: "complex", x1: "1.5404263026792413359", y1: "1.2313365559633509793", x2: "1.5404263026792413359", y2: "1.2313365559633509793", color: "#ffe182" });
await Promise.all([
  _ln1093.morphTo({ mode: "complex", x1: "1.51043", y1: "1.20134", x2: "1.57043", y2: "1.20134" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1094.morphTo({ mode: "complex", x1: "1.57043", y1: "1.20134", x2: "1.57043", y2: "1.26134" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1095.morphTo({ mode: "complex", x1: "1.51043", y1: "1.26134", x2: "1.57043", y2: "1.26134" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1096.morphTo({ mode: "complex", x1: "1.51043", y1: "1.20134", x2: "1.51043", y2: "1.26134" }, { duration: 1.000, easing: ease.smoothInOut }),
]);
await Promise.all([
  xaos.morphJulia({ re: "1.4602", im: "-1.209" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1093.morphTo({ mode: "complex", x1: "1.4302", y1: "-1.239", x2: "1.4902", y2: "-1.239" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1094.morphTo({ mode: "complex", x1: "1.4902", y1: "-1.239", x2: "1.4902", y2: "-1.179" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1095.morphTo({ mode: "complex", x1: "1.4302", y1: "-1.179", x2: "1.4902", y2: "-1.179" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1096.morphTo({ mode: "complex", x1: "1.4302", y1: "-1.239", x2: "1.4302", y2: "-1.179" }, { duration: 3.000, easing: ease.smoothInOut }),
]);
await Promise.all([
  xaos.morphJulia({ re: "-0.3184", im: "-1.1289" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1093.morphTo({ mode: "complex", x1: "-0.3484", y1: "-1.1589", x2: "-0.2884", y2: "-1.1589" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1094.morphTo({ mode: "complex", x1: "-0.2884", y1: "-1.1589", x2: "-0.2884", y2: "-1.0989" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1095.morphTo({ mode: "complex", x1: "-0.3484", y1: "-1.0989", x2: "-0.2884", y2: "-1.0989" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1096.morphTo({ mode: "complex", x1: "-0.3484", y1: "-1.1589", x2: "-0.3484", y2: "-1.0989" }, { duration: 3.000, easing: ease.smoothInOut }),
]);
await Promise.all([
  xaos.morphJulia({ re: "-0.273", im: "1.378" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1093.morphTo({ mode: "complex", x1: "-0.303", y1: "1.348", x2: "-0.243", y2: "1.348" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1094.morphTo({ mode: "complex", x1: "-0.243", y1: "1.348", x2: "-0.243", y2: "1.408" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1095.morphTo({ mode: "complex", x1: "-0.303", y1: "1.408", x2: "-0.243", y2: "1.408" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1096.morphTo({ mode: "complex", x1: "-0.303", y1: "1.348", x2: "-0.303", y2: "1.408" }, { duration: 3.000, easing: ease.smoothInOut }),
]);
await Promise.all([
  xaos.morphJulia({ re: "1.5404", im: "1.2313" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1093.morphTo({ mode: "complex", x1: "1.5104", y1: "1.2013", x2: "1.5704", y2: "1.2013" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1094.morphTo({ mode: "complex", x1: "1.5704", y1: "1.2013", x2: "1.5704", y2: "1.2613" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1095.morphTo({ mode: "complex", x1: "1.5104", y1: "1.2613", x2: "1.5704", y2: "1.2613" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1096.morphTo({ mode: "complex", x1: "1.5104", y1: "1.2013", x2: "1.5104", y2: "1.2613" }, { duration: 3.000, easing: ease.smoothInOut }),
]);
await Promise.all([
  _ln1093.morphTo({ mode: "complex", x1: "1.5404", y1: "1.2313", x2: "1.5404", y2: "1.2313" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1094.morphTo({ mode: "complex", x1: "1.5404", y1: "1.2313", x2: "1.5404", y2: "1.2313" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1095.morphTo({ mode: "complex", x1: "1.5404", y1: "1.2313", x2: "1.5404", y2: "1.2313" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1096.morphTo({ mode: "complex", x1: "1.5404", y1: "1.2313", x2: "1.5404", y2: "1.2313" }, { duration: 1.000, easing: ease.smoothInOut }),
]);
overlay.display();
await xaos.setFastJulia(false);
await xaos.setPalette({ algo: "xaos-0", seed: 999460631, phase: 0.0000 });
await xaos.setFormula("magnet");
await xaos.setJuliaPreviewSeed({ re: "2.0193023255813953853", im: "-0.022000000000000001542" });
await xaos.setAngle(-268.0000);
await xaos.setMaxIterations(251);
await xaos.setColoring({ out: "iter+real" });
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.02084", y: "0.04831", span: 4.953000000000e+00, spanY: 7.265000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 523407644, phase: 0.0000 });
await xaos.setFormula("magnet");
await xaos.setJuliaPreviewSeed({ re: "-0.057906976744186156036", im: "0" });
await xaos.setAngle(89.6000);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter+real" });
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "0.88499", y: "0.039171", span: 7.298000000000e-01, spanY: 1.070400000000e+00 });
await xaos.setPalette({ algo: "xaos-0", seed: 1982820186, phase: 0.0000 });
await xaos.setFormula("magnet");
await xaos.setJuliaPreviewSeed({ re: "1.2774418604651162634", im: "-0.92400000000000006488" });
await xaos.setColoring({ out: "iter" });
await xaos.setJuliaMode(true);
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "157", y: "380", span: 9.440000000000e+01, spanY: 1.380000000000e+02 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1716597759, phase: 0.0000 });
await xaos.setFormula("magnet");
await xaos.setJuliaPreviewSeed({ re: "3.0208139534883721999", im: "-0.022000000000000001542" });
await xaos.setAngle(-88.9000);
await xaos.setColoring({ out: "iter+real" });
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.9297", y: "-0.02747", span: 1.683000000000e+00, spanY: 2.468000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 98634059, phase: 0.0000 });
await xaos.setFormula("magnet");
await xaos.setJuliaPreviewSeed({ re: "-0.26191860465116291456", im: "-0.022000000000000001542" });
await xaos.setAngle(-274.0000);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "potential" });
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "0.9202", y: "0.05028", span: 1.371000000000e+00, spanY: 2.010000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 952140389, phase: 0.0000 });
await xaos.setFormula("magnet");
await xaos.setJuliaPreviewSeed({ re: "1.3330813953488371976", im: "0" });
await xaos.setColoring({ out: "smooth" });
await xaos.setJuliaMode(true);
await xaos.setPlane("inv-lambda-minus-one");
await xaos.setView({ x: "-0.01039", y: "0.008669", span: 1.341000000000e+00, spanY: 1.966000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 2094414250, phase: 0.0000 });
await xaos.setFormula("magnet");
await xaos.setJuliaPreviewSeed({ re: "1.6483720930232558244", im: "0" });
await xaos.setAngle(-91.6000);
await xaos.setColoring({ out: "potential" });
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.011859", y: "0.016696", span: 8.126000000000e-01, spanY: 1.191800000000e+00 });
await sleep(3.000);
overlay.display();
await xaos.setPalette({ algo: "xaos-2", seed: 1083366997, phase: 0.0000 });
await xaos.setFormula("magnet2");
await xaos.setAngle(0.0000);
await xaos.setColoring({ out: "iter" });
await xaos.setPlane("mu");
await xaos.setView({ x: "1", y: "0", span: 3.000000000000e+00, spanY: 3.200000000000e+00 });
overlay.setSubtitle("There is also a second magnet fractal.", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.morphView({ x: "1.94584", y: "-0.90656", span: 5.348060000000e-02, spanY: 5.704600000000e-02 }, { duration: 6.000, easing: ease.smoothInOut });
await xaos.waitComplete();
overlay.clearScreen();
overlay.setSubtitle("The end.", { pos: "center", align: "center" });
await sleep(4.000);
overlay.clearScreen();
overlay.setSubtitle("The introduction to fractals\nwas done by Jan Hubicka in July 1997\nand later modified and updated\nfor new versions of XaoS\n\nCorrections by:\nTim Goodwin <tgoodwin@cygnus.co.uk>\nand\nDavid Meleedy <dmm@skepsis.com>\nand\nNix <nix@esperi.demon.co.uk>", { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle("Please visit xaos.sourceforge.net\nto download XaoS for yourself.\n\nThank You", { pos: "center", align: "center" });
await overlay.textSleep();
await xaos.resetTutorial();
overlay.display();
