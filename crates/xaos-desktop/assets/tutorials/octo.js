// Converted from XaoS tutorial/octo.xaf
// SPDX-License-Identifier: GPL-2.0-or-later

await xaos.reset();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "An introduction to fractals\n\nChapter 7-Octo",
  "cs": "Úvod do fraktálů\n\nČást sedmá-Octo",
  "de": "Fraktale - Eine Einführung\n\nKapitel 7 - Octo",
  "es": "Una introducción a los fractales\n\nCapítulo 7 - Octo",
  "fr": "Une introduction aux fractales\n\nChapitre 7 - Octo",
  "hu": "Bevezetés a fraktálok világába\n\n7. fejezet\nOcto",
  "it": "Una introduzione ai frattali\n\nCapitolo 7-Octo",
  "pt": "Uma introdução aos fractais\n\nChapter 7-Octo",
  "ro": "Fractali - O introducere\n\nCapitolul 7-Octo",
  "ru": "Введение в фракталы\n\nГлава 7-Окто",
  "ar": "مقدمة في الفركتلات\n\nالفصل 7 - Octo",
  "bn": "ফ্র্যাক্টালের পরিচিতি\n\nঅধ্যায় ৭ - Octo",
  "he": "מבוא לפרקטלים\n\nפרק 7 - אוקטו",
  "hi": "फ्रैक्टल का परिचय\n\nअध्याय 7 - ऑक्टो",
  "hy": "Ներածություն ֆրակտալների մասին\n\nԳլուխ 7 - Octo",
  "id": "Pengantar fraktal\n\nBab 7 - Octo",
  "is": "Kynning á fraktölum\n\n7. kafli – Octo",
  "ja": "フラクタル入門\n\n第7章 - Octo",
  "ko": "프랙탈 입문\n\n7장 - Octo",
  "nl": "Een inleiding tot fractals\n\nHoofdstuk 7 - Octo",
  "pl": "Wprowadzenie do fraktali\n\nRozdział 7 — Octo",
  "sk": "Úvod do fraktálov\n\nKapitola 7 – Octo",
  "sr": "Увод у фрактале\n\nПоглавље 7 – Octo",
  "sv": "En introduktion till fraktaler\n\nKapitel 7 – Octo",
  "tr": "Fraktallara giriş\n\nBölüm 7 - Octo",
  "uk": "Вступ до фракталів\n\nРозділ 7 — Octo",
  "vi": "Nhập môn phân hình (fractal)\n\nChương 7 - Octo",
  "zh": "分形入门\n\n第 7 章 - Octo",
  "zh-TW": "碎形簡介\n\n第 7 章－Octo",
}, { pos: "center", align: "center" });
await sleep(5.000);
overlay.display();
overlay.setSubtitle({
  "en": "Octo is a less well known fractal.",
  "cs": "Octo je jeden \nz méně známych fraktálů",
  "de": "Octo ist ein Fraktal, das durch\neine weniger oft benutzte Formel\nerzeugt wird.",
  "es": "Octo es un fractal menos conocido.",
  "fr": "Octo est une fractale\ngénérée par une formule\nmoins couramment utilisée",
  "hu": "Az Octo nem igazán ismert fraktál.",
  "it": "Octo è un frattale molto meno noto.",
  "pt": "O octo é o fractal menos conhecido.",
  "ro": "Octo este un fractal mai putin\ncunoscut.",
  "ru": "Окто - менее известный фрактал.",
  "ar": "Octo هو فركتل أقل شهرة.",
  "bn": "Octo একটি অপেক্ষাকৃত কম পরিচিত ফ্র্যাক্টাল।",
  "he": "אוקטו הוא פרקטל פחות מוכר.",
  "hi": "ऑक्टो एक कम जाना-पहचाना फ्रैक्टल है।",
  "hy": "Octo-ն քիչ հայտնի ֆրակտալ է։",
  "id": "Octo adalah fraktal yang kurang dikenal.",
  "is": "Octo er minna þekktur fraktall.",
  "ja": "Octoはあまり知られていない\nフラクタルです。",
  "ko": "Octo는 비교적 덜 알려진\n프랙탈입니다.",
  "nl": "Octo is een minder bekende fractal.",
  "pl": "Octo to mniej znany fraktal.",
  "sk": "Octo je menej známy fraktál.",
  "sr": "Octo је мање познат фрактал.",
  "sv": "Octo är en mindre känd fraktal.",
  "tr": "Octo daha az bilinen bir fraktaldır.",
  "uk": "Octo — менш відомий фрактал.",
  "vi": "Octo là một phân hình ít được biết đến.",
  "zh": "Octo 是一个不太知名的分形。",
  "zh-TW": "Octo 是一個較不為人知的碎形。",
}, { pos: "bottom", align: "center" });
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
overlay.setSubtitle({
  "en": "We've chosen it for XaoS\nbecause of its unusual shape.",
  "cs": "Vybrali jsme jej,\nprotože má neobvyklý tvar",
  "de": "Wir haben es für XaoS wegen seiner\nungewöhnlichen Form ausgewählt.",
  "es": "Lo hemos escogido para XaoS por\nsu figura inusual.",
  "fr": "Elle a été choisie à cause\nde sa forme inhabituelle",
  "hu": "A XaoS programba szokatlan\nformája miatt került be.",
  "it": "È stato scelto per XaoS\na causa della sua insolita forma.",
  "pt": "Nós o escolhemos para o XaoS\npor causa do seu formato incomum.",
  "ro": "L-am ales pentru XaoS din cauza\nformei sale neobisnuite.",
  "ru": "Мы выбрали его для XaoS\nиз-за его необычной формы.",
  "ar": "لقد اخترناه لـ XaoS\nبسبب شكله غير المألوف.",
  "bn": "এর অস্বাভাবিক আকারের জন্য\nআমরা এটিকে XaoS-এ বেছে নিয়েছি।",
  "he": "בחרנו בו עבור XaoS\nבגלל צורתו יוצאת הדופן.",
  "hi": "इसकी अनोखी आकृति के कारण\nहमने इसे XaoS के लिए चुना है।",
  "hy": "Մենք ընտրել ենք այն XaoS-ի համար\nիր անսովոր ձևի պատճառով։",
  "id": "Kami memilihnya untuk XaoS karena\nbentuknya yang tidak biasa.",
  "is": "Við völdum hann í XaoS vegna\nóvenjulegrar lögunar hans.",
  "ja": "独特の珍しい形をしているため、\nXaoSに採用しました。",
  "ko": "독특한 모양 때문에\nXaoS에 포함했습니다.",
  "nl": "We hebben hem voor XaoS gekozen\nvanwege zijn ongewone vorm.",
  "pl": "Wybraliśmy go do XaoS ze względu\nna jego niezwykły kształt.",
  "sk": "Vybrali sme ho do XaoS\npre jeho nezvyčajný tvar.",
  "sr": "Изабрали смо га за XaoS\nзбог његовог необичног облика.",
  "sv": "Vi valde den till XaoS på grund av\ndess ovanliga form.",
  "tr": "Sıra dışı şekli nedeniyle onu\nXaoS için seçtik.",
  "uk": "Ми додали його до XaoS через\nйого незвичайну форму.",
  "vi": "Chúng tôi chọn nó cho XaoS\nvì hình dạng khác thường của nó.",
  "zh": "我们为 XaoS 选择了它，\n是因为它独特的形状。",
  "zh-TW": "我們因為它獨特的形狀\n而將它納入 XaoS。",
}, { pos: "bottom", align: "center" });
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
await xaos.setPalette({ cycleSpeed: 47.0000 });
await xaos.setFilter("palette", true);
await xaos.setPalette({ cycleEnabled: true });
overlay.setSubtitle({
  "en": "XaoS is also able\nto generate \"Julia-like\" sets,\nsimilar to those in the Newton set.",
  "cs": "Podobně jako u Newtonova\nfraktálu XaoS umí generovat\n\"skoro-Juliovy\" množiny",
  "de": "XaoS kann \"Pseudo-Juliamengen\" dafür\nerzeugen, ähnlich wie bei \"Newton\".",
  "es": "XaoS Tambien puede generar\nconjuntos similares a los Julias, de\nuna manera similar al Newton.",
  "fr": "Xaos est capable\nde créer des Julias\nà partir de ce type de fractale.",
  "hu": "A XaoS programmal a Newton-féle\nfraktálhoz hasonlóan itt is\nkészíthetünk \"Julia-szerű\" halmazokat.",
  "it": "XaoS è anche in grado di\ngenerare insiemi \"tipo Julia\"\nsimili a quelli dell'insieme di Newton.",
  "pt": "O XaoS também é capaz\nde gerar \"conjuntos\" Julia,\nsimilares aos do conjunto Newton.",
  "ro": "XaoS poate genera multimi\nasemanatoare cu multimile Julia,\nsimilare cu cele din multimea\nNewton.",
  "ru": "XaoS также может генерировать\n«Жюлиа-подобные» множества,\nпохожие на множества Ньютона.",
  "ar": "يستطيع XaoS أيضاً توليد مجموعات\n\"شبيهة بـ Julia\"،\nمشابهة لتلك الموجودة في Newton.",
  "bn": "XaoS এখানেও \"Julia-সদৃশ\" সেট\nতৈরি করতে পারে,\nNewton সেটের মতোই।",
  "he": "XaoS מסוגלת גם ליצור קבוצות\n\"דמויות ז'וליה\", הדומות לאלו\nשבקבוצת ניוטון.",
  "hi": "XaoS \"जूलिया जैसे\" सेट भी बना\nसकता है, जो न्यूटन सेट के\nसेटों के समान होते हैं।",
  "hy": "XaoS-ը կարող է ստեղծել նաև\n«Julia-անման» բազմություններ՝\nնման Newton-ի բազմություններին։",
  "id": "XaoS juga dapat menghasilkan himpunan\n\"mirip Julia\", serupa dengan yang ada\npada himpunan Newton.",
  "is": "XaoS getur einnig búið til „Julia-lík“\nmengi, svipuð þeim í Newton-menginu.",
  "ja": "XaoSでは、ニュートン集合と同様に\n「ジュリア風」の集合も生成できます。",
  "ko": "XaoS는 뉴턴 집합과 비슷하게\n\"줄리아풍\" 집합도 생성할 수 있습니다.",
  "nl": "XaoS kan ook \"Julia-achtige\"\nverzamelingen genereren, vergelijkbaar\nmet die van de Newton-verzameling.",
  "pl": "XaoS potrafi też generować zbiory\n„typu Julii”, podobnie jak\nw przypadku zbioru Newtona.",
  "sk": "XaoS tiež dokáže generovať\n„Juliovité“ množiny,\npodobné tým v Newtonovej množine.",
  "sr": "XaoS може да ствара и „јулијевске“\nскупове, сличне онима у Њутновом\nскупу.",
  "sv": "XaoS kan också skapa ”Julialiknande”\nmängder, liknande dem i Newtonmängden.",
  "tr": "XaoS burada da Newton kümesindekilere\nbenzer \"Julia benzeri\" kümeler\nüretebilir.",
  "uk": "XaoS також уміє створювати множини\n«типу Жюліа», подібні до тих,\nщо є у множині Ньютона.",
  "vi": "XaoS cũng có thể tạo ra\ncác tập \"kiểu Julia\",\ntương tự như trong tập Newton.",
  "zh": "XaoS 也能生成“类 Julia”集，\n类似于 Newton 集中的那种。",
  "zh-TW": "XaoS 也能產生類似牛頓集合的\n「類茱莉亞」集合。",
}, { pos: "bottom", align: "center" });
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
await xaos.setPalette({ cycleSpeed: 10.0000 });
await sleep(1.000);
await xaos.morphView({ x: "1.08", y: "1.35", span: 2.680000000000e+01 }, { duration: 8.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await sleep(1.000);
await xaos.setPeriodicity(true);
overlay.display();
