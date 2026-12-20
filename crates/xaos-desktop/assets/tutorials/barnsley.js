// Converted from XaoS tutorial/barnsley.xaf
// SPDX-License-Identifier: GPL-2.0-or-later

await xaos.reset();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "An introduction to fractals\n\nChapter 5-Barnsley's formula",
  "ar": "مقدمة في الفركتلات\n\nالفصل 5 - صيغة Barnsley",
  "bn": "ফ্র্যাক্টালের পরিচিতি\n\nঅধ্যায় ৫ - Barnsley-এর সূত্র",
  "cs": "Úvod do fraktálů\n\nČást pátá - Formulka pana Barnsleyho",
  "de": "Fraktale - Eine Einführung\n\nKapitel 5 - Die Barnsley-Formel",
  "es": "Una introducción a los fractales\n\nCapítulo 5 - Fórmula de Barnsley",
  "fr": "Une introduction aux fractales\n\nChapitre 5 - la formule de Barnsley",
  "he": "מבוא לפרקטלים\n\nפרק 5 - הנוסחה של בארנסלי",
  "hi": "फ्रैक्टल का परिचय\n\nअध्याय 5 - बार्न्सली का सूत्र",
  "hu": "Bevezetés a fraktálok világába\n\n5. fejezet\nBarnsley formulája",
  "hy": "Ներածություն ֆրակտալների մասին\n\nԳլուխ 5 - Barnsley-ի բանաձևը",
  "id": "Pengantar fraktal\n\nBab 5 - Rumus Barnsley",
  "is": "Kynning á fraktölum\n\n5. kafli – Formúla Barnsleys",
  "it": "Una introduzione ai frattali\n\nCapitolo 5-La formula di Barnsley",
  "ja": "フラクタル入門\n\n第5章 - バーンズリーの式",
  "ko": "프랙탈 입문\n\n5장 - 반슬리의 공식",
  "nl": "Een inleiding tot fractals\n\nHoofdstuk 5 - Formule van Barnsley",
  "pl": "Wprowadzenie do fraktali\n\nRozdział 5 — Wzór Barnsleya",
  "pt": "Uma introdução aos fractais\n\nChapter 5-Fórmula de Barnsley",
  "ro": "Fractali - O introducere\n\nCapitolul 5-Formula lui Barnsley",
  "ru": "Введение в фракталы\n\nГлава 5-Формула Барнсли",
  "sk": "Úvod do fraktálov\n\nKapitola 5 – Barnsleyho vzorec",
  "sr": "Увод у фрактале\n\nПоглавље 5 – Барнслијева формула",
  "sv": "En introduktion till fraktaler\n\nKapitel 5 – Barnsleys formel",
  "tr": "Fraktallara giriş\n\nBölüm 5 - Barnsley formülü",
  "uk": "Вступ до фракталів\n\nРозділ 5 — Формула Барнслі",
  "vi": "Nhập môn phân hình (fractal)\n\nChương 5 - Công thức Barnsley",
  "zh": "分形入门\n\n第 5 章 - Barnsley 公式",
  "zh-TW": "碎形簡介\n\n第 5 章－巴恩斯利（Barnsley）公式",
}, { pos: "center", align: "center" });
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
overlay.setSubtitle({
  "en": "Another formula\nintroduced by Michael Barnsley",
  "ar": "صيغة أخرى\nقدمها مايكل بارنسلي (Michael Barnsley)",
  "bn": "Michael Barnsley-এর প্রবর্তিত\nআরেকটি সূত্র",
  "cs": "Jinou formulku si\nvymyslel pan Michael Barnsley",
  "de": "Eine weitere Formel, die von\nMichael Barnsley eingeführt wurde.",
  "es": "Otra fórmula de\nMichael Barnsley",
  "fr": "Une autre formule, découverte\npar Michael Barnsley",
  "he": "נוסחה נוספת\nשהציג מייקל בארנסלי",
  "hi": "माइकल बार्न्सली द्वारा प्रस्तुत\nएक अन्य सूत्र",
  "hu": "A Michael Barnsley\náltal bevezetett formula",
  "hy": "Մեկ այլ բանաձև՝ առաջարկված\nMichael Barnsley-ի կողմից,",
  "id": "Rumus lain yang diperkenalkan\noleh Michael Barnsley",
  "is": "Önnur formúla sem Michael Barnsley\nkynnti til sögunnar",
  "it": "Un'altra formula,\nintrodotta da Michael Barnsley,",
  "ja": "マイケル・バーンズリーが\n紹介した別の公式から、",
  "ko": "마이클 반슬리가 소개한\n또 다른 공식은",
  "nl": "Een andere formule,\nbedacht door Michael Barnsley,",
  "pl": "Inny wzór wprowadzony\nprzez Michaela Barnsleya",
  "pt": "Uma outra fórmula\nintroduzida por Michael Barnsley",
  "ro": "Inca o formula a lui\nMichael Barnsley",
  "ru": "Ещё одна формула,\nпредставленная Майклом Барнсли",
  "sk": "Ďalší vzorec, ktorý zaviedol\nMichael Barnsley,",
  "sr": "Још једна формула коју је увео\nМајкл Барнсли (Michael Barnsley)",
  "sv": "En annan formel som introducerades\nav Michael Barnsley",
  "tr": "Michael Barnsley tarafından\ntanıtılan bir başka formül",
  "uk": "Інша формула, запропонована\nМайклом Барнслі,",
  "vi": "Một công thức khác do\nMichael Barnsley giới thiệu",
  "zh": "Michael Barnsley 提出的\n另一个公式",
  "zh-TW": "由麥可·巴恩斯利（Michael Barnsley）\n提出的另一個公式",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "generates this strange fractal.",
  "ar": "تُولِّد هذا الفركتل الغريب.",
  "bn": "এই অদ্ভুত ফ্র্যাক্টালটি তৈরি করে।",
  "cs": "Výsledkem je tento podivný fraktál",
  "de": "Sie erzeugt dieses seltsame Fraktal.",
  "es": "genera un estraño fractal.",
  "fr": "Crée de très étranges fractales",
  "he": "יוצרת את הפרקטל המוזר הזה.",
  "hi": "यह अजीब फ्रैक्टल बनाता है।",
  "hu": "generálja ezt a furcsa fraktált.",
  "hy": "ստեղծում է այս տարօրինակ ֆրակտալը։",
  "id": "menghasilkan fraktal yang aneh ini.",
  "is": "skapar þennan undarlega fraktal.",
  "it": "genera questo strano frattale.",
  "ja": "この不思議なフラクタルが\n生成されます。",
  "ko": "이 기묘한 프랙탈을\n생성합니다.",
  "nl": "genereert deze vreemde fractal.",
  "pl": "generuje ten niezwykły fraktal.",
  "pt": "gera este fractal estranho.",
  "ro": "genereaza acest fractal ciudat.",
  "ru": "генерирует этот странный фрактал.",
  "sk": "vytvára tento zvláštny fraktál.",
  "sr": "ствара овај чудан фрактал.",
  "sv": "skapar denna märkliga fraktal.",
  "tr": "bu tuhaf fraktalı üretir.",
  "uk": "породжує цей дивний фрактал.",
  "vi": "tạo ra phân hình kỳ lạ này.",
  "zh": "生成了这个奇特的分形。",
  "zh-TW": "會產生這個奇特的碎形。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "It is not very interesting\nto explore,",
  "ar": "ليس مثيراً جداً للاهتمام\nعند استكشافه،",
  "bn": "এটি ঘুরে দেখতে খুব একটা\nআকর্ষণীয় নয়,",
  "cs": "Nepatří zrovna k nejzajímavějším",
  "de": "Es hat keine besonders interessanten\nStellen -",
  "es": "No es muy interesante para\nexplorar,",
  "fr": "Peu intéressantes à explorer",
  "he": "הוא לא מאוד מעניין\nלחקירה,",
  "hi": "इसे एक्सप्लोर करना बहुत\nरोचक नहीं है,",
  "hu": "Belenagyítani nem\nannyira izgalmas,",
  "hy": "Այն ուսումնասիրելն այնքան էլ\nհետաքրքիր չէ,",
  "id": "Fraktal ini tidak terlalu menarik\nuntuk dijelajahi,",
  "is": "Hann er ekki mjög spennandi\ntil skoðunar,",
  "it": "Non è molto interessante\nda esplorare,",
  "ja": "探索するにはあまり\n面白くありませんが、",
  "ko": "탐험하기에는 그다지\n흥미롭지 않지만,",
  "nl": "Hij is niet zo heel boeiend\nom te verkennen,",
  "pl": "Nie jest zbyt ciekawy\ndo eksploracji,",
  "pt": "Ele não é muito interesante\npara ser explorado,",
  "ro": "Nu este foarte interesant de\nexplorat,",
  "ru": "Его не очень интересно\nисследовать,",
  "sk": "Nie je veľmi zaujímavé\nho skúmať,",
  "sr": "Није баш занимљив за истраживање,",
  "sv": "Den är inte så intressant\natt utforska,",
  "tr": "Keşfetmesi pek ilginç sayılmaz,",
  "uk": "Його не дуже цікаво\nдосліджувати,",
  "vi": "Nó không thú vị lắm\nđể khám phá,",
  "zh": "它探索起来\n并不是很有趣，",
  "zh-TW": "探索這個碎形本身\n並不是非常有趣，",
}, { pos: "bottom", align: "center" });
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
overlay.setSubtitle({
  "en": "but it has beautiful Julias!",
  "ar": "لكن له مجموعات Julia رائعة الجمال!",
  "bn": "তবে এর Julia সেটগুলো দারুণ সুন্দর!",
  "cs": "Jeho Juliovy množiny\nvypadají mnohem lépe.",
  "de": "Aber ihre Juliamengen sind hübsch.",
  "es": "pero tiene maravillosos julias",
  "fr": "Mais qui pointe sur de\nsuperbes \"Julias\"!",
  "he": "אבל יש לו קבוצות ז'וליה יפהפיות!",
  "hi": "परंतु इसके जूलिया सेट\nबेहद सुंदर हैं!",
  "hu": "de szép Julia-halmazai vannak!",
  "hy": "բայց ունի գեղեցիկ Julia բազմություններ։",
  "id": "tetapi memiliki himpunan Julia yang indah!",
  "is": "en hann á falleg Julia-mengi!",
  "it": "ma contiene bellissimi Julia!",
  "ja": "美しいジュリア集合を\n持っています！",
  "ko": "아름다운 줄리아 집합을\n가지고 있습니다!",
  "nl": "maar heeft prachtige Julia-verzamelingen!",
  "pl": "ale ma piękne zbiory Julii!",
  "pt": "mas ele tem lindos conjuntos Julia!",
  "ro": "dar are multimi Julia foarte frumoase!",
  "ru": "но у него прекрасные Жюлиа!",
  "sk": "ale má nádherné Juliove množiny!",
  "sr": "али има прелепе Јулијеве скупове!",
  "sv": "men den har vackra Juliamängder!",
  "tr": "ama harika Julia kümeleri vardır!",
  "uk": "але він має чудові множини Жюліа!",
  "vi": "nhưng các tập Julia của nó rất đẹp!",
  "zh": "但它的 Julia 集非常美丽！",
  "zh-TW": "但它的茱莉亞集合卻非常美麗！",
}, { pos: "bottom", align: "center" });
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
overlay.setSubtitle({
  "en": "It is interesting because it has\na \"crystalline\" structure,",
  "ar": "مثير للاهتمام لأن له\nبنية \"بلورية\"،",
  "bn": "এটি আকর্ষণীয় কারণ এর গঠন\n\"স্ফটিকের মতো\",",
  "cs": "Jejich struktura připomíná krystaly,",
  "de": "Es hat interessanterweise eine\n\"kristalline\" Struktur,",
  "es": "Es interesante por su estructura\ncristalina,",
  "fr": "C'est intéressant car les structures\nsont \"cristallines\"",
  "he": "הוא מעניין משום שיש לו\nמבנה \"גבישי\",",
  "hi": "यह रोचक है क्योंकि इसकी संरचना\n\"क्रिस्टलीय\" है,",
  "hu": "Érdekessége az ún.\nkristályvonal-struktúra,",
  "hy": "Այն հետաքրքիր է, քանի որ ունի\n«բյուրեղային» կառուցվածք՝",
  "id": "Fraktal ini menarik karena memiliki\nstruktur \"kristalin\",",
  "is": "Hann er áhugaverður vegna þess að\nhann hefur „kristals“-uppbyggingu,",
  "it": "È interessante perché ha\nuna struttura \"cristallina\",",
  "ja": "他の多くのフラクタルで見られる\n「有機的」な構造ではなく、",
  "ko": "다른 많은 프랙탈에서 볼 수 있는\n\"유기적인\" 구조가 아니라,",
  "nl": "Hij is interessant omdat hij een\n\"kristallijne\" structuur heeft,",
  "pl": "Jest ciekawy, ponieważ ma\n„krystaliczną” strukturę,",
  "pt": "Ele é interessante porque tem\numa \"estrutura\" cristalina,",
  "ro": "Este interesant pentru ca are\no structura \"cristalina\",",
  "ru": "Он интересен, потому что имеет\n«кристаллическую» структуру,",
  "sk": "Je zaujímavý tým, že má\n„kryštalickú“ štruktúru,",
  "sr": "Занимљив је зато што има\n„кристалну“ структуру,",
  "sv": "Den är intressant eftersom den\nhar en ”kristallin” struktur,",
  "tr": "\"Kristalimsi\" bir yapıya sahip\nolması bakımından ilginçtir;",
  "uk": "Він цікавий своєю\n«кристалічною» структурою,",
  "vi": "Nó thú vị ở chỗ có\ncấu trúc dạng \"tinh thể\",",
  "zh": "有趣的是，它具有\n一种“晶体”般的结构，",
  "zh-TW": "它有趣的地方在於\n具有「結晶狀」的結構，",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "rather than the \"organic\"\nstructure found in many other\nfractals.",
  "ar": "بدلاً من البنية \"العضوية\"\nالموجودة في العديد من\nالفركتلات الأخرى.",
  "bn": "অন্যান্য অনেক ফ্র্যাক্টালে দেখা\n\"জৈবিক\" গঠনের মতো নয়।",
  "cs": "narozdíl od většiny ostatních \nfraktálů v XaoSovi, které \nvypadají spíše organicky",
  "de": "im Gegensatz zu den \"organischen\"\nStrukturen vieler anderer Fraktale.",
  "es": "Mejor que la estructura orgánica\nencontrada en otros muchos fractales.",
  "fr": "au lieu des formes \"organiques\" \ndes autres fractales",
  "he": "ולא המבנה ה\"אורגני\"\nשנמצא בפרקטלים רבים אחרים.",
  "hi": "न कि अन्य कई फ्रैक्टल में पाई\nजाने वाली \"जैविक\" संरचना।",
  "hu": "ami eltér a szokásos\n\"organikus\" struktúrától.",
  "hy": "ի տարբերություն այլ ֆրակտալների\n«օրգանական» կառուցվածքի։",
  "id": "bukan struktur \"organik\" seperti yang\nditemukan pada banyak fraktal lain.",
  "is": "frekar en þá „lífrænu“ uppbyggingu\nsem finnst í mörgum öðrum\nfraktölum.",
  "it": "a differenza della struttura\n\"organica\" che che si trova\nin molti altri frattali.",
  "ja": "「結晶的」な構造を\n持っている点が興味深いところです。",
  "ko": "\"결정 같은\" 구조를 지닌다는\n점이 흥미롭습니다.",
  "nl": "in plaats van de \"organische\"\nstructuur die je bij veel andere\nfractals aantreft.",
  "pl": "zamiast „organicznej” struktury\nspotykanej w wielu innych\nfraktalach.",
  "pt": "em vez da \"estrutura\"\norgânica encontrada em muitos outros\nfractais.",
  "ro": "mai degraba decat o structura\n\"organica\" gasita in multi alti\nfractali.",
  "ru": "скорее, чем «органическая» структура,\nвстречающаяся во многих других\nфракталах.",
  "sk": "na rozdiel od „organickej“\nštruktúry, ktorú nájdeme\nv mnohých iných fraktáloch.",
  "sr": "за разлику од „органске“ структуре\nкоја се налази код многих других\nфрактала.",
  "sv": "snarare än den ”organiska”\nstruktur som finns i många\nandra fraktaler.",
  "tr": "pek çok diğer fraktalda görülen\n\"organik\" yapının aksine.",
  "uk": "на відміну від «органічної»\nструктури багатьох інших\nфракталів.",
  "vi": "thay vì cấu trúc \"hữu cơ\"\nthường thấy ở nhiều phân hình khác.",
  "zh": "而不是许多其他分形中\n常见的“有机”结构。",
  "zh-TW": "而不是許多其他碎形中\n常見的「有機」結構。",
}, { pos: "bottom", align: "center" });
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
overlay.setSubtitle({
  "en": "Michael Barnsley has also introduced\nother formulas.",
  "ar": "قدم مايكل بارنسلي أيضاً\nصيغاً أخرى.",
  "bn": "Michael Barnsley আরও কিছু\nসূত্র প্রবর্তন করেছেন।",
  "cs": "Michael Barnsley zavedl\ni další formule.",
  "de": "Michael Barnsley hat auch andere\nFormeln eingeführt.",
  "es": "Michael Barnsley también ha\nintroducido otras fórmulas.",
  "fr": "Michael Barnsley a aussi introduit\nd'autres formules.",
  "he": "מייקל בארנסלי הציג גם\nנוסחאות אחרות.",
  "hi": "माइकल बार्न्सली ने अन्य सूत्र भी\nप्रस्तुत किए हैं।",
  "hu": "Michael Barnsley nevéhez\ntovábbi fraktálok is fűződnek.",
  "hy": "Michael Barnsley-ն առաջարկել է\nնաև այլ բանաձևեր։",
  "id": "Michael Barnsley juga memperkenalkan\nrumus-rumus lainnya.",
  "is": "Michael Barnsley kynnti einnig\naðrar formúlur.",
  "it": "Michael Barnsley ha anche introdotto\naltre formule.",
  "ja": "マイケル・バーンズリーは\n他にも公式を紹介しています。",
  "ko": "마이클 반슬리는 다른 공식들도\n소개했습니다.",
  "nl": "Michael Barnsley heeft ook nog andere\nformules geïntroduceerd.",
  "pl": "Michael Barnsley wprowadził także\ninne wzory.",
  "pt": "Michael Barnsley também introduziu\noutras fórmulas.",
  "ro": "Michael Barnsley a descoperit si\nalte formule.",
  "ru": "Майкл Барнсли также представил\nдругие формулы.",
  "sk": "Michael Barnsley zaviedol\naj ďalšie vzorce.",
  "sr": "Мајкл Барнсли је увео и\nдруге формуле.",
  "sv": "Michael Barnsley har även\nintroducerat andra formler.",
  "tr": "Michael Barnsley başka formüller de\ntanıtmıştır.",
  "uk": "Майкл Барнслі запропонував також\nінші формули.",
  "vi": "Michael Barnsley cũng đã giới thiệu\nnhững công thức khác.",
  "zh": "Michael Barnsley 还提出了\n其他公式。",
  "zh-TW": "麥可·巴恩斯利也提出了\n其他公式。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "One of them generates this fractal.",
  "ar": "إحداها تُولِّد هذا الفركتل.",
  "bn": "তার মধ্যে একটি এই ফ্র্যাক্টালটি তৈরি করে।",
  "cs": "Jedna z nich vytváří tento fraktál.",
  "de": "Eine davon erzeugt dieses Fraktal.",
  "es": "Una de ellas genera este fractal.",
  "fr": "L'une d'elles génère cette fractale.",
  "he": "אחת מהן יוצרת את הפרקטל הזה.",
  "hi": "उनमें से एक यह फ्रैक्टल बनाता है।",
  "hu": "A most látható is ezek egyike.",
  "hy": "Դրանցից մեկը ստեղծում է այս ֆրակտալը։",
  "id": "Salah satunya menghasilkan fraktal ini.",
  "is": "Ein þeirra skapar þennan fraktal.",
  "it": "Una di queste genera questo frattale.",
  "ja": "その一つが\nこのフラクタルを生成します。",
  "ko": "그중 하나가 바로\n이 프랙탈을 생성합니다.",
  "nl": "Een daarvan genereert deze fractal.",
  "pl": "Jeden z nich generuje ten fraktal.",
  "pt": "Uma delas gera este fractal.",
  "ro": "Una dintre ele genereaza acest fractal.",
  "ru": "Один из них порождает этот фрактал.",
  "sk": "Jeden z nich vytvára tento fraktál.",
  "sr": "Једна од њих ствара овај фрактал.",
  "sv": "En av dem skapar denna fraktal.",
  "tr": "Bunlardan biri bu fraktalı üretir.",
  "uk": "Одна з них породжує цей фрактал.",
  "vi": "Một trong số đó tạo ra phân hình này.",
  "zh": "其中之一生成了这个分形。",
  "zh-TW": "其中一個會產生這個碎形。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
