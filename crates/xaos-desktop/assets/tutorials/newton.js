// Converted from XaoS tutorial/newton.xaf
// SPDX-License-Identifier: GPL-2.0-or-later

await xaos.reset();
overlay.clearScreen();
overlay.setSubtitle(t("cat-intro3"), { pos: "center", align: "center" });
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
overlay.setSubtitle(t("cat-newton"), { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle(t("cat-newton1"), { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle(t("cat-newton2"), { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle(t("cat-newton3"), { pos: "bottom", align: "center" });
const _ln0 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln2 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln3 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln4 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln5 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln6 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln7 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln8 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln9 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln10 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln11 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
await Promise.all([
  _ln0.morphTo({ mode: "complex", x1: "0.966667", y1: "-0.0333333", x2: "0.966667", y2: "0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1.morphTo({ mode: "complex", x1: "0.966667", y1: "0.0333333", x2: "1.03333", y2: "0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2.morphTo({ mode: "complex", x1: "0.966667", y1: "-0.0333333", x2: "1.03333", y2: "-0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln3.morphTo({ mode: "complex", x1: "1.03333", y1: "0.0333333", x2: "1.03333", y2: "-0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln4.morphTo({ mode: "complex", x1: "-0.533415", y1: "0.83323", x2: "-0.533415", y2: "0.899896" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln5.morphTo({ mode: "complex", x1: "-0.533415", y1: "0.899896", x2: "-0.466749", y2: "0.899896" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln6.morphTo({ mode: "complex", x1: "-0.533415", y1: "0.83323", x2: "-0.466749", y2: "0.83323" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln7.morphTo({ mode: "complex", x1: "-0.466749", y1: "0.899896", x2: "-0.466749", y2: "0.83323" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln8.morphTo({ mode: "complex", x1: "-0.533415", y1: "-0.83323", x2: "-0.533415", y2: "-0.899896" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln9.morphTo({ mode: "complex", x1: "-0.533415", y1: "-0.899896", x2: "-0.466749", y2: "-0.899896" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln10.morphTo({ mode: "complex", x1: "-0.533415", y1: "-0.83323", x2: "-0.466749", y2: "-0.83323" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln11.morphTo({ mode: "complex", x1: "-0.466749", y1: "-0.899896", x2: "-0.466749", y2: "-0.83323" }, { duration: 1.000, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
overlay.display();
overlay.setSubtitle(t("cat-newton4"), { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
await xaos.morphView({ x: "-0.486472951", y: "-0.239423987", span: 3.400527810000e-05 }, { duration: 5.000, easing: ease.smoothInOut });
await xaos.waitComplete();
overlay.setSubtitle(t("cat-newton5"), { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle(t("cat-newton6"), { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle(t("cat-newton7"), { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle(t("cat-newton8"), { pos: "bottom", align: "center", color: "#f5f7fc" });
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
overlay.setSubtitle(t("cat-newton9"), { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle(t("cat-newton10"), { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle(t("cat-newton11"), { pos: "bottom", align: "center", color: "#f5f7fc" });
const _ln12 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln13 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln14 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln15 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln16 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln17 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln18 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln19 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln20 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln21 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln22 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln23 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln24 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln25 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln26 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln27 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
await Promise.all([
  _ln12.morphTo({ mode: "complex", x1: "0.966667", y1: "-0.0333333", x2: "0.966667", y2: "0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln13.morphTo({ mode: "complex", x1: "0.966667", y1: "0.0333333", x2: "1.03333", y2: "0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln14.morphTo({ mode: "complex", x1: "0.966667", y1: "-0.0333333", x2: "1.03333", y2: "-0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln15.morphTo({ mode: "complex", x1: "1.03333", y1: "0.0333333", x2: "1.03333", y2: "-0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln16.morphTo({ mode: "complex", x1: "-0.966667", y1: "-0.0333333", x2: "-0.966667", y2: "0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln17.morphTo({ mode: "complex", x1: "-0.966667", y1: "0.0333333", x2: "-1.03333", y2: "0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln18.morphTo({ mode: "complex", x1: "-0.966667", y1: "-0.0333333", x2: "-1.03333", y2: "-0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln19.morphTo({ mode: "complex", x1: "-1.03333", y1: "0.0333333", x2: "-1.03333", y2: "-0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln20.morphTo({ mode: "complex", x1: "-0.0333333", y1: "0.966667", x2: "0.0333333", y2: "0.966667" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln21.morphTo({ mode: "complex", x1: "0.0333333", y1: "0.966667", x2: "0.0333333", y2: "1.03333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln22.morphTo({ mode: "complex", x1: "-0.0333333", y1: "0.966667", x2: "-0.0333333", y2: "1.03333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln23.morphTo({ mode: "complex", x1: "0.0333333", y1: "1.03333", x2: "-0.0333333", y2: "1.03333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln24.morphTo({ mode: "complex", x1: "-0.0333333", y1: "-0.966667", x2: "0.0333333", y2: "-0.966667" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln25.morphTo({ mode: "complex", x1: "0.0333333", y1: "-0.966667", x2: "0.0333333", y2: "-1.03333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln26.morphTo({ mode: "complex", x1: "-0.0333333", y1: "-0.966667", x2: "-0.0333333", y2: "-1.03333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln27.morphTo({ mode: "complex", x1: "0.0333333", y1: "-1.03333", x2: "-0.0333333", y2: "-1.03333" }, { duration: 1.000, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
overlay.display();
overlay.display();
