// Converted from XaoS tutorial/truecol.xaf
// SPDX-License-Identifier: GPL-2.0-or-later

await xaos.reset();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "True-color coloring modes",
  "cs": "Truecolor coloring modes",
  "de": "Truecolor-Modi",
  "es": "Modos de coloreamiento True-color",
  "fr": "couleurs réelles (24 bit)",
  "hu": "True-color színezési módok",
  "it": "Modi di colorazione truecolor",
  "pt": "Modos de cor true-color",
  "ro": "Moduri de colorare true-color",
  "ru": "Режимы окрашивания в истинный цвет",
  "ar": "أوضاع تلوين الألوان الحقيقية",
  "bn": "ট্রু-কালার কালারিং মোডসমূহ",
  "he": "מצבי צביעה בצבע אמיתי",
  "hi": "ट्रू-कलर रंग मोड",
  "hy": "Իրական գույնի (true-color) ռեժիմներ",
  "id": "Mode pewarnaan true-color",
  "is": "Sannlits-litunaraðferðir (true-color)",
  "ja": "トゥルーカラー・カラーリングモード",
  "ko": "트루 컬러 채색 모드",
  "nl": "True-color-kleurmodi",
  "pl": "Tryby kolorowania true-color",
  "sk": "Režimy farbenia true-color",
  "sr": "True-color режими бојења",
  "sv": "Äkta färg-lägen (true color)",
  "tr": "Gerçek renkli renklendirme kipleri",
  "uk": "Режими розфарбування true-color",
  "vi": "Chế độ tô màu thực (true-color)",
  "zh": "真彩色着色模式",
  "zh-TW": "全彩著色模式",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "Usually fractals are colored using\na palette. In true-color mode, the\npalette is emulated.",
  "cs": "Normálně se fraktály\nobarvují pomocí palety. V truecoloru\nse paleta emuluje",
  "de": "Normalerweise werden die Fraktale\nmit Hilfe einer Palette eingefärbt.\nBei Truecolor-Darstellung wird die\nPalette emuliert.",
  "es": "Normalmente los fractales son\ncoloreados usando una paleta. En el modo true-color,\nla paleta es emulada.",
  "fr": "Habituellement, les fractales\nsont colorées à l'aide d'une palette.\nEn mode 24 bit la palette est émulée.",
  "hu": "A fraktálokat rendszerint egy\nrögzített színpaletta használatával\nfestjük ki. A true-color üzemmódban\npaletta-emuláció történik.",
  "it": "Di solito i frattali sono colorati\nusando una tavolozza. Nel modo truecolor\nla tavolozza stessa è emulata.",
  "pt": "Em geral,fractais são coloridos usando\numa paleta. No modo true-color, a\npaleta está simulada.",
  "ro": "De obicei fractalii se coloreaza\nutilizand o paleta de culori. In modul\ntrue-color, paleta se emuleaza.",
  "ru": "Обычно фракталы окрашиваются с\nпомощью палитры. В режиме истинного\nцвета палитра эмулируется.",
  "ar": "عادةً تُلوَّن الفركتلات بلوحة ألوان.\nفي وضع الألوان الحقيقية،\nتُحاكى لوحة الألوان.",
  "bn": "সাধারণত প্যালেট ব্যবহার করে ফ্র্যাক্টাল\nরঙ করা হয়। ট্রু-কালার মোডে\nপ্যালেটটি অনুকরণ করা হয়।",
  "he": "בדרך כלל פרקטלים נצבעים בעזרת\nלוח צבעים. במצב צבע אמיתי,\nלוח הצבעים מדומה.",
  "hi": "आमतौर पर फ्रैक्टल पैलेट से रंगे जाते\nहैं। ट्रू-कलर मोड में पैलेट का\nअनुकरण किया जाता है।",
  "hy": "Սովորաբար ֆրակտալները գունավորվում են\nներկապնակով։ True-color ռեժիմում\nներկապնակը վերարտադրվում է։",
  "id": "Biasanya fraktal diwarnai memakai palet.\nDalam mode true-color, palet diemulasi.",
  "is": "Venjulega eru fraktalar litaðir með\nlitatöflu. Í sannlitsham er litatafla\nhermuð.",
  "ja": "通常、フラクタルはパレットで着色され、\nトゥルーカラーモードではパレットが\nエミュレートされます。",
  "ko": "보통 프랙탈은 팔레트로 채색되며,\n트루 컬러 모드에서는 팔레트를\n에뮬레이션합니다.",
  "nl": "Gewoonlijk worden fractals gekleurd met\neen palet. In true-color-modus wordt\nhet palet nagebootst.",
  "pl": "Zwykle fraktale koloruje się za pomocą\npalety. W trybie true-color paleta\njest emulowana.",
  "sk": "Fraktály sa zvyčajne farbia pomocou\npalety. V režime true-color sa paleta\nemuluje.",
  "sr": "Фрактали се обично боје помоћу\nпалете. У true-color режиму палета\nсе емулира.",
  "sv": "Vanligtvis färgläggs fraktaler med en\npalett. I true color-läge emuleras\npaletten.",
  "tr": "Fraktallar genellikle bir paletle\nrenklendirilir. Gerçek renk kipinde\npalet taklit edilir.",
  "uk": "Зазвичай фрактали фарбують за\nдопомогою палітри. У режимі true-color\nпалітра емулюється.",
  "vi": "Thường phân hình được tô bằng\nbảng màu. Ở chế độ màu thực,\nbảng màu được mô phỏng.",
  "zh": "通常分形使用调色板着色。\n在真彩色模式下，\n调色板是模拟出来的。",
  "zh-TW": "通常碎形是透過調色盤著色的。\n在全彩模式下，調色盤是模擬出來的。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "The only difference is that the\npalette is bigger and colors are\nsmoothly interpolated in coloring\nmodes.",
  "cs": "Jediný rozdíl je,\nže paleta je větší a barvy\nse plynule interpolují",
  "de": "Der einzige Unterschied ist, dass\ndie Palette größer ist und die\nFarbverläufe glatter sind.",
  "es": "La única diferencia es que la paleta\nes mayor y los colores son interpolados suavemente\nen los modos de coloreamiento.",
  "fr": "la seule différence\nest que la palette est plus grande\net que les couleurs successives sont\nplus nombreuses",
  "hu": "Az egyetlen különbség az,\nhogy több színt tartalmazó palettát\nhasználunk, folytonos színátmenetekkel.",
  "it": "L'unica differenza è che la\ntavolozza è più grande e i colori\nvengono interpolati in maniera uniforme\nin modi di colorazione.",
  "pt": "A única diferença é que a\npaleta é maior e as cores são\nsuavemente interpoladas nos modos de\ncor.",
  "ro": "Singura diferenta este ca\npaleta este mai vasta si colurile sunt\ninterpolate neted in modurile de\ncolorare.",
  "ru": "Разница лишь в том, что палитра\nбольше, а цвета плавно\nинтерполируются в режимах\nокрашивания.",
  "ar": "الفرق الوحيد أن لوحة الألوان أكبر\nوتُدرَّج الألوان بنعومة\nفي أوضاع التلوين.",
  "bn": "একমাত্র পার্থক্য হলো প্যালেটটি বড়\nএবং কালারিং মোডে রঙগুলো\nমসৃণভাবে ইন্টারপোলেট করা হয়।",
  "he": "ההבדל היחיד הוא שלוח הצבעים\nגדול יותר והצבעים מעוברים\nבאופן חלק במצבי הצביעה.",
  "hi": "एकमात्र अंतर यह है कि पैलेट बड़ा\nहोता है और रंग मोड में रंग सहजता\nसे मिलाए जाते हैं।",
  "hy": "Միակ տարբերությունն այն է, որ\nներկապնակն ավելի մեծ է, և գույները\nսահուն են միջարկվում։",
  "id": "Perbedaannya hanya palet lebih besar\ndan warna diinterpolasi dengan halus\npada mode pewarnaan.",
  "is": "Eini munurinn er að litataflan er\nstærri og litir eru brúaðir mjúklega\ní litunaraðferðum.",
  "ja": "違いはパレットが大きくなり、\n各カラーリングモードで色が\n滑らかに補間されることだけです。",
  "ko": "차이점은 팔레트가 더 크고,\n채색 모드에서 색이 매끄럽게\n보간된다는 것뿐입니다.",
  "nl": "Het enige verschil is dat het palet\ngroter is en kleuren vloeiend worden\ngeïnterpoleerd.",
  "pl": "Różnica polega na tym, że paleta jest\nwiększa, a kolory są płynnie\ninterpolowane w trybach kolorowania.",
  "sk": "Jediný rozdiel je, že paleta je\nväčšia a farby sa v režimoch farbenia\nplynulo interpolujú.",
  "sr": "Једина разлика је што је палета већа\nи боје се глатко интерполирају\nу режимима бојења.",
  "sv": "Enda skillnaden är att paletten är\nstörre och att färgerna interpoleras\nmjukt i färgläggningslägena.",
  "tr": "Tek fark paletin daha büyük olması ve\nrenklendirme kiplerinde renklerin\nyumuşakça ara değerlenmesidir.",
  "uk": "Різниця лише в тому, що палітра\nбільша, а кольори в режимах\nрозфарбування плавно інтерполюються.",
  "vi": "Điểm khác duy nhất là bảng màu\nlớn hơn và màu sắc được nội suy\nmượt mà trong các chế độ tô.",
  "zh": "唯一的区别是调色板更大，\n且颜色在着色模式中\n会平滑插值。",
  "zh-TW": "唯一的差別在於調色盤更大，\n而且著色模式會平滑地\n內插各種顏色。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "True-color coloring mode\nuses a completely different\ntechnique. It uses various parameters\nfrom the calculation",
  "cs": "Truecolor coloring mode\nmá úplně jiný přístup. Používá\nrůzné hodnoty z vypočtu,",
  "de": "Der Truecolor-Farbmodus arbeitet\nauf völlig andere Weise. Er benutzt\nverschiedene Parameter, die bei der\nBerechnung des Fraktals auftreten.",
  "es": "El modo True-color utiliza\nuna técnica completamente diferente.\nUsa varios parámetros para el cálculo",
  "fr": "Le mode 24 bit peut utiliser\nla couleur pour afficher divers\nrésultats de calculs",
  "hu": "A true-color üzemmód egy egészen\nspeciális technikát használ. A fraktál\nszámításakor kapott paraméterek közül\ntöbbet is felhasználunk,",
  "it": "Il modo di colorazione truecolor\nusa una tecnica completamente\ndifferente. Vengono utilizzati vari\nparametri estratti dai calcoli",
  "pt": "O modo de cor true-color\nutiliza uma técnica completamente\ndiferente. Usa vários parâmetros\nde cálculo",
  "ro": "Modul de colorare true-color\nutilizeaza o tehnica complet diferita.\nFoloseste diversi parametri din calcule",
  "ru": "Режим окрашивания в\nистинный цвет использует\nсовершенно другую технику.\nИспользуются различные\nпараметры из расчёта",
  "ar": "يستخدم وضع الألوان الحقيقية تقنية\nمختلفة تماماً؛ إذ يوظّف معاملات\nمتعددة من الحساب",
  "bn": "ট্রু-কালার কালারিং মোড সম্পূর্ণ\nভিন্ন কৌশল ব্যবহার করে। এটি\nহিসাবের নানা প্যারামিটার ব্যবহার করে",
  "he": "מצב צביעה בצבע אמיתי משתמש\nבטכניקה שונה לחלוטין. הוא מנצל\nפרמטרים שונים מהחישוב",
  "hi": "ट्रू-कलर रंग मोड बिल्कुल अलग तकनीक\nअपनाता है। यह गणना के विभिन्न\nपैरामीटरों का उपयोग करता है",
  "hy": "True-color գունավորման ռեժիմը\nօգտագործում է լիովին այլ տեխնիկա՝\nհաշվարկի տարբեր պարամետրերից",
  "id": "Mode pewarnaan true-color memakai teknik\nyang sama sekali berbeda: berbagai\nparameter dari perhitungan",
  "is": "Sannlits-litunarhamur notar allt aðra\ntækni. Hann notar ýmsar breytur úr\nútreikningunum",
  "ja": "トゥルーカラー・カラーリングモードは\nまったく別の技術を使い、計算時の\nさまざまなパラメータから",
  "ko": "트루 컬러 채색 모드는 완전히\n다른 기법을 씁니다. 계산 과정에서\n얻은 여러 매개변수를 사용해",
  "nl": "De true-color-kleurmodus gebruikt een\ntotaal andere techniek: diverse\nparameters uit de berekening",
  "pl": "Tryb kolorowania true-color używa\nzupełnie innej techniki. Wykorzystuje\nróżne parametry obliczeń,",
  "sk": "Režim true-color používa úplne inú\ntechniku. Využíva rôzne parametre\nz výpočtu",
  "sr": "True-color режим бојења користи\nпотпуно другачију технику. Користи\nразне параметре из прорачуна",
  "sv": "True color-färgläggningsläget\nanvänder en helt annan teknik. Det\nanvänder olika parametrar från\nberäkningen",
  "tr": "Gerçek renkli renklendirme kipi tamamen\nfarklı bir teknik kullanır. Hesaplamadaki\nçeşitli parametreleri kullanarak",
  "uk": "Режим розфарбування true-color\nвикористовує зовсім іншу техніку.\nВін бере різні параметри обчислень,",
  "vi": "Chế độ tô màu thực dùng kỹ thuật\nhoàn toàn khác. Nó lấy nhiều tham số\ntừ phép tính",
  "zh": "真彩色着色模式采用了\n完全不同的技术。\n它利用计算中的各种参数",
  "zh-TW": "全彩著色模式採用了\n截然不同的技術：它利用計算中的\n各種參數",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "to generate an exact\ncolor - not just an index\ninto the palette.",
  "cs": "k výpočtu přímo barvy,\nnejenom pozice v paletě",
  "de": "Er berechnet die Farben selbst, anstelle\neine Palette zu benutzen.",
  "es": "para generar el color exacto - \nno solo un índice en la paleta.",
  "fr": "pour calculer une couleur exacte\net non plus un index sur une palette",
  "hu": "hogy egy konkrét színt legeneráljunk,\ns ne csak egyetlen színsorszámot\nhozzunk létre.",
  "it": "per generare un colore\nesatto e non solamente un indice\nall'interno della tavolozza.",
  "pt": "para gerar uma cor\nexata - não apenas um índice\ndentro da paleta.",
  "ro": "pentru a genera o culoare\nanume - nu doar un index la\npaleta.",
  "ru": "генерировать точный\nцвет - не просто индекс\nв палитре.",
  "ar": "لتوليد لون دقيق - وليس\nمجرد فهرس في لوحة الألوان.",
  "bn": "সরাসরি সঠিক রঙ তৈরি করে -\nপ্যালেটের শুধু একটি সূচক নয়।",
  "he": "כדי ליצור צבע מדויק -\nלא רק אינדקס\nבלוח הצבעים.",
  "hi": "सटीक रंग बनाने के लिए - केवल\nपैलेट के सूचकांक के लिए नहीं।",
  "hy": "ստեղծելով ճշգրիտ գույն, ոչ թե\nպարզապես ինդեքս ներկապնակից։",
  "id": "dipakai untuk membuat warna persis,\nbukan sekadar indeks dalam palet.",
  "is": "til að búa til nákvæman lit – ekki\naðeins vísitölu í litatöfluna.",
  "ja": "パレットのインデックスではなく、\n正確な色を直接生成します。",
  "ko": "팔레트 인덱스가 아니라 정확한 색을\n직접 생성합니다.",
  "nl": "genereren een exacte kleur in plaats\nvan een index in het palet.",
  "pl": "aby wygenerować dokładny kolor —\nnie tylko indeks z palety.",
  "sk": "na vygenerovanie presnej farby –\nnie iba indexu do palety.",
  "sr": "да би генерисао тачну боју –\nа не само индекс у палети.",
  "sv": "för att skapa en exakt färg – inte\nbara ett index i paletten.",
  "tr": "paletten bir indeks almak yerine\ndoğrudan kesin bir renk üretir.",
  "uk": "щоб створити точний колір —\nне просто індекс у палітрі.",
  "vi": "để sinh ra một màu chính xác -\nkhông chỉ là chỉ số trong bảng màu.",
  "zh": "来直接生成精确的颜色——\n而不仅仅是调色板索引。",
  "zh-TW": "來產生精確的顏色，\n而不只是調色盤中的索引。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "This makes it possible to display up\nto four values in each pixel.",
  "cs": "To umožňuje zobrazit\naž čtyři hodnoty v jednom bodě",
  "de": "Dies erlaubt, bis zu vier verschiedene\nWerte in einem Pixel darzustellen.",
  "es": "Esto posibilita tener 4 valores\npara cada pixel.",
  "fr": "Cela permet d'afficher\njusqu'à quatre valeurs par pixel",
  "hu": "Ezzel a módszerrel egyetlen pixelhez\nnégy számítási érték is hozzátartozhat.",
  "it": "Questo permette di visualizzare fino\na quattro valori dentro ogni pixel.",
  "pt": "Isto possibilita exibir acima de\nquatro valores para cada pixel.",
  "ro": "Acest lucru face posibila prezentarea\na pana la patru valori in fiecare pixel.",
  "ru": "Это позволяет отображать до\nчетырёх значений в каждом пикселе.",
  "ar": "هذا يتيح عرض ما يصل إلى\nأربع قيم في كل بكسل.",
  "bn": "এতে প্রতিটি পিক্সেলে চারটি পর্যন্ত\nমান দেখানো সম্ভব হয়।",
  "he": "דבר זה מאפשר להציג עד\nארבעה ערכים בכל פיקסל.",
  "hi": "इससे हर पिक्सेल में चार मानों तक\nदिखाना संभव हो जाता है।",
  "hy": "Սա թույլ է տալիս յուրաքանչյուր\nպիքսելում ցուցադրել մինչև չորս արժեք։",
  "id": "Ini memungkinkan penampilan hingga empat\nnilai pada setiap piksel.",
  "is": "Þannig er hægt að sýna allt að fjögur\ngildi í hverjum díl.",
  "ja": "これにより、1ピクセルごとに\n最大4つの値を表示できます。",
  "ko": "이를 통해 각 픽셀에 최대 4개의 값을\n표현할 수 있습니다.",
  "nl": "Hiermee kunnen tot wel vier waarden\nper pixel worden weergegeven.",
  "pl": "Pozwala to wyświetlić nawet cztery\nwartości w każdym pikselu.",
  "sk": "Vďaka tomu možno v každom pixeli\nzobraziť až štyri hodnoty.",
  "sr": "Ово омогућава да се у сваком пикселу\nприкажу до четири вредности.",
  "sv": "Det gör det möjligt att visa upp till\nfyra värden i varje pixel.",
  "tr": "Bu sayede her pikselde en fazla dört\ndeğer görüntülenebilir.",
  "uk": "Це дає змогу відображати до чотирьох\nзначень у кожному пікселі.",
  "vi": "Điều này cho phép hiển thị tối đa\nbốn giá trị trên mỗi điểm ảnh.",
  "zh": "这使得每个像素最多\n可以显示四个数值。",
  "zh-TW": "這讓每個像素最多可以\n同時顯示四種數值。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "True color coloring mode of course\nrequires true color. So on 8bpp\ndisplays, you need to enable the\ntrue-color filter.",
  "cs": "Truecolor coloring\nmode vyžaduje truecolor. Pokud\nho nemáte, zapněte si laskavě\ntruecolor filtr",
  "de": "Der Truecolor-Farbmodus funktioniert\nnatürlich nur in Truecolor-Darstellung.\nAuf einem 8-bit-Display müssen Sie also\nden Truecolor-Filter aktivieren.",
  "es": "El modo True color requiere, \nevidentemente, true color. Luego en dispositivos\n8bpp, necesitarás habilitar el filtro\ntrue-color.",
  "fr": "Le mode 24 bit nécessite un écran\néquivalent ou alors il faut\nvalider le filtre 24 bit pour afficher\nles images produites en 256 couleurs.",
  "hu": "A true-color üzemmódban\ntermészetesen \"valódi színekre\" van\nszükség. Így a 8 bites színmélységű\nmegjelenítésnél a true-color szűrőt\nis be kell kapcsolni.",
  "it": "Il modo di colorazione truecolor\nrichiede ovviamente colori truecolor.\nCon schermi da 8bpp, quindi, bisogna\nabilitare il filtro truecolor.",
  "pt": "O modo de cor true color\nrequer true color. Em exibições 8bpp,\nvocê necessita habilitar o\nfiltro true-color.",
  "ro": "Modul de colorare true-color\nare desigur nevoie de true color. Asa ca pe\necrane 8bpp, trebuie sa setezi filtrul\nde true-color.",
  "ru": "Режим окрашивания в истинный цвет,\nконечно, требует истинного цвета.\nПоэтому на дисплеях 8bpp вам необходимо\nвключить фильтр истинного цвета.",
  "ar": "بالطبع يتطلب وضع الألوان الحقيقية\nدعم الألوان الحقيقية، لذا في شاشات 8bpp\nتحتاج لتفعيل مرشّح الألوان الحقيقية.",
  "bn": "অবশ্যই এর জন্য ট্রু-কালার দরকার।\nতাই 8bpp ডিসপ্লেতে আপনাকে\nট্রু-কালার ফিল্টার চালু করতে হবে।",
  "he": "מצב צבע אמיתי דורש כמובן\nתצוגת צבע אמיתי. במסכי 8bpp\nיש להפעיל את מסנן\nהצבע האמיתי.",
  "hi": "ट्रू-कलर मोड के लिए ट्रू-कलर डिस्प्ले\nचाहिए। इसलिए 8bpp डिस्प्ले पर आपको\nट्रू-कलर फ़िल्टर चालू करना होगा।",
  "hy": "Այն, իհարկե, պահանջում է true color։\n8bpp էկրանների վրա պետք է միացնել\ntrue-color ֆիլտրը։",
  "id": "Mode true-color tentu membutuhkan layar\ntrue color. Pada layar 8bpp, Anda perlu\nmengaktifkan filter true-color.",
  "is": "Sannlits-litunarhamur krefst auðvitað\nsannlits. Á 8bpp skjám þarftu því að\nvirkja sannlitssíuna.",
  "ja": "もちろんトゥルーカラー表示が必要です。\n8bpp環境ではトゥルーカラー\nフィルタを有効にしてください。",
  "ko": "트루 컬러 채색 모드는 당연히\n트루 컬러가 필요합니다. 8bpp 화면에서는\n트루 컬러 필터를 켜야 합니다.",
  "nl": "True-color-kleurmodus vereist uiteraard\ntrue color. Op 8bpp-schermen moet je\nhet true-color-filter inschakelen.",
  "pl": "Tryb kolorowania true-color wymaga\noczywiście trybu true color. Przy 8bpp\ntrzeba włączyć filtr true-color.",
  "sk": "Režim true-color samozrejme vyžaduje\npravé farby. Na 8bpp displejoch preto\ntreba zapnúť filter true-color.",
  "sr": "True-color режим бојења наравно\nзахтева true color. На 8bpp екранима\nморате укључити true-color филтер.",
  "sv": "True color-läget kräver förstås äkta\nfärg. På 8bpp-skärmar måste du\ndärför aktivera true color-filtret.",
  "tr": "Gerçek renkli renklendirme kipi elbette\ngerçek renk gerektirir. 8bpp ekranlarda\ngerçek renk filtresini etkinleştirin.",
  "uk": "Звісно, режим true-color потребує\nдисплея true color. Для 8bpp треба\nувімкнути фільтр true-color.",
  "vi": "Tất nhiên chế độ này đòi hỏi màu thực.\nTrên màn hình 8bpp, bạn cần bật\nbộ lọc màu thực (true-color).",
  "zh": "真彩色着色模式当然需要真彩色。\n所以在 8bpp 显示器上，\n你需要启用真彩色滤镜。",
  "zh-TW": "全彩著色模式當然需要全彩顯示。\n因此在 8 位元色深（8bpp）螢幕上，\n必須啟用全彩濾鏡。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("newton");
