// Converted from XaoS tutorial/new30.xaf
// SPDX-License-Identifier: GPL-2.0-or-later

await xaos.reset();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "What's new in version 3.0?",
  "cs": "Co je nového ve verzi 3.0?",
  "de": "Was gibt's Neues in Version 3.0?",
  "es": "¿Qué hay de nuevo en la\nversión 3.0?",
  "fr": "Les nouveautés de la version 3.0",
  "hu": "Mi új a 3.0-s verzióban?",
  "it": "Novità della versione 3.0",
  "pt": "Quais as novidades da versão 3.0?",
  "ro": "Ce aduce nou versiunea 3.0?",
  "ru": "Что нового в версии 3.0?",
  "ar": "ما الجديد في الإصدار 3.0؟",
  "bn": "সংস্করণ 3.0-এ নতুন কী আছে?",
  "he": "מה חדש בגרסה 3.0?",
  "hi": "संस्करण 3.0 में नया क्या है?",
  "hy": "Ի՞նչ նորություն կա 3.0 տարբերակում",
  "id": "Apa yang baru di versi 3.0?",
  "is": "Hvað er nýtt í útgáfu 3.0?",
  "ja": "バージョン3.0の新機能",
  "ko": "버전 3.0의 새로운 기능",
  "nl": "Wat is nieuw in versie 3.0?",
  "pl": "Co nowego w wersji 3.0?",
  "sk": "Čo je nové vo verzii 3.0?",
  "sr": "Шта је ново у верзији 3.0?",
  "sv": "Vad är nytt i version 3.0?",
  "tr": "Sürüm 3.0'da neler yeni?",
  "uk": "Що нового у версії 3.0?",
  "vi": "Có gì mới ở phiên bản 3.0?",
  "zh": "3.0 版本有哪些新变化？",
  "zh-TW": "3.0 版有哪些新功能？",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "1. Speedups",
  "cs": "1. Je rychlejší1",
  "de": "1. Speedups",
  "es": "1. Mayor velocidad",
  "fr": "1. accélération",
  "hu": "1. Gyorsabb működés",
  "it": "1. Maggiore velocità",
  "pt": "1. Aceleradores",
  "ro": "1. Metode de marire a vitezei",
  "ru": "1. Ускорения",
  "ar": "1. تسريع الأداء",
  "bn": "1. গতি বৃদ্ধি",
  "he": "1. שיפורי מהירות",
  "hi": "1. गति में सुधार",
  "hy": "1. Արագացումներ",
  "id": "1. Peningkatan kecepatan",
  "is": "1. Hraðaukning",
  "ja": "1. 高速化",
  "ko": "1. 속도 향상",
  "nl": "1. Snelheidsverbeteringen",
  "pl": "1. Przyspieszenie",
  "sk": "1. Zrýchlenia",
  "sr": "1. Убрзања",
  "sv": "1. Snabbare beräkningar",
  "tr": "1. Hızlandırmalar",
  "uk": "1. Прискорення",
  "vi": "1. Tăng tốc độ",
  "zh": "1. 速度提升",
  "zh-TW": "1. 效能加速",
}, { pos: "center", align: "center" });
await sleep(5.000);
overlay.clearScreen();
overlay.setSubtitle({
  "en": "The main calculation loops\nare now unrolled and\ndo periodicity checking.",
  "cs": "Hlavní výpočetní smyčka\nnyní hledá periody a dělá několik\niterací najednou",
  "de": "Die Haupt-Berechnungsschleifen wurden\nentrollt und führen eine\nPeriodizitätsprüfung durch.",
  "es": "Los bucles de los cálculos \nprincipales estan \"desenrrollados\"\ny realizan chequeos periódicos.",
  "fr": "La boucle de calcul est\naméliorée et fait des test\nde périodicité",
  "hu": "A fő számítási ciklusokat\n\"kibontottuk\", s beépítettük a\na periodicitás ellenőrzését.",
  "it": "I cicli principali di calcolo\nvengono ora \"svolti\" ed\neffettuano controlli di periodicità.",
  "pt": "As sequências do cálculo principal \nestão agora desenroladas e\nexecutam verificações periódicas.",
  "ro": "Buclele principale de calcul\nverifica acum periodicitatea.",
  "ru": "Основные циклы расчёта\nтеперь развёрнуты и выполняют\nпроверку периодичности.",
  "ar": "أصبحت حلقات الحساب الرئيسية\nمبسوطة (unrolled) وتُجري\nفحص الدورية.",
  "bn": "মূল হিসাবের লুপগুলো এখন\nআনরোল করা এবং পর্যায়বৃত্তি\nপরীক্ষা করে।",
  "he": "לולאות החישוב הראשיות\nכעת נפרשו (unrolled) ומבצעות\nבדיקת מחזוריות.",
  "hi": "मुख्य गणना लूप अब अनरोल हैं\nऔर आवर्तिता जाँच करते हैं।",
  "hy": "Հիմնական հաշվարկային ցիկլերն այժմ\nբացված են (unrolled) և կատարում են\nպարբերականության ստուգում։",
  "id": "Perulangan hitung utama kini diurai\ndan melakukan pemeriksaan periodisitas.",
  "is": "Aðalreiknilykkjurnar eru nú opnaðar\n(unrolled) og athuga lotubundið\neðli (periodicity).",
  "ja": "主要な計算ループが展開され、\n周期性チェックを行うように\nなりました。",
  "ko": "주요 계산 루프를 펼치고\n주기성 검사를 수행하도록\n개선했습니다.",
  "nl": "De hoofdlussen van de berekening zijn\nnu uitgerold en controleren op\nperiodiciteit.",
  "pl": "Główne pętle obliczeniowe zostały\nrozwinięte i sprawdzają okresowość.",
  "sk": "Hlavné výpočtové slučky sú teraz\nrozbalené a kontrolujú periodicitu.",
  "sr": "Главне петље прорачуна су сада\nодмотане и проверавају периодичност.",
  "sv": "De huvudsakliga beräkningsslingorna är\nnu utrullade och gör periodicitets-\nkontroll.",
  "tr": "Ana hesaplama döngüleri artık açık\n(unrolled) yazıldı ve periyodiklik\nkontrolü yapıyor.",
  "uk": "Головні цикли обчислень тепер\nрозгорнуто і вони перевіряють\nперіодичність.",
  "vi": "Các vòng lặp tính toán chính nay\nđược trải (unroll) và kiểm tra\ntính tuần hoàn.",
  "zh": "主计算循环现在已经展开，\n并加入了周期性检查。",
  "zh-TW": "主要的計算迴圈現在已展開，\n並支援週期性檢查。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "New images are calculated using\nboundary detection,",
  "cs": "Nové fraktály se počitají\npomocí metody \"boundary detection\"",
  "de": "Vollbilder werden durch\nBoundary-Tracing berechnet.",
  "es": "Las nuevas imágenes son \ncalculadas usando detección\nde límites.",
  "fr": "les nouvelles images sont calculées\navec la méthode de detection des\nfrontières",
  "hu": "Az új képeket szél-felismerési\neljárással számítjuk ki.",
  "it": "Le nuove immagini sono calcolate usando\nil rilevamento dei contorni,",
  "pt": "Novas imagens são calculadas utilizando\na correção de perímetro,",
  "ro": "Se calculeaza imagini noi\nprin detectarea marginilor,",
  "ru": "Новые изображения рассчитываются\nс использованием обнаружения границ,",
  "ar": "تُحسب الصور الجديدة باستخدام\nكشف الحدود،",
  "bn": "নতুন ছবিগুলো সীমানা শনাক্তকরণ\nব্যবহার করে হিসাব করা হয়,",
  "he": "תמונות חדשות מחושבות בעזרת\nזיהוי גבולות,",
  "hi": "नई छवियाँ सीमा पहचान का उपयोग\nकरके गिनी जाती हैं,",
  "hy": "Նոր պատկերները հաշվվում են\nսահմանների հայտնաբերմամբ,",
  "id": "Gambar baru dihitung menggunakan\ndeteksi batas,",
  "is": "Nýjar myndir eru reiknaðar með\njaðargreiningu,",
  "ja": "新しい画像は境界検出を使って\n計算されるため、",
  "ko": "새 이미지는 경계 검출을 이용해\n계산되므로,",
  "nl": "Nieuwe beelden worden berekend met\nranddetectie,",
  "pl": "Nowe obrazy są obliczane z użyciem\nwykrywania granic,",
  "sk": "Nové obrazy sa počítajú pomocou\ndetekcie hraníc,",
  "sr": "Нове слике се рачунају помоћу\nдетекције граница,",
  "sv": "Nya bilder beräknas med hjälp av\ngränsdetektering,",
  "tr": "Yeni görüntüler sınır algılama\nkullanılarak hesaplanır,",
  "uk": "Нові зображення обчислюються\nз виявленням меж,",
  "vi": "Hình ảnh mới được tính bằng\nphát hiện đường biên,",
  "zh": "新图像采用边界检测计算，",
  "zh-TW": "新影像改用邊界偵測來計算，",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "so calculating new images\nis now much faster.",
  "cs": "Výpočet nových fraktálů je proto\nmnohem rychlejší.",
  "de": "Dadurch ist die Vollbildberechnung\njetzt erheblich schneller.",
  "es": "luego el cálculo de nuevas\nimágenes es mucho más rápido.",
  "fr": "ce qui accélère grandement\nl'affichage de nouvelles images",
  "hu": "Így az újonnan számított képek\nmegjelnítése sokkal gyorsabb lett.",
  "it": "quindi il calcolo delle nuove immagini\nrisulta ora molto più veloce.",
  "pt": "então calcular novas imagens\nestá agora mais rápido.",
  "ro": "astfel incat calcularea iamginilor\nnoi este mult mai rapida.",
  "ru": "поэтому вычисление новых изображений\nтеперь происходит намного быстрее.",
  "ar": "لذا أصبح حساب الصور الجديدة\nأسرع بكثير الآن.",
  "bn": "ফলে নতুন ছবি হিসাব করা\nএখন অনেক দ্রুত।",
  "he": "כך שחישוב תמונות חדשות\nמהיר כעת הרבה יותר.",
  "hi": "इसलिए नई छवियों की गणना अब\nबहुत तेज़ हो गई है।",
  "hy": "ուստի նոր պատկերների հաշվարկն\nայժմ շատ ավելի արագ է։",
  "id": "sehingga perhitungan gambar baru\nsekarang jauh lebih cepat.",
  "is": "svo útreikningur nýrra mynda er nú\nmiklu hraðari.",
  "ja": "描画が以前より\nはるかに高速になりました。",
  "ko": "훨씬 빠르게 그려집니다.",
  "nl": "zodat het berekenen van nieuwe beelden\nnu veel sneller gaat.",
  "pl": "więc obliczanie nowych obrazów\njest teraz znacznie szybsze.",
  "sk": "takže výpočet nových obrazov je\nteraz oveľa rýchlejší.",
  "sr": "па је рачунање нових слика\nсада много брже.",
  "sv": "så att beräkna nya bilder är nu\nmycket snabbare.",
  "tr": "bu yüzden yeni görüntülerin\nhesaplanması artık çok daha hızlıdır.",
  "uk": "тому обчислення нових зображень\nтепер значно швидше.",
  "vi": "nên việc tính hình mới\ngiờ nhanh hơn nhiều.",
  "zh": "因此计算新图像\n现在快了很多。",
  "zh-TW": "因此產生新影像的速度\n現在快了許多。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "For example, calculation\nof the Mandelbrot set at\n1,000,000 iterations...",
  "cs": "Například Mandelbrotova\nmnožina při 1 000 000 iterací",
  "de": "Zum Beispiel die Berechnung\nder Mandelbrotmenge mit\n1.000.000 Iterationen...",
  "es": "Por ejemplo, cálculo del\nconjunto Mandelbrot en\n1 000 000 iteraciones...",
  "fr": "par exemple, le calcul\nde l'ensemble de Mandelbrot avec une \nprécision de 1 000 000 boucles",
  "hu": "Például ha a Mandelbrot-halmazt\negymillió iterációval számítjuk ki...",
  "it": "Ad esempio: calcolo\ndell'insieme di Mandelbrot a\n1,000,000 iterazioni...",
  "pt": "Por exemplo, cálculo\ndo conjunto Mandelbrot em\n1,000,000 iterações...",
  "ro": "De exemplu, calcularea\nmultimii Mandelbrot la\n1,000,000 iteratii...",
  "ru": "Например, вычисление\nмножества Мандельброта\nв 1000000 итераций...",
  "ar": "على سبيل المثال، حساب\nمجموعة Mandelbrot عند\n1,000,000 تكرار...",
  "bn": "উদাহরণস্বরূপ, 1,000,000 পুনরাবৃত্তিতে\nMandelbrot সেটের হিসাব...",
  "he": "לדוגמה, חישוב של קבוצת\nמנדלברוט עם\n1,000,000 איטרציות...",
  "hi": "उदाहरणार्थ, 1,000,000 पुनरावृत्तियों\nपर मैंडलब्रॉट सेट की गणना...",
  "hy": "Օրինակ՝ Mandelbrot-ի հաշվարկը\n1,000,000 իտերացիայով...",
  "id": "Misalnya perhitungan himpunan Mandelbrot\npada 1.000.000 iterasi...",
  "is": "Til dæmis útreikningur á\nMandelbrot-menginu með\n1.000.000 ítrunum...",
  "ja": "たとえば、反復回数1,000,000回の\nマンデルブロ集合の計算…",
  "ko": "예를 들어 1,000,000회 반복의\n만델브로트 집합 계산...",
  "nl": "Bijvoorbeeld de berekening van de\nMandelbrot-verzameling bij\n1.000.000 iteraties...",
  "pl": "Na przykład obliczenie zbioru\nMandelbrota dla 1 000 000 iteracji...",
  "sk": "Napríklad výpočet Mandelbrotovej\nmnožiny pri 1 000 000 iteráciách...",
  "sr": "На пример, израчунавање\nМанделбротовог скупа при\n1.000.000 итерација...",
  "sv": "Till exempel beräkning av\nMandelbrotmängden med\n1 000 000 iterationer...",
  "tr": "Örneğin Mandelbrot kümesinin\n1.000.000 iterasyonla hesaplanması...",
  "uk": "Наприклад, обчислення множини\nМандельброта на 1 000 000 ітерацій...",
  "vi": "Ví dụ, tính tập Mandelbrot\nvới 1.000.000 lần lặp...",
  "zh": "例如，以 1,000,000 次迭代\n计算 Mandelbrot 集...",
  "zh-TW": "舉例來說，以 1,000,000 次迭代\n計算曼德布洛特集合……",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "calculating...",
  "cs": "počítám...",
  "de": "Berechnung läuft.",
  "es": "calculando...",
  "fr": "calcul en cours",
  "hu": "számítás kezdete...",
  "it": "calcolo in corso...",
  "pt": "calculando...",
  "ro": "calculare...",
  "ru": "калькуляция...",
  "ar": "جارٍ الحساب...",
  "bn": "হিসাব চলছে...",
  "he": "מחשב...",
  "hi": "गणना हो रही है...",
  "hy": "հաշվվում է...",
  "id": "menghitung...",
  "is": "reikna...",
  "ja": "計算中…",
  "ko": "계산 중...",
  "nl": "berekenen...",
  "pl": "obliczanie...",
  "sk": "počíta sa...",
  "sr": "рачуна се...",
  "sv": "beräknar...",
  "tr": "hesaplanıyor...",
  "uk": "обчислення...",
  "vi": "đang tính...",
  "zh": "计算中...",
  "zh-TW": "計算中……",
}, { pos: "center", align: "center" });
await xaos.waitComplete();
overlay.display();
await xaos.setMaxIterations(50000);
overlay.setSubtitle({
  "en": "finished.",
  "cs": "Hotovo",
  "de": "Fertig.",
  "es": "Terminado.",
  "fr": "Calculé !",
  "hu": "kész!",
  "it": "finito.",
  "pt": "finalizado.",
  "ro": "terminat.",
  "ru": "завершён.",
  "ar": "اكتمل.",
  "bn": "সম্পন্ন।",
  "he": "הסתיים.",
  "hi": "पूर्ण हुआ।",
  "hy": "ավարտված է։",
  "id": "selesai.",
  "is": "lokið.",
  "ja": "完了。",
  "ko": "완료.",
  "nl": "klaar.",
  "pl": "gotowe.",
  "sk": "hotovo.",
  "sr": "завршено.",
  "sv": "klar.",
  "tr": "bitti.",
  "uk": "готово.",
  "vi": "hoàn tất.",
  "zh": "完成。",
  "zh-TW": "完成。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "XaoS has a heuristic that\nautomatically disables periodicity\nchecking when it doesn't expect the\ncalculated point to be inside the set\n(when all surrounding points aren't).",
  "cs": "XaoS má heruistiku\na nehledá periody \ntam, kde je neočekává.\n(žádné takové kolem nejsou)",
  "de": "XaoS benutzt eine Heuristik und schaltet\ndie Periodizitätsprüfung ab, wenn der\nberechnete Punkt vermutlich nicht ins\nInnere der Mandelbrotmenge fällt.",
  "es": "XaoS tiene una heurística\nque inhabilita automáticamente las\nchequeos periódicos cuando no\nespera que el punto esté dentro del\nconjunto (cuando todos alrededor no\nlo están).",
  "fr": "XaoS utilise l'heuristique et\ndésactive automatiquement le test de\npériodicité si le point n'est pas à\nl'intérieur de l'ensemble.",
  "hu": "A XaoS program tartalmaz\negy olyan heurisztikát is, mellyel a \nperiodicitás-ellenőrzés automatikusan\nkikapcsol, ha a számított pont\nvalószínűleg a halmazon kívülre esik\n(amennyiben a szomszédos pontok közül\nmind a halmazon kívül van).",
  "it": "XaoS ha una euristica che disabilita\nautomaticamente il controllo di\nperiodicità quando non ci si attende\nche il punto calcolato sia interno\nall'insieme (quando non lo sono neanche\ntutti i punti circostanti).",
  "pt": "O XaoS tem uma heurística que\ndesabilita automaticamente verificações\nperiódicas quando ele não excede o\nponto calculado dentro do conjunto\n(quando não há pontos ao redor dele).",
  "ro": "XaoS are o euristica care\ndeseteaza automat verificarea\nperiodicitatii cand se asteapta ca\npunctul calculat sa fie in afara multimii\n(cand toate punctele din jurul lui\nsunt in afara multimii).",
  "ru": "В XaoS есть эвристика, которая\nавтоматически отключает проверку\nпериодичности, когда не ожидается, что\nвычисленная точка находится внутри\nмножества (когда нет всех окружающих точек).",
  "ar": "يمتلك XaoS خوارزمية تجريبية تعطل\nفحص الدورية تلقائياً عندما لا تتوقع\nأن تكون النقطة داخل المجموعة\n(عندما لا تكون النقاط المحيطة بها).",
  "bn": "XaoS-এ একটি হিউরিস্টিক আছে যা\nকোনো বিন্দু সেটের ভেতরে থাকার\nসম্ভাবনা না থাকলে (চারপাশের সব বিন্দু\nবাইরে হলে) স্বয়ংক্রিয়ভাবে পর্যায়বৃত্তি\nপরীক্ষা বন্ধ করে দেয়।",
  "he": "ל-XaoS יש היוריסטיקה שמבטלת\nאוטומטית בדיקת מחזוריות כשאין\nצפי שהנקודה תהיה בתוך הקבוצה\n(כשכל הנקודות הסובבות אינן בה).",
  "hi": "XaoS में एक ह्यूरिस्टिक है जो तब\nआवर्तिता जाँच अपने आप बंद करता है\nजब बिंदु के सेट के भीतर होने की\nआशा नहीं होती (जब आसपास के\nसभी बिंदु बाहर हों)।",
  "hy": "XaoS-ն ունի էվրիստիկա, որը\nինքնաբերաբար անջատում է\nպարբերականության ստուգումը, երբ\nշրջակա բոլոր կետերը դուրս են։",
  "id": "XaoS punya heuristik yang otomatis\nmematikan cek periodisitas bila titik\ndiduga di luar himpunan (semua titik\ndi sekitarnya di luar).",
  "is": "XaoS notar þumalputtareglu sem slekkur\nsjálfkrafa á lotuprófun þegar ekki er\nbúist við að punkturinn sé í menginu\n(þegar allir nærliggjandi eru utan).",
  "ja": "周囲の点がすべて集合の外にあるなど、\n集合内に入ると見込まれない場合は\n周期性チェックを自動で無効にする\nヒューリスティックを備えています。",
  "ko": "주변의 모든 점이 집합 밖에 있는 등\n계산 중인 점이 집합 내부에 없을 것\n같으면 주기성 검사를 자동으로 끄는\n휴리스틱을 갖추고 있습니다.",
  "nl": "XaoS gebruikt een heuristiek die de\nperiodiciteitscontrole automatisch\nuitschakelt als het punt waarschijnlijk\nniet in de set ligt (geen buur erin).",
  "pl": "XaoS ma heurystykę, która automatycznie\nwyłącza sprawdzanie okresowości, gdy nie\nspodziewa się punktu wewnątrz zbioru\n(gdy żaden z sąsiednich tam nie leży).",
  "sk": "XaoS má heuristiku, ktorá automaticky\nvypne kontrolu periodicity, keď\nnepredpokladá, že bod patrí do množiny\n(keď do nej nepatrí žiaden okolitý bod).",
  "sr": "XaoS има хеуристику која аутоматски\nискључује проверу периодичности када\nне очекује да је тачка унутар скупа\n(када ниједна околна тачка није у њему).",
  "sv": "XaoS har en heuristik som automatiskt\nstänger av periodicitetskontroll när\npunkten inte förväntas ligga i mängden\n(när alla omgivande punkter är utanför).",
  "tr": "XaoS, noktanın küme içinde olması\nbeklenmediğinde (çevredeki tüm noktalar\ndışarıdaysa) periyodiklik kontrolünü\notomatik kapatan bir sezgi kullanır.",
  "uk": "XaoS має евристику, що автоматично\nвимикає перевірку періодичності, коли\nне очікує точку всередині множини\n(якщо всі сусідні точки поза нею).",
  "vi": "XaoS có thuật toán suy đoán tự tắt\nkiểm tra tuần hoàn khi không nghĩ\nđiểm đang tính nằm trong tập\n(khi mọi điểm quanh nó đều ngoài tập).",
  "zh": "XaoS 使用启发式算法，在预期点\n不在集合内时（周围所有点都不在）\n自动禁用周期性检查。",
  "zh-TW": "XaoS 內建啟發式演算法，\n當預期計算點不在集合內\n（周圍所有點都不在集合內）時，\n會自動停用週期性檢查。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "Also the main zooming routines\nhave been optimized so zooming is\napproximately twice as fast.",
  "cs": "Take hlavní rutinky byly\noptimalizovány a jsou dvakrát\nrychlejší",
  "de": "Auch die Zoom-Funktionen wurden\nbeschleunigt, so dass sie jetzt\nca. doppelt so schnell sind.",
  "es": "También las principales\nrutinas de zoom han sido optimizadas,\nluego el acercamiento es el doble de\nrápido.",
  "fr": "La routine de zoom principale\nest optimisée pour être deux\nfois plus rapide qu'avant.",
  "hu": "A fő nagyító rutinokat is\noptimalizáltuk, ezzel kb. kétszeresére\nnövelve a korábbi gyorsaságot.",
  "it": "Sono state ottimizzate anche le routine\nprincipali di ingrandimento, \nraddoppiando circa la velocità\ndi ingrandimento stessa.",
  "pt": "As rotinas principais de ampliação também\nforam melhoradas então ela ficou\naproximadamente duas vezes mais rápida.",
  "ro": "Si rutinele principale de marire\nau fost optimizate astfel incat\nmarirea se face de aproximativ\ndoua ori mai repede.",
  "ru": "Также были оптимизированы основные\nпроцедуры масштабирования, поэтому\nувеличение примерно в два раза быстрее.",
  "ar": "كما تم تحسين إجراءات التكبير الرئيسية\nبحيث أصبح التكبير أسرع\nبنحو الضعف.",
  "bn": "মূল জুম করার রুটিনগুলোও অপ্টিমাইজ\nকরা হয়েছে, তাই জুম এখন\nপ্রায় দ্বিগুণ দ্রুত।",
  "he": "גם שגרות הזום הראשיות עברו\nאופטימיזציה, כך שההתקרבות\nמהירה בערך פי שניים.",
  "hi": "मुख्य ज़ूमिंग रूटीन को भी अनुकूलित\nकिया गया है जिससे ज़ूमिंग लगभग\nदोगुनी तेज़ है।",
  "hy": "Հիմնական մոտեցման ֆունկցիաները\nնույնպես օպտիմալացվել են՝ դարձնելով\nմոտեցումը գրեթե կրկնակի արագ։",
  "id": "Rutinitas zoom utama juga dioptimasi\nsehingga zoom sekitar dua kali lebih\ncepat.",
  "is": "Aðalþysjunaraðferðirnar hafa einnig\nverið bestaðar svo þysjun er um það\nbil tvöfalt hraðari.",
  "ja": "また、ズーム処理も最適化され、\nズーム速度が約2倍になりました。",
  "ko": "주요 확대 루틴도 최적화되어\n확대 속도가 약 두 배 빨라졌습니다.",
  "nl": "Ook de belangrijkste zoomroutines zijn\ngeoptimaliseerd, zodat inzoomen ongeveer\ntwee keer zo snel gaat.",
  "pl": "Zoptymalizowano też główne procedury\nprzybliżania, więc powiększanie jest\nokoło dwa razy szybsze.",
  "sk": "Optimalizovali sa aj hlavné rutiny\npribližovania, takže približovanie je\npribližne dvakrát rýchlejšie.",
  "sr": "Главне рутине за зумирање су такође\nоптимизоване, па је зумирање отприлике\nдвапут брже.",
  "sv": "De huvudsakliga zoomrutinerna har\nockså optimerats så att zoomning är\nungefär dubbelt så snabb.",
  "tr": "Ana yakınlaştırma rutinleri de\niyileştirildi; böylece yakınlaştırma\nyaklaşık iki kat hızlandı.",
  "uk": "Також оптимізовано основні алгоритми\nнаближення, тож воно працює приблизно\nудвічі швидше.",
  "vi": "Các hàm phóng to chính cũng được\ntối ưu nên việc phóng to nhanh hơn\nkhoảng gấp đôi.",
  "zh": "主缩放例程也经过了优化，\n缩放速度大约快了一倍。",
  "zh-TW": "此外，主要的縮放常式\n也經過最佳化，因此縮放速度\n大約快了一倍。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
await xaos.setMaxIterations(170);
overlay.setSubtitle({
  "en": "XaoS now reaches 130FPS\non my 130Mhz Pentium.",
  "cs": "Takže nyní dosahuje 130FPS\nna 130Mhz pentiu",
  "de": "Auf einem 130MHz-Pentium\nerreicht XaoS jetzt 130FPS.",
  "es": "XaoS alcanza 130FPS\nen mi Pentium 130Mhz.",
  "fr": "Ainsi, XaoS atteint les\n130 images/secondes sur mon\nPentium 130Mhz",
  "hu": "A XaoS program most már\n130 FPS (kép/másodperc)\nlejátszási sebességre\nképes egy 130 Mhz-es Pentiumon.",
  "it": "Adesso XaoS raggiunge 130FPS\nsu un Pentium 130Mhz.",
  "pt": "O XaoS agora alcança 130FPS\nem um Pentium 130Mhz.",
  "ro": "XaoS atinge acum 130FPS\npe 130Mhz Pentium.",
  "ru": "XaoS теперь достигает 130 кадров\nв секунду на Pentium 130 МГц.",
  "ar": "يصل XaoS الآن إلى 130FPS\nعلى حاسوبي Pentium بسرعة 130Mhz.",
  "bn": "XaoS এখন আমার 130Mhz Pentium-এ\n130FPS গতিতে চলে।",
  "he": "XaoS מגיעה כעת ל-130FPS\nעל מחשב 130Mhz Pentium שלי.",
  "hi": "XaoS अब मेरे 130Mhz Pentium पर\n130FPS तक पहुँचता है।",
  "hy": "XaoS-ն այժմ հասնում է 130FPS-ի\nիմ 130Mhz Pentium-ի վրա։",
  "id": "XaoS kini mencapai 130 FPS\npada Pentium 130 MHz saya.",
  "is": "XaoS nær nú 130 FPS\ná 130 MHz Pentium tölvunni minni.",
  "ja": "私の130Mhz Pentium上では\n130FPSを達成しています。",
  "ko": "제 130Mhz Pentium에서 이제\n130FPS에 도달합니다.",
  "nl": "XaoS haalt nu 130 FPS\nop mijn 130 MHz Pentium.",
  "pl": "XaoS osiąga teraz 130 FPS\nna moim Pentium 130 MHz.",
  "sk": "XaoS teraz dosahuje 130FPS\nna mojom Pentiu 130Mhz.",
  "sr": "XaoS сада достиже 130FPS\nна мом Pentium-у од 130Mhz.",
  "sv": "XaoS når nu 130 FPS\npå min 130 MHz Pentium.",
  "tr": "XaoS artık 130Mhz Pentium'umda\n130FPS'e ulaşıyor.",
  "uk": "Тепер XaoS досягає 130 FPS\nна моєму Pentium 130 МГц.",
  "vi": "XaoS giờ đạt 130FPS trên\nmáy Pentium 130Mhz của tôi.",
  "zh": "XaoS 现在在我的 130Mhz Pentium 上\n能达到 130FPS。",
  "zh-TW": "XaoS 現在能在我的\n130Mhz Pentium 上達到 130FPS。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
await sleep(2.000);
overlay.clearScreen();
await sleep(1.000);
overlay.clearScreen();
overlay.setSubtitle({
  "en": "2. Filters.",
  "cs": "2. filtry",
  "de": "2. Filter",
  "es": "2. Filtros.",
  "fr": "2. les filtres",
  "hu": "2. Szűrők (filters)",
  "it": "2. Filtri.",
  "pt": "2. Filtros.",
  "ro": "2. Filtre.",
  "ru": "2. Фильтры.",
  "ar": "2. المرشّحات.",
  "bn": "2. ফিল্টারসমূহ।",
  "he": "2. מסננים.",
  "hi": "2. फ़िल्टर।",
  "hy": "2. Ֆիլտրեր։",
  "id": "2. Filter.",
  "is": "2. Síur.",
  "ja": "2. フィルタ",
  "ko": "2. 필터.",
  "nl": "2. Filters.",
  "pl": "2. Filtry.",
  "sk": "2. Filtre.",
  "sr": "2. Филтери.",
  "sv": "2. Filter.",
  "tr": "2. Filtreler.",
  "uk": "2. Фільтри.",
  "vi": "2. Bộ lọc.",
  "zh": "2. 滤镜。",
  "zh-TW": "2. 濾鏡。",
}, { pos: "center", align: "center" });
await sleep(5.000);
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
}, { pos: "center", align: "center" });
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
}, { pos: "center", align: "center" });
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
}, { pos: "center", align: "center" });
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
}, { pos: "center", align: "center" });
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
}, { pos: "center", align: "center" });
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
}, { pos: "center", align: "center" });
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
}, { pos: "center", align: "center" });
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
}, { pos: "center", align: "center" });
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
}, { pos: "center", align: "center" });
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
}, { pos: "center", align: "center" });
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
await sleep(2.000);
overlay.clearScreen();
await sleep(1.000);
overlay.clearScreen();
overlay.setSubtitle({
  "en": "3. Nine out-coloring modes.",
  "cs": "3. devět outcoloring modů",
  "de": "3. Neun \"Äußere Färbungs Modi\"",
  "es": "3. Nueve modos out-coloring.",
  "fr": "3. neuf méthodes de coloration\nde l'extérieur",
  "hu": "3. Kilenc külső színezési mód\n(out-coloring modes)",
  "it": "3. Nove modi di colorazione esterna.",
  "pt": "3. Nove modos de cor externa.",
  "ro": "3. Noua moduri de colorare\nexterioara.",
  "ru": "3. Девять режимов окрашивания снаружи.",
  "ar": "3. تسعة أوضاع للتلوين الخارجي.",
  "bn": "3. নয়টি আউট-কালারিং মোড।",
  "he": "3. תשעה מצבי צביעה חיצוניים.",
  "hi": "3. नौ बाहरी रंग मोड।",
  "hy": "3. Ինը արտաքին գունավորման ռեժիմ։",
  "id": "3. Sembilan mode pewarnaan luar.",
  "is": "3. Níu ytri litunaraðferðir.",
  "ja": "3. 9種類の外側カラーリングモード",
  "ko": "3. 아홉 가지 외부 채색 모드.",
  "nl": "3. Negen buitenkleurmodi.",
  "pl": "3. Dziewięć trybów kolorowania zewnętrznego.",
  "sk": "3. Deväť režimov vonkajšieho farbenia.",
  "sr": "3. Девет режима спољашњег бојења.",
  "sv": "3. Nio yttre färgläggningslägen.",
  "tr": "3. Dokuz dış renklendirme kipi.",
  "uk": "3. Дев’ять режимів зовнішнього\nрозфарбування.",
  "vi": "3. Chín chế độ tô màu ngoài.",
  "zh": "3. 九种外部着色模式。",
  "zh-TW": "3. 九種外部著色模式。",
}, { pos: "bottom", align: "center" });
await sleep(5.000);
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
}, { pos: "bottom", align: "center" });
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
await sleep(2.000);
overlay.clearScreen();
await sleep(1.000);
overlay.clearScreen();
overlay.setSubtitle({
  "en": "4. New in-coloring modes.",
  "cs": "4. nové incoloring mody",
  "de": "4. Neue \"Innere Färbungs Modi\"",
  "es": "4. Nuevos modos in-coloring.",
  "fr": "4. De nouvelles méthodes pour\ncoloriser l'intérieur",
  "hu": "4. Új belső színezési módok\n(in-coloring modes)",
  "it": "4. Nuovi modi di colorazione interna.",
  "pt": "4. Novos modos de cor interna.",
  "ro": "4. Moduri noi de colorare\ninterioara.",
  "ru": "4. Новые режимы окрашивания внутри.",
  "ar": "4. أوضاع جديدة للتلوين الداخلي.",
  "bn": "4. নতুন ইন-কালারিং মোডসমূহ।",
  "he": "4. מצבי צביעה פנימיים חדשים.",
  "hi": "4. नए आंतरिक रंग मोड।",
  "hy": "4. Նոր ներքին գունավորման ռեժիմներ։",
  "id": "4. Mode pewarnaan dalam baru.",
  "is": "4. Nýjar innri litunaraðferðir.",
  "ja": "4. 新しい内側カラーリングモード",
  "ko": "4. 새로운 내부 채색 모드.",
  "nl": "4. Nieuwe binnenkleurmodi.",
  "pl": "4. Nowe tryby kolorowania wewnętrznego.",
  "sk": "4. Nové režimy vnútorného farbenia.",
  "sr": "4. Нови режими унутрашњег бојења.",
  "sv": "4. Nya inre färgläggningslägen.",
  "tr": "4. Yeni iç renklendirme kipleri.",
  "uk": "4. Нові режими внутрішнього\nрозфарбування.",
  "vi": "4. Các chế độ tô màu trong mới.",
  "zh": "4. 新的内部着色模式。",
  "zh-TW": "4. 全新的內部著色模式。",
}, { pos: "bottom", align: "center" });
await sleep(5.000);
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
await sleep(2.000);
overlay.clearScreen();
await sleep(1.000);
overlay.clearScreen();
overlay.setSubtitle({
  "en": "5. True-color coloring modes.",
  "cs": "5. Truecolor coloring mody",
  "de": "5. Truecolor-Modi",
  "es": "5. Modos de coloreamiento True-color.",
  "fr": "5. Le mode 24 bits\npour la vidéo",
  "hu": "5. True-color színezési módok",
  "it": "5. Modi di colorazione truecolor.",
  "pt": "5. Modos de cor true-color.",
  "ro": "5. Moduri de colorare true-color.",
  "ru": "5. Режимы окрашивания в истинный цвет.",
  "ar": "5. أوضاع تلوين الألوان الحقيقية.",
  "bn": "5. ট্রু-কালার কালারিং মোডসমূহ।",
  "he": "5. מצבי צביעה בצבע אמיתי.",
  "hi": "5. ट्रू-कलर रंग मोड।",
  "hy": "5. True-color գունավորման ռեժիմներ։",
  "id": "5. Mode pewarnaan true-color.",
  "is": "5. Sannlits-litunaraðferðir.",
  "ja": "5. トゥルーカラー・カラーリングモード",
  "ko": "5. 트루 컬러 채색 모드.",
  "nl": "5. True-color-kleurmodi.",
  "pl": "5. Tryby kolorowania true-color.",
  "sk": "5. Režimy farbenia true-color.",
  "sr": "5. True-color режими бојења.",
  "sv": "5. True color-färgläggningslägen.",
  "tr": "5. Gerçek renkli renklendirme kipleri.",
  "uk": "5. Режими розфарбування true-color.",
  "vi": "5. Các chế độ tô màu thực.",
  "zh": "5. 真彩色着色模式。",
  "zh-TW": "5. 全彩著色模式。",
}, { pos: "center", align: "center" });
await sleep(5.000);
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
await sleep(2.000);
overlay.clearScreen();
await sleep(1.000);
overlay.clearScreen();
overlay.setSubtitle({
  "en": "6. Animation save/replay.",
  "cs": "6. Přehrávání a ukládání animací",
  "de": "6. Speichern/Wiedergabe von Animationen",
  "es": "6. Guardar y repetir animaciones.",
  "fr": "6. sauvegarde et chargement\nd'animations",
  "hu": "6. Animáció mentése és visszajátszása",
  "it": "6. Salvataggio/riproduzione animazioni.",
  "pt": "6. Salvar/repetir animação.",
  "ro": "6. Salveaza animatia/reda animatia.",
  "ru": "6. Сохранение/воспроизведение анимации",
  "ar": "6. حفظ وإعادة تشغيل الرسوم المتحركة.",
  "bn": "6. অ্যানিমেশন সংরক্ষণ ও রিপ্লে।",
  "he": "6. שמירה/הפעלה של אנימציות.",
  "hi": "6. एनीमेशन सहेजना/चलाना।",
  "hy": "6. Անիմացիայի պահպանում/վերարտադրում։",
  "id": "6. Simpan/putar ulang animasi.",
  "is": "6. Vistun/spilun hreyfimynda.",
  "ja": "6. アニメーションの保存／再生",
  "ko": "6. 애니메이션 저장/재생.",
  "nl": "6. Animaties opslaan/afspelen.",
  "pl": "6. Zapis i odtwarzanie animacji.",
  "sk": "6. Ukladanie/prehrávanie animácií.",
  "sr": "6. Чување и пуштање анимација.",
  "sv": "6. Spara/spela upp animationer.",
  "tr": "6. Animasyon kaydetme / oynatma.",
  "uk": "6. Збереження/відтворення анімацій.",
  "vi": "6. Lưu / phát lại hoạt ảnh.",
  "zh": "6. 动画保存/重放。",
  "zh-TW": "6. 動畫儲存／重播。",
}, { pos: "bottom", align: "center" });
await sleep(5.000);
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
await xaos.setZoomSpeed(0.0500);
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
overlay.setSubtitle({
  "en": "And many other enhancements, such\nas image rotation, better palette\ngeneration...  See the ChangeLog for\na complete list of changes.",
  "cs": "A další změny jako rotace, lepší\nnahodné palety apod. Kompletní seznam\nzměn je v souboru ChangeLog",
  "de": "Und viele andere Verbesserungen, z.B.\nBildrotation und Palettenerzeugung.\nDie volle Liste steht im \"ChangeLog\".",
  "es": "Y muchas otras mejoras, tal como\nrotación de la imagen, mejor generación\nde la paleta... mira ChangeLog para encontrar\nuna completa lista de cambios.",
  "fr": "et beaucoup d'autres améliorations,\ncomme le défilement d'image, une \nmeilleure gestion des palettes de \ncouleurs...  \nVoir le fichier ChangeLog pour une \nliste complète des changements.",
  "hu": "Továbbá számos egyéb fejlesztés,\npl. a kép forgatása,\njobb paletta-generálás...\nA ChangeLog fájlban követhetők\naz új változtatások.",
  "it": "E molto altro ancora come rotazione\ndell'immagine, generazione delle\ntavolozze migliorata... Consultare \nil ChangeLog per l'elenco completo.",
  "pt": "E muitos outros acessórios, como\nrotação de imagem, geração de melhores\npaletas.Leia o ChangeLog e conheça\na lista completa de alterações.",
  "ro": "Si multe altele, cum ar fi\nrotirea imaginilor, o mai buna generare a\npaletei de culori...  Vezi ChangeLog pentru\no lista completa a schimbarilor.",
  "ru": "И многие другие улучшения, такие\nкак поворот изображения, улучшенная\nгенерация палитры... Полный список\nизменений см. в ChangeLog.",
  "ar": "والعديد من التحسينات الأخرى، مثل\nتدوير الصورة وتوليد لوحات ألوان أفضل...\nراجع ملف ChangeLog للاطلاع\nعلى القائمة الكاملة للتغييرات.",
  "bn": "এবং আরও অনেক উন্নতি, যেমন ছবি ঘোরানো,\nউন্নত প্যালেট তৈরি... পরিবর্তনের\nপূর্ণ তালিকার জন্য ChangeLog দেখুন।",
  "he": "ושיפורים רבים נוספים, כגון\nסיבוב תמונה, יצירת לוחות צבעים\nטובים יותר... ראו ChangeLog\nלרשימת השינויים המלאה.",
  "hi": "और कई अन्य सुधार, जैसे छवि घुमाव,\nबेहतर पैलेट निर्माण... पूर्ण सूची\nके लिए ChangeLog देखें।",
  "hy": "Եվ բազմաթիվ այլ բարելավումներ՝\nպատկերի պտտում, ավելի լավ\nներկապնակների ստեղծում... Ամբողջ\nցանկի համար տես ChangeLog ֆայլը։",
  "id": "Dan banyak peningkatan lain, seperti\nrotasi gambar, palet lebih baik...\nLihat ChangeLog untuk daftar lengkap.",
  "is": "Og margar aðrar endurbætur, svo sem\nsnúningur mynda, betri litatöflugerð...\nSjá ChangeLog fyrir heildarlista\nyfir breytingar.",
  "ja": "その他にも画像回転やパレット生成の改善\nなど多くの強化が行われています。\n完全な一覧は ChangeLog をご覧ください。",
  "ko": "이 외에도 이미지 회전, 팔레트 생성 개선 등\n많은 개선 사항이 있습니다. 전체 목록은\nChangeLog를 참고하십시오.",
  "nl": "En vele andere verbeteringen, zoals\nafbeeldingsrotatie, betere paletten...\nZie de ChangeLog voor de volledige lijst.",
  "pl": "I wiele innych ulepszeń, takich jak\nobrót obrazu, lepsze generowanie palet...\nPełną listę zmian znajdziesz w ChangeLog.",
  "sk": "A mnoho ďalších vylepšení, ako\notáčanie obrazu, lepšie generovanie\npaliet... Úplný zoznam zmien nájdete\nv súbore ChangeLog.",
  "sr": "И многа друга побољшања, као што су\nротација слике, боље генерисање\nпалета... Погледајте ChangeLog за\nпотпун списак измена.",
  "sv": "Och många andra förbättringar, såsom\nbildrotation, bättre palettgenerering...\nSe ChangeLog för en fullständig lista\növer ändringar.",
  "tr": "Ve görüntü döndürme, daha iyi palet\nüretimi gibi pek çok iyileştirme...\nTüm değişiklikler için ChangeLog\ndosyasını inceleyin.",
  "uk": "Та багато інших покращень: обертання\nзображення, краща генерація палітр...\nПовний список дивіться у ChangeLog.",
  "vi": "Và nhiều cải tiến khác như xoay ảnh,\ntạo bảng màu tốt hơn... Xem ChangeLog\nđể biết danh sách đầy đủ.",
  "zh": "还有许多其他改进，例如图像旋转、\n更好的调色板生成等……\n完整变更列表请见 ChangeLog。",
  "zh-TW": "還有許多其他改進，例如影像旋轉、\n更優秀的調色盤產生方式……\n完整變更清單請參閱 ChangeLog。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.display();
