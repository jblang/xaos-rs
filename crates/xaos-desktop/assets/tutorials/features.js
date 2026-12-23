// Converted from XaoS tutorial/features.xaf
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
await xaos.reset();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "XaoS features overview\n\nfilters",
  "cs": "filtry",
  "de": "Überblick: Features von XaoS\n\nFilter",
  "es": "Características de XaoS \n\nfiltros",
  "fr": "Présentation des fonctions de XaoS\n\nLes filtres",
  "hu": "Mit tud a XaoS...?\n\nSzűrők",
  "it": "Panoramica delle caratteristiche di XaoS\n\nfiltri",
  "pt": "Resumo das características do Xaos\n\nfilters",
  "ro": "Privire generala\na caracteristicilor XaoS\n\nfiltre",
  "ru": "Обзор возможностей XaoS\n\nфильтры",
  "ar": "نظرة عامة على ميزات XaoS\n\nالمرشّحات",
  "bn": "XaoS-এর বৈশিষ্ট্য পরিচিতি\n\nফিল্টারসমূহ",
  "he": "סקירת תכונות XaoS\n\nמסננים",
  "hi": "XaoS विशेषताओं का अवलोकन\n\nफ़िल्टर",
  "hy": "XaoS-ի հնարավորությունների ամփոփում\n\nֆիլտրեր",
  "id": "Ringkasan fitur XaoS\n\nFilter",
  "is": "Yfirlit yfir eiginleika XaoS\n\nSíur",
  "ja": "XaoSの機能概要\n\nフィルタ",
  "ko": "XaoS 기능 개요\n\n필터",
  "nl": "Overzicht van XaoS-functies\n\nFilters",
  "pl": "Przegląd funkcji XaoS\n\nFiltry",
  "sk": "Prehľad funkcií XaoS\n\nfiltre",
  "sr": "Преглед могућности XaoS-а\n\nфилтери",
  "sv": "Översikt över XaoS funktioner\n\nFilter",
  "tr": "XaoS özelliklerine genel bakış\n\nfiltreler",
  "uk": "Огляд можливостей XaoS\n\nФільтри",
  "vi": "Tổng quan tính năng của XaoS\n\nbộ lọc",
  "zh": "XaoS 功能概览\n\n滤镜",
  "zh-TW": "XaoS 功能總覽\n\n濾鏡",
}, { pos: "bottom", align: "center" });
await sleep(4.000);
overlay.clearScreen();
overlay.setSubtitle({
  "en": "A filter is an effect applied\nto each frame after the fractal\nis calculated.",
  "cs": "Filtr je efekt aplikovaný\nna data potom, co se fraktál vypočte",
  "de": "Ein Filter ist ein Effekt, der auf jedes\nTeilbild angewendet wird, nachdem das\nFraktal berechnet wurde.",
  "es": "Filtro es un efecto que\nse aplica a cada frame tras el\ncálculo del fractal.",
  "fr": "Les filtres sont des effets appliqués\nà chaque image fractale, après calcul",
  "hu": "Szűrőnek nevezzük azokat\naz effektusokat, melyeket az egyes\nfraktálok kiszámítása után\nhajthatunk végre, kissé módosítva\nezzel a megjelenő képet.",
  "it": "Un filtro è un effetto applicato\nad ogni fotogramma dopo che il frattale\nviene calcolato.",
  "pt": "Um filtro é um efeito aplicado\nem cada frame após o fractal\nser calculado.",
  "ro": "Un filtru este un efect aplicat\nfiecarui cadru, dupa ce se calculeaza\nfractalul.",
  "ru": "Фильтр - это эффект, применяемый\nк каждому кадру после вычисления\nфрактала.",
  "ar": "المرشّح هو تأثير يُطبَّق\nعلى كل إطار بعد\nحساب الفركتل.",
  "bn": "ফিল্টার হলো এমন একটি ইফেক্ট যা\nফ্র্যাক্টাল হিসাবের পর প্রতিটি\nফ্রেমে প্রয়োগ করা হয়।",
  "he": "מסנן הוא אפקט המוחל\nעל כל פריים לאחר\nחישוב הפרקטל.",
  "hi": "फ़िल्टर एक प्रभाव है जो फ्रैक्टल\nकी गणना के बाद प्रत्येक फ़्रेम पर\nलागू होता है।",
  "hy": "Ֆիլտրը էֆեկտ է, որը կիրառվում է\nյուրաքանչյուր կադրի վրա ֆրակտալի\nհաշվարկից հետո։",
  "id": "Filter adalah efek yang diterapkan pada\nsetiap bingkai setelah fraktal selesai\ndihitung.",
  "is": "Sía er brella sem beitt er á hvern\nramma eftir að fraktallinn hefur\nverið reiknaður.",
  "ja": "フィルタとは、フラクタル計算後に\n各フレームへ適用される効果のことです。",
  "ko": "필터는 프랙탈 계산 후 각 프레임에\n적용되는 효과입니다.",
  "nl": "Een filter is een effect dat na het\nberekenen van de fractal op elk frame\nwordt toegepast.",
  "pl": "Filtr to efekt stosowany do każdej\nklatki po obliczeniu fraktala.",
  "sk": "Filter je efekt aplikovaný na každú\nsnímku po vypočítaní fraktálu.",
  "sr": "Филтер је ефекат који се примењује\nна сваки кадар након израчунавања\nфрактала.",
  "sv": "Ett filter är en effekt som läggs\npå varje bildruta efter att fraktalen\nhar beräknats.",
  "tr": "Filtre, fraktal hesaplandıktan sonra\nher kareye uygulanan bir efekttir.",
  "uk": "Фільтр — це ефект, який застосовується\nдо кожного кадру після обчислення\nфрактала.",
  "vi": "Bộ lọc là hiệu ứng áp dụng lên\ntừng khung hình sau khi phân hình\nđã được tính xong.",
  "zh": "滤镜是在分形计算完成后\n应用于每一帧的效果。",
  "zh-TW": "濾鏡是指碎形計算完成後，\n套用到每一格畫面上的效果。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "XaoS implements the\nfollowing filters:",
  "cs": "XaoS má následující filtry",
  "de": "XaoS besitzt folgende Filter:",
  "es": "XaoS implementa los\nsiguientes filtros:",
  "fr": "Les filtres suivants sont présents\ndans XaoS",
  "hu": "A XaoS programba beépített\nszűrők a következők:",
  "it": "XaoS implementa i\nseguenti filtri:",
  "pt": "O XaoS executa os\nseguintes filtros:",
  "ro": "XaoS implementeaza urmatoarele\nfiltre:",
  "ru": "XaoS реализует\nследующие фильтры:",
  "ar": "يوفّر XaoS المرشّحات التالية:",
  "bn": "XaoS নিচের ফিল্টারগুলো\nপ্রদান করে:",
  "he": "XaoS מממשת את\nהמסננים הבאים:",
  "hi": "XaoS निम्न फ़िल्टर\nप्रदान करता है:",
  "hy": "XaoS-ն իրականացնում է հետևյալ\nֆիլտրերը.",
  "id": "XaoS menyediakan filter berikut:",
  "is": "XaoS styður eftirfarandi síur:",
  "ja": "XaoSには以下のフィルタが\n実装されています：",
  "ko": "XaoS는 다음과 같은 필터를\n구현하고 있습니다:",
  "nl": "XaoS biedt de volgende filters:",
  "pl": "XaoS udostępnia następujące filtry:",
  "sk": "XaoS obsahuje tieto filtre:",
  "sr": "XaoS садржи следеће филтере:",
  "sv": "XaoS har följande filter:",
  "tr": "XaoS şu filtreleri sunar:",
  "uk": "XaoS містить такі фільтри:",
  "vi": "XaoS tích hợp các bộ lọc sau:",
  "zh": "XaoS 实现了以下滤镜：",
  "zh-TW": "XaoS 實作了以下濾鏡：",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
await xaos.setMaxIterations(170);
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("mandel");
await xaos.setFilter("blur", true);
await xaos.waitComplete();
overlay.setSubtitle({
  "en": "motion blur,",
  "cs": "Motion blur",
  "de": "Motion Blur",
  "es": "motion blur,",
  "fr": "Flou de déplacement",
  "hu": "motion blur (elkent mozgás);",
  "it": "motion blur,",
  "pt": "desfoque de movimento,",
  "ro": "estomparea miscarii,",
  "ru": "размытие в движении,",
  "ar": "ضبابية الحركة (motion blur)،",
  "bn": "মোশন ব্লার,",
  "he": "טשטוש תנועה,",
  "hi": "मोशन ब्लर,",
  "hy": "շարժման աղոտում,",
  "id": "buram gerak (motion blur),",
  "is": "hreyfiþoka,",
  "ja": "モーションブラー、",
  "ko": "모션 블러,",
  "nl": "bewegingsonscherpte,",
  "pl": "rozmycie ruchu,",
  "sk": "rozmazanie pohybom (motion blur),",
  "sr": "замућење кретања (motion blur),",
  "sv": "rörelseoskärpa,",
  "tr": "hareket bulanıklığı,",
  "uk": "розмиття руху,",
  "vi": "nhòe chuyển động (motion blur),",
  "zh": "动态模糊，",
  "zh-TW": "動態模糊，",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.morphView({ x: "0.317788886723", y: "-0.0325911744001", span: 2.542185252250e-08, spanY: 2.542185252260e-08 }, { duration: 15.000, easing: ease.smoothInOut });
await xaos.setFilter("blur", false);
overlay.clearScreen();
overlay.setSubtitle({
  "en": "two edge detection filters,",
  "cs": "Dva různé filtry \nna detekci hran",
  "de": "Zwei Kantenerkennungsfilter",
  "es": "2 filtros detectores de bordes",
  "fr": "détection de bord",
  "hu": "kétféle edge detection\n(szél-felismerés):",
  "it": "filtri di rilevamento due bordi,",
  "pt": "corretores de linha de contorno (2),",
  "ro": "doua filtre pentru detectatrea\nmarginilor,",
  "ru": "два фильтра обнаружения краёв,",
  "ar": "مرشّحان لكشف الحواف،",
  "bn": "দুটি এজ ডিটেকশন ফিল্টার,",
  "he": "שני מסננים לזיהוי קצוות,",
  "hi": "दो किनारा पहचान फ़िल्टर,",
  "hy": "եզրերի հայտնաբերման երկու ֆիլտր,",
  "id": "dua filter deteksi tepi,",
  "is": "tvær brúngreiningarsíur,",
  "ja": "2種類のエッジ検出フィルタ、",
  "ko": "두 가지 윤곽선 검출 필터,",
  "nl": "twee randdetectiefilters,",
  "pl": "dwa filtry wykrywania krawędzi,",
  "sk": "dva filtre detekcie hrán,",
  "sr": "два филтера за детекцију ивица,",
  "sv": "två kantdetekteringsfilter,",
  "tr": "iki kenar algılama filtresi,",
  "uk": "два фільтри виявлення країв,",
  "vi": "hai bộ lọc phát hiện cạnh,",
  "zh": "两个边缘检测滤镜，",
  "zh-TW": "兩種邊緣偵測濾鏡，",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "(the first makes wide lines and is\nuseful at high resolutions,",
  "cs": "První dělá hrany tlustší\na proto je pěkný hlavně ve vysokých\nrozlišeních",
  "de": "Der erste erzeugt breite Linien\nund eignet sich besonders für\nhohe Auflösungen.",
  "es": "(el primero hace líneas gruesas\ny es útil a resoluciones altas, ...",
  "fr": "Le premier fait des \nlignes larges et est utilisable de\npréférence en haute résolution",
  "hu": "az elsővel vastagabb vonalak\nkészíthetők, melyet nagy felbontásnál\nérdemes használni,",
  "it": "(il primo crea linee ampie ed è\nutile ad alte risoluzioni,",
  "pt": "(o primeiro faz linhas largas e é\nutilizado para altas resoluções,",
  "ro": "(primul face linii groase si este\nutil la rezolutii mari,",
  "ru": "(первый делает широкие линии и\nполезен при высоких разрешениях,",
  "ar": "(الأول يرسم خطوطاً عريضة وهو\nمفيد في الدقات العالية،",
  "bn": "(প্রথমটি চওড়া রেখা তৈরি করে এবং\nউচ্চ রেজোলিউশনে উপযোগী,",
  "he": "(הראשון יוצר קווים רחבים\nושימושי ברזולוציות גבוהות,",
  "hi": "(पहला चौड़ी रेखाएँ बनाता है और उच्च\nरिज़ॉल्यूशन पर उपयोगी है,",
  "hy": "(առաջինը ստեղծում է լայն գծեր և\nօգտակար է բարձր թույլտվությամբ,",
  "id": "(yang pertama membuat garis lebar dan\nberguna pada resolusi tinggi,",
  "is": "(sú fyrri gerir breiðar línur og\nnýtist í hárri upplausn,",
  "ja": "（1つ目は太い線を作り、\n高解像度で便利です。",
  "ko": "(첫 번째는 굵은 선을 만들며\n고해상도에서 유용하고,",
  "nl": "(het eerste maakt brede lijnen en is\nhandig bij hoge resoluties,",
  "pl": "(pierwszy tworzy szerokie linie i jest\nprzydatny w wysokich rozdzielczościach,",
  "sk": "(prvý robí hrubé čiary a hodí sa\npre vysoké rozlíšenia,",
  "sr": "(први прави широке линије и користан\nје при високим резолуцијама,",
  "sv": "(det första gör breda linjer och är\nanvändbart i höga upplösningar,",
  "tr": "(ilki kalın çizgiler çizer ve yüksek\nçözünürlüklerde kullanışlıdır,",
  "uk": "(перший дає широкі лінії й корисний\nна високих роздільностях,",
  "vi": "(bộ đầu tạo nét rộng, hữu ích\nở độ phân giải cao,",
  "zh": "（第一个线条较粗，\n适合高分辨率，",
  "zh-TW": "（第一種會產生較粗的線條，\n適合高解析度使用；",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
await xaos.setFilter("edge", true);
await xaos.setFormula("newton");
await xaos.setView({ x: "0", y: "0", span: 2.500000000000e+00 });
overlay.display();
await sleep(3.000);
await xaos.setFilter("edge", false);
await xaos.setFilter("edge2", true);
overlay.display();
overlay.setSubtitle({
  "en": "the second makes\nnarrower lines),",
  "cs": "Druhý dělá hrany tenčí",
  "de": "Der zweite macht die Linien schmaler.",
  "es": "... el segundo hace líneas\nmás delgadas);",
  "fr": "Le second écrase les lignes",
  "hu": "a másikkal vékonyabb vonalak\njelennek meg;",
  "it": "il secondo crea\nlinee più strette),",
  "pt": "o segundo faz\nlinhas mais finas),",
  "ro": "al doilea face linii mai inguste),",
  "ru": "второй делает более\nузкие линии),",
  "ar": "والثاني يرسم\nخطوطاً أرفع)،",
  "bn": "দ্বিতীয়টি আরও সরু\nরেখা তৈরি করে),",
  "he": "השני יוצר קווים\nצרים יותר),",
  "hi": "दूसरा पतली रेखाएँ\nबनाता है),",
  "hy": "երկրորդը ստեղծում է ավելի նեղ գծեր),",
  "id": "yang kedua membuat garis lebih sempit),",
  "is": "sú seinni gerir mjórri línur),",
  "ja": "2つ目はより細い線を作ります）、",
  "ko": "두 번째는 더 가는 선을 만듭니다),",
  "nl": "het tweede maakt\nsmallere lijnen),",
  "pl": "drugi tworzy węższe linie),",
  "sk": "druhý robí tenšie čiary),",
  "sr": "други прави уже линије),",
  "sv": "det andra gör smalare linjer),",
  "tr": "ikincisi daha ince çizgiler çizer),",
  "uk": "другий створює тонші лінії),",
  "vi": "bộ thứ hai tạo nét mảnh hơn),",
  "zh": "第二个线条较细），",
  "zh-TW": "第二種則產生較細的線條），",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ algo: "xaos-0", seed: 1134442210, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setJuliaPreviewSeed({ re: "0.29505813953488373993", im: "0" });
await xaos.setAngle(-270.0000);
await xaos.setColoring({ out: "decomp" });
await xaos.setPlane("mu");
await xaos.setView({ x: "0.54252", y: "0.0036861", span: 5.190000000000e-01 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 2134834367, phase: 0.0000 });
await xaos.setFormula("mandel");
await xaos.setAngle(89.9000);
await xaos.setPlane("inv-mu-minus-feigenbaum");
await xaos.setView({ x: "-2.041", y: "0.02202", span: 5.600000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1217907078, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "1.096607601828901654", im: "0.0041731272555902670893" });
await xaos.setColoring({ out: "iter+real" });
await xaos.setPlane("lambda");
await xaos.setView({ x: "0.8508", y: "0.001555", span: 3.978000000000e+00 });
await sleep(4.000);
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFilter("edge2", false);
await xaos.setFilter("starfield", true);
await xaos.setFormula("mandel");
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
await xaos.setView({ x: "0.3115022", y: "-0.027162", span: 1.338865000000e-03 });
overlay.setSubtitle({
  "en": "a simple star-field filter,",
  "cs": "Starfield",
  "de": "Ein einfacher Sternenfilter",
  "es": "filtro star-field,",
  "fr": "filtre \"champ d'étoiles\"",
  "hu": "csillagmező-szűrő (star-field);",
  "it": "un filtro campo stellato semplice,",
  "pt": "um filtro de campo estelar simples,",
  "ro": "a filtru simplu \"star-field\",",
  "ru": "простой фильтр звёздного поля,",
  "ar": "مرشّح بسيط لحقل النجوم،",
  "bn": "একটি সহজ স্টার-ফিল্ড ফিল্টার,",
  "he": "מסנן שדה כוכבים פשוט,",
  "hi": "एक सरल स्टार-फ़ील्ड फ़िल्टर,",
  "hy": "պարզ աստղային դաշտի ֆիլտր,",
  "id": "filter medan bintang sederhana,",
  "is": "einföld stjörnuhiminssía,",
  "ja": "シンプルなスターフィールドフィルタ、",
  "ko": "간단한 별밭 필터,",
  "nl": "een eenvoudig sterrenveldfilter,",
  "pl": "prosty filtr pola gwiazd,",
  "sk": "jednoduchý filter hviezdneho poľa,",
  "sr": "једноставан филтер звезданог поља,",
  "sv": "ett enkelt stjärnfältsfilter,",
  "tr": "basit bir yıldız alanı filtresi,",
  "uk": "простий фільтр зоряного поля,",
  "vi": "bộ lọc bầu trời sao đơn giản,",
  "zh": "一个简单的星空滤镜，",
  "zh-TW": "簡單的星空濾鏡，",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
await xaos.setFilter("starfield", false);
await xaos.setFilter("dynres", true);
await xaos.setFormula("mandel");
overlay.clearScreen();
overlay.setSubtitle({
  "en": "an interlace filter, (this speeds up\ncalculations and gives the effect of\nmotion blur at higher resolutions),",
  "cs": "Interlace filter \n\nzrychluje výpočet a ve výšším rozlíšení\ndělá podobný efekt jako Motion Blur",
  "de": "Der Halbbildfilter beschleunigt die\nBerechnung und erzeugt bei hoher\nAuflösung einen Bewegungseffekt.",
  "es": "filtro de entrelazado (aumenta la\nvelocidad y brinda un efecto similar al\nmotion blur en resoluciones altas);",
  "fr": "L'entrelacement accélère\nles calculs et donne un effet de\nflou de vitesse en haute résolution",
  "hu": "ún. interlace-szűrő: \nhasználatával a számítások\nfelgyorsíthatók, s nagyobb\nfelbontásnál a motion blur-höz\nhasonló effektust kapunk;",
  "it": "Un filtro incrociato, (Velocizza\ni calcoli e produce un effetto\n\"motion blur\" a risoluzioni più alte),",
  "pt": "um filtro interlaçador, (ele acelera\nos cálculos e dá o efeito de\ndesfoque de movimento\nem altas resoluções),",
  "ro": "un filtru de intretesere\n(\"interlace\"), (acesta\nmareste viteaza de calcul si da un\nefect de estompare a miscarii la\nrezolutii mai mari),",
  "ru": "чересстрочный фильтр (это ускоряет\nвычисления и даёт эффект размытия в\nдвижении при более высоких разрешениях)",
  "ar": "مرشّح التشابك (يسرّع الحسابات\nويعطي تأثير ضبابية الحركة\nفي الدقات العالية)،",
  "bn": "একটি ইন্টারলেস ফিল্টার (এটি হিসাব\nদ্রুত করে এবং উচ্চ রেজোলিউশনে\nমোশন ব্লারের ইফেক্ট দেয়),",
  "he": "מסנן שזירה (interlace) - מאיץ\nחישובים ונותן אפקט של טשטוש\nתנועה ברזולוציות גבוהות,",
  "hi": "एक इंटरलेस फ़िल्टर (यह गणना तेज़\nकरता है और उच्च रिज़ॉल्यूशन पर\nमोशन ब्लर जैसा प्रभाव देता है),",
  "hy": "միջտողային (interlace) ֆիլտր\n(արագացնում է հաշվարկը և բարձր\nթույլտվությամբ տալիս է շարժման աղոտում),",
  "id": "filter interlace (mempercepat hitungan\ndan memberi efek buram gerak pada\nresolusi tinggi),",
  "is": "fléttusía (interlace) — hraðar\nútreikningum og gefur hreyfiþokuáhrif\ní hærri upplausn,",
  "ja": "インターレースフィルタ（計算を高速化し、\n高解像度ではモーションブラーのような\n効果を与えます）、",
  "ko": "인터레이스 필터 (계산 속도를 높이고\n고해상도에서 모션 블러 효과를\n줍니다),",
  "nl": "een interlacefilter (versnelt de\nberekening en geeft bewegingsonscherpte\nbij hogere resoluties),",
  "pl": "filtr przeplotu (przyspiesza obliczenia\ni daje efekt rozmycia ruchu\nw wyższych rozdzielczościach),",
  "sk": "prekladací filter (zrýchľuje výpočet\na pri vyšších rozlíšeniach vytvára\nefekt rozmazania pohybom),",
  "sr": "филтер преплитања (убрзава рачунање\nи даје ефекат замућења кретања при\nвишим резолуцијама),",
  "sv": "ett flätningsfilter (interlace),\n(det snabbar upp beräkningarna och\nger rörelseoskärpa vid högre\nupplösningar),",
  "tr": "bir taramalı (interlace) filtre\n(hesaplamaları hızlandırır ve yüksek\nçözünürlükte hareket bulanıklığı verir),",
  "uk": "фільтр черезрядковості (прискорює\nобчислення й дає ефект розмиття\nруху на високих роздільностях),",
  "vi": "bộ lọc xen kẽ (giúp tăng tốc tính toán\nvà tạo hiệu ứng nhòe chuyển động\nở độ phân giải cao),",
  "zh": "隔行扫描滤镜（可加快计算，\n在高分辨率下还有\n动态模糊效果），",
  "zh-TW": "交錯掃描濾鏡（可加速計算，\n並在高解析度下產生動態模糊效果），",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.morphView({ x: "-1.929321701117092285", y: "-2.414219978211539841E-07", span: 1.543578632968e-15, spanY: 1.543564574490e-15 }, { duration: 15.000, easing: ease.smoothInOut });
overlay.clearScreen();
overlay.setSubtitle({
  "en": "a random dot\nstereogram filter,",
  "cs": "Stereogram filter",
  "de": "Stereogramm-Filter",
  "es": "filtro RDS (genera estereogramas)",
  "fr": "Et le filtre stéréogramme",
  "hu": "véletlen pontokból összeállított\n(random dot) sztereogram-szűrő",
  "it": "Un filtro stereogramma a\npunti casuali,",
  "pt": "um filtro de estereograma de pontos\naleatórios,",
  "ro": "un filtru de stereograma (random dot\nstereogram),",
  "ru": "фильтр стереограмм\nслучайных точек,",
  "ar": "مرشّح الصورة المجسمة\nبالنقاط العشوائية،",
  "bn": "একটি র‍্যান্ডম ডট\nস্টেরিওগ্রাম ফিল্টার,",
  "he": "מסנן סטריאוגרמה\nשל נקודות אקראיות,",
  "hi": "एक रैंडम डॉट\nस्टीरियोग्राम फ़िल्टर,",
  "hy": "պատահական կետերի ստերեոգրամի\nֆիլտր,",
  "id": "filter stereogram titik acak,",
  "is": "slembipunktaþrívíddarmyndarsía,",
  "ja": "ランダムドットステレオグラムフィルタ、",
  "ko": "랜덤 도트 스테레오그램 필터,",
  "nl": "een random-dot-stereogramfilter,",
  "pl": "filtr stereogramu\nz losowych kropek,",
  "sk": "filter náhodného bodového\nstereogramu,",
  "sr": "филтер насумичног тачкастог\nстереограма,",
  "sv": "ett slumppricksstereogramfilter,",
  "tr": "bir rastgele nokta stereogramı filtresi,",
  "uk": "фільтр стереограми\nз випадкових точок,",
  "vi": "bộ lọc ảnh nổi điểm ngẫu nhiên\n(random dot stereogram),",
  "zh": "随机点立体图滤镜，",
  "zh-TW": "隨機點立體圖濾鏡，",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "(if you are unable to see anything\nin the next images and you can\nnormally see random dot stereograms,\nyou probably have the screen size\nincorrectly configured---use `xaos\n-help' for more information),",
  "cs": "Pokud v následují\nčásti nic neuvidíte, možná\nto není tím, že neumíte šilhat,\nale proto, že XaoS předpokládá\nmenší monitor. To můžete změnit\nparametry z příkazové řádky.\nPřečtěte si xaos -help.",
  "de": "Falls Sie in den nächsten Beispielen\nnichts sehen können, obwohl Sie\nStereogramme schon kennen, ist wahr-\nscheinlich Ihre Bildschirmgröße falsch\nkonfiguriert. \"XaoS-Hilfe\" gibt Ihnen\nweitere Informationen.",
  "es": "(si no puedes ver nada en las\nsiguientes imagenes y sueles ser capaz\nde ver estereogramas, probablemente \ntengas un tamaño de pantalla mal \nconfigurado--pon 'xaos -help'para más\ninformación),\n-help' for more information),",
  "fr": "Si vous voyez d'habitude\nles stéréogrammes et si les images\nsuivantes n'apparaissent pas en 3D,\nles paramètres de taille écran\ndoivent être reconfigurés.\nLa commande xaos -help\nindique de plus amples informations",
  "hu": "(ha a következő képeken semmit\nsem látsz, de máskor a sztereogramok\nműködni szoktak, akkor talán\na képernyő mérete nincs jól\nbeállítva - futtasd a XaoS-t\n\"-help\" paraméterrel és olvasd \nel az ott leírt információkat);",
  "it": "(se le prossime immagini non sono\nvisualizzate bene, ma solitamente gli\nstereogrammi a punti casuali sono \nvisibili, è probabile che la dimensione\ndello schermo non sia configurata\ncorrettamente - usa `xaos -help'\nper maggiori informazioni),",
  "pt": "(se você não conseguir ver nada\nnas próximas imagens e começar a\nver estereogramas de pontos aleatórios,\nprovavelmente o tamanho da tela\nestá desconfigurado---utilize o `xaos\n-help' para mais informações),",
  "ro": "(daca nu puteti vedea nimic in\nurmatoarele imagini si in mod normal\nputeti vedea stereograme (random dot),\nprobabil ati configurat gresit\ndimensiunea ecranului---folositi `xaos\n-ajutor' pentru mai multe informatii),",
  "ru": "(если вы не видите ничего на следующих\nизображениях и обычно видите стереограммы\nсо случайными точками, возможно, вы\nнеправильно настроили размер экрана -\nиспользуйте `xaos -help` для получения\nдополнительной информации),",
  "ar": "(إذا لم تستطع رؤية أي شيء في الصور\nالتالية وكنت ترى هذه الصور عادةً،\nفربما أعددت حجم الشاشة بشكل خاطئ---\nاستخدم `xaos -help' لمزيد من المعلومات)،",
  "bn": "(পরের ছবিগুলোতে কিছু দেখতে না পেলে\nএবং আপনি সাধারণত স্টেরিওগ্রাম দেখতে পেলে,\nসম্ভবত পর্দার আকার ভুল সেট করা আছে---\nআরও তথ্যের জন্য `xaos -help' দেখুন),",
  "he": "(אם אינכם מצליחים לראות דבר\nבתמונות הבאות ובדרך כלל אתם רואים\nסטריאוגרמות, כנראה גודל המסך\nמוגדר לא נכון --- הריצו\n`xaos -help' למידע נוסף),",
  "hi": "(यदि आप अगली छवियों में कुछ नहीं\nदेख पाते पर सामान्यतः स्टीरियोग्राम\nदेख लेते हैं, तो शायद स्क्रीन आकार\nगलत सेट है---अधिक जानकारी के लिए\n`xaos -help' चलाएँ),",
  "hy": "(եթե հաջորդ պատկերներում ոչինչ չեք\nտեսնում, թեև սովորաբար տեսնում եք\nստերեոգրամներ, էկրանի չափը սխալ է\nկարգավորված---տես `xaos -help'),",
  "id": "(jika Anda tidak melihat apa pun pada\ngambar berikutnya padahal biasanya bisa,\nmungkin ukuran layar salah diatur —\nlihat `xaos -help'),",
  "is": "(ef þú sérð ekkert í næstu myndum\nþótt þú sjáir venjulega slíkar myndir\ner skjástærð líklega rangt stillt —\nnotaðu „xaos -help“ fyrir frekari uppl.),",
  "ja": "（普段ステレオグラムが見えるのに\n次の画像で何も見えない場合は、\n画面サイズの設定が誤っている可能性が\nあります。詳しくは `xaos -help'\nを参照してください）、",
  "ko": "(평소 랜덤 도트 스테레오그램을\n볼 수 있는데 다음 이미지에서 아무것도\n안 보인다면 화면 크기 설정이 잘못된\n것일 수 있습니다. 자세한 내용은\n`xaos -help'를 참고하십시오),",
  "nl": "(als je in de volgende beelden niets\nziet maar dat normaal wel kunt, staat\nje schermgrootte waarschijnlijk verkeerd\ningesteld — zie `xaos -help'),",
  "pl": "(jeśli nic nie widzisz na kolejnych\nobrazach, a zwykle widzisz stereogramy,\nprawdopodobnie masz źle skonfigurowany\nrozmiar ekranu — wpisz `xaos -help',\naby uzyskać więcej informacji),",
  "sk": "(ak v nasledujúcich obrazoch nič\nnevidíte, no bežne stereogramy vidíte,\nmáte asi zle nastavenú veľkosť\nobrazovky – viac informácií získate\npomocou `xaos -help'),",
  "sr": "(ако ништа не видите на следећим\nсликама, а иначе видите стереограме,\nвероватно је величина екрана погрешно\nподешена – користите `xaos -help'\nза више информација),",
  "sv": "(om du inte ser något i nästa bilder\nfast du brukar se stereogram har du\ntroligen fel skärmstorlek inställd —\nanvänd ’xaos -help’ för mer info),",
  "tr": "(sonraki görüntülerde hiçbir şey\ngöremiyorsanız ve normalde stereogram\ngörebiliyorsanız, ekran boyutu yanlış\nayarlanmış olabilir---ayrıntılar için\n`xaos -help' komutunu kullanın),",
  "uk": "(якщо на наступних зображеннях нічого\nне видно, а зазвичай ви бачите такі\nстереограми, можливо, розмір екрана\nналаштовано неправильно — скористайтеся\n`xaos -help' для довідки),",
  "vi": "(nếu bạn không thấy gì trong các ảnh\nsau dù vẫn xem được ảnh nổi loại này,\ncó thể kích thước màn hình cấu hình sai\n---dùng `xaos -help' để biết thêm),",
  "zh": "（如果你本来能看立体图，\n却在接下来的图中什么也看不到，\n可能是屏幕尺寸配置有误——\n详见 `xaos -help'），",
  "zh-TW": "（如果接下來的影像您什麼都看不到，\n但平時看得到隨機點立體圖，\n可能是螢幕尺寸設定不正確——\n請執行 `xaos -help' 查詢詳情），",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFilter("edge", false);
await xaos.setFilter("edge2", false);
await xaos.setFilter("starfield", false);
await xaos.setFilter("stereogram", true);
await xaos.setFilter("dynres", false);
await xaos.setFilter("blur", false);
await xaos.setFormula("phoenix");
await xaos.setPlane("mu");
await xaos.setView({ x: "0.199087", y: "-0.562119", span: 3.432510000000e-02 });
await sleep(6.000);
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("mandel");
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
await xaos.setView({ x: "-1.76739", y: "-0.00103757", span: 3.746940000000e-02 });
await sleep(6.000);
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("mandel");
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.8399398", y: "0.2245206", span: 5.903873000000e-03 });
await sleep(6.000);
await xaos.setFormula("mandel");
await sleep(1.000);
await xaos.morphView({ x: "-0.020414", y: "-0.83211", span: 1.056400000000e-01 }, { duration: 10.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await sleep(1.000);
await xaos.setFilter("stereogram", false);
await xaos.waitComplete();
await sleep(1.000);
await xaos.reset();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "an emboss filter,",
  "cs": "Emboss filter",
  "de": "Ein Prägeeffekt-Filter",
  "es": "filtro emboss (de repujado)",
  "fr": "Filtre de relief",
  "hu": "dombormű (emboss);",
  "it": "un filtro rilievo,",
  "pt": "um filtro relevo,",
  "ro": "un filtru de reliefare,",
  "ru": "фильтр тиснения,",
  "ar": "مرشّح النقش البارز (emboss)،",
  "bn": "একটি এমবস (emboss) ফিল্টার,",
  "he": "מסנן תבליט (emboss),",
  "hi": "एक एम्बॉस फ़िल्टर,",
  "hy": "ռելիեֆային (emboss) ֆիլտր,",
  "id": "filter emboss,",
  "is": "upphleypt sía (emboss),",
  "ja": "エンボスフィルタ、",
  "ko": "엠보스 필터,",
  "nl": "een reliëffilter,",
  "pl": "filtr wytłaczania,",
  "sk": "filter reliéfu (emboss),",
  "sr": "филтер рељефа (emboss),",
  "sv": "ett relieffilter (emboss),",
  "tr": "bir kabartma filtresi,",
  "uk": "фільтр рельєфу,",
  "vi": "bộ lọc chạm nổi (emboss),",
  "zh": "浮雕滤镜，",
  "zh-TW": "浮雕濾鏡，",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setFilter("emboss", true);
await xaos.setFormula("mandel");
await xaos.setColoring({ out: "smooth" });
await xaos.setView({ x: "-1.2419331", y: "0.32407933", span: 5.306571500000e-04 });
await sleep(2.000);
await xaos.setFormula("phoenix");
await xaos.setJuliaMode(false);
await xaos.setView({ x: "0.21077", y: "0.67294", span: 1.030900000000e-01 });
await sleep(2.000);
await xaos.setFormula("octo");
await xaos.setAngle(-269.5900);
await xaos.setColoring({ out: "decomp" });
await xaos.setPlane("inv-mu-minus-feigenbaum");
await xaos.setView({ x: "0.756", y: "-0.629", span: 1.200000000000e+01 });
await sleep(2.000);
await xaos.setFormula("mandel5");
await xaos.setMaxIterations(1);
await xaos.setColoring({ out: "decomp" });
await xaos.setColoring({ in: "decomp" });
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "-0.0125", y: "-0.03543", span: 2.617000000000e+00 });
await sleep(2.000);
await xaos.setFormula("magnet");
await xaos.setAngle(-89.0200);
await xaos.setMaxIterations(3);
await xaos.setColoring({ out: "decomp" });
await xaos.setColoring({ in: "decomp" });
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0.7352", y: "0.003314", span: 1.118000000000e+00, spanY: 1.640000000000e+00 });
await sleep(2.000);
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "-0.023569826835954252408", im: "-0" });
await xaos.setMaxIterations(2);
await xaos.setColoring({ out: "decomp" });
await xaos.setColoring({ in: "real/imag" });
await xaos.setPlane("inv-lambda-minus-one");
await xaos.setView({ x: "-1.158", y: "-1.071", span: 1.341000000000e+00 });
await sleep(2.000);
overlay.clearScreen();
overlay.setSubtitle({
  "en": "a palette emulator filter, \n(enables color cycling on\ntruecolor displays)",
  "cs": "Palette emulator umožňuje\nrotaci palety i v true-coloru",
  "de": "Ein Palettenemulator macht es möglich,\nauch auf Truecolor-Bildschirmen eine\nPalettenrotation darzustellen.",
  "es": "filtro que emula la paleta\n(permite rotación del color en\ndispositivos truecolor)",
  "fr": "Filtre de rotation de palette\n(active la rotation des couleurs\nen couleurs réelles, 16 bits et plus)",
  "hu": "paletta-emulátor \n(true-color képernyőkön\nszínforgatásra ad módot);",
  "it": "un filtro di emulazione tavolozza, \n(abilita il ciclo dei colori su\nschermi truecolor)",
  "pt": "um filtro de simulação de paleta, \n(habilita a troca de cor no modo de\nexibição truecolor )",
  "ro": "un filtru de emulare a paletei,\n(activeaza ciclarea culorilor pe\nmonitoare truecolor)",
  "ru": "фильтр эмулятора палитры\n(включает циклическое изменение\nцвета на дисплеях истинного цвета)",
  "ar": "مرشّح محاكي لوحة الألوان\n(يتيح تدوير الألوان على شاشات\nالألوان الحقيقية)،",
  "bn": "একটি প্যালেট এমুলেটর ফিল্টার\n(ট্রু-কালার ডিসপ্লেতে কালার সাইক্লিং\nচালু করে),",
  "he": "מסנן מדמה לוח צבעים\n(מאפשר החלפת צבעים מחזורית\nבתצוגות צבע אמיתי),",
  "hi": "एक पैलेट एमुलेटर फ़िल्टर,\n(ट्रू-कलर डिस्प्ले पर रंग साइक्लिंग\nसक्षम करता है)",
  "hy": "ներկապնակի էմուլյացիայի ֆիլտր\n(միացնում է գույների ցիկլը\ntruecolor էկրաններին),",
  "id": "filter emulator palet (mengaktifkan\nsiklus warna pada layar truecolor),",
  "is": "litatöfluhermisía (gerir litahringrás\nmögulega á sannlitsskjám),",
  "ja": "パレットエミュレータフィルタ\n（トゥルーカラー表示で色循環を\n可能にします）、",
  "ko": "팔레트 에뮬레이터 필터\n(트루 컬러 화면에서 색상 순환을\n가능하게 합니다),",
  "nl": "een paletemulatorfilter (maakt\nkleurcycli mogelijk op true-color-\nschermen),",
  "pl": "filtr emulatora palety\n(włącza cykliczną zmianę kolorów\nna wyświetlaczach truecolor),",
  "sk": "emulátor palety\n(umožňuje cyklovanie farieb na\ndisplejoch true-color),",
  "sr": "емулатор палете\n(омогућава циклирање боја на\ntruecolor екранима),",
  "sv": "ett palettemuleringsfilter\n(möjliggör färgvandring på\ntrue color-skärmar),",
  "tr": "bir palet öykünücü filtresi\n(gerçek renkli ekranlarda renk\ndöngüsünü etkinleştirir),",
  "uk": "фільтр емулятора палітри\n(вмикає циклічну зміну кольорів\nна дисплеях truecolor),",
  "vi": "bộ lọc mô phỏng bảng màu\n(bật xoay vòng màu trên màn hình\nmàu thực),",
  "zh": "调色板模拟滤镜\n（在真彩色显示器上\n启用颜色循环），",
  "zh-TW": "調色盤模擬濾鏡\n（可在全彩螢幕上啟用色彩循環），",
}, { pos: "bottom", align: "center" });
await xaos.setFilter("emboss", false);
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "a true color filter, (creates\ntrue-color images on 8bpp displays).",
  "cs": "Poslední filtr emuluje\ntrue-color.",
  "de": "Ein Truecolor-Filter erlaubt es Ihnen,\nauch auf 8-Bit-Bildschirmen Echtfarb-\nDarstellungen zu erzeugen.",
  "es": "filtro true color (permite\ngenerar imagenes true color en\ndispositivos de 8bpp).",
  "fr": "Un filtre 24 bit (génère\ndes images en couleurs réelles\navec un affichage en 256 couleurs)",
  "hu": "true-color szűrő\n(true-color képeket generál\n8 bites színmélységnél is).",
  "it": "un filtro truecolor, (crea\nimmagini truecolor su schermi con 8bpp).",
  "pt": "um filtro true color, (cria\nimagens true-color em exibições 8bpp).",
  "ro": "un filtru true color, (creaza\nimagini true-color pe monitoare 8bpp).",
  "ru": "фильтр истинного цвета (создаёт\nизображения истинного цвета на дисплеях 8bpp).",
  "ar": "مرشّح الألوان الحقيقية (ينشئ\nصوراً بألوان حقيقية على شاشات 8bpp).",
  "bn": "একটি ট্রু-কালার ফিল্টার (8bpp ডিসপ্লেতে\nট্রু-কালার ছবি তৈরি করে)।",
  "he": "ומסנן צבע אמיתי (יוצר תמונות\nבצבע אמיתי בתצוגות 8bpp).",
  "hi": "एक ट्रू-कलर फ़िल्टर (8bpp डिस्प्ले\nपर ट्रू-कलर छवियाँ बनाता है)।",
  "hy": "true color ֆիլտր (ստեղծում է\ntrue-color պատկերներ 8bpp էկրաններին)։",
  "id": "filter true color (membuat gambar\ntrue-color pada layar 8bpp).",
  "is": "sannlitssía (býr til sannlitsmyndir\ná 8bpp skjám).",
  "ja": "トゥルーカラーフィルタ\n（8bpp表示でトゥルーカラー画像を\n作成します）。",
  "ko": "트루 컬러 필터 (8bpp 화면에서\n트루 컬러 이미지를 만듭니다).",
  "nl": "een true-color-filter (maakt true-color-\nbeelden op 8bpp-schermen).",
  "pl": "filtr true color (tworzy obrazy\ntrue-color na wyświetlaczach 8bpp).",
  "sk": "filter true-color (vytvára obrazy\nv pravých farbách na 8bpp displejoch).",
  "sr": "true-color филтер (прави true-color\nслике на 8bpp екранима).",
  "sv": "ett true color-filter (skapar\ntrue color-bilder på 8bpp-skärmar).",
  "tr": "bir gerçek renk filtresi (8bpp ekranlarda\ngerçek renkli görüntüler oluşturur).",
  "uk": "фільтр true color (створює зображення\ntrue-color на дисплеях 8bpp).",
  "vi": "bộ lọc màu thực (tạo ảnh màu thực\ntrên màn hình 8bpp).",
  "zh": "以及真彩色滤镜\n（在 8bpp 显示器上生成真彩色图像）。",
  "zh-TW": "全彩濾鏡（可在 8 位元色深螢幕上\n產生全彩影像）。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
await xaos.reset();
await xaos.reset();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "Usually, the real part of a point\nin the complex plane is mapped to\nthe x coordinate on the screen; the\nimaginary part is mapped to the y\ncoordinate.",
  "cs": "Normálně realná souřadnice\nbodu odpovídá x-ové souradnici na\nobrazovce a imaginární y-ové",
  "de": "Normalerweise wird der Realteil eines\nBildpunktes auf die X-Achse des Bild-\nschirms abgebildet, der Imaginärteil\nauf die Y-Achse.",
  "es": "Normalmente, la parte real de\nun punto en el plano complejo es mapeada\na la coordenada x de la pantalla; y la\nparte imaginaria es mapeada a la\ncoordenada y:",
  "fr": "Normalement, la partie réelle d'un\npoint est placée sur l'axe des x\net la partie imaginaire sur l'axe Y",
  "hu": "A komplex síkon vizsgálódva egy pont\nvalós részét rendszerint a képernyő\nx-koordinátájához, míg képzetes részét\naz y-koordinátához rendeljük.",
  "it": "Di solito nel piano complesso la\nparte reale di un punto è mappata sulla\ncoordinata x dello schermo mentre la\nparte immaginaria è mappata sulla\ncoordinata y.",
  "pt": "Geralmente, a parte real de um ponto\nno plano complexo é tracejado na\ncoordenada x da tela; a\nparte imaginária na\ncoordenada y.",
  "ro": "De obicei, partea reala a unui punct\ndin planul complex se reprezinta\npe coordonata x de pe ecran; partea\nimaginara se reprezinta pe\ncoordonata y.",
  "ru": "Обычно действительная часть точки\nв комплексной плоскости картографируется\nна координату x на экране; мнимая часть -\nна координату y.",
  "ar": "عادةً يُربط الجزء الحقيقي للنقطة\nفي المستوى المركّب بالإحداثي x،\nوالجزء التخيلي بالإحداثي y\nعلى الشاشة.",
  "bn": "সাধারণত জটিল সমতলে কোনো বিন্দুর\nবাস্তব অংশ পর্দার x স্থানাঙ্কে ও\nকাল্পনিক অংশ y স্থানাঙ্কে\nম্যাপ করা হয়।",
  "he": "בדרך כלל, החלק הממשי של נקודה\nבמישור המרוכב ממופה לציר x\nבמסך; החלק המדומה ממופה\nלציר y.",
  "hi": "आमतौर पर समिश्र तल के बिंदु का\nवास्तविक भाग स्क्रीन के x निर्देशांक\nऔर काल्पनिक भाग y निर्देशांक से\nजुड़ा होता है।",
  "hy": "Սովորաբար կոմպլեքս հարթության կետի\nիրական մասը համապատասխանում է էկրանի\nx կոորդինատին, իսկ կեղծ մասը՝\ny կոորդինատին։",
  "id": "Biasanya bagian riil suatu titik pada\nbidang kompleks dipetakan ke koordinat x\ndan bagian imajiner ke koordinat y.",
  "is": "Venjulega er raunhluti punkts í\ntvinntölusléttunni varpaður á x-hnit\nskjásins og þverhlutinn á y-hnitið.",
  "ja": "通常、複素平面上の点の実部は\n画面のx座標に、虚部はy座標に\n対応付けられます。",
  "ko": "보통 복소평면에서 점의 실수부는\n화면의 x좌표에, 허수부는 y좌표에\n대응됩니다.",
  "nl": "Gewoonlijk wordt het reële deel van een\npunt afgebeeld op de x-coördinaat en\nhet imaginaire deel op de y-coördinaat.",
  "pl": "Zwykle część rzeczywista punktu\nna płaszczyźnie zespolonej odpowiada\nwspółrzędnej x na ekranie, a część\nurojona współrzędnej y.",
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
  "cs": "XaoS má ale i 6 dalších metod",
  "de": "XaoS bietet 6 alternative\nAbbildungsebenen an.",
  "es": "XaoS proporciona 6 modos de\nmapeo alternativos",
  "fr": "XaoS fournit 6 autres façons\nde placer les points dans le plan",
  "hu": "A XaoS program 6 további\nhozzárendelést biztosít.",
  "it": "XaoS fornisce 6 modi alternativi\ndi mappatura",
  "pt": "O XaoS dispõe de 6 modos alternativos\npara mapeamento",
  "ro": "XaoS ofera 6 moduri alternative\nde reprezentare",
  "ru": "XaoS предоставляет 6 альтернативных\nрежимов картографирования",
  "ar": "يوفّر XaoS ستة أوضاع\nإسقاط بديلة.",
  "bn": "XaoS ৬টি বিকল্প\nম্যাপিং মোড প্রদান করে।",
  "he": "XaoS מציעה 6 מצבי\nמיפוי חלופיים:",
  "hi": "XaoS 6 वैकल्पिक मैपिंग मोड\nप्रदान करता है।",
  "hy": "XaoS-ն ունի 6 այլընտրանքային\nարտապատկերման ռեժիմ",
  "id": "XaoS menyediakan 6 mode pemetaan\nalternatif.",
  "is": "XaoS býður upp á 6 aðrar\nvörpunaraðferðir:",
  "ja": "XaoSはこれ以外に6つの\nマッピングモードを備えています。",
  "ko": "XaoS는 6가지 대체 매핑 모드를\n제공합니다.",
  "nl": "XaoS biedt 6 alternatieve\nafbeeldingsmodi.",
  "pl": "XaoS oferuje 6 alternatywnych\ntrybów odwzorowania.",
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
  "cs": "1/mu\n\nKruhová inverse - části z nekonečna\njdou no nuly a nula do nekonečna",
  "de": "1/mu\n\nDies ist eine Inversion. Der unendlich\nferne Punkt wird auf 0 abgebildet und\numgekehrt. Auf diese Art können Sie\nfeststellen, was mit dem Fraktal bei\nunendlichem Herauszoomen passiert.",
  "es": "1/mu\n\nEsta es una inversión - áreas desde\nel infinito pasan a 0 y de 0 al infinito.\nEsto te permite ver que le pasa al fractal\ncuando nos alejamos de él infinitamente.",
  "fr": "1/mu\n\nC'est une inversion - la zone\nà l'infini se retrouve au 0\net inversement.",
  "hu": "1/mü\n\nInverzió. A végtelenhez \"közeli\"\npontokat az origó közelébe, az origó\nkörnyékén lévő pontokat a végtelen\ntávoli pontok \"környékére\"\ntranszformáljuk. A hozzárendelés\nérdekessége, hogy végtelenül le\nlehet kicsinyíteni a fraktált:\nsoha nem \"tűnik el\" a képernyőről.",
  "it": "1/mu\n\nQuesta è un'inversione: le aree\nall'infinito vanno a 0 e 0 è mappato\nall'infinito. In questo modo si vede ciò\nche accade a un frattale quando viene\nrimpicciolito infinitamente.",
  "pt": "1/mu\n\nEsta é uma inversão - áreas do\ninfinito vêm para 0 e 0 é tracejado\npara o infinito. Isso permite ver o que\nacontece a um fractal quando ele é\ninfinitamente reduzido.",
  "ro": "1/mu\n\nAceasta este o inversiune - zone de la\ninfinit sunt aduse la 0 si 0 se reprezinta\nla infinit. Prin aceasta se poate\nvedea ce se intampla cu un fractal\ncand acesta este de-marit (unzoomed)\nde un numar infinit de ori.",
  "ru": "1/mu\n\nЭто инверсия - области из бесконечности\nстремятся к 0, а 0 картографируется в\nбесконечность. Это позволяет увидеть,\nчто происходит с фракталом, когда он\nбесконечно не масштабируется.",
  "ar": "1/mu\n\nهذا عكس (تحويل معكوس) - تأتي مناطق\nاللانهاية إلى 0 ويُحوَّل 0 إلى اللانهاية.\nهذا يتيح لك رؤية ما يحدث للفركتل\nعند تصغيره بلا نهاية.",
  "bn": "1/mu\n\nএটি একটি ইনভার্সন - অসীমের অঞ্চল\n0-তে আসে এবং 0 যায় অসীমে।\nফ্র্যাক্টালকে অসীম আনজুম করলে কী হয়\nতা এতে দেখা যায়।",
  "he": "1/mu\n\nזהו היפוך - אזורים מאינסוף\nמגיעים ל-0 ו-0 ממופה לאינסוף.\nכך רואים מה קורה לפרקטל\nבהתרחקות אינסופית.",
  "hi": "1/mu\n\nयह एक व्युत्क्रमण है - अनंत के क्षेत्र\n0 पर आते हैं और 0 अनंत पर जाता है।\nइससे दिखता है कि अनंत अनज़ूम पर\nफ्रैक्टल कैसा होता है।",
  "hy": "1/mu\n\nՍա ինվերսիա է. անվերջության մասերը\nգալիս են 0, իսկ 0-ն՝ անվերջություն։\nՑույց է տալիս, թե ինչ է լինում\nանվերջ հեռացնելիս։",
  "id": "1/mu\n\nIni adalah inversi: tak hingga dibawa\nke 0 dan 0 dipetakan ke tak hingga.\nIni menunjukkan fraktal saat diperkecil\ntak terhingga.",
  "is": "1/mu\n\nÞetta er umhverfa – svæði frá óendanlegu\nfara í 0 og 0 varpast á óendanlegt.\nSýnir hvað gerist við óendanlega\nútþysjun.",
  "ja": "1/mu\n\n反転変換です。無限遠の領域が0へ、\n0が無限遠へ写ります。\n無限にズームアウトしたときの\nフラクタルの様子が見られます。",
  "ko": "1/mu\n\n반전 변환입니다. 무한대 영역이 0으로,\n0이 무한대로 대응됩니다.\n프랙탈을 무한히 축소했을 때\n무슨 일이 일어나는지 볼 수 있습니다.",
  "nl": "1/mu\n\nDit is een inversie: oneindig komt op 0\nen 0 wordt afgebeeld op oneindig. Zo zie\nje wat er gebeurt als een fractal\noneindig wordt uitgezoomd.",
  "pl": "1/mu\n\nTo inwersja — obszary z nieskończoności\ntrafiają do 0, a 0 do nieskończoności.\nPozwala zobaczyć, co dzieje się z fraktalem\nprzy nieskończonym oddaleniu.",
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
  "cs": "Toto je normální\nMandelbrotova množina",
  "de": "Dies ist eine normal Mandelbrotmenge.",
  "es": "Este el el Mandelbrot normal...",
  "fr": "Mandelbrot classique",
  "hu": "Az eredeti Mandelbrot-halmaz...",
  "it": "Questo è un Mandelbrot normale...",
  "pt": "Este é um Mandelbrot normal...",
  "ro": "Aceasta este o multime Mandelbrot\nnormala...",
  "ru": "Это нормальный Мандельброт...",
  "ar": "هذه مجموعة Mandelbrot عادية...",
  "bn": "এটি একটি সাধারণ Mandelbrot...",
  "he": "זו קבוצת מנדלברוט רגילה...",
  "hi": "यह एक सामान्य मैंडलब्रॉट है...",
  "hy": "Սա սովորական Mandelbrot է...",
  "id": "Ini Mandelbrot normal...",
  "is": "Þetta er venjulegt Mandelbrot...",
  "ja": "これが通常のマンデルブロ集合…",
  "ko": "이것은 일반 만델브로트이고...",
  "nl": "Dit is een normale Mandelbrot...",
  "pl": "To zwykły zbiór Mandelbrota...",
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
  "cs": "A toto po inversi",
  "de": "Diese ist invertiert.",
  "es": "y este el invertido.",
  "fr": "Mandelbrot inversé",
  "hu": "illetve az invertált mása.",
  "it": "...e questo è un Mandelbrot invertito.",
  "pt": "e este é uma invensão.",
  "ro": "si aceasta este una inversata.",
  "ru": "и это инвертированный.",
  "ar": "وهذه مجموعة معكوسة.",
  "bn": "আর এটি একটি উল্টানো (inverted) রূপ।",
  "he": "וזו אחת הפוכה.",
  "hi": "और यह एक व्युत्क्रमित मैंडलब्रॉट है।",
  "hy": "իսկ սա՝ շրջված (ինվերս) տարբերակը։",
  "id": "dan ini versi inversinya.",
  "is": "og þetta er umhverft.",
  "ja": "そしてこれが反転させたものです。",
  "ko": "이것은 반전된 만델브로트입니다.",
  "nl": "en dit is een geïnverteerde.",
  "pl": "a to jego inwersja.",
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
  "cs": "Množina byla ve středu,\nproto je nyní všude kolem a\nnekonečná modrá oblast kolem\nje teď malé kolečko uprostřed",
  "de": "Wie Sie sehen, war die Menge vorher in\nder Bildmitte, jetzt liegt sie am Rand.\nDas unendlich große blaue Gebiet rund\num die Menge wurde auf einen kleinen\nKreis um den Nullpunkt abgebildet.",
  "es": "Como puedes ver, el conjunto estaba\nen el medio y ahora esta alrededor.\nLa infinita área azul alrededor del\nconjunto es mapeada en un pequeño \ncírculo alrededor de 0.",
  "fr": "L'ensemble est maintenant à la\npériphérie alors qu'il était\nau centre de l'écran précédemment.",
  "hu": "A halmaz eredetileg középen volt;\nmost az egészet \"kifordítottuk\".\nA végtelenül nagy külső fekete terület\naz origó környékén lévő eredeti halmaz.",
  "it": "Come si può vedere,\nprima l'insieme era al centro\ne ora si trova tutto intorno.\nL'area blu infinitamente grande intorno\nall'insieme è mappata all'interno del\npiccolo cerchio intorno a 0.",
  "pt": "Como você pode ver, o conjunto estava\nno centro e agora está ao seu redor.\nA área azul infinitamente\ngrande ao redor do conjunto\nestá dentro do pequeno\ncírculo ao redor do 0.",
  "ro": "Dupa cum poti observa, multimea\na fost in mijloc si acum este peste tot.\nZona albastra infinit de mare din\njurul multimii se mapeaza pe cercul mic\ndin jurul punctului 0.",
  "ru": "Как видите, множество было в\nцентре, а теперь оно всё вокруг.\nБесконечно большая синяя\nобласть вокруг множества\nкартографирована в маленький\nкруг около 0.",
  "ar": "كما ترى، كانت المجموعة في المركز\nوالآن تحيط بكل شيء.\nالمنطقة الزرقاء اللانهائية حولها\nتُحوَّل إلى دائرة صغيرة حول 0.",
  "bn": "দেখতেই পাচ্ছেন, সেটটি ছিল কেন্দ্রে,\nএখন তা চারপাশে ছড়িয়ে আছে।\nচারপাশের অসীম নীল অংশটি\n0-এর চারপাশে ছোট বৃত্তে ম্যাপ হয়েছে।",
  "he": "כפי שאפשר לראות, הקבוצה הייתה\nבמרכז וכעת היא מסביב.\nהאזור הכחול האינסופי סביב\nהקבוצה ממופה לעיגול הקטן\nשסביב 0.",
  "hi": "जैसा आप देख सकते हैं, सेट पहले केंद्र\nमें था और अब चारों ओर है।\nसेट के चारों ओर का अनंत नीला क्षेत्र\n0 के आसपास के छोटे वृत्त में\nसिमट गया है।",
  "hy": "Ինչպես տեսնում եք, բազմությունը\nկենտրոնում էր, հիմա՝ ամենուր։\nՇրջապատող անվերջ կապույտ տիրույթը\nհայտնվեց 0-ի շուրջ փոքր շրջանում։",
  "id": "Seperti yang terlihat, himpunan semula\ndi tengah kini di sekeliling. Area biru\ntak terbatas kini berada di lingkaran\nkecil di sekitar 0.",
  "is": "Eins og sést var mengið í miðjunni\nen er nú allt í kring. Óendanlega\nstóra bláa svæðið umhverfis mengið\nvarpast í litla hringinn um 0.",
  "ja": "中央にあった集合が周囲全体に広がり、\n集合の周りにあった無限に広い\n青い領域が、0の周りの小さな円に\n写っていることがわかります。",
  "ko": "보시다시피 가운데에 있던 집합이\n이제 사방으로 펼쳐져 있습니다.\n집합 주변의 무한히 넓은 파란 영역이\n0 주변의 작은 원으로 매핑되었습니다.",
  "nl": "Zoals je ziet lag de set in het midden\nen nu helemaal rondom. Het oneindig\ngrote blauwe gebied is afgebeeld in\nde kleine cirkel rond 0.",
  "pl": "Jak widać, zbiór był w środku,\na teraz jest dookoła. Nieskończenie\nwielki niebieski obszar wokół zbioru\ntrafił do małego koła wokół 0.",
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
  "cs": "Další obrázky budou\npokaždé ukázávny normálně\na po inversi",
  "de": "Die nächsten Bilder werden alle jeweils\nnormal und invertiert dargestellt,\ndamit Sie sehen können, was passiert.",
  "es": "Las próximas imágenes serán\npresentadas en modo normal e inverso\npara demostrarte qué pasa.",
  "fr": "les images suivantes vont être\naffichées successivement en mode\nnormal puis inversé",
  "hu": "A következő néhány képen először\nnormális hozzárendeléssel, majd\ninverzión keresztül láthatjuk a\nszámítások eredményét.",
  "it": "Le prossime immagini verranno\nprima mostrate in modalità normale\ne poi in modalità invertita\nper mostrare ciò che accade.",
  "pt": "As próximas imagens serão\nvistas no modo normal,\ndepois no invertido\npara que você perceba \no que acontece",
  "ro": "Urmatoarele cateva imagini vor fi\naratate in modul normal, si dupa aceea\nin modul inversat pentru ca sa\nvezi ce se intampla",
  "ru": "Следующие несколько изображений\nбудут показаны в обычном, а затем\nв инвертированном режиме, чтобы\nвы могли видеть, что происходит",
  "ar": "ستُعرض الصور القليلة القادمة\nفي الوضع العادي ثم المعكوس\nلتشاهد ما يحدث.",
  "bn": "কী ঘটে তা দেখাতে পরের কয়েকটি ছবি\nপ্রথমে সাধারণ ও পরে ইনভার্টেড মোডে\nদেখানো হবে।",
  "he": "התמונות הבאות יוצגו במצב רגיל\nולאחר מכן במצב הפוך כדי\nשתראו מה קורה.",
  "hi": "अगली कुछ छवियाँ पहले सामान्य और फिर\nव्युत्क्रमित मोड में दिखेंगी ताकि\nआप बदलाव देख सकें।",
  "hy": "Հաջորդ պատկերները կցուցադրվեն\nսովորական, ապա ինվերս ռեժիմում,\nորպեսզի տեսնեք տարբերությունը",
  "id": "Beberapa gambar berikut ditampilkan\nnormal lalu diinversi agar Anda dapat\nmelihat perubahannya.",
  "is": "Næstu myndir verða sýndar fyrst í\nvenjulegum ham og svo umhverfðar\ntil að sýna hvað gerist.",
  "ja": "次のいくつかの画像では、\n通常表示と反転表示を並べて\n変化をお見せします。",
  "ko": "다음 몇 장의 이미지는 변화를\n보여드리기 위해 일반 모드와\n반전 모드로 차례로 표시됩니다.",
  "nl": "De volgende beelden worden eerst\nnormaal en dan geïnverteerd getoond,\nzodat je het verschil kunt zien.",
  "pl": "Kolejne obrazy pokażemy najpierw\nw trybie zwykłym, a potem w inwersji,\naby pokazać różnicę.",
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
  "cs": "1/mu+0.25\n\nZobrazení je podobné inversi, \npouze střed je posunut",
  "de": "1/mu+0.25\n\nDieser Modus ähnelt der Inversion,\naber mit einem verschobenen Zentrum.",
  "es": "1/mu+0.25\n\nEste es otro método invertido,\npero con un centro de inversión\ndiferente.",
  "fr": "1/mu+0.25\n\n\nLe centre d'inversion est déplacé",
  "hu": "1/mü+0.25\n\nSzintén inverzió, csak a pólust\nváltoztattuk meg.",
  "it": "1/mu+0.25\n\nQuesto è un altro modo invertito, ma\ncon un centro di inversione differente.",
  "pt": "1/mu+0.25\n\nEste é um outro modo invertido, mas\ncom um centro diferente de inversão.",
  "ro": "1/mu+0.25\n\nAcesta este alt mod de inversiune, dar\nare un alt centru de inversiune.",
  "ru": "1/mu+0.25\n\nЭто еще один инвертированный режим,\nно с другим центром инверсии.",
  "ar": "1/mu+0.25\n\nهذا وضع معكوس آخر، لكن\nبمركز عكس مختلف.",
  "bn": "1/mu+0.25\n\nএটি আরেকটি ইনভার্টেড মোড,\nতবে এর ইনভার্সন কেন্দ্র আলাদা।",
  "he": "1/mu+0.25\n\nזהו מצב הפוך נוסף, אך עם\nמרכז היפוך שונה.",
  "hi": "1/mu+0.25\n\nयह एक अन्य व्युत्क्रमित मोड है,\nलेकिन अलग व्युत्क्रमण केंद्र के साथ।",
  "hy": "1/mu+0.25\n\nՍա ևս մեկ ինվերս ռեժիմ է,\nբայց ինվերսիայի այլ կենտրոնով։",
  "id": "1/mu+0.25\n\nMode inversi lain, namun dengan pusat\ninversi yang berbeda.",
  "is": "1/mu+0.25\n\nÞetta er önnur umhverfa, en með\naðra miðju umhverfingar.",
  "ja": "1/mu+0.25\n\nこれも反転モードですが、\n反転の中心が異なります。",
  "ko": "1/mu+0.25\n\n또 다른 반전 모드이지만,\n반전 중심이 다릅니다.",
  "nl": "1/mu+0.25\n\nDit is opnieuw een inversiemodus, maar\nmet een ander inversiecentrum.",
  "pl": "1/mu+0.25\n\nTo kolejny tryb inwersji, lecz z innym\nśrodkiem inwersji.",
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
  "cs": "Protože střed je\nna hranici množiny, zobrazila\nse jako nekonečná parabola",
  "de": "Weil der Mittelpunkt jetzt auf dem Rand\nder Mandelbrotmenge liegt, können Sie\nunendlich große parabolische Strukturen\nsehen.",
  "es": "Ya que el centro de inversión \nestá en el límite del conjunto\nMandelbrot, puedes ver infinitos límites\nparabólicos.",
  "fr": "Comme le centre est situé à la\nfrontière de l'ensemble, vous voyez une\ninfinité de frontières paraboliques.",
  "hu": "Mivel az inverzió középpontja\n(pólusa) most a halmaz határán fekszik,\nvégtelen parabolaszerű\nhatárokat láthatunk.",
  "it": "Dato che il centro di inversione cade\nsul confine dell'insieme di Mandelbrot,\nsono ora visibili confini\nparabolici infiniti.",
  "pt": "Como o centro de inversão encontra-se\nnos perímetros do conjunto Mandelbrot,\nvocê consegue ver infinitos perímetros \nparabólicos.",
  "ro": "Fiindca centrul inversiunii se afla\npe granita multimii Mandelbrot,\npoti vedea acum granite parabolice\ninfinite.",
  "ru": "Поскольку центр инверсии лежит\nна границе множества Мандельброта,\nтеперь вы можете видеть бесконечные\nпараболические границы.",
  "ar": "بما أن مركز العكس يقع عند\nحدود مجموعة Mandelbrot،\nيمكنك الآن رؤية حدود\nمكافئية لا نهائية.",
  "bn": "যেহেতু ইনভার্সন কেন্দ্রটি Mandelbrot\nসেটের সীমানায় অবস্থিত, এখন আপনি\nঅসীম প্যারাবোলিক সীমানা দেখতে পাবেন।",
  "he": "מכיוון שמרכז ההיפוך שוכן\nעל גבול קבוצת מנדלברוט,\nניתן כעת לראות גבולות\nפרבוליים אינסופיים.",
  "hi": "चूँकि व्युत्क्रमण केंद्र मैंडलब्रॉट\nसेट की सीमा पर है, इसलिए अब आप\nअनंत परवलयिक सीमाएँ देख सकते हैं।",
  "hy": "Քանի որ ինվերսիայի կենտրոնը\nMandelbrot-ի սահմանին է, հիմա կարող\nեք տեսնել անվերջ պարաբոլիկ սահմաններ։",
  "id": "Karena pusat inversi berada di batas\nhimpunan Mandelbrot, Anda kini melihat\nbatas-batas parabolik tak terhingga.",
  "is": "Þar sem miðja umhverfingar liggur á\njaðri Mandelbrot-mengisins sérðu nú\nóendanlega fleygbogajaðra.",
  "ja": "反転の中心がマンデルブロ集合の\n境界上にあるため、無限に続く\n放物線状の境界を見ることができます。",
  "ko": "반전 중심이 만델브로트 집합의\n경계 위에 놓여 있으므로, 이제 무한한\n포물선 경계를 볼 수 있습니다.",
  "nl": "Omdat het inversiecentrum op de rand\nvan de Mandelbrot-verzameling ligt,\nzie je oneindige parabolische randen.",
  "pl": "Ponieważ środek inwersji leży na brzegu\nzbioru Mandelbrota, widać teraz\nnieskończone brzegi paraboliczne.",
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
  "cs": "Zajímavě skresluje i jiné fraktály,\nprotože robíjí jejich symetrii",
  "de": "Bei anderen Fraktalen treten ebenfalls\ninteressante Effekte auf, weil dieser\nModus normalerweise die Symmetrien\naufbricht.",
  "es": "Tiene un interesante efecto en otros\nfractales, ya que suele romper su simetría.",
  "fr": "L'effet est intéressant sur les\nautres fractales, mais en général elles\nperdent leur symétrie.",
  "hu": "Alkalmazásával más fraktálokon is\nérdekes hatásokat érhetünk el, mivel\naz eljárás megtöri a szimmetriát.",
  "it": "Produce un effetto interessante anche\nsu altri frattali, dato che solitamente\nrompe la loro simmetria.",
  "pt": "Este modo causa um efeito interessante em\noutros fractais, pois ele\nquebra suas simetrias.",
  "ro": "Are un efect interesant si asupra\naltor fractali, deoarece de obicei le strica\nsimetria.",
  "ru": "Это имеет интересный эффект\nи для других фракталов, поскольку\nобычно нарушает их симметрию.",
  "ar": "له أيضاً تأثير مثير على\nالفركتلات الأخرى لأنه عادةً\nيكسر تماثلها.",
  "bn": "অন্যান্য ফ্র্যাক্টালেও এর দারুণ প্রভাব\nআছে, কারণ এটি সাধারণত তাদের\nপ্রতিসাম্য ভেঙে দেয়।",
  "he": "יש לכך השפעה מעניינת גם\nעל פרקטלים אחרים, משום שזה\nלרוב שובר את הסימטריה שלהם.",
  "hi": "इसका अन्य फ्रैक्टल पर भी रोचक प्रभाव\nपड़ता है क्योंकि यह अक्सर उनकी\nसममिति तोड़ देता है।",
  "hy": "Այն հետաքրքիր էֆեկտ ունի նաև այլ\nֆրակտալների վրա, քանի որ սովորաբար\nխախտում է դրանց համաչափությունը։",
  "id": "Ini juga memberi efek menarik pada\nfraktal lain karena biasanya memecah\nsimetrinya.",
  "is": "Hún hefur líka áhugaverð áhrif á aðra\nfraktala, því hún brýtur oft samhverfu\nþeirra.",
  "ja": "通常は対称性を崩すため、\n他のフラクタルにも面白い効果を\nもたらします。",
  "ko": "보통 대칭성을 깨뜨리기 때문에\n다른 프랙탈에도 흥미로운 효과를\n줍니다.",
  "nl": "Het heeft ook een boeiend effect op\nandere fractals, omdat het meestal hun\nsymmetrie doorbreekt.",
  "pl": "Ma to ciekawy wpływ też na inne\nfraktale, bo zwykle łamie ich symetrię.",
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
  "cs": "Zobrazení lambda",
  "de": "Eine völlig andere Darstellung\nergibt die lambda-Ebene.",
  "es": "El plano lambda procura una vista\ncompletamente diferente.",
  "fr": "les plans lambda forment une vue\ncomplètement differente",
  "hu": "A lambda-sík egy egészen más\nnézetből mutatja a számított fraktált.",
  "it": "Il piano lambda fornisce una\nvisione completamente diversa.",
  "pt": "O plano lambda oferece uma\nvisão completamente diferente.",
  "ro": "Planul lambda ofera o vedere\ncomplet diferita.",
  "ru": "Лямбда-плоскость обеспечивает\nсовершенно другой вид.",
  "ar": "يوفّر مستوى lambda\nمنظوراً مختلفاً تماماً.",
  "bn": "lambda সমতল সম্পূর্ণ ভিন্ন\nএকটি দৃশ্য প্রদান করে।",
  "he": "מישור למבדה מספק\nמבט שונה לחלוטין.",
  "hi": "लैम्ब्डा तल एक बिल्कुल\nअलग दृश्य प्रदान करता है।",
  "hy": "Lambda հարթությունը տալիս է լիովին\nտարբեր տեսք։",
  "id": "Bidang lambda memberikan sudut pandang\nyang sama sekali berbeda.",
  "is": "Lambda-sléttan veitir allt\naðra sýn.",
  "ja": "ラムダ平面はまったく異なる\n見え方を提供します。",
  "ko": "람다 평면은 완전히 다른 모습을\n보여줍니다.",
  "nl": "Het lambda-vlak biedt een compleet\nander beeld.",
  "pl": "Płaszczyzna lambda daje zupełnie\ninny widok.",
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
  "cs": "1/lambda\n\nKombinace inverze a lambdy",
  "de": "1/lambda\n\nDies ist eine Kombination der Inversion\nmit der lambda-Ebene.",
  "es": "1/lambda\n\nEsta es una combinación de\nInversión y el plano lambda.",
  "fr": "1/lambda\n\nla combinaison des plans lambda\net de l'inversion",
  "hu": "1/lambda\n\nA lambda-sík és\naz inverzió kombinációja.",
  "it": "1/lambda\n\nQuesta è una combinazione tra il piano\ninvertito e il piano lambda.",
  "pt": "1/lambda\n\nEsta é uma combinação de\ninversão e o plano lambda.",
  "ro": "1/lambda\n\nAceasta este o combinatie a\ninversiunii cu planul lambda.",
  "ru": "1/лямбда\n\nЭто комбинация инверсии\nи лямбда-плоскости.",
  "ar": "1/lambda\n\nهذا مزيج من\nالعكس ومستوى lambda.",
  "bn": "1/lambda\n\nএটি ইনভার্সন ও lambda সমতলের\nসমন্বয়।",
  "he": "1/lambda\n\nזהו שילוב של היפוך\nושל מישור למבדה.",
  "hi": "1/lambda\n\nयह व्युत्क्रमण और लैम्ब्डा तल\nका संयोजन है।",
  "hy": "1/lambda\n\nՍա ինվերսիայի և lambda հարթության\nհամադրությունն է։",
  "id": "1/lambda\n\nIni adalah gabungan antara inversi\ndan bidang lambda.",
  "is": "1/lambda\n\nÞetta er samsetning af umhverfingu\nog lambda-sléttunni.",
  "ja": "1/lambda\n\n反転とラムダ平面の\n組み合わせです。",
  "ko": "1/lambda\n\n반전과 람다 평면을\n결합한 모드입니다.",
  "nl": "1/lambda\n\nDit is een combinatie van inversie\nen het lambda-vlak.",
  "pl": "1/lambda\n\nTo połączenie inwersji\ni płaszczyzny lambda.",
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
  "cs": "1/(lambda-1)\n\nKombinace inverze,\nposunutí a lambdy",
  "de": "1/(lambda-1)\n\nDies ist eine Kombination der\nInversion mit einer Verschiebung\nin der lambda-Ebene.",
  "es": "1/(lambda-1)\n\nEsta es una combinación de lambda,\nmovimiento e inversión.",
  "fr": "1/(lambda-1)\n\nla combinaison de lambda,\ndéplacement et inversion",
  "hu": "1/(lambda-1)\n\nA lambda-sík, egy eltolás és\naz inverzió kombinációja.",
  "it": "1/(lambda-1)\n\nQuesta è una combinazione tra piano\nlambda, spostamento e inversione.",
  "pt": "1/(lambda-1)\n\nEsta é uma combinação de lambda,\nmovimento, e inversão.",
  "ro": "1/(lambda-1)\n\nAceasta este o combinatie de lambda,\nmiscare, si inversiune.",
  "ru": "1/(лямбда-1)\n\nЭто комбинация лямбды,\nдвижения и инверсии.",
  "ar": "1/(lambda-1)\n\nهذا مزيج من lambda\nوالإزاحة والعكس.",
  "bn": "1/(lambda-1)\n\nএটি lambda, সরণ এবং ইনভার্সনের\nসমন্বয়।",
  "he": "1/(lambda-1)\n\nזהו שילוב של למבדה,\nהזזה והיפוך.",
  "hi": "1/(lambda-1)\n\nयह लैम्ब्डा, स्थानांतरण और\nव्युत्क्रमण का संयोजन है।",
  "hy": "1/(lambda-1)\n\nՍա lambda-ի, տեղաշարժի և ինվերսիայի\nհամադրությունն է։",
  "id": "1/(lambda-1)\n\nIni adalah gabungan lambda, pergeseran,\ndan inversi.",
  "is": "1/(lambda-1)\n\nÞetta er samsetning af lambda,\nfærslu og umhverfingu.",
  "ja": "1/(lambda-1)\n\nラムダ平面、平行移動、反転の\n組み合わせです。",
  "ko": "1/(lambda-1)\n\n람다 평면, 이동, 반전을\n결합한 모드입니다.",
  "nl": "1/(lambda-1)\n\nDit is een combinatie van lambda,\nverschuiving en inversie.",
  "pl": "1/(lambda-1)\n\nTo połączenie płaszczyzny lambda,\nprzesunięcia i inwersji.",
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
  "cs": "Způsobuje zajímavou\ndeformaci Mandelbrotovy množiny",
  "de": "Sie bewirkt eine sehr interessante\nVerformung der Mandelbrotmenge.",
  "es": "Proporciona una muy interesante\ndeformación del conjunto Mandelbrot.",
  "fr": "l'effet sur Mandelbrot\nest très intéressant",
  "hu": "Ez az eljárás nagyon érdekesen\nváltoztatja meg a Mandelbrot-halmazt.",
  "it": "Fornisce una deformazione molto\ninteressante dell'insieme di Mandelbrot.",
  "pt": "Ela causa uma deformação muito\ninteressante no conjunto Mandelbrot.",
  "ro": "Ofera o deformare foarte\ninteresanta a multimii Mandelbrot.",
  "ru": "Это даёт очень интересную\nдеформацию множества Мандельброта.",
  "ar": "يعطي تشويهاً مثيراً جداً\nللاهتمام لمجموعة Mandelbrot.",
  "bn": "এটি Mandelbrot সেটের খুব\nআকর্ষণীয় বিকৃতি তৈরি করে।",
  "he": "הוא יוצר עיוות מעניין מאוד\nשל קבוצת מנדלברוט.",
  "hi": "यह मैंडलब्रॉट सेट का बहुत रोचक\nविरूपण देता है।",
  "hy": "Այն տալիս է Mandelbrot-ի բազմության\nշատ հետաքրքիր ձևափոխություն։",
  "id": "Hasilnya adalah deformasi himpunan\nMandelbrot yang sangat menarik.",
  "is": "Hún gefur mjög áhugaverða aflögun\ná Mandelbrot-menginu.",
  "ja": "マンデルブロ集合が\n非常に興味深く変形します。",
  "ko": "만델브로트 집합을 매우 흥미롭게\n변형시킵니다.",
  "nl": "Dat geeft een zeer interessante\nvervorming van de Mandelbrot-set.",
  "pl": "Daje to bardzo ciekawą deformację\nzbioru Mandelbrota.",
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
  "cs": "1/(mu-1.40115)\n\nA opět inverze s posunitím,\nnyní posunuta do speciálního\nbodu Mandelbrotovy množiny.\nV okolí tohoto bodu je množina\nsoběpodobná. Toto skreslení\nzvětšuje tuto část",
  "de": "1/(mu-1.40115)\n\nDies ist wiederum eine Inversion mit\nverschobenem Zentrum. Der Mittelpunkt\nist nun der Feigenbaum-Punkt, an dem\ndie Menge selbstähnlich ist. Details\nrund um diesen Punkt werden stark\nvergrößert.",
  "es": "1/(mu-1.40115)\n\nEste es, otra vez, una inversión con el\ncentro desplazado. El centro se encuentra \nubicado en puntos Feigenbaum - puntos donde\nel comjunto Mandelbrot es autosimilar. Esto\namplia altamente los detalles alrededor del\npunto.",
  "fr": "1/(mu-1.40115)\n\nUne inversion avec le centre déplacé\nsur un point de Feigenbaum - point\noù Mandelbrot est auto-similaire.\nCela augmente énormément\nles détails autour de ce point",
  "hu": "1/(mü-1.40115)\n\nSzintén inverzió, de a pólust\nmost egy Feigenbaum-pontba toltuk el.\n(A Mandelbrot-halmaz a\nFeigenbaum-pontokban kvázi-önhasonló.)\nAz önhasonlóság így\njobban vizsgálható.",
  "it": "1/(mu-1.40115)\n\nQuesta è ancora una inversione con un\ncentro spostato. Il centro è ora piazzato\ndentro i punti di Feigenbaum, punti\nnei quali l'insieme di Mandelbrot è\nautosomigliante. Ciò esalta enormemente\ni dettagli intorno a questo punto.",
  "pt": "1/(mu-1.40115)\n\nNovamente, uma inversão com um centro\nmovido.  Agora o centro encontra-se\ndentro dos pontos Feigenbaum - pontos\nonde  conjunto Mandelbrot é \nautossemelhante. Os detalhes altamente\nmagníficos estão ao redor desse ponto.",
  "ro": "1/(mu-1.40115)\n\nAceasta este din nou o inversiune\ncu un centru mutat. Centrul este acum\nplasat in puncte Feigenbaum - puncte\nunde multimea Mandelbrot este auto-\nsimilara. Acest lucru mareste foarte tare\ndetaliile din jurul acestui punct.",
  "ru": "1/(mu-1.40115)\n\nЭто опять-таки инверсия с перемещённым\nцентром. Центр теперь помещён в точки\nФейгенбаума - точки, в которых множество\nМандельброта является автомодельным\n(самоподобным). Это сильно увеличивает\nдетали вокруг этой точки.",
  "ar": "1/(mu-1.40115)\n\nهذا أيضاً عكس بمركز مُزاح.\nيوضع المركز الآن في نقاط Feigenbaum -\nوهي نقاط تشابه ذاتي لمجموعة Mandelbrot.\nهذا يكبّر التفاصيل حولها كثيراً.",
  "bn": "1/(mu-1.40115)\n\nএটিও সরানো কেন্দ্রসহ ইনভার্সন।\nকেন্দ্রটি এখন Feigenbaum বিন্দুতে -\nযেখানে Mandelbrot সেট স্ব-সদৃশ।\nএটি এই বিন্দুর বিবরণ বহুগুণ বড় করে।",
  "he": "1/(mu-1.40115)\n\nשוב היפוך עם מרכז מוזז.\nהמרכז ממוקם כעת בנקודות\nפייגנבאום - נקודות שבהן לקבוצה\nיש דמיון עצמי. כך הפרטים סביב\nהנקודה מוגדלים מאוד.",
  "hi": "1/(mu-1.40115)\n\nयह फिर से खिसके केंद्र वाला व्युत्क्रमण\nहै। केंद्र अब फ़ाइगेनबॉम बिंदुओं पर\nहै - जहाँ सेट स्व-समान होता है।\nइससे यहाँ के विवरण बहुत बड़े दिखते हैं।",
  "hy": "1/(mu-1.40115)\n\nԿրկին ինվերսիա է տեղաշարժված\nկենտրոնով՝ Feigenbaum-ի կետում,\nորտեղ Mandelbrot-ը ինքնանման է։\nԱյն խիստ մեծացնում է մանրամասները։",
  "id": "1/(mu-1.40115)\n\nLagi-lagi inversi dengan pusat digeser.\nPusatnya di titik Feigenbaum, tempat\nhimpunan mirip diri, sehingga detail di\nsekitarnya sangat diperbesar.",
  "is": "1/(mu-1.40115)\n\nAftur umhverfa með færðri miðju.\nMiðjan er nú í Feigenbaum-punkti þar\nsem Mandelbrot-mengið er sjálfslíkt.\nÞetta stækkar smáatriðin þar verulega.",
  "ja": "1/(mu-1.40115)\n\nこれも中心をずらした反転です。\n中心はファイゲンバウム点（集合が\n自己相似になる点）に置かれ、\nその周囲の細部が大きく拡大されます。",
  "ko": "1/(mu-1.40115)\n\n이 역시 중심을 옮긴 반전입니다.\n중심을 파이겐바움 점(집합이 자기\n유사해지는 점)에 두어, 이 점 주변의\n세부 모습을 크게 확대합니다.",
  "nl": "1/(mu-1.40115)\n\nOpnieuw een inversie met verschoven\ncentrum. Dit ligt nu op Feigenbaum-\npunten waar de set zelfgelijkend is.\nZo worden de details sterk vergroot.",
  "pl": "1/(mu-1.40115)\n\nTo znów inwersja z przesuniętym środkiem.\nŚrodek leży teraz w punkcie Feigenbauma,\ngdzie zbiór Mandelbrota jest samopodobny.\nTo silnie powiększa detale wokół niego.",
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
await xaos.reset();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "XaoS features overview\n\nAnimations and position files",
  "cs": "Ukládání a přehrávání\nanimací",
  "de": "Überblick: Features von XaoS\n\nAnimations- und Positions-Dateien",
  "es": "Características de XaoS\n\nFicheros de posición y animaciones",
  "fr": "Présentation des fonctions de XaoS\n\nFichier d'animations et de positions",
  "hu": "Mit tud a XaoS...?\n\nAnimációk és pozíciófájlok",
  "it": "Panoramica delle caratteristiche di XaoS\n\nAnimazioni e file di posizione",
  "pt": "Resumo das características do XaoS \n\nAnimações e arquivos de posição",
  "ro": "Privire generala\na caracteristicilor XaoS\n\nFisiere de animatii si de pozitie",
  "ru": "Обзор возможностей XaoS\n\nФайлы анимаций и позиций",
  "ar": "نظرة عامة على ميزات XaoS\n\nالرسوم المتحركة وملفات المواضع",
  "bn": "XaoS-এর বৈশিষ্ট্য পরিচিতি\n\nঅ্যানিমেশন ও অবস্থান ফাইল",
  "he": "סקירת תכונות XaoS\n\nאנימציות וקובצי מיקום",
  "hi": "XaoS विशेषताओं का अवलोकन\n\nएनीमेशन और स्थिति फ़ाइलें",
  "hy": "XaoS-ի հնարավորությունների ամփոփում\n\nԱնիմացիաներ և դիրքի ֆայլեր",
  "id": "Ringkasan fitur XaoS\n\nAnimasi dan berkas posisi",
  "is": "Yfirlit yfir eiginleika XaoS\n\nHreyfimyndir og staðsetningarskrár",
  "ja": "XaoSの機能概要\n\nアニメーションと位置ファイル",
  "ko": "XaoS 기능 개요\n\n애니메이션과 위치 파일",
  "nl": "Overzicht van XaoS-functies\n\nAnimaties en positiebestanden",
  "pl": "Przegląd funkcji XaoS\n\nAnimacje i pliki pozycji",
  "sk": "Prehľad funkcií XaoS\n\nAnimácie a súbory pozícií",
  "sr": "Преглед могућности XaoS-а\n\nАнимације и датотеке позиција",
  "sv": "Översikt över XaoS funktioner\n\nAnimationer och positionsfiler",
  "tr": "XaoS özelliklerine genel bakış\n\nAnimasyonlar ve konum dosyaları",
  "uk": "Огляд можливостей XaoS\n\nАнімації та файли позицій",
  "vi": "Tổng quan tính năng của XaoS\n\nHoạt ảnh và tệp vị trí",
  "zh": "XaoS 功能概览\n\n动画与位置文件",
  "zh-TW": "XaoS 功能總覽\n\n動畫與位置檔",
}, { pos: "bottom", align: "center" });
await sleep(4.000);
overlay.clearScreen();
overlay.setSubtitle({
  "en": "As you have probably noticed,\nXaoS is able to replay animations\nand tutorials.",
  "cs": "Možná jste si už všimli,\nže XaoS umí přehrávat animace.",
  "de": "Wie Sie wahrscheinlich gemerkt haben,\nkann XaoS aufgezeichnete Animationen\nund Tutorials wiedergeben.",
  "es": "Como probablemente has notado, XaoS\nes capaz de repetir animaciones y\ntutoriales.",
  "fr": "Comme vous l'avez remarqué, XaoS\nest capable de rejouer des animations\net des formations",
  "hu": "Talán észrevetted már, hogy\na XaoS program képes animációk és\nbemutatók, leírások visszajátszására.",
  "it": "Come probabilmente avrete notato,\nXaoS è in grado di riprodurre guide\ne animazioni.",
  "pt": "Como você deve ter notado,\no XaoS é capaz de repetir as animações\ne tutoriais.",
  "ro": "Dupa cum ati observat,\nXaoS poate reda animatii si\ntutoriale.",
  "ru": "Как вы, наверное, заметили, XaoS\nможет воспроизводить анимацию\nи учебные материалы.",
  "ar": "كما لاحظت على الأرجح،\nيمكن لبرنامج XaoS إعادة تشغيل\nالرسوم المتحركة والدروس التعليمية.",
  "bn": "আপনি হয়তো লক্ষ করেছেন,\nXaoS অ্যানিমেশন ও টিউটোরিয়াল\nপুনরায় চালাতে পারে।",
  "he": "כפי שכנראה שמתם לב,\nXaoS מסוגלת להפעיל אנימציות\nומדריכים.",
  "hi": "जैसा कि आपने शायद देखा होगा,\nXaoS एनीमेशन और ट्यूटोरियल\nदोबारा चला सकता है।",
  "hy": "Ինչպես հավանաբար նկատեցիք,\nXaoS-ը կարող է վերարտադրել\nանիմացիաներ և ձեռնարկներ։",
  "id": "Seperti yang mungkin sudah Anda sadari,\nXaoS mampu memutar ulang animasi\ndan tutorial.",
  "is": "Eins og þú hefur líklega tekið eftir\ngetur XaoS spilað hreyfimyndir\nog kennsluefni.",
  "ja": "お気づきかもしれませんが、\nXaoSはアニメーションや\nチュートリアルを再生できます。",
  "ko": "아마 눈치채셨겠지만,\nXaoS는 애니메이션과\n튜토리얼을 재생할 수 있습니다.",
  "nl": "Zoals je waarschijnlijk hebt gemerkt,\nkan XaoS animaties en lessen\nopnieuw afspelen.",
  "pl": "Jak pewnie zauważyłeś,\nXaoS potrafi odtwarzać animacje\ni samouczki.",
  "sk": "Ako ste si už asi všimli,\nXaoS dokáže prehrávať animácie\na tutoriály.",
  "sr": "Као што сте вероватно приметили,\nXaoS може да пушта анимације\nи туторијале.",
  "sv": "Som du säkert har märkt kan\nXaoS spela upp animationer\noch handledningar.",
  "tr": "Muhtemelen fark ettiğiniz gibi,\nXaoS animasyonları ve eğitimleri\nyeniden oynatabilir.",
  "uk": "Як ви, мабуть, помітили,\nXaoS уміє відтворювати анімації\nта навчальні посібники.",
  "vi": "Có lẽ bạn đã nhận thấy,\nXaoS có thể phát lại các hoạt ảnh\nvà bài hướng dẫn.",
  "zh": "你可能已经注意到，\nXaoS 能够重放动画\n和教程。",
  "zh-TW": "您可能已經注意到了，\nXaoS 能夠重播動畫與教學。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "They can be recorded directly\nfrom XaoS,",
  "cs": "Ty je možné vytvářet přímo\nv XaoSovi",
  "de": "Die Aufzeichnung erfolgt direkt in XaoS.",
  "es": "Deben ser grabados directamente\ndesde Xaos,",
  "fr": "Elles peuvent être enregistrées\ndirectement depuis XaoS",
  "hu": "Ezeket közvetlenül a XaoS\nsegítségével rögzítettük.",
  "it": "Possono essere registrati\ndirettamente da XaoS,",
  "pt": "Eles podem ser gravados diretamente\ndo XaoS,",
  "ro": "Ele se pot incarca direct\ndin XaoS,",
  "ru": "Они могут быть записаны\nнепосредственно из XaoS,",
  "ar": "يمكن تسجيلها مباشرة\nمن داخل XaoS،",
  "bn": "এগুলো সরাসরি XaoS থেকেই\nরেকর্ড করা যায়,",
  "he": "ניתן להקליט אותם ישירות\nמתוך XaoS,",
  "hi": "इन्हें सीधे XaoS से\nरिकॉर्ड किया जा सकता है,",
  "hy": "Դրանք կարելի է ձայնագրել\nուղղակիորեն XaoS-ից,",
  "id": "Semuanya dapat direkam langsung\ndari XaoS,",
  "is": "Hægt er að taka þær upp beint\ní XaoS,",
  "ja": "これらはXaoSから\n直接録画できます。",
  "ko": "이들은 XaoS에서 직접\n녹화할 수 있습니다.",
  "nl": "Ze kunnen rechtstreeks in XaoS\nworden opgenomen,",
  "pl": "Można je nagrywać bezpośrednio\nw programie XaoS,",
  "sk": "Dajú sa nahrávať priamo\nv programe XaoS,",
  "sr": "Оне се могу снимати директно\nиз програма XaoS,",
  "sv": "De kan spelas in direkt\nfrån XaoS,",
  "tr": "Bunlar doğrudan XaoS içinden\nkaydedilebilir,",
  "uk": "Їх можна записувати безпосередньо\nу XaoS,",
  "vi": "Chúng có thể được ghi trực tiếp\ntừ XaoS,",
  "zh": "它们可以直接在 XaoS 中录制，",
  "zh-TW": "這些內容可以直接在\nXaoS 中錄製，",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("mandel");
await xaos.setZoomSpeed(1.0000);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setSolidGuessRange(3);
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.75", y: "0", span: 2.500000000000e+00 });
await sleep(3.276);
await xaos.setZoomCenter("0", "0");
await xaos.setContinuousZoom(1);
await sleep(0.000);
await xaos.setZoomCenter("-0.096656976744186004404", "-0.97500000000000006274");
await sleep(0.023);
await xaos.setZoomCenter("-0.086134620573665520533", "-0.97499999999999993725");
await sleep(2.255);
await xaos.setZoomCenter("-0.089856066542531838528", "-0.97499999999999999113");
await sleep(0.985);
await xaos.setZoomCenter("-0.092167141284922289601", "-0.97499999999999998327");
await sleep(0.022);
await xaos.setZoomCenter("-0.092167141284922307653", "-0.97229372799475250247");
await sleep(0.033);
await xaos.setZoomCenter("-0.092167141284922306623", "-0.96962982461643588755");
await sleep(0.018);
await xaos.setZoomCenter("-0.092167141284922299792", "-0.96435152768104922291");
await sleep(0.022);
await xaos.setZoomCenter("-0.092167141284922294154", "-0.9591243989587320997");
await sleep(0.032);
await xaos.setZoomCenter("-0.094335493813460100142", "-0.94626382534119757165");
await sleep(0.013);
await xaos.setZoomCenter("-0.094335493813460103828", "-0.94114713963894691391");
await sleep(0.022);
await xaos.setZoomCenter("-0.096466554388078681182", "-0.9335635033872007665");
await sleep(0.038);
await xaos.setZoomCenter("-0.098562610435358206397", "-0.93107714724835884601");
await sleep(0.011);
await xaos.setZoomCenter("-0.098562610435358203253", "-0.92613763560711356192");
await sleep(0.020);
await xaos.setZoomCenter("-0.10062554650639343569", "-0.92369056661250625162");
await sleep(0.023);
await xaos.setZoomCenter("-0.10266539480322424887", "-0.92127088449488625288");
await sleep(0.034);
await xaos.setZoomCenter("-0.10266539480322425424", "-0.91888997743035477574");
await sleep(0.032);
await xaos.setZoomCenter("-0.10464107274629004226", "-0.91888997743035478381");
await sleep(0.023);
await xaos.setZoomCenter("-0.10464107274629005386", "-0.91657169828426876871");
await sleep(0.023);
await xaos.setZoomCenter("-0.10464107274629004724", "-0.91428161439910777283");
await sleep(0.091);
await xaos.setZoomCenter("-0.1046410727462900531", "-0.91647412801416771949");
await sleep(0.034);
await xaos.setZoomCenter("-0.10464107274629005516", "-0.91863010911138155267");
await sleep(0.034);
await xaos.setZoomCenter("-0.10464107274629004575", "-0.9207497667927464609");
await sleep(0.024);
await xaos.setZoomCenter("-0.10464107274629004117", "-0.92284810140001263118");
await sleep(1.373);
await xaos.setZoomCenter("-0.10464107274629004193", "-0.92392426289888777421");
await sleep(5.187);
await xaos.setZoomCenter("-0.1045680896809204386", "-0.92392426289888777356");
await sleep(0.019);
await xaos.setZoomCenter("-0.10456808968092043846", "-0.9240103170444490013");
await sleep(0.114);
await xaos.setZoomCenter("-0.10456808968092043848", "-0.92392904529252773208");
await sleep(0.013);
await xaos.setZoomCenter("-0.10463610972525641385", "-0.92392904529252773202");
await sleep(0.036);
await xaos.setZoomCenter("-0.10456928574754863987", "-0.92392904529252773213");
await sleep(0.032);
await xaos.setZoomCenter("-0.10456928574754864001", "-0.92400722638623318316");
await sleep(0.024);
await xaos.setZoomCenter("-0.10450430093776641816", "-0.92423848267483750307");
await sleep(0.015);
await xaos.setZoomCenter("-0.10437499536681364745", "-0.92454524899489097306");
await sleep(0.031);
await xaos.setZoomCenter("-0.10437499536681364778", "-0.92477188729965671324");
await sleep(0.015);
await xaos.setZoomCenter("-0.10431179136840154066", "-0.92507177937488105482");
await sleep(0.023);
await xaos.setZoomCenter("-0.10424933980518617013", "-0.92544218174981359739");
await sleep(0.025);
await xaos.setZoomCenter("-0.1041260402053012239", "-0.92588095825699037169");
await sleep(0.017);
await xaos.setZoomCenter("-0.10418732747839525763", "-0.92631715457308032345");
await sleep(0.029);
await xaos.setZoomCenter("-0.10430797588070833511", "-0.92674649647372548165");
await sleep(0.028);
await xaos.setZoomCenter("-0.104427019668399243", "-0.92695831231665137183");
await sleep(0.013);
await xaos.setZoomCenter("-0.10454524492732944229", "-0.92695831231665137216");
await sleep(0.031);
await xaos.setZoomCenter("-0.10460361479346170456", "-0.92695831231665137205");
await sleep(0.040);
await xaos.setZoomCenter("-0.10466072234405435345", "-0.92695831231665137189");
await sleep(0.014);
await xaos.setZoomCenter("-0.104717491154444327", "-0.92695831231665137199");
await sleep(1.436);
await xaos.setContinuousZoom(0);
await sleep(0.047);
await xaos.setZoomCenter("-0.104717491154444327", "-0.92692540461524138907");
await sleep(0.311);
await xaos.setZoomCenter("-0.10474235329242240593", "-0.92692540461524138901");
await sleep(0.012);
await xaos.morphView({ x: "-0.1060043", y: "-0.9240195", span: 5.870556000000e-03 }, { duration: 0.027, easing: ease.smoothInOut });
await xaos.setZoomCenter("-0.10471762603288151407", "-0.92689613643037024545");
await sleep(0.019);
await xaos.setZoomCenter("-0.10474224241252057209", "-0.9268962044959454031");
await xaos.morphView({ x: "-0.1059933", y: "-0.9240736", span: 5.819776000000e-03 }, { duration: 0.026, easing: ease.smoothInOut });
await xaos.morphView({ x: "-0.1059634", y: "-0.9241149", span: 5.794696000000e-03 }, { duration: 0.013, easing: ease.smoothInOut });
await xaos.setZoomCenter("-0.10471773211537884042", "-0.92689630529909075053");
await sleep(0.023);
await xaos.setZoomCenter("-0.10474211076316318821", "-0.92689636065932105852");
await xaos.morphView({ x: "-0.1059571", y: "-0.924158", span: 5.764871000000e-03 }, { duration: 0.027, easing: ease.smoothInOut });
await xaos.setZoomCenter("-0.10474203171628931061", "-0.92689645442526800301");
await xaos.morphView({ x: "-0.1059288", y: "-0.9241959", span: 5.745855000000e-03 }, { duration: 0.019, easing: ease.smoothInOut });
await xaos.morphView({ x: "-0.1059022", y: "-0.9242299", span: 5.734698000000e-03 }, { duration: 0.013, easing: ease.smoothInOut });
await xaos.setZoomCenter("-0.1047419517168699003", "-0.92689654932113102768");
await sleep(0.020);
await xaos.morphView({ x: "-0.105875", y: "-0.9242656", span: 5.719419000000e-03 }, { duration: 0.011, easing: ease.smoothInOut });
await xaos.setZoomCenter("-0.10474192472430625939", "-0.92683940720794162816");
await sleep(0.032);
await xaos.setZoomCenter("-0.10474191706643314056", "-0.92686801244156271414");
await xaos.morphView({ x: "-0.1058482", y: "-0.9243577", span: 5.705357000000e-03 }, { duration: 0.029, easing: ease.smoothInOut });
await xaos.setZoomCenter("-0.1047418739066415781", "-0.92686811483444752436");
await xaos.morphView({ x: "-0.105823", y: "-0.9244172", span: 5.699712000000e-03 }, { duration: 0.027, easing: ease.smoothInOut });
await xaos.setZoomCenter("-0.10474185011120396613", "-0.92683967272767116838");
await xaos.morphView({ x: "-0.1057986", y: "-0.9244751", span: 5.697701000000e-03 }, { duration: 0.030, easing: ease.smoothInOut });
await xaos.morphView({ x: "-0.1057745", y: "-0.9245606", span: 5.697701000000e-03 }, { duration: 0.018, easing: ease.smoothInOut });
await xaos.morphView({ x: "-0.1057745", y: "-0.9246176", span: 5.697701000000e-03 }, { duration: 0.030, easing: ease.smoothInOut });
await xaos.morphView({ x: "-0.1057505", y: "-0.9246461", span: 5.697701000000e-03 }, { duration: 0.033, easing: ease.smoothInOut });
await xaos.morphView({ x: "-0.1057265", y: "-0.9247031", span: 5.697701000000e-03 }, { duration: 0.037, easing: ease.smoothInOut });
await xaos.morphView({ x: "-0.1057025", y: "-0.92476", span: 5.697701000000e-03 }, { duration: 0.019, easing: ease.smoothInOut });
await xaos.morphView({ x: "-0.1056785", y: "-0.9247885", span: 5.697701000000e-03 }, { duration: 0.030, easing: ease.smoothInOut });
await xaos.morphView({ x: "-0.1056545", y: "-0.924817", span: 5.697701000000e-03 }, { duration: 0.034, easing: ease.smoothInOut });
await xaos.morphView({ x: "-0.1056305", y: "-0.924874", span: 5.697701000000e-03 }, { duration: 0.026, easing: ease.smoothInOut });
await xaos.morphView({ x: "-0.1056064", y: "-0.9249025", span: 5.697701000000e-03 }, { duration: 0.063, easing: ease.smoothInOut });
await xaos.morphView({ x: "-0.1055824", y: "-0.9249025", span: 5.697701000000e-03 }, { duration: 0.239, easing: ease.smoothInOut });
await xaos.morphView({ x: "-0.1055824", y: "-0.924931", span: 5.697701000000e-03 }, { duration: 1.000, easing: ease.smoothInOut });
overlay.clearScreen();
overlay.setSubtitle({
  "en": "since animations and\nposition files are stored\nin a simple command language",
  "cs": "Protože\njsou ale animace a pozice uloženy\npomocí jednoduchého jazyka,",
  "de": "Animations- und Positionsdateien\nwerden in einer einfachen Kommando-\nsprache gespeichert.",
  "es": "ya que, los ficheros de posición\ny animación son guardados en un simple\nlenguaje de comandos",
  "fr": "Comme les fichiers d'animations\net de positions sont stockés avec\nun langage de commande simple",
  "hu": "Az animációk és a pozíció-fájlok\negy egyszerű parancsnyelv\nsegítségével adhatók meg",
  "it": "dal momento che le animazioni e\ni file di posizione sono memorizzati\nin un semplice linguaggio a comandi.",
  "pt": "desde que as animações e\narquivos de posição estejam armazenados\nem um comando de linguagem simples",
  "ro": "deoarece animatiile si\nfisierele de pozitie sunt stocate\nintr-un limbaj de comenzi simplu",
  "ru": "поскольку анимация и файлы\nпозиций хранятся на простом\nкомандном языке",
  "ar": "حيث تُخزَّن الرسوم المتحركة\nوملفات المواضع باستخدام\nلغة أوامر بسيطة",
  "bn": "কারণ অ্যানিমেশন ও অবস্থান ফাইলগুলো\nএকটি সহজ কমান্ড ভাষায়\nসংরক্ষিত থাকে",
  "he": "מכיוון שאנימציות וקובצי מיקום\nנשמרים בשפת פקודות פשוטה",
  "hi": "क्योंकि एनीमेशन और स्थिति फ़ाइलें\nएक सरल कमांड भाषा में\nसहेजी जाती हैं",
  "hy": "քանի որ անիմացիաները և դիրքի\nֆայլերը պահվում են պարզ\nհրամանային լեզվով",
  "id": "karena animasi dan berkas posisi\ndisimpan dalam bahasa perintah\nyang sederhana",
  "is": "þar sem hreyfimyndir og\nstaðsetningarskrár eru geymdar\ní einföldu skipanamáli",
  "ja": "アニメーションと位置ファイルは\nシンプルなコマンド言語で\n保存されているからです",
  "ko": "애니메이션과 위치 파일이\n간단한 명령 언어로\n저장되기 때문입니다.",
  "nl": "omdat animaties en positiebestanden\nworden opgeslagen in een eenvoudige\nopdrachttaal",
  "pl": "ponieważ animacje i pliki\npozycji są zapisywane w prostym\njęzyku poleceń",
  "sk": "pretože animácie a súbory pozícií\nsú uložené v jednoduchom\npríkazovom jazyku",
  "sr": "пошто се анимације и датотеке\nпозиција чувају у једноставном\nкомандном језику",
  "sv": "eftersom animationer och\npositionsfiler lagras i ett\nenkelt kommandospråk",
  "tr": "çünkü animasyonlar ve konum\ndosyaları basit bir komut dilinde\nsaklanır",
  "uk": "адже анімації та файли позицій\nзберігаються простою мовою команд",
  "vi": "vì hoạt ảnh và tệp vị trí\nđược lưu bằng một ngôn ngữ lệnh\nđơn giản",
  "zh": "因为动画和位置文件\n都是用一种简单的\n命令语言保存的",
  "zh-TW": "因為動畫與位置檔都是\n以簡單的命令語言儲存的",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "(position files are\njust one frame animations).",
  "cs": "(pozice jsou ve steném\nformátu jako animace)",
  "de": "Positionsdateien enthalten eine\nAnimation mit nur einem Teilbild.",
  "es": "(los ficheros de posición \nson animaciones de un sólo frame).",
  "fr": "(Les positions sont\ndes animations d'une seule image)",
  "hu": "(a pozíció-fájlok lényegében\negy képkockát tartalmazó animációk).",
  "it": "(i file di posizione sono solamente\nsingoli fotogrammi di una animazione).",
  "pt": "(arquivos de posição são\nanimações de apenas um frame).",
  "ro": "(fisierele de pozitie sunt\nanimatii cu un singur cadru).",
  "ru": "(файлы позиций - это анимация\nвсего одного кадра).",
  "ar": "(ملفات المواضع ما هي إلا\nرسوم متحركة من إطار واحد).",
  "bn": "(অবস্থান ফাইল আসলে\nএক ফ্রেমের অ্যানিমেশন মাত্র)।",
  "he": "(קובצי מיקום הם פשוט\nאנימציות של פריים אחד).",
  "hi": "(स्थिति फ़ाइलें केवल\nएक फ़्रेम के एनीमेशन होती हैं)।",
  "hy": "(դիրքի ֆայլերը պարզապես\nմեկ կադրից անիմացիաներ են)։",
  "id": "(berkas posisi hanyalah animasi\nsatu bingkai).",
  "is": "(staðsetningarskrár eru einfaldlega\nhreyfimyndir með einum ramma).",
  "ja": "（位置ファイルは\n1フレームだけの\nアニメーションです）。",
  "ko": "(위치 파일은 한 프레임짜리\n애니메이션일 뿐입니다).",
  "nl": "(positiebestanden zijn slechts\nanimaties van één frame).",
  "pl": "(pliki pozycji to po prostu\nanimacje jednoklatkowe).",
  "sk": "(súbory pozícií sú vlastne\nlen jednosnímkové animácie).",
  "sr": "(датотеке позиција су заправо\nанимације од једног кадра).",
  "sv": "(positionsfiler är helt enkelt\nanimationer med en enda bildruta).",
  "tr": "(konum dosyaları yalnızca\ntek karelik animasyonlardır).",
  "uk": "(файли позицій — це просто\nанімації з одного кадру).",
  "vi": "(tệp vị trí chỉ là\nhoạt ảnh gồm một khung hình).",
  "zh": "（位置文件其实就是\n只有一帧的动画）。",
  "zh-TW": "（位置檔其實就是\n只有一格畫面的動畫）。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "Animations can be manually\nedited later to achieve more\nprofessional results.",
  "cs": "je možné potom animace\nručně upravovat.",
  "de": "Die Dateien sollten nachträglich von\nHand bearbeitet werden, um das Ergebnis\nzu verbessern.",
  "es": "Las animaciones pueden\nser editadas a mano posteriormente\npara conseguir unos resultados más\nprofesionales.",
  "fr": "Les animations peuvent être\néditées manuellement pour obtenir\nun résultat plus professionnel",
  "hu": "Az animációkat a későbbiekben\n\"kézzel\" át is lehet alakítani,\nha még professzionálisabb\nhatást kívánunk elérni.",
  "it": "Le animazioni possono essere modificate\na posteriori, in maniera manuale, per\nottenere risultati più professionali.",
  "pt": "As animações podem ser editadas\nmanualmente em outro momento para que\nalcancem um resultado\nmais profissional.",
  "ro": "Animatiile pot fi editate\nmanual mai tarziu pentru a obtine\nrezultate si mai profesioniste.",
  "ru": "Анимации могут быть отредактированы\nвручную, чтобы достичь более\nпрофессиональных результатов.",
  "ar": "يمكن تعديل الرسوم المتحركة يدوياً\nلاحقاً للحصول على نتائج\nأكثر احترافية.",
  "bn": "আরও পেশাদার ফলাফলের জন্য\nঅ্যানিমেশনগুলো পরে হাতে\nসম্পাদনা করা যায়।",
  "he": "ניתן לערוך את האנימציות ידנית\nמאוחר יותר כדי להשיג\nתוצאות מקצועיות יותר.",
  "hi": "अधिक पेशेवर परिणाम पाने के लिए\nएनीमेशन को बाद में मैन्युअल रूप से\nसंपादित किया जा सकता है।",
  "hy": "Ավելի պրոֆեսիոնալ արդյունքի համար\nանիմացիաները կարելի է հետագայում\nձեռքով խմբագրել։",
  "id": "Animasi dapat disunting secara manual\nkemudian untuk mendapatkan hasil\nyang lebih profesional.",
  "is": "Hægt er að breyta hreyfimyndum\nhandvirkt síðar til að fá\nfaglegri niðurstöður.",
  "ja": "アニメーションは後から手動で\n編集し、より本格的な表現に\n仕上げることもできます。",
  "ko": "애니메이션은 나중에 직접\n편집하여 더 전문적인 결과물을\n만들 수도 있습니다.",
  "nl": "Animaties kunnen later handmatig worden\nbewerkt voor professionelere resultaten.",
  "pl": "Animacje można później ręcznie\nedytować, aby uzyskać bardziej\nprofesjonalne efekty.",
  "sk": "Animácie sa dajú neskôr ručne\nupraviť pre dosiahnutie\nprofesionálnejších výsledkov.",
  "sr": "Анимације се касније могу ручно\nуредити да би се добили\nпрофесионалнији резултати.",
  "sv": "Animationer kan redigeras\nmanuellt efteråt för mer\nprofessionella resultat.",
  "tr": "Daha profesyonel sonuçlar elde etmek\niçin animasyonlar sonradan elle\ndüzenlenebilir.",
  "uk": "Анімації можна пізніше редагувати\nвручну, щоб отримати більш\nпрофесійний результат.",
  "vi": "Hoạt ảnh có thể được chỉnh sửa\nthủ công sau đó để đạt kết quả\nchuyên nghiệp hơn.",
  "zh": "动画之后可以手动编辑，\n以获得更专业的效果。",
  "zh-TW": "動畫之後還可以手動編輯，\n以獲得更專業的效果。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "Most animations in these tutorials\nwere written completely manually,\nstarting from just a position file.",
  "cs": "Většina animací dodávaných\ns XaoSem je psaná kompletně ručně\npouze s pomocí uložených pozic",
  "de": "Die meisten Animationen in den Tutorials\nwurden komplett von Hand erstellt\n(ausgehend von einer Positionsdatei).",
  "es": "Casi todas las animaciones\nde estos tutoriales han sido escritas\ncompletamente a mano a partir de un\narchivo de posición.",
  "fr": "La plupart des animations de\ncette présentation ont été écrites\ncomplètement à la main en utilisant\ndes fichiers de position",
  "hu": "A XaoS program legtöbb animációja\nteljes egészében manuálisan készült,\negyetlen pozíció-fájlból kiindulva.",
  "it": "Quasi tutte le animazioni di queste\nguide sono state create manualmente\npartendo solo da un file di posizione.",
  "pt": "A maioria das animações desses tutoriais\nforam escritos de forma manual,\niniciando por um arquivo de posição.",
  "ro": "Majoritatea animatiilor din aceste\ntutoriale au fost scrise complet manual,\nincepand de la un singur fisier de\npozitie.",
  "ru": "Большинство анимаций в этих\nуроках написаны полностью вручную,\nначиная с файла позиции.",
  "ar": "كُتبت معظم الرسوم المتحركة في هذه\nالدروس يدوياً بالكامل،\nانطلاقاً من مجرد ملف موضع.",
  "bn": "এই টিউটোরিয়ালগুলোর অধিকাংশ অ্যানিমেশনই\nএকটি মাত্র অবস্থান ফাইল থেকে শুরু করে\nসম্পূর্ণ হাতে লেখা হয়েছে।",
  "he": "רוב האנימציות במדריכים האלה\nנכתבו באופן ידני לחלוטין,\nהחל מקובץ מיקום בלבד.",
  "hi": "इन ट्यूटोरियल के अधिकतर एनीमेशन\nकेवल एक स्थिति फ़ाइल से शुरू करके\nपूरी तरह मैन्युअल लिखे गए थे।",
  "hy": "Այս ձեռնարկների անիմացիաների մեծ\nմասը գրվել է ամբողջությամբ ձեռքով՝\nսկսելով ընդամենը մեկ դիրքի ֆայլից։",
  "id": "Sebagian besar animasi dalam tutorial\nini ditulis sepenuhnya secara manual,\ndimulai dari satu berkas posisi saja.",
  "is": "Flestar hreyfimyndirnar í þessu\nkennsluefni voru skrifaðar alfarið\nhandvirkt út frá staðsetningarskrá.",
  "ja": "このチュートリアルの多くは、\n位置ファイルをもとにして\n完全に手作業で作られました。",
  "ko": "이 튜토리얼의 애니메이션 대부분은\n위치 파일에서 시작해\n완전히 수작업으로 작성되었습니다.",
  "nl": "De meeste animaties in deze lessen\nzijn volledig handmatig geschreven,\nvanuit slechts één positiebestand.",
  "pl": "Większość animacji w tych\nsamouczkach napisano ręcznie,\nzaczynając od pliku pozycji.",
  "sk": "Väčšina animácií v týchto\ntutoriáloch bola napísaná ručne,\nlen zo základného súboru pozície.",
  "sr": "Већина анимација у овим туторијалима\nнаписана је потпуно ручно, полазећи\nсамо од датотеке позиције.",
  "sv": "De flesta animationerna i dessa\nhandledningar skrevs helt manuellt,\nmed utgångspunkt från en positionsfil.",
  "tr": "Bu eğitimlerdeki animasyonların çoğu\nsadece bir konum dosyasından başlayıp\ntamamen elle yazılmıştır.",
  "uk": "Більшість анімацій у цих уроках\nнаписано повністю вручну, починаючи\nзі звичайного файлу позиції.",
  "vi": "Hầu hết hoạt ảnh trong hướng dẫn này\nđược viết hoàn toàn thủ công,\nbắt đầu chỉ từ một tệp vị trí.",
  "zh": "这些教程中的大多数动画\n都是从一个位置文件出发，\n完全手工编写而成的。",
  "zh-TW": "這些教學中的大多數動畫，\n都是從位置檔開始\n完全手動撰寫而成的。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle("\n(palette 3 1758367448 0)\n(formula 'mandel)\n(maxiter 170)\n(view -0.79272158 0.16090545\n       0.00034821498 0.00034821498)\n", { pos: "top", align: "left" });
await xaos.waitComplete();
overlay.setSubtitle({
  "en": "A simple modification",
  "cs": "Jenom jednoduchou úpravou\ntohoto souboru",
  "de": "Eine simple Änderung dieser\nvereinfachten Positionsdatei",
  "es": "Una simple modificación",
  "fr": "Une petite modification\ndans ce fichier de position simple",
  "hu": "A következő módosítással",
  "it": "Un semplice modifica",
  "pt": "Uma modificação simples",
  "ro": "O simpla modificare",
  "ru": "Простая модификация",
  "ar": "تعديل بسيط",
  "bn": "একটি সামান্য পরিবর্তন",
  "he": "שינוי פשוט",
  "hi": "एक साधारण बदलाव",
  "hy": "Մեկ պարզ փոփոխություն",
  "id": "Satu modifikasi sederhana",
  "is": "Einföld breyting",
  "ja": "ちょっとした変更を加えるだけで",
  "ko": "간단한 수정 하나만으로",
  "nl": "Een eenvoudige aanpassing",
  "pl": "Prosta modyfikacja",
  "sk": "Jednoduchá úprava",
  "sr": "Једноставна измена",
  "sv": "En enkel ändring",
  "tr": "Basit bir değişiklik",
  "uk": "Проста зміна",
  "vi": "Một chỉnh sửa đơn giản",
  "zh": "一个简单的修改",
  "zh-TW": "只要做一個簡單的修改，",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle("\n(palette 3 1758367448 0)\n(formula 'mandel)\n(maxiter 170)\n(view -0.79272158 0.16090545 0.00034821498 0.00034821498)\n(wait)\n(morphview 0 0 2 2)\n(usleep 10000000)\n", { pos: "top", align: "left" });
await xaos.waitComplete();
overlay.setSubtitle({
  "en": "generates an \"unzoom\" movie,",
  "cs": "Je možné vygenerovat \njednoduchou \"zmenšovací\" animaci.",
  "de": "ergibt eine Kamerafahrt rückwärts.",
  "es": "genera una película que retrocede,",
  "fr": "Doit générer un zoom arrière",
  "hu": "távolodó hatást érünk el,",
  "it": "genera un filmato\ndi \"rimpicciolimento\",",
  "pt": "gera um \"filme\"reduzido,",
  "ro": "genereaza un film de micsoare\n(\"unzoom\"),",
  "ru": "создаёт ролик «без масштаба»,",
  "ar": "يُولِّد فيلماً للتصغير (\"unzoom\")،",
  "bn": "একটি \"আনজুম\" ভিডিও তৈরি করে,",
  "he": "יוצר סרטון \"התרחקות\",",
  "hi": "\"अनज़ूम\" मूवी बनाता है,",
  "hy": "ստեղծում է «հեռացման» տեսանյութ,",
  "id": "menghasilkan film \"zoom keluar\",",
  "is": "býr til „útþysjunar“-mynd,",
  "ja": "「ズームアウト」動画ができ、",
  "ko": "\"축소\" 영상이 만들어지고,",
  "nl": "genereert een \"uitzoom\"-filmpje,",
  "pl": "generuje film z „oddalaniem”,",
  "sk": "vytvorí film s „odďaľovaním“,",
  "sr": "ствара филм са „удаљавањем“,",
  "sv": "skapar en ”utzoomnings”-film,",
  "tr": "bir \"uzaklaşma\" filmi üretir,",
  "uk": "створює відео з «віддаленням»,",
  "vi": "tạo ra đoạn phim \"thu nhỏ\",",
  "zh": "就能生成“缩小”动画，",
  "zh-TW": "就能產生「縮小」影片，",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ algo: "xaos-2", seed: 1758367448, phase: 0.0000 });
await xaos.setFormula("mandel");
await xaos.setMaxIterations(170);
await xaos.setView({ x: "-0.79272158", y: "0.16090545", span: 3.482149800000e-04 });
await xaos.waitComplete();
await xaos.morphView({ x: "0", y: "0", span: 2.000000000000e+00 }, { duration: 10.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await sleep(1.000);
overlay.clearScreen();
overlay.setSubtitle("\n(palette 3 1758367448 0)\n(formula 'mandel)\n(maxiter 170)\n(wait)\n(morphview -0.79272158 0.16090545 \n            0.00034821498 0.00034821498)\n(usleep 10000000)\n", { pos: "top", align: "left" });
await xaos.waitComplete();
overlay.setSubtitle({
  "en": "and this modification, a \"zoom\" movie.",
  "cs": "Pomocí této změny \"zvětšovací\" animaci.",
  "de": "Und diese Änderung eine Vorwärtsfahrt.",
  "es": "y este modificación una que se acerca.",
  "fr": "Et celle-ci un zoom avant",
  "hu": "ezzel pedig felnagyítjuk a halmazt.",
  "it": "mentre quest'altra un filmato\ndi \"ingrandimento\".",
  "pt": "e essa modificação, um \"filme\" ampliado.",
  "ro": "si aceasta modificare, un film de\nmarire (\"zoom\").",
  "ru": "и эта модификация, ролик «масштабирования».",
  "ar": "وهذا التعديل يُولِّد فيلماً للتكبير (\"zoom\").",
  "bn": "আর এই পরিবর্তনটি একটি \"জুম\" ভিডিও।",
  "he": "והשינוי הזה יוצר סרטון \"התקרבות\".",
  "hi": "और यह बदलाव एक \"ज़ूम\" मूवी।",
  "hy": "իսկ այս փոփոխությունը՝ «մոտեցման»։",
  "id": "dan modifikasi ini film \"zoom masuk\".",
  "is": "og þessi breyting býr til\n„innþysjunar“-mynd.",
  "ja": "こうして変更すれば\n「ズームイン」動画になります。",
  "ko": "이렇게 수정하면\n\"확대\" 영상이 됩니다.",
  "nl": "en deze aanpassing een \"inzoom\"-filmpje.",
  "pl": "a ta modyfikacja — z „przybliżaniem”.",
  "sk": "a táto úprava film s „približovaním“.",
  "sr": "а ова измена филм са „приближавањем“.",
  "sv": "och den här ändringen, en\n”inzoomnings”-film.",
  "tr": "bu değişiklik ise bir \"yakınlaşma\" filmi.",
  "uk": "а ось ця зміна — з «наближенням».",
  "vi": "còn chỉnh sửa này tạo đoạn \"phóng to\".",
  "zh": "而这个修改则生成“放大”动画。",
  "zh-TW": "而像這樣修改，則產生「放大」影片。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ algo: "xaos-2", seed: 1758367448, phase: 0.0000 });
await xaos.setFormula("mandel");
await xaos.setMaxIterations(170);
await xaos.waitComplete();
await xaos.morphView({ x: "-0.79272158", y: "0.16090545", span: 3.482149800000e-04 }, { duration: 10.000, easing: ease.smoothInOut });
await xaos.waitComplete();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "You can also write completely\nnew animations and effects.",
  "cs": "Také je možné napsat úplně\nnové animace a efekty",
  "de": "Sie können auch komplett neue\nAnimationen und Effekte erzeugen.",
  "es": "También puedes escribir nuevas \nanimaciones y efectos",
  "fr": "Vous pouvez aussi écrire des animations\nou effets complètement nouveaux",
  "hu": "Teljesen új animációk és\neffektusok is készíthetők.",
  "it": "È anche possibile creare animazioni\ned effetti completamente nuovi.",
  "pt": "Você também pode escrever\nnovas animações e efeitos.",
  "ro": "De asemenea, se pot scrie animatii\nsi efecte complet noi.",
  "ru": "Вы также можете написать\nсовершенно новые анимации и эффекты.",
  "ar": "يمكنك أيضاً كتابة رسوم متحركة\nومؤثرات جديدة بالكامل.",
  "bn": "আপনি সম্পূর্ণ নতুন অ্যানিমেশন\nও ইফেক্টও লিখতে পারেন।",
  "he": "תוכלו גם לכתוב אנימציות\nואפקטים חדשים לגמרי.",
  "hi": "आप बिल्कुल नए एनीमेशन और\nइफ़ेक्ट भी लिख सकते हैं।",
  "hy": "Կարող եք նաև գրել լիովին նոր\nանիմացիաներ և էֆեկտներ։",
  "id": "Anda juga dapat menulis animasi\ndan efek yang sama sekali baru.",
  "is": "Þú getur líka skrifað alveg nýjar\nhreyfimyndir og brellur.",
  "ja": "まったく新しいアニメーションや\nエフェクトを自作することも\nできます。",
  "ko": "완전히 새로운 애니메이션과 효과를\n직접 작성할 수도 있습니다.",
  "nl": "Je kunt ook volledig nieuwe\nanimaties en effecten schrijven.",
  "pl": "Możesz też pisać zupełnie\nnowe animacje i efekty.",
  "sk": "Môžete tiež napísať úplne\nnové animácie a efekty.",
  "sr": "Можете такође написати потпуно\nнове анимације и ефекте.",
  "sv": "Du kan också skriva helt nya\nanimationer och effekter.",
  "tr": "Tamamen yeni animasyonlar ve\nefektler de yazabilirsiniz.",
  "uk": "Ви також можете писати цілком\nнові анімації та ефекти.",
  "vi": "Bạn cũng có thể viết các hoạt ảnh\nvà hiệu ứng hoàn toàn mới.",
  "zh": "你也可以编写全新的\n动画和效果。",
  "zh-TW": "您也可以撰寫全新的\n動畫與視覺效果。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFilter("stereogram", false);
await xaos.setFilter("dynres", false);
await xaos.setFilter("edge", true);
await xaos.setFilter("edge", true);
await xaos.setFilter("blur", true);
await xaos.setFormula("mandel");
await xaos.setFastJulia(false);
await xaos.setPalette({ cycleEnabled: false });
await xaos.setPeriodicity(true);
await xaos.setMaxIterations(1);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.75", y: "0", span: 1.000000000000e-01 });
await sleep(1.000);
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
await xaos.setMaxIterations(100);
await xaos.waitComplete();
await xaos.setFilter("edge", false);
await xaos.waitComplete();
await sleep(1.000);
overlay.clearScreen();
overlay.setSubtitle({
  "en": "XaoS also comes with\nmany example files, that can\nbe loaded randomly from the\nsave / load menu.",
  "cs": "Inspiraci můžete hledat\ntaké v příkladech, které lze\nnahrávat v náhodném pořadí ze\nsave/load menu",
  "de": "Viele Beispiele sind beigefügt, aus\ndenen Sie mit dem Save/Load-Menü eine\nzufällige Auswahl treffen können.",
  "es": "XaoS también tiene muchos\nficheros de ejemplo, que pueden ser\ncargados aleatoriamente desde el menú\nsalvar / guardar.",
  "fr": "XaoS est fourni avec\nde nombreux fichiers exemples,\nà charger avec le menu Fichier -> Enregistrer/Ouvrir",
  "hu": "A XaoS programban számos\nbeépített animáció van, melyek\na save/load menüből\nvéletlenszerűen betölthetők.",
  "it": "XaoS contiene inoltre molti\nfile di esempio, che possono essere\ncaricati in maniera casuale dal\nmenù salva / carica.",
  "pt": "O Xaos também vem com\nmuitos arquivos de exemplos, que podem\nser carregados aleatoriamente pelo\nmenu salvar / carregar.",
  "ro": "XaoS vine si cu multe fisiere cu\nexemple, care pot fi incarcate aleator\ndin meniul salveaza/incarca.",
  "ru": "XaoS также поставляется со\nмногими примерами файлов,\nкоторые можно загружать\nслучайным образом из меню\nсохранения/загрузки.",
  "ar": "يأتي XaoS أيضاً مع العديد من\nملفات الأمثلة، التي يمكن تحميلها\nعشوائياً من قائمة\nالحفظ / التحميل.",
  "bn": "XaoS-এর সাথে অনেক উদাহরণ ফাইলও\nথাকে, যা সেভ / লোড মেনু থেকে\nযেকোনো সময় লোড করা যায়।",
  "he": "XaoS מגיעה גם עם\nקובצי דוגמה רבים, שניתן\nלטעון באקראי מתפריט\nהשמירה / טעינה.",
  "hi": "XaoS के साथ कई उदाहरण फ़ाइलें भी\nआती हैं, जिन्हें सेव / लोड मेनू से\nबेतरतीब लोड किया जा सकता है।",
  "hy": "XaoS-ը նաև ներառում է բազմաթիվ\nօրինակային ֆայլեր, որոնք կարելի է\nպատահականորեն բեռնել\nպահպանման / բեռնման մենյուից։",
  "id": "XaoS juga menyediakan banyak berkas\ncontoh yang dapat dimuat secara acak\ndari menu simpan / muat.",
  "is": "XaoS fylgja einnig margar\ndæmaskrár sem hægt er að hlaða inn\naf handahófi úr valmyndinni\nVista / Hlaða.",
  "ja": "XaoSにはサンプルファイルも\n多数付属しており、保存/読込\nメニューからランダムに開けます。",
  "ko": "XaoS에는 예제 파일도 많이\n포함되어 있으며, 저장/불러오기\n메뉴에서 무작위로 열 수 있습니다.",
  "nl": "XaoS bevat ook veel voorbeeldbestanden\ndie willekeurig geladen kunnen worden\nvia het menu opslaan / laden.",
  "pl": "XaoS zawiera też wiele\nprzykładowych plików, które można\nlosowo wczytywać z menu\nzapisu / odczytu.",
  "sk": "XaoS obsahuje aj veľa vzorových\nsúborov, ktoré môžete náhodne\nnačítať z ponuky uložiť / načítať.",
  "sr": "XaoS долази и са мноштвом примера,\nкоји се могу насумично учитати из\nменија за чување / учитавање.",
  "sv": "XaoS kommer dessutom med många\nexempelfiler som kan läsas in\nslumpmässigt från menyn\nSpara / Läs in.",
  "tr": "XaoS ayrıca kaydet / yükle\nmenüsünden rastgele yüklenebilen\nçok sayıda örnek dosyayla gelir.",
  "uk": "XaoS також містить багато\nприкладів, які можна випадково\nзавантажувати з меню\nзбереження / завантаження.",
  "vi": "XaoS cũng đi kèm nhiều tệp mẫu,\ncó thể được nạp ngẫu nhiên từ\ntrình đơn lưu / nạp.",
  "zh": "XaoS 还附带了许多示例文件，\n可以在“保存/加载”菜单中\n随机加载。",
  "zh-TW": "XaoS 也內建許多範例檔案，\n可從「儲存／載入」選單中\n隨機載入。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "You can also use position\nfiles to exchange coordinates with\nother programs.",
  "cs": "Pomocí uložených pozic\nje také možné převádět souřadnice\ndo jiných programů.",
  "de": "Über die Positionsdateien können Sie\nauch Koordinaten mit anderen Programmen\naustauschen.",
  "es": "También puedes usar los\nficheros de posición para cambiar\ncoordenadas con otros programas.",
  "fr": "Utilisez les fichiers de position\npour échanger des coordonnées avec\nd'autres programmes",
  "hu": "Pozíciófájlok módosításával\negyéb segédprogramok segítségével\ntovábbi bemutatók\nállíthatók össze.",
  "it": "È anche possibile usare i file di\nposizione per scambiare informazioni\ncon altri programmi.",
  "pt": "Você também pode utilizar arquivos de\nposição para modificar coordenadas com\noutros programas.",
  "ro": "De asemenea, poti folosi fisierele\nde pozitie pentru a schimba date cu\nalte programe.",
  "ru": "Вы также можете использовать\nфайлы позиций для обмена\nкоординатами с другими программами.",
  "ar": "كما يمكنك استخدام ملفات المواضع\nلتبادل الإحداثيات مع\nالبرامج الأخرى.",
  "bn": "অন্যান্য প্রোগ্রামের সাথে স্থানাঙ্ক\nবিনিময়ের জন্যও অবস্থান ফাইল\nব্যবহার করতে পারেন।",
  "he": "ניתן גם להשתמש בקובצי מיקום\nכדי להחליף קואורדינטות עם\nתוכנות אחרות.",
  "hi": "अन्य प्रोग्रामों के साथ निर्देशांक\nसाझा करने के लिए भी आप स्थिति\nफ़ाइलों का उपयोग कर सकते हैं।",
  "hy": "Դիրքի ֆայլերը կարող եք օգտագործել\nնաև այլ ծրագրերի հետ\nկոորդինատներ փոխանակելու համար։",
  "id": "Anda juga dapat memakai berkas posisi\nuntuk bertukar koordinat dengan\nprogram lain.",
  "is": "Þú getur líka notað staðsetningarskrár\ntil að skiptast á hnitum við\nönnur forrit.",
  "ja": "位置ファイルを使えば、\n他のプログラムと座標データを\nやり取りすることもできます。",
  "ko": "위치 파일을 이용해 다른 프로그램과\n좌표를 주고받을 수도 있습니다.",
  "nl": "Je kunt positiebestanden ook gebruiken\nom coördinaten uit te wisselen met\nandere programma's.",
  "pl": "Pliki pozycji pozwalają też\nwymieniać współrzędne z innymi\nprogramami.",
  "sk": "Súbory pozícií môžete využiť aj\nna výmenu súradníc s inými\nprogramami.",
  "sr": "Датотеке позиција можете користити и\nза размену координата са другим\nпрограмима.",
  "sv": "Du kan också använda positionsfiler\nför att utbyta koordinater med\nandra program.",
  "tr": "Başka programlarla koordinat\npaylaşmak için de konum dosyalarını\nkullanabilirsiniz.",
  "uk": "Файли позицій також зручні для\nобміну координатами з іншими\nпрограмами.",
  "vi": "Bạn cũng có thể dùng tệp vị trí\nđể trao đổi tọa độ với\ncác chương trình khác.",
  "zh": "你也可以用位置文件\n与其他程序交换坐标。",
  "zh-TW": "您也可以使用位置檔\n與其他程式交換座標。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "The only limits are your\nimagination, and the command\nlanguage described in the docs.",
  "cs": "Fantazii se meze\nnekladou snad kromě jazyka\npoužitého v souborech popsaného\nv dokumentaci",
  "de": "Die einzigen Beschränkungen sind Ihre\nPhantasie und die Kommandosprache, \nim Dokumentation beschrieben wird.",
  "es": "Los únicos límites son\ntu imaginación y el lenguage de\ncomandos descrito en la\ndocumentación.",
  "fr": "La seule limitation est votre \nimagination et le language de commande\ndécrit dans la documentation",
  "hu": "Korlátokat csak\na fantáziád szabhat\n- és a beépített parancsnyelv,\nmelyet a dokumentációban \nír le részletesen.",
  "it": "L'unico limite è la propria\nimmaginazione e il linguaggio a\ncomandi descritto in la documentazione.",
  "pt": "O único limite é a sua\nimaginação, e a linguagem \nde comando descrita na documentação.",
  "ro": "Singurele limite sunt propria\nimaginatie, si limbajul de comenzi\ndescris in documentație.",
  "ru": "Единственными ограничениями являются\nваше воображение и язык команд,\nописанный в документации.",
  "ar": "الحدود الوحيدة هي خيالك\nولغة الأوامر المشروحة\nفي التوثيق.",
  "bn": "একমাত্র সীমা হলো আপনার কল্পনা\nএবং ডকুমেন্টেশনে বর্ণিত\nকমান্ড ভাষাটি।",
  "he": "המגבלות היחידות הן הדמיון\nשלכם ושפת הפקודות\nשמתוארת בתיעוד.",
  "hi": "केवल आपकी कल्पना और दस्तावेज़ों में\nवर्णित कमांड भाषा ही\nइसकी सीमाएँ हैं।",
  "hy": "Միակ սահմանափակումը ձեր\nերևակայությունն է և փաստաթղթերում\nնկարագրված հրամանային լեզուն։",
  "id": "Satu-satunya batasan adalah imajinasi\nAnda dan bahasa perintah yang dijelaskan\ndalam dokumentasi.",
  "is": "Einu takmörkin eru ímyndunaraflið\nog skipanamálið sem lýst er í\nleiðbeiningunum.",
  "ja": "制約はあなたの想像力と、\nドキュメントに記載された\nコマンド言語の仕様だけです。",
  "ko": "한계는 여러분의 상상력과\n문서에 설명된 명령 언어뿐입니다.",
  "nl": "De enige grenzen zijn je eigen\nfantasie en de opdrachttaal die in\nde documentatie wordt beschreven.",
  "pl": "Jedynym ograniczeniem jest Twoja\nwyobraźnia oraz język poleceń\nopisany w dokumentacji.",
  "sk": "Jediným obmedzením je vaša\nfantázia a príkazový jazyk\nopísaný v dokumentácii.",
  "sr": "Једино ограничење су ваша машта\nи командни језик описан\nу документацији.",
  "sv": "De enda gränserna är din fantasi\noch kommandospråket som beskrivs\ni dokumentationen.",
  "tr": "Tek sınır hayal gücünüz ve\nbelgelerde anlatılan komut dilidir.",
  "uk": "Єдине обмеження — це ваша уява\nта мова команд, описана\nв документації.",
  "vi": "Giới hạn duy nhất là trí tưởng tượng\ncủa bạn và ngôn ngữ lệnh được\nmô tả trong tài liệu.",
  "zh": "唯一的限制是你的想象力，\n以及文档中描述的命令语言。",
  "zh-TW": "唯一的限制只有您的想像力，\n以及說明文件中介紹的\n命令語言。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.reset();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "Perturbation",
  "cs": "Perturbation",
  "de": "Perturbation",
  "es": "Perturbación",
  "fr": "Perturbation",
  "hu": "Perturbáció",
  "it": "Perturbazioni",
  "pt": "Distorção",
  "ro": "Perturbarea",
  "ru": "Возмущение",
  "ar": "الاضطراب (Perturbation)",
  "bn": "পারটারবেশন (Perturbation)",
  "he": "הפרעה (Perturbation)",
  "hi": "विक्षोभ (Perturbation)",
  "hy": "Խոտորում (Perturbation)",
  "id": "Perturbasi",
  "is": "Truflun (Perturbation)",
  "ja": "摂動（Perturbation）",
  "ko": "섭동 (Perturbation)",
  "nl": "Perturbatie",
  "pl": "Perturbacja",
  "sk": "Perturbácia",
  "sr": "Пертурбација",
  "sv": "Störning (Perturbation)",
  "tr": "Bozunum (Pertürbasyon)",
  "uk": "Збурення",
  "vi": "Nhiễu loạn (Perturbation)",
  "zh": "扰动 (Perturbation)",
  "zh-TW": "微擾（Perturbation）",
}, { pos: "bottom", align: "center" });
await sleep(4.000);
overlay.clearScreen();
overlay.setSubtitle({
  "en": "Just as the Julia formula uses\ndifferent seeds to generate\nvarious Julias from one formula,",
  "cs": "Podobně jako u Juliovy\nmnožiny můžete měnit parametr\npro generování",
  "de": "Der Anfangswert bei Darstellung einer\nJuliamenge erlaubt es, mit derselben\nBerechnungsformel verschiedene\nJuliamengen zu erzeugen.",
  "es": "Como las fórmulas de los Julia\nutilizan diferentes semillas para generar\nvarios Julias a partir de una fórmula,",
  "fr": "Comme pour la formule générant\nl'ensemble de Julia, qui utilise \ndifférentes valeurs initiales pour \nproduire différents ensembles à \npartir d'une même formule,",
  "hu": "A Julia-halmazoknál más és más\nmag-pontokkal más és más fraktálok\nhozhatók létre ugyanazon képlettel.",
  "it": "Nello stesso modo in cui semi differenti\nproducono vari insiemi di Julia\npartendo da un unica formula,",
  "pt": "Assim como as fórmulas Julia utilizam\ndiferentes sementes para gerar\nvários Julias a partir de uma fórmula,",
  "ro": "Asa cum formula Julia foloseste\ndiferite seminte (valori initiale)\npentru a genera diferite multimi\nJulia dintr-o singura formula,",
  "ru": "Так же, как формула Жюлиа использует\nразные зёрна для создания различных\nЖюлиа из одной формулы,",
  "ar": "تماماً كما تستخدم صيغة Julia\nبذوراً مختلفة لتوليد مجموعات Julia\nمتعددة من صيغة واحدة،",
  "bn": "যেভাবে Julia সূত্র একটি সূত্র থেকে\nভিন্ন বীজ দিয়ে নানা Julia তৈরি করে,",
  "he": "כפי שנוסחת ז'וליה משתמשת\nבזרעים שונים ליצירת קבוצות\nז'וליה שונות מנוסחה אחת,",
  "hi": "जैसे जूलिया सूत्र एक ही सूत्र से\nविभिन्न जूलिया बनाने के लिए अलग-अलग\nसीड का उपयोग करता है,",
  "hy": "Ինչպես Julia բանաձևն է տարբեր\nսերմերով ստեղծում տարբեր Julia-ներ\nմեկ բանաձևից,",
  "id": "Seperti rumus Julia memakai benih\nberbeda untuk menghasilkan beragam Julia\ndari satu rumus,",
  "is": "Rétt eins og Julia-formúlan notar\nólík fræ til að skapa ólík Julia-mengi\núr einni formúlu,",
  "ja": "ジュリアの式でシードを変えて\nさまざまなジュリア集合を作るように、",
  "ko": "줄리아 공식이 하나의 공식에서\n서로 다른 시드로 여러 줄리아 집합을\n생성하듯이,",
  "nl": "Net zoals de Julia-formule verschillende\nzaadpunten gebruikt om diverse Julia's\nuit één formule te maken,",
  "pl": "Tak jak wzór Julii używa różnych\nziaren do generowania wielu zbiorów\nz jednego wzoru,",
  "sk": "Rovnako ako Juliov vzorec používa\nrôzne zárodky na tvorbu rôznych\nJuliových množín z jedného vzorca,",
  "sr": "Као што Јулијева формула користи\nразличита семена да из једне формуле\nствори разне Јулијеве скупове,",
  "sv": "Precis som Juliaformeln använder olika\nfrön för att skapa olika Juliamängder\nfrån en formel,",
  "tr": "Tıpkı Julia formülünün tek bir\nformülden farklı Julia'lar üretmek için\nfarklı tohumlar kullanması gibi,",
  "uk": "Так само, як формула Жюліа бере\nрізні зерна для створення багатьох\nмножин з однієї формули,",
  "vi": "Cũng giống như công thức Julia dùng\ncác hạt giống khác nhau để tạo nhiều\ntập Julia từ một công thức,",
  "zh": "就像 Julia 公式用不同的种子\n从同一公式生成各种 Julia 集，",
  "zh-TW": "就像茱莉亞公式用不同的種子點\n從同一個公式產生各種茱莉亞集合，",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "you can change the perturbation\nvalue for the Mandelbrot sets.",
  "cs": "Je možné v Mandelbrotově\nmnožině měnit parametr jménem\n\"perturbation\"",
  "de": "Sie können für die Mandelbrotmenge durch\nAngabe eines Perturbationswertes einen\nähnlichen Effekt erreichen.",
  "es": "puedes cambiar el valor de perturbación\npara los conjuntos Mandelbrot.",
  "fr": "vous pouvez changer la valeur de\nperturbation pour les ensembles de\nMandelbrot.",
  "hu": "Ehhez hasonlóan a Mandelbrot-halmaz\nis parametrizálható perturbáció\nhozzáadásával.",
  "it": "l'insieme di Mandelbrot\npuò essere modificato attraverso\nil valore di perturbazione.",
  "pt": "você pode alterar o valor da distorção\npara os conjuntos Mandelbrot.",
  "ro": "la fel poti schimba valoarea de\nperturbare pentru multimile Mandelbrot.",
  "ru": "Вы можете изменить значение\nвозмущения для множеств Мандельброта.",
  "ar": "يمكنك تغيير قيمة الاضطراب\nلمجموعات Mandelbrot.",
  "bn": "আপনি Mandelbrot সেটের জন্যও\nপারটারবেশন মান বদলাতে পারেন।",
  "he": "ניתן לשנות את ערך ההפרעה\nעבור קבוצות מנדלברוט.",
  "hi": "उसी तरह आप मैंडलब्रॉट सेट के लिए\nविक्षोभ का मान बदल सकते हैं।",
  "hy": "Mandelbrot բազմությունների համար էլ\nկարող եք փոխել խոտորման արժեքը։",
  "id": "Anda dapat mengubah nilai perturbasi\nuntuk himpunan Mandelbrot.",
  "is": "geturðu breytt truflunargildinu fyrir\nMandelbrot-mengin.",
  "ja": "マンデルブロ集合でも摂動の値を\n変更できます。",
  "ko": "만델브로트 집합에서도 섭동 값을\n바꿀 수 있습니다.",
  "nl": "kun je de perturbatiewaarde voor de\nMandelbrot-verzamelingen aanpassen.",
  "pl": "możesz zmieniać wartość perturbacji\ndla zbiorów Mandelbrota.",
  "sk": "môžete meniť hodnotu perturbácie\npre Mandelbrotove množiny.",
  "sr": "можете променити вредност пертурбације\nза Манделбротове скупове.",
  "sv": "kan du ändra störningsvärdet för\nMandelbrotmängderna.",
  "tr": "Mandelbrot kümeleri için de bozunum\ndeğerini değiştirebilirsiniz.",
  "uk": "можна змінювати значення збурення\nдля множин Мандельброта.",
  "vi": "bạn có thể đổi giá trị nhiễu loạn\ncho các tập Mandelbrot.",
  "zh": "你也可以更改 Mandelbrot 集的\n扰动值。",
  "zh-TW": "您也可以改變曼德布洛特集合的\n微擾值。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "It changes the starting position of\nthe orbit from the default value of 0.",
  "cs": "Ovlivní se tím startovní\npozice orbitu, která je obvykle [0,0]",
  "de": "Dieser Wert verändert den Ausgangspunkt\nfür die Iteration (normal [0,0]).",
  "es": "Esto cambia la posición de inicio\nde la órbita desde el valor por defecto, 0.",
  "fr": "Cela change la position initiale \nde l'orbite, en une valeur autre que \n0 par défaut.",
  "hu": "A kiinduló z számot ily módon\nmegváltoztathatjuk: az alapérték 0.",
  "it": "Quest'ultimo cambia la posizione di\npartenza dell'orbita, predefinita a 0.",
  "pt": "Isso troca a posição inicial da\nórbita a partir do valor padrão 0.",
  "ro": "Se schimba pozitia de inceput a\norbitei de la valoarea implicita 0.",
  "ru": "Это изменяет начальную позицию\nорбиты со значения по умолчанию 0.",
  "ar": "إنه يغيّر موضع بداية المدار\nمن القيمة الافتراضية 0.",
  "bn": "এটি কক্ষপথের শুরুর অবস্থান\nডিফল্ট 0 থেকে পরিবর্তন করে।",
  "he": "הוא משנה את נקודת ההתחלה של\nהמסלול מערך ברירת המחדל 0.",
  "hi": "यह कक्षा की प्रारंभिक स्थिति को\nडिफ़ॉल्ट मान 0 से बदल देता है।",
  "hy": "Այն փոխում է ուղեծրի մեկնարկային\nդիրքը լռելյայն 0 արժեքից։",
  "id": "Ini mengubah posisi awal orbit dari\nnilai baku 0.",
  "is": "Það breytir upphafsstöðu brautarinnar\nfrá sjálfgefna gildinu 0.",
  "ja": "これにより、軌道の開始位置が\nデフォルトの0から変化します。",
  "ko": "이 값은 궤도의 시작 위치를\n기본값 0에서 바꿉니다.",
  "nl": "Deze wijzigt de startpositie van de\nbaan ten opzichte van standaard 0.",
  "pl": "Zmienia ona początkową pozycję orbity\nz domyślnej wartości 0.",
  "sk": "Mení počiatočnú polohu orbity\nz predvolenej hodnoty 0.",
  "sr": "Она мења почетни положај орбите\nса подразумеване вредности 0.",
  "sv": "Det ändrar banans startposition\nfrån standardvärdet 0.",
  "tr": "Bu, yörüngenin başlangıç konumunu\nvarsayılan 0 değerinden değiştirir.",
  "uk": "Воно змінює початкове положення\nорбіти з типового значення 0.",
  "vi": "Nó thay đổi vị trí bắt đầu của\nquỹ đạo khỏi giá trị mặc định là 0.",
  "zh": "它会改变轨道的起始位置，\n使其偏离默认值 0。",
  "zh-TW": "它會改變軌道的起始位置，\n不再是預設的 0。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await sleep(1.000);
await xaos.setZ0Offset(-0.01235465116279065, 0.0625);
await xaos.waitComplete();
await xaos.setZ0Offset(0.029796511627907026, 0.17500000000000002);
await xaos.waitComplete();
await xaos.setZ0Offset(0.21947674418604657, 0.375);
await xaos.waitComplete();
await xaos.setZ0Offset(0.5988372093023256, 0.7375);
await sleep(0.100);
overlay.setSubtitle({
  "en": "Its value doesn't affect the\nresulting fractal as much as the seed\ndoes for the Julias, but it is useful\nwhen you want to make a fractal more\nrandom.",
  "cs": "Nedělá tak zajímavé změny\njako parametr Juliovy Množiny,\nale je tím možné fraktál udělat\nnáhodnější.",
  "de": "Er verändert das Fraktal nicht so stark\nwie es der Startwert einer Juliamenge\ntut, aber er ist nützlich, wenn Sie das\nFraktal etwas zufälliger machen wollen.",
  "es": "Su valor no afecta al resultado\ndel fractal tanto como la semilla lo hace\nen los Julias, pero es útil cuando quieres\nhacer el fractal más aleatorio.",
  "fr": "Sa valeur n'affecte pas la\nfractale qui en résulte autant \nque le choix de la valeur initiale\npour les Julias, mais elle est \nutile pour obtenir des fractales \nplus aléatoires.",
  "hu": "A perturbáció-változtatás a\nmegjelenített képre nincs akkora\nhatással, mint a Julia-halmazok\nmagpont-választása, de a fraktál\nezáltal véletlenszerűbbé tehető.",
  "it": "Il valore di perturbazione non influenza\nil frattale tanto quanto il seme nei\nconfronti degli insiemi di Julia,\nma è utile per ottenere un frattale\npiù casuale.",
  "pt": "Seu valor não afeta o\nfractal resultante assim como a semente\ndos Julias, mas é útil\nquando você quer fazer um fractal mais\ncasual.",
  "ro": "Valoarea ei nu afecteaza\nfractalul rezultat atat de tare precum afecteaza\nsamanta (valoarea initiala) multimile\nJulia, dar este folositor cand doresti\nsa faci astfel incat un fractal sa fie\nmai aleator.",
  "ru": "Его значение не влияет на\nрезультирующий фрактал так\nсильно, как зерно для Жюлиа,\nно полезно, когда вы хотите\nсделать фрактал более случайным.",
  "ar": "لا تؤثر قيمته في الفركتل الناتج\nبقدر تأثير البذرة في Julia،\nلكنه مفيد عندما تريد جعل\nالفركتل أكثر عشوائية.",
  "bn": "এর মান Julia-র বীজের মতো অতটা\nপ্রভাব ফেলে না, তবে ফ্র্যাক্টালকে আরও\nএলোমেলো করতে এটি বেশ কাজের।",
  "he": "הערך שלו לא משפיע על הפרקטל\nכמו שהזרע משפיע על ז'וליה,\nאבל הוא שימושי כשרוצים\nלהפוך פרקטל לאקראי יותר.",
  "hi": "इसका मान फ्रैक्टल को उतना नहीं\nबदलता जितना सीड जूलिया को, पर\nफ्रैक्टल को अधिक यादृच्छिक बनाने\nमें यह उपयोगी है।",
  "hy": "Դա այնքան մեծ ազդեցություն չունի,\nորքան սերմը Julia-ների համար, բայց\nօգտակար է պատահականություն տալու համար։",
  "id": "Pengaruhnya tidak sebesar benih pada\nJulia, tetapi berguna bila Anda ingin\nmembuat fraktal tampak lebih acak.",
  "is": "Gildið hefur ekki eins mikil áhrif á\nfraktalinn og fræið í Julia, en nýtist\nþegar þú vilt gera fraktalinn\nslembnari.",
  "ja": "ジュリアのシードほど劇的には\n変化しませんが、フラクタルに\n変化やランダムさを加えたいときに\n便利です。",
  "ko": "줄리아의 시드만큼 프랙탈을 크게\n바꾸지는 않지만, 프랙탈에 무작위성을\n더하고 싶을 때 유용합니다.",
  "nl": "De invloed is kleiner dan die van het\nzaadpunt bij Julia's, maar het is nuttig\nom een fractal willekeuriger te maken.",
  "pl": "Jej wartość nie wpływa na fraktal\ntak mocno jak ziarno na zbiory Julii,\nale przydaje się do uzyskania bardziej\nlosowych kształtów.",
  "sk": "Jej hodnota neovplyvňuje výsledný\nfraktál tak výrazne ako zárodok pri\nJuliových množinách, no hodí sa,\nak chcete fraktál viac znáhodniť.",
  "sr": "Њена вредност не утиче на фрактал\nтолико као семе код Јулијевих скупова,\nали је корисна када желите да фрактал\nучините насумичнијим.",
  "sv": "Dess värde påverkar inte fraktalen\nlika mycket som fröet gör för Julia,\nmen är användbart när du vill göra\nen fraktal mer slumpmässig.",
  "tr": "Sonucu Julia tohumu kadar etkilemez,\nama bir fraktalı daha rastgele hâle\ngetirmek istediğinizde işe yarar.",
  "uk": "Це значення не впливає на фрактал\nтак сильно, як зерно на Жюліа,\nале корисне, коли хочеться зробити\nфрактал випадковішим.",
  "vi": "Giá trị này không ảnh hưởng mạnh như\nhạt giống của Julia, nhưng hữu ích\nkhi bạn muốn phân hình ngẫu nhiên hơn.",
  "zh": "它的影响不像 Julia 种子那么大，\n但当你想让分形更具随机性时\n非常有用。",
  "zh-TW": "它的數值對碎形結果的影響\n不如種子點對茱莉亞集合那麼劇烈，\n但想讓碎形更隨機時相當好用。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.morphView({ x: "-0.758669", y: "-0.1510504", span: 3.136517000000e-03 }, { duration: 5.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await xaos.reset();
await xaos.setPalette({ algo: "xaos-2", seed: 1298613279, phase: 0.0000 });
await xaos.setFormula("newton");
await xaos.setZ0Offset(0.29505813953488375, -0.0125);
await xaos.setAngle(270.1700);
await xaos.setPlane("inv-mu-plus-quarter");
await xaos.setView({ x: "-1.877", y: "0.04055", span: 6.545000000000e+00 });
await sleep(5.000);
await xaos.reset();
await xaos.setPalette({ algo: "xaos-1", seed: 661894305, phase: 0.0000 });
await xaos.setFormula("octo");
await xaos.setZ0Offset(0.0, -0.025);
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0.452", y: "-0.086", span: 1.400000000000e+01 });
await sleep(5.000);
await xaos.reset();
await xaos.setPalette({ algo: "xaos-1", seed: 783556080, phase: 0.0000 });
await xaos.setFormula("newton");
await xaos.setZ0Offset(-0.36882267441860467, -0.0125);
await xaos.setColoring({ in: "zmag" });
await xaos.setView({ x: "2.5795", y: "0.027209", span: 9.983100000000e-01 });
await sleep(5.000);
await xaos.reset();
await xaos.setPalette({ algo: "xaos-1", seed: 2140656163, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setZ0Offset(1.6755087209302326, 0.0);
await xaos.setAngle(-90.1030);
await xaos.setColoring({ out: "truecolor" });
await xaos.setColoring({ outTrueColor: 9 });
await xaos.setJuliaMode(false);
await xaos.setView({ x: "2.036", y: "0.009591", span: 1.128000000000e+00 });
await sleep(5.000);
await xaos.reset();
await xaos.setPalette({ algo: "xaos-1", seed: 1570942905, phase: 0.0000 });
await xaos.setFormula("newton");
await xaos.setZ0Offset(-0.23183139534883723, -0.0125);
await xaos.setColoring({ out: "smooth" });
await xaos.setColoring({ in: "sinre2im2" });
await xaos.setPlane("inv-lambda-minus-one");
await xaos.setView({ x: "-0.0582", y: "-0.01618", span: 2.798000000000e+00 });
await sleep(5.000);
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
await xaos.reset();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "Autopilot",
  "cs": "Autopilot",
  "de": "Autopilot",
  "es": "Piloto automático",
  "fr": "Autopilote",
  "hu": "Autopilot\n(Robotpilóta)",
  "it": "Pilota automatico",
  "pt": "Piloto automático",
  "ro": "Pilot automat",
  "ru": "Автопилот",
  "ar": "الطيار الآلي",
  "bn": "অটোপাইলট",
  "he": "טייס אוטומטי",
  "hi": "ऑटोपायलट",
  "hy": "Ավտոպիլոտ",
  "id": "Autopilot",
  "is": "Sjálfstýring (Autopilot)",
  "ja": "オートパイロット",
  "ko": "자동 조종",
  "nl": "Autopiloot",
  "pl": "Autopilot",
  "sk": "Autopilot",
  "sr": "Аутопилот",
  "sv": "Autopilot",
  "tr": "Otopilot",
  "uk": "Автопілот",
  "vi": "Lái tự động (Autopilot)",
  "zh": "自动驾驶",
  "zh-TW": "自動導航（Autopilot）",
}, { pos: "bottom", align: "center" });
await sleep(4.000);
overlay.clearScreen();
overlay.setSubtitle({
  "en": "If you are lazy, you\ncan enable autopilot to\nlet XaoS explore a fractal\nautomatically.",
  "cs": "Ti línější můžou jednoduše\nzapnout autopilota a nechat\nXaoS zkoumat fraktál automaticky",
  "de": "Wenn Sie faul sind, können Sie den\nAutopiloten einschalten und XaoS\ndas Fraktal automatisch erforschen\nlassen.",
  "es": "Si eres un vago, puedes utilizar\nel piloto automático para permitir\nque XaoS explore un fractal automáticamente.",
  "fr": "Si vous êtes paresseux, vous\npouvez activer le pilote automatique pour\nque XaoS explore les fractales\nautomatiquement.",
  "hu": "A lusta felhasználók a robotpilóta\nsegítségével hátradőlve nézhetik a XaoS\nprogram automatikus fraktál-bejárását.",
  "it": "Per le persone pigre è possibile\nabilitare il pilota automatico,\nper lasciare che XaoS esplori\nun frattale in maniera automatica.",
  "pt": "Se estiver cansado, você\npode habilitar o piloto automático para\ndeixar que o XaoS explore um fractal\nautomaticamente.",
  "ro": "Daca esti lenes, poti seta pilotul\nautomat pentru a lasa XaoS\nsa exploreze un fractal in mod\nautomat.",
  "ru": "Если вам лень, вы можете\nвключить автопилот, чтобы\nXaoS автоматически исследовал\nфрактал.",
  "ar": "إذا كنت كسولاً، يمكنك تفعيل\nالطيار الآلي ليدع XaoS يستكشف\nالفركتل تلقائياً.",
  "bn": "অলস লাগলে অটোপাইলট চালু করে\nদিন, XaoS নিজে থেকেই\nফ্র্যাক্টাল ঘুরে দেখাবে।",
  "he": "אם אתם עצלנים, תוכלו\nלהפעיל טייס אוטומטי כדי\nש-XaoS תחקור פרקטל\nבאופן אוטומטי.",
  "hi": "यदि आप आलसी हैं, तो ऑटोपायलट\nचालू करें ताकि XaoS अपने आप\nफ्रैक्टल को एक्सप्लोर करे।",
  "hy": "Եթե ալարում եք, կարող եք միացնել\nավտոպիլոտը, որ XaoS-ն ինքնուրույն\nուսումնասիրի ֆրակտալը։",
  "id": "Jika Anda sedang malas, aktifkan\nautopilot agar XaoS menjelajahi fraktal\nsecara otomatis.",
  "is": "Ef þú ert latur geturðu kveikt á\nsjálfstýringu til að láta XaoS kanna\nfraktal sjálfkrafa.",
  "ja": "操作が面倒なときは、\nオートパイロットを有効にすれば\nXaoSが自動でフラクタルを探索します。",
  "ko": "귀찮을 때는 자동 조종을 켜서\nXaoS가 프랙탈을 자동으로 탐험하게\n할 수 있습니다.",
  "nl": "Als je lui bent, kun je de autopiloot\ninschakelen zodat XaoS een fractal\nautomatisch verkent.",
  "pl": "Jeśli jesteś leniwy, możesz włączyć\nautopilot, by XaoS automatycznie\neksplorował fraktal.",
  "sk": "Ak ste leniví, môžete zapnúť\nautopilota a nechať XaoS skúmať\nfraktál automaticky.",
  "sr": "Ако сте лењи, можете укључити\nаутопилота да XaoS сам\nистражује фрактал.",
  "sv": "Om du är lat kan du aktivera\nautopilot och låta XaoS utforska\nen fraktal automatiskt.",
  "tr": "Tembelseniz otopilotu açıp XaoS'un\nbir fraktalı otomatik olarak\nkeşfetmesine izin verebilirsiniz.",
  "uk": "Якщо вам ліньки, можете ввімкнути\nавтопілот, щоб XaoS автоматично\nдосліджував фрактал.",
  "vi": "Nếu lười, bạn có thể bật chế độ\nlái tự động để XaoS tự mình\nkhám phá phân hình.",
  "zh": "如果你懒得动手，\n可以开启自动驾驶，\n让 XaoS 自动探索分形。",
  "zh-TW": "如果您有點懶，可以啟用自動導航，\n讓 XaoS 自動探索碎形。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.display();
await xaos.setZoomCenter("0.11830570195200643288", "-0.63262382466199072246");
await xaos.setContinuousZoom(1);
await sleep(0.000);
await xaos.setZoomCenter("-0.033430232558139488666", "1.2000000000000000772");
await xaos.animateView({ x: "-0.75", y: "2.311E-05", span: 2.500000000000e+00 });
await sleep(0.044);
await xaos.setZoomCenter("-0.50597332748852788379", "-0.63107733520612090101");
await sleep(0.163);
await xaos.setZoomCenter("-0.6272283548927215359", "-0.4872437854576980818");
await sleep(0.400);
await xaos.setZoomCenter("-0.55180300863006073731", "-0.62641944354236262665");
await xaos.animateView({ x: "-0.7185", y: "-0.1025", span: 1.977000000000e+00 });
await sleep(0.154);
await xaos.setZoomCenter("-0.55957200243976194332", "-0.53426310317901038447");
await sleep(0.563);
await xaos.setZoomCenter("-0.58320407685096552328", "-0.63237695694138654868");
await xaos.animateView({ x: "-0.6714", y: "-0.2347", span: 1.396000000000e+00 });
await sleep(0.481);
await xaos.setZoomCenter("-0.53643474912637531841", "-0.67121162630718420007");
await sleep(0.238);
await xaos.setZoomCenter("-0.54478195147021088853", "-0.61675332687774657816");
await xaos.animateView({ x: "-0.64019", y: "-0.35597", span: 9.841000000000e-01 });
await sleep(0.722);
await xaos.setZoomCenter("-0.5389090203876405438", "-0.62023658255430552883");
await xaos.animateView({ x: "-0.61193", y: "-0.43314", span: 6.929600000000e-01 });
await sleep(0.155);
await xaos.setZoomCenter("-0.53346574817747029559", "-0.66866293532064771096");
await sleep(0.326);
await xaos.setZoomCenter("-0.52417062832957606836", "-0.66314996768672422275");
await sleep(0.478);
await xaos.setZoomCenter("-0.52970204700481322998", "-0.66752423900691178232");
await xaos.animateView({ x: "-0.58103", y: "-0.51748", span: 4.349100000000e-01 });
await sleep(0.479);
await xaos.setZoomCenter("-0.52677784988132239923", "-0.67272729319905408876");
await sleep(0.643);
await xaos.setZoomCenter("-0.52677784988132239879", "-0.66511495176183804288");
await xaos.animateView({ x: "-0.55867", y: "-0.58189", span: 2.522100000000e-01 });
await sleep(0.325);
await xaos.setZoomCenter("-0.57706454064058434355", "-0.62824014705209962135");
await sleep(0.233);
await xaos.setZoomCenter("-0.58930262093696508097", "-0.61856221688668589019");
await xaos.animateView({ x: "-0.55688", y: "-0.59741", span: 1.922900000000e-01 });
await sleep(0.078);
await xaos.setZoomCenter("-0.58930262093696508254", "-0.62414362384237466013");
await sleep(0.721);
await xaos.setZoomCenter("-0.59040772523228185822", "-0.61824465332806304675");
await xaos.animateView({ x: "-0.56732", y: "-0.60585", span: 1.304300000000e-01 });
await sleep(0.409);
await xaos.setZoomCenter("-0.59449543080725952252", "-0.62255475514505098969");
await sleep(0.234);
await xaos.setZoomCenter("-0.59449543080725952176", "-0.62303456756424900457");
await xaos.animateView({ x: "-0.573975", y: "-0.609671", span: 9.545550000000e-02 });
await sleep(0.721);
await xaos.setZoomCenter("-0.59392530580053555565", "-0.6223582813493764375");
await xaos.animateView({ x: "-0.580035", y: "-0.613616", span: 6.725000000000e-02 });
await sleep(0.397);
await xaos.setZoomCenter("-0.59416045277480668654", "-0.61984788468612326732");
await sleep(0.321);
await xaos.setZoomCenter("-0.59395938307256255801", "-0.62008639495361285194");
await xaos.animateView({ x: "-0.584162", y: "-0.615817", span: 4.743610000000e-02 });
await sleep(0.084);
await xaos.setZoomCenter("-0.5912589577572650286", "-0.62237444004834770601");
await sleep(0.480);
await xaos.setZoomCenter("-0.59278684601691370473", "-0.62237444004834770574");
await xaos.animateView({ x: "-0.585947", y: "-0.617326", span: 3.606160000000e-02 });
await sleep(0.158);
await xaos.setZoomCenter("-0.59363587892642540663", "-0.62203873048412698708");
await sleep(0.404);
await xaos.setZoomCenter("-0.59456685001086576016", "-0.62093440616327360166");
await xaos.animateView({ x: "-0.58774", y: "-0.618464", span: 2.744920000000e-02 });
await sleep(0.320);
await xaos.setZoomCenter("-0.59037801972761568025", "-0.62235406884055244711");
await sleep(0.555);
await xaos.setZoomCenter("-0.59053019667560118969", "-0.62199304215015923796");
await xaos.animateView({ x: "-0.589094", y: "-0.619661", span: 1.793780000000e-02 });
await sleep(0.564);
await xaos.setZoomCenter("-0.59035634279017973482", "-0.62123687766460201323");
await xaos.animateView({ x: "-0.589437", y: "-0.620214", span: 1.363860000000e-02 });
await sleep(0.641);
await xaos.setZoomCenter("-0.59099232888604331926", "-0.62173981839328493963");
await xaos.animateView({ x: "-0.589687", y: "-0.6204911", span: 9.989632000000e-03 });
await sleep(0.551);
await xaos.setZoomCenter("-0.59118737521536688777", "-0.6218940619272787501");
await xaos.animateView({ x: "-0.5899954", y: "-0.6207859", span: 7.642600000000e-03 });
await sleep(0.167);
await xaos.setZoomCenter("-0.59121734341979726492", "-0.62235619230732235866");
await sleep(0.231);
await xaos.setZoomCenter("-0.59119055761232205162", "-0.62232441879776555384");
await sleep(0.724);
await xaos.setZoomCenter("-0.59124707275493918856", "-0.62221268771121213337");
await xaos.animateView({ x: "-0.5904998", y: "-0.6214149", span: 4.432012000000e-03 });
await sleep(0.652);
await xaos.setZoomCenter("-0.59135694631621453201", "-0.6223756036813790219");
await xaos.animateView({ x: "-0.5907037", y: "-0.621633", span: 3.228778000000e-03 });
await sleep(0.713);
await xaos.setZoomCenter("-0.59123060214062214164", "-0.62236407519426926522");
await xaos.animateView({ x: "-0.5908937", y: "-0.6218503", span: 2.283592000000e-03 });
await sleep(0.722);
await xaos.setZoomCenter("-0.59127848357459232028", "-0.6224127585832911608");
await xaos.animateView({ x: "-0.5909938", y: "-0.6220027", span: 1.608014000000e-03 });
await sleep(0.709);
await xaos.setZoomCenter("-0.59135161575971778933", "-0.62234914198823029308");
await xaos.animateView({ x: "-0.5910779", y: "-0.6221213", span: 1.139446000000e-03 });
await sleep(0.493);
await xaos.setZoomCenter("-0.59138228378363149912", "-0.62231276336676023716");
await sleep(0.147);
await xaos.setZoomCenter("-0.59143596245709859337", "-0.62226182415662870492");
await xaos.animateView({ x: "-0.5911545", y: "-0.62217836", span: 8.346768300000e-04 });
await sleep(0.664);
await xaos.setZoomCenter("-0.59147503093488323125", "-0.62228654058211452639");
await xaos.animateView({ x: "-0.59123301", y: "-0.62220193", span: 6.043813800000e-04 });
await sleep(0.575);
await xaos.setZoomCenter("-0.59148487628761120354", "-0.6222865405821145265");
await xaos.animateView({ x: "-0.59129222", y: "-0.62222255", span: 4.570720000000e-04 });
await sleep(0.051);
await xaos.setZoomCenter("-0.59148294967599173376", "-0.62225683090224463359");
await sleep(0.315);
await xaos.setZoomCenter("-0.59146978729818324848", "-0.62225487923932820304");
await sleep(0.658);
await xaos.setZoomCenter("-0.5914530315285976825", "-0.62226197774269942809");
await xaos.animateView({ x: "-0.59136281", y: "-0.62223557", span: 2.779814700000e-04 });
await sleep(0.650);
await xaos.setZoomCenter("-0.59144867546981413556", "-0.62227644586621774677");
await xaos.animateView({ x: "-0.59138715", y: "-0.62224299", span: 2.027398000000e-04 });
await sleep(0.080);
await xaos.setZoomCenter("-0.59145035314421140829", "-0.62227047565939710711");
await sleep(0.320);
await xaos.setZoomCenter("-0.59144820016748629187", "-0.62227728599496896978");
await sleep(0.379);
await xaos.setZoomCenter("-0.59144939457930694056", "-0.62227516076566050535");
await xaos.animateView({ x: "-0.59140668", y: "-0.62225295", span: 1.388066200000e-04 });
await sleep(0.173);
await xaos.setZoomCenter("-0.59144884524764033132", "-0.62227320590262622701");
await sleep(0.390);
await xaos.setZoomCenter("-0.59144429863493464038", "-0.62226727335694404278");
await xaos.animateView({ x: "-0.59141671", y: "-0.62225777", span: 1.055829100000e-04 });
await sleep(0.732);
await xaos.setZoomCenter("-0.59144142468828634208", "-0.62227068245227857559");
await xaos.animateView({ x: "-0.5914249", y: "-0.622260696", span: 7.397075020000e-05 });
await sleep(0.715);
await xaos.setZoomCenter("-0.59139728925507639815", "-0.62224771090660505382");
await xaos.animateView({ x: "-0.591428797", y: "-0.622263131", span: 5.227282520000e-05 });
await sleep(0.736);
await xaos.setZoomCenter("-0.59139776215558527807", "-0.62224621501901834346");
await xaos.animateView({ x: "-0.591419331", y: "-0.62225846", span: 3.655076530000e-05 });
await sleep(0.248);
await xaos.setZoomCenter("-0.59139706224783988127", "-0.62224820758396523815");
await sleep(0.156);
await xaos.setZoomCenter("-0.59139836226876607643", "-0.62225005809651121546");
await sleep(0.198);
await xaos.setZoomCenter("-0.59139812674795921946", "-0.6222515946667407782");
await xaos.animateView({ x: "-0.591413878", y: "-0.622255959", span: 2.727560390000e-05 });
await sleep(0.402);
await xaos.setZoomCenter("-0.59139783599021713667", "-0.62225113480162226571");
await sleep(0.098);
await xaos.setZoomCenter("-0.59139718955308884381", "-0.62224992981733977297");
await sleep(0.410);
await xaos.setZoomCenter("-0.59139832505038205914", "-0.62224876247391557569");
await xaos.animateView({ x: "-0.591408081", y: "-0.622254023", span: 1.753359570000e-05 });
await sleep(0.636);
await xaos.setZoomCenter("-0.59139760190925815312", "-0.62224783869469734457");
await xaos.animateView({ x: "-0.591405468", y: "-0.622252601", span: 1.287046320000e-05 });
await sleep(0.553);
await xaos.setZoomCenter("-0.59139781412275886624", "-0.62224849319040437175");
await xaos.animateView({ x: "-0.5914036186", y: "-0.6222514932", span: 9.836136498000e-06 });
await sleep(0.086);
await xaos.setZoomCenter("-0.59139834180083273896", "-0.62224791540390862992");
await sleep(0.091);
await xaos.setZoomCenter("-0.59139799224694331368", "-0.62224809968979056445");
await sleep(0.560);
await xaos.setZoomCenter("-0.59139814023435080412", "-0.62224788903737052306");
await xaos.animateView({ x: "-0.5914019357", y: "-0.6222504666", span: 6.873546451000e-06 });
await sleep(0.128);
await xaos.setZoomCenter("-0.59139839006543567162", "-0.62224825124458321989");
await sleep(0.407);
await xaos.setZoomCenter("-0.59139809388742486674", "-0.62224841339615200009");
await xaos.animateView({ x: "-0.591401109", y: "-0.62224995", span: 5.298639403000e-06 });
await sleep(0.073);
await xaos.setZoomCenter("-0.59139789648363192011", "-0.62224880366571966463");
await sleep(0.073);
await xaos.setZoomCenter("-0.59139768481878476284", "-0.6222491802831718481");
await sleep(0.403);
await xaos.setZoomCenter("-0.59139771928443058568", "-0.6222493642584123092");
await xaos.animateView({ x: "-0.591400318", y: "-0.6222497496", span: 4.056020309000e-06 });
await sleep(0.093);
await xaos.setZoomCenter("-0.59139770274018801531", "-0.62224916800946595478");
await sleep(0.718);
await xaos.setZoomCenter("-0.59139777266766208985", "-0.62224897446307794122");
await xaos.animateView({ x: "-0.5913994672", y: "-0.6222495624", span: 2.734717315000e-06 });
await sleep(0.318);
await xaos.setZoomCenter("-0.5913976922345006949", "-0.62224903409455966519");
await sleep(0.407);
await xaos.setZoomCenter("-0.59139775020005902538", "-0.62224907338549969611");
await xaos.animateView({ x: "-0.59139895", y: "-0.6222494003", span: 1.923187954000e-06 });
await sleep(0.573);
await xaos.setZoomCenter("-0.59139770007333778562", "-0.62224901392483726001");
await xaos.animateView({ x: "-0.5913986574", y: "-0.6222493196", span: 1.455825276000e-06 });
await sleep(0.559);
await xaos.setZoomCenter("-0.59139770963711510708", "-0.62224901959714656776");
await xaos.animateView({ x: "-0.5913984299", y: "-0.6222492471", span: 1.109560102000e-06 });
await sleep(0.477);
await xaos.setZoomCenter("-0.59139770206378414744", "-0.62224900163007173962");
await sleep(0.473);
await xaos.setZoomCenter("-0.59139771413829044747", "-0.62224901595293438504");
await xaos.animateView({ x: "-0.59139816231", y: "-0.62224915935", span: 6.994992528500e-07 });
await sleep(0.493);
await xaos.setZoomCenter("-0.59139773074949487659", "-0.62224903002745242359");
await sleep(0.214);
await xaos.setZoomCenter("-0.59139772645794069344", "-0.62224905039013709911");
await xaos.animateView({ x: "-0.59139803376", y: "-0.62224911982", span: 4.959549736400e-07 });
await sleep(0.476);
await xaos.setZoomCenter("-0.59139773327363782008", "-0.62224904230531016266");
await sleep(0.108);
await xaos.setZoomCenter("-0.59139771228962847787", "-0.62224905187891654693");
await xaos.animateView({ x: "-0.5913979579", y: "-0.6222491023", span: 3.735188715900e-07 });
await sleep(0.455);
await xaos.setZoomCenter("-0.59139772136930585512", "-0.62224905034029141489");
await sleep(0.743);
await xaos.setZoomCenter("-0.59139771866220852583", "-0.62224905355146893681");
await xaos.animateView({ x: "-0.59139785238", y: "-0.62224907964", span: 2.086995578900e-07 });
await sleep(0.111);
await xaos.animateView({ x: "-0.59139784876", y: "-0.62224907893", span: 2.030571004200e-07 });
await xaos.setContinuousZoom(0);
await xaos.waitComplete();
await xaos.reset();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "Fast Julia browsing mode",
  "cs": "Režim pro výběr Juliovy množiny",
  "de": "Schneller Julia-Suchmodus",
  "es": "Modo de visionamiento de Julias\nmás veloz",
  "fr": "Mode d'exploration rapide Julia",
  "hu": "Gyors Julia-böngésző mód",
  "it": "Modo di esplorazione Julia veloce",
  "pt": "Modo rápido de navegação Julia",
  "ro": "Modul de parcurgere rapida\na unei multimi Julia",
  "ru": "Быстрый режим просмотра Жюлиа",
  "ar": "وضع تصفّح Julia السريع",
  "bn": "দ্রুত Julia ব্রাউজিং মোড",
  "he": "מצב דפדוף ז'וליה מהיר",
  "hi": "तेज़ जूलिया ब्राउज़िंग मोड",
  "hy": "Julia-ի արագ դիտման ռեժիմ",
  "id": "Mode jelajah Julia cepat",
  "is": "Hraður Julia-skoðunarhamur",
  "ja": "高速ジュリア閲覧モード",
  "ko": "빠른 줄리아 탐색 모드",
  "nl": "Snelle Julia-verkenmodus",
  "pl": "Tryb szybkiego przeglądania Julii",
  "sk": "Rýchly režim prehliadania Juliových množín",
  "sr": "Брзи режим прегледа Јулијевих скупова",
  "sv": "Snabbt Julia-bläddringsläge",
  "tr": "Hızlı Julia gezinti kipi",
  "uk": "Швидкий перегляд множин Жюліа",
  "vi": "Chế độ duyệt nhanh Julia",
  "zh": "快速 Julia 浏览模式",
  "zh-TW": "快速茱莉亞瀏覽模式",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "This mode lets you morph\nthe Julia set according to the\ncurrent seed.",
  "cs": "V tomto režimu můžete měnit\nparametr Juliovy množiny plynule",
  "de": "In diesem Modus können Sie den\nAnfangswert einer Juliamenge\ndurch eine Animation finden.",
  "es": "Este modo te permite varias la\nsemilla del Julia.",
  "fr": "Ce mode permet de faire varier\nla valeur initiale du Julia.",
  "hu": "Ebben az üzemmódban a\nJulia-halmaz közvetlenül vizsgálható\na mag-pont interaktív választásával.",
  "it": "Questo modo permette la trasformazione\ndell'insieme di Julia in accordo con\nil seme attuale.",
  "pt": "Este modo permite transformar\no conjunto Julia de acordo com a\nsemente atual.",
  "ro": "Acest mod iti da voie sa \"morph\"\nmultimea Julia in concordanta cu\nsamanta (valoarea initiala) curenta.",
  "ru": "Этот режим позволяет вам\nизменять множество Жюлиа\nв соответствии с текущим зерном.",
  "ar": "يتيح لك هذا الوضع تشكيل\nمجموعة Julia حسب\nالبذرة الحالية.",
  "bn": "এই মোডে বর্তমান বীজ অনুযায়ী\nJulia সেটকে পরিবর্তন (morph)\nকরা যায়।",
  "he": "מצב זה מאפשר לעצב את קבוצת\nז'וליה בהדרגה בהתאם\nלזרע הנוכחי.",
  "hi": "यह मोड आपको वर्तमान सीड के अनुसार\nजूलिया सेट को सहजता से बदलने\nदेता है।",
  "hy": "Այս ռեժիմը թույլ է տալիս փոխակերպել\nJulia բազմությունը՝ ըստ ընթացիկ\nսերմի։",
  "id": "Mode ini membiarkan Anda mengubah bentuk\nhimpunan Julia sesuai benih saat ini.",
  "is": "Þessi hamur leyfir þér að ummynda\nJulia-mengið eftir núverandi fræi.",
  "ja": "このモードでは、現在のシードに\n応じてジュリア集合を滑らかに\n変形させることができます。",
  "ko": "이 모드에서는 현재 시드에 따라\n줄리아 집합을 실시간으로\n변형할 수 있습니다.",
  "nl": "In deze modus kun je de Julia-set\nvloeiend laten vervormen op basis van\nhet huidige zaadpunt.",
  "pl": "Ten tryb pozwala przekształcać\nzbiór Julii zgodnie z bieżącym\nziarnem.",
  "sk": "Tento režim vám umožňuje plynulo\nmeniť Juliovu množinu podľa\naktuálneho zárodku.",
  "sr": "Овај режим вам омогућава да мењате\nоблик Јулијевог скупа према\nтренутном семену.",
  "sv": "Detta läge låter dig förvandla\nJuliamängden efter det aktuella fröet.",
  "tr": "Bu kip, geçerli tohuma göre Julia\nkümesini anlık olarak dönüştürmenizi\nsağlar.",
  "uk": "Цей режим дозволяє змінювати\nмножину Жюліа відповідно до\nпоточного зерна.",
  "vi": "Chế độ này cho phép bạn biến đổi\ntập Julia theo hạt giống hiện tại.",
  "zh": "此模式让你根据当前种子\n实时变形浏览 Julia 集。",
  "zh-TW": "這個模式讓您依據目前的種子點\n即時變形茱莉亞集合。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "It is also useful as a preview of an\narea before you zoom in - because of\nthe thematic correspondence between\nthe Julia and the point you choose,\nyou can see the approximate theme\naround a point before you zoom in.",
  "cs": "Díky podobnosti s okolím\nbodu v Mandelbrotově množině je také\njej možné použít jako preview bodu\npřed tím, než tam začnete zoomovat",
  "de": "Er ist auch nützlich als eine Vorschau\nder Juliamenge, bevor Sie hineinzoomen.\nWegen des thematischen Zusammenhangs\nzwischen Juliamenge und der Umgebung\ndes gewählten Punktes können Sie das\nungefähre Aussehen im Voraus bestimmen.",
  "es": "También es útil como una\nvisión previa antes de ampliarlo - debido a \nla correspondencia temática entre el Julia\ny el punto que elijas,  puedes ver el tema\naproximado alrededor del punto antes de\nampliarlo.",
  "fr": "Il est aussi utile pour prévisualiser\nune zone avant de zoomer - parce que\ndans la correspondance thématique \nentre le Julia et le point que \nvous choisissez, vous pouvez voir \nle thème approximatif près d'un \npoint avant de zoomer.",
  "hu": "A Julia-halmaz konkrét kirajzolása\nelőtt érdemes használni, mivel\nközelítőleg máris látható, hogy a kép\nmilyen témájú lesz belenagyítás után.",
  "it": "È anche utile come anteprima di\nun'area prima dell'ingrandimento: a\ncausa della corrispondenza tematica tra\nl'insieme di Julia e il punto scelto,\nè possibile vedere il tema approssimato\nintorno ad un punto prima di ingrandire.",
  "pt": "Ele também serve como uma previsão de uma\nárea antes da ampliação - por causa da\ncorrespondência temática entre\no Julia e o ponto escolhido,\nvocê visualiza o tema aproximado\nao redor do ponto antes de ampliá-lo.",
  "ro": "Este folositor de asemenea si ca\navanpremiera a unei zone inainte sa\no maresti - din cauza corespondentei\ntematice intre Julia si punctul ales,\npoti vedea tema aproximtiva din jurul\nunui punct inainte sa maresti.",
  "ru": "Это также полезно в качестве предварительного\nпросмотра области перед увеличением - из-за\nтематического соответствия между Жюлиа и\nвыбранной точкой вы можете увидеть\nприблизительную тему вокруг точки, прежде\nчем увеличивать масштаб.",
  "ar": "وهو مفيد أيضاً لمعاينة منطقة\nقبل التكبير - فبسبب توافق الطابع\nبين Julia والنقطة المختارة،\nيمكنك رؤية الطابع التقريبي\nحول النقطة قبل التكبير.",
  "bn": "জুম করার আগে এলাকার প্রাকদর্শন\nহিসেবেও এটি কাজের - নকশার মিলের\nকারণে জুমের আগেই বিন্দুটির চারপাশের\nসম্ভাব্য রূপ দেখা যায়।",
  "he": "הוא שימושי גם כתצוגה מקדימה\nלפני התקרבות - בזכות הדמיון\nהמוטיבי בין ז'וליה לנקודה שבחרתם,\nאפשר לראות את הסגנון המשוער\nסביב הנקודה לפני שמתקרבים.",
  "hi": "यह ज़ूम इन करने से पहले पूर्वावलोकन\nमें भी उपयोगी है - जूलिया और चुने गए\nबिंदु के थीम मेल के कारण आप ज़ूम से\nपहले ही आसपास की थीम देख सकते हैं।",
  "hy": "Օգտակար է նաև նախադիտման համար.\nթեմատիկ համապատասխանության շնորհիվ\nկարող եք տեսնել կետի շրջակա թեման\nմինչև մոտեցնելը։",
  "id": "Juga berguna sebagai pratinjau sebelum\nmemperbesar — berkat kesamaan tema,\nAnda bisa melihat gambaran di sekitar\ntitik sebelum zoom masuk.",
  "is": "Hann er einnig gagnlegur til\nforskoðunar áður en þú þysjar inn –\nvegna þematengsla sérðu áætlað þema í\nkringum punkt áður en þysjað er.",
  "ja": "ズーム前のプレビューにも便利です。\nシード点とジュリア集合には\nテーマの対応関係があるため、\nズーム前にその付近の大まかな\n雰囲気を確認できます。",
  "ko": "확대 전에 영역을 미리 볼 때도\n유용합니다. 줄리아 집합과 선택한 점\n사이에 주제 대응이 있으므로, 확대 전에\n대략적인 분위기를 확인할 수 있습니다.",
  "nl": "Het is ook handig als voorproefje vóór\nhet inzoomen: door het thematische\nverband zie je het thema rond een punt\nal voordat je inzoomt.",
  "pl": "Przydaje się też jako podgląd obszaru\nprzed przybliżeniem — dzięki zgodności\nmotywu między zbiorem Julii a wybranym\npunktem zobaczysz przybliżony motyw\nzanim przybliżysz.",
  "sk": "Hodí sa aj ako náhľad oblasti pred\npriblížením – vďaka tematickej\nsúvislosti medzi Juliovou množinou\na zvoleným bodom uvidíte približný\nmotív okolia ešte pred priblížením.",
  "sr": "Користан је и као преглед области\nпре зумирања – због тематске везе\nизмеђу Јулијевог скупа и изабране\nтачке, видите приближну тему околине\nпре него што зумирате.",
  "sv": "Det är också användbart som\nförhandsvisning innan du zoomar in –\ngenom den tematiska kopplingen ser\ndu det ungefärliga temat kring en\npunkt innan du zoomar.",
  "tr": "Yakınlaşmadan önce bir bölgeyi ön\nizlemek için de kullanışlıdır; tema\nilişkisi sayesinde yakınlaşmadan önce\no noktanın civarındaki temayı\ngörebilirsiniz.",
  "uk": "Він також зручний для попереднього\nперегляду ділянки перед наближенням:\nчерез тематичну відповідність між\nЖюліа та точкою ви побачите приблизний\nмотив іще до збільшення.",
  "vi": "Nó cũng hữu ích để xem trước một vùng\ntrước khi phóng to - nhờ sự tương ứng\nchủ đề giữa Julia và điểm bạn chọn,\nbạn thấy trước dáng vẻ quanh điểm đó.",
  "zh": "它也适合在放大前预览某个区域——\n由于 Julia 集与所选点之间存在主题\n对应关系，你在放大前就能大致\n看到该点周围的风格。",
  "zh-TW": "它也適合在放大前先預覽某個區域——\n由於茱莉亞集合與選取點之間\n存在主題上的對應關係，\n放大前就能先窺見該點周圍的大致主題。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setView({ x: "-0.75", y: "0", span: 2.500000000000e+00 });
await xaos.waitComplete();
await xaos.setFastJulia(true);
await xaos.setJuliaPreviewSeed({ re: "-1.7721656976744186704", im: "0" });
await sleep(1.000);
await xaos.morphJulia({ re: "0.53561046511627915254", im: "-0" }, { duration: 3.000, easing: ease.smoothInOut });
await xaos.morphJulia({ re: "-0.28633720930232555162", im: "-1.0750000000000000692" }, { duration: 3.000, easing: ease.smoothInOut });
await xaos.morphJulia({ re: "-1.7721656976744186704", im: "0" }, { duration: 3.000, easing: ease.smoothInOut });
await sleep(1.000);
await xaos.setFastJulia(false);
overlay.clearScreen();
overlay.setSubtitle({
  "en": "Image rotation",
  "cs": "Rotace obrazu",
  "de": "Bildrotation",
  "es": "Rotación de la imagen",
  "fr": "Défilement d'images",
  "hu": "Képforgatás",
  "it": "Rotazione dell'immagine",
  "pt": "Rotação de imagem",
  "ro": "Rotirea imaginilor",
  "ru": "Поворот изображения",
  "ar": "تدوير الصورة",
  "bn": "ছবি ঘোরানো",
  "he": "סיבוב תמונה",
  "hi": "छवि घुमाव",
  "hy": "Պատկերի պտտում",
  "id": "Rotasi gambar",
  "is": "Snúningur mynda",
  "ja": "画像の回転",
  "ko": "이미지 회전",
  "nl": "Afbeeldingsrotatie",
  "pl": "Obrót obrazu",
  "sk": "Otáčanie obrazu",
  "sr": "Ротација слике",
  "sv": "Bildrotation",
  "tr": "Görüntü döndürme",
  "uk": "Обертання зображення",
  "vi": "Xoay ảnh",
  "zh": "图像旋转",
  "zh-TW": "影像旋轉",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setFilter("rotate", true);
await sleep(1.000);
await Promise.all([
  xaos.morphView({ x: "-1.861217", y: "-2.963977E-05", span: 4.662986000000e-03 }, { duration: 10.000, easing: ease.smoothInOut }),
  xaos.morphAngle(720.0000, { duration: 10.000, easing: ease.smoothInOut }),
]);
await xaos.setFilter("rotate", false);
await xaos.setPalette({ cycleEnabled: false });
overlay.setSubtitle({
  "en": "Color cycling",
  "cs": "Rotace palety",
  "de": "Palettenrotation",
  "es": "Color cíclico",
  "fr": "Défilement de couleurs",
  "hu": "Színforgatás",
  "it": "Ciclo dei colori",
  "pt": "Alteração de cor",
  "ro": "Ciclarea culorilor",
  "ru": "Цвет зацикливания",
  "ar": "تدوير الألوان",
  "bn": "কালার সাইক্লিং",
  "he": "החלפת צבעים מחזורית",
  "hi": "रंग साइक्लिंग",
  "hy": "Գույների ցիկլային փոփոխություն",
  "id": "Siklus warna",
  "is": "Litahringrás",
  "ja": "カラーサイクリング（色循環）",
  "ko": "색상 순환",
  "nl": "Kleurcyclus",
  "pl": "Cykliczna zmiana kolorów",
  "sk": "Cyklovanie farieb",
  "sr": "Циклирање боја",
  "sv": "Färgvandring",
  "tr": "Renk döngüsü",
  "uk": "Циклічна зміна кольорів",
  "vi": "Xoay vòng màu",
  "zh": "颜色循环",
  "zh-TW": "色彩循環",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setFilter("palette", true);
await xaos.setPalette({ cycleEnabled: true });
await xaos.morphView({ x: "-1.863875649", y: "-4.344248115E-08", span: 4.042594923000e-06 }, { duration: 5.000, easing: ease.smoothInOut });
await sleep(1.000);
await xaos.setPalette({ cycleEnabled: false });
await sleep(1.000);
await xaos.setFilter("palette", false);
overlay.clearScreen();
overlay.setSubtitle({
  "en": "Bailout",
  "de": "Fluchtradius",
  "hu": "Kilépési teszt",
  "it": "Bailout",
  "pt": "Bailout",
  "ro": "Salvare (bailout)",
  "ru": "Спасение",
  "ar": "حد الهروب (Bailout)",
  "bn": "বেইলআউট (Bailout)",
  "cs": "Bailout",
  "es": "Bailout",
  "fr": "Bailout",
  "he": "סף בריחה (Bailout)",
  "hi": "बेलआउट",
  "hy": "Դուրսբերման շեմ (Bailout)",
  "id": "Bailout",
  "is": "Flóttagildi (Bailout)",
  "ja": "ベイルアウト（脱出判定値）",
  "ko": "탈출 값 (Bailout)",
  "nl": "Bailout",
  "pl": "Wartość ucieczki (bailout)",
  "sk": "Bailout (hranica úniku)",
  "sr": "Bailout (граница бекства)",
  "sv": "Flyktvärde (Bailout)",
  "tr": "Kaçış eşiği (Bailout)",
  "uk": "Поріг втечі (bailout)",
  "vi": "Ngưỡng thoát (Bailout)",
  "zh": "逃逸值 (Bailout)",
  "zh-TW": "逃逸半徑（Bailout）",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("mandel");
await xaos.setBailout(4.0);
await xaos.setColoring({ out: "smooth" });
await xaos.setView({ x: "-0.75", y: "0", span: 2.500000000000e+00 });
overlay.setSubtitle({
  "en": "That's the Mandelbrot set with an\noutcoloring mode 'smooth.'",
  "de": "Das ist die Mandelbrotmenge unter\nVerwendung der äußeren Färbung Smooth.",
  "hu": "A képen a Mandelbrot-halmaz látható\n'smooth' külső színezéssel.",
  "it": "Questo è l'insieme di Mandelbrot con un\nmodo di colorazione esterna \"uniforme\".",
  "pt": "Esse é o conjunto Mandelbrot com um\nmodo de cor externa 'suave.'",
  "ro": "Aceasta este multimea Mandelbrot\ncu modul de colorare exterioara 'neted.'",
  "ru": "Это множество Мандельброта с режимом «плавного» окрашивания снаружи.",
  "ar": "هذه مجموعة Mandelbrot مع\nوضع التلوين الخارجي 'smooth'.",
  "bn": "এটি 'smooth' আউট-কালারিং মোডে\nMandelbrot সেট।",
  "cs": "Toto je Mandelbrotova množina\ns vnějším vybarvením 'smooth'.",
  "es": "Este es el conjunto Mandelbrot con\nel modo de coloreado exterior 'smooth'.",
  "fr": "Voici l'ensemble de Mandelbrot avec\nun mode de coloration extérieure\n« smooth ».",
  "he": "זו קבוצת מנדלברוט עם מצב\nהצביעה החיצוני 'smooth'.",
  "hi": "यह बाहरी रंग मोड 'smooth' के साथ\nमैंडलब्रॉट सेट है।",
  "hy": "Սա Mandelbrot-ի բազմությունն է՝\n'smooth' արտաքին գունավորմամբ։",
  "id": "Itu adalah himpunan Mandelbrot dengan\nmode pewarnaan luar 'smooth'.",
  "is": "Þetta er Mandelbrot-mengið með ytri\nlitunaraðferðinni „smooth“.",
  "ja": "外側カラーリングを「smooth」にした\nマンデルブロ集合です。",
  "ko": "외부 채색 모드 'smooth'를 적용한\n만델브로트 집합입니다.",
  "nl": "Dat is de Mandelbrot-verzameling met\nde buitenkleurmodus 'smooth'.",
  "pl": "To zbiór Mandelbrota z trybem\nkolorowania zewnętrznego 'smooth'.",
  "sk": "Toto je Mandelbrotova množina\ns režimom vonkajšieho farbenia „smooth“.",
  "sr": "Ово је Манделбротов скуп са\nспољашњим режимом бојења 'smooth'.",
  "sv": "Detta är Mandelbrotmängden med yttre\nfärgläggningsläget ’smooth’.",
  "tr": "Bu, 'smooth' dış renklendirme kipinde\nMandelbrot kümesidir.",
  "uk": "Це множина Мандельброта з режимом\nзовнішнього розфарбування 'smooth'.",
  "vi": "Đây là tập Mandelbrot với chế độ\ntô màu ngoài 'smooth'.",
  "zh": "这是使用“smooth”外部着色\n模式的 Mandelbrot 集。",
  "zh-TW": "這是套用「平滑（smooth）」\n外部著色模式的曼德布洛特集合。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("mandel");
await xaos.setBailout(64.0);
await xaos.setColoring({ out: "smooth" });
await xaos.setView({ x: "-0.75", y: "0", span: 2.500000000000e+00 });
overlay.setSubtitle({
  "en": "By increasing bailout to 64, you get\nmore balanced color transitions.",
  "de": "Vergrößert man den Fluchtradius auf 64,\nerhält man ausgeglichenere\nFarbübergänge.",
  "hu": "Ha a kilépési értéket 64-re állítjuk,\na színátmenetek finomabbak.",
  "it": "Incrementando a 64 il valore di bailout,\notteniamo una variazione graduale\ndel colore.",
  "pt": "Ampliando o valor para 64, obtemos\ntransições de cores mais balanceadas.",
  "ro": "Prin marirea valorii de salvare\n(bailout) la 64, obtii\ntranzitii mai echilibrate de culoare.",
  "ru": "Увеличив спасение до 64, вы получите\nболее сбалансированные цветовые\nпереходы.",
  "ar": "بزيادة حد الهروب إلى 64، تحصل\nعلى انتقالات لونية أكثر توازناً.",
  "bn": "বেইলআউট 64-এ বাড়ালে আরও\nসুষম রঙের রূপান্তর পাওয়া যায়।",
  "cs": "Zvýšením hodnoty bailout na 64\nzískáte vyváženější barevné přechody.",
  "es": "Al aumentar bailout a 64, obtienes\ntransiciones de color más\nequilibradas.",
  "fr": "En augmentant le bailout à 64,\nvous obtenez des transitions de\ncouleurs plus équilibrées.",
  "he": "על ידי הגדלת סף הבריחה ל-64,\nתקבלו מעברי צבע מאוזנים יותר.",
  "hi": "बेलआउट को बढ़ाकर 64 करने पर अधिक\nसंतुलित रंग संक्रमण मिलते हैं।",
  "hy": "Bailout-ը 64 դարձնելով՝ ստանում եք\nավելի հավասարակշռված անցումներ։",
  "id": "Dengan menaikkan bailout ke 64, Anda\nmendapat gradasi warna lebih seimbang.",
  "is": "Með því að hækka flóttagildið í 64\nfærðu jafnari litaskil.",
  "ja": "ベイルアウト値を64に上げると、\n色の移り変わりがより自然になります。",
  "ko": "탈출 값을 64로 올리면\n색 전환이 더 균형 잡혀집니다.",
  "nl": "Door bailout te verhogen naar 64 krijg\nje evenwichtigere kleurovergangen.",
  "pl": "Zwiększając wartość ucieczki do 64,\nuzyskasz bardziej zrównoważone\nprzejścia kolorów.",
  "sk": "Zvýšením hodnoty bailout na 64\nzískate vyváženejšie prechody farieb.",
  "sr": "Повећањем bailout-а на 64 добијате\nуједначеније прелазе боја.",
  "sv": "Genom att öka flyktvärdet till 64\nfår du mer balanserade färgövergångar.",
  "tr": "Kaçış eşiğini 64'e çıkarınca daha\ndengeli renk geçişleri elde edersiniz.",
  "uk": "Збільшивши поріг втечі до 64,\nви отримаєте більш збалансовані\nколірні переходи.",
  "vi": "Khi tăng ngưỡng thoát lên 64, bạn có\ncác chuyển màu cân đối hơn.",
  "zh": "把逃逸值提高到 64 后，\n颜色过渡会更加均衡。",
  "zh-TW": "把逃逸半徑提高到 64，\n就能獲得更均衡的色彩過渡。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "For most fractal types different bailout\nvalues result in similar fractals.",
  "de": "Bei den meisten Fraktaltypen ergeben\nsich bei verschiedenen Werten für den\nFluchtradius ähnliche Fraktale.",
  "hu": "A legtöbb fraktál csak kevéssé\nölt más formát, ha a kilépési értéket\nmegváltoztatjuk.",
  "it": "Per quasi tutti i frattali, diversi\nvalori di bailout danno frattali simili.",
  "pt": "Para a maioria dos fractais,\nvalores diferentes\nresultam em fractais similares.",
  "ro": "Pentru majoritatea tipurilor de\nfractali, valori diferite de salvare\n(bailout) dau ca rezultat fractali\nasemanatori.",
  "ru": "Для большинства типов фракталов\nразные значения спасения приводят\nк схожим фракталам.",
  "ar": "في معظم أنواع الفركتلات، تعطي\nقيم الهروب المختلفة فركتلات متشابهة.",
  "bn": "অধিকাংশ ফ্র্যাক্টাল ধরনের জন্য ভিন্ন\nবেইলআউট মানে একই রকম ফ্র্যাক্টাল আসে।",
  "cs": "U většiny typů fraktálů dávají různé\nhodnoty bailout podobné fraktály.",
  "es": "Para la mayoría de los fractales,\ndiferentes valores de bailout dan\nfractales similares.",
  "fr": "Pour la plupart des types de fractales,\ndifférentes valeurs de bailout donnent\ndes fractales similaires.",
  "he": "ברוב סוגי הפרקטלים, ערכי בריחה\nשונים נותנים פרקטלים דומים.",
  "hi": "अधिकतर फ्रैक्टल प्रकारों में अलग\nबेलआउट मान से समान फ्रैक्टल बनते हैं।",
  "hy": "Ֆրակտալների մեծ մասի համար տարբեր\nbailout արժեքները տալիս են նման\nֆրակտալներ։",
  "id": "Untuk sebagian besar jenis fraktal,\nnilai bailout berbeda menghasilkan\nfraktal yang serupa.",
  "is": "Fyrir flestar fraktaltegundir gefa\nólík flóttagildi svipaða fraktala.",
  "ja": "たいていのフラクタルでは、ベイルアウト値が\n違っても似た形になりますが、",
  "ko": "대부분의 프랙탈은 탈출 값이 달라도\n비슷한 모양이 나옵니다.",
  "nl": "Voor de meeste fractaltypes geven\nandere bailout-waarden soortgelijke\nfractals.",
  "pl": "Dla większości fraktali różne wartości\nucieczki dają podobne obrazy.",
  "sk": "Pri väčšine fraktálov vedú rôzne\nhodnoty bailout k podobným tvarom.",
  "sr": "Код већине типова фрактала различите\nвредности bailout-а дају сличне\nфрактале.",
  "sv": "För de flesta fraktaltyper ger olika\nflyktvärden liknande fraktaler.",
  "tr": "Çoğu fraktal türünde farklı kaçış\ndeğerleri benzer fraktallar verir.",
  "uk": "Для більшості типів фракталів різні\nпороги втечі дають схожі фрактали.",
  "vi": "Với hầu hết loại phân hình, giá trị\nngưỡng thoát khác nhau vẫn cho hình\ntương tự.",
  "zh": "对大多数分形类型来说，\n不同的逃逸值产生的分形都差不多。",
  "zh-TW": "對大多數碎形類型而言，\n不同的逃逸半徑會產生類似的碎形。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setPalette({ cycleEnabled: false });
await xaos.setPeriodicity(true);
await xaos.setAngle(0.0000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(170);
await xaos.setBailout(0.0);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setJuliaMode(true);
await xaos.setJuliaPreviewSeed({ re: "-0.6", im: "1.1" });
await xaos.setPlane("mu");
await xaos.setView({ x: "0", y: "0", span: 2.500000000000e+00 });
overlay.setSubtitle({
  "en": "That's not true for Barnsley fractals.",
  "de": "Dies gilt nicht für Barnsley Fraktale.",
  "hu": "A Barnsley-fraktálokra ez\nazonban nem igaz.",
  "it": "Questo non vale\nper i frattali di Barnsley.",
  "pt": "Isso não vale para os Barnsley.",
  "ro": "Acest lucru nu este adevarat pentru\nfractalii Barnsley.",
  "ru": "Это не относится к фракталам Барнсли.",
  "ar": "لكن هذا لا ينطبق على فركتلات Barnsley.",
  "bn": "Barnsley ফ্র্যাক্টালের ক্ষেত্রে তা সত্য নয়।",
  "cs": "To ale neplatí pro\nBarnsleyho fraktály.",
  "es": "Eso no es cierto para los\nfractales de Barnsley.",
  "fr": "Ce n'est pas vrai pour les fractales\nde Barnsley.",
  "he": "אבל זה לא נכון לגבי פרקטלי בארנסלי.",
  "hi": "बार्न्सली फ्रैक्टल के लिए यह सही\nनहीं है।",
  "hy": "Դա ճիշտ չէ Barnsley ֆրակտալների\nհամար։",
  "id": "Hal itu tidak berlaku bagi fraktal\nBarnsley.",
  "is": "Það á ekki við um Barnsley-fraktala.",
  "ja": "バーンズリー・フラクタルでは\nそうではありません。",
  "ko": "하지만 반슬리 프랙탈은\n그렇지 않습니다.",
  "nl": "Dat geldt niet voor Barnsley-fractals.",
  "pl": "Nie dotyczy to jednak fraktali Barnsleya.",
  "sk": "To však neplatí pre Barnsleyho fraktály.",
  "sr": "То не важи за Барнслијеве фрактале.",
  "sv": "Det gäller inte för Barnsleyfraktaler.",
  "tr": "Barnsley fraktallarında ise bu geçerli\ndeğildir.",
  "uk": "Це не стосується фракталів Барнслі.",
  "vi": "Điều đó không đúng với phân hình Barnsley.",
  "zh": "但 Barnsley 分形并非如此。",
  "zh-TW": "但巴恩斯利碎形並非如此。",
}, { pos: "bottom", align: "center" });
await xaos.setBailout(0.2);
await xaos.waitComplete();
await xaos.setBailout(0.4);
await xaos.waitComplete();
await xaos.setBailout(0.6);
await xaos.waitComplete();
await xaos.setBailout(0.8);
await xaos.waitComplete();
await xaos.setBailout(1.0);
await xaos.waitComplete();
await xaos.setBailout(1.2);
await xaos.waitComplete();
await xaos.setBailout(1.4);
await xaos.waitComplete();
await xaos.setBailout(1.6);
await xaos.waitComplete();
await xaos.setBailout(1.8);
await xaos.waitComplete();
await xaos.setBailout(2.0);
await xaos.waitComplete();
await xaos.setBailout(2.2);
await xaos.waitComplete();
await xaos.setBailout(2.4);
await xaos.waitComplete();
await xaos.setBailout(2.6);
await xaos.waitComplete();
await xaos.setBailout(2.8);
await xaos.waitComplete();
await xaos.setBailout(3.0);
await xaos.waitComplete();
await xaos.setBailout(3.2);
await xaos.waitComplete();
await xaos.setBailout(3.4);
await xaos.waitComplete();
await xaos.setBailout(3.6);
await xaos.waitComplete();
await xaos.setBailout(3.8);
await xaos.waitComplete();
await xaos.setBailout(4.0);
await xaos.waitComplete();
await xaos.setBailout(4.2);
await xaos.waitComplete();
await xaos.setBailout(4.4);
await xaos.waitComplete();
await xaos.setBailout(4.6);
await xaos.waitComplete();
await xaos.setBailout(4.8);
await xaos.waitComplete();
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "The end.",
  "cs": "Konec",
  "de": "Ende",
  "es": "Fin",
  "fr": "-=- Fin -=-",
  "hu": "Vége.",
  "it": "Fine.",
  "pt": "Fim.",
  "ro": "Sfarsit.",
  "ru": "Конец.",
  "ar": "النهاية.",
  "bn": "সমাপ্ত।",
  "he": "הסוף.",
  "hi": "समाप्त।",
  "hy": "Վերջ։",
  "id": "Selesai.",
  "is": "Endir.",
  "ja": "おわり。",
  "ko": "끝.",
  "nl": "Het einde.",
  "pl": "Koniec.",
  "sk": "Koniec.",
  "sr": "Крај.",
  "sv": "Slut.",
  "tr": "Son.",
  "uk": "Кінець.",
  "vi": "Hết.",
  "zh": "完。",
  "zh-TW": "結束。",
}, { pos: "bottom", align: "center" });
await sleep(4.000);
overlay.display();
