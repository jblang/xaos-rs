// Converted from XaoS tutorial/phoenix.xaf
// SPDX-License-Identifier: GPL-2.0-or-later

await xaos.reset();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "An introduction to fractals\n\nChapter 6-Phoenix",
  "cs": "Úvod do fraktálů\n\nČást šestá - Phoenix",
  "de": "Fraktale - Eine Einführung\n\nKapitel 6 - Phoenix",
  "es": "Una introducción a los fractales\n\nCapítulo 6 - Phoenix",
  "fr": "Une introduction aux fractales\n\nChapitre 6 - Phoenix",
  "hu": "Bevezetés a fraktálok világába\n\n6. fejezet\nPhoenix",
  "it": "Una introduzione ai frattali\n\nCapitolo 6-Phoenix",
  "pt": "Uma introdução aos fractais\n\nChapter 6-Phoenix",
  "ro": "Fractali -O introducere\n\nCapitolul 6-Phoenix",
  "ru": "Введение в фракталы\n\nГлава 6-Феникс",
  "ar": "مقدمة في الفركتلات\n\nالفصل 6 - Phoenix",
  "bn": "ফ্র্যাক্টালের পরিচিতি\n\nঅধ্যায় ৬ - Phoenix",
  "he": "מבוא לפרקטלים\n\nפרק 6 - פיניקס",
  "hi": "फ्रैक्टल का परिचय\n\nअध्याय 6 - फ़ीनिक्स",
  "hy": "Ներածություն ֆրակտալների մասին\n\nԳլուխ 6 - Phoenix",
  "id": "Pengantar fraktal\n\nBab 6 - Phoenix",
  "is": "Kynning á fraktölum\n\n6. kafli – Phoenix",
  "ja": "フラクタル入門\n\n第6章 - フェニックス",
  "ko": "프랙탈 입문\n\n6장 - 피닉스",
  "nl": "Een inleiding tot fractals\n\nHoofdstuk 6 - Phoenix",
  "pl": "Wprowadzenie do fraktali\n\nRozdział 6 — Phoenix",
  "sk": "Úvod do fraktálov\n\nKapitola 6 – Phoenix",
  "sr": "Увод у фрактале\n\nПоглавље 6 – Phoenix",
  "sv": "En introduktion till fraktaler\n\nKapitel 6 – Phoenix",
  "tr": "Fraktallara giriş\n\nBölüm 6 - Phoenix",
  "uk": "Вступ до фракталів\n\nРозділ 6 — Phoenix",
  "vi": "Nhập môn phân hình (fractal)\n\nChương 6 - Phoenix",
  "zh": "分形入门\n\n第 6 章 - Phoenix",
  "zh-TW": "碎形簡介\n\n第 6 章－鳳凰（Phoenix）",
}, { pos: "center", align: "center" });
await sleep(5.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1792966073, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setJuliaMode(false);
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.379", y: "0.2916", span: 3.284000000000e+00 });
overlay.display();
overlay.setSubtitle({
  "en": "This is the Mandelbrot set for\na formula known as Phoenix.",
  "cs": "Toto je Mandelbrotova množina\npro formuli známou jako Phoenix",
  "de": "Dies ist die Mandelbrotmenge\nder Formel namens \"Phoenix\".",
  "es": "Este es el conjunto Mandelbrot para\nuna fórmula conocida como Phoenix.",
  "fr": "Ceci est l'ensemble de Mandelbrot\npour la formule nommée Phoenix",
  "hu": "Az ábrán a Phoenix nevű formulához\ntartozó Mandelbrot-halmaz látható.",
  "it": "Questo è l'insieme di Mandelbrot\ndi una formula conosciuta come Phoenix.",
  "pt": "Este é o conjunto Mandelbrot para\na fórmula conhecida como Phoenix.",
  "ro": "Aceasta este multimea Mandelbrot\npentru o formula conoscuta ca Phoenix.",
  "ru": "Это множество Мандельброта для\nформулы, известной как Феникс.",
  "ar": "هذه هي مجموعة Mandelbrot\nلصيغة تُعرف باسم Phoenix.",
  "bn": "এটি Phoenix নামে পরিচিত\nএকটি সূত্রের Mandelbrot সেট।",
  "he": "זוהי קבוצת מנדלברוט עבור\nנוסחה המכונה פיניקס.",
  "hi": "यह फ़ीनिक्स नामक सूत्र का\nमैंडलब्रॉट सेट है।",
  "hy": "Սա Phoenix անունով հայտնի բանաձևի\nMandelbrot բազմությունն է։",
  "id": "Ini adalah himpunan Mandelbrot untuk\nrumus yang dikenal sebagai Phoenix.",
  "is": "Þetta er Mandelbrot-mengið fyrir\nformúlu sem nefnist Phoenix.",
  "ja": "これはフェニックスと呼ばれる公式の\nマンデルブロ集合です。",
  "ko": "이것은 피닉스라 알려진 공식의\n만델브로트 집합입니다.",
  "nl": "Dit is de Mandelbrot-verzameling voor\neen formule die Phoenix heet.",
  "pl": "To jest zbiór Mandelbrota dla\nwzoru znanego jako Phoenix.",
  "sk": "Toto je Mandelbrotova množina\npre vzorec známy ako Phoenix.",
  "sr": "Ово је Манделбротов скуп за формулу\nпознату као Phoenix.",
  "sv": "Detta är Mandelbrotmängden för\nen formel som kallas Phoenix.",
  "tr": "Bu, Phoenix olarak bilinen formülün\nMandelbrot kümesidir.",
  "uk": "Це множина Мандельброта для\nформули, відомої як Phoenix.",
  "vi": "Đây là tập Mandelbrot của\nmột công thức gọi là Phoenix.",
  "zh": "这是一个名为 Phoenix 的\n公式所对应的 Mandelbrot 集。",
  "zh-TW": "這是稱為鳳凰（Phoenix）之公式\n所對應的曼德布洛特集合。",
}, { pos: "bottom", align: "center" });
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
overlay.setSubtitle({
  "en": "It looks different than the other\nfractals in XaoS, but some similarity\nto the Mandelbrot set can be found:",
  "cs": "Vypadá trochu jinak než\nostatní fraktály v XaoSovi ale je\nmožne najít jistou podobnost\ns Mandelbrotovou množinou",
  "de": "Sie sieht anders aus als die anderen\nFraktale in XaoS, aber man kann einige\nÄhnlichkeiten zur Mandelbrotmenge\ndarin finden.",
  "es": "Parece muy diferente a otros fractales\nen XaoS, pero se puede encontrar alguna \nsimilitud con el conjunto Mandelbrot.",
  "fr": "Elles est très différente\ndes autres formules disponibles\ndans XaoS, mais elle ressemble\npar certains côtés à l'ensemble\nde Mandelbrot",
  "hu": "Nem hasonlít a XaoS programban\nlátható többi fraktálhoz, de van némi\nhasonlóság a Mandelbrot-halmaz\nés eközött:",
  "it": "Sembra diverso dagli altri frattali\ndi XaoS, ma è possibile trovare alcune\nsomiglianze con l'insieme di Mandelbrot:",
  "pt": "Ele é diferente dos outros\nfractais do XaoS, mas alguma semelhança\ncom o Mandelbrot pode ser vista:",
  "ro": "Arata altfel decat ceilalti fractali\ndin XaoS, dar se poate gasi o anumita\nasemanare cu multimea Mandelbrot:",
  "ru": "Он выглядит иначе, чем другие\nфракталы в XaoS, но можно найти\nнекоторое сходство с множеством\nМандельброта:",
  "ar": "تبدو مختلفة عن الفركتلات الأخرى\nفي XaoS، لكن يمكن ملاحظة\nبعض التشابه مع مجموعة Mandelbrot:",
  "bn": "এটি XaoS-এর অন্যান্য ফ্র্যাক্টাল থেকে\nআলাদা দেখতে, তবে Mandelbrot সেটের\nসাথে কিছু মিল খুঁজে পাওয়া যায়:",
  "he": "היא נראית שונה מהפרקטלים\nהאחרים ב-XaoS, אך אפשר למצוא\nדמיון מסוים לקבוצת מנדלברוט:",
  "hi": "यह XaoS के अन्य फ्रैक्टल से अलग\nदिखता है, फिर भी मैंडलब्रॉट सेट से\nकुछ समानता मिल जाती है:",
  "hy": "Այն տարբերվում է XaoS-ի մյուս\nֆրակտալներից, բայց Mandelbrot-ի հետ\nորոշ նմանություններ կան.",
  "id": "Tampilannya berbeda dari fraktal lain\ndi XaoS, tetapi ada beberapa kemiripan\ndengan himpunan Mandelbrot:",
  "is": "Hann lítur öðruvísi út en aðrir\nfraktalar í XaoS, en sjá má nokkur\nlíkindi við Mandelbrot-mengið:",
  "ja": "XaoSの他のフラクタルとは\n違って見えますが、マンデルブロ集合と\nいくつか似た点があります。",
  "ko": "XaoS의 다른 프랙탈과는\n다르게 보이지만, 만델브로트 집합과\n몇 가지 비슷한 점이 있습니다:",
  "nl": "Hij ziet er anders uit dan de andere\nfractals in XaoS, maar er zijn wel\ngelijkenissen met de Mandelbrot-set:",
  "pl": "Wygląda inaczej niż pozostałe\nfraktale w XaoS, lecz widać pewne\npodobieństwo do zbioru Mandelbrota:",
  "sk": "Vyzerá inak než ostatné fraktály\nv XaoS, no istá podobnosť\ns Mandelbrotovou množinou tu je:",
  "sr": "Изгледа другачије од других фрактала\nу XaoS-у, али постоји извесна сличност\nса Манделбротовим скупом:",
  "sv": "Den ser annorlunda ut än de andra\nfraktalerna i XaoS, men vissa likheter\nmed Mandelbrotmängden finns:",
  "tr": "XaoS'taki diğer fraktallardan farklı\ngörünür, ama Mandelbrot kümesiyle\nbazı benzerlikler bulunabilir:",
  "uk": "Вона відрізняється від інших фракталів\nу XaoS, але деяку подібність\nдо множини Мандельброта все ж видно:",
  "vi": "Nó khác với các phân hình khác\ntrong XaoS, nhưng vẫn có vài điểm\ngiống với tập Mandelbrot:",
  "zh": "它看起来和 XaoS 中其他分形不同，\n但仍能找到与 Mandelbrot 集的\n一些相似之处：",
  "zh-TW": "它看起來與 XaoS 中其他的碎形不同，\n但仍能找到與曼德布洛特集合\n相似的地方：",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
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
overlay.setSubtitle({
  "en": "the Phoenix set also contains a\n\"tail\" with miniature copies of\nthe whole set,",
  "cs": "Také obsahuje \"anténu\" vepředu",
  "de": "Sie enthält ebenfalls eine \"Antenne\"\nmit Miniaturkopien der Gesamtmenge.",
  "es": "el conjunto Phoenix también tiene\nuna \"cola\" con pequeñas copias del conjunto,",
  "fr": "Elle aussi contient des copies\nréduite de la totalité",
  "hu": "a Phoenix-halmaznak is van egy\n\"farka\", mely a teljes halmaz\nminiatűr kópiáit tartalmazza,",
  "it": "L'insieme di Phoenix\ncontiene anche una \"coda\" con copie\nin miniatura dell'intero insieme,",
  "pt": "o conjunto Phoenix também contem uma\n\"cauda\" com minicópias do\nconjunto inteiro,",
  "ro": "multimea Phoenix contine si ea o\n\"coada\" cu copii in miniatura a\nintregii multimi,",
  "ru": "множество «Феникс» также содержит\n«хвост» с миниатюрными копиями\nвсего множества,",
  "ar": "تحتوي مجموعة Phoenix أيضاً على\n\"ذيل\" به نسخ مصغّرة من\nالمجموعة بأكملها،",
  "bn": "Phoenix সেটেও একটি \"লেজ\" আছে\nযাতে পুরো সেটের ছোট ছোট\nপ্রতিলিপি রয়েছে,",
  "he": "קבוצת פיניקס מכילה גם \"זנב\"\nעם עותקים זעירים של\nהקבוצה כולה,",
  "hi": "फ़ीनिक्स सेट में भी एक \"पूँछ\" होती है\nजिसमें पूरे सेट की\nनन्ही प्रतियाँ होती हैं,",
  "hy": "Phoenix-ը նույնպես ունի «պոչ»՝\nամբողջ բազմության մանրակերտ\nպատճեններով,",
  "id": "himpunan Phoenix juga memiliki \"ekor\"\ndengan salinan miniatur seluruh himpunan,",
  "is": "Phoenix-mengið hefur líka „hala“ með\nsmækkuðum eftirmyndum af öllu menginu,",
  "ja": "フェニックス集合にも、全体の\nミニチュアコピーを持つ「尾」があり、",
  "ko": "피닉스 집합에도 전체의 작은 복사본이\n달린 \"꼬리\"가 있고,",
  "nl": "de Phoenix-verzameling heeft ook een\n\"staart\" met miniatuurkopieën van\nde hele verzameling,",
  "pl": "zbiór Phoenix ma również „ogon”\nz miniaturowymi kopiami całego\nzbioru,",
  "sk": "množina Phoenix má tiež „chvost“\ns miniatúrnymi kópiami celej\nmnožiny,",
  "sr": "скуп Phoenix такође има „реп“ са\nминијатурним копијама целог скупа,",
  "sv": "Phoenixmängden har också en ”svans”\nmed miniatyrkopior av hela mängden,",
  "tr": "Phoenix kümesi de tüm kümenin\nminyatür kopyalarını taşıyan bir\n\"kuyruk\" içerir,",
  "uk": "множина Phoenix також має «хвіст»\nіз мініатюрними копіями всієї\nмножини,",
  "vi": "tập Phoenix cũng có một \"đuôi\"\nchứa các bản sao thu nhỏ của\ntoàn bộ tập,",
  "zh": "Phoenix 集也有一条“尾巴”，\n里面带着整个集合的微缩副本，",
  "zh-TW": "鳳凰集合同樣有一條「尾巴」，\n上面帶著整個集合的迷你複製品，",
}, { pos: "bottom", align: "center" });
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
overlay.setSubtitle({
  "en": "there is still a correspondence of\n\"theme\" between the Mandelbrot\nversion and the Julias,",
  "cs": "Pořád téma Jiliovy množiny\nodpovídá tématu kolem zvoleného bodu,",
  "de": "Es gibt auch thematische Zusammenhänge\nzwischen den Juliamengen und der\nMandelbrot-Version.",
  "es": "hay todavía una correspondencia de\n\"tema\" entre la versión Mandelbrot y los\nJulias,",
  "fr": "Il y a toujours des correspondances de\nthème entre les Julias et leur point\nde départ.",
  "hu": "s láthatóan a Mandelbrot- és\nJulia-témákban is van hasonlatosság,",
  "it": "esiste ancora una corrispondenza di\n\"tema\" tra la versione Mandelbrot\ne gli Julia,",
  "pt": "há ainda uma correspondência do\n\"tema\" entre a versão Mandelbrot\ne a versão Julia,",
  "ro": "exista totusi o corespondenta\nde \"tema\" intre versiunea Mandelbrot\nsi multimile Julia,",
  "ru": "всё ещё есть соответствие «темы»\nмежду версиями Мандельброта и\nЖюлиа,",
  "ar": "ولا يزال هناك توافق في \"الطابع\"\nبين نسخة Mandelbrot\nومجموعات Julia،",
  "bn": "Mandelbrot সংস্করণ ও Julia-গুলোর\nমধ্যে নকশার সামঞ্জস্য এখনও থাকে,",
  "he": "עדיין קיימת התאמה של\n\"מוטיב\" בין גרסת מנדלברוט\nלקבוצות ז'וליה,",
  "hi": "मैंडलब्रॉट संस्करण और जूलिया के बीच\nअभी भी \"थीम\" का मेल\nपाया जाता है,",
  "hy": "Mandelbrot տարբերակի և Julia-ների\nմիջև դեռ կա «թեմատիկ»\nհամապատասխանություն,",
  "id": "masih ada kesesuaian \"tema\" antara\nversi Mandelbrot dan himpunan Julia-nya,",
  "is": "það er enn samsvörun í „þema“ á\nmilli Mandelbrot-útgáfunnar og\nJulia-mengjanna,",
  "ja": "マンデルブロ版とジュリア版の間には\nやはり「テーマ」の対応があります。",
  "ko": "만델브로트 버전과 줄리아 버전 사이에는\n여전히 \"주제\"의 대응이 있습니다.",
  "nl": "er is nog steeds een overeenkomst in\n\"thema\" tussen de Mandelbrot-versie\nen de Julia's,",
  "pl": "nadal zachodzi zgodność „motywu”\nmiędzy wersją Mandelbrota\na zbiorami Julii,",
  "sk": "stále platí súvislosť „motívu“\nmedzi verziou Mandelbrot\na Juliovými množinami,",
  "sr": "још увек постоји веза у „теми“\nизмеђу Манделбротове верзије\nи Јулијевих скупова,",
  "sv": "det finns fortfarande en ”tematisk”\nmotsvarighet mellan Mandelbrot-\nversionen och Juliamängderna,",
  "tr": "Mandelbrot sürümü ile Julia'lar\narasında hâlâ bir \"tema\" ilişkisi\nvardır,",
  "uk": "між версією Мандельброта та\nмножинами Жюліа зберігається\nвідповідність «мотиву»,",
  "vi": "vẫn có sự tương ứng về \"chủ đề\"\ngiữa phiên bản Mandelbrot\nvà các tập Julia,",
  "zh": "它的 Mandelbrot 版本与\nJulia 集之间依然存在\n“主题”上的对应关系，",
  "zh-TW": "曼德布洛特版本與茱莉亞集合之間\n也仍然存在「主題」上的對應，",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "but the Julias are very different.",
  "cs": "ale Juliovy množiny vypadají\ndocela jinak",
  "de": "Aber die Juliamengen\nsind sehr verschieden.",
  "es": "pero los Julias son muy diferentes.",
  "fr": "Mais les Julias sont très différents",
  "hu": "ellenben a Julia-halmazok\negészen másak, mint\nMandelbrot-szerű megfelelőik.",
  "it": "ma gli Julia risultano molto diversi.",
  "pt": "mas os Julia são muito diferentes.",
  "ro": "dar multimie Julia sunt foarte diferite.",
  "ru": "но Жюлиа очень разные.",
  "ar": "لكن مجموعات Julia مختلفة جداً.",
  "bn": "কিন্তু Julia-গুলো বেশ আলাদা।",
  "he": "אך קבוצות ז'וליה שונות מאוד.",
  "hi": "लेकिन जूलिया सेट बहुत अलग हैं।",
  "hy": "բայց Julia-ները շատ տարբեր են։",
  "id": "tetapi himpunan Julia-nya sangat berbeda.",
  "is": "en Julia-mengin eru mjög ólík.",
  "ja": "ただしジュリア集合の形は\n大きく異なります。",
  "ko": "하지만 줄리아 집합의 모습은\n매우 다릅니다.",
  "nl": "maar de Julia's zijn heel anders.",
  "pl": "jednak same zbiory Julii są zupełnie inne.",
  "sk": "no jej Juliove množiny sú veľmi iné.",
  "sr": "али су Јулијеви скупови веома\nдругачији.",
  "sv": "men Juliamängderna är mycket olika.",
  "tr": "ama Julia kümeleri çok farklıdır.",
  "uk": "але самі множини Жюліа дуже інші.",
  "vi": "nhưng các tập Julia lại rất khác biệt.",
  "zh": "但它的 Julia 集非常不同。",
  "zh-TW": "不過它的茱莉亞集合則大不相同。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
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
overlay.display();
