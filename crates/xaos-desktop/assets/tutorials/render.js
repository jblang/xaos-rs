// Converted from XaoS tutorial/render.xaf
// SPDX-License-Identifier: GPL-2.0-or-later

await xaos.reset();
await xaos.setSolidGuessRange(65536);
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFilter("stereogram", false);
await xaos.setFilter("dynres", false);
await xaos.setFilter("edge", true);
await xaos.setFilter("edge", true);
await xaos.setFilter("blur", true);
await xaos.setFormula("mandel");
overlay.display();
await xaos.setMaxIterations(1);
overlay.setSubtitle({
  "en": "Undoubtedly the most famous fractal is..",
  "ar": "بلا شك، أشهر فركتل هو..",
  "bn": "নিঃসন্দেহে সবচেয়ে বিখ্যাত ফ্র্যাক্টালটি হলো..",
  "cs": "Nejznámější je...",
  "de": "Die vielleicht bekannteste ist...",
  "es": "Sin lugar a dudas el fractal\nmás famoso es...",
  "fr": "Sans aucun doute, la plus fameuse est...",
  "he": "ללא ספק הפרקטל המפורסם ביותר הוא..",
  "hi": "निस्संदेह सबसे प्रसिद्ध फ्रैक्टल है..",
  "hu": "A legismertebb fraktál\nkétségtelenül a...",
  "hy": "Անկասկած, ամենահայտնի ֆրակտալը..",
  "id": "Fraktal paling terkenal tentu saja..",
  "is": "Án efa er frægasti fraktallinn...",
  "it": "Indubbiamente il frattale più famoso è...",
  "ja": "間違いなく最も有名な\nフラクタルは…",
  "ko": "의심할 여지 없이 가장 유명한\n프랙탈은...",
  "nl": "De beroemdste fractal is ongetwijfeld..",
  "pl": "Bez wątpienia najsłynniejszy fraktal to...",
  "pt": "Sem dúvida o fractal mais famoso é..",
  "ro": "Fara nici un dubiu, cel mai faimos\nfractal este..",
  "ru": "Несомненно, самый известный фрактал это...",
  "sk": "Nepochybne najslávnejší fraktál je...",
  "sr": "Несумњиво најпознатији фрактал је...",
  "sv": "Den utan tvekan mest kända\nfraktalen är...",
  "tr": "Kuşkusuz en ünlü fraktal..",
  "uk": "Без сумніву, найвідоміший фрактал —",
  "vi": "Chắc chắn phân hình nổi tiếng nhất là..",
  "zh": "毫无疑问，最著名的分形是..",
  "zh-TW": "毫無疑問，最著名的碎形是……",
}, { pos: "bottom", align: "center" });
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.75", y: "0", span: 1.000000000000e-01 });
await xaos.waitComplete();
await xaos.setView({ x: "-0.75", y: "0", span: 2.500000000000e+00 });
await xaos.waitComplete();
await xaos.setMaxIterations(2);
await xaos.waitComplete();
await xaos.setMaxIterations(3);
await xaos.waitComplete();
await xaos.setMaxIterations(4);
await xaos.waitComplete();
await xaos.setMaxIterations(5);
await xaos.waitComplete();
await xaos.setMaxIterations(6);
await xaos.waitComplete();
overlay.display();
await xaos.setMaxIterations(8);
await xaos.waitComplete();
await xaos.setMaxIterations(10);
await xaos.waitComplete();
await xaos.setMaxIterations(12);
await xaos.waitComplete();
await xaos.setMaxIterations(14);
await xaos.waitComplete();
await xaos.setMaxIterations(20);
await xaos.waitComplete();
await xaos.setMaxIterations(30);
await xaos.waitComplete();
await xaos.setMaxIterations(200);
await xaos.waitComplete();
await xaos.setFilter("edge", false);
await xaos.waitComplete();
overlay.setSubtitle({
  "en": "The Mandelbrot Set",
  "ar": "مجموعة ماندلبروت (Mandelbrot)",
  "bn": "Mandelbrot সেট",
  "cs": "Mandelbrotova množina",
  "de": "Die Mandelbrotmenge.",
  "es": "El conjunto Mandelbrot",
  "fr": "l'ensemble de Mandelbrot",
  "he": "קבוצת מנדלברוט",
  "hi": "मैंडलब्रॉट सेट",
  "hu": "...Mandelbrot-halmaz,",
  "hy": "Mandelbrot-ի բազմությունն է",
  "id": "Himpunan Mandelbrot",
  "is": "Mandelbrot-mengið",
  "it": "...l'insieme di Mandelbrot.",
  "ja": "マンデルブロ集合です。",
  "ko": "만델브로트 집합입니다.",
  "nl": "De Mandelbrot-verzameling",
  "pl": "Zbiór Mandelbrota",
  "pt": "O Conjunto Mandelbrot",
  "ro": "Multimea Mandelbrot",
  "ru": "Множество Мандельброта",
  "sk": "Mandelbrotova množina",
  "sr": "Манделбротов скуп",
  "sv": "Mandelbrotmängden",
  "tr": "Mandelbrot Kümesidir",
  "uk": "Множина Мандельброта",
  "vi": "Tập Mandelbrot",
  "zh": "Mandelbrot 集",
  "zh-TW": "曼德布洛特（Mandelbrot）集合",
}, { pos: "bottom", align: "center" });
await sleep(3.000);
overlay.display();
await sleep(1.000);
overlay.display();
overlay.setSubtitle({
  "en": "It is generated from\na very simple formula,",
  "ar": "تُولَّد من صيغة\nبسيطة جداً،",
  "bn": "এটি খুব সহজ একটি সূত্র\nথেকে তৈরি হয়,",
  "cs": "Je generována jednoduchým\nvýrazem",
  "de": "Sie wird durch eine sehr\neinfache Formel erzeugt,",
  "es": "Es generado por una fórmula\nmuy simple,",
  "fr": "créée par une formule\ntrès simple.",
  "he": "היא נוצרת\nמנוסחה פשוטה מאוד,",
  "hi": "यह एक बहुत ही सरल सूत्र से\nबनाया जाता है,",
  "hu": "melyet egy nagyon\negyszerű képlet:",
  "hy": "Այն ստեղծվում է շատ պարզ\nբանաձևով,",
  "id": "Himpunan ini dihasilkan dari rumus\nyang sangat sederhana,",
  "is": "Það verður til út frá\nmjög einfaldri formúlu,",
  "it": "È generato da\nuna formula molto semplice",
  "ja": "とても単純な公式から\n生成されますが、",
  "ko": "아주 단순한 공식에서\n생성되지만,",
  "nl": "Deze wordt gegenereerd door\neen heel eenvoudige formule,",
  "pl": "Generuje go bardzo prosty wzór,",
  "pt": "Ele é gerado por\numa fórmula muito simples,",
  "ro": "Este generat dintr-o formula\nfoarte simpla,",
  "ru": "Он генерируется из\nочень простой формулы,",
  "sk": "Vytvára sa z veľmi\njednoduchého vzorca,",
  "sr": "Добија се из веома\nједноставне формуле,",
  "sv": "Den skapas ur en\nmycket enkel formel,",
  "tr": "Çok basit bir formülle üretilir,",
  "uk": "Її породжує дуже проста формула,",
  "vi": "Nó được tạo từ một công thức\nrất đơn giản,",
  "zh": "它由一个非常简单的\n公式生成，",
  "zh-TW": "它由一個非常簡單的公式產生，",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle("z=z^2+c", { pos: "bottom", align: "center" });
await sleep(3.000);
overlay.display();
overlay.setSubtitle({
  "en": "but it is one of the\nmost beautiful fractals.",
  "ar": "لكنها واحدة من\nأجمل الفركتلات.",
  "bn": "তবু এটি অন্যতম সুন্দর\nএকটি ফ্র্যাক্টাল।",
  "cs": "Ale je to jeden\nz nejkrásnějších fraktálů",
  "de": "aber sie ist eines der\nschönsten Fraktale.",
  "es": "pero es uno de los fractales\nmás hermosos.",
  "fr": "Mais l'une des plus\nbelles des fractales",
  "he": "אך היא אחד הפרקטלים\nהיפים ביותר.",
  "hi": "फिर भी यह सबसे सुंदर\nफ्रैक्टल में से एक है।",
  "hu": "generál - mégis ez az egyik\nlegszebb fraktál.",
  "hy": "բայց ամենագեղեցիկ ֆրակտալներից\nմեկն է։",
  "id": "tetapi merupakan salah satu fraktal\npaling indah.",
  "is": "en er einn fegursti\nfraktallinn.",
  "it": "ma risulta uno dei\nfrattali più belli.",
  "ja": "最も美しいフラクタルの\n一つです。",
  "ko": "가장 아름다운 프랙탈 중\n하나입니다.",
  "nl": "maar het is een van de\nmooiste fractals.",
  "pl": "a mimo to jest jednym\nz najpiękniejszych fraktali.",
  "pt": "mas ele é um dos\nfractais mais lindos.",
  "ro": "dar este unul dintre cei mai\nfrumosi fractali.",
  "ru": "но это один из самых\nкрасивых фракталов.",
  "sk": "no patrí medzi najkrajšie\nfraktály.",
  "sr": "али је један од најлепших\nфрактала.",
  "sv": "men är en av de\nvackraste fraktalerna.",
  "tr": "ama en güzel fraktallardan biridir.",
  "uk": "проте це один із\nнайкрасивіших фракталів.",
  "vi": "nhưng lại là một trong những\nphân hình đẹp nhất.",
  "zh": "却是最美丽的分形之一。",
  "zh-TW": "卻是最美麗的碎形之一。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await sleep(0.500);
overlay.setSubtitle({
  "en": "Since the Mandelbrot set is a fractal,",
  "ar": "بما أن مجموعة Mandelbrot فركتل،",
  "bn": "যেহেতু Mandelbrot সেট একটি ফ্র্যাক্টাল,",
  "cs": "Protože je soběpodobná,",
  "de": "Weil die Mandelbrotmenge ein Fraktal ist,",
  "es": "Puesto que el conjunto Mandelbrot\nes un fractal,",
  "fr": "Comme l'ensemble de Mandelbrot\nest une fractale",
  "he": "מכיוון שקבוצת מנדלברוט היא פרקטל,",
  "hi": "चूँकि मैंडलब्रॉट सेट एक फ्रैक्टल है,",
  "hu": "Mivel a Mandelbrot-halmaz fraktál,",
  "hy": "Քանի որ Mandelbrot-ի բազմությունը\nֆրակտալ է,",
  "id": "Karena himpunan Mandelbrot adalah\nsebuah fraktal,",
  "is": "Þar sem Mandelbrot-mengið er fraktall",
  "it": "Dato che l'insieme di Mandelbrot\nè un frattale,",
  "ja": "マンデルブロ集合は\nフラクタルなので、",
  "ko": "만델브로트 집합은 프랙탈이므로,",
  "nl": "Omdat de Mandelbrot-verzameling\neen fractal is,",
  "pl": "Ponieważ zbiór Mandelbrota jest fraktalem,",
  "pt": "Visto que ele é um fractal,",
  "ro": "Deoarece multimea Mandelbrot este un\nfractal,",
  "ru": "Поскольку множество Мандельброта является фракталом,",
  "sk": "Keďže Mandelbrotova množina\nje fraktál,",
  "sr": "Пошто је Манделбротов скуп фрактал,",
  "sv": "Eftersom Mandelbrotmängden är en fraktal,",
  "tr": "Mandelbrot kümesi bir fraktal olduğundan,",
  "uk": "Оскільки множина Мандельброта\nє фракталом,",
  "vi": "Vì tập Mandelbrot là một phân hình,",
  "zh": "由于 Mandelbrot 集是分形，",
  "zh-TW": "由於曼德布洛特集合是碎形，",
}, { pos: "bottom", align: "center" });
await xaos.setFilter("blur", false);
await overlay.textSleep();
overlay.display();
await xaos.waitComplete();
overlay.setSubtitle({
  "en": "its boundaries contain",
  "ar": "فإن حدودها تحتوي على",
  "bn": "এর সীমানায় লুকিয়ে থাকে",
  "cs": "hranice množiny obsahují",
  "de": "enthalten ihre Randbereiche",
  "es": "sus límites contienen",
  "fr": "ses frontières recèlent des",
  "he": "גבולותיה מכילים",
  "hi": "इसकी सीमाओं में होते हैं",
  "hu": "a határán",
  "hy": "նրա սահմանները պարունակում են",
  "id": "batas-batasnya mengandung",
  "is": "innihalda jaðrar þess",
  "it": "i suoi contorni contengono",
  "ja": "その境界には",
  "ko": "그 경계에는",
  "nl": "bevatten haar randen",
  "pl": "jego brzeg zawiera",
  "pt": "seus perímetros contém",
  "ro": "granitele sale contin",
  "ru": "его границы содержат",
  "sk": "jej hranice obsahujú",
  "sr": "његове границе садрже",
  "sv": "innehåller dess gränser",
  "tr": "sınırları",
  "uk": "її межа містить",
  "vi": "đường biên của nó chứa đựng",
  "zh": "它的边界上包含了",
  "zh-TW": "它的邊界包含著",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "miniature copies of\nthe whole set.",
  "ar": "نسخ مصغّرة من\nالمجموعة بأكملها.",
  "bn": "সম্পূর্ণ সেটের ছোট ছোট\nপ্রতিলিপি।",
  "cs": "miniaturní kopie celku",
  "de": "verkleinerte Kopien der Gesamtmenge.",
  "es": "pequeñas copias del conjunto\ncompleto.",
  "fr": "copies en miniature de\nl'ensemble complet",
  "he": "עותקים זעירים של\nהקבוצה כולה.",
  "hi": "पूरे सेट की\nनन्ही प्रतियाँ।",
  "hu": "a teljes halmaz miniatűr\nmásai láthatók.",
  "hy": "ամբողջ բազմության մանրակերտ\nպատճեններ։",
  "id": "salinan miniatur dari\nkeseluruhan himpunan.",
  "is": "smækkaðar eftirmyndir af\nöllu menginu.",
  "it": "copie in miniatura\ndell'intero insieme.",
  "ja": "集合全体のミニチュアコピーが\n含まれています。",
  "ko": "전체 집합의 작은 복사본들이\n포함되어 있습니다.",
  "nl": "miniatuurkopieën van\nde gehele verzameling.",
  "pl": "miniaturowe kopie\ncałego zbioru.",
  "pt": "minicópias de\ntodo o conjunto.",
  "ro": "copii in miniatura a intregii\nmultimi.",
  "ru": "миниатюрные копии\nвсего множества.",
  "sk": "miniatúrne kópie\ncelej množiny.",
  "sr": "минијатурне копије\nцелог скупа.",
  "sv": "miniatyrkopior av\nhela mängden.",
  "tr": "tüm kümenin minyatür kopyalarını\niçerir.",
  "uk": "мініатюрні копії\nвсієї множини.",
  "vi": "các bản sao thu nhỏ của\ntoàn bộ tập hợp.",
  "zh": "整个集合的微缩副本。",
  "zh-TW": "整個集合的迷你複製品。",
}, { pos: "bottom", align: "center" });
await xaos.setPeriodicity(false);
await xaos.morphView({ x: "-1.76329", y: "-0.00180622", span: 4.807620000000e-02 }, { duration: 4.000, easing: ease.smoothInOut });
overlay.display();
await xaos.waitComplete();
overlay.setSubtitle({
  "en": "This is the largest one, about 50\ntimes smaller than the entire set.",
  "ar": "هذه هي أكبرها، أصغر بنحو 50\nمرة من المجموعة الكاملة.",
  "bn": "এটিই সবচেয়ে বড়টি, পুরো সেটের\nতুলনায় প্রায় 50 গুণ ছোট।",
  "cs": "Toto je největší kopie.\nPouze přibližně 50krát zmenšená",
  "de": "Dies ist die größte davon,\nnur ungefähr 50 mal kleiner.",
  "es": "Esta es la más grande, aprox.\n50 veces más pequeña que el\nconjunto original.",
  "fr": "celui-ci est le plus grand,\nà peu près 50 fois plus petit.",
  "he": "זהו הגדול שבהם, קטן בערך\nפי 50 מהקבוצה כולה.",
  "hi": "यह सबसे बड़ी है, जो पूरे सेट से\nलगभग 50 गुना छोटी है।",
  "hu": "Ez közülük a legnagyobb.\nKb. 50-szer kisebb\na teljes halmaz méreténél.",
  "hy": "Սա ամենամեծն է՝ ամբողջ\nբազմությունից մոտ 50 անգամ փոքր։",
  "id": "Ini yang terbesar, sekitar 50 kali\nlebih kecil dari himpunan utuhnya.",
  "is": "Þetta er sú stærsta, um það bil 50\nsinnum minni en allt mengið.",
  "it": "Questa è la copia più grande, circa 50\nvolte più piccola dell'intero insieme.",
  "ja": "これが最大のもので、全体の\n約50分の1の大きさです。",
  "ko": "이것이 가장 큰 복사본으로,\n전체의 약 50분의 1 크기입니다.",
  "nl": "Dit is de grootste, ongeveer 50 keer\nkleiner dan de hele verzameling.",
  "pl": "To największa z nich — około 50\nrazy mniejsza od całego zbioru.",
  "pt": "Este é o maior, cerca de 50\nvezes menor que o conjunto todo.",
  "ro": "Aceasta este cea mai mare, cam de\n50 de ori mai mica decat intreaga\nmultime.",
  "ru": "Этот самый большой, примерно в\n50 раз меньше, чем всё множество.",
  "sk": "Toto je tá najväčšia, asi 50-krát\nmenšia než celá množina.",
  "sr": "Ово је највећа, око 50 пута мања\nод целог скупа.",
  "sv": "Detta är den största, ungefär 50\ngånger mindre än hela mängden.",
  "tr": "Bu en büyüğüdür; tüm kümeden\nyaklaşık 50 kat daha küçüktür.",
  "uk": "Ось найбільша з них — приблизно\nу 50 разів менша за всю множину.",
  "vi": "Đây là bản sao lớn nhất, nhỏ hơn\nkhoảng 50 lần so với toàn bộ tập.",
  "zh": "这是最大的一个，\n大约比整个集合小 50 倍。",
  "zh-TW": "這是最大的一個，\n大約比整個集合小 50 倍。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
await xaos.setPeriodicity(true);
overlay.display();
await sleep(1.000);
overlay.setSubtitle({
  "en": "The Mandelbrot set is\nnot completely self similar,",
  "ar": "مجموعة Mandelbrot ليست\nمتشابهة ذاتياً بشكل تام،",
  "bn": "Mandelbrot সেট পুরোপুরি\nস্ব-সদৃশ নয়,",
  "cs": "Mandelbrotova množina není\nčistě soběpodobná",
  "de": "Weil die Mandelbrotmenge nicht\nstrikt selbstähnlich ist,",
  "es": "El conjunto Mandelbrot no es\ncompletamente autosimilar,",
  "fr": "Comme l'ensemble de Mandelbrot\nn'est pas strictement auto-similaire",
  "he": "קבוצת מנדלברוט אינה בעלת\nדמיון עצמי מוחלט,",
  "hi": "मैंडलब्रॉट सेट पूरी तरह\nस्व-समान नहीं है,",
  "hu": "A Mandelbrot-halmaz\nnem teljesen önhasonló:",
  "hy": "Mandelbrot-ի բազմությունը լիովին\nինքնանման չէ,",
  "id": "Himpunan Mandelbrot tidak sepenuhnya\nmirip diri,",
  "is": "Mandelbrot-mengið er ekki\nað öllu leyti sjálfslíkt,",
  "it": "L'insieme di Mandelbrot non è\ncompletamente autosomigliante,",
  "ja": "マンデルブロ集合は\n完全に自己相似ではないため、",
  "ko": "만델브로트 집합은 완전히\n자기 유사하지는 않기 때문에,",
  "nl": "De Mandelbrot-verzameling is niet\nvolledig zelfgelijkend,",
  "pl": "Zbiór Mandelbrota nie jest\nw pełni samopodobny,",
  "pt": "O conjunto Mandelbrot não é\ncompletamente autossemelhante,",
  "ro": "Multimea Mandelbrot nu este complet\nauto-similara,",
  "ru": "Множество Мандельброта\nне совсем самоподобно,",
  "sk": "Mandelbrotova množina nie je\núplne sebapodobná,",
  "sr": "Манделбротов скуп није потпуно\nсамосличан,",
  "sv": "Mandelbrotmängden är inte\nhelt självlikformig,",
  "tr": "Mandelbrot kümesi tamamen\nkendine benzer değildir,",
  "uk": "Множина Мандельброта не є\nповністю самоподібною,",
  "vi": "Tập Mandelbrot không hoàn toàn\ntự đồng dạng,",
  "zh": "Mandelbrot 集并不完全自相似，",
  "zh-TW": "曼德布洛特集合並不是\n完全自相似的，",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "so each miniature\ncopy is different.",
  "ar": "لذا فإن كل نسخة\nمصغّرة مختلفة.",
  "bn": "তাই প্রতিটি ছোট প্রতিলিপিই\nআলাদা রকমের।",
  "cs": "Každá miniaturní kopie\nse liší",
  "de": "sind alle diese Mini-Kopien verschieden.",
  "es": "luego cada copia pequeña es\ndiferente.",
  "fr": "chaque copie est subtilement\ndifférente de l'originale",
  "he": "ולכן כל עותק זעיר\nהוא שונה.",
  "hi": "इसलिए प्रत्येक नन्ही प्रति\nअलग होती है।",
  "hu": "minden miniatűr kópia\negy kicsit más.",
  "hy": "ուստի յուրաքանչյուր մանրակերտ\nպատճեն տարբերվում է։",
  "id": "sehingga setiap salinan miniatur\nberbeda satu sama lain.",
  "is": "svo hver smámynd\ner öðruvísi.",
  "it": "quindi ogni copia in miniatura\nrisulta diversa.",
  "ja": "それぞれのミニチュアコピーは\n少しずつ異なります。",
  "ko": "각각의 작은 복사본이\n조금씩 다릅니다.",
  "nl": "dus elke miniatuurkopie\nis anders.",
  "pl": "więc każda miniaturowa\nkopia jest inna.",
  "pt": "então cada minicópia\né diferente.",
  "ro": "astfel incat fiecare copie in\nminiatura este diferita.",
  "ru": "поэтому каждая миниатюрная\nкопия отличается.",
  "sk": "takže každá miniatúrna kópia\nje trochu iná.",
  "sr": "па је свака минијатурна копија\nдругачија.",
  "sv": "så varje miniatyrkopia\när annorlunda.",
  "tr": "bu yüzden her minyatür kopya\nfarklıdır.",
  "uk": "тому кожна мініатюрна\nкопія відрізняється.",
  "vi": "nên mỗi bản sao thu nhỏ\nđều khác nhau.",
  "zh": "所以每个微缩副本\n都各不相同。",
  "zh-TW": "所以每個迷你複製品\n都各不相同。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.morphView({ x: "-1.78384796", y: "-0.0156186314", span: 3.286085530000e-05 }, { duration: 5.000, easing: ease.smoothInOut });
await xaos.waitComplete();
overlay.setSubtitle({
  "en": "This one is about 76,000 times\nsmaller than the whole.",
  "ar": "هذه النسخة أصغر بنحو 76,000\nمرة من الكل.",
  "bn": "এটি পুরো সেটের চেয়ে প্রায়\n76,000 গুণ ছোট।",
  "cs": "Tato je 76000krát menší",
  "de": "Diese ist 76000 mal kleiner.",
  "es": "Este es 76000 veces más pequeño\nque el completo.",
  "fr": "Celle-ci est 76000 fois plus petite.",
  "he": "העותק הזה קטן בערך\nפי 76,000 מהשלם.",
  "hi": "यह वाली पूरे सेट से लगभग\n76,000 गुना छोटी है।",
  "hu": "Ez itt kb. 76000-szer\nkisebb a teljes halmaznál.",
  "hy": "Սա ամբողջ բազմությունից մոտ\n76,000 անգամ փոքր է։",
  "id": "Yang ini sekitar 76.000 kali lebih kecil\ndari keseluruhannya.",
  "is": "Þessi er um það bil 76.000 sinnum\nminni en heildin.",
  "it": "Questa è circa 76.000 volte\npiù piccola di tutto l'intero.",
  "ja": "これは全体の約76,000分の1の\n大きさです。",
  "ko": "이것은 전체의 약 76,000분의 1\n크기입니다.",
  "nl": "Deze is ongeveer 76.000 keer\nkleiner dan het geheel.",
  "pl": "Ta jest około 76 000 razy\nmniejsza od całości.",
  "pt": "Esta é aproximadamente 76,000 vezes\nmenor que o conjunto.",
  "ro": "Aceasa este cam de 76,000 de ori\nmai mica decat intregul.",
  "ru": "Этот примерно в 76000\nраз меньше целого.",
  "sk": "Táto je asi 76 000-krát\nmenšia ako celok.",
  "sr": "Ова је око 76.000 пута мања\nод целог скупа.",
  "sv": "Den här är ungefär 76 000 gånger\nmindre än helheten.",
  "tr": "Bu kopya tüm kümeden yaklaşık\n76.000 kat daha küçüktür.",
  "uk": "Ця приблизно у 76 000 разів\nменша за цілу множину.",
  "vi": "Bản sao này nhỏ hơn khoảng\n76.000 lần so với toàn bộ tập.",
  "zh": "这一个大约比整个集合\n小 76,000 倍。",
  "zh-TW": "這一個大約比整個集合\n小了 76,000 倍。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "Copies in different parts\nof the set differ more.",
  "ar": "النسخ في أجزاء مختلفة\nمن المجموعة تختلف أكثر.",
  "bn": "সেটের ভিন্ন ভিন্ন অংশের প্রতিলিপিগুলো\nআরও বেশি ভিন্ন হয়।",
  "cs": "Kopie z jiných částí\njsou odlišnější.",
  "de": "Kopien in anderen Bereichen der Menge\nweisen größere Unterschiede auf.",
  "es": "Otras copias en las distintas \npartes del conjunto difieren más.",
  "fr": "Des copies situées ailleurs peuvent\ndifférer encore plus",
  "he": "עותקים בחלקים שונים\nשל הקבוצה שונים יותר זה מזה.",
  "hi": "सेट के अलग-अलग हिस्सों की प्रतियाँ\nअधिक भिन्न होती हैं।",
  "hu": "A halmaz más és más\nrészén az eltérések is\nkülönfélék lehetnek.",
  "hy": "Բազմության տարբեր մասերի\nպատճեններն ավելի շատ են տարբերվում։",
  "id": "Salinan di bagian berbeda dari himpunan\nmemiliki perbedaan lebih besar.",
  "is": "Eftirmyndir á ólíkum stöðum\ní menginu eru ólíkari.",
  "it": "Altre copie, che si trovano in zone\ndiverse dell'insieme, sono ancora\npiù differenti.",
  "ja": "別の場所にあるコピーほど\n違いが大きくなります。",
  "ko": "서로 다른 영역에 있는 복사본일수록\n차이가 더 큽니다.",
  "nl": "Kopieën in verschillende delen van\nde verzameling verschillen meer.",
  "pl": "Kopie w różnych częściach\nzbioru różnią się jeszcze bardziej.",
  "pt": "Cópias em partes diferentes\ndo conjunto diferem ainda mais.",
  "ro": "Copii din diferite zone ale\nmultimii difera si mai mult.",
  "ru": "Копии в разных частях\nмножества отличаются больше.",
  "sk": "Kópie v rôznych častiach množiny\nsa líšia ešte viac.",
  "sr": "Копије у различитим деловима скупа\nјош се више разликују.",
  "sv": "Kopior i olika delar av\nmängden skiljer sig mer åt.",
  "tr": "Kümenin farklı bölgelerindeki\nkopyalar birbirinden daha çok ayrışır.",
  "uk": "Копії в різних частинах множини\nвідрізняються ще сильніше.",
  "vi": "Các bản sao ở những vùng khác nhau\ncủa tập càng khác nhau hơn.",
  "zh": "位于不同部位的副本\n差异会更大。",
  "zh-TW": "集合不同位置的複製品，\n差異也會更大。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ algo: "xaos-0", seed: 344773041, phase: 0.0000 });
await xaos.setPeriodicity(true);
await xaos.setMaxIterations(600);
await xaos.setAngle(206.0000);
await xaos.setView({ x: "-0.69697092226", y: "-0.44313598753", span: 2.110234259700e-07 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1322755214, phase: 0.0000 });
await xaos.setAngle(276.0000);
await xaos.setView({ x: "-0.1797721", y: "-0.8418266", span: 1.259123000000e-03 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-2", seed: 420905417, phase: 0.0000 });
await xaos.setAngle(0.0000);
await xaos.setFormula("mandel");
await xaos.setMaxIterations(520);
await xaos.setView({ x: "-0.76938957", y: "-0.11612439", span: 3.879837000000e-04 });
await sleep(3.000);
await xaos.setColoring({ out: "iter" });
await xaos.setPalette({ algo: "xaos-0", seed: 2003101440, phase: 0.0000 });
await xaos.setAngle(220.0000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(204);
await xaos.setView({ x: "0.3146669", y: "-0.02931828", span: 1.555872000000e-03 });
await sleep(3.000);
await xaos.setAngle(0.0000);
await xaos.setPalette({ algo: "xaos-0", seed: 739115845, phase: 0.0000 });
await xaos.setFormula("mandel");
await xaos.setMaxIterations(170);
overlay.display();
overlay.setSubtitle({
  "en": "The boundaries don't just contain\ncopies of the whole set,",
  "ar": "الحدود لا تحتوي فقط على\nنسخ من المجموعة الكاملة،",
  "bn": "সীমানায় শুধু পুরো সেটের\nপ্রতিলিপিই থাকে না,",
  "cs": "Hranice množiny\nneobsahují pouze miniaturní\nkopie celku",
  "de": "Aber die Randbereiche enthalten\nnicht nur Kopien der Gesamtmenge.",
  "es": "Los límites no sólo contienen\ncopias del conjunto,",
  "fr": "Les frontières ne contiennent pas que\ndes copies de l'ensemble, mais aussi",
  "he": "הגבולות אינם מכילים רק\nעותקים של הקבוצה כולה,",
  "hi": "सीमाओं में केवल पूरे सेट की\nप्रतियाँ ही नहीं हैं,",
  "hu": "A halmaz határán nem csak\na teljes halmaz másait\nfigyelhetjük meg,",
  "hy": "Սահմանները պարունակում են ոչ միայն\nամբողջ բազմության պատճեններ,",
  "id": "Batas-batasnya tidak hanya berisi\nsalinan dari seluruh himpunan,",
  "is": "Jaðrarnir innihalda ekki aðeins\neftirmyndir af öllu menginu,",
  "it": "I contorni non contengono solamente\ncopie dell'intero insieme,",
  "ja": "境界には集合全体の\nコピーだけでなく、",
  "ko": "경계에는 전체 집합의\n복사본뿐만 아니라,",
  "nl": "De randen bevatten niet alleen kopieën\nvan de gehele verzameling,",
  "pl": "Brzeg zawiera nie tylko\nkopie całego zbioru,",
  "pt": "Os perímetros não contém apenas\ncópias de todo o conjunto,",
  "ro": "Granitele nu contin doar copii ale\nintregii multimi,",
  "ru": "Границы не только содержат\nкопии всего множества,",
  "sk": "Hranice neobsahujú len kópie\ncelej množiny,",
  "sr": "Границе не садрже само копије\nцелог скупа,",
  "sv": "Gränserna innehåller inte bara\nkopior av hela mängden,",
  "tr": "Sınırlar yalnızca tüm kümenin\nkopyalarını değil,",
  "uk": "Її межа містить не лише копії\nвсієї множини,",
  "vi": "Đường biên không chỉ chứa các\nbản sao của toàn bộ tập hợp,",
  "zh": "边界上不仅包含\n整个集合的副本，",
  "zh-TW": "邊界上不只有整個集合的\n複製品，",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "but a truly infinite variety\nof different shapes.",
  "ar": "بل على تنوّع لا نهائي حقاً\nمن الأشكال المختلفة.",
  "bn": "বরং থাকে ভিন্ন ভিন্ন আকারের\nসত্যিই এক অসীম বৈচিত্র্য।",
  "cs": "Ale i nekonečné množství\njiných tvarů",
  "de": "Sie enthalten auch unendliche\nVariationen verschiedener Ornamente.",
  "es": "sino una verdadera variedad de\nfiguras diferentes.",
  "fr": "des variations infinies de \ndiverses structures",
  "he": "אלא מגוון אינסופי באמת\nשל צורות שונות.",
  "hi": "बल्कि अलग-अलग आकृतियों की\nवास्तव में अनंत विविधता है।",
  "hu": "hanem ténylegesen végtelen sok\nlényegesen különböző formát!",
  "hy": "այլև տարբեր ձևերի իսկապես անվերջ\nբազմազանություն։",
  "id": "tetapi juga keragaman bentuk yang\nbenar-benar tak terhingga.",
  "is": "heldur óendanlega fjölbreytni\naf ólíkum formum.",
  "it": "ma una vera e propria varietà infinita\ndi forme differenti.",
  "ja": "まさに無限に多様な形が\n含まれています。",
  "ko": "실로 무한히 다양한 형태가\n담겨 있습니다.",
  "nl": "maar een werkelijk oneindige\nvariatie aan verschillende vormen.",
  "pl": "ale prawdziwie nieskończoną\nróżnorodność kształtów.",
  "pt": "como também uma variedade infinita\nde formas diferentes.",
  "ro": "ci o varietate cu adevarat infinita\nde forme diferite.",
  "ru": "но действительно бесконечное\nразнообразие различных форм.",
  "sk": "ale skutočne nekonečnú rozmanitosť\nrôznych tvarov.",
  "sr": "већ заиста бесконачну разноликост\nразличитих облика.",
  "sv": "utan en verkligt oändlig mångfald\nav olika former.",
  "tr": "gerçekten sonsuz çeşitlilikte\nfarklı şekilleri de barındırır.",
  "uk": "а й справді нескінченне розмаїття\nрізних форм.",
  "vi": "mà còn có vô vàn hình dạng\nkhác nhau thực sự phong phú.",
  "zh": "还蕴藏着真正无穷无尽的\n各种不同形状。",
  "zh-TW": "還蘊含著無窮無盡、\n各式各樣的形狀。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "Some of them are surprisingly\nsimilar to those found in nature:",
  "ar": "بعضها يشبه بشكل مدهش\nما يوجد في الطبيعة:",
  "bn": "এর কিছু কিছু প্রকৃতির বস্তুর সাথে\nবিস্ময়করভাবে মিলে যায়:",
  "cs": "Některé jsou neuvěřitelně\npodobné těm z přírody",
  "de": "Einige davon ähneln in überraschender\nWeise Formen, wie man sie in der Natur\nvorfindet.",
  "es": "Algunas de ellas son sorprendentemente\nsimilares a aquellas encontradas en la\nnaturaleza:",
  "fr": "Certaines sont étonnamment\nproches de formes naturelles",
  "he": "חלקן דומות באופן מפתיע\nלאלה שבטבע:",
  "hi": "उनमें से कुछ आश्चर्यजनक रूप से\nप्रकृति जैसी लगती हैं:",
  "hu": "Néhány közülük meglepően\nhasonlít természeti képződményekre:",
  "hy": "Դրանցից մի քանիսը զարմանալիորեն\nնման են բնությանը.",
  "id": "Sebagian sangat mirip dengan bentuk\nyang ditemukan di alam:",
  "is": "Sum þeirra líkjast furðulega vel\nformum úr náttúrunni:",
  "it": "Alcune di queste sono sorprendentemente\nsimili a quelle presenti in natura:",
  "ja": "その中には自然界のものと\n驚くほど似た形もあります。",
  "ko": "그중에는 자연 속 모습과\n놀라울 만큼 닮은 것도 있습니다:",
  "nl": "Sommige lijken verrassend veel op\nvormen uit de natuur:",
  "pl": "Niektóre są zaskakująco podobne\ndo tych z przyrody:",
  "pt": "Algumas delas são surpreendentemente\nsimilares às formas da natureza:",
  "ro": "Unele dintre acestea seamana\nsurprinzator cu cele gasite in natura:",
  "ru": "Некоторые из них удивительно\nпохожи на те, что встречаются в природе:",
  "sk": "Niektoré sa prekvapivo podobajú\nútvarom z prírody:",
  "sr": "Неки од њих су изненађујуће слични\nоблицима из природе:",
  "sv": "Vissa av dem liknar förvånansvärt\nmycket sådant som finns i naturen:",
  "tr": "Bazıları doğada bulunanlara\nşaşırtıcı derecede benzer:",
  "uk": "Деякі з них дивовижно схожі\nна природні об’єкти:",
  "vi": "Một số trông giống đến bất ngờ\nvới những gì có trong tự nhiên:",
  "zh": "其中有些与自然界中的\n事物惊人地相似：",
  "zh-TW": "其中有些驚人地像\n自然界中的事物：",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "you can see trees,",
  "ar": "يمكنك رؤية أشجار،",
  "bn": "আপনি দেখতে পাবেন গাছ,",
  "cs": "Vypadají jako stromy,",
  "de": "Sie können dort Bäume,",
  "es": "puedes ver árboles,",
  "fr": "cela ressemble à des arbres",
  "he": "אפשר לראות עצים,",
  "hi": "आप पेड़ देख सकते हैं,",
  "hu": "láthatunk fákat,",
  "hy": "կարող եք տեսնել ծառեր,",
  "id": "Anda dapat melihat pohon,",
  "is": "þú getur séð tré,",
  "it": "si vedono alberi,",
  "ja": "木や、",
  "ko": "나무,",
  "nl": "je ziet bomen,",
  "pl": "można zobaczyć drzewa,",
  "pt": "você pode ver árvores,",
  "ro": "puteti vedea copaci,",
  "ru": "вы можете видеть деревья,",
  "sk": "môžete vidieť stromy,",
  "sr": "можете видети дрвеће,",
  "sv": "du kan se träd,",
  "tr": "ağaçlar,",
  "uk": "можна побачити дерева,",
  "vi": "bạn có thể thấy cây cối,",
  "zh": "你可以看到树木、",
  "zh-TW": "您可以看到樹木、",
}, { pos: "bottom", align: "center" });
await xaos.morphView({ x: "-0.354983", y: "0.638129", span: 1.452660000000e-02 }, { duration: 7.000, easing: ease.smoothInOut });
overlay.display();
await xaos.waitComplete();
await sleep(1.000);
await xaos.setPalette({ algo: "xaos-0", seed: 650671357, phase: 0.0000 });
await xaos.setAngle(0.0000);
await xaos.setColoring({ out: "smooth" });
await xaos.setView({ x: "-0.209751", y: "-1.10856", span: 2.780410000000e-02 });
overlay.setSubtitle({
  "en": "rivers with lakes,",
  "ar": "وأنهار مع بحيرات،",
  "bn": "হ্রদসহ নদী,",
  "cs": "řeky a jezera,",
  "de": "Flüsse und Seen,",
  "es": "rios con lagos,",
  "fr": "des rivières et des lacs",
  "he": "נהרות עם אגמים,",
  "hi": "झीलों वाली नदियाँ,",
  "hu": "folyókat tavakkal,",
  "hy": "գետեր և լճեր,",
  "id": "sungai dengan danau,",
  "is": "ár með vötnum,",
  "it": "fiumi con laghi,",
  "ja": "湖のある川、",
  "ko": "호수가 있는 강,",
  "nl": "rivieren met meren,",
  "pl": "rzeki z jeziorami,",
  "pt": "rios com lagos,",
  "ro": "rauri cu lacuri,",
  "ru": "реки с озёрами,",
  "sk": "rieky s jazerami,",
  "sr": "реке са језерима,",
  "sv": "floder med sjöar,",
  "tr": "göllü nehirler,",
  "uk": "річки з озерами,",
  "vi": "sông ngòi và hồ nước,",
  "zh": "带着湖泊的河流、",
  "zh-TW": "伴隨湖泊的河流、",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await sleep(1.000);
await xaos.morphView({ x: "-0.075401", y: "-0.89142", span: 2.150100000000e-01 }, { duration: 10.000, easing: ease.smoothInOut });
await xaos.morphView({ x: "-0.08732", y: "-0.0515", span: 2.866000000000e+00 }, { duration: 5.000, easing: ease.smoothInOut });
overlay.display();
await xaos.waitComplete();
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFilter("starfield", true);
await xaos.setMaxIterations(139);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setView({ x: "0.23616578", y: "-0.56339523", span: 5.498264800000e-04 });
overlay.display();
overlay.setSubtitle({
  "en": "galaxies,",
  "ar": "ومجرات،",
  "bn": "ছায়াপথ,",
  "cs": "galaxie",
  "de": "Galaxien",
  "es": "galaxias,",
  "fr": "des galaxies",
  "he": "גלקסיות,",
  "hi": "आकाशगंगाएँ,",
  "hu": "galaxisokat",
  "hy": "գալակտիկաներ",
  "id": "galaksi,",
  "is": "vetrarbrautir,",
  "it": "galassie",
  "ja": "銀河、",
  "ko": "은하,",
  "nl": "sterrenstelsels",
  "pl": "galaktyki",
  "pt": "galáxias,",
  "ro": "galaxii,",
  "ru": "галактики,",
  "sk": "galaxie,",
  "sr": "галаксије,",
  "sv": "galaxer,",
  "tr": "galaksiler,",
  "uk": "галактики",
  "vi": "thiên hà,",
  "zh": "星系，",
  "zh-TW": "星系，",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
await xaos.setFilter("starfield", false);
await xaos.setPalette({ algo: "xaos-0", seed: 477945530, phase: 0.0000 });
await xaos.setPeriodicity(true);
await xaos.setPalette({ cycleSpeed: -17.0000 });
await xaos.setAngle(0.0000);
await xaos.setMaxIterations(46);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zmag" });
await xaos.setSolidGuessRange(3);
await xaos.setPlane("mu");
await xaos.setView({ x: "-1.780499", y: "-0.002199366", span: 4.793186000000e-03 });
await xaos.waitComplete();
overlay.setSubtitle({
  "en": "and waterfalls.",
  "ar": "وشلالات.",
  "bn": "আর জলপ্রপাত।",
  "cs": "nebo vodopády",
  "de": "und Wasserfälle finden.",
  "es": "y cascadas.",
  "fr": "et des chutes d'eau",
  "he": "ומפלי מים.",
  "hi": "और झरने।",
  "hu": "és vízeséseket.",
  "hy": "և ջրվեժներ։",
  "id": "dan air terjun.",
  "is": "og fossa.",
  "it": "e cascate.",
  "ja": "滝などが見られます。",
  "ko": "그리고 폭포도 볼 수 있습니다.",
  "nl": "en watervallen.",
  "pl": "i wodospady.",
  "pt": "e quedas d'água.",
  "ro": "si cascade.",
  "ru": "и водопады.",
  "sk": "a vodopády.",
  "sr": "и водопаде.",
  "sv": "och vattenfall.",
  "tr": "ve şelaleler görebilirsiniz.",
  "uk": "та водоспади.",
  "vi": "và thác nước.",
  "zh": "以及瀑布。",
  "zh-TW": "以及瀑布。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await xaos.setPalette({ cycleEnabled: true });
await sleep(6.000);
overlay.display();
await xaos.setPalette({ cycleEnabled: false });
await xaos.setPalette({ algo: "xaos-0", seed: 155652149, phase: 0.0000 });
await xaos.setMaxIterations(127);
await xaos.setColoring({ in: "zero" });
await xaos.setView({ x: "0.19232992", y: "0.59284158", span: 1.547890100000e-04 });
overlay.setSubtitle({
  "en": "The Mandelbrot set also contains many\ncompletely novel shapes.",
  "ar": "كما تحتوي مجموعة Mandelbrot على\nالعديد من الأشكال المبتكرة تماماً.",
  "bn": "Mandelbrot সেটে সম্পূর্ণ নতুন\nধরনের আরও অনেক আকারও রয়েছে।",
  "cs": "Obsahuje ale i naprosto nové tvary",
  "de": "Das Fraktal enthält auch Formen\nohne jede Entsprechung.",
  "es": "El conjunto Mandelbrot también\ncontiene figuras completamente \nnuevas.",
  "fr": "l'ensemble contient de nombreuses\nformes complètement originales",
  "he": "קבוצת מנדלברוט מכילה גם צורות\nרבות חדשות לחלוטין.",
  "hi": "मैंडलब्रॉट सेट में कई बिल्कुल\nनई आकृतियाँ भी शामिल हैं।",
  "hu": "A Mandelbrot-halmaz egyes\nrészletei sci-fi novellák hőseire\nis emlékeztethetnek...",
  "hy": "Mandelbrot-ի բազմությունը պարունակում\nէ նաև բազմաթիվ լիովին նոր ձևեր։",
  "id": "Himpunan Mandelbrot juga mengandung\nbanyak bentuk yang benar-benar baru.",
  "is": "Mandelbrot-mengið geymir einnig mörg\nalveg nýstárleg form.",
  "it": "L'insieme di Mandelbrot contiene anche\nmolte forme fiabesche.",
  "ja": "さらにマンデルブロ集合には、\nまったく新しい未知の形も\n数多く含まれています。",
  "ko": "또한 만델브로트 집합에는\n완전히 새로운 형태도 많습니다.",
  "nl": "De Mandelbrot-verzameling bevat ook\nveel volstrekt nieuwe vormen.",
  "pl": "Zbiór Mandelbrota zawiera też wiele\nzupełnie nowych kształtów.",
  "pt": "O onjunto Mandelbrot também contem\nformas completamente fora do comum.",
  "ro": "Multimea Mandelbrot contine si multe forme\ncomplet noi.",
  "ru": "Множество Мандельброта также\nсодержит много совершенно новых форм.",
  "sk": "Mandelbrotova množina obsahuje aj\nmnoho úplne nových tvarov.",
  "sr": "Манделбротов скуп садржи и много\nпотпуно нових облика.",
  "sv": "Mandelbrotmängden innehåller också\nmånga helt nyskapande former.",
  "tr": "Mandelbrot kümesi ayrıca tamamen\nyeni pek çok şekil de içerir.",
  "uk": "Множина Мандельброта містить також\nбагато цілком нових форм.",
  "vi": "Tập Mandelbrot cũng chứa nhiều\nhình dạng hoàn toàn mới lạ.",
  "zh": "Mandelbrot 集中还包含许多\n前所未见的崭新形状。",
  "zh-TW": "曼德布洛特集合也包含許多\n前所未見的全新形狀。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
await xaos.setMaxIterations(144);
await xaos.setColoring({ out: "iter+real" });
await xaos.setColoring({ in: "zero" });
await xaos.setView({ x: "0.294490997", y: "-0.0163372737", span: 1.387262420000e-05 });
await sleep(2.000);
await xaos.morphView({ x: "0.2944910925", y: "-0.01633561217", span: 1.083571743000e-06 }, { duration: 3.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1750754674, phase: 0.0000 });
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setView({ x: "-0.56159435", y: "0.64187615", span: 4.367015100000e-04 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1499405657, phase: 0.0000 });
await xaos.setAngle(7.2400);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter+real" });
await xaos.setColoring({ in: "zmag" });
await xaos.setPlane("mu");
await xaos.setView({ x: "-1.94257718066647", y: "-1.77233397601984E-05", span: 2.498640324592e-11, spanY: 2.498640334787e-11 });
await sleep(2.000);
await xaos.morphView({ x: "-1.9425771806688", y: "-1.7723339490488E-05", span: 1.477119637543e-10, spanY: 1.477119655456e-10 }, { duration: 4.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await xaos.setPalette({ algo: "xaos-0", seed: 780175578, phase: 0.0000 });
await xaos.setAngle(0.0000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setView({ x: "0.2989409252714", y: "-0.01731148436377", span: 1.153372743612e-09, spanY: 1.153372744112e-09 });
await sleep(3.000);
await sleep(1.000);
await xaos.waitComplete();
await xaos.morphView({ x: "-0.75", y: "0", span: 2.500000000000e+00 }, { duration: 25.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await sleep(0.500);
overlay.clearScreen();
overlay.setSubtitle("This animation is part of\nanimated tutorial\n\"An introduction to fractals\"\n\nSee https://xaos-project.github.io/\nfor the 8 chapters.", { pos: "center", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle("Rendered by\nXaoS - a real-time fractal zoomer\n\nXaoS is free software. Download it from:\nhttps://xaos-project.github.io/\nto see the whole tutorial calculated in\nrealtime at much higher quality.", { pos: "center", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "The introduction to fractals\nwas done by Jan Hubicka in July 1997\nand later modified and updated\nfor new versions of XaoS\n\nCorrections by:\nTim Goodwin <tgoodwin@cygnus.co.uk>\nand\nDavid Meleedy <dmm@skepsis.com>\nand\nNix <nix@esperi.demon.co.uk>",
  "ar": "أعدّ هذه المقدمة في الفركتلات\nJan Hubicka في يوليو 1997\nوعُدّلت وحُدّثت لاحقاً\nللإصدارات الجديدة من XaoS\n\nتصحيحات من:\nTim Goodwin <tgoodwin@cygnus.co.uk>\nو\nDavid Meleedy <dmm@skepsis.com>\nو\nNix <nix@esperi.demon.co.uk>",
  "bn": "ফ্র্যাক্টালের এই পরিচিতিটি\n১৯৯৭ সালের জুলাইয়ে তৈরি করেন Jan Hubicka\nএবং পরে XaoS-এর নতুন সংস্করণের জন্য\nসংশোধন ও হালনাগাদ করা হয়।\n\nসংশোধনী:\nTim Goodwin <tgoodwin@cygnus.co.uk>\nএবং\nDavid Meleedy <dmm@skepsis.com>\nএবং\nNix <nix@esperi.demon.co.uk>",
  "cs": "Úvod do fraktálů\nvytvořil Jan Hubička \nv červenci roku 1997",
  "de": "Die Einführung in die Fraktale wurde\nim Juli 1997 von Jan Hubicka erstellt.\nÜbersetzung von Jens Kilian.",
  "es": "La introducción a los fractales\nfue hecha por Jan Hubicka en Julio 1997\n# Add your copyright here if you are translating/correcting this file\nY traducido al castellano por:\n César Pérez cpt2@geocities.com\nsuggestions\nPor favor envía tus ideas,\nsugerencias, agradecimientos, reproches\ne informes de errores a\n\nxaos-discuss@lists.sourceforge.net\n\nGracias.",
  "fr": "Cette introduction aux fractales\na été écrite par Jan Hubicka\nin Juillet 1997 et traduite\nen Français par\nEric Courteau [ecourteau@cplus.fr]\net\nJP Demailly [demailly@ujf-grenoble.fr]",
  "he": "המבוא לפרקטלים נכתב על ידי\nJan Hubicka ביולי 1997,\nושונה ועודכן מאוחר יותר\nעבור גרסאות חדשות של XaoS\n\nתיקונים מאת:\nTim Goodwin <tgoodwin@cygnus.co.uk>\nו-\nDavid Meleedy <dmm@skepsis.com>\nו-\nNix <nix@esperi.demon.co.uk>",
  "hi": "फ्रैक्टल का परिचय जुलाई 1997 में\nJan Hubicka द्वारा तैयार किया गया\nऔर बाद में XaoS के नए संस्करणों\nके लिए संशोधित व अद्यतन किया गया\n\nसंशोधन:\nTim Goodwin <tgoodwin@cygnus.co.uk>\nतथा\nDavid Meleedy <dmm@skepsis.com>\nतथा\nNix <nix@esperi.demon.co.uk>",
  "hu": "Bevezetés a fraktálok világába\n\nÍrta: Jan Hubička 1997 júliusában,\nilletve később további\nmódosításokat eszközölt\n\nMagyar fordítás:\nKovács Zoltán <kovzol@math.u-szeged.hu>",
  "hy": "Ֆրակտալների ներածությունը կատարել է\nJan Hubicka-ն 1997 թ. հուլիսին,\nհետագայում թարմացվել է XaoS-ի\nնոր տարբերակների համար\n\nՈւղղումներ.\nTim Goodwin <tgoodwin@cygnus.co.uk>\nև\nDavid Meleedy <dmm@skepsis.com>\nև\nNix <nix@esperi.demon.co.uk>",
  "id": "Pengantar fraktal ini dibuat oleh\nJan Hubicka pada Juli 1997 lalu diubah\ndan diperbarui untuk versi baru XaoS\n\nKoreksi oleh:\nTim Goodwin <tgoodwin@cygnus.co.uk>\ndan\nDavid Meleedy <dmm@skepsis.com>\ndan\nNix <nix@esperi.demon.co.uk>",
  "is": "Kynninguna á fraktölum vann\nJan Hubicka í júlí 1997 og henni var\nsíðar breytt og hún uppfærð fyrir\nnýjar útgáfur af XaoS.\n\nLeiðréttingar:\nTim Goodwin <tgoodwin@cygnus.co.uk>\nog\nDavid Meleedy <dmm@skepsis.com>\nog\nNix <nix@esperi.demon.co.uk>",
  "it": "L'introduzione ai frattali è stata\ncreata da Jan Hubicka nel Luglio 1997 e\nsuccessivamente modificata e aggiornata\nper le nuove versioni di XaoS.\n\nCorrezioni a cura di:\nTim Goodwin <tgoodwin@cygnus.co.uk>\ne\nDavid Meleedy <dmm@skepsis.com>\ne\nNix <nix@esperi.demon.co.uk>",
  "ja": "この「フラクタル入門」は1997年7月に\nJan Hubicka が作成し、その後の\nXaoSの新しいバージョンに合わせて\n修正・更新されました。\n\n校正協力：\nTim Goodwin <tgoodwin@cygnus.co.uk>\nDavid Meleedy <dmm@skepsis.com>\nNix <nix@esperi.demon.co.uk>",
  "ko": "프랙탈 입문은 1997년 7월\nJan Hubicka가 작성했으며, 이후\nXaoS 새 버전에 맞게 수정·갱신되었습니다.\n\n교정:\nTim Goodwin <tgoodwin@cygnus.co.uk>\nDavid Meleedy <dmm@skepsis.com>\nNix <nix@esperi.demon.co.uk>",
  "nl": "De inleiding tot fractals werd gemaakt\ndoor Jan Hubicka in juli 1997 en later\naangepast en bijgewerkt voor nieuwe\nversies van XaoS\n\nCorrecties door:\nTim Goodwin <tgoodwin@cygnus.co.uk>\nen\nDavid Meleedy <dmm@skepsis.com>\nen\nNix <nix@esperi.demon.co.uk>",
  "pl": "Wprowadzenie do fraktali przygotował\nJan Hubicka w lipcu 1997 roku,\na później je zmodyfikowano i zaktualizowano\ndla nowych wersji XaoS.\n\nPoprawki:\nTim Goodwin <tgoodwin@cygnus.co.uk>\noraz\nDavid Meleedy <dmm@skepsis.com>\noraz\nNix <nix@esperi.demon.co.uk>",
  "pt": "Uma introdução aos fractais\nfoi feita por Jan Hubicka em 07/1997\ne mais tarde, modificada e atualizada\npara novas versões do XaoS\n\nCorreções de:\nTim Goodwin <tgoodwin@cygnus.co.uk>\ne\nDavid Meleedy <dmm@skepsis.com>\ne\nNix <nix@esperi.demon.co.uk>",
  "ro": "Introducerea la fractali\na fost facuta de Jan Hubicka in iulie\n1997, modificata si actualizata\nulterior pentru versiuni noi\nale XaoS\n\nCorecturi de catre:\nTim Goodwin <tgoodwin@cygnus.co.uk>\nsi\nDavid Meleedy <dmm@skepsis.com>\nsi\nNix <nix@esperi.demon.co.uk>",
  "ru": "Введение в фракталы было\nсделано Яном Хубицким в июле\n1997 года и позже изменено и\nобновлено для новых версий XaoS\n\nИсправления сделали:\nТим Гудвин <tgoodwin@cygnus.co.uk>\nи\nДэвид Милиди <dmm@skepsis.com>,\nа также\nNix <nix@esperi.demon.co>",
  "sk": "Úvod do fraktálov vytvoril\nJan Hubicka v júli 1997 a neskôr\nho upravili a aktualizovali pre\nnové verzie programu XaoS.\n\nOpravy:\nTim Goodwin <tgoodwin@cygnus.co.uk>\na\nDavid Meleedy <dmm@skepsis.com>\na\nNix <nix@esperi.demon.co.uk>",
  "sr": "Увод у фрактале направио је\nJan Hubicka у јулу 1997. године,\nа касније је мењан и ажуриран\nза нове верзије XaoS-а.\n\nИсправке:\nTim Goodwin <tgoodwin@cygnus.co.uk>\nи\nDavid Meleedy <dmm@skepsis.com>\nи\nNix <nix@esperi.demon.co.uk>",
  "sv": "Introduktionen till fraktaler gjordes\nav Jan Hubicka i juli 1997 och ändrades\noch uppdaterades senare för nya\nversioner av XaoS.\n\nKorrigeringar av:\nTim Goodwin <tgoodwin@cygnus.co.uk>\noch\nDavid Meleedy <dmm@skepsis.com>\noch\nNix <nix@esperi.demon.co.uk>",
  "tr": "Fraktallara giriş Jan Hubicka\ntarafından Temmuz 1997'de hazırlandı\nve sonraki XaoS sürümleri için\ngüncellendi\n\nDüzeltmeler:\nTim Goodwin <tgoodwin@cygnus.co.uk>\nve\nDavid Meleedy <dmm@skepsis.com>\nve\nNix <nix@esperi.demon.co.uk>",
  "uk": "Вступ до фракталів підготував\nJan Hubicka у липні 1997 року,\nа згодом його змінили й оновили\nдля нових версій XaoS.\n\nВиправлення:\nTim Goodwin <tgoodwin@cygnus.co.uk>\nта\nDavid Meleedy <dmm@skepsis.com>\nта\nNix <nix@esperi.demon.co.uk>",
  "vi": "Phần nhập môn phân hình do\nJan Hubicka thực hiện tháng 7/1997\nvà được cập nhật cho các bản XaoS mới\n\nHiệu đính bởi:\nTim Goodwin <tgoodwin@cygnus.co.uk>\nvà\nDavid Meleedy <dmm@skepsis.com>\nvà\nNix <nix@esperi.demon.co.uk>",
  "zh": "本分形入门教程由 Jan Hubicka\n于 1997 年 7 月制作，并在后续\nXaoS 版本中经过修改与更新\n\n校对：\nTim Goodwin <tgoodwin@cygnus.co.uk>\n与\nDavid Meleedy <dmm@skepsis.com>\n与\nNix <nix@esperi.demon.co.uk>",
  "zh-TW": "這份碎形簡介由 Jan Hubicka\n於 1997 年 7 月撰寫，\n之後配合新版本的 XaoS 持續修改更新\n\n校訂與協助：\nTim Goodwin <tgoodwin@cygnus.co.uk>\n與\nDavid Meleedy <dmm@skepsis.com>\n與\nNix <nix@esperi.demon.co.uk>",
}, { pos: "top", align: "center", color: "#f5f7fc" });
overlay.setSubtitle("You can redistribute this animation\nfreely as long as the original MPEG file is untouched.", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
