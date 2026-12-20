// Converted from XaoS tutorial/julia.xaf
// SPDX-License-Identifier: GPL-2.0-or-later

await xaos.reset();
await xaos.setSolidGuessRange(65536);
await xaos.setPalette({ algo: "xaos-1", seed: 1449951317, phase: 0.0000 });
await xaos.setView({ x: "-0.22311", y: "-0.018983", span: 5.477900000000e-01 });
overlay.setSubtitle(t("cat-juliach"), { pos: "center", align: "center" });
await sleep(5.000);
overlay.display();
await xaos.morphView({ x: "-0.75", y: "0.0", span: 2.500000000000e+00 }, { duration: 2.000, easing: ease.smoothInOut });
overlay.setSubtitle(t("cat-julia"), { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle(t("cat-julia1"), { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setFastJulia(true);
await xaos.setJuliaPreviewSeed({ re: "-0.75470740436081123169", im: "0.27208353381654335628" });
overlay.display();
overlay.setSubtitle(t("cat-julia2"), { pos: "bottom", align: "center" });
await sleep(3.000);
overlay.display();
overlay.setSubtitle(t("cat-julia3"), { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle(t("cat-julia4"), { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle(t("cat-julia5"), { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle(t("cat-julia6"), { pos: "bottom", align: "center" });
const _ln0 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ffe182" });
const _ln1 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ffe182" });
const _ln2 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ffe182" });
const _ln3 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ffe182" });
await Promise.all([
  _ln0.morphTo({ mode: "complex", x1: "-0.788041", y1: "0.23875", x2: "-0.788041", y2: "0.305417" }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln1.morphTo({ mode: "complex", x1: "-0.788041", y1: "0.305417", x2: "-0.721374", y2: "0.305417" }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2.morphTo({ mode: "complex", x1: "-0.788041", y1: "0.23875", x2: "-0.721374", y2: "0.23875" }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln3.morphTo({ mode: "complex", x1: "-0.721374", y1: "0.305417", x2: "-0.721374", y2: "0.23875" }, { duration: 0.500, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
overlay.setSubtitle(t("cat-julia7"), { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle(t("cat-julia8"), { pos: "bottom", align: "center", color: "#f5f7fc" });
await Promise.all([
  xaos.morphJulia({ re: "0", im: "0" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln0.morphTo({ mode: "complex", x1: "-0.0333333", y1: "-0.0333333", x2: "-0.0333333", y2: "0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1.morphTo({ mode: "complex", x1: "-0.0333333", y1: "0.0333333", x2: "0.0333333", y2: "0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2.morphTo({ mode: "complex", x1: "-0.0333333", y1: "-0.0333333", x2: "0.0333333", y2: "-0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln3.morphTo({ mode: "complex", x1: "0.0333333", y1: "0.0333333", x2: "0.0333333", y2: "-0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
overlay.setSubtitle(t("cat-julia9"), { pos: "bottom", align: "center", color: "#f5f7fc" });
await Promise.all([
  xaos.morphJulia({ re: "-0.76053779069767441922", im: "-0.16250000000000001043" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln0.morphTo({ mode: "complex", x1: "-0.793871", y1: "-0.195833", x2: "-0.793871", y2: "-0.129167" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1.morphTo({ mode: "complex", x1: "-0.793871", y1: "-0.129167", x2: "-0.727204", y2: "-0.129167" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2.morphTo({ mode: "complex", x1: "-0.793871", y1: "-0.195833", x2: "-0.727204", y2: "-0.195833" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln3.morphTo({ mode: "complex", x1: "-0.727204", y1: "-0.129167", x2: "-0.727204", y2: "-0.195833" }, { duration: 1.000, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
overlay.setSubtitle(t("cat-julia10"), { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
await xaos.setJuliaPreviewSeed({ re: "0.36700581395348844398", im: "0.025" });
const _ln4 = overlay.addLine({ mode: "complex", x1: "0.333672", y1: "-0.00833333", x2: "0.333672", y2: "0.0583333", color: "#f5f7fc" });
const _ln5 = overlay.addLine({ mode: "complex", x1: "0.333672", y1: "0.0583333", x2: "0.400339", y2: "0.0583333", color: "#f5f7fc" });
const _ln6 = overlay.addLine({ mode: "complex", x1: "0.333672", y1: "-0.00833333", x2: "0.400339", y2: "-0.00833333", color: "#f5f7fc" });
const _ln7 = overlay.addLine({ mode: "complex", x1: "0.400339", y1: "0.0583333", x2: "0.400339", y2: "-0.00833333", color: "#f5f7fc" });
await Promise.all([
  xaos.morphJulia({ re: "0.33539244186046518622", im: "-0.0125" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln4.morphTo({ mode: "complex", x1: "0.302059", y1: "-0.0458333", x2: "0.302059", y2: "0.0208333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln5.morphTo({ mode: "complex", x1: "0.302059", y1: "0.0208333", x2: "0.368726", y2: "0.0208333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln6.morphTo({ mode: "complex", x1: "0.302059", y1: "-0.0458333", x2: "0.368726", y2: "-0.0458333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln7.morphTo({ mode: "complex", x1: "0.368726", y1: "0.0208333", x2: "0.368726", y2: "-0.0458333" }, { duration: 1.000, easing: ease.smoothInOut }),
]);
await Promise.all([
  xaos.morphJulia({ re: "0.3775436046511628633", im: "-0.6125" }, { duration: 1.000, easing: ease.linear }),
  _ln4.morphTo({ mode: "complex", x1: "0.34421", y1: "-0.645833", x2: "0.34421", y2: "-0.579167" }, { duration: 1.000, easing: ease.linear }),
  _ln5.morphTo({ mode: "complex", x1: "0.34421", y1: "-0.579167", x2: "0.410877", y2: "-0.579167" }, { duration: 1.000, easing: ease.linear }),
  _ln6.morphTo({ mode: "complex", x1: "0.34421", y1: "-0.645833", x2: "0.410877", y2: "-0.645833" }, { duration: 1.000, easing: ease.linear }),
  _ln7.morphTo({ mode: "complex", x1: "0.410877", y1: "-0.579167", x2: "0.410877", y2: "-0.645833" }, { duration: 1.000, easing: ease.linear }),
]);
await Promise.all([
  xaos.morphJulia({ re: "-0.086119186046511585078", im: "-0.975" }, { duration: 1.000, easing: ease.linear }),
  _ln4.morphTo({ mode: "complex", x1: "-0.119453", y1: "-1.00833", x2: "-0.119453", y2: "-0.941667" }, { duration: 1.000, easing: ease.linear }),
  _ln5.morphTo({ mode: "complex", x1: "-0.119453", y1: "-0.941667", x2: "-0.0527859", y2: "-0.941667" }, { duration: 1.000, easing: ease.linear }),
  _ln6.morphTo({ mode: "complex", x1: "-0.119453", y1: "-1.00833", x2: "-0.0527859", y2: "-1.00833" }, { duration: 1.000, easing: ease.linear }),
  _ln7.morphTo({ mode: "complex", x1: "-0.0527859", y1: "-0.941667", x2: "-0.0527859", y2: "-1.00833" }, { duration: 1.000, easing: ease.linear }),
]);
await Promise.all([
  xaos.morphJulia({ re: "-0.59193313953488371076", im: "-0.65" }, { duration: 1.000, easing: ease.linear }),
  _ln4.morphTo({ mode: "complex", x1: "-0.625266", y1: "-0.683333", x2: "-0.625266", y2: "-0.616667" }, { duration: 1.000, easing: ease.linear }),
  _ln5.morphTo({ mode: "complex", x1: "-0.625266", y1: "-0.616667", x2: "-0.5586", y2: "-0.616667" }, { duration: 1.000, easing: ease.linear }),
  _ln6.morphTo({ mode: "complex", x1: "-0.625266", y1: "-0.683333", x2: "-0.5586", y2: "-0.683333" }, { duration: 1.000, easing: ease.linear }),
  _ln7.morphTo({ mode: "complex", x1: "-0.5586", y1: "-0.616667", x2: "-0.5586", y2: "-0.683333" }, { duration: 1.000, easing: ease.linear }),
]);
await Promise.all([
  xaos.morphJulia({ re: "-0.76053779069767441922", im: "-0.1375" }, { duration: 1.000, easing: ease.linear }),
  _ln4.morphTo({ mode: "complex", x1: "-0.793871", y1: "-0.170833", x2: "-0.793871", y2: "-0.104167" }, { duration: 1.000, easing: ease.linear }),
  _ln5.morphTo({ mode: "complex", x1: "-0.793871", y1: "-0.104167", x2: "-0.727204", y2: "-0.104167" }, { duration: 1.000, easing: ease.linear }),
  _ln6.morphTo({ mode: "complex", x1: "-0.793871", y1: "-0.170833", x2: "-0.727204", y2: "-0.170833" }, { duration: 1.000, easing: ease.linear }),
  _ln7.morphTo({ mode: "complex", x1: "-0.727204", y1: "-0.104167", x2: "-0.727204", y2: "-0.170833" }, { duration: 1.000, easing: ease.linear }),
]);
await Promise.all([
  xaos.morphJulia({ re: "-0.77107558139534883854", im: "0.175" }, { duration: 1.000, easing: ease.linear }),
  _ln4.morphTo({ mode: "complex", x1: "-0.804409", y1: "0.141667", x2: "-0.804409", y2: "0.208333" }, { duration: 1.000, easing: ease.linear }),
  _ln5.morphTo({ mode: "complex", x1: "-0.804409", y1: "0.208333", x2: "-0.737742", y2: "0.208333" }, { duration: 1.000, easing: ease.linear }),
  _ln6.morphTo({ mode: "complex", x1: "-0.804409", y1: "0.141667", x2: "-0.737742", y2: "0.141667" }, { duration: 1.000, easing: ease.linear }),
  _ln7.morphTo({ mode: "complex", x1: "-0.737742", y1: "0.208333", x2: "-0.737742", y2: "0.141667" }, { duration: 1.000, easing: ease.linear }),
]);
await Promise.all([
  xaos.morphJulia({ re: "-0.57085755813953487222", im: "0.6625" }, { duration: 1.000, easing: ease.linear }),
  _ln4.morphTo({ mode: "complex", x1: "-0.604191", y1: "0.629167", x2: "-0.604191", y2: "0.695833" }, { duration: 1.000, easing: ease.linear }),
  _ln5.morphTo({ mode: "complex", x1: "-0.604191", y1: "0.695833", x2: "-0.537524", y2: "0.695833" }, { duration: 1.000, easing: ease.linear }),
  _ln6.morphTo({ mode: "complex", x1: "-0.604191", y1: "0.629167", x2: "-0.537524", y2: "0.629167" }, { duration: 1.000, easing: ease.linear }),
  _ln7.morphTo({ mode: "complex", x1: "-0.537524", y1: "0.695833", x2: "-0.537524", y2: "0.629167" }, { duration: 1.000, easing: ease.linear }),
]);
await Promise.all([
  xaos.morphJulia({ re: "-0.10719476744186042373", im: "0.925" }, { duration: 1.000, easing: ease.linear }),
  _ln4.morphTo({ mode: "complex", x1: "-0.140528", y1: "0.891667", x2: "-0.140528", y2: "0.958333" }, { duration: 1.000, easing: ease.linear }),
  _ln5.morphTo({ mode: "complex", x1: "-0.140528", y1: "0.958333", x2: "-0.0738614", y2: "0.958333" }, { duration: 1.000, easing: ease.linear }),
  _ln6.morphTo({ mode: "complex", x1: "-0.140528", y1: "0.891667", x2: "-0.0738614", y2: "0.891667" }, { duration: 1.000, easing: ease.linear }),
  _ln7.morphTo({ mode: "complex", x1: "-0.0738614", y1: "0.958333", x2: "-0.0738614", y2: "0.891667" }, { duration: 1.000, easing: ease.linear }),
]);
await Promise.all([
  xaos.morphJulia({ re: "0.34593023255813960533", im: "0.625" }, { duration: 1.000, easing: ease.linear }),
  _ln4.morphTo({ mode: "complex", x1: "0.312597", y1: "0.591667", x2: "0.312597", y2: "0.658333" }, { duration: 1.000, easing: ease.linear }),
  _ln5.morphTo({ mode: "complex", x1: "0.312597", y1: "0.658333", x2: "0.379264", y2: "0.658333" }, { duration: 1.000, easing: ease.linear }),
  _ln6.morphTo({ mode: "complex", x1: "0.312597", y1: "0.591667", x2: "0.379264", y2: "0.591667" }, { duration: 1.000, easing: ease.linear }),
  _ln7.morphTo({ mode: "complex", x1: "0.379264", y1: "0.658333", x2: "0.379264", y2: "0.591667" }, { duration: 1.000, easing: ease.linear }),
]);
await Promise.all([
  xaos.morphJulia({ re: "0.28270348837209308981", im: "0" }, { duration: 1.000, easing: ease.linear }),
  _ln4.morphTo({ mode: "complex", x1: "0.24937", y1: "-0.0333333", x2: "0.24937", y2: "0.0333333" }, { duration: 1.000, easing: ease.linear }),
  _ln5.morphTo({ mode: "complex", x1: "0.24937", y1: "0.0333333", x2: "0.316037", y2: "0.0333333" }, { duration: 1.000, easing: ease.linear }),
  _ln6.morphTo({ mode: "complex", x1: "0.24937", y1: "-0.0333333", x2: "0.316037", y2: "-0.0333333" }, { duration: 1.000, easing: ease.linear }),
  _ln7.morphTo({ mode: "complex", x1: "0.316037", y1: "0.0333333", x2: "0.316037", y2: "-0.0333333" }, { duration: 1.000, easing: ease.linear }),
]);
await Promise.all([
  xaos.morphJulia({ re: "0.36700581395348844398", im: "0.025" }, { duration: 1.000, easing: ease.linear }),
  _ln4.morphTo({ mode: "complex", x1: "0.333672", y1: "-0.00833333", x2: "0.333672", y2: "0.0583333" }, { duration: 1.000, easing: ease.linear }),
  _ln5.morphTo({ mode: "complex", x1: "0.333672", y1: "0.0583333", x2: "0.400339", y2: "0.0583333" }, { duration: 1.000, easing: ease.linear }),
  _ln6.morphTo({ mode: "complex", x1: "0.333672", y1: "-0.00833333", x2: "0.400339", y2: "-0.00833333" }, { duration: 1.000, easing: ease.linear }),
  _ln7.morphTo({ mode: "complex", x1: "0.400339", y1: "0.0583333", x2: "0.400339", y2: "-0.00833333" }, { duration: 1.000, easing: ease.linear }),
]);
await Promise.all([
  xaos.morphJulia({ re: "0.36700581395348844398", im: "0.025" }, { duration: 1.000, easing: ease.linear }),
  _ln4.morphTo({ mode: "complex", x1: "0.333672", y1: "-0.00833333", x2: "0.333672", y2: "0.0583333" }, { duration: 1.000, easing: ease.linear }),
  _ln5.morphTo({ mode: "complex", x1: "0.333672", y1: "0.0583333", x2: "0.400339", y2: "0.0583333" }, { duration: 1.000, easing: ease.linear }),
  _ln6.morphTo({ mode: "complex", x1: "0.333672", y1: "-0.00833333", x2: "0.400339", y2: "-0.00833333" }, { duration: 1.000, easing: ease.linear }),
  _ln7.morphTo({ mode: "complex", x1: "0.400339", y1: "0.0583333", x2: "0.400339", y2: "-0.00833333" }, { duration: 1.000, easing: ease.linear }),
]);
await xaos.setFastJulia(false);
await xaos.waitComplete();
overlay.setSubtitle(t("cat-theme"), { pos: "bottom", align: "center", color: "#f5f7fc" });
await Promise.all([
  _ln4.morphTo({ mode: "screen", x1: 1, y1: 0, x2: 1, y2: 0 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln5.morphTo({ mode: "screen", x1: 1, y1: 0, x2: 1, y2: 0 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln6.morphTo({ mode: "screen", x1: 1, y1: 0, x2: 1, y2: 0 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln7.morphTo({ mode: "screen", x1: 1, y1: 0, x2: 1, y2: 0 }, { duration: 0.500, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
overlay.display();
overlay.setSubtitle(t("cat-theme1"), { pos: "bottom", align: "center", color: "#f5f7fc" });
await sleep(0.500);
await xaos.setPalette({ algo: "xaos-1", seed: 179327363, phase: 0.0000 });
await xaos.morphView({ x: "-0.563733", y: "-0.642253", span: 1.933720000000e-02 }, { duration: 5.000, easing: ease.smoothInOut });
overlay.display();
await xaos.waitComplete();
overlay.display();
overlay.setSubtitle(t("cat-theme2"), { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
await xaos.setJuliaMode(true);
await xaos.setJuliaPreviewSeed({ re: "-0.56373290058361424286", im: "-0.64225330414353426158" });
overlay.setSubtitle(t("cat-theme3"), { pos: "bottom", align: "center", color: "#f5f7fc" });
await sleep(1.000);
await xaos.morphView({ x: "0", y: "0", span: 2.500000000000e+00 }, { duration: 4.000, easing: ease.smoothInOut });
overlay.display();
await xaos.waitComplete();
overlay.setSubtitle(t("cat-theme4"), { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle(t("cat-theme5"), { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle(t("cat-theme6"), { pos: "bottom", align: "center", color: "#f5f7fc" });
await xaos.morphView({ x: "-0.0075841", y: "0.00025775", span: 1.274500000000e-01 }, { duration: 6.000, easing: ease.smoothInOut });
await xaos.waitComplete();
overlay.setSubtitle(t("cat-theme7"), { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle(t("cat-theme8"), { pos: "bottom", align: "center", color: "#f5f7fc" });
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
overlay.display();
