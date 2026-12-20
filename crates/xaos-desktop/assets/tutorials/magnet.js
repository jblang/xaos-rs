// Converted from XaoS tutorial/magnet.xaf
// SPDX-License-Identifier: GPL-2.0-or-later

await xaos.reset();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "An introduction to fractals\n\nChapter 8-Magnet",
  "ar": "مقدمة في الفركتلات\n\nالفصل 8 - Magnet",
  "bn": "ফ্র্যাক্টালের পরিচিতি\n\nঅধ্যায় ৮ - Magnet",
  "cs": "Úvod do fraktálů\n\nČást osmá - Magnet",
  "de": "Fraktale - Eine Einführung\n\nKapitel 8 - Magnet",
  "es": "Una introducción a los fractales\n\nCapítulo 8 - Magnet",
  "fr": "Une introduction aux fractales\n\nChapitre 8 - Magnet",
  "he": "מבוא לפרקטלים\n\nפרק 8 - מגנט",
  "hi": "फ्रैक्टल का परिचय\n\nअध्याय 8 - मैग्नेट",
  "hu": "Bevezetés a fraktálok világába\n\n8. fejezet\nMagnet (mágnes)",
  "hy": "Ներածություն ֆրակտալների մասին\n\nԳլուխ 8 - Magnet",
  "id": "Pengantar fraktal\n\nBab 8 - Magnet",
  "is": "Kynning á fraktölum\n\n8. kafli – Magnet",
  "it": "Una introduzione ai frattali\n\nCapitolo 8-Magnet",
  "ja": "フラクタル入門\n\n第8章 - マグネット",
  "ko": "프랙탈 입문\n\n8장 - 마그넷",
  "nl": "Een inleiding tot fractals\n\nHoofdstuk 8 - Magnet",
  "pl": "Wprowadzenie do fraktali\n\nRozdział 8 — Magnet",
  "pt": "Uma introdução aos fractais\n\nChapter 8-Magnet",
  "ro": "Fractali - O introducere\n\nCapitolul 8-Magnet",
  "ru": "Введение в фракталы\n\nГлава 8-Магнит",
  "sk": "Úvod do fraktálov\n\nKapitola 8 – Magnet",
  "sr": "Увод у фрактале\n\nПоглавље 8 – Magnet",
  "sv": "En introduktion till fraktaler\n\nKapitel 8 – Magnet",
  "tr": "Fraktallara giriş\n\nBölüm 8 - Magnet",
  "uk": "Вступ до фракталів\n\nРозділ 8 — Magnet",
  "vi": "Nhập môn phân hình (fractal)\n\nChương 8 - Magnet",
  "zh": "分形入门\n\n第 8 章 - Magnet",
  "zh-TW": "碎形簡介\n\n第 8 章－磁鐵（Magnet）",
}, { pos: "center", align: "center" });
await sleep(5.000);
overlay.display();
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("magnet");
await xaos.setAngle(0.0000);
await xaos.setColoring({ out: "iter" });
await xaos.setPlane("mu");
await xaos.setView({ x: "2.0193", y: "-1.6338", span: 1.781200000000e-01, spanY: 2.612400000000e-01 });
overlay.setSubtitle({
  "en": "This is NOT the Mandelbrot set.",
  "ar": "هذه ليست مجموعة Mandelbrot.",
  "bn": "এটি Mandelbrot সেট নয়।",
  "cs": "Toto není Mandelbrotova množina",
  "de": "Dies ist NICHT die Mandelbotmenge.",
  "es": "Este no es el conjunto Mandelbrot.",
  "fr": "Ceci n'est PAS l'ensemble de Mandelbrot",
  "he": "זו אינה קבוצת מנדלברוט.",
  "hi": "यह मैंडलब्रॉट सेट नहीं है।",
  "hu": "Ez NEM a Mandelbrot-halmaz.",
  "hy": "Սա Mandelbrot-ի բազմությունը ՉԷ։",
  "id": "Ini BUKAN himpunan Mandelbrot.",
  "is": "Þetta er EKKI Mandelbrot-mengið.",
  "it": "Questo NON è l'insieme di Mandelbrot.",
  "ja": "これはマンデルブロ集合では\nありません。",
  "ko": "이것은 만델브로트 집합이\n아닙니다.",
  "nl": "Dit is NIET de Mandelbrot-verzameling.",
  "pl": "To NIE jest zbiór Mandelbrota.",
  "pt": "Este não é o conjunto Mandelbrot.",
  "ro": "Aceasta NU ESTE multimea Mandelbrot.",
  "ru": "Это НЕ множество Мандельброта.",
  "sk": "Toto NIE JE Mandelbrotova množina.",
  "sr": "Ово НИЈЕ Манделбротов скуп.",
  "sv": "Detta är INTE Mandelbrotmängden.",
  "tr": "Bu Mandelbrot kümesi DEĞİLDİR.",
  "uk": "Це НЕ множина Мандельброта.",
  "vi": "Đây KHÔNG phải là tập Mandelbrot.",
  "zh": "这不是 Mandelbrot 集。",
  "zh-TW": "這並不是曼德布洛特集合。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.morphView({ x: "1.5", y: "0", span: 3.000000000000e+00, spanY: 4.400000000000e+00 }, { duration: 6.000, easing: ease.smoothInOut });
await xaos.waitComplete();
overlay.setSubtitle({
  "en": "This fractal is called \"magnet\"\nsince its formula comes\nfrom theoretical physics.",
  "ar": "يُسمى هذا الفركتل \"magnet\" (مغناطيس)\nلأن صيغته تأتي من\nالفيزياء النظرية.",
  "bn": "এই ফ্র্যাক্টালটির নাম \"magnet\"\nকারণ এর সূত্রটি তাত্ত্বিক\nপদার্থবিজ্ঞান থেকে এসেছে।",
  "cs": "Tento fraktál se nazývá magnet,\nprotože pochází z teoretické\nfyziky",
  "de": "Dieses Fraktal heißt \"Magnet\",\nweil seine Berechnungsformel aus\nder theoretischen Physik kommt.",
  "es": "Este fractal se llama \"magnet\"\nya que su fórmula viene de la\nfísica teórica.",
  "fr": "Cette fractale est appellée Magnet\ncar elle provient d'une formule\nde physique théorique",
  "he": "פרקטל זה נקרא \"מגנט\"\nמשום שנוסחתו מגיעה\nמפיזיקה תיאורטית.",
  "hi": "इस फ्रैक्टल को \"मैग्नेट\" कहते हैं\nक्योंकि इसका सूत्र\nसैद्धांतिक भौतिकी से आता है।",
  "hu": "Az itt látható fraktált \"mágnesnek\"\nhívják, mivel a képletét a kísérleti\nfizikából vették át.",
  "hy": "Այս ֆրակտալը կոչվում է «magnet»,\nքանի որ դրա բանաձևը գալիս է\nտեսական ֆիզիկայից։",
  "id": "Fraktal ini disebut \"Magnet\" karena\nrumusnya berasal dari fisika teoretis.",
  "is": "Þessi fraktall kallast „magnet“\nþar sem formúla hans kemur úr\nfræðilegri eðlisfræði.",
  "it": "Questo frattale è chiamato \"magnet\"\nperchè la sua formula viene\ndalla fisica teorica.",
  "ja": "公式が理論物理学に由来するため、\n「マグネット（磁石）」と呼ばれます。",
  "ko": "공식이 이론물리학에서 비롯되어\n\"마그넷(자석)\"이라 불립니다.",
  "nl": "Deze fractal heet \"Magnet\" omdat\nzijn formule afkomstig is uit de\ntheoretische natuurkunde.",
  "pl": "Ten fraktal nazywa się „magnet”,\nponieważ jego wzór pochodzi\nz fizyki teoretycznej.",
  "pt": "Este fractal é chamado \"magnet\"\nporque sua fórmula vem\nda física teórica.",
  "ro": "Acest fractal se numeste \"magnet\"\npentru ca formula lui provine din\nfizica teoretica.",
  "ru": "Этот фрактал называется «магнитом»,\nпоскольку его формула исходит из\nтеоретической физики.",
  "sk": "Tento fraktál sa volá „Magnet“,\npretože jeho vzorec pochádza\nz teoretickej fyziky.",
  "sr": "Овај фрактал се зове „Magnet“\nјер његова формула потиче\nиз теоријске физике.",
  "sv": "Denna fraktal kallas ”magnet”\neftersom dess formel kommer från\nteoretisk fysik.",
  "tr": "Bu fraktal, formülü teorik fizikten\ngeldiği için \"magnet\" (mıknatıs)\nolarak adlandırılır.",
  "uk": "Цей фрактал називається «magnet»,\nоскільки його формула походить\nіз теоретичної фізики.",
  "vi": "Phân hình này được gọi là \"magnet\"\nvì công thức của nó bắt nguồn\ntừ vật lý lý thuyết.",
  "zh": "这个分形叫做“magnet”（磁体），\n因为它的公式来自理论物理。",
  "zh-TW": "這個碎形稱為「磁鐵（Magnet）」，\n因為它的公式源自理論物理學。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "It is derived from the study\nof theoretical lattices in the\ncontext of magnetic renormalization\ntransformations.",
  "ar": "وهو مشتق من دراسة الشبيكات النظرية\nفي سياق تحويلات\nإعادة التطبيع المغناطيسية.",
  "bn": "এটি চৌম্বক পুনঃস্বাভাবিকীকরণ রূপান্তরের\nপ্রেক্ষাপটে তাত্ত্বিক ল্যাটিস\nঅধ্যয়ন থেকে উদ্ভূত।",
  "cs": "Vychází ze studie\nmagnetických renormalizačních\ntransformací",
  "de": "Es stammt aus der Erforschung\ntheoretischer Gitterstrukturen\nauf dem Gebiet magnetischer\nRenormalisierungstransformationen.",
  "es": "Es derivado del estudio\nde rejillas teóricas en el contexto\nde transformaciones magnéticas.",
  "fr": "dérivé de l'étude des\nchamps magnétiques",
  "he": "הוא נגזר מחקר סריגים\nתיאורטיים בהקשר של\nטרנספורמציות רנורמליזציה מגנטיות.",
  "hi": "यह चुंबकीय पुनर्सामान्यीकरण\nरूपांतरण के संदर्भ में सैद्धांतिक\nजालकों के अध्ययन से निकला है।",
  "hu": "Mágneses renormalizációs\ntranszformációkkal kapcsolatos\nelméleti rácsok tanulmányozásakor\nfedezték fel.",
  "hy": "Այն ստացվել է մագնիսական\nվերանորմավորման ձևափոխությունների\nհամատեքստում տեսական ցանցերի\nուսումնասիրությունից։",
  "id": "Rumus ini diturunkan dari studi kisi\nteoretis dalam konteks transformasi\nrenormalisasi magnetik.",
  "is": "Hún er leidd af rannsóknum á\nfræðilegum grindum í samhengi við\nendurnormunarvarpanir í segulfræði.",
  "it": "Deriva dallo studio di reticoli teorici\nnel contesto delle trasformazioni di\nrinormalizzazione magnetica.",
  "ja": "磁気繰り込み変換の文脈における\n理論格子の研究から導かれた\n公式なのです。",
  "ko": "자기 재규격화 변환의 맥락에서\n이론적 격자를 연구하던 중\n도출된 공식입니다.",
  "nl": "Hij komt uit het onderzoek naar\ntheoretische roosters bij magnetische\nrenormalisatietransformaties.",
  "pl": "Wywodzi się z badań nad sieciami\nteoretycznymi w kontekście\ntransformacji renormalizacji\nmagnetycznej.",
  "pt": "Ele é derivado do estudo\nda teoria das estruturas no\ncontexto da renomartização magnética\ndas transformações.",
  "ro": "Este derivat din studiul\nlaticelor teoretice in contextul\ntransformarilor renormalizatoare\nmagnetice.",
  "ru": "Он получен из исследования\nтеоретических решеток в\nконтексте магнитных\nпреобразований перенормировки.",
  "sk": "Je odvodený zo štúdia teoretických\nmriežok v súvislosti s magnetickými\nrenormalizačnými transformáciami.",
  "sr": "Изведен је из проучавања теоријских\nрешетки у контексту магнетних\nренормализационих трансформација.",
  "sv": "Den härleds från studier av\nteoretiska gitter i samband med\nmagnetiska renormaliserings-\ntransformationer.",
  "tr": "Manyetik renormalizasyon dönüşümleri\nbağlamında teorik örgülerin\nincelenmesinden türetilmiştir.",
  "uk": "Її виведено під час вивчення\nтеоретичних ґраток у контексті\nмагнітних перетворень\nренормалізації.",
  "vi": "Nó xuất phát từ nghiên cứu\ncác mạng tinh thể lý thuyết trong\ncác phép biến đổi tái chuẩn hóa\ntừ tính.",
  "zh": "它源自磁重整化变换\n背景下的理论晶格研究。",
  "zh-TW": "它是從磁重整化轉換\n相關的理論晶格研究中\n推導出來的。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ algo: "xaos-0", seed: 2104064959, phase: 0.0000 });
await xaos.setFormula("magnet");
await xaos.setAngle(-361.0000);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setPlane("mu");
await xaos.setView({ x: "1.847209822", y: "-1.339254931", span: 7.031666521000e-06, spanY: 1.031311090000e-05 });
overlay.setSubtitle({
  "en": "Its similarity to the Mandelbrot set\nis interesting since this is a real\nworld formula.",
  "ar": "تشابهه مع مجموعة Mandelbrot\nمثير للاهتمام لأنها صيغة\nمن العالم الحقيقي.",
  "bn": "Mandelbrot সেটের সাথে এর মিলটি\nআকর্ষণীয় কারণ এটি বাস্তব জগতের\nএকটি সূত্র।",
  "cs": "Podobnost s Mandelbrotovou\nmnožinou je zajímavá, protože to\nuž není pouze matematická hřička.",
  "de": "Seine Ähnlichkeit mit der Mandelbrotmenge\nist interessant, weil dies eine Formel\naus der realen Welt ist.",
  "es": "Su similitud con el conjunto\nMandelbrot es interesante debido a que\nes una fórmula del mundo real.",
  "fr": "Sa similarité \navec l'ensemble de Mandelbrot\nest intéressante car elle\nvient du monde réel.",
  "he": "הדמיון שלו לקבוצת מנדלברוט\nמעניין במיוחד משום שזו נוסחה\nמן העולם האמיתי.",
  "hi": "मैंडलब्रॉट सेट से इसकी समानता\nरोचक है क्योंकि यह वास्तविक\nदुनिया का सूत्र है।",
  "hu": "Azért is érdekes a\nMandelbrot-halmazhoz való hasonlósága,\nmert a fraktált előállító formula\na valóságban is előfordul.",
  "hy": "Mandelbrot-ի հետ նրա նմանությունը\nհետաքրքիր է, քանի որ սա իրական\nաշխարհի բանաձև է։",
  "id": "Kemiripannya dengan himpunan Mandelbrot\nmenarik karena ini adalah rumus dunia\nnyata.",
  "is": "Líkindi hans við Mandelbrot-mengið eru\náhugaverð þar sem þetta er formúla\núr raunveruleikanum.",
  "it": "La sua somiglianza con l'insieme di\nMandelbrot è interessante, visto che\nè una formula del mondo reale.",
  "ja": "現実世界の公式でありながら、\nマンデルブロ集合に似ている点が\n非常に興味深いところです。",
  "ko": "현실 세계의 공식임에도 만델브로트\n집합과 닮았다는 점이 흥미롭습니다.",
  "nl": "De gelijkenis met de Mandelbrot-set is\nboeiend, aangezien dit een formule\nuit de echte wereld is.",
  "pl": "Jego podobieństwo do zbioru Mandelbrota\njest ciekawe, bo to wzór\nz rzeczywistego świata.",
  "pt": "Sua semelhança com o conjunto Mandelbrot\né interessante porque é uma\nfórmula do mundo real.",
  "ro": "Asemanarea sa cu multimea Mandelbrot\neste interesanta deoarece este o\nformula din lumea reala.",
  "ru": "Его сходство с множеством\nМандельброта интересно,\nпоскольку это формула реального мира.",
  "sk": "Jeho podobnosť s Mandelbrotovou\nmnožinou je zaujímavá, keďže ide\no vzorec zo skutočného sveta.",
  "sr": "Његова сличност са Манделбротовим\nскупом је занимљива јер је ово\nформула из стварног света.",
  "sv": "Dess likhet med Mandelbrotmängden\när intressant eftersom detta är\nen formel från verkligheten.",
  "tr": "Gerçek dünyadan bir formül olduğu için\nMandelbrot kümesine benzerliği\noldukça ilginçtir.",
  "uk": "Його подібність до множини Мандельброта\nцікава тим, що це формула\nіз реального світу.",
  "vi": "Sự tương đồng với tập Mandelbrot\nrất thú vị vì đây là một công thức\nthế giới thực.",
  "zh": "由于这是来自现实世界的公式，\n它与 Mandelbrot 集的相似性\n令人着迷。",
  "zh-TW": "由於這是現實世界的物理公式，\n它與曼德布洛特集合的相似性\n格外耐人尋味。",
}, { pos: "bottom", align: "center" });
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
overlay.setSubtitle({
  "en": "Its julia sets are quite unusual.",
  "ar": "مجموعات Julia الخاصة به غير عادية تماماً.",
  "bn": "এর Julia সেটগুলো বেশ অস্বাভাবিক।",
  "cs": "Má neobvyklé juliovy množiny",
  "de": "Seine Juliamenge sind recht ungewöhnlich.",
  "es": "Sus conjuntos Julia son\nbastantes inusuales.",
  "fr": "Les Julias qui en dépendent sont\nétonnants",
  "he": "קבוצות ז'וליה שלו יוצאות דופן למדי.",
  "hi": "इसके जूलिया सेट काफ़ी अनोखे हैं।",
  "hu": "A hozzá tartozó Julia-halmazok\nnagyon szokatlanok.",
  "hy": "Նրա Julia բազմությունները բավականին\nանսովոր են։",
  "id": "Himpunan Julia-nya cukup tidak biasa.",
  "is": "Julia-mengi hans eru mjög óvenjuleg.",
  "it": "I suoi insiemi di Julia sono insoliti.",
  "ja": "そのジュリア集合は\nかなり風変わりな形をしています。",
  "ko": "그 줄리아 집합들은\n상당히 독특합니다.",
  "nl": "Zijn Julia-verzamelingen zijn\nbehoorlijk ongewoon.",
  "pl": "Jego zbiory Julii są dość niezwykłe.",
  "pt": "Seus conjuntos Julia são bastante\nfora do comum.",
  "ro": "Multimile Julia ale sale sunt\ndestul de deosebite.",
  "ru": "Эти множества Жюлиа довольно необычны.",
  "sk": "Jeho Juliove množiny sú\nveľmi nezvyčajné.",
  "sr": "Његови Јулијеви скупови су\nприлично необични.",
  "sv": "Dess Juliamängder är ganska ovanliga.",
  "tr": "Julia kümeleri oldukça sıra dışıdır.",
  "uk": "Його множини Жюліа досить незвичні.",
  "vi": "Các tập Julia của nó khá khác thường.",
  "zh": "它的 Julia 集相当独特。",
  "zh-TW": "它的茱莉亞集合相當獨特。",
}, { pos: "bottom", align: "center" });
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
overlay.setSubtitle({
  "en": "There is also a second magnet fractal.",
  "ar": "هناك أيضاً فركتل magnet ثانٍ.",
  "bn": "দ্বিতীয় আরেকটি magnet ফ্র্যাক্টালও আছে।",
  "cs": "Existuje také druhý magnetický\nfraktál.",
  "de": "Es gibt auch noch ein zweites\nMagnet Fraktal.",
  "es": "También existe un segundo\nfractal magnet.",
  "fr": "Il existe aussi une seconde fractale\nMagnet.",
  "he": "קיים גם פרקטל מגנט שני.",
  "hi": "एक दूसरा मैग्नेट फ्रैक्टल भी है।",
  "hu": "Van egy másik mágnes-fraktál is.",
  "hy": "Կա նաև երկրորդ magnet ֆրակտալը։",
  "id": "Ada juga fraktal Magnet kedua.",
  "is": "Til er einnig annar magnet-fraktall.",
  "it": "Esiste anche un secondo frattale magnet.",
  "ja": "2つ目のマグネットフラクタルも\nあります。",
  "ko": "두 번째 마그넷 프랙탈도\n있습니다.",
  "nl": "Er is ook nog een tweede\nMagnet-fractal.",
  "pl": "Istnieje także drugi fraktal Magnet.",
  "pt": "Há ainda um segundo fractal magnet.",
  "ro": "Exista si un al doilea fractal magnet.",
  "ru": "Существует также второй магнитный фрактал.",
  "sk": "Existuje aj druhý fraktál Magnet.",
  "sr": "Постоји и други фрактал Magnet.",
  "sv": "Det finns också en andra magnetfraktal.",
  "tr": "İkinci bir magnet fraktalı da vardır.",
  "uk": "Існує також другий фрактал Magnet.",
  "vi": "Còn có một phân hình Magnet thứ hai.",
  "zh": "此外还有第二个 magnet 分形。",
  "zh-TW": "此外還有第二種磁鐵碎形。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.morphView({ x: "1.94584", y: "-0.90656", span: 5.348060000000e-02, spanY: 5.704600000000e-02 }, { duration: 6.000, easing: ease.smoothInOut });
await xaos.waitComplete();
overlay.display();