await xaos.setFastJulia(false);
await xaos.setPalette({ cycleEnabled: false });
await xaos.setPeriodicity(true);
await xaos.setJuliaPreviewSeed({ re: "1.0010901162790698318", im: "0" });
await xaos.setAngle(270.0000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(3);
await xaos.setColoring({ out: "truecolor" });
await xaos.setColoring({ in: "truecolor" });
await xaos.setColoring({ inTrueColor: 5 });
await xaos.setColoring({ outTrueColor: 5 });
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "-1.2122", y: "-0.0061572", span: 2.693600000000e-01 });
await sleep(2.000);
await xaos.setFormula("octo");
await xaos.setAngle(-272.0000);
await xaos.setMaxIterations(25);
await xaos.setColoring({ out: "truecolor" });
await xaos.setColoring({ in: "truecolor" });
await xaos.setColoring({ inTrueColor: 2 });
await xaos.setColoring({ outTrueColor: 1 });
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "-3.0667", y: "0.0055074", span: 3.104900000000e-01 });
await sleep(2.000);
await xaos.setFormula("mandel");
await xaos.setJuliaPreviewSeed({ re: "-0.75713699461548487245", im: "-0.15694570011771199221" });
await xaos.setMaxIterations(20);
await xaos.setColoring({ inTrueColor: 1 });
await xaos.setColoring({ outTrueColor: 2 });
await xaos.setJuliaMode(true);
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "1.196", y: "-0.11047", span: 4.571400000000e-01 });
await sleep(2.000);
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "-0.021075581395348838543", im: "1.025000000000000066" });
await xaos.setAngle(-45.9000);
await xaos.setMaxIterations(28);
await xaos.setColoring({ inTrueColor: 2 });
await xaos.setColoring({ outTrueColor: 1 });
await xaos.setPlane("mu");
await xaos.setView({ x: "0.0596364", y: "-1.11538", span: 6.056330000000e-02 });
await sleep(2.000);
await xaos.setFormula("mandel5");
await xaos.setJuliaPreviewSeed({ re: "0.76925872093023260775", im: "0.78750000000000005065" });
await xaos.setMaxIterations(4);
await xaos.setColoring({ inTrueColor: 3 });
await xaos.setColoring({ outTrueColor: 3 });
await xaos.setJuliaMode(true);
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0.08439", y: "-0.003914", span: 5.152000000000e+00 });
await sleep(2.000);
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "-0.021075581395348838543", im: "1.025000000000000066" });
await xaos.setMaxIterations(28);
await xaos.setColoring({ inTrueColor: 1 });
await xaos.setColoring({ outTrueColor: 1 });
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.027164", y: "-0.02079", span: 9.828800000000e-01 });
await sleep(2.000);
await xaos.setFormula("newton");
await xaos.setMaxIterations(4);
await xaos.setColoring({ inTrueColor: 3 });
await xaos.setColoring({ outTrueColor: 3 });
await xaos.setPlane("lambda");
await xaos.setView({ x: "1.059", y: "0.106", span: 7.560000000000e+00 });
await sleep(2.000);
await xaos.setFormula("newton");
await xaos.setJuliaPreviewSeed({ re: "1.0116279069767442512", im: "0.012500000000000000802" });
await xaos.setAngle(268.0000);
await xaos.setMaxIterations(21);
await xaos.setJuliaMode(true);
await xaos.setPlane("inv-lambda");
await xaos.setView({ x: "-0.6152", y: "-0.05759", span: 2.537000000000e+00 });
await sleep(2.000);
await xaos.setFormula("newton");
await xaos.setJuliaPreviewSeed({ re: "1.0116279069767442512", im: "0.012500000000000000802" });
await xaos.setAngle(268.0000);
await xaos.setMaxIterations(21);
await xaos.setJuliaMode(true);
await xaos.setPlane("inv-lambda");
await xaos.setView({ x: "0.32435", y: "0.002152", span: 3.515800000000e-01 });
await sleep(2.000);
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "-0.021075581395348838543", im: "1.025000000000000066" });
await xaos.setAngle(-45.9000);
await xaos.setMaxIterations(28);
await xaos.setColoring({ inTrueColor: 1 });
await xaos.setColoring({ outTrueColor: 3 });
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "-0.3134", y: "0.05978", span: 9.413000000000e+00 });
await sleep(2.000);
await xaos.setFormula("magnet");
await xaos.setAngle(-91.0000);
await xaos.setMaxIterations(2);
await xaos.setColoring({ inTrueColor: 1 });
await xaos.setColoring({ outTrueColor: 1 });
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0.59578", y: "-0.017137", span: 5.729900000000e-01, spanY: 8.403800000000e-01 });
await sleep(2.000);
await xaos.setFormula("mandel");
await xaos.setAngle(-268.0000);
await xaos.setMaxIterations(1);
await xaos.setColoring({ inTrueColor: 2 });
await xaos.setColoring({ outTrueColor: 2 });
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "-0.72954", y: "0.0061678", span: 6.524600000000e-01 });
await sleep(2.000);
await xaos.setFormula("newton");
await xaos.setAngle(-90.5000);
await xaos.setPlane("inv-mu-plus-quarter");
await xaos.setView({ x: "-1.595", y: "0.05454", span: 6.763000000000e+00 });
await sleep(2.000);
await xaos.setFormula("magnet");
await xaos.setAngle(89.7000);
await xaos.setMaxIterations(4);
await xaos.setColoring({ outTrueColor: 1 });
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "-0.2292", y: "0.04117", span: 2.160000000000e+00, spanY: 3.168000000000e+00 });
await sleep(2.000);
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "-0.009189967915892080768", im: "1.7040566355656396908" });
await xaos.setMaxIterations(42);
await xaos.setColoring({ inTrueColor: 4 });
await xaos.setColoring({ outTrueColor: 4 });
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "-0.03899", y: "-0.04575", span: 3.535000000000e+00 });
await sleep(2.000);
await xaos.setFormula("barnsley");
await xaos.setMaxIterations(1);
await xaos.setColoring({ inTrueColor: 3 });
await xaos.setColoring({ outTrueColor: 1 });
await xaos.setPlane("lambda");
await xaos.setView({ x: "0.9983", y: "-0.05054", span: 2.833000000000e+00 });
await sleep(2.000);
await xaos.setFormula("magnet");
await xaos.setAngle(-90.6000);
await xaos.setMaxIterations(4);
await xaos.setColoring({ inTrueColor: 2 });
await xaos.setColoring({ outTrueColor: 1 });
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0.79545", y: "-0.015586", span: 2.791300000000e-01, spanY: 4.093900000000e-01 });
await sleep(2.000);
await xaos.setFormula("magnet");
await xaos.setAngle(89.7000);
await xaos.setMaxIterations(4);
await xaos.setColoring({ inTrueColor: 2 });
await xaos.setColoring({ outTrueColor: 1 });
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0.46754", y: "0.0010797", span: 1.967700000000e-01, spanY: 2.885900000000e-01 });
await sleep(4.000);
await xaos.reset();
overlay.display();
