// Converted from XaoS tutorial/incolor.xaf
// SPDX-License-Identifier: GPL-2.0-or-later

await xaos.reset();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "Usually, points inside the set are\ndisplayed using a single solid\ncolor.",
  "cs": "Většinou se body\nuvnitř množiny kreslí jednou\nbarvou",
  "de": "Normalerweise werden die Bildpunkte\nim Innern der berechneten Menge als\neinheitliche Farbe dargestellt.",
  "es": "Normalmente, los puntos dentro\ndel conjunto se ponen usando un único\ncolor solido.",
  "fr": "Normalement les points à\nl'intérieur de l'ensemble sont\nd'une seule couleur.",
  "hu": "Általában a halmaz belsejében\nlévő pontokat ugyanazzal\na színnel ábrázoljuk.",
  "it": "Di solito i punti interni dell'insieme\nsono visualizzati utilizzando un singolo\ncolore a tinta unita.",
  "pt": "Em geral,pontos internos do conjunto são\nexibidos utilizando uma única cor\nsólida.",
  "ro": "De obicei, punctele care apartin\nmultimii se afiseaza folosind o singura\nculoare.",
  "ru": "Обычно точки внутри множества\nотображаются одним сплошным\nцветом.",
  "ar": "عادةً تُعرض النقاط داخل المجموعة\nبلون واحد ثابت.",
  "bn": "সাধারণত সেটের ভেতরের বিন্দুগুলো\nএকটি একক গাঢ় রঙে দেখানো হয়।",
  "he": "בדרך כלל, נקודות בתוך הקבוצה\nמוצגות בצבע אחיד יחיד.",
  "hi": "आमतौर पर सेट के भीतर के बिंदु\nएक ही ठोस रंग में दिखाए जाते हैं।",
  "hy": "Սովորաբար բազմության ներսի կետերը\nցուցադրվում են մեկ հոծ գույնով։",
  "id": "Biasanya titik di dalam himpunan\nditampilkan dengan satu warna solid.",
  "is": "Venjulega birtast punktar innan\nmengisins í einum heilum lit.",
  "ja": "通常、集合の内側の点は\n単色で塗りつぶされます。",
  "ko": "보통 집합 내부의 점은\n단일한 단색으로 표시됩니다.",
  "nl": "Gewoonlijk krijgen punten binnen de\nverzameling één enkele effen kleur.",
  "pl": "Zwykle punkty wewnątrz zbioru są\nwyświetlane jednym jednolitym kolorem.",
  "sk": "Body vnútri množiny sa zvyčajne\nzobrazujú jedinou plnou farbou.",
  "sr": "Обично се тачке унутар скупа\nприказују једном пуном бојом.",
  "sv": "Vanligtvis visas punkter inuti\nmängden med en enda enfärgad yta.",
  "tr": "Genellikle küme içindeki noktalar tek\nbir düz renkle gösterilir.",
  "uk": "Зазвичай точки всередині множини\nвідображаються одним суцільним кольором.",
  "vi": "Thông thường, các điểm trong tập hợp\nđược hiển thị bằng một màu đặc duy nhất.",
  "zh": "通常，集合内部的点\n会用单一的纯色显示。",
  "zh-TW": "通常，集合內部的點會以\n單一純色顯示。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "This makes the set boundaries\nvery visible, but the areas inside the\nset are quite boring.",
  "cs": "To pěkně zvýrazní hranice\nale oblasti ivnitř vypadají poněkud\nnudně.",
  "de": "Dies macht die Ränder der Menge deutlich\nsichtbar, aber der Innenraum kann durch\ndie Farbfläche recht langweilig werden.",
  "es": "Esto hace los límites del\nconjunto muy visibles, pero las áreas\ndentro del conjunto son muy aburridas.",
  "fr": "Cela rend les frontières\nbien visibles mais peut cacher\ncertains détails",
  "hu": "A halmaz határai ily módon\njól láthatóak, de a halmaz\nbelseje unalmas látvány.",
  "it": "Ciò rende molto visibili i contorni\ndell'insieme, ma le aree interne\nall'insieme stesso risultano\npiuttosto soporifere.",
  "pt": "Isso torna os perímetros do conjunto\nvisíveis, mas as áreas internas do\nconjunto, desinteressantes.",
  "ro": "Acest lucru face granita multimii\nfoarte vizibila, dar zonele din\ninteriorul multimii sunt destul de\nplictisitoare.",
  "ru": "Это делает границы множества очень\nвидимыми, но области внутри\nмножества довольно скучные.",
  "ar": "هذا يجعل حدود المجموعة واضحة جداً،\nلكن المناطق الداخلية\nتكون مملة نوعاً ما.",
  "bn": "এতে সেটের সীমানা স্পষ্ট হয়,\nকিন্তু ভেতরের অংশগুলো বেশ\nএকঘেয়ে দেখায়।",
  "he": "דבר זה מדגיש מאוד את גבולות\nהקבוצה, אך השטח הפנימי\nמשעמם למדי.",
  "hi": "इससे सेट की सीमाएँ साफ़ दिखती हैं,\nपर भीतर का क्षेत्र काफ़ी\nउबाऊ लगता है।",
  "hy": "Դա սահմանները շատ տեսանելի է\nդարձնում, բայց ներսի տիրույթները\nբավականին ձանձրալի են։",
  "id": "Ini membuat batas himpunan sangat jelas,\ntetapi bagian dalamnya agak membosankan.",
  "is": "Það gerir jaðra mengisins mjög\nskýra, en svæðin innan í menginu\neru fremur leiðinleg.",
  "ja": "こうすると集合の境界は\n見やすくなりますが、\n内側の領域はかなり単調です。",
  "ko": "그러면 집합 경계는 아주 잘 보이지만,\n집합 내부는 꽤 지루합니다.",
  "nl": "Zo zijn de randen goed zichtbaar,\nmaar is de binnenkant vrij saai.",
  "pl": "Dobrze uwidacznia to brzeg zbioru,\nale wnętrze bywa dość nudne.",
  "sk": "Vďaka tomu sú hranice množiny\nveľmi výrazné, no oblasti vnútri sú\ndosť nudné.",
  "sr": "То чини границе скупа веома\nуочљивим, али су области унутар\nскупа прилично досадне.",
  "sv": "Det gör mängdens gränser mycket\ntydliga, men områdena inuti mängden\när ganska tråkiga.",
  "tr": "Bu, küme sınırlarını çok belirgin yapar\nama küme içi alanlar oldukça sıkıcıdır.",
  "uk": "Це добре підкреслює межі множини,\nале внутрішня область досить нудна.",
  "vi": "Điều này giúp biên tập rất rõ,\nnhưng vùng bên trong khá nhàm chán.",
  "zh": "这样集合边界非常清晰，\n但集合内部却相当单调。",
  "zh-TW": "這讓集合的邊界非常清楚，\n但集合內部的區域卻很單調。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "To make it a bit more\ninteresting, you can use the\nvalue of the last orbit to assign\ncolor to points inside the set.",
  "cs": "Pokud je chcete mít\ntrochu zábavnější, můžete použit\nhodnotu posledního orbitu\nk určení barvy",
  "de": "Um ihn etwas interessanter zu machen,\nkann der letzte Orbitwert benutzt\nwerden, um die Farbe zu bestimmen.",
  "es": "Para hacerlas un poco más\ninteresantes, puedes usar el valor de\nla última orbita para asignar el\ncolor de los puntos dentro del\nconjunto.",
  "fr": "Il est possible de coloriser\nles points à l'intérieur de l'ensemble\npour rendre intéressantes à regarder\ncertaines zones",
  "hu": "Érdekesebbé tehető a kép,\nha a pálya utoljára számított\npontjának koordinátái alapján\nrendelünk színt a belső pontokhoz.",
  "it": "Per rendere il tutto un po' più\ninteressante, è possibile utilizzare il\nvalore dell'ultima orbita per assegnare\nun colore ai punti interni all'insieme.",
  "pt": "Para torná-las um pouco mais\ninteresantes, você pode utilizar o\nvalor da última órbita para especificar\na cor dos pontos internos do conjunto.",
  "ro": "Pentru a le face mai interesante,\nputeti folosi valoarea ultimei orbite\npentru a atribui o culoare punctelor\ndin interiorul multimii.",
  "ru": "Чтобы сделать его немного\nинтереснее, вы можете использовать\nзначение последней орбиты, чтобы\nназначить цвет точкам внутри множества.",
  "ar": "لجعلها أكثر تشويقاً، يمكنك استخدام\nقيمة آخر مدار لتعيين\nلون للنقاط داخل المجموعة.",
  "bn": "একে কিছুটা আকর্ষণীয় করতে\nশেষ কক্ষপথের মান দিয়ে সেটের ভেতরের\nবিন্দুগুলোতে রঙ দিতে পারেন।",
  "he": "כדי להפוך אותו למעניין יותר,\nאפשר להשתמש בערך המסלול האחרון\nלצביעת נקודות בתוך הקבוצה.",
  "hi": "इसे अधिक रोचक बनाने के लिए आप\nअंतिम कक्षा के मान से सेट के भीतर\nके बिंदुओं को रंग सकते हैं।",
  "hy": "Ավելի հետաքրքիր դարձնելու համար\nկարող եք ներսի կետերին գույն տալ\nվերջին ուղեծրի արժեքով։",
  "id": "Agar lebih menarik, Anda dapat memakai\nnilai orbit terakhir untuk mewarnai\ntitik-titik di dalam himpunan.",
  "is": "Til að gera þau áhugaverðari geturðu\nnotað gildi síðustu brautar til að\nlita punkta inni í menginu.",
  "ja": "もう少し面白くするために、\n最後の軌道の値を使って\n内側の点に色を付けることができます。",
  "ko": "조금 더 흥미롭게 만들기 위해,\n마지막 궤도의 값으로 집합 내부의\n점에 색을 지정할 수 있습니다.",
  "nl": "Om het boeiender te maken, kun je de\nlaatste baanwaarde gebruiken om punten\nbinnenin te kleuren.",
  "pl": "Aby było ciekawiej, można użyć\nwartości ostatniej orbity do nadania\nkolorów punktom wewnątrz zbioru.",
  "sk": "Aby to bolo zaujímavejšie, môžete\nna priradenie farby bodom vnútri\npoužiť hodnotu poslednej orbity.",
  "sr": "Да би било занимљивије, можете\nвредност последње орбите искористити\nза бојење тачака унутар скупа.",
  "sv": "För att göra det mer intressant kan\ndu använda värdet på den sista\nbanpunkten för att färglägga punkter\ninuti mängden.",
  "tr": "Bunu biraz daha ilginç kılmak için\nküme içindeki noktalara son yörüngenin\ndeğerine göre renk atayabilirsiniz.",
  "uk": "Щоб зробити її цікавішою, можна\nвикористати значення останньої орбіти\nдля кольору точок усередині.",
  "vi": "Để thú vị hơn, bạn có thể dùng\ngiá trị quỹ đạo cuối để gán màu\ncho các điểm bên trong tập.",
  "zh": "为了让它更有趣一些，\n你可以用最后一次轨道的值\n给集合内部的点着色。",
  "zh-TW": "為了讓它更有趣一點，\n您可以利用最後軌道的值來為\n集合內部的點指定顏色。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "XaoS has ten different\nways to do that. They are called\n\"in coloring modes\".",
  "cs": "XaoS má deset různých\ntakových výpočtů, které nazývá\n\"incoloring modes\"",
  "de": "XaoS besitzt zehn verschiedene Methoden\ndafür, genannt \"Innere Färbungs Modi\".",
  "es": "XaoS tiene diez formas\ndiferentes de hacerlo. Se denominan\n\"in coloring modes\".",
  "fr": "Xaos utilise dix méthodes\ndifférentes pour le faire. Elles sont\nappelées les colorations internes.",
  "hu": "A XaoS program 10-féle\nlehetőséget kínál ennek\nmegvalósítására. Ezek az ún.\nbelső színezési módok\n(\"in coloring modes\").",
  "it": "XaoS ha dieci modi\ndifferenti per farlo. Sono chiamati\n\"modi di colorazione interna\".",
  "pt": "O XaoS tem dez maneiras\npara isso. Elas são chamadas\n\"modos de cor interna\".",
  "ro": "XaoS are zece feluri diferite de\na face aceasta. Ele se numesc\n\"moduri de colorare interioara\".",
  "ru": "У XaoS есть десять разных способов\nсделать это. Они называются «режимами\nокрашивания снаружи»",
  "ar": "يمتلك XaoS عشر طرق مختلفة\nلذلك، وتُسمى\n\"أوضاع التلوين الداخلي\".",
  "bn": "XaoS-এ এর দশটি ভিন্ন উপায় আছে।\nএগুলোকে \"ইন-কালারিং মোড\" বলে।",
  "he": "ל-XaoS יש עשר דרכים שונות\nלעשות זאת. הן נקראות\n\"מצבי צביעה פנימיים\".",
  "hi": "XaoS में इसके दस अलग तरीके हैं।\nइन्हें \"आंतरिक रंग मोड\"\nकहा जाता है।",
  "hy": "XaoS-ն ունի դրա տասը տարբերակ։\nԴրանք կոչվում են «ներքին\nգունավորման ռեժիմներ»։",
  "id": "XaoS punya sepuluh cara berbeda untuk\nitu. Semuanya disebut \"mode pewarnaan\ndalam\".",
  "is": "XaoS hefur tíu ólíkar leiðir til þess.\nÞær nefnast „innri litunaraðferðir“.",
  "ja": "XaoSには10通りの方法があり、\n「内側カラーリングモード」と\n呼ばれます。",
  "ko": "XaoS에는 이를 위한 10가지 방법이\n있으며, \"내부 채색 모드\"라 부릅니다.",
  "nl": "XaoS heeft daar tien manieren voor.\nZe heten \"binnenkleurmodi\".",
  "pl": "XaoS oferuje dziesięć takich metod.\nNazywają się „trybami kolorowania\nwewnętrznego”.",
  "sk": "XaoS ponúka desať rôznych spôsobov.\nVolajú sa „režimy vnútorného\nfarbenia“.",
  "sr": "XaoS има десет различитих начина\nза то. Зову се „режими унутрашњег\nбојења“.",
  "sv": "XaoS har tio olika sätt att göra\ndetta. De kallas ”inre\nfärgläggningslägen”.",
  "tr": "XaoS'ta bunu yapmanın on farklı yolu\nvardır. Bunlara \"iç renklendirme\nkipleri\" denir.",
  "uk": "У XaoS є десять способів для цього.\nВони називаються «режимами внутрішнього\nрозфарбування».",
  "vi": "XaoS có mười cách khác nhau.\nChúng được gọi là các chế độ\n\"tô màu trong\" (in-coloring).",
  "zh": "XaoS 提供了十种不同的方法。\n它们被称为“内部着色模式”。",
  "zh-TW": "XaoS 提供了十種不同的做法，\n稱之為「內部著色模式」。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "zmag\n\nColor is calculated from\nthe magnitude of the last orbit.",
  "cs": "zmag\n\nBarva se počítá podle\nvzdálenosti posledního\norbitu od počátku",
  "de": "zmag\n\nDie Farbe wird aus dem Betrag\ndes letzten Orbits berechnet.",
  "es": "zmag\n\nEl color se calcula a traves de la\nmagnitud de la última órbita.",
  "fr": "zmag\n\nLa couleur est calculée d'après \nla valeur de la dernière orbite",
  "hu": "zmag (z-nagyság)\n\nA pálya utolsó pontjának\nabszolút értéke alapján\nszínezzük a belső pontot.",
  "it": "zmag\n\nIl colore viene calcolato a partire\ndall'ampiezza dell'ultima orbita.",
  "pt": "zmag\n\nA cor é calculada pela\nmagnitude da última órbita.",
  "ro": "zmag\n\nCuloarea se calculeaza folosind\nmagnitudinea ultimei orbite.",
  "ru": "zmag\n\nЦвет рассчитывается по\nвеличине последней орбиты.",
  "ar": "zmag\n\nيُحسب اللون من مقدار\n(معيار) آخر مدار.",
  "bn": "zmag\n\nশেষ কক্ষপথের মান (magnitude) থেকে\nরঙ হিসাব করা হয়।",
  "he": "zmag\n\nהצבע מחושב מתוך הגודל\nשל המסלול האחרון.",
  "hi": "zmag\n\nरंग की गणना अंतिम कक्षा के\nपरिमाण से की जाती है।",
  "hy": "zmag\n\nԳույնը հաշվվում է վերջին ուղեծրի\nմեծությունից։",
  "id": "zmag\n\nWarna dihitung dari magnitudo orbit\nterakhir.",
  "is": "zmag\n\nLiturinn er reiknaður úr lengd\nsíðustu brautar.",
  "ja": "zmag\n\n最後の軌道の大きさ（絶対値）から\n色を計算します。",
  "ko": "zmag\n\n마지막 궤도의 크기(절댓값)로부터\n색을 계산합니다.",
  "nl": "zmag\n\nDe kleur wordt berekend uit de grootte\n(magnitude) van de laatste baanwaarde.",
  "pl": "zmag\n\nKolor obliczany jest na podstawie\nmodułu ostatniej orbity.",
  "sk": "zmag\n\nFarba sa počíta z veľkosti\n(modulu) poslednej orbity.",
  "sr": "zmag\n\nБоја се рачуна из величине\n(модула) последње орбите.",
  "sv": "zmag\n\nFärgen beräknas utifrån beloppet\nav den sista banpunkten.",
  "tr": "zmag\n\nRenk, son yörüngenin büyüklüğünden\nhesaplanır.",
  "uk": "zmag\n\nКолір обчислюється за модулем\nостанньої орбіти.",
  "vi": "zmag\n\nMàu sắc được tính từ độ lớn\ncủa quỹ đạo cuối.",
  "zh": "zmag\n\n根据最后一次轨道的模长\n计算颜色。",
  "zh-TW": "zmag\n\n顏色是根據最後軌道位置的\n量值（大小）計算出來的。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("mandel");
