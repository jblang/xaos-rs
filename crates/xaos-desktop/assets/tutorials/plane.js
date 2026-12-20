// Converted from XaoS tutorial/plane.xaf
// SPDX-License-Identifier: GPL-2.0-or-later

await xaos.reset();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "Usually, the real part of a point\nin the complex plane is mapped to\nthe x coordinate on the screen; the\nimaginary part is mapped to the y\ncoordinate.",
  "ar": "عادةً يُربط الجزء الحقيقي للنقطة\nفي المستوى المركّب بالإحداثي x،\nوالجزء التخيلي بالإحداثي y\nعلى الشاشة.",
  "bn": "সাধারণত জটিল সমতলে কোনো বিন্দুর\nবাস্তব অংশ পর্দার x স্থানাঙ্কে ও\nকাল্পনিক অংশ y স্থানাঙ্কে\nম্যাপ করা হয়।",
  "cs": "Normálně realná souřadnice\nbodu odpovídá x-ové souradnici na\nobrazovce a imaginární y-ové",
  "de": "Normalerweise wird der Realteil eines\nBildpunktes auf die X-Achse des Bild-\nschirms abgebildet, der Imaginärteil\nauf die Y-Achse.",
  "es": "Normalmente, la parte real de\nun punto en el plano complejo es mapeada\na la coordenada x de la pantalla; y la\nparte imaginaria es mapeada a la\ncoordenada y:",
  "fr": "Normalement, la partie réelle d'un\npoint est placée sur l'axe des x\net la partie imaginaire sur l'axe Y",
  "he": "בדרך כלל, החלק הממשי של נקודה\nבמישור המרוכב ממופה לציר x\nבמסך; החלק המדומה ממופה\nלציר y.",
  "hi": "आमतौर पर समिश्र तल के बिंदु का\nवास्तविक भाग स्क्रीन के x निर्देशांक\nऔर काल्पनिक भाग y निर्देशांक से\nजुड़ा होता है।",
  "hu": "A komplex síkon vizsgálódva egy pont\nvalós részét rendszerint a képernyő\nx-koordinátájához, míg képzetes részét\naz y-koordinátához rendeljük.",
  "hy": "Սովորաբար կոմպլեքս հարթության կետի\nիրական մասը համապատասխանում է էկրանի\nx կոորդինատին, իսկ կեղծ մասը՝\ny կոորդինատին։",
  "id": "Biasanya bagian riil suatu titik pada\nbidang kompleks dipetakan ke koordinat x\ndan bagian imajiner ke koordinat y.",
  "is": "Venjulega er raunhluti punkts í\ntvinntölusléttunni varpaður á x-hnit\nskjásins og þverhlutinn á y-hnitið.",
  "it": "Di solito nel piano complesso la\nparte reale di un punto è mappata sulla\ncoordinata x dello schermo mentre la\nparte immaginaria è mappata sulla\ncoordinata y.",
  "ja": "通常、複素平面上の点の実部は\n画面のx座標に、虚部はy座標に\n対応付けられます。",
  "ko": "보통 복소평면에서 점의 실수부는\n화면의 x좌표에, 허수부는 y좌표에\n대응됩니다.",
  "nl": "Gewoonlijk wordt het reële deel van een\npunt afgebeeld op de x-coördinaat en\nhet imaginaire deel op de y-coördinaat.",
  "pl": "Zwykle część rzeczywista punktu\nna płaszczyźnie zespolonej odpowiada\nwspółrzędnej x na ekranie, a część\nurojona współrzędnej y.",
  "pt": "Geralmente, a parte real de um ponto\nno plano complexo é tracejado na\ncoordenada x da tela; a\nparte imaginária na\ncoordenada y.",
  "ro": "De obicei, partea reala a unui punct\ndin planul complex se reprezinta\npe coordonata x de pe ecran; partea\nimaginara se reprezinta pe\ncoordonata y.",
  "ru": "Обычно действительная часть точки\nв комплексной плоскости картографируется\nна координату x на экране; мнимая часть -\nна координату y.",
  "sk": "Reálna časť bodu v komplexnej rovine\nsa bežne mapuje na súradnicu x na\nobrazovke; imaginárna časť sa mapuje\nna súradnicu y.",
  "sr": "Обично се реални део тачке у\nкомплексној равни мапира на x\nкоординату на екрану, а имагинарни\nдео на y координату.",
  "sv": "Vanligtvis avbildas realdelen av en\npunkt i det komplexa planet på\nx-koordinaten och imaginärdelen på\ny-koordinaten.",
  "tr": "Normalde karmaşık düzlemdeki bir\nnoktanın reel kısmı ekrandaki x\nkoordinatına, sanal kısmı ise y\nkoordinatına eşlenir.",
  "uk": "Зазвичай дійсна частина точки\nна комплексній площині відображається\nна координату x на екрані, а уявна —\nна координату y.",
  "vi": "Thường thì phần thực của điểm trong\nmặt phẳng phức ứng với tọa độ x,\ncòn phần ảo ứng với tọa độ y\ntrên màn hình.",
  "zh": "通常，复平面上一点的实部\n映射到屏幕的 x 坐标；\n虚部映射到 y 坐标。",
  "zh-TW": "通常複數平面上一個點的實部\n會映射到螢幕的 x 座標，\n虛部則映射到 y 座標。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "XaoS provides 6 alternative\nmapping modes",
  "ar": "يوفّر XaoS ستة أوضاع\nإسقاط بديلة.",
  "bn": "XaoS ৬টি বিকল্প\nম্যাপিং মোড প্রদান করে।",
  "cs": "XaoS má ale i 6 dalších metod",
  "de": "XaoS bietet 6 alternative\nAbbildungsebenen an.",
  "es": "XaoS proporciona 6 modos de\nmapeo alternativos",
  "fr": "XaoS fournit 6 autres façons\nde placer les points dans le plan",
  "he": "XaoS מציעה 6 מצבי\nמיפוי חלופיים:",
  "hi": "XaoS 6 वैकल्पिक मैपिंग मोड\nप्रदान करता है।",
  "hu": "A XaoS program 6 további\nhozzárendelést biztosít.",
  "hy": "XaoS-ն ունի 6 այլընտրանքային\nարտապատկերման ռեժիմ",
  "id": "XaoS menyediakan 6 mode pemetaan\nalternatif.",
  "is": "XaoS býður upp á 6 aðrar\nvörpunaraðferðir:",
  "it": "XaoS fornisce 6 modi alternativi\ndi mappatura",
  "ja": "XaoSはこれ以外に6つの\nマッピングモードを備えています。",
  "ko": "XaoS는 6가지 대체 매핑 모드를\n제공합니다.",
  "nl": "XaoS biedt 6 alternatieve\nafbeeldingsmodi.",
  "pl": "XaoS oferuje 6 alternatywnych\ntrybów odwzorowania.",
  "pt": "O XaoS dispõe de 6 modos alternativos\npara mapeamento",
  "ro": "XaoS ofera 6 moduri alternative\nde reprezentare",
  "ru": "XaoS предоставляет 6 альтернативных\nрежимов картографирования",
  "sk": "XaoS ponúka 6 alternatívnych\nrežimov mapovania.",
  "sr": "XaoS нуди 6 алтернативних\nрежима мапирања.",
  "sv": "XaoS erbjuder 6 alternativa\navbildningslägen:",
  "tr": "XaoS 6 alternatif eşleme kipi sunar",
  "uk": "XaoS пропонує 6 альтернативних\nрежимів відображення.",
  "vi": "XaoS cung cấp 6 chế độ\nánh xạ thay thế.",
  "zh": "XaoS 提供了 6 种\n备选映射模式。",
  "zh-TW": "XaoS 另外提供了 6 種\n替代映射模式。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "1/mu\n\nThis is an inversion - areas from\ninfinity come to 0 and 0 is mapped\nto infinity. This lets you see what\nhappens to a fractal when it is\ninfinitely unzoomed.",
  "ar": "1/mu\n\nهذا عكس (تحويل معكوس) - تأتي مناطق\nاللانهاية إلى 0 ويُحوَّل 0 إلى اللانهاية.\nهذا يتيح لك رؤية ما يحدث للفركتل\nعند تصغيره بلا نهاية.",
  "bn": "1/mu\n\nএটি একটি ইনভার্সন - অসীমের অঞ্চল\n0-তে আসে এবং 0 যায় অসীমে।\nফ্র্যাক্টালকে অসীম আনজুম করলে কী হয়\nতা এতে দেখা যায়।",
  "cs": "1/mu\n\nKruhová inverse - části z nekonečna\njdou no nuly a nula do nekonečna",
  "de": "1/mu\n\nDies ist eine Inversion. Der unendlich\nferne Punkt wird auf 0 abgebildet und\numgekehrt. Auf diese Art können Sie\nfeststellen, was mit dem Fraktal bei\nunendlichem Herauszoomen passiert.",
  "es": "1/mu\n\nEsta es una inversión - áreas desde\nel infinito pasan a 0 y de 0 al infinito.\nEsto te permite ver que le pasa al fractal\ncuando nos alejamos de él infinitamente.",
  "fr": "1/mu\n\nC'est une inversion - la zone\nà l'infini se retrouve au 0\net inversement.",
  "he": "1/mu\n\nזהו היפוך - אזורים מאינסוף\nמגיעים ל-0 ו-0 ממופה לאינסוף.\nכך רואים מה קורה לפרקטל\nבהתרחקות אינסופית.",
  "hi": "1/mu\n\nयह एक व्युत्क्रमण है - अनंत के क्षेत्र\n0 पर आते हैं और 0 अनंत पर जाता है।\nइससे दिखता है कि अनंत अनज़ूम पर\nफ्रैक्टल कैसा होता है।",
  "hu": "1/mü\n\nInverzió. A végtelenhez \"közeli\"\npontokat az origó közelébe, az origó\nkörnyékén lévő pontokat a végtelen\ntávoli pontok \"környékére\"\ntranszformáljuk. A hozzárendelés\nérdekessége, hogy végtelenül le\nlehet kicsinyíteni a fraktált:\nsoha nem \"tűnik el\" a képernyőről.",
  "hy": "1/mu\n\nՍա ինվերսիա է. անվերջության մասերը\nգալիս են 0, իսկ 0-ն՝ անվերջություն։\nՑույց է տալիս, թե ինչ է լինում\nանվերջ հեռացնելիս։",
  "id": "1/mu\n\nIni adalah inversi: tak hingga dibawa\nke 0 dan 0 dipetakan ke tak hingga.\nIni menunjukkan fraktal saat diperkecil\ntak terhingga.",
  "is": "1/mu\n\nÞetta er umhverfa – svæði frá óendanlegu\nfara í 0 og 0 varpast á óendanlegt.\nSýnir hvað gerist við óendanlega\nútþysjun.",
  "it": "1/mu\n\nQuesta è un'inversione: le aree\nall'infinito vanno a 0 e 0 è mappato\nall'infinito. In questo modo si vede ciò\nche accade a un frattale quando viene\nrimpicciolito infinitamente.",
  "ja": "1/mu\n\n反転変換です。無限遠の領域が0へ、\n0が無限遠へ写ります。\n無限にズームアウトしたときの\nフラクタルの様子が見られます。",
  "ko": "1/mu\n\n반전 변환입니다. 무한대 영역이 0으로,\n0이 무한대로 대응됩니다.\n프랙탈을 무한히 축소했을 때\n무슨 일이 일어나는지 볼 수 있습니다.",
  "nl": "1/mu\n\nDit is een inversie: oneindig komt op 0\nen 0 wordt afgebeeld op oneindig. Zo zie\nje wat er gebeurt als een fractal\noneindig wordt uitgezoomd.",
  "pl": "1/mu\n\nTo inwersja — obszary z nieskończoności\ntrafiają do 0, a 0 do nieskończoności.\nPozwala zobaczyć, co dzieje się z fraktalem\nprzy nieskończonym oddaleniu.",
  "pt": "1/mu\n\nEsta é uma inversão - áreas do\ninfinito vêm para 0 e 0 é tracejado\npara o infinito. Isso permite ver o que\nacontece a um fractal quando ele é\ninfinitamente reduzido.",
  "ro": "1/mu\n\nAceasta este o inversiune - zone de la\ninfinit sunt aduse la 0 si 0 se reprezinta\nla infinit. Prin aceasta se poate\nvedea ce se intampla cu un fractal\ncand acesta este de-marit (unzoomed)\nde un numar infinit de ori.",
  "ru": "1/mu\n\nЭто инверсия - области из бесконечности\nстремятся к 0, а 0 картографируется в\nбесконечность. Это позволяет увидеть,\nчто происходит с фракталом, когда он\nбесконечно не масштабируется.",
  "sk": "1/mu\n\nToto je inverzia – oblasti z nekonečna\nsa dostanú do 0 a 0 sa zobrazí do\nnekonečna. Uvidíte tak, čo sa stane\ns fraktálom pri nekonečnom oddialení.",
  "sr": "1/mu\n\nОво је инверзија – области из\nбесконачности долазе у 0, а 0 се мапира\nу бесконачност. Показује шта се дешава\nса фракталом при бесконачном удаљавању.",
  "sv": "1/mu\n\nDetta är en inversion – områden från\noändligheten kommer till 0 och 0\navbildas på oändligheten. Du ser vad\nsom händer vid oändlig utzoomning.",
  "tr": "1/mu\n\nBu bir tersine çevirmedir: sonsuzdaki\nalanlar 0'a gelir, 0 ise sonsuza gider.\nSonsuz uzaklaştırmada fraktala ne\nolduğunu görmenizi sağlar.",
  "uk": "1/mu\n\nЦе інверсія: області з нескінченності\nпереходять до 0, а 0 — у нескінченність.\nЦе дозволяє побачити фрактал при\nнескінченному віддаленні.",
  "vi": "1/mu\n\nĐây là phép nghịch đảo - vùng ở vô cực\nđưa về 0 và 0 đưa ra vô cực. Nó giúp\nbạn thấy phân hình trông ra sao khi\nthu nhỏ vô hạn.",
  "zh": "1/mu\n\n这是一种反演变换——无穷远处\n来到 0，而 0 映射到无穷远。\n它让你看到分形无限缩小后\n会变成什么样。",
  "zh-TW": "1/mu\n\n這是一種反演：無窮遠處會移到 0，\n而 0 會被映射到無窮遠。\n這讓您能看到碎形無限縮小時的模樣。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "This is a normal Mandelbrot...",
  "ar": "هذه مجموعة Mandelbrot عادية...",
  "bn": "এটি একটি সাধারণ Mandelbrot...",
  "cs": "Toto je normální\nMandelbrotova množina",
  "de": "Dies ist eine normal Mandelbrotmenge.",
  "es": "Este el el Mandelbrot normal...",
  "fr": "Mandelbrot classique",
  "he": "זו קבוצת מנדלברוט רגילה...",
  "hi": "यह एक सामान्य मैंडलब्रॉट है...",
  "hu": "Az eredeti Mandelbrot-halmaz...",
  "hy": "Սա սովորական Mandelbrot է...",
  "id": "Ini Mandelbrot normal...",
  "is": "Þetta er venjulegt Mandelbrot...",
  "it": "Questo è un Mandelbrot normale...",
  "ja": "これが通常のマンデルブロ集合…",
  "ko": "이것은 일반 만델브로트이고...",
  "nl": "Dit is een normale Mandelbrot...",
  "pl": "To zwykły zbiór Mandelbrota...",
  "pt": "Este é um Mandelbrot normal...",
  "ro": "Aceasta este o multime Mandelbrot\nnormala...",
  "ru": "Это нормальный Мандельброт...",
  "sk": "Toto je normálny Mandelbrot...",
  "sr": "Ово је нормалан Манделброт...",
  "sv": "Detta är en vanlig Mandelbrot...",
  "tr": "Bu normal bir Mandelbrot...",
  "uk": "Це звичайна множина Мандельброта...",
  "vi": "Đây là Mandelbrot thông thường...",
  "zh": "这是普通的 Mandelbrot...",
  "zh-TW": "這是普通的曼德布洛特集合……",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "1.104", y: "-0.006179", span: 4.362000000000e+00 });
