// Converted from XaoS tutorial/outcolor.xaf
// SPDX-License-Identifier: GPL-2.0-or-later

await xaos.reset();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "Out coloring modes",
  "cs": "Out coloring modes",
  "de": "Äußere Färbungs Modi",
  "es": "Modos out coloring",
  "fr": "Modes de coloration externe",
  "hu": "Külső színezési módok\n(out coloring modes)",
  "it": "Modi di colorazione esterna",
  "pt": "Modos de cor externa",
  "ro": "Moduri de colorare exterioara",
  "ru": "Режим окрашивания снаружи",
  "ar": "أوضاع التلوين الخارجي",
  "bn": "আউট-কালারিং মোডসমূহ",
  "he": "מצבי צביעה חיצוניים",
  "hi": "बाहरी रंग मोड",
  "hy": "Արտաքին գունավորման ռեժիմներ",
  "id": "Mode pewarnaan luar",
  "is": "Ytri litunaraðferðir",
  "ja": "外側カラーリングモード",
  "ko": "외부 채색 모드",
  "nl": "Buitenkleurmodi",
  "pl": "Tryby kolorowania zewnętrznego",
  "sk": "Režimy vonkajšieho farbenia",
  "sr": "Режими спољашњег бојења",
  "sv": "Yttre färgläggningslägen",
  "tr": "Dış renklendirme kipleri",
  "uk": "Режими зовнішнього розфарбування",
  "vi": "Các chế độ tô màu ngoài",
  "zh": "外部着色模式",
  "zh-TW": "外部著色模式",
}, { pos: "center", align: "center" });
await sleep(3.000);
overlay.display();
await xaos.setFilter("palette", true);
await xaos.setPalette({ algo: "xaos-2", seed: 506457029, phase: 0.0000 });
await xaos.setColoring({ out: "truecolor" });
await xaos.setColoring({ in: "absdiff" });
await xaos.setColoring({ outTrueColor: 0 });
overlay.setSubtitle({
  "en": "The Mandelbrot set is just\nthe boring black lake\nin the middle of screen",
  "cs": "Mandelbrotova množina\nje to ošklivé černé uprostřed\nobrazovky",
  "de": "Die Mandelbrotmenge ist der langweilige\nschwarze Teich in der Bildschirmmitte.",
  "es": "El conjunto Mandelbrot es\nun aburrido lago negro en mitad\nde la pantalla.",
  "fr": "L'ensemble de Mandelbrot\nest juste la partie noire et ennuyeuse\nsituée au centre de la courbe",
  "hu": "A Mandelbrot-halmaz unalmas\nfekete tó a képernyő közepén...",
  "it": "L'insieme di Mandelbrot\nè solo il noioso lago nero\nche si trova al centro dello schermo",
  "pt": "O conjunto Mandelbrot é apenas\no lago negro\nno meio da tela",
  "ro": "Multimea Mandelbrot este doar lacul\nnegru si plictisitor din\nmijlocul ecranului",
  "ru": "Множество Мандельброта -\nпросто скучное чёрное озеро\nв середине экрана",
  "ar": "مجموعة Mandelbrot مجرد\nبحيرة سوداء مملة\nفي وسط الشاشة.",
  "bn": "Mandelbrot সেট আসলে পর্দার\nমাঝখানের একঘেয়ে কালো হ্রদ।",
  "he": "קבוצת מנדלברוט היא פשוט\nהאגם השחור המשעמם\nשבמרכז המסך.",
  "hi": "मैंडलब्रॉट सेट स्क्रीन के बीच में\nकेवल एक उबाऊ काली झील है।",
  "hy": "Mandelbrot-ի բազմությունը պարզապես\nէկրանի կենտրոնի ձանձրալի սև լիճն է",
  "id": "Himpunan Mandelbrot hanyalah danau hitam\nyang membosankan di tengah layar.",
  "is": "Mandelbrot-mengið er bara leiðinlega\nsvarta vatnið á miðjum skjánum.",
  "ja": "マンデルブロ集合そのものは、\n画面中央にある単調な黒い湖です。",
  "ko": "만델브로트 집합 그 자체는 화면 가운데의\n지루한 검은 호수일 뿐입니다.",
  "nl": "De Mandelbrot-verzameling is slechts\nhet saaie zwarte meer midden in beeld.",
  "pl": "Zbiór Mandelbrota to po prostu\nto nudne czarne jezioro\npośrodku ekranu.",
  "sk": "Mandelbrotova množina je len to\nnudné čierne jazero v strede\nobrazovky.",
  "sr": "Манделбротов скуп је само оно\nдосадно црно језеро на средини\nекрана.",
  "sv": "Mandelbrotmängden är bara den\ntråkiga svarta sjön mitt på skärmen.",
  "tr": "Mandelbrot kümesi yalnızca ekranın\nortasındaki o sıkıcı siyah göldür",
  "uk": "Множина Мандельброта — це просто\nнудне чорне озеро посеред екрана.",
  "vi": "Tập Mandelbrot chỉ là cái hồ\nmàu đen nhàm chán ở giữa màn hình.",
  "zh": "Mandelbrot 集本身只是\n屏幕中央那个单调的黑色湖泊。",
  "zh-TW": "曼德布洛特集合其實就是\n畫面中央那片單調的黑色湖泊。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
await xaos.reset();
overlay.display();
overlay.setSubtitle({
  "en": "The colorful stripes\naround it are the boundaries\nof the set.",
  "cs": "Barevna věc okolo jsou\npouze hranice",
  "de": "Die farbigen Streifen rundherum\nsind die Randbereiche der Menge.",
  "es": "Las líneas de color a su\nalrededor son los límites del conjunto.",
  "fr": "Les bandes de couleurs qui\nl'entourent forment la frontière",
  "hu": "Az őt körülvevő színes csíkok\nmutatják a halmaz határait.",
  "it": "Le parti colorate\nche si trovano intorno\nsono i confini dell'insieme stesso.",
  "pt": "As listras coloridas\nao seu redor são os perímetros\ndo conjunto.",
  "ro": "Dungile colorate dimprejurul lui\nsunt garnitele multimii.",
  "ru": "Разноцветные полосы вокруг\nнего - границы множества.",
  "ar": "أما الخطوط الملوّنة حولها\nفهي حدود المجموعة.",
  "bn": "এর চারপাশের রঙিন ডোরাগুলো\nহলো সেটের সীমানা।",
  "he": "הפסים הצבעוניים שמסביבה\nהם גבולות הקבוצה.",
  "hi": "इसके चारों ओर की रंगीन धारियाँ\nसेट की सीमाएँ हैं।",
  "hy": "Դրա շուրջ գունավոր շերտերը\nբազմության սահմաններն են։",
  "id": "Garis-garis berwarna di sekelilingnya\nadalah batas-batas himpunan.",
  "is": "Litríku rendurnar í kringum það\neru jaðrar mengisins.",
  "ja": "その周りを取り巻く鮮やかな縞模様が\n集合の境界です。",
  "ko": "그 주변의 화려한 줄무늬가\n바로 집합의 경계입니다.",
  "nl": "De kleurrijke strepen eromheen\nvormen de randen van de verzameling.",
  "pl": "Kolorowe pasy wokół niego\nto brzeg zbioru.",
  "sk": "Farebné pruhy okolo nej sú\nhranice množiny.",
  "sr": "Шарене пруге око њега су\nгранице скупа.",
  "sv": "De färgglada ränderna runt den\när mängdens gränser.",
  "tr": "Çevresindeki renkli şeritler ise\nkümenin sınırlarıdır.",
  "uk": "Кольорові смуги навколо нього —\nце межі множини.",
  "vi": "Các dải màu sặc sỡ quanh nó\nchính là biên của tập hợp.",
  "zh": "它周围的彩色条纹\n才是集合的边界。",
  "zh-TW": "周圍繽紛的條紋\n才是這個集合的邊界。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "Normally the coloring is\nbased on the number of iterations\nrequired to reach the bail-out value.",
  "cs": "Normálně se barva určuje\npodle počtu iterací nutných\nk dosažení limitu",
  "de": "Normalerweise werden zum Einfärben die\nIterationen gezählt, bis der Wert der\nFormel z^2+c einen Grenzwert erreicht.",
  "es": "Normalmente el color estsá\nbasado en el número de iteraciones\nrequeridas para alcanzar el valor de\nliberación \"bail-out\".",
  "fr": "La méthode classique\npour afficher leur couleur est\nle nombre de boucles nécessaires pour\ndeterminer qu'elles sont à l'extérieur",
  "hu": "Általában a színezést a\nkilépési teszt elbukásának\ngyorsasága adja meg.",
  "it": "Normalmente, la colorazione è basata\nsul numero di iterazioni richieste\nper raggiungere il valore di bailout.",
  "pt": "Normalmente a colorização é\nbaseada no número de iterações\nnecessárias para chegar ao\nvalor bail-out.",
  "ro": "In mod normal, colorarea se bazeaza\npe numarul de iteratii necesare\npentru a atinge valoarea de salvare\n(bail-out).",
  "ru": "Обычно окрашивание основано на\nколичестве итераций, необходимых\nдля достижения значения спасения.",
  "ar": "عادةً يعتمد التلوين على\nعدد التكرارات اللازمة\nللوصول إلى قيمة الهروب.",
  "bn": "সাধারণত বেইলআউট মানে পৌঁছাতে\nকতটি পুনরাবৃত্তি লাগল, তার ওপর\nভিত্তি করে রঙ করা হয়।",
  "he": "בדרך כלל הצביעה מבוססת על\nמספר האיטרציות הדרושות\nכדי להגיע לערך הבריחה.",
  "hi": "सामान्यतः रंगना इस पर आधारित है\nकि बेलआउट मान तक पहुँचने में\nकितनी पुनरावृत्तियाँ लगीं।",
  "hy": "Սովորաբար գունավորումը հիմնված է\nbailout արժեքին հասնելու համար\nանհրաժեշտ իտերացիաների թվի վրա։",
  "id": "Biasanya pewarnaan didasarkan pada\njumlah iterasi yang dibutuhkan untuk\nmencapai nilai bailout.",
  "is": "Venjulega byggir litunin á fjölda\nítrana sem þarf til að ná\nflóttagildinu.",
  "ja": "通常は、脱出値に到達するまでの\n反復回数に基づいて色を付けます。",
  "ko": "보통은 탈출 값에 도달하는 데\n필요한 반복 횟수를 기준으로\n색을 칠합니다.",
  "nl": "Normaal is de kleur gebaseerd op het\naantal iteraties om de bailout-waarde\nte bereiken.",
  "pl": "Zwykle kolorowanie opiera się na\nliczbie iteracji potrzebnej do\nosiągnięcia wartości ucieczki.",
  "sk": "Bežne sa farbenie zakladá na počte\niterácií potrebných na dosiahnutie\nhodnoty úniku (bailout).",
  "sr": "Обично се бојење заснива на броју\nитерација потребних да се достигне\nвредност бекства (bailout).",
  "sv": "Normalt baseras färgläggningen på\nantalet iterationer som krävs för\natt nå flyktvärdet.",
  "tr": "Normalde renklendirme, kaçış değerine\nulaşmak için gereken iterasyon sayısına\ndayanır.",
  "uk": "Зазвичай розфарбування залежить від\nкількості ітерацій, потрібних для\nдосягнення порогу втечі.",
  "vi": "Thông thường, màu sắc dựa trên\nsố lần lặp cần để đạt ngưỡng thoát.",
  "zh": "通常，颜色是基于达到\n逃逸值所需的迭代次数。",
  "zh-TW": "通常著色是依據達到逃逸值\n所需的迭代次數來決定的。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "But there are other\nways to do the coloring.",
  "cs": "Ale jsou i jiné cesty",
  "de": "Aber es gibt auch andere Methoden,\ndie Menge zu visualisieren.",
  "es": "Pero hay otras formas de\nhacerlo.",
  "fr": "mais d'autres méthodes existent.",
  "hu": "Vannak azonban másféle\nszínezési lehetőségek is.",
  "it": "Ma esistono anche altri metodi\nper eseguire la colorazione.",
  "pt": "Mas há outras\nmaneiras para fazer a colorização.",
  "ro": "Dar exista si ale modalitati\nde colorare.",
  "ru": "Но есть и другие способы\nсделать окрашивание.",
  "ar": "لكن هناك طرق أخرى\nلإجراء التلوين.",
  "bn": "তবে রঙ করার আরও\nউপায় আছে।",
  "he": "אך ישנן דרכים אחרות\nלבצע את הצביעה.",
  "hi": "परंतु रंगने के अन्य\nतरीके भी हैं।",
  "hy": "Բայց գունավորման այլ եղանակներ\nէլ կան։",
  "id": "Namun ada cara lain untuk memberi warna.",
  "is": "En til eru aðrar leiðir til\nað lita.",
  "ja": "しかし他にも色を付ける方法が\nいろいろあります。",
  "ko": "하지만 색을 칠하는 방법은\n그 외에도 여러 가지가 있습니다.",
  "nl": "Maar er zijn ook andere manieren\nom te kleuren.",
  "pl": "Istnieją jednak inne sposoby\nkolorowania.",
  "sk": "Existujú však aj iné spôsoby\nfarbenia.",
  "sr": "Али постоје и други начини\nза бојење.",
  "sv": "Men det finns andra sätt att\nfärglägga på.",
  "tr": "Ama renklendirmenin başka yolları\nda vardır.",
  "uk": "Але існують й інші способи\nрозфарбування.",
  "vi": "Nhưng vẫn còn những cách khác\nđể tô màu.",
  "zh": "但也还有其他的着色方式。",
  "zh-TW": "不過也有其他的著色方式。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "XaoS calls them\nout-coloring modes.",
  "cs": "XaoS je nazývá\n\"outcoloring modes\"",
  "de": "In XaoS heißen sie \"Äußere Färbungs Modi\".",
  "es": "XaoS las llama\nmodos out-coloring.",
  "fr": "Xaos les appelle les modes\nde colorisation externes",
  "hu": "A XaoS programban ezeket\nkülső színezési módoknak hívjuk.",
  "it": "In XaoS vengono chiamati\nmodi di colorazione esterna.",
  "pt": "No XaoS elas são chamadas de\nmodos de cor externa.",
  "ro": "XaoS le numeste moduri\nde colorare exterioara.",
  "ru": "XaoS называет их режимами\nокрашивания снаружи.",
  "ar": "يُسميها XaoS\nأوضاع التلوين الخارجي.",
  "bn": "XaoS এগুলোকে বলে\nআউট-কালারিং মোড।",
  "he": "XaoS קוראת להן\nמצבי צביעה חיצוניים.",
  "hi": "XaoS इन्हें बाहरी रंग मोड\nकहता है।",
  "hy": "XaoS-ը դրանք անվանում է\nարտաքին գունավորման ռեժիմներ։",
  "id": "XaoS menyebutnya mode pewarnaan luar.",
  "is": "XaoS kallar þær ytri\nlitunaraðferðir.",
  "ja": "XaoSではそれらを\n「外側カラーリングモード」と呼びます。",
  "ko": "XaoS에서는 이를\n\"외부 채색 모드\"라고 부릅니다.",
  "nl": "XaoS noemt ze buitenkleurmodi.",
  "pl": "XaoS nazywa je trybami\nkolorowania zewnętrznego.",
  "sk": "XaoS ich nazýva režimy\nvonkajšieho farbenia.",
  "sr": "XaoS их назива режимима\nспољашњег бојења.",
  "sv": "XaoS kallar dem yttre\nfärgläggningslägen.",
  "tr": "XaoS bunlara dış renklendirme\nkipleri der.",
  "uk": "XaoS називає їх режимами\nзовнішнього розфарбування.",
  "vi": "XaoS gọi chúng là các chế độ\ntô màu ngoài (out-coloring).",
  "zh": "XaoS 把它们称为\n外部着色模式。",
  "zh-TW": "XaoS 稱之為「外部著色模式」。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
await sleep(2.000);
overlay.clearScreen();
await sleep(1.000);
overlay.clearScreen();
overlay.setSubtitle({
  "en": "iter+real\n\nThis mode colors the boundaries by\nadding the real part of the last\norbit to the number of iterations.",
  "cs": "iter+real\n\nK obarvení přičte reálnou část\nposledního orbitu k počtu iterací",
  "de": "iter+real\n\nBerechnet die Farbe aus dem Realteil\ndes letzten Orbits plus der Anzahl\nder Iterationen.",
  "es": "iter+real\n\nEste modo pinta los límites añadiendo\nla parte real de la última órbita al\nnúmero de iteraciones.",
  "fr": "iter+real\n\nOn rajoute la partie réelle du dernier\norbite au nombre d'itérations",
  "hu": "iter+real\n(iteráció+valós)\n\nA határon lévő színeket úgy határozzuk\nmeg, hogy a pálya utolsó pontjának\nvalós részét hozzáadjuk az\niterációk számához.",
  "it": "iter+real\n\nQuesto modo colora i contorni\naggiungendo la parte reale dell'ultima\norbita al numero di iterazioni.",
  "pt": "iter+real\n\nEste modo colore os perímetros\npela adição da parte real da última\nórbita ao número de iterações.",
  "ro": "iter+real\n\nAcest mod coloreaza granitele prin\nadunarea partii reale a ultimei orbite\nla numarul de iteratii.",
  "ru": "iter+real\n\nЭтот режим окрашивает границы,\nдобавляя действительную часть\nпоследней орбиты к числу итераций.",
  "ar": "iter+real\n\nيلوّن هذا الوضع الحدود بإضافة\nالجزء الحقيقي من آخر مدار\nإلى عدد التكرارات.",
  "bn": "iter+real\n\nএই মোড শেষ কক্ষপথের বাস্তব অংশ\nপুনরাবৃত্তির সংখ্যার সাথে যোগ করে\nসীমানাকে রঙ করে।",
  "he": "iter+real\n\nמצב זה צובע את הגבולות\nעל ידי הוספת החלק הממשי\nשל המסלול האחרון למספר האיטרציות.",
  "hi": "iter+real\n\nयह मोड अंतिम कक्षा के वास्तविक\nभाग को पुनरावृत्ति संख्या में जोड़कर\nसीमाओं को रंगता है।",
  "hy": "iter+real\n\nԱյս ռեժիմը գունավորում է սահմանները՝\nիտերացիաների թվին գումարելով վերջին\nուղեծրի իրական մասը։",
  "id": "iter+real\n\nMode ini mewarnai batas dengan menambah\nbagian riil dari orbit terakhir ke\njumlah iterasi.",
  "is": "iter+real\n\nÞessi hamur litar jaðrana með því að\nleggja raunhluta síðustu brautar\nvið fjölda ítrana.",
  "ja": "iter+real\n\n反復回数に最後の軌道の実部を\n足した値で境界に色を付けます。",
  "ko": "iter+real\n\n반복 횟수에 마지막 궤도의 실수부를\n더해서 경계에 색을 칠합니다.",
  "nl": "iter+real\n\nDeze modus kleurt de randen door het\nreële deel van de laatste baanwaarde\nop te tellen bij het aantal iteraties.",
  "pl": "iter+real\n\nTen tryb koloruje brzegi, dodając\nczęść rzeczywistą ostatniej orbity\ndo liczby iteracji.",
  "sk": "iter+real\n\nTento režim farbí hranice tak, že\nk počtu iterácií pripočíta reálnu\nčasť poslednej orbity.",
  "sr": "iter+real\n\nОвај режим боји границе додавањем\nреалног дела последње орбите броју\nитерација.",
  "sv": "iter+real\n\nDetta läge färglägger gränserna\ngenom att addera realdelen av sista\nbanpunkten till antalet iterationer.",
  "tr": "iter+real\n\nBu kip, son yörüngenin reel kısmını\niterasyon sayısına ekleyerek sınırları\nrenklendirir.",
  "uk": "iter+real\n\nЦей режим фарбує межі, додаючи\nдійсну частину останньої орбіти\nдо кількості ітерацій.",
  "vi": "iter+real\n\nChế độ này tô biên bằng cách cộng\nphần thực của quỹ đạo cuối vào\nsố lần lặp.",
  "zh": "iter+real\n\n此模式将最后一次轨道的实部\n加到迭代次数上，\n以此为边界着色。",
  "zh-TW": "iter+real\n\n此模式將最後軌道位置的實部\n加上迭代次數來為邊界著色。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("mandel");
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
await xaos.setView({ x: "-1.57696", y: "-0.00116581", span: 5.004410000000e-02 });
overlay.setSubtitle({
  "en": "You can use it to make\nquite boring images more interesting.",
  "cs": "Některé nudnější obrázky\ntím lze vylepšit",
  "de": "Sie können diesen Modus benutzen,\num langweilige Bilder hübscher\nzu machen.",
  "es": "Puedes usarlo para hacer imágenes\nbastante aburridas más interesantes.",
  "fr": "Cela rend plus belles des images\na priori un peu ennuyeuses",
  "hu": "A kicsit unalmas képek ezzel a\nmódszerrel érdekesebbé tehetők.",
  "it": "Può essere utilizzato per rendere più\ninteressanti immagini piuttosto noiose.",
  "pt": "Você pode usar este modo para tornar\nas imagens mais bonitas.",
  "ro": "Il poti utiliza pentru a transforma\nimaginile plictisitoare in imagini mult\nmai interesante.",
  "ru": "Вы можете использовать это,\nчтобы сделать довольно скучные\nизображения более интересными.",
  "ar": "يمكنك استخدامه لجعل الصور\nالمملة أكثر إثارة للاهتمام.",
  "bn": "একঘেয়ে ছবিকে আরও আকর্ষণীয় করতে\nএটি ব্যবহার করতে পারেন।",
  "he": "ניתן להשתמש בו כדי להפוך\nתמונות משעממות למעניינות יותר.",
  "hi": "आप इसका उपयोग उबाऊ छवियों को\nअधिक रोचक बनाने में कर सकते हैं।",
  "hy": "Սրանով կարող եք ձանձրալի պատկերներն\nավելի հետաքրքիր դարձնել։",
  "id": "Anda dapat memakainya agar gambar yang\nmembosankan menjadi lebih menarik.",
  "is": "Þú getur notað hann til að gera\nleiðinlegar myndir áhugaverðari.",
  "ja": "単調になりがちな画像を\nもっと面白くするのに使えます。",
  "ko": "다소 지루한 이미지를 더 흥미롭게\n만들 때 사용할 수 있습니다.",
  "nl": "Hiermee maak je vrij saaie\nafbeeldingen interessanter.",
  "pl": "Możesz go użyć, by ożywić\ndość nudne obrazy.",
  "sk": "Dá sa použiť na oživenie inak\ndosť nudných obrazov.",
  "sr": "Можете га користити да прилично\nдосадне слике учините занимљивијим.",
  "sv": "Du kan använda det för att göra\nganska tråkiga bilder mer intressanta.",
  "tr": "Oldukça sıkıcı görüntüleri daha ilginç\nhâle getirmek için kullanabilirsiniz.",
  "uk": "Його можна використати, щоб зробити\nдосить нудні зображення цікавішими.",
  "vi": "Bạn có thể dùng nó để làm những\nhình ảnh đơn điệu thú vị hơn.",
  "zh": "你可以用它让原本单调的\n图像变得更有趣。",
  "zh-TW": "您可以用它讓原本單調的影像\n變得更加有趣。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
await xaos.setColoring({ out: "iter+real" });
await sleep(3.000);
overlay.display();
await xaos.setPalette({ algo: "xaos-0", seed: 1245049028, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "1.6755087209302326659", im: "0" });
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter+real" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("inv-lambda-minus-one");
await xaos.setView({ x: "0.0559", y: "0.139", span: 1.480000000000e+01 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 198115837, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "1.8230639619079263791", im: "-0.04306094545671143516" });
await xaos.setAngle(49.2000);
await xaos.setPlane("inv-lambda-minus-one");
await xaos.setView({ x: "0.03302", y: "0.04938", span: 5.449000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setJuliaPreviewSeed({ re: "0.47420058139534886771", im: "-0.3250000000000000209" });
await xaos.setPlane("mu");
await xaos.setView({ x: "0.4427808", y: "-0.1555987", span: 1.142675000000e-03 });
await sleep(3.000);
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("mandel");
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter+real" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.75", y: "0", span: 2.500000000000e+00 });
overlay.setSubtitle({
  "en": "iter+imag is similar to iter+real.",
  "cs": "Další coloring mode-iter+imag\nmá podobné výsledky",
  "de": "Der zweite Modus - iter+imag -\nergibt ähnliche Resultate.",
  "es": "iter+imag es similar a iter+real.",
  "fr": "La seconde méthode de colorisation\niter+imag donne des résultats très\nproches",
  "hu": "Az iter+imag (iteráció+képzetes)\neljárás hasonló az\niter+real módszerhez.",
  "it": "iter+imag è simile a iter+real.",
  "pt": "iter+imag é similar a iter+real.",
  "ro": "iter+imag este asemanator cu iter+real.",
  "ru": "iter+imag похож на iter+real.",
  "ar": "يشبه iter+imag وضع iter+real.",
  "bn": "iter+imag অনেকটা iter+real-এর মতোই।",
  "he": "iter+imag דומה ל-iter+real.",
  "hi": "iter+imag, iter+real जैसा ही है।",
  "hy": "iter+imag-ը նման է iter+real-ին։",
  "id": "iter+imag mirip dengan iter+real.",
  "is": "iter+imag líkist iter+real.",
  "ja": "iter+imag は iter+real に似ています。",
  "ko": "iter+imag는 iter+real과 비슷합니다.",
  "nl": "iter+imag lijkt op iter+real.",
  "pl": "iter+imag działa podobnie do iter+real.",
  "sk": "iter+imag je podobný režimu iter+real.",
  "sr": "iter+imag је сличан режиму iter+real.",
  "sv": "iter+imag liknar iter+real.",
  "tr": "iter+imag, iter+real'e benzer.",
  "uk": "iter+imag схожий на iter+real.",
  "vi": "iter+imag tương tự như iter+real.",
  "zh": "iter+imag 与 iter+real 类似。",
  "zh-TW": "iter+imag 與 iter+real 類似。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
await xaos.setColoring({ out: "iter+imag" });
overlay.display();
overlay.setSubtitle({
  "en": "The only difference is that it uses\nthe imaginary part of the last\norbit.",
  "cs": "Není se čemu divit -\njediný rozdíl je, že přičíta\nimaginární část orbitu",
  "de": "Der einzige Unterschied dabei ist,\ndass der Imaginärteil des Orbits\nverwendet wird.",
  "es": "La única diferencia es que\nusa la parte imaginaria de la última \nórbita.",
  "fr": "c'est juste la partie imaginaire qui est\nutilisée au lieu de la partie réelle",
  "hu": "Az egyetlen különbség, hogy\nmost a képzetes részt vesszük\nfigyelembe a valós rész helyett.",
  "it": "L'unica differenza è che viene\nutilizzata la parte immaginaria\ndell'ultima orbita.",
  "pt": "A única diferença é que este modo utiliza\na parte imaginária da última\nórbita.",
  "ro": "Singura diferenta este ca foloseste\npartea imaginara a ultimei orbite.",
  "ru": "Разница лишь в том, что он\nиспользует мнимую часть\nпоследней орбиты.",
  "ar": "الفرق الوحيد أنه يستخدم\nالجزء التخيلي من آخر مدار.",
  "bn": "একমাত্র পার্থক্য হলো এটি শেষ কক্ষপথের\nকাল্পনিক অংশ ব্যবহার করে।",
  "he": "ההבדל היחיד הוא שהוא משתמש\nבחלק המדומה של המסלול\nהאחרון.",
  "hi": "एकमात्र अंतर यह है कि यह अंतिम\nकक्षा के काल्पनिक भाग का\nउपयोग करता है।",
  "hy": "Միակ տարբերությունն այն է, որ այն\nօգտագործում է վերջին ուղեծրի\nկեղծ մասը։",
  "id": "Perbedaannya hanya menggunakan bagian\nimajiner dari orbit terakhir.",
  "is": "Eini munurinn er að hann notar\nþverhluta síðustu brautar.",
  "ja": "違うのは、最後の軌道の虚部を\n使う点だけです。",
  "ko": "차이점은 마지막 궤도의 허수부를\n사용한다는 것뿐입니다.",
  "nl": "Het enige verschil is dat het imaginaire\ndeel van de laatste baan wordt gebruikt.",
  "pl": "Jedyna różnica to użycie części\nurojonej ostatniej orbity.",
  "sk": "Jediný rozdiel je, že používa\nimaginárnu časť poslednej orbity.",
  "sr": "Једина разлика је што користи\nимагинарни део последње орбите.",
  "sv": "Enda skillnaden är att det använder\nimaginärdelen av den sista banpunkten.",
  "tr": "Tek fark, son yörüngenin sanal kısmını\nkullanmasıdır.",
  "uk": "Єдина різниця — використовується\nуявна частина останньої орбіти.",
  "vi": "Điểm khác duy nhất là nó dùng\nphần ảo của quỹ đạo cuối.",
  "zh": "唯一区别是它使用\n最后一次轨道的虚部。",
  "zh-TW": "唯一的差別在於它使用的是\n最後軌道位置的虛部。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
await xaos.setPalette({ algo: "xaos-0", seed: 1681768548, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "0.02286743796152808828", im: "1.9925366161234112981" });
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter+imag" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("inv-lambda-minus-one");
await xaos.setView({ x: "-0.02256", y: "-0.01292", span: 1.588000000000e+00 });
overlay.display();
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 461113744, phase: 0.0000 });
await xaos.setFormula("magnet");
await xaos.setJuliaPreviewSeed({ re: "3.0220425832406331557", im: "0.04789220763071800463" });
await xaos.setJuliaMode(true);
await xaos.setPlane("inv-lambda-minus-one");
await xaos.setView({ x: "-0.0024762", y: "0.011078", span: 4.363000000000e-01, spanY: 6.399100000000e-01 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1158293466, phase: 0.0000 });
await xaos.setFormula("octo");
await xaos.setJuliaPreviewSeed({ re: "-0.61556665985505426477", im: "0" });
await xaos.setAngle(90.5000);
await xaos.setJuliaMode(true);
await xaos.setPlane("inv-lambda-minus-one");
await xaos.setView({ x: "-0.2206", y: "-0.04937", span: 8.350000000000e+00 });
await sleep(3.000);
await sleep(2.000);
overlay.clearScreen();
await sleep(1.000);
overlay.clearScreen();
overlay.setSubtitle({
  "en": "iter+real/imag\n\nThis mode colors the boundaries by\nadding the number of iterations to\nthe real part of the last orbit\ndivided by the imaginary part.",
  "cs": "iter+real/imag\n\nZde se přičte realná část posledního\norbitu vydělená imaginarní k počtu\niterací",
  "de": "iter+real/imag\n\nBerechnet die Farbe aus dem Quotienten\nvon Real- und Imaginärteil des letzten\nOrbits plus der Anzahl der Iterationen.",
  "es": "iter+real/imag\n\nEste modo pinta los límites añadiendo\nel número de iteraciones a la parte\nreal de la última órbita y\ndividiendolo por la parte imaginaria.",
  "fr": "iter+real/imag\n\nla partie réelle du dernier orbite est\ndivisée par la partie imaginaire.",
  "hu": "iter+real/imag\n(iteráció+valós/képzetes)\n\nEzzel a módszerrel a határhoz közel\nlévő pontok színezésénél az iterációk\nszámához hozzáadjuk az utolsó pont\nvalós és képzetes részének hányadosát.",
  "it": "iter+real/imag\n\nQuesto modo colora i contorni\naggiungendo al numero di iterazioni la\ndivisione tra la parte reale e la parte\nimmaginaria dell'ultima orbita.",
  "pt": "iter+real/imag\n\nEste modo colore os perímetros\nadicionando o número de iterações à\nparte real da última órbita\ndividida pela parte imaginária.",
  "ro": "iter+real/imag\n\nAcest mod coloreaza granitele\nprin adunarea numarului de iteratii la\npartea reala a ultimei orbite,\nimpartind apoi la partea imaginara.",
  "ru": "iter+real/imag\n\nЭтот режим окрашивает границы,\nдобавляя количество итераций к\nдействительной части последней\nорбиты, делённой на мнимую часть.",
  "ar": "iter+real/imag\n\nيلوّن هذا الوضع الحدود بإضافة\nعدد التكرارات إلى الجزء الحقيقي\nمن آخر مدار مقسوماً على التخيلي.",
  "bn": "iter+real/imag\n\nএই মোড শেষ কক্ষপথের বাস্তব অংশকে\nকাল্পনিক অংশ দিয়ে ভাগ করে\nপুনরাবৃত্তির সংখ্যার সাথে যোগ করে।",
  "he": "iter+real/imag\n\nמצב זה צובע את הגבולות\nעל ידי הוספת מספר האיטרציות\nלחלק הממשי חלקי החלק המדומה\nשל המסלול האחרון.",
  "hi": "iter+real/imag\n\nयह मोड पुनरावृत्ति संख्या में अंतिम\nकक्षा के वास्तविक भाग को काल्पनिक\nभाग से भाग देकर जोड़ता है।",
  "hy": "iter+real/imag\n\nԱյս ռեժիմը իտերացիաների թվին\nգումարում է վերջին ուղեծրի իրական\nմասը՝ բաժանած կեղծ մասի վրա։",
  "id": "iter+real/imag\n\nMode ini mewarnai batas dengan menambah\njumlah iterasi ke hasil bagi bagian riil\ndan bagian imajiner orbit terakhir.",
  "is": "iter+real/imag\n\nÞessi hamur litar jaðrana með því að\nleggja fjölda ítrana við raunhluta\nsíðustu brautar deilt með þverhlutanum.",
  "ja": "iter+real/imag\n\n反復回数に、最後の軌道の実部を\n虚部で割った値を足して\n境界に色を付けます。",
  "ko": "iter+real/imag\n\n반복 횟수에 마지막 궤도의 실수부를\n허수부로 나눈 값을 더해\n경계에 색을 칠합니다.",
  "nl": "iter+real/imag\n\nDeze modus kleurt de randen door het\naantal iteraties op te tellen bij het\nreële deel gedeeld door het imaginaire.",
  "pl": "iter+real/imag\n\nTen tryb dodaje do liczby iteracji\nczęść rzeczywistą ostatniej orbity\npodzieloną przez część urojoną.",
  "sk": "iter+real/imag\n\nTento režim farbí hranice tak, že\nk počtu iterácií pripočíta reálnu\nčasť poslednej orbity delenú\nimaginárnou časťou.",
  "sr": "iter+real/imag\n\nОвај режим боји границе додавањем\nброја итерација реалном делу\nпоследње орбите подељеном\nимагинарним делом.",
  "sv": "iter+real/imag\n\nDetta läge färglägger gränserna genom\natt addera antalet iterationer till\nrealdelen av sista banpunkten dividerat\nmed imaginärdelen.",
  "tr": "iter+real/imag\n\nBu kip, son yörüngenin reel kısmının\nsanal kısmına bölümünü iterasyon\nsayısına ekleyerek sınırları renklendirir.",
  "uk": "iter+real/imag\n\nЦей режим додає до кількості\nітерацій дійсну частину останньої\nорбіти, поділену на уявну.",
  "vi": "iter+real/imag\n\nChế độ này cộng số lần lặp với\nphần thực chia cho phần ảo của\nquỹ đạo cuối.",
  "zh": "iter+real/imag\n\n此模式将最后一次轨道的\n实部除以虚部，\n再加上迭代次数来着色。",
  "zh-TW": "iter+real/imag\n\n此模式將迭代次數加上\n最後軌道位置的實部除以虛部\n來為邊界著色。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ algo: "xaos-0", seed: 1615867634, phase: 0.0000 });
await xaos.setFormula("mandel");
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter+real/imag" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.75", y: "0", span: 2.500000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1330071445, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setJuliaPreviewSeed({ re: "0.50445040403954712195", im: "-0.38196819024687423759" });
await xaos.setAngle(-268.0000);
await xaos.setAutoRotate(false);
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "1.04", y: "0.17", span: 1.100000000000e+01 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1126535193, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "-94.896551724137925513", im: "0" });
await xaos.setPlane("inv-lambda-minus-one");
await xaos.setView({ x: "-0.002724", y: "-0.01674", span: 8.738000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1126535193, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.161155", y: "-0.537444", span: 9.166340000000e-02 });
await sleep(4.000);
overlay.clearScreen();
await sleep(1.000);
overlay.setSubtitle({
  "en": "iter+real+imag+real/imag\n\nis the sum of all the previous coloring\nmodes.",
  "cs": "iter+real+imag+real/imag\n\nA toto je součet všech předchozích",
  "de": "iter+real+imag+real/imag\n\nDie Summe aller vorigen Modi.",
  "es": "iter+real+imag+real/imag\n\nes la suma de todos los modos previos.",
  "fr": "iter+real+imag+real/imag\n\non ajoute tout ensemble.",
  "hu": "iter+real+imag+real/imag\n(iteráció+valós+képzetes+\n+valós/képzetes)\n\nAz előzőekhez analóg módon készül.",
  "it": "iter+real+imag+real/imag\n\nè la somma di tutti precedenti modi di\ncolorazione.",
  "pt": "iter+real+imag+real/imag\n\né o resumo dos modos anteriores \nde cor.",
  "ro": "iter+real+imag+real/imag\n\neste suma tuturor modurilor anterioare\nde colorare.",
  "ru": "iter+real+imag+real/imag\n\nэто сумма всех предыдущих режимов\nокрашивания.",
  "ar": "iter+real+imag+real/imag\n\nهو مجموع جميع أوضاع\nالتلوين السابقة.",
  "bn": "iter+real+imag+real/imag\n\nএটি আগের সব কালারিং মোডের\nসমষ্টি।",
  "he": "iter+real+imag+real/imag\n\nהוא הסכום של כל מצבי הצביעה\nהקודמים.",
  "hi": "iter+real+imag+real/imag\n\nयह पिछले सभी रंग मोड का\nयोग है।",
  "hy": "iter+real+imag+real/imag\n\nնախորդ բոլոր գունավորման ռեժիմների\nգումարն է։",
  "id": "iter+real+imag+real/imag\n\nadalah jumlah dari seluruh mode\npewarnaan sebelumnya.",
  "is": "iter+real+imag+real/imag\n\ner summa allra fyrri\nlitunaraðferða.",
  "ja": "iter+real+imag+real/imag\n\nこれはこれまでのカラーリングモードを\nすべて足し合わせたものです。",
  "ko": "iter+real+imag+real/imag\n\n이전의 모든 채색 모드를\n더한 것입니다.",
  "nl": "iter+real+imag+real/imag\n\nis de som van alle voorgaande\nkleurmodi.",
  "pl": "iter+real+imag+real/imag\n\nto suma wszystkich poprzednich\ntrybów kolorowania.",
  "sk": "iter+real+imag+real/imag\n\nje súčtom všetkých predchádzajúcich\nrežimov farbenia.",
  "sr": "iter+real+imag+real/imag\n\nје збир свих претходних режима\nбојења.",
  "sv": "iter+real+imag+real/imag\n\när summan av alla föregående\nfärgläggningslägen.",
  "tr": "iter+real+imag+real/imag\n\nönceki tüm renklendirme kiplerinin\ntoplamıdır.",
  "uk": "iter+real+imag+real/imag\n\nце сума всіх попередніх\nрежимів розфарбування.",
  "vi": "iter+real+imag+real/imag\n\nlà tổng của tất cả các chế độ\ntô màu trước đó.",
  "zh": "iter+real+imag+real/imag\n\n是前面所有着色模式之和。",
  "zh-TW": "iter+real+imag+real/imag\n\n是前述所有著色模式的總和。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ algo: "xaos-0", seed: 2130172061, phase: 0.0000 });
await xaos.setFormula("magnet");
await xaos.setAngle(-90.4000);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter+real+imag+real/imag" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "-0.1709", y: "-0.03823", span: 1.482000000000e+00, spanY: 2.173000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1323513393, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "-0.00230571110290458286", im: "1.6385322985723904033" });
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "-0.002306", y: "-0.04014", span: 3.391000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1851145686, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setJuliaPreviewSeed({ re: "0.27864691783831166054", im: "0.01692485553314466791" });
await xaos.setAngle(-91.5000);
await xaos.setPlane("inv-mu-plus-quarter");
await xaos.setView({ x: "0.00716", y: "-0.356", span: 1.130000000000e+01 });
await sleep(3.000);
await sleep(2.000);
overlay.clearScreen();
await sleep(1.000);
overlay.clearScreen();
overlay.setSubtitle({
  "en": "binary decomposition\n\nWhen the imaginary part is greater\nthan zero, this mode uses the number\nof iterations; otherwise it uses the\nmaximal number of iterations minus\nthe number of iterations of binary\ndecomposition.",
  "cs": "binarry decomposition\n\nPokud je imaginární část\nmenší než nula, odečte se\npočet iterací od maximálního\npočtu iterací, jinak se používa\npočet iterací",
  "de": "Binäre Zerlegung\n\nWenn der Imaginärteil positiv ist,\nwird die Zahl der Iterationen benutzt,\nansonsten die Differenz zwischen der\nmaximalen und gemessenen Anzahl.",
  "es": "descomposición binaria\n\nCuando la parte imaginaria es mayor\nque cero, este modo utiliza el número\nde iteraciones; en otro caso usa el\nmáximo número de iteraciones menos\nla descomposición binaria del número\nde iteraciones.",
  "fr": "Décomposition binaire\n\nSi la partie imaginaire est\nplus grande que zéro, c'est\nle nombre d'itérations sinon\non soustrait le nombre\nd'itérations de la\ndécomposition binaire.",
  "hu": "binary decomposition\n(bináris dekompozíció)\n\nHa a képzetes rész pozitív, ez az\neljárás az iterációszámmal színez.\nEllenkező esetben az iterációk\nmaximális számából levonja a\nbináris dekompozíció iterációszámát.",
  "it": "scomposizione binaria\n\nQuando la parte immaginaria è maggiore\ndi zero questo modo utilizza il numero\ndi iterazioni, altrimenti utilizza il\nnumero massimo di iterazioni meno\nil numero di iterazioni della\nscomposizione binaria.",
  "pt": "decomposição binária\n\nQuando a parte imaginária é maior\nque zero, este modo utiliza o número\nde iterações; fora isso ele utiliza o\nnúmero máximo de iterações menos\no número de iterações da decomposição\nbinária.",
  "ro": "descompunere binara\n\ncand partea imaginara este mai mare\ndecat zero, acest mod foloseste numarul\nde iteratii; altfel foloseste\nnumarul maxim de iteratii minus\nnumarul de iteratii de descompunere\nbinara.",
  "ru": "двоичное разложение\n\nКогда мнимая часть больше нуля,\nэтот режим использует количество\nитераций; в противном случае он\nиспользует максимальное количество\nитераций минус количество итераций\nдвоичного разложения.",
  "ar": "التفكيك الثنائي\n\nعندما يكون الجزء التخيلي أكبر\nمن الصفر، يستخدم عدد التكرارات؛\nوإلا يستخدم الحد الأقصى للتكرارات\nمطروحاً منه عدد تكرارات\nالتفكيك الثنائي.",
  "bn": "বাইনারি ডিকম্পোজিশন\n\nকাল্পনিক অংশ শূন্যের বেশি হলে এটি\nপুনরাবৃত্তির সংখ্যা নেয়; নাহলে\nসর্বোচ্চ পুনরাবৃত্তি থেকে বাইনারি\nডিকম্পোজিশনের সংখ্যা বিয়োগ করে।",
  "he": "פירוק בינארי\n\nכאשר החלק המדומה גדול מאפס,\nמצב זה משתמש במספר האיטרציות;\nאחרת הוא משתמש במספר האיטרציות\nהמרבי פחות מספר האיטרציות\nשל הפירוק הבינארי.",
  "hi": "बाइनरी अपघटन\n\nजब काल्पनिक भाग शून्य से बड़ा हो तो\nयह मोड पुनरावृत्ति संख्या लेता है;\nअन्यथा अधिकतम पुनरावृत्ति से बाइनरी\nअपघटन की संख्या घटाता है।",
  "hy": "երկուական վերլուծություն (binary decomposition)\n\nԵրբ կեղծ մասը զրոյից մեծ է, օգտագործում\nէ իտերացիաների թիվը, այլապես՝\nառավելագույն իտերացիաներից հանում է\nերկուական վերլուծության իտերացիաները։",
  "id": "dekomposisi biner\n\nBila bagian imajiner lebih dari nol,\nmode ini memakai jumlah iterasi; jika\ntidak, memakai iterasi maksimum dikurang\njumlah iterasi dekomposisi biner.",
  "is": "tvíundarskipting (binary decomposition)\n\nÞegar þverhlutinn er stærri en núll\nnotar þessi hamur fjölda ítrana;\nannars hámarksfjölda ítrana mínus\nítranir tvíundarskiptingar.",
  "ja": "binary decomposition\n\n虚部が正なら反復回数を使い、\nそうでなければ最大反復回数から\n反復回数を引いた値を使う\n二進分解モードです。",
  "ko": "binary decomposition\n\n허수부가 0보다 크면 반복 횟수를,\n그렇지 않으면 최대 반복 횟수에서\n이진 분해의 반복 횟수를 뺀 값을\n사용하는 모드입니다.",
  "nl": "binaire decompositie\n\nIs het imaginaire deel groter dan nul,\ndan geldt het aantal iteraties; anders\nhet maximale aantal minus het aantal\niteraties van de binaire decompositie.",
  "pl": "dekompozycja binarna\n\nGdy część urojona jest większa od zera,\ntryb używa liczby iteracji; w przeciwnym\nrazie maksymalnej liczby iteracji minus\nliczba iteracji dekompozycji binarnej.",
  "sk": "binárny rozklad\n\nAk je imaginárna časť väčšia ako\nnula, použije počet iterácií; inak\npoužije maximálny počet iterácií\nmínus počet iterácií binárneho\nrozkladu.",
  "sr": "бинарна декомпозиција\n\nКада је имагинарни део већи од нуле,\nкористи број итерација; иначе користи\nмаксималан број итерација минус број\nитерација бинарне декомпозиције.",
  "sv": "binär uppdelning\n\nNär imaginärdelen är större än noll\nanvänder detta läge antalet iterationer;\nannars använder det maxantalet minus\nantalet iterationer vid binär\nuppdelning.",
  "tr": "ikili ayrıştırma (binary decomposition)\n\nSanal kısım sıfırdan büyükse iterasyon\nsayısını kullanır; aksi hâlde azami\niterasyon sayısından ikili ayrıştırma\niterasyon sayısını çıkarır.",
  "uk": "двійковий розклад\n\nКоли уявна частина більша за нуль,\nрежим використовує кількість ітерацій;\nінакше — максимальну кількість ітерацій\nмінус кількість ітерацій двійкового\nрозкладу.",
  "vi": "phân rã nhị phân (binary decomposition)\n\nKhi phần ảo lớn hơn không, dùng số\nlần lặp; ngược lại dùng số lần lặp\ntối đa trừ đi số lần lặp của\nphân rã nhị phân.",
  "zh": "二进制分解 (binary decomposition)\n\n当虚部大于零时使用迭代次数；\n否则使用最大迭代次数减去\n二进制分解的迭代次数。",
  "zh-TW": "二元分解（binary decomposition）\n\n當虛部大於零時，此模式使用\n迭代次數；否則使用最大迭代次數\n減去二元分解的迭代次數。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("mandel");
await xaos.setMaxIterations(59);
await xaos.setColoring({ out: "binary" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.75", y: "0", span: 2.500000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 2088834949, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "-1.0748546511627907668", im: "-0.15000000000000000963" });
await xaos.setAngle(67.6000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "binary" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("inv-lambda-minus-one");
await xaos.setView({ x: "0.01213", y: "-0.04933", span: 2.345000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1783717633, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "-1.0732010262763361698", im: "-0.00156225599106755235" });
await xaos.setPlane("lambda");
await xaos.setView({ x: "1.115", y: "-0.02274", span: 4.276000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 997905221, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "1.0335457219786930816", im: "0.09007071657342203218" });
await xaos.setPlane("lambda");
await xaos.setView({ x: "1.115", y: "-0.02274", span: 4.276000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 260946575, phase: 0.0000 });
await xaos.setFormula("magnet");
await xaos.setJuliaPreviewSeed({ re: "1.9902223042457084012", im: "0.00969657718521371465" });
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "0.07979", y: "0.04018", span: 1.213000000000e+00, spanY: 1.779000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 260946575, phase: 0.0000 });
await xaos.setFormula("mandel9");
await xaos.setAngle(23.5000);
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0", y: "0", span: 2.500000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 941542766, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "-1.2698037790697675236", im: "0.02604166666666666837" });
await xaos.setPlane("lambda");
await xaos.setView({ x: "1.018", y: "-0.0588", span: 4.577000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1737172376, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "1.0200197307798127969", im: "-0.02189586455981775694" });
await xaos.setPlane("inv-lambda-minus-one");
await xaos.setView({ x: "0.05335", y: "0.06079", span: 2.747000000000e+00 });
await sleep(3.000);
await sleep(2.000);
overlay.clearScreen();
await sleep(1.000);
overlay.clearScreen();
overlay.setSubtitle({
  "en": "biomorphs\n\nThis coloring mode is so called since\nit makes some fractals look like\none celled animals.",
  "cs": "Biomorphs\n\nTento režim se tak jmenuje proto,\nže některé fraktály potom vypadají\njako jednobuněční živočichové",
  "de": "Biomorphs\n\nDieser Modus heißt so, weil er einigen\nFraktalen das Aussehen einzelliger\nLebewesen verleiht.",
  "es": "biomorphs\n\nEste modo se llama así ya que\nhace parecer a los fractales\nanimales celulares.",
  "fr": "Biomorphs\n\nCette méthode porte son nom en\nraison du fait qu'elle produit\ndes structures ressemblant aux\nanimaux unicellulaires.",
  "hu": "biomorphs\n(élő alakok)\n\nAz ezzel készített fraktálok\nhasonlítanak az egysejtű élőlényekre:\nezért a fenti név.",
  "it": "biomorphs\n\nQuesto modo di colorazione è chiamato\ncosì perché rende alcuni frattali simili\na organismi unicellulari.",
  "pt": "biotransformação\n\nEste modo de cor é assim chamado porque\nele deixa alguns fractais parecidos com\nmicro-organismos.",
  "ro": "biomorphs\n\nAcest mod de colorare se numeste astfel\ndeoarece face unii fractali sa arate\nca niste organisme unicelulare.",
  "ru": "биоморфы\n\nЭтот режим окрашивания называется так,\nпоскольку некоторые фракталы выглядят\nкак одноклеточные животные",
  "ar": "الأشكال الحيوية (biomorphs)\n\nسُمّي وضع التلوين هذا بهذا الاسم\nلأنه يجعل بعض الفركتلات تبدو\nككائنات وحيدة الخلية.",
  "bn": "বায়োমর্ফ (biomorphs)\n\nএই মোডের এমন নাম কারণ এটি কিছু\nফ্র্যাক্টালকে এককোষী প্রাণীর মতো\nদেখায়।",
  "he": "ביומורפים\n\nמצב צביעה זה נקרא כך\nמפני שהוא גורם לחלק מהפרקטלים\nלהיראות כיצורים חד-תאיים.",
  "hi": "बायोमॉर्फ़्स\n\nइस रंग मोड को यह नाम इसलिए मिला\nक्योंकि कुछ फ्रैक्टल एककोशिकीय\nजीवों जैसे दिखते हैं।",
  "hy": "բիոմորֆներ (biomorphs)\n\nԱյս ռեժիմն այսպես է կոչվում, քանի որ\nորոշ ֆրակտալներ նմանեցնում է\nմիաբջիջ օրգանիզմների։",
  "id": "biomorf\n\nMode pewarnaan ini dinamai demikian\nkarena membuat sebagian fraktal tampak\nseperti organisme bersel satu.",
  "is": "lífmyndir (biomorphs)\n\nÞessi litunaraðferð heitir svo því\nhún lætur suma fraktala líkjast\neinfrumungum.",
  "ja": "biomorphs\n\nフラクタルを単細胞生物のように\n見せることから、こう呼ばれます。",
  "ko": "biomorphs\n\n일부 프랙탈을 단세포 생물처럼\n보이게 해서 붙은 이름입니다.",
  "nl": "biomorfen\n\nDeze kleurmodus heet zo omdat sommige\nfractals erdoor lijken op eencellige\norganismen.",
  "pl": "biomorfy\n\nTryb nazwany tak, ponieważ sprawia,\nże niektóre fraktale przypominają\norganizmy jednokomórkowe.",
  "sk": "biomorfy\n\nTento režim dostal názov podľa toho,\nže niektoré fraktály pripomínajú\njednobunkové organizmy.",
  "sr": "биоморфи\n\nОвај режим бојења носи тај назив јер\nнеки фрактали у њему личе на\nједноћелијске организме.",
  "sv": "biomorfer\n\nDetta färgläggningsläge kallas så\neftersom det får vissa fraktaler att\nlikna encelliga djur.",
  "tr": "biyomorflar (biomorphs)\n\nBu kip, bazı fraktalları tek hücreli\ncanlılara benzettiği için böyle\nadlandırılır.",
  "uk": "біоморфи\n\nЦей режим названо так тому, що він\nробить деякі фрактали схожими на\nодноклітинні організми.",
  "vi": "sinh vật hình thái (biomorphs)\n\nChế độ này có tên như vậy vì nó\nkhiến một số phân hình trông như\nsinh vật đơn bào.",
  "zh": "生物形态 (biomorphs)\n\n这个着色模式因此得名，\n是因为它让某些分形看起来\n像单细胞动物。",
  "zh-TW": "擬生物（biomorphs）\n\n這個著色模式之所以如此命名，\n是因為它會讓某些碎形\n看起來像單細胞生物。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ algo: "xaos-0", seed: 1872601163, phase: 0.0000 });
await xaos.setFormula("mandel5");
await xaos.setJuliaPreviewSeed({ re: "0.58607974436293026302", im: "0.00011176997199701769" });
await xaos.setMaxIterations(153);
await xaos.setColoring({ out: "biomorphs" });
await xaos.setColoring({ in: "zero" });
await xaos.setJuliaMode(true);
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "-0.04105", y: "0.02435", span: 4.935000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 105062163, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaMode(true);
await xaos.setJuliaPreviewSeed({ re: "2.8236810422098707935", im: "0.05811237065355640669" });
await xaos.setView({ x: "0.005205", y: "-0.002584", span: 1.601000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 833849989, phase: 0.0000 });
await xaos.setFormula("mandel5");
await xaos.setJuliaMode(true);
await xaos.setJuliaPreviewSeed({ re: "0.76428252944698614841", im: "-0.40658080189405711885" });
await xaos.setView({ x: "0.07452", y: "-0.008817", span: 5.044000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 277244305, phase: 0.0000 });
await xaos.setFormula("newton");
await xaos.setJuliaMode(true);
await xaos.setJuliaPreviewSeed({ re: "-1.7896045256217635593", im: "0.04005360812061721953" });
await xaos.setPlane("lambda");
await xaos.setView({ x: "1.24", y: "0.13", span: 1.140000000000e+01 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1938959247, phase: 0.0000 });
await xaos.setFormula("mandel5");
await xaos.setJuliaMode(true);
await xaos.setJuliaPreviewSeed({ re: "-0.82233882390131325928", im: "0.83264474211181399984" });
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0.2343", y: "0.001337", span: 5.078000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 2005948595, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaMode(true);
await xaos.setJuliaPreviewSeed({ re: "0", im: "-2.1052631578947367066" });
await xaos.setPlane("inv-lambda-minus-one");
await xaos.setView({ x: "0.003888", y: "-0.004145", span: 1.757000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 446680187, phase: 0.0000 });
await xaos.setFormula("mandel9");
await xaos.setJuliaMode(true);
await xaos.setJuliaPreviewSeed({ re: "0.70552939851789381277", im: "-0.00148898531548975377" });
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0.0256", y: "0.05061", span: 3.175000000000e+00 });
await sleep(3.000);
await sleep(2.000);
overlay.clearScreen();
await sleep(1.000);
overlay.clearScreen();
overlay.setSubtitle({
  "en": "potential\n\nThis coloring mode looks\nvery good in true-color\nfor unzoomed images.",
  "cs": "Potential\n\nTento režim vypdá nejlépe\nv true-color režimu",
  "de": "Potential\n\nDieser Modus sieht besonders gut\nin Truecolor-Darstellung bei\nwenig vergrößerten Bildern aus.",
  "es": "potencial\n\nEste modo da buenos\nresultados en true-color\npara imagenes sin ampliar.",
  "fr": "Potentiel\n\nCette technique de colorisation\nfonctionne particulièrement\nbien sur les images\nnon zoomées.",
  "hu": "potential\n(potenciál)\n\nEz a színezési mód nagyon jól\nnéz ki true-color üzemmódban,\nha nem nagyítjuk ki a fraktált.",
  "it": "potenziale\n\nQuesto modo di colorazione rende\nmolto bene per immagini rimpicciolite\nutilizzando colori truecolor.",
  "pt": "potência\n\nEste modo de cor é\nmuito bom em imagens true-color\nnão ampliadas.",
  "ro": "potential\n\nAcest mod de colorare arata\nforte bine in true-color\npentru imagini nemarite.",
  "ru": "потенциал\n\nЭтот режим окрашивания очень\nхорошо выглядит в истинном цвете\nдля изображений без увеличения.",
  "ar": "الجهد (potential)\n\nيبدو وضع التلوين هذا\nرائعاً في وضع الألوان الحقيقية\nللصور غير المكبّرة.",
  "bn": "পটেনশিয়াল (potential)\n\nজুম না করা ছবির জন্য ট্রু-কালারে\nএই কালারিং মোডটি খুব সুন্দর দেখায়।",
  "he": "פוטנציאל\n\nמצב צביעה זה נראה טוב מאוד\nבצבע אמיתי (true-color)\nבתמונות ללא התקרבות.",
  "hi": "पोटेंशियल\n\nयह रंग मोड बिना ज़ूम की गई छवियों\nमें ट्रू-कलर के साथ बहुत अच्छा\nदिखता है।",
  "hy": "պոտենցիալ (potential)\n\nԱյս ռեժիմը շատ լավ է երևում\nիրական գույնի մեջ՝ չմոտեցված\nպատկերների համար։",
  "id": "potensial\n\nMode pewarnaan ini tampak sangat bagus\ndalam true-color pada gambar yang belum\ndiperbesar.",
  "is": "potential (mættisfall)\n\nÞessi litunaraðferð lítur mjög vel út\ní sannlit (true-color) fyrir\nútþysjaðar myndir.",
  "ja": "potential\n\nトゥルーカラー表示で\nズームしていない画像を見ると\nとても美しく映えます。",
  "ko": "potential\n\n확대하지 않은 이미지에서\n트루 컬러로 보면\n매우 멋집니다.",
  "nl": "potentiaal\n\nDeze kleurmodus ziet er erg goed uit\nin true color voor uitgezoomde beelden.",
  "pl": "potencjał\n\nTen tryb wygląda bardzo dobrze\nw true-color dla niepowiększonych\nobrazów.",
  "sk": "potenciál\n\nTento režim farbenia vyzerá veľmi\ndobre v pravých farbách (true-color)\nna nepriblížených obrazoch.",
  "sr": "потенцијал\n\nОвај режим бојења изгледа веома\nлепо у true-color режиму на\nнезумираним сликама.",
  "sv": "potential\n\nDetta färgläggningsläge ser mycket\nbra ut i äkta färg (true-color) för\nutzoomade bilder.",
  "tr": "potansiyel (potential)\n\nBu kip, yakınlaştırılmamış görüntülerde\ngerçek renk (true-color) modunda çok\ngüzel görünür.",
  "uk": "потенціал\n\nЦей режим дуже гарно виглядає\nу true-color на незбільшених\nзображеннях.",
  "vi": "thế năng (potential)\n\nChế độ tô màu này trông rất đẹp\nở chế độ màu thực (true-color)\nvới ảnh chưa phóng to.",
  "zh": "势能 (potential)\n\n在真彩色模式下，\n这种着色模式对未放大的图像\n效果非常好。",
  "zh-TW": "電位（potential）\n\n此著色模式在全彩顯示下\n觀看未放大的影像時\n效果非常出色。",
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
await xaos.setColoring({ out: "potential" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.75", y: "0", span: 2.500000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1827611901, phase: 0.0000 });
await xaos.setFormula("mandel5");
await xaos.setJuliaPreviewSeed({ re: "0.57610567620503761637", im: "-0.00036830714146752355345" });
await xaos.setAngle(57.4000);
await xaos.setJuliaMode(true);
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "-0.1414", y: "-0.00246", span: 4.176000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 109680931, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setJuliaPreviewSeed({ re: "0.48535441665931129164", im: "-0.34884112172509833922" });
await xaos.setAngle(-271.0000);
await xaos.setPlane("inv-mu-plus-quarter");
await xaos.setView({ x: "0.7794", y: "0.08007", span: 7.023000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1244298651, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "1.6807776162790698756", im: "-0.34895833333333335581" });
await xaos.setAngle(127.0000);
await xaos.setPlane("inv-lambda");
await xaos.setView({ x: "-0.5691", y: "-0.005598", span: 4.176000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 269758741, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "-0.030963345141690833085", im: "1.7180484667357005222" });
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0.01973", y: "0.02145", span: 3.436000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 992843336, phase: 0.0000 });
await xaos.setFilter("palette", true);
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "-1.546548770316740496", im: "0" });
await xaos.setAngle(90.0000);
await xaos.setPlane("inv-mu-plus-quarter");
await xaos.setView({ x: "-1.283", y: "-0.07217", span: 3.724000000000e+00 });
await sleep(2.000);
await sleep(2.000);
overlay.clearScreen();
await sleep(1.000);
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setColoring({ out: "decomp" });
await xaos.setFormula("mandel");
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.75", y: "0", span: 2.500000000000e+00 });
overlay.setSubtitle({
  "en": "color decomposition",
  "cs": "color decomposition",
  "de": "Farbzerlegung",
  "es": "descomposición del color",
  "fr": "Decomposition des couleurs",
  "hu": "color decomposition\n(szín-dekompozíció)",
  "it": "decomposizione del colore",
  "pt": "decomposição de cores",
  "ro": "descompunearea culorilor",
  "ru": "декомпозиция цвета",
  "ar": "تفكيك الألوان",
  "bn": "কালার ডিকম্পোজিশন",
  "he": "פירוק צבע",
  "hi": "रंग अपघटन",
  "hy": "գույների վերլուծություն",
  "id": "dekomposisi warna",
  "is": "litaskipting (color decomposition)",
  "ja": "color decomposition",
  "ko": "color decomposition",
  "nl": "kleurdecompositie",
  "pl": "dekompozycja kolorów",
  "sk": "farebný rozklad",
  "sr": "декомпозиција боја",
  "sv": "färguppdelning",
  "tr": "renk ayrıştırma",
  "uk": "колірний розклад",
  "vi": "phân rã màu (color decomposition)",
  "zh": "色彩分解 (color decomposition)",
  "zh-TW": "色彩分解（color decomposition）",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "In this mode, the color is calculated\nfrom the angle of the last orbit.",
  "cs": "Barva se vypočte\npodle úhlu posledního orbitu",
  "de": "Die Farbe wird aus dem Winkel\ndes letzten Orbits berechnet.",
  "es": "En este modo, el color es calculado\na partir del ángulo de la última\nórbita.",
  "fr": "la couleur est calculée à\npartir de l'angle du dernier orbite",
  "hu": "Ebben az eljárásban a pálya utolsó\npontjának argumentumából\nszámítjuk ki az aktuális színt.",
  "it": "In questo modalità, il colore\nè calcolato a partire dall'angolo\ndell'ultima orbita.",
  "pt": "Neste modo, a cor é calculada\npelo ângulo da última órbita.",
  "ro": "In acest mod, culorile se calculeaza\npornind de la unghiul ultimei orbite.",
  "ru": "В этом режиме цвет рассчитывается\nпо углу последней орбиты.",
  "ar": "في هذا الوضع، يُحسب اللون\nمن زاوية آخر مدار.",
  "bn": "এই মোডে শেষ কক্ষপথের কোণ থেকে\nরঙ হিসাব করা হয়।",
  "he": "במצב זה הצבע מחושב\nמהזווית של המסלול האחרון.",
  "hi": "इस मोड में रंग की गणना अंतिम\nकक्षा के कोण से की जाती है।",
  "hy": "Այս ռեժիմում գույնը հաշվվում է\nվերջին ուղեծրի անկյունից։",
  "id": "Pada mode ini, warna dihitung dari sudut\norbit terakhir.",
  "is": "Í þessum ham er liturinn reiknaður\núr horni síðustu brautar.",
  "ja": "このモードでは、最後の軌道の\n偏角から色を計算します。",
  "ko": "이 모드에서는 마지막 궤도의\n각도로부터 색을 계산합니다.",
  "nl": "In deze modus wordt de kleur berekend\nuit de hoek van de laatste baanwaarde.",
  "pl": "W tym trybie kolor oblicza się\nna podstawie kąta ostatniej orbity.",
  "sk": "V tomto režime sa farba počíta\nz uhla poslednej orbity.",
  "sr": "У овом режиму боја се израчунава\nиз угла последње орбите.",
  "sv": "I detta läge beräknas färgen utifrån\nvinkeln hos den sista banpunkten.",
  "tr": "Bu kipte renk, son yörüngenin\naçısından hesaplanır.",
  "uk": "У цьому режимі колір обчислюється\nза кутом останньої орбіти.",
  "vi": "Ở chế độ này, màu sắc được tính\ntừ góc của quỹ đạo cuối.",
  "zh": "在此模式下，颜色根据\n最后一次轨道的角度计算。",
  "zh-TW": "在這個模式中，顏色是根據\n最後軌道位置的角度來計算的。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ cycleEnabled: true });
await xaos.setPalette({ cycleSpeed: -30.0000 });
await xaos.setFilter("rotate", true);
await xaos.setAutoRotate(true);
await sleep(8.000);
overlay.clearScreen();
await xaos.setPalette({ cycleEnabled: false });
await xaos.setFilter("palette", false);
await xaos.setAutoRotate(false);
overlay.setSubtitle({
  "en": "It is similar to\nbinary decomposition but\ninterpolates colors smoothly.",
  "cs": "Je podobná binární\ndekompozici ale barva přechází\nplynule",
  "de": "Die Farbzerlegung ähnelt der binären\nZerlegung, aber interpoliert die\nFarben gleichmäßig.",
  "es": "Es similar a la\ndescomposición binaria pero\ninterpola los colores más\nsuavemente.",
  "fr": "C'est proche de la \ndecomposition binaire mais\nles couleurs sont plus adoucies",
  "hu": "A módszer hasonlít a bináris\ndekompozícióhoz, csak itt folytonos\na színátmenet.",
  "it": "È simile alla scomposizione\nbinaria, ma in questo caso i colori\nsono interpolati in maniera equilibrata.",
  "pt": "Ele é similar à\ndecomposição binária mas\ninterpola cores suavemente.",
  "ro": "Este asemanator cu descompunearea\nbinara dar interpoleaza culorile\nmai neted.",
  "ru": "Это похоже на двоичное\nразложение, но интерполирует\nцвета плавно.",
  "ar": "يشبه التفكيك الثنائي\nلكنه يدرّج الألوان بنعومة.",
  "bn": "এটি বাইনারি ডিকম্পোজিশনের মতোই,\nতবে রঙগুলো মসৃণভাবে মেশায়।",
  "he": "הוא דומה לפירוק בינארי\nאך מבצע מעבר צבעים חלק.",
  "hi": "यह बाइनरी अपघटन जैसा है परंतु\nरंगों को सहज रूप से मिलाता है।",
  "hy": "Այն նման է երկուական վերլուծությանը,\nբայց գույները սահուն միջարկում է։",
  "id": "Mirip dengan dekomposisi biner, tetapi\nmenginterpolasi warna secara halus.",
  "is": "Hann líkist tvíundarskiptingu en\nbrúar litina mjúklega.",
  "ja": "binary decomposition に似ていますが、\n色を滑らかに補間します。",
  "ko": "binary decomposition과 비슷하지만\n색을 매끄럽게 보간합니다.",
  "nl": "Dit lijkt op binaire decompositie,\nmaar interpoleert kleuren vloeiender.",
  "pl": "Działa podobnie do dekompozycji\nbinarnej, ale płynnie interpoluje\nkolory.",
  "sk": "Je podobný binárnemu rozkladu,\nno farby interpoluje plynulo.",
  "sr": "Сличан је бинарној декомпозицији,\nали глатко интерполира боје.",
  "sv": "Det liknar binär uppdelning men\ninterpolerar färgerna mjukt.",
  "tr": "İkili ayrıştırmaya benzer ama renkleri\nyumuşak biçimde ara değerler.",
  "uk": "Він схожий на двійковий розклад,\nале плавно інтерполює кольори.",
  "vi": "Nó tương tự phân rã nhị phân nhưng\nnội suy màu sắc mượt mà hơn.",
  "zh": "它与二进制分解类似，\n但颜色过渡更加平滑。",
  "zh-TW": "它類似於二元分解，\n但會平滑地內插顏色。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
await xaos.setFilter("rotate", false);
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("newton");
await xaos.setFastJulia(false);
await xaos.setPalette({ cycleEnabled: false });
await xaos.setPeriodicity(true);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(170);
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
await xaos.setView({ x: "0", y: "0", span: 2.500000000000e+00 });
overlay.display();
overlay.setSubtitle({
  "en": "For the Newton type, it can be used\nto color the set based on which root\nis found, rather than the number of\niterations.",
  "cs": "V Newtonově fraktálu\nobarvuje bod podle kořenu, ke\nkterému se přibližuje a ne podle\npočtu iterací",
  "de": "Im Newton-Fraktal kann sie benutzt\nwerden, um eine Einfärbung aufgrund\nder angenäherten Wurzel zu erzielen.",
  "es": "Para el tipo Newton, puede\nser usado para pintar el conjunto\nbasandose en que raíz es encontrada,\nen vez de en el número de iteraciones.",
  "fr": "A utiliser plus\nparticulièrement avec la\nfractale de Newton",
  "hu": "A Newton-féle fraktál esetében\nezzel a színezéssel megállapítható,\nhogy a sorozat melyik\ngyökhöz konvergál.",
  "it": "Nei frattali di tipo Newton\npuò essere usato per colorare l'insieme\nrelativo alla radice trovata, piuttosto\nche al numero di iterazioni.",
  "pt": "Para o fractal de Newton, pode ser usado\npara colorir o conjunto baseado na raiz\nencontrada, ao invés do número de\niterações.",
  "ro": "Pentru tipul Newton, se poate folosi\npentru colorarea multimii bazandu-se\npe radacina conoscuta, mai degraba decat pe\nnumarul de iteratii.",
  "ru": "Для типа Ньютона это можно\nиспользовать для раскраски\nмножества, основанного на том,\nкакой корень найден, а не на\nколичестве итераций.",
  "ar": "بالنسبة لنوع Newton، يمكن استخدامه\nلتلوين المجموعة حسب الجذر المكتشف\nبدلاً من عدد التكرارات.",
  "bn": "Newton ধরনের জন্য এটি পুনরাবৃত্তির\nসংখ্যার বদলে কোন মূল পাওয়া গেছে\nতা অনুযায়ী রঙ করতে ব্যবহৃত হয়।",
  "he": "עבור סוג ניוטון, ניתן להשתמש בו\nלצביעת הקבוצה לפי השורש שנמצא,\nולא לפי מספר האיטרציות.",
  "hi": "न्यूटन प्रकार में इससे सेट को\nपुनरावृत्ति संख्या की बजाय पाए गए\nमूल के आधार पर रंगा जा सकता है।",
  "hy": "Newton տեսակի համար այն թույլ է տալիս\nգունավորել ըստ գտնված արմատի՝\nիտերացիաների թվի փոխարեն։",
  "id": "Untuk tipe Newton, mode ini dapat\nmewarnai himpunan berdasarkan akar yang\nditemukan, bukan jumlah iterasi.",
  "is": "Fyrir Newton-tegundina má nota hann\ntil að lita mengið eftir því hvaða\nrót finnst, frekar en fjölda ítrana.",
  "ja": "ニュートン型では、反復回数ではなく\nどの解が見つかったかに基づいて\n集合を色分けするために使えます。",
  "ko": "뉴턴 유형에서는 반복 횟수가 아니라\n어떤 근을 찾았는지에 따라\n집합을 색칠하는 데 쓸 수 있습니다.",
  "nl": "Bij het Newton-type kleurt deze modus\nvolgens welke wortel gevonden is,\nin plaats van het aantal iteraties.",
  "pl": "Dla typu Newton pozwala kolorować\nzbiór według znalezionego pierwiastka,\nzamiast liczby iteracji.",
  "sk": "Pri Newtonovom type sa dá použiť\nna farbenie podľa nájdeného koreňa,\nnie podľa počtu iterácií.",
  "sr": "Код Њутновог типа може се користити\nза бојење скупа према пронађеном\nкорену, а не према броју итерација.",
  "sv": "För Newtontypen kan det användas för\natt färglägga mängden utifrån vilken\nrot som hittas, snarare än antalet\niterationer.",
  "tr": "Newton türünde, iterasyon sayısı yerine\nhangi kökün bulunduğuna göre kümeyi\nrenklendirmek için kullanılabilir.",
  "uk": "Для типу Ньютона ним можна фарбувати\nмножину за знайденим коренем, а не\nза кількістю ітерацій.",
  "vi": "Với loại Newton, có thể dùng nó để\ntô màu dựa trên nghiệm tìm được,\nthay vì số lần lặp.",
  "zh": "对于 Newton 类型，它可以根据\n找到的是哪个根来着色，\n而不是根据迭代次数。",
  "zh-TW": "對於牛頓類型碎形，\n它能依據收斂到哪一個根來著色，\n而不是依據迭代次數。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
await xaos.setPalette({ algo: "xaos-0", seed: 2076935928, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setPalette({ cycleEnabled: false });
await xaos.setMaxIterations(222);
await xaos.setView({ x: "0.000736974", y: "-0.498205", span: 2.338980000000e-02 });
overlay.display();
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 95361573, phase: 0.0000 });
await xaos.setFormula("mandel");
await xaos.setMaxIterations(481);
await xaos.setColoring({ in: "zmag" });
await xaos.setView({ x: "0.3412215406", y: "-0.04775941323", span: 2.360577158000e-06 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 2020659804, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "1.1447857761691383914", im: "-7.1800986429855469155E-07" });
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0.04009", y: "0.1683", span: 4.207000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1138140310, phase: 0.0000 });
await xaos.setFormula("mandel3");
await xaos.setJuliaPreviewSeed({ re: "0.46366279069767444838", im: "-0.03750000000000000241" });
await xaos.setJuliaMode(true);
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0.3126", y: "0.1833", span: 5.519000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "1.0200197307798127969", im: "-0.02189586455981775694" });
await xaos.setPlane("lambda");
await xaos.setView({ x: "0.8766", y: "-0.1051", span: 3.265000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1374519064, phase: 0.0000 });
await xaos.setFormula("mandel5");
await xaos.setJuliaPreviewSeed({ re: "0.72055268011327479071", im: "0.20317223111390699016" });
await xaos.setJuliaMode(true);
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0.2435", y: "0.1847", span: 7.324000000000e+00 });
await sleep(3.000);
await sleep(2.000);
overlay.clearScreen();
await sleep(1.000);
overlay.clearScreen();
overlay.setSubtitle({
  "en": "smooth\n\nSmooth coloring mode tries to remove\nstripes caused by iterations and\nmake smooth gradations.",
  "cs": "smooth\n\nTento režim se pokouší\nvytvořit plynulé přechody\na zarovnat skoky způsobené\nzměnou počtu iterací",
  "de": "Farbverlauf\n\nDer Farbverlaufsmodus versucht die\ndurch die Iterationen verursachten\nStreifen aufzulösen und glatte\nFarbübergänge zu schaffen.",
  "es": "smooth\n\nEl modo Smooth pretende quitar las \nlíneas causadas por iteraciones y\nhacer grados más suaves.",
  "fr": "Adoucir\n\nCe mode enlève les bandes de couleur\net les remplace par des transitions\nen douceur.",
  "hu": "smooth\n(sima)\n\nEz az eljárás megpróbálja eltávolítani\naz iterációk által okozott sávos\nszínezést folytonos színátmenetek\nalkalmazásával.",
  "it": "uniforme\n\nIl modo di colorazione uniforme cerca\ndi eliminare le righe prodotte dalle\niterazioni creando sfumature uniformi.",
  "pt": "suavização\n\nO modo de suavização de cores remove\nas listras causadas pelas iterações e\nfaz gradações suaves.",
  "ro": "neted\n\nModul de colorare neteda incearca\nsa elimine dungile cauzate de iteratii\nsi sa faca gradatii netede.",
  "ru": "плавный\n\nРежим плавного окрашивания пытается\nудалить полосы, вызванные итерациями,\nи сделать плавные градации.",
  "ar": "الناعم (smooth)\n\nيحاول وضع التلوين الناعم إزالة\nالخطوط الناتجة عن التكرارات\nوصنع تدرّجات ناعمة.",
  "bn": "স্মুথ (smooth)\n\nস্মুথ কালারিং মোড পুনরাবৃত্তির ডোরা\nসরিয়ে মসৃণ রঙের ঢাল তৈরির\nচেষ্টা করে।",
  "he": "smooth\n\nמצב הצביעה החלק מנסה להעלים\nפסים הנוצרים מאיטרציות\nוליצור מעברי צבע חלקים.",
  "hi": "smooth\n\nस्मूद रंग मोड पुनरावृत्तियों से\nबनी धारियों को हटाकर सहज रंग\nप्रवणता बनाने का प्रयास करता है।",
  "hy": "smooth (սահուն)\n\nSmooth ռեժիմը փորձում է վերացնել\nիտերացիաների շերտերը և ստեղծել\nսահուն գունային անցումներ։",
  "id": "smooth (halus)\n\nMode pewarnaan halus menghapus garis\nakibat iterasi dan menghasilkan gradasi\nwarna yang lembut.",
  "is": "smooth (mjúk)\n\nMjúk litun reynir að fjarlægja rendur\nvegna ítrana og búa til mjúk\nlitaskil.",
  "ja": "smooth\n\n反復によって生じる縞模様をなくし、\n滑らかなグラデーションを作る\nモードです。",
  "ko": "smooth\n\n반복으로 생기는 줄무늬를 없애고\n매끄러운 그러데이션을 만듭니다.",
  "nl": "smooth (vloeiend)\n\nDe vloeiende kleurmodus probeert strepen\ndoor iteraties te verwijderen en maakt\nzachte kleurovergangen.",
  "pl": "smooth\n\nTryb gładkiego kolorowania usuwa\npasy wywołane iteracjami i tworzy\npłynne przejścia.",
  "sk": "smooth (hladké)\n\nHladké farbenie sa snaží odstrániť\npruhy spôsobené iteráciami a vytvoriť\nplynulé prechody.",
  "sr": "smooth (глатко)\n\nГлатки режим покушава да уклони\nпруге настале итерацијама и направи\nглатке прелазе.",
  "sv": "smooth (mjuk)\n\nMjukt färgläggningsläge försöker ta\nbort ränder orsakade av iterationer\noch ge mjuka övergångar.",
  "tr": "smooth\n\nYumuşak renklendirme kipi, iterasyon\nkaynaklı şeritleri giderip yumuşak\nrenk geçişleri oluşturmaya çalışır.",
  "uk": "smooth\n\nРежим плавного розфарбування усуває\nсмуги від ітерацій і створює\nплавні переходи.",
  "vi": "làm mượt (smooth)\n\nChế độ này cố loại bỏ các dải sọc\ndo phép lặp và tạo dải màu chuyển mượt.",
  "zh": "平滑 (smooth)\n\n平滑着色模式试图消除\n由迭代引起的条纹，\n形成平滑的渐变。",
  "zh-TW": "平滑（smooth）\n\n平滑著色模式會嘗試消除\n因迭代產生的條紋，\n做出平滑的漸層效果。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "It does not work for the Newton set\nand magnet formulae since they have\nfinite attractors.",
  "cs": "Nefunguje na fraktálech\nNewton a Magnet",
  "de": "Er funktioniert nicht bei den Fraktalen\n\"Newton\" und \"Magnet\", weil diese\nendliche Attraktoren besitzen.",
  "es": "No funciona en el Newton y\nMagnet ya que tienen atractores finitos.",
  "fr": "Cela ne fonctionne pas avec Newton\net Magnet à cause de leurs attracteurs\nfinis",
  "hu": "A Newton-halmazra nem működik,\nés a Mágnes fraktálra sem, mivel\nezeknek ún. véges attraktoruk van.",
  "it": "Non può essere applicato all'insieme\ndi Newton e alle formule magnet,\ndato che possiedono attrattori finiti.",
  "pt": "Ele não funciona no conjunto de Newton\ne na fórmula magnet porque eles têm\natratores finitos.",
  "ro": "Nu functioneaza pentru multimea\nNewton si nici pentru formule magnet din\ncauza ca acestea au atractori finiti.",
  "ru": "Это не работает для формул Ньютона\nи магнитов, поскольку они имеют\nконечные аттракторы.",
  "ar": "لا يعمل مع مجموعتي Newton\nو Magnet لأن لهما\nجواذب محدودة.",
  "bn": "এটি Newton সেট ও magnet সূত্রে\nকাজ করে না, কারণ এগুলোর সসীম\nঅ্যাট্রাক্টর আছে।",
  "he": "הוא אינו עובד עבור קבוצת ניוטון\nונוסחאות מגנט, משום שיש להן\nמושכים סופיים.",
  "hi": "यह न्यूटन सेट और मैग्नेट सूत्रों के\nलिए काम नहीं करता क्योंकि उनके\nपरिमित आकर्षण बिंदु होते हैं।",
  "hy": "Այն չի աշխատում Newton և magnet\nբանաձևերի համար, քանի որ դրանք\nունեն վերջավոր ձգիչներ։",
  "id": "Mode ini tidak bekerja untuk himpunan\nNewton dan rumus Magnet karena keduanya\nmemiliki penarik terbatas.",
  "is": "Hún virkar ekki fyrir Newton-mengið\nog magnet-formúlur því þær hafa\nendanlega aðdráttarpunkta.",
  "ja": "ニュートン集合やマグネットの式は\n有限のアトラクターを持つため、\nこのモードは機能しません。",
  "ko": "뉴턴 집합과 마그넷 공식은\n유한한 끌개를 가지므로\n작동하지 않습니다.",
  "nl": "Dit werkt niet voor de Newton- en\nMagnet-formules, omdat die eindige\naantrekkers hebben.",
  "pl": "Nie działa dla zbioru Newtona\ni wzorów Magnet, ponieważ mają one\nskończone atraktory.",
  "sk": "Nefunguje pre Newtonovu množinu\na vzorce Magnet, pretože majú\nkonečné atraktory.",
  "sr": "Не ради за Њутнов скуп и формуле\nMagnet јер они имају коначне\nатракторе.",
  "sv": "Det fungerar inte för Newtonmängden\noch magnetformler eftersom de har\nändliga attraktorer.",
  "tr": "Sonlu çekicilere sahip oldukları için\nNewton kümesi ve magnet formüllerinde\nçalışmaz.",
  "uk": "Він не працює для множини Ньютона\nі формул Magnet, бо вони мають\nскінченні атрактори.",
  "vi": "Nó không hoạt động với tập Newton\nvà công thức magnet vì chúng có\ncác điểm hút hữu hạn.",
  "zh": "它不适用于 Newton 集和\nmagnet 公式，因为它们\n具有有限吸引子。",
  "zh-TW": "它不適用於牛頓集合與磁鐵公式，\n因為它們具有有限吸引子。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "And it only works for true color and\nhigh color display modes. So if you\nhave 8bpp, you will need to enable\nthe true color filter.",
  "cs": "Funguje také\npouze v true-coloru proto\nsi zapněte truecolor filtr\npokud jej nemáte",
  "de": "Er benötigt außerdem einen Truecolor-,\nHi-Color- oder Real-Color-Modus.\nBei 8bpp-Darstellung muss dazu der\nTruecolor-Filter eingeschaltet werden.",
  "es": "Y sólo funciona para true-color y\ndisplays de muchos colores. Luego, si tienes\n8bpp, necesitarás habilitar el filtro\ntrue color.",
  "fr": "vous devrez l'utiliser avec les modes\nécran supérieurs à 256 couleurs\nou activer le filtre de simulation\n24 bit",
  "hu": "Emellett csak true-color üzemmódban\nhasználható nagyobb színmélységeknél.\nTehát 8 bites színmélység használatánál\nbe kell kapcsolni a true-color szűrőt.",
  "it": "Funziona solo con modi di\nvisualizzazione truecolor e highcolor.\nIn presenza di 8bpp, quindi, bisogna\nabilitare il filtro truecolor.",
  "pt": "E ele só funciona nos modos true color e\nhigh color. Então se você\ntem 8bpp, precisará habilitar\no filtro true color.",
  "ro": "Functioneaza numai pentru true color\nsi modurile high color ale monitorului.\nAsa ca daca ai 8bpp, va trebui sa\nsetezi filtrul true color.",
  "ru": "И это работает только для режимов отображения\nистинного и высококачественного цвета.\nТак что, если у вас 8bpp, то вам нужно\nвключить фильтр истинного цвета.",
  "ar": "كما يعمل فقط في وضعي الألوان الحقيقية\nوالعالية. لذا مع عرض 8bpp\nستحتاج لتفعيل مرشّح الألوان الحقيقية.",
  "bn": "আর এটি শুধু ট্রু-কালার ও হাই-কালার\nডিসপ্লে মোডে কাজ করে। তাই 8bpp-এ\nট্রু-কালার ফিল্টার চালু করতে হবে।",
  "he": "הוא עובד רק במצבי תצוגה של צבע\nאמיתי וצבע גבוה. אם יש לכם 8bpp,\nתצטרכו להפעיל את מסנן\nהצבע האמיתי.",
  "hi": "यह केवल ट्रू-कलर और हाई-कलर डिस्प्ले\nमोड में चलता है। इसलिए 8bpp पर आपको\nट्रू-कलर फ़िल्टर चालू करना होगा।",
  "hy": "Աշխատում է միայն իրական և բարձր\nգունավորության ռեժիմներում։ 8bpp-ի\nդեպքում միացրեք true color ֆիլտրը։",
  "id": "Juga hanya bekerja pada mode tampilan\ntrue color dan high color. Pada 8bpp,\naktifkan filter true color.",
  "is": "Og hún virkar aðeins í sannlit og\nhálit. Ef þú ert með 8bpp þarftu að\nvirkja sannlitssíuna.",
  "ja": "また、トゥルーカラーおよび\nハイカラー表示でのみ動作します。\n8bppの場合はトゥルーカラー\nフィルタを有効にしてください。",
  "ko": "또한 트루 컬러와 하이 컬러\n화면 모드에서만 작동합니다.\n8bpp 환경에서는 트루 컬러 필터를\n켜야 합니다.",
  "nl": "Het werkt alleen bij true color en high\ncolor. Bij 8bpp moet je daarom het\ntrue-color-filter inschakelen.",
  "pl": "Działa tylko w trybach true color\ni high color. Przy 8bpp musisz więc\nwłączyć filtr true color.",
  "sk": "Funguje tiež len v režimoch\ntrue-color a high-color. Pri 8bpp\npreto musíte zapnúť filter\npravých farieb (true-color).",
  "sr": "Такође ради само у режимима приказа\ntrue-color и high-color. На 8bpp зато\nморате укључити true-color филтер.",
  "sv": "Och det fungerar bara i true color-\noch high color-visningslägen. Om du\nhar 8bpp måste du aktivera\ntrue color-filtret.",
  "tr": "Ayrıca yalnızca gerçek renk ve yüksek\nrenk kiplerinde çalışır. 8bpp kullanıyorsanız\ngerçek renk filtresini etkinleştirmeniz\ngerekir.",
  "uk": "І працює лише в режимах true color\nта high color. Для 8bpp потрібно\nувімкнути фільтр true color.",
  "vi": "Nó chỉ chạy ở chế độ hiển thị màu thực\nvà màu cao. Nếu dùng 8bpp, bạn cần\nbật bộ lọc màu thực (true color).",
  "zh": "而且它只适用于真彩色和高彩色。\n如果使用 8bpp 显示，\n你需要启用真彩色滤镜。",
  "zh-TW": "且它僅適用於全彩與高彩顯示模式。\n如果您使用 8 位元色深（8bpp），\n則需要啟用全彩濾鏡。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("mandel");
await xaos.setColoring({ out: "smooth" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.75", y: "0", span: 2.500000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1506744519, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setJuliaPreviewSeed({ re: "0.49022288223055247598", im: "-0.39052593130985661457" });
await xaos.setAngle(-270.0000);
await xaos.setMaxIterations(329);
await xaos.setPlane("inv-mu-plus-quarter");
await xaos.setView({ x: "0.8575", y: "-0.2268", span: 9.693000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setJuliaPreviewSeed({ re: "0.37936046511627909421", im: "-0.22500000000000001444" });
await xaos.setAngle(-270.0000);
await xaos.setMaxIterations(170);
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "-1.65", y: "-0.298", span: 1.030000000000e+01 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 523392987, phase: 0.0000 });
await xaos.setFormula("mandel4");
await xaos.setJuliaPreviewSeed({ re: "-0.81140988372093028472", im: "-0.10000000000000000642" });
await xaos.setMaxIterations(170);
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.65025", y: "-0.050542", span: 1.821600000000e-01 });
await sleep(2.000);
await sleep(2.000);
overlay.clearScreen();
overlay.setSubtitle({
  "en": "smooth log\n\nSmooth log is basically the same as smooth,\nbut takes the logarithm of the interpolated\nitervalue, so the coloring gets much\nquieter in chaotic places.",
  "de": "Farbverlauf logarithmisch\n\nDer logarithmische Farbverlauf ist grundsätzlich\ngleich wie der normale Farbverlauf, es wird einfach\nder Logarithmus der interpolierten Iterationen\nzur Bestimmung des Farbwertes verwendet.\n\nDadurch wird das Bild in chaotischen\nBereichen viel ruhiger.",
  "ar": "اللوغاريتمي الناعم (smooth log)\n\nيشبه الوضع الناعم، لكنه يأخذ\nلوغاريتم قيمة التكرار المُدرَّجة،\nفيصبح التلوين أهدأ في\nالمناطق الفوضوية.",
  "bn": "স্মুথ লগ (smooth log)\n\nস্মুথ লগ মূলত স্মুথের মতোই,\nতবে ইন্টারপোলেটেড মানের লগারিদম নেয়,\nফলে বিশৃঙ্খল জায়গায় রঙ শান্ত থাকে।",
  "cs": "smooth log\n\nRežim smooth log je v zásadě stejný\njako smooth, ale bere logaritmus\ninterpolované hodnoty iterací, takže\nvybarvení je v chaotických místech\nmnohem klidnější.",
  "es": "smooth log\n\nSmooth log es básicamente igual que\nsmooth, pero toma el logaritmo del\nvalor de iteración interpolado, por\nlo que el coloreado resulta mucho más\ntranquilo en zonas caóticas.",
  "fr": "smooth log\n\nSmooth log fonctionne comme smooth,\nmais prend le logarithme de la valeur\nd'itération interpolée, rendant les\ncouleurs bien plus calmes dans les\nzones chaotiques.",
  "he": "smooth log\n\nזהה בעיקרו ל-smooth, אך לוקח\nאת הלוגריתם של ערך האיטרציה\nהמחושב, כך שהצביעה רגועה\nהרבה יותר באזורים כאוטיים.",
  "hi": "smooth log\n\nयह मूलतः smooth जैसा है, पर यह\nइंटरपोलेटेड पुनरावृत्ति मान का लॉग\nलेता है, जिससे अराजक क्षेत्रों में\nरंग बहुत शांत दिखते हैं।",
  "hu": "smooth log\n(logaritmikus simítás)\n\nA smooth log lényegében ugyanaz,\nmint a smooth, de az interpolált\niterációs érték logaritmusát veszi,\nígy kaotikus részeken sokkal\nnyugodtabb a színezés.",
  "hy": "smooth log\n\nSmooth log-ը նման է smooth-ին, բայց\nվերցնում է միջարկված արժեքի լոգարիթմը,\nորպեսզի քաոսային տեղերում գունավորումը\nլինի ավելի հանգիստ։",
  "id": "smooth log\n\nPada dasarnya sama seperti smooth,\ntetapi mengambil logaritma nilai iterasi\ninterpolasi sehingga area kacau tampak\nlebih tenang.",
  "is": "smooth log\n\nSmooth log er í grunninn eins og smooth,\nen tekur logaritma af brúuðu ítrunargildi\nsvo litunin verður mun rólegri á\nóreiðusvæðum.",
  "it": "uniforme log\n\nUniforme log è sostanzialmente uguale\na uniforme, ma calcola il logaritmo\ndel valore di iterazione interpolato,\nrendendo la colorazione molto più\ntranquilla nelle zone caotiche.",
  "ja": "smooth log\n\n基本的に smooth と同じですが、\n補間された反復値の対数を取るため、\nカオスな領域での着色が\nずっと落ち着きます。",
  "ko": "smooth log\n\n기본적으로 smooth와 같지만,\n보간된 반복 값에 로그를 취하므로\n혼돈스러운 영역의 색이\n훨씬 차분해집니다.",
  "nl": "smooth log\n\nSmooth log is vrijwel gelijk aan smooth,\nmaar neemt de logaritme van de waarde,\nzodat chaotische delen rustiger kleuren.",
  "pl": "smooth log\n\nSmooth log działa niemal jak smooth,\nale bierze logarytm interpolowanej\nwartości iteracji, więc kolorowanie\njest spokojniejsze w chaotycznych\nmiejscach.",
  "pt": "suavização log\n\nA suavização log é basicamente igual\nà suavização, mas usa o logaritmo do\nvalor de iteração interpolado, deixando\na coloração muito mais calma em\náreas caóticas.",
  "ro": "neted log\n\nModul neted log este în esență la fel\nca neted, dar aplică logaritmul asupra\nvalorii interpolate a iterației, astfel\nîncât colorarea devine mult mai calmă\nîn zonele haotice.",
  "ru": "плавный лог\n\nПлавный лог по сути то же самое,\nчто и плавный режим, но берёт логарифм\nинтерполированного значения итерации,\nпоэтому окрашивание становится гораздо\nспокойнее в хаотичных местах.",
  "sk": "smooth log\n\nSmooth log je v podstate to isté ako\nsmooth, no berie logaritmus interpolovanej\nhodnoty iterácií, takže farbenie je\nv chaotických oblastiach pokojnejšie.",
  "sr": "smooth log\n\nSmooth log је у основи исто као\nsmooth, али узима логаритам\nинтерполиране вредности, па је бојење\nмирније у хаотичним деловима.",
  "sv": "smooth log (mjuk log)\n\nSmooth log är i princip samma som\nsmooth, men tar logaritmen av det\ninterpolerade iterationsvärdet så att\nfärgerna blir lugnare i kaotiska delar.",
  "tr": "smooth log\n\nSmooth log temelde smooth gibidir,\nama ara değerlenmiş iterasyonun\nlogaritmasını alır; böylece kaotik\nbölgelerde renkler daha sakin olur.",
  "uk": "smooth log\n\nSmooth log майже такий самий, як smooth,\nале бере логарифм інтерпольованого\nзначення ітерацій, тому в хаотичних\nмісцях кольори значно спокійніші.",
  "vi": "smooth log\n\nVề cơ bản giống smooth, nhưng lấy\nlogarit của giá trị lặp nội suy,\nnên màu sắc dịu mắt hơn ở vùng hỗn loạn.",
  "zh": "平滑对数 (smooth log)\n\n基本与 smooth 相同，但对插值\n后的迭代值取对数，因此在混沌\n区域的着色会柔和得多。",
  "zh-TW": "對數平滑（smooth log）\n\n基本原理與平滑模式相同，\n但會對內插後的迭代值取對數，\n使混沌區域的著色更為柔和。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "Thus more\ndetails are visible.\nAlso the images look finer.",
  "de": "Es werden mehr Details sichtbar\nund die Bilder wirken filigraner.",
  "ar": "وبذلك تظهر تفاصيل أكثر\nوتبدو الصور أكثر دقة.",
  "bn": "তাই আরও সূক্ষ্ম বিবরণ দেখা যায়।\nছবিগুলোও আরও সুন্দর লাগে।",
  "cs": "Díky tomu je vidět\nvíce detailů.\nObrázky také působí jemněji.",
  "es": "Así son visibles\nmás detalles.\nAdemás las imágenes se ven más finas.",
  "fr": "Ainsi, plus de détails\nsont visibles.\nLes images paraissent aussi plus fines.",
  "he": "כך נראים יותר פרטים.\nוגם התמונות נראות\nמעודנות יותר.",
  "hi": "इस प्रकार अधिक विवरण दिखते हैं।\nछवियाँ भी अधिक बारीक\nलगती हैं।",
  "hu": "Így több részlet\nválik láthatóvá.\nA képek is finomabbak lesznek.",
  "hy": "Այդպես ավելի շատ մանրամասներ են\nերևում, և պատկերներն ավելի\nնուրբ են։",
  "id": "Dengan demikian lebih banyak detail\nterlihat dan gambar tampak lebih halus.",
  "is": "Þannig sjást fleiri smáatriði.\nMyndirnar líta líka fínni út.",
  "it": "Così sono visibili\npiù dettagli.\nAnche le immagini sembrano più fini.",
  "ja": "そのため、より多くの細部が見え、\n画像も繊細になります。",
  "ko": "덕분에 더 많은 세부 모습이 보이고,\n이미지 역시 한층 섬세해집니다.",
  "nl": "Zo zijn er meer details zichtbaar\nen ogen de beelden verfijnder.",
  "pl": "Dzięki temu widać więcej\nszczegółów, a obrazy wyglądają\nstaranniej.",
  "pt": "Assim mais detalhes\nficam visíveis.\nAs imagens também parecem mais finas.",
  "ro": "Astfel sunt vizibile\nmai multe detalii.\nDe asemenea, imaginile arată mai fin.",
  "ru": "Таким образом, видно\nбольше деталей.\nИзображения также выглядят тоньше.",
  "sk": "Vďaka tomu je vidno viac detailov.\nObrazy tiež vyzerajú jemnejšie.",
  "sr": "Тако је видљиво више детаља.\nСлике такође изгледају финије.",
  "sv": "Därmed syns fler detaljer.\nBilderna ser också finare ut.",
  "tr": "Böylece daha fazla ayrıntı görünür.\nGörüntüler de daha ince ve zarif durur.",
  "uk": "Тому видно більше деталей,\nа зображення виглядають\nвитонченіше.",
  "vi": "Nhờ đó thấy rõ nhiều chi tiết hơn.\nHình ảnh cũng tinh tế hơn.",
  "zh": "这样就能看到更多细节，\n图像也显得更加细腻。",
  "zh-TW": "因此能看見更多細節，\n影像也會顯得更細緻。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "It has the same restrictions as\nsmooth (no newton, no magnet and only works for true color).",
  "de": "Dabei gelten dieselben Einschränkungen wie beim\nnormalen Farbverlauf (Funktioniert nicht bei newton und magnet\nund benötigt Truecolor).",
  "ar": "له نفس قيود الوضع الناعم\n(لا يعمل مع Newton أو Magnet\nوفقط للألوان الحقيقية).",
  "bn": "এর সীমাবদ্ধতা স্মুথের মতোই\n(Newton নয়, magnet নয় এবং\nশুধু ট্রু-কালারে কাজ করে)।",
  "cs": "Má stejná omezení jako režim smooth\n(nefunguje pro Newton a Magnet\na vyžaduje true-color).",
  "es": "Tiene las mismas restricciones que\nsmooth (no funciona con Newton ni\nmagnet y solo funciona en true color).",
  "fr": "Il a les mêmes restrictions que smooth\n(pas de Newton, pas de Magnet, et\nuniquement en vraies couleurs).",
  "he": "יש לו אותן מגבלות כמו\nל-smooth (לא ניוטון, לא מגנט\nורק בצבע אמיתי).",
  "hi": "इसकी सीमाएँ भी smooth जैसी हैं\n(न्यूटन और मैग्नेट नहीं, और केवल\nट्रू-कलर के लिए)।",
  "hu": "Ugyanazok a korlátozásai, mint\na smooth módnak (nem működik Newton\nés Magnet fraktálon, és csak\ntrue-color módban használható).",
  "hy": "Այն ունի նույն սահմանափակումները,\nինչ smooth-ը (ոչ Newton, ոչ magnet,\nմիայն true color)։",
  "id": "Pembatasannya sama seperti smooth\n(tidak untuk Newton/Magnet, dan hanya\nuntuk true color).",
  "is": "Hann hefur sömu takmarkanir og smooth\n(ekkert Newton, ekkert magnet og virkar\naðeins í sannlit).",
  "it": "Ha le stesse limitazioni del modo\nuniforme (no Newton, no magnet e\nfunziona solo in truecolor).",
  "ja": "smooth と同じ制限があります\n（ニュートン、マグネット不可、\nトゥルーカラーのみ）。",
  "ko": "smooth와 같은 제한이 있습니다\n(뉴턴 불가, 마그넷 불가,\n트루 컬러 전용).",
  "nl": "Er gelden dezelfde beperkingen als voor\nsmooth (geen Newton of Magnet, alleen\ntrue color).",
  "pl": "Ma te same ograniczenia co smooth\n(bez Newtona i Magnet, tylko true color).",
  "pt": "Tem as mesmas restrições da suavização\n(não funciona em Newton nem em magnet,\ne só funciona em true color).",
  "ro": "Are aceleași restricții ca modul neted\n(nu merge pentru Newton sau magnet și\nfuncționează doar în true color).",
  "ru": "У него те же ограничения, что и у\nплавного режима (нет Ньютона, нет\nмагнита, только для истинного цвета).",
  "sk": "Má rovnaké obmedzenia ako smooth\n(nie Newton, nie Magnet a funguje\nlen pre true-color).",
  "sr": "Има иста ограничења као smooth\n(без Њутна, без Magnet-а и ради\nсамо за true-color).",
  "sv": "Det har samma begränsningar som\nsmooth (ingen Newton, ingen magnet,\noch fungerar bara med true color).",
  "tr": "Smooth ile aynı kısıtlamalara sahiptir\n(Newton yok, magnet yok ve yalnızca\ngerçek renkte çalışır).",
  "uk": "Він має ті самі обмеження, що й smooth\n(без Ньютона й Magnet, лише true color).",
  "vi": "Nó có cùng giới hạn với smooth\n(không dùng cho Newton, magnet\nvà chỉ chạy ở màu thực).",
  "zh": "它的限制与 smooth 相同\n（不支持 Newton、magnet，\n且仅适用于真彩色）。",
  "zh-TW": "它的限制與平滑模式相同\n（不支援牛頓、磁鐵，\n且僅限全彩模式）。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "For example the same image without using smooth,\nwith smooth and with smooth log.",
  "de": "Als Beispiel dreimal derselbe Ausschnitt, einmal\nohne Farbverlauf, einmal mit normalem Farbverlauf und anschliessend\nmit logarithmischem Farbverlauf.",
  "ar": "على سبيل المثال، نفس الصورة بدون\nالتنعيم، ومع الناعم، ومع اللوغاريتمي الناعم.",
  "bn": "উদাহরণস্বরূপ, একই ছবি স্মুথ ছাড়া,\nস্মুথ সহ এবং স্মুথ লগ সহ।",
  "cs": "Například stejný obrázek\nbez použití režimu smooth,\ns režimem smooth a se smooth log.",
  "es": "Por ejemplo, la misma imagen\nsin usar smooth, con smooth\ny con smooth log.",
  "fr": "Par exemple, la même image sans smooth,\navec smooth et avec smooth log.",
  "he": "לדוגמה, אותה תמונה ללא smooth,\nעם smooth ועם smooth log.",
  "hi": "उदाहरणार्थ वही छवि smooth के बिना,\nsmooth के साथ और smooth log के साथ।",
  "hu": "Például ugyanaz a kép smooth nélkül,\nsmooth móddal, illetve smooth log\nmóddal.",
  "hy": "Օրինակ՝ նույն պատկերը առանց smooth-ի,\nsmooth-ով և smooth log-ով։",
  "id": "Contoh gambar yang sama tanpa smooth,\ndengan smooth, dan dengan smooth log.",
  "is": "Til dæmis sama myndin án smooth,\nmeð smooth og með smooth log.",
  "it": "Ad esempio, la stessa immagine\nsenza uniforme, con uniforme\ne con uniforme log.",
  "ja": "例として同じ画像を、smooth なし、\nsmooth あり、smooth log ありで\n比べてみましょう。",
  "ko": "예시로 같은 이미지를 smooth 없음,\nsmooth 사용, smooth log 사용으로\n비교해 보겠습니다.",
  "nl": "Hier zie je hetzelfde beeld zonder smooth,\nmet smooth en met smooth log.",
  "pl": "Dla przykładu ten sam obraz bez smooth,\nz trybem smooth i ze smooth log.",
  "pt": "Por exemplo, a mesma imagem sem usar\nsuavização, com suavização e com\nsuavização log.",
  "ro": "De exemplu, aceeași imagine fără neted,\ncu modul neted și cu modul neted log.",
  "ru": "Например, то же изображение без\nплавного режима, с плавным режимом\nи с плавным логарифмическим режимом.",
  "sk": "Napríklad rovnaký obraz bez smooth,\nso smooth a so smooth log.",
  "sr": "На пример, иста слика без smooth,\nса smooth и са smooth log.",
  "sv": "Här är samma bild utan smooth,\nmed smooth och med smooth log.",
  "tr": "Örneğin aynı görüntü smooth olmadan,\nsmooth ile ve smooth log ile.",
  "uk": "Для прикладу те саме зображення\nбез smooth, зі smooth та зі smooth log.",
  "vi": "Ví dụ cùng một ảnh khi không dùng\nsmooth, dùng smooth và dùng smooth log.",
  "zh": "例如同一幅图像分别在不使用 smooth、\n使用 smooth 和使用 smooth log 时。",
  "zh-TW": "以下是同一張影像分別在\n未使用平滑、使用平滑與\n使用對數平滑下的比較。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
await xaos.setColoring({ out: "iter" });
await xaos.setFormula("mandel");
await xaos.setMaxIterations(50000);
await xaos.setPalette({ algo: "xaos-2", seed: 598488124, phase: 0.0000 });
await xaos.setMaxIterations(50000);
await xaos.setView({ x: "-0.7796352399", y: "-0.1349988879", span: 4.549645328000e-06, spanY: 4.549645330000e-06 });
overlay.display();
overlay.setSubtitle({
  "en": "Without using smooth...",
  "de": "Ohne Farbverlauf.",
  "ar": "بدون استخدام التنعيم...",
  "bn": "স্মুথ ব্যবহার না করে...",
  "cs": "Bez použití režimu smooth...",
  "es": "Sin usar smooth...",
  "fr": "Sans utiliser smooth...",
  "he": "ללא שימוש ב-smooth...",
  "hi": "smooth के बिना...",
  "hu": "Smooth használata nélkül...",
  "hy": "Առանց smooth-ի...",
  "id": "Tanpa smooth...",
  "is": "Án smooth...",
  "it": "Senza usare uniforme...",
  "ja": "smooth なし…",
  "ko": "smooth 없이...",
  "nl": "Zonder smooth...",
  "pl": "Bez użycia smooth...",
  "pt": "Sem usar suavização...",
  "ro": "Fără modul neted...",
  "ru": "Без плавного режима...",
  "sk": "Bez použitia smooth...",
  "sr": "Без коришћења smooth...",
  "sv": "Utan smooth...",
  "tr": "Smooth kullanmadan...",
  "uk": "Без використання smooth...",
  "vi": "Khi không dùng smooth...",
  "zh": "不使用 smooth...",
  "zh-TW": "未使用平滑……",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
await sleep(3.000);
await xaos.setColoring({ out: "smooth" });
overlay.setSubtitle({
  "en": "Just using smooth...",
  "de": "Mit normalem Farbverlauf.",
  "ar": "باستخدام الناعم فقط...",
  "bn": "শুধু স্মুথ ব্যবহার করে...",
  "cs": "Pouze s režimem smooth...",
  "es": "Usando solo smooth...",
  "fr": "Simplement avec smooth...",
  "he": "רק עם smooth...",
  "hi": "केवल smooth के साथ...",
  "hu": "Csak smooth használatával...",
  "hy": "Միայն smooth-ով...",
  "id": "Hanya dengan smooth...",
  "is": "Aðeins með smooth...",
  "it": "Usando solo uniforme...",
  "ja": "smooth のみ…",
  "ko": "smooth만 사용...",
  "nl": "Met smooth...",
  "pl": "Z samym trybem smooth...",
  "pt": "Usando apenas suavização...",
  "ro": "Folosind doar modul neted...",
  "ru": "Только с плавным режимом...",
  "sk": "Len so smooth...",
  "sr": "Само са smooth...",
  "sv": "Bara med smooth...",
  "tr": "Yalnızca smooth kullanarak...",
  "uk": "Лише зі smooth...",
  "vi": "Khi chỉ dùng smooth...",
  "zh": "只使用 smooth...",
  "zh-TW": "僅使用平滑……",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
await sleep(3.000);
overlay.display();
await xaos.setColoring({ out: "smoothlog" });
overlay.setSubtitle({
  "en": "The same image using smooth log.",
  "de": "Mit logarithmischem Farbverlauf.",
  "ar": "نفس الصورة باللوغاريتمي الناعم.",
  "bn": "স্মুথ লগ ব্যবহার করে একই ছবি।",
  "cs": "Stejný obrázek s režimem smooth log.",
  "es": "La misma imagen usando smooth log.",
  "fr": "La même image avec smooth log.",
  "he": "אותה תמונה עם smooth log.",
  "hi": "वही छवि smooth log के साथ।",
  "hu": "Ugyanez a kép smooth log móddal.",
  "hy": "Նույն պատկերը smooth log-ով։",
  "id": "Gambar yang sama dengan smooth log.",
  "is": "Sama myndin með smooth log.",
  "it": "La stessa immagine con uniforme log.",
  "ja": "同じ画像で smooth log を使用。",
  "ko": "같은 이미지에 smooth log 사용.",
  "nl": "Hetzelfde beeld met smooth log.",
  "pl": "Ten sam obraz z użyciem smooth log.",
  "pt": "A mesma imagem usando suavização log.",
  "ro": "Aceeași imagine cu modul neted log.",
  "ru": "То же изображение с плавным логом.",
  "sk": "Rovnaký obraz so smooth log.",
  "sr": "Иста слика са smooth log.",
  "sv": "Samma bild med smooth log.",
  "tr": "Aynı görüntü smooth log ile.",
  "uk": "Те саме зображення зі smooth log.",
  "vi": "Cùng ảnh đó khi dùng smooth log.",
  "zh": "同一幅图像使用 smooth log。",
  "zh-TW": "同一張影像使用對數平滑。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
await sleep(3.000);
overlay.display();
await sleep(3.000);
overlay.display();
