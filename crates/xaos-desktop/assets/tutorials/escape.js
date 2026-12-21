// Converted from XaoS tutorial/escape.xaf
// SPDX-License-Identifier: GPL-2.0-or-later

await xaos.reset();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "The math behind fractals\n\nchapter 2 - Escape time fractals",
  "cs": "Fraktály a matematika\n\nkapitola druhá\n\nescape time fractals",
  "de": "Die Mathematik hinter Fraktalen\n\nKapitel 2 - Fliehzeit-Fraktale",
  "es": "La matemática detrás de los fractales\n\nCapítulo 2 - Escape time fractals",
  "fr": "Les Math à la base des fractales\n\nChapitre 2 - Fractales à temps de fuite",
  "hu": "A fraktálok matematikája\n\n2. fejezet\n\"Szökési sebesség\" típusú fraktálok",
  "it": "La matematica che sta dietro ai frattali\n\ncapitolo 2 - Frattali con tempo di fuga",
  "pt": "A matemática por trás dos fractais\n\nchapter 2 - Fractais escape time",
  "ro": "Matematica de la baza fractalilor\n\nCapitolul 2 - Fractalii Escape time",
  "ru": "Математика позади фракталов\n\nГлава 2-Фракталы побега времени",
  "ar": "الرياضيات وراء الفركتلات\n\nالفصل 2 - فركتلات زمن الهروب",
  "bn": "ফ্র্যাক্টালের পেছনের গণিত\n\nঅধ্যায় ২ - এস্কেপ-টাইম ফ্র্যাক্টাল",
  "he": "המתמטיקה שמאחורי הפרקטלים\n\nפרק 2 - פרקטלי זמן-בריחה",
  "hi": "फ्रैक्टल के पीछे का गणित\n\nअध्याय 2 - एस्केप टाइम फ्रैक्टल",
  "hy": "Ֆրակտալների մաթեմատիկան\n\nգլուխ 2 - Փախուստի ժամանակի ֆրակտալներ",
  "id": "Matematika di balik fraktal\n\nBab 2 - Fraktal waktu lolos",
  "is": "Stærðfræðin á bak við fraktala\n\n2. kafli – Flóttatímafraktalar",
  "ja": "フラクタルの背後にある数学\n\n第2章 - 脱出時間フラクタル",
  "ko": "프랙탈 속의 수학\n\n2장 - 탈출 시간 프랙탈",
  "nl": "De wiskunde achter fractals\n\nHoofdstuk 2 - Ontsnappingstijdfractals",
  "pl": "Matematyka stojąca za fraktalami\n\nRozdział 2 — Fraktale czasu ucieczki",
  "sk": "Matematika za fraktálmi\n\nkapitola 2 – Fraktály s únikovým časom",
  "sr": "Математика иза фрактала\n\nпоглавље 2 – Фрактали времена бекства",
  "sv": "Matematiken bakom fraktaler\n\nKapitel 2 – Flykttidsfraktaler",
  "tr": "Fraktalların arkasındaki matematik\n\nbölüm 2 - Kaçış zamanlı fraktallar",
  "uk": "Математика фракталів\n\nРозділ 2 — Фрактали часу втечі",
  "vi": "Toán học đằng sau phân hình\n\nChương 2 - Phân hình thời gian thoát",
  "zh": "分形背后的数学\n\n第 2 章 - 逃逸时间分形",
  "zh-TW": "碎形背後的數學\n\n第 2 章－逃逸時間碎形",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "Some fractals (like snowflake)\nare created by simple subdivision\nand repetition.",
  "cs": "Některé fraktály (jako\nsněhová vločka) se generují\njednoduchým postupem",
  "de": "Gewisse Fraktale\n(wie die Schneeflockenkurve)\nwerden durch sich wiederholende \nAufteilung erzeugt.",
  "es": "Algunos fractales (como el copo de\nnieve) son creados de una \nmanera simple.",
  "fr": "Certaines fractales (comme le \nflocon de neige) sont créées de \nmanière simple.",
  "hu": "Bizonyos fraktálok\n(pl. a hópehely-görbe)\negyszerű módon készülnek.",
  "it": "Alcuni frattali (come il fiocco di neve)\nsono creati attraverso semplici\nsuddivisioni e ripetizioni.",
  "pt": "Alguns fractais (como o floco de neve)\nsão criados pela simples subdivisão\ne repetição.",
  "ro": "Unii fractali (ca si fulgul de zapada)\nse pot crea prin simpla divizare si\nrepetite.",
  "ru": "Некоторые фракталы (например,\nснежинка) создаются простым\nделением и повторением.",
  "ar": "تُنشأ بعض الفركتلات (مثل ندفة الثلج)\nبواسطة التقسيم والتكرار البسيط.",
  "bn": "কিছু ফ্র্যাক্টাল (যেমন তুষারকণা)\nসহজ বিভাজন ও পুনরাবৃত্তির\nমাধ্যমে তৈরি হয়।",
  "he": "חלק מהפרקטלים (כמו פתית השלג)\nנוצרים על ידי חלוקה פשוטה\nוחזרה.",
  "hi": "कुछ फ्रैक्टल (जैसे स्नोफ़्लेक)\nसरल विभाजन और दोहराव से\nबनाए जाते हैं।",
  "hy": "Որոշ ֆրակտալներ (օրինակ՝ փաթիլը)\nստեղծվում են պարզ բաժանմամբ և\nկրկնությամբ։",
  "id": "Beberapa fraktal (seperti kepingan salju)\ndibuat melalui pembagian dan pengulangan\nsederhana.",
  "is": "Sumir fraktalar (eins og snjókornið)\nverða til með einfaldri skiptingu\nog endurtekningu.",
  "ja": "雪片のようなフラクタルは、\n単純な分割と繰り返しで作られます。",
  "ko": "눈송이 같은 프랙탈은 단순한\n분할과 반복으로 만들어집니다.",
  "nl": "Sommige fractals (zoals de sneeuwvlok)\nontstaan door eenvoudige onderverdeling\nen herhaling.",
  "pl": "Niektóre fraktale (jak płatek śniegu)\npowstają przez prosty podział\ni powtarzanie.",
  "sk": "Niektoré fraktály (napr. vločka)\nvznikajú jednoduchým delením\na opakovaním.",
  "sr": "Неки фрактали (попут пахуљице)\nнастају једноставном поделом\nи понављањем.",
  "sv": "Vissa fraktaler (som snöflingan)\nskapas genom enkel uppdelning\noch upprepning.",
  "tr": "Bazı fraktallar (kar tanesi gibi)\nbasit bölünme ve tekrarla oluşturulur.",
  "uk": "Деякі фрактали (як-от сніжинка)\nутворюються простим поділом\nі повторенням.",
  "vi": "Một số phân hình (như bông tuyết)\nđược tạo bằng phép chia nhỏ\nvà lặp lại đơn giản.",
  "zh": "有些分形（比如雪花）是通过\n简单的细分和重复创建的。",
  "zh-TW": "有些碎形（如雪花曲線）\n是透過簡單的細分與重複\n建立出來的。",
}, { pos: "bottom", align: "center" });
const _ln0 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ff7070" });
const _ln1 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.5, y2: 0.5, color: "#ff7070" });
const _ln2 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.5, x2: 0.65, y2: 0.5, color: "#ff7070" });
const _ln3 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
await Promise.all([
  _ln0.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.35, y2: 0.5 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1.morphTo({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.5, y2: 0.24 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln2.morphTo({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.65, y2: 0.5 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln3.morphTo({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 2.000, easing: ease.smoothInOut }),
]);
overlay.clearLines();
const _ln4 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.15, y2: 0.5, color: "#ff7070" });
const _ln5 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.2, y2: 0.5, color: "#ff7070" });
const _ln6 = overlay.addLine({ mode: "scaled", x1: 0.2, y1: 0.5, x2: 0.25, y2: 0.5, color: "#ff7070" });
const _ln7 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ff7070" });
const _ln8 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.4, y2: 0.413, color: "#ff7070" });
const _ln9 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.425, y2: 0.37, color: "#ff7070" });
const _ln10 = overlay.addLine({ mode: "scaled", x1: 0.425, y1: 0.37, x2: 0.45, y2: 0.327, color: "#ff7070" });
const _ln11 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.5, y2: 0.24, color: "#ff7070" });
const _ln12 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.55, y2: 0.327, color: "#ff7070" });
const _ln13 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.575, y2: 0.37, color: "#ff7070" });
const _ln14 = overlay.addLine({ mode: "scaled", x1: 0.575, y1: 0.37, x2: 0.6, y2: 0.413, color: "#ff7070" });
const _ln15 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.65, y2: 0.5, color: "#ff7070" });
const _ln16 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.75, y2: 0.5, color: "#ff7070" });
const _ln17 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.8, y2: 0.5, color: "#ff7070" });
const _ln18 = overlay.addLine({ mode: "scaled", x1: 0.8, y1: 0.5, x2: 0.85, y2: 0.5, color: "#ff7070" });
const _ln19 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
await Promise.all([
  _ln4.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.15, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln5.morphTo({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.2, y2: 0.413 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln6.morphTo({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.25, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln7.morphTo({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.35, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln8.morphTo({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.4, y2: 0.413 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln9.morphTo({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.35, y2: 0.327 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln10.morphTo({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.45, y2: 0.327 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln11.morphTo({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.5, y2: 0.24 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln12.morphTo({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.55, y2: 0.327 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln13.morphTo({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.65, y2: 0.327 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln14.morphTo({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.6, y2: 0.413 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln15.morphTo({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.65, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln16.morphTo({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.75, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln17.morphTo({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.8, y2: 0.413 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln18.morphTo({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.85, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln19.morphTo({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
]);
overlay.clearLines();
const _ln20 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.083, y2: 0.5, color: "#ff7070" });
const _ln21 = overlay.addLine({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.1, y2: 0.5, color: "#ff7070" });
const _ln22 = overlay.addLine({ mode: "scaled", x1: 0.1, y1: 0.5, x2: 0.117, y2: 0.5, color: "#ff7070" });
const _ln23 = overlay.addLine({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.15, y2: 0.5, color: "#ff7070" });
const _ln24 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.167, y2: 0.471, color: "#ff7070" });
const _ln25 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.175, y2: 0.457, color: "#ff7070" });
const _ln26 = overlay.addLine({ mode: "scaled", x1: 0.175, y1: 0.457, x2: 0.183, y2: 0.442, color: "#ff7070" });
const _ln27 = overlay.addLine({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.2, y2: 0.413, color: "#ff7070" });
const _ln28 = overlay.addLine({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.217, y2: 0.442, color: "#ff7070" });
const _ln29 = overlay.addLine({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.225, y2: 0.457, color: "#ff7070" });
const _ln30 = overlay.addLine({ mode: "scaled", x1: 0.225, y1: 0.457, x2: 0.233, y2: 0.471, color: "#ff7070" });
const _ln31 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.25, y2: 0.5, color: "#ff7070" });
const _ln32 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.283, y2: 0.5, color: "#ff7070" });
const _ln33 = overlay.addLine({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.3, y2: 0.5, color: "#ff7070" });
const _ln34 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.5, x2: 0.317, y2: 0.5, color: "#ff7070" });
const _ln35 = overlay.addLine({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ff7070" });
const _ln36 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.367, y2: 0.471, color: "#ff7070" });
const _ln37 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.375, y2: 0.457, color: "#ff7070" });
const _ln38 = overlay.addLine({ mode: "scaled", x1: 0.375, y1: 0.457, x2: 0.383, y2: 0.442, color: "#ff7070" });
const _ln39 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.4, y2: 0.413, color: "#ff7070" });
const _ln40 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.383, y2: 0.385, color: "#ff7070" });
const _ln41 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.375, y2: 0.37, color: "#ff7070" });
const _ln42 = overlay.addLine({ mode: "scaled", x1: 0.375, y1: 0.37, x2: 0.367, y2: 0.356, color: "#ff7070" });
const _ln43 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.35, y2: 0.327, color: "#ff7070" });
const _ln44 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.383, y2: 0.327, color: "#ff7070" });
const _ln45 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.4, y2: 0.327, color: "#ff7070" });
const _ln46 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.327, x2: 0.417, y2: 0.327, color: "#ff7070" });
const _ln47 = overlay.addLine({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.45, y2: 0.327, color: "#ff7070" });
const _ln48 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.467, y2: 0.298, color: "#ff7070" });
const _ln49 = overlay.addLine({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.475, y2: 0.283, color: "#ff7070" });
const _ln50 = overlay.addLine({ mode: "scaled", x1: 0.475, y1: 0.283, x2: 0.483, y2: 0.269, color: "#ff7070" });
const _ln51 = overlay.addLine({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.5, y2: 0.24, color: "#ff7070" });
const _ln52 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.517, y2: 0.269, color: "#ff7070" });
const _ln53 = overlay.addLine({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.525, y2: 0.283, color: "#ff7070" });
const _ln54 = overlay.addLine({ mode: "scaled", x1: 0.525, y1: 0.283, x2: 0.533, y2: 0.298, color: "#ff7070" });
const _ln55 = overlay.addLine({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.55, y2: 0.327, color: "#ff7070" });
const _ln56 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.583, y2: 0.327, color: "#ff7070" });
const _ln57 = overlay.addLine({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.6, y2: 0.327, color: "#ff7070" });
const _ln58 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.327, x2: 0.617, y2: 0.327, color: "#ff7070" });
const _ln59 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.65, y2: 0.327, color: "#ff7070" });
const _ln60 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.633, y2: 0.356, color: "#ff7070" });
const _ln61 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.625, y2: 0.37, color: "#ff7070" });
const _ln62 = overlay.addLine({ mode: "scaled", x1: 0.625, y1: 0.37, x2: 0.617, y2: 0.385, color: "#ff7070" });
const _ln63 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.6, y2: 0.413, color: "#ff7070" });
const _ln64 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.617, y2: 0.442, color: "#ff7070" });
const _ln65 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.625, y2: 0.457, color: "#ff7070" });
const _ln66 = overlay.addLine({ mode: "scaled", x1: 0.625, y1: 0.457, x2: 0.633, y2: 0.471, color: "#ff7070" });
const _ln67 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.65, y2: 0.5, color: "#ff7070" });
const _ln68 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.683, y2: 0.5, color: "#ff7070" });
const _ln69 = overlay.addLine({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.7, y2: 0.5, color: "#ff7070" });
const _ln70 = overlay.addLine({ mode: "scaled", x1: 0.7, y1: 0.5, x2: 0.717, y2: 0.5, color: "#ff7070" });
const _ln71 = overlay.addLine({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.75, y2: 0.5, color: "#ff7070" });
const _ln72 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.767, y2: 0.471, color: "#ff7070" });
const _ln73 = overlay.addLine({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.775, y2: 0.457, color: "#ff7070" });
const _ln74 = overlay.addLine({ mode: "scaled", x1: 0.775, y1: 0.457, x2: 0.783, y2: 0.442, color: "#ff7070" });
const _ln75 = overlay.addLine({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.8, y2: 0.413, color: "#ff7070" });
const _ln76 = overlay.addLine({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.817, y2: 0.442, color: "#ff7070" });
const _ln77 = overlay.addLine({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.825, y2: 0.457, color: "#ff7070" });
const _ln78 = overlay.addLine({ mode: "scaled", x1: 0.825, y1: 0.457, x2: 0.833, y2: 0.471, color: "#ff7070" });
const _ln79 = overlay.addLine({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.85, y2: 0.5, color: "#ff7070" });
const _ln80 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.883, y2: 0.5, color: "#ff7070" });
const _ln81 = overlay.addLine({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.9, y2: 0.5, color: "#ff7070" });
const _ln82 = overlay.addLine({ mode: "scaled", x1: 0.9, y1: 0.5, x2: 0.917, y2: 0.5, color: "#ff7070" });
const _ln83 = overlay.addLine({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
await Promise.all([
  _ln20.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.083, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln21.morphTo({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.1, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln22.morphTo({ mode: "scaled", x1: 0.1, y1: 0.471, x2: 0.117, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln23.morphTo({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.15, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln24.morphTo({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.167, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln25.morphTo({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.15, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln26.morphTo({ mode: "scaled", x1: 0.15, y1: 0.442, x2: 0.183, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln27.morphTo({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.2, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln28.morphTo({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.217, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln29.morphTo({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.25, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln30.morphTo({ mode: "scaled", x1: 0.25, y1: 0.442, x2: 0.233, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln31.morphTo({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.25, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln32.morphTo({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.283, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln33.morphTo({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.3, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln34.morphTo({ mode: "scaled", x1: 0.3, y1: 0.471, x2: 0.317, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln35.morphTo({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.35, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln36.morphTo({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.367, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln37.morphTo({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.35, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln38.morphTo({ mode: "scaled", x1: 0.35, y1: 0.442, x2: 0.383, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln39.morphTo({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.4, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln40.morphTo({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.383, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln41.morphTo({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.35, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln42.morphTo({ mode: "scaled", x1: 0.35, y1: 0.385, x2: 0.367, y2: 0.356 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln43.morphTo({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.35, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln44.morphTo({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.383, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln45.morphTo({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.4, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln46.morphTo({ mode: "scaled", x1: 0.4, y1: 0.298, x2: 0.417, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln47.morphTo({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.45, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln48.morphTo({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.467, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln49.morphTo({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.45, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln50.morphTo({ mode: "scaled", x1: 0.45, y1: 0.269, x2: 0.483, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln51.morphTo({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.5, y2: 0.24 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln52.morphTo({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.517, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln53.morphTo({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.55, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln54.morphTo({ mode: "scaled", x1: 0.55, y1: 0.269, x2: 0.533, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln55.morphTo({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.55, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln56.morphTo({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.583, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln57.morphTo({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.6, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln58.morphTo({ mode: "scaled", x1: 0.6, y1: 0.298, x2: 0.617, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln59.morphTo({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.65, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln60.morphTo({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.633, y2: 0.356 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln61.morphTo({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.65, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln62.morphTo({ mode: "scaled", x1: 0.65, y1: 0.385, x2: 0.617, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln63.morphTo({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.6, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln64.morphTo({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.617, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln65.morphTo({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.65, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln66.morphTo({ mode: "scaled", x1: 0.65, y1: 0.442, x2: 0.633, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln67.morphTo({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.65, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln68.morphTo({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.683, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln69.morphTo({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.7, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln70.morphTo({ mode: "scaled", x1: 0.7, y1: 0.471, x2: 0.717, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln71.morphTo({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.75, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln72.morphTo({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.767, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln73.morphTo({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.75, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln74.morphTo({ mode: "scaled", x1: 0.75, y1: 0.442, x2: 0.783, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln75.morphTo({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.8, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln76.morphTo({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.817, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln77.morphTo({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.85, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln78.morphTo({ mode: "scaled", x1: 0.85, y1: 0.442, x2: 0.833, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln79.morphTo({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.85, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln80.morphTo({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.883, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln81.morphTo({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.9, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln82.morphTo({ mode: "scaled", x1: 0.9, y1: 0.471, x2: 0.917, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln83.morphTo({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
]);
overlay.clearLines();
const _ln84 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.061, y2: 0.5, color: "#ff7070" });
const _ln85 = overlay.addLine({ mode: "scaled", x1: 0.061, y1: 0.5, x2: 0.067, y2: 0.5, color: "#ff7070" });
const _ln86 = overlay.addLine({ mode: "scaled", x1: 0.067, y1: 0.5, x2: 0.072, y2: 0.5, color: "#ff7070" });
const _ln87 = overlay.addLine({ mode: "scaled", x1: 0.072, y1: 0.5, x2: 0.083, y2: 0.5, color: "#ff7070" });
const _ln88 = overlay.addLine({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.089, y2: 0.49, color: "#ff7070" });
const _ln89 = overlay.addLine({ mode: "scaled", x1: 0.089, y1: 0.49, x2: 0.092, y2: 0.486, color: "#ff7070" });
const _ln90 = overlay.addLine({ mode: "scaled", x1: 0.092, y1: 0.486, x2: 0.094, y2: 0.481, color: "#ff7070" });
const _ln91 = overlay.addLine({ mode: "scaled", x1: 0.094, y1: 0.481, x2: 0.1, y2: 0.471, color: "#ff7070" });
const _ln92 = overlay.addLine({ mode: "scaled", x1: 0.1, y1: 0.471, x2: 0.106, y2: 0.481, color: "#ff7070" });
const _ln93 = overlay.addLine({ mode: "scaled", x1: 0.106, y1: 0.481, x2: 0.108, y2: 0.486, color: "#ff7070" });
const _ln94 = overlay.addLine({ mode: "scaled", x1: 0.108, y1: 0.486, x2: 0.111, y2: 0.49, color: "#ff7070" });
const _ln95 = overlay.addLine({ mode: "scaled", x1: 0.111, y1: 0.49, x2: 0.117, y2: 0.5, color: "#ff7070" });
const _ln96 = overlay.addLine({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.128, y2: 0.5, color: "#ff7070" });
const _ln97 = overlay.addLine({ mode: "scaled", x1: 0.128, y1: 0.5, x2: 0.133, y2: 0.5, color: "#ff7070" });
const _ln98 = overlay.addLine({ mode: "scaled", x1: 0.133, y1: 0.5, x2: 0.139, y2: 0.5, color: "#ff7070" });
const _ln99 = overlay.addLine({ mode: "scaled", x1: 0.139, y1: 0.5, x2: 0.15, y2: 0.5, color: "#ff7070" });
const _ln100 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.156, y2: 0.49, color: "#ff7070" });
const _ln101 = overlay.addLine({ mode: "scaled", x1: 0.156, y1: 0.49, x2: 0.158, y2: 0.486, color: "#ff7070" });
const _ln102 = overlay.addLine({ mode: "scaled", x1: 0.158, y1: 0.486, x2: 0.161, y2: 0.481, color: "#ff7070" });
const _ln103 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.481, x2: 0.167, y2: 0.471, color: "#ff7070" });
const _ln104 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.161, y2: 0.462, color: "#ff7070" });
const _ln105 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.462, x2: 0.158, y2: 0.457, color: "#ff7070" });
const _ln106 = overlay.addLine({ mode: "scaled", x1: 0.158, y1: 0.457, x2: 0.156, y2: 0.452, color: "#ff7070" });
const _ln107 = overlay.addLine({ mode: "scaled", x1: 0.156, y1: 0.452, x2: 0.15, y2: 0.442, color: "#ff7070" });
const _ln108 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.442, x2: 0.161, y2: 0.442, color: "#ff7070" });
const _ln109 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.442, x2: 0.167, y2: 0.442, color: "#ff7070" });
const _ln110 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.442, x2: 0.172, y2: 0.442, color: "#ff7070" });
const _ln111 = overlay.addLine({ mode: "scaled", x1: 0.172, y1: 0.442, x2: 0.183, y2: 0.442, color: "#ff7070" });
const _ln112 = overlay.addLine({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.189, y2: 0.433, color: "#ff7070" });
const _ln113 = overlay.addLine({ mode: "scaled", x1: 0.189, y1: 0.433, x2: 0.192, y2: 0.428, color: "#ff7070" });
const _ln114 = overlay.addLine({ mode: "scaled", x1: 0.192, y1: 0.428, x2: 0.194, y2: 0.423, color: "#ff7070" });
const _ln115 = overlay.addLine({ mode: "scaled", x1: 0.194, y1: 0.423, x2: 0.2, y2: 0.413, color: "#ff7070" });
const _ln116 = overlay.addLine({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.206, y2: 0.423, color: "#ff7070" });
const _ln117 = overlay.addLine({ mode: "scaled", x1: 0.206, y1: 0.423, x2: 0.208, y2: 0.428, color: "#ff7070" });
const _ln118 = overlay.addLine({ mode: "scaled", x1: 0.208, y1: 0.428, x2: 0.211, y2: 0.433, color: "#ff7070" });
const _ln119 = overlay.addLine({ mode: "scaled", x1: 0.211, y1: 0.433, x2: 0.217, y2: 0.442, color: "#ff7070" });
const _ln120 = overlay.addLine({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.228, y2: 0.442, color: "#ff7070" });
const _ln121 = overlay.addLine({ mode: "scaled", x1: 0.228, y1: 0.442, x2: 0.233, y2: 0.442, color: "#ff7070" });
const _ln122 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.442, x2: 0.239, y2: 0.442, color: "#ff7070" });
const _ln123 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.442, x2: 0.25, y2: 0.442, color: "#ff7070" });
const _ln124 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.442, x2: 0.244, y2: 0.452, color: "#ff7070" });
const _ln125 = overlay.addLine({ mode: "scaled", x1: 0.244, y1: 0.452, x2: 0.242, y2: 0.457, color: "#ff7070" });
const _ln126 = overlay.addLine({ mode: "scaled", x1: 0.242, y1: 0.457, x2: 0.239, y2: 0.462, color: "#ff7070" });
const _ln127 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.462, x2: 0.233, y2: 0.471, color: "#ff7070" });
const _ln128 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.239, y2: 0.481, color: "#ff7070" });
const _ln129 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.481, x2: 0.242, y2: 0.486, color: "#ff7070" });
const _ln130 = overlay.addLine({ mode: "scaled", x1: 0.242, y1: 0.486, x2: 0.244, y2: 0.49, color: "#ff7070" });
const _ln131 = overlay.addLine({ mode: "scaled", x1: 0.244, y1: 0.49, x2: 0.25, y2: 0.5, color: "#ff7070" });
const _ln132 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.261, y2: 0.5, color: "#ff7070" });
const _ln133 = overlay.addLine({ mode: "scaled", x1: 0.261, y1: 0.5, x2: 0.267, y2: 0.5, color: "#ff7070" });
const _ln134 = overlay.addLine({ mode: "scaled", x1: 0.267, y1: 0.5, x2: 0.272, y2: 0.5, color: "#ff7070" });
const _ln135 = overlay.addLine({ mode: "scaled", x1: 0.272, y1: 0.5, x2: 0.283, y2: 0.5, color: "#ff7070" });
const _ln136 = overlay.addLine({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.289, y2: 0.49, color: "#ff7070" });
const _ln137 = overlay.addLine({ mode: "scaled", x1: 0.289, y1: 0.49, x2: 0.292, y2: 0.486, color: "#ff7070" });
const _ln138 = overlay.addLine({ mode: "scaled", x1: 0.292, y1: 0.486, x2: 0.294, y2: 0.481, color: "#ff7070" });
const _ln139 = overlay.addLine({ mode: "scaled", x1: 0.294, y1: 0.481, x2: 0.3, y2: 0.471, color: "#ff7070" });
const _ln140 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.471, x2: 0.306, y2: 0.481, color: "#ff7070" });
const _ln141 = overlay.addLine({ mode: "scaled", x1: 0.306, y1: 0.481, x2: 0.308, y2: 0.486, color: "#ff7070" });
const _ln142 = overlay.addLine({ mode: "scaled", x1: 0.308, y1: 0.486, x2: 0.311, y2: 0.49, color: "#ff7070" });
const _ln143 = overlay.addLine({ mode: "scaled", x1: 0.311, y1: 0.49, x2: 0.317, y2: 0.5, color: "#ff7070" });
const _ln144 = overlay.addLine({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.328, y2: 0.5, color: "#ff7070" });
const _ln145 = overlay.addLine({ mode: "scaled", x1: 0.328, y1: 0.5, x2: 0.333, y2: 0.5, color: "#ff7070" });
const _ln146 = overlay.addLine({ mode: "scaled", x1: 0.333, y1: 0.5, x2: 0.339, y2: 0.5, color: "#ff7070" });
const _ln147 = overlay.addLine({ mode: "scaled", x1: 0.339, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ff7070" });
const _ln148 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.356, y2: 0.49, color: "#ff7070" });
const _ln149 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.49, x2: 0.358, y2: 0.486, color: "#ff7070" });
const _ln150 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.486, x2: 0.361, y2: 0.481, color: "#ff7070" });
const _ln151 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.481, x2: 0.367, y2: 0.471, color: "#ff7070" });
const _ln152 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.361, y2: 0.462, color: "#ff7070" });
const _ln153 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.462, x2: 0.358, y2: 0.457, color: "#ff7070" });
const _ln154 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.457, x2: 0.356, y2: 0.452, color: "#ff7070" });
const _ln155 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.452, x2: 0.35, y2: 0.442, color: "#ff7070" });
const _ln156 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.442, x2: 0.361, y2: 0.442, color: "#ff7070" });
const _ln157 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.442, x2: 0.367, y2: 0.442, color: "#ff7070" });
const _ln158 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.442, x2: 0.372, y2: 0.442, color: "#ff7070" });
const _ln159 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.442, x2: 0.383, y2: 0.442, color: "#ff7070" });
const _ln160 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.389, y2: 0.433, color: "#ff7070" });
const _ln161 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.433, x2: 0.392, y2: 0.428, color: "#ff7070" });
const _ln162 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.428, x2: 0.394, y2: 0.423, color: "#ff7070" });
const _ln163 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.423, x2: 0.4, y2: 0.413, color: "#ff7070" });
const _ln164 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.394, y2: 0.404, color: "#ff7070" });
const _ln165 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.404, x2: 0.392, y2: 0.399, color: "#ff7070" });
const _ln166 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.399, x2: 0.389, y2: 0.394, color: "#ff7070" });
const _ln167 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.394, x2: 0.383, y2: 0.385, color: "#ff7070" });
const _ln168 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.372, y2: 0.385, color: "#ff7070" });
const _ln169 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.385, x2: 0.367, y2: 0.385, color: "#ff7070" });
const _ln170 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.385, x2: 0.361, y2: 0.385, color: "#ff7070" });
const _ln171 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.385, x2: 0.35, y2: 0.385, color: "#ff7070" });
const _ln172 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.385, x2: 0.356, y2: 0.375, color: "#ff7070" });
const _ln173 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.375, x2: 0.358, y2: 0.37, color: "#ff7070" });
const _ln174 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.37, x2: 0.361, y2: 0.365, color: "#ff7070" });
const _ln175 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.365, x2: 0.367, y2: 0.356, color: "#ff7070" });
const _ln176 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.361, y2: 0.346, color: "#ff7070" });
const _ln177 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.346, x2: 0.358, y2: 0.341, color: "#ff7070" });
const _ln178 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.341, x2: 0.356, y2: 0.336, color: "#ff7070" });
const _ln179 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.336, x2: 0.35, y2: 0.327, color: "#ff7070" });
const _ln180 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.361, y2: 0.327, color: "#ff7070" });
const _ln181 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.327, x2: 0.367, y2: 0.327, color: "#ff7070" });
const _ln182 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.327, x2: 0.372, y2: 0.327, color: "#ff7070" });
const _ln183 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.327, x2: 0.383, y2: 0.327, color: "#ff7070" });
const _ln184 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.389, y2: 0.317, color: "#ff7070" });
const _ln185 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.317, x2: 0.392, y2: 0.312, color: "#ff7070" });
const _ln186 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.312, x2: 0.394, y2: 0.308, color: "#ff7070" });
const _ln187 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.308, x2: 0.4, y2: 0.298, color: "#ff7070" });
const _ln188 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.298, x2: 0.406, y2: 0.308, color: "#ff7070" });
const _ln189 = overlay.addLine({ mode: "scaled", x1: 0.406, y1: 0.308, x2: 0.408, y2: 0.312, color: "#ff7070" });
const _ln190 = overlay.addLine({ mode: "scaled", x1: 0.408, y1: 0.312, x2: 0.411, y2: 0.317, color: "#ff7070" });
const _ln191 = overlay.addLine({ mode: "scaled", x1: 0.411, y1: 0.317, x2: 0.417, y2: 0.327, color: "#ff7070" });
const _ln192 = overlay.addLine({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.428, y2: 0.327, color: "#ff7070" });
const _ln193 = overlay.addLine({ mode: "scaled", x1: 0.428, y1: 0.327, x2: 0.433, y2: 0.327, color: "#ff7070" });
const _ln194 = overlay.addLine({ mode: "scaled", x1: 0.433, y1: 0.327, x2: 0.439, y2: 0.327, color: "#ff7070" });
const _ln195 = overlay.addLine({ mode: "scaled", x1: 0.439, y1: 0.327, x2: 0.45, y2: 0.327, color: "#ff7070" });
const _ln196 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.456, y2: 0.317, color: "#ff7070" });
const _ln197 = overlay.addLine({ mode: "scaled", x1: 0.456, y1: 0.317, x2: 0.458, y2: 0.312, color: "#ff7070" });
const _ln198 = overlay.addLine({ mode: "scaled", x1: 0.458, y1: 0.312, x2: 0.461, y2: 0.308, color: "#ff7070" });
const _ln199 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.308, x2: 0.467, y2: 0.298, color: "#ff7070" });
const _ln200 = overlay.addLine({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.461, y2: 0.288, color: "#ff7070" });
const _ln201 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.288, x2: 0.458, y2: 0.283, color: "#ff7070" });
const _ln202 = overlay.addLine({ mode: "scaled", x1: 0.458, y1: 0.283, x2: 0.456, y2: 0.279, color: "#ff7070" });
const _ln203 = overlay.addLine({ mode: "scaled", x1: 0.456, y1: 0.279, x2: 0.45, y2: 0.269, color: "#ff7070" });
const _ln204 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.269, x2: 0.461, y2: 0.269, color: "#ff7070" });
const _ln205 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.269, x2: 0.467, y2: 0.269, color: "#ff7070" });
const _ln206 = overlay.addLine({ mode: "scaled", x1: 0.467, y1: 0.269, x2: 0.472, y2: 0.269, color: "#ff7070" });
const _ln207 = overlay.addLine({ mode: "scaled", x1: 0.472, y1: 0.269, x2: 0.483, y2: 0.269, color: "#ff7070" });
const _ln208 = overlay.addLine({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.489, y2: 0.259, color: "#ff7070" });
const _ln209 = overlay.addLine({ mode: "scaled", x1: 0.489, y1: 0.259, x2: 0.492, y2: 0.255, color: "#ff7070" });
const _ln210 = overlay.addLine({ mode: "scaled", x1: 0.492, y1: 0.255, x2: 0.494, y2: 0.25, color: "#ff7070" });
const _ln211 = overlay.addLine({ mode: "scaled", x1: 0.494, y1: 0.25, x2: 0.5, y2: 0.24, color: "#ff7070" });
const _ln212 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.506, y2: 0.25, color: "#ff7070" });
const _ln213 = overlay.addLine({ mode: "scaled", x1: 0.506, y1: 0.25, x2: 0.508, y2: 0.255, color: "#ff7070" });
const _ln214 = overlay.addLine({ mode: "scaled", x1: 0.508, y1: 0.255, x2: 0.511, y2: 0.259, color: "#ff7070" });
const _ln215 = overlay.addLine({ mode: "scaled", x1: 0.511, y1: 0.259, x2: 0.517, y2: 0.269, color: "#ff7070" });
const _ln216 = overlay.addLine({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.528, y2: 0.269, color: "#ff7070" });
const _ln217 = overlay.addLine({ mode: "scaled", x1: 0.528, y1: 0.269, x2: 0.533, y2: 0.269, color: "#ff7070" });
const _ln218 = overlay.addLine({ mode: "scaled", x1: 0.533, y1: 0.269, x2: 0.539, y2: 0.269, color: "#ff7070" });
const _ln219 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.269, x2: 0.55, y2: 0.269, color: "#ff7070" });
const _ln220 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.269, x2: 0.544, y2: 0.279, color: "#ff7070" });
const _ln221 = overlay.addLine({ mode: "scaled", x1: 0.544, y1: 0.279, x2: 0.542, y2: 0.283, color: "#ff7070" });
const _ln222 = overlay.addLine({ mode: "scaled", x1: 0.542, y1: 0.283, x2: 0.539, y2: 0.288, color: "#ff7070" });
const _ln223 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.288, x2: 0.533, y2: 0.298, color: "#ff7070" });
const _ln224 = overlay.addLine({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.539, y2: 0.308, color: "#ff7070" });
const _ln225 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.308, x2: 0.542, y2: 0.312, color: "#ff7070" });
const _ln226 = overlay.addLine({ mode: "scaled", x1: 0.542, y1: 0.312, x2: 0.544, y2: 0.317, color: "#ff7070" });
const _ln227 = overlay.addLine({ mode: "scaled", x1: 0.544, y1: 0.317, x2: 0.55, y2: 0.327, color: "#ff7070" });
const _ln228 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.561, y2: 0.327, color: "#ff7070" });
const _ln229 = overlay.addLine({ mode: "scaled", x1: 0.561, y1: 0.327, x2: 0.567, y2: 0.327, color: "#ff7070" });
const _ln230 = overlay.addLine({ mode: "scaled", x1: 0.567, y1: 0.327, x2: 0.572, y2: 0.327, color: "#ff7070" });
const _ln231 = overlay.addLine({ mode: "scaled", x1: 0.572, y1: 0.327, x2: 0.583, y2: 0.327, color: "#ff7070" });
const _ln232 = overlay.addLine({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.589, y2: 0.317, color: "#ff7070" });
const _ln233 = overlay.addLine({ mode: "scaled", x1: 0.589, y1: 0.317, x2: 0.592, y2: 0.312, color: "#ff7070" });
const _ln234 = overlay.addLine({ mode: "scaled", x1: 0.592, y1: 0.312, x2: 0.594, y2: 0.308, color: "#ff7070" });
const _ln235 = overlay.addLine({ mode: "scaled", x1: 0.594, y1: 0.308, x2: 0.6, y2: 0.298, color: "#ff7070" });
const _ln236 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.298, x2: 0.606, y2: 0.308, color: "#ff7070" });
const _ln237 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.308, x2: 0.608, y2: 0.312, color: "#ff7070" });
const _ln238 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.312, x2: 0.611, y2: 0.317, color: "#ff7070" });
const _ln239 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.317, x2: 0.617, y2: 0.327, color: "#ff7070" });
const _ln240 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.628, y2: 0.327, color: "#ff7070" });
const _ln241 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.327, x2: 0.633, y2: 0.327, color: "#ff7070" });
const _ln242 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.327, x2: 0.639, y2: 0.327, color: "#ff7070" });
const _ln243 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.327, x2: 0.65, y2: 0.327, color: "#ff7070" });
const _ln244 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.644, y2: 0.336, color: "#ff7070" });
const _ln245 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.336, x2: 0.642, y2: 0.341, color: "#ff7070" });
const _ln246 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.341, x2: 0.639, y2: 0.346, color: "#ff7070" });
const _ln247 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.346, x2: 0.633, y2: 0.356, color: "#ff7070" });
const _ln248 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.639, y2: 0.365, color: "#ff7070" });
const _ln249 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.365, x2: 0.642, y2: 0.37, color: "#ff7070" });
const _ln250 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.37, x2: 0.644, y2: 0.375, color: "#ff7070" });
const _ln251 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.375, x2: 0.65, y2: 0.385, color: "#ff7070" });
const _ln252 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.385, x2: 0.639, y2: 0.385, color: "#ff7070" });
const _ln253 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.385, x2: 0.633, y2: 0.385, color: "#ff7070" });
const _ln254 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.385, x2: 0.628, y2: 0.385, color: "#ff7070" });
const _ln255 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.385, x2: 0.617, y2: 0.385, color: "#ff7070" });
const _ln256 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.611, y2: 0.394, color: "#ff7070" });
const _ln257 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.394, x2: 0.608, y2: 0.399, color: "#ff7070" });
const _ln258 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.399, x2: 0.606, y2: 0.404, color: "#ff7070" });
const _ln259 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.404, x2: 0.6, y2: 0.413, color: "#ff7070" });
const _ln260 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.606, y2: 0.423, color: "#ff7070" });
const _ln261 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.423, x2: 0.608, y2: 0.428, color: "#ff7070" });
const _ln262 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.428, x2: 0.611, y2: 0.433, color: "#ff7070" });
const _ln263 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.433, x2: 0.617, y2: 0.442, color: "#ff7070" });
const _ln264 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.628, y2: 0.442, color: "#ff7070" });
const _ln265 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.442, x2: 0.633, y2: 0.442, color: "#ff7070" });
const _ln266 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.442, x2: 0.639, y2: 0.442, color: "#ff7070" });
const _ln267 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.442, x2: 0.65, y2: 0.442, color: "#ff7070" });
const _ln268 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.442, x2: 0.644, y2: 0.452, color: "#ff7070" });
const _ln269 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.452, x2: 0.642, y2: 0.457, color: "#ff7070" });
const _ln270 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.457, x2: 0.639, y2: 0.462, color: "#ff7070" });
const _ln271 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.462, x2: 0.633, y2: 0.471, color: "#ff7070" });
const _ln272 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.639, y2: 0.481, color: "#ff7070" });
const _ln273 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.481, x2: 0.642, y2: 0.486, color: "#ff7070" });
const _ln274 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.486, x2: 0.644, y2: 0.49, color: "#ff7070" });
const _ln275 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.49, x2: 0.65, y2: 0.5, color: "#ff7070" });
const _ln276 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.661, y2: 0.5, color: "#ff7070" });
const _ln277 = overlay.addLine({ mode: "scaled", x1: 0.661, y1: 0.5, x2: 0.667, y2: 0.5, color: "#ff7070" });
const _ln278 = overlay.addLine({ mode: "scaled", x1: 0.667, y1: 0.5, x2: 0.672, y2: 0.5, color: "#ff7070" });
const _ln279 = overlay.addLine({ mode: "scaled", x1: 0.672, y1: 0.5, x2: 0.683, y2: 0.5, color: "#ff7070" });
const _ln280 = overlay.addLine({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.689, y2: 0.49, color: "#ff7070" });
const _ln281 = overlay.addLine({ mode: "scaled", x1: 0.689, y1: 0.49, x2: 0.692, y2: 0.486, color: "#ff7070" });
const _ln282 = overlay.addLine({ mode: "scaled", x1: 0.692, y1: 0.486, x2: 0.694, y2: 0.481, color: "#ff7070" });
const _ln283 = overlay.addLine({ mode: "scaled", x1: 0.694, y1: 0.481, x2: 0.7, y2: 0.471, color: "#ff7070" });
const _ln284 = overlay.addLine({ mode: "scaled", x1: 0.7, y1: 0.471, x2: 0.706, y2: 0.481, color: "#ff7070" });
const _ln285 = overlay.addLine({ mode: "scaled", x1: 0.706, y1: 0.481, x2: 0.708, y2: 0.486, color: "#ff7070" });
const _ln286 = overlay.addLine({ mode: "scaled", x1: 0.708, y1: 0.486, x2: 0.711, y2: 0.49, color: "#ff7070" });
const _ln287 = overlay.addLine({ mode: "scaled", x1: 0.711, y1: 0.49, x2: 0.717, y2: 0.5, color: "#ff7070" });
const _ln288 = overlay.addLine({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.728, y2: 0.5, color: "#ff7070" });
const _ln289 = overlay.addLine({ mode: "scaled", x1: 0.728, y1: 0.5, x2: 0.733, y2: 0.5, color: "#ff7070" });
const _ln290 = overlay.addLine({ mode: "scaled", x1: 0.733, y1: 0.5, x2: 0.739, y2: 0.5, color: "#ff7070" });
const _ln291 = overlay.addLine({ mode: "scaled", x1: 0.739, y1: 0.5, x2: 0.75, y2: 0.5, color: "#ff7070" });
const _ln292 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.756, y2: 0.49, color: "#ff7070" });
const _ln293 = overlay.addLine({ mode: "scaled", x1: 0.756, y1: 0.49, x2: 0.758, y2: 0.486, color: "#ff7070" });
const _ln294 = overlay.addLine({ mode: "scaled", x1: 0.758, y1: 0.486, x2: 0.761, y2: 0.481, color: "#ff7070" });
const _ln295 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.481, x2: 0.767, y2: 0.471, color: "#ff7070" });
const _ln296 = overlay.addLine({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.761, y2: 0.462, color: "#ff7070" });
const _ln297 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.462, x2: 0.758, y2: 0.457, color: "#ff7070" });
const _ln298 = overlay.addLine({ mode: "scaled", x1: 0.758, y1: 0.457, x2: 0.756, y2: 0.452, color: "#ff7070" });
const _ln299 = overlay.addLine({ mode: "scaled", x1: 0.756, y1: 0.452, x2: 0.75, y2: 0.442, color: "#ff7070" });
const _ln300 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.442, x2: 0.761, y2: 0.442, color: "#ff7070" });
const _ln301 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.442, x2: 0.767, y2: 0.442, color: "#ff7070" });
const _ln302 = overlay.addLine({ mode: "scaled", x1: 0.767, y1: 0.442, x2: 0.772, y2: 0.442, color: "#ff7070" });
const _ln303 = overlay.addLine({ mode: "scaled", x1: 0.772, y1: 0.442, x2: 0.783, y2: 0.442, color: "#ff7070" });
const _ln304 = overlay.addLine({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.789, y2: 0.433, color: "#ff7070" });
const _ln305 = overlay.addLine({ mode: "scaled", x1: 0.789, y1: 0.433, x2: 0.792, y2: 0.428, color: "#ff7070" });
const _ln306 = overlay.addLine({ mode: "scaled", x1: 0.792, y1: 0.428, x2: 0.794, y2: 0.423, color: "#ff7070" });
const _ln307 = overlay.addLine({ mode: "scaled", x1: 0.794, y1: 0.423, x2: 0.8, y2: 0.413, color: "#ff7070" });
const _ln308 = overlay.addLine({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.806, y2: 0.423, color: "#ff7070" });
const _ln309 = overlay.addLine({ mode: "scaled", x1: 0.806, y1: 0.423, x2: 0.808, y2: 0.428, color: "#ff7070" });
const _ln310 = overlay.addLine({ mode: "scaled", x1: 0.808, y1: 0.428, x2: 0.811, y2: 0.433, color: "#ff7070" });
const _ln311 = overlay.addLine({ mode: "scaled", x1: 0.811, y1: 0.433, x2: 0.817, y2: 0.442, color: "#ff7070" });
const _ln312 = overlay.addLine({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.828, y2: 0.442, color: "#ff7070" });
const _ln313 = overlay.addLine({ mode: "scaled", x1: 0.828, y1: 0.442, x2: 0.833, y2: 0.442, color: "#ff7070" });
const _ln314 = overlay.addLine({ mode: "scaled", x1: 0.833, y1: 0.442, x2: 0.839, y2: 0.442, color: "#ff7070" });
const _ln315 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.442, x2: 0.85, y2: 0.442, color: "#ff7070" });
const _ln316 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.442, x2: 0.844, y2: 0.452, color: "#ff7070" });
const _ln317 = overlay.addLine({ mode: "scaled", x1: 0.844, y1: 0.452, x2: 0.842, y2: 0.457, color: "#ff7070" });
const _ln318 = overlay.addLine({ mode: "scaled", x1: 0.842, y1: 0.457, x2: 0.839, y2: 0.462, color: "#ff7070" });
const _ln319 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.462, x2: 0.833, y2: 0.471, color: "#ff7070" });
const _ln320 = overlay.addLine({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.839, y2: 0.481, color: "#ff7070" });
const _ln321 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.481, x2: 0.842, y2: 0.486, color: "#ff7070" });
const _ln322 = overlay.addLine({ mode: "scaled", x1: 0.842, y1: 0.486, x2: 0.844, y2: 0.49, color: "#ff7070" });
const _ln323 = overlay.addLine({ mode: "scaled", x1: 0.844, y1: 0.49, x2: 0.85, y2: 0.5, color: "#ff7070" });
const _ln324 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.861, y2: 0.5, color: "#ff7070" });
const _ln325 = overlay.addLine({ mode: "scaled", x1: 0.861, y1: 0.5, x2: 0.867, y2: 0.5, color: "#ff7070" });
const _ln326 = overlay.addLine({ mode: "scaled", x1: 0.867, y1: 0.5, x2: 0.872, y2: 0.5, color: "#ff7070" });
const _ln327 = overlay.addLine({ mode: "scaled", x1: 0.872, y1: 0.5, x2: 0.883, y2: 0.5, color: "#ff7070" });
const _ln328 = overlay.addLine({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.889, y2: 0.49, color: "#ff7070" });
const _ln329 = overlay.addLine({ mode: "scaled", x1: 0.889, y1: 0.49, x2: 0.892, y2: 0.486, color: "#ff7070" });
const _ln330 = overlay.addLine({ mode: "scaled", x1: 0.892, y1: 0.486, x2: 0.894, y2: 0.481, color: "#ff7070" });
const _ln331 = overlay.addLine({ mode: "scaled", x1: 0.894, y1: 0.481, x2: 0.9, y2: 0.471, color: "#ff7070" });
const _ln332 = overlay.addLine({ mode: "scaled", x1: 0.9, y1: 0.471, x2: 0.906, y2: 0.481, color: "#ff7070" });
const _ln333 = overlay.addLine({ mode: "scaled", x1: 0.906, y1: 0.481, x2: 0.908, y2: 0.486, color: "#ff7070" });
const _ln334 = overlay.addLine({ mode: "scaled", x1: 0.908, y1: 0.486, x2: 0.911, y2: 0.49, color: "#ff7070" });
const _ln335 = overlay.addLine({ mode: "scaled", x1: 0.911, y1: 0.49, x2: 0.917, y2: 0.5, color: "#ff7070" });
const _ln336 = overlay.addLine({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.928, y2: 0.5, color: "#ff7070" });
const _ln337 = overlay.addLine({ mode: "scaled", x1: 0.928, y1: 0.5, x2: 0.933, y2: 0.5, color: "#ff7070" });
const _ln338 = overlay.addLine({ mode: "scaled", x1: 0.933, y1: 0.5, x2: 0.939, y2: 0.5, color: "#ff7070" });
const _ln339 = overlay.addLine({ mode: "scaled", x1: 0.939, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
await Promise.all([
  _ln84.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.061, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln85.morphTo({ mode: "scaled", x1: 0.061, y1: 0.5, x2: 0.067, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln86.morphTo({ mode: "scaled", x1: 0.067, y1: 0.49, x2: 0.072, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln87.morphTo({ mode: "scaled", x1: 0.072, y1: 0.5, x2: 0.083, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln88.morphTo({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.089, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln89.morphTo({ mode: "scaled", x1: 0.089, y1: 0.49, x2: 0.083, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln90.morphTo({ mode: "scaled", x1: 0.083, y1: 0.481, x2: 0.094, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln91.morphTo({ mode: "scaled", x1: 0.094, y1: 0.481, x2: 0.1, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln92.morphTo({ mode: "scaled", x1: 0.1, y1: 0.471, x2: 0.106, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln93.morphTo({ mode: "scaled", x1: 0.106, y1: 0.481, x2: 0.117, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln94.morphTo({ mode: "scaled", x1: 0.117, y1: 0.481, x2: 0.111, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln95.morphTo({ mode: "scaled", x1: 0.111, y1: 0.49, x2: 0.117, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln96.morphTo({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.128, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln97.morphTo({ mode: "scaled", x1: 0.128, y1: 0.5, x2: 0.133, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln98.morphTo({ mode: "scaled", x1: 0.133, y1: 0.49, x2: 0.139, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln99.morphTo({ mode: "scaled", x1: 0.139, y1: 0.5, x2: 0.15, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln100.morphTo({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.156, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln101.morphTo({ mode: "scaled", x1: 0.156, y1: 0.49, x2: 0.15, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln102.morphTo({ mode: "scaled", x1: 0.15, y1: 0.481, x2: 0.161, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln103.morphTo({ mode: "scaled", x1: 0.161, y1: 0.481, x2: 0.167, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln104.morphTo({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.161, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln105.morphTo({ mode: "scaled", x1: 0.161, y1: 0.462, x2: 0.15, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln106.morphTo({ mode: "scaled", x1: 0.15, y1: 0.462, x2: 0.156, y2: 0.452 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln107.morphTo({ mode: "scaled", x1: 0.156, y1: 0.452, x2: 0.15, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln108.morphTo({ mode: "scaled", x1: 0.15, y1: 0.442, x2: 0.161, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln109.morphTo({ mode: "scaled", x1: 0.161, y1: 0.442, x2: 0.167, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln110.morphTo({ mode: "scaled", x1: 0.167, y1: 0.433, x2: 0.172, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln111.morphTo({ mode: "scaled", x1: 0.172, y1: 0.442, x2: 0.183, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln112.morphTo({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.189, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln113.morphTo({ mode: "scaled", x1: 0.189, y1: 0.433, x2: 0.183, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln114.morphTo({ mode: "scaled", x1: 0.183, y1: 0.423, x2: 0.194, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln115.morphTo({ mode: "scaled", x1: 0.194, y1: 0.423, x2: 0.2, y2: 0.413 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln116.morphTo({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.206, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln117.morphTo({ mode: "scaled", x1: 0.206, y1: 0.423, x2: 0.217, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln118.morphTo({ mode: "scaled", x1: 0.217, y1: 0.423, x2: 0.211, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln119.morphTo({ mode: "scaled", x1: 0.211, y1: 0.433, x2: 0.217, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln120.morphTo({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.228, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln121.morphTo({ mode: "scaled", x1: 0.228, y1: 0.442, x2: 0.233, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln122.morphTo({ mode: "scaled", x1: 0.233, y1: 0.433, x2: 0.239, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln123.morphTo({ mode: "scaled", x1: 0.239, y1: 0.442, x2: 0.25, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln124.morphTo({ mode: "scaled", x1: 0.25, y1: 0.442, x2: 0.244, y2: 0.452 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln125.morphTo({ mode: "scaled", x1: 0.244, y1: 0.452, x2: 0.25, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln126.morphTo({ mode: "scaled", x1: 0.25, y1: 0.462, x2: 0.239, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln127.morphTo({ mode: "scaled", x1: 0.239, y1: 0.462, x2: 0.233, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln128.morphTo({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.239, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln129.morphTo({ mode: "scaled", x1: 0.239, y1: 0.481, x2: 0.25, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln130.morphTo({ mode: "scaled", x1: 0.25, y1: 0.481, x2: 0.244, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln131.morphTo({ mode: "scaled", x1: 0.244, y1: 0.49, x2: 0.25, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln132.morphTo({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.261, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln133.morphTo({ mode: "scaled", x1: 0.261, y1: 0.5, x2: 0.267, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln134.morphTo({ mode: "scaled", x1: 0.267, y1: 0.49, x2: 0.272, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln135.morphTo({ mode: "scaled", x1: 0.272, y1: 0.5, x2: 0.283, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln136.morphTo({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.289, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln137.morphTo({ mode: "scaled", x1: 0.289, y1: 0.49, x2: 0.283, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln138.morphTo({ mode: "scaled", x1: 0.283, y1: 0.481, x2: 0.294, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln139.morphTo({ mode: "scaled", x1: 0.294, y1: 0.481, x2: 0.3, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln140.morphTo({ mode: "scaled", x1: 0.3, y1: 0.471, x2: 0.306, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln141.morphTo({ mode: "scaled", x1: 0.306, y1: 0.481, x2: 0.317, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln142.morphTo({ mode: "scaled", x1: 0.317, y1: 0.481, x2: 0.311, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln143.morphTo({ mode: "scaled", x1: 0.311, y1: 0.49, x2: 0.317, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln144.morphTo({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.328, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln145.morphTo({ mode: "scaled", x1: 0.328, y1: 0.5, x2: 0.333, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln146.morphTo({ mode: "scaled", x1: 0.333, y1: 0.49, x2: 0.339, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln147.morphTo({ mode: "scaled", x1: 0.339, y1: 0.5, x2: 0.35, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln148.morphTo({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.356, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln149.morphTo({ mode: "scaled", x1: 0.356, y1: 0.49, x2: 0.35, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln150.morphTo({ mode: "scaled", x1: 0.35, y1: 0.481, x2: 0.361, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln151.morphTo({ mode: "scaled", x1: 0.361, y1: 0.481, x2: 0.367, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln152.morphTo({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.361, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln153.morphTo({ mode: "scaled", x1: 0.361, y1: 0.462, x2: 0.35, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln154.morphTo({ mode: "scaled", x1: 0.35, y1: 0.462, x2: 0.356, y2: 0.452 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln155.morphTo({ mode: "scaled", x1: 0.356, y1: 0.452, x2: 0.35, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln156.morphTo({ mode: "scaled", x1: 0.35, y1: 0.442, x2: 0.361, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln157.morphTo({ mode: "scaled", x1: 0.361, y1: 0.442, x2: 0.367, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln158.morphTo({ mode: "scaled", x1: 0.367, y1: 0.433, x2: 0.372, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln159.morphTo({ mode: "scaled", x1: 0.372, y1: 0.442, x2: 0.383, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln160.morphTo({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.389, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln161.morphTo({ mode: "scaled", x1: 0.389, y1: 0.433, x2: 0.383, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln162.morphTo({ mode: "scaled", x1: 0.383, y1: 0.423, x2: 0.394, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln163.morphTo({ mode: "scaled", x1: 0.394, y1: 0.423, x2: 0.4, y2: 0.413 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln164.morphTo({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.394, y2: 0.404 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln165.morphTo({ mode: "scaled", x1: 0.394, y1: 0.404, x2: 0.383, y2: 0.404 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln166.morphTo({ mode: "scaled", x1: 0.383, y1: 0.404, x2: 0.389, y2: 0.394 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln167.morphTo({ mode: "scaled", x1: 0.389, y1: 0.394, x2: 0.383, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln168.morphTo({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.372, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln169.morphTo({ mode: "scaled", x1: 0.372, y1: 0.385, x2: 0.367, y2: 0.394 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln170.morphTo({ mode: "scaled", x1: 0.367, y1: 0.394, x2: 0.361, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln171.morphTo({ mode: "scaled", x1: 0.361, y1: 0.385, x2: 0.35, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln172.morphTo({ mode: "scaled", x1: 0.35, y1: 0.385, x2: 0.356, y2: 0.375 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln173.morphTo({ mode: "scaled", x1: 0.356, y1: 0.375, x2: 0.35, y2: 0.365 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln174.morphTo({ mode: "scaled", x1: 0.35, y1: 0.365, x2: 0.361, y2: 0.365 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln175.morphTo({ mode: "scaled", x1: 0.361, y1: 0.365, x2: 0.367, y2: 0.356 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln176.morphTo({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.361, y2: 0.346 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln177.morphTo({ mode: "scaled", x1: 0.361, y1: 0.346, x2: 0.35, y2: 0.346 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln178.morphTo({ mode: "scaled", x1: 0.35, y1: 0.346, x2: 0.356, y2: 0.336 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln179.morphTo({ mode: "scaled", x1: 0.356, y1: 0.336, x2: 0.35, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln180.morphTo({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.361, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln181.morphTo({ mode: "scaled", x1: 0.361, y1: 0.327, x2: 0.367, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln182.morphTo({ mode: "scaled", x1: 0.367, y1: 0.317, x2: 0.372, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln183.morphTo({ mode: "scaled", x1: 0.372, y1: 0.327, x2: 0.383, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln184.morphTo({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.389, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln185.morphTo({ mode: "scaled", x1: 0.389, y1: 0.317, x2: 0.383, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln186.morphTo({ mode: "scaled", x1: 0.383, y1: 0.308, x2: 0.394, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln187.morphTo({ mode: "scaled", x1: 0.394, y1: 0.308, x2: 0.4, y2: 0.298 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln188.morphTo({ mode: "scaled", x1: 0.4, y1: 0.298, x2: 0.406, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln189.morphTo({ mode: "scaled", x1: 0.406, y1: 0.308, x2: 0.417, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln190.morphTo({ mode: "scaled", x1: 0.417, y1: 0.308, x2: 0.411, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln191.morphTo({ mode: "scaled", x1: 0.411, y1: 0.317, x2: 0.417, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln192.morphTo({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.428, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln193.morphTo({ mode: "scaled", x1: 0.428, y1: 0.327, x2: 0.433, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln194.morphTo({ mode: "scaled", x1: 0.433, y1: 0.317, x2: 0.439, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln195.morphTo({ mode: "scaled", x1: 0.439, y1: 0.327, x2: 0.45, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln196.morphTo({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.456, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln197.morphTo({ mode: "scaled", x1: 0.456, y1: 0.317, x2: 0.45, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln198.morphTo({ mode: "scaled", x1: 0.45, y1: 0.308, x2: 0.461, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln199.morphTo({ mode: "scaled", x1: 0.461, y1: 0.308, x2: 0.467, y2: 0.298 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln200.morphTo({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.461, y2: 0.288 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln201.morphTo({ mode: "scaled", x1: 0.461, y1: 0.288, x2: 0.45, y2: 0.288 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln202.morphTo({ mode: "scaled", x1: 0.45, y1: 0.288, x2: 0.456, y2: 0.279 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln203.morphTo({ mode: "scaled", x1: 0.456, y1: 0.279, x2: 0.45, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln204.morphTo({ mode: "scaled", x1: 0.45, y1: 0.269, x2: 0.461, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln205.morphTo({ mode: "scaled", x1: 0.461, y1: 0.269, x2: 0.467, y2: 0.259 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln206.morphTo({ mode: "scaled", x1: 0.467, y1: 0.259, x2: 0.472, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln207.morphTo({ mode: "scaled", x1: 0.472, y1: 0.269, x2: 0.483, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln208.morphTo({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.489, y2: 0.259 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln209.morphTo({ mode: "scaled", x1: 0.489, y1: 0.259, x2: 0.483, y2: 0.25 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln210.morphTo({ mode: "scaled", x1: 0.483, y1: 0.25, x2: 0.494, y2: 0.25 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln211.morphTo({ mode: "scaled", x1: 0.494, y1: 0.25, x2: 0.5, y2: 0.24 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln212.morphTo({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.506, y2: 0.25 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln213.morphTo({ mode: "scaled", x1: 0.506, y1: 0.25, x2: 0.517, y2: 0.25 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln214.morphTo({ mode: "scaled", x1: 0.517, y1: 0.25, x2: 0.511, y2: 0.259 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln215.morphTo({ mode: "scaled", x1: 0.511, y1: 0.259, x2: 0.517, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln216.morphTo({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.528, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln217.morphTo({ mode: "scaled", x1: 0.528, y1: 0.269, x2: 0.533, y2: 0.259 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln218.morphTo({ mode: "scaled", x1: 0.533, y1: 0.259, x2: 0.539, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln219.morphTo({ mode: "scaled", x1: 0.539, y1: 0.269, x2: 0.55, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln220.morphTo({ mode: "scaled", x1: 0.55, y1: 0.269, x2: 0.544, y2: 0.279 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln221.morphTo({ mode: "scaled", x1: 0.544, y1: 0.279, x2: 0.55, y2: 0.288 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln222.morphTo({ mode: "scaled", x1: 0.55, y1: 0.288, x2: 0.539, y2: 0.288 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln223.morphTo({ mode: "scaled", x1: 0.539, y1: 0.288, x2: 0.533, y2: 0.298 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln224.morphTo({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.539, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln225.morphTo({ mode: "scaled", x1: 0.539, y1: 0.308, x2: 0.55, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln226.morphTo({ mode: "scaled", x1: 0.55, y1: 0.308, x2: 0.544, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln227.morphTo({ mode: "scaled", x1: 0.544, y1: 0.317, x2: 0.55, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln228.morphTo({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.561, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln229.morphTo({ mode: "scaled", x1: 0.561, y1: 0.327, x2: 0.567, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln230.morphTo({ mode: "scaled", x1: 0.567, y1: 0.317, x2: 0.572, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln231.morphTo({ mode: "scaled", x1: 0.572, y1: 0.327, x2: 0.583, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln232.morphTo({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.589, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln233.morphTo({ mode: "scaled", x1: 0.589, y1: 0.317, x2: 0.583, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln234.morphTo({ mode: "scaled", x1: 0.583, y1: 0.308, x2: 0.594, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln235.morphTo({ mode: "scaled", x1: 0.594, y1: 0.308, x2: 0.6, y2: 0.298 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln236.morphTo({ mode: "scaled", x1: 0.6, y1: 0.298, x2: 0.606, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln237.morphTo({ mode: "scaled", x1: 0.606, y1: 0.308, x2: 0.617, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln238.morphTo({ mode: "scaled", x1: 0.617, y1: 0.308, x2: 0.611, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln239.morphTo({ mode: "scaled", x1: 0.611, y1: 0.317, x2: 0.617, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln240.morphTo({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.628, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln241.morphTo({ mode: "scaled", x1: 0.628, y1: 0.327, x2: 0.633, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln242.morphTo({ mode: "scaled", x1: 0.633, y1: 0.317, x2: 0.639, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln243.morphTo({ mode: "scaled", x1: 0.639, y1: 0.327, x2: 0.65, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln244.morphTo({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.644, y2: 0.336 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln245.morphTo({ mode: "scaled", x1: 0.644, y1: 0.336, x2: 0.65, y2: 0.346 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln246.morphTo({ mode: "scaled", x1: 0.65, y1: 0.346, x2: 0.639, y2: 0.346 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln247.morphTo({ mode: "scaled", x1: 0.639, y1: 0.346, x2: 0.633, y2: 0.356 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln248.morphTo({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.639, y2: 0.365 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln249.morphTo({ mode: "scaled", x1: 0.639, y1: 0.365, x2: 0.65, y2: 0.365 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln250.morphTo({ mode: "scaled", x1: 0.65, y1: 0.365, x2: 0.644, y2: 0.375 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln251.morphTo({ mode: "scaled", x1: 0.644, y1: 0.375, x2: 0.65, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln252.morphTo({ mode: "scaled", x1: 0.65, y1: 0.385, x2: 0.639, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln253.morphTo({ mode: "scaled", x1: 0.639, y1: 0.385, x2: 0.633, y2: 0.394 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln254.morphTo({ mode: "scaled", x1: 0.633, y1: 0.394, x2: 0.628, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln255.morphTo({ mode: "scaled", x1: 0.628, y1: 0.385, x2: 0.617, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln256.morphTo({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.611, y2: 0.394 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln257.morphTo({ mode: "scaled", x1: 0.611, y1: 0.394, x2: 0.617, y2: 0.404 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln258.morphTo({ mode: "scaled", x1: 0.617, y1: 0.404, x2: 0.606, y2: 0.404 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln259.morphTo({ mode: "scaled", x1: 0.606, y1: 0.404, x2: 0.6, y2: 0.413 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln260.morphTo({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.606, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln261.morphTo({ mode: "scaled", x1: 0.606, y1: 0.423, x2: 0.617, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln262.morphTo({ mode: "scaled", x1: 0.617, y1: 0.423, x2: 0.611, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln263.morphTo({ mode: "scaled", x1: 0.611, y1: 0.433, x2: 0.617, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln264.morphTo({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.628, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln265.morphTo({ mode: "scaled", x1: 0.628, y1: 0.442, x2: 0.633, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln266.morphTo({ mode: "scaled", x1: 0.633, y1: 0.433, x2: 0.639, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln267.morphTo({ mode: "scaled", x1: 0.639, y1: 0.442, x2: 0.65, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln268.morphTo({ mode: "scaled", x1: 0.65, y1: 0.442, x2: 0.644, y2: 0.452 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln269.morphTo({ mode: "scaled", x1: 0.644, y1: 0.452, x2: 0.65, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln270.morphTo({ mode: "scaled", x1: 0.65, y1: 0.462, x2: 0.639, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln271.morphTo({ mode: "scaled", x1: 0.639, y1: 0.462, x2: 0.633, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln272.morphTo({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.639, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln273.morphTo({ mode: "scaled", x1: 0.639, y1: 0.481, x2: 0.65, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln274.morphTo({ mode: "scaled", x1: 0.65, y1: 0.481, x2: 0.644, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln275.morphTo({ mode: "scaled", x1: 0.644, y1: 0.49, x2: 0.65, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln276.morphTo({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.661, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln277.morphTo({ mode: "scaled", x1: 0.661, y1: 0.5, x2: 0.667, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln278.morphTo({ mode: "scaled", x1: 0.667, y1: 0.49, x2: 0.672, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln279.morphTo({ mode: "scaled", x1: 0.672, y1: 0.5, x2: 0.683, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln280.morphTo({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.689, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln281.morphTo({ mode: "scaled", x1: 0.689, y1: 0.49, x2: 0.683, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln282.morphTo({ mode: "scaled", x1: 0.683, y1: 0.481, x2: 0.694, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln283.morphTo({ mode: "scaled", x1: 0.694, y1: 0.481, x2: 0.7, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln284.morphTo({ mode: "scaled", x1: 0.7, y1: 0.471, x2: 0.706, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln285.morphTo({ mode: "scaled", x1: 0.706, y1: 0.481, x2: 0.717, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln286.morphTo({ mode: "scaled", x1: 0.717, y1: 0.481, x2: 0.711, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln287.morphTo({ mode: "scaled", x1: 0.711, y1: 0.49, x2: 0.717, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln288.morphTo({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.728, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln289.morphTo({ mode: "scaled", x1: 0.728, y1: 0.5, x2: 0.733, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln290.morphTo({ mode: "scaled", x1: 0.733, y1: 0.49, x2: 0.739, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln291.morphTo({ mode: "scaled", x1: 0.739, y1: 0.5, x2: 0.75, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln292.morphTo({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.756, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln293.morphTo({ mode: "scaled", x1: 0.756, y1: 0.49, x2: 0.75, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln294.morphTo({ mode: "scaled", x1: 0.75, y1: 0.481, x2: 0.761, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln295.morphTo({ mode: "scaled", x1: 0.761, y1: 0.481, x2: 0.767, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln296.morphTo({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.761, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln297.morphTo({ mode: "scaled", x1: 0.761, y1: 0.462, x2: 0.75, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln298.morphTo({ mode: "scaled", x1: 0.75, y1: 0.462, x2: 0.756, y2: 0.452 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln299.morphTo({ mode: "scaled", x1: 0.756, y1: 0.452, x2: 0.75, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln300.morphTo({ mode: "scaled", x1: 0.75, y1: 0.442, x2: 0.761, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln301.morphTo({ mode: "scaled", x1: 0.761, y1: 0.442, x2: 0.767, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln302.morphTo({ mode: "scaled", x1: 0.767, y1: 0.433, x2: 0.772, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln303.morphTo({ mode: "scaled", x1: 0.772, y1: 0.442, x2: 0.783, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln304.morphTo({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.789, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln305.morphTo({ mode: "scaled", x1: 0.789, y1: 0.433, x2: 0.783, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln306.morphTo({ mode: "scaled", x1: 0.783, y1: 0.423, x2: 0.794, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln307.morphTo({ mode: "scaled", x1: 0.794, y1: 0.423, x2: 0.8, y2: 0.413 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln308.morphTo({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.806, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln309.morphTo({ mode: "scaled", x1: 0.806, y1: 0.423, x2: 0.817, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln310.morphTo({ mode: "scaled", x1: 0.817, y1: 0.423, x2: 0.811, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln311.morphTo({ mode: "scaled", x1: 0.811, y1: 0.433, x2: 0.817, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln312.morphTo({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.828, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln313.morphTo({ mode: "scaled", x1: 0.828, y1: 0.442, x2: 0.833, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln314.morphTo({ mode: "scaled", x1: 0.833, y1: 0.433, x2: 0.839, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln315.morphTo({ mode: "scaled", x1: 0.839, y1: 0.442, x2: 0.85, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln316.morphTo({ mode: "scaled", x1: 0.85, y1: 0.442, x2: 0.844, y2: 0.452 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln317.morphTo({ mode: "scaled", x1: 0.844, y1: 0.452, x2: 0.85, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln318.morphTo({ mode: "scaled", x1: 0.85, y1: 0.462, x2: 0.839, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln319.morphTo({ mode: "scaled", x1: 0.839, y1: 0.462, x2: 0.833, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln320.morphTo({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.839, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln321.morphTo({ mode: "scaled", x1: 0.839, y1: 0.481, x2: 0.85, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln322.morphTo({ mode: "scaled", x1: 0.85, y1: 0.481, x2: 0.844, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln323.morphTo({ mode: "scaled", x1: 0.844, y1: 0.49, x2: 0.85, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln324.morphTo({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.861, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln325.morphTo({ mode: "scaled", x1: 0.861, y1: 0.5, x2: 0.867, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln326.morphTo({ mode: "scaled", x1: 0.867, y1: 0.49, x2: 0.872, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln327.morphTo({ mode: "scaled", x1: 0.872, y1: 0.5, x2: 0.883, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln328.morphTo({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.889, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln329.morphTo({ mode: "scaled", x1: 0.889, y1: 0.49, x2: 0.883, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln330.morphTo({ mode: "scaled", x1: 0.883, y1: 0.481, x2: 0.894, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln331.morphTo({ mode: "scaled", x1: 0.894, y1: 0.481, x2: 0.9, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln332.morphTo({ mode: "scaled", x1: 0.9, y1: 0.471, x2: 0.906, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln333.morphTo({ mode: "scaled", x1: 0.906, y1: 0.481, x2: 0.917, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln334.morphTo({ mode: "scaled", x1: 0.917, y1: 0.481, x2: 0.911, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln335.morphTo({ mode: "scaled", x1: 0.911, y1: 0.49, x2: 0.917, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln336.morphTo({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.928, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln337.morphTo({ mode: "scaled", x1: 0.928, y1: 0.5, x2: 0.933, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln338.morphTo({ mode: "scaled", x1: 0.933, y1: 0.49, x2: 0.939, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln339.morphTo({ mode: "scaled", x1: 0.939, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "XaoS can generate a different\ncategory of fractals - called\nescape time fractals.",
  "cs": "XaoS je ale program\npro výpočet jiného typu fraktálů -\nznámych jako escape time fractals",
  "de": "XaoS kann Fraktale erzeugen,\ndie einer anderen Kategorie angehören\nund Fliehzeit-Fraktale genannt werden.",
  "es": "XaoS puede generar una categoría\ndistinta de fractales, llamada \n\"Fractales fuera de tiempo\" (Escape\n Time Fractals).",
  "fr": "XaoS peut générer une catégorie\ndifférente de fractales - appelées ici\nfractales à temps de fuite.",
  "hu": "A XaoS programmal más típusú\nfraktálok gyárthatók:\naz ún. szökési sebességen\nalapuló fraktálok.",
  "it": "XaoS può generare una diversa\ncategoria di frattali, chiamati\nfrattali con tempo di fuga.",
  "pt": "O XaoS pode gerar uma categoria\ndiferente de fractais - chamados\nfractais escape time.",
  "ro": "XaoS poate genera o alta\ncategorie de fractali - numiti\nfractali escape time.",
  "ru": "XaoS может генерировать другую\nкатегорию фракталов - так\nназываемые фракталы побега времени.",
  "ar": "يمكن لـ XaoS توليد فئة مختلفة\nمن الفركتلات - تُسمى\nفركتلات زمن الهروب.",
  "bn": "XaoS ভিন্ন ধরনের ফ্র্যাক্টাল তৈরি করে -\nযাদের বলা হয় এস্কেপ-টাইম ফ্র্যাক্টাল।",
  "he": "XaoS יכולה ליצור קטגוריה אחרת\nשל פרקטלים - הנקראים\nפרקטלי זמן-בריחה.",
  "hi": "XaoS एक अलग श्रेणी के फ्रैक्टल\nबना सकता है - जिन्हें\nएस्केप टाइम फ्रैक्टल कहते हैं।",
  "hy": "XaoS-ը կարող է ստեղծել մեկ այլ\nտեսակի ֆրակտալներ՝ փախուստի\nժամանակի ֆրակտալներ։",
  "id": "XaoS dapat membuat kategori fraktal lain\nyang disebut fraktal waktu lolos\n(escape time fractals).",
  "is": "XaoS getur búið til annan flokk\nfraktala – svokallaða\nflóttatímafraktala.",
  "ja": "XaoSはこれとは別の種類、\n「脱出時間フラクタル」と呼ばれる\nフラクタルを生成できます。",
  "ko": "XaoS는 다른 종류의 프랙탈,\n즉 탈출 시간 프랙탈을\n생성할 수 있습니다.",
  "nl": "XaoS genereert een andere categorie:\nzogenoemde ontsnappingstijdfractals.",
  "pl": "XaoS potrafi generować inną kategorię\nfraktali — tak zwane fraktale\nczasu ucieczki.",
  "sk": "XaoS dokáže generovať inú kategóriu\nfraktálov – takzvané fraktály\ns únikovým časom.",
  "sr": "XaoS ствара другу категорију\nфрактала – такозване фрактале\nвремена бекства.",
  "sv": "XaoS kan skapa en annan kategori\nav fraktaler – så kallade\nflykttidsfraktaler.",
  "tr": "XaoS farklı bir fraktal kategorisi\nüretebilir: kaçış zamanlı fraktallar.",
  "uk": "XaoS уміє створювати іншу категорію\nфракталів — так звані фрактали\nчасу втечі.",
  "vi": "XaoS có thể tạo một loại phân hình\nkhác - gọi là phân hình\nthời gian thoát.",
  "zh": "XaoS 可以生成另一类分形——\n称为逃逸时间分形。",
  "zh-TW": "XaoS 也能產生另一類碎形，\n稱為「逃逸時間碎形」。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "The method to generate them\nis somewhat different, but is also\nbased on using iteration.",
  "cs": "Metoda jejich generování\nje trohu odlišná, ale také založena\nna iterování",
  "de": "Die Methode diese zu erzeugen,\nunterscheidet sich von der im\nvorhergehenden Kapitel erläuterten,\nbasiert aber auch auf der Iteration\n(Wiederholung).",
  "es": "El método para generarlos es un\npoco diferente, pero también está\nbasado en el uso de la iteración.",
  "fr": "La méthode utilisée pour les\nengendrer est quelque peu différente,\nmais elle repose aussi sur un\nmécanisme d'itérations.",
  "hu": "Kicsit másképpen hozhatók\nlétre, de az eljárás lényege\nitt is az iteráció.",
  "it": "Il metodo per ottenerli è\nin qualche modo diverso, ma è basato\nanche sull'utilizzo di iterazioni.",
  "pt": "O método que os gera\né um tanto diferente, mas também é\nbaseado no uso de iterações.",
  "ro": "Metoda pentru generarea acestora\neste un pic diferita, dar se bazeaza\ntot pe iteratie.",
  "ru": "Метод их генерации несколько\nотличается, но также основан на\nиспользовании итерации.",
  "ar": "طريقة توليدها مختلفة إلى حد ما،\nلكنها تعتمد أيضاً على\nاستخدام التكرار.",
  "bn": "এগুলো তৈরির পদ্ধতি কিছুটা আলাদা,\nতবে এটিও পুনরাবৃত্তির ওপরই\nনির্ভরশীল।",
  "he": "השיטה ליצירתם שונה במקצת,\nאך גם היא מבוססת\nעל שימוש באיטרציות.",
  "hi": "इन्हें बनाने की विधि थोड़ी अलग है,\nपरंतु यह भी पुनरावृत्ति के\nउपयोग पर आधारित है।",
  "hy": "Դրանց ստեղծման մեթոդը մի փոքր\nտարբերվում է, բայց նույնպես հիմնված\nէ իտերացիայի վրա։",
  "id": "Metode pembuatannya agak berbeda,\ntetapi tetap didasarkan pada iterasi.",
  "is": "Aðferðin við að búa þá til er nokkuð\nólík en byggir einnig á ítrun.",
  "ja": "生成方法は少し異なりますが、\nやはり反復処理に基づいています。",
  "ko": "생성 방식은 약간 다르지만,\n마찬가지로 반복에 기반합니다.",
  "nl": "De berekeningsmethode is iets anders,\nmaar steunt ook op iteratie.",
  "pl": "Metoda ich generowania jest nieco\ninna, ale również opiera się\nna iteracji.",
  "sk": "Metóda ich generovania je trochu\niná, ale tiež je založená na\niterácii.",
  "sr": "Метод за њихово прављење је мало\nдругачији, али се такође заснива\nна итерацији.",
  "sv": "Metoden för att skapa dem är något\nannorlunda, men bygger också på\niteration.",
  "tr": "Bunları üretme yöntemi biraz farklıdır,\nama o da iterasyon kullanmaya dayanır.",
  "uk": "Спосіб їх створення дещо інший,\nале він теж ґрунтується\nна ітераціях.",
  "vi": "Phương pháp tạo có hơi khác,\nnhưng vẫn dựa trên phép lặp.",
  "zh": "它们的生成方法有所不同，\n但同样基于迭代。",
  "zh-TW": "產生它們的方法有些不同，\n但同樣也是基於迭代運算。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "They treat the whole screen as\na complex plane",
  "cs": "Obrazovka je považována\nza rovinu komplexních čísel",
  "de": "Betrachten wir den ganzen\nBildschirm als eine komplexe Ebene.",
  "es": "Se toma la pantalla completa como\nel plano complejo",
  "fr": "On considère l'écran tout entier\ncomme un plan complexe.",
  "hu": "Képzeljük el a számítógép képernyőjét\núgy, mintha az a komplex számsík lenne!",
  "it": "Questi frattali considerano l'intero\nschermo come un piano complesso.",
  "pt": "Eles tratam a tela toda como\num plano complexo",
  "ro": "Ei considera tot ecranul ca\nun plan complex",
  "ru": "Они трактуют весь экран как\nкомплексную плоскость",
  "ar": "إنها تعامل الشاشة بأكملها\nكمستوى مركّب.",
  "bn": "এরা পুরো পর্দাটিকে একটি\nজটিল সমতল হিসেবে ধরে।",
  "he": "הם מתייחסים למסך כולו\nכאל המישור המרוכב.",
  "hi": "ये पूरी स्क्रीन को एक समिश्र\nतल मानते हैं।",
  "hy": "Ամբողջ էկրանը դիտարկվում է որպես\nկոմպլեքս հարթություն",
  "id": "Layar diperlakukan seluruhnya sebagai\nsebuah bidang kompleks.",
  "is": "Þeir líta á allan skjáinn sem\ntvinntölusléttu.",
  "ja": "画面全体を複素平面として\n扱います。",
  "ko": "화면 전체를 복소평면으로\n다룹니다.",
  "nl": "Ze behandelen het hele scherm als\neen complex vlak.",
  "pl": "Traktuje ona cały ekran jako\npłaszczyznę zespoloną.",
  "sk": "Celú obrazovku považujú za\nkomplexnú rovinu.",
  "sr": "Они читав екран посматрају као\nкомплексну раван.",
  "sv": "De betraktar hela skärmen som\nett komplext talplan.",
  "tr": "Tüm ekranı karmaşık bir düzlem\nolarak ele alırlar",
  "uk": "Вони розглядають увесь екран\nяк комплексну площину.",
  "vi": "Chúng xem toàn bộ màn hình\nnhư một mặt phẳng phức.",
  "zh": "它们把整个屏幕当作\n一个复平面。",
  "zh-TW": "它們將整個畫面視為\n一個複數平面。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "The real axis is placed horizontally",
  "cs": "Reálná osa je horizontálně",
  "de": "Die reelle Achse ist\nhorizontal orientiert.",
  "es": "El eje real es colocado horizontalmente",
  "fr": "L'axe réel est placé horizontalement",
  "hu": "A valós tengely (a szokásos\nszámegyenes) vízszintesen,",
  "it": "L'asse reale è posto orizzontalmente",
  "pt": "O eixo real se encontra horizontalmente",
  "ro": "Axa reala este plasata orizontal",
  "ru": "Реальная ось расположена горизонтально",
  "ar": "يوضع المحور الحقيقي أفقياً",
  "bn": "বাস্তব অক্ষটি আনুভূমিকভাবে থাকে",
  "he": "הציר הממשי מונח אופקית",
  "hi": "वास्तविक अक्ष क्षैतिज रूप से रखा है",
  "hy": "Իրական առանցքը հորիզոնական է,",
  "id": "Sumbu riil diletakkan secara horizontal",
  "is": "Raunásinn liggur lárétt",
  "ja": "横方向が実軸、",
  "ko": "실수축은 가로 방향에,",
  "nl": "De reële as loopt horizontaal",
  "pl": "Oś rzeczywista biegnie poziomo,",
  "sk": "Reálna os je umiestnená vodorovne",
  "sr": "Реална оса је постављена водоравно,",
  "sv": "Den reella axeln ligger horisontellt",
  "tr": "Reel eksen yatay olarak yerleştirilir",
  "uk": "Дійсна вісь розташована горизонтально,",
  "vi": "Trục thực nằm ngang",
  "zh": "实轴水平放置，",
  "zh-TW": "實軸水平放置，",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
const _ln340 = overlay.addLine({ mode: "complex", x1: "-3", y1: "0", x2: "-3", y2: "0", color: "#ff7070" });
await _ln340.morphTo({ mode: "complex", x1: "-3", y1: "0", x2: "2", y2: "0" }, { duration: 1.000, easing: ease.smoothInOut });
await sleep(1.000);
overlay.setSubtitle({
  "en": "and the imaginary is placed vertically",
  "cs": "a imaginární vertikálně",
  "de": "Die imaginäre Achse ist\nvertikal orientiert.",
  "es": "y el eje imaginario es colocado \nverticalmente.",
  "fr": "et l'axe imaginaire verticalement.",
  "hu": "a képzetes tengely függőlegesen\nhelyezkedik el.",
  "it": "e quello immaginario verticalmente.",
  "pt": "e o imaginário verticalmente",
  "ro": "si cea imaginara este plasata vertical",
  "ru": "а мнимая расположена вертикально",
  "ar": "والمحور التخيلي رأسياً.",
  "bn": "এবং কাল্পনিক অক্ষটি উল্লম্বভাবে থাকে।",
  "he": "והציר המדומה מונח אנכית.",
  "hi": "और काल्पनिक अक्ष ऊर्ध्वाधर रूप से।",
  "hy": "իսկ կեղծ առանցքը՝ ուղղահայաց",
  "id": "dan sumbu imajiner secara vertikal.",
  "is": "og þverásinn liggur lóðrétt.",
  "ja": "縦方向が虚軸です。",
  "ko": "허수축은 세로 방향에 놓입니다.",
  "nl": "en de imaginaire as verticaal.",
  "pl": "a urojona — pionowo.",
  "sk": "a imaginárna os zvislo.",
  "sr": "а имагинарна усправно.",
  "sv": "och den imaginära vertikalt.",
  "tr": "sanal eksen ise dikey olarak",
  "uk": "а уявна — вертикально.",
  "vi": "và trục ảo nằm dọc.",
  "zh": "虚轴垂直放置。",
  "zh-TW": "虛軸則垂直放置。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
const _ln341 = overlay.addLine({ mode: "complex", x1: "0", y1: "-2", x2: "0", y2: "-2", color: "#ff7070" });
await _ln341.morphTo({ mode: "complex", x1: "0", y1: "-2", x2: "0", y2: "2" }, { duration: 1.000, easing: ease.smoothInOut });
overlay.setSubtitle("", { pos: "bottom", align: "center", color: "#f5f7fc" });
await sleep(1.000);
overlay.display();
overlay.setSubtitle({
  "en": "Each point has its own orbit",
  "cs": "Každý bod má svůj orbit",
  "de": "Jeder Punkt hat sein eigenes Orbital,",
  "es": "Cada punto tiene su propia órbita.",
  "fr": "Chaque point a sa propre orbite",
  "hu": "Minden egyes ponthoz\negy-egy pálya tartozik.",
  "it": "Ogni punto possiede la sua orbita,",
  "pt": "Cada ponto tem sua p´ropria órbita",
  "ro": "Fiecare punct are propria orbita",
  "ru": "Каждая точка имеет свою орбиту.",
  "ar": "لكل نقطة مدارها الخاص.",
  "bn": "প্রতিটি বিন্দুর নিজস্ব কক্ষপথ আছে।",
  "he": "לכל נקודה יש מסלול משלה,",
  "hi": "प्रत्येक बिंदु की अपनी कक्षा होती है",
  "hy": "Յուրաքանչյուր կետ ունի իր ուղեծիրը",
  "id": "Setiap titik memiliki orbitnya sendiri.",
  "is": "Hver punktur á sína eigin braut.",
  "ja": "各点はそれぞれ自分の軌道を持ちます。",
  "ko": "각 점은 저마다의 궤도를 가집니다.",
  "nl": "Elk punt heeft zijn eigen baan.",
  "pl": "Każdy punkt ma własną orbitę,",
  "sk": "Každý bod má svoju vlastnú orbitu,",
  "sr": "Свака тачка има своју орбиту,",
  "sv": "Varje punkt har sin egen bana.",
  "tr": "Her noktanın kendi yörüngesi vardır",
  "uk": "Кожна точка має власну орбіту,",
  "vi": "Mỗi điểm có quỹ đạo riêng,",
  "zh": "每个点都有自己的轨道，",
  "zh-TW": "平面上的每個點\n都有自己的軌道。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "The trajectory of which is calculated\nusing the iterative function, f(z,c)\nwhere z is the previous position and c\nis the new position on the screen.",
  "cs": "Jehož trajektorie se vypočte\npomocí iterační funkce f(z,c),\nkde z je hodnota z předchozí iterace\na c je parametr (bod na obrazovce)",
  "de": "dessen Laufbahn durch die iterative\nFormel f(z,c) beschrieben wird, wobei\nz der Position im Orbital entspricht,\ndie der zu berechnenden voran geht,\nund c der Punkt ist, dem das Orbital\nangehört.",
  "es": "La trayectoria sobre la que se calcula\nutilizando la función iterativa, f(z,c)\ndonde z es la posición previa y c es \nla nueva posición en la pantalla.",
  "fr": "La trajectoire d'un point est calculée\nen itérant une certaine fonction f(z,c)\noù z représente la position précédente,\nz'=f(z,c) la nouvelle position, et où\nc est un paramètre (valeur donnée).",
  "hu": "Ezt a pályát az f(z,c) függvénnyel\nszámítjuk ki iteratív módon, ahol\nz a pálya előző pozícióját, c pedig\na következő pozíciót jelenti\nkomplex számban kifejezve a képernyő\nkoordináta-rendszerében.",
  "it": "la traiettoria della quale è calcolata\nusando la funzione iterativa f(z,c),\ndove z è la posizione precedente\ne c è la nuova posizione sullo schermo.",
  "pt": "A trajetória que é calculada\nutizando a função iterativa, f(z,c)\nonde z é a posição anterior e c\né a nova posição na tela.",
  "ro": "Traiectoria orbitei se calculeaza\nfolosind functia iterativa, f(z,c)\nunde z este pozitia anterioara si c\neste noua pozitie de pe ecran.",
  "ru": "Траектория которого рассчитывается\nс использованием итерационной функции,\nf(z,c), где z - предыдущая позиция, а c -\nновая позиция на экране.",
  "ar": "يُحسب مساره باستخدام الدالة\nالتكرارية f(z,c) حيث z هو الموضع\nالسابق و c هو الموضع الجديد على الشاشة.",
  "bn": "এর গতিপথ হিসাব করা হয় f(z,c) পুনরাবৃত্ত\nফাংশন দিয়ে, যেখানে z আগের অবস্থান\nএবং c পর্দায় নতুন অবস্থান।",
  "he": "שמסלולו מחושב בעזרת\nהפונקציה האיטרטיבית f(z,c),\nכאשר z הוא המיקום הקודם\nו-c הוא המיקום החדש על המסך.",
  "hi": "जिसका पथ पुनरावृत्त फलन f(z,c)\nसे गिना जाता है, जहाँ z पिछली\nस्थिति है और c स्क्रीन पर\nनई स्थिति है।",
  "hy": "Ուղեծրի հետագիծը հաշվվում է\nf(z,c) իտերացիոն ֆունկցիայով,\nորտեղ z-ը նախորդ դիրքն է,\nիսկ c-ն՝ էկրանի նոր դիրքը։",
  "id": "Lintasannya dihitung memakai fungsi\niteratif f(z,c), dengan z adalah posisi\nsebelumnya dan c posisi baru di layar.",
  "is": "Brautin er reiknuð með ítrunarfallinu\nf(z,c), þar sem z er fyrri staða og c\ner nýja staðan á skjánum.",
  "ja": "軌道は反復関数 f(z,c) で計算されます。\nzは前の位置、cは画面上の\n新しい位置（座標）です。",
  "ko": "궤도는 반복 함수 f(z,c)로 계산됩니다.\nz는 이전 위치이고, c는 화면 위의\n새로운 위치입니다.",
  "nl": "De baan wordt berekend met de iteratieve\nfunctie f(z,c), waarbij z de vorige\npositie is en c de nieuwe positie op\nhet scherm.",
  "pl": "której trajektorię oblicza się funkcją\niteracyjną f(z,c), gdzie z to poprzednia\npozycja, a c to nowa pozycja na ekranie.",
  "sk": "ktorej trajektória sa počíta pomocou\niteračnej funkcie f(z,c), kde z je\npredchádzajúca pozícia a c je nová\npozícia na obrazovke.",
  "sr": "чија се путања рачуна итеративном\nфункцијом f(z,c), где је z претходни\nположај, а c нови положај на екрану.",
  "sv": "Banans väg beräknas med den\niterativa funktionen f(z,c), där z\när föregående position och c är\nden nya positionen på skärmen.",
  "tr": "Yörüngenin izi f(z,c) iterasyon\nfonksiyonuyla hesaplanır; burada z\nönceki konum, c ise ekrandaki yeni\nkonumdur.",
  "uk": "траєкторію якої обчислює ітераційна\nфункція f(z,c), де z — попереднє\nположення, а c — нове положення\nна екрані.",
  "vi": "đường đi của nó được tính bằng\nhàm lặp f(z,c), trong đó z là\nvị trí trước và c là vị trí mới\ntrên màn hình.",
  "zh": "其轨迹通过迭代函数 f(z,c) 计算，\n其中 z 是上一次的位置，\nc 是屏幕上对应的新位置。",
  "zh-TW": "軌道軌跡是利用迭代函數 f(z,c)\n計算出來的，其中 z 是前一個位置，\nc 則是畫面上的新位置。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
await sleep(1.000);
overlay.setSubtitle({
  "en": "For example in the Mandelbrot\nset, the iterative function is z=z^2+c",
  "cs": "Například u Mandelbrotovy\nmnožiny iterační funkce je z = z^2 + c",
  "de": "Die iterative Funktion\nfür die Mandelbrotmenge lautet\nz=z^2+c.",
  "es": "Por ejemplo, en el conjunto Mandelbrot,\nla función iterativa es z=z^2+c",
  "fr": "Par exemple, dans l'ensemble de \nMandelbrot, la fonction itérative est \nf(z,c)=z^2+c.",
  "hu": "Például a Mandelbrot-halmaz esetében\naz iteratív függvény a z=z^2+c.",
  "it": "Nell'insieme di Mandelbrot, ad esempio,\nla funzione iterativa è z=z^2+c",
  "pt": "Por exemplo no conjunto Mandelbrot,\na função iterativa é z=z^2+c",
  "ro": "De exemplu pentru multimea Mandelbrot,\nfunctia iterativa este z=z^2+c",
  "ru": "Например, в множестве Мандельброта\nитерационная функция имеет вид z=z^2+c",
  "ar": "مثلاً في مجموعة Mandelbrot،\nالدالة التكرارية هي z=z^2+c",
  "bn": "যেমন Mandelbrot সেটে\nপুনরাবৃত্ত ফাংশনটি হলো z=z^2+c",
  "he": "לדוגמה, בקבוצת מנדלברוט,\nהפונקציה האיטרטיבית היא z=z^2+c",
  "hi": "उदाहरणार्थ मैंडलब्रॉट सेट में\nपुनरावृत्त फलन z=z^2+c है।",
  "hy": "Օրինակ՝ Mandelbrot-ի բազմության\nիտերացիոն ֆունկցիան է z=z^2+c",
  "id": "Misalnya pada himpunan Mandelbrot,\nfungsi iteratifnya adalah z=z^2+c",
  "is": "Í Mandelbrot-menginu er ítrunarfallið\ntil dæmis z=z^2+c.",
  "ja": "たとえばマンデルブロ集合では、\n反復関数は z=z^2+c です。",
  "ko": "예를 들어 만델브로트 집합에서\n반복 함수는 z=z^2+c입니다.",
  "nl": "Bij de Mandelbrot-verzameling is de\niteratieve functie bijvoorbeeld z=z^2+c",
  "pl": "Na przykład w zbiorze Mandelbrota\nfunkcją iteracyjną jest z=z^2+c",
  "sk": "Napríklad v Mandelbrotovej množine\nje iteračná funkcia z=z^2+c.",
  "sr": "На пример, у Манделбротовом скупу\nитеративна функција је z=z^2+c.",
  "sv": "I Mandelbrotmängden är till exempel\nden iterativa funktionen z=z^2+c.",
  "tr": "Örneğin Mandelbrot kümesinde\niterasyon fonksiyonu z=z^2+c'dir",
  "uk": "Наприклад, для множини Мандельброта\nітераційною функцією є z=z^2+c",
  "vi": "Ví dụ trong tập Mandelbrot,\nhàm lặp là z=z^2+c",
  "zh": "例如在 Mandelbrot 集中，\n迭代函数是 z=z^2+c。",
  "zh-TW": "例如在曼德布洛特集合中，\n迭代函數就是 z=z^2+c。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "In case we want to examine\npoint 0 - 0.6i",
  "cs": "například pokud se budeme\nzajímat o bod 0 - 0.6i",
  "de": "Um das Orbital, das dem Punkt\n0 - 0.6i angehört, zu untersuchen,",
  "es": "En caso de que queramos examinar\nel punto 0 - 0.6i,",
  "fr": "Supposons par exemple qu'on\nexamine le point complexe 0 - 0.6i",
  "hu": "Képzeljük el, hogy a 0-0.6i\nkomplex számhoz tartozó pályát\nakarjuk bejárni!",
  "it": "Nel caso volessimo esaminare\nil punto 0 - 0.6i,",
  "pt": "No caso de querermos examinar\no ponto 0 - 0.6i",
  "ro": "In cazul in care dorim sa studiem\npunctul 0 - 0.6i",
  "ru": "В случае если мы хотим\nпроверить точку 0 - 0,6i",
  "ar": "إذا أردنا فحص\nالنقطة 0 - 0.6i",
  "bn": "যদি আমরা 0 - 0.6i বিন্দুটি\nপরীক্ষা করতে চাই",
  "he": "אם נרצה לבחון את הנקודה\n0 - 0.6i",
  "hi": "यदि हम बिंदु 0 - 0.6i की\nजाँच करना चाहें",
  "hy": "Եթե ուզում ենք ուսումնասիրել\n0 - 0.6i կետը,",
  "id": "Jika kita ingin memeriksa titik\n0 - 0.6i,",
  "is": "Ef við viljum skoða\npunktinn 0 - 0.6i",
  "ja": "点 0 - 0.6i を調べたい場合、",
  "ko": "점 0 - 0.6i를 살펴보고 싶다면,",
  "nl": "Als we het punt 0 - 0.6i\nwillen onderzoeken,",
  "pl": "Jeśli chcemy zbadać punkt 0 - 0.6i,",
  "sk": "Ak chceme preskúmať\nbod 0 - 0.6i,",
  "sr": "Ако желимо да испитамо\nтачку 0 - 0.6i,",
  "sv": "Om vi vill undersöka\npunkten 0 - 0.6i",
  "tr": "0 - 0.6i noktasını incelemek\nistediğimizi varsayalım",
  "uk": "Якщо хочемо дослідити точку 0 - 0.6i,",
  "vi": "Giả sử ta muốn khảo sát\nđiểm 0 - 0.6i",
  "zh": "假设我们想考察\n点 0 - 0.6i，",
  "zh-TW": "假設我們想檢視\n點 0 - 0.6i，",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "We assign this parameter to c",
  "cs": "použijeme ho jako hodnotu pro\nparametr c",
  "de": "müssen wir diese komplexe Zahl c\nzuweisen.",
  "es": "asignamos este parámetro a c",
  "fr": "On assigne alors cette valeur au\nparamètre c",
  "hu": "Ezt a számot először c-be tesszük.",
  "it": "assegniamo il valore stesso a c.",
  "pt": "Nós atribuímos o parâmetro para c",
  "ro": "Atribuim acest parametru la c",
  "ru": "Мы назначаем этот параметр для с",
  "ar": "نُسند هذا المعامل إلى c.",
  "bn": "তাহলে আমরা এই মানটি c-তে বসাই।",
  "he": "נציב את הפרמטר הזה ב-c.",
  "hi": "तो हम इस पैरामीटर को c मान देते हैं।",
  "hy": "այս պարամետրը վերագրում ենք c-ին",
  "id": "kita berikan nilai ini ke parameter c.",
  "is": "gefum við c þetta gildi.",
  "ja": "この値をパラメータ c に代入します。",
  "ko": "이 매개변수를 c에 대입합니다.",
  "nl": "kennen we deze parameter toe aan c.",
  "pl": "przypisujemy tę wartość do c.",
  "sk": "priradíme tento parameter do c.",
  "sr": "додељујемо овај параметар за c.",
  "sv": "tilldelar vi denna parameter till c.",
  "tr": "Bu parametreyi c'ye atarız",
  "uk": "присвоюємо це значення параметру c.",
  "vi": "Ta gán tham số này cho c.",
  "zh": "我们把这个参数赋给 c。",
  "zh-TW": "就把這個參數指定給 c。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
const _ln342 = overlay.addLine({ mode: "complex", x1: "-0.03", y1: "-0.63", x2: "0.03", y2: "-0.57", color: "#f5f7fc" });
const _ln343 = overlay.addLine({ mode: "complex", x1: "0.03", y1: "-0.63", x2: "-0.03", y2: "-0.57", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "Iteration of the orbit\nstarts at z=0+0i",
  "cs": "Orbit vždy začíná na pozici\nz = 0 + 0i",
  "de": "Das Orbital beginnt bei\nz = 0 + 0.6i",
  "es": "la iteración de la órbita comienza\nen z= 0 + 0i",
  "fr": "Le calcul itératif de l'orbite\ndémarre par convention à z=0+0i",
  "hu": "A függvény első iteráltja a\nz=0+0i komplex szám:\na pálya az origóból indul.",
  "it": "L'iterazione dell'orbita\ninizia a z=0+0i,",
  "pt": "Iteração da órbita\ncomeça em z=0+0i",
  "ro": "Iteratia orbitei incepe\nla z=0+0i",
  "ru": "Итерация орбиты\nначинается с z=0+0i",
  "ar": "يبدأ تكرار المدار\nعند z=0+0i",
  "bn": "কক্ষপথের পুনরাবৃত্তি শুরু হয়\nz=0+0i থেকে।",
  "he": "איטרציית המסלול\nמתחילה ב-z=0+0i",
  "hi": "कक्षा की पुनरावृत्ति\nz=0+0i से शुरू होती है।",
  "hy": "Ուղեծրի իտերացիան սկսվում է\nz=0+0i-ից",
  "id": "Iterasi orbit dimulai dari z=0+0i.",
  "is": "Ítrun brautarinnar\nhefst í z=0+0i.",
  "ja": "軌道の反復は\nz=0+0i から始めます。",
  "ko": "궤도의 반복은 z=0+0i에서\n시작합니다.",
  "nl": "De iteratie van de baan\nbegint bij z=0+0i.",
  "pl": "Iteracja orbity zaczyna się\nod z=0+0i.",
  "sk": "Iterácia orbity sa začína\nv bode z=0+0i.",
  "sr": "Итерација орбите почиње\nу z=0+0i.",
  "sv": "Iterationen av banan\nbörjar vid z=0+0i.",
  "tr": "Yörüngenin iterasyonu z=0+0i\nnoktasından başlar",
  "uk": "Ітерація орбіти починається\nз z=0+0i.",
  "vi": "Phép lặp quỹ đạo bắt đầu\ntại z=0+0i",
  "zh": "轨道迭代从 z=0+0i 开始。",
  "zh-TW": "軌道的迭代從\nz=0+0i 開始。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "Then we repeatedly calculate\nthe iterative function, and we\nrepeatedly get a new z value for\nthe next iteration.",
  "cs": "potom budeme opakovaně\npočítat iterační funkci a pokaždé\nzískáme novou hodnotu z pro další\niteraci",
  "de": "Wir werten die iterative Funktion\nwiederholt aus, und erhalten bei jeder\nAuswertung einen neuen Punkt im\nOrbital, den wir sogleich für die\nnächste Auswertung verwenden.",
  "es": "Luego, repetidamente calculamos la \nfunción iterativa, y repetidamente \nobtenemos un nuevo valor para z para la\nsiguiente iteración.",
  "fr": "On calcule ensuite de façon\nrépétitive la fonction f(z,c), en \nremplaçant z par z=f(z,c) à chaque\nnouvelle itération.",
  "hu": "Ezután ismételten kiszámítjuk az\niterációt, minden egyes lépésben\nújabb z számokat kapva.",
  "it": "quindi calcoliamo ripetutamente\nla funzione iterativa, ottenendo ad ogni \npassaggio un nuovo valore z da\nutilizzare nell'iterazione successiva.",
  "pt": "Então repetidamente nós calculamos\na função iterativa e \nrepetidamente obtemos um novo valor\nz para a próxima iteração.",
  "ro": "Apoi calculam in mod repetat\nfunctia iterativa, si obtinem in mod\nrepetat o noua valoare z pentru\niteratia urmatoare.",
  "ru": "Затем мы многократно вычисляем\nитеративную функцию и повторно\nполучаем новое значение z для\nследующей итерации.",
  "ar": "ثم نحسب الدالة التكرارية مراراً،\nونحصل في كل مرة على قيمة z جديدة\nللتكرار التالي.",
  "bn": "এরপর আমরা বারবার ফাংশনটি হিসাব করি,\nএবং পরের পুনরাবৃত্তির জন্য প্রতিবার\nএকটি নতুন z মান পাই।",
  "he": "לאחר מכן מחשבים שוב ושוב\nאת הפונקציה האיטרטיבית, ומקבלים\nבכל פעם ערך z חדש\nלאיטרציה הבאה.",
  "hi": "फिर हम बार-बार पुनरावृत्त फलन\nकी गणना करते हैं और अगली\nपुनरावृत्ति के लिए नया z मान\nप्राप्त करते हैं।",
  "hy": "Այնուհետև բազմիցս հաշվում ենք\nիտերացիոն ֆունկցիան և ստանում\nնոր z արժեք հաջորդ քայլի համար։",
  "id": "Lalu kita hitung fungsi iteratifnya\nberulang kali untuk mendapat nilai z\nbaru bagi iterasi berikutnya.",
  "is": "Síðan reiknum við ítrunarfallið ítrekað\nog fáum nýtt z-gildi fyrir næstu\nítrun.",
  "ja": "あとは反復関数を繰り返し計算し、\n次の反復のための新しい z の値を\n次々と求めていきます。",
  "ko": "그런 다음 반복 함수를 계속 계산하며,\n다음 반복에 쓸 새로운 z 값을\n거듭 얻어냅니다.",
  "nl": "Dan berekenen we herhaaldelijk de\niteratieve functie en krijgen telkens\neen nieuwe waarde voor z.",
  "pl": "Potem wielokrotnie obliczamy funkcję\niteracyjną, otrzymując kolejne\nwartości z do następnej iteracji.",
  "sk": "Potom opakovane počítame iteračnú\nfunkciu a opakovane získavame novú\nhodnotu z pre ďalšiu iteráciu.",
  "sr": "Затим изнова рачунамо итеративну\nфункцију и сваки пут добијамо нову\nвредност z за следећу итерацију.",
  "sv": "Sedan beräknar vi upprepade gånger\nden iterativa funktionen och får ett\nnytt z-värde för nästa iteration.",
  "tr": "Sonra iterasyon fonksiyonunu tekrar\ntekrar hesaplar ve bir sonraki adım\niçin yeni bir z değeri elde ederiz.",
  "uk": "Потім ми багато разів обчислюємо\nітераційну функцію й отримуємо нове\nзначення z для наступної ітерації.",
  "vi": "Rồi ta liên tục tính hàm lặp\nvà nhận được giá trị z mới cho\nlần lặp tiếp theo.",
  "zh": "然后我们不断计算迭代函数，\n每次都得到一个新的 z 值\n用于下一次迭代。",
  "zh-TW": "接著我們重複計算迭代函數，\n不斷得到新的 z 值\n供下一次迭代使用。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
const _ln344 = overlay.addLine({ mode: "complex", x1: "0.000", y1: "-0.600", x2: "0.000", y2: "-1.200", color: "#f5f7fc" });
overlay.setSubtitle("z=z^2+c\nz=0,  c=0-0.6i\nz=(0+0i)^2-0.6i=-0.6i", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
await sleep(2.000);
const _ln345 = overlay.addLine({ mode: "complex", x1: "0.000", y1: "-1.200", x2: "-0.360", y2: "-1.200", color: "#f5f7fc" });
overlay.setSubtitle("z=z^2+c\nz=0-0.6i,  c=0-0.6i\nz=(0-0.6i)^2-0.6i=-0.36-0.6i", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
await sleep(1.000);
const _ln346 = overlay.addLine({ mode: "complex", x1: "-0.360", y1: "-1.200", x2: "-0.230", y2: "-0.768", color: "#f5f7fc" });
overlay.setSubtitle("z=z^2+c\nz=-0.36-0.6i,  c=0-0.6i\nz=(-0.36-0.6i)^2-0.6i=-0.23-0.16i", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
await sleep(1.000);
const _ln347 = overlay.addLine({ mode: "complex", x1: "-0.230", y1: "-0.768", x2: "0.025", y2: "-1.123", color: "#f5f7fc" });
overlay.setSubtitle({
  "en": "We define the point that belongs to the\nset, in case the orbit stays finite.",
  "cs": "Pokud orbit zůstane v konečných\nhodnotách, bod patří do množiny.",
  "de": "Der Punkt gehört der Mandelbrotmenge an,\nfalls das Orbital in der\nEndlichkeit bleibt.",
  "es": "Revisamos si el punto que pertenece al\nconjunto, es decir, si la órbita \npermanece finita.",
  "fr": "Par définition, un point c\nest dans l'esnemble de Mandelbrot si\nl'orbite du point z reste à distance\nfinie.",
  "hu": "Ha a pálya véges területen belül\nmarad, a c számot bevesszük a halmazba,\nellenkező esetben nem.\nEz a Mandelbrot-halmaz definíciója.",
  "it": "Delimitiamo il punto appartenente\nall'insieme, nel caso in cui l'orbita\nrisulti finita.",
  "pt": "Nós definimos o ponto que pertence ao \nconjunto, se a \nórbita permanecer finita.",
  "ro": "Definim punctul care apartine multimii,\nin cazul in care orbita ramane finita.",
  "ru": "Мы определяем точку, которая принадлежит\nмножеству, в случае, если орбита остаётся конечной.",
  "ar": "نُعرِّف النقطة بأنها تنتمي للمجموعة\nإذا بقي المدار محدوداً.",
  "bn": "কক্ষপথটি সসীম থাকলে বিন্দুটিকে\nসেটের অন্তর্ভুক্ত বলা হয়।",
  "he": "אנו מגדירים שנקודה שייכת לקבוצה\nאם המסלול שלה נשאר סופי.",
  "hi": "यदि कक्षा परिमित रहे तो हम बिंदु\nको सेट का सदस्य मानते हैं।",
  "hy": "Կետը պատկանում է բազմությանը,\nեթե ուղեծիրը մնում է վերջավոր։",
  "id": "Suatu titik termasuk dalam himpunan\njika orbitnya tetap terbatas.",
  "is": "Við skilgreinum að punktur tilheyri\nmenginu ef brautin helst endanleg.",
  "ja": "軌道が有限の範囲にとどまる点を、\n集合に属する点と定義します。",
  "ko": "궤도가 유한하게 유지되는 점을\n집합에 속하는 점으로 정의합니다.",
  "nl": "Een punt hoort bij de verzameling\nals de baan eindig blijft.",
  "pl": "Punkt należy do zbioru wtedy,\ngdy jego orbita pozostaje ograniczona.",
  "sk": "Bod definujeme ako súčasť množiny,\nak jeho orbita zostáva konečná.",
  "sr": "Кажемо да тачка припада скупу\nако орбита остаје коначна.",
  "sv": "Vi definierar att punkten tillhör\nmängden om banan förblir ändlig.",
  "tr": "Yörünge sonlu kalırsa noktanın\nkümeye ait olduğunu tanımlarız.",
  "uk": "Точка належить множині, якщо її\nорбіта залишається обмеженою.",
  "vi": "Ta định nghĩa điểm thuộc tập hợp\nnếu quỹ đạo của nó luôn hữu hạn.",
  "zh": "如果轨道始终保持有限，\n我们就定义该点属于集合。",
  "zh-TW": "如果軌道保持在有限範圍內，\n我們就定義該點屬於這個集合。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
await sleep(0.100);
const _ln348 = overlay.addLine({ mode: "complex", x1: "0.025", y1: "-1.123", x2: "-0.272", y2: "-1.226", color: "#f5f7fc" });
await sleep(0.100);
const _ln349 = overlay.addLine({ mode: "complex", x1: "-0.272", y1: "-1.226", x2: "-0.318", y2: "-0.859", color: "#f5f7fc" });
await sleep(0.100);
const _ln350 = overlay.addLine({ mode: "complex", x1: "-0.318", y1: "-0.859", x2: "0.034", y2: "-1.036", color: "#f5f7fc" });
await sleep(0.100);
const _ln351 = overlay.addLine({ mode: "complex", x1: "0.034", y1: "-1.036", x2: "-0.189", y2: "-1.230", color: "#f5f7fc" });
await sleep(0.100);
const _ln352 = overlay.addLine({ mode: "complex", x1: "-0.189", y1: "-1.230", x2: "-0.361", y2: "-0.963", color: "#f5f7fc" });
await sleep(0.100);
const _ln353 = overlay.addLine({ mode: "complex", x1: "-0.361", y1: "-0.963", x2: "-0.001", y2: "-0.938", color: "#f5f7fc" });
await sleep(0.100);
const _ln354 = overlay.addLine({ mode: "complex", x1: "-0.001", y1: "-0.938", x2: "-0.115", y2: "-1.199", color: "#f5f7fc" });
await sleep(0.100);
const _ln355 = overlay.addLine({ mode: "complex", x1: "-0.115", y1: "-1.199", x2: "-0.346", y2: "-1.063", color: "#f5f7fc" });
await sleep(0.100);
const _ln356 = overlay.addLine({ mode: "complex", x1: "-0.346", y1: "-1.063", x2: "-0.095", y2: "-0.880", color: "#f5f7fc" });
await sleep(0.100);
const _ln357 = overlay.addLine({ mode: "complex", x1: "-0.095", y1: "-0.880", x2: "-0.069", y2: "-1.147", color: "#f5f7fc" });
await sleep(0.100);
const _ln358 = overlay.addLine({ mode: "complex", x1: "-0.069", y1: "-1.147", x2: "-0.294", y2: "-1.124", color: "#f5f7fc" });
await sleep(0.100);
const _ln359 = overlay.addLine({ mode: "complex", x1: "-0.294", y1: "-1.124", x2: "-0.188", y2: "-0.891", color: "#f5f7fc" });
await sleep(0.100);
const _ln360 = overlay.addLine({ mode: "complex", x1: "-0.188", y1: "-0.891", x2: "-0.050", y2: "-1.090", color: "#f5f7fc" });
await sleep(0.100);
const _ln361 = overlay.addLine({ mode: "complex", x1: "-0.050", y1: "-1.090", x2: "-0.238", y2: "-1.151", color: "#f5f7fc" });
await sleep(0.100);
const _ln362 = overlay.addLine({ mode: "complex", x1: "-0.238", y1: "-1.151", x2: "-0.247", y2: "-0.937", color: "#f5f7fc" });
await sleep(0.100);
const _ln363 = overlay.addLine({ mode: "complex", x1: "-0.247", y1: "-0.937", x2: "-0.053", y2: "-1.033", color: "#f5f7fc" });
await sleep(0.100);
const _ln364 = overlay.addLine({ mode: "complex", x1: "-0.053", y1: "-1.033", x2: "-0.185", y2: "-1.154", color: "#f5f7fc" });
await sleep(0.100);
const _ln365 = overlay.addLine({ mode: "complex", x1: "-0.185", y1: "-1.154", x2: "-0.273", y2: "-0.995", color: "#f5f7fc" });
await sleep(0.100);
const _ln366 = overlay.addLine({ mode: "complex", x1: "-0.273", y1: "-0.995", x2: "-0.082", y2: "-0.984", color: "#f5f7fc" });
await sleep(0.100);
const _ln367 = overlay.addLine({ mode: "complex", x1: "-0.082", y1: "-0.984", x2: "-0.141", y2: "-1.137", color: "#f5f7fc" });
await sleep(0.100);
const _ln368 = overlay.addLine({ mode: "complex", x1: "-0.141", y1: "-1.137", x2: "-0.269", y2: "-1.049", color: "#f5f7fc" });
await sleep(0.100);
const _ln369 = overlay.addLine({ mode: "complex", x1: "-0.269", y1: "-1.049", x2: "-0.129", y2: "-0.959", color: "#f5f7fc" });
await sleep(0.100);
const _ln370 = overlay.addLine({ mode: "complex", x1: "-0.129", y1: "-0.959", x2: "-0.112", y2: "-1.108", color: "#f5f7fc" });
await sleep(0.100);
const _ln371 = overlay.addLine({ mode: "complex", x1: "-0.112", y1: "-1.108", x2: "-0.245", y2: "-1.086", color: "#f5f7fc" });
await sleep(0.100);
const _ln372 = overlay.addLine({ mode: "complex", x1: "-0.245", y1: "-1.086", x2: "-0.176", y2: "-0.962", color: "#f5f7fc" });
await sleep(0.100);
const _ln373 = overlay.addLine({ mode: "complex", x1: "-0.176", y1: "-0.962", x2: "-0.100", y2: "-1.072", color: "#f5f7fc" });
await sleep(0.100);
const _ln374 = overlay.addLine({ mode: "complex", x1: "-0.100", y1: "-1.072", x2: "-0.213", y2: "-1.106", color: "#f5f7fc" });
await sleep(0.100);
const _ln375 = overlay.addLine({ mode: "complex", x1: "-0.213", y1: "-1.106", x2: "-0.210", y2: "-0.984", color: "#f5f7fc" });
await sleep(0.100);
const _ln376 = overlay.addLine({ mode: "complex", x1: "-0.210", y1: "-0.984", x2: "-0.103", y2: "-1.038", color: "#f5f7fc" });
await sleep(0.100);
const _ln377 = overlay.addLine({ mode: "complex", x1: "-0.103", y1: "-1.038", x2: "-0.181", y2: "-1.109", color: "#f5f7fc" });
await sleep(0.100);
const _ln378 = overlay.addLine({ mode: "complex", x1: "-0.181", y1: "-1.109", x2: "-0.226", y2: "-1.015", color: "#f5f7fc" });
await sleep(0.100);
const _ln379 = overlay.addLine({ mode: "complex", x1: "-0.226", y1: "-1.015", x2: "-0.121", y2: "-1.012", color: "#f5f7fc" });
await sleep(0.100);
const _ln380 = overlay.addLine({ mode: "complex", x1: "-0.121", y1: "-1.012", x2: "-0.155", y2: "-1.100", color: "#f5f7fc" });
await sleep(0.100);
const _ln381 = overlay.addLine({ mode: "complex", x1: "-0.155", y1: "-1.100", x2: "-0.226", y2: "-1.045", color: "#f5f7fc" });
await sleep(0.100);
const _ln382 = overlay.addLine({ mode: "complex", x1: "-0.226", y1: "-1.045", x2: "-0.147", y2: "-0.999", color: "#f5f7fc" });
await sleep(0.100);
const _ln383 = overlay.addLine({ mode: "complex", x1: "-0.147", y1: "-0.999", x2: "-0.137", y2: "-1.083", color: "#f5f7fc" });
await sleep(0.100);
const _ln384 = overlay.addLine({ mode: "complex", x1: "-0.137", y1: "-1.083", x2: "-0.214", y2: "-1.067", color: "#f5f7fc" });
await sleep(0.100);
const _ln385 = overlay.addLine({ mode: "complex", x1: "-0.214", y1: "-1.067", x2: "-0.172", y2: "-1.000", color: "#f5f7fc" });
await sleep(0.100);
const _ln386 = overlay.addLine({ mode: "complex", x1: "-0.172", y1: "-1.000", x2: "-0.130", y2: "-1.062", color: "#f5f7fc" });
await sleep(0.100);
const _ln387 = overlay.addLine({ mode: "complex", x1: "-0.130", y1: "-1.062", x2: "-0.197", y2: "-1.080", color: "#f5f7fc" });
await sleep(0.100);
const _ln388 = overlay.addLine({ mode: "complex", x1: "-0.197", y1: "-1.080", x2: "-0.191", y2: "-1.011", color: "#f5f7fc" });
await sleep(0.100);
const _ln389 = overlay.addLine({ mode: "complex", x1: "-0.191", y1: "-1.011", x2: "-0.132", y2: "-1.043", color: "#f5f7fc" });
await sleep(0.100);
const _ln390 = overlay.addLine({ mode: "complex", x1: "-0.132", y1: "-1.043", x2: "-0.178", y2: "-1.083", color: "#f5f7fc" });
await sleep(0.100);
const _ln391 = overlay.addLine({ mode: "complex", x1: "-0.178", y1: "-1.083", x2: "-0.201", y2: "-1.028", color: "#f5f7fc" });
await sleep(0.100);
const _ln392 = overlay.addLine({ mode: "complex", x1: "-0.201", y1: "-1.028", x2: "-0.143", y2: "-1.028", color: "#f5f7fc" });
await sleep(0.100);
const _ln393 = overlay.addLine({ mode: "complex", x1: "-0.143", y1: "-1.028", x2: "-0.163", y2: "-1.078", color: "#f5f7fc" });
await sleep(0.100);
overlay.setSubtitle({
  "en": "In this case it does...",
  "cs": "V tomto případě posloupnost\nkonverguje",
  "de": "In unserem Beispiel ist dies der Fall...",
  "es": "En este caso, sí lo está...",
  "fr": "Ici, c'est bien ce qui se passe...",
  "hu": "Esetünkben ez történt.",
  "it": "In questo caso lo è...",
  "pt": "Nesse caso, ela permanece...",
  "ro": "In acest caz ramane...",
  "ru": "В этом случае это делает...",
  "ar": "في هذه الحالة يظل كذلك...",
  "bn": "এই ক্ষেত্রে তা থাকে...",
  "he": "במקרה הזה הוא אכן נשאר...",
  "hi": "इस मामले में यह परिमित रहती है...",
  "hy": "Այս դեպքում այդպես է...",
  "id": "Dalam kasus ini memang demikian...",
  "is": "Í þessu tilviki gerir hún það...",
  "ja": "この場合はとどまっています…",
  "ko": "이 경우에는 유한하게 남습니다...",
  "nl": "In dit geval blijft hij dat...",
  "pl": "W tym przypadku tak jest...",
  "sk": "V tomto prípade zostáva...",
  "sr": "У овом случају остаје...",
  "sv": "I det här fallet gör den det...",
  "tr": "Bu durumda öyle oluyor...",
  "uk": "У цьому випадку так і є...",
  "vi": "Trong trường hợp này là đúng...",
  "zh": "在这个例子中确实如此...",
  "zh-TW": "以這個例子來說，它確實保持有限……",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "So this point is inside the set.",
  "cs": "Proto tento bod patří do množiny",
  "de": "Somit gehört dieser Punkt der\nMandelbrotmenge an.",
  "es": "Así que el punto está dentro del \nconjunto.",
  "fr": "Ce point est donc dans l'ensemble.",
  "hu": "Világosan látszik, hogy\ndefiníciónk alapján\na c számot reprezentáló pont\na halmaz belsejében van.",
  "it": "Questo punto, quindi, risulta\ninterno all'insieme.",
  "pt": "Então esse ponto está dentro do conjunto.",
  "ro": "Asa ca acest punct apartine multimii.",
  "ru": "Так что эта точка находится внутри множества.",
  "ar": "إذن هذه النقطة داخل المجموعة.",
  "bn": "তাই এই বিন্দুটি সেটের ভেতরে।",
  "he": "לכן הנקודה הזו נמצאת בתוך הקבוצה.",
  "hi": "इसलिए यह बिंदु सेट के भीतर है।",
  "hy": "Ուրեմն այս կետը բազմության ներսում է։",
  "id": "Jadi titik ini berada di dalam himpunan.",
  "is": "Svo þessi punktur er inni í menginu.",
  "ja": "よってこの点は集合の内側です。",
  "ko": "따라서 이 점은 집합 내부에 있습니다.",
  "nl": "Dus ligt dit punt binnen de set.",
  "pl": "Więc ten punkt leży wewnątrz zbioru.",
  "sk": "Tento bod je teda vnútri množiny.",
  "sr": "Тако је ова тачка унутар скупа.",
  "sv": "Så den här punkten ligger i mängden.",
  "tr": "Dolayısıyla bu nokta kümenin içindedir.",
  "uk": "Тож ця точка всередині множини.",
  "vi": "Nên điểm này nằm trong tập hợp.",
  "zh": "所以这个点在集合内部。",
  "zh-TW": "所以這個點位於集合內部。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "In other cases it would\ngo quickly to infinity.",
  "cs": "V jiných případech ale nemusí",
  "de": "In anderen Fällen verschwinden\ndie Orbitale in der Unendlichkeit.",
  "es": "En otros casos, irá rápidamente hacia \nel infinito.",
  "fr": "Dans d'autre cas, le point z peut\n\"fuir\" rapidement vers l'infini.",
  "hu": "Más esetekben gyakran\na végtelenbe tart az iteráció,\nsok esetben igen gyorsan",
  "it": "In altri casi sarebbe andato\nvelocemente all'infinito.",
  "pt": "Em outros casos ele poderia\nescapar rapidamente para o infinito.",
  "ro": "In alte cazuri ar tinde repede\nla infinit.",
  "ru": "В других случаях это быстро\nушло бы в бесконечность.",
  "ar": "وفي حالات أخرى ينطلق المدار\nبسرعة نحو اللانهاية.",
  "bn": "অন্য ক্ষেত্রে এটি দ্রুত\nঅসীমের দিকে চলে যায়।",
  "he": "במקרים אחרים הוא יגיע\nבמהירות לאינסוף.",
  "hi": "अन्य मामलों में यह तेज़ी से\nअनंत की ओर बढ़ जाएगी।",
  "hy": "Այլ դեպքերում այն արագ գնում է\nդեպի անվերջություն։",
  "id": "Pada kasus lain, orbitnya akan cepat\nmenuju tak hingga.",
  "is": "Í öðrum tilvikum stefnir hún hratt\ná óendanlegt.",
  "ja": "そうでない場合は、\nたちまち無限大へ発散します。",
  "ko": "그렇지 않은 경우에는 순식간에\n무한대로 발산합니다.",
  "nl": "In andere gevallen schiet de baan\nsnel naar oneindig.",
  "pl": "W innych przypadkach szybko\nucieka do nieskończoności.",
  "sk": "V iných prípadoch by rýchlo\nuletela do nekonečna.",
  "sr": "У другим случајевима она би брзо\nотишла у бесконачност.",
  "sv": "I andra fall går den snabbt\nmot oändligheten.",
  "tr": "Diğer durumlarda hızla sonsuza gider.",
  "uk": "В інших випадках вона швидко\nпрямує до нескінченності.",
  "vi": "Trong các trường hợp khác, nó sẽ\nnhanh chóng tiến ra vô cực.",
  "zh": "在其他情况下，它会迅速\n趋向无穷大。",
  "zh-TW": "在其他情況下，\n軌道會迅速趨向無窮大。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "(for example, the value 10+0i\nThe first iteration is 110, \nthe second 12110 etc..)",
  "cs": "(například pro bod 10 + 0i\nprvní iterace je 110, druhá\n12110 atd.)",
  "de": "Untersuchen wir zum Beispiel den Punkt\n10 + 0i, erhalten wir nach der ersten\nIteration 10, nach der zweiten 110,\nnach der dritten 12110, usw.",
  "es": "(por ejemplo, el valor 10+0i cuya\nprimera iteración es 110, la segunda es\n12110, etc...)",
  "fr": "(par exemple, pour la valeur c=10+0i,\nla première itération donne 110, \nla deuxième 12110 etc..)",
  "hu": "(például a 10+0i szám\nelső iteráltja 110, a második\n12110 és így tovább...)",
  "it": "(ad esempio con il valore 10+0i\nLa prima iterazione risulta 110, \nla seconda 12110, ecc..)",
  "pt": "(por exemple, o valor 10+0i\nA primeira iteração é 110, \na segunda 12110 etc..)",
  "ro": "(de exemplu, valoarea 10+0i\nPrima iteratie este 110,\na doua 12110 etc..)",
  "ru": "(например, значение 10+0i\nПервая итерация - 110,\nвторая - 12110 и т.д.)",
  "ar": "(مثلاً القيمة 10+0i،\nالتكرار الأول 110،\nوالثاني 12110 وهكذا..)",
  "bn": "(যেমন 10+0i মানের জন্য:\nপ্রথম পুনরাবৃত্তি 110,\nদ্বিতীয়টি 12110 ইত্যাদি..)",
  "he": "(לדוגמה, עבור הערך 10+0i:\nהאיטרציה הראשונה היא 110,\nהשנייה 12110 וכן הלאה..)",
  "hi": "(उदाहरणार्थ, मान 10+0i के लिए:\nपहली पुनरावृत्ति 110 है,\nदूसरी 12110 आदि..)",
  "hy": "(օրինակ՝ 10+0i արժեքը.\nառաջին իտերացիան 110 է,\nերկրորդը՝ 12110 և այլն..)",
  "id": "(misalnya nilai 10+0i:\niterasi pertama adalah 110,\niterasi kedua 12110 dll...)",
  "is": "(til dæmis gildið 10+0i:\nfyrsta ítrunin er 110,\nnæsta 12110 o.s.frv.)",
  "ja": "（たとえば 10+0i の場合、\n1回目は 110、2回目は 12110、\nというように増えていきます…）",
  "ko": "(예를 들어 10+0i 값은\n첫 번째 반복이 110,\n두 번째는 12110 등...)",
  "nl": "(bijvoorbeeld voor 10+0i:\nde eerste iteratie is 110,\nde tweede 12110 enz...)",
  "pl": "(Na przykład dla wartości 10+0i:\npierwsza iteracja to 110,\ndruga 12110 itd...)",
  "sk": "(napríklad hodnota 10+0i:\nprvá iterácia je 110,\ndruhá 12110 atď...)",
  "sr": "(на пример, вредност 10+0i:\nпрва итерација је 110,\nдруга 12110 итд...)",
  "sv": "(till exempel värdet 10+0i:\nförsta iterationen blir 110,\nden andra 12110 osv.)",
  "tr": "(örneğin 10+0i değeri;\nilk iterasyon 110, ikincisi\n12110 vb.)",
  "uk": "(Наприклад, для значення 10+0i:\nперша ітерація — 110,\nдруга — 12110 тощо...)",
  "vi": "(ví dụ với giá trị 10+0i:\nlần lặp đầu là 110,\nlần hai là 12110 v.v..)",
  "zh": "（例如 10+0i：\n第一次迭代是 110，\n第二次是 12110，等等..）",
  "zh-TW": "（例如 10+0i 這個值：\n第一次迭代是 110，\n第二次是 12110，依此類推……）",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "So such points are outside the set.",
  "cs": "Takové body jsou mimo množinu",
  "de": "Solche Punkte gehören nicht der\nMandelbrotmenge an.",
  "es": "Así que estos puntos están fuera\ndel conjunto.",
  "fr": "De tels points sont donc en dehors\nde l'ensemble de Mandelbrot.",
  "hu": "A végtelenbe tartó pályák\nc pontjai kívül esnek a halmazon.",
  "it": "Tali punti sono esterni all'insieme.",
  "pt": "Tais pontos estão fora do conjunto.",
  "ro": "Asa ca astfel de puncte se afla in\nafara multimii.",
  "ru": "Так что такие точки находятся за пределами множества.",
  "ar": "إذن مثل هذه النقاط خارج المجموعة.",
  "bn": "তাই এ ধরনের বিন্দু সেটের বাইরে।",
  "he": "לכן נקודות כאלה נמצאות מחוץ לקבוצה.",
  "hi": "इसलिए ऐसे बिंदु सेट के बाहर होते हैं।",
  "hy": "Ուստի նման կետերը բազմությունից\nդուրս են։",
  "id": "Jadi titik-titik itu di luar himpunan.",
  "is": "Slíkir punktar eru utan mengisins.",
  "ja": "このような点は集合の外側です。",
  "ko": "이런 점들은 집합 외부에 있습니다.",
  "nl": "Zulke punten liggen dus buiten de set.",
  "pl": "Takie punkty leżą więc poza zbiorem.",
  "sk": "Takéto body sú teda mimo množiny.",
  "sr": "Тако су такве тачке ван скупа.",
  "sv": "Sådana punkter ligger utanför mängden.",
  "tr": "Dolayısıyla bu tür noktalar kümenin\ndışındadır.",
  "uk": "Тому такі точки лежать поза множиною.",
  "vi": "Nên những điểm đó nằm ngoài tập.",
  "zh": "所以这样的点在集合外部。",
  "zh-TW": "因此這類點位於集合外部。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
await sleep(1.000);
overlay.setSubtitle({
  "en": "We are still speaking about\ninfinite numbers and iterations\nof infinite numbers...",
  "cs": "Pořád ale mluvíme o nekonečném\npočtu iterací a nekonečných číslech",
  "de": "Bis jetzt sprechen wir immer noch von\nunendlich großen Zahlen.",
  "es": "Aún estamos hablando de números\ninfinitos y de iteraciones de números\ninfinitos...",
  "fr": "Nous en sommes à parler de\nquantités infinies, et de nombre \ninfini d'itérations...",
  "hu": "Bár eddig végtelen sok számról,\ns ezen végtelen sok szám\niterációjáról volt szó,",
  "it": "Stiamo ancora parlando di\nnumeri infiniti e iterazioni\ndi numeri infiniti...",
  "pt": "Nós ainda estamos falando sobre\nnúmeros infinitos e iterações\nde números infinitos...",
  "ro": "Vorbim tot despre numere infinite si\niteratii ale numerelor infinite...",
  "ru": "Мы всё ещё говорим о\nбесконечных числах и\nитерациях бесконечных чисел...",
  "ar": "ما زلنا نتحدث عن أعداد لا نهائية\nوتكرارات لا نهائية...",
  "bn": "আমরা এখনও অসীম সংখ্যা এবং\nঅসীম পুনরাবৃত্তির কথা বলছি...",
  "he": "אנחנו עדיין מדברים על\nמספרים אינסופיים ואיטרציות\nשל מספרים אינסופיים...",
  "hi": "हम अभी भी अनंत संख्याओं और अनंत\nसंख्याओं की पुनरावृत्तियों की\nबात कर रहे हैं...",
  "hy": "Մենք դեռ խոսում ենք անվերջ թվերի և\nդրանց անվերջ իտերացիաների մասին...",
  "id": "Kita masih membicarakan bilangan dan\niterasi yang tak terhingga...",
  "is": "Við tölum enn um óendanlegar tölur\nog ítranir óendanlegra talna...",
  "ja": "ここまでは無限の数や\n無限回の反復の話をしてきました…",
  "ko": "우리는 계속 무한한 수와\n무한한 반복을 이야기하고 있지만...",
  "nl": "We spreken nog steeds over oneindige\ngetallen en oneindig veel iteraties...",
  "pl": "Wciąż mówimy jednak o nieskończonych\nliczbach i nieskończenie wielu\niteracjach...",
  "sk": "Stále hovoríme o nekonečných\nčíslach a iteráciách nekonečného\npočtu krokov...",
  "sr": "И даље говоримо о бесконачним\nбројевима и итерацијама бесконачног\nброја корака...",
  "sv": "Vi talar fortfarande om oändliga tal\noch iterationer av oändliga tal...",
  "tr": "Hâlâ sonsuz sayılardan ve sonsuz\nsayıda iterasyondan söz ediyoruz...",
  "uk": "Ми все ще говоримо про нескінченні\nчисла та ітерації нескінченних\nчисел...",
  "vi": "Ta vẫn đang nói đến những con số\nvà phép lặp vô hạn...",
  "zh": "我们一直在讨论无穷大和\n无穷次的迭代...",
  "zh-TW": "我們討論的仍然是\n無窮大的數字與無限次的迭代……",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "But computers are\nfinite, so they can't\ncalculate fractals exactly.",
  "cs": "Protože jsou ale počítače\nkonečné, není možné provédst výpočet\npřesně",
  "de": "Da Computer nur endliche Zahlen\ndarstellen können, sind sie nicht in\nder Lage Fraktale exakt zu berechnen.",
  "es": "... pero los computadores son finitos,\nasí que no pueden calcular fractales de\nforma exacta.",
  "fr": "Mais les ordinateurs sont des machines\nfinies, et ne peuvent donc calculer\nexactement les fractales.",
  "hu": "mégis, mivel a számítógépek\ncsak véges mennyiségekben tudnak\n\"gondolkozni\", a fraktálokat\nnem tudjuk pontosan előállítani,\ncsak közelítőleg.",
  "it": "Ma i computer sono\nfiniti, quindi non possono\ncalcolare i frattali in maniera esatta.",
  "pt": "Mas computadores são\nfinitos, então eles não podem\ncalcular os fractais de forma exata.",
  "ro": "Dar calculatoarele sunt finite,\nasa ca nu pot calcula exact fractalii.",
  "ru": "Но компьютеры конечны,\nпоэтому они не могут точно\nрассчитать фракталы.",
  "ar": "لكن الحواسيب محدودة،\nلذا لا تستطيع حساب\nالفركتلات بدقة تامة.",
  "bn": "কিন্তু কম্পিউটার সসীম, তাই এরা\nফ্র্যাক্টালকে পুরোপুরি নির্ভুলভাবে\nহিসাব করতে পারে না।",
  "he": "אבל מחשבים הם סופיים,\nולכן אינם יכולים לחשב\nפרקטלים באופן מדויק.",
  "hi": "परंतु कंप्यूटर परिमित होते हैं,\nइसलिए वे फ्रैक्टल की सटीक\nगणना नहीं कर सकते।",
  "hy": "Բայց համակարգիչները վերջավոր են,\nուստի չեն կարող ֆրակտալները\nճշգրիտ հաշվել։",
  "id": "Namun komputer terbatas, sehingga tidak\ndapat menghitung fraktal secara persis.",
  "is": "En tölvur eru endanlegar, svo þær\ngeta ekki reiknað fraktala nákvæmlega.",
  "ja": "しかしコンピュータは有限なので、\nフラクタルを厳密には計算できません。",
  "ko": "컴퓨터는 유한하므로 프랙탈을\n정확히 계산할 수 없습니다.",
  "nl": "Maar computers zijn eindig, dus kunnen\nze fractals niet exact berekenen.",
  "pl": "Komputery są jednak skończone,\nwięc nie mogą obliczać fraktali\ndokładnie.",
  "sk": "Ale počítače sú konečné, takže\nnemôžu počítať fraktály presne.",
  "sr": "Али рачунари су коначни, па не могу\nтачно да израчунају фрактале.",
  "sv": "Men datorer är ändliga, så de kan\ninte beräkna fraktaler exakt.",
  "tr": "Ama bilgisayarlar sonludur, bu yüzden\nfraktalları tam olarak hesaplayamazlar.",
  "uk": "Але комп’ютери скінченні, тому\nне можуть обчислювати фрактали\nабсолютно точно.",
  "vi": "Nhưng máy tính là hữu hạn,\nnên không thể tính phân hình\nchính xác tuyệt đối.",
  "zh": "但计算机是有限的，\n无法精确地计算分形。",
  "zh-TW": "但電腦是有限的，\n因此無法精確計算出碎形。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "It can be proved that in the\ncase where the orbit's distance from\nzero is more than 2, the orbit\nalways goes to inifinity.",
  "cs": "Lze ale dokázat, že pokud\nvzdálenost orbitu od nuly větší, než 2,\norbit pokaždé uteče do nekonečna",
  "de": "Es kann jedoch bewiesen werden,\ndass Orbitale, die einen Abstand von\n2 vom Nullpunkt überschreiten, stets\nin der Unendlichkeit verschwinden.",
  "es": "Se puede probar que, en caso de que\nla distancia de la órbita desde cero es\nmayor que 2, siempre se irá al infinito.",
  "fr": "On peut cependant montrer, que dans\nle cas où la distance de l'orbite à \nzéro est grande que 2, l'orbite \ns'échappe toujours vers l'infini.",
  "hu": "Bebizonyítható, hogy ha a pálya\naz origótól 2 egységnél távolabbra\ntávozik el, akkor az a pálya egészen\nbiztosan a végtelenbe tart.",
  "it": "Si può dimostrare che nel caso\nin cui la distanza dell'orbita dal punto\nzero risulti maggiore di 2, l'orbita\nstessa andrà sempre all'infinito.",
  "pt": "Isso prova que no\ncaso onde a distância da órbita do\nzero é maior que 2, a órbita\nsempre escapa para o infinito.",
  "ro": "Se poate demonstra ca, in cazul in\ncare distanta dintre orbita si zero\neste mai mare decat 2, orbita va tinde\nintotdeauna la inifinit.",
  "ru": "Можно доказать, что в случае,\nкогда расстояние орбиты от\nнуля больше 2, орбита всегда\nстремится к бесконечности.",
  "ar": "يمكن إثبات أنه إذا كانت\nمسافة المدار عن الصفر أكبر من 2،\nفإن المدار يذهب دائماً\nإلى اللانهاية.",
  "bn": "প্রমাণ করা যায় যে কক্ষপথের\nশূন্য থেকে দূরত্ব 2-এর বেশি হলে\nকক্ষপথটি সবসময় অসীমে চলে যায়।",
  "he": "ניתן להוכיח שאם מרחק\nהמסלול מאפס גדול מ-2,\nהמסלול תמיד שואף לאינסוף.",
  "hi": "यह सिद्ध किया जा सकता है कि यदि\nकक्षा की शून्य से दूरी 2 से अधिक\nहो जाए, तो वह हमेशा अनंत की ओर जाती है।",
  "hy": "Կարելի է ապացուցել, որ երբ ուղեծրի\nհեռավորությունը զրոյից մեծ է 2-ից,\nայն միշտ գնում է դեպի անվերջություն։",
  "id": "Dapat dibuktikan bahwa jika jarak orbit\ndari nol lebih dari 2, orbit tersebut\nselalu menuju tak hingga.",
  "is": "Sanna má að ef fjarlægð brautarinnar\nfrá núlli er meiri en 2 þá stefnir\nbrautin alltaf á óendanlegt.",
  "ja": "軌道の原点からの距離が2を超えると、\n必ず無限大へ発散することが\n証明されています。",
  "ko": "궤도가 원점에서 거리 2를 벗어나면\n항상 무한대로 발산한다는 것이\n증명되어 있습니다.",
  "nl": "Er is bewezen dat zodra de afstand van\nde baan tot nul groter is dan 2, de baan\naltijd naar oneindig gaat.",
  "pl": "Można udowodnić, że jeśli odległość\norbity od zera przekroczy 2,\norbita zawsze ucieka do nieskończoności.",
  "sk": "Dá sa dokázať, že ak je vzdialenosť\norbity od nuly väčšia ako 2,\norbita vždy mieri do nekonečna.",
  "sr": "Може се доказати да ако је растојање\nорбите од нуле веће од 2, орбита\nувек иде у бесконачност.",
  "sv": "Det kan bevisas att om banans avstånd\nfrån noll är större än 2 går banan\nalltid mot oändligheten.",
  "tr": "Yörüngenin sıfıra uzaklığı 2'yi\naştığında her zaman sonsuza gideceği\nkanıtlanabilir.",
  "uk": "Можна довести, що коли відстань\nорбіти від нуля перевищує 2, вона\nзавжди тікає до нескінченності.",
  "vi": "Có thể chứng minh rằng nếu khoảng\ncách của quỹ đạo tới gốc 0 lớn hơn 2,\nquỹ đạo luôn tiến ra vô cực.",
  "zh": "可以证明，当轨道到原点的\n距离大于 2 时，\n轨道总是会趋向无穷大。",
  "zh-TW": "數學上可以證明，\n當軌道與原點的距離超過 2 時，\n軌道必定會發散到無窮大。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "So we can interrupt calculations\nafter the orbit fails this test.\n(This is called the bailout test)",
  "cs": "Proto můžeme přerušit výpočet,\npokud bod opusti okolí nuly\n(bailout test)",
  "de": "Somit können die Berechnungen\nabgebrochen werden, sobald das Orbital\neinen Abstand von 2 vom Nullpunkt\nüberschritten hat und damit den\nso genannten Bailout-Test nicht\nbestanden hat.",
  "es": "Entonces podemos interrumpir los\ncálculos para órbitas que fallan este \ntest. (Esto se conoce como el test de \nborde)",
  "fr": "Ainsi, on peut interrompre les calculs\ndès que l'orbite sort du cercle de\nrayon 2.\n(Ce test est appelé test de sortie).",
  "hu": "Ezért minden esetben abbahagyjuk\na számolást, amint a pálya az előző,\nún. kilépési teszten elbukik.",
  "it": "Possiamo quindi interrompere i calcoli\nquando l'orbita fallisce questo test.\n(Questo è chiamato il test di bailout)",
  "pt": "Então podemos interromper os cálculos\napós a órbita falhar nesse teste.\n(Isso é chamado de teste bailout)",
  "ro": "Asa ca putem intrerupe calculele\ndupa ce orbita pica acest test.\n(Acesta se numeste testul de salvare\n- bailout)",
  "ru": "Таким образом, мы можем прервать вычисления\nпосле того, как орбита не прошла этот тест.\n(Это называется тестом на спасение)",
  "ar": "لذا يمكننا إيقاف الحساب\nبعد فشل المدار في هذا الاختبار.\n(يُسمى اختبار الهروب - bailout)",
  "bn": "তাই এই পরীক্ষায় ব্যর্থ হলেই আমরা\nহিসাব থামাতে পারি।\n(একে বেইলআউট পরীক্ষা বলে)",
  "he": "לכן אפשר לעצור את החישובים\nלאחר שהמסלול נכשל במבחן זה.\n(זה נקרא מבחן הבריחה - bailout).",
  "hi": "इसलिए इस परीक्षण में विफल होने के\nबाद हम गणना रोक सकते हैं।\n(इसे बेलआउट परीक्षण कहते हैं।)",
  "hy": "Ուստի այս թեստը ձախողելուց հետո\nկարող ենք ընդհատել հաշվարկը։\n(Սա կոչվում է bailout թեստ)",
  "id": "Jadi kita bisa menghentikan perhitungan\nsetelah orbit gagal dalam uji ini.\n(Ini disebut uji bailout.)",
  "is": "Við getum því stöðvað útreikning\nþegar brautin fellur á þessu prófi.\n(Það kallast flóttaprófið.)",
  "ja": "そのため、この条件を超えたら\n計算を打ち切ることができます。\n（これを脱出判定／ベイルアウトと呼びます）",
  "ko": "그래서 궤도가 이 조건을 벗어나면\n계산을 중단할 수 있습니다.\n(이를 탈출 판정이라 합니다)",
  "nl": "We kunnen de berekening dus afbreken\nzodra de baan hieraan voldoet.\n(Dit heet de bailout-test.)",
  "pl": "Możemy więc przerwać obliczenia,\ngdy orbita nie przejdzie tego testu.\n(To tak zwany test ucieczki).",
  "sk": "Výpočet teda môžeme prerušiť,\nkeď orbita v tomto teste zlyhá.\n(Volá sa to test úniku – bailout.)",
  "sr": "Дакле, можемо прекинути рачунање\nкада орбита не прође овај тест.\n(Ово се зове тест бекства – bailout.)",
  "sv": "Så vi kan avbryta beräkningen när\nbanan inte klarar detta test.\n(Det kallas flyktvillkorstestet.)",
  "tr": "Bu yüzden yörünge bu testi geçemeyince\nhesaplamayı durdurabiliriz.\n(Buna kaçış/bailout testi denir)",
  "uk": "Тож обчислення можна перервати,\nщойно орбіта не пройде цю перевірку.\n(Це називається тестом втечі.)",
  "vi": "Vậy ta có thể dừng tính sau khi\nquỹ đạo không vượt qua phép thử này.\n(Gọi là phép thử thoát - bailout)",
  "zh": "因此只要轨道未通过该测试，\n就可以中断计算。\n（这称为逃逸测试 / bailout）",
  "zh-TW": "所以當軌道未通過這項測試時，\n我們就能中斷計算。\n（這稱為「逃逸測試」）",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "In cases where we calculate points\noutside the set, we now need just a\nfinite number of iterations.",
  "cs": "V příadě, že počítáme bod mimo\nmnožinu, potřebujeme tedy pouze\nkonečný počet iterací",
  "de": "Für Punkte die nicht der\nMandelbrotmenge angehören, benötigen\nwir jetzt nur noch eine endliche Anzahl\nIterationen.",
  "es": "En los casos de estar calculando puntos \nque están fuera del conjunto, \nnecesitamos sólo un cantidad finita de \niteraciones.",
  "fr": "Dans les cas où des points calculés\nsont situés en dehors du cercle de \nrayon 2, on n'a plus besoin que d'un\nnombre fini d'itérations.",
  "hu": "Ha tehát egy pont a halmazon\nkívül esik, egészen biztos,\nhogy csak véges sok lépésnyi\nszámítást kell elvégeznünk.",
  "it": "Se dobbiamo calcolare punti esterni\nall'insieme, è ora necessario solo\nun numero finito di iterazioni.",
  "pt": "Nos casos onde calculamos pontos\nfora do conjunto, precisamos de um\nnúmero finito de iterações.",
  "ro": "In cazurile in care calculam\npuncte din afara multimii, avem nevoie\nacum doar de un numar finit de\niteratii.",
  "ru": "В тех случаях, когда мы вычисляем\nточки за пределами множества, нам\nнужно просто конечное число итераций.",
  "ar": "عند حساب النقاط خارج المجموعة،\nلا نحتاج الآن إلا إلى عدد\nمحدود من التكرارات.",
  "bn": "সেটের বাইরের বিন্দু হিসাবের সময়\nএখন আমাদের শুধু সসীম সংখ্যক\nপুনরাবৃত্তি দরকার।",
  "he": "עבור נקודות מחוץ לקבוצה,\nנדרש כעת רק מספר סופי\nשל איטרציות.",
  "hi": "सेट के बाहर के बिंदुओं के लिए अब\nहमें केवल सीमित संख्या में\nपुनरावृत्तियों की आवश्यकता होती है।",
  "hy": "Բազմությունից դուրս կետերը հաշվելիս\nայժմ պետք է միայն վերջավոր թվով\nիտերացիա։",
  "id": "Untuk titik di luar himpunan, kita kini\nhanya butuh iterasi berjumlah terbatas.",
  "is": "Fyrir punkta utan mengisins þurfum\nvið nú aðeins endanlegan fjölda\nítrana.",
  "ja": "集合の外側の点を計算する場合は、\n有限回の反復で済むようになります。",
  "ko": "집합 외부의 점을 계산할 때는\n유한한 횟수의 반복만 필요합니다.",
  "nl": "Voor punten buiten de verzameling zijn\nnu slechts eindig veel iteraties nodig.",
  "pl": "Dla punktów poza zbiorem potrzebujemy\nteraz tylko skończonej liczby iteracji.",
  "sk": "Pre body mimo množiny nám tak\nstačí len konečný počet iterácií.",
  "sr": "За тачке ван скупа сада нам је\nпотребан само коначан број итерација.",
  "sv": "För punkter utanför mängden behöver\nvi nu bara ett ändligt antal\niterationer.",
  "tr": "Küme dışındaki noktaları hesaplarken\nartık yalnızca sonlu sayıda iterasyon\ngerekir.",
  "uk": "Для точок поза множиною нам тепер\nпотрібна лише скінченна кількість\nітерацій.",
  "vi": "Khi tính các điểm ngoài tập hợp,\nta chỉ cần một số lần lặp hữu hạn.",
  "zh": "计算集合外部的点时，\n现在只需要有限次迭代。",
  "zh-TW": "計算集合外部的點時，\n現在只需要有限次的迭代。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "This also creates the colorful\nstripes around the set.",
  "cs": "Také se pomocí tohoto testu\nvytváří barevné pruhy okolo množiny",
  "de": "Auf diese Weise entstehen die farbigen\nStreifen um die Mandelbrotmenge.",
  "es": "Esto es lo que crea las líneas\ncoloridas alrededor del conjunto.",
  "fr": "Ceci permet aussi de créer les zones\ncolorées entourant l'ensemble.",
  "hu": "Így készül a halmaz körüli\ncsodálatos színkavalkád.",
  "it": "Tutto questo genera anche le strisce\ncolorate intorno all'insieme.",
  "pt": "Isso também cria listras\ncoloridas ao redor do conjunto.",
  "ro": "Acestui fapt se datoreaza aparitia\ndungilor colorate din jurul multimii.",
  "ru": "Это также создаёт красочные\nполосы вокруг множества.",
  "ar": "وهذا يُنشئ أيضاً الخطوط الملوّنة\nحول المجموعة.",
  "bn": "এটি সেটের চারপাশের রঙিন\nডোরাগুলোও তৈরি করে।",
  "he": "זה יוצר גם את הפסים\nהצבעוניים מסביב לקבוצה.",
  "hi": "इससे सेट के चारों ओर रंगीन\nधारियाँ भी बनती हैं।",
  "hy": "Դա նաև ստեղծում է բազմության շուրջ\nգունավոր շերտերը։",
  "id": "Ini juga menghasilkan garis-garis\nberwarna di sekitar himpunan.",
  "is": "Þetta býr líka til litríku rendurnar\ní kringum mengið.",
  "ja": "これが集合の周囲にある\nカラフルな縞模様も作り出します。",
  "ko": "이것이 집합 주변의 알록달록한\n줄무늬도 만들어 냅니다.",
  "nl": "Dit creëert ook de kleurrijke\nstrepen rond de verzameling.",
  "pl": "To tworzy też kolorowe pasy\nwokół zbioru.",
  "sk": "Toto tiež vytvára farebné pruhy\nokolo množiny.",
  "sr": "Ово такође ствара шарене пруге\nоко скупа.",
  "sv": "Det skapar också de färgglada\nränderna runt mängden.",
  "tr": "Bu aynı zamanda kümenin etrafındaki\nrenkli şeritleri de oluşturur.",
  "uk": "Це також створює кольорові смуги\nнавколо множини.",
  "vi": "Điều này cũng tạo nên các dải màu\nrực rỡ quanh tập hợp.",
  "zh": "这也在集合周围\n形成了一圈圈彩色条纹。",
  "zh-TW": "這也創造出集合周圍\n色彩繽紛的條紋。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "They are colored according to the\nnumber of iterations of orbits needed\nto fall in the bailout set.",
  "cs": "Obarvují se podle počtu iterací,\nkteré orbit potřeboval k porušení\nbailout testu",
  "de": "Sie werden je nach Anzahl Iterationen\neingefärbt, die notwendig sind, um\neinen Abstand von 2 vom Nullpunkt zu\nüberschreitet.",
  "es": "Son coloreadas de acuerdo con el \nnúmero de iteraciones que necesita la\nórbita para fallar el test de borde.",
  "fr": "Celles-ci sont colorées en fonction\ndu nombre d'itérations de l'orbite \nnécessaires pour tomber dans la\n\"zone d'abandon\" (extérieur du cercle \nde rayon 2).",
  "hu": "A külső pontokat olyan sorszámú\nszínnel festjük be, ahány lépés után\na pálya kilép a 2 sugarú origó\nkörüli körből.",
  "it": "La colorazione viene effettuata in base\nal numero di iterazioni delle orbite\nche servono a rientrare nell'insieme\ndi bailout.",
  "pt": "Elas são coloridas de acordo com o\nnº de iterações da órbita necessário\npara cair no conjunto bailout.",
  "ro": "Ele sunt colorate in concordanta\ncu numarul iteratiilor orbitelor necesar\npentru a cadea in multimea de salvare\n(bailout).",
  "ru": "Они окрашены в соответствии с\nколичеством итераций орбит,\nнеобходимых для попадания в\nмножество спасения.",
  "ar": "تُلوَّن وفقاً لعدد التكرارات\nالتي يحتاجها المدار للوصول\nإلى حد الهروب.",
  "bn": "বেইলআউট সেটে পৌঁছাতে কক্ষপথের\nকতগুলো পুনরাবৃত্তি লেগেছে,\nসে অনুযায়ী এগুলো রঙ করা হয়।",
  "he": "הם נצבעים לפי מספר האיטרציות\nהדרושות למסלול כדי לעבור\nאת סף הבריחה.",
  "hi": "उन्हें इस आधार पर रंगा जाता है\nकि कक्षा को बेलआउट सीमा पार करने\nमें कितनी पुनरावृत्तियाँ लगीं।",
  "hy": "Դրանք գունավորվում են ըստ այն\nիտերացիաների քանակի, որոնք պետք են\nbailout բազմություն ընկնելու համար։",
  "id": "Warnanya ditentukan oleh jumlah iterasi\nyang diperlukan orbit untuk mencapai\nkondisi bailout.",
  "is": "Þær eru litaðar eftir því hversu\nmargar ítranir brautin þurfti til að\nfalla á flóttaprófinu.",
  "ja": "脱出条件に達するまでにかかった\n反復回数に応じて色が塗られるのです。",
  "ko": "탈출 집합에 들어가는 데 필요한\n궤도 반복 횟수에 따라\n색이 칠해지는 것입니다.",
  "nl": "Ze worden gekleurd volgens het aantal\niteraties dat nodig was om aan de\nbailout-voorwaarde te voldoen.",
  "pl": "Są one kolorowane według liczby\niteracji potrzebnych, by orbita\nspełniła warunek ucieczki.",
  "sk": "Sú zafarbené podľa počtu iterácií\npotrebných na dosiahnutie hranice\núniku (bailout).",
  "sr": "Обојене су према броју итерација\nпотребних да орбита упадне у скуп\nбекства (bailout).",
  "sv": "De färgas enligt hur många\niterationer banan behövde för att\nuppfylla flyktvillkoret.",
  "tr": "Bunlar, yörüngenin kaçış kümesine\ngirmesi için gereken iterasyon sayısına\ngöre renklendirilir.",
  "uk": "Вони розфарбовані за кількістю\nітерацій, потрібних орбіті, щоб\nвиконати умову втечі.",
  "vi": "Chúng được tô theo số lần lặp cần\nđể quỹ đạo rơi vào vùng thoát.",
  "zh": "它们是根据轨道落入逃逸区域\n所需的迭代次数来着色的。",
  "zh-TW": "這些條紋是根據軌道觸發逃逸\n所需的迭代次數來著色的。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
await sleep(1.000);
overlay.setSubtitle({
  "en": "Inside the set we still\nneed infinite numbers of calculations",
  "cs": "Uvnitř množiny ale stále\npotřebujeme nekonečně iterací",
  "de": "Auch für Punkte die der Mandelbrotmenge\nangehören, sind unendlich viele\nIterationen möglich.",
  "es": "Dentro del conjunto aún necesitamos\nuna cantidad infinita de cálculos",
  "fr": "À l'intérieur du cercle, on peut\névéntuellement avoir besoin de faire\nun nombre infini d'itérations.",
  "hu": "A halmaz belsejében viszont\ntovábbra is végtelen sok számítást\nkéne elvégeznünk.",
  "it": "All'interno dell'insieme sono ancora\nnecessari un numero infinito di calcoli.",
  "pt": "Dentro do conjunto nós ainda\nprecisamos de infinitos nº de cálculos",
  "ro": "In interiorul multimii avem\nin continuare nevoie de un numar\ninfinit de calcule",
  "ru": "Внутри множества нам ещё нужно\nбесконечное количество вычислений",
  "ar": "داخل المجموعة ما زلنا\nنحتاج عدداً لا نهائياً من الحسابات.",
  "bn": "সেটের ভেতরে এখনও আমাদের\nঅসীম সংখ্যক হিসাব দরকার।",
  "he": "בתוך הקבוצה עדיין נדרש\nמספר אינסופי של חישובים.",
  "hi": "सेट के भीतर अभी भी अनंत\nगणनाओं की आवश्यकता होती है।",
  "hy": "Բազմության ներսում դեռ պետք է\nանվերջ թվով հաշվարկ",
  "id": "Di dalam himpunan, kita tetap butuh\nperhitungan tak terhingga.",
  "is": "Inni í menginu þurfum við enn\nóendanlega marga útreikninga.",
  "ja": "一方、集合の内側では\nまだ無限回の計算が必要です。",
  "ko": "집합 내부에서는 여전히\n무한한 계산이 필요합니다.",
  "nl": "Binnen de verzameling hebben we nog\nsteeds oneindig veel iteraties nodig.",
  "pl": "Wewnątrz zbioru wciąż potrzebna jest\nnieskończona liczba obliczeń.",
  "sk": "Vnútri množiny stále potrebujeme\nnekonečný počet výpočtov.",
  "sr": "Унутар скупа и даље нам треба\nбесконачан број прорачуна.",
  "sv": "Inuti mängden behöver vi fortfarande\noändligt många beräkningar.",
  "tr": "Kümenin içinde hâlâ sonsuz sayıda\nhesaplama gerekir",
  "uk": "Усередині множини все ще потрібна\nнескінченна кількість обчислень.",
  "vi": "Bên trong tập hợp, ta vẫn cần\nvô số phép tính.",
  "zh": "但在集合内部，我们仍然需要\n无穷多次计算。",
  "zh-TW": "然而在集合內部，\n我們仍然需要無限次的計算。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "The only way to do it is to interrupt\nthe calculations after a given\nnumber of iterations and\nuse the approximate results",
  "cs": "Je tedy nutné výpočet\npřerušit po daném maximálním\npočtu iterací",
  "de": "Um die Berechnungen zu einem Ende\nzu bringen, wird nach einer\nvorgegebener Anzahl Iterationen\nabgebrochen und angenommen, dass der\nPunkt der Mandelbrotmenge angehört.",
  "es": "La única forma de hacerlo, es \ninterrumpiendo los cálculos después de \nuna cantidad determinada de iteraciones\ny utilizar los resultados aproximados.",
  "fr": "La seule façon de s'en sortir est\nd'interrompre les calculs après un \ncertain nombre d'itérations et de se\ncontenter du résultat approximatif.",
  "hu": "Hogy ezt elkerüljük, egy bizonyos\nlépésszám után mindenképpen leállítjuk\na számolást, s a közelítő eredményt\nrajzoljuk ki a képernyőre.",
  "it": "L'unica via praticabile risulta\nl'interruzione dei calcoli dopo un\ndato numero di iterazioni, utilizzando\npoi i risultati approssimati.",
  "pt": "O único modo é interrompendo\nos cálculos após um certo\nnúmero de iterações e\nutilizar os resultados aproximados",
  "ro": "Singura metoda de a face acest lucru\neste sa intrerupem calculele dupa un\nnumar dat de iteratii si sa folosim\nrezultatele aproximative",
  "ru": "Единственный способ сделать это -\nпрервать вычисления после заданного\nчисла итераций и использовать\nприблизительные результаты.",
  "ar": "الطريقة الوحيدة هي إيقاف الحساب\nبعد عدد معيّن من التكرارات\nواستخدام النتائج التقريبية.",
  "bn": "একমাত্র উপায় হলো নির্দিষ্ট সংখ্যক\nপুনরাবৃত্তির পর হিসাব থামিয়ে\nআসন্ন ফলাফল ব্যবহার করা।",
  "he": "הדרך היחידה היא לעצור\nאת החישובים לאחר מספר\nמוגדר של איטרציות\nולהשתמש בתוצאות המקורבות.",
  "hi": "इसका एकमात्र तरीका है कि तय संख्या\nमें पुनरावृत्तियों के बाद गणना\nरोककर अनुमानित परिणाम\nउपयोग किए जाएँ।",
  "hy": "Միակ ելքն է՝ ընդհատել հաշվարկը\nորոշակի թվով իտերացիաներից հետո\nև օգտագործել մոտավոր արդյունքը",
  "id": "Satu-satunya cara adalah menghentikan\nperhitungan setelah jumlah iterasi\ntertentu dan memakai hasil pendekatan.",
  "is": "Eina leiðin er að stöðva útreikning\neftir ákveðinn fjölda ítrana og nota\nnálgaða niðurstöðu.",
  "ja": "唯一の方法は、一定の反復回数で\n計算を打ち切り、その結果を\n近似値として使うことです。",
  "ko": "유일한 방법은 정해진 횟수만큼\n반복한 뒤 계산을 중단하고\n근사 결과를 사용하는 것입니다.",
  "nl": "De enige oplossing is de berekening na\neen vast aantal iteraties te stoppen\nen de benadering te gebruiken.",
  "pl": "Jedynym wyjściem jest przerwanie\nobliczeń po zadanej liczbie iteracji\ni użycie wyniku przybliżonego.",
  "sk": "Jediný spôsob je prerušiť výpočet\npo danom počte iterácií a použiť\npribližný výsledok.",
  "sr": "Једини начин је да прекинемо\nрачунање после датог броја итерација\nи искористимо приближан резултат.",
  "sv": "Det enda sättet är att avbryta\nberäkningen efter ett visst antal\niterationer och använda det\nungefärliga resultatet.",
  "tr": "Bunun tek yolu, belirli bir iterasyon\nsayısından sonra hesaplamayı durdurup\nyaklaşık sonuçları kullanmaktır",
  "uk": "Єдиний спосіб — перервати обчислення\nпісля певної кількості ітерацій\nі використати наближений результат.",
  "vi": "Cách duy nhất là ngắt tính toán\nsau một số lần lặp nhất định và\ndùng kết quả xấp xỉ.",
  "zh": "唯一的办法是在给定的\n迭代次数后中断计算，\n并使用近似结果。",
  "zh-TW": "唯一的辦法是在達到指定的\n迭代次數上限後中斷計算，\n並使用近似結果。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "The maximal number of iterations\ntherefore specifies how exact \nthe approximation will be.",
  "cs": "Maximální počet iterací\nurčuje přesnost výpočtu",
  "de": "Die maximale Anzahl der Iterationen\nbestimmt die Genauigkeit der\nAnnäherung.",
  "es": "El máximo de iteraciones, por lo tanto\ndetermina qué tan exacto la \naproximación será.",
  "fr": "Le nombre maximal d'itérations\nva donc déterminer la précision de \nl'approximation.",
  "hu": "Ezáltal az iteráció lépésszámának\nmaximuma meghatározza, hogy a\nközelítő rajz mennyire lesz pontos.",
  "it": "Il numero massimo di iterazioni\nspecifica dunque quanto sarà\nesatta l'approssimazione.",
  "pt": "O número máximo de iterações\nportanto especifica quão exata \nserá a aproximação.",
  "ro": "Astfel, numarul maxim de iteratii\ndetermina cat de exacta va fi\naproximarea.",
  "ru": "Максимальное количество итераций,\nследовательно, указывает, насколько\nточной будет аппроксимация.",
  "ar": "لذلك يحدد العدد الأقصى للتكرارات\nمدى دقة هذا التقريب.",
  "bn": "তাই সর্বোচ্চ পুনরাবৃত্তির সংখ্যা\nনির্ধারণ করে আসন্ন মানটি কতটা\nনির্ভুল হবে।",
  "he": "מספר האיטרציות המרבי קובע\nלכן עד כמה מדויק\nיהיה הקירוב.",
  "hi": "अधिकतम पुनरावृत्ति संख्या तय करती है\nकि सन्निकटन कितना सटीक होगा।",
  "hy": "Հետևաբար, առավելագույն իտերացիաների\nթիվը որոշում է մոտարկման ճշգրտությունը։",
  "id": "Karena itu jumlah iterasi maksimum\nmenentukan seberapa tepat pendekatannya.",
  "is": "Hámarksfjöldi ítrana ræður því\nhversu nákvæm nálgunin verður.",
  "ja": "そのため最大反復回数によって、\n近似がどれだけ正確かが決まります。",
  "ko": "따라서 최대 반복 횟수가\n근사의 정확도를 결정합니다.",
  "nl": "Het maximale aantal iteraties bepaalt\ndus hoe nauwkeurig de benadering is.",
  "pl": "Maksymalna liczba iteracji określa\nwięc dokładność tego przybliżenia.",
  "sk": "Maximálny počet iterácií teda\nurčuje, ako presná bude\naproximácia.",
  "sr": "Максималан број итерација зато\nодређује колико ће апроксимација\nбити тачна.",
  "sv": "Det maximala antalet iterationer\nanger därför hur exakt\napproximationen blir.",
  "tr": "Dolayısıyla azami iterasyon sayısı\nyaklaşımın ne kadar keskin olacağını\nbelirler.",
  "uk": "Отже, максимальна кількість ітерацій\nвизначає точність наближення.",
  "vi": "Do đó số lần lặp tối đa quy định\nđộ chính xác của phép xấp xỉ.",
  "zh": "因此最大迭代次数决定了\n这个近似有多精确。",
  "zh-TW": "因此，最大迭代次數\n決定了近似結果的精確度。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
await xaos.setPalette({ algo: "xaos-0", seed: 156627207, phase: 0.0000 });
await xaos.setView({ x: "0", y: "0", span: 4.000000000000e+00 });
await xaos.setMaxIterations(1);
overlay.setSubtitle({
  "en": "Without any iterations you would create\njust a circle with a radius of 2\n(because of the bailout condition)",
  "cs": "Pokud neprovedeme žádné\niterace, bailout test vytvoří\nkruh o poloměru 2",
  "de": "Ohne Iterationen würde lediglich\nein Kreis mit Radius 2 entstehen.",
  "es": "Sin iteraciones, crearías sólo un \ncírculo con radio 2 (por la condición \nde borde)",
  "fr": "Si on n'effectuait pas d'itérations, on \nobserverait juste un cercle de rayon 2\n(d'après la condition de sortie).",
  "hu": "Ha a maximális lépésszám 0,\nazaz egyáltalán nincs iteráció,\negyetlen, 2 sugarú kört kapnánk\naz origó körül.",
  "it": "Senza alcuna iterazione viene\ncreato solo un cerchio di raggio 2.\n(a causa della condizione di bailout)",
  "pt": "Sem iterações você criaria\napenas um círculo com uma raio 2\n(por causa da condição do bailout)",
  "ro": "Fara nici o iteratie, s-ar crea doar\nun cerc cu raza 2\n(din cauza conditiei de salvare\n(bailout))",
  "ru": "Без каких-либо итераций вы бы\nсоздали просто круг с радиусом\n2 (из-за условия спасения)",
  "ar": "بدون أي تكرارات ستحصل فقط\nعلى دائرة نصف قطرها 2\n(بسبب شرط الهروب).",
  "bn": "কোনো পুনরাবৃত্তি ছাড়া আপনি শুধু\n2 ব্যাসার্ধের একটি বৃত্ত পাবেন\n(বেইলআউট শর্তের কারণে)।",
  "he": "ללא איטרציות כלל, נקבל\nפשוט עיגול ברדיוס 2\n(בגלל תנאי הבריחה).",
  "hi": "बिना किसी पुनरावृत्ति के केवल\nत्रिज्या 2 का एक वृत्त बनेगा\n(बेलआउट शर्त के कारण)।",
  "hy": "Առանց իտերացիաների կստեղծվեր\nընդամենը 2 շառավղով շրջան\n(bailout պայմանի պատճառով)",
  "id": "Tanpa iterasi, Anda hanya akan membuat\nlingkaran berjari-jari 2\n(karena kondisi bailout).",
  "is": "Án nokkurra ítrana fengirðu aðeins\nhring með radíus 2\n(vegna flóttaskilyrðisins).",
  "ja": "反復を行わなければ、脱出条件のため\nただの半径2の円になってしまいます。",
  "ko": "반복을 전혀 하지 않으면 탈출 조건 때문에\n반지름 2짜리 원 하나만 생깁니다.",
  "nl": "Zonder iteraties krijg je alleen een\ncirkel met straal 2\n(door de bailout-voorwaarde).",
  "pl": "Bez żadnych iteracji powstałby tylko\nokrąg o promieniu 2\n(z powodu warunku ucieczki).",
  "sk": "Bez akýchkoľvek iterácií by ste\nvytvorili len kruh s polomerom 2\n(kvôli podmienke úniku).",
  "sr": "Без икаквих итерација добили бисте\nсамо круг полупречника 2\n(због услова бекства).",
  "sv": "Utan några iterationer skulle du bara\nfå en cirkel med radien 2\n(på grund av flyktvillkoret).",
  "tr": "Hiç iterasyon olmasaydı (kaçış koşulu\nyüzünden) yalnızca yarıçapı 2 olan\nbir daire oluşurdu",
  "uk": "Без жодних ітерацій вийшло б просто\nколо радіуса 2\n(через умову втечі).",
  "vi": "Nếu không lặp lần nào, bạn chỉ\ntạo được hình tròn bán kính 2\n(do điều kiện thoát).",
  "zh": "如果不进行任何迭代，\n只会得到一个半径为 2 的圆\n（因为逃逸条件的限制）。",
  "zh-TW": "如果完全不做任何迭代，\n就只會畫出一個半徑為 2 的圓\n（因為逃逸條件的緣故）。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "Greater numbers of iterations makes\nmore exact approximations, but\nit takes much longer to calculate.",
  "cs": "Zvyšováním maximálního počtu\niterací dostaneme přesnější a\npřesnější aproximaci",
  "de": "Je höher die maximale Anzahl\nIterationen, um so exakter die\nAnnäherung und um so mehr Zeit wird für\ndie Berechnung benötigt.",
  "es": "Mayor cantidad de iteraciones logran\naproximaciones más exactas, pero toma \nmás tiempo calcularlas.",
  "fr": "Un plus grand nombre d'itérations rend\nle calcul plus précis, mais réclame \naussi un temps de calcul plus long.",
  "hu": "Ha a maximális pályahosszot\negyre nagyobb lépésszámokkal határozzuk\nmeg, a megjelenő kép egyre pontosabban\nadja vissza a halmazt, de a számítások\nidőtartama is jóval hosszabb lesz.",
  "it": "Un maggior numero di iterazioni dà\napprossimazioni migliori, ma necessita\ndi tempi di calcolo più lunghi.",
  "pt": "Números maiores de iterações faz\naproximações mais exatas, mas\ndemora mais para serem calculadas.",
  "ro": "Cresterea numarului de iteratii va\ndetermina aproximari mai exacte, dar va\nlua si mai mult timp pentru calculare.",
  "ru": "Большее число итераций делает более\nточные приближения, но это занимает\nгораздо больше времени для расчёта.",
  "ar": "زيادة عدد التكرارات تعطي\nتقريباً أكثر دقة، لكنها\nتستغرق وقتاً أطول في الحساب.",
  "bn": "বেশি পুনরাবৃত্তি আরও নির্ভুল মান দেয়,\nতবে হিসাব করতে অনেক বেশি\nসময় লাগে।",
  "he": "מספר גדול יותר של איטרציות\nנותן קירוב מדויק יותר,\nאבל החישוב אורך זמן רב יותר.",
  "hi": "अधिक पुनरावृत्तियों से सन्निकटन\nअधिक सटीक होता है, पर गणना में\nकाफ़ी अधिक समय लगता है।",
  "hy": "Ավելի մեծ իտերացիաների քանակը\nտալիս է ավելի ճշգրիտ մոտարկում,\nբայց հաշվարկը շատ ավելի երկար է տևում։",
  "id": "Jumlah iterasi lebih besar memberi\npendekatan lebih akurat, tetapi waktu\nperhitungannya jauh lebih lama.",
  "is": "Fleiri ítranir gefa nákvæmari nálgun\nen taka miklu lengri tíma í útreikning.",
  "ja": "反復回数を増やすほど近似は正確に\nなりますが、計算時間も長くなります。",
  "ko": "반복 횟수가 많을수록 근사는 정확해지지만\n계산 시간이 훨씬 오래 걸립니다.",
  "nl": "Meer iteraties geven nauwkeurigere\nbenaderingen, maar kosten veel meer\nrekentijd.",
  "pl": "Większa liczba iteracji daje\ndokładniejsze przybliżenia, ale\nobliczenia trwają znacznie dłużej.",
  "sk": "Vyšší počet iterácií prináša\npresnejšiu aproximáciu, no výpočet\ntrvá oveľa dlhšie.",
  "sr": "Већи број итерација даје тачнију\nапроксимацију, али рачунање траје\nмного дуже.",
  "sv": "Fler iterationer ger mer exakta\napproximationer, men tar mycket\nlängre tid att beräkna.",
  "tr": "Daha yüksek iterasyon sayıları daha\nkeskin yaklaşımlar verir, ama\nhesaplaması çok daha uzun sürer.",
  "uk": "Більша кількість ітерацій дає\nточніші наближення, але потребує\nзначно більше часу.",
  "vi": "Số lần lặp càng lớn thì xấp xỉ\ncàng chính xác, nhưng thời gian\ntính toán cũng lâu hơn nhiều.",
  "zh": "迭代次数越多，近似越精确，\n但计算耗时也长得多。",
  "zh-TW": "增加迭代次數可以讓近似更精確，\n但計算時間也會大幅拉長。",
}, { pos: "bottom", align: "center" });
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
await xaos.reset();
overlay.setSubtitle({
  "en": "XaoS, by default, calculates\n170 iterations.",
  "cs": "XaoS standardně počítá 170\niterací",
  "de": "XaoS verwendet standardmäßig\n170 Iterationen.",
  "es": "XaoS, por defecto, calcula 170 \niteraciones.",
  "fr": "XaoS, par défaut, calcule\n170 itérations.",
  "hu": "A XaoS program alaphelyzetben\n170 lépésnyi iterációval dolgozik.",
  "it": "XaoS, in maniera predefinita, calcola\n170 iterazioni.",
  "pt": "O XaoS, por padrão, calcula\n170 iteratições.",
  "ro": "XaoS calculeaza implicit\n170 de iteratii.",
  "ru": "По умолчанию XaoS рассчитывает\n170 итераций.",
  "ar": "يحسب XaoS افتراضياً\n170 تكراراً.",
  "bn": "XaoS ডিফল্টভাবে\n170টি পুনরাবৃত্তি হিসাব করে।",
  "he": "כברירת מחדל, XaoS מחשבת\n170 איטרציות.",
  "hi": "डिफ़ॉल्ट रूप से XaoS 170\nपुनरावृत्तियों की गणना करता है।",
  "hy": "XaoS-ը լռելյայն հաշվում է\n170 իտերացիա։",
  "id": "Secara baku, XaoS menghitung\n170 iterasi.",
  "is": "XaoS reiknar sjálfgefið\n170 ítranir.",
  "ja": "XaoSはデフォルトで\n170回の反復を計算します。",
  "ko": "XaoS는 기본적으로\n170회 반복을 계산합니다.",
  "nl": "Standaard berekent XaoS\n170 iteraties.",
  "pl": "XaoS domyślnie wykonuje\n170 iteracji.",
  "sk": "XaoS štandardne počíta\n170 iterácií.",
  "sr": "XaoS подразумевано рачуна\n170 итерација.",
  "sv": "Som standard beräknar XaoS\n170 iterationer.",
  "tr": "XaoS varsayılan olarak 170 iterasyon\nhesaplar.",
  "uk": "Типово XaoS виконує\n170 ітерацій.",
  "vi": "Mặc định, XaoS tính 170 lần lặp.",
  "zh": "XaoS 默认计算 170 次迭代。",
  "zh-TW": "XaoS 預設會計算 170 次迭代。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "In some areas you could zoom for a\nlong time without reaching this limit.",
  "cs": "V některých místech je možné\nzoomomovat poměrně dlouho bez\ndosažení limitu přesnosti",
  "de": "In gewisse Bereiche können Sie\nweit hineinzoomen, ohne inexakte\nResultate zu erhalten.",
  "es": "En algunas áreas puedes hacer zoom\ndurante bastante tiempo sin encontrar \neste límite.",
  "fr": "Dans certaines zones, on peut zoomer\ntrès longtemps sans jamais atteindre \ncette limite.",
  "hu": "Vannak olyan területek, ahová\nsokáig belenagyíthatunk anélkül, hogy\nelérnénk ezt a maximumot.",
  "it": "In alcune aree è possibile effettuare\nmolti ingrandimenti senza mai\nraggiungere questo limite.",
  "pt": "Em algumas áreas você amplia por um\nlongo tempo sem alcançar esse limite.",
  "ro": "Unele zone se pot mari mult timp\nfara a se ajunge la aceasta limita.",
  "ru": "В некоторых областях вы можете долго\nувеличивать масштаб, не достигая этого предела.",
  "ar": "في بعض المناطق يمكنك التكبير\nلفترة طويلة دون بلوغ هذا الحد.",
  "bn": "কিছু এলাকায় এই সীমায় না পৌঁছেই\nঅনেকক্ষণ জুম করা যায়।",
  "he": "באזורים מסוימים תוכלו להתקרב\nזמן רב בלי להגיע למגבלה הזו.",
  "hi": "कुछ क्षेत्रों में आप इस सीमा तक\nपहुँचे बिना लंबे समय तक ज़ूम\nकर सकते हैं।",
  "hy": "Որոշ տիրույթներում կարող եք երկար\nմոտեցնել՝ չհասնելով այս սահմանին։",
  "id": "Di beberapa area, Anda dapat memperbesar\nlama tanpa mencapai batas ini.",
  "is": "Á sumum svæðum gætirðu þysjað lengi\nán þess að ná þessum mörkum.",
  "ja": "場所によっては、この上限に達せず\n長いことズームできますが、",
  "ko": "어떤 영역에서는 이 한계에 닿지 않고\n오랫동안 확대할 수 있지만,",
  "nl": "Op sommige plekken kun je lang inzoomen\nzonder deze limiet te bereiken.",
  "pl": "W niektórych miejscach można długo\nprzybliżać, nie osiągając tego limitu.",
  "sk": "V niektorých oblastiach môžete\ndlho približovať bez dosiahnutia\ntohoto limitu.",
  "sr": "У неким областима можете дуго\nда зумирате а да не достигнете\nову границу.",
  "sv": "I vissa områden kan du zooma länge\nutan att nå denna gräns.",
  "tr": "Bazı bölgelerde bu sınıra ulaşmadan\nuzun süre yakınlaşabilirsiniz.",
  "uk": "У деяких ділянках можна довго\nнаближати, не досягаючи цієї межі.",
  "vi": "Ở một số vùng bạn có thể phóng to\nrất lâu mà chưa chạm giới hạn này.",
  "zh": "在某些区域你可以放大很久，\n都不会触及这个上限。",
  "zh-TW": "在某些區域，您可以放大很久\n都不會碰到這個上限。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
await xaos.morphView({ x: "-1.9999999999999676", y: "1.2552775948625695E-14", span: 1.523738817413e-13, spanY: 1.523758250266e-13 }, { duration: 10.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await xaos.reset();
overlay.setSubtitle({
  "en": "In other areas you get\ninexact results quite soon.",
  "cs": "V jiných místech ale \nlze dosáhnout limitu docela brzo",
  "de": "In anderen Bereichen erhalten Sie\nrelativ schnell inexakte Resultate.",
  "es": "En otras áreas obtienes resultados\ninexactos muy rápidamente.",
  "fr": "Dans d'autres zones, on peut au\ncontraire aboutir assez vite à des\nrésultats imprécis ou inexacts.",
  "hu": "Más helyeken elég hamar\npontatlan, durva részleteket kapunk.",
  "it": "In altre zone risultati inesatti sono\nraggiunti abbastanza presto.",
  "pt": "Em outras áreas você chega\na resultados inexatos mais rapidamente.",
  "ro": "In alte zone se obtin rezultate\ninexacte destul de repede.",
  "ru": "В других областях вы получите\nнеточные результаты довольно скоро.",
  "ar": "وفي مناطق أخرى تحصل على\nنتائج غير دقيقة بسرعة.",
  "bn": "অন্য এলাকায় খুব দ্রুতই\nঅনভিপ্রেত বা কম নির্ভুল ফল আসে।",
  "he": "באזורים אחרים תקבלו תוצאות\nלא מדויקות מהר מאוד.",
  "hi": "अन्य क्षेत्रों में जल्दी ही असटीक\nपरिणाम मिलने लगते हैं।",
  "hy": "Այլ տիրույթներում շատ արագ\nստանում եք ոչ ճշգրիտ արդյունքներ։",
  "id": "Di area lain, hasil kurang akurat akan\ncukup cepat terlihat.",
  "is": "Á öðrum svæðum færðu ónákvæmar\nniðurstöður mjög fljótt.",
  "ja": "すぐに不正確な結果に\nなってしまう場所もあります。",
  "ko": "다른 영역에서는 금세 부정확한\n결과가 나타납니다.",
  "nl": "Op andere plekken krijg je al snel\nonnauwkeurige resultaten.",
  "pl": "W innych bardzo szybko dostaje się\nniedokładne wyniki.",
  "sk": "V iných oblastiach dostanete\nnepresné výsledky dosť skoro.",
  "sr": "У другим областима добијате\nнетачне резултате прилично брзо.",
  "sv": "I andra områden får du inexakta\nresultat ganska snabbt.",
  "tr": "Başka bölgelerde ise oldukça çabuk\nkesin olmayan sonuçlar alırsınız.",
  "uk": "В інших неточні результати з’являються\nдуже швидко.",
  "vi": "Ở những vùng khác, kết quả nhanh\nchóng mất độ chính xác.",
  "zh": "在另一些区域，很快就会\n得到不够精确的结果。",
  "zh-TW": "但在其他區域，很快就會\n出現不夠精確的結果。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
await xaos.morphView({ x: "-1.26634765", y: "-0.0442400569", span: 1.680406370000e-05 }, { duration: 5.000, easing: ease.smoothInOut });
overlay.setSubtitle({
  "en": "Images get quite boring\nwhen this happens.",
  "cs": "výsledek je potom poněkud\njednotvárný",
  "de": "Die Bilder werden ziemlich langweilig,\nwenn dies geschieht.",
  "es": "Las imágenes se vuelven muy aburridas\ncuando esto sucede.",
  "fr": "Dans ce cas, les images perdent de\nleur netteté et deviennent ennuyeuses.",
  "hu": "Ilyenkor a kép kevésbé látványos.",
  "it": "Le immagini, in questo caso,\nnon sono molto interessanti.",
  "pt": "As imagens tornam-se feias\nquando isso acontece",
  "ro": "Imaginile devin destul de\nplictisitoare cand se intampla acest\nlucru.",
  "ru": "Изображения становятся довольно\nскучными, когда это происходит.",
  "ar": "تصبح الصور مملة جداً\nعندما يحدث ذلك.",
  "bn": "এমন হলে ছবিগুলো বেশ\nএকঘেয়ে হয়ে যায়।",
  "he": "התמונות נעשות משעממות\nכשזה קורה.",
  "hi": "ऐसा होने पर छवियाँ काफ़ी\nउबाऊ हो जाती हैं।",
  "hy": "Երբ դա տեղի է ունենում, պատկերները\nբավականին ձանձրալի են դառնում։",
  "id": "Gambar menjadi agak membosankan ketika\nhal ini terjadi.",
  "is": "Myndirnar verða fremur leiðinlegar\nþegar það gerist.",
  "ja": "そうなると画像が\nかなり単調になってしまいます。",
  "ko": "그렇게 되면 이미지가\n꽤 지루해집니다.",
  "nl": "Afbeeldingen worden dan vrij saai.",
  "pl": "Obrazy stają się wtedy\ndość nudne.",
  "sk": "Keď sa to stane, obrazy začnú\nbyť dosť nudné.",
  "sr": "Слике постају прилично досадне\nкада се то догоди.",
  "sv": "Bilder blir ganska tråkiga\nnär detta händer.",
  "tr": "Böyle olduğunda görüntüler oldukça\nsıkıcılaşır.",
  "uk": "Тоді зображення стають\nдосить нудними.",
  "vi": "Khi đó hình ảnh trở nên\nkhá nhàm chán.",
  "zh": "发生这种情况时，\n图像会变得相当单调。",
  "zh-TW": "發生這種情況時，\n影像就會變得相當單調。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
await xaos.waitComplete();
overlay.setSubtitle({
  "en": "But after increasing the number\nof iterations, you will get lots of new\nand exciting details.",
  "cs": "Po zvýšení počtu iterací ale\nvznikne mnoho nových detailů",
  "de": "Nach erhöhen der maximalen Anzahl\nIterationen erhalten Sie neue,\ninteressante Details.",
  "es": "Pero después de aumentar el número\nde iteraciones, obtienes muchos \ndetallles nuevos e interesantes.",
  "fr": "Mais si on augmente de nouveau le\nnombre d'itérations, on retrouve de \nnouveau des tas de détails excitants.",
  "hu": "Ellenben ha az iterációk lehetséges\nmaximumát megnöveljük, nagyon sok új,\nérdekes részletet láthatunk meg.",
  "it": "Ma incrementando il numero di\niterazioni, otteniamo tanti\nnuovi ed eccitanti dettagli.",
  "pt": "Mas após acrescentar o número\nde iterações, você obterá muitos\ndetalhes novos e interessantes.",
  "ro": "Dar dupa cresterea numarului de\niteratii, se obtin multe detalii\nnoi si interesante.",
  "ru": "Но после увеличения количества\nитераций, вы получите много новых\nи интересных деталей.",
  "ar": "لكن بعد زيادة عدد التكرارات،\nستحصل على الكثير من التفاصيل\nالجديدة والمثيرة.",
  "bn": "তবে পুনরাবৃত্তির সংখ্যা বাড়ালে\nআপনি অনেক নতুন ও দারুণ\nসূক্ষ্ম বিবরণ পাবেন।",
  "he": "אך לאחר הגדלת מספר האיטרציות\nתגלו המון פרטים חדשים\nומרתקים.",
  "hi": "लेकिन पुनरावृत्तियों की संख्या\nबढ़ाने पर आपको कई नए और\nरोमांचक विवरण दिखेंगे।",
  "hy": "Բայց իտերացիաների թիվը մեծացնելով՝\nկստանաք բազմաթիվ նոր և\nհետաքրքիր մանրամասներ։",
  "id": "Tetapi setelah jumlah iterasi ditambah,\nAnda akan melihat banyak detail baru\nyang menarik.",
  "is": "En með því að auka fjölda ítrana\nfærðu fullt af nýjum og spennandi\nsmáatriðum.",
  "ja": "しかし反復回数を増やせば、\n新しくて面白い細部が\nたくさん現れてきます。",
  "ko": "하지만 반복 횟수를 늘리면\n새롭고 흥미로운 세부 모습들이\n수없이 드러납니다.",
  "nl": "Maar als je het aantal iteraties\nverhoogt, verschijnen er veel nieuwe\nen boeiende details.",
  "pl": "Lecz po zwiększeniu liczby iteracji\npojawi się mnóstwo nowych,\nciekawych szczegółów.",
  "sk": "Po zvýšení počtu iterácií však\nzískate veľa nových a vzrušujúcich\ndetailov.",
  "sr": "Али повећањем броја итерација\nдобићете много нових и узбудљивих\nдетаља.",
  "sv": "Men om du ökar antalet iterationer\nfår du massor av nya och\nspännande detaljer.",
  "tr": "Ama iterasyon sayısını artırdığınızda\npek çok yeni ve heyecan verici ayrıntı\nelde edersiniz.",
  "uk": "Але збільшивши кількість ітерацій,\nви отримаєте багато нових і цікавих\nдеталей.",
  "vi": "Nhưng sau khi tăng số lần lặp,\nbạn sẽ thấy thêm rất nhiều\nchi tiết mới đầy thú vị.",
  "zh": "但只要增加迭代次数，\n就能看到许多精彩的新细节。",
  "zh-TW": "不過只要提高迭代次數，\n就能顯現出許多\n全新又精彩的細節。",
}, { pos: "bottom", align: "center" });
await xaos.setMaxIterations(400);
await overlay.textSleep();
await xaos.reset();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "Other fractals in XaoS are\ncalculated using different formulae\nand bailout tests, but the method\nis basically the same.",
  "cs": "Ostatní fraktály v XaoSovi\njsou počítáný pomocí jiných formulí\na bailout testů, ale základní\npostup je stejný",
  "de": "Andere Fraktale in XaoS werden mit\nanderen Formeln und Bailout-Tests\nberechnet, die Methode bleibt aber\ngrundsätzlich die selbe.",
  "es": "Otros fractales en XaoS son \ncalculados usando diferentes formulas\ny pruebas de borde, pero el método es \nbásicamente el mismo.",
  "fr": "Les autres fractales de XaoS sont\ncalculées à partir de formules et de \ntests de sortie différents, mais la \nméthode est toujours à peu près \nla même.",
  "hu": "A XaoS program többi fraktáljához\nmás formulák és kilépési tesztek\ntartoznak, de a számolási eljárás\nlényegében ugyanez mindenütt.",
  "it": "Gli altri frattali in XaoS sono\ncalcolati usando differenti formule\ne test di bailout, ma il metodo\nutilizzato è principalmente lo stesso.",
  "pt": "Outros fractais no XaoS são\ncalculados por fórmulas diferentes\ne testes bailout, mas o método\né basicamente o mesmo.",
  "ro": "Alti fractali din XaoS se\ncalculeaza folosind alte formule si alte\nteste de salvare (bailout), dar la baza\neste aceeasi metoda.",
  "ru": "Другие фракталы в XaoS\nрассчитываются с использованием\nразличных формул и тестов по\nспасению, но метод в основном\nтакой же.",
  "ar": "تُحسب الفركتلات الأخرى في XaoS\nباستخدام صيغ واختبارات هروب مختلفة،\nلكن الطريقة واحدة في الأساس.",
  "bn": "XaoS-এর অন্যান্য ফ্র্যাক্টাল ভিন্ন সূত্র\nও বেইলআউট পরীক্ষা ব্যবহার করে,\nকিন্তু পদ্ধতি মূলত একই।",
  "he": "פרקטלים אחרים ב-XaoS מחושבים\nבעזרת נוסחאות ומבחני בריחה שונים,\nאך השיטה בעיקרה זהה.",
  "hi": "XaoS के अन्य फ्रैक्टल अलग सूत्रों\nऔर बेलआउट परीक्षणों से गिने जाते हैं,\nपर मूल विधि एक जैसी ही है।",
  "hy": "XaoS-ի այլ ֆրակտալները հաշվվում են\nտարբեր բանաձևերով և bailout\nթեստերով, բայց մեթոդը նույնն է։",
  "id": "Fraktal lain di XaoS dihitung dengan\nrumus dan uji bailout berbeda, tetapi\nmetodenya pada dasarnya sama.",
  "is": "Aðrir fraktalar í XaoS eru reiknaðir\nmeð öðrum formúlum og flóttaprófum,\nen aðferðin er í grundvallaratriðum\nsú sama.",
  "ja": "XaoSの他のフラクタルも、\n公式や脱出判定こそ異なりますが、\n基本的な方法は同じです。",
  "ko": "XaoS의 다른 프랙탈도 공식과\n탈출 판정은 다르지만,\n기본적인 방법은 같습니다.",
  "nl": "Andere fractals in XaoS gebruiken\nandere formules en bailout-tests, maar\nde methode is in principe gelijk.",
  "pl": "Inne fraktale w XaoS używają innych\nwzorów i testów ucieczki, ale sama\nmetoda jest w zasadzie taka sama.",
  "sk": "Ostatné fraktály v XaoS sa počítajú\npomocou iných vzorcov a testov úniku,\nno metóda je v zásade rovnaká.",
  "sr": "Други фрактали у XaoS-у рачунају се\nдругачијим формулама и тестовима\nбекства, али је метод у основи исти.",
  "sv": "Andra fraktaler i XaoS beräknas med\nolika formler och flyktvillkor, men\nmetoden är i grunden densamma.",
  "tr": "XaoS'taki diğer fraktallar farklı\nformüller ve kaçış testleriyle\nhesaplanır, ama yöntem temelde aynıdır.",
  "uk": "Інші фрактали у XaoS використовують\nінші формули та тести втечі, але\nсам метод по суті такий самий.",
  "vi": "Các phân hình khác trong XaoS dùng\ncông thức và điều kiện thoát khác,\nnhưng phương pháp cơ bản vẫn vậy.",
  "zh": "XaoS 中的其他分形使用\n不同的公式和逃逸测试，\n但基本方法是相同的。",
  "zh-TW": "XaoS 中的其他碎形\n使用的是不同的公式與逃逸測試，\n但基本原理是相同的。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "So many calculations are required\nthat XaoS performs lots of\noptimizations.\n\nYou might want to read about\nthese in the documentation.",
  "cs": "Tento postup je náročný\nna výkon počítače. XaoS\nmá mnoho optimalizací o kerých\nse můžete dočíst v dokumentaci",
  "de": "Es sind so viele Berechnungen notwendig,\ndass XaoS viele Optimierungen\nvornehmen muss.\n\nMehr Informationen darüber finden Sie\nin der Dokumentation",
  "es": "Se requiere mucho cálculo para\nque XaoS realice muchas optimizaciones.\n\nPuedes leer más sobre esto, en la \ndocumentación.",
  "fr": "Il y a une telle quantité de calculs\nà accomplir que XaoS doit effectuer\ndes tas d'optimisations pour gagner\ndu temps...\n\nSi vous le souhaitez, vous pouvez lire\nplus de détails dans la documentation.",
  "hu": "Olyan sok számításra van szükség,\nhogy a XaoS programba számos\noptimalizációs eljárást is\nbe kellett építeni.\n\nEzekről az eljárásokról részletesen a\ndokumentációban olvashat az\nérdeklődő felhasználó.",
  "it": "Sono richiesti così tanti calcoli\nche XaoS deve eseguire molte\nottimizzazioni.\n\nPer maggiori dettagli a riguardo\nconsultare la documentazione",
  "pt": "Então muitos cálculos são necessários\npara que o Xaos execute muitas\notimizações.\n\nVocê pode ler sobre\nisso na documentação",
  "ro": "Deoarece este nevoie de atat de multe\ncalcule, XaoS face foarte multe\noptimizari.\n\nDaca doriti, puteti citi despre acestea\nîn documentație",
  "ru": "Требуется так много\nвычислений, что XaoS\nвыполняет много оптимизаций.\n\nВы можете прочитать об\nэтом в документации.",
  "ar": "تُطلب حسابات كثيرة جداً لدرجة أن\nXaoS يُجري الكثير من التحسينات.\n\nقد ترغب في قراءة المزيد\nعنها في التوثيق.",
  "bn": "এত বেশি হিসাব দরকার হয় যে XaoS\nঅনেক অপ্টিমাইজেশন করে।\n\nডকুমেন্টেশনে এ সম্পর্কে\nআরও পড়তে পারেন।",
  "he": "נדרשים כל כך הרבה חישובים\nש-XaoS מבצעת שלל אופטימיזציות.\n\nתוכלו לקרוא עליהן\nבתיעוד.",
  "hi": "इतनी अधिक गणनाएँ लगती हैं कि XaoS\nकई ऑप्टिमाइज़ेशन करता है।\n\nइनके बारे में आप दस्तावेज़ों\nमें पढ़ सकते हैं।",
  "hy": "Պահանջվում են այնքան շատ հաշվարկներ,\nոր XaoS-ը կատարում է բազմաթիվ\nօպտիմալացումներ։\n\nԴրանց մասին կարող եք կարդալ\nփաստաթղթերում։",
  "id": "Saking banyaknya perhitungan, XaoS\nmelakukan banyak optimasi.\n\nBaca selengkapnya di dokumentasi.",
  "is": "Svo margir útreikningar eru nauðsynlegir\nað XaoS framkvæmir fjölda bestana.\n\nÞú getur lesið um þær í\nleiðbeiningunum.",
  "ja": "非常に多くの計算が必要なため、\nXaoSはさまざまな最適化を\n行っています。\n\n詳しくはドキュメントをご覧ください。",
  "ko": "계산량이 매우 많기 때문에\nXaoS는 수많은 최적화를 수행합니다.\n\n자세한 내용은 문서에서\n확인해 보십시오.",
  "nl": "Er is zo veel rekenwerk nodig dat XaoS\nvele optimalisaties toepast.\n\nLees daarover meer in de documentatie.",
  "pl": "Potrzeba tak wielu obliczeń,\nże XaoS stosuje liczne optymalizacje.\n\nWięcej na ten temat znajdziesz\nw dokumentacji.",
  "sk": "Vyžaduje sa toľko výpočtov, že XaoS\nvykonáva množstvo optimalizácií.\n\nMôžete si o nich prečítať\nv dokumentácii.",
  "sr": "Потребно је толико прорачуна да XaoS\nкористи многе оптимизације.\n\nО њима можете прочитати\nу документацији.",
  "sv": "Det krävs så många beräkningar att\nXaoS utför mängder av optimeringar.\n\nDu kan läsa om dessa i\ndokumentationen.",
  "tr": "O kadar çok hesaplama gerekir ki XaoS\npek çok iyileştirme uygular.\n\nBunları belgelerde okuyabilirsiniz.",
  "uk": "Потрібно стільки обчислень, що XaoS\nзастосовує безліч оптимізацій.\n\nПро них можна почитати\nв документації.",
  "vi": "Do cần quá nhiều phép tính nên XaoS\nthực hiện rất nhiều tối ưu hóa.\n\nBạn có thể đọc thêm về chúng\ntrong tài liệu hướng dẫn.",
  "zh": "所需计算量如此庞大，\n因此 XaoS 做了大量优化。\n\n你可以在文档中了解更多。",
  "zh-TW": "由於需要如此龐大的運算量，\nXaoS 實作了許多最佳化技術。\n\n您不妨到說明文件中閱讀相關介紹。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
