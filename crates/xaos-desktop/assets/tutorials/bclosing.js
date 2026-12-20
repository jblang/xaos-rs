// Converted from XaoS tutorial/Bclosing.xaf
// SPDX-License-Identifier: GPL-2.0-or-later

await xaos.reset();
await xaos.setFormula("carpet");
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0.32622", y: "-0.49166", span: 2.130500000000e-01 });
await xaos.setPalette({ algo: "xaos-2", seed: 1511036653, phase: 0.0000 });
await xaos.setContinuousZoom(-1);
await sleep(10.000);
await xaos.setZoomCenter("0.18669458707165150385", "-0.38868516453635421515");
overlay.setSubtitle("Kedves VendÃ©geink!", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.setSubtitle("ÃnÃ¶k most a\n\nBevezetÃ©s a fraktÃ¡lok vilÃ¡gÃ¡ba\n\ncÃ­mÅ± fraktÃ¡lbemutatÃ³bÃ³l\nlÃ¡ttak rÃ©szleteket.", { pos: "bottom", align: "center" });
await overlay.textSleep();
await sleep(1.000);
overlay.setSubtitle("A program ingyenesen letÃ¶lthetÅ\na Bolyai IntÃ©zet weboldalÃ¡rÃ³l.", { pos: "bottom", align: "center" });
await overlay.textSleep();
await sleep(10.000);
await overlay.textSleep();
overlay.setSubtitle("Szeretettel kÃ¶szÃ¶ntjÃ¼k\nkedves vendÃ©geinket az\n\nEGYETEMI TAVASZ\na Bolyai IntÃ©zetben\n\nrendezvÃ©nyÃ¼nkÃ¶n!", { pos: "bottom", align: "center" });
await sleep(30.000);
overlay.setSubtitle("A hÃ¡ttÃ©rben jelenleg\na Sierpinski-szÅnyeg\ngeometriai inverziÃ³val\ntranszformÃ¡lt vÃ¡ltozatÃ¡t lÃ¡thatjuk.", { pos: "bottom", align: "center" });
await overlay.textSleep();
await sleep(5.000);
overlay.setSubtitle("JÃ³l megfigyelhetÅ, ahogyan\naz egyenes szakaszok kÃ¶rÃ­vekkÃ©\nvÃ¡lnak az inverzÃ­v sÃ­kon.", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.setSubtitle("Az is jÃ³l lÃ¡tszik, hogy\na vÃ©ges terÃ¼letÅ± Sierpinski-szÅnyeg\naz inverziÃ³ utÃ¡n\nvÃ©gtelen terÃ¼letÅ±vÃ© vÃ¡ltozik,\nmivel az alapkÃ¶r kÃ¶zÃ©ppontjÃ¡t\na Sierpinski-szÅnyeg\nbelsejÃ©ben vettÃ¼k fel.", { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.setSubtitle("Szeretettel kÃ¶szÃ¶ntjÃ¼k\nkedves vendÃ©geinket az\n\nEGYETEMI TAVASZ\na Bolyai IntÃ©zetben\n\nrendezvÃ©nyÃ¼nkÃ¶n!", { pos: "bottom", align: "center", color: "#f5f7fc" });
await sleep(30.000);
overlay.display();
