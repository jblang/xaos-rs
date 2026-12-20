// Converted from XaoS tutorial/power.xaf
// SPDX-License-Identifier: GPL-2.0-or-later

await xaos.reset();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "An introduction to fractals\n\nChapter 3-Higher power Mandelbrot sets",
  "ar": "مقدمة في الفركتلات\n\nالفصل 3 - مجموعات Mandelbrot من قوى أعلى",
  "bn": "ফ্র্যাক্টালের পরিচিতি\n\nঅধ্যায় ৩ - উচ্চ ঘাতের Mandelbrot সেট",
  "cs": "Úvod do fraktálů\n\nČást třetí-Mandelbrotovy množiny \nvyšších řádů",
  "de": "Fraktale - Eine Einführung\n\nKapitel 3\nMandelbrotmengen höherer Ordnung",
  "es": "Una introducción a los fractales\n\nCapítulo 3 - Conjuntos Mandelbrot      \nde potencias superiores",
  "fr": "Une introduction aux fractales\n\nChapitre 3 - Ensemble de Mandelbrot\ndes fonctions puissances plus élevées",
  "he": "מבוא לפרקטלים\n\nפרק 3 - קבוצות מנדלברוט מחזקות גבוהות",
  "hi": "फ्रैक्टल का परिचय\n\nअध्याय 3 - उच्च घात के मैंडलब्रॉट सेट",
  "hu": "Bevezetés a fraktálok világába\n\n3. fejezet\nMagasabbfokú Mandelbrot-halmazok",
  "hy": "Ներածություն ֆրակտալների մասին\n\nԳլուխ 3 - Բարձր աստիճանի Mandelbrot",
  "id": "Pengantar fraktal\n\nBab 3 - Mandelbrot pangkat lebih tinggi",
  "is": "Kynning á fraktölum\n\n3. kafli – Mandelbrot-mengi\naf hærra veldi",
  "it": "Una introduzione ai frattali\n\nCapitolo 3-Mandelbrot a potenze superiori",
  "ja": "フラクタル入門\n\n第3章 - 高次のマンデルブロ集合",
  "ko": "프랙탈 입문\n\n3장 - 고차 만델브로트 집합",
  "nl": "Een inleiding tot fractals\n\nHoofdstuk 3 - Hogere machten",
  "pl": "Wprowadzenie do fraktali\n\nRozdział 3 — Wyższe potęgi Mandelbrota",
  "pt": "Uma introdução aos fractais\n\nChapter 3-Os\nMandelbrot de maior potência",
  "ro": "Fractali - O introducere\n\nCapitolul 3-Multimi Mandelbrot de ordin superior",
  "ru": "Введение в фракталы\n\nГлава 3-Множества Мандельброта высшей силы",
  "sk": "Úvod do fraktálov\n\nKapitola 3 – Vyššie mocniny\nMandelbrotovej množiny",
  "sr": "Увод у фрактале\n\nПоглавље 3 – Виши степени Манделброта",
  "sv": "En introduktion till fraktaler\n\nKapitel 3 – Mandelbrotmängder\nav högre grad",
  "tr": "Fraktallara giriş\n\nBölüm 3 - Yüksek dereceli Mandelbrot",
  "uk": "Вступ до фракталів\n\nРозділ 3 — Вищі степені Мандельброта",
  "vi": "Nhập môn phân hình (fractal)\n\nChương 3 - Mandelbrot bậc cao",
  "zh": "分形入门\n\n第 3 章 - 高次 Mandelbrot 集",
  "zh-TW": "碎形簡介\n\n第 3 章－高次曼德布洛特集合",
}, { pos: "center", align: "center" });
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
overlay.setSubtitle({
  "en": "z^2+c is not the only\nformula that generates fractals.",
  "ar": "ليست z^2+c الصيغة الوحيدة\nالتي تُولِّد الفركتلات.",
  "bn": "z^2+c-ই একমাত্র সূত্র নয়\nযা ফ্র্যাক্টাল তৈরি করে।",
  "cs": "z^2+c není jediný vzorec\ngenerující fraktál",
  "de": "z^2+c ist nicht die einzige Formel,\ndie ein Fraktal erzeugt.",
  "es": "z^2+c no es la única\nfórmula que genera fractales.",
  "fr": "z^2+c n'est pas la seule formule\nqui génère des fractales",
  "he": "z^2+c אינה הנוסחה היחידה\nשיוצרת פרקטלים.",
  "hi": "z^2+c फ्रैक्टल बनाने वाला\nएकमात्र सूत्र नहीं है।",
  "hu": "Nem csupán a z^2+c képlettel\nkészíthetünk fraktálokat.",
  "hy": "z^2+c-ն ֆրակտալներ ստեղծող\nմիակ բանաձևը չէ։",
  "id": "z^2+c bukan satu-satunya rumus\nyang menghasilkan fraktal.",
  "is": "z^2+c er ekki eina formúlan\nsem skapar fraktala.",
  "it": "z^2+c non è l'unica formula\nche genera frattali.",
  "ja": "フラクタルを生成する公式は\nz^2+c だけではありません。",
  "ko": "프랙탈을 생성하는 공식이\nz^2+c뿐인 것은 아닙니다.",
  "nl": "z^2+c is niet de enige formule\ndie fractals genereert.",
  "pl": "z^2+c to nie jedyny wzór\ngenerujący fraktale.",
  "pt": "z^2+c não é a única\nfórmula que gera fractals.",
  "ro": "z^2+c nu este singura formula\ncare genereaza fractali.",
  "ru": "z^2+c - не единственная формула,\nпорождающая фракталы.",
  "sk": "z^2+c nie je jediný vzorec,\nktorý vytvára fraktály.",
  "sr": "z^2+c није једина формула\nкоја ствара фрактале.",
  "sv": "z^2+c är inte den enda formeln\nsom skapar fraktaler.",
  "tr": "Fraktal üreten tek formül\nz^2+c değildir.",
  "uk": "z^2+c — не єдина формула,\nяка породжує фрактали.",
  "vi": "z^2+c không phải công thức duy nhất\ntạo ra phân hình.",
  "zh": "z^2+c 并不是唯一\n能生成分形的公式。",
  "zh-TW": "能產生碎形的公式\n並不只有 z^2+c。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setFormula("mandel3");
overlay.setSubtitle({
  "en": "Just a slightly modified one: x^3+c\ngenerates a similar fractal.",
  "ar": "صيغة معدّلة قليلاً: x^3+c\nتُولِّد فركتلاً مشابهاً.",
  "bn": "সামান্য পরিবর্তিত সূত্র: x^3+c\nএকই ধরনের একটি ফ্র্যাক্টাল তৈরি করে।",
  "cs": "Jenom trochu upravený - x^3+c\ngeneruje fraktál také",
  "de": "Eine leicht veränderte Version - z^3+c -\nergibt ein ähnliches Fraktal.",
  "es": "Sólo una pequeña modificación: x^3+c\ngenera un fractal similar.",
  "fr": "En la modifiant très peu - x^3+c\npar exemple, une autre fractale \napparaît.",
  "he": "נוסחה ששונה במעט: x^3+c\nיוצרת פרקטל דומה.",
  "hi": "थोड़ा बदला हुआ सूत्र: x^3+c\nभी ऐसा ही फ्रैक्टल बनाता है।",
  "hu": "Csak egy kissé módosítva képletünket:\naz x^3+c formula a Mandelbrot-halmazhoz\nhasonló fraktált hoz létre.",
  "hy": "Մի փոքր փոփոխված բանաձևը՝ x^3+c,\nստեղծում է նմանատիպ ֆրակտալ։",
  "id": "Modifikasi kecil saja: x^3+c\nmenghasilkan fraktal yang serupa.",
  "is": "Aðeins lítillega breytt formúla: x^3+c\nskapar svipaðan fraktal.",
  "it": "Con una leggermente modificata, x^3+c,\notteniamo un frattale simile,",
  "ja": "少し変えた x^3+c という式からも\nよく似たフラクタルが生成されます。",
  "ko": "조금만 바꾼 x^3+c 공식도\n비슷한 프랙탈을 생성합니다.",
  "nl": "Een iets aangepaste versie: x^3+c\ngenereert een soortgelijke fractal.",
  "pl": "Nieco zmodyfikowany wzór x^3+c\ngeneruje podobny fraktal.",
  "pt": "Apenas uma mudança maior: x^3+c\ngera um fractal similar.",
  "ro": "Una doar putin modificata: x^3+c\ngenereaza un fractal asemanator.",
  "ru": "Просто слегка модифицированный: x^3+c\nгенерирует аналогичный фрактал.",
  "sk": "Už mierne upravený vzorec x^3+c\nvytvára podobný fraktál.",
  "sr": "Већ мало измењена: x^3+c\nствара сличан фрактал.",
  "sv": "Bara en lätt ändrad formel: x^3+c\nskapar en liknande fraktal.",
  "tr": "Biraz değiştirilmiş x^3+c formülü de\nbenzer bir fraktal üretir.",
  "uk": "Трохи змінена формула x^3+c\nпороджує схожий фрактал.",
  "vi": "Chỉ cần sửa nhẹ thành x^3+c\nlà tạo được phân hình tương tự.",
  "zh": "只需稍微修改一下：x^3+c\n就能生成类似的分形。",
  "zh-TW": "只要稍加修改：x^3+c，\n就能產生類似的碎形。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "And it is, of course, also\nfull of copies of the main set.",
  "ar": "وهو أيضاً، بالطبع،\nمليء بنسخ من المجموعة الرئيسية.",
  "bn": "আর এটিও অবশ্যই মূল সেটের\nঅসংখ্য প্রতিলিপিতে ভরা।",
  "cs": "Ten samozřejmě také obsahuje\nkopie hlavni nožiny",
  "de": "Es enthält natürlich auch\nKopien der Gesamtmenge.",
  "es": "Y hay copias completas del conjunto\nprincipal.",
  "fr": "Elle contient encore beaucoup de\ncopies en miniature de l'ensemble dans\nson entier",
  "he": "וכמובן, גם הוא מלא\nבעותקים של הקבוצה הראשית.",
  "hi": "और निस्संदेह यह भी मुख्य सेट की\nप्रतियों से भरा होता है।",
  "hu": "Ez a fraktál is sok-sok példányban\ntartalmazza a teljes halmaz\nkicsinyített mását.",
  "hy": "Եվ այն, իհարկե, նույնպես լի է\nհիմնական բազմության պատճեններով։",
  "id": "Dan tentu saja, fraktal ini juga penuh\ndengan salinan himpunan utamanya.",
  "is": "Og hann er auðvitað líka fullur\naf eftirmyndum af aðalmenginu.",
  "it": "che naturalmente è pieno\ndi copie dell'insieme principale.",
  "ja": "そしてもちろん、ここにも\n集合全体のコピーが\nたくさん含まれています。",
  "ko": "그리고 물론 이 역시 본체 집합의\n복사본들로 가득합니다.",
  "nl": "En natuurlijk zit ook deze vol\nkopieën van de hoofdverzameling.",
  "pl": "I on oczywiście jest pełen\nkopii głównego zbioru.",
  "pt": "E ele, é claro, também é\ncheio de cópias do conjunto todo.",
  "ro": "Si contine, desigur, multe\ncopii ale multimii principale.",
  "ru": "И, конечно же, он также полон\nкопий основного множества.",
  "sk": "A samozrejme je tiež plný\nkópií hlavnej množiny.",
  "sr": "И наравно, и он је пун\nкопија главног скупа.",
  "sv": "Och den är naturligtvis också\nfull av kopior av huvudmängden.",
  "tr": "Ve elbette o da ana kümenin\nkopyalarıyla doludur.",
  "uk": "І він, звісно, також сповнений\nкопій головної множини.",
  "vi": "Và tất nhiên, nó cũng chứa đầy\ncác bản sao của tập chính.",
  "zh": "而且它当然也充满了\n主集合的微缩副本。",
  "zh-TW": "而且它當然也充滿了\n主集合的迷你複製品。",
}, { pos: "bottom", align: "center" });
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
overlay.setSubtitle({
  "en": "Similar fractals can be generated\nby slightly modified formulae",
  "ar": "يمكن توليد فركتلات مشابهة\nبصيغ معدّلة قليلاً",
  "bn": "সামান্য পরিবর্তিত সূত্র দিয়ে\nঅনুরূপ ফ্র্যাক্টাল তৈরি করা যায়",
  "cs": "Další takové fraktály\nvzniknou upravenými vzorci",
  "de": "Ähnliche Fraktale können mit\nweiteren leicht veränderten\nFormeln erzeugt werden.",
  "es": "Fractales similares pueden ser generados\ncambiando ligeramente las fórmulas",
  "fr": "Des fractales similaires peuvent être\nengendrées par des formules voisines",
  "he": "פרקטלים דומים יכולים להיווצר\nמנוסחאות עם שינויים קלים,",
  "hi": "थोड़े बदले हुए सूत्रों से\nऐसे ही फ्रैक्टल बनाए जा सकते हैं",
  "hu": "Hasonló fraktálok gyárthatók,\nha a képleteket kicsit megváltozatjuk.",
  "hy": "Նմանատիպ ֆրակտալներ կարելի է\nստանալ թեթևակի փոփոխված\nբանաձևերով,",
  "id": "Fraktal serupa dapat dibuat dengan rumus\nyang sedikit dimodifikasi,",
  "is": "Svipaða fraktala má búa til með\nlítillega breyttum formúlum",
  "it": "Frattali simili possono essere generati\nusando formule leggermente modificate",
  "ja": "少し修正したさまざまな公式で\n似たフラクタルが生成でき、",
  "ko": "약간 변형한 공식들로도\n비슷한 프랙탈을 만들 수 있으며,",
  "nl": "Vergelijkbare fractals ontstaan met\nlicht aangepaste formules,",
  "pl": "Podobne fraktale można generować\nnieco zmodyfikowanymi wzorami,",
  "pt": "Fractais similares podem ser gerados\npor uma fórmula mais modificada",
  "ro": "Fractali asemanatori pot fi generati\nde formule putin modificate",
  "ru": "Подобные фракталы могут быть\nполучены с помощью слегка\nмодифицированных формул",
  "sk": "Podobné fraktály možno vytvárať\nmierne upravenými vzorcami",
  "sr": "Слични фрактали се могу добити\nмало измењеним формулама",
  "sv": "Liknande fraktaler kan skapas med\nlätt ändrade formler,",
  "tr": "Biraz değiştirilmiş formüllerle\nbenzer fraktallar üretilebilir",
  "uk": "Подібні фрактали можна створювати\nтрохи зміненими формулами,",
  "vi": "Các phân hình tương tự có thể được\ntạo từ những công thức biến đổi nhẹ",
  "zh": "稍加修改的公式都能\n生成类似的分形，",
  "zh-TW": "只要稍微修改公式，\n就能產生許多類似的碎形，",
}, { pos: "bottom", align: "center" });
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
overlay.setSubtitle({
  "en": "and each has a corresponding series\nof Julia sets too.",
  "ar": "ولكل منها أيضاً سلسلة مقابلة\nمن مجموعات Julia.",
  "bn": "এবং প্রতিটিরই অনুরূপ\nJulia সেটের ধারা রয়েছে।",
  "cs": "A každá taková množina \nmá odpovidající Juliovy množiny",
  "de": "Jedes davon hat auch\nentsprechende Juliamengen.",
  "es": "y cada uno tiene sus correspondientes\nconjuntos Julia.",
  "fr": "et à chacune correspond une famille\nd'ensemble de Julia correspondants.",
  "he": "ולכל אחד מהם יש סדרה\nמתאימה של קבוצות ז'וליה.",
  "hi": "और हर एक के संगत जूलिया सेट की\nअपनी श्रृंखला भी होती है।",
  "hu": "Ezeknek a halmazoknak is\nlétezik a megfelelő Julia-halmazuk.",
  "hy": "և յուրաքանչյուրն ունի իր\nհամապատասխան Julia շարքը։",
  "id": "dan masing-masing juga memiliki deretan\nhimpunan Julia yang bersesuaian.",
  "is": "og hver þeirra á sína röð af\nsamsvarandi Julia-mengjum.",
  "it": "e ognuno di essi possiede una serie\ndi insiemi di Julia corrispondenti.",
  "ja": "それぞれに対応する一連の\nジュリア集合も存在します。",
  "ko": "각각에 대응하는 일련의\n줄리아 집합도 존재합니다.",
  "nl": "en elke heeft ook een bijbehorende\nreeks Julia-verzamelingen.",
  "pl": "a każdy ma także własną rodzinę\nzbiorów Julii.",
  "pt": "e  cada um tem uma série correspondente\ndos conjuntos Julia também.",
  "ro": "si fiecare dintre ei are si un sir\ncorespunzator de multimi Julia.",
  "ru": "и у каждого есть соответствующая\nсерия множества Жюлиа также.",
  "sk": "a každý má aj vlastnú sériu\nJuliových množín.",
  "sr": "и сваки има и одговарајућу серију\nЈулијевих скупова.",
  "sv": "och varje har också sin egen serie\nav motsvarande Juliamängder.",
  "tr": "ve her birinin karşılık gelen bir\nJulia kümesi serisi de vardır.",
  "uk": "і кожен також має відповідне\nсімейство множин Жюліа.",
  "vi": "và mỗi công thức cũng có một loạt\ntập Julia tương ứng.",
  "zh": "而且每一个也都有\n对应的一系列 Julia 集。",
  "zh-TW": "而每一個也都有對應的一系列\n茱莉亞集合。",
}, { pos: "bottom", align: "center" });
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
overlay.display();
