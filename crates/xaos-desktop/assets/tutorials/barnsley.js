// Converted from XaoS tutorial/barnsley.xaf
// SPDX-License-Identifier: GPL-2.0-or-later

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
const _ln0 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ffe182" });
const _ln1 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ffe182" });
const _ln2 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ffe182" });
const _ln3 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ffe182" });
await xaos.setFastJulia(true);
await Promise.all([
  _ln0.morphTo({ mode: "complex", x1: "0.97109", y1: "-0.655", x2: "1.03109", y2: "-0.655" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1.morphTo({ mode: "complex", x1: "1.03109", y1: "-0.655", x2: "1.03109", y2: "-0.595" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2.morphTo({ mode: "complex", x1: "0.97109", y1: "-0.595", x2: "1.03109", y2: "-0.595" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln3.morphTo({ mode: "complex", x1: "0.97109", y1: "-0.655", x2: "0.97109", y2: "-0.595" }, { duration: 1.000, easing: ease.smoothInOut }),
]);
overlay.setSubtitle("but it has beautiful Julias!", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
const _ln4 = overlay.addLine({ mode: "complex", x1: "0.97109", y1: "-0.655", x2: "1.03109", y2: "-0.655", color: "#ffe182" });
const _ln5 = overlay.addLine({ mode: "complex", x1: "1.03109", y1: "-0.655", x2: "1.03109", y2: "-0.595", color: "#ffe182" });
const _ln6 = overlay.addLine({ mode: "complex", x1: "0.97109", y1: "-0.595", x2: "1.03109", y2: "-0.595", color: "#ffe182" });
const _ln7 = overlay.addLine({ mode: "complex", x1: "0.97109", y1: "-0.655", x2: "0.97109", y2: "-0.595", color: "#ffe182" });
await Promise.all([
  xaos.morphJulia({ re: "1.0327", im: "0.5" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln4.morphTo({ mode: "complex", x1: "1.0027", y1: "0.47", x2: "1.0627", y2: "0.47" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln5.morphTo({ mode: "complex", x1: "1.0627", y1: "0.47", x2: "1.0627", y2: "0.53" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln6.morphTo({ mode: "complex", x1: "1.0027", y1: "0.53", x2: "1.0627", y2: "0.53" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln7.morphTo({ mode: "complex", x1: "1.0027", y1: "0.47", x2: "1.0027", y2: "0.53" }, { duration: 2.000, easing: ease.smoothInOut }),
]);
await Promise.all([
  xaos.morphJulia({ re: "0.3582", im: "1.237" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln4.morphTo({ mode: "complex", x1: "0.3282", y1: "1.207", x2: "0.3882", y2: "1.207" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln5.morphTo({ mode: "complex", x1: "0.3882", y1: "1.207", x2: "0.3882", y2: "1.267" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln6.morphTo({ mode: "complex", x1: "0.3282", y1: "1.267", x2: "0.3882", y2: "1.267" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln7.morphTo({ mode: "complex", x1: "0.3282", y1: "1.207", x2: "0.3282", y2: "1.267" }, { duration: 2.000, easing: ease.smoothInOut }),
]);
await Promise.all([
  xaos.morphJulia({ re: "-0.3582", im: "1.237" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln4.morphTo({ mode: "complex", x1: "-0.3882", y1: "1.207", x2: "-0.3282", y2: "1.207" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln5.morphTo({ mode: "complex", x1: "-0.3282", y1: "1.207", x2: "-0.3282", y2: "1.267" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln6.morphTo({ mode: "complex", x1: "-0.3882", y1: "1.267", x2: "-0.3282", y2: "1.267" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln7.morphTo({ mode: "complex", x1: "-0.3882", y1: "1.207", x2: "-0.3882", y2: "1.267" }, { duration: 2.000, easing: ease.smoothInOut }),
]);
await Promise.all([
  xaos.morphJulia({ re: "-1.0327", im: "0.65" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln4.morphTo({ mode: "complex", x1: "-1.0627", y1: "0.62", x2: "-1.0027", y2: "0.62" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln5.morphTo({ mode: "complex", x1: "-1.0027", y1: "0.62", x2: "-1.0027", y2: "0.68" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln6.morphTo({ mode: "complex", x1: "-1.0627", y1: "0.68", x2: "-1.0027", y2: "0.68" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln7.morphTo({ mode: "complex", x1: "-1.0627", y1: "0.62", x2: "-1.0627", y2: "0.68" }, { duration: 2.000, easing: ease.smoothInOut }),
]);
await Promise.all([
  xaos.morphJulia({ re: "-1.1591", im: "-0.6125" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln4.morphTo({ mode: "complex", x1: "-1.1891", y1: "-0.6425", x2: "-1.1291", y2: "-0.6425" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln5.morphTo({ mode: "complex", x1: "-1.1291", y1: "-0.6425", x2: "-1.1291", y2: "-0.5825" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln6.morphTo({ mode: "complex", x1: "-1.1891", y1: "-0.5825", x2: "-1.1291", y2: "-0.5825" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln7.morphTo({ mode: "complex", x1: "-1.1891", y1: "-0.6425", x2: "-1.1891", y2: "-0.5825" }, { duration: 2.000, easing: ease.smoothInOut }),
]);
await Promise.all([
  _ln4.morphTo({ mode: "complex", x1: "-1.1591", y1: "-0.6125", x2: "-1.1591", y2: "-0.6125" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln5.morphTo({ mode: "complex", x1: "-1.1591", y1: "-0.6125", x2: "-1.1591", y2: "-0.6125" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln6.morphTo({ mode: "complex", x1: "-1.1591", y1: "-0.6125", x2: "-1.1591", y2: "-0.6125" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln7.morphTo({ mode: "complex", x1: "-1.1591", y1: "-0.6125", x2: "-1.1591", y2: "-0.6125" }, { duration: 1.000, easing: ease.smoothInOut }),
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
overlay.display();
