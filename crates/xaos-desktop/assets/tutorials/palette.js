// Converted from XaoS tutorial/palette.xaf
// SPDX-License-Identifier: GPL-2.0-or-later

await xaos.reset();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "Random palettes",
  "cs": "Náhodné palety",
  "de": "Zufallspaletten",
  "es": "Paletas aleatorias",
  "fr": "Palettes aléatoires",
  "hu": "Véletlenszerű paletták",
  "it": "Tavolozze casuali",
  "pt": "Paletas aleatórias",
  "ro": "Palete aleatoare",
  "ru": "Случайные палитры",
  "ar": "لوحات الألوان العشوائية",
  "bn": "র‍্যান্ডম প্যালেট",
  "he": "לוחות צבעים אקראיים",
  "hi": "यादृच्छिक पैलेट",
  "hy": "Պատահական ներկապնակներ",
  "id": "Palet acak",
  "is": "Slembnar litatöflur",
  "ja": "ランダムパレット",
  "ko": "무작위 팔레트",
  "nl": "Willekeurige paletten",
  "pl": "Losowe palety",
  "sk": "Náhodné palety",
  "sr": "Насумичне палете",
  "sv": "Slumpmässiga paletter",
  "tr": "Rastgele paletler",
  "uk": "Випадкові палітри",
  "vi": "Bảng màu ngẫu nhiên",
  "zh": "随机调色板",
  "zh-TW": "隨機調色盤",
}, { pos: "bottom", align: "center" });
await sleep(4.000);
await xaos.reset();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "XaoS doesn't come with large\nlibrary of predefined palettes\nlike many other programs, but\ngenerates random palettes.",
  "cs": "XaoS nemá žádné ručně\ndefinované palety jako\nvětšina ostatních programů\ngenerujicí fraktály,\nmísto toho je generuje náhodně",
  "de": "XaoS hat keine große Bibliothek von\nvordefinierten Paletten (wie viele\nanderer Programme), sonder erzeugt\nzufällige Paletten.",
  "es": "XaoS no tiene una gran biblioteca\nde paletas predefinidas como otros\nprogramas, pero genera paletas aleatorias.",
  "fr": "XaoS ne possède pas une vaste\nlibrairie de palettes prédéfinies\ncomme beaucoup d'autres programmes,\nmais génère des palettes aléatoires.",
  "hu": "A XaoS programba nem építettünk\nbe előre elkészített színpalettákat\n(ez más programoknál gyakori).\nA XaoS véletlenszerűen színez.",
  "it": "XaoS non contiene una grande libreria\ndi tavolozze predefinite come avviene \nin molti altri programmi, ma è in grado\ndi generare tavolozze casuali.",
  "pt": "O XaoS não vem com uma biblioteca\nvasta de paletas predefinidas\ncomo muitos outros programas, mas\ngera paletas aleatórias.",
  "ro": "XaoS nu vine cu biblioteci mari\nde palete predefinite ca multe alte\nprograme, dar genereaza\npalete aleatoare.",
  "ru": "XaoS не поставляется с большой\nбиблиотекой предопределённых\nпалитр, как многие другие программы,\nно генерирует случайные палитры.",
  "ar": "لا يأتي XaoS بمكتبة ضخمة من\nاللوحات الجاهزة مثل برامج أخرى،\nبل يولّد لوحات ألوان عشوائية.",
  "bn": "অনেক প্রোগ্রামের মতো XaoS-এ\nতৈরি প্যালেটের বড় সংগ্রহ নেই,\nবরং এটি এলোমেলো প্যালেট তৈরি করে।",
  "he": "XaoS לא מגיעה עם ספרייה גדולה\nשל לוחות צבעים מוכנים כמו תוכנות\nאחרות, אלא יוצרת לוחות אקראיים.",
  "hi": "XaoS अन्य प्रोग्रामों की तरह\nपहले से बने पैलेट की बड़ी लाइब्रेरी\nके साथ नहीं आता, बल्कि यादृच्छिक\nपैलेट बनाता है।",
  "hy": "XaoS-ը չունի պատրաստի ներկապնակների\nմեծ գրադարան, ինչպես այլ ծրագրեր,\nայլ ստեղծում է պատահականներ։",
  "id": "XaoS tidak membawa pustaka besar palet\nbawaan seperti program lain, melainkan\nmembuat palet secara acak.",
  "is": "XaoS fylgir ekki stórt safn tilbúinna\nlitatafla eins og mörgum öðrum\nforritum, heldur býr það til slembnar\nlitatöflur.",
  "ja": "XaoSは他の多くのソフトのように\n定義済みパレットを大量に持つのではなく、\nランダムにパレットを生成します。",
  "ko": "XaoS는 다른 프로그램처럼 미리 정의된\n방대한 팔레트를 제공하지 않고,\n무작위로 팔레트를 생성합니다.",
  "nl": "XaoS heeft geen grote bibliotheek van\nvaste paletten zoals veel andere\nprogramma's, maar maakt willekeurige.",
  "pl": "XaoS nie zawiera dużej biblioteki\ngotowych palet jak inne programy,\nlecz generuje palety losowo.",
  "sk": "XaoS neobsahuje veľkú knižnicu\npredvolených paliet ako iné programy,\nale generuje náhodné palety.",
  "sr": "XaoS не долази са великом библиотеком\nготових палета као други програми,\nвећ генерише насумичне палете.",
  "sv": "XaoS har inget stort bibliotek med\nfärdiga paletter som många andra\nprogram, utan skapar slumpmässiga\npaletter.",
  "tr": "XaoS diğer pek çok program gibi geniş\nbir hazır palet kütüphanesiyle gelmez;\nbunun yerine rastgele paletler üretir.",
  "uk": "XaoS не має великої бібліотеки\nготових палітр, як інші програми,\nа генерує палітри випадково.",
  "vi": "XaoS không có thư viện bảng màu\ncài sẵn đồ sộ như nhiều phần mềm khác,\nmà tự sinh bảng màu ngẫu nhiên.",
  "zh": "XaoS 不像其他许多程序那样\n附带庞大的预设调色板库，\n而是随机生成调色板。",
  "zh-TW": "XaoS 不像許多其他程式那樣\n內建龐大的預設調色盤圖庫，\n而是動態產生隨機調色盤。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "So you can simply keep pressing 'P'\nuntil XaoS generates a palette that\nyou like for your fractal.",
  "cs": "Jednoduše mačkejte 'P'\ntak dlouho, dokud si nějakou\nz nabízených palet nevyberete",
  "de": "Sie können solange die Taste 'P' drücken,\nbis XaoS eine Palette erzeugt, die\nIhnen gefällt.",
  "es": "Luego puedes mantener pulsada\n'P'hasta que XaoS genere una paleta que te\nguste para tu fractal.",
  "fr": "Ainsi vous pouvez simplement \npresser 'P' jusqu'à ce que XaoS \ngénère une palette agréable à \nl'œil pour votre fractale.",
  "hu": "Egyszerűen nyomogasd a 'P' gombot,\namíg a XaoS program olyan palettát\ngenerál, ami megfelel az általad\nvizsgált fraktál számára!",
  "it": "Ad ogni pressione del tasto \"P\"\nXaoS genera una nuova tavolozza da\nusare a piacere nel proprio frattale.",
  "pt": "Então mantenha a tecla 'P' pressionada\naté que o XaoS gere uma paleta que\nsatisfaça o seu fractal.",
  "ro": "Asa ca poti pur si simplu sa\napesi tasta 'P' pana cand XaoS\ngenereaza paleta pe care o doresti\npentru fractalul tau.",
  "ru": "Таким образом, вы можете просто\nсохранять нажатие «P», пока XaoS\nне сгенерирует палитру, которая\nвам понравится для вашего фрактала.",
  "ar": "لذا يمكنك ببساطة الاستمرار في ضغط 'P'\nحتى يولّد XaoS لوحة تعجبك\nلفركتلك.",
  "bn": "তাই আপনার ফ্র্যাক্টালের জন্য পছন্দমতো\nপ্যালেট না পাওয়া পর্যন্ত আপনি শুধু\n'P' চাপতে থাকতে পারেন।",
  "he": "לכן אפשר פשוט להמשיך ללחוץ 'P'\nעד ש-XaoS תיצור לוח צבעים\nשתאהבו עבור הפרקטל שלכם.",
  "hi": "इसलिए आप बस 'P' दबाते रह सकते हैं\nजब तक XaoS आपके फ्रैक्टल के लिए\nपसंदीदा पैलेट न बना दे।",
  "hy": "Կարող եք պարզապես սեղմել 'P' ստեղնը,\nմինչև XaoS-ը ստեղծի ձեզ դուր եկող\nներկապնակ։",
  "id": "Anda cukup terus menekan 'P' hingga\nXaoS menghasilkan palet yang Anda sukai\nuntuk fraktal Anda.",
  "is": "Þú getur því einfaldlega ýtt á „P“\nþar til XaoS býr til litatöflu sem\nþér líkar við fyrir fraktalinn.",
  "ja": "好みのパレットが出るまで\n「P」キーを押し続けるだけでOKです。",
  "ko": "그래서 마음에 드는 팔레트가 나올 때까지\n'P' 키를 계속 누르기만 하면 됩니다.",
  "nl": "Je kunt dus gewoon op 'P' blijven\ndrukken tot XaoS een palet genereert\ndat je mooi vindt voor je fractal.",
  "pl": "Możesz więc po prostu wciskać 'P',\naż XaoS wygeneruje paletę, która\nCi się spodoba.",
  "sk": "Stačí teda opakovane stláčať „P“,\nkým XaoS nevygeneruje paletu, ktorá\nsa vám k fraktálu páči.",
  "sr": "Дакле, можете само да притискате 'P'\nдок XaoS не генерише палету која вам\nсе допада за ваш фрактал.",
  "sv": "Du kan helt enkelt trycka på ’P’\ntills XaoS skapar en palett som du\ngillar till din fraktal.",
  "tr": "Bu yüzden fraktalınız için beğendiğiniz\nbir palet çıkana kadar 'P' tuşuna\nbasmaya devam edebilirsiniz.",
  "uk": "Тож можна просто натискати 'P',\nпоки XaoS не створить палітру,\nяка вам сподобається.",
  "vi": "Bạn chỉ cần nhấn phím 'P' liên tục\ncho tới khi XaoS tạo ra bảng màu\nbạn thích cho phân hình.",
  "zh": "所以你可以不断按 'P' 键，\n直到 XaoS 生成你喜欢的配色。",
  "zh-TW": "所以您可以一直按下「P」鍵，\n直到 XaoS 產生出適合您碎形的\n滿意調色盤為止。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "Three different algorithms\nare used:",
  "cs": "Jsou použity tři algoritmy",
  "de": "Drei verschiedene Algorithmen\nwerden dafür benutzt.",
  "es": "Se utiliza tres algoritmos diferentes:",
  "fr": "Trois différents algorithmes\nsont utilisés:",
  "hu": "Három különböző módszer használatos:",
  "it": "Sono utilizzati tre\ndifferenti algoritmi:",
  "pt": "São utilizados três algoritmos\ndiferentes:",
  "ro": "Se utilizeaza trei algoritmi\ndiferiti:",
  "ru": "Использованы три разных\nалгоритма:",
  "ar": "تُستخدم ثلاث خوارزميات مختلفة:",
  "bn": "তিনটি ভিন্ন অ্যালগরিদম\nব্যবহৃত হয়:",
  "he": "נעשה שימוש בשלושה\nאלגוריתמים שונים:",
  "hi": "इसमें तीन अलग एल्गोरिथ्म\nउपयोग किए जाते हैं:",
  "hy": "Օգտագործվում է երեք տարբեր\nալգորիթմ.",
  "id": "Tiga algoritma berbeda digunakan:",
  "is": "Þrjú ólík reiknirit eru notuð:",
  "ja": "アルゴリズムは3種類あります：",
  "ko": "세 가지 알고리즘이 사용됩니다:",
  "nl": "Er worden drie verschillende\nalgoritmen gebruikt:",
  "pl": "Używane są trzy różne algorytmy:",
  "sk": "Používajú sa tri rôzne algoritmy:",
  "sr": "Користе се три различита алгоритма:",
  "sv": "Tre olika algoritmer används:",
  "tr": "Üç farklı algoritma kullanılır:",
  "uk": "Використовуються три алгоритми:",
  "vi": "Có ba thuật toán khác nhau được dùng:",
  "zh": "它使用三种不同的算法：",
  "zh-TW": "它使用三種不同的演算法：",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setFormula("barnsley");