await xaos.setFastJulia(false);
await xaos.setPalette({ cycleEnabled: false });
await xaos.setPeriodicity(true);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zmag" });
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.75", y: "0", span: 2.500000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 908613446, phase: 0.0000 });
await xaos.setFormula("octo");
await xaos.setFastJulia(false);
await xaos.setPalette({ cycleEnabled: false });
await xaos.setPeriodicity(true);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zmag" });
await xaos.setPlane("mu");
await xaos.setView({ x: "0.0055066", y: "0.0073919", span: 5.303600000000e-01 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1374335931, phase: 0.0000 });
await xaos.setFormula("mandel3");
await xaos.setFastJulia(false);
await xaos.setPalette({ cycleEnabled: false });
await xaos.setPeriodicity(true);
await xaos.setJuliaPreviewSeed({ re: "0.51635174418604654479", im: "-0.47500000000000003054" });
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "potential" });
await xaos.setColoring({ in: "zmag" });
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "0.29424", y: "-0.50094", span: 2.024000000000e-01 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1296014835, phase: 0.0000 });
await xaos.setFormula("mandel");
await xaos.setFastJulia(false);
await xaos.setPalette({ cycleEnabled: false });
await xaos.setPeriodicity(true);
await xaos.setAngle(206.0000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zmag" });
await xaos.setPlane("mu");
await xaos.setView({ x: "0.11921", y: "0.61908", span: 1.271400000000e-01 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1296014835, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setFastJulia(false);
await xaos.setPalette({ cycleEnabled: false });
await xaos.setPeriodicity(true);
await xaos.setJuliaPreviewSeed({ re: "0.99818082191979386436", im: "0.0070950445135695779271" });
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zmag" });
await xaos.setPlane("lambda");
await xaos.setView({ x: "1.122", y: "0.01506", span: 5.317000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1296014835, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setFastJulia(false);
await xaos.setPalette({ cycleEnabled: false });
await xaos.setPeriodicity(true);
await xaos.setJuliaPreviewSeed({ re: "0.99818082191979386436", im: "0.0070950445135695779271" });
await xaos.setAngle(-278.0000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(51);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zmag" });
await xaos.setPlane("inv-mu-plus-quarter");
await xaos.setView({ x: "-1.669", y: "-0.2679", span: 5.317000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 2075544141, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setFastJulia(false);
await xaos.setPalette({ cycleEnabled: false });
await xaos.setPeriodicity(true);
await xaos.setJuliaPreviewSeed({ re: "1.0193608855903043253", im: "-0.12168203319766217848" });
await xaos.setAngle(-91.6000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(33);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zmag" });
await xaos.setPlane("mu");
await xaos.setView({ x: "0.49", y: "-0.1048", span: 1.093000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 178743984, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setFastJulia(false);
await xaos.setPalette({ cycleEnabled: false });
await xaos.setPeriodicity(true);
await xaos.setJuliaPreviewSeed({ re: "0.0033200691478789011099", im: "1.1344324381483784749" });
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(14);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zmag" });
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0.1426", y: "-0.07279", span: 4.545000000000e+00 });
await sleep(2.000);
await xaos.reset();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "Decomposition like\n\nThis works in same way\nas color decomposition\nin outside coloring modes",
  "cs": "Decomposition like\n\nFunguje stejne jako\n\"color decomposition\"\nv \"outcoloring modes\"\ntedy podle úhlu posledního\norbitu",
  "de": "decomposition like\n\nArbeitet in derselben Weise wie die\nFarbzerlegung bei der Einfärbung\nder äußeren Bildpunkte.",
  "es": "Parecido a decomposition\n\nEste modo funciona como\nla descomposición del color\nen los modos outside coloring",
  "fr": "Décomposition\n\nMême méthode que pour\nl'ensemble externe.",
  "hu": "Decomposition like\n(dekompozíciószerű)\n\nLásd a külső színezéseket,\nez teljesen ugyanaz,\nmint az ott leírt.",
  "it": "Genere scomposizione\n\nFunziona allo stesso modo\ndella scomposizione colore\nper i modi di colorazione esterna.",
  "pt": "Modo de decomposição\n\nFunciona da mesma maneira\nque a decomposição de cores\ndo modo de cor externa",
  "ro": "Descompunere\n\nAceasta functioneaza la fel ca\ndescompunerea culorilor din modurile\nde colorare exterioara",
  "ru": "Разложение как\n\nЭто работает так же, как\nразложение цвета в режимах\nокрашивания снаружи",
  "ar": "شبيه التفكيك (Decomposition like)\n\nيعمل بنفس طريقة تفكيك الألوان\nفي أوضاع التلوين الخارجي.",
  "bn": "ডিকম্পোজিশন লাইক\n\nএটি আউট-কালারিং মোডের\nকালার ডিকম্পোজিশনের মতোই\nকাজ করে।",
  "he": "דמוי פירוק\n\nפועל באותה דרך כמו פירוק צבע\nבמצבי צביעה חיצוניים.",
  "hi": "अपघटन जैसा\n\nयह बाहरी रंग मोड के रंग अपघटन\nकी ही तरह काम करता है।",
  "hy": "Վերլուծության նման\n\nԱշխատում է նույն կերպ, ինչ արտաքին\nգույների վերլուծությունը",
  "id": "Mirip dekomposisi\n\nBekerja dengan cara yang sama seperti\ndekomposisi warna pada mode pewarnaan\nluar.",
  "is": "Eins og skipting\n\nÞetta virkar á sama hátt og\nlitaskipting í ytri\nlitunaraðferðum.",
  "ja": "Decomposition like\n\n外側カラーリングの\ncolor decomposition と\n同じ仕組みで動作します。",
  "ko": "Decomposition like\n\n외부 채색 모드의\ncolor decomposition과\n같은 방식으로 작동합니다.",
  "nl": "Decompositie-achtig\n\nDit werkt op dezelfde manier als\nkleurdecompositie bij buitenkleurmodi.",
  "pl": "Jak dekompozycja\n\nDziała tak samo jak dekompozycja\nkolorów w trybach zewnętrznych.",
  "sk": "Decomposition like\n\nFunguje rovnako ako farebný rozklad\nv režimoch vonkajšieho farbenia.",
  "sr": "Decomposition like\n\nРади на исти начин као декомпозиција\nбоја код спољашњих режима бојења.",
  "sv": "Uppdelningsliknande\n\nFungerar på samma sätt som\nfärguppdelning i yttre\nfärgläggningslägen.",
  "tr": "Ayrıştırma benzeri\n\nDış renklendirme kiplerindeki renk\nayrıştırmayla aynı şekilde çalışır",
  "uk": "Подібний до розкладу\n\nПрацює так само, як колірний розклад\nу зовнішніх режимах.",
  "vi": "Kiểu phân rã (Decomposition like)\n\nHoạt động tương tự phân rã màu\nở chế độ tô màu ngoài.",
  "zh": "类分解 (Decomposition like)\n\n工作方式与外部着色模式中的\n色彩分解相同。",
  "zh-TW": "類分解（Decomposition like）\n\n運作方式與外部著色模式中的\n色彩分解相同。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("mandel");
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "decomp" });
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.75", y: "0", span: 2.500000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 2092457178, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "-1.0116279069767442512", im: "0" });
await xaos.setMaxIterations(69);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "decomp" });
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "-0.07681", y: "-0.03293", span: 5.373000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 2050013617, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "1.0320331828899885792", im: "0.0011529625858033702327" });
await xaos.setMaxIterations(109);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "decomp" });
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0.315", y: "1.49", span: 3.790000000000e+01 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1635547336, phase: 0.0000 });
await xaos.setFormula("mandel3");
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zmag" });
await xaos.setPlane("mu");
await xaos.setView({ x: "0.010765", y: "-1.0423", span: 5.377400000000e-01 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 440291327, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "-1.0116279069767442512", im: "0" });
await xaos.setMaxIterations(69);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "decomp" });
await xaos.setPlane("lambda");
await xaos.setView({ x: "0.9819", y: "-0.01391", span: 2.869000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 2046286303, phase: 0.0000 });
await xaos.setFormula("magnet");
await xaos.setAngle(92.6000);
await xaos.setMaxIterations(3);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "decomp" });
await xaos.setPlane("mu");
await xaos.setView({ x: "1.5222", y: "0.0039414", span: 5.832400000000e-01, spanY: 8.554100000000e-01 });
await sleep(2.000);
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("newton");
await xaos.setAngle(-89.0000);
await xaos.setMaxIterations(3);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "decomp" });
await xaos.setPlane("inv-lambda");
await xaos.setView({ x: "-0.3512", y: "-0.06769", span: 2.500000000000e+00 });
await sleep(2.000);
await sleep(2.000);
overlay.clearScreen();
await sleep(1.000);
overlay.clearScreen();
overlay.setSubtitle({
  "en": "Real / Imag\n\nColor is calculated from the\nreal part of the last orbit divided\nby the imaginary part.",
  "cs": "real/imag\n\nJak název napovídá, barva\nse vypočte podle reálné části\nposledního orbitu vydělené imaginární",
  "de": "real/imag\n\nDie Farbe errechnet sich aus dem\nRealteil des letzten Orbits, geteilt\ndurch den Imaginärteil.",
  "es": "Real / Imag\n\nEl color es calculado a partir\nde la parte real de la última\nórbita dividido por la parte \nimaginaria.",
  "fr": "real/imag\n\nLa couleur dépend de la partie réelle\nde la dernière orbite divisée par\nla partie imaginaire",
  "hu": "real/imag\n(valós/képzetes)\n\nA pálya utolsó pontjának\nvalós részét elosztjuk\na képzetes résszel,\ns ez alapján színezünk.",
  "it": "Real / Imag\n\nIl colore viene calcolato a partire\ndalla divisione tra la parte reale\ndell'ultima orbita e la sua parte\nimmaginaria.",
  "pt": "Real / Imag\n\nA cor é calculada pela\nparte real da última órbita dividida\npela parte imaginária.",
  "ro": "Real / Imag\n\nCuloarea se calculeaza din partea reala\na ultimei orbite, impartita la\npartea imaginara.",
  "ru": "Действ / Мним\n\nЦвет вычисляется из действительной\nчасти последней орбиты, делённой на\nмнимую часть.",
  "ar": "Real / Imag\n\nيُحسب اللون من الجزء الحقيقي\nلآخر مدار مقسوماً على\nالجزء التخيلي.",
  "bn": "Real / Imag\n\nশেষ কক্ষপথের বাস্তব অংশকে\nকাল্পনিক অংশ দিয়ে ভাগ করে\nরঙ হিসাব করা হয়।",
  "he": "Real / Imag\n\nהצבע מחושב מתוך החלק הממשי\nשל המסלול האחרון חלקי\nהחלק המדומה.",
  "hi": "Real / Imag\n\nरंग की गणना अंतिम कक्षा के वास्तविक\nभाग को काल्पनिक भाग से भाग देकर\nकी जाती है।",
  "hy": "Իրական / Կեղծ\n\nԳույնը հաշվվում է վերջին ուղեծրի\nիրական մասը կեղծ մասի վրա\nբաժանելով։",
  "id": "Real / Imag\n\nWarna dihitung dari bagian riil orbit\nterakhir dibagi bagian imajinernya.",
  "is": "Real / Imag\n\nLiturinn er reiknaður úr raunhluta\nsíðustu brautar deilt með\nþverhlutanum.",
  "ja": "Real / Imag\n\n最後の軌道の実部を虚部で割った値\nから色を計算します。",
  "ko": "Real / Imag\n\n마지막 궤도의 실수부를 허수부로\n나눈 값으로 색을 계산합니다.",
  "nl": "Real / Imag\n\nDe kleur wordt berekend uit het reële\ndeel van de laatste baanwaarde gedeeld\ndoor het imaginaire deel.",
  "pl": "Real / Imag\n\nKolor obliczany jest z ilorazu\nczęści rzeczywistej i urojonej\nostatniej orbity.",
  "sk": "Real / Imag\n\nFarba sa počíta ako podiel reálnej\na imaginárnej časti poslednej orbity.",
  "sr": "Real / Imag\n\nБоја се рачуна из реалног дела\nпоследње орбите подељеног\nимагинарним делом.",
  "sv": "Real / Imag\n\nFärgen beräknas utifrån realdelen\nav den sista banpunkten dividerat\nmed imaginärdelen.",
  "tr": "Reel / Sanal\n\nRenk, son yörüngenin reel kısmının\nsanal kısmına bölümünden hesaplanır.",
  "uk": "Real / Imag\n\nКолір обчислюється як частка дійсної\nчастини останньої орбіти, поділеної\nна уявну.",
  "vi": "Real / Imag\n\nMàu sắc được tính từ phần thực\nchia cho phần ảo của quỹ đạo cuối.",
  "zh": "Real / Imag\n\n根据最后一次轨道的实部\n除以虚部来计算颜色。",
  "zh-TW": "Real / Imag\n\n顏色是根據最後軌道位置的\n實部除以虛部來計算的。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ algo: "xaos-0", seed: 316179017, phase: 0.0000 });
await xaos.setFormula("mandel");
await xaos.setAngle(-269.0000);
await xaos.setMaxIterations(23);
await xaos.setColoring({ out: "potential" });
await xaos.setColoring({ in: "real/imag" });
await xaos.setPlane("mu");
await xaos.setView({ x: "-1.1191", y: "0.018307", span: 7.316900000000e-01 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1803744779, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "0.91678779069767447766", im: "0" });
await xaos.setMaxIterations(23);
await xaos.setColoring({ out: "potential" });
await xaos.setColoring({ in: "real/imag" });
await xaos.setPlane("lambda");
await xaos.setView({ x: "1.004", y: "0.0282", span: 3.964000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1859447053, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "-0.001876576933332209287", im: "-0.98171852920553827619" });
await xaos.setMaxIterations(23);
await xaos.setColoring({ out: "potential" });
await xaos.setColoring({ in: "real/imag" });
await xaos.setPlane("inv-lambda-minus-one");
await xaos.setView({ x: "0.01817", y: "-0.02144", span: 1.726000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1682767831, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "0.00091118775333588145765", im: "1.1002594413894568254" });
await xaos.setAngle(269.0000);
await xaos.setMaxIterations(29);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "real/imag" });
await xaos.setPlane("inv-mu-plus-quarter");
await xaos.setView({ x: "1.016", y: "-0.01369", span: 4.394000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1119368436, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "-0.015201007401092396162", im: "1.0175332998187412144" });
await xaos.setAngle(53.3000);
await xaos.setMaxIterations(23);
await xaos.setColoring({ out: "potential" });
await xaos.setColoring({ in: "real/imag" });
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.02133", y: "-0.02183", span: 1.838000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 80287465, phase: 0.0000 });
await xaos.setFilter("edge", false);
await xaos.setFilter("edge2", false);
await xaos.setFilter("starfield", false);
await xaos.setFilter("stereogram", false);
await xaos.setFilter("dynres", false);
await xaos.setFilter("blur", false);
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "0.010537790697674419326", im: "-1.0000000000000000644" });
await xaos.setMaxIterations(29);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "real/imag" });
await xaos.setPlane("mu");
await xaos.setView({ x: "0.99367", y: "0.0082224", span: 1.817600000000e-01 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 968576081, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setAngle(269.0000);
await xaos.setMaxIterations(4);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "real/imag" });
await xaos.setJuliaMode(false);
await xaos.setPlane("inv-mu-minus-feigenbaum");
await xaos.setView({ x: "0.673", y: "-0.08436", span: 4.728000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1643640198, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "-0.041208426610812590712", im: "0.99591053493170438997" });
await xaos.setAngle(269.0000);
await xaos.setMaxIterations(31);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "real/imag" });
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0.001472", y: "0.0498", span: 1.796000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 138178840, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "0.56081884115315299691", im: "-0.89205234389379667564" });
await xaos.setAngle(269.0000);
await xaos.setMaxIterations(31);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "real/imag" });
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.03214", y: "0.1208", span: 2.070000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1481811987, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "-1.0245174137601370517", im: "-0.022967925537881418383" });
await xaos.setAngle(-55.2000);
await xaos.setMaxIterations(31);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "real/imag" });
await xaos.setPlane("inv-mu-minus-feigenbaum");
await xaos.setView({ x: "0.194", y: "2.18", span: 1.780000000000e+01 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 518577061, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "-0.99582122093023262217", im: "-0.010416666666666667389" });
await xaos.setMaxIterations(31);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "real/imag" });
await xaos.setPlane("mu");
await xaos.setView({ x: "0.01581", y: "-0.01563", span: 2.500000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 518577061, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setAngle(-33.3000);
await xaos.setMaxIterations(31);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "real/imag" });
await xaos.setJuliaMode(false);
await xaos.setPlane("mu");
await xaos.setView({ x: "0.607805", y: "-1.06162", span: 1.671520000000e-02 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 2038512389, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "0.99846306178704001907", im: "0.57668952404741158693" });
await xaos.setMaxIterations(23);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "real/imag" });
await xaos.setPlane("lambda");
await xaos.setView({ x: "0.6589", y: "0.2169", span: 1.823000000000e+00 });
await sleep(4.000);
await sleep(2.000);
overlay.clearScreen();
await sleep(1.000);
overlay.clearScreen();
overlay.setSubtitle({
  "en": "The next 6 coloring modes are\nformulas mostly chosen at random, or\ncopied from other programs.",
  "cs": "Následujících 6 režimů\nnemá nějaké hlubší opodstatnění\nsnad mimo toho, že vypadají zajímavě.\nČást je opsána z programu flarium.",
  "de": "Die anderen 6 Modi sind meist zufällig\ngewählte oder aus dem Programm\n\"Flarium\" stammende Formeln.",
  "es": "Los 6 siguientes modos son\nfórmulas elegidas aleatoriamente,\no copiadas de otros programas.",
  "fr": "les 6 méthodes de coloration\nsuivantes sont choisis au hasard ou\nrepris du logiciel Flarium.",
  "hu": "A következő hatféle színezési\nmód formulái vagy véletlenszerűek,\nvagy más programokból\nlettek átvéve.",
  "it": "I prossimi 6 modi di colorazione sono\nper la maggior parte formule scelte a\ncaso o copiate da altri programmi.",
  "pt": "Os próximos 6 modos de cor são\nfórmulas escolhidas ao acaso ou\ncopiadas de outros programas.",
  "ro": "Urmatoarele 6 moduri de colorare\nsunt formule alese aleator sau copiate\ndin alte programe.",
  "ru": "Следующие 6 режимов окрашивания -\nэто формулы, которые выбираются в\nосновном случайным образом или\nкопируются из других программ.",
  "ar": "أوضاع التلوين الستة التالية هي\nصيغ اختيرت في الغالب عشوائياً\nأو نُسخت من برامج أخرى.",
  "bn": "পরের ৬টি কালারিং মোডের সূত্র\nপ্রায়ই এলোমেলোভাবে নেওয়া হয়েছে\nবা অন্য প্রোগ্রাম থেকে কপি করা।",
  "he": "6 מצבי הצביעה הבאים הם נוסחאות\nשנבחרו ברובן באקראי, או הועתקו\nמתוכנות אחרות.",
  "hi": "अगले 6 रंग मोड ऐसे सूत्र हैं जिन्हें\nमुख्यतः बेतरतीब चुना गया या अन्य\nप्रोग्रामों से कॉपी किया गया।",
  "hy": "Հաջորդ 6 գունավորման ռեժիմները\nհիմնականում պատահական ընտրված կամ\nայլ ծրագրերից պատճենված բանաձևեր են։",
  "id": "Enam mode pewarnaan berikutnya adalah\nrumus yang sebagian besar dipilih acak\natau disalin dari program lain.",
  "is": "Næstu 6 litunaraðferðir eru formúlur\nsem að mestu voru valdar af handahófi\neða afritaðar úr öðrum forritum.",
  "ja": "残りの6つのモードは、\nほとんどがランダムに選ばれた式や\n他のプログラムからの移植です。",
  "ko": "나머지 6가지 채색 모드는 대부분\n무작위로 고르거나 다른 프로그램에서\n가져온 공식들입니다.",
  "nl": "De volgende 6 kleurmodi zijn formules\ndie grotendeels willekeurig gekozen of\nuit andere programma's overgenomen zijn.",
  "pl": "Kolejne 6 trybów to wzory wybrane\ngłównie losowo albo skopiowane\nz innych programów.",
  "sk": "Ďalších 6 režimov farbenia sú vzorce\nvybrané prevažne náhodne alebo\nskopírované z iných programov.",
  "sr": "Следећих 6 режима бојења су формуле\nуглавном изабране насумично или\nскопиране из других програма.",
  "sv": "De följande 6 färgläggningslägena är\nformler som mest valts slumpmässigt,\neller kopierats från andra program.",
  "tr": "Sonraki 6 renklendirme kipi, çoğunlukla\nrastgele seçilmiş veya başka programlardan\nalınmış formüllerdir.",
  "uk": "Наступні 6 режимів — це формули,\nпереважно вибрані випадково або\nскопійовані з інших програм.",
  "vi": "6 chế độ tô màu tiếp theo là các\ncông thức chọn ngẫu nhiên, hoặc\nsao chép từ các chương trình khác.",
  "zh": "接下来的 6 种着色模式\n多是随机选择的公式，\n或从其他程序复制而来。",
  "zh-TW": "接下來的 6 種著色模式，\n大多是隨機挑選的公式，\n或參考自其他程式。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ algo: "xaos-2", seed: 468582392, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "-0.010537790697674419217", im: "-1.212500000000000078" });
await xaos.setAngle(271.0000);
await xaos.setMaxIterations(9);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "absdiff" });
await xaos.setPlane("inv-mu-minus-feigenbaum");
await xaos.setView({ x: "0.9442", y: "-0.01611", span: 1.387000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-2", seed: 1742583910, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "0.010537790697674419326", im: "-1.0375000000000000668" });
await xaos.setAngle(-216.0000);
await xaos.setMaxIterations(9);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "absdiff" });
await xaos.setPlane("inv-mu-minus-feigenbaum");
await xaos.setView({ x: "-0.743", y: "0.164", span: 1.250000000000e+01 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-2", seed: 1922881361, phase: 0.0000 });
await xaos.setFormula("mandel9");
await xaos.setJuliaPreviewSeed({ re: "0.0052688957935183619152", im: "-0.91151897227867659647" });
await xaos.setAngle(67.7000);
await xaos.setMaxIterations(4);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "atanprod" });
await xaos.setJuliaMode(true);
await xaos.setPlane("inv-mu-minus-feigenbaum");
await xaos.setView({ x: "2.3932", y: "-0.56", span: 2.259000000000e-01 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-1", seed: 1535806032, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "-0.67135237886336130721", im: "0.92851329576250411335" });
await xaos.setAngle(-128.0000);
await xaos.setMaxIterations(8);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "squares" });
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.04962", y: "0.03751", span: 1.198000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 846255931, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "0.074439009100257388105", im: "0.88620092354082617898" });
await xaos.setAngle(123.0000);
await xaos.setMaxIterations(3);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "cosmag" });
await xaos.setPlane("inv-mu-minus-feigenbaum");
await xaos.setView({ x: "0.3535", y: "0.5206", span: 7.212000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-1", seed: 6684175, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "0.074439009100257388105", im: "0.88620092354082617898" });
await xaos.setAngle(310.0000);
await xaos.setMaxIterations(3);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "cosmag" });
await xaos.setPlane("inv-mu-minus-feigenbaum");
await xaos.setView({ x: "0.9466", y: "0.09311", span: 5.669000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-1", seed: 1422922994, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "0.047900685112174212223", im: "-1.1176182980173389645" });
await xaos.setAngle(228.0000);
await xaos.setMaxIterations(5);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "cosmag" });
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "-0.1973", y: "0.1771", span: 4.156000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-2", seed: 253325190, phase: 0.0000 });
await xaos.setFormula("octo");
await xaos.setAngle(-89.5000);
await xaos.setMaxIterations(16);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "magcosre2" });
await xaos.setPlane("inv-mu-minus-feigenbaum");
await xaos.setView({ x: "0.80469", y: "0.0042014", span: 8.064000000000e-01 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-2", seed: 613694942, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setAngle(-268.0000);
await xaos.setMaxIterations(11);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "magcosre2" });
await xaos.setJuliaMode(false);
await xaos.setPlane("inv-mu-minus-feigenbaum");
await xaos.setView({ x: "6.5", y: "-0.688", span: 1.520000000000e+01 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-1", seed: 1521309623, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "0.40294328013732376469", im: "-0.45674577975254680885" });
await xaos.setAngle(-270.0000);
await xaos.setMaxIterations(1);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "magcosre2" });
await xaos.setPlane("inv-mu-plus-quarter");
await xaos.setView({ x: "-1.776", y: "-0.0682", span: 4.625000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-1", seed: 839761076, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "-0.93786337209302331614", im: "0.41250000000000002658" });
await xaos.setAngle(-135.0000);
await xaos.setMaxIterations(1);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "magcosre2" });
await xaos.setPlane("inv-lambda-minus-one");
await xaos.setView({ x: "0.01039", y: "0.1092", span: 2.344000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-2", seed: 891744458, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "-0.0049611145721308544951", im: "0.99265333408822306973" });
await xaos.setAngle(-271.0000);
await xaos.setMaxIterations(6);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "sinre2im2" });
await xaos.setPlane("inv-mu-plus-quarter");
await xaos.setView({ x: "-1.868", y: "0.01462", span: 5.271000000000e+00 });
await sleep(4.000);
overlay.display();