overlay.setSubtitle({
  "en": "and this is an inverted one.",
  "ar": "وهذه مجموعة معكوسة.",
  "bn": "আর এটি একটি উল্টানো (inverted) রূপ।",
  "cs": "A toto po inversi",
  "de": "Diese ist invertiert.",
  "es": "y este el invertido.",
  "fr": "Mandelbrot inversé",
  "he": "וזו אחת הפוכה.",
  "hi": "और यह एक व्युत्क्रमित मैंडलब्रॉट है।",
  "hu": "illetve az invertált mása.",
  "hy": "իսկ սա՝ շրջված (ինվերս) տարբերակը։",
  "id": "dan ini versi inversinya.",
  "is": "og þetta er umhverft.",
  "it": "...e questo è un Mandelbrot invertito.",
  "ja": "そしてこれが反転させたものです。",
  "ko": "이것은 반전된 만델브로트입니다.",
  "nl": "en dit is een geïnverteerde.",
  "pl": "a to jego inwersja.",
  "pt": "e este é uma invensão.",
  "ro": "si aceasta este una inversata.",
  "ru": "и это инвертированный.",
  "sk": "a toto je invertovaný.",
  "sr": "а ово је инвертовани.",
  "sv": "och detta är en inverterad.",
  "tr": "bu da tersine çevrilmiş olanı.",
  "uk": "а це — інвертована.",
  "vi": "và đây là bản nghịch đảo của nó.",
  "zh": "这是反演后的 Mandelbrot。",
  "zh-TW": "而這是反演後的版本。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await overlay.textSleep();
overlay.setSubtitle({
  "en": "As you can see, the set was\nin the center and now it is\nall around. The infinitely large\nblue area around the set\nis mapped into the small\ncircle around 0.",
  "ar": "كما ترى، كانت المجموعة في المركز\nوالآن تحيط بكل شيء.\nالمنطقة الزرقاء اللانهائية حولها\nتُحوَّل إلى دائرة صغيرة حول 0.",
  "bn": "দেখতেই পাচ্ছেন, সেটটি ছিল কেন্দ্রে,\nএখন তা চারপাশে ছড়িয়ে আছে।\nচারপাশের অসীম নীল অংশটি\n0-এর চারপাশে ছোট বৃত্তে ম্যাপ হয়েছে।",
  "cs": "Množina byla ve středu,\nproto je nyní všude kolem a\nnekonečná modrá oblast kolem\nje teď malé kolečko uprostřed",
  "de": "Wie Sie sehen, war die Menge vorher in\nder Bildmitte, jetzt liegt sie am Rand.\nDas unendlich große blaue Gebiet rund\num die Menge wurde auf einen kleinen\nKreis um den Nullpunkt abgebildet.",
  "es": "Como puedes ver, el conjunto estaba\nen el medio y ahora esta alrededor.\nLa infinita área azul alrededor del\nconjunto es mapeada en un pequeño \ncírculo alrededor de 0.",
  "fr": "L'ensemble est maintenant à la\npériphérie alors qu'il était\nau centre de l'écran précédemment.",
  "he": "כפי שאפשר לראות, הקבוצה הייתה\nבמרכז וכעת היא מסביב.\nהאזור הכחול האינסופי סביב\nהקבוצה ממופה לעיגול הקטן\nשסביב 0.",
  "hi": "जैसा आप देख सकते हैं, सेट पहले केंद्र\nमें था और अब चारों ओर है।\nसेट के चारों ओर का अनंत नीला क्षेत्र\n0 के आसपास के छोटे वृत्त में\nसिमट गया है।",
  "hu": "A halmaz eredetileg középen volt;\nmost az egészet \"kifordítottuk\".\nA végtelenül nagy külső fekete terület\naz origó környékén lévő eredeti halmaz.",
  "hy": "Ինչպես տեսնում եք, բազմությունը\nկենտրոնում էր, հիմա՝ ամենուր։\nՇրջապատող անվերջ կապույտ տիրույթը\nհայտնվեց 0-ի շուրջ փոքր շրջանում։",
  "id": "Seperti yang terlihat, himpunan semula\ndi tengah kini di sekeliling. Area biru\ntak terbatas kini berada di lingkaran\nkecil di sekitar 0.",
  "is": "Eins og sést var mengið í miðjunni\nen er nú allt í kring. Óendanlega\nstóra bláa svæðið umhverfis mengið\nvarpast í litla hringinn um 0.",
  "it": "Come si può vedere,\nprima l'insieme era al centro\ne ora si trova tutto intorno.\nL'area blu infinitamente grande intorno\nall'insieme è mappata all'interno del\npiccolo cerchio intorno a 0.",
  "ja": "中央にあった集合が周囲全体に広がり、\n集合の周りにあった無限に広い\n青い領域が、0の周りの小さな円に\n写っていることがわかります。",
  "ko": "보시다시피 가운데에 있던 집합이\n이제 사방으로 펼쳐져 있습니다.\n집합 주변의 무한히 넓은 파란 영역이\n0 주변의 작은 원으로 매핑되었습니다.",
  "nl": "Zoals je ziet lag de set in het midden\nen nu helemaal rondom. Het oneindig\ngrote blauwe gebied is afgebeeld in\nde kleine cirkel rond 0.",
  "pl": "Jak widać, zbiór był w środku,\na teraz jest dookoła. Nieskończenie\nwielki niebieski obszar wokół zbioru\ntrafił do małego koła wokół 0.",
  "pt": "Como você pode ver, o conjunto estava\nno centro e agora está ao seu redor.\nA área azul infinitamente\ngrande ao redor do conjunto\nestá dentro do pequeno\ncírculo ao redor do 0.",
  "ro": "Dupa cum poti observa, multimea\na fost in mijloc si acum este peste tot.\nZona albastra infinit de mare din\njurul multimii se mapeaza pe cercul mic\ndin jurul punctului 0.",
  "ru": "Как видите, множество было в\nцентре, а теперь оно всё вокруг.\nБесконечно большая синяя\nобласть вокруг множества\nкартографирована в маленький\nкруг около 0.",
  "sk": "Ako vidíte, množina bola v strede\na teraz je všade okolo. Nekonečne\nveľká modrá plocha okolo množiny je\nzobrazená do malého kruhu okolo 0.",
  "sr": "Као што видите, скуп је био у центру,\nа сада је свуда около. Бесконачно\nвелика плава област око скупа\nмапирана је у мали круг око 0.",
  "sv": "Som du ser var mängden i mitten och\nnu är den runt omkring. Det oändligt\nstora blå området runt mängden\navbildas i den lilla cirkeln runt 0.",
  "tr": "Gördüğünüz gibi küme ortadaydı,\nşimdi ise her yerde. Çevresindeki\nsonsuz mavi alan 0 etrafındaki küçük\nbir daireye eşlendi.",
  "uk": "Як бачите, множина була в центрі,\nа тепер вона всюди навколо.\nНескінченно велика синя область\nперейшла в маленьке коло навколо 0.",
  "vi": "Như bạn thấy, tập hợp trước nằm giữa\ngiờ bao quanh khắp nơi. Vùng xanh dương\nrộng vô hạn quanh tập được ánh xạ vào\nhình tròn nhỏ quanh điểm 0.",
  "zh": "正如你所见，原本位于中央的集合\n现在跑到了四周。集合周围无限大\n的蓝色区域，被映射到了 0 附近的\n一个小圆圈里。",
  "zh-TW": "如您所見，原本在中央的集合\n現在環繞在四周。\n原本包圍集合的無限大藍色區域，\n則被映射進 0 周圍的小圓內。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPlane("mu");
await xaos.setFormula("mandel9");
overlay.setSubtitle({
  "en": "The next few images will be\nshown in normal, and then inverted mode\nto let you see what happens",
  "ar": "ستُعرض الصور القليلة القادمة\nفي الوضع العادي ثم المعكوس\nلتشاهد ما يحدث.",
  "bn": "কী ঘটে তা দেখাতে পরের কয়েকটি ছবি\nপ্রথমে সাধারণ ও পরে ইনভার্টেড মোডে\nদেখানো হবে।",
  "cs": "Další obrázky budou\npokaždé ukázávny normálně\na po inversi",
  "de": "Die nächsten Bilder werden alle jeweils\nnormal und invertiert dargestellt,\ndamit Sie sehen können, was passiert.",
  "es": "Las próximas imágenes serán\npresentadas en modo normal e inverso\npara demostrarte qué pasa.",
  "fr": "les images suivantes vont être\naffichées successivement en mode\nnormal puis inversé",
  "he": "התמונות הבאות יוצגו במצב רגיל\nולאחר מכן במצב הפוך כדי\nשתראו מה קורה.",
  "hi": "अगली कुछ छवियाँ पहले सामान्य और फिर\nव्युत्क्रमित मोड में दिखेंगी ताकि\nआप बदलाव देख सकें।",
  "hu": "A következő néhány képen először\nnormális hozzárendeléssel, majd\ninverzión keresztül láthatjuk a\nszámítások eredményét.",
  "hy": "Հաջորդ պատկերները կցուցադրվեն\nսովորական, ապա ինվերս ռեժիմում,\nորպեսզի տեսնեք տարբերությունը",
  "id": "Beberapa gambar berikut ditampilkan\nnormal lalu diinversi agar Anda dapat\nmelihat perubahannya.",
  "is": "Næstu myndir verða sýndar fyrst í\nvenjulegum ham og svo umhverfðar\ntil að sýna hvað gerist.",
  "it": "Le prossime immagini verranno\nprima mostrate in modalità normale\ne poi in modalità invertita\nper mostrare ciò che accade.",
  "ja": "次のいくつかの画像では、\n通常表示と反転表示を並べて\n変化をお見せします。",
  "ko": "다음 몇 장의 이미지는 변화를\n보여드리기 위해 일반 모드와\n반전 모드로 차례로 표시됩니다.",
  "nl": "De volgende beelden worden eerst\nnormaal en dan geïnverteerd getoond,\nzodat je het verschil kunt zien.",
  "pl": "Kolejne obrazy pokażemy najpierw\nw trybie zwykłym, a potem w inwersji,\naby pokazać różnicę.",
  "pt": "As próximas imagens serão\nvistas no modo normal,\ndepois no invertido\npara que você perceba \no que acontece",
  "ro": "Urmatoarele cateva imagini vor fi\naratate in modul normal, si dupa aceea\nin modul inversat pentru ca sa\nvezi ce se intampla",
  "ru": "Следующие несколько изображений\nбудут показаны в обычном, а затем\nв инвертированном режиме, чтобы\nвы могли видеть, что происходит",
  "sk": "Ďalších pár obrazov sa zobrazí\nv normálnom a potom v invertovanom\nrežime, aby ste videli zmenu.",
  "sr": "Следећих неколико слика биће приказано\nу нормалном, а затим у инвертованом\nрежиму да бисте видели шта се дешава.",
  "sv": "De följande bilderna visas först i\nnormalt läge och sedan inverterat\nså att du ser vad som händer.",
  "tr": "Sonraki birkaç görüntü, ne olduğunu\ngörmeniz için önce normal, ardından\ntersine çevrilmiş kipte gösterilecek",
  "uk": "Кілька наступних зображень покажемо\nу звичайному, а потім інвертованому\nрежимі, щоб показати зміни.",
  "vi": "Vài hình tiếp theo sẽ hiện ở chế độ\nthường rồi nghịch đảo để bạn thấy\nđiều gì xảy ra.",
  "zh": "接下来的几幅图会先以正常模式、\n再以反演模式显示，\n让你看清发生了什么变化。",
  "zh-TW": "接下來的幾張影像會先以正常模式\n顯示，再切換為反演模式，\n讓您看看會發生什麼變化。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
await xaos.setPlane("inv-mu");
overlay.display();
await overlay.textSleep();
await xaos.setPalette({ algo: "xaos-0", seed: 1188637657, phase: 0.0000 });
await xaos.setFormula("mandel9");
await xaos.setJuliaPreviewSeed({ re: "0.073764534883720934955", im: "0.78750000000000005065" });
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "biomorphs" });
await xaos.setColoring({ in: "zero" });
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.001692", y: "0.0241", span: 2.813000000000e+00 });
await sleep(2.000);
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "-0.01593", y: "0.03685", span: 6.772000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 732864367, phase: 0.0000 });
await xaos.setFormula("mandel5");
await xaos.setJuliaMode(true);
await xaos.setJuliaPreviewSeed({ re: "-0.57957848837209306053", im: "-0.012500000000000000802" });
await xaos.setPlane("mu");
await xaos.setView({ x: "0.04427", y: "0.00332", span: 2.425000000000e+00 });
await sleep(2.000);
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0.02166", y: "0.1158", span: 8.534000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1361222802, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "1.0318186784683188817", im: "-0.060273352372932779713" });
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
await xaos.setView({ x: "0.01969", y: "0.03833", span: 3.355000000000e+00 });
await sleep(2.000);
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0.02601", y: "0.04272", span: 4.853000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 212885046, phase: 0.0000 });
await xaos.setFormula("octo");
await xaos.setPlane("mu");
await xaos.setView({ x: "0.05694", y: "-0.02316", span: 1.966000000000e+00 });
await sleep(2.000);
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0.174", y: "-0.184", span: 1.130000000000e+01 });
await sleep(2.000);
await xaos.setPeriodicity(true);
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("newton");
await xaos.setPlane("mu");
await xaos.setView({ x: "0", y: "0", span: 2.500000000000e+00 });
await sleep(2.000);
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0.04362", y: "0.0509", span: 5.176000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 540836405, phase: 0.0000 });
await xaos.setJuliaPreviewSeed({ re: "-1.8805768479558366169", im: "-0.001877370200985767042" });
await xaos.setAngle(-93.1000);
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "0.5411", y: "0.0108", span: 2.810000000000e+00 });
await sleep(2.000);
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "-5.79", y: "0.118", span: 2.720000000000e+01 });
await sleep(2.000);
overlay.clearScreen();
await sleep(1.000);
overlay.setSubtitle({
  "en": "1/mu+0.25\n\nThis is another inverted mode, but\nwith a different center of inversion.",
  "ar": "1/mu+0.25\n\nهذا وضع معكوس آخر، لكن\nبمركز عكس مختلف.",
  "bn": "1/mu+0.25\n\nএটি আরেকটি ইনভার্টেড মোড,\nতবে এর ইনভার্সন কেন্দ্র আলাদা।",
  "cs": "1/mu+0.25\n\nZobrazení je podobné inversi, \npouze střed je posunut",
  "de": "1/mu+0.25\n\nDieser Modus ähnelt der Inversion,\naber mit einem verschobenen Zentrum.",
  "es": "1/mu+0.25\n\nEste es otro método invertido,\npero con un centro de inversión\ndiferente.",
  "fr": "1/mu+0.25\n\n\nLe centre d'inversion est déplacé",
  "he": "1/mu+0.25\n\nזהו מצב הפוך נוסף, אך עם\nמרכז היפוך שונה.",
  "hi": "1/mu+0.25\n\nयह एक अन्य व्युत्क्रमित मोड है,\nलेकिन अलग व्युत्क्रमण केंद्र के साथ।",
  "hu": "1/mü+0.25\n\nSzintén inverzió, csak a pólust\nváltoztattuk meg.",
  "hy": "1/mu+0.25\n\nՍա ևս մեկ ինվերս ռեժիմ է,\nբայց ինվերսիայի այլ կենտրոնով։",
  "id": "1/mu+0.25\n\nMode inversi lain, namun dengan pusat\ninversi yang berbeda.",
  "is": "1/mu+0.25\n\nÞetta er önnur umhverfa, en með\naðra miðju umhverfingar.",
  "it": "1/mu+0.25\n\nQuesto è un altro modo invertito, ma\ncon un centro di inversione differente.",
  "ja": "1/mu+0.25\n\nこれも反転モードですが、\n反転の中心が異なります。",
  "ko": "1/mu+0.25\n\n또 다른 반전 모드이지만,\n반전 중심이 다릅니다.",
  "nl": "1/mu+0.25\n\nDit is opnieuw een inversiemodus, maar\nmet een ander inversiecentrum.",
  "pl": "1/mu+0.25\n\nTo kolejny tryb inwersji, lecz z innym\nśrodkiem inwersji.",
  "pt": "1/mu+0.25\n\nEste é um outro modo invertido, mas\ncom um centro diferente de inversão.",
  "ro": "1/mu+0.25\n\nAcesta este alt mod de inversiune, dar\nare un alt centru de inversiune.",
  "ru": "1/mu+0.25\n\nЭто еще один инвертированный режим,\nно с другим центром инверсии.",
  "sk": "1/mu+0.25\n\nĎalší invertovaný režim, tentoraz\ns iným stredom inverzie.",
  "sr": "1/mu+0.25\n\nЈош један инвертовани режим, али са\nдругачијим центром инверзије.",
  "sv": "1/mu+0.25\n\nDetta är ett annat inverterat läge,\nmen med ett annat inversionscentrum.",
  "tr": "1/mu+0.25\n\nBu başka bir tersine çevirme kipidir,\nama merkezi farklıdır.",
  "uk": "1/mu+0.25\n\nЦе ще один режим інверсії, але\nз іншим центром інверсії.",
  "vi": "1/mu+0.25\n\nMột chế độ nghịch đảo khác,\nnhưng có tâm nghịch đảo khác.",
  "zh": "1/mu+0.25\n\n这是另一种反演模式，\n但反演中心不同。",
  "zh-TW": "1/mu+0.25\n\n這也是反演模式，\n只是反演中心不同。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "Since the center of inversion lies\nat the boundary of Mandelbrot set,\nyou can now see infinite parabolic\nboundaries.",
  "ar": "بما أن مركز العكس يقع عند\nحدود مجموعة Mandelbrot،\nيمكنك الآن رؤية حدود\nمكافئية لا نهائية.",
  "bn": "যেহেতু ইনভার্সন কেন্দ্রটি Mandelbrot\nসেটের সীমানায় অবস্থিত, এখন আপনি\nঅসীম প্যারাবোলিক সীমানা দেখতে পাবেন।",
  "cs": "Protože střed je\nna hranici množiny, zobrazila\nse jako nekonečná parabola",
  "de": "Weil der Mittelpunkt jetzt auf dem Rand\nder Mandelbrotmenge liegt, können Sie\nunendlich große parabolische Strukturen\nsehen.",
  "es": "Ya que el centro de inversión \nestá en el límite del conjunto\nMandelbrot, puedes ver infinitos límites\nparabólicos.",
  "fr": "Comme le centre est situé à la\nfrontière de l'ensemble, vous voyez une\ninfinité de frontières paraboliques.",
  "he": "מכיוון שמרכז ההיפוך שוכן\nעל גבול קבוצת מנדלברוט,\nניתן כעת לראות גבולות\nפרבוליים אינסופיים.",
  "hi": "चूँकि व्युत्क्रमण केंद्र मैंडलब्रॉट\nसेट की सीमा पर है, इसलिए अब आप\nअनंत परवलयिक सीमाएँ देख सकते हैं।",
  "hu": "Mivel az inverzió középpontja\n(pólusa) most a halmaz határán fekszik,\nvégtelen parabolaszerű\nhatárokat láthatunk.",
  "hy": "Քանի որ ինվերսիայի կենտրոնը\nMandelbrot-ի սահմանին է, հիմա կարող\nեք տեսնել անվերջ պարաբոլիկ սահմաններ։",
  "id": "Karena pusat inversi berada di batas\nhimpunan Mandelbrot, Anda kini melihat\nbatas-batas parabolik tak terhingga.",
  "is": "Þar sem miðja umhverfingar liggur á\njaðri Mandelbrot-mengisins sérðu nú\nóendanlega fleygbogajaðra.",
  "it": "Dato che il centro di inversione cade\nsul confine dell'insieme di Mandelbrot,\nsono ora visibili confini\nparabolici infiniti.",
  "ja": "反転の中心がマンデルブロ集合の\n境界上にあるため、無限に続く\n放物線状の境界を見ることができます。",
  "ko": "반전 중심이 만델브로트 집합의\n경계 위에 놓여 있으므로, 이제 무한한\n포물선 경계를 볼 수 있습니다.",
  "nl": "Omdat het inversiecentrum op de rand\nvan de Mandelbrot-verzameling ligt,\nzie je oneindige parabolische randen.",
  "pl": "Ponieważ środek inwersji leży na brzegu\nzbioru Mandelbrota, widać teraz\nnieskończone brzegi paraboliczne.",
  "pt": "Como o centro de inversão encontra-se\nnos perímetros do conjunto Mandelbrot,\nvocê consegue ver infinitos perímetros \nparabólicos.",
  "ro": "Fiindca centrul inversiunii se afla\npe granita multimii Mandelbrot,\npoti vedea acum granite parabolice\ninfinite.",
  "ru": "Поскольку центр инверсии лежит\nна границе множества Мандельброта,\nтеперь вы можете видеть бесконечные\nпараболические границы.",
  "sk": "Keďže stred inverzie leží na hranici\nMandelbrotovej množiny, uvidíte\nnekonečné parabolické hranice.",
  "sr": "Пошто центар инверзије лежи на\nграници Манделбротовог скупа, сада\nвидите бесконачне параболичне границе.",
  "sv": "Eftersom inversionscentrum ligger vid\nMandelbrotmängdens gräns kan du nu\nse oändliga paraboliska gränser.",
  "tr": "Tersine çevirme merkezi Mandelbrot\nkümesinin sınırında yer aldığından,\nartık sonsuz parabolik sınırlar\ngörebilirsiniz.",
  "uk": "Оскільки центр інверсії лежить\nна межі множини Мандельброта,\nтепер видно нескінченні\nпараболічні межі.",
  "vi": "Vì tâm nghịch đảo nằm ngay trên biên\ntập Mandelbrot, giờ bạn thấy các\nđường biên parabol vô hạn.",
  "zh": "由于反演中心位于 Mandelbrot 集\n的边界上，现在你可以看到\n无限延伸的抛物线边界。",
  "zh-TW": "由於反演中心位於曼德布洛特集合的\n邊界上，現在可以看到無限延伸的\n拋物線邊界。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("mandel");
await xaos.setPlane("inv-mu-plus-quarter");
await xaos.setView({ x: "-0.5779664", y: "-0.0001781381", span: 6.779166000000e-03 });
await xaos.waitComplete();
await xaos.morphView({ x: "3.4E+02", y: "8.1", span: 5.400000000000e+02 }, { duration: 10.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await xaos.setPeriodicity(true);
overlay.setSubtitle({
  "en": "It has an interesting effect on\nother fractals too, since it usually\nbreaks their symmetry.",
  "ar": "له أيضاً تأثير مثير على\nالفركتلات الأخرى لأنه عادةً\nيكسر تماثلها.",
  "bn": "অন্যান্য ফ্র্যাক্টালেও এর দারুণ প্রভাব\nআছে, কারণ এটি সাধারণত তাদের\nপ্রতিসাম্য ভেঙে দেয়।",
  "cs": "Zajímavě skresluje i jiné fraktály,\nprotože robíjí jejich symetrii",
  "de": "Bei anderen Fraktalen treten ebenfalls\ninteressante Effekte auf, weil dieser\nModus normalerweise die Symmetrien\naufbricht.",
  "es": "Tiene un interesante efecto en otros\nfractales, ya que suele romper su simetría.",
  "fr": "L'effet est intéressant sur les\nautres fractales, mais en général elles\nperdent leur symétrie.",
  "he": "יש לכך השפעה מעניינת גם\nעל פרקטלים אחרים, משום שזה\nלרוב שובר את הסימטריה שלהם.",
  "hi": "इसका अन्य फ्रैक्टल पर भी रोचक प्रभाव\nपड़ता है क्योंकि यह अक्सर उनकी\nसममिति तोड़ देता है।",
  "hu": "Alkalmazásával más fraktálokon is\nérdekes hatásokat érhetünk el, mivel\naz eljárás megtöri a szimmetriát.",
  "hy": "Այն հետաքրքիր էֆեկտ ունի նաև այլ\nֆրակտալների վրա, քանի որ սովորաբար\nխախտում է դրանց համաչափությունը։",
  "id": "Ini juga memberi efek menarik pada\nfraktal lain karena biasanya memecah\nsimetrinya.",
  "is": "Hún hefur líka áhugaverð áhrif á aðra\nfraktala, því hún brýtur oft samhverfu\nþeirra.",
  "it": "Produce un effetto interessante anche\nsu altri frattali, dato che solitamente\nrompe la loro simmetria.",
  "ja": "通常は対称性を崩すため、\n他のフラクタルにも面白い効果を\nもたらします。",
  "ko": "보통 대칭성을 깨뜨리기 때문에\n다른 프랙탈에도 흥미로운 효과를\n줍니다.",
  "nl": "Het heeft ook een boeiend effect op\nandere fractals, omdat het meestal hun\nsymmetrie doorbreekt.",
  "pl": "Ma to ciekawy wpływ też na inne\nfraktale, bo zwykle łamie ich symetrię.",
  "pt": "Este modo causa um efeito interessante em\noutros fractais, pois ele\nquebra suas simetrias.",
  "ro": "Are un efect interesant si asupra\naltor fractali, deoarece de obicei le strica\nsimetria.",
  "ru": "Это имеет интересный эффект\nи для других фракталов, поскольку\nобычно нарушает их симметрию.",
  "sk": "Má zaujímavý účinok aj na iné\nfraktály, pretože zvyčajne narúša\nich symetriu.",
  "sr": "Има занимљив ефекат и на друге\nфрактале, јер им обично нарушава\nсиметрију.",
  "sv": "Det har även en intressant effekt på\nandra fraktaler, eftersom det oftast\nbryter deras symmetri.",
  "tr": "Diğer fraktallarda da simetrilerini\ngenellikle bozduğu için ilginç bir\netki yaratır.",
  "uk": "Він також цікаво впливає на інші\nфрактали, бо зазвичай порушує їхню\nсиметрію.",
  "vi": "Nó cũng tạo hiệu ứng thú vị lên các\nphân hình khác vì thường phá vỡ\ntính đối xứng của chúng.",
  "zh": "它对其他分形也有有趣的效果，\n因为它通常会打破对称性。",
  "zh-TW": "它對其他碎形也有很有趣的效果，\n因為它通常會打破它們的對稱性。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ algo: "xaos-0", seed: 665365024, phase: 0.0000 });
await xaos.setFormula("octo");
await xaos.setPlane("mu");
await sleep(2.000);
await xaos.setAngle(91.1000);
await xaos.setPlane("inv-mu-plus-quarter");
await xaos.setView({ x: "-1.426", y: "-0.0505", span: 7.569000000000e+00 });
await xaos.waitComplete();
await xaos.morphView({ x: "-17", y: "17", span: 2.500000000000e+02 }, { duration: 10.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await xaos.setPeriodicity(true);
await xaos.setPalette({ algo: "xaos-0", seed: 1857311811, phase: 0.0000 });
await xaos.setFormula("newton");
await xaos.setAutoRotate(false);
await xaos.setColoring({ out: "iter+real" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
await xaos.setView({ x: "0.307", y: "0.04789", span: 2.876000000000e+00 });
await sleep(2.000);
await xaos.setPlane("inv-mu-plus-quarter");
await xaos.setView({ x: "1.5", y: "-0.185", span: 1.630000000000e+01 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1722789775, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaMode(true);
await xaos.setJuliaPreviewSeed({ re: "1.0580842317638900964", im: "0.14354313661511941807" });
await xaos.setAngle(277.0000);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
await xaos.setView({ x: "0.004665", y: "-0.09511", span: 3.297000000000e+00 });
await sleep(2.000);
await xaos.setPlane("inv-mu-plus-quarter");
await xaos.setView({ x: "3.658", y: "0.02434", span: 8.924000000000e+00 });
await sleep(2.000);
overlay.clearScreen();
overlay.setSubtitle({
  "en": "The lambda plane provides a\ncompletely different view.",
  "ar": "يوفّر مستوى lambda\nمنظوراً مختلفاً تماماً.",
  "bn": "lambda সমতল সম্পূর্ণ ভিন্ন\nএকটি দৃশ্য প্রদান করে।",
  "cs": "Zobrazení lambda",
  "de": "Eine völlig andere Darstellung\nergibt die lambda-Ebene.",
  "es": "El plano lambda procura una vista\ncompletamente diferente.",
  "fr": "les plans lambda forment une vue\ncomplètement differente",
  "he": "מישור למבדה מספק\nמבט שונה לחלוטין.",
  "hi": "लैम्ब्डा तल एक बिल्कुल\nअलग दृश्य प्रदान करता है।",
  "hu": "A lambda-sík egy egészen más\nnézetből mutatja a számított fraktált.",
  "hy": "Lambda հարթությունը տալիս է լիովին\nտարբեր տեսք։",
  "id": "Bidang lambda memberikan sudut pandang\nyang sama sekali berbeda.",
  "is": "Lambda-sléttan veitir allt\naðra sýn.",
  "it": "Il piano lambda fornisce una\nvisione completamente diversa.",
  "ja": "ラムダ平面はまったく異なる\n見え方を提供します。",
  "ko": "람다 평면은 완전히 다른 모습을\n보여줍니다.",
  "nl": "Het lambda-vlak biedt een compleet\nander beeld.",
  "pl": "Płaszczyzna lambda daje zupełnie\ninny widok.",
  "pt": "O plano lambda oferece uma\nvisão completamente diferente.",
  "ro": "Planul lambda ofera o vedere\ncomplet diferita.",
  "ru": "Лямбда-плоскость обеспечивает\nсовершенно другой вид.",
  "sk": "Rovina lambda ponúka úplne\niný pohľad.",
  "sr": "Раван Lambda пружа потпуно\nдругачији поглед.",
  "sv": "Lambdaplanet ger en helt\nannorlunda vy.",
  "tr": "Lambda düzlemi tamamen farklı bir\ngörünüm sunar.",
  "uk": "Площина lambda дає зовсім\nінший вигляд.",
  "vi": "Mặt phẳng lambda mang lại một\ngóc nhìn hoàn toàn khác.",
  "zh": "lambda 平面提供了\n一种完全不同的视角。",
  "zh-TW": "Lambda 平面提供了\n截然不同的視角。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("mandel");
await xaos.setPlane("lambda");
await xaos.setView({ x: "0.9424", y: "0.05905", span: 4.893000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFilter("edge2", true);
await xaos.setFormula("newton");
await xaos.setPlane("mu");
await xaos.setView({ x: "0", y: "0", span: 2.500000000000e+00 });
await sleep(2.000);
await xaos.setPlane("lambda");
await xaos.setView({ x: "0.9993", y: "0.09856", span: 4.978000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 2094204211, phase: 0.0000 });
await xaos.setFilter("edge2", false);
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "1.0490855747152614393", im: "0.057982090780981126467" });
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.1129", y: "0.009373", span: 3.930000000000e+00 });
await sleep(2.000);
await xaos.setPlane("lambda");
await xaos.setView({ x: "0.9009", y: "-0.0657", span: 5.412000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 2078692293, phase: 0.0000 });
await xaos.setFormula("mandel3");
await xaos.setJuliaPreviewSeed({ re: "0.4215116279069767713", im: "0" });
await xaos.setColoring({ out: "binary" });
await xaos.setColoring({ in: "zero" });
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.03046", y: "0.04685", span: 2.542000000000e+00 });
await sleep(2.000);
await xaos.setPlane("lambda");
await xaos.setView({ x: "0.9033", y: "0.002104", span: 4.207000000000e+00 });
await sleep(2.000);
overlay.clearScreen();
await sleep(1.000);
overlay.setSubtitle({
  "en": "1/lambda\n\nThis is a combination of\ninversion and the lambda plane.",
  "ar": "1/lambda\n\nهذا مزيج من\nالعكس ومستوى lambda.",
  "bn": "1/lambda\n\nএটি ইনভার্সন ও lambda সমতলের\nসমন্বয়।",
  "cs": "1/lambda\n\nKombinace inverze a lambdy",
  "de": "1/lambda\n\nDies ist eine Kombination der Inversion\nmit der lambda-Ebene.",
  "es": "1/lambda\n\nEsta es una combinación de\nInversión y el plano lambda.",
  "fr": "1/lambda\n\nla combinaison des plans lambda\net de l'inversion",
  "he": "1/lambda\n\nזהו שילוב של היפוך\nושל מישור למבדה.",
  "hi": "1/lambda\n\nयह व्युत्क्रमण और लैम्ब्डा तल\nका संयोजन है।",
  "hu": "1/lambda\n\nA lambda-sík és\naz inverzió kombinációja.",
  "hy": "1/lambda\n\nՍա ինվերսիայի և lambda հարթության\nհամադրությունն է։",
  "id": "1/lambda\n\nIni adalah gabungan antara inversi\ndan bidang lambda.",
  "is": "1/lambda\n\nÞetta er samsetning af umhverfingu\nog lambda-sléttunni.",
  "it": "1/lambda\n\nQuesta è una combinazione tra il piano\ninvertito e il piano lambda.",
  "ja": "1/lambda\n\n反転とラムダ平面の\n組み合わせです。",
  "ko": "1/lambda\n\n반전과 람다 평면을\n결합한 모드입니다.",
  "nl": "1/lambda\n\nDit is een combinatie van inversie\nen het lambda-vlak.",
  "pl": "1/lambda\n\nTo połączenie inwersji\ni płaszczyzny lambda.",
  "pt": "1/lambda\n\nEsta é uma combinação de\ninversão e o plano lambda.",
  "ro": "1/lambda\n\nAceasta este o combinatie a\ninversiunii cu planul lambda.",
  "ru": "1/лямбда\n\nЭто комбинация инверсии\nи лямбда-плоскости.",
  "sk": "1/lambda\n\nKombinácia inverzie\na roviny lambda.",
  "sr": "1/lambda\n\nОво је комбинација инверзије\nи равни Lambda.",
  "sv": "1/lambda\n\nDetta är en kombination av inversion\noch lambdaplanet.",
  "tr": "1/lambda\n\nBu, tersine çevirme ile lambda\ndüzleminin birleşimidir.",
  "uk": "1/lambda\n\nЦе поєднання інверсії\nта площини lambda.",
  "vi": "1/lambda\n\nĐây là sự kết hợp giữa phép\nnghịch đảo và mặt phẳng lambda.",
  "zh": "1/lambda\n\n这是反演变换与 lambda 平面的结合。",
  "zh-TW": "1/lambda\n\n這是反演與 Lambda 平面的結合。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("mandel");
await xaos.setPlane("inv-lambda");
await xaos.setView({ x: "-0.04515", y: "-0.02451", span: 2.068000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1366212337, phase: 0.0000 });
await xaos.setFormula("mandel9");
await xaos.setAngle(-270.0000);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zmag" });
await xaos.setPlane("mu");
await xaos.setView({ x: "0.001502", y: "0.0273", span: 2.242000000000e+00 });
await sleep(2.000);
await xaos.setPlane("inv-lambda");
await xaos.setView({ x: "-0.3872", y: "0.04514", span: 2.500000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1930829025, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setJuliaPreviewSeed({ re: "0.099603226790762798234", im: "0.47676212210978708464" });
await xaos.setAngle(268.0000);
await xaos.setColoring({ out: "iter+imag" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.08725", y: "-0.06146", span: 2.051000000000e+00 });
await sleep(2.000);
await xaos.setPlane("inv-lambda");
await xaos.setView({ x: "0.1405", y: "0.001392", span: 3.027000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1389290519, phase: 0.0000 });
await xaos.setFormula("newton");
await xaos.setAngle(267.0000);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
await xaos.setView({ x: "0", y: "0", span: 2.500000000000e+00 });
await sleep(2.000);
await xaos.setPlane("inv-lambda");
await xaos.setView({ x: "-0.2721", y: "0.04681", span: 2.652000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1756695113, phase: 0.0000 });
await xaos.setFormula("newton");
await xaos.setJuliaPreviewSeed({ re: "1.0165192138719228486", im: "-0.015320623070085100277" });
await xaos.setAngle(-89.1000);
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.1768", y: "-0.0374", span: 1.351000000000e+00 });
await sleep(2.000);
await xaos.setPlane("inv-lambda");
await xaos.setView({ x: "-0.7622", y: "-0.1073", span: 3.375000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1623798698, phase: 0.0000 });
await xaos.setFormula("octo");
await xaos.setAngle(-93.6000);
await xaos.setPlane("mu");
await xaos.setView({ x: "0.05057", y: "-0.04221", span: 2.323000000000e+00 });
await sleep(2.000);
await xaos.setPlane("inv-lambda");
await xaos.setView({ x: "0.9905", y: "-0.03988", span: 4.759000000000e+00 });
await sleep(2.000);
await xaos.setPeriodicity(true);
overlay.clearScreen();
await sleep(1.000);
overlay.setSubtitle({
  "en": "1/(lambda-1)\n\nThis is combination of lambda,\nmove, and inversion.",
  "ar": "1/(lambda-1)\n\nهذا مزيج من lambda\nوالإزاحة والعكس.",
  "bn": "1/(lambda-1)\n\nএটি lambda, সরণ এবং ইনভার্সনের\nসমন্বয়।",
  "cs": "1/(lambda-1)\n\nKombinace inverze,\nposunutí a lambdy",
  "de": "1/(lambda-1)\n\nDies ist eine Kombination der\nInversion mit einer Verschiebung\nin der lambda-Ebene.",
  "es": "1/(lambda-1)\n\nEsta es una combinación de lambda,\nmovimiento e inversión.",
  "fr": "1/(lambda-1)\n\nla combinaison de lambda,\ndéplacement et inversion",
  "he": "1/(lambda-1)\n\nזהו שילוב של למבדה,\nהזזה והיפוך.",
  "hi": "1/(lambda-1)\n\nयह लैम्ब्डा, स्थानांतरण और\nव्युत्क्रमण का संयोजन है।",
  "hu": "1/(lambda-1)\n\nA lambda-sík, egy eltolás és\naz inverzió kombinációja.",
  "hy": "1/(lambda-1)\n\nՍա lambda-ի, տեղաշարժի և ինվերսիայի\nհամադրությունն է։",
  "id": "1/(lambda-1)\n\nIni adalah gabungan lambda, pergeseran,\ndan inversi.",
  "is": "1/(lambda-1)\n\nÞetta er samsetning af lambda,\nfærslu og umhverfingu.",
  "it": "1/(lambda-1)\n\nQuesta è una combinazione tra piano\nlambda, spostamento e inversione.",
  "ja": "1/(lambda-1)\n\nラムダ平面、平行移動、反転の\n組み合わせです。",
  "ko": "1/(lambda-1)\n\n람다 평면, 이동, 반전을\n결합한 모드입니다.",
  "nl": "1/(lambda-1)\n\nDit is een combinatie van lambda,\nverschuiving en inversie.",
  "pl": "1/(lambda-1)\n\nTo połączenie płaszczyzny lambda,\nprzesunięcia i inwersji.",
  "pt": "1/(lambda-1)\n\nEsta é uma combinação de lambda,\nmovimento, e inversão.",
  "ro": "1/(lambda-1)\n\nAceasta este o combinatie de lambda,\nmiscare, si inversiune.",
  "ru": "1/(лямбда-1)\n\nЭто комбинация лямбды,\nдвижения и инверсии.",
  "sk": "1/(lambda-1)\n\nKombinácia roviny lambda,\nposunu a inverzie.",
  "sr": "1/(lambda-1)\n\nОво је комбинација равни Lambda,\nпомераја и инверзије.",
  "sv": "1/(lambda-1)\n\nDetta är en kombination av lambda,\nförflyttning och inversion.",
  "tr": "1/(lambda-1)\n\nBu, lambda, kaydırma ve tersine\nçevirmenin birleşimidir.",
  "uk": "1/(lambda-1)\n\nЦе поєднання площини lambda,\nзсуву та інверсії.",
  "vi": "1/(lambda-1)\n\nĐây là sự kết hợp giữa lambda,\ntịnh tiến và nghịch đảo.",
  "zh": "1/(lambda-1)\n\n这是 lambda 变换、平移\n和反演的结合。",
  "zh-TW": "1/(lambda-1)\n\n這是 Lambda、平移與反演的結合。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("mandel");
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("inv-lambda-minus-one");
await xaos.setView({ x: "0.015265", y: "0.0011209", span: 7.748700000000e-01 });
overlay.setSubtitle({
  "en": "It gives a very interesting\ndeformation of the Mandelbrot set.",
  "ar": "يعطي تشويهاً مثيراً جداً\nللاهتمام لمجموعة Mandelbrot.",
  "bn": "এটি Mandelbrot সেটের খুব\nআকর্ষণীয় বিকৃতি তৈরি করে।",
  "cs": "Způsobuje zajímavou\ndeformaci Mandelbrotovy množiny",
  "de": "Sie bewirkt eine sehr interessante\nVerformung der Mandelbrotmenge.",
  "es": "Proporciona una muy interesante\ndeformación del conjunto Mandelbrot.",
  "fr": "l'effet sur Mandelbrot\nest très intéressant",
  "he": "הוא יוצר עיוות מעניין מאוד\nשל קבוצת מנדלברוט.",
  "hi": "यह मैंडलब्रॉट सेट का बहुत रोचक\nविरूपण देता है।",
  "hu": "Ez az eljárás nagyon érdekesen\nváltoztatja meg a Mandelbrot-halmazt.",
  "hy": "Այն տալիս է Mandelbrot-ի բազմության\nշատ հետաքրքիր ձևափոխություն։",
  "id": "Hasilnya adalah deformasi himpunan\nMandelbrot yang sangat menarik.",
  "is": "Hún gefur mjög áhugaverða aflögun\ná Mandelbrot-menginu.",
  "it": "Fornisce una deformazione molto\ninteressante dell'insieme di Mandelbrot.",
  "ja": "マンデルブロ集合が\n非常に興味深く変形します。",
  "ko": "만델브로트 집합을 매우 흥미롭게\n변형시킵니다.",
  "nl": "Dat geeft een zeer interessante\nvervorming van de Mandelbrot-set.",
  "pl": "Daje to bardzo ciekawą deformację\nzbioru Mandelbrota.",
  "pt": "Ela causa uma deformação muito\ninteressante no conjunto Mandelbrot.",
  "ro": "Ofera o deformare foarte\ninteresanta a multimii Mandelbrot.",
  "ru": "Это даёт очень интересную\nдеформацию множества Мандельброта.",
  "sk": "Vytvára veľmi zaujímavú deformáciu\nMandelbrotovej množiny.",
  "sr": "Даје веома занимљиву деформацију\nМанделбротовог скупа.",
  "sv": "Det ger en mycket intressant\ndeformation av Mandelbrotmängden.",
  "tr": "Mandelbrot kümesinde çok ilginç bir\nbiçim bozulması oluşturur.",
  "uk": "Воно дає дуже цікаву деформацію\nмножини Мандельброта.",
  "vi": "Nó tạo ra một biến dạng rất thú vị\ncủa tập Mandelbrot.",
  "zh": "它使 Mandelbrot 集产生了\n非常有趣的形变。",
  "zh-TW": "它讓曼德布洛特集合產生\n非常有趣的變形。",
}, { pos: "bottom", align: "center" });
await sleep(3.000);
overlay.display();
await xaos.morphView({ x: "-1.14", y: "0.928", span: 2.410000000000e+01 }, { duration: 10.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 21687438, phase: 0.0000 });
await xaos.setFormula("octo");
await xaos.setPlane("mu");
await xaos.setView({ x: "0.05963", y: "0.01683", span: 2.246000000000e+00 });
await sleep(2.000);
await xaos.setPlane("inv-lambda-minus-one");
await xaos.setView({ x: "0.02863", y: "0.002291", span: 1.644000000000e+00 });
await sleep(1.000);
await xaos.waitComplete();
await xaos.setPlane("inv-lambda-minus-one");
await xaos.morphView({ x: "0.204", y: "0.0603", span: 1.160000000000e+01 }, { duration: 10.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await xaos.setPeriodicity(true);
await xaos.setPalette({ algo: "xaos-0", seed: 2079102097, phase: 0.0000 });
await xaos.setFormula("newton");
await xaos.setColoring({ out: "decomp" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
await xaos.setView({ x: "0", y: "0", span: 2.500000000000e+00 });
await sleep(2.000);
await xaos.setPlane("inv-lambda-minus-one");
await xaos.setView({ x: "0.008223", y: "0.01861", span: 2.028000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 442412479, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "1.7326770974776322079", im: "0.0057832737825164998559" });
await xaos.setColoring({ out: "iter+real" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
await xaos.setView({ x: "0.03107", y: "0.005783", span: 3.747000000000e+00 });
await sleep(2.000);
await xaos.setPlane("inv-lambda-minus-one");
await xaos.setView({ x: "0.02936", y: "0.005783", span: 3.545000000000e+00 });
await xaos.waitComplete();
await xaos.setPlane("inv-lambda-minus-one");
await xaos.morphView({ x: "0.151", y: "0.00578", span: 1.800000000000e+01 }, { duration: 10.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await xaos.setPalette({ algo: "xaos-0", seed: 1478827629, phase: 0.0000 });
await xaos.setFormula("magnet");
await xaos.setJuliaPreviewSeed({ re: "2.0756547649234260199", im: "-0.01485114343840790007" });
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "biomorphs" });
await xaos.setColoring({ in: "zero" });
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.353", y: "0.04624", span: 7.000000000000e+00, spanY: 1.027000000000e+01 });
await sleep(2.000);
await xaos.setPlane("inv-lambda-minus-one");
await xaos.setView({ x: "0.029534", y: "-0.0050964", span: 3.917200000000e-01, spanY: 5.745200000000e-01 });
await xaos.waitComplete();
await xaos.setPlane("inv-lambda-minus-one");
await xaos.morphView({ x: "0.4815", y: "-0.005096", span: 4.936000000000e+00, spanY: 7.239000000000e+00 }, { duration: 10.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await sleep(1.000);
overlay.clearScreen();
await sleep(1.000);
overlay.setSubtitle({
  "en": "1/(mu-1.40115)\n\nThis again, is inversion with a moved\ncenter.  The center is now placed\ninto Feigenbaum points - points\nwhere the Mandelbrot set is self\nsimilar. This highly magnifies the\ndetails around this point.",
  "ar": "1/(mu-1.40115)\n\nهذا أيضاً عكس بمركز مُزاح.\nيوضع المركز الآن في نقاط Feigenbaum -\nوهي نقاط تشابه ذاتي لمجموعة Mandelbrot.\nهذا يكبّر التفاصيل حولها كثيراً.",
  "bn": "1/(mu-1.40115)\n\nএটিও সরানো কেন্দ্রসহ ইনভার্সন।\nকেন্দ্রটি এখন Feigenbaum বিন্দুতে -\nযেখানে Mandelbrot সেট স্ব-সদৃশ।\nএটি এই বিন্দুর বিবরণ বহুগুণ বড় করে।",
  "cs": "1/(mu-1.40115)\n\nA opět inverze s posunitím,\nnyní posunuta do speciálního\nbodu Mandelbrotovy množiny.\nV okolí tohoto bodu je množina\nsoběpodobná. Toto skreslení\nzvětšuje tuto část",
  "de": "1/(mu-1.40115)\n\nDies ist wiederum eine Inversion mit\nverschobenem Zentrum. Der Mittelpunkt\nist nun der Feigenbaum-Punkt, an dem\ndie Menge selbstähnlich ist. Details\nrund um diesen Punkt werden stark\nvergrößert.",
  "es": "1/(mu-1.40115)\n\nEste es, otra vez, una inversión con el\ncentro desplazado. El centro se encuentra \nubicado en puntos Feigenbaum - puntos donde\nel comjunto Mandelbrot es autosimilar. Esto\namplia altamente los detalles alrededor del\npunto.",
  "fr": "1/(mu-1.40115)\n\nUne inversion avec le centre déplacé\nsur un point de Feigenbaum - point\noù Mandelbrot est auto-similaire.\nCela augmente énormément\nles détails autour de ce point",
  "he": "1/(mu-1.40115)\n\nשוב היפוך עם מרכז מוזז.\nהמרכז ממוקם כעת בנקודות\nפייגנבאום - נקודות שבהן לקבוצה\nיש דמיון עצמי. כך הפרטים סביב\nהנקודה מוגדלים מאוד.",
  "hi": "1/(mu-1.40115)\n\nयह फिर से खिसके केंद्र वाला व्युत्क्रमण\nहै। केंद्र अब फ़ाइगेनबॉम बिंदुओं पर\nहै - जहाँ सेट स्व-समान होता है।\nइससे यहाँ के विवरण बहुत बड़े दिखते हैं।",
  "hu": "1/(mü-1.40115)\n\nSzintén inverzió, de a pólust\nmost egy Feigenbaum-pontba toltuk el.\n(A Mandelbrot-halmaz a\nFeigenbaum-pontokban kvázi-önhasonló.)\nAz önhasonlóság így\njobban vizsgálható.",
  "hy": "1/(mu-1.40115)\n\nԿրկին ինվերսիա է տեղաշարժված\nկենտրոնով՝ Feigenbaum-ի կետում,\nորտեղ Mandelbrot-ը ինքնանման է։\nԱյն խիստ մեծացնում է մանրամասները։",
  "id": "1/(mu-1.40115)\n\nLagi-lagi inversi dengan pusat digeser.\nPusatnya di titik Feigenbaum, tempat\nhimpunan mirip diri, sehingga detail di\nsekitarnya sangat diperbesar.",
  "is": "1/(mu-1.40115)\n\nAftur umhverfa með færðri miðju.\nMiðjan er nú í Feigenbaum-punkti þar\nsem Mandelbrot-mengið er sjálfslíkt.\nÞetta stækkar smáatriðin þar verulega.",
  "it": "1/(mu-1.40115)\n\nQuesta è ancora una inversione con un\ncentro spostato. Il centro è ora piazzato\ndentro i punti di Feigenbaum, punti\nnei quali l'insieme di Mandelbrot è\nautosomigliante. Ciò esalta enormemente\ni dettagli intorno a questo punto.",
  "ja": "1/(mu-1.40115)\n\nこれも中心をずらした反転です。\n中心はファイゲンバウム点（集合が\n自己相似になる点）に置かれ、\nその周囲の細部が大きく拡大されます。",
  "ko": "1/(mu-1.40115)\n\n이 역시 중심을 옮긴 반전입니다.\n중심을 파이겐바움 점(집합이 자기\n유사해지는 점)에 두어, 이 점 주변의\n세부 모습을 크게 확대합니다.",
  "nl": "1/(mu-1.40115)\n\nOpnieuw een inversie met verschoven\ncentrum. Dit ligt nu op Feigenbaum-\npunten waar de set zelfgelijkend is.\nZo worden de details sterk vergroot.",
  "pl": "1/(mu-1.40115)\n\nTo znów inwersja z przesuniętym środkiem.\nŚrodek leży teraz w punkcie Feigenbauma,\ngdzie zbiór Mandelbrota jest samopodobny.\nTo silnie powiększa detale wokół niego.",
  "pt": "1/(mu-1.40115)\n\nNovamente, uma inversão com um centro\nmovido.  Agora o centro encontra-se\ndentro dos pontos Feigenbaum - pontos\nonde  conjunto Mandelbrot é \nautossemelhante. Os detalhes altamente\nmagníficos estão ao redor desse ponto.",
  "ro": "1/(mu-1.40115)\n\nAceasta este din nou o inversiune\ncu un centru mutat. Centrul este acum\nplasat in puncte Feigenbaum - puncte\nunde multimea Mandelbrot este auto-\nsimilara. Acest lucru mareste foarte tare\ndetaliile din jurul acestui punct.",
  "ru": "1/(mu-1.40115)\n\nЭто опять-таки инверсия с перемещённым\nцентром. Центр теперь помещён в точки\nФейгенбаума - точки, в которых множество\nМандельброта является автомодельным\n(самоподобным). Это сильно увеличивает\nдетали вокруг этой точки.",
  "sk": "1/(mu-1.40115)\n\nOpäť inverzia s posunutým stredom.\nStred je teraz vo Feigenbaumovom bode,\nkde je Mandelbrotova množina sebapodobná.\nSilne to zväčší detaily okolo tohto bodu.",
  "sr": "1/(mu-1.40115)\n\nОпет инверзија са помереним центром.\nЦентар је сада у Фејгенбаумовим тачкама\n– где је Манделбротов скуп самосличан.\nТо снажно увећава детаље око ове тачке.",
  "sv": "1/(mu-1.40115)\n\nÅterigen en inversion med flyttat\ncentrum. Centrum ligger nu i\nFeigenbaumpunkten – där mängden är\nsjälvlikformig. Det förstorar\ndetaljerna kring denna punkt kraftigt.",
  "tr": "1/(mu-1.40115)\n\nBu da merkezi kaydırılmış bir tersine\nçevirmedir. Merkez Feigenbaum\nnoktalarına (kendine benzerlik\nnoktaları) yerleştirilir ve çevresindeki\nayrıntıları büyük ölçüde büyütür.",
  "uk": "1/(mu-1.40115)\n\nЗнову інверсія зі зміщеним центром.\nТепер центр лежить у точці Фейгенбаума,\nде множина Мандельброта самоподібна.\nЦе сильно збільшує деталі навколо неї.",
  "vi": "1/(mu-1.40115)\n\nLại là phép nghịch đảo với tâm dời chỗ.\nTâm giờ đặt tại điểm Feigenbaum - nơi\ntập Mandelbrot tự đồng dạng. Nó phóng\nđại mạnh các chi tiết quanh điểm này.",
  "zh": "1/(mu-1.40115)\n\n这同样是移动了中心的反演。\n中心现在位于 Feigenbaum 点——\nMandelbrot 集自相似的位置。\n这会大幅放大该点周围的细节。",
  "zh-TW": "1/(mu-1.40115)\n\n這同樣是平移中心後的反演。\n中心現在位於費根鮑姆點——\n曼德布洛特集合自相似的地方，\n大幅放大了該點周圍的細節。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("mandel");
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("inv-mu-minus-feigenbaum");
await xaos.setView({ x: "-0.75", y: "0", span: 2.500000000000e+00 });
await xaos.waitComplete();
await xaos.morphView({ x: "-2E+01", y: "1E+02", span: 6.000000000000e+03 }, { duration: 10.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await xaos.setPalette({ algo: "xaos-0", seed: 13426138, phase: 0.0000 });
await xaos.setFormula("octo");
await xaos.setAngle(269.0000);
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.01687", y: "-0.03823", span: 1.773000000000e+00 });
await sleep(2.000);
await xaos.setPlane("inv-mu-minus-feigenbaum");
await xaos.setView({ x: "1.101", y: "-0.03384", span: 1.614000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 379808765, phase: 0.0000 });
await xaos.setFormula("newton");
await xaos.setAngle(-90.0000);
await xaos.setPlane("mu");
await xaos.setView({ x: "0", y: "0", span: 2.500000000000e+00 });
await sleep(2.000);
await xaos.setPlane("inv-mu-minus-feigenbaum");
await xaos.setView({ x: "-12.4", y: "-1.93", span: 3.940000000000e+01 });
await sleep(2.000);
await xaos.setFormula("barnsley");
await xaos.setPalette({ algo: "xaos-0", seed: 874618280, phase: 0.0000 });
await xaos.setFilter("edge2", true);
await xaos.setJuliaPreviewSeed({ re: "1.0537790697674419282", im: "0.025000000000000001605" });
await xaos.setPlane("mu");
await xaos.setView({ x: "0.05278", y: "0.03018", span: 3.195000000000e+00 });
await sleep(2.000);
await xaos.setPlane("inv-mu-minus-feigenbaum");
await xaos.setView({ x: "0.213", y: "0.0768", span: 1.460000000000e+01 });
await sleep(2.000);
await xaos.setFilter("edge2", false);
await xaos.setPalette({ algo: "xaos-0", seed: 1022524630, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setJuliaMode(false);
await xaos.setPlane("mu");
await xaos.setView({ x: "0", y: "0", span: 2.500000000000e+00 });
await sleep(2.000);
await xaos.setPlane("inv-mu-minus-feigenbaum");
await xaos.setView({ x: "-1E+03", y: "2E+01", span: 7.000000000000e+03 });
await sleep(2.000);
await xaos.setPeriodicity(true);
overlay.display();