await xaos.setFilter("palette", true);
await xaos.setJuliaPreviewSeed({ re: "1.0221656976744186705", im: "-0.037500000000000002407" });
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0.1341", y: "0.03897", span: 9.020000000000e+00 });
await xaos.waitComplete();
overlay.setSubtitle({
  "en": "The first makes stripes going from\nsome color to black.",
  "cs": "První dělá přechody \nz černé do náhodne barvy",
  "de": "Der erste erzeugt Übergänge von farbigen\nzu schwarzen Streifen.",
  "es": "el primero hace líneas que van de\nalgún color a negro,",
  "fr": "le premier produit des bandes depuis \nune certaine couleur jusqu'au noir,",
  "hu": "Az egyikkel egy bizonyos színtől\na feketéig készítünk árnyalatokat.",
  "it": "Il primo crea strisce che vanno da\nalcuni colori al nero.",
  "pt": "O primeiro faz listras indo de\nalguma cor ao preto.",
  "ro": "Primul face dungi pornind de la o\nculoare oarecare la negru.",
  "ru": "Первое заставляет полосы переходить\nот некоторого цвета к чёрному.",
  "ar": "الأولى تصنع خطوطاً تتدرّج\nمن لون ما إلى الأسود.",
  "bn": "প্রথমটি কোনো রঙ থেকে কালো\nপর্যন্ত ডোরা তৈরি করে।",
  "he": "הראשון יוצר פסים העוברים\nמצבע כלשהו לשחור.",
  "hi": "पहला किसी रंग से काले की ओर\nजाने वाली धारियाँ बनाता है।",
  "hy": "Առաջինը ստեղծում է գույնից սև\nանցնող շերտեր։",
  "id": "Pertama membuat garis dari suatu warna\nmenuju hitam.",
  "is": "Hið fyrsta býr til rendur sem fara\nfrá einhverjum lit yfir í svart.",
  "ja": "1つ目は、ある色から黒へと\n変化する縞模様を作ります。",
  "ko": "첫 번째는 어떤 색에서 검은색으로\n변하는 줄무늬를 만듭니다.",
  "nl": "Het eerste maakt strepen van een\nbepaalde kleur naar zwart.",
  "pl": "pierwszy tworzy pasy przechodzące\nz pewnego koloru do czerni.",
  "sk": "Prvý vytvára pruhy prechádzajúce\nz nejakej farby do čiernej.",
  "sr": "Први прави пруге које прелазе\nиз неке боје у црну.",
  "sv": "Den första skapar ränder som går\nfrån någon färg till svart.",
  "tr": "İlki bir renkten siyaha giden şeritler\noluşturur.",
  "uk": "перший створює смуги з переходом\nвід певного кольору до чорного.",
  "vi": "Thuật toán đầu tạo các dải chuyển\ntừ một màu nào đó sang đen.",
  "zh": "第一种生成从某种颜色\n渐变到黑色的条纹。",
  "zh-TW": "第一種會產生從某種顏色\n漸變到黑色的條紋。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ cycleEnabled: true });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 150949959, phase: 0.0000 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1502890526, phase: 0.0000 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 642437974, phase: 0.0000 });
await sleep(3.000);
overlay.setSubtitle({
  "en": "The second makes stripes from black\nto some color to white.",
  "cs": "Druhý přechod z černé do barvy\na potom do bílé",
  "de": "Der zweite erzeugt Übergänge von\nschwarzen über farbige zu weißen\nStreifen.",
  "es": "el segundo hace líneas que van de\nalgún color a blanco,",
  "fr": "le second produit des bandes depuis\nle noir jusqu'à une certaine couleur \npuis jusqu'au blanc,",
  "hu": "A másodikkal a fekete színtől egy\nbizonyos színen keresztül\na fehérhez jutunk el.",
  "it": "Il secondo produce strisce che vanno\ndal nero, a diversi colori e al bianco.",
  "pt": "O segundo faz listras do preto\npara alguma cor para o branco.",
  "ro": "Al doilea face dungi pornind de la negru\nmargand la o culoare oarecare si\najungand la alb.",
  "ru": "Второй делает полосы от чёрного\nдо какого-то цвета до белого.",
  "ar": "الثانية تصنع خطوطاً من الأسود\nإلى لون ما ثم إلى الأبيض.",
  "bn": "দ্বিতীয়টি কালো থেকে কোনো রঙ\nহয়ে সাদা পর্যন্ত ডোরা তৈরি করে।",
  "he": "השני יוצר פסים משחור\nלצבע כלשהו וללבן.",
  "hi": "दूसरा काले से किसी रंग और फिर\nसफ़ेद की ओर जाने वाली धारियाँ।",
  "hy": "Երկրորդը՝ սևից գույն և գույնից\nսպիտակ անցնող շերտեր։",
  "id": "Kedua membuat garis dari hitam menuju\nsuatu warna lalu ke putih.",
  "is": "Annað býr til rendur frá svörtu\nyfir í einhvern lit og í hvítt.",
  "ja": "2つ目は、黒からある色を経て\n白へと変化する縞模様を作ります。",
  "ko": "두 번째는 검은색에서 어떤 색을 거쳐\n흰색으로 변하는 줄무늬를 만듭니다.",
  "nl": "Het tweede maakt strepen van zwart\nnaar een kleur en verder naar wit.",
  "pl": "Drugi tworzy pasy od czerni przez\npewien kolor do bieli.",
  "sk": "Druhý vytvára pruhy z čiernej\ndo nejakej farby a do bielej.",
  "sr": "Други прави пруге од црне\nдо неке боје и до беле.",
  "sv": "Den andra skapar ränder från svart\ntill någon färg till vitt.",
  "tr": "İkincisi siyahtan bir renge ve oradan\nbeyaza giden şeritler oluşturur.",
  "uk": "Другий створює смуги від чорного\nчерез певний колір до білого.",
  "vi": "Thuật toán thứ hai tạo dải chuyển\ntừ đen qua một màu rồi sang trắng.",
  "zh": "第二种生成从黑色渐变到\n某种颜色再到白色的条纹。",
  "zh-TW": "第二種會產生從黑色\n經由某種顏色再漸變到白色的條紋。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ algo: "xaos-1", seed: 999658208, phase: 0.0000 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-1", seed: 1165738401, phase: 0.0000 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-1", seed: 1668121821, phase: 0.0000 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-1", seed: 2140293197, phase: 0.0000 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-1", seed: 673420460, phase: 0.0000 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-1", seed: 271319198, phase: 0.0000 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-1", seed: 1491365278, phase: 0.0000 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-1", seed: 645592266, phase: 0.0000 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-1", seed: 1642408713, phase: 0.0000 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-1", seed: 2043158660, phase: 0.0000 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-1", seed: 49573586, phase: 0.0000 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-1", seed: 518313506, phase: 0.0000 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-1", seed: 2064431961, phase: 0.0000 });
overlay.setSubtitle({
  "en": "The third is inspired by cubist\npaintings.",
  "cs": "Třetí je inspirován\nkubistickými obrazy",
  "de": "Der letzte wurde von kubistischer\nMalerei inspiriert.",
  "es": "el tercero esta inspirado en pinturas\ncubistas.",
  "fr": "le troisième est inspiré de \ncertains tableaux cubistes.",
  "hu": "A harmadik módszert kubista\nfestmények inspirálták.",
  "it": "Il terzo è ispirato a dipinti\ncubisti.",
  "pt": "O terceiro é inspirado nas pinturas\ncubistas.",
  "ro": "Al treilea se inspira din picturi\ncubiste.",
  "ru": "Третий вдохновлён\nкубистическими картинами.",
  "ar": "والثالثة مستوحاة من\nاللوحات التكعيبية.",
  "bn": "তৃতীয়টি কিউবিস্ট চিত্রকর্ম\nথেকে অনুপ্রাণিত।",
  "he": "השלישי שואב השראה\nמציורים קוביסטיים.",
  "hi": "तीसरा क्यूबिस्ट चित्रों से\nप्रेरित है।",
  "hy": "Երրորդը ոգեշնչված է կուբիստական\nնկարչությունից։",
  "id": "Ketiga terinspirasi oleh lukisan kubisme.",
  "is": "Hið þriðja sækir innblástur í\nkúbísk málverk.",
  "ja": "3つ目は、キュビスムの絵画から\n着想を得たものです。",
  "ko": "세 번째는 입체파 회화에서\n영감을 받았습니다.",
  "nl": "Het derde is geïnspireerd door\nkubistische schilderijen.",
  "pl": "Trzeci jest inspirowany malarstwem\nkubistycznym.",
  "sk": "Tretí je inšpirovaný kubistickými\nmaľbami.",
  "sr": "Трећи је инспирисан кубистичким\nсликама.",
  "sv": "Den tredje är inspirerad av\nkubistiska målningar.",
  "tr": "Üçüncüsü kübist resimlerden\nesinlenmiştir.",
  "uk": "Третій натхненний кубістським\nживописом.",
  "vi": "Thuật toán thứ ba lấy cảm hứng từ\ntranh lập thể.",
  "zh": "第三种的灵感来自\n立体主义绘画。",
  "zh-TW": "第三種的靈感則是源自\n立體主義繪畫。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ algo: "xaos-2", seed: 2091177578, phase: 0.0000 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-2", seed: 217046201, phase: 0.0000 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-2", seed: 1454067645, phase: 0.0000 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-2", seed: 223337850, phase: 0.0000 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-2", seed: 1566818791, phase: 0.0000 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-2", seed: 1875286429, phase: 0.0000 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-2", seed: 499077340, phase: 0.0000 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-2", seed: 506263511, phase: 0.0000 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-2", seed: 218877334, phase: 0.0000 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-2", seed: 570595679, phase: 0.0000 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-2", seed: 546033592, phase: 0.0000 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-2", seed: 640132085, phase: 0.0000 });
await sleep(3.000);
await xaos.setPalette({ cycleEnabled: false });
await xaos.setFilter("palette", false);
overlay.display();
