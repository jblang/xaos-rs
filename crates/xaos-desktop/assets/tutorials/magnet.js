// Converted from XaoS tutorial/magnet.xaf
// SPDX-License-Identifier: GPL-2.0-or-later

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
const _ln0 = overlay.addLine({ mode: "complex", x1: "1.5404263026792413359", y1: "1.2313365559633509793", x2: "1.5404263026792413359", y2: "1.2313365559633509793", color: "#ffe182" });
const _ln1 = overlay.addLine({ mode: "complex", x1: "1.5404263026792413359", y1: "1.2313365559633509793", x2: "1.5404263026792413359", y2: "1.2313365559633509793", color: "#ffe182" });
const _ln2 = overlay.addLine({ mode: "complex", x1: "1.5404263026792413359", y1: "1.2313365559633509793", x2: "1.5404263026792413359", y2: "1.2313365559633509793", color: "#ffe182" });
const _ln3 = overlay.addLine({ mode: "complex", x1: "1.5404263026792413359", y1: "1.2313365559633509793", x2: "1.5404263026792413359", y2: "1.2313365559633509793", color: "#ffe182" });
await Promise.all([
  _ln0.morphTo({ mode: "complex", x1: "1.51043", y1: "1.20134", x2: "1.57043", y2: "1.20134" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1.morphTo({ mode: "complex", x1: "1.57043", y1: "1.20134", x2: "1.57043", y2: "1.26134" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2.morphTo({ mode: "complex", x1: "1.51043", y1: "1.26134", x2: "1.57043", y2: "1.26134" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln3.morphTo({ mode: "complex", x1: "1.51043", y1: "1.20134", x2: "1.51043", y2: "1.26134" }, { duration: 1.000, easing: ease.smoothInOut }),
]);
await Promise.all([
  xaos.morphJulia({ re: "1.4602", im: "-1.209" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln0.morphTo({ mode: "complex", x1: "1.4302", y1: "-1.239", x2: "1.4902", y2: "-1.239" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1.morphTo({ mode: "complex", x1: "1.4902", y1: "-1.239", x2: "1.4902", y2: "-1.179" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln2.morphTo({ mode: "complex", x1: "1.4302", y1: "-1.179", x2: "1.4902", y2: "-1.179" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln3.morphTo({ mode: "complex", x1: "1.4302", y1: "-1.239", x2: "1.4302", y2: "-1.179" }, { duration: 3.000, easing: ease.smoothInOut }),
]);
await Promise.all([
  xaos.morphJulia({ re: "-0.3184", im: "-1.1289" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln0.morphTo({ mode: "complex", x1: "-0.3484", y1: "-1.1589", x2: "-0.2884", y2: "-1.1589" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1.morphTo({ mode: "complex", x1: "-0.2884", y1: "-1.1589", x2: "-0.2884", y2: "-1.0989" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln2.morphTo({ mode: "complex", x1: "-0.3484", y1: "-1.0989", x2: "-0.2884", y2: "-1.0989" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln3.morphTo({ mode: "complex", x1: "-0.3484", y1: "-1.1589", x2: "-0.3484", y2: "-1.0989" }, { duration: 3.000, easing: ease.smoothInOut }),
]);
await Promise.all([
  xaos.morphJulia({ re: "-0.273", im: "1.378" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln0.morphTo({ mode: "complex", x1: "-0.303", y1: "1.348", x2: "-0.243", y2: "1.348" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1.morphTo({ mode: "complex", x1: "-0.243", y1: "1.348", x2: "-0.243", y2: "1.408" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln2.morphTo({ mode: "complex", x1: "-0.303", y1: "1.408", x2: "-0.243", y2: "1.408" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln3.morphTo({ mode: "complex", x1: "-0.303", y1: "1.348", x2: "-0.303", y2: "1.408" }, { duration: 3.000, easing: ease.smoothInOut }),
]);
await Promise.all([
  xaos.morphJulia({ re: "1.5404", im: "1.2313" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln0.morphTo({ mode: "complex", x1: "1.5104", y1: "1.2013", x2: "1.5704", y2: "1.2013" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1.morphTo({ mode: "complex", x1: "1.5704", y1: "1.2013", x2: "1.5704", y2: "1.2613" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln2.morphTo({ mode: "complex", x1: "1.5104", y1: "1.2613", x2: "1.5704", y2: "1.2613" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln3.morphTo({ mode: "complex", x1: "1.5104", y1: "1.2013", x2: "1.5104", y2: "1.2613" }, { duration: 3.000, easing: ease.smoothInOut }),
]);
await Promise.all([
  _ln0.morphTo({ mode: "complex", x1: "1.5404", y1: "1.2313", x2: "1.5404", y2: "1.2313" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1.morphTo({ mode: "complex", x1: "1.5404", y1: "1.2313", x2: "1.5404", y2: "1.2313" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2.morphTo({ mode: "complex", x1: "1.5404", y1: "1.2313", x2: "1.5404", y2: "1.2313" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln3.morphTo({ mode: "complex", x1: "1.5404", y1: "1.2313", x2: "1.5404", y2: "1.2313" }, { duration: 1.000, easing: ease.smoothInOut }),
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
overlay.display();
