// Converted from XaoS tutorial/fmath.xaf
// SPDX-License-Identifier: GPL-2.0-or-later

await xaos.reset();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "Keys:\n\nS - stop replay\nSpace - skip frame (can take a while)\nLeft/Right - adjust speed of subtitles",
  "cs": "Klávesy:\n\nS - Konec přehrávání\nSpace - urychlení (může chvíli trvat)\nvlevo/vpravo - změna rychlosti titulků",
  "de": "Tasten:\n\nS - Wiedergabe abbrechen\nSpace - Bild überspringen (kann etwas dauern)\nLeft/Right - Geschwindigkeit anpassen",
  "es": "Teclas:\n\nS - detiene la animación\nEspacio - saltar frame (puede demorar un poco)\nIzq/Der - ajuste de la velocidad de los subtítulos.",
  "fr": "Touches:\n\nS - Stopper l'animation\nEspace - passer à l'image suivante (peut prendre du temps)\ngauche/droite - règle la vitesse du texte",
  "hu": "Irányítás (billentyűzetről):\n\nS - az animáció leállítása\nSzóköz - egy képkocka kihagyása (lehet, hogy várni kell)\nBal/Jobb - a feliratok megjelenési időtartamának beállítása",
  "it": "Tasti:\n\nS - ferma riproduzione\nSpazio - salta fotogramma (può richiedere tempo)\nSin./Dest. - varia velocità sottotitoli",
  "pt": "chaves:\n\nS - pausa\nSpace - pula (demora um pouco)\nLeft/Right - ajusta a velocidade",
  "ro": "Taste:\n\nS - stop redare\nSpace - sari peste cadru (poate dura un timp)\nStanga/Dreapta - ajusteaza viteza subtitrarii",
  "ru": "Ключи:\n\nS - остановить воспроизведение\nПробел - пропустить кадр (может занять некоторое время)\nВлево/Вправо - настроить скорость субтитров",
  "ar": "المفاتيح:\n\nS - إيقاف التشغيل\nSpace - تخطي الإطار (قد يستغرق وقتاً)\nيسار/يمين - ضبط سرعة الترجمة",
  "bn": "কীসমূহ:\n\nS - রিপ্লে বন্ধ করুন\nSpace - ফ্রেম এড়িয়ে যান (সময় নিতে পারে)\nবাম/ডান - সাবটাইটেলের গতি সামঞ্জস্য করুন",
  "he": "מקשים:\n\nS - עצירת ההפעלה\nרווח - דילוג על פריים (עשוי להימשך רגע)\nשמאל/ימין - כוונון מהירות הכתוביות",
  "hi": "कुंजियाँ:\n\nS - रीप्ले रोकें\nSpace - फ़्रेम छोड़ें (थोड़ा समय लग सकता है)\nLeft/Right - उपशीर्षकों की गति बदलें",
  "hy": "Ստեղներ.\n\nS - դադարեցնել ցուցադրումը\nSpace - բաց թողնել կադրը (կարող է տևել)\nՁախ/Աջ - ենթագրերի արագություն",
  "id": "Tombol:\n\nS - hentikan putar ulang\nSpasi - lewati bingkai (bisa agak lama)\nKiri/Kanan - atur kecepatan subjudul",
  "is": "Lyklar:\n\nS - stöðva spilun\nBil - sleppa ramma (getur tekið tíma)\nVinstri/Hægri - stilla hraða texta",
  "ja": "キー操作：\n\nS - 再生停止\nSpace - フレームスキップ\n　（少し時間がかかることがあります）\nLeft/Right - 字幕の速度調整",
  "ko": "키 조작:\n\nS - 재생 중지\nSpace - 프레임 건너뛰기\n  (시간이 조금 걸릴 수 있음)\nLeft/Right - 자막 속도 조절",
  "nl": "Toetsen:\n\nS - afspelen stoppen\nSpatie - frame overslaan (kan even duren)\nLinks/Rechts - snelheid ondertitels",
  "pl": "Klawisze:\n\nS - zatrzymaj odtwarzanie\nSpacja - pomiń klatkę (może potrwać)\nLewo/Prawo - szybkość napisów",
  "sk": "Klávesy:\n\nS - zastaviť prehrávanie\nMedzerník - preskočiť snímku (môže trvať)\nVľavo/Vpravo - rýchlosť titulkov",
  "sr": "Тастери:\n\nS - заустави пуштање\nSpace - прескочи кадар (може потрајати)\nЛево/Десно - брзина титлова",
  "sv": "Tangenter:\n\nS - stoppa uppspelning\nMellanslag - hoppa över bild (kan ta tid)\nVänster/Höger - ändra textningstakt",
  "tr": "Tuşlar:\n\nS - oynatmayı durdur\nSpace - kare atla (biraz sürebilir)\nSol/Sağ - altyazı hızını ayarla",
  "uk": "Клавіші:\n\nS - зупинити відтворення\nПробіл - пропустити кадр (тривало)\nВліво/Вправо - швидкість субтитрів",
  "vi": "Phím:\n\nS - dừng phát lại\nSpace - bỏ qua khung hình (có thể lâu)\nTrái/Phải - chỉnh tốc độ phụ đề",
  "zh": "按键说明：\n\nS - 停止重放\nSpace - 跳过当前帧（可能需稍等）\n左/右方向键 - 调节字幕速度",
  "zh-TW": "按鍵說明：\n\nS - 停止重播\n空白鍵（Space）- 跳過此段（可能需稍候）\n左／右方向鍵 - 調整字幕速度",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "The math behind fractals",
  "cs": "Fraktály a matematika",
  "de": "Die Mathematik hinter Fraktalen",
  "es": "La matemática detrás de los fractales",
  "fr": "Les Math à la base des fractales",
  "hu": "A fraktálok matematikája",
  "it": "La matematica che sta dietro ai frattali",
  "pt": "A matemática por trás dos fractais",
  "ro": "Matematica de la baza fractalilor",
  "ru": "Математика позади фракталов",
  "ar": "الرياضيات وراء الفركتلات",
  "bn": "ফ্র্যাক্টালের পেছনের গণিত",
  "he": "המתמטיקה שמאחורי הפרקטלים",
  "hi": "फ्रैक्टल के पीछे का गणित",
  "hy": "Ֆրակտալների մաթեմատիկան",
  "id": "Matematika di balik fraktal",
  "is": "Stærðfræðin á bak við fraktala",
  "ja": "フラクタルの背後にある数学",
  "ko": "프랙탈 속의 수학",
  "nl": "De wiskunde achter fractals",
  "pl": "Matematyka stojąca za fraktalami",
  "sk": "Matematika za fraktálmi",
  "sr": "Математика иза фрактала",
  "sv": "Matematiken bakom fraktaler",
  "tr": "Fraktalların arkasındaki matematik",
  "uk": "Математика фракталів",
  "vi": "Toán học đằng sau phân hình",
  "zh": "分形背后的数学",
  "zh-TW": "碎形背後的數學",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "Fractals are a very new field\nof math, so there are still lots\nof unsolved questions.",
  "cs": "Fraktály jsou poměrně novou\nčástí matematiky a proto je zde\nještě mnoho nevyřešených otázek",
  "de": "Fraktale Geometrie ist ein sehr junges\nGebiet der Mathematik, weshalb hier\nnoch viele Fragen ungelöst sind.",
  "es": "Los Fractales son un campo muy nuevo\nde las matemáticas, así que aún existen\nmuchas preguntas sin resolver.",
  "fr": "Les fractales sont un domaine \nassez nouveau des math, ce qui fait\nqu'il y a encore des tas de questions\nnon résolues.",
  "hu": "A fraktálokkal foglalkozó tudomány nem\nrégóta része a matematikának, s számos\nmegválaszolatlan kérdést rejteget.",
  "it": "I frattali sono un campo piuttosto nuovo\ndella matematica, per cui ci sono ancora \nmolte questioni irrisolte.",
  "pt": "Os fractais fazem parte de um campo novo\nda matemática, então ainda há muitas\nquestões a serem resolvidas.",
  "ro": "Fractalii sunt un nou domeniu al\nmatematicii, asa că mai există încă\nmulte intrebări la care nu s-a găsit\nrăspuns.",
  "ru": "Фракталы - это очень новая\nобласть математики, поэтому\nостаётся много нерешённых\nвопросов.",
  "ar": "الفركتلات مجال حديث جداً في\nالرياضيات، لذا لا تزال هناك أسئلة\nكثيرة دون حل.",
  "bn": "ফ্র্যাক্টাল গণিতের একটি খুব নতুন শাখা,\nতাই এখনও অনেক অমীমাংসিত\nপ্রশ্ন রয়ে গেছে।",
  "he": "פרקטלים הם תחום חדש מאוד\nבמתמטיקה, ולכן עדיין ישנן\nשאלות פתוחות רבות.",
  "hi": "फ्रैक्टल गणित का बहुत नया क्षेत्र है,\nइसलिए इसमें अभी भी कई\nअनसुलझे प्रश्न हैं।",
  "hy": "Ֆրակտալները մաթեմատիկայի շատ նոր\nոլորտ են, ուստի դեռ բազմաթիվ\nչլուծված հարցեր կան։",
  "id": "Fraktal adalah bidang matematika yang\nsangat baru, sehingga masih banyak\npertanyaan yang belum terjawab.",
  "is": "Fraktalar eru mjög ungt svið í\nstærðfræði, svo enn eru margar\nóleystar spurningar.",
  "ja": "フラクタルは数学の新しい分野なので、\n未解決の問題がたくさん残っています。",
  "ko": "프랙탈은 아주 새로운 수학 분야여서\n아직 미해결 문제가 많습니다.",
  "nl": "Fractals vormen een heel nieuw gebied\nin de wiskunde, dus zijn er nog veel\nonopgeloste vragen.",
  "pl": "Fraktale to bardzo młoda dziedzina\nmatematyki, więc nadal jest w niej\nwiele nierozwiązanych problemów.",
  "sk": "Fraktály sú veľmi mladý odbor\nmatematiky, takže zostáva veľa\nnevyriešených otázok.",
  "sr": "Фрактали су веома нова област\nматематике, па има још много\nнерешених питања.",
  "sv": "Fraktaler är ett mycket nytt område\ninom matematiken, så det finns ännu\nmånga olösta frågor.",
  "tr": "Fraktallar matematiğin çok yeni bir\nalanıdır; bu yüzden hâlâ pek çok\nçözülmemiş soru vardır.",
  "uk": "Фрактали — дуже молода галузь\nматематики, тому в ній досі є\nбагато нерозв’язаних питань.",
  "vi": "Phân hình là một lĩnh vực toán học\nrất mới, nên vẫn còn nhiều\ncâu hỏi chưa có lời giải.",
  "zh": "分形是一个非常新的数学领域，\n因此仍有许多未解之谜。",
  "zh-TW": "碎形是數學中非常年輕的領域，\n因此仍有許多未解之謎。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "Even the definitions are not clean",
  "cs": "Dokonce neexistuje ani uspokojivá\ndefinice",
  "de": "Sogar die Definitionen sind unklar.",
  "es": "Incluso las definiciones no están \nclaras.",
  "fr": "Même les définitions ne sont pas claires",
  "hu": "Még a definíciók sem\nteljesen tisztázottak.",
  "it": "Perfino le definizioni non sono precise.",
  "pt": "Ainda que as definições não sejam claras",
  "ro": "Chiar si definitiile sunt inexacte",
  "ru": "Даже определения не чистые",
  "ar": "حتى التعريفات ليست واضحة تماماً.",
  "bn": "এমনকি সংজ্ঞাগুলোও খুব স্পষ্ট নয়।",
  "he": "אפילו ההגדרות אינן חדות וברורות.",
  "hi": "परिभाषाएँ भी स्पष्ट नहीं हैं।",
  "hy": "Նույնիսկ սահմանումները հստակ չեն",
  "id": "Bahkan definisinya pun belum tegas.",
  "is": "Jafnvel skilgreiningarnar eru ekki\nfullkomlega skýrar.",
  "ja": "定義でさえ明確に定まっていません。",
  "ko": "심지어 정의조차 깔끔하지 않습니다.",
  "nl": "Zelfs de definities zijn niet eenduidig.",
  "pl": "Nawet definicje nie są ścisłe.",
  "sk": "Ani definície nie sú úplne jasné.",
  "sr": "Ни саме дефиниције нису јасне.",
  "sv": "Inte ens definitionerna är helt klara.",
  "tr": "Tanımlar bile henüz net değildir",
  "uk": "Навіть визначення не є чіткими.",
  "vi": "Ngay cả định nghĩa cũng chưa rõ ràng.",
  "zh": "甚至连定义都还不算完善。",
  "zh-TW": "甚至連定義都還不夠完善。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "We usually call something a fractal \nif some self-similarity can be found",
  "cs": "Většinou považujeme za fraktály\nvšechno, kde lze\nnajít jistou soběpodobnost.",
  "de": "Normalerweise nennen wir etwas fraktal,\nwenn eine gewisse Selbstähnlichkeit\ngefunden werden kann.",
  "es": "Usualmente llamamos a algo fractal,\nsi muestra alguna auto-similitud",
  "fr": "On appelle souvent un objet fractale\ns'il possède un certain degré \nd'auto-similarité.",
  "hu": "Rendszerint akkor nevezünk\nfraktálnak valamit, ha önhasonló.",
  "it": "Solitamente viene chiamato frattale\nun oggetto contenente una qualche\nautosomiglianza.",
  "pt": "Nós geralmente chamamos algo de fractal \nse possui alguma auto-semelhança",
  "ro": "De obicei numim ceva un fractal dacă\nprezintă o anumită auto-similaritate",
  "ru": "Мы обычно называем что-то фракталом,\nесли можно найти некоторое самоподобие",
  "ar": "عادة ما نسمي الشيء فركتلاً\nإذا أمكن العثور على تشابه ذاتي فيه.",
  "bn": "কোনো কিছুতে স্ব-সাদৃশ্য পাওয়া গেলে\nআমরা সাধারণত তাকে ফ্র্যাক্টাল বলি।",
  "he": "בדרך כלל מכנים דבר מה פרקטל\nאם ניתן למצוא בו דמיון עצמי.",
  "hi": "हम आमतौर पर किसी चीज़ को फ्रैक्टल\nकहते हैं अगर उसमें कुछ स्व-समानता दिखे।",
  "hy": "Սովորաբար պատկերն անվանում ենք\nֆրակտալ, եթե ինքնանմանություն կա",
  "id": "Kita biasanya menyebut sesuatu fraktal\njika ditemukan kemiripan diri padanya.",
  "is": "Við köllum eitthvað venjulega fraktal\nef einhver sjálfslíking finnst.",
  "ja": "通常、何らかの自己相似性が\n見つかればフラクタルと呼びます。",
  "ko": "보통 어떤 자기 유사성이 발견되면\n프랙탈이라고 부릅니다.",
  "nl": "Meestal noemen we iets een fractal als\ner enige zelfgelijkendheid te zien is.",
  "pl": "Zwykle nazywamy coś fraktalem,\njeśli da się w nim dostrzec\nsamopodobieństwo.",
  "sk": "Niečo zvyčajne nazývame fraktálom,\nak v tom nájdeme sebapodobnosť.",
  "sr": "Нешто обично називамо фракталом\nако се у томе нађе самосличност.",
  "sv": "Vi brukar kalla något en fraktal\nom det går att finna självlikformighet.",
  "tr": "Bir şeyde kendine benzerlik varsa\nona genellikle fraktal deriz",
  "uk": "Зазвичай ми називаємо щось фракталом,\nякщо в ньому можна знайти\nсамоподібність.",
  "vi": "Ta thường gọi thứ gì là phân hình\nnếu tìm thấy tính tự đồng dạng.",
  "zh": "只要能找到某种自相似性，\n我们通常就把它称为分形。",
  "zh-TW": "只要能找到某種自相似性，\n我們通常就會稱之為碎形。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "One of the possible definitions is...",
  "cs": "Jednou z možných definic je...",
  "de": "Eine der möglichen Definitionen ist:",
  "es": "Una de las posibles definiciones es...",
  "fr": "Une des définitions est la suivante...",
  "hu": "Egy lehetséges definíció...",
  "it": "Una delle possibili definizioni è...",
  "pt": "Uma possível definição é...",
  "ro": "Una din posibilele definitii este...",
  "ru": "Одно из возможных определений...",
  "ar": "أحد التعريفات الممكنة هو...",
  "bn": "সম্ভাব্য একটি সংজ্ঞা হলো...",
  "he": "אחת ההגדרות האפשריות היא...",
  "hi": "संभावित परिभाषाओं में से एक है...",
  "hy": "Հնարավոր սահմանումներից մեկն է...",
  "id": "Salah satu definisi yang mungkin...",
  "is": "Ein af mögulegum skilgreiningum er...",
  "ja": "考えられる定義の一つがこちらです…",
  "ko": "가능한 정의 중 하나는...",
  "nl": "Een mogelijke definitie is...",
  "pl": "Jedna z możliwych definicji brzmi...",
  "sk": "Jedna z možných definícií znie...",
  "sr": "Једна од могућих дефиниција је...",
  "sv": "En av de möjliga definitionerna är...",
  "tr": "Olası tanımlardan biri şudur...",
  "uk": "Одне з можливих визначень таке...",
  "vi": "Một trong những định nghĩa có thể là...",
  "zh": "其中一个可能的定义是...",
  "zh-TW": "其中一種可能的定義是……",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "Benoit Mandelbrot's definition:\na fractal is a set for which the\nHausdorff Besicovich dimension\nstrictly exceeds the\ntopological dimension.",
  "cs": "Definice pana Mandelbrota:\nFraktál je množina, pro kterou\nHausdorff Besicovichova dimenze\npřesahuje topologickou dimenzi.",
  "de": "Die Definition von Benoit Mandelbrot:\nEin Fraktal ist eine Menge, deren\nHausdorff-Besicovich-Dimension ihre\ntopologische Dimension übersteigt.",
  "es": "Definición de Benoit Mandelbrot:\nun fractal es un conjunto en el que\nsu dimensión Hausdorff Besicovich\nexcede extrictamente la dimensión\ntopológica.",
  "fr": "Définition de Benoît Mandelbrot: \nles fractales sont des ensembles dont\nla dimension de Hausdorff Besicovitch \nest supérieure à la dimension \ntopologique.",
  "hu": "Benoit Mandelbrot definíciója:\nfraktálnak olyan halmazt nevezünk,\nmelynek Hausdorff-Besicovich dimenziója\nhatározottan nagyobb, mint\ntopologikus dimenziója.",
  "it": "Definizione di Benoit Mandelbrot:\nun frattale è un insieme per il quale\nla dimensione di Hausdorff Besicovich\nè strettamente maggiore della\ndimensione topologica.",
  "pt": "A definição de Benoit Mandelbrot:\num fractal é um conjunto cuja\ndimensão Hausdorff Besicovich\nexcede rigorosamente a sua\ndimensão topológica.",
  "ro": "Definitia lui Benoit Mandelbrot:\nun fractal este o multime a carei\ndimensiune Hausdorff Besicovich\neste strict mai mare decat\ndimensiunea topologica.",
  "ru": "Определение Бенуа Мандельброта:\nфрактал - это множество, для\nкоторого Хаусдорфа-Безиковича\nразмерность строго превосходит\nтопологическую размерность.",
  "ar": "تعريف بينوا ماندلبروت:\nالفركتل هو مجموعة يكون فيها\nبُعد هاوسدورف-بيسيكوفيتش\nأكبر تماماً من\nالبُعد الطوبولوجي.",
  "bn": "Benoit Mandelbrot-এর সংজ্ঞা:\nফ্র্যাক্টাল হলো এমন একটি সেট,\nযার Hausdorff Besicovich মাত্রা\nতার টপোলজিক্যাল মাত্রার চেয়ে\nসুস্পষ্টভাবে বড়।",
  "he": "הגדרתו של בנואה מנדלברוט:\nפרקטל הוא קבוצה שממד\nהאוסדורף-בזיקוביץ' שלה\nגדול ממש מהממד\nהטופולוגי שלה.",
  "hi": "बेनोइट मैंडलब्रॉट की परिभाषा:\nफ्रैक्टल वह समुच्चय है जिसका\nहॉसडॉर्फ़-बेसिकोविच आयाम उसके\nटोपोलॉजिकल आयाम से\nसख़्त रूप से अधिक होता है।",
  "hy": "Benoit Mandelbrot-ի սահմանումը.\nֆրակտալն այն բազմությունն է,\nորի Hausdorff-Besicovich չափողականությունը\nխստորեն գերազանցում է\nտոպոլոգիական չափողականությանը։",
  "id": "Definisi Benoit Mandelbrot:\nfraktal adalah himpunan dengan dimensi\nHausdorff-Besicovitch yang secara tegas\nmelebihi dimensi topologinya.",
  "is": "Skilgreining Benoits Mandelbrots:\nfraktall er mengi þar sem\nHausdorff-Besicovich-víddin er\nstrangt stærri en grannfræðilega\nvíddin.",
  "ja": "ブノワ・マンデルブロの定義：\nフラクタルとは、\nハウスドルフ・ベシコヴィッチ次元が\n位相次元を厳密に上回る\n集合のことです。",
  "ko": "브누아 만델브로트의 정의:\n프랙탈이란 하우스도르프-베시코비치\n차원이 위상 차원보다 엄격히 큰\n집합을 말합니다.",
  "nl": "De definitie van Benoit Mandelbrot:\neen fractal is een verzameling waarvan\nde Hausdorff-Besicovitch-dimensie strikt\ngroter is dan de topologische dimensie.",
  "pl": "Definicja Benoita Mandelbrota:\nfraktal to zbiór, którego wymiar\nHausdorffa-Besicovitcha jest\nściśle większy niż jego wymiar\ntopologiczny.",
  "sk": "Definícia Benoita Mandelbrota:\nfraktál je množina, ktorej\nHausdorff-Besicovichova dimenzia\nje ostro väčšia ako\ntopologická dimenzia.",
  "sr": "Дефиниција Беное Манделброта:\nфрактал је скуп чија је\nХаусдорф-Безиковичева димензија\nстрого већа од\nтополошке димензије.",
  "sv": "Benoit Mandelbrots definition:\nen fraktal är en mängd vars\nHausdorff-Besicovich-dimension\nstrikt överstiger den\ntopologiska dimensionen.",
  "tr": "Benoit Mandelbrot'un tanımı:\nfraktal, Hausdorff Besicovich boyutu\ntopolojik boyutunu kesin olarak\naşan bir kümedir.",
  "uk": "Визначення Бенуа Мандельброта:\nфрактал — це множина, розмірність\nГаусдорфа–Безиковича якої строго\nперевищує її топологічну\nрозмірність.",
  "vi": "Định nghĩa của Benoit Mandelbrot:\nphân hình là một tập hợp có\nchiều Hausdorff Besicovich\nlớn hơn nghiêm ngặt so với\nchiều tôpô.",
  "zh": "Benoit Mandelbrot 的定义：\n分形是这样一个集合，\n其 Hausdorff Besicovich 维数\n严格大于其拓扑维数。",
  "zh-TW": "班華·曼德布洛特（Benoit Mandelbrot）\n的定義如下：碎形是一種集合，\n其豪斯多夫-貝西科維奇維度\n嚴格大於拓撲維度。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "Benoit Mandelbrot's definition:\na fractal is a set for which the\nHausdorff Besicovich dimension\nstrictly exceeds the\ntopological dimension.",
  "cs": "Definice pana Mandelbrota:\nFraktál je množina, pro kterou\nHausdorff Besicovichova dimenze\npřesahuje topologickou dimenzi.",
  "de": "Die Definition von Benoit Mandelbrot:\nEin Fraktal ist eine Menge, deren\nHausdorff-Besicovich-Dimension ihre\ntopologische Dimension übersteigt.",
  "es": "Definición de Benoit Mandelbrot:\nun fractal es un conjunto en el que\nsu dimensión Hausdorff Besicovich\nexcede extrictamente la dimensión\ntopológica.",
  "fr": "Définition de Benoît Mandelbrot: \nles fractales sont des ensembles dont\nla dimension de Hausdorff Besicovitch \nest supérieure à la dimension \ntopologique.",
  "hu": "Benoit Mandelbrot definíciója:\nfraktálnak olyan halmazt nevezünk,\nmelynek Hausdorff-Besicovich dimenziója\nhatározottan nagyobb, mint\ntopologikus dimenziója.",
  "it": "Definizione di Benoit Mandelbrot:\nun frattale è un insieme per il quale\nla dimensione di Hausdorff Besicovich\nè strettamente maggiore della\ndimensione topologica.",
  "pt": "A definição de Benoit Mandelbrot:\num fractal é um conjunto cuja\ndimensão Hausdorff Besicovich\nexcede rigorosamente a sua\ndimensão topológica.",
  "ro": "Definitia lui Benoit Mandelbrot:\nun fractal este o multime a carei\ndimensiune Hausdorff Besicovich\neste strict mai mare decat\ndimensiunea topologica.",
  "ru": "Определение Бенуа Мандельброта:\nфрактал - это множество, для\nкоторого Хаусдорфа-Безиковича\nразмерность строго превосходит\nтопологическую размерность.",
  "ar": "تعريف بينوا ماندلبروت:\nالفركتل هو مجموعة يكون فيها\nبُعد هاوسدورف-بيسيكوفيتش\nأكبر تماماً من\nالبُعد الطوبولوجي.",
  "bn": "Benoit Mandelbrot-এর সংজ্ঞা:\nফ্র্যাক্টাল হলো এমন একটি সেট,\nযার Hausdorff Besicovich মাত্রা\nতার টপোলজিক্যাল মাত্রার চেয়ে\nসুস্পষ্টভাবে বড়।",
  "he": "הגדרתו של בנואה מנדלברוט:\nפרקטל הוא קבוצה שממד\nהאוסדורף-בזיקוביץ' שלה\nגדול ממש מהממד\nהטופולוגי שלה.",
  "hi": "बेनोइट मैंडलब्रॉट की परिभाषा:\nफ्रैक्टल वह समुच्चय है जिसका\nहॉसडॉर्फ़-बेसिकोविच आयाम उसके\nटोपोलॉजिकल आयाम से\nसख़्त रूप से अधिक होता है।",
  "hy": "Benoit Mandelbrot-ի սահմանումը.\nֆրակտալն այն բազմությունն է,\nորի Hausdorff-Besicovich չափողականությունը\nխստորեն գերազանցում է\nտոպոլոգիական չափողականությանը։",
  "id": "Definisi Benoit Mandelbrot:\nfraktal adalah himpunan dengan dimensi\nHausdorff-Besicovitch yang secara tegas\nmelebihi dimensi topologinya.",
  "is": "Skilgreining Benoits Mandelbrots:\nfraktall er mengi þar sem\nHausdorff-Besicovich-víddin er\nstrangt stærri en grannfræðilega\nvíddin.",
  "ja": "ブノワ・マンデルブロの定義：\nフラクタルとは、\nハウスドルフ・ベシコヴィッチ次元が\n位相次元を厳密に上回る\n集合のことです。",
  "ko": "브누아 만델브로트의 정의:\n프랙탈이란 하우스도르프-베시코비치\n차원이 위상 차원보다 엄격히 큰\n집합을 말합니다.",
  "nl": "De definitie van Benoit Mandelbrot:\neen fractal is een verzameling waarvan\nde Hausdorff-Besicovitch-dimensie strikt\ngroter is dan de topologische dimensie.",
  "pl": "Definicja Benoita Mandelbrota:\nfraktal to zbiór, którego wymiar\nHausdorffa-Besicovitcha jest\nściśle większy niż jego wymiar\ntopologiczny.",
  "sk": "Definícia Benoita Mandelbrota:\nfraktál je množina, ktorej\nHausdorff-Besicovichova dimenzia\nje ostro väčšia ako\ntopologická dimenzia.",
  "sr": "Дефиниција Беное Манделброта:\nфрактал је скуп чија је\nХаусдорф-Безиковичева димензија\nстрого већа од\nтополошке димензије.",
  "sv": "Benoit Mandelbrots definition:\nen fraktal är en mängd vars\nHausdorff-Besicovich-dimension\nstrikt överstiger den\ntopologiska dimensionen.",
  "tr": "Benoit Mandelbrot'un tanımı:\nfraktal, Hausdorff Besicovich boyutu\ntopolojik boyutunu kesin olarak\naşan bir kümedir.",
  "uk": "Визначення Бенуа Мандельброта:\nфрактал — це множина, розмірність\nГаусдорфа–Безиковича якої строго\nперевищує її топологічну\nрозмірність.",
  "vi": "Định nghĩa của Benoit Mandelbrot:\nphân hình là một tập hợp có\nchiều Hausdorff Besicovich\nlớn hơn nghiêm ngặt so với\nchiều tôpô.",
  "zh": "Benoit Mandelbrot 的定义：\n分形是这样一个集合，\n其 Hausdorff Besicovich 维数\n严格大于其拓扑维数。",
  "zh-TW": "班華·曼德布洛特（Benoit Mandelbrot）\n的定義如下：碎形是一種集合，\n其豪斯多夫-貝西科維奇維度\n嚴格大於拓撲維度。",
}, { pos: "top", align: "center" });
overlay.setSubtitle({
  "en": "What does this mean?",
  "cs": "Co to znamená?",
  "de": "Was heißt das?",
  "es": "Qué significa esto?",
  "fr": "Qu'est-ce que ça veut bien dire?",
  "hu": "Mit is jelent ez?",
  "it": "Cosa significa tutto ciò?",
  "pt": "O que isso significa?",
  "ro": "Ce inseamna aceasta?",
  "ru": "Что это значит?",
  "ar": "ماذا يعني هذا؟",
  "bn": "এর মানে কী?",
  "he": "מה המשמעות של זה?",
  "hi": "इसका क्या अर्थ है?",
  "hy": "Ի՞նչ է սա նշանակում։",
  "id": "Apa artinya ini?",
  "is": "Hvað þýðir þetta?",
  "ja": "これはどういう意味でしょうか？",
  "ko": "이게 무슨 뜻일까요?",
  "nl": "Wat betekent dit?",
  "pl": "Co to oznacza?",
  "sk": "Čo to znamená?",
  "sr": "Шта то значи?",
  "sv": "Vad betyder detta?",
  "tr": "Bu ne anlama geliyor?",
  "uk": "Що це означає?",
  "vi": "Điều này có nghĩa là gì?",
  "zh": "这是什么意思？",
  "zh-TW": "這是什麼意思呢？",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "To explain it we first need\nto understand what the topological and\nHausdorff Besicovich dimensions are.",
  "cs": "Napřed je nutné rozumět rozdílu\nmezi Hausdorff Besicovichovou dimmenzí\na topologickou dimenzí.",
  "de": "Um dies zu erklären, müssen wir zuerst\nverstehen, was die topologische- und\ndie Hausdorff-Besicovich-Dimension\nsind.",
  "es": "Para explicarlo, primero necesitamos\nentender qué son las dimensiones \ntopológicas y de Hausdorff Besicovich.",
  "fr": "Pour expliquer ça, il faut d'abord\ncomprendre ce que sont la dimension \ntopologique et la dimension\nde Hausdorff Besicovich.",
  "hu": "Ennek megértéséhez először is\nkülönbséget kell tennünk topologikus\ndimenzió és az ún. Hausdorff-Besicovich\ndimenzió fogalma között.",
  "it": "Per spiegarlo dobbiamo prima capire cosa\nsono le dimensioni topologiche e le\ndimensioni di Hausdorff Besicovich.",
  "pt": "Para explicar, primeiramente precisamos \nentender o que é dimensão topológica e\ndimensão de Hausdorff Besicovich.",
  "ro": "Pentru a explica trebuie mai intai\nsa intelegem ce inseamna dimensiunea\ntopologica si dimensiunea\nHausdorff Besicovich.",
  "ru": "Чтобы объяснить это, мы сначала\nдолжны понять, каковы топологические\nи Хаусдорфа-Безиковича размерности.",
  "ar": "لشرحه نحتاج أولاً إلى فهم\nما هو البُعد الطوبولوجي\nوبُعد هاوسدورف-بيسيكوفيتش.",
  "bn": "তা ব্যাখ্যা করতে আমাদের প্রথমে\nবুঝতে হবে টপোলজিক্যাল ও\nHausdorff Besicovich মাত্রা কী।",
  "he": "כדי להסביר זאת עלינו להבין\nתחילה מהם הממד הטופולוגי וממד\nהאוסדורף-בזיקוביץ'.",
  "hi": "इसे समझने के लिए पहले हमें जानना\nहोगा कि टोपोलॉजिकल और\nहॉसडॉर्फ़-बेसिकोविच आयाम क्या हैं।",
  "hy": "Բացատրելու համար նախ պետք է\nհասկանանք՝ ինչ են տոպոլոգիական և\nHausdorff-Besicovich չափողականությունները։",
  "id": "Untuk menjelaskannya, kita perlu paham\napa itu dimensi topologi dan dimensi\nHausdorff-Besicovitch.",
  "is": "Til að útskýra það þurfum við fyrst\nað skilja hvað grannfræðileg vídd og\nHausdorff-Besicovich-vídd eru.",
  "ja": "説明するには、まず位相次元と\nハウスドルフ・ベシコヴィッチ次元を\n理解する必要があります。",
  "ko": "이를 설명하려면 먼저 위상 차원과\n하우스도르프-베시코비치 차원이\n무엇인지 이해해야 합니다.",
  "nl": "Om dit uit te leggen moeten we eerst\nbegrijpen wat de topologische en de\nHausdorff-Besicovitch-dimensie zijn.",
  "pl": "Aby to wyjaśnić, musimy najpierw\nzrozumieć, czym są wymiar topologiczny\ni wymiar Hausdorffa-Besicovitcha.",
  "sk": "Na vysvetlenie musíme najprv\npochopiť, čo sú topologická a\nHausdorff-Besicovichova dimenzia.",
  "sr": "Да бисмо то објаснили, прво морамо\nда схватимо шта су тополошка и\nХаусдорф-Безиковичева димензија.",
  "sv": "För att förklara det måste vi först\nförstå vad topologisk dimension och\nHausdorff-Besicovich-dimension är.",
  "tr": "Bunu açıklamak için önce topolojik\nve Hausdorff Besicovich boyutlarının\nne olduğunu anlamamız gerekir.",
  "uk": "Щоб пояснити це, спершу треба\nзрозуміти, що таке топологічна\nі гаусдорфова–безиковичева розмірність.",
  "vi": "Để giải thích, trước tiên ta cần\nhiểu chiều tôpô và chiều\nHausdorff Besicovich là gì.",
  "zh": "为了解释它，我们首先需要了解\n什么是拓扑维数和\nHausdorff Besicovich 维数。",
  "zh-TW": "要解釋這一點，我們得先了解\n什麼是拓撲維度，以及什麼是\n豪斯多夫-貝西科維奇維度。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.setSubtitle("", { pos: "bottom", align: "center" });
await sleep(2.000);
overlay.setSubtitle({
  "en": "The topological dimension\nis the \"normal\" dimension.",
  "cs": "Topologická dimenze odpovídá\n\"normální\" představě o dimenzi",
  "de": "Die topologische Dimension\nist die \"normale\" Dimension.",
  "es": "La dimensión topológica \nes la dimensión \"normal\".",
  "fr": "La dimension topologique\nest la dimension \"normale\".",
  "hu": "A topologikus dimenzió\na \"normális\" dimenziószám.",
  "it": "La dimensione topologica\nè la \"normale\" dimensione.",
  "pt": "A dimensão topológica\né a  \"dimensão\" normal.",
  "ro": "Dimensiunea topologica\neste dimensiunea \"normala\".",
  "ru": "Топологическая размерность -\nнормальная» размерность.",
  "ar": "البُعد الطوبولوجي\nهو البُعد \"العادي\".",
  "bn": "টপোলজিক্যাল মাত্রা হলো\n\"স্বাভাবিক\" মাত্রা।",
  "he": "הממד הטופולוגי\nהוא הממד ה\"רגיל\".",
  "hi": "टोपोलॉजिकल आयाम\n\"सामान्य\" आयाम होता है।",
  "hy": "Տոպոլոգիական չափողականությունը\n«սովորական» չափողականությունն է։",
  "id": "Dimensi topologi adalah dimensi\n\"normal\".",
  "is": "Grannfræðilega víddin\ner hin „venjulega“ vídd.",
  "ja": "位相次元とは\n「ふつうの」次元のことです。",
  "ko": "위상 차원은 우리가 아는\n\"보통의\" 차원입니다.",
  "nl": "De topologische dimensie is\nde \"gewone\" dimensie.",
  "pl": "Wymiar topologiczny to\n„zwykły” wymiar.",
  "sk": "Topologická dimenzia je\n„normálna“ dimenzia.",
  "sr": "Тополошка димензија је\n„нормална“ димензија.",
  "sv": "Den topologiska dimensionen\när den ”vanliga” dimensionen.",
  "tr": "Topolojik boyut \"normal\" boyuttur.",
  "uk": "Топологічна розмірність —\nце «звичайна» розмірність.",
  "vi": "Chiều tôpô là chiều\n\"thông thường\".",
  "zh": "拓扑维数就是\n“普通的”维数。",
  "zh-TW": "拓撲維度就是我們\n「一般認知的」維度。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
const _ln0 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.5, x2: 0.5, y2: 0.5, color: "#ff7070" });
overlay.setSubtitle({
  "en": "A point has 0 dimensions",
  "cs": "bod má dimenzi 0",
  "de": "Ein Punkt hat 0 Dimensionen",
  "es": "Un punto tiene 0 dimensiones",
  "fr": "Un point a 0 dimensions",
  "hu": "A pont 0 dimenziós,",
  "it": "Un punto ha 0 dimensioni.",
  "pt": "Um ponto tem dimensão 0",
  "ro": "Un punct are dimensiunea 0",
  "ru": "Точка имеет 0 измерений",
  "ar": "النقطة لها 0 أبعاد.",
  "bn": "একটি বিন্দুর 0 মাত্রা।",
  "he": "לנקודה יש 0 ממדים.",
  "hi": "एक बिंदु के 0 आयाम होते हैं।",
  "hy": "Կետն ունի 0 չափողականություն",
  "id": "Sebuah titik memiliki 0 dimensi.",
  "is": "Punktur hefur 0 víddir.",
  "ja": "点は0次元、",
  "ko": "점은 0차원이고,",
  "nl": "Een punt heeft 0 dimensies.",
  "pl": "Punkt ma 0 wymiarów,",
  "sk": "Bod má 0 dimenzií.",
  "sr": "Тачка има 0 димензија.",
  "sv": "En punkt har 0 dimensioner.",
  "tr": "Bir noktanın 0 boyutu vardır",
  "uk": "Точка має 0 вимірів,",
  "vi": "Một điểm có 0 chiều.",
  "zh": "点是 0 维的，",
  "zh-TW": "點是 0 維，",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "A line has 1",
  "cs": "křivka 1",
  "de": "Eine Linie hat 1 Dimension",
  "es": "Una línea tiene una dimensión",
  "fr": "Une ligne en a 1",
  "hu": "az egyenes szakasz 1 dimenziós alakzat.",
  "it": "Una linea ha 1 dimensione.",
  "pt": "Uma linha tem 1",
  "ro": "O linie are dimensiunea 1",
  "ru": "Линия имеет 1",
  "ar": "الخط له بُعد واحد (1).",
  "bn": "একটি রেখার 1 মাত্রা।",
  "he": "לקו יש 1.",
  "hi": "एक रेखा का 1।",
  "hy": "Գիծը՝ 1",
  "id": "Sebuah garis memiliki 1 dimensi.",
  "is": "Lína hefur 1.",
  "ja": "線は1次元、",
  "ko": "선은 1차원,",
  "nl": "Een lijn heeft er 1.",
  "pl": "linia ma 1,",
  "sk": "Úsečka má 1.",
  "sr": "Дуж има 1.",
  "sv": "En linje har 1.",
  "tr": "Bir doğrunun 1",
  "uk": "лінія має 1,",
  "vi": "Một đường thẳng có 1 chiều.",
  "zh": "线是 1 维的，",
  "zh-TW": "線是 1 維，",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await _ln0.morphTo({ mode: "scaled", x1: 0.3, y1: 0.5, x2: 0.7, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "A surface has 2, etc...",
  "cs": "a rovina 2",
  "de": "Eine Fläche hat 2, usw.",
  "es": "Una superfície tiene dos, etc...",
  "fr": "Une surface en a 2, etc...",
  "hu": "A felületek 2 dimenziósak,\nés így tovább...",
  "it": "Una superficie ha 2 dimensioni, ecc...",
  "pt": "Uma superfície tem 2, etc...",
  "ro": "O suprafata are 2, etc...",
  "ru": "Поверхность имеет 2, и т.д...",
  "ar": "السطح له بُعدان (2)، وهكذا...",
  "bn": "একটি তলের 2 মাত্রা, ইত্যাদি...",
  "he": "למשטח יש 2, וכן הלאה...",
  "hi": "एक सतह के 2, आदि...",
  "hy": "Մակերեսը՝ 2 և այլն...",
  "id": "Sebuah permukaan memiliki 2, dll...",
  "is": "Flötur hefur 2, o.s.frv...",
  "ja": "面は2次元、といった具合です。",
  "ko": "면은 2차원 등등...",
  "nl": "Een vlak heeft er 2, enz...",
  "pl": "powierzchnia ma 2 itd...",
  "sk": "Plocha má 2 atď...",
  "sr": "Површ има 2, итд...",
  "sv": "En yta har 2, osv...",
  "tr": "Bir yüzeyin 2, vb...",
  "uk": "поверхня має 2 тощо...",
  "vi": "Một mặt phẳng có 2 chiều, v.v...",
  "zh": "面是 2 维的，等等...",
  "zh-TW": "面是 2 維，依此類推……",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
const _ln1 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.5, x2: 0.7, y2: 0.5, color: "#ff7070" });
const _ln2 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.5, x2: 0.7, y2: 0.5, color: "#ff7070" });
const _ln3 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.5, x2: 0.3, y2: 0.5, color: "#ff7070" });
const _ln4 = overlay.addLine({ mode: "scaled", x1: 0.7, y1: 0.5, x2: 0.7, y2: 0.5, color: "#ff7070" });
await Promise.all([
  _ln1.morphTo({ mode: "scaled", x1: 0.3, y1: 0.3, x2: 0.7, y2: 0.3 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2.morphTo({ mode: "scaled", x1: 0.3, y1: 0.7, x2: 0.7, y2: 0.7 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln3.morphTo({ mode: "scaled", x1: 0.3, y1: 0.3, x2: 0.3, y2: 0.7 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln4.morphTo({ mode: "scaled", x1: 0.7, y1: 0.3, x2: 0.7, y2: 0.7 }, { duration: 1.000, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
overlay.setSubtitle("", { pos: "bottom", align: "center", color: "#f5f7fc" });
await sleep(2.000);
overlay.setSubtitle({
  "en": "The definition of the\nHausdorff Besicovich dimension\ncomes from the simple fact that:",
  "cs": "Definice Hausdorff Besicovichovy\ndimenze vychází z jednoduchého\npozorování",
  "de": "Die Definition der\nHausdorff-Besicovich-Dimension\nkommt von der einfachen Tatsache, dass",
  "es": "La definición de la dimensión \nHausdorff Besicovich proviene de este\nsimple hecho:",
  "fr": "La définition de la dimension\nde Hausdorff Besicovich repose\nsur les observations suivantes:",
  "hu": "A Hausdorff-Besicovich dimenzió\nfogalma a következőképpen adható meg:",
  "it": "La definizione di\ndimensione di Hausdorff Besicovich\nderiva dal semplice fatto che:",
  "pt": "A definição de \ndimensão de Hausdorff Besicovich \nvem do simples fato de que:",
  "ro": "Definitia dimensiunii\nHausdorff Besicovich provine de la\nsimplul fapt ca:",
  "ru": "Определение размерности\nХаусдорфа-Безиковича исходит\nиз простого факта, что:",
  "ar": "يأتي تعريف بُعد\nهاوسدورف-بيسيكوفيتش\nمن الحقيقة البسيطة التالية:",
  "bn": "Hausdorff Besicovich মাত্রার\nসংজ্ঞা আসে এই সহজ তথ্য থেকে:",
  "he": "ההגדרה של ממד\nהאוסדורף-בזיקוביץ' נובעת\nמהעובדה הפשוטה ש:",
  "hi": "हॉसडॉर्फ़-बेसिकोविच आयाम की परिभाषा\nइस सरल तथ्य से आती है कि:",
  "hy": "Hausdorff-Besicovich չափողականության\nսահմանումը բխում է այն պարզ փաստից,\nոր.",
  "id": "Definisi dimensi Hausdorff-Besicovitch\nberasal dari fakta sederhana bahwa:",
  "is": "Skilgreiningin á\nHausdorff-Besicovich-víddinni\nbyggir á þeirri einföldu staðreynd að:",
  "ja": "ハウスドルフ・ベシコヴィッチ次元の\n定義は、次のような単純な事実から\n導かれます。",
  "ko": "하우스도르프-베시코비치 차원의 정의는\n다음과 같은 단순한 사실에서\n비롯됩니다:",
  "nl": "De definitie van de\nHausdorff-Besicovitch-dimensie volgt\nuit het eenvoudige feit dat:",
  "pl": "Definicja wymiaru\nHausdorffa-Besicovitcha wynika\nz prostego faktu:",
  "sk": "Definícia Hausdorff-Besicovichovej\ndimenzie vychádza z jednoduchého\nfaktu, že:",
  "sr": "Дефиниција Хаусдорф-Безиковичеве\nдимензије потиче од једноставне\nчињенице да је:",
  "sv": "Definitionen av\nHausdorff-Besicovich-dimensionen\nbygger på det enkla faktum att:",
  "tr": "Hausdorff Besicovich boyutunun\ntanımı şu basit gerçeğe dayanır:",
  "uk": "Визначення розмірності\nГаусдорфа–Безиковича випливає\nіз простого факту:",
  "vi": "Định nghĩa chiều Hausdorff Besicovich\nbắt nguồn từ thực tế đơn giản:",
  "zh": "Hausdorff Besicovich 维数的定义\n源于一个简单的事实：",
  "zh-TW": "豪斯多夫-貝西科維奇維度的定義\n源自以下這個簡單的事實：",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "A line that is zoomed so that it doubles\nin length is twice as long as it was.",
  "cs": "Velikost dvojnásobně zvětšené úsečky\nse zvětší dvakrát",
  "de": "eine Linie die so gezoomt wird,\ndass sich ihre Länge verdoppelt,\ndanach zwei Mal so lang ist,\nwie sie vorher war.",
  "es": "El lado de una línea ampliada dos \nveces (zoom) crece también a lo más dos\nveces.",
  "fr": "La taille (longueur) d'un segment\nzoomé dans le rapport 2 croît aussi\ndans le rapport 2.",
  "hu": "Minden kétszeresére nagyított\nszakasz kétszer hosszabb az eredetinél.",
  "it": "Un segmento ingrandito due volte risulta\nlungo il doppio della misura iniziale.",
  "pt": "Uma linha quando ampliada dobra\nseu comprimento original em duas vezes.",
  "ro": "O linie pe care o marim astfel incat\nisi dubleaza lungimea, este de doua ori\nmai lunga decat era.",
  "ru": "Линия, увеличенная вдвое,\nимеет вдвое большую длину.",
  "ar": "الخط الذي يُكبَّر ليتضاعف طوله\nيصبح أطول بمرتين مما كان عليه.",
  "bn": "একটি রেখাকে জুম করে দৈর্ঘ্য দ্বিগুণ করলে\nতা আগের চেয়ে দুই গুণ লম্বা হয়।",
  "he": "קו שמגדילים פי שניים\nנעשה ארוך פי שניים משהיה.",
  "hi": "यदि एक रेखा को ज़ूम करके दोगुना किया\nजाए तो उसकी लंबाई दोगुनी हो जाती है।",
  "hy": "Գիծը, որը մեծացվում է երկու անգամ,\nդառնում է երկու անգամ ավելի երկար։",
  "id": "Sebuah garis yang diperbesar hingga\npanjangnya berlipat ganda menjadi dua\nkali lebih panjang dari semula.",
  "is": "Lína sem er þysjuð þannig að hún\ntvöfaldist að lengd er tvöfalt\nlengri en áður.",
  "ja": "長さが2倍になるように拡大した線は、\n元の2倍の長さになります。",
  "ko": "길이가 두 배가 되도록 확대한 선은\n원래보다 두 배 깁니다.",
  "nl": "Een lijn die 2x wordt ingezoomd,\ntwee keer zo lang wordt als eerst.",
  "pl": "odcinek powiększony tak, by podwoił\ndługość, jest dwa razy dłuższy.",
  "sk": "Úsečka zväčšená na dvojnásobnú\ndĺžku je dvakrát dlhšia než predtým.",
  "sr": "Дуж увећана тако да јој се дужина\nудвостручи двапут дужа него пре.",
  "sv": "En linje som zoomas så att den\nfördubblas i längd blir dubbelt\nså lång som den var.",
  "tr": "Uzunluğu iki katına çıkacak şekilde\nyakınlaştırılan bir çizgi eskisinin\niki katı uzunluğundadır.",
  "uk": "відрізок, збільшений удвічі,\nмає довжину вдвічі більшу.",
  "vi": "Một đoạn thẳng phóng to gấp đôi\nchiều dài sẽ dài gấp hai lần cũ.",
  "zh": "一条线段如果放大两倍，\n其长度就变成原来的 2 倍。",
  "zh-TW": "把一條線放大到長度變成兩倍，\n它的總大小就是原來的兩倍。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
overlay.clearLines();
const _ln5 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.5, x2: 0.6, y2: 0.5, color: "#ff7070" });
const _ln6 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.49, x2: 0.4, y2: 0.51, color: "#ff7070" });
const _ln7 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.49, x2: 0.6, y2: 0.51, color: "#ff7070" });
await overlay.textSleep();
await Promise.all([
  _ln5.morphTo({ mode: "scaled", x1: 0.3, y1: 0.5, x2: 0.7, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln6.morphTo({ mode: "scaled", x1: 0.3, y1: 0.49, x2: 0.3, y2: 0.51 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln7.morphTo({ mode: "scaled", x1: 0.7, y1: 0.49, x2: 0.7, y2: 0.51 }, { duration: 1.000, easing: ease.smoothInOut }),
]);
const _ln8 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.49, x2: 0.5, y2: 0.49, color: "#f5f7fc" });
await _ln8.morphTo({ mode: "scaled", x1: 0.5, y1: 0.49, x2: 0.5, y2: 0.51 }, { duration: 0.500, easing: ease.smoothInOut });
await sleep(1.000);
overlay.setSubtitle({
  "en": "On the other hand, the size\nof a square that is similarly zoomed\ngrows by four times.",
  "cs": "Velikost zvětšeného čtverce\nale čtyřikrát",
  "de": "Andererseits wächst die Ausdehnung\neines Quadrates, das in gleicher Weise\ngezoomt wird, um den Faktor vier.",
  "es": "Por otro lado, el tamaño de un \ncuadrado crece cuatro veces como mucho",
  "fr": "Par ailleurs, la taille (surface)\nd'un carré zoomé dans le rapport 2\ncroît d'un facteur 4.",
  "hu": "Viszont egy kétszeresére\nnagyított négyzet területe\nnégyszerese az eredeti méretnek.",
  "it": "Per contro, la dimensione di un\nquadrato ingrandito allo stesso modo\naumenta di quattro volte.",
  "pt": "Por outro lado, o tamanho\nde um quadrado quando ampliado\naumenta em quatro vezes.",
  "ro": "Pe de alta parte, daca marim un patrat\nin mod similar, dimensiunea acestuia\ncreste de patru ori.",
  "ru": "С другой стороны, размер квадрата\nс аналогичным увеличением\nувеличивается в четыре раза.",
  "ar": "من ناحية أخرى، فإن حجم المربع\nالذي يُكبَّر بالمثل\nيزداد بمقدار أربع مرات.",
  "bn": "অন্যদিকে, একইভাবে জুম করা\nএকটি বর্গের আকার বাড়ে\nচার গুণ।",
  "he": "לעומת זאת, גודלו של ריבוע\nשמגדילים באופן דומה\nגדל פי ארבעה.",
  "hi": "दूसरी ओर, उसी तरह ज़ूम करने पर\nएक वर्ग का आकार चार गुना\nबढ़ जाता है।",
  "hy": "Իսկ նույն կերպ մեծացված քառակուսու\nմակերեսը մեծանում է չորս անգամ։",
  "id": "Sebaliknya, luas persegi yang diperbesar\ndengan cara sama bertambah menjadi\nempat kali lipat.",
  "is": "Á hinn bóginn stækkar ferningur\nsem er þysjaður á sama hátt\nfjórfalt.",
  "ja": "一方、同じように拡大した正方形の\n大きさ（面積）は4倍になります。",
  "ko": "반면, 같은 비율로 확대한 정사각형의\n크기(넓이)는 네 배가 됩니다.",
  "nl": "De grootte van een vierkant dat net zo\nwordt ingezoomd, groeit daarentegen\nmet een factor vier.",
  "pl": "Natomiast rozmiar kwadratu po takim\nsamym powiększeniu rośnie czterokrotnie.",
  "sk": "Na druhej strane štvorec zväčšený\nrovnako narastie na štvornásobnú\nveľkosť.",
  "sr": "С друге стране, величина квадрата\nкоји се исто тако увећа расте\nчетири пута.",
  "sv": "Å andra sidan växer storleken på\nen kvadrat som zoomas likadant\ntill det fyrdubbla.",
  "tr": "Öte yandan, benzer şekilde\nyakınlaştırılan bir karenin büyüklüğü\ndört katına çıkar.",
  "uk": "Натомість розмір квадрата після\nтакого ж збільшення зростає вчетверо.",
  "vi": "Ngược lại, diện tích hình vuông\nphóng to tương tự sẽ tăng gấp bốn lần.",
  "zh": "另一方面，正方形以同样比例放大，\n面积会变成原来的 4 倍。",
  "zh-TW": "另一方面，如果把一個正方形\n做同樣比例的放大，\n它的面積會變成原來的四倍。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
overlay.clearLines();
const _ln9 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.4, x2: 0.6, y2: 0.4, color: "#ff7070" });
const _ln10 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.6, x2: 0.6, y2: 0.6, color: "#ff7070" });
const _ln11 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.4, x2: 0.4, y2: 0.6, color: "#ff7070" });
const _ln12 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.4, x2: 0.6, y2: 0.6, color: "#ff7070" });
await overlay.textSleep();
await Promise.all([
  _ln9.morphTo({ mode: "scaled", x1: 0.3, y1: 0.3, x2: 0.7, y2: 0.3 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln10.morphTo({ mode: "scaled", x1: 0.3, y1: 0.7, x2: 0.7, y2: 0.7 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln11.morphTo({ mode: "scaled", x1: 0.3, y1: 0.3, x2: 0.3, y2: 0.7 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln12.morphTo({ mode: "scaled", x1: 0.7, y1: 0.3, x2: 0.7, y2: 0.7 }, { duration: 1.000, easing: ease.smoothInOut }),
]);
const _ln13 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.5, x2: 0.3, y2: 0.5, color: "#f5f7fc" });
const _ln14 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.3, x2: 0.5, y2: 0.3, color: "#f5f7fc" });
await Promise.all([
  _ln13.morphTo({ mode: "scaled", x1: 0.3, y1: 0.5, x2: 0.7, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln14.morphTo({ mode: "scaled", x1: 0.5, y1: 0.3, x2: 0.5, y2: 0.7 }, { duration: 1.000, easing: ease.smoothInOut }),
]);
overlay.setSubtitle({
  "en": "Similar rules work in higher\ndimensions too.",
  "cs": "Podobně se chovají i vyšší dimenze",
  "de": "Ähnliche Regeln funktionieren auch\nfür Objekte, die sich in mehrere\nDimensionen ausdehnen.",
  "es": "Reglas similares funcionan para \nmayores dimensiones también.",
  "fr": "Une règle identique s'applique\nen toute dimension.",
  "hu": "Több dimenzióban is\nhasonló szabályok érvényesek.",
  "it": "Regole simili funzionano anche per\ndimensioni maggiori.",
  "pt": "Regras similares funcionam em \ndimensões maiores também.",
  "ro": "Reguli asemanatoare sunt valabile si in\ndimensiuni mai mari.",
  "ru": "Подобные правила работают\nи в более высоких размерностях.",
  "ar": "تعمل قواعد مماثلة في الأبعاد\nالأعلى أيضاً.",
  "bn": "উচ্চতর মাত্রাতেও একই ধরনের\nনিয়ম কাজ করে।",
  "he": "חוקים דומים פועלים גם\nבממדים גבוהים יותר.",
  "hi": "उच्च आयामों में भी ऐसे ही नियम\nलागू होते हैं।",
  "hy": "Նմանատիպ կանոններ գործում են նաև\nբարձր չափողականություններում։",
  "id": "Aturan serupa juga berlaku pada dimensi\nyang lebih tinggi.",
  "is": "Svipaðar reglur gilda einnig í\nhærri víddum.",
  "ja": "より高い次元でも\n同じような規則が成り立ちます。",
  "ko": "더 높은 차원에서도\n비슷한 규칙이 성립합니다.",
  "nl": "Soortgelijke regels gelden ook in\nhogere dimensies.",
  "pl": "Podobne reguły obowiązują także\nw wyższych wymiarach.",
  "sk": "Podobné pravidlá platia aj vo\nvyšších dimenziách.",
  "sr": "Слична правила важе и у вишим\nдимензијама.",
  "sv": "Liknande regler gäller även\ni högre dimensioner.",
  "tr": "Benzer kurallar daha yüksek\nboyutlarda da geçerlidir.",
  "uk": "Подібні правила діють і у вищих\nвимірах.",
  "vi": "Quy luật tương tự cũng đúng\ntrong các chiều cao hơn.",
  "zh": "类似的规律在高维空间中\n同样成立。",
  "zh-TW": "類似的規則也適用於\n更高的維度。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
const _ln15 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.3, x2: 0.3, y2: 0.3, color: "#ff7070" });
const _ln16 = overlay.addLine({ mode: "scaled", x1: 0.7, y1: 0.3, x2: 0.7, y2: 0.3, color: "#ff7070" });
const _ln17 = overlay.addLine({ mode: "scaled", x1: 0.7, y1: 0.7, x2: 0.7, y2: 0.7, color: "#ff7070" });
const _ln18 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.3, x2: 0.7, y2: 0.3, color: "#ff7070" });
const _ln19 = overlay.addLine({ mode: "scaled", x1: 0.7, y1: 0.3, x2: 0.7, y2: 0.7, color: "#ff7070" });
await Promise.all([
  _ln15.morphTo({ mode: "scaled", x1: 0.3, y1: 0.3, x2: 0.4, y2: 0.2 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln16.morphTo({ mode: "scaled", x1: 0.7, y1: 0.3, x2: 0.8, y2: 0.2 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln17.morphTo({ mode: "scaled", x1: 0.7, y1: 0.7, x2: 0.8, y2: 0.6 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln18.morphTo({ mode: "scaled", x1: 0.4, y1: 0.2, x2: 0.8, y2: 0.2 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln19.morphTo({ mode: "scaled", x1: 0.8, y1: 0.2, x2: 0.8, y2: 0.6 }, { duration: 1.000, easing: ease.smoothInOut }),
]);
const _ln20 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.3, x2: 0.5, y2: 0.3, color: "#f5f7fc" });
const _ln21 = overlay.addLine({ mode: "scaled", x1: 0.7, y1: 0.5, x2: 0.7, y2: 0.5, color: "#f5f7fc" });
const _ln22 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.25, x2: 0.35, y2: 0.25, color: "#f5f7fc" });
const _ln23 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.25, x2: 0.75, y2: 0.25, color: "#f5f7fc" });
await Promise.all([
  _ln20.morphTo({ mode: "scaled", x1: 0.5, y1: 0.3, x2: 0.6, y2: 0.2 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln21.morphTo({ mode: "scaled", x1: 0.7, y1: 0.5, x2: 0.8, y2: 0.4 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln22.morphTo({ mode: "scaled", x1: 0.35, y1: 0.25, x2: 0.75, y2: 0.25 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln23.morphTo({ mode: "scaled", x1: 0.75, y1: 0.25, x2: 0.75, y2: 0.65 }, { duration: 1.000, easing: ease.smoothInOut }),
]);
overlay.setSubtitle({
  "en": "To calculate dimensions from\nthis fact, you can use the\nfollowing equation:",
  "cs": "K výpočtu dimenze z této hodnoty\nlze použít následující vzorec:",
  "de": "Um Dimensionen mit Hilfe dieser\nTatsache zu berechnen, kann folgende\nGleichung benutzt werden:",
  "es": "Para calcular las dimensiones para\neste hecho, debes usar la siguiente \necuación:",
  "fr": "Pour calculer le nombre de \ndimensions à partir de ce fait, on\npeut utiliser l'équation suivante:",
  "hu": "A dimenziószám kiszámítására\náltalában a következő\nképlet alkalmazható:",
  "it": "Per calcolare le dimensioni che\nsi ottengono da tutto ciò, si può\nutilizzare la seguente equazione:",
  "pt": "Para calcular dimensões \ndesse fato, você pode utilizar a \nseguinte equação:",
  "ro": "Plecand de la acest fapt, pentru a\ncalcula dimensiuni se poate folosi\nurmatoarea ecuatie:",
  "ru": "Чтобы рассчитать размерности по\nэтому факту, вы можете использовать\nследующее уравнение:",
  "ar": "لحساب الأبعاد من هذه الحقيقة،\nيمكنك استخدام المعادلة التالية:",
  "bn": "এই তথ্য থেকে মাত্রা হিসাব করতে\nআপনি নিচের সমীকরণটি ব্যবহার\nকরতে পারেন:",
  "he": "כדי לחשב ממדים מעובדה זו,\nאפשר להשתמש במשוואה\nהבאה:",
  "hi": "इस तथ्य से आयाम की गणना के लिए\nआप नीचे दिए गए समीकरण का\nउपयोग कर सकते हैं:",
  "hy": "Այս փաստից չափողականությունը\nհաշվելու համար կարող եք օգտագործել\nհետևյալ հավասարումը.",
  "id": "Untuk menghitung dimensi dari fakta ini,\nAnda dapat memakai persamaan berikut:",
  "is": "Til að reikna út víddir út frá\nþessari staðreynd má nota\neftirfarandi jöfnu:",
  "ja": "この事実から次元を計算するには、\n次の式を使います。",
  "ko": "이 사실로부터 차원을 계산하려면\n다음 식을 사용하면 됩니다:",
  "nl": "Om de dimensie hieruit te berekenen,\nkun je deze vergelijking gebruiken:",
  "pl": "Aby obliczyć wymiar z tego faktu,\nmożna użyć następującego wzoru:",
  "sk": "Na výpočet dimenzií z tohto faktu\nmôžete použiť nasledujúcu rovnicu:",
  "sr": "За израчунавање димензија из ове\nчињенице користи се једначина:",
  "sv": "För att räkna ut dimensioner utifrån\ndetta faktum kan man använda\nföljande ekvation:",
  "tr": "Bu gerçekten yola çıkarak boyut\nhesaplamak için şu denklemi\nkullanabilirsiniz:",
  "uk": "Щоб обчислити розмірність за цим\nфактом, можна скористатися формулою:",
  "vi": "Để tính số chiều từ thực tế này,\nbạn có thể dùng công thức sau:",
  "zh": "要根据这个事实计算维数，\n可以使用下面的公式：",
  "zh-TW": "要根據這個事實來計算維度，\n可以使用以下公式：",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "dimension = log s / log z\nwhere z is the zoom change and\ns is the size change",
  "cs": "dimenze = log s / log z\nkde z je změna zvětšení a\ns je změna velikosti objektu",
  "de": "Dimension = log s / log z,\nwobei z dem Zoomfaktor\nund s der Ausdehnung entspricht",
  "es": "dimensión = log s / log z\ndonde 'z' es el cambio de zoom y 's'\nes el cambio del tamaño",
  "fr": "dimension = log s / log z\noù z est le rapport d'homothétie du\nzoom et s le rapport des tailles.",
  "hu": "dimenzió = log m / log n,\nahol n a nagyítás mértéke és\nm a méret változása.",
  "it": "dimensione = log s / log z\ndove z è l'ingrandimento e\ns è la variazione di misura",
  "pt": "dimensão = log s / log z\nonde z é a troca de zoom e\ns é a troca de tamanho",
  "ro": "dimensiune = log s / log z\nunde z este schimbarea de marire si\ns este schimbarea dimensiunii",
  "ru": "размерность = log s / log z\nгде z - изменение масштаба,\nа s - изменение размера",
  "ar": "البُعد = log s / log z\nحيث z هو مقدار التكبير\nو s هو مقدار تغيّر الحجم.",
  "bn": "মাত্রা = log s / log z\nযেখানে z হলো জুমের পরিবর্তন এবং\ns হলো আকারের পরিবর্তন",
  "he": "dimension = log s / log z\nכאשר z הוא שינוי הזום ו-\ns הוא השינוי בגודל",
  "hi": "dimension = log s / log z\nजहाँ z ज़ूम परिवर्तन है और\ns आकार में परिवर्तन है",
  "hy": "չափողականություն = log s / log z,\nորտեղ z-ը մեծացման փոփոխությունն է,\nիսկ s-ը՝ չափի փոփոխությունը",
  "id": "dimensi = log s / log z\ndengan z adalah faktor pembesaran dan\ns adalah faktor perubahan ukuran",
  "is": "vídd = log s / log z\nþar sem z er þysjunarbreytingin og\ns er stærðarbreytingin.",
  "ja": "次元 = log s / log z\n（zは拡大率、sは大きさの倍率）",
  "ko": "차원 = log s / log z\n(z는 확대 배율, s는 크기 변화율)",
  "nl": "dimensie = log s / log z\nwaarbij z de zoomfactor is en\ns de factor waarmee de grootte groeit",
  "pl": "wymiar = log s / log z\ngdzie z to zmiana powiększenia,\na s to zmiana rozmiaru.",
  "sk": "dimenzia = log s / log z\nkde z je zmena priblíženia a\ns je zmena veľkosti",
  "sr": "димензија = log s / log z\nгде је z промена зума, а\ns промена величине",
  "sv": "dimension = log s / log z\ndär z är zoomförändringen och\ns är storleksförändringen.",
  "tr": "boyut = log s / log z\nburada z yakınlaştırma değişimi,\ns ise büyüklük değişimidir",
  "uk": "розмірність = log s / log z\nде z — зміна масштабу,\nа s — зміна розміру.",
  "vi": "số chiều = log s / log z\ntrong đó z là hệ số phóng to và\ns là hệ số thay đổi kích thước",
  "zh": "维数 = log s / log z\n其中 z 是放大倍数，\ns 是尺寸变化倍数",
  "zh-TW": "維度 = log s / log z\n其中 z 為放大倍率變化，\ns 為大小變化。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
overlay.clearLines();
await overlay.textSleep();
overlay.setSubtitle({
  "en": "dimension = log s / log z\nwhere z is the zoom change and\ns is the size change",
  "cs": "dimenze = log s / log z\nkde z je změna zvětšení a\ns je změna velikosti objektu",
  "de": "Dimension = log s / log z,\nwobei z dem Zoomfaktor\nund s der Ausdehnung entspricht",
  "es": "dimensión = log s / log z\ndonde 'z' es el cambio de zoom y 's'\nes el cambio del tamaño",
  "fr": "dimension = log s / log z\noù z est le rapport d'homothétie du\nzoom et s le rapport des tailles.",
  "hu": "dimenzió = log m / log n,\nahol n a nagyítás mértéke és\nm a méret változása.",
  "it": "dimensione = log s / log z\ndove z è l'ingrandimento e\ns è la variazione di misura",
  "pt": "dimensão = log s / log z\nonde z é a troca de zoom e\ns é a troca de tamanho",
  "ro": "dimensiune = log s / log z\nunde z este schimbarea de marire si\ns este schimbarea dimensiunii",
  "ru": "размерность = log s / log z\nгде z - изменение масштаба,\nа s - изменение размера",
  "ar": "البُعد = log s / log z\nحيث z هو مقدار التكبير\nو s هو مقدار تغيّر الحجم.",
  "bn": "মাত্রা = log s / log z\nযেখানে z হলো জুমের পরিবর্তন এবং\ns হলো আকারের পরিবর্তন",
  "he": "dimension = log s / log z\nכאשר z הוא שינוי הזום ו-\ns הוא השינוי בגודל",
  "hi": "dimension = log s / log z\nजहाँ z ज़ूम परिवर्तन है और\ns आकार में परिवर्तन है",
  "hy": "չափողականություն = log s / log z,\nորտեղ z-ը մեծացման փոփոխությունն է,\nիսկ s-ը՝ չափի փոփոխությունը",
  "id": "dimensi = log s / log z\ndengan z adalah faktor pembesaran dan\ns adalah faktor perubahan ukuran",
  "is": "vídd = log s / log z\nþar sem z er þysjunarbreytingin og\ns er stærðarbreytingin.",
  "ja": "次元 = log s / log z\n（zは拡大率、sは大きさの倍率）",
  "ko": "차원 = log s / log z\n(z는 확대 배율, s는 크기 변화율)",
  "nl": "dimensie = log s / log z\nwaarbij z de zoomfactor is en\ns de factor waarmee de grootte groeit",
  "pl": "wymiar = log s / log z\ngdzie z to zmiana powiększenia,\na s to zmiana rozmiaru.",
  "sk": "dimenzia = log s / log z\nkde z je zmena priblíženia a\ns je zmena veľkosti",
  "sr": "димензија = log s / log z\nгде је z промена зума, а\ns промена величине",
  "sv": "dimension = log s / log z\ndär z är zoomförändringen och\ns är storleksförändringen.",
  "tr": "boyut = log s / log z\nburada z yakınlaştırma değişimi,\ns ise büyüklük değişimidir",
  "uk": "розмірність = log s / log z\nде z — зміна масштабу,\nа s — зміна розміру.",
  "vi": "số chiều = log s / log z\ntrong đó z là hệ số phóng to và\ns là hệ số thay đổi kích thước",
  "zh": "维数 = log s / log z\n其中 z 是放大倍数，\ns 是尺寸变化倍数",
  "zh-TW": "維度 = log s / log z\n其中 z 為放大倍率變化，\ns 為大小變化。",
}, { pos: "top", align: "center", color: "#f5f7fc" });
overlay.setSubtitle({
  "en": "for a line with zoom 2,\nthe size change is also 2.\nlog 2 / log 2 = 1",
  "cs": "Pro úsečku a zvětšení 2\nje změna velikosti také 2.\nlog 2 / log 2 = 1",
  "de": "Wird eine Linie um den Faktor 2\ngezoomt, ändert auch die Ausdehnung\num den Faktor 2.\nlog 2 / log 2 = 1",
  "es": "para una línea con zoom 2,\nel tamaño del cambio también es 2.\nlog 2 / log 2 = 1",
  "fr": "Pour un segment zoomé dans le,\nrapport 2, le changement de taille \nest aussi dans le rapport 2.\nlog 2 / log 2 = 1",
  "hu": "Példa: a vonal esetében\na nagyítás 2-szeres,\na méretváltozás is 2-szeres:\nlog 2 / log 2 = 1.",
  "it": "per un segmento con ingrandimento 2,\nla variazione di misura è anch'essa 2.\nlog 2 / log 2 = 1",
  "pt": "para uma linha com zoom 2,\na troca de tamanho também é 2.\nlog 2 / log 2 = 1",
  "ro": "pentru o linie pe care o marim de 2 ori,\nschimbarea dimensiunii este tot 2\n(dimensiunea se dubleaza).\nlog 2 / log 2 = 1",
  "ru": "для линии с увеличением 2,\nизменение размера также 2.\nlog 2 / log 2 = 1",
  "ar": "لخط بتكبير قدره 2،\nتغيّر الحجم هو 2 أيضاً.\nlog 2 / log 2 = 1",
  "bn": "জুম 2 হলে একটি রেখার\nআকারের পরিবর্তনও 2।\nlog 2 / log 2 = 1",
  "he": "עבור קו עם זום 2,\nשינוי הגודל הוא גם 2.\nlog 2 / log 2 = 1",
  "hi": "ज़ूम 2 वाली रेखा के लिए\nआकार परिवर्तन भी 2 है।\nlog 2 / log 2 = 1",
  "hy": "2 անգամ մեծացված գծի համար\nչափի փոփոխությունը նույնպես 2 է.\nlog 2 / log 2 = 1",
  "id": "untuk garis dengan zoom 2,\nperubahan ukurannya juga 2.\nlog 2 / log 2 = 1",
  "is": "Fyrir línu með þysjun 2 er\nstærðarbreytingin einnig 2.\nlog 2 / log 2 = 1",
  "ja": "線の場合、拡大率2で\n大きさも2倍になるので、\nlog 2 / log 2 = 1",
  "ko": "확대 배율이 2인 선은\n크기 변화율도 2입니다.\nlog 2 / log 2 = 1",
  "nl": "voor een lijn met zoom 2 is de\nschaalfactor ook 2.\nlog 2 / log 2 = 1",
  "pl": "Dla odcinka przy powiększeniu 2\nzmiana rozmiaru też wynosi 2.\nlog 2 / log 2 = 1",
  "sk": "pre úsečku s priblížením 2\nje zmena veľkosti tiež 2.\nlog 2 / log 2 = 1",
  "sr": "за дуж са зумом 2,\nпромена величине је такође 2.\nlog 2 / log 2 = 1",
  "sv": "För en linje med zoom 2 är\nstorleksförändringen också 2.\nlog 2 / log 2 = 1",
  "tr": "yakınlaştırması 2 olan bir çizgide\nbüyüklük değişimi de 2'dir.\nlog 2 / log 2 = 1",
  "uk": "Для відрізка зі збільшенням 2\nзміна розміру теж 2.\nlog 2 / log 2 = 1",
  "vi": "với đoạn thẳng phóng to 2 lần,\nkích thước cũng tăng 2 lần.\nlog 2 / log 2 = 1",
  "zh": "对于线段，放大 2 倍时\n尺寸也变为 2 倍。\nlog 2 / log 2 = 1",
  "zh-TW": "對於放大 2 倍的線段，\n大小變化也是 2。\nlog 2 / log 2 = 1",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
overlay.clearLines();
const _ln24 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.5, x2: 0.6, y2: 0.5, color: "#ff7070" });
const _ln25 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.49, x2: 0.4, y2: 0.51, color: "#ff7070" });
const _ln26 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.49, x2: 0.6, y2: 0.51, color: "#ff7070" });
await overlay.textSleep();
await Promise.all([
  _ln24.morphTo({ mode: "scaled", x1: 0.3, y1: 0.5, x2: 0.7, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln25.morphTo({ mode: "scaled", x1: 0.3, y1: 0.49, x2: 0.3, y2: 0.51 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln26.morphTo({ mode: "scaled", x1: 0.7, y1: 0.49, x2: 0.7, y2: 0.51 }, { duration: 1.000, easing: ease.smoothInOut }),
]);
const _ln27 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.49, x2: 0.5, y2: 0.49, color: "#f5f7fc" });
await _ln27.morphTo({ mode: "scaled", x1: 0.5, y1: 0.49, x2: 0.5, y2: 0.51 }, { duration: 0.500, easing: ease.smoothInOut });
await sleep(1.000);
overlay.setSubtitle({
  "en": "for a square with zoom 2,\nthe size change is 4.\nlog 4 / log 2 = 2",
  "cs": "Pro čtverec a zvětšení 2\nje změna velikosti 4.\nlog 4 / log 2 = 2",
  "de": "Wird ein Quadrat um den Faktor 2\ngezoomt, ändert die Ausdehnung um den\nFaktor 4.\nlog 4 / log 2 = 2",
  "es": "para un cuadrado con zoom 2,\nel tamaño del cambio es 4.\nlog 4 / log 2 = 2",
  "fr": "Pour un carré zoomé dans le rapport\n2, le rapport des tailles est 4.\nlog 4 / log 2 = 2",
  "hu": "Négyzet esetében a nagyítás 2-szeres,\na méret változása 4-szeres:\nlog 4 / log 2 = 2.",
  "it": "per un quadrato con ingrandimento 2,\nla variazione di misura risulta 4.\nlog 4 / log 2 = 2",
  "pt": "para um quadrado com zoom 2,\na troca de tamanho é 4.\nlog 4 / log 2 = 2",
  "ro": "pentru un patrat pe care il marim de 2 ori,\nschimbarea dimensiunii este 4\n(dimensiunea creste de 4 ori).\nlog 4 / log 2 = 2",
  "ru": "для квадрата с увеличением 2,\nизменение размера 4.\nlog 4 / log 2 = 2",
  "ar": "لمربع بتكبير قدره 2،\nتغيّر الحجم هو 4.\nlog 4 / log 2 = 2",
  "bn": "জুম 2 হলে একটি বর্গের\nআকারের পরিবর্তন 4।\nlog 4 / log 2 = 2",
  "he": "עבור ריבוע עם זום 2,\nשינוי הגודל הוא 4.\nlog 4 / log 2 = 2",
  "hi": "ज़ूम 2 वाले वर्ग के लिए\nआकार परिवर्तन 4 है।\nlog 4 / log 2 = 2",
  "hy": "2 անգամ մեծացված քառակուսու համար\nչափի փոփոխությունը 4 է.\nlog 4 / log 2 = 2",
  "id": "untuk persegi dengan zoom 2,\nperubahan ukurannya adalah 4.\nlog 4 / log 2 = 2",
  "is": "Fyrir ferning með þysjun 2 er\nstærðarbreytingin 4.\nlog 4 / log 2 = 2",
  "ja": "正方形の場合、拡大率2で\n大きさは4倍になるので、\nlog 4 / log 2 = 2",
  "ko": "확대 배율이 2인 정사각형은\n크기 변화율이 4입니다.\nlog 4 / log 2 = 2",
  "nl": "voor een vierkant met zoom 2 is de\nschaalfactor 4.\nlog 4 / log 2 = 2",
  "pl": "Dla kwadratu przy powiększeniu 2\nzmiana rozmiaru wynosi 4.\nlog 4 / log 2 = 2",
  "sk": "pre štvorec s priblížením 2\nje zmena veľkosti 4.\nlog 4 / log 2 = 2",
  "sr": "за квадрат са зумом 2,\nпромена величине је 4.\nlog 4 / log 2 = 2",
  "sv": "För en kvadrat med zoom 2 är\nstorleksförändringen 4.\nlog 4 / log 2 = 2",
  "tr": "yakınlaştırması 2 olan bir karede\nbüyüklük değişimi 4'tür.\nlog 4 / log 2 = 2",
  "uk": "Для квадрата зі збільшенням 2\nзміна розміру становить 4.\nlog 4 / log 2 = 2",
  "vi": "với hình vuông phóng to 2 lần,\nkích thước tăng 4 lần.\nlog 4 / log 2 = 2",
  "zh": "对于正方形，放大 2 倍时\n尺寸变为 4 倍。\nlog 4 / log 2 = 2",
  "zh-TW": "對於邊長放大 2 倍的正方形，\n大小變化是 4。\nlog 4 / log 2 = 2",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
overlay.clearLines();
overlay.clearLines();
const _ln28 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.4, x2: 0.6, y2: 0.4, color: "#ff7070" });
const _ln29 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.6, x2: 0.6, y2: 0.6, color: "#ff7070" });
const _ln30 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.4, x2: 0.4, y2: 0.6, color: "#ff7070" });
const _ln31 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.4, x2: 0.6, y2: 0.6, color: "#ff7070" });
await overlay.textSleep();
await Promise.all([
  _ln28.morphTo({ mode: "scaled", x1: 0.3, y1: 0.3, x2: 0.7, y2: 0.3 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln29.morphTo({ mode: "scaled", x1: 0.3, y1: 0.7, x2: 0.7, y2: 0.7 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln30.morphTo({ mode: "scaled", x1: 0.3, y1: 0.3, x2: 0.3, y2: 0.7 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln31.morphTo({ mode: "scaled", x1: 0.7, y1: 0.3, x2: 0.7, y2: 0.7 }, { duration: 1.000, easing: ease.smoothInOut }),
]);
const _ln32 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.5, x2: 0.3, y2: 0.5, color: "#f5f7fc" });
const _ln33 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.3, x2: 0.5, y2: 0.3, color: "#f5f7fc" });
await Promise.all([
  _ln32.morphTo({ mode: "scaled", x1: 0.3, y1: 0.5, x2: 0.7, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln33.morphTo({ mode: "scaled", x1: 0.5, y1: 0.3, x2: 0.5, y2: 0.7 }, { duration: 1.000, easing: ease.smoothInOut }),
]);
overlay.setSubtitle("", { pos: "bottom", align: "center", color: "#f5f7fc" });
await sleep(1.000);
overlay.setSubtitle({
  "en": "So this definition gives\nthe same results for normal shapes",
  "cs": "Hausdorff Besicovichova dimenze\nje tedy u mnoha objektů stejná jako\ntopologická dimenze",
  "de": "Diese Definition führt zu den\nerwarteten Resultaten für normale\nFormen.",
  "es": "Así, esta definición da los mismos\nresultados para formas normales",
  "fr": "Ainsi, cette définition donne\nles mêmes résultats que la dimension\ntopologique pour des formes \"normales\".",
  "hu": "Látható, hogy tényleg a \"normális\"\ndimenziószámot kapjuk eredményül,\nha a szokásos alakzatokat vizsgáljuk.",
  "it": "Questa definizione dà poi gli stessi\nrisultati per le forme tradizionali.",
  "pt": "Então, essa definição apresenta\nresultados iguais para tamanhos normais",
  "ro": "Deci aceasta definitie da aceleasi\nrezultate pentru forme normale",
  "ru": "Так что это определение дает те же\nрезультаты для нормальных форм",
  "ar": "لذا يعطي هذا التعريف\nنفس النتائج للأشكال العادية.",
  "bn": "সুতরাং এই সংজ্ঞা সাধারণ আকারের জন্য\nএকই ফলাফল দেয়।",
  "he": "כך שהגדרה זו נותנת אותן\nתוצאות עבור צורות רגילות.",
  "hi": "इसलिए यह परिभाषा सामान्य आकृतियों\nके लिए वही परिणाम देती है।",
  "hy": "Այսպիսով, սովորական պատկերների\nհամար այս սահմանումը տալիս է\nնույն արդյունքը",
  "id": "Jadi definisi ini memberi hasil sama\nuntuk bentuk-bentuk normal.",
  "is": "Þessi skilgreining gefur því sömu\nniðurstöðu fyrir venjuleg form.",
  "ja": "つまりこの定義でも、通常の図形では\n同じ結果が得られます。",
  "ko": "따라서 이 정의는 일반 도형에서도\n똑같은 결과를 줍니다.",
  "nl": "Voor gewone vormen geeft deze definitie\ndus dezelfde resultaten.",
  "pl": "Ta definicja daje więc takie same\nwyniki dla zwykłych kształtów.",
  "sk": "Táto definícia teda dáva rovnaké\nvýsledky pre bežné útvary.",
  "sr": "Тако ова дефиниција даје исте\nрезултате за обичне облике.",
  "sv": "Så denna definition ger samma\nresultat för vanliga former.",
  "tr": "Yani bu tanım normal şekiller için\naynı sonuçları verir",
  "uk": "Тож це визначення дає такі самі\nрезультати для звичайних фігур.",
  "vi": "Vậy định nghĩa này cho cùng kết quả\nvới các hình dạng thông thường.",
  "zh": "因此这个定义对普通图形\n给出了相同的结果。",
  "zh-TW": "因此對於一般圖形，\n這個定義會得到相同的結果。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "Things will become more interesting\nwith fractals...",
  "cs": "Zajímavější jsou výsledky u fraktálů",
  "de": "Interessanter wird es bei Fraktalen.",
  "es": "Las cosas se tornan más interesantes\ncon los fractales...",
  "fr": "Les choses deviennent beaucoup plus\nintéressantes avec les fractales...",
  "hu": "A dolog igazán érdekessé\na fraktálok vizsgálata során válik...",
  "it": "Le cose diventeranno più interessanti\ncon i frattali...",
  "pt": "As coisas ficarão mais interessantes\ncom os fractais...",
  "ro": "Lucrurile devin mai interesante\nla fractali...",
  "ru": "Всё станет интереснее с фракталами...",
  "ar": "ستصبح الأمور أكثر تشويقاً\nمع الفركتلات...",
  "bn": "ফ্র্যাক্টালের ক্ষেত্রে বিষয়গুলো\nআরও আকর্ষণীয় হয়ে ওঠে...",
  "he": "העניינים נעשים מעניינים יותר\nבפרקטלים...",
  "hi": "फ्रैक्टल के साथ बातें और अधिक\nरोचक हो जाती हैं...",
  "hy": "Ֆրակտալների դեպքում ամեն ինչ\nավելի հետաքրքիր է դառնում...",
  "id": "Hal ini menjadi lebih menarik pada\nfraktal...",
  "is": "Hlutirnir verða áhugaverðari\nmeð fraktölum...",
  "ja": "フラクタルになると、\nもっと面白くなります…",
  "ko": "프랙탈에서는 상황이\n더욱 흥미로워집니다...",
  "nl": "Bij fractals wordt het pas echt\ninteressant...",
  "pl": "Przy fraktalach robi się jednak\nznacznie ciekawiej...",
  "sk": "Pri fraktáloch však začnú byť\nveci zaujímavejšie...",
  "sr": "Ствари постају занимљивије\nкод фрактала...",
  "sv": "Saker blir mer intressanta\nmed fraktaler...",
  "tr": "İşler fraktallarla daha ilginç\nhâle gelir...",
  "uk": "Але з фракталами все стає\nзначно цікавішим...",
  "vi": "Mọi thứ sẽ thú vị hơn\nvới phân hình...",
  "zh": "遇到分形时，事情就变得\n更加有趣了...",
  "zh-TW": "但碰上碎形時，\n事情就會變得有趣多了……",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "Consider a snowflake curve",
  "cs": "Vezměme například sněhovou vločku,",
  "de": "Sehen Sie sich die so genannte Koch'sche\nSchneeflockenkurve an,",
  "es": "Considera una curva de un copo de nieve",
  "fr": "Considérons le \"flocon de neige\"\nappelée aussi courbe de von Koch,",
  "hu": "Vegyük szemügyre a hópehely-görbét!",
  "it": "Consideriamo una curva a fiocco di neve,",
  "pt": "Considere uma curva de floco de neve",
  "ro": "Sa luam in considerare o curba a\nunui fulg de zapada",
  "ru": "Рассмотрим кривую снежинки",
  "ar": "لنتأمل منحنى ندفة الثلج",
  "bn": "একটি তুষারকণা বক্ররেখা বিবেচনা করুন",
  "he": "חשבו על עקומת פתית השלג,",
  "hi": "स्नोफ़्लेक वक्र पर विचार करें",
  "hy": "Դիտարկենք փաթիլի կորը,",
  "id": "Perhatikan kurva kepingan salju",
  "is": "Lítum á snjókornalínu",
  "ja": "雪片曲線を考えてみましょう。",
  "ko": "눈송이 곡선을 생각해 봅시다.",
  "nl": "Bekijk een sneeuwvlokkromme,",
  "pl": "Rozważmy krzywą płatka śniegu,",
  "sk": "Uvažujme krivku snehovej vločky,",
  "sr": "Посматрајмо криву пахуљице",
  "sv": "Betrakta en snöflingekurva",
  "tr": "Bir kar tanesi eğrisini düşünün;",
  "uk": "Розглянемо криву сніжинки,",
  "vi": "Hãy xét đường cong bông tuyết,",
  "zh": "考虑一条雪花曲线，",
  "zh-TW": "請考慮一條雪花曲線，",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
overlay.clearLines();
const _ln34 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.061, y2: 0.5, color: "#ff7070" });
const _ln35 = overlay.addLine({ mode: "scaled", x1: 0.061, y1: 0.5, x2: 0.067, y2: 0.5, color: "#ff7070" });
const _ln36 = overlay.addLine({ mode: "scaled", x1: 0.067, y1: 0.5, x2: 0.072, y2: 0.5, color: "#ff7070" });
const _ln37 = overlay.addLine({ mode: "scaled", x1: 0.072, y1: 0.5, x2: 0.083, y2: 0.5, color: "#ff7070" });
const _ln38 = overlay.addLine({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.089, y2: 0.49, color: "#ff7070" });
const _ln39 = overlay.addLine({ mode: "scaled", x1: 0.089, y1: 0.49, x2: 0.092, y2: 0.486, color: "#ff7070" });
const _ln40 = overlay.addLine({ mode: "scaled", x1: 0.092, y1: 0.486, x2: 0.094, y2: 0.481, color: "#ff7070" });
const _ln41 = overlay.addLine({ mode: "scaled", x1: 0.094, y1: 0.481, x2: 0.1, y2: 0.471, color: "#ff7070" });
const _ln42 = overlay.addLine({ mode: "scaled", x1: 0.1, y1: 0.471, x2: 0.106, y2: 0.481, color: "#ff7070" });
const _ln43 = overlay.addLine({ mode: "scaled", x1: 0.106, y1: 0.481, x2: 0.108, y2: 0.486, color: "#ff7070" });
const _ln44 = overlay.addLine({ mode: "scaled", x1: 0.108, y1: 0.486, x2: 0.111, y2: 0.49, color: "#ff7070" });
const _ln45 = overlay.addLine({ mode: "scaled", x1: 0.111, y1: 0.49, x2: 0.117, y2: 0.5, color: "#ff7070" });
const _ln46 = overlay.addLine({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.128, y2: 0.5, color: "#ff7070" });
const _ln47 = overlay.addLine({ mode: "scaled", x1: 0.128, y1: 0.5, x2: 0.133, y2: 0.5, color: "#ff7070" });
const _ln48 = overlay.addLine({ mode: "scaled", x1: 0.133, y1: 0.5, x2: 0.139, y2: 0.5, color: "#ff7070" });
const _ln49 = overlay.addLine({ mode: "scaled", x1: 0.139, y1: 0.5, x2: 0.15, y2: 0.5, color: "#ff7070" });
const _ln50 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.156, y2: 0.49, color: "#ff7070" });
const _ln51 = overlay.addLine({ mode: "scaled", x1: 0.156, y1: 0.49, x2: 0.158, y2: 0.486, color: "#ff7070" });
const _ln52 = overlay.addLine({ mode: "scaled", x1: 0.158, y1: 0.486, x2: 0.161, y2: 0.481, color: "#ff7070" });
const _ln53 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.481, x2: 0.167, y2: 0.471, color: "#ff7070" });
const _ln54 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.161, y2: 0.462, color: "#ff7070" });
const _ln55 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.462, x2: 0.158, y2: 0.457, color: "#ff7070" });
const _ln56 = overlay.addLine({ mode: "scaled", x1: 0.158, y1: 0.457, x2: 0.156, y2: 0.452, color: "#ff7070" });
const _ln57 = overlay.addLine({ mode: "scaled", x1: 0.156, y1: 0.452, x2: 0.15, y2: 0.442, color: "#ff7070" });
const _ln58 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.442, x2: 0.161, y2: 0.442, color: "#ff7070" });
const _ln59 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.442, x2: 0.167, y2: 0.442, color: "#ff7070" });
const _ln60 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.442, x2: 0.172, y2: 0.442, color: "#ff7070" });
const _ln61 = overlay.addLine({ mode: "scaled", x1: 0.172, y1: 0.442, x2: 0.183, y2: 0.442, color: "#ff7070" });
const _ln62 = overlay.addLine({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.189, y2: 0.433, color: "#ff7070" });
const _ln63 = overlay.addLine({ mode: "scaled", x1: 0.189, y1: 0.433, x2: 0.192, y2: 0.428, color: "#ff7070" });
const _ln64 = overlay.addLine({ mode: "scaled", x1: 0.192, y1: 0.428, x2: 0.194, y2: 0.423, color: "#ff7070" });
const _ln65 = overlay.addLine({ mode: "scaled", x1: 0.194, y1: 0.423, x2: 0.2, y2: 0.413, color: "#ff7070" });
const _ln66 = overlay.addLine({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.206, y2: 0.423, color: "#ff7070" });
const _ln67 = overlay.addLine({ mode: "scaled", x1: 0.206, y1: 0.423, x2: 0.208, y2: 0.428, color: "#ff7070" });
const _ln68 = overlay.addLine({ mode: "scaled", x1: 0.208, y1: 0.428, x2: 0.211, y2: 0.433, color: "#ff7070" });
const _ln69 = overlay.addLine({ mode: "scaled", x1: 0.211, y1: 0.433, x2: 0.217, y2: 0.442, color: "#ff7070" });
const _ln70 = overlay.addLine({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.228, y2: 0.442, color: "#ff7070" });
const _ln71 = overlay.addLine({ mode: "scaled", x1: 0.228, y1: 0.442, x2: 0.233, y2: 0.442, color: "#ff7070" });
const _ln72 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.442, x2: 0.239, y2: 0.442, color: "#ff7070" });
const _ln73 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.442, x2: 0.25, y2: 0.442, color: "#ff7070" });
const _ln74 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.442, x2: 0.244, y2: 0.452, color: "#ff7070" });
const _ln75 = overlay.addLine({ mode: "scaled", x1: 0.244, y1: 0.452, x2: 0.242, y2: 0.457, color: "#ff7070" });
const _ln76 = overlay.addLine({ mode: "scaled", x1: 0.242, y1: 0.457, x2: 0.239, y2: 0.462, color: "#ff7070" });
const _ln77 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.462, x2: 0.233, y2: 0.471, color: "#ff7070" });
const _ln78 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.239, y2: 0.481, color: "#ff7070" });
const _ln79 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.481, x2: 0.242, y2: 0.486, color: "#ff7070" });
const _ln80 = overlay.addLine({ mode: "scaled", x1: 0.242, y1: 0.486, x2: 0.244, y2: 0.49, color: "#ff7070" });
const _ln81 = overlay.addLine({ mode: "scaled", x1: 0.244, y1: 0.49, x2: 0.25, y2: 0.5, color: "#ff7070" });
const _ln82 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.261, y2: 0.5, color: "#ff7070" });
const _ln83 = overlay.addLine({ mode: "scaled", x1: 0.261, y1: 0.5, x2: 0.267, y2: 0.5, color: "#ff7070" });
const _ln84 = overlay.addLine({ mode: "scaled", x1: 0.267, y1: 0.5, x2: 0.272, y2: 0.5, color: "#ff7070" });
const _ln85 = overlay.addLine({ mode: "scaled", x1: 0.272, y1: 0.5, x2: 0.283, y2: 0.5, color: "#ff7070" });
const _ln86 = overlay.addLine({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.289, y2: 0.49, color: "#ff7070" });
const _ln87 = overlay.addLine({ mode: "scaled", x1: 0.289, y1: 0.49, x2: 0.292, y2: 0.486, color: "#ff7070" });
const _ln88 = overlay.addLine({ mode: "scaled", x1: 0.292, y1: 0.486, x2: 0.294, y2: 0.481, color: "#ff7070" });
const _ln89 = overlay.addLine({ mode: "scaled", x1: 0.294, y1: 0.481, x2: 0.3, y2: 0.471, color: "#ff7070" });
const _ln90 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.471, x2: 0.306, y2: 0.481, color: "#ff7070" });
const _ln91 = overlay.addLine({ mode: "scaled", x1: 0.306, y1: 0.481, x2: 0.308, y2: 0.486, color: "#ff7070" });
const _ln92 = overlay.addLine({ mode: "scaled", x1: 0.308, y1: 0.486, x2: 0.311, y2: 0.49, color: "#ff7070" });
const _ln93 = overlay.addLine({ mode: "scaled", x1: 0.311, y1: 0.49, x2: 0.317, y2: 0.5, color: "#ff7070" });
const _ln94 = overlay.addLine({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.328, y2: 0.5, color: "#ff7070" });
const _ln95 = overlay.addLine({ mode: "scaled", x1: 0.328, y1: 0.5, x2: 0.333, y2: 0.5, color: "#ff7070" });
const _ln96 = overlay.addLine({ mode: "scaled", x1: 0.333, y1: 0.5, x2: 0.339, y2: 0.5, color: "#ff7070" });
const _ln97 = overlay.addLine({ mode: "scaled", x1: 0.339, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ff7070" });
const _ln98 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.356, y2: 0.49, color: "#ff7070" });
const _ln99 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.49, x2: 0.358, y2: 0.486, color: "#ff7070" });
const _ln100 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.486, x2: 0.361, y2: 0.481, color: "#ff7070" });
const _ln101 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.481, x2: 0.367, y2: 0.471, color: "#ff7070" });
const _ln102 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.361, y2: 0.462, color: "#ff7070" });
const _ln103 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.462, x2: 0.358, y2: 0.457, color: "#ff7070" });
const _ln104 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.457, x2: 0.356, y2: 0.452, color: "#ff7070" });
const _ln105 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.452, x2: 0.35, y2: 0.442, color: "#ff7070" });
const _ln106 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.442, x2: 0.361, y2: 0.442, color: "#ff7070" });
const _ln107 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.442, x2: 0.367, y2: 0.442, color: "#ff7070" });
const _ln108 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.442, x2: 0.372, y2: 0.442, color: "#ff7070" });
const _ln109 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.442, x2: 0.383, y2: 0.442, color: "#ff7070" });
const _ln110 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.389, y2: 0.433, color: "#ff7070" });
const _ln111 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.433, x2: 0.392, y2: 0.428, color: "#ff7070" });
const _ln112 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.428, x2: 0.394, y2: 0.423, color: "#ff7070" });
const _ln113 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.423, x2: 0.4, y2: 0.413, color: "#ff7070" });
const _ln114 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.394, y2: 0.404, color: "#ff7070" });
const _ln115 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.404, x2: 0.392, y2: 0.399, color: "#ff7070" });
const _ln116 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.399, x2: 0.389, y2: 0.394, color: "#ff7070" });
const _ln117 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.394, x2: 0.383, y2: 0.385, color: "#ff7070" });
const _ln118 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.372, y2: 0.385, color: "#ff7070" });
const _ln119 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.385, x2: 0.367, y2: 0.385, color: "#ff7070" });
const _ln120 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.385, x2: 0.361, y2: 0.385, color: "#ff7070" });
const _ln121 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.385, x2: 0.35, y2: 0.385, color: "#ff7070" });
const _ln122 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.385, x2: 0.356, y2: 0.375, color: "#ff7070" });
const _ln123 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.375, x2: 0.358, y2: 0.37, color: "#ff7070" });
const _ln124 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.37, x2: 0.361, y2: 0.365, color: "#ff7070" });
const _ln125 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.365, x2: 0.367, y2: 0.356, color: "#ff7070" });
const _ln126 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.361, y2: 0.346, color: "#ff7070" });
const _ln127 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.346, x2: 0.358, y2: 0.341, color: "#ff7070" });
const _ln128 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.341, x2: 0.356, y2: 0.336, color: "#ff7070" });
const _ln129 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.336, x2: 0.35, y2: 0.327, color: "#ff7070" });
const _ln130 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.361, y2: 0.327, color: "#ff7070" });
const _ln131 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.327, x2: 0.367, y2: 0.327, color: "#ff7070" });
const _ln132 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.327, x2: 0.372, y2: 0.327, color: "#ff7070" });
const _ln133 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.327, x2: 0.383, y2: 0.327, color: "#ff7070" });
const _ln134 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.389, y2: 0.317, color: "#ff7070" });
const _ln135 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.317, x2: 0.392, y2: 0.312, color: "#ff7070" });
const _ln136 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.312, x2: 0.394, y2: 0.308, color: "#ff7070" });
const _ln137 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.308, x2: 0.4, y2: 0.298, color: "#ff7070" });
const _ln138 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.298, x2: 0.406, y2: 0.308, color: "#ff7070" });
const _ln139 = overlay.addLine({ mode: "scaled", x1: 0.406, y1: 0.308, x2: 0.408, y2: 0.312, color: "#ff7070" });
const _ln140 = overlay.addLine({ mode: "scaled", x1: 0.408, y1: 0.312, x2: 0.411, y2: 0.317, color: "#ff7070" });
const _ln141 = overlay.addLine({ mode: "scaled", x1: 0.411, y1: 0.317, x2: 0.417, y2: 0.327, color: "#ff7070" });
const _ln142 = overlay.addLine({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.428, y2: 0.327, color: "#ff7070" });
const _ln143 = overlay.addLine({ mode: "scaled", x1: 0.428, y1: 0.327, x2: 0.433, y2: 0.327, color: "#ff7070" });
const _ln144 = overlay.addLine({ mode: "scaled", x1: 0.433, y1: 0.327, x2: 0.439, y2: 0.327, color: "#ff7070" });
const _ln145 = overlay.addLine({ mode: "scaled", x1: 0.439, y1: 0.327, x2: 0.45, y2: 0.327, color: "#ff7070" });
const _ln146 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.456, y2: 0.317, color: "#ff7070" });
const _ln147 = overlay.addLine({ mode: "scaled", x1: 0.456, y1: 0.317, x2: 0.458, y2: 0.312, color: "#ff7070" });
const _ln148 = overlay.addLine({ mode: "scaled", x1: 0.458, y1: 0.312, x2: 0.461, y2: 0.308, color: "#ff7070" });
const _ln149 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.308, x2: 0.467, y2: 0.298, color: "#ff7070" });
const _ln150 = overlay.addLine({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.461, y2: 0.288, color: "#ff7070" });
const _ln151 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.288, x2: 0.458, y2: 0.283, color: "#ff7070" });
const _ln152 = overlay.addLine({ mode: "scaled", x1: 0.458, y1: 0.283, x2: 0.456, y2: 0.279, color: "#ff7070" });
const _ln153 = overlay.addLine({ mode: "scaled", x1: 0.456, y1: 0.279, x2: 0.45, y2: 0.269, color: "#ff7070" });
const _ln154 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.269, x2: 0.461, y2: 0.269, color: "#ff7070" });
const _ln155 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.269, x2: 0.467, y2: 0.269, color: "#ff7070" });
const _ln156 = overlay.addLine({ mode: "scaled", x1: 0.467, y1: 0.269, x2: 0.472, y2: 0.269, color: "#ff7070" });
const _ln157 = overlay.addLine({ mode: "scaled", x1: 0.472, y1: 0.269, x2: 0.483, y2: 0.269, color: "#ff7070" });
const _ln158 = overlay.addLine({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.489, y2: 0.259, color: "#ff7070" });
const _ln159 = overlay.addLine({ mode: "scaled", x1: 0.489, y1: 0.259, x2: 0.492, y2: 0.255, color: "#ff7070" });
const _ln160 = overlay.addLine({ mode: "scaled", x1: 0.492, y1: 0.255, x2: 0.494, y2: 0.25, color: "#ff7070" });
const _ln161 = overlay.addLine({ mode: "scaled", x1: 0.494, y1: 0.25, x2: 0.5, y2: 0.24, color: "#ff7070" });
const _ln162 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.506, y2: 0.25, color: "#ff7070" });
const _ln163 = overlay.addLine({ mode: "scaled", x1: 0.506, y1: 0.25, x2: 0.508, y2: 0.255, color: "#ff7070" });
const _ln164 = overlay.addLine({ mode: "scaled", x1: 0.508, y1: 0.255, x2: 0.511, y2: 0.259, color: "#ff7070" });
const _ln165 = overlay.addLine({ mode: "scaled", x1: 0.511, y1: 0.259, x2: 0.517, y2: 0.269, color: "#ff7070" });
const _ln166 = overlay.addLine({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.528, y2: 0.269, color: "#ff7070" });
const _ln167 = overlay.addLine({ mode: "scaled", x1: 0.528, y1: 0.269, x2: 0.533, y2: 0.269, color: "#ff7070" });
const _ln168 = overlay.addLine({ mode: "scaled", x1: 0.533, y1: 0.269, x2: 0.539, y2: 0.269, color: "#ff7070" });
const _ln169 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.269, x2: 0.55, y2: 0.269, color: "#ff7070" });
const _ln170 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.269, x2: 0.544, y2: 0.279, color: "#ff7070" });
const _ln171 = overlay.addLine({ mode: "scaled", x1: 0.544, y1: 0.279, x2: 0.542, y2: 0.283, color: "#ff7070" });
const _ln172 = overlay.addLine({ mode: "scaled", x1: 0.542, y1: 0.283, x2: 0.539, y2: 0.288, color: "#ff7070" });
const _ln173 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.288, x2: 0.533, y2: 0.298, color: "#ff7070" });
const _ln174 = overlay.addLine({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.539, y2: 0.308, color: "#ff7070" });
const _ln175 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.308, x2: 0.542, y2: 0.312, color: "#ff7070" });
const _ln176 = overlay.addLine({ mode: "scaled", x1: 0.542, y1: 0.312, x2: 0.544, y2: 0.317, color: "#ff7070" });
const _ln177 = overlay.addLine({ mode: "scaled", x1: 0.544, y1: 0.317, x2: 0.55, y2: 0.327, color: "#ff7070" });
const _ln178 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.561, y2: 0.327, color: "#ff7070" });
const _ln179 = overlay.addLine({ mode: "scaled", x1: 0.561, y1: 0.327, x2: 0.567, y2: 0.327, color: "#ff7070" });
const _ln180 = overlay.addLine({ mode: "scaled", x1: 0.567, y1: 0.327, x2: 0.572, y2: 0.327, color: "#ff7070" });
const _ln181 = overlay.addLine({ mode: "scaled", x1: 0.572, y1: 0.327, x2: 0.583, y2: 0.327, color: "#ff7070" });
const _ln182 = overlay.addLine({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.589, y2: 0.317, color: "#ff7070" });
const _ln183 = overlay.addLine({ mode: "scaled", x1: 0.589, y1: 0.317, x2: 0.592, y2: 0.312, color: "#ff7070" });
const _ln184 = overlay.addLine({ mode: "scaled", x1: 0.592, y1: 0.312, x2: 0.594, y2: 0.308, color: "#ff7070" });
const _ln185 = overlay.addLine({ mode: "scaled", x1: 0.594, y1: 0.308, x2: 0.6, y2: 0.298, color: "#ff7070" });
const _ln186 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.298, x2: 0.606, y2: 0.308, color: "#ff7070" });
const _ln187 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.308, x2: 0.608, y2: 0.312, color: "#ff7070" });
const _ln188 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.312, x2: 0.611, y2: 0.317, color: "#ff7070" });
const _ln189 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.317, x2: 0.617, y2: 0.327, color: "#ff7070" });
const _ln190 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.628, y2: 0.327, color: "#ff7070" });
const _ln191 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.327, x2: 0.633, y2: 0.327, color: "#ff7070" });
const _ln192 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.327, x2: 0.639, y2: 0.327, color: "#ff7070" });
const _ln193 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.327, x2: 0.65, y2: 0.327, color: "#ff7070" });
const _ln194 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.644, y2: 0.336, color: "#ff7070" });
const _ln195 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.336, x2: 0.642, y2: 0.341, color: "#ff7070" });
const _ln196 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.341, x2: 0.639, y2: 0.346, color: "#ff7070" });
const _ln197 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.346, x2: 0.633, y2: 0.356, color: "#ff7070" });
const _ln198 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.639, y2: 0.365, color: "#ff7070" });
const _ln199 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.365, x2: 0.642, y2: 0.37, color: "#ff7070" });
const _ln200 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.37, x2: 0.644, y2: 0.375, color: "#ff7070" });
const _ln201 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.375, x2: 0.65, y2: 0.385, color: "#ff7070" });
const _ln202 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.385, x2: 0.639, y2: 0.385, color: "#ff7070" });
const _ln203 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.385, x2: 0.633, y2: 0.385, color: "#ff7070" });
const _ln204 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.385, x2: 0.628, y2: 0.385, color: "#ff7070" });
const _ln205 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.385, x2: 0.617, y2: 0.385, color: "#ff7070" });
const _ln206 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.611, y2: 0.394, color: "#ff7070" });
const _ln207 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.394, x2: 0.608, y2: 0.399, color: "#ff7070" });
const _ln208 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.399, x2: 0.606, y2: 0.404, color: "#ff7070" });
const _ln209 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.404, x2: 0.6, y2: 0.413, color: "#ff7070" });
const _ln210 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.606, y2: 0.423, color: "#ff7070" });
const _ln211 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.423, x2: 0.608, y2: 0.428, color: "#ff7070" });
const _ln212 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.428, x2: 0.611, y2: 0.433, color: "#ff7070" });
const _ln213 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.433, x2: 0.617, y2: 0.442, color: "#ff7070" });
const _ln214 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.628, y2: 0.442, color: "#ff7070" });
const _ln215 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.442, x2: 0.633, y2: 0.442, color: "#ff7070" });
const _ln216 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.442, x2: 0.639, y2: 0.442, color: "#ff7070" });
const _ln217 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.442, x2: 0.65, y2: 0.442, color: "#ff7070" });
const _ln218 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.442, x2: 0.644, y2: 0.452, color: "#ff7070" });
const _ln219 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.452, x2: 0.642, y2: 0.457, color: "#ff7070" });
const _ln220 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.457, x2: 0.639, y2: 0.462, color: "#ff7070" });
const _ln221 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.462, x2: 0.633, y2: 0.471, color: "#ff7070" });
const _ln222 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.639, y2: 0.481, color: "#ff7070" });
const _ln223 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.481, x2: 0.642, y2: 0.486, color: "#ff7070" });
const _ln224 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.486, x2: 0.644, y2: 0.49, color: "#ff7070" });
const _ln225 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.49, x2: 0.65, y2: 0.5, color: "#ff7070" });
const _ln226 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.661, y2: 0.5, color: "#ff7070" });
const _ln227 = overlay.addLine({ mode: "scaled", x1: 0.661, y1: 0.5, x2: 0.667, y2: 0.5, color: "#ff7070" });
const _ln228 = overlay.addLine({ mode: "scaled", x1: 0.667, y1: 0.5, x2: 0.672, y2: 0.5, color: "#ff7070" });
const _ln229 = overlay.addLine({ mode: "scaled", x1: 0.672, y1: 0.5, x2: 0.683, y2: 0.5, color: "#ff7070" });
const _ln230 = overlay.addLine({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.689, y2: 0.49, color: "#ff7070" });
const _ln231 = overlay.addLine({ mode: "scaled", x1: 0.689, y1: 0.49, x2: 0.692, y2: 0.486, color: "#ff7070" });
const _ln232 = overlay.addLine({ mode: "scaled", x1: 0.692, y1: 0.486, x2: 0.694, y2: 0.481, color: "#ff7070" });
const _ln233 = overlay.addLine({ mode: "scaled", x1: 0.694, y1: 0.481, x2: 0.7, y2: 0.471, color: "#ff7070" });
const _ln234 = overlay.addLine({ mode: "scaled", x1: 0.7, y1: 0.471, x2: 0.706, y2: 0.481, color: "#ff7070" });
const _ln235 = overlay.addLine({ mode: "scaled", x1: 0.706, y1: 0.481, x2: 0.708, y2: 0.486, color: "#ff7070" });
const _ln236 = overlay.addLine({ mode: "scaled", x1: 0.708, y1: 0.486, x2: 0.711, y2: 0.49, color: "#ff7070" });
const _ln237 = overlay.addLine({ mode: "scaled", x1: 0.711, y1: 0.49, x2: 0.717, y2: 0.5, color: "#ff7070" });
const _ln238 = overlay.addLine({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.728, y2: 0.5, color: "#ff7070" });
const _ln239 = overlay.addLine({ mode: "scaled", x1: 0.728, y1: 0.5, x2: 0.733, y2: 0.5, color: "#ff7070" });
const _ln240 = overlay.addLine({ mode: "scaled", x1: 0.733, y1: 0.5, x2: 0.739, y2: 0.5, color: "#ff7070" });
const _ln241 = overlay.addLine({ mode: "scaled", x1: 0.739, y1: 0.5, x2: 0.75, y2: 0.5, color: "#ff7070" });
const _ln242 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.756, y2: 0.49, color: "#ff7070" });
const _ln243 = overlay.addLine({ mode: "scaled", x1: 0.756, y1: 0.49, x2: 0.758, y2: 0.486, color: "#ff7070" });
const _ln244 = overlay.addLine({ mode: "scaled", x1: 0.758, y1: 0.486, x2: 0.761, y2: 0.481, color: "#ff7070" });
const _ln245 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.481, x2: 0.767, y2: 0.471, color: "#ff7070" });
const _ln246 = overlay.addLine({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.761, y2: 0.462, color: "#ff7070" });
const _ln247 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.462, x2: 0.758, y2: 0.457, color: "#ff7070" });
const _ln248 = overlay.addLine({ mode: "scaled", x1: 0.758, y1: 0.457, x2: 0.756, y2: 0.452, color: "#ff7070" });
const _ln249 = overlay.addLine({ mode: "scaled", x1: 0.756, y1: 0.452, x2: 0.75, y2: 0.442, color: "#ff7070" });
const _ln250 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.442, x2: 0.761, y2: 0.442, color: "#ff7070" });
const _ln251 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.442, x2: 0.767, y2: 0.442, color: "#ff7070" });
const _ln252 = overlay.addLine({ mode: "scaled", x1: 0.767, y1: 0.442, x2: 0.772, y2: 0.442, color: "#ff7070" });
const _ln253 = overlay.addLine({ mode: "scaled", x1: 0.772, y1: 0.442, x2: 0.783, y2: 0.442, color: "#ff7070" });
const _ln254 = overlay.addLine({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.789, y2: 0.433, color: "#ff7070" });
const _ln255 = overlay.addLine({ mode: "scaled", x1: 0.789, y1: 0.433, x2: 0.792, y2: 0.428, color: "#ff7070" });
const _ln256 = overlay.addLine({ mode: "scaled", x1: 0.792, y1: 0.428, x2: 0.794, y2: 0.423, color: "#ff7070" });
const _ln257 = overlay.addLine({ mode: "scaled", x1: 0.794, y1: 0.423, x2: 0.8, y2: 0.413, color: "#ff7070" });
const _ln258 = overlay.addLine({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.806, y2: 0.423, color: "#ff7070" });
const _ln259 = overlay.addLine({ mode: "scaled", x1: 0.806, y1: 0.423, x2: 0.808, y2: 0.428, color: "#ff7070" });
const _ln260 = overlay.addLine({ mode: "scaled", x1: 0.808, y1: 0.428, x2: 0.811, y2: 0.433, color: "#ff7070" });
const _ln261 = overlay.addLine({ mode: "scaled", x1: 0.811, y1: 0.433, x2: 0.817, y2: 0.442, color: "#ff7070" });
const _ln262 = overlay.addLine({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.828, y2: 0.442, color: "#ff7070" });
const _ln263 = overlay.addLine({ mode: "scaled", x1: 0.828, y1: 0.442, x2: 0.833, y2: 0.442, color: "#ff7070" });
const _ln264 = overlay.addLine({ mode: "scaled", x1: 0.833, y1: 0.442, x2: 0.839, y2: 0.442, color: "#ff7070" });
const _ln265 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.442, x2: 0.85, y2: 0.442, color: "#ff7070" });
const _ln266 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.442, x2: 0.844, y2: 0.452, color: "#ff7070" });
const _ln267 = overlay.addLine({ mode: "scaled", x1: 0.844, y1: 0.452, x2: 0.842, y2: 0.457, color: "#ff7070" });
const _ln268 = overlay.addLine({ mode: "scaled", x1: 0.842, y1: 0.457, x2: 0.839, y2: 0.462, color: "#ff7070" });
const _ln269 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.462, x2: 0.833, y2: 0.471, color: "#ff7070" });
const _ln270 = overlay.addLine({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.839, y2: 0.481, color: "#ff7070" });
const _ln271 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.481, x2: 0.842, y2: 0.486, color: "#ff7070" });
const _ln272 = overlay.addLine({ mode: "scaled", x1: 0.842, y1: 0.486, x2: 0.844, y2: 0.49, color: "#ff7070" });
const _ln273 = overlay.addLine({ mode: "scaled", x1: 0.844, y1: 0.49, x2: 0.85, y2: 0.5, color: "#ff7070" });
const _ln274 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.861, y2: 0.5, color: "#ff7070" });
const _ln275 = overlay.addLine({ mode: "scaled", x1: 0.861, y1: 0.5, x2: 0.867, y2: 0.5, color: "#ff7070" });
const _ln276 = overlay.addLine({ mode: "scaled", x1: 0.867, y1: 0.5, x2: 0.872, y2: 0.5, color: "#ff7070" });
const _ln277 = overlay.addLine({ mode: "scaled", x1: 0.872, y1: 0.5, x2: 0.883, y2: 0.5, color: "#ff7070" });
const _ln278 = overlay.addLine({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.889, y2: 0.49, color: "#ff7070" });
const _ln279 = overlay.addLine({ mode: "scaled", x1: 0.889, y1: 0.49, x2: 0.892, y2: 0.486, color: "#ff7070" });
const _ln280 = overlay.addLine({ mode: "scaled", x1: 0.892, y1: 0.486, x2: 0.894, y2: 0.481, color: "#ff7070" });
const _ln281 = overlay.addLine({ mode: "scaled", x1: 0.894, y1: 0.481, x2: 0.9, y2: 0.471, color: "#ff7070" });
const _ln282 = overlay.addLine({ mode: "scaled", x1: 0.9, y1: 0.471, x2: 0.906, y2: 0.481, color: "#ff7070" });
const _ln283 = overlay.addLine({ mode: "scaled", x1: 0.906, y1: 0.481, x2: 0.908, y2: 0.486, color: "#ff7070" });
const _ln284 = overlay.addLine({ mode: "scaled", x1: 0.908, y1: 0.486, x2: 0.911, y2: 0.49, color: "#ff7070" });
const _ln285 = overlay.addLine({ mode: "scaled", x1: 0.911, y1: 0.49, x2: 0.917, y2: 0.5, color: "#ff7070" });
const _ln286 = overlay.addLine({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.928, y2: 0.5, color: "#ff7070" });
const _ln287 = overlay.addLine({ mode: "scaled", x1: 0.928, y1: 0.5, x2: 0.933, y2: 0.5, color: "#ff7070" });
const _ln288 = overlay.addLine({ mode: "scaled", x1: 0.933, y1: 0.5, x2: 0.939, y2: 0.5, color: "#ff7070" });
const _ln289 = overlay.addLine({ mode: "scaled", x1: 0.939, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln290 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln291 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln292 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln293 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln294 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln295 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln296 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln297 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln298 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln299 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln300 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln301 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln302 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln303 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln304 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln305 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln306 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln307 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln308 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln309 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln310 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln311 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln312 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln313 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln314 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln315 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln316 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln317 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln318 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln319 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln320 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln321 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln322 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln323 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln324 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln325 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln326 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln327 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln328 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln329 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln330 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln331 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln332 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln333 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln334 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln335 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln336 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln337 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln338 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln339 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln340 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln341 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln342 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln343 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln344 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln345 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln346 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln347 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln348 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln349 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln350 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln351 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln352 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln353 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln354 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln355 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln356 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln357 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln358 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln359 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln360 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln361 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln362 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln363 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln364 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln365 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln366 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln367 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln368 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln369 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln370 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln371 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln372 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln373 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln374 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln375 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln376 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln377 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln378 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln379 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln380 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln381 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln382 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln383 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln384 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln385 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln386 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln387 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln388 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln389 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln390 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln391 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln392 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln393 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln394 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln395 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln396 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln397 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln398 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln399 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln400 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln401 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln402 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln403 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln404 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln405 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln406 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln407 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln408 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln409 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln410 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln411 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln412 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln413 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln414 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln415 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln416 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln417 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln418 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln419 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln420 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln421 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln422 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln423 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln424 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln425 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln426 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln427 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln428 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln429 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln430 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln431 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln432 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln433 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln434 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln435 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln436 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln437 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln438 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln439 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln440 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln441 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln442 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln443 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln444 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln445 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln446 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln447 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln448 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln449 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln450 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln451 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln452 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln453 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln454 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln455 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln456 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln457 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln458 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln459 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln460 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln461 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln462 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln463 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln464 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln465 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln466 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln467 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln468 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln469 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln470 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln471 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln472 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln473 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln474 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln475 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln476 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln477 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln478 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln479 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln480 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln481 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln482 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln483 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln484 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln485 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln486 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln487 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln488 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln489 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln490 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln491 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln492 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln493 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln494 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln495 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln496 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln497 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln498 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln499 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln500 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln501 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln502 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln503 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln504 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln505 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln506 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln507 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln508 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln509 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln510 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln511 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln512 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln513 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln514 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln515 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln516 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln517 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln518 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln519 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln520 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln521 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln522 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln523 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln524 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln525 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln526 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln527 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln528 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln529 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln530 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln531 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln532 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln533 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln534 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln535 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln536 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln537 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln538 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln539 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln540 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln541 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln542 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln543 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln544 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln545 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln546 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln547 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln548 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln549 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln550 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln551 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln552 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln553 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln554 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln555 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln556 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln557 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln558 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln559 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln560 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln561 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln562 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln563 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln564 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln565 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln566 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln567 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln568 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln569 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln570 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln571 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln572 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln573 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln574 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln575 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln576 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln577 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln578 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln579 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln580 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln581 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln582 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln583 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln584 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln585 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln586 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln587 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln588 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln589 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln590 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln591 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln592 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln593 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln594 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln595 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln596 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln597 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln598 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln599 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln600 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln601 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln602 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln603 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln604 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln605 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln606 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln607 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln608 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln609 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln610 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln611 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln612 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln613 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln614 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln615 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln616 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln617 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln618 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln619 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln620 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln621 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln622 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln623 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln624 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln625 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln626 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln627 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln628 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln629 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln630 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln631 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln632 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln633 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln634 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln635 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln636 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln637 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln638 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln639 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln640 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln641 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln642 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln643 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln644 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln645 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln646 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln647 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln648 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln649 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln650 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln651 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln652 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln653 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln654 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln655 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln656 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln657 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln658 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln659 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln660 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln661 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln662 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln663 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln664 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln665 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln666 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln667 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln668 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln669 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln670 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln671 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln672 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln673 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln674 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln675 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln676 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln677 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln678 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln679 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln680 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln681 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln682 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln683 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln684 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln685 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln686 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln687 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln688 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln689 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln690 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln691 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln692 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln693 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln694 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln695 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln696 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln697 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln698 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln699 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln700 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln701 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln702 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln703 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln704 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln705 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln706 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln707 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln708 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln709 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln710 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln711 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln712 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln713 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln714 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln715 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln716 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln717 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln718 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln719 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln720 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln721 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln722 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln723 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln724 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln725 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln726 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln727 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln728 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln729 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln730 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln731 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln732 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln733 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln734 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln735 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln736 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln737 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln738 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln739 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln740 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln741 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln742 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln743 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln744 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln745 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln746 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln747 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln748 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln749 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln750 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln751 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln752 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln753 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln754 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln755 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln756 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln757 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln758 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln759 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln760 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln761 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln762 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln763 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln764 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln765 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln766 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln767 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln768 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln769 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln770 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln771 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln772 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln773 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln774 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln775 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln776 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln777 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln778 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln779 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln780 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln781 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln782 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln783 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln784 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln785 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln786 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln787 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln788 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln789 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln790 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln791 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln792 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln793 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln794 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln795 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln796 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln797 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln798 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln799 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln800 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln801 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
await Promise.all([
  _ln34.morphTo({ mode: "scaled", x1: 0.2, y1: 0.3, x2: 0.207, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln35.morphTo({ mode: "scaled", x1: 0.207, y1: 0.3, x2: 0.211, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln36.morphTo({ mode: "scaled", x1: 0.211, y1: 0.294, x2: 0.215, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln37.morphTo({ mode: "scaled", x1: 0.215, y1: 0.3, x2: 0.222, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln38.morphTo({ mode: "scaled", x1: 0.222, y1: 0.3, x2: 0.226, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln39.morphTo({ mode: "scaled", x1: 0.226, y1: 0.294, x2: 0.222, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln40.morphTo({ mode: "scaled", x1: 0.222, y1: 0.287, x2: 0.23, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln41.morphTo({ mode: "scaled", x1: 0.23, y1: 0.287, x2: 0.233, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln42.morphTo({ mode: "scaled", x1: 0.233, y1: 0.281, x2: 0.237, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln43.morphTo({ mode: "scaled", x1: 0.237, y1: 0.287, x2: 0.244, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln44.morphTo({ mode: "scaled", x1: 0.244, y1: 0.287, x2: 0.241, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln45.morphTo({ mode: "scaled", x1: 0.241, y1: 0.294, x2: 0.244, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln46.morphTo({ mode: "scaled", x1: 0.244, y1: 0.3, x2: 0.252, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln47.morphTo({ mode: "scaled", x1: 0.252, y1: 0.3, x2: 0.256, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln48.morphTo({ mode: "scaled", x1: 0.256, y1: 0.294, x2: 0.259, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln49.morphTo({ mode: "scaled", x1: 0.259, y1: 0.3, x2: 0.267, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln50.morphTo({ mode: "scaled", x1: 0.267, y1: 0.3, x2: 0.27, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln51.morphTo({ mode: "scaled", x1: 0.27, y1: 0.294, x2: 0.267, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln52.morphTo({ mode: "scaled", x1: 0.267, y1: 0.287, x2: 0.274, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln53.morphTo({ mode: "scaled", x1: 0.274, y1: 0.287, x2: 0.278, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln54.morphTo({ mode: "scaled", x1: 0.278, y1: 0.281, x2: 0.274, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln55.morphTo({ mode: "scaled", x1: 0.274, y1: 0.274, x2: 0.267, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln56.morphTo({ mode: "scaled", x1: 0.267, y1: 0.274, x2: 0.27, y2: 0.268 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln57.morphTo({ mode: "scaled", x1: 0.27, y1: 0.268, x2: 0.267, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln58.morphTo({ mode: "scaled", x1: 0.267, y1: 0.262, x2: 0.274, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln59.morphTo({ mode: "scaled", x1: 0.274, y1: 0.262, x2: 0.278, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln60.morphTo({ mode: "scaled", x1: 0.278, y1: 0.255, x2: 0.281, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln61.morphTo({ mode: "scaled", x1: 0.281, y1: 0.262, x2: 0.289, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln62.morphTo({ mode: "scaled", x1: 0.289, y1: 0.262, x2: 0.293, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln63.morphTo({ mode: "scaled", x1: 0.293, y1: 0.255, x2: 0.289, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln64.morphTo({ mode: "scaled", x1: 0.289, y1: 0.249, x2: 0.296, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln65.morphTo({ mode: "scaled", x1: 0.296, y1: 0.249, x2: 0.3, y2: 0.242 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln66.morphTo({ mode: "scaled", x1: 0.3, y1: 0.242, x2: 0.304, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln67.morphTo({ mode: "scaled", x1: 0.304, y1: 0.249, x2: 0.311, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln68.morphTo({ mode: "scaled", x1: 0.311, y1: 0.249, x2: 0.307, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln69.morphTo({ mode: "scaled", x1: 0.307, y1: 0.255, x2: 0.311, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln70.morphTo({ mode: "scaled", x1: 0.311, y1: 0.262, x2: 0.319, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln71.morphTo({ mode: "scaled", x1: 0.319, y1: 0.262, x2: 0.322, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln72.morphTo({ mode: "scaled", x1: 0.322, y1: 0.255, x2: 0.326, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln73.morphTo({ mode: "scaled", x1: 0.326, y1: 0.262, x2: 0.333, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln74.morphTo({ mode: "scaled", x1: 0.333, y1: 0.262, x2: 0.33, y2: 0.268 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln75.morphTo({ mode: "scaled", x1: 0.33, y1: 0.268, x2: 0.333, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln76.morphTo({ mode: "scaled", x1: 0.333, y1: 0.274, x2: 0.326, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln77.morphTo({ mode: "scaled", x1: 0.326, y1: 0.274, x2: 0.322, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln78.morphTo({ mode: "scaled", x1: 0.322, y1: 0.281, x2: 0.326, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln79.morphTo({ mode: "scaled", x1: 0.326, y1: 0.287, x2: 0.333, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln80.morphTo({ mode: "scaled", x1: 0.333, y1: 0.287, x2: 0.33, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln81.morphTo({ mode: "scaled", x1: 0.33, y1: 0.294, x2: 0.333, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln82.morphTo({ mode: "scaled", x1: 0.333, y1: 0.3, x2: 0.341, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln83.morphTo({ mode: "scaled", x1: 0.341, y1: 0.3, x2: 0.344, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln84.morphTo({ mode: "scaled", x1: 0.344, y1: 0.294, x2: 0.348, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln85.morphTo({ mode: "scaled", x1: 0.348, y1: 0.3, x2: 0.356, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln86.morphTo({ mode: "scaled", x1: 0.356, y1: 0.3, x2: 0.359, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln87.morphTo({ mode: "scaled", x1: 0.359, y1: 0.294, x2: 0.356, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln88.morphTo({ mode: "scaled", x1: 0.356, y1: 0.287, x2: 0.363, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln89.morphTo({ mode: "scaled", x1: 0.363, y1: 0.287, x2: 0.367, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln90.morphTo({ mode: "scaled", x1: 0.367, y1: 0.281, x2: 0.37, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln91.morphTo({ mode: "scaled", x1: 0.37, y1: 0.287, x2: 0.378, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln92.morphTo({ mode: "scaled", x1: 0.378, y1: 0.287, x2: 0.374, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln93.morphTo({ mode: "scaled", x1: 0.374, y1: 0.294, x2: 0.378, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln94.morphTo({ mode: "scaled", x1: 0.378, y1: 0.3, x2: 0.385, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln95.morphTo({ mode: "scaled", x1: 0.385, y1: 0.3, x2: 0.389, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln96.morphTo({ mode: "scaled", x1: 0.389, y1: 0.294, x2: 0.393, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln97.morphTo({ mode: "scaled", x1: 0.393, y1: 0.3, x2: 0.4, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln98.morphTo({ mode: "scaled", x1: 0.4, y1: 0.3, x2: 0.404, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln99.morphTo({ mode: "scaled", x1: 0.404, y1: 0.294, x2: 0.4, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln100.morphTo({ mode: "scaled", x1: 0.4, y1: 0.287, x2: 0.407, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln101.morphTo({ mode: "scaled", x1: 0.407, y1: 0.287, x2: 0.411, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln102.morphTo({ mode: "scaled", x1: 0.411, y1: 0.281, x2: 0.407, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln103.morphTo({ mode: "scaled", x1: 0.407, y1: 0.274, x2: 0.4, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln104.morphTo({ mode: "scaled", x1: 0.4, y1: 0.274, x2: 0.404, y2: 0.268 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln105.morphTo({ mode: "scaled", x1: 0.404, y1: 0.268, x2: 0.4, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln106.morphTo({ mode: "scaled", x1: 0.4, y1: 0.262, x2: 0.407, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln107.morphTo({ mode: "scaled", x1: 0.407, y1: 0.262, x2: 0.411, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln108.morphTo({ mode: "scaled", x1: 0.411, y1: 0.255, x2: 0.415, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln109.morphTo({ mode: "scaled", x1: 0.415, y1: 0.262, x2: 0.422, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln110.morphTo({ mode: "scaled", x1: 0.422, y1: 0.262, x2: 0.426, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln111.morphTo({ mode: "scaled", x1: 0.426, y1: 0.255, x2: 0.422, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln112.morphTo({ mode: "scaled", x1: 0.422, y1: 0.249, x2: 0.43, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln113.morphTo({ mode: "scaled", x1: 0.43, y1: 0.249, x2: 0.433, y2: 0.242 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln114.morphTo({ mode: "scaled", x1: 0.433, y1: 0.242, x2: 0.43, y2: 0.236 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln115.morphTo({ mode: "scaled", x1: 0.43, y1: 0.236, x2: 0.422, y2: 0.236 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln116.morphTo({ mode: "scaled", x1: 0.422, y1: 0.236, x2: 0.426, y2: 0.229 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln117.morphTo({ mode: "scaled", x1: 0.426, y1: 0.229, x2: 0.422, y2: 0.223 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln118.morphTo({ mode: "scaled", x1: 0.422, y1: 0.223, x2: 0.415, y2: 0.223 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln119.morphTo({ mode: "scaled", x1: 0.415, y1: 0.223, x2: 0.411, y2: 0.229 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln120.morphTo({ mode: "scaled", x1: 0.411, y1: 0.229, x2: 0.407, y2: 0.223 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln121.morphTo({ mode: "scaled", x1: 0.407, y1: 0.223, x2: 0.4, y2: 0.223 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln122.morphTo({ mode: "scaled", x1: 0.4, y1: 0.223, x2: 0.404, y2: 0.217 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln123.morphTo({ mode: "scaled", x1: 0.404, y1: 0.217, x2: 0.4, y2: 0.21 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln124.morphTo({ mode: "scaled", x1: 0.4, y1: 0.21, x2: 0.407, y2: 0.21 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln125.morphTo({ mode: "scaled", x1: 0.407, y1: 0.21, x2: 0.411, y2: 0.204 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln126.morphTo({ mode: "scaled", x1: 0.411, y1: 0.204, x2: 0.407, y2: 0.197 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln127.morphTo({ mode: "scaled", x1: 0.407, y1: 0.197, x2: 0.4, y2: 0.197 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln128.morphTo({ mode: "scaled", x1: 0.4, y1: 0.197, x2: 0.404, y2: 0.191 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln129.morphTo({ mode: "scaled", x1: 0.404, y1: 0.191, x2: 0.4, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln130.morphTo({ mode: "scaled", x1: 0.4, y1: 0.185, x2: 0.407, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln131.morphTo({ mode: "scaled", x1: 0.407, y1: 0.185, x2: 0.411, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln132.morphTo({ mode: "scaled", x1: 0.411, y1: 0.178, x2: 0.415, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln133.morphTo({ mode: "scaled", x1: 0.415, y1: 0.185, x2: 0.422, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln134.morphTo({ mode: "scaled", x1: 0.422, y1: 0.185, x2: 0.426, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln135.morphTo({ mode: "scaled", x1: 0.426, y1: 0.178, x2: 0.422, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln136.morphTo({ mode: "scaled", x1: 0.422, y1: 0.172, x2: 0.43, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln137.morphTo({ mode: "scaled", x1: 0.43, y1: 0.172, x2: 0.433, y2: 0.165 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln138.morphTo({ mode: "scaled", x1: 0.433, y1: 0.165, x2: 0.437, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln139.morphTo({ mode: "scaled", x1: 0.437, y1: 0.172, x2: 0.444, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln140.morphTo({ mode: "scaled", x1: 0.444, y1: 0.172, x2: 0.441, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln141.morphTo({ mode: "scaled", x1: 0.441, y1: 0.178, x2: 0.444, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln142.morphTo({ mode: "scaled", x1: 0.444, y1: 0.185, x2: 0.452, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln143.morphTo({ mode: "scaled", x1: 0.452, y1: 0.185, x2: 0.456, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln144.morphTo({ mode: "scaled", x1: 0.456, y1: 0.178, x2: 0.459, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln145.morphTo({ mode: "scaled", x1: 0.459, y1: 0.185, x2: 0.467, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln146.morphTo({ mode: "scaled", x1: 0.467, y1: 0.185, x2: 0.47, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln147.morphTo({ mode: "scaled", x1: 0.47, y1: 0.178, x2: 0.467, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln148.morphTo({ mode: "scaled", x1: 0.467, y1: 0.172, x2: 0.474, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln149.morphTo({ mode: "scaled", x1: 0.474, y1: 0.172, x2: 0.478, y2: 0.165 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln150.morphTo({ mode: "scaled", x1: 0.478, y1: 0.165, x2: 0.474, y2: 0.159 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln151.morphTo({ mode: "scaled", x1: 0.474, y1: 0.159, x2: 0.467, y2: 0.159 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln152.morphTo({ mode: "scaled", x1: 0.467, y1: 0.159, x2: 0.47, y2: 0.152 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln153.morphTo({ mode: "scaled", x1: 0.47, y1: 0.152, x2: 0.467, y2: 0.146 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln154.morphTo({ mode: "scaled", x1: 0.467, y1: 0.146, x2: 0.474, y2: 0.146 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln155.morphTo({ mode: "scaled", x1: 0.474, y1: 0.146, x2: 0.478, y2: 0.14 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln156.morphTo({ mode: "scaled", x1: 0.478, y1: 0.14, x2: 0.481, y2: 0.146 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln157.morphTo({ mode: "scaled", x1: 0.481, y1: 0.146, x2: 0.489, y2: 0.146 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln158.morphTo({ mode: "scaled", x1: 0.489, y1: 0.146, x2: 0.493, y2: 0.14 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln159.morphTo({ mode: "scaled", x1: 0.493, y1: 0.14, x2: 0.489, y2: 0.133 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln160.morphTo({ mode: "scaled", x1: 0.489, y1: 0.133, x2: 0.496, y2: 0.133 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln161.morphTo({ mode: "scaled", x1: 0.496, y1: 0.133, x2: 0.5, y2: 0.127 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln162.morphTo({ mode: "scaled", x1: 0.5, y1: 0.127, x2: 0.504, y2: 0.133 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln163.morphTo({ mode: "scaled", x1: 0.504, y1: 0.133, x2: 0.511, y2: 0.133 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln164.morphTo({ mode: "scaled", x1: 0.511, y1: 0.133, x2: 0.507, y2: 0.14 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln165.morphTo({ mode: "scaled", x1: 0.507, y1: 0.14, x2: 0.511, y2: 0.146 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln166.morphTo({ mode: "scaled", x1: 0.511, y1: 0.146, x2: 0.519, y2: 0.146 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln167.morphTo({ mode: "scaled", x1: 0.519, y1: 0.146, x2: 0.522, y2: 0.14 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln168.morphTo({ mode: "scaled", x1: 0.522, y1: 0.14, x2: 0.526, y2: 0.146 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln169.morphTo({ mode: "scaled", x1: 0.526, y1: 0.146, x2: 0.533, y2: 0.146 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln170.morphTo({ mode: "scaled", x1: 0.533, y1: 0.146, x2: 0.53, y2: 0.152 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln171.morphTo({ mode: "scaled", x1: 0.53, y1: 0.152, x2: 0.533, y2: 0.159 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln172.morphTo({ mode: "scaled", x1: 0.533, y1: 0.159, x2: 0.526, y2: 0.159 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln173.morphTo({ mode: "scaled", x1: 0.526, y1: 0.159, x2: 0.522, y2: 0.165 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln174.morphTo({ mode: "scaled", x1: 0.522, y1: 0.165, x2: 0.526, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln175.morphTo({ mode: "scaled", x1: 0.526, y1: 0.172, x2: 0.533, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln176.morphTo({ mode: "scaled", x1: 0.533, y1: 0.172, x2: 0.53, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln177.morphTo({ mode: "scaled", x1: 0.53, y1: 0.178, x2: 0.533, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln178.morphTo({ mode: "scaled", x1: 0.533, y1: 0.185, x2: 0.541, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln179.morphTo({ mode: "scaled", x1: 0.541, y1: 0.185, x2: 0.544, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln180.morphTo({ mode: "scaled", x1: 0.544, y1: 0.178, x2: 0.548, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln181.morphTo({ mode: "scaled", x1: 0.548, y1: 0.185, x2: 0.556, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln182.morphTo({ mode: "scaled", x1: 0.556, y1: 0.185, x2: 0.559, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln183.morphTo({ mode: "scaled", x1: 0.559, y1: 0.178, x2: 0.556, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln184.morphTo({ mode: "scaled", x1: 0.556, y1: 0.172, x2: 0.563, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln185.morphTo({ mode: "scaled", x1: 0.563, y1: 0.172, x2: 0.567, y2: 0.165 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln186.morphTo({ mode: "scaled", x1: 0.567, y1: 0.165, x2: 0.57, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln187.morphTo({ mode: "scaled", x1: 0.57, y1: 0.172, x2: 0.578, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln188.morphTo({ mode: "scaled", x1: 0.578, y1: 0.172, x2: 0.574, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln189.morphTo({ mode: "scaled", x1: 0.574, y1: 0.178, x2: 0.578, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln190.morphTo({ mode: "scaled", x1: 0.578, y1: 0.185, x2: 0.585, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln191.morphTo({ mode: "scaled", x1: 0.585, y1: 0.185, x2: 0.589, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln192.morphTo({ mode: "scaled", x1: 0.589, y1: 0.178, x2: 0.593, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln193.morphTo({ mode: "scaled", x1: 0.593, y1: 0.185, x2: 0.6, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln194.morphTo({ mode: "scaled", x1: 0.6, y1: 0.185, x2: 0.596, y2: 0.191 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln195.morphTo({ mode: "scaled", x1: 0.596, y1: 0.191, x2: 0.6, y2: 0.197 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln196.morphTo({ mode: "scaled", x1: 0.6, y1: 0.197, x2: 0.593, y2: 0.197 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln197.morphTo({ mode: "scaled", x1: 0.593, y1: 0.197, x2: 0.589, y2: 0.204 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln198.morphTo({ mode: "scaled", x1: 0.589, y1: 0.204, x2: 0.593, y2: 0.21 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln199.morphTo({ mode: "scaled", x1: 0.593, y1: 0.21, x2: 0.6, y2: 0.21 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln200.morphTo({ mode: "scaled", x1: 0.6, y1: 0.21, x2: 0.596, y2: 0.217 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln201.morphTo({ mode: "scaled", x1: 0.596, y1: 0.217, x2: 0.6, y2: 0.223 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln202.morphTo({ mode: "scaled", x1: 0.6, y1: 0.223, x2: 0.593, y2: 0.223 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln203.morphTo({ mode: "scaled", x1: 0.593, y1: 0.223, x2: 0.589, y2: 0.229 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln204.morphTo({ mode: "scaled", x1: 0.589, y1: 0.229, x2: 0.585, y2: 0.223 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln205.morphTo({ mode: "scaled", x1: 0.585, y1: 0.223, x2: 0.578, y2: 0.223 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln206.morphTo({ mode: "scaled", x1: 0.578, y1: 0.223, x2: 0.574, y2: 0.229 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln207.morphTo({ mode: "scaled", x1: 0.574, y1: 0.229, x2: 0.578, y2: 0.236 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln208.morphTo({ mode: "scaled", x1: 0.578, y1: 0.236, x2: 0.57, y2: 0.236 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln209.morphTo({ mode: "scaled", x1: 0.57, y1: 0.236, x2: 0.567, y2: 0.242 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln210.morphTo({ mode: "scaled", x1: 0.567, y1: 0.242, x2: 0.57, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln211.morphTo({ mode: "scaled", x1: 0.57, y1: 0.249, x2: 0.578, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln212.morphTo({ mode: "scaled", x1: 0.578, y1: 0.249, x2: 0.574, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln213.morphTo({ mode: "scaled", x1: 0.574, y1: 0.255, x2: 0.578, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln214.morphTo({ mode: "scaled", x1: 0.578, y1: 0.262, x2: 0.585, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln215.morphTo({ mode: "scaled", x1: 0.585, y1: 0.262, x2: 0.589, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln216.morphTo({ mode: "scaled", x1: 0.589, y1: 0.255, x2: 0.593, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln217.morphTo({ mode: "scaled", x1: 0.593, y1: 0.262, x2: 0.6, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln218.morphTo({ mode: "scaled", x1: 0.6, y1: 0.262, x2: 0.596, y2: 0.268 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln219.morphTo({ mode: "scaled", x1: 0.596, y1: 0.268, x2: 0.6, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln220.morphTo({ mode: "scaled", x1: 0.6, y1: 0.274, x2: 0.593, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln221.morphTo({ mode: "scaled", x1: 0.593, y1: 0.274, x2: 0.589, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln222.morphTo({ mode: "scaled", x1: 0.589, y1: 0.281, x2: 0.593, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln223.morphTo({ mode: "scaled", x1: 0.593, y1: 0.287, x2: 0.6, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln224.morphTo({ mode: "scaled", x1: 0.6, y1: 0.287, x2: 0.596, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln225.morphTo({ mode: "scaled", x1: 0.596, y1: 0.294, x2: 0.6, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln226.morphTo({ mode: "scaled", x1: 0.6, y1: 0.3, x2: 0.607, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln227.morphTo({ mode: "scaled", x1: 0.607, y1: 0.3, x2: 0.611, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln228.morphTo({ mode: "scaled", x1: 0.611, y1: 0.294, x2: 0.615, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln229.morphTo({ mode: "scaled", x1: 0.615, y1: 0.3, x2: 0.622, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln230.morphTo({ mode: "scaled", x1: 0.622, y1: 0.3, x2: 0.626, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln231.morphTo({ mode: "scaled", x1: 0.626, y1: 0.294, x2: 0.622, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln232.morphTo({ mode: "scaled", x1: 0.622, y1: 0.287, x2: 0.63, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln233.morphTo({ mode: "scaled", x1: 0.63, y1: 0.287, x2: 0.633, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln234.morphTo({ mode: "scaled", x1: 0.633, y1: 0.281, x2: 0.637, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln235.morphTo({ mode: "scaled", x1: 0.637, y1: 0.287, x2: 0.644, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln236.morphTo({ mode: "scaled", x1: 0.644, y1: 0.287, x2: 0.641, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln237.morphTo({ mode: "scaled", x1: 0.641, y1: 0.294, x2: 0.644, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln238.morphTo({ mode: "scaled", x1: 0.644, y1: 0.3, x2: 0.652, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln239.morphTo({ mode: "scaled", x1: 0.652, y1: 0.3, x2: 0.656, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln240.morphTo({ mode: "scaled", x1: 0.656, y1: 0.294, x2: 0.659, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln241.morphTo({ mode: "scaled", x1: 0.659, y1: 0.3, x2: 0.667, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln242.morphTo({ mode: "scaled", x1: 0.667, y1: 0.3, x2: 0.67, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln243.morphTo({ mode: "scaled", x1: 0.67, y1: 0.294, x2: 0.667, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln244.morphTo({ mode: "scaled", x1: 0.667, y1: 0.287, x2: 0.674, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln245.morphTo({ mode: "scaled", x1: 0.674, y1: 0.287, x2: 0.678, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln246.morphTo({ mode: "scaled", x1: 0.678, y1: 0.281, x2: 0.674, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln247.morphTo({ mode: "scaled", x1: 0.674, y1: 0.274, x2: 0.667, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln248.morphTo({ mode: "scaled", x1: 0.667, y1: 0.274, x2: 0.67, y2: 0.268 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln249.morphTo({ mode: "scaled", x1: 0.67, y1: 0.268, x2: 0.667, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln250.morphTo({ mode: "scaled", x1: 0.667, y1: 0.262, x2: 0.674, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln251.morphTo({ mode: "scaled", x1: 0.674, y1: 0.262, x2: 0.678, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln252.morphTo({ mode: "scaled", x1: 0.678, y1: 0.255, x2: 0.681, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln253.morphTo({ mode: "scaled", x1: 0.681, y1: 0.262, x2: 0.689, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln254.morphTo({ mode: "scaled", x1: 0.689, y1: 0.262, x2: 0.693, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln255.morphTo({ mode: "scaled", x1: 0.693, y1: 0.255, x2: 0.689, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln256.morphTo({ mode: "scaled", x1: 0.689, y1: 0.249, x2: 0.696, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln257.morphTo({ mode: "scaled", x1: 0.696, y1: 0.249, x2: 0.7, y2: 0.242 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln258.morphTo({ mode: "scaled", x1: 0.7, y1: 0.242, x2: 0.704, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln259.morphTo({ mode: "scaled", x1: 0.704, y1: 0.249, x2: 0.711, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln260.morphTo({ mode: "scaled", x1: 0.711, y1: 0.249, x2: 0.707, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln261.morphTo({ mode: "scaled", x1: 0.707, y1: 0.255, x2: 0.711, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln262.morphTo({ mode: "scaled", x1: 0.711, y1: 0.262, x2: 0.719, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln263.morphTo({ mode: "scaled", x1: 0.719, y1: 0.262, x2: 0.722, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln264.morphTo({ mode: "scaled", x1: 0.722, y1: 0.255, x2: 0.726, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln265.morphTo({ mode: "scaled", x1: 0.726, y1: 0.262, x2: 0.733, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln266.morphTo({ mode: "scaled", x1: 0.733, y1: 0.262, x2: 0.73, y2: 0.268 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln267.morphTo({ mode: "scaled", x1: 0.73, y1: 0.268, x2: 0.733, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln268.morphTo({ mode: "scaled", x1: 0.733, y1: 0.274, x2: 0.726, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln269.morphTo({ mode: "scaled", x1: 0.726, y1: 0.274, x2: 0.722, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln270.morphTo({ mode: "scaled", x1: 0.722, y1: 0.281, x2: 0.726, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln271.morphTo({ mode: "scaled", x1: 0.726, y1: 0.287, x2: 0.733, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln272.morphTo({ mode: "scaled", x1: 0.733, y1: 0.287, x2: 0.73, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln273.morphTo({ mode: "scaled", x1: 0.73, y1: 0.294, x2: 0.733, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln274.morphTo({ mode: "scaled", x1: 0.733, y1: 0.3, x2: 0.741, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln275.morphTo({ mode: "scaled", x1: 0.741, y1: 0.3, x2: 0.744, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln276.morphTo({ mode: "scaled", x1: 0.744, y1: 0.294, x2: 0.748, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln277.morphTo({ mode: "scaled", x1: 0.748, y1: 0.3, x2: 0.756, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln278.morphTo({ mode: "scaled", x1: 0.756, y1: 0.3, x2: 0.759, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln279.morphTo({ mode: "scaled", x1: 0.759, y1: 0.294, x2: 0.756, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln280.morphTo({ mode: "scaled", x1: 0.756, y1: 0.287, x2: 0.763, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln281.morphTo({ mode: "scaled", x1: 0.763, y1: 0.287, x2: 0.767, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln282.morphTo({ mode: "scaled", x1: 0.767, y1: 0.281, x2: 0.77, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln283.morphTo({ mode: "scaled", x1: 0.77, y1: 0.287, x2: 0.778, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln284.morphTo({ mode: "scaled", x1: 0.778, y1: 0.287, x2: 0.774, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln285.morphTo({ mode: "scaled", x1: 0.774, y1: 0.294, x2: 0.778, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln286.morphTo({ mode: "scaled", x1: 0.778, y1: 0.3, x2: 0.785, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln287.morphTo({ mode: "scaled", x1: 0.785, y1: 0.3, x2: 0.789, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln288.morphTo({ mode: "scaled", x1: 0.789, y1: 0.294, x2: 0.793, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln289.morphTo({ mode: "scaled", x1: 0.793, y1: 0.3, x2: 0.8, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln290.morphTo({ mode: "scaled", x1: 0.8, y1: 0.3, x2: 0.796, y2: 0.306 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln291.morphTo({ mode: "scaled", x1: 0.796, y1: 0.306, x2: 0.8, y2: 0.313 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln292.morphTo({ mode: "scaled", x1: 0.8, y1: 0.313, x2: 0.793, y2: 0.313 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln293.morphTo({ mode: "scaled", x1: 0.793, y1: 0.313, x2: 0.789, y2: 0.319 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln294.morphTo({ mode: "scaled", x1: 0.789, y1: 0.319, x2: 0.793, y2: 0.326 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln295.morphTo({ mode: "scaled", x1: 0.793, y1: 0.326, x2: 0.8, y2: 0.326 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln296.morphTo({ mode: "scaled", x1: 0.8, y1: 0.326, x2: 0.796, y2: 0.332 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln297.morphTo({ mode: "scaled", x1: 0.796, y1: 0.332, x2: 0.8, y2: 0.338 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln298.morphTo({ mode: "scaled", x1: 0.8, y1: 0.338, x2: 0.793, y2: 0.338 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln299.morphTo({ mode: "scaled", x1: 0.793, y1: 0.338, x2: 0.789, y2: 0.345 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln300.morphTo({ mode: "scaled", x1: 0.789, y1: 0.345, x2: 0.785, y2: 0.338 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln301.morphTo({ mode: "scaled", x1: 0.785, y1: 0.338, x2: 0.778, y2: 0.338 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln302.morphTo({ mode: "scaled", x1: 0.778, y1: 0.338, x2: 0.774, y2: 0.345 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln303.morphTo({ mode: "scaled", x1: 0.774, y1: 0.345, x2: 0.778, y2: 0.351 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln304.morphTo({ mode: "scaled", x1: 0.778, y1: 0.351, x2: 0.77, y2: 0.351 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln305.morphTo({ mode: "scaled", x1: 0.77, y1: 0.351, x2: 0.767, y2: 0.358 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln306.morphTo({ mode: "scaled", x1: 0.767, y1: 0.358, x2: 0.77, y2: 0.364 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln307.morphTo({ mode: "scaled", x1: 0.77, y1: 0.364, x2: 0.778, y2: 0.364 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln308.morphTo({ mode: "scaled", x1: 0.778, y1: 0.364, x2: 0.774, y2: 0.371 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln309.morphTo({ mode: "scaled", x1: 0.774, y1: 0.371, x2: 0.778, y2: 0.377 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln310.morphTo({ mode: "scaled", x1: 0.778, y1: 0.377, x2: 0.785, y2: 0.377 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln311.morphTo({ mode: "scaled", x1: 0.785, y1: 0.377, x2: 0.789, y2: 0.371 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln312.morphTo({ mode: "scaled", x1: 0.789, y1: 0.371, x2: 0.793, y2: 0.377 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln313.morphTo({ mode: "scaled", x1: 0.793, y1: 0.377, x2: 0.8, y2: 0.377 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln314.morphTo({ mode: "scaled", x1: 0.8, y1: 0.377, x2: 0.796, y2: 0.383 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln315.morphTo({ mode: "scaled", x1: 0.796, y1: 0.383, x2: 0.8, y2: 0.39 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln316.morphTo({ mode: "scaled", x1: 0.8, y1: 0.39, x2: 0.793, y2: 0.39 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln317.morphTo({ mode: "scaled", x1: 0.793, y1: 0.39, x2: 0.789, y2: 0.396 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln318.morphTo({ mode: "scaled", x1: 0.789, y1: 0.396, x2: 0.793, y2: 0.403 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln319.morphTo({ mode: "scaled", x1: 0.793, y1: 0.403, x2: 0.8, y2: 0.403 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln320.morphTo({ mode: "scaled", x1: 0.8, y1: 0.403, x2: 0.796, y2: 0.409 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln321.morphTo({ mode: "scaled", x1: 0.796, y1: 0.409, x2: 0.8, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln322.morphTo({ mode: "scaled", x1: 0.8, y1: 0.415, x2: 0.793, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln323.morphTo({ mode: "scaled", x1: 0.793, y1: 0.415, x2: 0.789, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln324.morphTo({ mode: "scaled", x1: 0.789, y1: 0.422, x2: 0.785, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln325.morphTo({ mode: "scaled", x1: 0.785, y1: 0.415, x2: 0.778, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln326.morphTo({ mode: "scaled", x1: 0.778, y1: 0.415, x2: 0.774, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln327.morphTo({ mode: "scaled", x1: 0.774, y1: 0.422, x2: 0.778, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln328.morphTo({ mode: "scaled", x1: 0.778, y1: 0.428, x2: 0.77, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln329.morphTo({ mode: "scaled", x1: 0.77, y1: 0.428, x2: 0.767, y2: 0.435 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln330.morphTo({ mode: "scaled", x1: 0.767, y1: 0.435, x2: 0.763, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln331.morphTo({ mode: "scaled", x1: 0.763, y1: 0.428, x2: 0.756, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln332.morphTo({ mode: "scaled", x1: 0.756, y1: 0.428, x2: 0.759, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln333.morphTo({ mode: "scaled", x1: 0.759, y1: 0.422, x2: 0.756, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln334.morphTo({ mode: "scaled", x1: 0.756, y1: 0.415, x2: 0.748, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln335.morphTo({ mode: "scaled", x1: 0.748, y1: 0.415, x2: 0.744, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln336.morphTo({ mode: "scaled", x1: 0.744, y1: 0.422, x2: 0.741, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln337.morphTo({ mode: "scaled", x1: 0.741, y1: 0.415, x2: 0.733, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln338.morphTo({ mode: "scaled", x1: 0.733, y1: 0.415, x2: 0.73, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln339.morphTo({ mode: "scaled", x1: 0.73, y1: 0.422, x2: 0.733, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln340.morphTo({ mode: "scaled", x1: 0.733, y1: 0.428, x2: 0.726, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln341.morphTo({ mode: "scaled", x1: 0.726, y1: 0.428, x2: 0.722, y2: 0.435 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln342.morphTo({ mode: "scaled", x1: 0.722, y1: 0.435, x2: 0.726, y2: 0.441 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln343.morphTo({ mode: "scaled", x1: 0.726, y1: 0.441, x2: 0.733, y2: 0.441 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln344.morphTo({ mode: "scaled", x1: 0.733, y1: 0.441, x2: 0.73, y2: 0.448 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln345.morphTo({ mode: "scaled", x1: 0.73, y1: 0.448, x2: 0.733, y2: 0.454 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln346.morphTo({ mode: "scaled", x1: 0.733, y1: 0.454, x2: 0.726, y2: 0.454 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln347.morphTo({ mode: "scaled", x1: 0.726, y1: 0.454, x2: 0.722, y2: 0.46 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln348.morphTo({ mode: "scaled", x1: 0.722, y1: 0.46, x2: 0.719, y2: 0.454 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln349.morphTo({ mode: "scaled", x1: 0.719, y1: 0.454, x2: 0.711, y2: 0.454 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln350.morphTo({ mode: "scaled", x1: 0.711, y1: 0.454, x2: 0.707, y2: 0.46 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln351.morphTo({ mode: "scaled", x1: 0.707, y1: 0.46, x2: 0.711, y2: 0.467 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln352.morphTo({ mode: "scaled", x1: 0.711, y1: 0.467, x2: 0.704, y2: 0.467 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln353.morphTo({ mode: "scaled", x1: 0.704, y1: 0.467, x2: 0.7, y2: 0.473 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln354.morphTo({ mode: "scaled", x1: 0.7, y1: 0.473, x2: 0.704, y2: 0.48 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln355.morphTo({ mode: "scaled", x1: 0.704, y1: 0.48, x2: 0.711, y2: 0.48 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln356.morphTo({ mode: "scaled", x1: 0.711, y1: 0.48, x2: 0.707, y2: 0.486 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln357.morphTo({ mode: "scaled", x1: 0.707, y1: 0.486, x2: 0.711, y2: 0.492 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln358.morphTo({ mode: "scaled", x1: 0.711, y1: 0.492, x2: 0.719, y2: 0.492 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln359.morphTo({ mode: "scaled", x1: 0.719, y1: 0.492, x2: 0.722, y2: 0.486 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln360.morphTo({ mode: "scaled", x1: 0.722, y1: 0.486, x2: 0.726, y2: 0.492 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln361.morphTo({ mode: "scaled", x1: 0.726, y1: 0.492, x2: 0.733, y2: 0.492 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln362.morphTo({ mode: "scaled", x1: 0.733, y1: 0.492, x2: 0.73, y2: 0.499 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln363.morphTo({ mode: "scaled", x1: 0.73, y1: 0.499, x2: 0.733, y2: 0.505 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln364.morphTo({ mode: "scaled", x1: 0.733, y1: 0.505, x2: 0.726, y2: 0.505 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln365.morphTo({ mode: "scaled", x1: 0.726, y1: 0.505, x2: 0.722, y2: 0.512 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln366.morphTo({ mode: "scaled", x1: 0.722, y1: 0.512, x2: 0.726, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln367.morphTo({ mode: "scaled", x1: 0.726, y1: 0.518, x2: 0.733, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln368.morphTo({ mode: "scaled", x1: 0.733, y1: 0.518, x2: 0.73, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln369.morphTo({ mode: "scaled", x1: 0.73, y1: 0.525, x2: 0.733, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln370.morphTo({ mode: "scaled", x1: 0.733, y1: 0.531, x2: 0.741, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln371.morphTo({ mode: "scaled", x1: 0.741, y1: 0.531, x2: 0.744, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln372.morphTo({ mode: "scaled", x1: 0.744, y1: 0.525, x2: 0.748, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln373.morphTo({ mode: "scaled", x1: 0.748, y1: 0.531, x2: 0.756, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln374.morphTo({ mode: "scaled", x1: 0.756, y1: 0.531, x2: 0.759, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln375.morphTo({ mode: "scaled", x1: 0.759, y1: 0.525, x2: 0.756, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln376.morphTo({ mode: "scaled", x1: 0.756, y1: 0.518, x2: 0.763, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln377.morphTo({ mode: "scaled", x1: 0.763, y1: 0.518, x2: 0.767, y2: 0.512 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln378.morphTo({ mode: "scaled", x1: 0.767, y1: 0.512, x2: 0.77, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln379.morphTo({ mode: "scaled", x1: 0.77, y1: 0.518, x2: 0.778, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln380.morphTo({ mode: "scaled", x1: 0.778, y1: 0.518, x2: 0.774, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln381.morphTo({ mode: "scaled", x1: 0.774, y1: 0.525, x2: 0.778, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln382.morphTo({ mode: "scaled", x1: 0.778, y1: 0.531, x2: 0.785, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln383.morphTo({ mode: "scaled", x1: 0.785, y1: 0.531, x2: 0.789, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln384.morphTo({ mode: "scaled", x1: 0.789, y1: 0.525, x2: 0.793, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln385.morphTo({ mode: "scaled", x1: 0.793, y1: 0.531, x2: 0.8, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln386.morphTo({ mode: "scaled", x1: 0.8, y1: 0.531, x2: 0.796, y2: 0.537 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln387.morphTo({ mode: "scaled", x1: 0.796, y1: 0.537, x2: 0.8, y2: 0.544 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln388.morphTo({ mode: "scaled", x1: 0.8, y1: 0.544, x2: 0.793, y2: 0.544 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln389.morphTo({ mode: "scaled", x1: 0.793, y1: 0.544, x2: 0.789, y2: 0.55 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln390.morphTo({ mode: "scaled", x1: 0.789, y1: 0.55, x2: 0.793, y2: 0.557 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln391.morphTo({ mode: "scaled", x1: 0.793, y1: 0.557, x2: 0.8, y2: 0.557 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln392.morphTo({ mode: "scaled", x1: 0.8, y1: 0.557, x2: 0.796, y2: 0.563 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln393.morphTo({ mode: "scaled", x1: 0.796, y1: 0.563, x2: 0.8, y2: 0.569 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln394.morphTo({ mode: "scaled", x1: 0.8, y1: 0.569, x2: 0.793, y2: 0.569 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln395.morphTo({ mode: "scaled", x1: 0.793, y1: 0.569, x2: 0.789, y2: 0.576 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln396.morphTo({ mode: "scaled", x1: 0.789, y1: 0.576, x2: 0.785, y2: 0.569 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln397.morphTo({ mode: "scaled", x1: 0.785, y1: 0.569, x2: 0.778, y2: 0.569 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln398.morphTo({ mode: "scaled", x1: 0.778, y1: 0.569, x2: 0.774, y2: 0.576 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln399.morphTo({ mode: "scaled", x1: 0.774, y1: 0.576, x2: 0.778, y2: 0.582 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln400.morphTo({ mode: "scaled", x1: 0.778, y1: 0.582, x2: 0.77, y2: 0.582 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln401.morphTo({ mode: "scaled", x1: 0.77, y1: 0.582, x2: 0.767, y2: 0.589 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln402.morphTo({ mode: "scaled", x1: 0.767, y1: 0.589, x2: 0.77, y2: 0.595 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln403.morphTo({ mode: "scaled", x1: 0.77, y1: 0.595, x2: 0.778, y2: 0.595 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln404.morphTo({ mode: "scaled", x1: 0.778, y1: 0.595, x2: 0.774, y2: 0.602 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln405.morphTo({ mode: "scaled", x1: 0.774, y1: 0.602, x2: 0.778, y2: 0.608 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln406.morphTo({ mode: "scaled", x1: 0.778, y1: 0.608, x2: 0.785, y2: 0.608 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln407.morphTo({ mode: "scaled", x1: 0.785, y1: 0.608, x2: 0.789, y2: 0.602 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln408.morphTo({ mode: "scaled", x1: 0.789, y1: 0.602, x2: 0.793, y2: 0.608 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln409.morphTo({ mode: "scaled", x1: 0.793, y1: 0.608, x2: 0.8, y2: 0.608 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln410.morphTo({ mode: "scaled", x1: 0.8, y1: 0.608, x2: 0.796, y2: 0.614 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln411.morphTo({ mode: "scaled", x1: 0.796, y1: 0.614, x2: 0.8, y2: 0.621 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln412.morphTo({ mode: "scaled", x1: 0.8, y1: 0.621, x2: 0.793, y2: 0.621 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln413.morphTo({ mode: "scaled", x1: 0.793, y1: 0.621, x2: 0.789, y2: 0.627 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln414.morphTo({ mode: "scaled", x1: 0.789, y1: 0.627, x2: 0.793, y2: 0.634 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln415.morphTo({ mode: "scaled", x1: 0.793, y1: 0.634, x2: 0.8, y2: 0.634 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln416.morphTo({ mode: "scaled", x1: 0.8, y1: 0.634, x2: 0.796, y2: 0.64 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln417.morphTo({ mode: "scaled", x1: 0.796, y1: 0.64, x2: 0.8, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln418.morphTo({ mode: "scaled", x1: 0.8, y1: 0.646, x2: 0.793, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln419.morphTo({ mode: "scaled", x1: 0.793, y1: 0.646, x2: 0.789, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln420.morphTo({ mode: "scaled", x1: 0.789, y1: 0.653, x2: 0.785, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln421.morphTo({ mode: "scaled", x1: 0.785, y1: 0.646, x2: 0.778, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln422.morphTo({ mode: "scaled", x1: 0.778, y1: 0.646, x2: 0.774, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln423.morphTo({ mode: "scaled", x1: 0.774, y1: 0.653, x2: 0.778, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln424.morphTo({ mode: "scaled", x1: 0.778, y1: 0.659, x2: 0.77, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln425.morphTo({ mode: "scaled", x1: 0.77, y1: 0.659, x2: 0.767, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln426.morphTo({ mode: "scaled", x1: 0.767, y1: 0.666, x2: 0.763, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln427.morphTo({ mode: "scaled", x1: 0.763, y1: 0.659, x2: 0.756, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln428.morphTo({ mode: "scaled", x1: 0.756, y1: 0.659, x2: 0.759, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln429.morphTo({ mode: "scaled", x1: 0.759, y1: 0.653, x2: 0.756, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln430.morphTo({ mode: "scaled", x1: 0.756, y1: 0.646, x2: 0.748, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln431.morphTo({ mode: "scaled", x1: 0.748, y1: 0.646, x2: 0.744, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln432.morphTo({ mode: "scaled", x1: 0.744, y1: 0.653, x2: 0.741, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln433.morphTo({ mode: "scaled", x1: 0.741, y1: 0.646, x2: 0.733, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln434.morphTo({ mode: "scaled", x1: 0.733, y1: 0.646, x2: 0.73, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln435.morphTo({ mode: "scaled", x1: 0.73, y1: 0.653, x2: 0.733, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln436.morphTo({ mode: "scaled", x1: 0.733, y1: 0.659, x2: 0.726, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln437.morphTo({ mode: "scaled", x1: 0.726, y1: 0.659, x2: 0.722, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln438.morphTo({ mode: "scaled", x1: 0.722, y1: 0.666, x2: 0.726, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln439.morphTo({ mode: "scaled", x1: 0.726, y1: 0.672, x2: 0.733, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln440.morphTo({ mode: "scaled", x1: 0.733, y1: 0.672, x2: 0.73, y2: 0.678 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln441.morphTo({ mode: "scaled", x1: 0.73, y1: 0.678, x2: 0.733, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln442.morphTo({ mode: "scaled", x1: 0.733, y1: 0.685, x2: 0.726, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln443.morphTo({ mode: "scaled", x1: 0.726, y1: 0.685, x2: 0.722, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln444.morphTo({ mode: "scaled", x1: 0.722, y1: 0.691, x2: 0.719, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln445.morphTo({ mode: "scaled", x1: 0.719, y1: 0.685, x2: 0.711, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln446.morphTo({ mode: "scaled", x1: 0.711, y1: 0.685, x2: 0.707, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln447.morphTo({ mode: "scaled", x1: 0.707, y1: 0.691, x2: 0.711, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln448.morphTo({ mode: "scaled", x1: 0.711, y1: 0.698, x2: 0.704, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln449.morphTo({ mode: "scaled", x1: 0.704, y1: 0.698, x2: 0.7, y2: 0.704 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln450.morphTo({ mode: "scaled", x1: 0.7, y1: 0.704, x2: 0.696, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln451.morphTo({ mode: "scaled", x1: 0.696, y1: 0.698, x2: 0.689, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln452.morphTo({ mode: "scaled", x1: 0.689, y1: 0.698, x2: 0.693, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln453.morphTo({ mode: "scaled", x1: 0.693, y1: 0.691, x2: 0.689, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln454.morphTo({ mode: "scaled", x1: 0.689, y1: 0.685, x2: 0.681, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln455.morphTo({ mode: "scaled", x1: 0.681, y1: 0.685, x2: 0.678, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln456.morphTo({ mode: "scaled", x1: 0.678, y1: 0.691, x2: 0.674, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln457.morphTo({ mode: "scaled", x1: 0.674, y1: 0.685, x2: 0.667, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln458.morphTo({ mode: "scaled", x1: 0.667, y1: 0.685, x2: 0.67, y2: 0.678 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln459.morphTo({ mode: "scaled", x1: 0.67, y1: 0.678, x2: 0.667, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln460.morphTo({ mode: "scaled", x1: 0.667, y1: 0.672, x2: 0.674, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln461.morphTo({ mode: "scaled", x1: 0.674, y1: 0.672, x2: 0.678, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln462.morphTo({ mode: "scaled", x1: 0.678, y1: 0.666, x2: 0.674, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln463.morphTo({ mode: "scaled", x1: 0.674, y1: 0.659, x2: 0.667, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln464.morphTo({ mode: "scaled", x1: 0.667, y1: 0.659, x2: 0.67, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln465.morphTo({ mode: "scaled", x1: 0.67, y1: 0.653, x2: 0.667, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln466.morphTo({ mode: "scaled", x1: 0.667, y1: 0.646, x2: 0.659, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln467.morphTo({ mode: "scaled", x1: 0.659, y1: 0.646, x2: 0.656, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln468.morphTo({ mode: "scaled", x1: 0.656, y1: 0.653, x2: 0.652, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln469.morphTo({ mode: "scaled", x1: 0.652, y1: 0.646, x2: 0.644, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln470.morphTo({ mode: "scaled", x1: 0.644, y1: 0.646, x2: 0.641, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln471.morphTo({ mode: "scaled", x1: 0.641, y1: 0.653, x2: 0.644, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln472.morphTo({ mode: "scaled", x1: 0.644, y1: 0.659, x2: 0.637, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln473.morphTo({ mode: "scaled", x1: 0.637, y1: 0.659, x2: 0.633, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln474.morphTo({ mode: "scaled", x1: 0.633, y1: 0.666, x2: 0.63, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln475.morphTo({ mode: "scaled", x1: 0.63, y1: 0.659, x2: 0.622, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln476.morphTo({ mode: "scaled", x1: 0.622, y1: 0.659, x2: 0.626, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln477.morphTo({ mode: "scaled", x1: 0.626, y1: 0.653, x2: 0.622, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln478.morphTo({ mode: "scaled", x1: 0.622, y1: 0.646, x2: 0.615, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln479.morphTo({ mode: "scaled", x1: 0.615, y1: 0.646, x2: 0.611, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln480.morphTo({ mode: "scaled", x1: 0.611, y1: 0.653, x2: 0.607, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln481.morphTo({ mode: "scaled", x1: 0.607, y1: 0.646, x2: 0.6, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln482.morphTo({ mode: "scaled", x1: 0.6, y1: 0.646, x2: 0.596, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln483.morphTo({ mode: "scaled", x1: 0.596, y1: 0.653, x2: 0.6, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln484.morphTo({ mode: "scaled", x1: 0.6, y1: 0.659, x2: 0.593, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln485.morphTo({ mode: "scaled", x1: 0.593, y1: 0.659, x2: 0.589, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln486.morphTo({ mode: "scaled", x1: 0.589, y1: 0.666, x2: 0.593, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln487.morphTo({ mode: "scaled", x1: 0.593, y1: 0.672, x2: 0.6, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln488.morphTo({ mode: "scaled", x1: 0.6, y1: 0.672, x2: 0.596, y2: 0.678 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln489.morphTo({ mode: "scaled", x1: 0.596, y1: 0.678, x2: 0.6, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln490.morphTo({ mode: "scaled", x1: 0.6, y1: 0.685, x2: 0.593, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln491.morphTo({ mode: "scaled", x1: 0.593, y1: 0.685, x2: 0.589, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln492.morphTo({ mode: "scaled", x1: 0.589, y1: 0.691, x2: 0.585, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln493.morphTo({ mode: "scaled", x1: 0.585, y1: 0.685, x2: 0.578, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln494.morphTo({ mode: "scaled", x1: 0.578, y1: 0.685, x2: 0.574, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln495.morphTo({ mode: "scaled", x1: 0.574, y1: 0.691, x2: 0.578, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln496.morphTo({ mode: "scaled", x1: 0.578, y1: 0.698, x2: 0.57, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln497.morphTo({ mode: "scaled", x1: 0.57, y1: 0.698, x2: 0.567, y2: 0.704 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln498.morphTo({ mode: "scaled", x1: 0.567, y1: 0.704, x2: 0.57, y2: 0.711 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln499.morphTo({ mode: "scaled", x1: 0.57, y1: 0.711, x2: 0.578, y2: 0.711 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln500.morphTo({ mode: "scaled", x1: 0.578, y1: 0.711, x2: 0.574, y2: 0.717 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln501.morphTo({ mode: "scaled", x1: 0.574, y1: 0.717, x2: 0.578, y2: 0.723 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln502.morphTo({ mode: "scaled", x1: 0.578, y1: 0.723, x2: 0.585, y2: 0.723 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln503.morphTo({ mode: "scaled", x1: 0.585, y1: 0.723, x2: 0.589, y2: 0.717 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln504.morphTo({ mode: "scaled", x1: 0.589, y1: 0.717, x2: 0.593, y2: 0.723 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln505.morphTo({ mode: "scaled", x1: 0.593, y1: 0.723, x2: 0.6, y2: 0.723 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln506.morphTo({ mode: "scaled", x1: 0.6, y1: 0.723, x2: 0.596, y2: 0.73 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln507.morphTo({ mode: "scaled", x1: 0.596, y1: 0.73, x2: 0.6, y2: 0.736 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln508.morphTo({ mode: "scaled", x1: 0.6, y1: 0.736, x2: 0.593, y2: 0.736 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln509.morphTo({ mode: "scaled", x1: 0.593, y1: 0.736, x2: 0.589, y2: 0.743 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln510.morphTo({ mode: "scaled", x1: 0.589, y1: 0.743, x2: 0.593, y2: 0.749 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln511.morphTo({ mode: "scaled", x1: 0.593, y1: 0.749, x2: 0.6, y2: 0.749 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln512.morphTo({ mode: "scaled", x1: 0.6, y1: 0.749, x2: 0.596, y2: 0.755 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln513.morphTo({ mode: "scaled", x1: 0.596, y1: 0.755, x2: 0.6, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln514.morphTo({ mode: "scaled", x1: 0.6, y1: 0.762, x2: 0.593, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln515.morphTo({ mode: "scaled", x1: 0.593, y1: 0.762, x2: 0.589, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln516.morphTo({ mode: "scaled", x1: 0.589, y1: 0.768, x2: 0.585, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln517.morphTo({ mode: "scaled", x1: 0.585, y1: 0.762, x2: 0.578, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln518.morphTo({ mode: "scaled", x1: 0.578, y1: 0.762, x2: 0.574, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln519.morphTo({ mode: "scaled", x1: 0.574, y1: 0.768, x2: 0.578, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln520.morphTo({ mode: "scaled", x1: 0.578, y1: 0.775, x2: 0.57, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln521.morphTo({ mode: "scaled", x1: 0.57, y1: 0.775, x2: 0.567, y2: 0.781 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln522.morphTo({ mode: "scaled", x1: 0.567, y1: 0.781, x2: 0.563, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln523.morphTo({ mode: "scaled", x1: 0.563, y1: 0.775, x2: 0.556, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln524.morphTo({ mode: "scaled", x1: 0.556, y1: 0.775, x2: 0.559, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln525.morphTo({ mode: "scaled", x1: 0.559, y1: 0.768, x2: 0.556, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln526.morphTo({ mode: "scaled", x1: 0.556, y1: 0.762, x2: 0.548, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln527.morphTo({ mode: "scaled", x1: 0.548, y1: 0.762, x2: 0.544, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln528.morphTo({ mode: "scaled", x1: 0.544, y1: 0.768, x2: 0.541, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln529.morphTo({ mode: "scaled", x1: 0.541, y1: 0.762, x2: 0.533, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln530.morphTo({ mode: "scaled", x1: 0.533, y1: 0.762, x2: 0.53, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln531.morphTo({ mode: "scaled", x1: 0.53, y1: 0.768, x2: 0.533, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln532.morphTo({ mode: "scaled", x1: 0.533, y1: 0.775, x2: 0.526, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln533.morphTo({ mode: "scaled", x1: 0.526, y1: 0.775, x2: 0.522, y2: 0.781 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln534.morphTo({ mode: "scaled", x1: 0.522, y1: 0.781, x2: 0.526, y2: 0.788 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln535.morphTo({ mode: "scaled", x1: 0.526, y1: 0.788, x2: 0.533, y2: 0.788 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln536.morphTo({ mode: "scaled", x1: 0.533, y1: 0.788, x2: 0.53, y2: 0.794 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln537.morphTo({ mode: "scaled", x1: 0.53, y1: 0.794, x2: 0.533, y2: 0.8 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln538.morphTo({ mode: "scaled", x1: 0.533, y1: 0.8, x2: 0.526, y2: 0.8 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln539.morphTo({ mode: "scaled", x1: 0.526, y1: 0.8, x2: 0.522, y2: 0.807 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln540.morphTo({ mode: "scaled", x1: 0.522, y1: 0.807, x2: 0.519, y2: 0.8 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln541.morphTo({ mode: "scaled", x1: 0.519, y1: 0.8, x2: 0.511, y2: 0.8 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln542.morphTo({ mode: "scaled", x1: 0.511, y1: 0.8, x2: 0.507, y2: 0.807 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln543.morphTo({ mode: "scaled", x1: 0.507, y1: 0.807, x2: 0.511, y2: 0.813 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln544.morphTo({ mode: "scaled", x1: 0.511, y1: 0.813, x2: 0.504, y2: 0.813 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln545.morphTo({ mode: "scaled", x1: 0.504, y1: 0.813, x2: 0.5, y2: 0.82 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln546.morphTo({ mode: "scaled", x1: 0.5, y1: 0.82, x2: 0.496, y2: 0.813 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln547.morphTo({ mode: "scaled", x1: 0.496, y1: 0.813, x2: 0.489, y2: 0.813 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln548.morphTo({ mode: "scaled", x1: 0.489, y1: 0.813, x2: 0.493, y2: 0.807 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln549.morphTo({ mode: "scaled", x1: 0.493, y1: 0.807, x2: 0.489, y2: 0.8 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln550.morphTo({ mode: "scaled", x1: 0.489, y1: 0.8, x2: 0.481, y2: 0.8 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln551.morphTo({ mode: "scaled", x1: 0.481, y1: 0.8, x2: 0.478, y2: 0.807 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln552.morphTo({ mode: "scaled", x1: 0.478, y1: 0.807, x2: 0.474, y2: 0.8 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln553.morphTo({ mode: "scaled", x1: 0.474, y1: 0.8, x2: 0.467, y2: 0.8 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln554.morphTo({ mode: "scaled", x1: 0.467, y1: 0.8, x2: 0.47, y2: 0.794 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln555.morphTo({ mode: "scaled", x1: 0.47, y1: 0.794, x2: 0.467, y2: 0.788 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln556.morphTo({ mode: "scaled", x1: 0.467, y1: 0.788, x2: 0.474, y2: 0.788 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln557.morphTo({ mode: "scaled", x1: 0.474, y1: 0.788, x2: 0.478, y2: 0.781 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln558.morphTo({ mode: "scaled", x1: 0.478, y1: 0.781, x2: 0.474, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln559.morphTo({ mode: "scaled", x1: 0.474, y1: 0.775, x2: 0.467, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln560.morphTo({ mode: "scaled", x1: 0.467, y1: 0.775, x2: 0.47, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln561.morphTo({ mode: "scaled", x1: 0.47, y1: 0.768, x2: 0.467, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln562.morphTo({ mode: "scaled", x1: 0.467, y1: 0.762, x2: 0.459, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln563.morphTo({ mode: "scaled", x1: 0.459, y1: 0.762, x2: 0.456, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln564.morphTo({ mode: "scaled", x1: 0.456, y1: 0.768, x2: 0.452, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln565.morphTo({ mode: "scaled", x1: 0.452, y1: 0.762, x2: 0.444, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln566.morphTo({ mode: "scaled", x1: 0.444, y1: 0.762, x2: 0.441, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln567.morphTo({ mode: "scaled", x1: 0.441, y1: 0.768, x2: 0.444, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln568.morphTo({ mode: "scaled", x1: 0.444, y1: 0.775, x2: 0.437, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln569.morphTo({ mode: "scaled", x1: 0.437, y1: 0.775, x2: 0.433, y2: 0.781 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln570.morphTo({ mode: "scaled", x1: 0.433, y1: 0.781, x2: 0.43, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln571.morphTo({ mode: "scaled", x1: 0.43, y1: 0.775, x2: 0.422, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln572.morphTo({ mode: "scaled", x1: 0.422, y1: 0.775, x2: 0.426, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln573.morphTo({ mode: "scaled", x1: 0.426, y1: 0.768, x2: 0.422, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln574.morphTo({ mode: "scaled", x1: 0.422, y1: 0.762, x2: 0.415, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln575.morphTo({ mode: "scaled", x1: 0.415, y1: 0.762, x2: 0.411, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln576.morphTo({ mode: "scaled", x1: 0.411, y1: 0.768, x2: 0.407, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln577.morphTo({ mode: "scaled", x1: 0.407, y1: 0.762, x2: 0.4, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln578.morphTo({ mode: "scaled", x1: 0.4, y1: 0.762, x2: 0.404, y2: 0.755 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln579.morphTo({ mode: "scaled", x1: 0.404, y1: 0.755, x2: 0.4, y2: 0.749 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln580.morphTo({ mode: "scaled", x1: 0.4, y1: 0.749, x2: 0.407, y2: 0.749 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln581.morphTo({ mode: "scaled", x1: 0.407, y1: 0.749, x2: 0.411, y2: 0.743 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln582.morphTo({ mode: "scaled", x1: 0.411, y1: 0.743, x2: 0.407, y2: 0.736 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln583.morphTo({ mode: "scaled", x1: 0.407, y1: 0.736, x2: 0.4, y2: 0.736 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln584.morphTo({ mode: "scaled", x1: 0.4, y1: 0.736, x2: 0.404, y2: 0.73 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln585.morphTo({ mode: "scaled", x1: 0.404, y1: 0.73, x2: 0.4, y2: 0.723 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln586.morphTo({ mode: "scaled", x1: 0.4, y1: 0.723, x2: 0.407, y2: 0.723 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln587.morphTo({ mode: "scaled", x1: 0.407, y1: 0.723, x2: 0.411, y2: 0.717 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln588.morphTo({ mode: "scaled", x1: 0.411, y1: 0.717, x2: 0.415, y2: 0.723 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln589.morphTo({ mode: "scaled", x1: 0.415, y1: 0.723, x2: 0.422, y2: 0.723 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln590.morphTo({ mode: "scaled", x1: 0.422, y1: 0.723, x2: 0.426, y2: 0.717 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln591.morphTo({ mode: "scaled", x1: 0.426, y1: 0.717, x2: 0.422, y2: 0.711 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln592.morphTo({ mode: "scaled", x1: 0.422, y1: 0.711, x2: 0.43, y2: 0.711 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln593.morphTo({ mode: "scaled", x1: 0.43, y1: 0.711, x2: 0.433, y2: 0.704 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln594.morphTo({ mode: "scaled", x1: 0.433, y1: 0.704, x2: 0.43, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln595.morphTo({ mode: "scaled", x1: 0.43, y1: 0.698, x2: 0.422, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln596.morphTo({ mode: "scaled", x1: 0.422, y1: 0.698, x2: 0.426, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln597.morphTo({ mode: "scaled", x1: 0.426, y1: 0.691, x2: 0.422, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln598.morphTo({ mode: "scaled", x1: 0.422, y1: 0.685, x2: 0.415, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln599.morphTo({ mode: "scaled", x1: 0.415, y1: 0.685, x2: 0.411, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln600.morphTo({ mode: "scaled", x1: 0.411, y1: 0.691, x2: 0.407, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln601.morphTo({ mode: "scaled", x1: 0.407, y1: 0.685, x2: 0.4, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln602.morphTo({ mode: "scaled", x1: 0.4, y1: 0.685, x2: 0.404, y2: 0.678 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln603.morphTo({ mode: "scaled", x1: 0.404, y1: 0.678, x2: 0.4, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln604.morphTo({ mode: "scaled", x1: 0.4, y1: 0.672, x2: 0.407, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln605.morphTo({ mode: "scaled", x1: 0.407, y1: 0.672, x2: 0.411, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln606.morphTo({ mode: "scaled", x1: 0.411, y1: 0.666, x2: 0.407, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln607.morphTo({ mode: "scaled", x1: 0.407, y1: 0.659, x2: 0.4, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln608.morphTo({ mode: "scaled", x1: 0.4, y1: 0.659, x2: 0.404, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln609.morphTo({ mode: "scaled", x1: 0.404, y1: 0.653, x2: 0.4, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln610.morphTo({ mode: "scaled", x1: 0.4, y1: 0.646, x2: 0.393, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln611.morphTo({ mode: "scaled", x1: 0.393, y1: 0.646, x2: 0.389, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln612.morphTo({ mode: "scaled", x1: 0.389, y1: 0.653, x2: 0.385, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln613.morphTo({ mode: "scaled", x1: 0.385, y1: 0.646, x2: 0.378, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln614.morphTo({ mode: "scaled", x1: 0.378, y1: 0.646, x2: 0.374, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln615.morphTo({ mode: "scaled", x1: 0.374, y1: 0.653, x2: 0.378, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln616.morphTo({ mode: "scaled", x1: 0.378, y1: 0.659, x2: 0.37, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln617.morphTo({ mode: "scaled", x1: 0.37, y1: 0.659, x2: 0.367, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln618.morphTo({ mode: "scaled", x1: 0.367, y1: 0.666, x2: 0.363, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln619.morphTo({ mode: "scaled", x1: 0.363, y1: 0.659, x2: 0.356, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln620.morphTo({ mode: "scaled", x1: 0.356, y1: 0.659, x2: 0.359, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln621.morphTo({ mode: "scaled", x1: 0.359, y1: 0.653, x2: 0.356, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln622.morphTo({ mode: "scaled", x1: 0.356, y1: 0.646, x2: 0.348, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln623.morphTo({ mode: "scaled", x1: 0.348, y1: 0.646, x2: 0.344, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln624.morphTo({ mode: "scaled", x1: 0.344, y1: 0.653, x2: 0.341, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln625.morphTo({ mode: "scaled", x1: 0.341, y1: 0.646, x2: 0.333, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln626.morphTo({ mode: "scaled", x1: 0.333, y1: 0.646, x2: 0.33, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln627.morphTo({ mode: "scaled", x1: 0.33, y1: 0.653, x2: 0.333, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln628.morphTo({ mode: "scaled", x1: 0.333, y1: 0.659, x2: 0.326, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln629.morphTo({ mode: "scaled", x1: 0.326, y1: 0.659, x2: 0.322, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln630.morphTo({ mode: "scaled", x1: 0.322, y1: 0.666, x2: 0.326, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln631.morphTo({ mode: "scaled", x1: 0.326, y1: 0.672, x2: 0.333, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln632.morphTo({ mode: "scaled", x1: 0.333, y1: 0.672, x2: 0.33, y2: 0.678 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln633.morphTo({ mode: "scaled", x1: 0.33, y1: 0.678, x2: 0.333, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln634.morphTo({ mode: "scaled", x1: 0.333, y1: 0.685, x2: 0.326, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln635.morphTo({ mode: "scaled", x1: 0.326, y1: 0.685, x2: 0.322, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln636.morphTo({ mode: "scaled", x1: 0.322, y1: 0.691, x2: 0.319, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln637.morphTo({ mode: "scaled", x1: 0.319, y1: 0.685, x2: 0.311, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln638.morphTo({ mode: "scaled", x1: 0.311, y1: 0.685, x2: 0.307, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln639.morphTo({ mode: "scaled", x1: 0.307, y1: 0.691, x2: 0.311, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln640.morphTo({ mode: "scaled", x1: 0.311, y1: 0.698, x2: 0.304, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln641.morphTo({ mode: "scaled", x1: 0.304, y1: 0.698, x2: 0.3, y2: 0.704 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln642.morphTo({ mode: "scaled", x1: 0.3, y1: 0.704, x2: 0.296, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln643.morphTo({ mode: "scaled", x1: 0.296, y1: 0.698, x2: 0.289, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln644.morphTo({ mode: "scaled", x1: 0.289, y1: 0.698, x2: 0.293, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln645.morphTo({ mode: "scaled", x1: 0.293, y1: 0.691, x2: 0.289, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln646.morphTo({ mode: "scaled", x1: 0.289, y1: 0.685, x2: 0.281, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln647.morphTo({ mode: "scaled", x1: 0.281, y1: 0.685, x2: 0.278, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln648.morphTo({ mode: "scaled", x1: 0.278, y1: 0.691, x2: 0.274, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln649.morphTo({ mode: "scaled", x1: 0.274, y1: 0.685, x2: 0.267, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln650.morphTo({ mode: "scaled", x1: 0.267, y1: 0.685, x2: 0.27, y2: 0.678 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln651.morphTo({ mode: "scaled", x1: 0.27, y1: 0.678, x2: 0.267, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln652.morphTo({ mode: "scaled", x1: 0.267, y1: 0.672, x2: 0.274, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln653.morphTo({ mode: "scaled", x1: 0.274, y1: 0.672, x2: 0.278, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln654.morphTo({ mode: "scaled", x1: 0.278, y1: 0.666, x2: 0.274, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln655.morphTo({ mode: "scaled", x1: 0.274, y1: 0.659, x2: 0.267, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln656.morphTo({ mode: "scaled", x1: 0.267, y1: 0.659, x2: 0.27, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln657.morphTo({ mode: "scaled", x1: 0.27, y1: 0.653, x2: 0.267, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln658.morphTo({ mode: "scaled", x1: 0.267, y1: 0.646, x2: 0.259, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln659.morphTo({ mode: "scaled", x1: 0.259, y1: 0.646, x2: 0.256, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln660.morphTo({ mode: "scaled", x1: 0.256, y1: 0.653, x2: 0.252, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln661.morphTo({ mode: "scaled", x1: 0.252, y1: 0.646, x2: 0.244, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln662.morphTo({ mode: "scaled", x1: 0.244, y1: 0.646, x2: 0.241, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln663.morphTo({ mode: "scaled", x1: 0.241, y1: 0.653, x2: 0.244, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln664.morphTo({ mode: "scaled", x1: 0.244, y1: 0.659, x2: 0.237, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln665.morphTo({ mode: "scaled", x1: 0.237, y1: 0.659, x2: 0.233, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln666.morphTo({ mode: "scaled", x1: 0.233, y1: 0.666, x2: 0.23, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln667.morphTo({ mode: "scaled", x1: 0.23, y1: 0.659, x2: 0.222, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln668.morphTo({ mode: "scaled", x1: 0.222, y1: 0.659, x2: 0.226, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln669.morphTo({ mode: "scaled", x1: 0.226, y1: 0.653, x2: 0.222, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln670.morphTo({ mode: "scaled", x1: 0.222, y1: 0.646, x2: 0.215, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln671.morphTo({ mode: "scaled", x1: 0.215, y1: 0.646, x2: 0.211, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln672.morphTo({ mode: "scaled", x1: 0.211, y1: 0.653, x2: 0.207, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln673.morphTo({ mode: "scaled", x1: 0.207, y1: 0.646, x2: 0.2, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln674.morphTo({ mode: "scaled", x1: 0.2, y1: 0.646, x2: 0.204, y2: 0.64 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln675.morphTo({ mode: "scaled", x1: 0.204, y1: 0.64, x2: 0.2, y2: 0.634 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln676.morphTo({ mode: "scaled", x1: 0.2, y1: 0.634, x2: 0.207, y2: 0.634 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln677.morphTo({ mode: "scaled", x1: 0.207, y1: 0.634, x2: 0.211, y2: 0.627 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln678.morphTo({ mode: "scaled", x1: 0.211, y1: 0.627, x2: 0.207, y2: 0.621 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln679.morphTo({ mode: "scaled", x1: 0.207, y1: 0.621, x2: 0.2, y2: 0.621 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln680.morphTo({ mode: "scaled", x1: 0.2, y1: 0.621, x2: 0.204, y2: 0.614 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln681.morphTo({ mode: "scaled", x1: 0.204, y1: 0.614, x2: 0.2, y2: 0.608 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln682.morphTo({ mode: "scaled", x1: 0.2, y1: 0.608, x2: 0.207, y2: 0.608 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln683.morphTo({ mode: "scaled", x1: 0.207, y1: 0.608, x2: 0.211, y2: 0.602 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln684.morphTo({ mode: "scaled", x1: 0.211, y1: 0.602, x2: 0.215, y2: 0.608 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln685.morphTo({ mode: "scaled", x1: 0.215, y1: 0.608, x2: 0.222, y2: 0.608 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln686.morphTo({ mode: "scaled", x1: 0.222, y1: 0.608, x2: 0.226, y2: 0.602 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln687.morphTo({ mode: "scaled", x1: 0.226, y1: 0.602, x2: 0.222, y2: 0.595 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln688.morphTo({ mode: "scaled", x1: 0.222, y1: 0.595, x2: 0.23, y2: 0.595 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln689.morphTo({ mode: "scaled", x1: 0.23, y1: 0.595, x2: 0.233, y2: 0.589 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln690.morphTo({ mode: "scaled", x1: 0.233, y1: 0.589, x2: 0.23, y2: 0.582 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln691.morphTo({ mode: "scaled", x1: 0.23, y1: 0.582, x2: 0.222, y2: 0.582 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln692.morphTo({ mode: "scaled", x1: 0.222, y1: 0.582, x2: 0.226, y2: 0.576 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln693.morphTo({ mode: "scaled", x1: 0.226, y1: 0.576, x2: 0.222, y2: 0.569 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln694.morphTo({ mode: "scaled", x1: 0.222, y1: 0.569, x2: 0.215, y2: 0.569 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln695.morphTo({ mode: "scaled", x1: 0.215, y1: 0.569, x2: 0.211, y2: 0.576 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln696.morphTo({ mode: "scaled", x1: 0.211, y1: 0.576, x2: 0.207, y2: 0.569 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln697.morphTo({ mode: "scaled", x1: 0.207, y1: 0.569, x2: 0.2, y2: 0.569 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln698.morphTo({ mode: "scaled", x1: 0.2, y1: 0.569, x2: 0.204, y2: 0.563 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln699.morphTo({ mode: "scaled", x1: 0.204, y1: 0.563, x2: 0.2, y2: 0.557 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln700.morphTo({ mode: "scaled", x1: 0.2, y1: 0.557, x2: 0.207, y2: 0.557 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln701.morphTo({ mode: "scaled", x1: 0.207, y1: 0.557, x2: 0.211, y2: 0.55 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln702.morphTo({ mode: "scaled", x1: 0.211, y1: 0.55, x2: 0.207, y2: 0.544 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln703.morphTo({ mode: "scaled", x1: 0.207, y1: 0.544, x2: 0.2, y2: 0.544 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln704.morphTo({ mode: "scaled", x1: 0.2, y1: 0.544, x2: 0.204, y2: 0.537 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln705.morphTo({ mode: "scaled", x1: 0.204, y1: 0.537, x2: 0.2, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln706.morphTo({ mode: "scaled", x1: 0.2, y1: 0.531, x2: 0.207, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln707.morphTo({ mode: "scaled", x1: 0.207, y1: 0.531, x2: 0.211, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln708.morphTo({ mode: "scaled", x1: 0.211, y1: 0.525, x2: 0.215, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln709.morphTo({ mode: "scaled", x1: 0.215, y1: 0.531, x2: 0.222, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln710.morphTo({ mode: "scaled", x1: 0.222, y1: 0.531, x2: 0.226, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln711.morphTo({ mode: "scaled", x1: 0.226, y1: 0.525, x2: 0.222, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln712.morphTo({ mode: "scaled", x1: 0.222, y1: 0.518, x2: 0.23, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln713.morphTo({ mode: "scaled", x1: 0.23, y1: 0.518, x2: 0.233, y2: 0.512 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln714.morphTo({ mode: "scaled", x1: 0.233, y1: 0.512, x2: 0.237, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln715.morphTo({ mode: "scaled", x1: 0.237, y1: 0.518, x2: 0.244, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln716.morphTo({ mode: "scaled", x1: 0.244, y1: 0.518, x2: 0.241, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln717.morphTo({ mode: "scaled", x1: 0.241, y1: 0.525, x2: 0.244, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln718.morphTo({ mode: "scaled", x1: 0.244, y1: 0.531, x2: 0.252, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln719.morphTo({ mode: "scaled", x1: 0.252, y1: 0.531, x2: 0.256, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln720.morphTo({ mode: "scaled", x1: 0.256, y1: 0.525, x2: 0.259, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln721.morphTo({ mode: "scaled", x1: 0.259, y1: 0.531, x2: 0.267, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln722.morphTo({ mode: "scaled", x1: 0.267, y1: 0.531, x2: 0.27, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln723.morphTo({ mode: "scaled", x1: 0.27, y1: 0.525, x2: 0.267, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln724.morphTo({ mode: "scaled", x1: 0.267, y1: 0.518, x2: 0.274, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln725.morphTo({ mode: "scaled", x1: 0.274, y1: 0.518, x2: 0.278, y2: 0.512 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln726.morphTo({ mode: "scaled", x1: 0.278, y1: 0.512, x2: 0.274, y2: 0.505 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln727.morphTo({ mode: "scaled", x1: 0.274, y1: 0.505, x2: 0.267, y2: 0.505 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln728.morphTo({ mode: "scaled", x1: 0.267, y1: 0.505, x2: 0.27, y2: 0.499 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln729.morphTo({ mode: "scaled", x1: 0.27, y1: 0.499, x2: 0.267, y2: 0.492 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln730.morphTo({ mode: "scaled", x1: 0.267, y1: 0.492, x2: 0.274, y2: 0.492 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln731.morphTo({ mode: "scaled", x1: 0.274, y1: 0.492, x2: 0.278, y2: 0.486 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln732.morphTo({ mode: "scaled", x1: 0.278, y1: 0.486, x2: 0.281, y2: 0.492 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln733.morphTo({ mode: "scaled", x1: 0.281, y1: 0.492, x2: 0.289, y2: 0.492 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln734.morphTo({ mode: "scaled", x1: 0.289, y1: 0.492, x2: 0.293, y2: 0.486 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln735.morphTo({ mode: "scaled", x1: 0.293, y1: 0.486, x2: 0.289, y2: 0.48 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln736.morphTo({ mode: "scaled", x1: 0.289, y1: 0.48, x2: 0.296, y2: 0.48 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln737.morphTo({ mode: "scaled", x1: 0.296, y1: 0.48, x2: 0.3, y2: 0.473 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln738.morphTo({ mode: "scaled", x1: 0.3, y1: 0.473, x2: 0.296, y2: 0.467 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln739.morphTo({ mode: "scaled", x1: 0.296, y1: 0.467, x2: 0.289, y2: 0.467 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln740.morphTo({ mode: "scaled", x1: 0.289, y1: 0.467, x2: 0.293, y2: 0.46 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln741.morphTo({ mode: "scaled", x1: 0.293, y1: 0.46, x2: 0.289, y2: 0.454 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln742.morphTo({ mode: "scaled", x1: 0.289, y1: 0.454, x2: 0.281, y2: 0.454 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln743.morphTo({ mode: "scaled", x1: 0.281, y1: 0.454, x2: 0.278, y2: 0.46 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln744.morphTo({ mode: "scaled", x1: 0.278, y1: 0.46, x2: 0.274, y2: 0.454 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln745.morphTo({ mode: "scaled", x1: 0.274, y1: 0.454, x2: 0.267, y2: 0.454 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln746.morphTo({ mode: "scaled", x1: 0.267, y1: 0.454, x2: 0.27, y2: 0.448 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln747.morphTo({ mode: "scaled", x1: 0.27, y1: 0.448, x2: 0.267, y2: 0.441 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln748.morphTo({ mode: "scaled", x1: 0.267, y1: 0.441, x2: 0.274, y2: 0.441 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln749.morphTo({ mode: "scaled", x1: 0.274, y1: 0.441, x2: 0.278, y2: 0.435 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln750.morphTo({ mode: "scaled", x1: 0.278, y1: 0.435, x2: 0.274, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln751.morphTo({ mode: "scaled", x1: 0.274, y1: 0.428, x2: 0.267, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln752.morphTo({ mode: "scaled", x1: 0.267, y1: 0.428, x2: 0.27, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln753.morphTo({ mode: "scaled", x1: 0.27, y1: 0.422, x2: 0.267, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln754.morphTo({ mode: "scaled", x1: 0.267, y1: 0.415, x2: 0.259, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln755.morphTo({ mode: "scaled", x1: 0.259, y1: 0.415, x2: 0.256, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln756.morphTo({ mode: "scaled", x1: 0.256, y1: 0.422, x2: 0.252, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln757.morphTo({ mode: "scaled", x1: 0.252, y1: 0.415, x2: 0.244, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln758.morphTo({ mode: "scaled", x1: 0.244, y1: 0.415, x2: 0.241, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln759.morphTo({ mode: "scaled", x1: 0.241, y1: 0.422, x2: 0.244, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln760.morphTo({ mode: "scaled", x1: 0.244, y1: 0.428, x2: 0.237, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln761.morphTo({ mode: "scaled", x1: 0.237, y1: 0.428, x2: 0.233, y2: 0.435 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln762.morphTo({ mode: "scaled", x1: 0.233, y1: 0.435, x2: 0.23, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln763.morphTo({ mode: "scaled", x1: 0.23, y1: 0.428, x2: 0.222, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln764.morphTo({ mode: "scaled", x1: 0.222, y1: 0.428, x2: 0.226, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln765.morphTo({ mode: "scaled", x1: 0.226, y1: 0.422, x2: 0.222, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln766.morphTo({ mode: "scaled", x1: 0.222, y1: 0.415, x2: 0.215, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln767.morphTo({ mode: "scaled", x1: 0.215, y1: 0.415, x2: 0.211, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln768.morphTo({ mode: "scaled", x1: 0.211, y1: 0.422, x2: 0.207, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln769.morphTo({ mode: "scaled", x1: 0.207, y1: 0.415, x2: 0.2, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln770.morphTo({ mode: "scaled", x1: 0.2, y1: 0.415, x2: 0.204, y2: 0.409 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln771.morphTo({ mode: "scaled", x1: 0.204, y1: 0.409, x2: 0.2, y2: 0.403 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln772.morphTo({ mode: "scaled", x1: 0.2, y1: 0.403, x2: 0.207, y2: 0.403 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln773.morphTo({ mode: "scaled", x1: 0.207, y1: 0.403, x2: 0.211, y2: 0.396 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln774.morphTo({ mode: "scaled", x1: 0.211, y1: 0.396, x2: 0.207, y2: 0.39 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln775.morphTo({ mode: "scaled", x1: 0.207, y1: 0.39, x2: 0.2, y2: 0.39 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln776.morphTo({ mode: "scaled", x1: 0.2, y1: 0.39, x2: 0.204, y2: 0.383 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln777.morphTo({ mode: "scaled", x1: 0.204, y1: 0.383, x2: 0.2, y2: 0.377 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln778.morphTo({ mode: "scaled", x1: 0.2, y1: 0.377, x2: 0.207, y2: 0.377 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln779.morphTo({ mode: "scaled", x1: 0.207, y1: 0.377, x2: 0.211, y2: 0.371 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln780.morphTo({ mode: "scaled", x1: 0.211, y1: 0.371, x2: 0.215, y2: 0.377 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln781.morphTo({ mode: "scaled", x1: 0.215, y1: 0.377, x2: 0.222, y2: 0.377 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln782.morphTo({ mode: "scaled", x1: 0.222, y1: 0.377, x2: 0.226, y2: 0.371 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln783.morphTo({ mode: "scaled", x1: 0.226, y1: 0.371, x2: 0.222, y2: 0.364 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln784.morphTo({ mode: "scaled", x1: 0.222, y1: 0.364, x2: 0.23, y2: 0.364 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln785.morphTo({ mode: "scaled", x1: 0.23, y1: 0.364, x2: 0.233, y2: 0.358 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln786.morphTo({ mode: "scaled", x1: 0.233, y1: 0.358, x2: 0.23, y2: 0.351 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln787.morphTo({ mode: "scaled", x1: 0.23, y1: 0.351, x2: 0.222, y2: 0.351 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln788.morphTo({ mode: "scaled", x1: 0.222, y1: 0.351, x2: 0.226, y2: 0.345 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln789.morphTo({ mode: "scaled", x1: 0.226, y1: 0.345, x2: 0.222, y2: 0.338 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln790.morphTo({ mode: "scaled", x1: 0.222, y1: 0.338, x2: 0.215, y2: 0.338 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln791.morphTo({ mode: "scaled", x1: 0.215, y1: 0.338, x2: 0.211, y2: 0.345 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln792.morphTo({ mode: "scaled", x1: 0.211, y1: 0.345, x2: 0.207, y2: 0.338 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln793.morphTo({ mode: "scaled", x1: 0.207, y1: 0.338, x2: 0.2, y2: 0.338 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln794.morphTo({ mode: "scaled", x1: 0.2, y1: 0.338, x2: 0.204, y2: 0.332 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln795.morphTo({ mode: "scaled", x1: 0.204, y1: 0.332, x2: 0.2, y2: 0.326 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln796.morphTo({ mode: "scaled", x1: 0.2, y1: 0.326, x2: 0.207, y2: 0.326 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln797.morphTo({ mode: "scaled", x1: 0.207, y1: 0.326, x2: 0.211, y2: 0.319 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln798.morphTo({ mode: "scaled", x1: 0.211, y1: 0.319, x2: 0.207, y2: 0.313 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln799.morphTo({ mode: "scaled", x1: 0.207, y1: 0.313, x2: 0.2, y2: 0.313 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln800.morphTo({ mode: "scaled", x1: 0.2, y1: 0.313, x2: 0.204, y2: 0.306 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln801.morphTo({ mode: "scaled", x1: 0.204, y1: 0.306, x2: 0.2, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
await sleep(2.000);
overlay.setSubtitle({
  "en": "which is created by repeatedly\nsplitting a line into four lines.",
  "cs": "která vznikne opakovaným nahrazováním\njedné úsečky za čtyři.",
  "de": "welche entsteht, wenn man eine Linie in\ndrei gleiche Abschnitte teilt und den\nMittleren durch zwei ebenso lange\nAbschnitte ersetzt und diesen Vorgang\nbeliebig oft wiederholt.",
  "es": "Que se crea cambiando repetidamente\nuna línea por cuatro líneas.",
  "fr": "créée en remplaçant de façon infiniment\nrépétée un segment par quatre segments\nde droite formant une ligne brisée.",
  "hu": "Ez úgy készül, hogy minden vonalat\nnégy másikkal helyettesítünk.",
  "it": "creata frazionando ripetutamente\nun segmento in quattro segmenti.",
  "pt": "que é criada pela divisão repetida\nde uma linha em quatro.",
  "ro": "care se creeaza prin impartirea\nrepetata a unei linii in 4 linii.",
  "ru": "который создаётся путем многократного\nразбиения линии на четыре линии.",
  "ar": "الذي يُنشأ بتقسيم خط\nإلى أربعة خطوط بشكل متكرر.",
  "bn": "যা একটি রেখাকে বারবার চারটি\nরেখায় ভাগ করে তৈরি করা হয়।",
  "he": "שנוצרת על ידי פיצול חוזר\nשל קו לארבעה קווים.",
  "hi": "जो एक रेखा को बार-बार चार रेखाओं\nमें बाँटकर बनाया जाता है।",
  "hy": "որը ստեղծվում է գիծը կրկնվողաբար\nչորս գծի բաժանելով։",
  "id": "yang dibuat dengan berulang kali\nmembagi satu garis menjadi empat garis.",
  "is": "sem verður til með því að skipta\nlínu endurtekið í fjórar línur.",
  "ja": "これは1本の線を4本に分割する操作を\n繰り返して作られます。",
  "ko": "이 곡선은 선분 하나를 네 개로\n나누는 일을 반복해 만듭니다.",
  "nl": "die wordt gemaakt door een lijn steeds\nopnieuw in vier lijnen op te splitsen.",
  "pl": "która powstaje przez wielokrotny\npodział odcinka na cztery odcinki.",
  "sk": "ktorá vzniká opakovaným delením\núsečky na štyri úsečky.",
  "sr": "која настаје сталним дељењем\nједне дужи на четири дужи.",
  "sv": "som skapas genom att upprepade\ngånger dela en linje i fyra linjer.",
  "tr": "bir çizginin tekrar tekrar dört\nçizgiye bölünmesiyle oluşur.",
  "uk": "яка утворюється повторним поділом\nвідрізка на чотири відрізки.",
  "vi": "được tạo bằng cách liên tục tách\nmột đoạn thẳng thành bốn đoạn.",
  "zh": "它通过不断把一条线段\n分成四条线段来生成。",
  "zh-TW": "它是藉由不斷將一條線段\n拆分成四條線段所建立的。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.clearLines();
const _ln802 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
await _ln802.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut });
overlay.clearLines();
const _ln803 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ff7070" });
const _ln804 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.5, y2: 0.5, color: "#ff7070" });
const _ln805 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.5, x2: 0.65, y2: 0.5, color: "#ff7070" });
const _ln806 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
await Promise.all([
  _ln803.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.35, y2: 0.5 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln804.morphTo({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.5, y2: 0.24 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln805.morphTo({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.65, y2: 0.5 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln806.morphTo({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 2.000, easing: ease.smoothInOut }),
]);
overlay.clearLines();
const _ln807 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.15, y2: 0.5, color: "#ff7070" });
const _ln808 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.2, y2: 0.5, color: "#ff7070" });
const _ln809 = overlay.addLine({ mode: "scaled", x1: 0.2, y1: 0.5, x2: 0.25, y2: 0.5, color: "#ff7070" });
const _ln810 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ff7070" });
const _ln811 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.4, y2: 0.413, color: "#ff7070" });
const _ln812 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.425, y2: 0.37, color: "#ff7070" });
const _ln813 = overlay.addLine({ mode: "scaled", x1: 0.425, y1: 0.37, x2: 0.45, y2: 0.327, color: "#ff7070" });
const _ln814 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.5, y2: 0.24, color: "#ff7070" });
const _ln815 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.55, y2: 0.327, color: "#ff7070" });
const _ln816 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.575, y2: 0.37, color: "#ff7070" });
const _ln817 = overlay.addLine({ mode: "scaled", x1: 0.575, y1: 0.37, x2: 0.6, y2: 0.413, color: "#ff7070" });
const _ln818 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.65, y2: 0.5, color: "#ff7070" });
const _ln819 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.75, y2: 0.5, color: "#ff7070" });
const _ln820 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.8, y2: 0.5, color: "#ff7070" });
const _ln821 = overlay.addLine({ mode: "scaled", x1: 0.8, y1: 0.5, x2: 0.85, y2: 0.5, color: "#ff7070" });
const _ln822 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
await Promise.all([
  _ln807.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.15, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln808.morphTo({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.2, y2: 0.413 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln809.morphTo({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.25, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln810.morphTo({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.35, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln811.morphTo({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.4, y2: 0.413 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln812.morphTo({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.35, y2: 0.327 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln813.morphTo({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.45, y2: 0.327 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln814.morphTo({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.5, y2: 0.24 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln815.morphTo({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.55, y2: 0.327 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln816.morphTo({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.65, y2: 0.327 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln817.morphTo({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.6, y2: 0.413 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln818.morphTo({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.65, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln819.morphTo({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.75, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln820.morphTo({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.8, y2: 0.413 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln821.morphTo({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.85, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln822.morphTo({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
]);
overlay.clearLines();
const _ln823 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.083, y2: 0.5, color: "#ff7070" });
const _ln824 = overlay.addLine({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.1, y2: 0.5, color: "#ff7070" });
const _ln825 = overlay.addLine({ mode: "scaled", x1: 0.1, y1: 0.5, x2: 0.117, y2: 0.5, color: "#ff7070" });
const _ln826 = overlay.addLine({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.15, y2: 0.5, color: "#ff7070" });
const _ln827 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.167, y2: 0.471, color: "#ff7070" });
const _ln828 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.175, y2: 0.457, color: "#ff7070" });
const _ln829 = overlay.addLine({ mode: "scaled", x1: 0.175, y1: 0.457, x2: 0.183, y2: 0.442, color: "#ff7070" });
const _ln830 = overlay.addLine({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.2, y2: 0.413, color: "#ff7070" });
const _ln831 = overlay.addLine({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.217, y2: 0.442, color: "#ff7070" });
const _ln832 = overlay.addLine({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.225, y2: 0.457, color: "#ff7070" });
const _ln833 = overlay.addLine({ mode: "scaled", x1: 0.225, y1: 0.457, x2: 0.233, y2: 0.471, color: "#ff7070" });
const _ln834 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.25, y2: 0.5, color: "#ff7070" });
const _ln835 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.283, y2: 0.5, color: "#ff7070" });
const _ln836 = overlay.addLine({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.3, y2: 0.5, color: "#ff7070" });
const _ln837 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.5, x2: 0.317, y2: 0.5, color: "#ff7070" });
const _ln838 = overlay.addLine({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ff7070" });
const _ln839 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.367, y2: 0.471, color: "#ff7070" });
const _ln840 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.375, y2: 0.457, color: "#ff7070" });
const _ln841 = overlay.addLine({ mode: "scaled", x1: 0.375, y1: 0.457, x2: 0.383, y2: 0.442, color: "#ff7070" });
const _ln842 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.4, y2: 0.413, color: "#ff7070" });
const _ln843 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.383, y2: 0.385, color: "#ff7070" });
const _ln844 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.375, y2: 0.37, color: "#ff7070" });
const _ln845 = overlay.addLine({ mode: "scaled", x1: 0.375, y1: 0.37, x2: 0.367, y2: 0.356, color: "#ff7070" });
const _ln846 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.35, y2: 0.327, color: "#ff7070" });
const _ln847 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.383, y2: 0.327, color: "#ff7070" });
const _ln848 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.4, y2: 0.327, color: "#ff7070" });
const _ln849 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.327, x2: 0.417, y2: 0.327, color: "#ff7070" });
const _ln850 = overlay.addLine({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.45, y2: 0.327, color: "#ff7070" });
const _ln851 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.467, y2: 0.298, color: "#ff7070" });
const _ln852 = overlay.addLine({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.475, y2: 0.283, color: "#ff7070" });
const _ln853 = overlay.addLine({ mode: "scaled", x1: 0.475, y1: 0.283, x2: 0.483, y2: 0.269, color: "#ff7070" });
const _ln854 = overlay.addLine({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.5, y2: 0.24, color: "#ff7070" });
const _ln855 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.517, y2: 0.269, color: "#ff7070" });
const _ln856 = overlay.addLine({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.525, y2: 0.283, color: "#ff7070" });
const _ln857 = overlay.addLine({ mode: "scaled", x1: 0.525, y1: 0.283, x2: 0.533, y2: 0.298, color: "#ff7070" });
const _ln858 = overlay.addLine({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.55, y2: 0.327, color: "#ff7070" });
const _ln859 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.583, y2: 0.327, color: "#ff7070" });
const _ln860 = overlay.addLine({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.6, y2: 0.327, color: "#ff7070" });
const _ln861 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.327, x2: 0.617, y2: 0.327, color: "#ff7070" });
const _ln862 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.65, y2: 0.327, color: "#ff7070" });
const _ln863 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.633, y2: 0.356, color: "#ff7070" });
const _ln864 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.625, y2: 0.37, color: "#ff7070" });
const _ln865 = overlay.addLine({ mode: "scaled", x1: 0.625, y1: 0.37, x2: 0.617, y2: 0.385, color: "#ff7070" });
const _ln866 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.6, y2: 0.413, color: "#ff7070" });
const _ln867 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.617, y2: 0.442, color: "#ff7070" });
const _ln868 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.625, y2: 0.457, color: "#ff7070" });
const _ln869 = overlay.addLine({ mode: "scaled", x1: 0.625, y1: 0.457, x2: 0.633, y2: 0.471, color: "#ff7070" });
const _ln870 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.65, y2: 0.5, color: "#ff7070" });
const _ln871 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.683, y2: 0.5, color: "#ff7070" });
const _ln872 = overlay.addLine({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.7, y2: 0.5, color: "#ff7070" });
const _ln873 = overlay.addLine({ mode: "scaled", x1: 0.7, y1: 0.5, x2: 0.717, y2: 0.5, color: "#ff7070" });
const _ln874 = overlay.addLine({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.75, y2: 0.5, color: "#ff7070" });
const _ln875 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.767, y2: 0.471, color: "#ff7070" });
const _ln876 = overlay.addLine({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.775, y2: 0.457, color: "#ff7070" });
const _ln877 = overlay.addLine({ mode: "scaled", x1: 0.775, y1: 0.457, x2: 0.783, y2: 0.442, color: "#ff7070" });
const _ln878 = overlay.addLine({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.8, y2: 0.413, color: "#ff7070" });
const _ln879 = overlay.addLine({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.817, y2: 0.442, color: "#ff7070" });
const _ln880 = overlay.addLine({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.825, y2: 0.457, color: "#ff7070" });
const _ln881 = overlay.addLine({ mode: "scaled", x1: 0.825, y1: 0.457, x2: 0.833, y2: 0.471, color: "#ff7070" });
const _ln882 = overlay.addLine({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.85, y2: 0.5, color: "#ff7070" });
const _ln883 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.883, y2: 0.5, color: "#ff7070" });
const _ln884 = overlay.addLine({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.9, y2: 0.5, color: "#ff7070" });
const _ln885 = overlay.addLine({ mode: "scaled", x1: 0.9, y1: 0.5, x2: 0.917, y2: 0.5, color: "#ff7070" });
const _ln886 = overlay.addLine({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
await Promise.all([
  _ln823.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.083, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln824.morphTo({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.1, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln825.morphTo({ mode: "scaled", x1: 0.1, y1: 0.471, x2: 0.117, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln826.morphTo({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.15, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln827.morphTo({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.167, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln828.morphTo({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.15, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln829.morphTo({ mode: "scaled", x1: 0.15, y1: 0.442, x2: 0.183, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln830.morphTo({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.2, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln831.morphTo({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.217, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln832.morphTo({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.25, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln833.morphTo({ mode: "scaled", x1: 0.25, y1: 0.442, x2: 0.233, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln834.morphTo({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.25, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln835.morphTo({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.283, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln836.morphTo({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.3, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln837.morphTo({ mode: "scaled", x1: 0.3, y1: 0.471, x2: 0.317, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln838.morphTo({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.35, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln839.morphTo({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.367, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln840.morphTo({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.35, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln841.morphTo({ mode: "scaled", x1: 0.35, y1: 0.442, x2: 0.383, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln842.morphTo({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.4, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln843.morphTo({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.383, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln844.morphTo({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.35, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln845.morphTo({ mode: "scaled", x1: 0.35, y1: 0.385, x2: 0.367, y2: 0.356 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln846.morphTo({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.35, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln847.morphTo({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.383, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln848.morphTo({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.4, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln849.morphTo({ mode: "scaled", x1: 0.4, y1: 0.298, x2: 0.417, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln850.morphTo({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.45, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln851.morphTo({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.467, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln852.morphTo({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.45, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln853.morphTo({ mode: "scaled", x1: 0.45, y1: 0.269, x2: 0.483, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln854.morphTo({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.5, y2: 0.24 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln855.morphTo({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.517, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln856.morphTo({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.55, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln857.morphTo({ mode: "scaled", x1: 0.55, y1: 0.269, x2: 0.533, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln858.morphTo({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.55, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln859.morphTo({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.583, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln860.morphTo({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.6, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln861.morphTo({ mode: "scaled", x1: 0.6, y1: 0.298, x2: 0.617, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln862.morphTo({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.65, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln863.morphTo({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.633, y2: 0.356 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln864.morphTo({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.65, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln865.morphTo({ mode: "scaled", x1: 0.65, y1: 0.385, x2: 0.617, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln866.morphTo({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.6, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln867.morphTo({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.617, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln868.morphTo({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.65, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln869.morphTo({ mode: "scaled", x1: 0.65, y1: 0.442, x2: 0.633, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln870.morphTo({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.65, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln871.morphTo({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.683, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln872.morphTo({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.7, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln873.morphTo({ mode: "scaled", x1: 0.7, y1: 0.471, x2: 0.717, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln874.morphTo({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.75, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln875.morphTo({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.767, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln876.morphTo({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.75, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln877.morphTo({ mode: "scaled", x1: 0.75, y1: 0.442, x2: 0.783, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln878.morphTo({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.8, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln879.morphTo({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.817, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln880.morphTo({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.85, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln881.morphTo({ mode: "scaled", x1: 0.85, y1: 0.442, x2: 0.833, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln882.morphTo({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.85, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln883.morphTo({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.883, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln884.morphTo({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.9, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln885.morphTo({ mode: "scaled", x1: 0.9, y1: 0.471, x2: 0.917, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln886.morphTo({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
]);
overlay.clearLines();
const _ln887 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.061, y2: 0.5, color: "#ff7070" });
const _ln888 = overlay.addLine({ mode: "scaled", x1: 0.061, y1: 0.5, x2: 0.067, y2: 0.5, color: "#ff7070" });
const _ln889 = overlay.addLine({ mode: "scaled", x1: 0.067, y1: 0.5, x2: 0.072, y2: 0.5, color: "#ff7070" });
const _ln890 = overlay.addLine({ mode: "scaled", x1: 0.072, y1: 0.5, x2: 0.083, y2: 0.5, color: "#ff7070" });
const _ln891 = overlay.addLine({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.089, y2: 0.49, color: "#ff7070" });
const _ln892 = overlay.addLine({ mode: "scaled", x1: 0.089, y1: 0.49, x2: 0.092, y2: 0.486, color: "#ff7070" });
const _ln893 = overlay.addLine({ mode: "scaled", x1: 0.092, y1: 0.486, x2: 0.094, y2: 0.481, color: "#ff7070" });
const _ln894 = overlay.addLine({ mode: "scaled", x1: 0.094, y1: 0.481, x2: 0.1, y2: 0.471, color: "#ff7070" });
const _ln895 = overlay.addLine({ mode: "scaled", x1: 0.1, y1: 0.471, x2: 0.106, y2: 0.481, color: "#ff7070" });
const _ln896 = overlay.addLine({ mode: "scaled", x1: 0.106, y1: 0.481, x2: 0.108, y2: 0.486, color: "#ff7070" });
const _ln897 = overlay.addLine({ mode: "scaled", x1: 0.108, y1: 0.486, x2: 0.111, y2: 0.49, color: "#ff7070" });
const _ln898 = overlay.addLine({ mode: "scaled", x1: 0.111, y1: 0.49, x2: 0.117, y2: 0.5, color: "#ff7070" });
const _ln899 = overlay.addLine({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.128, y2: 0.5, color: "#ff7070" });
const _ln900 = overlay.addLine({ mode: "scaled", x1: 0.128, y1: 0.5, x2: 0.133, y2: 0.5, color: "#ff7070" });
const _ln901 = overlay.addLine({ mode: "scaled", x1: 0.133, y1: 0.5, x2: 0.139, y2: 0.5, color: "#ff7070" });
const _ln902 = overlay.addLine({ mode: "scaled", x1: 0.139, y1: 0.5, x2: 0.15, y2: 0.5, color: "#ff7070" });
const _ln903 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.156, y2: 0.49, color: "#ff7070" });
const _ln904 = overlay.addLine({ mode: "scaled", x1: 0.156, y1: 0.49, x2: 0.158, y2: 0.486, color: "#ff7070" });
const _ln905 = overlay.addLine({ mode: "scaled", x1: 0.158, y1: 0.486, x2: 0.161, y2: 0.481, color: "#ff7070" });
const _ln906 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.481, x2: 0.167, y2: 0.471, color: "#ff7070" });
const _ln907 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.161, y2: 0.462, color: "#ff7070" });
const _ln908 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.462, x2: 0.158, y2: 0.457, color: "#ff7070" });
const _ln909 = overlay.addLine({ mode: "scaled", x1: 0.158, y1: 0.457, x2: 0.156, y2: 0.452, color: "#ff7070" });
const _ln910 = overlay.addLine({ mode: "scaled", x1: 0.156, y1: 0.452, x2: 0.15, y2: 0.442, color: "#ff7070" });
const _ln911 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.442, x2: 0.161, y2: 0.442, color: "#ff7070" });
const _ln912 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.442, x2: 0.167, y2: 0.442, color: "#ff7070" });
const _ln913 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.442, x2: 0.172, y2: 0.442, color: "#ff7070" });
const _ln914 = overlay.addLine({ mode: "scaled", x1: 0.172, y1: 0.442, x2: 0.183, y2: 0.442, color: "#ff7070" });
const _ln915 = overlay.addLine({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.189, y2: 0.433, color: "#ff7070" });
const _ln916 = overlay.addLine({ mode: "scaled", x1: 0.189, y1: 0.433, x2: 0.192, y2: 0.428, color: "#ff7070" });
const _ln917 = overlay.addLine({ mode: "scaled", x1: 0.192, y1: 0.428, x2: 0.194, y2: 0.423, color: "#ff7070" });
const _ln918 = overlay.addLine({ mode: "scaled", x1: 0.194, y1: 0.423, x2: 0.2, y2: 0.413, color: "#ff7070" });
const _ln919 = overlay.addLine({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.206, y2: 0.423, color: "#ff7070" });
const _ln920 = overlay.addLine({ mode: "scaled", x1: 0.206, y1: 0.423, x2: 0.208, y2: 0.428, color: "#ff7070" });
const _ln921 = overlay.addLine({ mode: "scaled", x1: 0.208, y1: 0.428, x2: 0.211, y2: 0.433, color: "#ff7070" });
const _ln922 = overlay.addLine({ mode: "scaled", x1: 0.211, y1: 0.433, x2: 0.217, y2: 0.442, color: "#ff7070" });
const _ln923 = overlay.addLine({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.228, y2: 0.442, color: "#ff7070" });
const _ln924 = overlay.addLine({ mode: "scaled", x1: 0.228, y1: 0.442, x2: 0.233, y2: 0.442, color: "#ff7070" });
const _ln925 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.442, x2: 0.239, y2: 0.442, color: "#ff7070" });
const _ln926 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.442, x2: 0.25, y2: 0.442, color: "#ff7070" });
const _ln927 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.442, x2: 0.244, y2: 0.452, color: "#ff7070" });
const _ln928 = overlay.addLine({ mode: "scaled", x1: 0.244, y1: 0.452, x2: 0.242, y2: 0.457, color: "#ff7070" });
const _ln929 = overlay.addLine({ mode: "scaled", x1: 0.242, y1: 0.457, x2: 0.239, y2: 0.462, color: "#ff7070" });
const _ln930 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.462, x2: 0.233, y2: 0.471, color: "#ff7070" });
const _ln931 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.239, y2: 0.481, color: "#ff7070" });
const _ln932 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.481, x2: 0.242, y2: 0.486, color: "#ff7070" });
const _ln933 = overlay.addLine({ mode: "scaled", x1: 0.242, y1: 0.486, x2: 0.244, y2: 0.49, color: "#ff7070" });
const _ln934 = overlay.addLine({ mode: "scaled", x1: 0.244, y1: 0.49, x2: 0.25, y2: 0.5, color: "#ff7070" });
const _ln935 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.261, y2: 0.5, color: "#ff7070" });
const _ln936 = overlay.addLine({ mode: "scaled", x1: 0.261, y1: 0.5, x2: 0.267, y2: 0.5, color: "#ff7070" });
const _ln937 = overlay.addLine({ mode: "scaled", x1: 0.267, y1: 0.5, x2: 0.272, y2: 0.5, color: "#ff7070" });
const _ln938 = overlay.addLine({ mode: "scaled", x1: 0.272, y1: 0.5, x2: 0.283, y2: 0.5, color: "#ff7070" });
const _ln939 = overlay.addLine({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.289, y2: 0.49, color: "#ff7070" });
const _ln940 = overlay.addLine({ mode: "scaled", x1: 0.289, y1: 0.49, x2: 0.292, y2: 0.486, color: "#ff7070" });
const _ln941 = overlay.addLine({ mode: "scaled", x1: 0.292, y1: 0.486, x2: 0.294, y2: 0.481, color: "#ff7070" });
const _ln942 = overlay.addLine({ mode: "scaled", x1: 0.294, y1: 0.481, x2: 0.3, y2: 0.471, color: "#ff7070" });
const _ln943 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.471, x2: 0.306, y2: 0.481, color: "#ff7070" });
const _ln944 = overlay.addLine({ mode: "scaled", x1: 0.306, y1: 0.481, x2: 0.308, y2: 0.486, color: "#ff7070" });
const _ln945 = overlay.addLine({ mode: "scaled", x1: 0.308, y1: 0.486, x2: 0.311, y2: 0.49, color: "#ff7070" });
const _ln946 = overlay.addLine({ mode: "scaled", x1: 0.311, y1: 0.49, x2: 0.317, y2: 0.5, color: "#ff7070" });
const _ln947 = overlay.addLine({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.328, y2: 0.5, color: "#ff7070" });
const _ln948 = overlay.addLine({ mode: "scaled", x1: 0.328, y1: 0.5, x2: 0.333, y2: 0.5, color: "#ff7070" });
const _ln949 = overlay.addLine({ mode: "scaled", x1: 0.333, y1: 0.5, x2: 0.339, y2: 0.5, color: "#ff7070" });
const _ln950 = overlay.addLine({ mode: "scaled", x1: 0.339, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ff7070" });
const _ln951 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.356, y2: 0.49, color: "#ff7070" });
const _ln952 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.49, x2: 0.358, y2: 0.486, color: "#ff7070" });
const _ln953 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.486, x2: 0.361, y2: 0.481, color: "#ff7070" });
const _ln954 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.481, x2: 0.367, y2: 0.471, color: "#ff7070" });
const _ln955 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.361, y2: 0.462, color: "#ff7070" });
const _ln956 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.462, x2: 0.358, y2: 0.457, color: "#ff7070" });
const _ln957 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.457, x2: 0.356, y2: 0.452, color: "#ff7070" });
const _ln958 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.452, x2: 0.35, y2: 0.442, color: "#ff7070" });
const _ln959 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.442, x2: 0.361, y2: 0.442, color: "#ff7070" });
const _ln960 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.442, x2: 0.367, y2: 0.442, color: "#ff7070" });
const _ln961 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.442, x2: 0.372, y2: 0.442, color: "#ff7070" });
const _ln962 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.442, x2: 0.383, y2: 0.442, color: "#ff7070" });
const _ln963 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.389, y2: 0.433, color: "#ff7070" });
const _ln964 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.433, x2: 0.392, y2: 0.428, color: "#ff7070" });
const _ln965 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.428, x2: 0.394, y2: 0.423, color: "#ff7070" });
const _ln966 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.423, x2: 0.4, y2: 0.413, color: "#ff7070" });
const _ln967 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.394, y2: 0.404, color: "#ff7070" });
const _ln968 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.404, x2: 0.392, y2: 0.399, color: "#ff7070" });
const _ln969 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.399, x2: 0.389, y2: 0.394, color: "#ff7070" });
const _ln970 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.394, x2: 0.383, y2: 0.385, color: "#ff7070" });
const _ln971 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.372, y2: 0.385, color: "#ff7070" });
const _ln972 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.385, x2: 0.367, y2: 0.385, color: "#ff7070" });
const _ln973 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.385, x2: 0.361, y2: 0.385, color: "#ff7070" });
const _ln974 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.385, x2: 0.35, y2: 0.385, color: "#ff7070" });
const _ln975 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.385, x2: 0.356, y2: 0.375, color: "#ff7070" });
const _ln976 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.375, x2: 0.358, y2: 0.37, color: "#ff7070" });
const _ln977 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.37, x2: 0.361, y2: 0.365, color: "#ff7070" });
const _ln978 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.365, x2: 0.367, y2: 0.356, color: "#ff7070" });
const _ln979 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.361, y2: 0.346, color: "#ff7070" });
const _ln980 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.346, x2: 0.358, y2: 0.341, color: "#ff7070" });
const _ln981 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.341, x2: 0.356, y2: 0.336, color: "#ff7070" });
const _ln982 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.336, x2: 0.35, y2: 0.327, color: "#ff7070" });
const _ln983 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.361, y2: 0.327, color: "#ff7070" });
const _ln984 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.327, x2: 0.367, y2: 0.327, color: "#ff7070" });
const _ln985 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.327, x2: 0.372, y2: 0.327, color: "#ff7070" });
const _ln986 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.327, x2: 0.383, y2: 0.327, color: "#ff7070" });
const _ln987 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.389, y2: 0.317, color: "#ff7070" });
const _ln988 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.317, x2: 0.392, y2: 0.312, color: "#ff7070" });
const _ln989 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.312, x2: 0.394, y2: 0.308, color: "#ff7070" });
const _ln990 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.308, x2: 0.4, y2: 0.298, color: "#ff7070" });
const _ln991 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.298, x2: 0.406, y2: 0.308, color: "#ff7070" });
const _ln992 = overlay.addLine({ mode: "scaled", x1: 0.406, y1: 0.308, x2: 0.408, y2: 0.312, color: "#ff7070" });
const _ln993 = overlay.addLine({ mode: "scaled", x1: 0.408, y1: 0.312, x2: 0.411, y2: 0.317, color: "#ff7070" });
const _ln994 = overlay.addLine({ mode: "scaled", x1: 0.411, y1: 0.317, x2: 0.417, y2: 0.327, color: "#ff7070" });
const _ln995 = overlay.addLine({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.428, y2: 0.327, color: "#ff7070" });
const _ln996 = overlay.addLine({ mode: "scaled", x1: 0.428, y1: 0.327, x2: 0.433, y2: 0.327, color: "#ff7070" });
const _ln997 = overlay.addLine({ mode: "scaled", x1: 0.433, y1: 0.327, x2: 0.439, y2: 0.327, color: "#ff7070" });
const _ln998 = overlay.addLine({ mode: "scaled", x1: 0.439, y1: 0.327, x2: 0.45, y2: 0.327, color: "#ff7070" });
const _ln999 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.456, y2: 0.317, color: "#ff7070" });
const _ln1000 = overlay.addLine({ mode: "scaled", x1: 0.456, y1: 0.317, x2: 0.458, y2: 0.312, color: "#ff7070" });
const _ln1001 = overlay.addLine({ mode: "scaled", x1: 0.458, y1: 0.312, x2: 0.461, y2: 0.308, color: "#ff7070" });
const _ln1002 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.308, x2: 0.467, y2: 0.298, color: "#ff7070" });
const _ln1003 = overlay.addLine({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.461, y2: 0.288, color: "#ff7070" });
const _ln1004 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.288, x2: 0.458, y2: 0.283, color: "#ff7070" });
const _ln1005 = overlay.addLine({ mode: "scaled", x1: 0.458, y1: 0.283, x2: 0.456, y2: 0.279, color: "#ff7070" });
const _ln1006 = overlay.addLine({ mode: "scaled", x1: 0.456, y1: 0.279, x2: 0.45, y2: 0.269, color: "#ff7070" });
const _ln1007 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.269, x2: 0.461, y2: 0.269, color: "#ff7070" });
const _ln1008 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.269, x2: 0.467, y2: 0.269, color: "#ff7070" });
const _ln1009 = overlay.addLine({ mode: "scaled", x1: 0.467, y1: 0.269, x2: 0.472, y2: 0.269, color: "#ff7070" });
const _ln1010 = overlay.addLine({ mode: "scaled", x1: 0.472, y1: 0.269, x2: 0.483, y2: 0.269, color: "#ff7070" });
const _ln1011 = overlay.addLine({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.489, y2: 0.259, color: "#ff7070" });
const _ln1012 = overlay.addLine({ mode: "scaled", x1: 0.489, y1: 0.259, x2: 0.492, y2: 0.255, color: "#ff7070" });
const _ln1013 = overlay.addLine({ mode: "scaled", x1: 0.492, y1: 0.255, x2: 0.494, y2: 0.25, color: "#ff7070" });
const _ln1014 = overlay.addLine({ mode: "scaled", x1: 0.494, y1: 0.25, x2: 0.5, y2: 0.24, color: "#ff7070" });
const _ln1015 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.506, y2: 0.25, color: "#ff7070" });
const _ln1016 = overlay.addLine({ mode: "scaled", x1: 0.506, y1: 0.25, x2: 0.508, y2: 0.255, color: "#ff7070" });
const _ln1017 = overlay.addLine({ mode: "scaled", x1: 0.508, y1: 0.255, x2: 0.511, y2: 0.259, color: "#ff7070" });
const _ln1018 = overlay.addLine({ mode: "scaled", x1: 0.511, y1: 0.259, x2: 0.517, y2: 0.269, color: "#ff7070" });
const _ln1019 = overlay.addLine({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.528, y2: 0.269, color: "#ff7070" });
const _ln1020 = overlay.addLine({ mode: "scaled", x1: 0.528, y1: 0.269, x2: 0.533, y2: 0.269, color: "#ff7070" });
const _ln1021 = overlay.addLine({ mode: "scaled", x1: 0.533, y1: 0.269, x2: 0.539, y2: 0.269, color: "#ff7070" });
const _ln1022 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.269, x2: 0.55, y2: 0.269, color: "#ff7070" });
const _ln1023 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.269, x2: 0.544, y2: 0.279, color: "#ff7070" });
const _ln1024 = overlay.addLine({ mode: "scaled", x1: 0.544, y1: 0.279, x2: 0.542, y2: 0.283, color: "#ff7070" });
const _ln1025 = overlay.addLine({ mode: "scaled", x1: 0.542, y1: 0.283, x2: 0.539, y2: 0.288, color: "#ff7070" });
const _ln1026 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.288, x2: 0.533, y2: 0.298, color: "#ff7070" });
const _ln1027 = overlay.addLine({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.539, y2: 0.308, color: "#ff7070" });
const _ln1028 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.308, x2: 0.542, y2: 0.312, color: "#ff7070" });
const _ln1029 = overlay.addLine({ mode: "scaled", x1: 0.542, y1: 0.312, x2: 0.544, y2: 0.317, color: "#ff7070" });
const _ln1030 = overlay.addLine({ mode: "scaled", x1: 0.544, y1: 0.317, x2: 0.55, y2: 0.327, color: "#ff7070" });
const _ln1031 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.561, y2: 0.327, color: "#ff7070" });
const _ln1032 = overlay.addLine({ mode: "scaled", x1: 0.561, y1: 0.327, x2: 0.567, y2: 0.327, color: "#ff7070" });
const _ln1033 = overlay.addLine({ mode: "scaled", x1: 0.567, y1: 0.327, x2: 0.572, y2: 0.327, color: "#ff7070" });
const _ln1034 = overlay.addLine({ mode: "scaled", x1: 0.572, y1: 0.327, x2: 0.583, y2: 0.327, color: "#ff7070" });
const _ln1035 = overlay.addLine({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.589, y2: 0.317, color: "#ff7070" });
const _ln1036 = overlay.addLine({ mode: "scaled", x1: 0.589, y1: 0.317, x2: 0.592, y2: 0.312, color: "#ff7070" });
const _ln1037 = overlay.addLine({ mode: "scaled", x1: 0.592, y1: 0.312, x2: 0.594, y2: 0.308, color: "#ff7070" });
const _ln1038 = overlay.addLine({ mode: "scaled", x1: 0.594, y1: 0.308, x2: 0.6, y2: 0.298, color: "#ff7070" });
const _ln1039 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.298, x2: 0.606, y2: 0.308, color: "#ff7070" });
const _ln1040 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.308, x2: 0.608, y2: 0.312, color: "#ff7070" });
const _ln1041 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.312, x2: 0.611, y2: 0.317, color: "#ff7070" });
const _ln1042 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.317, x2: 0.617, y2: 0.327, color: "#ff7070" });
const _ln1043 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.628, y2: 0.327, color: "#ff7070" });
const _ln1044 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.327, x2: 0.633, y2: 0.327, color: "#ff7070" });
const _ln1045 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.327, x2: 0.639, y2: 0.327, color: "#ff7070" });
const _ln1046 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.327, x2: 0.65, y2: 0.327, color: "#ff7070" });
const _ln1047 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.644, y2: 0.336, color: "#ff7070" });
const _ln1048 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.336, x2: 0.642, y2: 0.341, color: "#ff7070" });
const _ln1049 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.341, x2: 0.639, y2: 0.346, color: "#ff7070" });
const _ln1050 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.346, x2: 0.633, y2: 0.356, color: "#ff7070" });
const _ln1051 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.639, y2: 0.365, color: "#ff7070" });
const _ln1052 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.365, x2: 0.642, y2: 0.37, color: "#ff7070" });
const _ln1053 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.37, x2: 0.644, y2: 0.375, color: "#ff7070" });
const _ln1054 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.375, x2: 0.65, y2: 0.385, color: "#ff7070" });
const _ln1055 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.385, x2: 0.639, y2: 0.385, color: "#ff7070" });
const _ln1056 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.385, x2: 0.633, y2: 0.385, color: "#ff7070" });
const _ln1057 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.385, x2: 0.628, y2: 0.385, color: "#ff7070" });
const _ln1058 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.385, x2: 0.617, y2: 0.385, color: "#ff7070" });
const _ln1059 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.611, y2: 0.394, color: "#ff7070" });
const _ln1060 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.394, x2: 0.608, y2: 0.399, color: "#ff7070" });
const _ln1061 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.399, x2: 0.606, y2: 0.404, color: "#ff7070" });
const _ln1062 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.404, x2: 0.6, y2: 0.413, color: "#ff7070" });
const _ln1063 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.606, y2: 0.423, color: "#ff7070" });
const _ln1064 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.423, x2: 0.608, y2: 0.428, color: "#ff7070" });
const _ln1065 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.428, x2: 0.611, y2: 0.433, color: "#ff7070" });
const _ln1066 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.433, x2: 0.617, y2: 0.442, color: "#ff7070" });
const _ln1067 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.628, y2: 0.442, color: "#ff7070" });
const _ln1068 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.442, x2: 0.633, y2: 0.442, color: "#ff7070" });
const _ln1069 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.442, x2: 0.639, y2: 0.442, color: "#ff7070" });
const _ln1070 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.442, x2: 0.65, y2: 0.442, color: "#ff7070" });
const _ln1071 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.442, x2: 0.644, y2: 0.452, color: "#ff7070" });
const _ln1072 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.452, x2: 0.642, y2: 0.457, color: "#ff7070" });
const _ln1073 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.457, x2: 0.639, y2: 0.462, color: "#ff7070" });
const _ln1074 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.462, x2: 0.633, y2: 0.471, color: "#ff7070" });
const _ln1075 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.639, y2: 0.481, color: "#ff7070" });
const _ln1076 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.481, x2: 0.642, y2: 0.486, color: "#ff7070" });
const _ln1077 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.486, x2: 0.644, y2: 0.49, color: "#ff7070" });
const _ln1078 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.49, x2: 0.65, y2: 0.5, color: "#ff7070" });
const _ln1079 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.661, y2: 0.5, color: "#ff7070" });
const _ln1080 = overlay.addLine({ mode: "scaled", x1: 0.661, y1: 0.5, x2: 0.667, y2: 0.5, color: "#ff7070" });
const _ln1081 = overlay.addLine({ mode: "scaled", x1: 0.667, y1: 0.5, x2: 0.672, y2: 0.5, color: "#ff7070" });
const _ln1082 = overlay.addLine({ mode: "scaled", x1: 0.672, y1: 0.5, x2: 0.683, y2: 0.5, color: "#ff7070" });
const _ln1083 = overlay.addLine({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.689, y2: 0.49, color: "#ff7070" });
const _ln1084 = overlay.addLine({ mode: "scaled", x1: 0.689, y1: 0.49, x2: 0.692, y2: 0.486, color: "#ff7070" });
const _ln1085 = overlay.addLine({ mode: "scaled", x1: 0.692, y1: 0.486, x2: 0.694, y2: 0.481, color: "#ff7070" });
const _ln1086 = overlay.addLine({ mode: "scaled", x1: 0.694, y1: 0.481, x2: 0.7, y2: 0.471, color: "#ff7070" });
const _ln1087 = overlay.addLine({ mode: "scaled", x1: 0.7, y1: 0.471, x2: 0.706, y2: 0.481, color: "#ff7070" });
const _ln1088 = overlay.addLine({ mode: "scaled", x1: 0.706, y1: 0.481, x2: 0.708, y2: 0.486, color: "#ff7070" });
const _ln1089 = overlay.addLine({ mode: "scaled", x1: 0.708, y1: 0.486, x2: 0.711, y2: 0.49, color: "#ff7070" });
const _ln1090 = overlay.addLine({ mode: "scaled", x1: 0.711, y1: 0.49, x2: 0.717, y2: 0.5, color: "#ff7070" });
const _ln1091 = overlay.addLine({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.728, y2: 0.5, color: "#ff7070" });
const _ln1092 = overlay.addLine({ mode: "scaled", x1: 0.728, y1: 0.5, x2: 0.733, y2: 0.5, color: "#ff7070" });
const _ln1093 = overlay.addLine({ mode: "scaled", x1: 0.733, y1: 0.5, x2: 0.739, y2: 0.5, color: "#ff7070" });
const _ln1094 = overlay.addLine({ mode: "scaled", x1: 0.739, y1: 0.5, x2: 0.75, y2: 0.5, color: "#ff7070" });
const _ln1095 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.756, y2: 0.49, color: "#ff7070" });
const _ln1096 = overlay.addLine({ mode: "scaled", x1: 0.756, y1: 0.49, x2: 0.758, y2: 0.486, color: "#ff7070" });
const _ln1097 = overlay.addLine({ mode: "scaled", x1: 0.758, y1: 0.486, x2: 0.761, y2: 0.481, color: "#ff7070" });
const _ln1098 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.481, x2: 0.767, y2: 0.471, color: "#ff7070" });
const _ln1099 = overlay.addLine({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.761, y2: 0.462, color: "#ff7070" });
const _ln1100 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.462, x2: 0.758, y2: 0.457, color: "#ff7070" });
const _ln1101 = overlay.addLine({ mode: "scaled", x1: 0.758, y1: 0.457, x2: 0.756, y2: 0.452, color: "#ff7070" });
const _ln1102 = overlay.addLine({ mode: "scaled", x1: 0.756, y1: 0.452, x2: 0.75, y2: 0.442, color: "#ff7070" });
const _ln1103 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.442, x2: 0.761, y2: 0.442, color: "#ff7070" });
const _ln1104 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.442, x2: 0.767, y2: 0.442, color: "#ff7070" });
const _ln1105 = overlay.addLine({ mode: "scaled", x1: 0.767, y1: 0.442, x2: 0.772, y2: 0.442, color: "#ff7070" });
const _ln1106 = overlay.addLine({ mode: "scaled", x1: 0.772, y1: 0.442, x2: 0.783, y2: 0.442, color: "#ff7070" });
const _ln1107 = overlay.addLine({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.789, y2: 0.433, color: "#ff7070" });
const _ln1108 = overlay.addLine({ mode: "scaled", x1: 0.789, y1: 0.433, x2: 0.792, y2: 0.428, color: "#ff7070" });
const _ln1109 = overlay.addLine({ mode: "scaled", x1: 0.792, y1: 0.428, x2: 0.794, y2: 0.423, color: "#ff7070" });
const _ln1110 = overlay.addLine({ mode: "scaled", x1: 0.794, y1: 0.423, x2: 0.8, y2: 0.413, color: "#ff7070" });
const _ln1111 = overlay.addLine({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.806, y2: 0.423, color: "#ff7070" });
const _ln1112 = overlay.addLine({ mode: "scaled", x1: 0.806, y1: 0.423, x2: 0.808, y2: 0.428, color: "#ff7070" });
const _ln1113 = overlay.addLine({ mode: "scaled", x1: 0.808, y1: 0.428, x2: 0.811, y2: 0.433, color: "#ff7070" });
const _ln1114 = overlay.addLine({ mode: "scaled", x1: 0.811, y1: 0.433, x2: 0.817, y2: 0.442, color: "#ff7070" });
const _ln1115 = overlay.addLine({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.828, y2: 0.442, color: "#ff7070" });
const _ln1116 = overlay.addLine({ mode: "scaled", x1: 0.828, y1: 0.442, x2: 0.833, y2: 0.442, color: "#ff7070" });
const _ln1117 = overlay.addLine({ mode: "scaled", x1: 0.833, y1: 0.442, x2: 0.839, y2: 0.442, color: "#ff7070" });
const _ln1118 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.442, x2: 0.85, y2: 0.442, color: "#ff7070" });
const _ln1119 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.442, x2: 0.844, y2: 0.452, color: "#ff7070" });
const _ln1120 = overlay.addLine({ mode: "scaled", x1: 0.844, y1: 0.452, x2: 0.842, y2: 0.457, color: "#ff7070" });
const _ln1121 = overlay.addLine({ mode: "scaled", x1: 0.842, y1: 0.457, x2: 0.839, y2: 0.462, color: "#ff7070" });
const _ln1122 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.462, x2: 0.833, y2: 0.471, color: "#ff7070" });
const _ln1123 = overlay.addLine({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.839, y2: 0.481, color: "#ff7070" });
const _ln1124 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.481, x2: 0.842, y2: 0.486, color: "#ff7070" });
const _ln1125 = overlay.addLine({ mode: "scaled", x1: 0.842, y1: 0.486, x2: 0.844, y2: 0.49, color: "#ff7070" });
const _ln1126 = overlay.addLine({ mode: "scaled", x1: 0.844, y1: 0.49, x2: 0.85, y2: 0.5, color: "#ff7070" });
const _ln1127 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.861, y2: 0.5, color: "#ff7070" });
const _ln1128 = overlay.addLine({ mode: "scaled", x1: 0.861, y1: 0.5, x2: 0.867, y2: 0.5, color: "#ff7070" });
const _ln1129 = overlay.addLine({ mode: "scaled", x1: 0.867, y1: 0.5, x2: 0.872, y2: 0.5, color: "#ff7070" });
const _ln1130 = overlay.addLine({ mode: "scaled", x1: 0.872, y1: 0.5, x2: 0.883, y2: 0.5, color: "#ff7070" });
const _ln1131 = overlay.addLine({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.889, y2: 0.49, color: "#ff7070" });
const _ln1132 = overlay.addLine({ mode: "scaled", x1: 0.889, y1: 0.49, x2: 0.892, y2: 0.486, color: "#ff7070" });
const _ln1133 = overlay.addLine({ mode: "scaled", x1: 0.892, y1: 0.486, x2: 0.894, y2: 0.481, color: "#ff7070" });
const _ln1134 = overlay.addLine({ mode: "scaled", x1: 0.894, y1: 0.481, x2: 0.9, y2: 0.471, color: "#ff7070" });
const _ln1135 = overlay.addLine({ mode: "scaled", x1: 0.9, y1: 0.471, x2: 0.906, y2: 0.481, color: "#ff7070" });
const _ln1136 = overlay.addLine({ mode: "scaled", x1: 0.906, y1: 0.481, x2: 0.908, y2: 0.486, color: "#ff7070" });
const _ln1137 = overlay.addLine({ mode: "scaled", x1: 0.908, y1: 0.486, x2: 0.911, y2: 0.49, color: "#ff7070" });
const _ln1138 = overlay.addLine({ mode: "scaled", x1: 0.911, y1: 0.49, x2: 0.917, y2: 0.5, color: "#ff7070" });
const _ln1139 = overlay.addLine({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.928, y2: 0.5, color: "#ff7070" });
const _ln1140 = overlay.addLine({ mode: "scaled", x1: 0.928, y1: 0.5, x2: 0.933, y2: 0.5, color: "#ff7070" });
const _ln1141 = overlay.addLine({ mode: "scaled", x1: 0.933, y1: 0.5, x2: 0.939, y2: 0.5, color: "#ff7070" });
const _ln1142 = overlay.addLine({ mode: "scaled", x1: 0.939, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
await Promise.all([
  _ln887.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.061, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln888.morphTo({ mode: "scaled", x1: 0.061, y1: 0.5, x2: 0.067, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln889.morphTo({ mode: "scaled", x1: 0.067, y1: 0.49, x2: 0.072, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln890.morphTo({ mode: "scaled", x1: 0.072, y1: 0.5, x2: 0.083, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln891.morphTo({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.089, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln892.morphTo({ mode: "scaled", x1: 0.089, y1: 0.49, x2: 0.083, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln893.morphTo({ mode: "scaled", x1: 0.083, y1: 0.481, x2: 0.094, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln894.morphTo({ mode: "scaled", x1: 0.094, y1: 0.481, x2: 0.1, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln895.morphTo({ mode: "scaled", x1: 0.1, y1: 0.471, x2: 0.106, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln896.morphTo({ mode: "scaled", x1: 0.106, y1: 0.481, x2: 0.117, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln897.morphTo({ mode: "scaled", x1: 0.117, y1: 0.481, x2: 0.111, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln898.morphTo({ mode: "scaled", x1: 0.111, y1: 0.49, x2: 0.117, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln899.morphTo({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.128, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln900.morphTo({ mode: "scaled", x1: 0.128, y1: 0.5, x2: 0.133, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln901.morphTo({ mode: "scaled", x1: 0.133, y1: 0.49, x2: 0.139, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln902.morphTo({ mode: "scaled", x1: 0.139, y1: 0.5, x2: 0.15, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln903.morphTo({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.156, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln904.morphTo({ mode: "scaled", x1: 0.156, y1: 0.49, x2: 0.15, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln905.morphTo({ mode: "scaled", x1: 0.15, y1: 0.481, x2: 0.161, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln906.morphTo({ mode: "scaled", x1: 0.161, y1: 0.481, x2: 0.167, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln907.morphTo({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.161, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln908.morphTo({ mode: "scaled", x1: 0.161, y1: 0.462, x2: 0.15, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln909.morphTo({ mode: "scaled", x1: 0.15, y1: 0.462, x2: 0.156, y2: 0.452 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln910.morphTo({ mode: "scaled", x1: 0.156, y1: 0.452, x2: 0.15, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln911.morphTo({ mode: "scaled", x1: 0.15, y1: 0.442, x2: 0.161, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln912.morphTo({ mode: "scaled", x1: 0.161, y1: 0.442, x2: 0.167, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln913.morphTo({ mode: "scaled", x1: 0.167, y1: 0.433, x2: 0.172, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln914.morphTo({ mode: "scaled", x1: 0.172, y1: 0.442, x2: 0.183, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln915.morphTo({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.189, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln916.morphTo({ mode: "scaled", x1: 0.189, y1: 0.433, x2: 0.183, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln917.morphTo({ mode: "scaled", x1: 0.183, y1: 0.423, x2: 0.194, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln918.morphTo({ mode: "scaled", x1: 0.194, y1: 0.423, x2: 0.2, y2: 0.413 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln919.morphTo({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.206, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln920.morphTo({ mode: "scaled", x1: 0.206, y1: 0.423, x2: 0.217, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln921.morphTo({ mode: "scaled", x1: 0.217, y1: 0.423, x2: 0.211, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln922.morphTo({ mode: "scaled", x1: 0.211, y1: 0.433, x2: 0.217, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln923.morphTo({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.228, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln924.morphTo({ mode: "scaled", x1: 0.228, y1: 0.442, x2: 0.233, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln925.morphTo({ mode: "scaled", x1: 0.233, y1: 0.433, x2: 0.239, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln926.morphTo({ mode: "scaled", x1: 0.239, y1: 0.442, x2: 0.25, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln927.morphTo({ mode: "scaled", x1: 0.25, y1: 0.442, x2: 0.244, y2: 0.452 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln928.morphTo({ mode: "scaled", x1: 0.244, y1: 0.452, x2: 0.25, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln929.morphTo({ mode: "scaled", x1: 0.25, y1: 0.462, x2: 0.239, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln930.morphTo({ mode: "scaled", x1: 0.239, y1: 0.462, x2: 0.233, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln931.morphTo({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.239, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln932.morphTo({ mode: "scaled", x1: 0.239, y1: 0.481, x2: 0.25, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln933.morphTo({ mode: "scaled", x1: 0.25, y1: 0.481, x2: 0.244, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln934.morphTo({ mode: "scaled", x1: 0.244, y1: 0.49, x2: 0.25, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln935.morphTo({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.261, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln936.morphTo({ mode: "scaled", x1: 0.261, y1: 0.5, x2: 0.267, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln937.morphTo({ mode: "scaled", x1: 0.267, y1: 0.49, x2: 0.272, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln938.morphTo({ mode: "scaled", x1: 0.272, y1: 0.5, x2: 0.283, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln939.morphTo({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.289, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln940.morphTo({ mode: "scaled", x1: 0.289, y1: 0.49, x2: 0.283, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln941.morphTo({ mode: "scaled", x1: 0.283, y1: 0.481, x2: 0.294, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln942.morphTo({ mode: "scaled", x1: 0.294, y1: 0.481, x2: 0.3, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln943.morphTo({ mode: "scaled", x1: 0.3, y1: 0.471, x2: 0.306, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln944.morphTo({ mode: "scaled", x1: 0.306, y1: 0.481, x2: 0.317, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln945.morphTo({ mode: "scaled", x1: 0.317, y1: 0.481, x2: 0.311, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln946.morphTo({ mode: "scaled", x1: 0.311, y1: 0.49, x2: 0.317, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln947.morphTo({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.328, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln948.morphTo({ mode: "scaled", x1: 0.328, y1: 0.5, x2: 0.333, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln949.morphTo({ mode: "scaled", x1: 0.333, y1: 0.49, x2: 0.339, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln950.morphTo({ mode: "scaled", x1: 0.339, y1: 0.5, x2: 0.35, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln951.morphTo({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.356, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln952.morphTo({ mode: "scaled", x1: 0.356, y1: 0.49, x2: 0.35, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln953.morphTo({ mode: "scaled", x1: 0.35, y1: 0.481, x2: 0.361, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln954.morphTo({ mode: "scaled", x1: 0.361, y1: 0.481, x2: 0.367, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln955.morphTo({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.361, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln956.morphTo({ mode: "scaled", x1: 0.361, y1: 0.462, x2: 0.35, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln957.morphTo({ mode: "scaled", x1: 0.35, y1: 0.462, x2: 0.356, y2: 0.452 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln958.morphTo({ mode: "scaled", x1: 0.356, y1: 0.452, x2: 0.35, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln959.morphTo({ mode: "scaled", x1: 0.35, y1: 0.442, x2: 0.361, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln960.morphTo({ mode: "scaled", x1: 0.361, y1: 0.442, x2: 0.367, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln961.morphTo({ mode: "scaled", x1: 0.367, y1: 0.433, x2: 0.372, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln962.morphTo({ mode: "scaled", x1: 0.372, y1: 0.442, x2: 0.383, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln963.morphTo({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.389, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln964.morphTo({ mode: "scaled", x1: 0.389, y1: 0.433, x2: 0.383, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln965.morphTo({ mode: "scaled", x1: 0.383, y1: 0.423, x2: 0.394, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln966.morphTo({ mode: "scaled", x1: 0.394, y1: 0.423, x2: 0.4, y2: 0.413 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln967.morphTo({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.394, y2: 0.404 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln968.morphTo({ mode: "scaled", x1: 0.394, y1: 0.404, x2: 0.383, y2: 0.404 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln969.morphTo({ mode: "scaled", x1: 0.383, y1: 0.404, x2: 0.389, y2: 0.394 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln970.morphTo({ mode: "scaled", x1: 0.389, y1: 0.394, x2: 0.383, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln971.morphTo({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.372, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln972.morphTo({ mode: "scaled", x1: 0.372, y1: 0.385, x2: 0.367, y2: 0.394 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln973.morphTo({ mode: "scaled", x1: 0.367, y1: 0.394, x2: 0.361, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln974.morphTo({ mode: "scaled", x1: 0.361, y1: 0.385, x2: 0.35, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln975.morphTo({ mode: "scaled", x1: 0.35, y1: 0.385, x2: 0.356, y2: 0.375 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln976.morphTo({ mode: "scaled", x1: 0.356, y1: 0.375, x2: 0.35, y2: 0.365 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln977.morphTo({ mode: "scaled", x1: 0.35, y1: 0.365, x2: 0.361, y2: 0.365 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln978.morphTo({ mode: "scaled", x1: 0.361, y1: 0.365, x2: 0.367, y2: 0.356 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln979.morphTo({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.361, y2: 0.346 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln980.morphTo({ mode: "scaled", x1: 0.361, y1: 0.346, x2: 0.35, y2: 0.346 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln981.morphTo({ mode: "scaled", x1: 0.35, y1: 0.346, x2: 0.356, y2: 0.336 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln982.morphTo({ mode: "scaled", x1: 0.356, y1: 0.336, x2: 0.35, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln983.morphTo({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.361, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln984.morphTo({ mode: "scaled", x1: 0.361, y1: 0.327, x2: 0.367, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln985.morphTo({ mode: "scaled", x1: 0.367, y1: 0.317, x2: 0.372, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln986.morphTo({ mode: "scaled", x1: 0.372, y1: 0.327, x2: 0.383, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln987.morphTo({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.389, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln988.morphTo({ mode: "scaled", x1: 0.389, y1: 0.317, x2: 0.383, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln989.morphTo({ mode: "scaled", x1: 0.383, y1: 0.308, x2: 0.394, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln990.morphTo({ mode: "scaled", x1: 0.394, y1: 0.308, x2: 0.4, y2: 0.298 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln991.morphTo({ mode: "scaled", x1: 0.4, y1: 0.298, x2: 0.406, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln992.morphTo({ mode: "scaled", x1: 0.406, y1: 0.308, x2: 0.417, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln993.morphTo({ mode: "scaled", x1: 0.417, y1: 0.308, x2: 0.411, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln994.morphTo({ mode: "scaled", x1: 0.411, y1: 0.317, x2: 0.417, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln995.morphTo({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.428, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln996.morphTo({ mode: "scaled", x1: 0.428, y1: 0.327, x2: 0.433, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln997.morphTo({ mode: "scaled", x1: 0.433, y1: 0.317, x2: 0.439, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln998.morphTo({ mode: "scaled", x1: 0.439, y1: 0.327, x2: 0.45, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln999.morphTo({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.456, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1000.morphTo({ mode: "scaled", x1: 0.456, y1: 0.317, x2: 0.45, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1001.morphTo({ mode: "scaled", x1: 0.45, y1: 0.308, x2: 0.461, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1002.morphTo({ mode: "scaled", x1: 0.461, y1: 0.308, x2: 0.467, y2: 0.298 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1003.morphTo({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.461, y2: 0.288 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1004.morphTo({ mode: "scaled", x1: 0.461, y1: 0.288, x2: 0.45, y2: 0.288 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1005.morphTo({ mode: "scaled", x1: 0.45, y1: 0.288, x2: 0.456, y2: 0.279 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1006.morphTo({ mode: "scaled", x1: 0.456, y1: 0.279, x2: 0.45, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1007.morphTo({ mode: "scaled", x1: 0.45, y1: 0.269, x2: 0.461, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1008.morphTo({ mode: "scaled", x1: 0.461, y1: 0.269, x2: 0.467, y2: 0.259 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1009.morphTo({ mode: "scaled", x1: 0.467, y1: 0.259, x2: 0.472, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1010.morphTo({ mode: "scaled", x1: 0.472, y1: 0.269, x2: 0.483, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1011.morphTo({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.489, y2: 0.259 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1012.morphTo({ mode: "scaled", x1: 0.489, y1: 0.259, x2: 0.483, y2: 0.25 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1013.morphTo({ mode: "scaled", x1: 0.483, y1: 0.25, x2: 0.494, y2: 0.25 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1014.morphTo({ mode: "scaled", x1: 0.494, y1: 0.25, x2: 0.5, y2: 0.24 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1015.morphTo({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.506, y2: 0.25 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1016.morphTo({ mode: "scaled", x1: 0.506, y1: 0.25, x2: 0.517, y2: 0.25 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1017.morphTo({ mode: "scaled", x1: 0.517, y1: 0.25, x2: 0.511, y2: 0.259 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1018.morphTo({ mode: "scaled", x1: 0.511, y1: 0.259, x2: 0.517, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1019.morphTo({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.528, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1020.morphTo({ mode: "scaled", x1: 0.528, y1: 0.269, x2: 0.533, y2: 0.259 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1021.morphTo({ mode: "scaled", x1: 0.533, y1: 0.259, x2: 0.539, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1022.morphTo({ mode: "scaled", x1: 0.539, y1: 0.269, x2: 0.55, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1023.morphTo({ mode: "scaled", x1: 0.55, y1: 0.269, x2: 0.544, y2: 0.279 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1024.morphTo({ mode: "scaled", x1: 0.544, y1: 0.279, x2: 0.55, y2: 0.288 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1025.morphTo({ mode: "scaled", x1: 0.55, y1: 0.288, x2: 0.539, y2: 0.288 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1026.morphTo({ mode: "scaled", x1: 0.539, y1: 0.288, x2: 0.533, y2: 0.298 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1027.morphTo({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.539, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1028.morphTo({ mode: "scaled", x1: 0.539, y1: 0.308, x2: 0.55, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1029.morphTo({ mode: "scaled", x1: 0.55, y1: 0.308, x2: 0.544, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1030.morphTo({ mode: "scaled", x1: 0.544, y1: 0.317, x2: 0.55, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1031.morphTo({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.561, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1032.morphTo({ mode: "scaled", x1: 0.561, y1: 0.327, x2: 0.567, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1033.morphTo({ mode: "scaled", x1: 0.567, y1: 0.317, x2: 0.572, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1034.morphTo({ mode: "scaled", x1: 0.572, y1: 0.327, x2: 0.583, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1035.morphTo({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.589, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1036.morphTo({ mode: "scaled", x1: 0.589, y1: 0.317, x2: 0.583, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1037.morphTo({ mode: "scaled", x1: 0.583, y1: 0.308, x2: 0.594, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1038.morphTo({ mode: "scaled", x1: 0.594, y1: 0.308, x2: 0.6, y2: 0.298 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1039.morphTo({ mode: "scaled", x1: 0.6, y1: 0.298, x2: 0.606, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1040.morphTo({ mode: "scaled", x1: 0.606, y1: 0.308, x2: 0.617, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1041.morphTo({ mode: "scaled", x1: 0.617, y1: 0.308, x2: 0.611, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1042.morphTo({ mode: "scaled", x1: 0.611, y1: 0.317, x2: 0.617, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1043.morphTo({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.628, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1044.morphTo({ mode: "scaled", x1: 0.628, y1: 0.327, x2: 0.633, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1045.morphTo({ mode: "scaled", x1: 0.633, y1: 0.317, x2: 0.639, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1046.morphTo({ mode: "scaled", x1: 0.639, y1: 0.327, x2: 0.65, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1047.morphTo({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.644, y2: 0.336 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1048.morphTo({ mode: "scaled", x1: 0.644, y1: 0.336, x2: 0.65, y2: 0.346 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1049.morphTo({ mode: "scaled", x1: 0.65, y1: 0.346, x2: 0.639, y2: 0.346 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1050.morphTo({ mode: "scaled", x1: 0.639, y1: 0.346, x2: 0.633, y2: 0.356 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1051.morphTo({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.639, y2: 0.365 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1052.morphTo({ mode: "scaled", x1: 0.639, y1: 0.365, x2: 0.65, y2: 0.365 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1053.morphTo({ mode: "scaled", x1: 0.65, y1: 0.365, x2: 0.644, y2: 0.375 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1054.morphTo({ mode: "scaled", x1: 0.644, y1: 0.375, x2: 0.65, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1055.morphTo({ mode: "scaled", x1: 0.65, y1: 0.385, x2: 0.639, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1056.morphTo({ mode: "scaled", x1: 0.639, y1: 0.385, x2: 0.633, y2: 0.394 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1057.morphTo({ mode: "scaled", x1: 0.633, y1: 0.394, x2: 0.628, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1058.morphTo({ mode: "scaled", x1: 0.628, y1: 0.385, x2: 0.617, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1059.morphTo({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.611, y2: 0.394 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1060.morphTo({ mode: "scaled", x1: 0.611, y1: 0.394, x2: 0.617, y2: 0.404 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1061.morphTo({ mode: "scaled", x1: 0.617, y1: 0.404, x2: 0.606, y2: 0.404 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1062.morphTo({ mode: "scaled", x1: 0.606, y1: 0.404, x2: 0.6, y2: 0.413 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1063.morphTo({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.606, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1064.morphTo({ mode: "scaled", x1: 0.606, y1: 0.423, x2: 0.617, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1065.morphTo({ mode: "scaled", x1: 0.617, y1: 0.423, x2: 0.611, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1066.morphTo({ mode: "scaled", x1: 0.611, y1: 0.433, x2: 0.617, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1067.morphTo({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.628, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1068.morphTo({ mode: "scaled", x1: 0.628, y1: 0.442, x2: 0.633, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1069.morphTo({ mode: "scaled", x1: 0.633, y1: 0.433, x2: 0.639, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1070.morphTo({ mode: "scaled", x1: 0.639, y1: 0.442, x2: 0.65, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1071.morphTo({ mode: "scaled", x1: 0.65, y1: 0.442, x2: 0.644, y2: 0.452 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1072.morphTo({ mode: "scaled", x1: 0.644, y1: 0.452, x2: 0.65, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1073.morphTo({ mode: "scaled", x1: 0.65, y1: 0.462, x2: 0.639, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1074.morphTo({ mode: "scaled", x1: 0.639, y1: 0.462, x2: 0.633, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1075.morphTo({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.639, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1076.morphTo({ mode: "scaled", x1: 0.639, y1: 0.481, x2: 0.65, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1077.morphTo({ mode: "scaled", x1: 0.65, y1: 0.481, x2: 0.644, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1078.morphTo({ mode: "scaled", x1: 0.644, y1: 0.49, x2: 0.65, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1079.morphTo({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.661, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1080.morphTo({ mode: "scaled", x1: 0.661, y1: 0.5, x2: 0.667, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1081.morphTo({ mode: "scaled", x1: 0.667, y1: 0.49, x2: 0.672, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1082.morphTo({ mode: "scaled", x1: 0.672, y1: 0.5, x2: 0.683, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1083.morphTo({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.689, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1084.morphTo({ mode: "scaled", x1: 0.689, y1: 0.49, x2: 0.683, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1085.morphTo({ mode: "scaled", x1: 0.683, y1: 0.481, x2: 0.694, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1086.morphTo({ mode: "scaled", x1: 0.694, y1: 0.481, x2: 0.7, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1087.morphTo({ mode: "scaled", x1: 0.7, y1: 0.471, x2: 0.706, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1088.morphTo({ mode: "scaled", x1: 0.706, y1: 0.481, x2: 0.717, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1089.morphTo({ mode: "scaled", x1: 0.717, y1: 0.481, x2: 0.711, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1090.morphTo({ mode: "scaled", x1: 0.711, y1: 0.49, x2: 0.717, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1091.morphTo({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.728, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1092.morphTo({ mode: "scaled", x1: 0.728, y1: 0.5, x2: 0.733, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1093.morphTo({ mode: "scaled", x1: 0.733, y1: 0.49, x2: 0.739, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1094.morphTo({ mode: "scaled", x1: 0.739, y1: 0.5, x2: 0.75, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1095.morphTo({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.756, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1096.morphTo({ mode: "scaled", x1: 0.756, y1: 0.49, x2: 0.75, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1097.morphTo({ mode: "scaled", x1: 0.75, y1: 0.481, x2: 0.761, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1098.morphTo({ mode: "scaled", x1: 0.761, y1: 0.481, x2: 0.767, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1099.morphTo({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.761, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1100.morphTo({ mode: "scaled", x1: 0.761, y1: 0.462, x2: 0.75, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1101.morphTo({ mode: "scaled", x1: 0.75, y1: 0.462, x2: 0.756, y2: 0.452 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1102.morphTo({ mode: "scaled", x1: 0.756, y1: 0.452, x2: 0.75, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1103.morphTo({ mode: "scaled", x1: 0.75, y1: 0.442, x2: 0.761, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1104.morphTo({ mode: "scaled", x1: 0.761, y1: 0.442, x2: 0.767, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1105.morphTo({ mode: "scaled", x1: 0.767, y1: 0.433, x2: 0.772, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1106.morphTo({ mode: "scaled", x1: 0.772, y1: 0.442, x2: 0.783, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1107.morphTo({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.789, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1108.morphTo({ mode: "scaled", x1: 0.789, y1: 0.433, x2: 0.783, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1109.morphTo({ mode: "scaled", x1: 0.783, y1: 0.423, x2: 0.794, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1110.morphTo({ mode: "scaled", x1: 0.794, y1: 0.423, x2: 0.8, y2: 0.413 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1111.morphTo({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.806, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1112.morphTo({ mode: "scaled", x1: 0.806, y1: 0.423, x2: 0.817, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1113.morphTo({ mode: "scaled", x1: 0.817, y1: 0.423, x2: 0.811, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1114.morphTo({ mode: "scaled", x1: 0.811, y1: 0.433, x2: 0.817, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1115.morphTo({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.828, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1116.morphTo({ mode: "scaled", x1: 0.828, y1: 0.442, x2: 0.833, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1117.morphTo({ mode: "scaled", x1: 0.833, y1: 0.433, x2: 0.839, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1118.morphTo({ mode: "scaled", x1: 0.839, y1: 0.442, x2: 0.85, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1119.morphTo({ mode: "scaled", x1: 0.85, y1: 0.442, x2: 0.844, y2: 0.452 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1120.morphTo({ mode: "scaled", x1: 0.844, y1: 0.452, x2: 0.85, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1121.morphTo({ mode: "scaled", x1: 0.85, y1: 0.462, x2: 0.839, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1122.morphTo({ mode: "scaled", x1: 0.839, y1: 0.462, x2: 0.833, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1123.morphTo({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.839, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1124.morphTo({ mode: "scaled", x1: 0.839, y1: 0.481, x2: 0.85, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1125.morphTo({ mode: "scaled", x1: 0.85, y1: 0.481, x2: 0.844, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1126.morphTo({ mode: "scaled", x1: 0.844, y1: 0.49, x2: 0.85, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1127.morphTo({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.861, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1128.morphTo({ mode: "scaled", x1: 0.861, y1: 0.5, x2: 0.867, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1129.morphTo({ mode: "scaled", x1: 0.867, y1: 0.49, x2: 0.872, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1130.morphTo({ mode: "scaled", x1: 0.872, y1: 0.5, x2: 0.883, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1131.morphTo({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.889, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1132.morphTo({ mode: "scaled", x1: 0.889, y1: 0.49, x2: 0.883, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1133.morphTo({ mode: "scaled", x1: 0.883, y1: 0.481, x2: 0.894, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1134.morphTo({ mode: "scaled", x1: 0.894, y1: 0.481, x2: 0.9, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1135.morphTo({ mode: "scaled", x1: 0.9, y1: 0.471, x2: 0.906, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1136.morphTo({ mode: "scaled", x1: 0.906, y1: 0.481, x2: 0.917, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1137.morphTo({ mode: "scaled", x1: 0.917, y1: 0.481, x2: 0.911, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1138.morphTo({ mode: "scaled", x1: 0.911, y1: 0.49, x2: 0.917, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1139.morphTo({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.928, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1140.morphTo({ mode: "scaled", x1: 0.928, y1: 0.5, x2: 0.933, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1141.morphTo({ mode: "scaled", x1: 0.933, y1: 0.49, x2: 0.939, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln1142.morphTo({ mode: "scaled", x1: 0.939, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
]);
await sleep(1.000);
overlay.clearLines();
const _ln1143 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ff7070" });
const _ln1144 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.5, y2: 0.5, color: "#ff7070" });
const _ln1145 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.5, x2: 0.65, y2: 0.5, color: "#ff7070" });
const _ln1146 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
overlay.setSubtitle({
  "en": "The new lines are 1/3 the size of\nthe original line",
  "cs": "Nové úsečky jsou vždy třetinové\noproti původním",
  "de": "Die neuen Linien haben 1/3 der Größe\nder ursprünglichen Linie.",
  "es": "Las nuevas líneas son 1/3 del tamaño\nde la línea original",
  "fr": "Chaque nouveau segment a 1/3 de la\ntaille du segment initial.",
  "hu": "Minden új vonal az eredeti\nvonal hosszának harmada.",
  "it": "I nuovi segmenti misurano 1/3\ndel segmento originale.",
  "pt": "As novas linhas possuem 1/3 do tamanho da\nlinha original",
  "ro": "Noile linii au lungimea egala cu 1/3\ndin lungimea liniei originale",
  "ru": "Новые линии составляют 1/3\nразмера оригинальной линии",
  "ar": "الخطوط الجديدة بطول 1/3 من\nطول الخط الأصلي.",
  "bn": "নতুন রেখাগুলো মূল রেখার\n1/3 অংশ আকারের।",
  "he": "אורכם של הקווים החדשים\nהוא 1/3 מהקו המקורי.",
  "hi": "नई रेखाएँ मूल रेखा की\n1/3 आकार की होती हैं।",
  "hy": "Նոր գծերը սկզբնական գծի\n1/3 չափի են",
  "id": "Garis-garis baru berukuran 1/3 dari\ngaris aslinya.",
  "is": "Nýju línurnar eru 1/3 af stærð\nupphaflegu línunnar.",
  "ja": "新しい線は元の線の\n1/3の長さです。",
  "ko": "새 선분은 원래 선분 길이의\n1/3입니다.",
  "nl": "De nieuwe lijnen zijn 1/3 van de\nlengte van de oorspronkelijke lijn.",
  "pl": "Nowe odcinki mają 1/3 długości\npierwotnego odcinka.",
  "sk": "Nové úsečky majú veľkosť 1/3\npôvodnej úsečky.",
  "sr": "Нове дужи су 1/3 величине\nпочетне дужи.",
  "sv": "De nya linjerna är 1/3 så stora\nsom den ursprungliga linjen.",
  "tr": "Yeni çizgiler ilk çizginin 1/3'ü\nbüyüklüğündedir",
  "uk": "Нові відрізки мають 1/3 довжини\nпочаткового відрізка.",
  "vi": "Các đoạn mới dài bằng 1/3\nđoạn ban đầu.",
  "zh": "新线段的长度是\n原线段的 1/3。",
  "zh-TW": "新線段的長度是原本線段的 1/3。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await Promise.all([
  _ln1143.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.35, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1144.morphTo({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.5, y2: 0.24 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1145.morphTo({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.65, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1146.morphTo({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
overlay.setSubtitle({
  "en": "After zooming 3 times, these lines will\nbecome exactly as big as the\noriginal lines.",
  "cs": "Po trojnásobném zvětšení tedy budou\nstejně dlouhé,",
  "de": "Nach dem Zoomen um den Faktor 3,\nsind diese Linien exakt gleich lang\nwie die ursprüngliche Linie.",
  "es": "Después de acercar (zoom) 3 veces,\nestas líneas serán exactamente del \nmismo tamaño que las líneas originales.",
  "fr": "En zoomant 3 fois, chacun de ces\nsegments aura exactement la même\ntaille que le segment initial.",
  "hu": "Háromszoros nagyításnál ezek\na vonalak pontosan ugyanakkorák,\nmint az eredetiek.",
  "it": "Dopo averli ingranditi 3 volte,\nrisulteranno lunghi esattamente\ncome le linee originali.",
  "pt": "Após serem ampliadas por 3 vezes, elas \npassarão a ter o tamanho das\nlinhas originais.",
  "ro": "Daca marim de 3 ori, aceste linii vor fi\nexact la fel de mari ca si liniile\noriginale.",
  "ru": "После 3-кратного увеличения эти\nлинии станут такими же большими,\nкак и исходные линии.",
  "ar": "بعد التكبير 3 مرات، ستصبح هذه الخطوط\nبنفس حجم الخطوط الأصلية\nتماماً.",
  "bn": "3 গুণ জুম করার পর এই রেখাগুলো\nমূল রেখার ঠিক সমান\nআকারের হয়ে যাবে।",
  "he": "לאחר הגדלה פי 3, הקווים האלה\nיהיו בדיוק בגודל של\nהקווים המקוריים.",
  "hi": "3 गुना ज़ूम करने पर ये रेखाएँ\nबिल्कुल मूल रेखाओं जितनी\nबड़ी हो जाएँगी।",
  "hy": "3 անգամ մեծացնելուց հետո այս գծերը\nկդառնան ճիշտ նույնքան մեծ, որքան\nսկզբնականը։",
  "id": "Setelah diperbesar 3 kali, garis-garis\nini menjadi sama besar dengan garis\naslinya.",
  "is": "Eftir 3-falda þysjun verða þessar\nlínur nákvæmlega jafnstórar og\nupphaflegu línurnar.",
  "ja": "3倍に拡大すると、これらの線は\n元の線とまったく同じ大きさになります。",
  "ko": "3배 확대하면 이 선분들은\n원래 선분과 정확히 같은\n크기가 됩니다.",
  "nl": "Na 3 keer inzoomen worden deze lijnen\nprecies even groot als de\noorspronkelijke lijnen.",
  "pl": "Po trzykrotnym powiększeniu staną się\ndokładnie tak duże jak pierwotne\nodcinki.",
  "sk": "Po 3-násobnom zväčšení budú tieto\núsečky presne také veľké ako\npôvodné.",
  "sr": "После 3-струког увећања, ове дужи\nпостају потпуно једнаке почетним.",
  "sv": "Efter 3 gångers zoomning blir dessa\nlinjer exakt lika stora som de\nursprungliga linjerna.",
  "tr": "3 kez yakınlaştırıldıklarında bu\nçizgiler tam olarak ilk çizgiler\nkadar büyük olur.",
  "uk": "Після збільшення в 3 рази вони стануть\nточно такими ж за розміром,\nяк і початкові відрізки.",
  "vi": "Sau khi phóng to 3 lần, các đoạn này\nsẽ lớn đúng bằng đoạn ban đầu.",
  "zh": "放大 3 倍后，这些线段就会\n变得和原线段一样大。",
  "zh-TW": "放大 3 倍之後，這些新線段\n就會變得和原本的線段一樣大。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.clearLines();
const _ln1147 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.061, y2: 0.5, color: "#ff7070" });
const _ln1148 = overlay.addLine({ mode: "scaled", x1: 0.061, y1: 0.5, x2: 0.067, y2: 0.5, color: "#ff7070" });
const _ln1149 = overlay.addLine({ mode: "scaled", x1: 0.067, y1: 0.5, x2: 0.072, y2: 0.5, color: "#ff7070" });
const _ln1150 = overlay.addLine({ mode: "scaled", x1: 0.072, y1: 0.5, x2: 0.083, y2: 0.5, color: "#ff7070" });
const _ln1151 = overlay.addLine({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.089, y2: 0.49, color: "#ff7070" });
const _ln1152 = overlay.addLine({ mode: "scaled", x1: 0.089, y1: 0.49, x2: 0.092, y2: 0.486, color: "#ff7070" });
const _ln1153 = overlay.addLine({ mode: "scaled", x1: 0.092, y1: 0.486, x2: 0.094, y2: 0.481, color: "#ff7070" });
const _ln1154 = overlay.addLine({ mode: "scaled", x1: 0.094, y1: 0.481, x2: 0.1, y2: 0.471, color: "#ff7070" });
const _ln1155 = overlay.addLine({ mode: "scaled", x1: 0.1, y1: 0.471, x2: 0.106, y2: 0.481, color: "#ff7070" });
const _ln1156 = overlay.addLine({ mode: "scaled", x1: 0.106, y1: 0.481, x2: 0.108, y2: 0.486, color: "#ff7070" });
const _ln1157 = overlay.addLine({ mode: "scaled", x1: 0.108, y1: 0.486, x2: 0.111, y2: 0.49, color: "#ff7070" });
const _ln1158 = overlay.addLine({ mode: "scaled", x1: 0.111, y1: 0.49, x2: 0.117, y2: 0.5, color: "#ff7070" });
const _ln1159 = overlay.addLine({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.128, y2: 0.5, color: "#ff7070" });
const _ln1160 = overlay.addLine({ mode: "scaled", x1: 0.128, y1: 0.5, x2: 0.133, y2: 0.5, color: "#ff7070" });
const _ln1161 = overlay.addLine({ mode: "scaled", x1: 0.133, y1: 0.5, x2: 0.139, y2: 0.5, color: "#ff7070" });
const _ln1162 = overlay.addLine({ mode: "scaled", x1: 0.139, y1: 0.5, x2: 0.15, y2: 0.5, color: "#ff7070" });
const _ln1163 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.156, y2: 0.49, color: "#ff7070" });
const _ln1164 = overlay.addLine({ mode: "scaled", x1: 0.156, y1: 0.49, x2: 0.158, y2: 0.486, color: "#ff7070" });
const _ln1165 = overlay.addLine({ mode: "scaled", x1: 0.158, y1: 0.486, x2: 0.161, y2: 0.481, color: "#ff7070" });
const _ln1166 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.481, x2: 0.167, y2: 0.471, color: "#ff7070" });
const _ln1167 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.161, y2: 0.462, color: "#ff7070" });
const _ln1168 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.462, x2: 0.158, y2: 0.457, color: "#ff7070" });
const _ln1169 = overlay.addLine({ mode: "scaled", x1: 0.158, y1: 0.457, x2: 0.156, y2: 0.452, color: "#ff7070" });
const _ln1170 = overlay.addLine({ mode: "scaled", x1: 0.156, y1: 0.452, x2: 0.15, y2: 0.442, color: "#ff7070" });
const _ln1171 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.442, x2: 0.161, y2: 0.442, color: "#ff7070" });
const _ln1172 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.442, x2: 0.167, y2: 0.442, color: "#ff7070" });
const _ln1173 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.442, x2: 0.172, y2: 0.442, color: "#ff7070" });
const _ln1174 = overlay.addLine({ mode: "scaled", x1: 0.172, y1: 0.442, x2: 0.183, y2: 0.442, color: "#ff7070" });
const _ln1175 = overlay.addLine({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.189, y2: 0.433, color: "#ff7070" });
const _ln1176 = overlay.addLine({ mode: "scaled", x1: 0.189, y1: 0.433, x2: 0.192, y2: 0.428, color: "#ff7070" });
const _ln1177 = overlay.addLine({ mode: "scaled", x1: 0.192, y1: 0.428, x2: 0.194, y2: 0.423, color: "#ff7070" });
const _ln1178 = overlay.addLine({ mode: "scaled", x1: 0.194, y1: 0.423, x2: 0.2, y2: 0.413, color: "#ff7070" });
const _ln1179 = overlay.addLine({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.206, y2: 0.423, color: "#ff7070" });
const _ln1180 = overlay.addLine({ mode: "scaled", x1: 0.206, y1: 0.423, x2: 0.208, y2: 0.428, color: "#ff7070" });
const _ln1181 = overlay.addLine({ mode: "scaled", x1: 0.208, y1: 0.428, x2: 0.211, y2: 0.433, color: "#ff7070" });
const _ln1182 = overlay.addLine({ mode: "scaled", x1: 0.211, y1: 0.433, x2: 0.217, y2: 0.442, color: "#ff7070" });
const _ln1183 = overlay.addLine({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.228, y2: 0.442, color: "#ff7070" });
const _ln1184 = overlay.addLine({ mode: "scaled", x1: 0.228, y1: 0.442, x2: 0.233, y2: 0.442, color: "#ff7070" });
const _ln1185 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.442, x2: 0.239, y2: 0.442, color: "#ff7070" });
const _ln1186 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.442, x2: 0.25, y2: 0.442, color: "#ff7070" });
const _ln1187 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.442, x2: 0.244, y2: 0.452, color: "#ff7070" });
const _ln1188 = overlay.addLine({ mode: "scaled", x1: 0.244, y1: 0.452, x2: 0.242, y2: 0.457, color: "#ff7070" });
const _ln1189 = overlay.addLine({ mode: "scaled", x1: 0.242, y1: 0.457, x2: 0.239, y2: 0.462, color: "#ff7070" });
const _ln1190 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.462, x2: 0.233, y2: 0.471, color: "#ff7070" });
const _ln1191 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.239, y2: 0.481, color: "#ff7070" });
const _ln1192 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.481, x2: 0.242, y2: 0.486, color: "#ff7070" });
const _ln1193 = overlay.addLine({ mode: "scaled", x1: 0.242, y1: 0.486, x2: 0.244, y2: 0.49, color: "#ff7070" });
const _ln1194 = overlay.addLine({ mode: "scaled", x1: 0.244, y1: 0.49, x2: 0.25, y2: 0.5, color: "#ff7070" });
const _ln1195 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.261, y2: 0.5, color: "#ff7070" });
const _ln1196 = overlay.addLine({ mode: "scaled", x1: 0.261, y1: 0.5, x2: 0.267, y2: 0.5, color: "#ff7070" });
const _ln1197 = overlay.addLine({ mode: "scaled", x1: 0.267, y1: 0.5, x2: 0.272, y2: 0.5, color: "#ff7070" });
const _ln1198 = overlay.addLine({ mode: "scaled", x1: 0.272, y1: 0.5, x2: 0.283, y2: 0.5, color: "#ff7070" });
const _ln1199 = overlay.addLine({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.289, y2: 0.49, color: "#ff7070" });
const _ln1200 = overlay.addLine({ mode: "scaled", x1: 0.289, y1: 0.49, x2: 0.292, y2: 0.486, color: "#ff7070" });
const _ln1201 = overlay.addLine({ mode: "scaled", x1: 0.292, y1: 0.486, x2: 0.294, y2: 0.481, color: "#ff7070" });
const _ln1202 = overlay.addLine({ mode: "scaled", x1: 0.294, y1: 0.481, x2: 0.3, y2: 0.471, color: "#ff7070" });
const _ln1203 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.471, x2: 0.306, y2: 0.481, color: "#ff7070" });
const _ln1204 = overlay.addLine({ mode: "scaled", x1: 0.306, y1: 0.481, x2: 0.308, y2: 0.486, color: "#ff7070" });
const _ln1205 = overlay.addLine({ mode: "scaled", x1: 0.308, y1: 0.486, x2: 0.311, y2: 0.49, color: "#ff7070" });
const _ln1206 = overlay.addLine({ mode: "scaled", x1: 0.311, y1: 0.49, x2: 0.317, y2: 0.5, color: "#ff7070" });
const _ln1207 = overlay.addLine({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.328, y2: 0.5, color: "#ff7070" });
const _ln1208 = overlay.addLine({ mode: "scaled", x1: 0.328, y1: 0.5, x2: 0.333, y2: 0.5, color: "#ff7070" });
const _ln1209 = overlay.addLine({ mode: "scaled", x1: 0.333, y1: 0.5, x2: 0.339, y2: 0.5, color: "#ff7070" });
const _ln1210 = overlay.addLine({ mode: "scaled", x1: 0.339, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ff7070" });
const _ln1211 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.356, y2: 0.49, color: "#ff7070" });
const _ln1212 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.49, x2: 0.358, y2: 0.486, color: "#ff7070" });
const _ln1213 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.486, x2: 0.361, y2: 0.481, color: "#ff7070" });
const _ln1214 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.481, x2: 0.367, y2: 0.471, color: "#ff7070" });
const _ln1215 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.361, y2: 0.462, color: "#ff7070" });
const _ln1216 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.462, x2: 0.358, y2: 0.457, color: "#ff7070" });
const _ln1217 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.457, x2: 0.356, y2: 0.452, color: "#ff7070" });
const _ln1218 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.452, x2: 0.35, y2: 0.442, color: "#ff7070" });
const _ln1219 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.442, x2: 0.361, y2: 0.442, color: "#ff7070" });
const _ln1220 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.442, x2: 0.367, y2: 0.442, color: "#ff7070" });
const _ln1221 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.442, x2: 0.372, y2: 0.442, color: "#ff7070" });
const _ln1222 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.442, x2: 0.383, y2: 0.442, color: "#ff7070" });
const _ln1223 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.389, y2: 0.433, color: "#ff7070" });
const _ln1224 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.433, x2: 0.392, y2: 0.428, color: "#ff7070" });
const _ln1225 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.428, x2: 0.394, y2: 0.423, color: "#ff7070" });
const _ln1226 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.423, x2: 0.4, y2: 0.413, color: "#ff7070" });
const _ln1227 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.394, y2: 0.404, color: "#ff7070" });
const _ln1228 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.404, x2: 0.392, y2: 0.399, color: "#ff7070" });
const _ln1229 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.399, x2: 0.389, y2: 0.394, color: "#ff7070" });
const _ln1230 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.394, x2: 0.383, y2: 0.385, color: "#ff7070" });
const _ln1231 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.372, y2: 0.385, color: "#ff7070" });
const _ln1232 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.385, x2: 0.367, y2: 0.385, color: "#ff7070" });
const _ln1233 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.385, x2: 0.361, y2: 0.385, color: "#ff7070" });
const _ln1234 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.385, x2: 0.35, y2: 0.385, color: "#ff7070" });
const _ln1235 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.385, x2: 0.356, y2: 0.375, color: "#ff7070" });
const _ln1236 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.375, x2: 0.358, y2: 0.37, color: "#ff7070" });
const _ln1237 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.37, x2: 0.361, y2: 0.365, color: "#ff7070" });
const _ln1238 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.365, x2: 0.367, y2: 0.356, color: "#ff7070" });
const _ln1239 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.361, y2: 0.346, color: "#ff7070" });
const _ln1240 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.346, x2: 0.358, y2: 0.341, color: "#ff7070" });
const _ln1241 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.341, x2: 0.356, y2: 0.336, color: "#ff7070" });
const _ln1242 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.336, x2: 0.35, y2: 0.327, color: "#ff7070" });
const _ln1243 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.361, y2: 0.327, color: "#ff7070" });
const _ln1244 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.327, x2: 0.367, y2: 0.327, color: "#ff7070" });
const _ln1245 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.327, x2: 0.372, y2: 0.327, color: "#ff7070" });
const _ln1246 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.327, x2: 0.383, y2: 0.327, color: "#ff7070" });
const _ln1247 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.389, y2: 0.317, color: "#ff7070" });
const _ln1248 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.317, x2: 0.392, y2: 0.312, color: "#ff7070" });
const _ln1249 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.312, x2: 0.394, y2: 0.308, color: "#ff7070" });
const _ln1250 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.308, x2: 0.4, y2: 0.298, color: "#ff7070" });
const _ln1251 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.298, x2: 0.406, y2: 0.308, color: "#ff7070" });
const _ln1252 = overlay.addLine({ mode: "scaled", x1: 0.406, y1: 0.308, x2: 0.408, y2: 0.312, color: "#ff7070" });
const _ln1253 = overlay.addLine({ mode: "scaled", x1: 0.408, y1: 0.312, x2: 0.411, y2: 0.317, color: "#ff7070" });
const _ln1254 = overlay.addLine({ mode: "scaled", x1: 0.411, y1: 0.317, x2: 0.417, y2: 0.327, color: "#ff7070" });
const _ln1255 = overlay.addLine({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.428, y2: 0.327, color: "#ff7070" });
const _ln1256 = overlay.addLine({ mode: "scaled", x1: 0.428, y1: 0.327, x2: 0.433, y2: 0.327, color: "#ff7070" });
const _ln1257 = overlay.addLine({ mode: "scaled", x1: 0.433, y1: 0.327, x2: 0.439, y2: 0.327, color: "#ff7070" });
const _ln1258 = overlay.addLine({ mode: "scaled", x1: 0.439, y1: 0.327, x2: 0.45, y2: 0.327, color: "#ff7070" });
const _ln1259 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.456, y2: 0.317, color: "#ff7070" });
const _ln1260 = overlay.addLine({ mode: "scaled", x1: 0.456, y1: 0.317, x2: 0.458, y2: 0.312, color: "#ff7070" });
const _ln1261 = overlay.addLine({ mode: "scaled", x1: 0.458, y1: 0.312, x2: 0.461, y2: 0.308, color: "#ff7070" });
const _ln1262 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.308, x2: 0.467, y2: 0.298, color: "#ff7070" });
const _ln1263 = overlay.addLine({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.461, y2: 0.288, color: "#ff7070" });
const _ln1264 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.288, x2: 0.458, y2: 0.283, color: "#ff7070" });
const _ln1265 = overlay.addLine({ mode: "scaled", x1: 0.458, y1: 0.283, x2: 0.456, y2: 0.279, color: "#ff7070" });
const _ln1266 = overlay.addLine({ mode: "scaled", x1: 0.456, y1: 0.279, x2: 0.45, y2: 0.269, color: "#ff7070" });
const _ln1267 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.269, x2: 0.461, y2: 0.269, color: "#ff7070" });
const _ln1268 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.269, x2: 0.467, y2: 0.269, color: "#ff7070" });
const _ln1269 = overlay.addLine({ mode: "scaled", x1: 0.467, y1: 0.269, x2: 0.472, y2: 0.269, color: "#ff7070" });
const _ln1270 = overlay.addLine({ mode: "scaled", x1: 0.472, y1: 0.269, x2: 0.483, y2: 0.269, color: "#ff7070" });
const _ln1271 = overlay.addLine({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.489, y2: 0.259, color: "#ff7070" });
const _ln1272 = overlay.addLine({ mode: "scaled", x1: 0.489, y1: 0.259, x2: 0.492, y2: 0.255, color: "#ff7070" });
const _ln1273 = overlay.addLine({ mode: "scaled", x1: 0.492, y1: 0.255, x2: 0.494, y2: 0.25, color: "#ff7070" });
const _ln1274 = overlay.addLine({ mode: "scaled", x1: 0.494, y1: 0.25, x2: 0.5, y2: 0.24, color: "#ff7070" });
const _ln1275 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.506, y2: 0.25, color: "#ff7070" });
const _ln1276 = overlay.addLine({ mode: "scaled", x1: 0.506, y1: 0.25, x2: 0.508, y2: 0.255, color: "#ff7070" });
const _ln1277 = overlay.addLine({ mode: "scaled", x1: 0.508, y1: 0.255, x2: 0.511, y2: 0.259, color: "#ff7070" });
const _ln1278 = overlay.addLine({ mode: "scaled", x1: 0.511, y1: 0.259, x2: 0.517, y2: 0.269, color: "#ff7070" });
const _ln1279 = overlay.addLine({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.528, y2: 0.269, color: "#ff7070" });
const _ln1280 = overlay.addLine({ mode: "scaled", x1: 0.528, y1: 0.269, x2: 0.533, y2: 0.269, color: "#ff7070" });
const _ln1281 = overlay.addLine({ mode: "scaled", x1: 0.533, y1: 0.269, x2: 0.539, y2: 0.269, color: "#ff7070" });
const _ln1282 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.269, x2: 0.55, y2: 0.269, color: "#ff7070" });
const _ln1283 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.269, x2: 0.544, y2: 0.279, color: "#ff7070" });
const _ln1284 = overlay.addLine({ mode: "scaled", x1: 0.544, y1: 0.279, x2: 0.542, y2: 0.283, color: "#ff7070" });
const _ln1285 = overlay.addLine({ mode: "scaled", x1: 0.542, y1: 0.283, x2: 0.539, y2: 0.288, color: "#ff7070" });
const _ln1286 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.288, x2: 0.533, y2: 0.298, color: "#ff7070" });
const _ln1287 = overlay.addLine({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.539, y2: 0.308, color: "#ff7070" });
const _ln1288 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.308, x2: 0.542, y2: 0.312, color: "#ff7070" });
const _ln1289 = overlay.addLine({ mode: "scaled", x1: 0.542, y1: 0.312, x2: 0.544, y2: 0.317, color: "#ff7070" });
const _ln1290 = overlay.addLine({ mode: "scaled", x1: 0.544, y1: 0.317, x2: 0.55, y2: 0.327, color: "#ff7070" });
const _ln1291 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.561, y2: 0.327, color: "#ff7070" });
const _ln1292 = overlay.addLine({ mode: "scaled", x1: 0.561, y1: 0.327, x2: 0.567, y2: 0.327, color: "#ff7070" });
const _ln1293 = overlay.addLine({ mode: "scaled", x1: 0.567, y1: 0.327, x2: 0.572, y2: 0.327, color: "#ff7070" });
const _ln1294 = overlay.addLine({ mode: "scaled", x1: 0.572, y1: 0.327, x2: 0.583, y2: 0.327, color: "#ff7070" });
const _ln1295 = overlay.addLine({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.589, y2: 0.317, color: "#ff7070" });
const _ln1296 = overlay.addLine({ mode: "scaled", x1: 0.589, y1: 0.317, x2: 0.592, y2: 0.312, color: "#ff7070" });
const _ln1297 = overlay.addLine({ mode: "scaled", x1: 0.592, y1: 0.312, x2: 0.594, y2: 0.308, color: "#ff7070" });
const _ln1298 = overlay.addLine({ mode: "scaled", x1: 0.594, y1: 0.308, x2: 0.6, y2: 0.298, color: "#ff7070" });
const _ln1299 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.298, x2: 0.606, y2: 0.308, color: "#ff7070" });
const _ln1300 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.308, x2: 0.608, y2: 0.312, color: "#ff7070" });
const _ln1301 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.312, x2: 0.611, y2: 0.317, color: "#ff7070" });
const _ln1302 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.317, x2: 0.617, y2: 0.327, color: "#ff7070" });
const _ln1303 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.628, y2: 0.327, color: "#ff7070" });
const _ln1304 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.327, x2: 0.633, y2: 0.327, color: "#ff7070" });
const _ln1305 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.327, x2: 0.639, y2: 0.327, color: "#ff7070" });
const _ln1306 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.327, x2: 0.65, y2: 0.327, color: "#ff7070" });
const _ln1307 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.644, y2: 0.336, color: "#ff7070" });
const _ln1308 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.336, x2: 0.642, y2: 0.341, color: "#ff7070" });
const _ln1309 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.341, x2: 0.639, y2: 0.346, color: "#ff7070" });
const _ln1310 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.346, x2: 0.633, y2: 0.356, color: "#ff7070" });
const _ln1311 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.639, y2: 0.365, color: "#ff7070" });
const _ln1312 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.365, x2: 0.642, y2: 0.37, color: "#ff7070" });
const _ln1313 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.37, x2: 0.644, y2: 0.375, color: "#ff7070" });
const _ln1314 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.375, x2: 0.65, y2: 0.385, color: "#ff7070" });
const _ln1315 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.385, x2: 0.639, y2: 0.385, color: "#ff7070" });
const _ln1316 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.385, x2: 0.633, y2: 0.385, color: "#ff7070" });
const _ln1317 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.385, x2: 0.628, y2: 0.385, color: "#ff7070" });
const _ln1318 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.385, x2: 0.617, y2: 0.385, color: "#ff7070" });
const _ln1319 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.611, y2: 0.394, color: "#ff7070" });
const _ln1320 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.394, x2: 0.608, y2: 0.399, color: "#ff7070" });
const _ln1321 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.399, x2: 0.606, y2: 0.404, color: "#ff7070" });
const _ln1322 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.404, x2: 0.6, y2: 0.413, color: "#ff7070" });
const _ln1323 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.606, y2: 0.423, color: "#ff7070" });
const _ln1324 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.423, x2: 0.608, y2: 0.428, color: "#ff7070" });
const _ln1325 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.428, x2: 0.611, y2: 0.433, color: "#ff7070" });
const _ln1326 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.433, x2: 0.617, y2: 0.442, color: "#ff7070" });
const _ln1327 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.628, y2: 0.442, color: "#ff7070" });
const _ln1328 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.442, x2: 0.633, y2: 0.442, color: "#ff7070" });
const _ln1329 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.442, x2: 0.639, y2: 0.442, color: "#ff7070" });
const _ln1330 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.442, x2: 0.65, y2: 0.442, color: "#ff7070" });
const _ln1331 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.442, x2: 0.644, y2: 0.452, color: "#ff7070" });
const _ln1332 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.452, x2: 0.642, y2: 0.457, color: "#ff7070" });
const _ln1333 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.457, x2: 0.639, y2: 0.462, color: "#ff7070" });
const _ln1334 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.462, x2: 0.633, y2: 0.471, color: "#ff7070" });
const _ln1335 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.639, y2: 0.481, color: "#ff7070" });
const _ln1336 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.481, x2: 0.642, y2: 0.486, color: "#ff7070" });
const _ln1337 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.486, x2: 0.644, y2: 0.49, color: "#ff7070" });
const _ln1338 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.49, x2: 0.65, y2: 0.5, color: "#ff7070" });
const _ln1339 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.661, y2: 0.5, color: "#ff7070" });
const _ln1340 = overlay.addLine({ mode: "scaled", x1: 0.661, y1: 0.5, x2: 0.667, y2: 0.5, color: "#ff7070" });
const _ln1341 = overlay.addLine({ mode: "scaled", x1: 0.667, y1: 0.5, x2: 0.672, y2: 0.5, color: "#ff7070" });
const _ln1342 = overlay.addLine({ mode: "scaled", x1: 0.672, y1: 0.5, x2: 0.683, y2: 0.5, color: "#ff7070" });
const _ln1343 = overlay.addLine({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.689, y2: 0.49, color: "#ff7070" });
const _ln1344 = overlay.addLine({ mode: "scaled", x1: 0.689, y1: 0.49, x2: 0.692, y2: 0.486, color: "#ff7070" });
const _ln1345 = overlay.addLine({ mode: "scaled", x1: 0.692, y1: 0.486, x2: 0.694, y2: 0.481, color: "#ff7070" });
const _ln1346 = overlay.addLine({ mode: "scaled", x1: 0.694, y1: 0.481, x2: 0.7, y2: 0.471, color: "#ff7070" });
const _ln1347 = overlay.addLine({ mode: "scaled", x1: 0.7, y1: 0.471, x2: 0.706, y2: 0.481, color: "#ff7070" });
const _ln1348 = overlay.addLine({ mode: "scaled", x1: 0.706, y1: 0.481, x2: 0.708, y2: 0.486, color: "#ff7070" });
const _ln1349 = overlay.addLine({ mode: "scaled", x1: 0.708, y1: 0.486, x2: 0.711, y2: 0.49, color: "#ff7070" });
const _ln1350 = overlay.addLine({ mode: "scaled", x1: 0.711, y1: 0.49, x2: 0.717, y2: 0.5, color: "#ff7070" });
const _ln1351 = overlay.addLine({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.728, y2: 0.5, color: "#ff7070" });
const _ln1352 = overlay.addLine({ mode: "scaled", x1: 0.728, y1: 0.5, x2: 0.733, y2: 0.5, color: "#ff7070" });
const _ln1353 = overlay.addLine({ mode: "scaled", x1: 0.733, y1: 0.5, x2: 0.739, y2: 0.5, color: "#ff7070" });
const _ln1354 = overlay.addLine({ mode: "scaled", x1: 0.739, y1: 0.5, x2: 0.75, y2: 0.5, color: "#ff7070" });
const _ln1355 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.756, y2: 0.49, color: "#ff7070" });
const _ln1356 = overlay.addLine({ mode: "scaled", x1: 0.756, y1: 0.49, x2: 0.758, y2: 0.486, color: "#ff7070" });
const _ln1357 = overlay.addLine({ mode: "scaled", x1: 0.758, y1: 0.486, x2: 0.761, y2: 0.481, color: "#ff7070" });
const _ln1358 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.481, x2: 0.767, y2: 0.471, color: "#ff7070" });
const _ln1359 = overlay.addLine({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.761, y2: 0.462, color: "#ff7070" });
const _ln1360 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.462, x2: 0.758, y2: 0.457, color: "#ff7070" });
const _ln1361 = overlay.addLine({ mode: "scaled", x1: 0.758, y1: 0.457, x2: 0.756, y2: 0.452, color: "#ff7070" });
const _ln1362 = overlay.addLine({ mode: "scaled", x1: 0.756, y1: 0.452, x2: 0.75, y2: 0.442, color: "#ff7070" });
const _ln1363 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.442, x2: 0.761, y2: 0.442, color: "#ff7070" });
const _ln1364 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.442, x2: 0.767, y2: 0.442, color: "#ff7070" });
const _ln1365 = overlay.addLine({ mode: "scaled", x1: 0.767, y1: 0.442, x2: 0.772, y2: 0.442, color: "#ff7070" });
const _ln1366 = overlay.addLine({ mode: "scaled", x1: 0.772, y1: 0.442, x2: 0.783, y2: 0.442, color: "#ff7070" });
const _ln1367 = overlay.addLine({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.789, y2: 0.433, color: "#ff7070" });
const _ln1368 = overlay.addLine({ mode: "scaled", x1: 0.789, y1: 0.433, x2: 0.792, y2: 0.428, color: "#ff7070" });
const _ln1369 = overlay.addLine({ mode: "scaled", x1: 0.792, y1: 0.428, x2: 0.794, y2: 0.423, color: "#ff7070" });
const _ln1370 = overlay.addLine({ mode: "scaled", x1: 0.794, y1: 0.423, x2: 0.8, y2: 0.413, color: "#ff7070" });
const _ln1371 = overlay.addLine({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.806, y2: 0.423, color: "#ff7070" });
const _ln1372 = overlay.addLine({ mode: "scaled", x1: 0.806, y1: 0.423, x2: 0.808, y2: 0.428, color: "#ff7070" });
const _ln1373 = overlay.addLine({ mode: "scaled", x1: 0.808, y1: 0.428, x2: 0.811, y2: 0.433, color: "#ff7070" });
const _ln1374 = overlay.addLine({ mode: "scaled", x1: 0.811, y1: 0.433, x2: 0.817, y2: 0.442, color: "#ff7070" });
const _ln1375 = overlay.addLine({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.828, y2: 0.442, color: "#ff7070" });
const _ln1376 = overlay.addLine({ mode: "scaled", x1: 0.828, y1: 0.442, x2: 0.833, y2: 0.442, color: "#ff7070" });
const _ln1377 = overlay.addLine({ mode: "scaled", x1: 0.833, y1: 0.442, x2: 0.839, y2: 0.442, color: "#ff7070" });
const _ln1378 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.442, x2: 0.85, y2: 0.442, color: "#ff7070" });
const _ln1379 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.442, x2: 0.844, y2: 0.452, color: "#ff7070" });
const _ln1380 = overlay.addLine({ mode: "scaled", x1: 0.844, y1: 0.452, x2: 0.842, y2: 0.457, color: "#ff7070" });
const _ln1381 = overlay.addLine({ mode: "scaled", x1: 0.842, y1: 0.457, x2: 0.839, y2: 0.462, color: "#ff7070" });
const _ln1382 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.462, x2: 0.833, y2: 0.471, color: "#ff7070" });
const _ln1383 = overlay.addLine({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.839, y2: 0.481, color: "#ff7070" });
const _ln1384 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.481, x2: 0.842, y2: 0.486, color: "#ff7070" });
const _ln1385 = overlay.addLine({ mode: "scaled", x1: 0.842, y1: 0.486, x2: 0.844, y2: 0.49, color: "#ff7070" });
const _ln1386 = overlay.addLine({ mode: "scaled", x1: 0.844, y1: 0.49, x2: 0.85, y2: 0.5, color: "#ff7070" });
const _ln1387 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.861, y2: 0.5, color: "#ff7070" });
const _ln1388 = overlay.addLine({ mode: "scaled", x1: 0.861, y1: 0.5, x2: 0.867, y2: 0.5, color: "#ff7070" });
const _ln1389 = overlay.addLine({ mode: "scaled", x1: 0.867, y1: 0.5, x2: 0.872, y2: 0.5, color: "#ff7070" });
const _ln1390 = overlay.addLine({ mode: "scaled", x1: 0.872, y1: 0.5, x2: 0.883, y2: 0.5, color: "#ff7070" });
const _ln1391 = overlay.addLine({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.889, y2: 0.49, color: "#ff7070" });
const _ln1392 = overlay.addLine({ mode: "scaled", x1: 0.889, y1: 0.49, x2: 0.892, y2: 0.486, color: "#ff7070" });
const _ln1393 = overlay.addLine({ mode: "scaled", x1: 0.892, y1: 0.486, x2: 0.894, y2: 0.481, color: "#ff7070" });
const _ln1394 = overlay.addLine({ mode: "scaled", x1: 0.894, y1: 0.481, x2: 0.9, y2: 0.471, color: "#ff7070" });
const _ln1395 = overlay.addLine({ mode: "scaled", x1: 0.9, y1: 0.471, x2: 0.906, y2: 0.481, color: "#ff7070" });
const _ln1396 = overlay.addLine({ mode: "scaled", x1: 0.906, y1: 0.481, x2: 0.908, y2: 0.486, color: "#ff7070" });
const _ln1397 = overlay.addLine({ mode: "scaled", x1: 0.908, y1: 0.486, x2: 0.911, y2: 0.49, color: "#ff7070" });
const _ln1398 = overlay.addLine({ mode: "scaled", x1: 0.911, y1: 0.49, x2: 0.917, y2: 0.5, color: "#ff7070" });
const _ln1399 = overlay.addLine({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.928, y2: 0.5, color: "#ff7070" });
const _ln1400 = overlay.addLine({ mode: "scaled", x1: 0.928, y1: 0.5, x2: 0.933, y2: 0.5, color: "#ff7070" });
const _ln1401 = overlay.addLine({ mode: "scaled", x1: 0.933, y1: 0.5, x2: 0.939, y2: 0.5, color: "#ff7070" });
const _ln1402 = overlay.addLine({ mode: "scaled", x1: 0.939, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
await Promise.all([
  _ln1147.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.061, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1148.morphTo({ mode: "scaled", x1: 0.061, y1: 0.5, x2: 0.067, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1149.morphTo({ mode: "scaled", x1: 0.067, y1: 0.49, x2: 0.072, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1150.morphTo({ mode: "scaled", x1: 0.072, y1: 0.5, x2: 0.083, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1151.morphTo({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.089, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1152.morphTo({ mode: "scaled", x1: 0.089, y1: 0.49, x2: 0.083, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1153.morphTo({ mode: "scaled", x1: 0.083, y1: 0.481, x2: 0.094, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1154.morphTo({ mode: "scaled", x1: 0.094, y1: 0.481, x2: 0.1, y2: 0.471 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1155.morphTo({ mode: "scaled", x1: 0.1, y1: 0.471, x2: 0.106, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1156.morphTo({ mode: "scaled", x1: 0.106, y1: 0.481, x2: 0.117, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1157.morphTo({ mode: "scaled", x1: 0.117, y1: 0.481, x2: 0.111, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1158.morphTo({ mode: "scaled", x1: 0.111, y1: 0.49, x2: 0.117, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1159.morphTo({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.128, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1160.morphTo({ mode: "scaled", x1: 0.128, y1: 0.5, x2: 0.133, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1161.morphTo({ mode: "scaled", x1: 0.133, y1: 0.49, x2: 0.139, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1162.morphTo({ mode: "scaled", x1: 0.139, y1: 0.5, x2: 0.15, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1163.morphTo({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.156, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1164.morphTo({ mode: "scaled", x1: 0.156, y1: 0.49, x2: 0.15, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1165.morphTo({ mode: "scaled", x1: 0.15, y1: 0.481, x2: 0.161, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1166.morphTo({ mode: "scaled", x1: 0.161, y1: 0.481, x2: 0.167, y2: 0.471 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1167.morphTo({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.161, y2: 0.462 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1168.morphTo({ mode: "scaled", x1: 0.161, y1: 0.462, x2: 0.15, y2: 0.462 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1169.morphTo({ mode: "scaled", x1: 0.15, y1: 0.462, x2: 0.156, y2: 0.452 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1170.morphTo({ mode: "scaled", x1: 0.156, y1: 0.452, x2: 0.15, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1171.morphTo({ mode: "scaled", x1: 0.15, y1: 0.442, x2: 0.161, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1172.morphTo({ mode: "scaled", x1: 0.161, y1: 0.442, x2: 0.167, y2: 0.433 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1173.morphTo({ mode: "scaled", x1: 0.167, y1: 0.433, x2: 0.172, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1174.morphTo({ mode: "scaled", x1: 0.172, y1: 0.442, x2: 0.183, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1175.morphTo({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.189, y2: 0.433 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1176.morphTo({ mode: "scaled", x1: 0.189, y1: 0.433, x2: 0.183, y2: 0.423 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1177.morphTo({ mode: "scaled", x1: 0.183, y1: 0.423, x2: 0.194, y2: 0.423 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1178.morphTo({ mode: "scaled", x1: 0.194, y1: 0.423, x2: 0.2, y2: 0.413 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1179.morphTo({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.206, y2: 0.423 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1180.morphTo({ mode: "scaled", x1: 0.206, y1: 0.423, x2: 0.217, y2: 0.423 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1181.morphTo({ mode: "scaled", x1: 0.217, y1: 0.423, x2: 0.211, y2: 0.433 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1182.morphTo({ mode: "scaled", x1: 0.211, y1: 0.433, x2: 0.217, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1183.morphTo({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.228, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1184.morphTo({ mode: "scaled", x1: 0.228, y1: 0.442, x2: 0.233, y2: 0.433 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1185.morphTo({ mode: "scaled", x1: 0.233, y1: 0.433, x2: 0.239, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1186.morphTo({ mode: "scaled", x1: 0.239, y1: 0.442, x2: 0.25, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1187.morphTo({ mode: "scaled", x1: 0.25, y1: 0.442, x2: 0.244, y2: 0.452 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1188.morphTo({ mode: "scaled", x1: 0.244, y1: 0.452, x2: 0.25, y2: 0.462 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1189.morphTo({ mode: "scaled", x1: 0.25, y1: 0.462, x2: 0.239, y2: 0.462 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1190.morphTo({ mode: "scaled", x1: 0.239, y1: 0.462, x2: 0.233, y2: 0.471 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1191.morphTo({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.239, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1192.morphTo({ mode: "scaled", x1: 0.239, y1: 0.481, x2: 0.25, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1193.morphTo({ mode: "scaled", x1: 0.25, y1: 0.481, x2: 0.244, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1194.morphTo({ mode: "scaled", x1: 0.244, y1: 0.49, x2: 0.25, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1195.morphTo({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.261, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1196.morphTo({ mode: "scaled", x1: 0.261, y1: 0.5, x2: 0.267, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1197.morphTo({ mode: "scaled", x1: 0.267, y1: 0.49, x2: 0.272, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1198.morphTo({ mode: "scaled", x1: 0.272, y1: 0.5, x2: 0.283, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1199.morphTo({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.289, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1200.morphTo({ mode: "scaled", x1: 0.289, y1: 0.49, x2: 0.283, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1201.morphTo({ mode: "scaled", x1: 0.283, y1: 0.481, x2: 0.294, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1202.morphTo({ mode: "scaled", x1: 0.294, y1: 0.481, x2: 0.3, y2: 0.471 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1203.morphTo({ mode: "scaled", x1: 0.3, y1: 0.471, x2: 0.306, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1204.morphTo({ mode: "scaled", x1: 0.306, y1: 0.481, x2: 0.317, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1205.morphTo({ mode: "scaled", x1: 0.317, y1: 0.481, x2: 0.311, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1206.morphTo({ mode: "scaled", x1: 0.311, y1: 0.49, x2: 0.317, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1207.morphTo({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.328, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1208.morphTo({ mode: "scaled", x1: 0.328, y1: 0.5, x2: 0.333, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1209.morphTo({ mode: "scaled", x1: 0.333, y1: 0.49, x2: 0.339, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1210.morphTo({ mode: "scaled", x1: 0.339, y1: 0.5, x2: 0.35, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1211.morphTo({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.356, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1212.morphTo({ mode: "scaled", x1: 0.356, y1: 0.49, x2: 0.35, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1213.morphTo({ mode: "scaled", x1: 0.35, y1: 0.481, x2: 0.361, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1214.morphTo({ mode: "scaled", x1: 0.361, y1: 0.481, x2: 0.367, y2: 0.471 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1215.morphTo({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.361, y2: 0.462 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1216.morphTo({ mode: "scaled", x1: 0.361, y1: 0.462, x2: 0.35, y2: 0.462 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1217.morphTo({ mode: "scaled", x1: 0.35, y1: 0.462, x2: 0.356, y2: 0.452 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1218.morphTo({ mode: "scaled", x1: 0.356, y1: 0.452, x2: 0.35, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1219.morphTo({ mode: "scaled", x1: 0.35, y1: 0.442, x2: 0.361, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1220.morphTo({ mode: "scaled", x1: 0.361, y1: 0.442, x2: 0.367, y2: 0.433 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1221.morphTo({ mode: "scaled", x1: 0.367, y1: 0.433, x2: 0.372, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1222.morphTo({ mode: "scaled", x1: 0.372, y1: 0.442, x2: 0.383, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1223.morphTo({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.389, y2: 0.433 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1224.morphTo({ mode: "scaled", x1: 0.389, y1: 0.433, x2: 0.383, y2: 0.423 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1225.morphTo({ mode: "scaled", x1: 0.383, y1: 0.423, x2: 0.394, y2: 0.423 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1226.morphTo({ mode: "scaled", x1: 0.394, y1: 0.423, x2: 0.4, y2: 0.413 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1227.morphTo({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.394, y2: 0.404 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1228.morphTo({ mode: "scaled", x1: 0.394, y1: 0.404, x2: 0.383, y2: 0.404 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1229.morphTo({ mode: "scaled", x1: 0.383, y1: 0.404, x2: 0.389, y2: 0.394 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1230.morphTo({ mode: "scaled", x1: 0.389, y1: 0.394, x2: 0.383, y2: 0.385 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1231.morphTo({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.372, y2: 0.385 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1232.morphTo({ mode: "scaled", x1: 0.372, y1: 0.385, x2: 0.367, y2: 0.394 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1233.morphTo({ mode: "scaled", x1: 0.367, y1: 0.394, x2: 0.361, y2: 0.385 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1234.morphTo({ mode: "scaled", x1: 0.361, y1: 0.385, x2: 0.35, y2: 0.385 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1235.morphTo({ mode: "scaled", x1: 0.35, y1: 0.385, x2: 0.356, y2: 0.375 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1236.morphTo({ mode: "scaled", x1: 0.356, y1: 0.375, x2: 0.35, y2: 0.365 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1237.morphTo({ mode: "scaled", x1: 0.35, y1: 0.365, x2: 0.361, y2: 0.365 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1238.morphTo({ mode: "scaled", x1: 0.361, y1: 0.365, x2: 0.367, y2: 0.356 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1239.morphTo({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.361, y2: 0.346 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1240.morphTo({ mode: "scaled", x1: 0.361, y1: 0.346, x2: 0.35, y2: 0.346 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1241.morphTo({ mode: "scaled", x1: 0.35, y1: 0.346, x2: 0.356, y2: 0.336 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1242.morphTo({ mode: "scaled", x1: 0.356, y1: 0.336, x2: 0.35, y2: 0.327 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1243.morphTo({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.361, y2: 0.327 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1244.morphTo({ mode: "scaled", x1: 0.361, y1: 0.327, x2: 0.367, y2: 0.317 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1245.morphTo({ mode: "scaled", x1: 0.367, y1: 0.317, x2: 0.372, y2: 0.327 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1246.morphTo({ mode: "scaled", x1: 0.372, y1: 0.327, x2: 0.383, y2: 0.327 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1247.morphTo({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.389, y2: 0.317 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1248.morphTo({ mode: "scaled", x1: 0.389, y1: 0.317, x2: 0.383, y2: 0.308 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1249.morphTo({ mode: "scaled", x1: 0.383, y1: 0.308, x2: 0.394, y2: 0.308 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1250.morphTo({ mode: "scaled", x1: 0.394, y1: 0.308, x2: 0.4, y2: 0.298 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1251.morphTo({ mode: "scaled", x1: 0.4, y1: 0.298, x2: 0.406, y2: 0.308 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1252.morphTo({ mode: "scaled", x1: 0.406, y1: 0.308, x2: 0.417, y2: 0.308 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1253.morphTo({ mode: "scaled", x1: 0.417, y1: 0.308, x2: 0.411, y2: 0.317 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1254.morphTo({ mode: "scaled", x1: 0.411, y1: 0.317, x2: 0.417, y2: 0.327 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1255.morphTo({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.428, y2: 0.327 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1256.morphTo({ mode: "scaled", x1: 0.428, y1: 0.327, x2: 0.433, y2: 0.317 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1257.morphTo({ mode: "scaled", x1: 0.433, y1: 0.317, x2: 0.439, y2: 0.327 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1258.morphTo({ mode: "scaled", x1: 0.439, y1: 0.327, x2: 0.45, y2: 0.327 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1259.morphTo({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.456, y2: 0.317 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1260.morphTo({ mode: "scaled", x1: 0.456, y1: 0.317, x2: 0.45, y2: 0.308 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1261.morphTo({ mode: "scaled", x1: 0.45, y1: 0.308, x2: 0.461, y2: 0.308 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1262.morphTo({ mode: "scaled", x1: 0.461, y1: 0.308, x2: 0.467, y2: 0.298 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1263.morphTo({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.461, y2: 0.288 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1264.morphTo({ mode: "scaled", x1: 0.461, y1: 0.288, x2: 0.45, y2: 0.288 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1265.morphTo({ mode: "scaled", x1: 0.45, y1: 0.288, x2: 0.456, y2: 0.279 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1266.morphTo({ mode: "scaled", x1: 0.456, y1: 0.279, x2: 0.45, y2: 0.269 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1267.morphTo({ mode: "scaled", x1: 0.45, y1: 0.269, x2: 0.461, y2: 0.269 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1268.morphTo({ mode: "scaled", x1: 0.461, y1: 0.269, x2: 0.467, y2: 0.259 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1269.morphTo({ mode: "scaled", x1: 0.467, y1: 0.259, x2: 0.472, y2: 0.269 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1270.morphTo({ mode: "scaled", x1: 0.472, y1: 0.269, x2: 0.483, y2: 0.269 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1271.morphTo({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.489, y2: 0.259 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1272.morphTo({ mode: "scaled", x1: 0.489, y1: 0.259, x2: 0.483, y2: 0.25 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1273.morphTo({ mode: "scaled", x1: 0.483, y1: 0.25, x2: 0.494, y2: 0.25 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1274.morphTo({ mode: "scaled", x1: 0.494, y1: 0.25, x2: 0.5, y2: 0.24 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1275.morphTo({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.506, y2: 0.25 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1276.morphTo({ mode: "scaled", x1: 0.506, y1: 0.25, x2: 0.517, y2: 0.25 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1277.morphTo({ mode: "scaled", x1: 0.517, y1: 0.25, x2: 0.511, y2: 0.259 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1278.morphTo({ mode: "scaled", x1: 0.511, y1: 0.259, x2: 0.517, y2: 0.269 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1279.morphTo({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.528, y2: 0.269 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1280.morphTo({ mode: "scaled", x1: 0.528, y1: 0.269, x2: 0.533, y2: 0.259 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1281.morphTo({ mode: "scaled", x1: 0.533, y1: 0.259, x2: 0.539, y2: 0.269 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1282.morphTo({ mode: "scaled", x1: 0.539, y1: 0.269, x2: 0.55, y2: 0.269 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1283.morphTo({ mode: "scaled", x1: 0.55, y1: 0.269, x2: 0.544, y2: 0.279 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1284.morphTo({ mode: "scaled", x1: 0.544, y1: 0.279, x2: 0.55, y2: 0.288 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1285.morphTo({ mode: "scaled", x1: 0.55, y1: 0.288, x2: 0.539, y2: 0.288 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1286.morphTo({ mode: "scaled", x1: 0.539, y1: 0.288, x2: 0.533, y2: 0.298 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1287.morphTo({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.539, y2: 0.308 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1288.morphTo({ mode: "scaled", x1: 0.539, y1: 0.308, x2: 0.55, y2: 0.308 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1289.morphTo({ mode: "scaled", x1: 0.55, y1: 0.308, x2: 0.544, y2: 0.317 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1290.morphTo({ mode: "scaled", x1: 0.544, y1: 0.317, x2: 0.55, y2: 0.327 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1291.morphTo({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.561, y2: 0.327 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1292.morphTo({ mode: "scaled", x1: 0.561, y1: 0.327, x2: 0.567, y2: 0.317 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1293.morphTo({ mode: "scaled", x1: 0.567, y1: 0.317, x2: 0.572, y2: 0.327 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1294.morphTo({ mode: "scaled", x1: 0.572, y1: 0.327, x2: 0.583, y2: 0.327 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1295.morphTo({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.589, y2: 0.317 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1296.morphTo({ mode: "scaled", x1: 0.589, y1: 0.317, x2: 0.583, y2: 0.308 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1297.morphTo({ mode: "scaled", x1: 0.583, y1: 0.308, x2: 0.594, y2: 0.308 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1298.morphTo({ mode: "scaled", x1: 0.594, y1: 0.308, x2: 0.6, y2: 0.298 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1299.morphTo({ mode: "scaled", x1: 0.6, y1: 0.298, x2: 0.606, y2: 0.308 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1300.morphTo({ mode: "scaled", x1: 0.606, y1: 0.308, x2: 0.617, y2: 0.308 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1301.morphTo({ mode: "scaled", x1: 0.617, y1: 0.308, x2: 0.611, y2: 0.317 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1302.morphTo({ mode: "scaled", x1: 0.611, y1: 0.317, x2: 0.617, y2: 0.327 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1303.morphTo({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.628, y2: 0.327 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1304.morphTo({ mode: "scaled", x1: 0.628, y1: 0.327, x2: 0.633, y2: 0.317 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1305.morphTo({ mode: "scaled", x1: 0.633, y1: 0.317, x2: 0.639, y2: 0.327 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1306.morphTo({ mode: "scaled", x1: 0.639, y1: 0.327, x2: 0.65, y2: 0.327 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1307.morphTo({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.644, y2: 0.336 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1308.morphTo({ mode: "scaled", x1: 0.644, y1: 0.336, x2: 0.65, y2: 0.346 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1309.morphTo({ mode: "scaled", x1: 0.65, y1: 0.346, x2: 0.639, y2: 0.346 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1310.morphTo({ mode: "scaled", x1: 0.639, y1: 0.346, x2: 0.633, y2: 0.356 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1311.morphTo({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.639, y2: 0.365 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1312.morphTo({ mode: "scaled", x1: 0.639, y1: 0.365, x2: 0.65, y2: 0.365 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1313.morphTo({ mode: "scaled", x1: 0.65, y1: 0.365, x2: 0.644, y2: 0.375 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1314.morphTo({ mode: "scaled", x1: 0.644, y1: 0.375, x2: 0.65, y2: 0.385 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1315.morphTo({ mode: "scaled", x1: 0.65, y1: 0.385, x2: 0.639, y2: 0.385 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1316.morphTo({ mode: "scaled", x1: 0.639, y1: 0.385, x2: 0.633, y2: 0.394 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1317.morphTo({ mode: "scaled", x1: 0.633, y1: 0.394, x2: 0.628, y2: 0.385 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1318.morphTo({ mode: "scaled", x1: 0.628, y1: 0.385, x2: 0.617, y2: 0.385 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1319.morphTo({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.611, y2: 0.394 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1320.morphTo({ mode: "scaled", x1: 0.611, y1: 0.394, x2: 0.617, y2: 0.404 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1321.morphTo({ mode: "scaled", x1: 0.617, y1: 0.404, x2: 0.606, y2: 0.404 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1322.morphTo({ mode: "scaled", x1: 0.606, y1: 0.404, x2: 0.6, y2: 0.413 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1323.morphTo({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.606, y2: 0.423 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1324.morphTo({ mode: "scaled", x1: 0.606, y1: 0.423, x2: 0.617, y2: 0.423 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1325.morphTo({ mode: "scaled", x1: 0.617, y1: 0.423, x2: 0.611, y2: 0.433 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1326.morphTo({ mode: "scaled", x1: 0.611, y1: 0.433, x2: 0.617, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1327.morphTo({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.628, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1328.morphTo({ mode: "scaled", x1: 0.628, y1: 0.442, x2: 0.633, y2: 0.433 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1329.morphTo({ mode: "scaled", x1: 0.633, y1: 0.433, x2: 0.639, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1330.morphTo({ mode: "scaled", x1: 0.639, y1: 0.442, x2: 0.65, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1331.morphTo({ mode: "scaled", x1: 0.65, y1: 0.442, x2: 0.644, y2: 0.452 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1332.morphTo({ mode: "scaled", x1: 0.644, y1: 0.452, x2: 0.65, y2: 0.462 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1333.morphTo({ mode: "scaled", x1: 0.65, y1: 0.462, x2: 0.639, y2: 0.462 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1334.morphTo({ mode: "scaled", x1: 0.639, y1: 0.462, x2: 0.633, y2: 0.471 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1335.morphTo({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.639, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1336.morphTo({ mode: "scaled", x1: 0.639, y1: 0.481, x2: 0.65, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1337.morphTo({ mode: "scaled", x1: 0.65, y1: 0.481, x2: 0.644, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1338.morphTo({ mode: "scaled", x1: 0.644, y1: 0.49, x2: 0.65, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1339.morphTo({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.661, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1340.morphTo({ mode: "scaled", x1: 0.661, y1: 0.5, x2: 0.667, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1341.morphTo({ mode: "scaled", x1: 0.667, y1: 0.49, x2: 0.672, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1342.morphTo({ mode: "scaled", x1: 0.672, y1: 0.5, x2: 0.683, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1343.morphTo({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.689, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1344.morphTo({ mode: "scaled", x1: 0.689, y1: 0.49, x2: 0.683, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1345.morphTo({ mode: "scaled", x1: 0.683, y1: 0.481, x2: 0.694, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1346.morphTo({ mode: "scaled", x1: 0.694, y1: 0.481, x2: 0.7, y2: 0.471 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1347.morphTo({ mode: "scaled", x1: 0.7, y1: 0.471, x2: 0.706, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1348.morphTo({ mode: "scaled", x1: 0.706, y1: 0.481, x2: 0.717, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1349.morphTo({ mode: "scaled", x1: 0.717, y1: 0.481, x2: 0.711, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1350.morphTo({ mode: "scaled", x1: 0.711, y1: 0.49, x2: 0.717, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1351.morphTo({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.728, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1352.morphTo({ mode: "scaled", x1: 0.728, y1: 0.5, x2: 0.733, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1353.morphTo({ mode: "scaled", x1: 0.733, y1: 0.49, x2: 0.739, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1354.morphTo({ mode: "scaled", x1: 0.739, y1: 0.5, x2: 0.75, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1355.morphTo({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.756, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1356.morphTo({ mode: "scaled", x1: 0.756, y1: 0.49, x2: 0.75, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1357.morphTo({ mode: "scaled", x1: 0.75, y1: 0.481, x2: 0.761, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1358.morphTo({ mode: "scaled", x1: 0.761, y1: 0.481, x2: 0.767, y2: 0.471 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1359.morphTo({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.761, y2: 0.462 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1360.morphTo({ mode: "scaled", x1: 0.761, y1: 0.462, x2: 0.75, y2: 0.462 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1361.morphTo({ mode: "scaled", x1: 0.75, y1: 0.462, x2: 0.756, y2: 0.452 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1362.morphTo({ mode: "scaled", x1: 0.756, y1: 0.452, x2: 0.75, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1363.morphTo({ mode: "scaled", x1: 0.75, y1: 0.442, x2: 0.761, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1364.morphTo({ mode: "scaled", x1: 0.761, y1: 0.442, x2: 0.767, y2: 0.433 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1365.morphTo({ mode: "scaled", x1: 0.767, y1: 0.433, x2: 0.772, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1366.morphTo({ mode: "scaled", x1: 0.772, y1: 0.442, x2: 0.783, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1367.morphTo({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.789, y2: 0.433 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1368.morphTo({ mode: "scaled", x1: 0.789, y1: 0.433, x2: 0.783, y2: 0.423 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1369.morphTo({ mode: "scaled", x1: 0.783, y1: 0.423, x2: 0.794, y2: 0.423 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1370.morphTo({ mode: "scaled", x1: 0.794, y1: 0.423, x2: 0.8, y2: 0.413 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1371.morphTo({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.806, y2: 0.423 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1372.morphTo({ mode: "scaled", x1: 0.806, y1: 0.423, x2: 0.817, y2: 0.423 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1373.morphTo({ mode: "scaled", x1: 0.817, y1: 0.423, x2: 0.811, y2: 0.433 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1374.morphTo({ mode: "scaled", x1: 0.811, y1: 0.433, x2: 0.817, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1375.morphTo({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.828, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1376.morphTo({ mode: "scaled", x1: 0.828, y1: 0.442, x2: 0.833, y2: 0.433 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1377.morphTo({ mode: "scaled", x1: 0.833, y1: 0.433, x2: 0.839, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1378.morphTo({ mode: "scaled", x1: 0.839, y1: 0.442, x2: 0.85, y2: 0.442 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1379.morphTo({ mode: "scaled", x1: 0.85, y1: 0.442, x2: 0.844, y2: 0.452 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1380.morphTo({ mode: "scaled", x1: 0.844, y1: 0.452, x2: 0.85, y2: 0.462 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1381.morphTo({ mode: "scaled", x1: 0.85, y1: 0.462, x2: 0.839, y2: 0.462 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1382.morphTo({ mode: "scaled", x1: 0.839, y1: 0.462, x2: 0.833, y2: 0.471 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1383.morphTo({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.839, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1384.morphTo({ mode: "scaled", x1: 0.839, y1: 0.481, x2: 0.85, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1385.morphTo({ mode: "scaled", x1: 0.85, y1: 0.481, x2: 0.844, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1386.morphTo({ mode: "scaled", x1: 0.844, y1: 0.49, x2: 0.85, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1387.morphTo({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.861, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1388.morphTo({ mode: "scaled", x1: 0.861, y1: 0.5, x2: 0.867, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1389.morphTo({ mode: "scaled", x1: 0.867, y1: 0.49, x2: 0.872, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1390.morphTo({ mode: "scaled", x1: 0.872, y1: 0.5, x2: 0.883, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1391.morphTo({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.889, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1392.morphTo({ mode: "scaled", x1: 0.889, y1: 0.49, x2: 0.883, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1393.morphTo({ mode: "scaled", x1: 0.883, y1: 0.481, x2: 0.894, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1394.morphTo({ mode: "scaled", x1: 0.894, y1: 0.481, x2: 0.9, y2: 0.471 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1395.morphTo({ mode: "scaled", x1: 0.9, y1: 0.471, x2: 0.906, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1396.morphTo({ mode: "scaled", x1: 0.906, y1: 0.481, x2: 0.917, y2: 0.481 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1397.morphTo({ mode: "scaled", x1: 0.917, y1: 0.481, x2: 0.911, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1398.morphTo({ mode: "scaled", x1: 0.911, y1: 0.49, x2: 0.917, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1399.morphTo({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.928, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1400.morphTo({ mode: "scaled", x1: 0.928, y1: 0.5, x2: 0.933, y2: 0.49 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1401.morphTo({ mode: "scaled", x1: 0.933, y1: 0.49, x2: 0.939, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1402.morphTo({ mode: "scaled", x1: 0.939, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 0.000, easing: ease.smoothInOut }),
]);
overlay.setSubtitle({
  "en": "Because of the self similarity created\nby the infinite repeating\nof this metamorphosis,",
  "cs": "Díky soběpodobnosti, která vznikla\nopakovaným nahrazováním,",
  "de": "Wegen der Selbstähnlichkeit, die durch\nunendlich wiederholtes Teilen entsteht,",
  "es": "Esto ocurre por la auto-similitud\ncreada por la repetición infinita de \nesta metamorfosis,",
  "fr": "A cause de l'auto-similarité\nengendrée par le processus de \nrépétition infinie de la construction,",
  "hu": "Ha végtelen sokszor hajtjuk\nvégre ezt az átalakítást,\na kapott alakzat önhasonló lesz:",
  "it": "A causa della autosomiglianza\ncreata dalla ripetizione infinita\ndi questa metamorfosi,",
  "pt": "Por causa da auto-semelhança criada\npela repetição infinita\ndessa metamorfose,",
  "ro": "Din cauza auto-similaritatii create\nprin repetarea infinita a acestei\nmetamorfoze,",
  "ru": "Из-за самоподобия, созданного\nбесконечным повторением этой\nметаморфозы,",
  "ar": "بسبب التشابه الذاتي الناتج\nعن التكرار اللانهائي\nلهذا التحوّل،",
  "bn": "এই রূপান্তরের অসীম পুনরাবৃত্তির\nফলে সৃষ্ট স্ব-সাদৃশ্যের কারণে,",
  "he": "בגלל הדמיון העצמי הנוצר\nמחזרה אינסופית על\nהשינוי הזה,",
  "hi": "इस रूपांतरण के अनंत दोहराव से\nबनी स्व-समानता के कारण,",
  "hy": "Այս կերպարանափոխության անվերջ\nկրկնության ստեղծած ինքնանմանության\nշնորհիվ",
  "id": "Karena kemiripan diri akibat pengulangan\ntak terhingga dari perubahan ini,",
  "is": "Vegna sjálfslíkingarinnar sem verður\ntil við óendanlega endurtekningu\nþessarar umbreytingar,",
  "ja": "この変形が無限に繰り返されることで\n自己相似性が生まれるため、",
  "ko": "이 변형이 무한히 반복되며 생기는\n자기 유사성 덕분에,",
  "nl": "Door de zelfgelijkendheid die ontstaat\nuit het oneindig herhalen van deze\ntransformatie,",
  "pl": "Dzięki samopodobieństwu powstałemu\nprzez nieskończone powtarzanie tej\nmetamorfozy,",
  "sk": "Vďaka sebapodobnosti vzniknutej\nnekonečným opakovaním tejto\npremeny",
  "sr": "Због самосличности настале\nбесконачним понављањем ове\nметаморфозе,",
  "sv": "På grund av självlikformigheten som\nskapas av den oändliga upprepningen\nav denna omvandling,",
  "tr": "Bu dönüşümün sonsuz kez\ntekrarlanmasının yarattığı kendine\nbenzerlik sayesinde,",
  "uk": "Завдяки самоподібності, що виникає\nвід нескінченного повторення цієї\nметаморфози,",
  "vi": "Nhờ tính tự đồng dạng được tạo bởi\nsự lặp vô hạn của phép biến đổi này,",
  "zh": "由于这种变换无限重复\n而产生的自相似性，",
  "zh-TW": "由於這種變形經過無限次重複\n而產生了自相似性，",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "each of these parts will\nbecome an exact copy of the original\nfractal.",
  "cs": "každá tato část je kopie celého\nfraktálu v původní velikosti,",
  "de": "wird jedes dieser Teile eine exakte\nKopie des ursprünglichen Fraktals.",
  "es": "cada una de estas partes se convierte\nen una copia exacta del fractal \noriginal.",
  "fr": "chacune des 4 parties deviendra\nune réplique exacte de la fractale\nprise dans sa totalité.",
  "hu": "minden egyes rész a\nteljes fraktál pontos mása.",
  "it": "ognuna di queste parti\ndiventerà una copia esatta\ndel frattale originale.",
  "pt": "cada uma dessas partes\nse tornará um cópia exata do fractal\noriginal.",
  "ro": "fiecare din aceste parti va deveni\no copie exacta a fractalului original.",
  "ru": "каждая из этих частей\nстанет точной копией\nоригинального фрактала.",
  "ar": "سيصبح كل جزء من هذه الأجزاء\nنسخة طبق الأصل من الفركتل الأصلي.",
  "bn": "এর প্রতিটি অংশই মূল ফ্র্যাক্টালের\nএকটি হুবহু প্রতিলিপি হয়ে উঠবে।",
  "he": "כל אחד מהחלקים יהפוך\nלעותק מדויק של\nהפרקטל המקורי.",
  "hi": "इनमें से प्रत्येक हिस्सा\nमूल फ्रैक्टल की हूबहू\nप्रति बन जाएगा।",
  "hy": "այս մասերից յուրաքանչյուրը կդառնա\nսկզբնական ֆրակտալի ճշգրիտ\nպատճենը։",
  "id": "setiap bagian ini menjadi salinan persis\ndari fraktal aslinya.",
  "is": "verður hver þessara hluta nákvæm\neftirmynd af upphaflega\nfraktalnum.",
  "ja": "それぞれの部分は元のフラクタルの\n完全なコピーになります。",
  "ko": "각 부분은 원래 프랙탈의\n정확한 복사본이 됩니다.",
  "nl": "wordt elk van deze delen een exacte\nkopie van de oorspronkelijke fractal.",
  "pl": "każda z tych części stanie się\ndokładną kopią pierwotnego fraktala.",
  "sk": "sa každá z týchto častí stane\npresnou kópiou pôvodného fraktálu.",
  "sr": "сваки од ових делова постаје тачна\nкопија почетног фрактала.",
  "sv": "blir var och en av dessa delar en\nexakt kopia av den ursprungliga\nfraktalen.",
  "tr": "bu parçaların her biri orijinal\nfraktalın tam bir kopyası olur.",
  "uk": "кожна з цих частин стане точною\nкопією початкового фрактала.",
  "vi": "mỗi phần này sẽ trở thành một\nbản sao chính xác của phân hình gốc.",
  "zh": "其中的每一部分都会成为\n原始分形的精确副本。",
  "zh-TW": "每一小段都會成為\n原本碎形的精確複製品。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
const _ln1403 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.061, y2: 0.5, color: "#f5f7fc" });
const _ln1404 = overlay.addLine({ mode: "scaled", x1: 0.061, y1: 0.5, x2: 0.067, y2: 0.49, color: "#f5f7fc" });
const _ln1405 = overlay.addLine({ mode: "scaled", x1: 0.067, y1: 0.49, x2: 0.072, y2: 0.5, color: "#f5f7fc" });
const _ln1406 = overlay.addLine({ mode: "scaled", x1: 0.072, y1: 0.5, x2: 0.083, y2: 0.5, color: "#f5f7fc" });
const _ln1407 = overlay.addLine({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.089, y2: 0.49, color: "#f5f7fc" });
const _ln1408 = overlay.addLine({ mode: "scaled", x1: 0.089, y1: 0.49, x2: 0.083, y2: 0.481, color: "#f5f7fc" });
const _ln1409 = overlay.addLine({ mode: "scaled", x1: 0.083, y1: 0.481, x2: 0.094, y2: 0.481, color: "#f5f7fc" });
const _ln1410 = overlay.addLine({ mode: "scaled", x1: 0.094, y1: 0.481, x2: 0.1, y2: 0.471, color: "#f5f7fc" });
const _ln1411 = overlay.addLine({ mode: "scaled", x1: 0.1, y1: 0.471, x2: 0.106, y2: 0.481, color: "#f5f7fc" });
const _ln1412 = overlay.addLine({ mode: "scaled", x1: 0.106, y1: 0.481, x2: 0.117, y2: 0.481, color: "#f5f7fc" });
const _ln1413 = overlay.addLine({ mode: "scaled", x1: 0.117, y1: 0.481, x2: 0.111, y2: 0.49, color: "#f5f7fc" });
const _ln1414 = overlay.addLine({ mode: "scaled", x1: 0.111, y1: 0.49, x2: 0.117, y2: 0.5, color: "#f5f7fc" });
const _ln1415 = overlay.addLine({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.128, y2: 0.5, color: "#f5f7fc" });
const _ln1416 = overlay.addLine({ mode: "scaled", x1: 0.128, y1: 0.5, x2: 0.133, y2: 0.49, color: "#f5f7fc" });
const _ln1417 = overlay.addLine({ mode: "scaled", x1: 0.133, y1: 0.49, x2: 0.139, y2: 0.5, color: "#f5f7fc" });
const _ln1418 = overlay.addLine({ mode: "scaled", x1: 0.139, y1: 0.5, x2: 0.15, y2: 0.5, color: "#f5f7fc" });
const _ln1419 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.156, y2: 0.49, color: "#f5f7fc" });
const _ln1420 = overlay.addLine({ mode: "scaled", x1: 0.156, y1: 0.49, x2: 0.15, y2: 0.481, color: "#f5f7fc" });
const _ln1421 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.481, x2: 0.161, y2: 0.481, color: "#f5f7fc" });
const _ln1422 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.481, x2: 0.167, y2: 0.471, color: "#f5f7fc" });
const _ln1423 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.161, y2: 0.462, color: "#f5f7fc" });
const _ln1424 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.462, x2: 0.15, y2: 0.462, color: "#f5f7fc" });
const _ln1425 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.462, x2: 0.156, y2: 0.452, color: "#f5f7fc" });
const _ln1426 = overlay.addLine({ mode: "scaled", x1: 0.156, y1: 0.452, x2: 0.15, y2: 0.442, color: "#f5f7fc" });
const _ln1427 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.442, x2: 0.161, y2: 0.442, color: "#f5f7fc" });
const _ln1428 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.442, x2: 0.167, y2: 0.433, color: "#f5f7fc" });
const _ln1429 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.433, x2: 0.172, y2: 0.442, color: "#f5f7fc" });
const _ln1430 = overlay.addLine({ mode: "scaled", x1: 0.172, y1: 0.442, x2: 0.183, y2: 0.442, color: "#f5f7fc" });
const _ln1431 = overlay.addLine({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.189, y2: 0.433, color: "#f5f7fc" });
const _ln1432 = overlay.addLine({ mode: "scaled", x1: 0.189, y1: 0.433, x2: 0.183, y2: 0.423, color: "#f5f7fc" });
const _ln1433 = overlay.addLine({ mode: "scaled", x1: 0.183, y1: 0.423, x2: 0.194, y2: 0.423, color: "#f5f7fc" });
const _ln1434 = overlay.addLine({ mode: "scaled", x1: 0.194, y1: 0.423, x2: 0.2, y2: 0.413, color: "#f5f7fc" });
const _ln1435 = overlay.addLine({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.206, y2: 0.423, color: "#f5f7fc" });
const _ln1436 = overlay.addLine({ mode: "scaled", x1: 0.206, y1: 0.423, x2: 0.217, y2: 0.423, color: "#f5f7fc" });
const _ln1437 = overlay.addLine({ mode: "scaled", x1: 0.217, y1: 0.423, x2: 0.211, y2: 0.433, color: "#f5f7fc" });
const _ln1438 = overlay.addLine({ mode: "scaled", x1: 0.211, y1: 0.433, x2: 0.217, y2: 0.442, color: "#f5f7fc" });
const _ln1439 = overlay.addLine({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.228, y2: 0.442, color: "#f5f7fc" });
const _ln1440 = overlay.addLine({ mode: "scaled", x1: 0.228, y1: 0.442, x2: 0.233, y2: 0.433, color: "#f5f7fc" });
const _ln1441 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.433, x2: 0.239, y2: 0.442, color: "#f5f7fc" });
const _ln1442 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.442, x2: 0.25, y2: 0.442, color: "#f5f7fc" });
const _ln1443 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.442, x2: 0.244, y2: 0.452, color: "#f5f7fc" });
const _ln1444 = overlay.addLine({ mode: "scaled", x1: 0.244, y1: 0.452, x2: 0.25, y2: 0.462, color: "#f5f7fc" });
const _ln1445 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.462, x2: 0.239, y2: 0.462, color: "#f5f7fc" });
const _ln1446 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.462, x2: 0.233, y2: 0.471, color: "#f5f7fc" });
const _ln1447 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.239, y2: 0.481, color: "#f5f7fc" });
const _ln1448 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.481, x2: 0.25, y2: 0.481, color: "#f5f7fc" });
const _ln1449 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.481, x2: 0.244, y2: 0.49, color: "#f5f7fc" });
const _ln1450 = overlay.addLine({ mode: "scaled", x1: 0.244, y1: 0.49, x2: 0.25, y2: 0.5, color: "#f5f7fc" });
const _ln1451 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.261, y2: 0.5, color: "#f5f7fc" });
const _ln1452 = overlay.addLine({ mode: "scaled", x1: 0.261, y1: 0.5, x2: 0.267, y2: 0.49, color: "#f5f7fc" });
const _ln1453 = overlay.addLine({ mode: "scaled", x1: 0.267, y1: 0.49, x2: 0.272, y2: 0.5, color: "#f5f7fc" });
const _ln1454 = overlay.addLine({ mode: "scaled", x1: 0.272, y1: 0.5, x2: 0.283, y2: 0.5, color: "#f5f7fc" });
const _ln1455 = overlay.addLine({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.289, y2: 0.49, color: "#f5f7fc" });
const _ln1456 = overlay.addLine({ mode: "scaled", x1: 0.289, y1: 0.49, x2: 0.283, y2: 0.481, color: "#f5f7fc" });
const _ln1457 = overlay.addLine({ mode: "scaled", x1: 0.283, y1: 0.481, x2: 0.294, y2: 0.481, color: "#f5f7fc" });
const _ln1458 = overlay.addLine({ mode: "scaled", x1: 0.294, y1: 0.481, x2: 0.3, y2: 0.471, color: "#f5f7fc" });
const _ln1459 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.471, x2: 0.306, y2: 0.481, color: "#f5f7fc" });
const _ln1460 = overlay.addLine({ mode: "scaled", x1: 0.306, y1: 0.481, x2: 0.317, y2: 0.481, color: "#f5f7fc" });
const _ln1461 = overlay.addLine({ mode: "scaled", x1: 0.317, y1: 0.481, x2: 0.311, y2: 0.49, color: "#f5f7fc" });
const _ln1462 = overlay.addLine({ mode: "scaled", x1: 0.311, y1: 0.49, x2: 0.317, y2: 0.5, color: "#f5f7fc" });
const _ln1463 = overlay.addLine({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.328, y2: 0.5, color: "#f5f7fc" });
const _ln1464 = overlay.addLine({ mode: "scaled", x1: 0.328, y1: 0.5, x2: 0.333, y2: 0.49, color: "#f5f7fc" });
const _ln1465 = overlay.addLine({ mode: "scaled", x1: 0.333, y1: 0.49, x2: 0.339, y2: 0.5, color: "#f5f7fc" });
const _ln1466 = overlay.addLine({ mode: "scaled", x1: 0.339, y1: 0.5, x2: 0.35, y2: 0.5, color: "#f5f7fc" });
await sleep(2.000);
overlay.setSubtitle({
  "en": "Because there are four such copies, the\nfractal size grows by 4X",
  "cs": "Protože jsou zde čtyři takové kopie,\nfraktál se zvětšil čtyřikrát",
  "de": "Weil beim Teilen vier solche Kopien\nentstehen, wächst die Ausdehnung des\nFraktals um den Faktor 4.",
  "es": "El tamaño del fractal crece 4 veces\nporque hay cuatro copias del mismo.",
  "fr": "Comme il y a quatre telles parties,\nla taille de la fractale croît 4 fois",
  "hu": "Mivel pontosan négy másolat készült,\na fraktál mérete 4-szeresére változott.",
  "it": "Dato che esistono 4 di queste copie, la\nmisura del frattale cresce di 4 volte.",
  "pt": "Como há quatro cópias, o\ntamanho do fractal aumenta por 4X",
  "ro": "Pentru ca exista 4 astfel de copii,\ndimensiunea fractalului creste de 4X",
  "ru": "Поскольку существует четыре таких копии,\nразмер фрактала увеличивается в 4 раза",
  "ar": "ولأن هناك أربع نسخ من هذا القبيل،\nفإن حجم الفركتل يزداد بمقدار 4 أضعاف.",
  "bn": "যেহেতু এমন চারটি প্রতিলিপি আছে,\nফ্র্যাক্টালের আকার 4 গুণ বাড়ে।",
  "he": "מכיוון שיש ארבעה עותקים כאלה,\nגודל הפרקטל גדל פי 4.",
  "hi": "चूँकि ऐसी चार प्रतियाँ हैं, इसलिए\nफ्रैक्टल का आकार 4 गुना बढ़ता है।",
  "hy": "Քանի որ այդպիսի չորս պատճեն կա,\nֆրակտալի չափն աճում է 4 անգամ",
  "id": "Karena ada empat salinan demikian,\nukuran fraktal membesar 4X.",
  "is": "Þar sem fjórar slíkar eftirmyndir eru\ntil stækkar fraktallinn 4X.",
  "ja": "そのようなコピーが4つあるため、\nフラクタルの大きさは4倍になります。",
  "ko": "그런 복사본이 네 개 있으므로\n프랙탈 크기는 4배가 됩니다.",
  "nl": "Omdat er vier van zulke kopieën zijn,\ngroeit de grootte met een factor 4.",
  "pl": "Ponieważ takich kopii są cztery,\nrozmiar fraktala rośnie 4-krotnie.",
  "sk": "Keďže existujú štyri také kópie,\nveľkosť fraktálu narastie 4×.",
  "sr": "Пошто постоје четири такве копије,\nвеличина фрактала расте 4×.",
  "sv": "Eftersom det finns fyra sådana kopior\nväxer fraktalens storlek 4X.",
  "tr": "Böyle dört kopya olduğundan,\nfraktalın büyüklüğü 4 kat artar",
  "uk": "Оскільки таких копій чотири,\nрозмір фрактала зростає у 4 рази.",
  "vi": "Vì có bốn bản sao như vậy, nên\nkích thước phân hình tăng gấp 4 lần.",
  "zh": "因为有 4 个这样的副本，\n分形的尺寸增大了 4 倍。",
  "zh-TW": "因為總共有四個這樣的複製品，\n所以碎形的大小增加了 4 倍。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle("", { pos: "bottom", align: "center", color: "#f5f7fc" });
await sleep(2.000);
overlay.setSubtitle({
  "en": "After putting these values in equations:\nlog 4 / log 3 = 1.261",
  "cs": "Po dosazení:\nlog 4 / log 3 = 1.261",
  "de": "Nun setzen wir diesen Wert in unsere\nGleichung ein:\nlog 4 / log 3 = 1.261",
  "es": "Después de colocar estos valores en\nlas ecuaciones: log 4 / log 3 = 1.261",
  "fr": "En remplaçant ces valeurs dans la\nformule de la dimension, on trouve:\nlog 4 / log 3 = 1.261",
  "hu": "Ezt az előbbi egyenlőségbe beírva:\nlog 4 / log 3 = 1,261...",
  "it": "Mettendo questi valori nell'equazione:\nlog 4 / log 3 = 1.261",
  "pt": "Após transformar valores em equações:\nlog 4 / log 3 = 1.261",
  "ro": "Dupa ce punem aceste valori in\necuatii:\nlog 4 / log 3 = 1.261",
  "ru": "После помещения этих значений в уравнения:\nlog 4 / log 3 = 1,261",
  "ar": "بعد وضع هذه القيم في المعادلة:\nlog 4 / log 3 = 1.261",
  "bn": "সমীকরণে এই মানগুলো বসালে:\nlog 4 / log 3 = 1.261",
  "he": "לאחר הצבת הערכים במשוואה:\nlog 4 / log 3 = 1.261",
  "hi": "इन मानों को समीकरण में रखने पर:\nlog 4 / log 3 = 1.261",
  "hy": "Տեղադրելով արժեքները հավասարման մեջ՝\nlog 4 / log 3 = 1.261",
  "id": "Setelah memasukkan nilai ke persamaan:\nlog 4 / log 3 = 1,261",
  "is": "Þegar þessi gildi eru sett í jöfnuna:\nlog 4 / log 3 = 1.261",
  "ja": "これらの値を式に入れると：\nlog 4 / log 3 = 1.261",
  "ko": "이 값들을 식에 대입하면:\nlog 4 / log 3 = 1.261",
  "nl": "Als we dit invullen in de formule:\nlog 4 / log 3 = 1,261",
  "pl": "Po podstawieniu wartości do wzoru:\nlog 4 / log 3 = 1.261",
  "sk": "Po dosadení týchto hodnôt:\nlog 4 / log 3 = 1,261",
  "sr": "Када убацимо те вредности:\nlog 4 / log 3 = 1,261",
  "sv": "När vi sätter in värdena i ekvationen:\nlog 4 / log 3 = 1.261",
  "tr": "Bu değerleri denkleme koyduğumuzda:\nlog 4 / log 3 = 1.261",
  "uk": "Підставивши значення у формулу:\nlog 4 / log 3 = 1.261",
  "vi": "Thay các giá trị vào công thức:\nlog 4 / log 3 = 1.261",
  "zh": "把这些数值代入公式：\nlog 4 / log 3 = 1.261",
  "zh-TW": "將這些數值代入公式：\nlog 4 / log 3 = 1.261",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "We get a value greater than 1\n(The topological dimension\nof the curve)",
  "cs": "Získali jsme tedy hodnotu větší\nnež 1 (topologická dimenze křivky)",
  "de": "Wir erhalten einen Wert der größer als\n1 (die topologische Dimension der\nKurve) ist.",
  "es": "Obtenemos un valor mayor que uno!\n(La dimensión topológica de la curva)",
  "fr": "On obtient une valeur plus grande\nque 1, qui est la dimension topologique\nde la courbe.",
  "hu": "Most 1-nél nagyobb számot kaptunk!\n(A görbe topologikus dimenziója 1.)",
  "it": "otteniamo un valore maggiore di 1\n(La dimensione topologica\ndella curva).",
  "pt": "Nós obtemos um valor maior que 1\n(A dimensão topológica\nda curva)",
  "ro": "Obtinem o valoare mai mare decat 1\n(Dimensiunea topologica a curbei)",
  "ru": "Мы получаем значение больше 1\n(Топологическая размерность\nкривой)",
  "ar": "نحصل على قيمة أكبر من 1\n(وهو البُعد الطوبولوجي للمنحنى).",
  "bn": "আমরা 1-এর চেয়ে বড় একটি মান পাই\n(যা বক্ররেখাটির টপোলজিক্যাল মাত্রা)।",
  "he": "מקבלים ערך הגדול מ-1\n(הממד הטופולוגי\nשל העקומה).",
  "hi": "हमें 1 से बड़ा मान मिलता है\n(जो वक्र का टोपोलॉजिकल\nआयाम है)।",
  "hy": "Ստանում ենք 1-ից մեծ արժեք\n(կորի տոպոլոգիական չափողականությունը)",
  "id": "Kita mendapat nilai lebih dari 1\n(dimensi topologi dari kurva tersebut).",
  "is": "fáum við gildi hærra en 1\n(grannfræðilega vídd ferilsins).",
  "ja": "1（曲線の位相次元）より\n大きな値が得られます。",
  "ko": "1(곡선의 위상 차원)보다 큰\n값을 얻게 됩니다.",
  "nl": "We krijgen een waarde groter dan 1\n(de topologische dimensie\nvan de kromme).",
  "pl": "Otrzymujemy wartość większą niż 1\n(wymiar topologiczny krzywej).",
  "sk": "Získame hodnotu väčšiu ako 1\n(topologická dimenzia krivky).",
  "sr": "Добијамо вредност већу од 1\n(тополошке димензије криве).",
  "sv": "får vi ett värde större än 1\n(kurvans topologiska dimension).",
  "tr": "1'den (eğrinin topolojik boyutundan)\nbüyük bir değer elde ederiz",
  "uk": "Отримуємо значення, більше за 1\n(топологічна розмірність кривої).",
  "vi": "Ta được giá trị lớn hơn 1\n(chiều tôpô của đường cong).",
  "zh": "我们得到了一个大于 1 的值\n（曲线的拓扑维数是 1）。",
  "zh-TW": "我們得到了一個大於 1 的數值\n（1 是該曲線的拓撲維度）。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "The Hausdorff Besicovich dimension\n(1.261) is greater than the\ntopological dimension.",
  "cs": "Hausdorff Besicovichova dimenze (1.261)\nje vyšší, než topologická dimenze (1)",
  "de": "Die Hausdorff-Besicovich-Dimension\n(1.261) ist größer als die\ntopologische Dimension.",
  "es": "La dimensión Hausdorff Besicovich \n(1.261) es mayor que la dimensión \ntopológica.",
  "fr": "La dimension de Hausdorff Besicovich\n(1.261) est donc ici plus grande que la\ndimension topologique.",
  "hu": "A Hausdorff-Besicovich dimenzió\n(1,261...) jelen esetben nagyobb,\nmint a topologikus dimenzió.",
  "it": "La dimensione di Hausdorff Besicovich\n(1.261) è maggiore della\ndimensione topologica.",
  "pt": "A dimensão de Hausdorff Besicovich\n(1.261) é maior do que a\ndimensão topológica.",
  "ro": "Dimensiunea Hausdorff Besicovich\n(1.261) este mai mare decat dimensiunea\ntopologica.",
  "ru": "Размерность Хаусдорфа-Безиковича\n(1.261) больше, чем топологическая.",
  "ar": "بُعد هاوسدورف-بيسيكوفيتش (1.261)\nأكبر من البُعد الطوبولوجي.",
  "bn": "Hausdorff Besicovich মাত্রা (1.261)\nটপোলজিক্যাল মাত্রার চেয়ে বড়।",
  "he": "ממד האוסדורף-בזיקוביץ'\n(1.261) גדול מהממד\nהטופולוגי.",
  "hi": "हॉसडॉर्फ़-बेसिकोविच आयाम\n(1.261) टोपोलॉजिकल आयाम\nसे बड़ा है।",
  "hy": "Hausdorff-Besicovich չափողականությունը\n(1.261) մեծ է տոպոլոգիականից։",
  "id": "Dimensi Hausdorff-Besicovitch (1,261)\nlebih besar daripada dimensi\ntopologinya.",
  "is": "Hausdorff-Besicovich-víddin (1.261)\ner hærri en grannfræðilega víddin.",
  "ja": "ハウスドルフ・ベシコヴィッチ次元\n（1.261）が位相次元を\n上回っているのです。",
  "ko": "하우스도르프-베시코비치 차원(1.261)이\n위상 차원보다 큽니다.",
  "nl": "De Hausdorff-Besicovitch-dimensie\n(1,261) is groter dan de\ntopologische dimensie.",
  "pl": "Wymiar Hausdorffa-Besicovitcha\n(1.261) jest większy niż wymiar\ntopologiczny.",
  "sk": "Hausdorff-Besicovichova dimenzia\n(1,261) je väčšia ako\ntopologická dimenzia.",
  "sr": "Хаусдорф-Безиковичева димензија\n(1,261) већа је од тополошке\nдимензије.",
  "sv": "Hausdorff-Besicovich-dimensionen\n(1.261) är större än den\ntopologiska dimensionen.",
  "tr": "Hausdorff Besicovich boyutu (1.261)\ntopolojik boyuttan büyüktür.",
  "uk": "Розмірність Гаусдорфа–Безиковича\n(1.261) більша за топологічну\nрозмірність.",
  "vi": "Chiều Hausdorff Besicovich (1.261)\nlớn hơn chiều tôpô.",
  "zh": "Hausdorff Besicovich 维数（1.261）\n大于拓扑维数。",
  "zh-TW": "豪斯多夫-貝西科維奇維度（1.261）\n大於它的拓撲維度。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
const _ln1467 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.061, y2: 0.5, color: "#ff7070" });
const _ln1468 = overlay.addLine({ mode: "scaled", x1: 0.061, y1: 0.5, x2: 0.067, y2: 0.5, color: "#ff7070" });
const _ln1469 = overlay.addLine({ mode: "scaled", x1: 0.067, y1: 0.5, x2: 0.072, y2: 0.5, color: "#ff7070" });
const _ln1470 = overlay.addLine({ mode: "scaled", x1: 0.072, y1: 0.5, x2: 0.083, y2: 0.5, color: "#ff7070" });
const _ln1471 = overlay.addLine({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.089, y2: 0.49, color: "#ff7070" });
const _ln1472 = overlay.addLine({ mode: "scaled", x1: 0.089, y1: 0.49, x2: 0.092, y2: 0.486, color: "#ff7070" });
const _ln1473 = overlay.addLine({ mode: "scaled", x1: 0.092, y1: 0.486, x2: 0.094, y2: 0.481, color: "#ff7070" });
const _ln1474 = overlay.addLine({ mode: "scaled", x1: 0.094, y1: 0.481, x2: 0.1, y2: 0.471, color: "#ff7070" });
const _ln1475 = overlay.addLine({ mode: "scaled", x1: 0.1, y1: 0.471, x2: 0.106, y2: 0.481, color: "#ff7070" });
const _ln1476 = overlay.addLine({ mode: "scaled", x1: 0.106, y1: 0.481, x2: 0.108, y2: 0.486, color: "#ff7070" });
const _ln1477 = overlay.addLine({ mode: "scaled", x1: 0.108, y1: 0.486, x2: 0.111, y2: 0.49, color: "#ff7070" });
const _ln1478 = overlay.addLine({ mode: "scaled", x1: 0.111, y1: 0.49, x2: 0.117, y2: 0.5, color: "#ff7070" });
const _ln1479 = overlay.addLine({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.128, y2: 0.5, color: "#ff7070" });
const _ln1480 = overlay.addLine({ mode: "scaled", x1: 0.128, y1: 0.5, x2: 0.133, y2: 0.5, color: "#ff7070" });
const _ln1481 = overlay.addLine({ mode: "scaled", x1: 0.133, y1: 0.5, x2: 0.139, y2: 0.5, color: "#ff7070" });
const _ln1482 = overlay.addLine({ mode: "scaled", x1: 0.139, y1: 0.5, x2: 0.15, y2: 0.5, color: "#ff7070" });
const _ln1483 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.156, y2: 0.49, color: "#ff7070" });
const _ln1484 = overlay.addLine({ mode: "scaled", x1: 0.156, y1: 0.49, x2: 0.158, y2: 0.486, color: "#ff7070" });
const _ln1485 = overlay.addLine({ mode: "scaled", x1: 0.158, y1: 0.486, x2: 0.161, y2: 0.481, color: "#ff7070" });
const _ln1486 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.481, x2: 0.167, y2: 0.471, color: "#ff7070" });
const _ln1487 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.161, y2: 0.462, color: "#ff7070" });
const _ln1488 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.462, x2: 0.158, y2: 0.457, color: "#ff7070" });
const _ln1489 = overlay.addLine({ mode: "scaled", x1: 0.158, y1: 0.457, x2: 0.156, y2: 0.452, color: "#ff7070" });
const _ln1490 = overlay.addLine({ mode: "scaled", x1: 0.156, y1: 0.452, x2: 0.15, y2: 0.442, color: "#ff7070" });
const _ln1491 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.442, x2: 0.161, y2: 0.442, color: "#ff7070" });
const _ln1492 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.442, x2: 0.167, y2: 0.442, color: "#ff7070" });
const _ln1493 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.442, x2: 0.172, y2: 0.442, color: "#ff7070" });
const _ln1494 = overlay.addLine({ mode: "scaled", x1: 0.172, y1: 0.442, x2: 0.183, y2: 0.442, color: "#ff7070" });
const _ln1495 = overlay.addLine({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.189, y2: 0.433, color: "#ff7070" });
const _ln1496 = overlay.addLine({ mode: "scaled", x1: 0.189, y1: 0.433, x2: 0.192, y2: 0.428, color: "#ff7070" });
const _ln1497 = overlay.addLine({ mode: "scaled", x1: 0.192, y1: 0.428, x2: 0.194, y2: 0.423, color: "#ff7070" });
const _ln1498 = overlay.addLine({ mode: "scaled", x1: 0.194, y1: 0.423, x2: 0.2, y2: 0.413, color: "#ff7070" });
const _ln1499 = overlay.addLine({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.206, y2: 0.423, color: "#ff7070" });
const _ln1500 = overlay.addLine({ mode: "scaled", x1: 0.206, y1: 0.423, x2: 0.208, y2: 0.428, color: "#ff7070" });
const _ln1501 = overlay.addLine({ mode: "scaled", x1: 0.208, y1: 0.428, x2: 0.211, y2: 0.433, color: "#ff7070" });
const _ln1502 = overlay.addLine({ mode: "scaled", x1: 0.211, y1: 0.433, x2: 0.217, y2: 0.442, color: "#ff7070" });
const _ln1503 = overlay.addLine({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.228, y2: 0.442, color: "#ff7070" });
const _ln1504 = overlay.addLine({ mode: "scaled", x1: 0.228, y1: 0.442, x2: 0.233, y2: 0.442, color: "#ff7070" });
const _ln1505 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.442, x2: 0.239, y2: 0.442, color: "#ff7070" });
const _ln1506 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.442, x2: 0.25, y2: 0.442, color: "#ff7070" });
const _ln1507 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.442, x2: 0.244, y2: 0.452, color: "#ff7070" });
const _ln1508 = overlay.addLine({ mode: "scaled", x1: 0.244, y1: 0.452, x2: 0.242, y2: 0.457, color: "#ff7070" });
const _ln1509 = overlay.addLine({ mode: "scaled", x1: 0.242, y1: 0.457, x2: 0.239, y2: 0.462, color: "#ff7070" });
const _ln1510 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.462, x2: 0.233, y2: 0.471, color: "#ff7070" });
const _ln1511 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.239, y2: 0.481, color: "#ff7070" });
const _ln1512 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.481, x2: 0.242, y2: 0.486, color: "#ff7070" });
const _ln1513 = overlay.addLine({ mode: "scaled", x1: 0.242, y1: 0.486, x2: 0.244, y2: 0.49, color: "#ff7070" });
const _ln1514 = overlay.addLine({ mode: "scaled", x1: 0.244, y1: 0.49, x2: 0.25, y2: 0.5, color: "#ff7070" });
const _ln1515 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.261, y2: 0.5, color: "#ff7070" });
const _ln1516 = overlay.addLine({ mode: "scaled", x1: 0.261, y1: 0.5, x2: 0.267, y2: 0.5, color: "#ff7070" });
const _ln1517 = overlay.addLine({ mode: "scaled", x1: 0.267, y1: 0.5, x2: 0.272, y2: 0.5, color: "#ff7070" });
const _ln1518 = overlay.addLine({ mode: "scaled", x1: 0.272, y1: 0.5, x2: 0.283, y2: 0.5, color: "#ff7070" });
const _ln1519 = overlay.addLine({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.289, y2: 0.49, color: "#ff7070" });
const _ln1520 = overlay.addLine({ mode: "scaled", x1: 0.289, y1: 0.49, x2: 0.292, y2: 0.486, color: "#ff7070" });
const _ln1521 = overlay.addLine({ mode: "scaled", x1: 0.292, y1: 0.486, x2: 0.294, y2: 0.481, color: "#ff7070" });
const _ln1522 = overlay.addLine({ mode: "scaled", x1: 0.294, y1: 0.481, x2: 0.3, y2: 0.471, color: "#ff7070" });
const _ln1523 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.471, x2: 0.306, y2: 0.481, color: "#ff7070" });
const _ln1524 = overlay.addLine({ mode: "scaled", x1: 0.306, y1: 0.481, x2: 0.308, y2: 0.486, color: "#ff7070" });
const _ln1525 = overlay.addLine({ mode: "scaled", x1: 0.308, y1: 0.486, x2: 0.311, y2: 0.49, color: "#ff7070" });
const _ln1526 = overlay.addLine({ mode: "scaled", x1: 0.311, y1: 0.49, x2: 0.317, y2: 0.5, color: "#ff7070" });
const _ln1527 = overlay.addLine({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.328, y2: 0.5, color: "#ff7070" });
const _ln1528 = overlay.addLine({ mode: "scaled", x1: 0.328, y1: 0.5, x2: 0.333, y2: 0.5, color: "#ff7070" });
const _ln1529 = overlay.addLine({ mode: "scaled", x1: 0.333, y1: 0.5, x2: 0.339, y2: 0.5, color: "#ff7070" });
const _ln1530 = overlay.addLine({ mode: "scaled", x1: 0.339, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ff7070" });
const _ln1531 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.356, y2: 0.49, color: "#ff7070" });
const _ln1532 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.49, x2: 0.358, y2: 0.486, color: "#ff7070" });
const _ln1533 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.486, x2: 0.361, y2: 0.481, color: "#ff7070" });
const _ln1534 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.481, x2: 0.367, y2: 0.471, color: "#ff7070" });
const _ln1535 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.361, y2: 0.462, color: "#ff7070" });
const _ln1536 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.462, x2: 0.358, y2: 0.457, color: "#ff7070" });
const _ln1537 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.457, x2: 0.356, y2: 0.452, color: "#ff7070" });
const _ln1538 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.452, x2: 0.35, y2: 0.442, color: "#ff7070" });
const _ln1539 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.442, x2: 0.361, y2: 0.442, color: "#ff7070" });
const _ln1540 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.442, x2: 0.367, y2: 0.442, color: "#ff7070" });
const _ln1541 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.442, x2: 0.372, y2: 0.442, color: "#ff7070" });
const _ln1542 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.442, x2: 0.383, y2: 0.442, color: "#ff7070" });
const _ln1543 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.389, y2: 0.433, color: "#ff7070" });
const _ln1544 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.433, x2: 0.392, y2: 0.428, color: "#ff7070" });
const _ln1545 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.428, x2: 0.394, y2: 0.423, color: "#ff7070" });
const _ln1546 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.423, x2: 0.4, y2: 0.413, color: "#ff7070" });
const _ln1547 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.394, y2: 0.404, color: "#ff7070" });
const _ln1548 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.404, x2: 0.392, y2: 0.399, color: "#ff7070" });
const _ln1549 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.399, x2: 0.389, y2: 0.394, color: "#ff7070" });
const _ln1550 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.394, x2: 0.383, y2: 0.385, color: "#ff7070" });
const _ln1551 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.372, y2: 0.385, color: "#ff7070" });
const _ln1552 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.385, x2: 0.367, y2: 0.385, color: "#ff7070" });
const _ln1553 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.385, x2: 0.361, y2: 0.385, color: "#ff7070" });
const _ln1554 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.385, x2: 0.35, y2: 0.385, color: "#ff7070" });
const _ln1555 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.385, x2: 0.356, y2: 0.375, color: "#ff7070" });
const _ln1556 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.375, x2: 0.358, y2: 0.37, color: "#ff7070" });
const _ln1557 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.37, x2: 0.361, y2: 0.365, color: "#ff7070" });
const _ln1558 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.365, x2: 0.367, y2: 0.356, color: "#ff7070" });
const _ln1559 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.361, y2: 0.346, color: "#ff7070" });
const _ln1560 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.346, x2: 0.358, y2: 0.341, color: "#ff7070" });
const _ln1561 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.341, x2: 0.356, y2: 0.336, color: "#ff7070" });
const _ln1562 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.336, x2: 0.35, y2: 0.327, color: "#ff7070" });
const _ln1563 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.361, y2: 0.327, color: "#ff7070" });
const _ln1564 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.327, x2: 0.367, y2: 0.327, color: "#ff7070" });
const _ln1565 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.327, x2: 0.372, y2: 0.327, color: "#ff7070" });
const _ln1566 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.327, x2: 0.383, y2: 0.327, color: "#ff7070" });
const _ln1567 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.389, y2: 0.317, color: "#ff7070" });
const _ln1568 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.317, x2: 0.392, y2: 0.312, color: "#ff7070" });
const _ln1569 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.312, x2: 0.394, y2: 0.308, color: "#ff7070" });
const _ln1570 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.308, x2: 0.4, y2: 0.298, color: "#ff7070" });
const _ln1571 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.298, x2: 0.406, y2: 0.308, color: "#ff7070" });
const _ln1572 = overlay.addLine({ mode: "scaled", x1: 0.406, y1: 0.308, x2: 0.408, y2: 0.312, color: "#ff7070" });
const _ln1573 = overlay.addLine({ mode: "scaled", x1: 0.408, y1: 0.312, x2: 0.411, y2: 0.317, color: "#ff7070" });
const _ln1574 = overlay.addLine({ mode: "scaled", x1: 0.411, y1: 0.317, x2: 0.417, y2: 0.327, color: "#ff7070" });
const _ln1575 = overlay.addLine({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.428, y2: 0.327, color: "#ff7070" });
const _ln1576 = overlay.addLine({ mode: "scaled", x1: 0.428, y1: 0.327, x2: 0.433, y2: 0.327, color: "#ff7070" });
const _ln1577 = overlay.addLine({ mode: "scaled", x1: 0.433, y1: 0.327, x2: 0.439, y2: 0.327, color: "#ff7070" });
const _ln1578 = overlay.addLine({ mode: "scaled", x1: 0.439, y1: 0.327, x2: 0.45, y2: 0.327, color: "#ff7070" });
const _ln1579 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.456, y2: 0.317, color: "#ff7070" });
const _ln1580 = overlay.addLine({ mode: "scaled", x1: 0.456, y1: 0.317, x2: 0.458, y2: 0.312, color: "#ff7070" });
const _ln1581 = overlay.addLine({ mode: "scaled", x1: 0.458, y1: 0.312, x2: 0.461, y2: 0.308, color: "#ff7070" });
const _ln1582 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.308, x2: 0.467, y2: 0.298, color: "#ff7070" });
const _ln1583 = overlay.addLine({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.461, y2: 0.288, color: "#ff7070" });
const _ln1584 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.288, x2: 0.458, y2: 0.283, color: "#ff7070" });
const _ln1585 = overlay.addLine({ mode: "scaled", x1: 0.458, y1: 0.283, x2: 0.456, y2: 0.279, color: "#ff7070" });
const _ln1586 = overlay.addLine({ mode: "scaled", x1: 0.456, y1: 0.279, x2: 0.45, y2: 0.269, color: "#ff7070" });
const _ln1587 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.269, x2: 0.461, y2: 0.269, color: "#ff7070" });
const _ln1588 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.269, x2: 0.467, y2: 0.269, color: "#ff7070" });
const _ln1589 = overlay.addLine({ mode: "scaled", x1: 0.467, y1: 0.269, x2: 0.472, y2: 0.269, color: "#ff7070" });
const _ln1590 = overlay.addLine({ mode: "scaled", x1: 0.472, y1: 0.269, x2: 0.483, y2: 0.269, color: "#ff7070" });
const _ln1591 = overlay.addLine({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.489, y2: 0.259, color: "#ff7070" });
const _ln1592 = overlay.addLine({ mode: "scaled", x1: 0.489, y1: 0.259, x2: 0.492, y2: 0.255, color: "#ff7070" });
const _ln1593 = overlay.addLine({ mode: "scaled", x1: 0.492, y1: 0.255, x2: 0.494, y2: 0.25, color: "#ff7070" });
const _ln1594 = overlay.addLine({ mode: "scaled", x1: 0.494, y1: 0.25, x2: 0.5, y2: 0.24, color: "#ff7070" });
const _ln1595 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.506, y2: 0.25, color: "#ff7070" });
const _ln1596 = overlay.addLine({ mode: "scaled", x1: 0.506, y1: 0.25, x2: 0.508, y2: 0.255, color: "#ff7070" });
const _ln1597 = overlay.addLine({ mode: "scaled", x1: 0.508, y1: 0.255, x2: 0.511, y2: 0.259, color: "#ff7070" });
const _ln1598 = overlay.addLine({ mode: "scaled", x1: 0.511, y1: 0.259, x2: 0.517, y2: 0.269, color: "#ff7070" });
const _ln1599 = overlay.addLine({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.528, y2: 0.269, color: "#ff7070" });
const _ln1600 = overlay.addLine({ mode: "scaled", x1: 0.528, y1: 0.269, x2: 0.533, y2: 0.269, color: "#ff7070" });
const _ln1601 = overlay.addLine({ mode: "scaled", x1: 0.533, y1: 0.269, x2: 0.539, y2: 0.269, color: "#ff7070" });
const _ln1602 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.269, x2: 0.55, y2: 0.269, color: "#ff7070" });
const _ln1603 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.269, x2: 0.544, y2: 0.279, color: "#ff7070" });
const _ln1604 = overlay.addLine({ mode: "scaled", x1: 0.544, y1: 0.279, x2: 0.542, y2: 0.283, color: "#ff7070" });
const _ln1605 = overlay.addLine({ mode: "scaled", x1: 0.542, y1: 0.283, x2: 0.539, y2: 0.288, color: "#ff7070" });
const _ln1606 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.288, x2: 0.533, y2: 0.298, color: "#ff7070" });
const _ln1607 = overlay.addLine({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.539, y2: 0.308, color: "#ff7070" });
const _ln1608 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.308, x2: 0.542, y2: 0.312, color: "#ff7070" });
const _ln1609 = overlay.addLine({ mode: "scaled", x1: 0.542, y1: 0.312, x2: 0.544, y2: 0.317, color: "#ff7070" });
const _ln1610 = overlay.addLine({ mode: "scaled", x1: 0.544, y1: 0.317, x2: 0.55, y2: 0.327, color: "#ff7070" });
const _ln1611 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.561, y2: 0.327, color: "#ff7070" });
const _ln1612 = overlay.addLine({ mode: "scaled", x1: 0.561, y1: 0.327, x2: 0.567, y2: 0.327, color: "#ff7070" });
const _ln1613 = overlay.addLine({ mode: "scaled", x1: 0.567, y1: 0.327, x2: 0.572, y2: 0.327, color: "#ff7070" });
const _ln1614 = overlay.addLine({ mode: "scaled", x1: 0.572, y1: 0.327, x2: 0.583, y2: 0.327, color: "#ff7070" });
const _ln1615 = overlay.addLine({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.589, y2: 0.317, color: "#ff7070" });
const _ln1616 = overlay.addLine({ mode: "scaled", x1: 0.589, y1: 0.317, x2: 0.592, y2: 0.312, color: "#ff7070" });
const _ln1617 = overlay.addLine({ mode: "scaled", x1: 0.592, y1: 0.312, x2: 0.594, y2: 0.308, color: "#ff7070" });
const _ln1618 = overlay.addLine({ mode: "scaled", x1: 0.594, y1: 0.308, x2: 0.6, y2: 0.298, color: "#ff7070" });
const _ln1619 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.298, x2: 0.606, y2: 0.308, color: "#ff7070" });
const _ln1620 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.308, x2: 0.608, y2: 0.312, color: "#ff7070" });
const _ln1621 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.312, x2: 0.611, y2: 0.317, color: "#ff7070" });
const _ln1622 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.317, x2: 0.617, y2: 0.327, color: "#ff7070" });
const _ln1623 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.628, y2: 0.327, color: "#ff7070" });
const _ln1624 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.327, x2: 0.633, y2: 0.327, color: "#ff7070" });
const _ln1625 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.327, x2: 0.639, y2: 0.327, color: "#ff7070" });
const _ln1626 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.327, x2: 0.65, y2: 0.327, color: "#ff7070" });
const _ln1627 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.644, y2: 0.336, color: "#ff7070" });
const _ln1628 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.336, x2: 0.642, y2: 0.341, color: "#ff7070" });
const _ln1629 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.341, x2: 0.639, y2: 0.346, color: "#ff7070" });
const _ln1630 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.346, x2: 0.633, y2: 0.356, color: "#ff7070" });
const _ln1631 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.639, y2: 0.365, color: "#ff7070" });
const _ln1632 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.365, x2: 0.642, y2: 0.37, color: "#ff7070" });
const _ln1633 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.37, x2: 0.644, y2: 0.375, color: "#ff7070" });
const _ln1634 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.375, x2: 0.65, y2: 0.385, color: "#ff7070" });
const _ln1635 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.385, x2: 0.639, y2: 0.385, color: "#ff7070" });
const _ln1636 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.385, x2: 0.633, y2: 0.385, color: "#ff7070" });
const _ln1637 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.385, x2: 0.628, y2: 0.385, color: "#ff7070" });
const _ln1638 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.385, x2: 0.617, y2: 0.385, color: "#ff7070" });
const _ln1639 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.611, y2: 0.394, color: "#ff7070" });
const _ln1640 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.394, x2: 0.608, y2: 0.399, color: "#ff7070" });
const _ln1641 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.399, x2: 0.606, y2: 0.404, color: "#ff7070" });
const _ln1642 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.404, x2: 0.6, y2: 0.413, color: "#ff7070" });
const _ln1643 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.606, y2: 0.423, color: "#ff7070" });
const _ln1644 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.423, x2: 0.608, y2: 0.428, color: "#ff7070" });
const _ln1645 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.428, x2: 0.611, y2: 0.433, color: "#ff7070" });
const _ln1646 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.433, x2: 0.617, y2: 0.442, color: "#ff7070" });
const _ln1647 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.628, y2: 0.442, color: "#ff7070" });
const _ln1648 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.442, x2: 0.633, y2: 0.442, color: "#ff7070" });
const _ln1649 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.442, x2: 0.639, y2: 0.442, color: "#ff7070" });
const _ln1650 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.442, x2: 0.65, y2: 0.442, color: "#ff7070" });
const _ln1651 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.442, x2: 0.644, y2: 0.452, color: "#ff7070" });
const _ln1652 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.452, x2: 0.642, y2: 0.457, color: "#ff7070" });
const _ln1653 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.457, x2: 0.639, y2: 0.462, color: "#ff7070" });
const _ln1654 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.462, x2: 0.633, y2: 0.471, color: "#ff7070" });
const _ln1655 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.639, y2: 0.481, color: "#ff7070" });
const _ln1656 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.481, x2: 0.642, y2: 0.486, color: "#ff7070" });
const _ln1657 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.486, x2: 0.644, y2: 0.49, color: "#ff7070" });
const _ln1658 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.49, x2: 0.65, y2: 0.5, color: "#ff7070" });
const _ln1659 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.661, y2: 0.5, color: "#ff7070" });
const _ln1660 = overlay.addLine({ mode: "scaled", x1: 0.661, y1: 0.5, x2: 0.667, y2: 0.5, color: "#ff7070" });
const _ln1661 = overlay.addLine({ mode: "scaled", x1: 0.667, y1: 0.5, x2: 0.672, y2: 0.5, color: "#ff7070" });
const _ln1662 = overlay.addLine({ mode: "scaled", x1: 0.672, y1: 0.5, x2: 0.683, y2: 0.5, color: "#ff7070" });
const _ln1663 = overlay.addLine({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.689, y2: 0.49, color: "#ff7070" });
const _ln1664 = overlay.addLine({ mode: "scaled", x1: 0.689, y1: 0.49, x2: 0.692, y2: 0.486, color: "#ff7070" });
const _ln1665 = overlay.addLine({ mode: "scaled", x1: 0.692, y1: 0.486, x2: 0.694, y2: 0.481, color: "#ff7070" });
const _ln1666 = overlay.addLine({ mode: "scaled", x1: 0.694, y1: 0.481, x2: 0.7, y2: 0.471, color: "#ff7070" });
const _ln1667 = overlay.addLine({ mode: "scaled", x1: 0.7, y1: 0.471, x2: 0.706, y2: 0.481, color: "#ff7070" });
const _ln1668 = overlay.addLine({ mode: "scaled", x1: 0.706, y1: 0.481, x2: 0.708, y2: 0.486, color: "#ff7070" });
const _ln1669 = overlay.addLine({ mode: "scaled", x1: 0.708, y1: 0.486, x2: 0.711, y2: 0.49, color: "#ff7070" });
const _ln1670 = overlay.addLine({ mode: "scaled", x1: 0.711, y1: 0.49, x2: 0.717, y2: 0.5, color: "#ff7070" });
const _ln1671 = overlay.addLine({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.728, y2: 0.5, color: "#ff7070" });
const _ln1672 = overlay.addLine({ mode: "scaled", x1: 0.728, y1: 0.5, x2: 0.733, y2: 0.5, color: "#ff7070" });
const _ln1673 = overlay.addLine({ mode: "scaled", x1: 0.733, y1: 0.5, x2: 0.739, y2: 0.5, color: "#ff7070" });
const _ln1674 = overlay.addLine({ mode: "scaled", x1: 0.739, y1: 0.5, x2: 0.75, y2: 0.5, color: "#ff7070" });
const _ln1675 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.756, y2: 0.49, color: "#ff7070" });
const _ln1676 = overlay.addLine({ mode: "scaled", x1: 0.756, y1: 0.49, x2: 0.758, y2: 0.486, color: "#ff7070" });
const _ln1677 = overlay.addLine({ mode: "scaled", x1: 0.758, y1: 0.486, x2: 0.761, y2: 0.481, color: "#ff7070" });
const _ln1678 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.481, x2: 0.767, y2: 0.471, color: "#ff7070" });
const _ln1679 = overlay.addLine({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.761, y2: 0.462, color: "#ff7070" });
const _ln1680 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.462, x2: 0.758, y2: 0.457, color: "#ff7070" });
const _ln1681 = overlay.addLine({ mode: "scaled", x1: 0.758, y1: 0.457, x2: 0.756, y2: 0.452, color: "#ff7070" });
const _ln1682 = overlay.addLine({ mode: "scaled", x1: 0.756, y1: 0.452, x2: 0.75, y2: 0.442, color: "#ff7070" });
const _ln1683 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.442, x2: 0.761, y2: 0.442, color: "#ff7070" });
const _ln1684 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.442, x2: 0.767, y2: 0.442, color: "#ff7070" });
const _ln1685 = overlay.addLine({ mode: "scaled", x1: 0.767, y1: 0.442, x2: 0.772, y2: 0.442, color: "#ff7070" });
const _ln1686 = overlay.addLine({ mode: "scaled", x1: 0.772, y1: 0.442, x2: 0.783, y2: 0.442, color: "#ff7070" });
const _ln1687 = overlay.addLine({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.789, y2: 0.433, color: "#ff7070" });
const _ln1688 = overlay.addLine({ mode: "scaled", x1: 0.789, y1: 0.433, x2: 0.792, y2: 0.428, color: "#ff7070" });
const _ln1689 = overlay.addLine({ mode: "scaled", x1: 0.792, y1: 0.428, x2: 0.794, y2: 0.423, color: "#ff7070" });
const _ln1690 = overlay.addLine({ mode: "scaled", x1: 0.794, y1: 0.423, x2: 0.8, y2: 0.413, color: "#ff7070" });
const _ln1691 = overlay.addLine({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.806, y2: 0.423, color: "#ff7070" });
const _ln1692 = overlay.addLine({ mode: "scaled", x1: 0.806, y1: 0.423, x2: 0.808, y2: 0.428, color: "#ff7070" });
const _ln1693 = overlay.addLine({ mode: "scaled", x1: 0.808, y1: 0.428, x2: 0.811, y2: 0.433, color: "#ff7070" });
const _ln1694 = overlay.addLine({ mode: "scaled", x1: 0.811, y1: 0.433, x2: 0.817, y2: 0.442, color: "#ff7070" });
const _ln1695 = overlay.addLine({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.828, y2: 0.442, color: "#ff7070" });
const _ln1696 = overlay.addLine({ mode: "scaled", x1: 0.828, y1: 0.442, x2: 0.833, y2: 0.442, color: "#ff7070" });
const _ln1697 = overlay.addLine({ mode: "scaled", x1: 0.833, y1: 0.442, x2: 0.839, y2: 0.442, color: "#ff7070" });
const _ln1698 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.442, x2: 0.85, y2: 0.442, color: "#ff7070" });
const _ln1699 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.442, x2: 0.844, y2: 0.452, color: "#ff7070" });
const _ln1700 = overlay.addLine({ mode: "scaled", x1: 0.844, y1: 0.452, x2: 0.842, y2: 0.457, color: "#ff7070" });
const _ln1701 = overlay.addLine({ mode: "scaled", x1: 0.842, y1: 0.457, x2: 0.839, y2: 0.462, color: "#ff7070" });
const _ln1702 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.462, x2: 0.833, y2: 0.471, color: "#ff7070" });
const _ln1703 = overlay.addLine({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.839, y2: 0.481, color: "#ff7070" });
const _ln1704 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.481, x2: 0.842, y2: 0.486, color: "#ff7070" });
const _ln1705 = overlay.addLine({ mode: "scaled", x1: 0.842, y1: 0.486, x2: 0.844, y2: 0.49, color: "#ff7070" });
const _ln1706 = overlay.addLine({ mode: "scaled", x1: 0.844, y1: 0.49, x2: 0.85, y2: 0.5, color: "#ff7070" });
const _ln1707 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.861, y2: 0.5, color: "#ff7070" });
const _ln1708 = overlay.addLine({ mode: "scaled", x1: 0.861, y1: 0.5, x2: 0.867, y2: 0.5, color: "#ff7070" });
const _ln1709 = overlay.addLine({ mode: "scaled", x1: 0.867, y1: 0.5, x2: 0.872, y2: 0.5, color: "#ff7070" });
const _ln1710 = overlay.addLine({ mode: "scaled", x1: 0.872, y1: 0.5, x2: 0.883, y2: 0.5, color: "#ff7070" });
const _ln1711 = overlay.addLine({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.889, y2: 0.49, color: "#ff7070" });
const _ln1712 = overlay.addLine({ mode: "scaled", x1: 0.889, y1: 0.49, x2: 0.892, y2: 0.486, color: "#ff7070" });
const _ln1713 = overlay.addLine({ mode: "scaled", x1: 0.892, y1: 0.486, x2: 0.894, y2: 0.481, color: "#ff7070" });
const _ln1714 = overlay.addLine({ mode: "scaled", x1: 0.894, y1: 0.481, x2: 0.9, y2: 0.471, color: "#ff7070" });
const _ln1715 = overlay.addLine({ mode: "scaled", x1: 0.9, y1: 0.471, x2: 0.906, y2: 0.481, color: "#ff7070" });
const _ln1716 = overlay.addLine({ mode: "scaled", x1: 0.906, y1: 0.481, x2: 0.908, y2: 0.486, color: "#ff7070" });
const _ln1717 = overlay.addLine({ mode: "scaled", x1: 0.908, y1: 0.486, x2: 0.911, y2: 0.49, color: "#ff7070" });
const _ln1718 = overlay.addLine({ mode: "scaled", x1: 0.911, y1: 0.49, x2: 0.917, y2: 0.5, color: "#ff7070" });
const _ln1719 = overlay.addLine({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.928, y2: 0.5, color: "#ff7070" });
const _ln1720 = overlay.addLine({ mode: "scaled", x1: 0.928, y1: 0.5, x2: 0.933, y2: 0.5, color: "#ff7070" });
const _ln1721 = overlay.addLine({ mode: "scaled", x1: 0.933, y1: 0.5, x2: 0.939, y2: 0.5, color: "#ff7070" });
const _ln1722 = overlay.addLine({ mode: "scaled", x1: 0.939, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1723 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1724 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1725 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1726 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1727 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1728 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1729 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1730 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1731 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1732 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1733 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1734 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1735 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1736 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1737 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1738 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1739 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1740 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1741 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1742 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1743 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1744 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1745 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1746 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1747 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1748 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1749 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1750 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1751 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1752 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1753 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1754 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1755 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1756 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1757 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1758 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1759 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1760 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1761 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1762 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1763 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1764 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1765 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1766 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1767 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1768 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1769 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1770 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1771 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1772 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1773 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1774 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1775 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1776 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1777 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1778 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1779 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1780 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1781 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1782 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1783 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1784 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1785 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1786 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1787 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1788 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1789 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1790 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1791 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1792 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1793 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1794 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1795 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1796 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1797 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1798 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1799 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1800 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1801 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1802 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1803 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1804 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1805 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1806 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1807 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1808 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1809 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1810 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1811 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1812 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1813 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1814 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1815 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1816 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1817 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1818 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1819 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1820 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1821 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1822 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1823 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1824 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1825 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1826 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1827 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1828 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1829 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1830 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1831 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1832 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1833 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1834 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1835 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1836 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1837 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1838 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1839 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1840 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1841 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1842 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1843 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1844 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1845 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1846 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1847 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1848 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1849 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1850 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1851 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1852 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1853 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1854 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1855 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1856 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1857 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1858 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1859 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1860 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1861 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1862 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1863 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1864 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1865 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1866 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1867 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1868 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1869 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1870 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1871 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1872 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1873 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1874 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1875 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1876 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1877 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1878 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1879 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1880 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1881 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1882 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1883 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1884 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1885 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1886 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1887 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1888 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1889 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1890 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1891 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1892 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1893 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1894 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1895 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1896 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1897 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1898 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1899 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1900 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1901 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1902 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1903 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1904 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1905 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1906 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1907 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1908 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1909 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1910 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1911 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1912 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1913 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1914 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1915 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1916 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1917 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1918 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1919 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1920 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1921 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1922 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1923 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1924 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1925 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1926 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1927 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1928 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1929 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1930 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1931 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1932 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1933 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1934 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1935 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1936 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1937 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1938 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1939 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1940 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1941 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1942 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1943 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1944 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1945 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1946 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1947 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1948 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1949 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1950 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1951 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1952 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1953 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1954 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1955 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1956 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1957 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1958 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1959 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1960 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1961 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1962 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1963 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1964 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1965 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1966 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1967 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1968 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1969 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1970 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1971 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1972 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1973 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1974 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1975 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1976 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1977 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1978 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
const _ln1979 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1980 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1981 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1982 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1983 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1984 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1985 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1986 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1987 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1988 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1989 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1990 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1991 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1992 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1993 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1994 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1995 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1996 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1997 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1998 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln1999 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2000 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2001 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2002 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2003 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2004 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2005 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2006 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2007 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2008 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2009 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2010 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2011 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2012 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2013 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2014 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2015 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2016 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2017 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2018 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2019 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2020 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2021 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2022 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2023 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2024 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2025 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2026 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2027 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2028 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2029 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2030 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2031 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2032 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2033 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2034 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2035 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2036 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2037 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2038 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2039 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2040 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2041 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2042 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2043 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2044 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2045 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2046 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2047 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2048 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2049 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2050 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2051 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2052 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2053 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2054 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2055 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2056 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2057 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2058 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2059 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2060 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2061 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2062 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2063 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2064 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2065 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2066 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2067 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2068 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2069 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2070 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2071 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2072 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2073 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2074 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2075 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2076 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2077 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2078 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2079 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2080 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2081 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2082 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2083 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2084 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2085 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2086 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2087 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2088 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2089 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2090 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2091 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2092 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2093 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2094 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2095 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2096 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2097 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2098 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2099 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2100 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2101 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2102 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2103 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2104 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2105 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2106 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2107 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2108 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2109 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2110 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2111 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2112 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2113 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2114 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2115 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2116 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2117 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2118 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2119 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2120 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2121 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2122 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2123 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2124 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2125 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2126 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2127 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2128 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2129 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2130 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2131 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2132 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2133 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2134 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2135 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2136 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2137 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2138 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2139 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2140 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2141 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2142 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2143 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2144 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2145 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2146 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2147 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2148 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2149 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2150 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2151 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2152 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2153 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2154 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2155 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2156 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2157 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2158 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2159 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2160 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2161 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2162 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2163 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2164 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2165 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2166 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2167 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2168 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2169 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2170 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2171 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2172 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2173 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2174 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2175 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2176 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2177 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2178 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2179 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2180 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2181 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2182 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2183 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2184 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2185 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2186 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2187 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2188 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2189 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2190 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2191 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2192 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2193 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2194 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2195 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2196 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2197 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2198 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2199 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2200 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2201 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2202 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2203 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2204 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2205 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2206 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2207 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2208 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2209 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2210 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2211 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2212 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2213 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2214 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2215 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2216 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2217 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2218 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2219 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2220 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2221 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2222 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2223 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2224 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2225 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2226 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2227 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2228 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2229 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2230 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2231 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2232 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2233 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
const _ln2234 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ff7070" });
await Promise.all([
  _ln1467.morphTo({ mode: "scaled", x1: 0.2, y1: 0.3, x2: 0.207, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1468.morphTo({ mode: "scaled", x1: 0.207, y1: 0.3, x2: 0.211, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1469.morphTo({ mode: "scaled", x1: 0.211, y1: 0.294, x2: 0.215, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1470.morphTo({ mode: "scaled", x1: 0.215, y1: 0.3, x2: 0.222, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1471.morphTo({ mode: "scaled", x1: 0.222, y1: 0.3, x2: 0.226, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1472.morphTo({ mode: "scaled", x1: 0.226, y1: 0.294, x2: 0.222, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1473.morphTo({ mode: "scaled", x1: 0.222, y1: 0.287, x2: 0.23, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1474.morphTo({ mode: "scaled", x1: 0.23, y1: 0.287, x2: 0.233, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1475.morphTo({ mode: "scaled", x1: 0.233, y1: 0.281, x2: 0.237, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1476.morphTo({ mode: "scaled", x1: 0.237, y1: 0.287, x2: 0.244, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1477.morphTo({ mode: "scaled", x1: 0.244, y1: 0.287, x2: 0.241, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1478.morphTo({ mode: "scaled", x1: 0.241, y1: 0.294, x2: 0.244, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1479.morphTo({ mode: "scaled", x1: 0.244, y1: 0.3, x2: 0.252, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1480.morphTo({ mode: "scaled", x1: 0.252, y1: 0.3, x2: 0.256, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1481.morphTo({ mode: "scaled", x1: 0.256, y1: 0.294, x2: 0.259, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1482.morphTo({ mode: "scaled", x1: 0.259, y1: 0.3, x2: 0.267, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1483.morphTo({ mode: "scaled", x1: 0.267, y1: 0.3, x2: 0.27, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1484.morphTo({ mode: "scaled", x1: 0.27, y1: 0.294, x2: 0.267, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1485.morphTo({ mode: "scaled", x1: 0.267, y1: 0.287, x2: 0.274, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1486.morphTo({ mode: "scaled", x1: 0.274, y1: 0.287, x2: 0.278, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1487.morphTo({ mode: "scaled", x1: 0.278, y1: 0.281, x2: 0.274, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1488.morphTo({ mode: "scaled", x1: 0.274, y1: 0.274, x2: 0.267, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1489.morphTo({ mode: "scaled", x1: 0.267, y1: 0.274, x2: 0.27, y2: 0.268 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1490.morphTo({ mode: "scaled", x1: 0.27, y1: 0.268, x2: 0.267, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1491.morphTo({ mode: "scaled", x1: 0.267, y1: 0.262, x2: 0.274, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1492.morphTo({ mode: "scaled", x1: 0.274, y1: 0.262, x2: 0.278, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1493.morphTo({ mode: "scaled", x1: 0.278, y1: 0.255, x2: 0.281, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1494.morphTo({ mode: "scaled", x1: 0.281, y1: 0.262, x2: 0.289, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1495.morphTo({ mode: "scaled", x1: 0.289, y1: 0.262, x2: 0.293, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1496.morphTo({ mode: "scaled", x1: 0.293, y1: 0.255, x2: 0.289, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1497.morphTo({ mode: "scaled", x1: 0.289, y1: 0.249, x2: 0.296, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1498.morphTo({ mode: "scaled", x1: 0.296, y1: 0.249, x2: 0.3, y2: 0.242 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1499.morphTo({ mode: "scaled", x1: 0.3, y1: 0.242, x2: 0.304, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1500.morphTo({ mode: "scaled", x1: 0.304, y1: 0.249, x2: 0.311, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1501.morphTo({ mode: "scaled", x1: 0.311, y1: 0.249, x2: 0.307, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1502.morphTo({ mode: "scaled", x1: 0.307, y1: 0.255, x2: 0.311, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1503.morphTo({ mode: "scaled", x1: 0.311, y1: 0.262, x2: 0.319, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1504.morphTo({ mode: "scaled", x1: 0.319, y1: 0.262, x2: 0.322, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1505.morphTo({ mode: "scaled", x1: 0.322, y1: 0.255, x2: 0.326, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1506.morphTo({ mode: "scaled", x1: 0.326, y1: 0.262, x2: 0.333, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1507.morphTo({ mode: "scaled", x1: 0.333, y1: 0.262, x2: 0.33, y2: 0.268 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1508.morphTo({ mode: "scaled", x1: 0.33, y1: 0.268, x2: 0.333, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1509.morphTo({ mode: "scaled", x1: 0.333, y1: 0.274, x2: 0.326, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1510.morphTo({ mode: "scaled", x1: 0.326, y1: 0.274, x2: 0.322, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1511.morphTo({ mode: "scaled", x1: 0.322, y1: 0.281, x2: 0.326, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1512.morphTo({ mode: "scaled", x1: 0.326, y1: 0.287, x2: 0.333, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1513.morphTo({ mode: "scaled", x1: 0.333, y1: 0.287, x2: 0.33, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1514.morphTo({ mode: "scaled", x1: 0.33, y1: 0.294, x2: 0.333, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1515.morphTo({ mode: "scaled", x1: 0.333, y1: 0.3, x2: 0.341, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1516.morphTo({ mode: "scaled", x1: 0.341, y1: 0.3, x2: 0.344, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1517.morphTo({ mode: "scaled", x1: 0.344, y1: 0.294, x2: 0.348, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1518.morphTo({ mode: "scaled", x1: 0.348, y1: 0.3, x2: 0.356, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1519.morphTo({ mode: "scaled", x1: 0.356, y1: 0.3, x2: 0.359, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1520.morphTo({ mode: "scaled", x1: 0.359, y1: 0.294, x2: 0.356, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1521.morphTo({ mode: "scaled", x1: 0.356, y1: 0.287, x2: 0.363, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1522.morphTo({ mode: "scaled", x1: 0.363, y1: 0.287, x2: 0.367, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1523.morphTo({ mode: "scaled", x1: 0.367, y1: 0.281, x2: 0.37, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1524.morphTo({ mode: "scaled", x1: 0.37, y1: 0.287, x2: 0.378, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1525.morphTo({ mode: "scaled", x1: 0.378, y1: 0.287, x2: 0.374, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1526.morphTo({ mode: "scaled", x1: 0.374, y1: 0.294, x2: 0.378, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1527.morphTo({ mode: "scaled", x1: 0.378, y1: 0.3, x2: 0.385, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1528.morphTo({ mode: "scaled", x1: 0.385, y1: 0.3, x2: 0.389, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1529.morphTo({ mode: "scaled", x1: 0.389, y1: 0.294, x2: 0.393, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1530.morphTo({ mode: "scaled", x1: 0.393, y1: 0.3, x2: 0.4, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1531.morphTo({ mode: "scaled", x1: 0.4, y1: 0.3, x2: 0.404, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1532.morphTo({ mode: "scaled", x1: 0.404, y1: 0.294, x2: 0.4, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1533.morphTo({ mode: "scaled", x1: 0.4, y1: 0.287, x2: 0.407, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1534.morphTo({ mode: "scaled", x1: 0.407, y1: 0.287, x2: 0.411, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1535.morphTo({ mode: "scaled", x1: 0.411, y1: 0.281, x2: 0.407, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1536.morphTo({ mode: "scaled", x1: 0.407, y1: 0.274, x2: 0.4, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1537.morphTo({ mode: "scaled", x1: 0.4, y1: 0.274, x2: 0.404, y2: 0.268 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1538.morphTo({ mode: "scaled", x1: 0.404, y1: 0.268, x2: 0.4, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1539.morphTo({ mode: "scaled", x1: 0.4, y1: 0.262, x2: 0.407, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1540.morphTo({ mode: "scaled", x1: 0.407, y1: 0.262, x2: 0.411, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1541.morphTo({ mode: "scaled", x1: 0.411, y1: 0.255, x2: 0.415, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1542.morphTo({ mode: "scaled", x1: 0.415, y1: 0.262, x2: 0.422, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1543.morphTo({ mode: "scaled", x1: 0.422, y1: 0.262, x2: 0.426, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1544.morphTo({ mode: "scaled", x1: 0.426, y1: 0.255, x2: 0.422, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1545.morphTo({ mode: "scaled", x1: 0.422, y1: 0.249, x2: 0.43, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1546.morphTo({ mode: "scaled", x1: 0.43, y1: 0.249, x2: 0.433, y2: 0.242 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1547.morphTo({ mode: "scaled", x1: 0.433, y1: 0.242, x2: 0.43, y2: 0.236 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1548.morphTo({ mode: "scaled", x1: 0.43, y1: 0.236, x2: 0.422, y2: 0.236 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1549.morphTo({ mode: "scaled", x1: 0.422, y1: 0.236, x2: 0.426, y2: 0.229 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1550.morphTo({ mode: "scaled", x1: 0.426, y1: 0.229, x2: 0.422, y2: 0.223 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1551.morphTo({ mode: "scaled", x1: 0.422, y1: 0.223, x2: 0.415, y2: 0.223 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1552.morphTo({ mode: "scaled", x1: 0.415, y1: 0.223, x2: 0.411, y2: 0.229 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1553.morphTo({ mode: "scaled", x1: 0.411, y1: 0.229, x2: 0.407, y2: 0.223 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1554.morphTo({ mode: "scaled", x1: 0.407, y1: 0.223, x2: 0.4, y2: 0.223 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1555.morphTo({ mode: "scaled", x1: 0.4, y1: 0.223, x2: 0.404, y2: 0.217 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1556.morphTo({ mode: "scaled", x1: 0.404, y1: 0.217, x2: 0.4, y2: 0.21 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1557.morphTo({ mode: "scaled", x1: 0.4, y1: 0.21, x2: 0.407, y2: 0.21 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1558.morphTo({ mode: "scaled", x1: 0.407, y1: 0.21, x2: 0.411, y2: 0.204 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1559.morphTo({ mode: "scaled", x1: 0.411, y1: 0.204, x2: 0.407, y2: 0.197 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1560.morphTo({ mode: "scaled", x1: 0.407, y1: 0.197, x2: 0.4, y2: 0.197 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1561.morphTo({ mode: "scaled", x1: 0.4, y1: 0.197, x2: 0.404, y2: 0.191 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1562.morphTo({ mode: "scaled", x1: 0.404, y1: 0.191, x2: 0.4, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1563.morphTo({ mode: "scaled", x1: 0.4, y1: 0.185, x2: 0.407, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1564.morphTo({ mode: "scaled", x1: 0.407, y1: 0.185, x2: 0.411, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1565.morphTo({ mode: "scaled", x1: 0.411, y1: 0.178, x2: 0.415, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1566.morphTo({ mode: "scaled", x1: 0.415, y1: 0.185, x2: 0.422, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1567.morphTo({ mode: "scaled", x1: 0.422, y1: 0.185, x2: 0.426, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1568.morphTo({ mode: "scaled", x1: 0.426, y1: 0.178, x2: 0.422, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1569.morphTo({ mode: "scaled", x1: 0.422, y1: 0.172, x2: 0.43, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1570.morphTo({ mode: "scaled", x1: 0.43, y1: 0.172, x2: 0.433, y2: 0.165 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1571.morphTo({ mode: "scaled", x1: 0.433, y1: 0.165, x2: 0.437, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1572.morphTo({ mode: "scaled", x1: 0.437, y1: 0.172, x2: 0.444, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1573.morphTo({ mode: "scaled", x1: 0.444, y1: 0.172, x2: 0.441, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1574.morphTo({ mode: "scaled", x1: 0.441, y1: 0.178, x2: 0.444, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1575.morphTo({ mode: "scaled", x1: 0.444, y1: 0.185, x2: 0.452, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1576.morphTo({ mode: "scaled", x1: 0.452, y1: 0.185, x2: 0.456, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1577.morphTo({ mode: "scaled", x1: 0.456, y1: 0.178, x2: 0.459, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1578.morphTo({ mode: "scaled", x1: 0.459, y1: 0.185, x2: 0.467, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1579.morphTo({ mode: "scaled", x1: 0.467, y1: 0.185, x2: 0.47, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1580.morphTo({ mode: "scaled", x1: 0.47, y1: 0.178, x2: 0.467, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1581.morphTo({ mode: "scaled", x1: 0.467, y1: 0.172, x2: 0.474, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1582.morphTo({ mode: "scaled", x1: 0.474, y1: 0.172, x2: 0.478, y2: 0.165 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1583.morphTo({ mode: "scaled", x1: 0.478, y1: 0.165, x2: 0.474, y2: 0.159 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1584.morphTo({ mode: "scaled", x1: 0.474, y1: 0.159, x2: 0.467, y2: 0.159 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1585.morphTo({ mode: "scaled", x1: 0.467, y1: 0.159, x2: 0.47, y2: 0.152 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1586.morphTo({ mode: "scaled", x1: 0.47, y1: 0.152, x2: 0.467, y2: 0.146 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1587.morphTo({ mode: "scaled", x1: 0.467, y1: 0.146, x2: 0.474, y2: 0.146 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1588.morphTo({ mode: "scaled", x1: 0.474, y1: 0.146, x2: 0.478, y2: 0.14 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1589.morphTo({ mode: "scaled", x1: 0.478, y1: 0.14, x2: 0.481, y2: 0.146 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1590.morphTo({ mode: "scaled", x1: 0.481, y1: 0.146, x2: 0.489, y2: 0.146 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1591.morphTo({ mode: "scaled", x1: 0.489, y1: 0.146, x2: 0.493, y2: 0.14 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1592.morphTo({ mode: "scaled", x1: 0.493, y1: 0.14, x2: 0.489, y2: 0.133 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1593.morphTo({ mode: "scaled", x1: 0.489, y1: 0.133, x2: 0.496, y2: 0.133 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1594.morphTo({ mode: "scaled", x1: 0.496, y1: 0.133, x2: 0.5, y2: 0.127 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1595.morphTo({ mode: "scaled", x1: 0.5, y1: 0.127, x2: 0.504, y2: 0.133 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1596.morphTo({ mode: "scaled", x1: 0.504, y1: 0.133, x2: 0.511, y2: 0.133 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1597.morphTo({ mode: "scaled", x1: 0.511, y1: 0.133, x2: 0.507, y2: 0.14 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1598.morphTo({ mode: "scaled", x1: 0.507, y1: 0.14, x2: 0.511, y2: 0.146 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1599.morphTo({ mode: "scaled", x1: 0.511, y1: 0.146, x2: 0.519, y2: 0.146 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1600.morphTo({ mode: "scaled", x1: 0.519, y1: 0.146, x2: 0.522, y2: 0.14 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1601.morphTo({ mode: "scaled", x1: 0.522, y1: 0.14, x2: 0.526, y2: 0.146 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1602.morphTo({ mode: "scaled", x1: 0.526, y1: 0.146, x2: 0.533, y2: 0.146 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1603.morphTo({ mode: "scaled", x1: 0.533, y1: 0.146, x2: 0.53, y2: 0.152 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1604.morphTo({ mode: "scaled", x1: 0.53, y1: 0.152, x2: 0.533, y2: 0.159 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1605.morphTo({ mode: "scaled", x1: 0.533, y1: 0.159, x2: 0.526, y2: 0.159 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1606.morphTo({ mode: "scaled", x1: 0.526, y1: 0.159, x2: 0.522, y2: 0.165 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1607.morphTo({ mode: "scaled", x1: 0.522, y1: 0.165, x2: 0.526, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1608.morphTo({ mode: "scaled", x1: 0.526, y1: 0.172, x2: 0.533, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1609.morphTo({ mode: "scaled", x1: 0.533, y1: 0.172, x2: 0.53, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1610.morphTo({ mode: "scaled", x1: 0.53, y1: 0.178, x2: 0.533, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1611.morphTo({ mode: "scaled", x1: 0.533, y1: 0.185, x2: 0.541, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1612.morphTo({ mode: "scaled", x1: 0.541, y1: 0.185, x2: 0.544, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1613.morphTo({ mode: "scaled", x1: 0.544, y1: 0.178, x2: 0.548, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1614.morphTo({ mode: "scaled", x1: 0.548, y1: 0.185, x2: 0.556, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1615.morphTo({ mode: "scaled", x1: 0.556, y1: 0.185, x2: 0.559, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1616.morphTo({ mode: "scaled", x1: 0.559, y1: 0.178, x2: 0.556, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1617.morphTo({ mode: "scaled", x1: 0.556, y1: 0.172, x2: 0.563, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1618.morphTo({ mode: "scaled", x1: 0.563, y1: 0.172, x2: 0.567, y2: 0.165 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1619.morphTo({ mode: "scaled", x1: 0.567, y1: 0.165, x2: 0.57, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1620.morphTo({ mode: "scaled", x1: 0.57, y1: 0.172, x2: 0.578, y2: 0.172 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1621.morphTo({ mode: "scaled", x1: 0.578, y1: 0.172, x2: 0.574, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1622.morphTo({ mode: "scaled", x1: 0.574, y1: 0.178, x2: 0.578, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1623.morphTo({ mode: "scaled", x1: 0.578, y1: 0.185, x2: 0.585, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1624.morphTo({ mode: "scaled", x1: 0.585, y1: 0.185, x2: 0.589, y2: 0.178 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1625.morphTo({ mode: "scaled", x1: 0.589, y1: 0.178, x2: 0.593, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1626.morphTo({ mode: "scaled", x1: 0.593, y1: 0.185, x2: 0.6, y2: 0.185 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1627.morphTo({ mode: "scaled", x1: 0.6, y1: 0.185, x2: 0.596, y2: 0.191 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1628.morphTo({ mode: "scaled", x1: 0.596, y1: 0.191, x2: 0.6, y2: 0.197 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1629.morphTo({ mode: "scaled", x1: 0.6, y1: 0.197, x2: 0.593, y2: 0.197 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1630.morphTo({ mode: "scaled", x1: 0.593, y1: 0.197, x2: 0.589, y2: 0.204 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1631.morphTo({ mode: "scaled", x1: 0.589, y1: 0.204, x2: 0.593, y2: 0.21 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1632.morphTo({ mode: "scaled", x1: 0.593, y1: 0.21, x2: 0.6, y2: 0.21 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1633.morphTo({ mode: "scaled", x1: 0.6, y1: 0.21, x2: 0.596, y2: 0.217 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1634.morphTo({ mode: "scaled", x1: 0.596, y1: 0.217, x2: 0.6, y2: 0.223 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1635.morphTo({ mode: "scaled", x1: 0.6, y1: 0.223, x2: 0.593, y2: 0.223 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1636.morphTo({ mode: "scaled", x1: 0.593, y1: 0.223, x2: 0.589, y2: 0.229 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1637.morphTo({ mode: "scaled", x1: 0.589, y1: 0.229, x2: 0.585, y2: 0.223 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1638.morphTo({ mode: "scaled", x1: 0.585, y1: 0.223, x2: 0.578, y2: 0.223 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1639.morphTo({ mode: "scaled", x1: 0.578, y1: 0.223, x2: 0.574, y2: 0.229 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1640.morphTo({ mode: "scaled", x1: 0.574, y1: 0.229, x2: 0.578, y2: 0.236 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1641.morphTo({ mode: "scaled", x1: 0.578, y1: 0.236, x2: 0.57, y2: 0.236 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1642.morphTo({ mode: "scaled", x1: 0.57, y1: 0.236, x2: 0.567, y2: 0.242 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1643.morphTo({ mode: "scaled", x1: 0.567, y1: 0.242, x2: 0.57, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1644.morphTo({ mode: "scaled", x1: 0.57, y1: 0.249, x2: 0.578, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1645.morphTo({ mode: "scaled", x1: 0.578, y1: 0.249, x2: 0.574, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1646.morphTo({ mode: "scaled", x1: 0.574, y1: 0.255, x2: 0.578, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1647.morphTo({ mode: "scaled", x1: 0.578, y1: 0.262, x2: 0.585, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1648.morphTo({ mode: "scaled", x1: 0.585, y1: 0.262, x2: 0.589, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1649.morphTo({ mode: "scaled", x1: 0.589, y1: 0.255, x2: 0.593, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1650.morphTo({ mode: "scaled", x1: 0.593, y1: 0.262, x2: 0.6, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1651.morphTo({ mode: "scaled", x1: 0.6, y1: 0.262, x2: 0.596, y2: 0.268 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1652.morphTo({ mode: "scaled", x1: 0.596, y1: 0.268, x2: 0.6, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1653.morphTo({ mode: "scaled", x1: 0.6, y1: 0.274, x2: 0.593, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1654.morphTo({ mode: "scaled", x1: 0.593, y1: 0.274, x2: 0.589, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1655.morphTo({ mode: "scaled", x1: 0.589, y1: 0.281, x2: 0.593, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1656.morphTo({ mode: "scaled", x1: 0.593, y1: 0.287, x2: 0.6, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1657.morphTo({ mode: "scaled", x1: 0.6, y1: 0.287, x2: 0.596, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1658.morphTo({ mode: "scaled", x1: 0.596, y1: 0.294, x2: 0.6, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1659.morphTo({ mode: "scaled", x1: 0.6, y1: 0.3, x2: 0.607, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1660.morphTo({ mode: "scaled", x1: 0.607, y1: 0.3, x2: 0.611, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1661.morphTo({ mode: "scaled", x1: 0.611, y1: 0.294, x2: 0.615, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1662.morphTo({ mode: "scaled", x1: 0.615, y1: 0.3, x2: 0.622, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1663.morphTo({ mode: "scaled", x1: 0.622, y1: 0.3, x2: 0.626, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1664.morphTo({ mode: "scaled", x1: 0.626, y1: 0.294, x2: 0.622, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1665.morphTo({ mode: "scaled", x1: 0.622, y1: 0.287, x2: 0.63, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1666.morphTo({ mode: "scaled", x1: 0.63, y1: 0.287, x2: 0.633, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1667.morphTo({ mode: "scaled", x1: 0.633, y1: 0.281, x2: 0.637, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1668.morphTo({ mode: "scaled", x1: 0.637, y1: 0.287, x2: 0.644, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1669.morphTo({ mode: "scaled", x1: 0.644, y1: 0.287, x2: 0.641, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1670.morphTo({ mode: "scaled", x1: 0.641, y1: 0.294, x2: 0.644, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1671.morphTo({ mode: "scaled", x1: 0.644, y1: 0.3, x2: 0.652, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1672.morphTo({ mode: "scaled", x1: 0.652, y1: 0.3, x2: 0.656, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1673.morphTo({ mode: "scaled", x1: 0.656, y1: 0.294, x2: 0.659, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1674.morphTo({ mode: "scaled", x1: 0.659, y1: 0.3, x2: 0.667, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1675.morphTo({ mode: "scaled", x1: 0.667, y1: 0.3, x2: 0.67, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1676.morphTo({ mode: "scaled", x1: 0.67, y1: 0.294, x2: 0.667, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1677.morphTo({ mode: "scaled", x1: 0.667, y1: 0.287, x2: 0.674, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1678.morphTo({ mode: "scaled", x1: 0.674, y1: 0.287, x2: 0.678, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1679.morphTo({ mode: "scaled", x1: 0.678, y1: 0.281, x2: 0.674, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1680.morphTo({ mode: "scaled", x1: 0.674, y1: 0.274, x2: 0.667, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1681.morphTo({ mode: "scaled", x1: 0.667, y1: 0.274, x2: 0.67, y2: 0.268 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1682.morphTo({ mode: "scaled", x1: 0.67, y1: 0.268, x2: 0.667, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1683.morphTo({ mode: "scaled", x1: 0.667, y1: 0.262, x2: 0.674, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1684.morphTo({ mode: "scaled", x1: 0.674, y1: 0.262, x2: 0.678, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1685.morphTo({ mode: "scaled", x1: 0.678, y1: 0.255, x2: 0.681, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1686.morphTo({ mode: "scaled", x1: 0.681, y1: 0.262, x2: 0.689, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1687.morphTo({ mode: "scaled", x1: 0.689, y1: 0.262, x2: 0.693, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1688.morphTo({ mode: "scaled", x1: 0.693, y1: 0.255, x2: 0.689, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1689.morphTo({ mode: "scaled", x1: 0.689, y1: 0.249, x2: 0.696, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1690.morphTo({ mode: "scaled", x1: 0.696, y1: 0.249, x2: 0.7, y2: 0.242 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1691.morphTo({ mode: "scaled", x1: 0.7, y1: 0.242, x2: 0.704, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1692.morphTo({ mode: "scaled", x1: 0.704, y1: 0.249, x2: 0.711, y2: 0.249 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1693.morphTo({ mode: "scaled", x1: 0.711, y1: 0.249, x2: 0.707, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1694.morphTo({ mode: "scaled", x1: 0.707, y1: 0.255, x2: 0.711, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1695.morphTo({ mode: "scaled", x1: 0.711, y1: 0.262, x2: 0.719, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1696.morphTo({ mode: "scaled", x1: 0.719, y1: 0.262, x2: 0.722, y2: 0.255 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1697.morphTo({ mode: "scaled", x1: 0.722, y1: 0.255, x2: 0.726, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1698.morphTo({ mode: "scaled", x1: 0.726, y1: 0.262, x2: 0.733, y2: 0.262 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1699.morphTo({ mode: "scaled", x1: 0.733, y1: 0.262, x2: 0.73, y2: 0.268 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1700.morphTo({ mode: "scaled", x1: 0.73, y1: 0.268, x2: 0.733, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1701.morphTo({ mode: "scaled", x1: 0.733, y1: 0.274, x2: 0.726, y2: 0.274 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1702.morphTo({ mode: "scaled", x1: 0.726, y1: 0.274, x2: 0.722, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1703.morphTo({ mode: "scaled", x1: 0.722, y1: 0.281, x2: 0.726, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1704.morphTo({ mode: "scaled", x1: 0.726, y1: 0.287, x2: 0.733, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1705.morphTo({ mode: "scaled", x1: 0.733, y1: 0.287, x2: 0.73, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1706.morphTo({ mode: "scaled", x1: 0.73, y1: 0.294, x2: 0.733, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1707.morphTo({ mode: "scaled", x1: 0.733, y1: 0.3, x2: 0.741, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1708.morphTo({ mode: "scaled", x1: 0.741, y1: 0.3, x2: 0.744, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1709.morphTo({ mode: "scaled", x1: 0.744, y1: 0.294, x2: 0.748, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1710.morphTo({ mode: "scaled", x1: 0.748, y1: 0.3, x2: 0.756, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1711.morphTo({ mode: "scaled", x1: 0.756, y1: 0.3, x2: 0.759, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1712.morphTo({ mode: "scaled", x1: 0.759, y1: 0.294, x2: 0.756, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1713.morphTo({ mode: "scaled", x1: 0.756, y1: 0.287, x2: 0.763, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1714.morphTo({ mode: "scaled", x1: 0.763, y1: 0.287, x2: 0.767, y2: 0.281 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1715.morphTo({ mode: "scaled", x1: 0.767, y1: 0.281, x2: 0.77, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1716.morphTo({ mode: "scaled", x1: 0.77, y1: 0.287, x2: 0.778, y2: 0.287 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1717.morphTo({ mode: "scaled", x1: 0.778, y1: 0.287, x2: 0.774, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1718.morphTo({ mode: "scaled", x1: 0.774, y1: 0.294, x2: 0.778, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1719.morphTo({ mode: "scaled", x1: 0.778, y1: 0.3, x2: 0.785, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1720.morphTo({ mode: "scaled", x1: 0.785, y1: 0.3, x2: 0.789, y2: 0.294 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1721.morphTo({ mode: "scaled", x1: 0.789, y1: 0.294, x2: 0.793, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1722.morphTo({ mode: "scaled", x1: 0.793, y1: 0.3, x2: 0.8, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1723.morphTo({ mode: "scaled", x1: 0.8, y1: 0.3, x2: 0.796, y2: 0.306 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1724.morphTo({ mode: "scaled", x1: 0.796, y1: 0.306, x2: 0.8, y2: 0.313 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1725.morphTo({ mode: "scaled", x1: 0.8, y1: 0.313, x2: 0.793, y2: 0.313 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1726.morphTo({ mode: "scaled", x1: 0.793, y1: 0.313, x2: 0.789, y2: 0.319 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1727.morphTo({ mode: "scaled", x1: 0.789, y1: 0.319, x2: 0.793, y2: 0.326 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1728.morphTo({ mode: "scaled", x1: 0.793, y1: 0.326, x2: 0.8, y2: 0.326 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1729.morphTo({ mode: "scaled", x1: 0.8, y1: 0.326, x2: 0.796, y2: 0.332 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1730.morphTo({ mode: "scaled", x1: 0.796, y1: 0.332, x2: 0.8, y2: 0.338 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1731.morphTo({ mode: "scaled", x1: 0.8, y1: 0.338, x2: 0.793, y2: 0.338 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1732.morphTo({ mode: "scaled", x1: 0.793, y1: 0.338, x2: 0.789, y2: 0.345 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1733.morphTo({ mode: "scaled", x1: 0.789, y1: 0.345, x2: 0.785, y2: 0.338 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1734.morphTo({ mode: "scaled", x1: 0.785, y1: 0.338, x2: 0.778, y2: 0.338 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1735.morphTo({ mode: "scaled", x1: 0.778, y1: 0.338, x2: 0.774, y2: 0.345 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1736.morphTo({ mode: "scaled", x1: 0.774, y1: 0.345, x2: 0.778, y2: 0.351 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1737.morphTo({ mode: "scaled", x1: 0.778, y1: 0.351, x2: 0.77, y2: 0.351 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1738.morphTo({ mode: "scaled", x1: 0.77, y1: 0.351, x2: 0.767, y2: 0.358 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1739.morphTo({ mode: "scaled", x1: 0.767, y1: 0.358, x2: 0.77, y2: 0.364 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1740.morphTo({ mode: "scaled", x1: 0.77, y1: 0.364, x2: 0.778, y2: 0.364 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1741.morphTo({ mode: "scaled", x1: 0.778, y1: 0.364, x2: 0.774, y2: 0.371 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1742.morphTo({ mode: "scaled", x1: 0.774, y1: 0.371, x2: 0.778, y2: 0.377 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1743.morphTo({ mode: "scaled", x1: 0.778, y1: 0.377, x2: 0.785, y2: 0.377 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1744.morphTo({ mode: "scaled", x1: 0.785, y1: 0.377, x2: 0.789, y2: 0.371 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1745.morphTo({ mode: "scaled", x1: 0.789, y1: 0.371, x2: 0.793, y2: 0.377 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1746.morphTo({ mode: "scaled", x1: 0.793, y1: 0.377, x2: 0.8, y2: 0.377 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1747.morphTo({ mode: "scaled", x1: 0.8, y1: 0.377, x2: 0.796, y2: 0.383 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1748.morphTo({ mode: "scaled", x1: 0.796, y1: 0.383, x2: 0.8, y2: 0.39 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1749.morphTo({ mode: "scaled", x1: 0.8, y1: 0.39, x2: 0.793, y2: 0.39 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1750.morphTo({ mode: "scaled", x1: 0.793, y1: 0.39, x2: 0.789, y2: 0.396 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1751.morphTo({ mode: "scaled", x1: 0.789, y1: 0.396, x2: 0.793, y2: 0.403 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1752.morphTo({ mode: "scaled", x1: 0.793, y1: 0.403, x2: 0.8, y2: 0.403 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1753.morphTo({ mode: "scaled", x1: 0.8, y1: 0.403, x2: 0.796, y2: 0.409 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1754.morphTo({ mode: "scaled", x1: 0.796, y1: 0.409, x2: 0.8, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1755.morphTo({ mode: "scaled", x1: 0.8, y1: 0.415, x2: 0.793, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1756.morphTo({ mode: "scaled", x1: 0.793, y1: 0.415, x2: 0.789, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1757.morphTo({ mode: "scaled", x1: 0.789, y1: 0.422, x2: 0.785, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1758.morphTo({ mode: "scaled", x1: 0.785, y1: 0.415, x2: 0.778, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1759.morphTo({ mode: "scaled", x1: 0.778, y1: 0.415, x2: 0.774, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1760.morphTo({ mode: "scaled", x1: 0.774, y1: 0.422, x2: 0.778, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1761.morphTo({ mode: "scaled", x1: 0.778, y1: 0.428, x2: 0.77, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1762.morphTo({ mode: "scaled", x1: 0.77, y1: 0.428, x2: 0.767, y2: 0.435 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1763.morphTo({ mode: "scaled", x1: 0.767, y1: 0.435, x2: 0.763, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1764.morphTo({ mode: "scaled", x1: 0.763, y1: 0.428, x2: 0.756, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1765.morphTo({ mode: "scaled", x1: 0.756, y1: 0.428, x2: 0.759, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1766.morphTo({ mode: "scaled", x1: 0.759, y1: 0.422, x2: 0.756, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1767.morphTo({ mode: "scaled", x1: 0.756, y1: 0.415, x2: 0.748, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1768.morphTo({ mode: "scaled", x1: 0.748, y1: 0.415, x2: 0.744, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1769.morphTo({ mode: "scaled", x1: 0.744, y1: 0.422, x2: 0.741, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1770.morphTo({ mode: "scaled", x1: 0.741, y1: 0.415, x2: 0.733, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1771.morphTo({ mode: "scaled", x1: 0.733, y1: 0.415, x2: 0.73, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1772.morphTo({ mode: "scaled", x1: 0.73, y1: 0.422, x2: 0.733, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1773.morphTo({ mode: "scaled", x1: 0.733, y1: 0.428, x2: 0.726, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1774.morphTo({ mode: "scaled", x1: 0.726, y1: 0.428, x2: 0.722, y2: 0.435 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1775.morphTo({ mode: "scaled", x1: 0.722, y1: 0.435, x2: 0.726, y2: 0.441 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1776.morphTo({ mode: "scaled", x1: 0.726, y1: 0.441, x2: 0.733, y2: 0.441 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1777.morphTo({ mode: "scaled", x1: 0.733, y1: 0.441, x2: 0.73, y2: 0.448 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1778.morphTo({ mode: "scaled", x1: 0.73, y1: 0.448, x2: 0.733, y2: 0.454 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1779.morphTo({ mode: "scaled", x1: 0.733, y1: 0.454, x2: 0.726, y2: 0.454 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1780.morphTo({ mode: "scaled", x1: 0.726, y1: 0.454, x2: 0.722, y2: 0.46 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1781.morphTo({ mode: "scaled", x1: 0.722, y1: 0.46, x2: 0.719, y2: 0.454 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1782.morphTo({ mode: "scaled", x1: 0.719, y1: 0.454, x2: 0.711, y2: 0.454 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1783.morphTo({ mode: "scaled", x1: 0.711, y1: 0.454, x2: 0.707, y2: 0.46 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1784.morphTo({ mode: "scaled", x1: 0.707, y1: 0.46, x2: 0.711, y2: 0.467 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1785.morphTo({ mode: "scaled", x1: 0.711, y1: 0.467, x2: 0.704, y2: 0.467 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1786.morphTo({ mode: "scaled", x1: 0.704, y1: 0.467, x2: 0.7, y2: 0.473 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1787.morphTo({ mode: "scaled", x1: 0.7, y1: 0.473, x2: 0.704, y2: 0.48 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1788.morphTo({ mode: "scaled", x1: 0.704, y1: 0.48, x2: 0.711, y2: 0.48 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1789.morphTo({ mode: "scaled", x1: 0.711, y1: 0.48, x2: 0.707, y2: 0.486 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1790.morphTo({ mode: "scaled", x1: 0.707, y1: 0.486, x2: 0.711, y2: 0.492 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1791.morphTo({ mode: "scaled", x1: 0.711, y1: 0.492, x2: 0.719, y2: 0.492 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1792.morphTo({ mode: "scaled", x1: 0.719, y1: 0.492, x2: 0.722, y2: 0.486 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1793.morphTo({ mode: "scaled", x1: 0.722, y1: 0.486, x2: 0.726, y2: 0.492 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1794.morphTo({ mode: "scaled", x1: 0.726, y1: 0.492, x2: 0.733, y2: 0.492 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1795.morphTo({ mode: "scaled", x1: 0.733, y1: 0.492, x2: 0.73, y2: 0.499 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1796.morphTo({ mode: "scaled", x1: 0.73, y1: 0.499, x2: 0.733, y2: 0.505 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1797.morphTo({ mode: "scaled", x1: 0.733, y1: 0.505, x2: 0.726, y2: 0.505 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1798.morphTo({ mode: "scaled", x1: 0.726, y1: 0.505, x2: 0.722, y2: 0.512 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1799.morphTo({ mode: "scaled", x1: 0.722, y1: 0.512, x2: 0.726, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1800.morphTo({ mode: "scaled", x1: 0.726, y1: 0.518, x2: 0.733, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1801.morphTo({ mode: "scaled", x1: 0.733, y1: 0.518, x2: 0.73, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1802.morphTo({ mode: "scaled", x1: 0.73, y1: 0.525, x2: 0.733, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1803.morphTo({ mode: "scaled", x1: 0.733, y1: 0.531, x2: 0.741, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1804.morphTo({ mode: "scaled", x1: 0.741, y1: 0.531, x2: 0.744, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1805.morphTo({ mode: "scaled", x1: 0.744, y1: 0.525, x2: 0.748, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1806.morphTo({ mode: "scaled", x1: 0.748, y1: 0.531, x2: 0.756, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1807.morphTo({ mode: "scaled", x1: 0.756, y1: 0.531, x2: 0.759, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1808.morphTo({ mode: "scaled", x1: 0.759, y1: 0.525, x2: 0.756, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1809.morphTo({ mode: "scaled", x1: 0.756, y1: 0.518, x2: 0.763, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1810.morphTo({ mode: "scaled", x1: 0.763, y1: 0.518, x2: 0.767, y2: 0.512 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1811.morphTo({ mode: "scaled", x1: 0.767, y1: 0.512, x2: 0.77, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1812.morphTo({ mode: "scaled", x1: 0.77, y1: 0.518, x2: 0.778, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1813.morphTo({ mode: "scaled", x1: 0.778, y1: 0.518, x2: 0.774, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1814.morphTo({ mode: "scaled", x1: 0.774, y1: 0.525, x2: 0.778, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1815.morphTo({ mode: "scaled", x1: 0.778, y1: 0.531, x2: 0.785, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1816.morphTo({ mode: "scaled", x1: 0.785, y1: 0.531, x2: 0.789, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1817.morphTo({ mode: "scaled", x1: 0.789, y1: 0.525, x2: 0.793, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1818.morphTo({ mode: "scaled", x1: 0.793, y1: 0.531, x2: 0.8, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1819.morphTo({ mode: "scaled", x1: 0.8, y1: 0.531, x2: 0.796, y2: 0.537 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1820.morphTo({ mode: "scaled", x1: 0.796, y1: 0.537, x2: 0.8, y2: 0.544 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1821.morphTo({ mode: "scaled", x1: 0.8, y1: 0.544, x2: 0.793, y2: 0.544 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1822.morphTo({ mode: "scaled", x1: 0.793, y1: 0.544, x2: 0.789, y2: 0.55 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1823.morphTo({ mode: "scaled", x1: 0.789, y1: 0.55, x2: 0.793, y2: 0.557 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1824.morphTo({ mode: "scaled", x1: 0.793, y1: 0.557, x2: 0.8, y2: 0.557 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1825.morphTo({ mode: "scaled", x1: 0.8, y1: 0.557, x2: 0.796, y2: 0.563 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1826.morphTo({ mode: "scaled", x1: 0.796, y1: 0.563, x2: 0.8, y2: 0.569 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1827.morphTo({ mode: "scaled", x1: 0.8, y1: 0.569, x2: 0.793, y2: 0.569 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1828.morphTo({ mode: "scaled", x1: 0.793, y1: 0.569, x2: 0.789, y2: 0.576 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1829.morphTo({ mode: "scaled", x1: 0.789, y1: 0.576, x2: 0.785, y2: 0.569 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1830.morphTo({ mode: "scaled", x1: 0.785, y1: 0.569, x2: 0.778, y2: 0.569 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1831.morphTo({ mode: "scaled", x1: 0.778, y1: 0.569, x2: 0.774, y2: 0.576 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1832.morphTo({ mode: "scaled", x1: 0.774, y1: 0.576, x2: 0.778, y2: 0.582 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1833.morphTo({ mode: "scaled", x1: 0.778, y1: 0.582, x2: 0.77, y2: 0.582 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1834.morphTo({ mode: "scaled", x1: 0.77, y1: 0.582, x2: 0.767, y2: 0.589 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1835.morphTo({ mode: "scaled", x1: 0.767, y1: 0.589, x2: 0.77, y2: 0.595 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1836.morphTo({ mode: "scaled", x1: 0.77, y1: 0.595, x2: 0.778, y2: 0.595 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1837.morphTo({ mode: "scaled", x1: 0.778, y1: 0.595, x2: 0.774, y2: 0.602 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1838.morphTo({ mode: "scaled", x1: 0.774, y1: 0.602, x2: 0.778, y2: 0.608 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1839.morphTo({ mode: "scaled", x1: 0.778, y1: 0.608, x2: 0.785, y2: 0.608 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1840.morphTo({ mode: "scaled", x1: 0.785, y1: 0.608, x2: 0.789, y2: 0.602 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1841.morphTo({ mode: "scaled", x1: 0.789, y1: 0.602, x2: 0.793, y2: 0.608 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1842.morphTo({ mode: "scaled", x1: 0.793, y1: 0.608, x2: 0.8, y2: 0.608 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1843.morphTo({ mode: "scaled", x1: 0.8, y1: 0.608, x2: 0.796, y2: 0.614 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1844.morphTo({ mode: "scaled", x1: 0.796, y1: 0.614, x2: 0.8, y2: 0.621 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1845.morphTo({ mode: "scaled", x1: 0.8, y1: 0.621, x2: 0.793, y2: 0.621 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1846.morphTo({ mode: "scaled", x1: 0.793, y1: 0.621, x2: 0.789, y2: 0.627 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1847.morphTo({ mode: "scaled", x1: 0.789, y1: 0.627, x2: 0.793, y2: 0.634 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1848.morphTo({ mode: "scaled", x1: 0.793, y1: 0.634, x2: 0.8, y2: 0.634 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1849.morphTo({ mode: "scaled", x1: 0.8, y1: 0.634, x2: 0.796, y2: 0.64 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1850.morphTo({ mode: "scaled", x1: 0.796, y1: 0.64, x2: 0.8, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1851.morphTo({ mode: "scaled", x1: 0.8, y1: 0.646, x2: 0.793, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1852.morphTo({ mode: "scaled", x1: 0.793, y1: 0.646, x2: 0.789, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1853.morphTo({ mode: "scaled", x1: 0.789, y1: 0.653, x2: 0.785, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1854.morphTo({ mode: "scaled", x1: 0.785, y1: 0.646, x2: 0.778, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1855.morphTo({ mode: "scaled", x1: 0.778, y1: 0.646, x2: 0.774, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1856.morphTo({ mode: "scaled", x1: 0.774, y1: 0.653, x2: 0.778, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1857.morphTo({ mode: "scaled", x1: 0.778, y1: 0.659, x2: 0.77, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1858.morphTo({ mode: "scaled", x1: 0.77, y1: 0.659, x2: 0.767, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1859.morphTo({ mode: "scaled", x1: 0.767, y1: 0.666, x2: 0.763, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1860.morphTo({ mode: "scaled", x1: 0.763, y1: 0.659, x2: 0.756, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1861.morphTo({ mode: "scaled", x1: 0.756, y1: 0.659, x2: 0.759, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1862.morphTo({ mode: "scaled", x1: 0.759, y1: 0.653, x2: 0.756, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1863.morphTo({ mode: "scaled", x1: 0.756, y1: 0.646, x2: 0.748, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1864.morphTo({ mode: "scaled", x1: 0.748, y1: 0.646, x2: 0.744, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1865.morphTo({ mode: "scaled", x1: 0.744, y1: 0.653, x2: 0.741, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1866.morphTo({ mode: "scaled", x1: 0.741, y1: 0.646, x2: 0.733, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1867.morphTo({ mode: "scaled", x1: 0.733, y1: 0.646, x2: 0.73, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1868.morphTo({ mode: "scaled", x1: 0.73, y1: 0.653, x2: 0.733, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1869.morphTo({ mode: "scaled", x1: 0.733, y1: 0.659, x2: 0.726, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1870.morphTo({ mode: "scaled", x1: 0.726, y1: 0.659, x2: 0.722, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1871.morphTo({ mode: "scaled", x1: 0.722, y1: 0.666, x2: 0.726, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1872.morphTo({ mode: "scaled", x1: 0.726, y1: 0.672, x2: 0.733, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1873.morphTo({ mode: "scaled", x1: 0.733, y1: 0.672, x2: 0.73, y2: 0.678 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1874.morphTo({ mode: "scaled", x1: 0.73, y1: 0.678, x2: 0.733, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1875.morphTo({ mode: "scaled", x1: 0.733, y1: 0.685, x2: 0.726, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1876.morphTo({ mode: "scaled", x1: 0.726, y1: 0.685, x2: 0.722, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1877.morphTo({ mode: "scaled", x1: 0.722, y1: 0.691, x2: 0.719, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1878.morphTo({ mode: "scaled", x1: 0.719, y1: 0.685, x2: 0.711, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1879.morphTo({ mode: "scaled", x1: 0.711, y1: 0.685, x2: 0.707, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1880.morphTo({ mode: "scaled", x1: 0.707, y1: 0.691, x2: 0.711, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1881.morphTo({ mode: "scaled", x1: 0.711, y1: 0.698, x2: 0.704, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1882.morphTo({ mode: "scaled", x1: 0.704, y1: 0.698, x2: 0.7, y2: 0.704 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1883.morphTo({ mode: "scaled", x1: 0.7, y1: 0.704, x2: 0.696, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1884.morphTo({ mode: "scaled", x1: 0.696, y1: 0.698, x2: 0.689, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1885.morphTo({ mode: "scaled", x1: 0.689, y1: 0.698, x2: 0.693, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1886.morphTo({ mode: "scaled", x1: 0.693, y1: 0.691, x2: 0.689, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1887.morphTo({ mode: "scaled", x1: 0.689, y1: 0.685, x2: 0.681, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1888.morphTo({ mode: "scaled", x1: 0.681, y1: 0.685, x2: 0.678, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1889.morphTo({ mode: "scaled", x1: 0.678, y1: 0.691, x2: 0.674, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1890.morphTo({ mode: "scaled", x1: 0.674, y1: 0.685, x2: 0.667, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1891.morphTo({ mode: "scaled", x1: 0.667, y1: 0.685, x2: 0.67, y2: 0.678 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1892.morphTo({ mode: "scaled", x1: 0.67, y1: 0.678, x2: 0.667, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1893.morphTo({ mode: "scaled", x1: 0.667, y1: 0.672, x2: 0.674, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1894.morphTo({ mode: "scaled", x1: 0.674, y1: 0.672, x2: 0.678, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1895.morphTo({ mode: "scaled", x1: 0.678, y1: 0.666, x2: 0.674, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1896.morphTo({ mode: "scaled", x1: 0.674, y1: 0.659, x2: 0.667, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1897.morphTo({ mode: "scaled", x1: 0.667, y1: 0.659, x2: 0.67, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1898.morphTo({ mode: "scaled", x1: 0.67, y1: 0.653, x2: 0.667, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1899.morphTo({ mode: "scaled", x1: 0.667, y1: 0.646, x2: 0.659, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1900.morphTo({ mode: "scaled", x1: 0.659, y1: 0.646, x2: 0.656, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1901.morphTo({ mode: "scaled", x1: 0.656, y1: 0.653, x2: 0.652, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1902.morphTo({ mode: "scaled", x1: 0.652, y1: 0.646, x2: 0.644, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1903.morphTo({ mode: "scaled", x1: 0.644, y1: 0.646, x2: 0.641, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1904.morphTo({ mode: "scaled", x1: 0.641, y1: 0.653, x2: 0.644, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1905.morphTo({ mode: "scaled", x1: 0.644, y1: 0.659, x2: 0.637, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1906.morphTo({ mode: "scaled", x1: 0.637, y1: 0.659, x2: 0.633, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1907.morphTo({ mode: "scaled", x1: 0.633, y1: 0.666, x2: 0.63, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1908.morphTo({ mode: "scaled", x1: 0.63, y1: 0.659, x2: 0.622, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1909.morphTo({ mode: "scaled", x1: 0.622, y1: 0.659, x2: 0.626, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1910.morphTo({ mode: "scaled", x1: 0.626, y1: 0.653, x2: 0.622, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1911.morphTo({ mode: "scaled", x1: 0.622, y1: 0.646, x2: 0.615, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1912.morphTo({ mode: "scaled", x1: 0.615, y1: 0.646, x2: 0.611, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1913.morphTo({ mode: "scaled", x1: 0.611, y1: 0.653, x2: 0.607, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1914.morphTo({ mode: "scaled", x1: 0.607, y1: 0.646, x2: 0.6, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1915.morphTo({ mode: "scaled", x1: 0.6, y1: 0.646, x2: 0.596, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1916.morphTo({ mode: "scaled", x1: 0.596, y1: 0.653, x2: 0.6, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1917.morphTo({ mode: "scaled", x1: 0.6, y1: 0.659, x2: 0.593, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1918.morphTo({ mode: "scaled", x1: 0.593, y1: 0.659, x2: 0.589, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1919.morphTo({ mode: "scaled", x1: 0.589, y1: 0.666, x2: 0.593, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1920.morphTo({ mode: "scaled", x1: 0.593, y1: 0.672, x2: 0.6, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1921.morphTo({ mode: "scaled", x1: 0.6, y1: 0.672, x2: 0.596, y2: 0.678 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1922.morphTo({ mode: "scaled", x1: 0.596, y1: 0.678, x2: 0.6, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1923.morphTo({ mode: "scaled", x1: 0.6, y1: 0.685, x2: 0.593, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1924.morphTo({ mode: "scaled", x1: 0.593, y1: 0.685, x2: 0.589, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1925.morphTo({ mode: "scaled", x1: 0.589, y1: 0.691, x2: 0.585, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1926.morphTo({ mode: "scaled", x1: 0.585, y1: 0.685, x2: 0.578, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1927.morphTo({ mode: "scaled", x1: 0.578, y1: 0.685, x2: 0.574, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1928.morphTo({ mode: "scaled", x1: 0.574, y1: 0.691, x2: 0.578, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1929.morphTo({ mode: "scaled", x1: 0.578, y1: 0.698, x2: 0.57, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1930.morphTo({ mode: "scaled", x1: 0.57, y1: 0.698, x2: 0.567, y2: 0.704 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1931.morphTo({ mode: "scaled", x1: 0.567, y1: 0.704, x2: 0.57, y2: 0.711 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1932.morphTo({ mode: "scaled", x1: 0.57, y1: 0.711, x2: 0.578, y2: 0.711 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1933.morphTo({ mode: "scaled", x1: 0.578, y1: 0.711, x2: 0.574, y2: 0.717 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1934.morphTo({ mode: "scaled", x1: 0.574, y1: 0.717, x2: 0.578, y2: 0.723 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1935.morphTo({ mode: "scaled", x1: 0.578, y1: 0.723, x2: 0.585, y2: 0.723 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1936.morphTo({ mode: "scaled", x1: 0.585, y1: 0.723, x2: 0.589, y2: 0.717 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1937.morphTo({ mode: "scaled", x1: 0.589, y1: 0.717, x2: 0.593, y2: 0.723 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1938.morphTo({ mode: "scaled", x1: 0.593, y1: 0.723, x2: 0.6, y2: 0.723 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1939.morphTo({ mode: "scaled", x1: 0.6, y1: 0.723, x2: 0.596, y2: 0.73 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1940.morphTo({ mode: "scaled", x1: 0.596, y1: 0.73, x2: 0.6, y2: 0.736 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1941.morphTo({ mode: "scaled", x1: 0.6, y1: 0.736, x2: 0.593, y2: 0.736 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1942.morphTo({ mode: "scaled", x1: 0.593, y1: 0.736, x2: 0.589, y2: 0.743 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1943.morphTo({ mode: "scaled", x1: 0.589, y1: 0.743, x2: 0.593, y2: 0.749 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1944.morphTo({ mode: "scaled", x1: 0.593, y1: 0.749, x2: 0.6, y2: 0.749 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1945.morphTo({ mode: "scaled", x1: 0.6, y1: 0.749, x2: 0.596, y2: 0.755 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1946.morphTo({ mode: "scaled", x1: 0.596, y1: 0.755, x2: 0.6, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1947.morphTo({ mode: "scaled", x1: 0.6, y1: 0.762, x2: 0.593, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1948.morphTo({ mode: "scaled", x1: 0.593, y1: 0.762, x2: 0.589, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1949.morphTo({ mode: "scaled", x1: 0.589, y1: 0.768, x2: 0.585, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1950.morphTo({ mode: "scaled", x1: 0.585, y1: 0.762, x2: 0.578, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1951.morphTo({ mode: "scaled", x1: 0.578, y1: 0.762, x2: 0.574, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1952.morphTo({ mode: "scaled", x1: 0.574, y1: 0.768, x2: 0.578, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1953.morphTo({ mode: "scaled", x1: 0.578, y1: 0.775, x2: 0.57, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1954.morphTo({ mode: "scaled", x1: 0.57, y1: 0.775, x2: 0.567, y2: 0.781 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1955.morphTo({ mode: "scaled", x1: 0.567, y1: 0.781, x2: 0.563, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1956.morphTo({ mode: "scaled", x1: 0.563, y1: 0.775, x2: 0.556, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1957.morphTo({ mode: "scaled", x1: 0.556, y1: 0.775, x2: 0.559, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1958.morphTo({ mode: "scaled", x1: 0.559, y1: 0.768, x2: 0.556, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1959.morphTo({ mode: "scaled", x1: 0.556, y1: 0.762, x2: 0.548, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1960.morphTo({ mode: "scaled", x1: 0.548, y1: 0.762, x2: 0.544, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1961.morphTo({ mode: "scaled", x1: 0.544, y1: 0.768, x2: 0.541, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1962.morphTo({ mode: "scaled", x1: 0.541, y1: 0.762, x2: 0.533, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1963.morphTo({ mode: "scaled", x1: 0.533, y1: 0.762, x2: 0.53, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1964.morphTo({ mode: "scaled", x1: 0.53, y1: 0.768, x2: 0.533, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1965.morphTo({ mode: "scaled", x1: 0.533, y1: 0.775, x2: 0.526, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1966.morphTo({ mode: "scaled", x1: 0.526, y1: 0.775, x2: 0.522, y2: 0.781 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1967.morphTo({ mode: "scaled", x1: 0.522, y1: 0.781, x2: 0.526, y2: 0.788 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1968.morphTo({ mode: "scaled", x1: 0.526, y1: 0.788, x2: 0.533, y2: 0.788 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1969.morphTo({ mode: "scaled", x1: 0.533, y1: 0.788, x2: 0.53, y2: 0.794 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1970.morphTo({ mode: "scaled", x1: 0.53, y1: 0.794, x2: 0.533, y2: 0.8 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1971.morphTo({ mode: "scaled", x1: 0.533, y1: 0.8, x2: 0.526, y2: 0.8 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1972.morphTo({ mode: "scaled", x1: 0.526, y1: 0.8, x2: 0.522, y2: 0.807 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1973.morphTo({ mode: "scaled", x1: 0.522, y1: 0.807, x2: 0.519, y2: 0.8 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1974.morphTo({ mode: "scaled", x1: 0.519, y1: 0.8, x2: 0.511, y2: 0.8 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1975.morphTo({ mode: "scaled", x1: 0.511, y1: 0.8, x2: 0.507, y2: 0.807 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1976.morphTo({ mode: "scaled", x1: 0.507, y1: 0.807, x2: 0.511, y2: 0.813 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1977.morphTo({ mode: "scaled", x1: 0.511, y1: 0.813, x2: 0.504, y2: 0.813 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1978.morphTo({ mode: "scaled", x1: 0.504, y1: 0.813, x2: 0.5, y2: 0.82 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1979.morphTo({ mode: "scaled", x1: 0.5, y1: 0.82, x2: 0.496, y2: 0.813 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1980.morphTo({ mode: "scaled", x1: 0.496, y1: 0.813, x2: 0.489, y2: 0.813 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1981.morphTo({ mode: "scaled", x1: 0.489, y1: 0.813, x2: 0.493, y2: 0.807 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1982.morphTo({ mode: "scaled", x1: 0.493, y1: 0.807, x2: 0.489, y2: 0.8 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1983.morphTo({ mode: "scaled", x1: 0.489, y1: 0.8, x2: 0.481, y2: 0.8 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1984.morphTo({ mode: "scaled", x1: 0.481, y1: 0.8, x2: 0.478, y2: 0.807 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1985.morphTo({ mode: "scaled", x1: 0.478, y1: 0.807, x2: 0.474, y2: 0.8 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1986.morphTo({ mode: "scaled", x1: 0.474, y1: 0.8, x2: 0.467, y2: 0.8 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1987.morphTo({ mode: "scaled", x1: 0.467, y1: 0.8, x2: 0.47, y2: 0.794 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1988.morphTo({ mode: "scaled", x1: 0.47, y1: 0.794, x2: 0.467, y2: 0.788 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1989.morphTo({ mode: "scaled", x1: 0.467, y1: 0.788, x2: 0.474, y2: 0.788 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1990.morphTo({ mode: "scaled", x1: 0.474, y1: 0.788, x2: 0.478, y2: 0.781 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1991.morphTo({ mode: "scaled", x1: 0.478, y1: 0.781, x2: 0.474, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1992.morphTo({ mode: "scaled", x1: 0.474, y1: 0.775, x2: 0.467, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1993.morphTo({ mode: "scaled", x1: 0.467, y1: 0.775, x2: 0.47, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1994.morphTo({ mode: "scaled", x1: 0.47, y1: 0.768, x2: 0.467, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1995.morphTo({ mode: "scaled", x1: 0.467, y1: 0.762, x2: 0.459, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1996.morphTo({ mode: "scaled", x1: 0.459, y1: 0.762, x2: 0.456, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1997.morphTo({ mode: "scaled", x1: 0.456, y1: 0.768, x2: 0.452, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1998.morphTo({ mode: "scaled", x1: 0.452, y1: 0.762, x2: 0.444, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln1999.morphTo({ mode: "scaled", x1: 0.444, y1: 0.762, x2: 0.441, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2000.morphTo({ mode: "scaled", x1: 0.441, y1: 0.768, x2: 0.444, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2001.morphTo({ mode: "scaled", x1: 0.444, y1: 0.775, x2: 0.437, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2002.morphTo({ mode: "scaled", x1: 0.437, y1: 0.775, x2: 0.433, y2: 0.781 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2003.morphTo({ mode: "scaled", x1: 0.433, y1: 0.781, x2: 0.43, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2004.morphTo({ mode: "scaled", x1: 0.43, y1: 0.775, x2: 0.422, y2: 0.775 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2005.morphTo({ mode: "scaled", x1: 0.422, y1: 0.775, x2: 0.426, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2006.morphTo({ mode: "scaled", x1: 0.426, y1: 0.768, x2: 0.422, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2007.morphTo({ mode: "scaled", x1: 0.422, y1: 0.762, x2: 0.415, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2008.morphTo({ mode: "scaled", x1: 0.415, y1: 0.762, x2: 0.411, y2: 0.768 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2009.morphTo({ mode: "scaled", x1: 0.411, y1: 0.768, x2: 0.407, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2010.morphTo({ mode: "scaled", x1: 0.407, y1: 0.762, x2: 0.4, y2: 0.762 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2011.morphTo({ mode: "scaled", x1: 0.4, y1: 0.762, x2: 0.404, y2: 0.755 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2012.morphTo({ mode: "scaled", x1: 0.404, y1: 0.755, x2: 0.4, y2: 0.749 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2013.morphTo({ mode: "scaled", x1: 0.4, y1: 0.749, x2: 0.407, y2: 0.749 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2014.morphTo({ mode: "scaled", x1: 0.407, y1: 0.749, x2: 0.411, y2: 0.743 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2015.morphTo({ mode: "scaled", x1: 0.411, y1: 0.743, x2: 0.407, y2: 0.736 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2016.morphTo({ mode: "scaled", x1: 0.407, y1: 0.736, x2: 0.4, y2: 0.736 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2017.morphTo({ mode: "scaled", x1: 0.4, y1: 0.736, x2: 0.404, y2: 0.73 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2018.morphTo({ mode: "scaled", x1: 0.404, y1: 0.73, x2: 0.4, y2: 0.723 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2019.morphTo({ mode: "scaled", x1: 0.4, y1: 0.723, x2: 0.407, y2: 0.723 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2020.morphTo({ mode: "scaled", x1: 0.407, y1: 0.723, x2: 0.411, y2: 0.717 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2021.morphTo({ mode: "scaled", x1: 0.411, y1: 0.717, x2: 0.415, y2: 0.723 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2022.morphTo({ mode: "scaled", x1: 0.415, y1: 0.723, x2: 0.422, y2: 0.723 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2023.morphTo({ mode: "scaled", x1: 0.422, y1: 0.723, x2: 0.426, y2: 0.717 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2024.morphTo({ mode: "scaled", x1: 0.426, y1: 0.717, x2: 0.422, y2: 0.711 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2025.morphTo({ mode: "scaled", x1: 0.422, y1: 0.711, x2: 0.43, y2: 0.711 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2026.morphTo({ mode: "scaled", x1: 0.43, y1: 0.711, x2: 0.433, y2: 0.704 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2027.morphTo({ mode: "scaled", x1: 0.433, y1: 0.704, x2: 0.43, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2028.morphTo({ mode: "scaled", x1: 0.43, y1: 0.698, x2: 0.422, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2029.morphTo({ mode: "scaled", x1: 0.422, y1: 0.698, x2: 0.426, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2030.morphTo({ mode: "scaled", x1: 0.426, y1: 0.691, x2: 0.422, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2031.morphTo({ mode: "scaled", x1: 0.422, y1: 0.685, x2: 0.415, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2032.morphTo({ mode: "scaled", x1: 0.415, y1: 0.685, x2: 0.411, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2033.morphTo({ mode: "scaled", x1: 0.411, y1: 0.691, x2: 0.407, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2034.morphTo({ mode: "scaled", x1: 0.407, y1: 0.685, x2: 0.4, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2035.morphTo({ mode: "scaled", x1: 0.4, y1: 0.685, x2: 0.404, y2: 0.678 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2036.morphTo({ mode: "scaled", x1: 0.404, y1: 0.678, x2: 0.4, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2037.morphTo({ mode: "scaled", x1: 0.4, y1: 0.672, x2: 0.407, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2038.morphTo({ mode: "scaled", x1: 0.407, y1: 0.672, x2: 0.411, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2039.morphTo({ mode: "scaled", x1: 0.411, y1: 0.666, x2: 0.407, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2040.morphTo({ mode: "scaled", x1: 0.407, y1: 0.659, x2: 0.4, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2041.morphTo({ mode: "scaled", x1: 0.4, y1: 0.659, x2: 0.404, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2042.morphTo({ mode: "scaled", x1: 0.404, y1: 0.653, x2: 0.4, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2043.morphTo({ mode: "scaled", x1: 0.4, y1: 0.646, x2: 0.393, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2044.morphTo({ mode: "scaled", x1: 0.393, y1: 0.646, x2: 0.389, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2045.morphTo({ mode: "scaled", x1: 0.389, y1: 0.653, x2: 0.385, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2046.morphTo({ mode: "scaled", x1: 0.385, y1: 0.646, x2: 0.378, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2047.morphTo({ mode: "scaled", x1: 0.378, y1: 0.646, x2: 0.374, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2048.morphTo({ mode: "scaled", x1: 0.374, y1: 0.653, x2: 0.378, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2049.morphTo({ mode: "scaled", x1: 0.378, y1: 0.659, x2: 0.37, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2050.morphTo({ mode: "scaled", x1: 0.37, y1: 0.659, x2: 0.367, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2051.morphTo({ mode: "scaled", x1: 0.367, y1: 0.666, x2: 0.363, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2052.morphTo({ mode: "scaled", x1: 0.363, y1: 0.659, x2: 0.356, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2053.morphTo({ mode: "scaled", x1: 0.356, y1: 0.659, x2: 0.359, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2054.morphTo({ mode: "scaled", x1: 0.359, y1: 0.653, x2: 0.356, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2055.morphTo({ mode: "scaled", x1: 0.356, y1: 0.646, x2: 0.348, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2056.morphTo({ mode: "scaled", x1: 0.348, y1: 0.646, x2: 0.344, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2057.morphTo({ mode: "scaled", x1: 0.344, y1: 0.653, x2: 0.341, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2058.morphTo({ mode: "scaled", x1: 0.341, y1: 0.646, x2: 0.333, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2059.morphTo({ mode: "scaled", x1: 0.333, y1: 0.646, x2: 0.33, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2060.morphTo({ mode: "scaled", x1: 0.33, y1: 0.653, x2: 0.333, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2061.morphTo({ mode: "scaled", x1: 0.333, y1: 0.659, x2: 0.326, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2062.morphTo({ mode: "scaled", x1: 0.326, y1: 0.659, x2: 0.322, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2063.morphTo({ mode: "scaled", x1: 0.322, y1: 0.666, x2: 0.326, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2064.morphTo({ mode: "scaled", x1: 0.326, y1: 0.672, x2: 0.333, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2065.morphTo({ mode: "scaled", x1: 0.333, y1: 0.672, x2: 0.33, y2: 0.678 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2066.morphTo({ mode: "scaled", x1: 0.33, y1: 0.678, x2: 0.333, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2067.morphTo({ mode: "scaled", x1: 0.333, y1: 0.685, x2: 0.326, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2068.morphTo({ mode: "scaled", x1: 0.326, y1: 0.685, x2: 0.322, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2069.morphTo({ mode: "scaled", x1: 0.322, y1: 0.691, x2: 0.319, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2070.morphTo({ mode: "scaled", x1: 0.319, y1: 0.685, x2: 0.311, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2071.morphTo({ mode: "scaled", x1: 0.311, y1: 0.685, x2: 0.307, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2072.morphTo({ mode: "scaled", x1: 0.307, y1: 0.691, x2: 0.311, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2073.morphTo({ mode: "scaled", x1: 0.311, y1: 0.698, x2: 0.304, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2074.morphTo({ mode: "scaled", x1: 0.304, y1: 0.698, x2: 0.3, y2: 0.704 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2075.morphTo({ mode: "scaled", x1: 0.3, y1: 0.704, x2: 0.296, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2076.morphTo({ mode: "scaled", x1: 0.296, y1: 0.698, x2: 0.289, y2: 0.698 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2077.morphTo({ mode: "scaled", x1: 0.289, y1: 0.698, x2: 0.293, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2078.morphTo({ mode: "scaled", x1: 0.293, y1: 0.691, x2: 0.289, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2079.morphTo({ mode: "scaled", x1: 0.289, y1: 0.685, x2: 0.281, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2080.morphTo({ mode: "scaled", x1: 0.281, y1: 0.685, x2: 0.278, y2: 0.691 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2081.morphTo({ mode: "scaled", x1: 0.278, y1: 0.691, x2: 0.274, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2082.morphTo({ mode: "scaled", x1: 0.274, y1: 0.685, x2: 0.267, y2: 0.685 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2083.morphTo({ mode: "scaled", x1: 0.267, y1: 0.685, x2: 0.27, y2: 0.678 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2084.morphTo({ mode: "scaled", x1: 0.27, y1: 0.678, x2: 0.267, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2085.morphTo({ mode: "scaled", x1: 0.267, y1: 0.672, x2: 0.274, y2: 0.672 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2086.morphTo({ mode: "scaled", x1: 0.274, y1: 0.672, x2: 0.278, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2087.morphTo({ mode: "scaled", x1: 0.278, y1: 0.666, x2: 0.274, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2088.morphTo({ mode: "scaled", x1: 0.274, y1: 0.659, x2: 0.267, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2089.morphTo({ mode: "scaled", x1: 0.267, y1: 0.659, x2: 0.27, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2090.morphTo({ mode: "scaled", x1: 0.27, y1: 0.653, x2: 0.267, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2091.morphTo({ mode: "scaled", x1: 0.267, y1: 0.646, x2: 0.259, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2092.morphTo({ mode: "scaled", x1: 0.259, y1: 0.646, x2: 0.256, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2093.morphTo({ mode: "scaled", x1: 0.256, y1: 0.653, x2: 0.252, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2094.morphTo({ mode: "scaled", x1: 0.252, y1: 0.646, x2: 0.244, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2095.morphTo({ mode: "scaled", x1: 0.244, y1: 0.646, x2: 0.241, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2096.morphTo({ mode: "scaled", x1: 0.241, y1: 0.653, x2: 0.244, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2097.morphTo({ mode: "scaled", x1: 0.244, y1: 0.659, x2: 0.237, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2098.morphTo({ mode: "scaled", x1: 0.237, y1: 0.659, x2: 0.233, y2: 0.666 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2099.morphTo({ mode: "scaled", x1: 0.233, y1: 0.666, x2: 0.23, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2100.morphTo({ mode: "scaled", x1: 0.23, y1: 0.659, x2: 0.222, y2: 0.659 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2101.morphTo({ mode: "scaled", x1: 0.222, y1: 0.659, x2: 0.226, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2102.morphTo({ mode: "scaled", x1: 0.226, y1: 0.653, x2: 0.222, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2103.morphTo({ mode: "scaled", x1: 0.222, y1: 0.646, x2: 0.215, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2104.morphTo({ mode: "scaled", x1: 0.215, y1: 0.646, x2: 0.211, y2: 0.653 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2105.morphTo({ mode: "scaled", x1: 0.211, y1: 0.653, x2: 0.207, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2106.morphTo({ mode: "scaled", x1: 0.207, y1: 0.646, x2: 0.2, y2: 0.646 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2107.morphTo({ mode: "scaled", x1: 0.2, y1: 0.646, x2: 0.204, y2: 0.64 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2108.morphTo({ mode: "scaled", x1: 0.204, y1: 0.64, x2: 0.2, y2: 0.634 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2109.morphTo({ mode: "scaled", x1: 0.2, y1: 0.634, x2: 0.207, y2: 0.634 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2110.morphTo({ mode: "scaled", x1: 0.207, y1: 0.634, x2: 0.211, y2: 0.627 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2111.morphTo({ mode: "scaled", x1: 0.211, y1: 0.627, x2: 0.207, y2: 0.621 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2112.morphTo({ mode: "scaled", x1: 0.207, y1: 0.621, x2: 0.2, y2: 0.621 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2113.morphTo({ mode: "scaled", x1: 0.2, y1: 0.621, x2: 0.204, y2: 0.614 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2114.morphTo({ mode: "scaled", x1: 0.204, y1: 0.614, x2: 0.2, y2: 0.608 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2115.morphTo({ mode: "scaled", x1: 0.2, y1: 0.608, x2: 0.207, y2: 0.608 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2116.morphTo({ mode: "scaled", x1: 0.207, y1: 0.608, x2: 0.211, y2: 0.602 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2117.morphTo({ mode: "scaled", x1: 0.211, y1: 0.602, x2: 0.215, y2: 0.608 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2118.morphTo({ mode: "scaled", x1: 0.215, y1: 0.608, x2: 0.222, y2: 0.608 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2119.morphTo({ mode: "scaled", x1: 0.222, y1: 0.608, x2: 0.226, y2: 0.602 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2120.morphTo({ mode: "scaled", x1: 0.226, y1: 0.602, x2: 0.222, y2: 0.595 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2121.morphTo({ mode: "scaled", x1: 0.222, y1: 0.595, x2: 0.23, y2: 0.595 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2122.morphTo({ mode: "scaled", x1: 0.23, y1: 0.595, x2: 0.233, y2: 0.589 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2123.morphTo({ mode: "scaled", x1: 0.233, y1: 0.589, x2: 0.23, y2: 0.582 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2124.morphTo({ mode: "scaled", x1: 0.23, y1: 0.582, x2: 0.222, y2: 0.582 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2125.morphTo({ mode: "scaled", x1: 0.222, y1: 0.582, x2: 0.226, y2: 0.576 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2126.morphTo({ mode: "scaled", x1: 0.226, y1: 0.576, x2: 0.222, y2: 0.569 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2127.morphTo({ mode: "scaled", x1: 0.222, y1: 0.569, x2: 0.215, y2: 0.569 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2128.morphTo({ mode: "scaled", x1: 0.215, y1: 0.569, x2: 0.211, y2: 0.576 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2129.morphTo({ mode: "scaled", x1: 0.211, y1: 0.576, x2: 0.207, y2: 0.569 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2130.morphTo({ mode: "scaled", x1: 0.207, y1: 0.569, x2: 0.2, y2: 0.569 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2131.morphTo({ mode: "scaled", x1: 0.2, y1: 0.569, x2: 0.204, y2: 0.563 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2132.morphTo({ mode: "scaled", x1: 0.204, y1: 0.563, x2: 0.2, y2: 0.557 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2133.morphTo({ mode: "scaled", x1: 0.2, y1: 0.557, x2: 0.207, y2: 0.557 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2134.morphTo({ mode: "scaled", x1: 0.207, y1: 0.557, x2: 0.211, y2: 0.55 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2135.morphTo({ mode: "scaled", x1: 0.211, y1: 0.55, x2: 0.207, y2: 0.544 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2136.morphTo({ mode: "scaled", x1: 0.207, y1: 0.544, x2: 0.2, y2: 0.544 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2137.morphTo({ mode: "scaled", x1: 0.2, y1: 0.544, x2: 0.204, y2: 0.537 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2138.morphTo({ mode: "scaled", x1: 0.204, y1: 0.537, x2: 0.2, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2139.morphTo({ mode: "scaled", x1: 0.2, y1: 0.531, x2: 0.207, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2140.morphTo({ mode: "scaled", x1: 0.207, y1: 0.531, x2: 0.211, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2141.morphTo({ mode: "scaled", x1: 0.211, y1: 0.525, x2: 0.215, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2142.morphTo({ mode: "scaled", x1: 0.215, y1: 0.531, x2: 0.222, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2143.morphTo({ mode: "scaled", x1: 0.222, y1: 0.531, x2: 0.226, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2144.morphTo({ mode: "scaled", x1: 0.226, y1: 0.525, x2: 0.222, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2145.morphTo({ mode: "scaled", x1: 0.222, y1: 0.518, x2: 0.23, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2146.morphTo({ mode: "scaled", x1: 0.23, y1: 0.518, x2: 0.233, y2: 0.512 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2147.morphTo({ mode: "scaled", x1: 0.233, y1: 0.512, x2: 0.237, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2148.morphTo({ mode: "scaled", x1: 0.237, y1: 0.518, x2: 0.244, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2149.morphTo({ mode: "scaled", x1: 0.244, y1: 0.518, x2: 0.241, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2150.morphTo({ mode: "scaled", x1: 0.241, y1: 0.525, x2: 0.244, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2151.morphTo({ mode: "scaled", x1: 0.244, y1: 0.531, x2: 0.252, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2152.morphTo({ mode: "scaled", x1: 0.252, y1: 0.531, x2: 0.256, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2153.morphTo({ mode: "scaled", x1: 0.256, y1: 0.525, x2: 0.259, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2154.morphTo({ mode: "scaled", x1: 0.259, y1: 0.531, x2: 0.267, y2: 0.531 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2155.morphTo({ mode: "scaled", x1: 0.267, y1: 0.531, x2: 0.27, y2: 0.525 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2156.morphTo({ mode: "scaled", x1: 0.27, y1: 0.525, x2: 0.267, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2157.morphTo({ mode: "scaled", x1: 0.267, y1: 0.518, x2: 0.274, y2: 0.518 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2158.morphTo({ mode: "scaled", x1: 0.274, y1: 0.518, x2: 0.278, y2: 0.512 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2159.morphTo({ mode: "scaled", x1: 0.278, y1: 0.512, x2: 0.274, y2: 0.505 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2160.morphTo({ mode: "scaled", x1: 0.274, y1: 0.505, x2: 0.267, y2: 0.505 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2161.morphTo({ mode: "scaled", x1: 0.267, y1: 0.505, x2: 0.27, y2: 0.499 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2162.morphTo({ mode: "scaled", x1: 0.27, y1: 0.499, x2: 0.267, y2: 0.492 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2163.morphTo({ mode: "scaled", x1: 0.267, y1: 0.492, x2: 0.274, y2: 0.492 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2164.morphTo({ mode: "scaled", x1: 0.274, y1: 0.492, x2: 0.278, y2: 0.486 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2165.morphTo({ mode: "scaled", x1: 0.278, y1: 0.486, x2: 0.281, y2: 0.492 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2166.morphTo({ mode: "scaled", x1: 0.281, y1: 0.492, x2: 0.289, y2: 0.492 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2167.morphTo({ mode: "scaled", x1: 0.289, y1: 0.492, x2: 0.293, y2: 0.486 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2168.morphTo({ mode: "scaled", x1: 0.293, y1: 0.486, x2: 0.289, y2: 0.48 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2169.morphTo({ mode: "scaled", x1: 0.289, y1: 0.48, x2: 0.296, y2: 0.48 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2170.morphTo({ mode: "scaled", x1: 0.296, y1: 0.48, x2: 0.3, y2: 0.473 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2171.morphTo({ mode: "scaled", x1: 0.3, y1: 0.473, x2: 0.296, y2: 0.467 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2172.morphTo({ mode: "scaled", x1: 0.296, y1: 0.467, x2: 0.289, y2: 0.467 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2173.morphTo({ mode: "scaled", x1: 0.289, y1: 0.467, x2: 0.293, y2: 0.46 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2174.morphTo({ mode: "scaled", x1: 0.293, y1: 0.46, x2: 0.289, y2: 0.454 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2175.morphTo({ mode: "scaled", x1: 0.289, y1: 0.454, x2: 0.281, y2: 0.454 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2176.morphTo({ mode: "scaled", x1: 0.281, y1: 0.454, x2: 0.278, y2: 0.46 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2177.morphTo({ mode: "scaled", x1: 0.278, y1: 0.46, x2: 0.274, y2: 0.454 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2178.morphTo({ mode: "scaled", x1: 0.274, y1: 0.454, x2: 0.267, y2: 0.454 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2179.morphTo({ mode: "scaled", x1: 0.267, y1: 0.454, x2: 0.27, y2: 0.448 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2180.morphTo({ mode: "scaled", x1: 0.27, y1: 0.448, x2: 0.267, y2: 0.441 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2181.morphTo({ mode: "scaled", x1: 0.267, y1: 0.441, x2: 0.274, y2: 0.441 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2182.morphTo({ mode: "scaled", x1: 0.274, y1: 0.441, x2: 0.278, y2: 0.435 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2183.morphTo({ mode: "scaled", x1: 0.278, y1: 0.435, x2: 0.274, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2184.morphTo({ mode: "scaled", x1: 0.274, y1: 0.428, x2: 0.267, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2185.morphTo({ mode: "scaled", x1: 0.267, y1: 0.428, x2: 0.27, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2186.morphTo({ mode: "scaled", x1: 0.27, y1: 0.422, x2: 0.267, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2187.morphTo({ mode: "scaled", x1: 0.267, y1: 0.415, x2: 0.259, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2188.morphTo({ mode: "scaled", x1: 0.259, y1: 0.415, x2: 0.256, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2189.morphTo({ mode: "scaled", x1: 0.256, y1: 0.422, x2: 0.252, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2190.morphTo({ mode: "scaled", x1: 0.252, y1: 0.415, x2: 0.244, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2191.morphTo({ mode: "scaled", x1: 0.244, y1: 0.415, x2: 0.241, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2192.morphTo({ mode: "scaled", x1: 0.241, y1: 0.422, x2: 0.244, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2193.morphTo({ mode: "scaled", x1: 0.244, y1: 0.428, x2: 0.237, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2194.morphTo({ mode: "scaled", x1: 0.237, y1: 0.428, x2: 0.233, y2: 0.435 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2195.morphTo({ mode: "scaled", x1: 0.233, y1: 0.435, x2: 0.23, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2196.morphTo({ mode: "scaled", x1: 0.23, y1: 0.428, x2: 0.222, y2: 0.428 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2197.morphTo({ mode: "scaled", x1: 0.222, y1: 0.428, x2: 0.226, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2198.morphTo({ mode: "scaled", x1: 0.226, y1: 0.422, x2: 0.222, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2199.morphTo({ mode: "scaled", x1: 0.222, y1: 0.415, x2: 0.215, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2200.morphTo({ mode: "scaled", x1: 0.215, y1: 0.415, x2: 0.211, y2: 0.422 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2201.morphTo({ mode: "scaled", x1: 0.211, y1: 0.422, x2: 0.207, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2202.morphTo({ mode: "scaled", x1: 0.207, y1: 0.415, x2: 0.2, y2: 0.415 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2203.morphTo({ mode: "scaled", x1: 0.2, y1: 0.415, x2: 0.204, y2: 0.409 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2204.morphTo({ mode: "scaled", x1: 0.204, y1: 0.409, x2: 0.2, y2: 0.403 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2205.morphTo({ mode: "scaled", x1: 0.2, y1: 0.403, x2: 0.207, y2: 0.403 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2206.morphTo({ mode: "scaled", x1: 0.207, y1: 0.403, x2: 0.211, y2: 0.396 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2207.morphTo({ mode: "scaled", x1: 0.211, y1: 0.396, x2: 0.207, y2: 0.39 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2208.morphTo({ mode: "scaled", x1: 0.207, y1: 0.39, x2: 0.2, y2: 0.39 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2209.morphTo({ mode: "scaled", x1: 0.2, y1: 0.39, x2: 0.204, y2: 0.383 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2210.morphTo({ mode: "scaled", x1: 0.204, y1: 0.383, x2: 0.2, y2: 0.377 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2211.morphTo({ mode: "scaled", x1: 0.2, y1: 0.377, x2: 0.207, y2: 0.377 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2212.morphTo({ mode: "scaled", x1: 0.207, y1: 0.377, x2: 0.211, y2: 0.371 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2213.morphTo({ mode: "scaled", x1: 0.211, y1: 0.371, x2: 0.215, y2: 0.377 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2214.morphTo({ mode: "scaled", x1: 0.215, y1: 0.377, x2: 0.222, y2: 0.377 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2215.morphTo({ mode: "scaled", x1: 0.222, y1: 0.377, x2: 0.226, y2: 0.371 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2216.morphTo({ mode: "scaled", x1: 0.226, y1: 0.371, x2: 0.222, y2: 0.364 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2217.morphTo({ mode: "scaled", x1: 0.222, y1: 0.364, x2: 0.23, y2: 0.364 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2218.morphTo({ mode: "scaled", x1: 0.23, y1: 0.364, x2: 0.233, y2: 0.358 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2219.morphTo({ mode: "scaled", x1: 0.233, y1: 0.358, x2: 0.23, y2: 0.351 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2220.morphTo({ mode: "scaled", x1: 0.23, y1: 0.351, x2: 0.222, y2: 0.351 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2221.morphTo({ mode: "scaled", x1: 0.222, y1: 0.351, x2: 0.226, y2: 0.345 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2222.morphTo({ mode: "scaled", x1: 0.226, y1: 0.345, x2: 0.222, y2: 0.338 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2223.morphTo({ mode: "scaled", x1: 0.222, y1: 0.338, x2: 0.215, y2: 0.338 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2224.morphTo({ mode: "scaled", x1: 0.215, y1: 0.338, x2: 0.211, y2: 0.345 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2225.morphTo({ mode: "scaled", x1: 0.211, y1: 0.345, x2: 0.207, y2: 0.338 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2226.morphTo({ mode: "scaled", x1: 0.207, y1: 0.338, x2: 0.2, y2: 0.338 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2227.morphTo({ mode: "scaled", x1: 0.2, y1: 0.338, x2: 0.204, y2: 0.332 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2228.morphTo({ mode: "scaled", x1: 0.204, y1: 0.332, x2: 0.2, y2: 0.326 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2229.morphTo({ mode: "scaled", x1: 0.2, y1: 0.326, x2: 0.207, y2: 0.326 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2230.morphTo({ mode: "scaled", x1: 0.207, y1: 0.326, x2: 0.211, y2: 0.319 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2231.morphTo({ mode: "scaled", x1: 0.211, y1: 0.319, x2: 0.207, y2: 0.313 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2232.morphTo({ mode: "scaled", x1: 0.207, y1: 0.313, x2: 0.2, y2: 0.313 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2233.morphTo({ mode: "scaled", x1: 0.2, y1: 0.313, x2: 0.204, y2: 0.306 }, { duration: 0.000, easing: ease.smoothInOut }),
  _ln2234.morphTo({ mode: "scaled", x1: 0.204, y1: 0.306, x2: 0.2, y2: 0.3 }, { duration: 0.000, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
overlay.setSubtitle({
  "en": "According to this definition, \nthe snowflake is a fractal.",
  "cs": "Podle definice tedy je\nsněhová vločka fraktál",
  "de": "Gemäß dieser Definition \nist die Schneeflockenkurve ein Fraktal.",
  "es": "De acuerdo con esta definición,\nse concluye que nuestro copo de nieve \nes un fractal.",
  "fr": "D'après la définition que nous avons\ndonnée, le flocon de neige est une \nfractale.",
  "hu": "Definíciónk szerint tehát\na hópehely-görbe fraktál.",
  "it": "In accordo con questa definizione,\nil fiocco di neve è un frattale.",
  "pt": "De acordo com essa definição, \no floco de neve é um fractal.",
  "ro": "Considerand aceasta definitie,\nfulgul de zapada este un fractal.",
  "ru": "Согласно этому определению,\nснежинка является фракталом.",
  "ar": "وفقاً لهذا التعريف،\nفإن ندفة الثلج هي فركتل.",
  "bn": "এই সংজ্ঞা অনুযায়ী,\nতুষারকণা একটি ফ্র্যাক্টাল।",
  "he": "לפי הגדרה זו,\nפתית השלג הוא פרקטל.",
  "hi": "इस परिभाषा के अनुसार,\nस्नोफ़्लेक एक फ्रैक्टल है।",
  "hy": "Այս սահմանման համաձայն՝\nփաթիլը ֆրակտալ է։",
  "id": "Menurut definisi ini, kepingan salju\nadalah sebuah fraktal.",
  "is": "Samkvæmt þessari skilgreiningu\ner snjókornið fraktall.",
  "ja": "この定義によれば、\n雪片曲線はフラクタルです。",
  "ko": "이 정의에 따르면\n눈송이는 프랙탈입니다.",
  "nl": "Volgens deze definitie is de\nsneeuwvlok dus een fractal.",
  "pl": "Zgodnie z tą definicją\npłatek śniegu jest fraktalem.",
  "sk": "Podľa tejto definície je teda\nsnehová vločka fraktál.",
  "sr": "По овој дефиницији,\nпахуљица је фрактал.",
  "sv": "Enligt denna definition är\nsnöflingan en fraktal.",
  "tr": "Bu tanıma göre kar tanesi bir\nfraktaldır.",
  "uk": "Згідно з цим визначенням,\nсніжинка є фракталом.",
  "vi": "Theo định nghĩa này,\nbông tuyết là một phân hình.",
  "zh": "根据这个定义，\n雪花就是一个分形。",
  "zh-TW": "根據這個定義，\n雪花曲線就是一個碎形。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.clearScreen();
await sleep(1.000);
overlay.setSubtitle({
  "en": "This definition, however, is not\nperfect since it excludes lots of\nshapes which are fractals.",
  "cs": "Tato definice neni perfektní,\nprotože vylučuje některé tvary,\nkteré lze považovat za fraktály.",
  "de": "Diese Definition ist jedoch nicht\nperfekt, da sie eine Menge Formen\nausschließt, die auch Fraktale sind.",
  "es": "Esta definición, sin embargo, no es\nperfecta ya que excluye muchas figuras\nque son fractales.",
  "fr": "Cette définition, cependant, est\nimparfaite car elle exclut quantité de\nformes qui peuvent cependant être\nconsidérés comme des fractales.",
  "hu": "Sajnos, definíciónk nem tökéletes,\nmert nem illik számos más alakzatra,\namelyeket különben fraktálnak\nszokás nevezni.",
  "it": "Questa definizione comunque\nnon è perfetta, dato che esclude un\ngran numero di forme che sono frattali.",
  "pt": "Essa definição, contudo, não é\nperfeita pois ela exclui muitas\nformas que são fractais.",
  "ro": "Dar totusi, aceasta definitie nu\neste perfecta deoarece exclude multe\nforme care sunt de fapt fractali.",
  "ru": "Это определение, однако, не является\nидеальным, поскольку оно исключает\nмножество форм, являющихся фракталами.",
  "ar": "إلا أن هذا التعريف ليس مثالياً\nلأنه يستبعد الكثير من الأشكال\nالتي تُعدّ فركتلات.",
  "bn": "তবে এই সংজ্ঞাটি নিখুঁত নয়,\nকারণ এটি অনেক ফ্র্যাক্টাল আকারকে\nবাদ দিয়ে দেয়।",
  "he": "הגדרה זו, עם זאת, אינה\nמושלמת משום שהיא מוציאה מהכלל\nצורות רבות שהן פרקטלים.",
  "hi": "हालाँकि यह परिभाषा पूर्ण नहीं है\nक्योंकि यह कई ऐसी आकृतियों को बाहर\nकरती है जो फ्रैक्टल हैं।",
  "hy": "Սակայն այս սահմանումը կատարյալ չէ,\nքանի որ դուրս է թողնում բազմաթիվ\nֆրակտալ պատկերներ։",
  "id": "Namun definisi ini belum sempurna\nkarena mengecualikan banyak bentuk yang\nsebenarnya fraktal.",
  "is": "Þessi skilgreining er þó ekki\nfullkomin því hún útilokar fjölda\nforma sem eru fraktalar.",
  "ja": "ただしこの定義は完璧ではなく、\n多くのフラクタル図形を\n除外してしまいます。",
  "ko": "다만 이 정의는 완벽하지 않아서\n수많은 프랙탈 도형을\n제외하고 맙니다.",
  "nl": "Deze definitie is echter niet perfect,\nomdat zij veel vormen uitsluit die wél\nfractals zijn.",
  "pl": "Ta definicja nie jest jednak idealna,\nponieważ wyklucza wiele kształtów,\nktóre są fraktalami.",
  "sk": "Táto definícia však nie je dokonalá,\nkeďže vylučuje veľa útvarov,\nktoré fraktálmi sú.",
  "sr": "Ова дефиниција ипак није савршена,\nјер искључује многе облике који\nјесу фрактали.",
  "sv": "Denna definition är dock inte\nperfekt, eftersom den utesluter\nmånga former som är fraktaler.",
  "tr": "Ancak bu tanım kusursuz değildir;\nçünkü fraktal olan pek çok şekli\ndışarıda bırakır.",
  "uk": "Проте це визначення не ідеальне,\nоскільки воно виключає багато фігур,\nякі є фракталами.",
  "vi": "Tuy nhiên định nghĩa này chưa hoàn hảo\nvì loại trừ nhiều hình cũng là\nphân hình.",
  "zh": "然而，这个定义并不完美，\n因为它排除了许多其实\n也是分形的图形。",
  "zh-TW": "不過這個定義並不完美，\n因為它排除了許多\n同樣屬於碎形的形狀。",
}, { pos: "center", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "But it shows one of the\ninteresting properties of fractals,",
  "cs": "Ukazuje ale jednu ze zajímavých\nvlastností fraktálů",
  "de": "Aber sie zeigt eine der interessanten\nEigenschaften von Fraktalen",
  "es": "Pero demuestra una de las propiedades\ninteresantes de los fractales,",
  "fr": "Mais elle montre en tout cas une \ndes propriétés intéressantes \ndes fractales,",
  "hu": "Viszont rámutat a fraktálok\negy érdekes tulajdonságára,",
  "it": "Però mette in mostra una delle\nproprietà interessanti dei frattali,",
  "pt": "Mas ela mostra uma das\npropriedades interesantes dos fractais,",
  "ro": "Dar arata una din interesantele\nproprietati ale fractalilor,",
  "ru": "Но это показывает одно из\nинтересных свойств фракталов,",
  "ar": "لكنه يوضح إحدى الخصائص\nالمثيرة للاهتمام للفركتلات،",
  "bn": "কিন্তু এটি ফ্র্যাক্টালের একটি\nআকর্ষণীয় বৈশিষ্ট্য দেখায়,",
  "he": "אך היא מדגימה אחת מהתכונות\nהמעניינות של פרקטלים,",
  "hi": "पर यह फ्रैक्टल का एक रोचक\nगुण दर्शाती है,",
  "hy": "Բայց այն ցույց է տալիս ֆրակտալների\nհետաքրքիր հատկություններից մեկը",
  "id": "Tetapi definisi ini menunjukkan salah\nsatu sifat menarik dari fraktal,",
  "is": "En hún sýnir einn af áhugaverðum\neiginleikum fraktala,",
  "ja": "それでもフラクタルの興味深い性質の\n一つをよく表しており、",
  "ko": "그래도 프랙탈의 흥미로운 성질\n하나를 잘 보여주며,",
  "nl": "Maar zij toont een van de boeiendste\neigenschappen van fractals,",
  "pl": "Pokazuje jednak jedną z ciekawych\nwłasności fraktali",
  "sk": "Ukazuje však jednu zo zaujímavých\nvlastností fraktálov,",
  "sr": "Али показује једну занимљиву\nособину фрактала,",
  "sv": "Men den visar en av fraktalers\nintressanta egenskaper,",
  "tr": "Ama fraktalların ilginç özelliklerinden\nbirini gösterir,",
  "uk": "Але воно показує одну з цікавих\nвластивостей фракталів",
  "vi": "Nhưng nó cho thấy một tính chất\nthú vị của phân hình,",
  "zh": "但它展示了分形的一个\n有趣性质，",
  "zh-TW": "但它展現了碎形的一項有趣性質，",
}, { pos: "center", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "and it is quite popular.",
  "cs": "a je poměrně často používana.",
  "de": "und sie ist sehr populär.",
  "es": "y que es muy popular.",
  "fr": "et elle est assez courante.",
  "hu": "mely a matematikusok táborán\nkívül is nagyon népszerű.",
  "it": "che risulta piuttosto nota.",
  "pt": "e que é bastante conhecida.",
  "ro": "si este destul de populara.",
  "ru": "и это довольно популярно.",
  "ar": "وهو شائع جداً.",
  "bn": "এবং এটি বেশ জনপ্রিয়।",
  "he": "והיא פופולרית למדי.",
  "hi": "और यह काफ़ी लोकप्रिय है।",
  "hy": "և բավականին տարածված է։",
  "id": "dan cukup populer.",
  "is": "og er nokkuð vinsæl.",
  "ja": "広く使われています。",
  "ko": "널리 쓰이고 있습니다.",
  "nl": "en is behoorlijk populair.",
  "pl": "i jest bardzo popularna.",
  "sk": "a je pomerne obľúbená.",
  "sr": "и прилично је популарна.",
  "sv": "och den är ganska populär.",
  "tr": "ve oldukça yaygındır.",
  "uk": "і є досить популярним.",
  "vi": "và khá phổ biến.",
  "zh": "而且相当流行。",
  "zh-TW": "而且相當受到歡迎。",
}, { pos: "center", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "The Hausdorff Besicovich dimension\nis also often called a \n\"fractal dimension\"",
  "cs": "Hausdorff Besicovichova dimenze\nse také často nazývá \n\"fraktálovou dimenzí\"",
  "de": "Die-Hausdorff-Besicovich Dimension\nwird auch \"fraktale Dimension\"\ngenannt.",
  "es": "La dimensión Hausdorff Besicovich \ntambién se conoce como la \n\"dimensión fractal\".",
  "fr": "La dimension de Hausdorff Besicovich\nest aussi souvent appelée \n\"dimension fractale\".",
  "hu": "A Hausdorff-Besicovich dimenziót\n\"fraktáldimenzió\"-nak is hívják.",
  "it": "La dimensione di Hausdorff Besicovich\nviene spesso chiamata anche\n\"dimensione frattale\"",
  "pt": "A dimensão de Hausdorff Besicovich \ntambém é frequentemente chamada de uma \n\"dimensão fractal \"",
  "ro": "Dimensiunea Hausdorff Besicovich\neste numita deseori si\n\"dimensiunea fractala\"",
  "ru": "Размерность Хаусдорфа-Безиковича\nтакже часто называют «фрактальной\nразмерностью»",
  "ar": "غالباً ما يُسمى بُعد هاوسدورف-بيسيكوفيتش\nأيضاً \"البُعد الفركتلي\".",
  "bn": "Hausdorff Besicovich মাত্রাকে\nপ্রায়ই \"ফ্র্যাক্টাল মাত্রা\"-ও\nবলা হয়।",
  "he": "ממד האוסדורף-בזיקוביץ'\nנקרא לעיתים קרובות גם\n\"ממד פרקטלי\".",
  "hi": "हॉसडॉर्फ़-बेसिकोविच आयाम को\nअक्सर \"फ्रैक्टल आयाम\" भी\nकहा जाता है।",
  "hy": "Hausdorff-Besicovich չափողականությունը\nհաճախ կոչվում է «ֆրակտալ\nչափողականություն»",
  "id": "Dimensi Hausdorff-Besicovitch juga\nsering disebut \"dimensi fraktal\".",
  "is": "Hausdorff-Besicovich-víddin er oft\neinnig kölluð „fraktalvídd“.",
  "ja": "ハウスドルフ・ベシコヴィッチ次元は\n「フラクタル次元」ともよく呼ばれます。",
  "ko": "하우스도르프-베시코비치 차원은\n\"프랙탈 차원\"이라고도 자주 불립니다.",
  "nl": "De Hausdorff-Besicovitch-dimensie wordt\nook vaak de \"fractale dimensie\" genoemd.",
  "pl": "Wymiar Hausdorffa-Besicovitcha\njest też często nazywany\n„wymiarem fraktalnym”.",
  "sk": "Hausdorff-Besicovichova dimenzia\nsa tiež často nazýva\n„fraktálová dimenzia“.",
  "sr": "Хаусдорф-Безиковичева димензија\nчесто се назива и\n„фрактална димензија“.",
  "sv": "Hausdorff-Besicovich-dimensionen\nkallas också ofta för\n”fraktal dimension”.",
  "tr": "Hausdorff Besicovich boyutuna sıkça\n\"fraktal boyut\" da denir",
  "uk": "Розмірність Гаусдорфа–Безиковича\nтакож часто називають\n«фрактальною розмірністю».",
  "vi": "Chiều Hausdorff Besicovich còn thường\nđược gọi là \"chiều phân hình\".",
  "zh": "Hausdorff Besicovich 维数\n也常被称为“分形维数”。",
  "zh-TW": "豪斯多夫-貝西科維奇維度\n也常被稱為「碎形維度」。",
}, { pos: "center", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
await xaos.reset();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "The math behind fractals\n\nchapter 2 - Escape time fractals",
  "cs": "Fraktály a matematika\n\nkapitola druhá\n\nescape time fractals",
  "de": "Die Mathematik hinter Fraktalen\n\nKapitel 2 - Fliehzeit-Fraktale",
  "es": "La matemática detrás de los fractales\n\nCapítulo 2 - Escape time fractals",
  "fr": "Les Math à la base des fractales\n\nChapitre 2 - Fractales à temps de fuite",
  "hu": "A fraktálok matematikája\n\n2. fejezet\n\"Szökési sebesség\" típusú fraktálok",
  "it": "La matematica che sta dietro ai frattali\n\ncapitolo 2 - Frattali con tempo di fuga",
  "pt": "A matemática por trás dos fractais\n\nchapter 2 - Fractais escape time",
  "ro": "Matematica de la baza fractalilor\n\nCapitolul 2 - Fractalii Escape time",
  "ru": "Математика позади фракталов\n\nГлава 2-Фракталы побега времени",
  "ar": "الرياضيات وراء الفركتلات\n\nالفصل 2 - فركتلات زمن الهروب",
  "bn": "ফ্র্যাক্টালের পেছনের গণিত\n\nঅধ্যায় ২ - এস্কেপ-টাইম ফ্র্যাক্টাল",
  "he": "המתמטיקה שמאחורי הפרקטלים\n\nפרק 2 - פרקטלי זמן-בריחה",
  "hi": "फ्रैक्टल के पीछे का गणित\n\nअध्याय 2 - एस्केप टाइम फ्रैक्टल",
  "hy": "Ֆրակտալների մաթեմատիկան\n\nգլուխ 2 - Փախուստի ժամանակի ֆրակտալներ",
  "id": "Matematika di balik fraktal\n\nBab 2 - Fraktal waktu lolos",
  "is": "Stærðfræðin á bak við fraktala\n\n2. kafli – Flóttatímafraktalar",
  "ja": "フラクタルの背後にある数学\n\n第2章 - 脱出時間フラクタル",
  "ko": "프랙탈 속의 수학\n\n2장 - 탈출 시간 프랙탈",
  "nl": "De wiskunde achter fractals\n\nHoofdstuk 2 - Ontsnappingstijdfractals",
  "pl": "Matematyka stojąca za fraktalami\n\nRozdział 2 — Fraktale czasu ucieczki",
  "sk": "Matematika za fraktálmi\n\nkapitola 2 – Fraktály s únikovým časom",
  "sr": "Математика иза фрактала\n\nпоглавље 2 – Фрактали времена бекства",
  "sv": "Matematiken bakom fraktaler\n\nKapitel 2 – Flykttidsfraktaler",
  "tr": "Fraktalların arkasındaki matematik\n\nbölüm 2 - Kaçış zamanlı fraktallar",
  "uk": "Математика фракталів\n\nРозділ 2 — Фрактали часу втечі",
  "vi": "Toán học đằng sau phân hình\n\nChương 2 - Phân hình thời gian thoát",
  "zh": "分形背后的数学\n\n第 2 章 - 逃逸时间分形",
  "zh-TW": "碎形背後的數學\n\n第 2 章－逃逸時間碎形",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "Some fractals (like snowflake)\nare created by simple subdivision\nand repetition.",
  "cs": "Některé fraktály (jako\nsněhová vločka) se generují\njednoduchým postupem",
  "de": "Gewisse Fraktale\n(wie die Schneeflockenkurve)\nwerden durch sich wiederholende \nAufteilung erzeugt.",
  "es": "Algunos fractales (como el copo de\nnieve) son creados de una \nmanera simple.",
  "fr": "Certaines fractales (comme le \nflocon de neige) sont créées de \nmanière simple.",
  "hu": "Bizonyos fraktálok\n(pl. a hópehely-görbe)\negyszerű módon készülnek.",
  "it": "Alcuni frattali (come il fiocco di neve)\nsono creati attraverso semplici\nsuddivisioni e ripetizioni.",
  "pt": "Alguns fractais (como o floco de neve)\nsão criados pela simples subdivisão\ne repetição.",
  "ro": "Unii fractali (ca si fulgul de zapada)\nse pot crea prin simpla divizare si\nrepetite.",
  "ru": "Некоторые фракталы (например,\nснежинка) создаются простым\nделением и повторением.",
  "ar": "تُنشأ بعض الفركتلات (مثل ندفة الثلج)\nبواسطة التقسيم والتكرار البسيط.",
  "bn": "কিছু ফ্র্যাক্টাল (যেমন তুষারকণা)\nসহজ বিভাজন ও পুনরাবৃত্তির\nমাধ্যমে তৈরি হয়।",
  "he": "חלק מהפרקטלים (כמו פתית השלג)\nנוצרים על ידי חלוקה פשוטה\nוחזרה.",
  "hi": "कुछ फ्रैक्टल (जैसे स्नोफ़्लेक)\nसरल विभाजन और दोहराव से\nबनाए जाते हैं।",
  "hy": "Որոշ ֆրակտալներ (օրինակ՝ փաթիլը)\nստեղծվում են պարզ բաժանմամբ և\nկրկնությամբ։",
  "id": "Beberapa fraktal (seperti kepingan salju)\ndibuat melalui pembagian dan pengulangan\nsederhana.",
  "is": "Sumir fraktalar (eins og snjókornið)\nverða til með einfaldri skiptingu\nog endurtekningu.",
  "ja": "雪片のようなフラクタルは、\n単純な分割と繰り返しで作られます。",
  "ko": "눈송이 같은 프랙탈은 단순한\n분할과 반복으로 만들어집니다.",
  "nl": "Sommige fractals (zoals de sneeuwvlok)\nontstaan door eenvoudige onderverdeling\nen herhaling.",
  "pl": "Niektóre fraktale (jak płatek śniegu)\npowstają przez prosty podział\ni powtarzanie.",
  "sk": "Niektoré fraktály (napr. vločka)\nvznikajú jednoduchým delením\na opakovaním.",
  "sr": "Неки фрактали (попут пахуљице)\nнастају једноставном поделом\nи понављањем.",
  "sv": "Vissa fraktaler (som snöflingan)\nskapas genom enkel uppdelning\noch upprepning.",
  "tr": "Bazı fraktallar (kar tanesi gibi)\nbasit bölünme ve tekrarla oluşturulur.",
  "uk": "Деякі фрактали (як-от сніжинка)\nутворюються простим поділом\nі повторенням.",
  "vi": "Một số phân hình (như bông tuyết)\nđược tạo bằng phép chia nhỏ\nvà lặp lại đơn giản.",
  "zh": "有些分形（比如雪花）是通过\n简单的细分和重复创建的。",
  "zh-TW": "有些碎形（如雪花曲線）\n是透過簡單的細分與重複\n建立出來的。",
}, { pos: "bottom", align: "center" });
const _ln2235 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ff7070" });
const _ln2236 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.5, y2: 0.5, color: "#ff7070" });
const _ln2237 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.5, x2: 0.65, y2: 0.5, color: "#ff7070" });
const _ln2238 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
await Promise.all([
  _ln2235.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.35, y2: 0.5 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln2236.morphTo({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.5, y2: 0.24 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln2237.morphTo({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.65, y2: 0.5 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln2238.morphTo({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 2.000, easing: ease.smoothInOut }),
]);
overlay.clearLines();
const _ln2239 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.15, y2: 0.5, color: "#ff7070" });
const _ln2240 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.2, y2: 0.5, color: "#ff7070" });
const _ln2241 = overlay.addLine({ mode: "scaled", x1: 0.2, y1: 0.5, x2: 0.25, y2: 0.5, color: "#ff7070" });
const _ln2242 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ff7070" });
const _ln2243 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.4, y2: 0.413, color: "#ff7070" });
const _ln2244 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.425, y2: 0.37, color: "#ff7070" });
const _ln2245 = overlay.addLine({ mode: "scaled", x1: 0.425, y1: 0.37, x2: 0.45, y2: 0.327, color: "#ff7070" });
const _ln2246 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.5, y2: 0.24, color: "#ff7070" });
const _ln2247 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.55, y2: 0.327, color: "#ff7070" });
const _ln2248 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.575, y2: 0.37, color: "#ff7070" });
const _ln2249 = overlay.addLine({ mode: "scaled", x1: 0.575, y1: 0.37, x2: 0.6, y2: 0.413, color: "#ff7070" });
const _ln2250 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.65, y2: 0.5, color: "#ff7070" });
const _ln2251 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.75, y2: 0.5, color: "#ff7070" });
const _ln2252 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.8, y2: 0.5, color: "#ff7070" });
const _ln2253 = overlay.addLine({ mode: "scaled", x1: 0.8, y1: 0.5, x2: 0.85, y2: 0.5, color: "#ff7070" });
const _ln2254 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
await Promise.all([
  _ln2239.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.15, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2240.morphTo({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.2, y2: 0.413 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2241.morphTo({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.25, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2242.morphTo({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.35, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2243.morphTo({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.4, y2: 0.413 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2244.morphTo({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.35, y2: 0.327 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2245.morphTo({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.45, y2: 0.327 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2246.morphTo({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.5, y2: 0.24 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2247.morphTo({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.55, y2: 0.327 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2248.morphTo({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.65, y2: 0.327 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2249.morphTo({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.6, y2: 0.413 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2250.morphTo({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.65, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2251.morphTo({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.75, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2252.morphTo({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.8, y2: 0.413 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2253.morphTo({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.85, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2254.morphTo({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
]);
overlay.clearLines();
const _ln2255 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.083, y2: 0.5, color: "#ff7070" });
const _ln2256 = overlay.addLine({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.1, y2: 0.5, color: "#ff7070" });
const _ln2257 = overlay.addLine({ mode: "scaled", x1: 0.1, y1: 0.5, x2: 0.117, y2: 0.5, color: "#ff7070" });
const _ln2258 = overlay.addLine({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.15, y2: 0.5, color: "#ff7070" });
const _ln2259 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.167, y2: 0.471, color: "#ff7070" });
const _ln2260 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.175, y2: 0.457, color: "#ff7070" });
const _ln2261 = overlay.addLine({ mode: "scaled", x1: 0.175, y1: 0.457, x2: 0.183, y2: 0.442, color: "#ff7070" });
const _ln2262 = overlay.addLine({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.2, y2: 0.413, color: "#ff7070" });
const _ln2263 = overlay.addLine({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.217, y2: 0.442, color: "#ff7070" });
const _ln2264 = overlay.addLine({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.225, y2: 0.457, color: "#ff7070" });
const _ln2265 = overlay.addLine({ mode: "scaled", x1: 0.225, y1: 0.457, x2: 0.233, y2: 0.471, color: "#ff7070" });
const _ln2266 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.25, y2: 0.5, color: "#ff7070" });
const _ln2267 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.283, y2: 0.5, color: "#ff7070" });
const _ln2268 = overlay.addLine({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.3, y2: 0.5, color: "#ff7070" });
const _ln2269 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.5, x2: 0.317, y2: 0.5, color: "#ff7070" });
const _ln2270 = overlay.addLine({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ff7070" });
const _ln2271 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.367, y2: 0.471, color: "#ff7070" });
const _ln2272 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.375, y2: 0.457, color: "#ff7070" });
const _ln2273 = overlay.addLine({ mode: "scaled", x1: 0.375, y1: 0.457, x2: 0.383, y2: 0.442, color: "#ff7070" });
const _ln2274 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.4, y2: 0.413, color: "#ff7070" });
const _ln2275 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.383, y2: 0.385, color: "#ff7070" });
const _ln2276 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.375, y2: 0.37, color: "#ff7070" });
const _ln2277 = overlay.addLine({ mode: "scaled", x1: 0.375, y1: 0.37, x2: 0.367, y2: 0.356, color: "#ff7070" });
const _ln2278 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.35, y2: 0.327, color: "#ff7070" });
const _ln2279 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.383, y2: 0.327, color: "#ff7070" });
const _ln2280 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.4, y2: 0.327, color: "#ff7070" });
const _ln2281 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.327, x2: 0.417, y2: 0.327, color: "#ff7070" });
const _ln2282 = overlay.addLine({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.45, y2: 0.327, color: "#ff7070" });
const _ln2283 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.467, y2: 0.298, color: "#ff7070" });
const _ln2284 = overlay.addLine({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.475, y2: 0.283, color: "#ff7070" });
const _ln2285 = overlay.addLine({ mode: "scaled", x1: 0.475, y1: 0.283, x2: 0.483, y2: 0.269, color: "#ff7070" });
const _ln2286 = overlay.addLine({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.5, y2: 0.24, color: "#ff7070" });
const _ln2287 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.517, y2: 0.269, color: "#ff7070" });
const _ln2288 = overlay.addLine({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.525, y2: 0.283, color: "#ff7070" });
const _ln2289 = overlay.addLine({ mode: "scaled", x1: 0.525, y1: 0.283, x2: 0.533, y2: 0.298, color: "#ff7070" });
const _ln2290 = overlay.addLine({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.55, y2: 0.327, color: "#ff7070" });
const _ln2291 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.583, y2: 0.327, color: "#ff7070" });
const _ln2292 = overlay.addLine({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.6, y2: 0.327, color: "#ff7070" });
const _ln2293 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.327, x2: 0.617, y2: 0.327, color: "#ff7070" });
const _ln2294 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.65, y2: 0.327, color: "#ff7070" });
const _ln2295 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.633, y2: 0.356, color: "#ff7070" });
const _ln2296 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.625, y2: 0.37, color: "#ff7070" });
const _ln2297 = overlay.addLine({ mode: "scaled", x1: 0.625, y1: 0.37, x2: 0.617, y2: 0.385, color: "#ff7070" });
const _ln2298 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.6, y2: 0.413, color: "#ff7070" });
const _ln2299 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.617, y2: 0.442, color: "#ff7070" });
const _ln2300 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.625, y2: 0.457, color: "#ff7070" });
const _ln2301 = overlay.addLine({ mode: "scaled", x1: 0.625, y1: 0.457, x2: 0.633, y2: 0.471, color: "#ff7070" });
const _ln2302 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.65, y2: 0.5, color: "#ff7070" });
const _ln2303 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.683, y2: 0.5, color: "#ff7070" });
const _ln2304 = overlay.addLine({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.7, y2: 0.5, color: "#ff7070" });
const _ln2305 = overlay.addLine({ mode: "scaled", x1: 0.7, y1: 0.5, x2: 0.717, y2: 0.5, color: "#ff7070" });
const _ln2306 = overlay.addLine({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.75, y2: 0.5, color: "#ff7070" });
const _ln2307 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.767, y2: 0.471, color: "#ff7070" });
const _ln2308 = overlay.addLine({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.775, y2: 0.457, color: "#ff7070" });
const _ln2309 = overlay.addLine({ mode: "scaled", x1: 0.775, y1: 0.457, x2: 0.783, y2: 0.442, color: "#ff7070" });
const _ln2310 = overlay.addLine({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.8, y2: 0.413, color: "#ff7070" });
const _ln2311 = overlay.addLine({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.817, y2: 0.442, color: "#ff7070" });
const _ln2312 = overlay.addLine({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.825, y2: 0.457, color: "#ff7070" });
const _ln2313 = overlay.addLine({ mode: "scaled", x1: 0.825, y1: 0.457, x2: 0.833, y2: 0.471, color: "#ff7070" });
const _ln2314 = overlay.addLine({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.85, y2: 0.5, color: "#ff7070" });
const _ln2315 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.883, y2: 0.5, color: "#ff7070" });
const _ln2316 = overlay.addLine({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.9, y2: 0.5, color: "#ff7070" });
const _ln2317 = overlay.addLine({ mode: "scaled", x1: 0.9, y1: 0.5, x2: 0.917, y2: 0.5, color: "#ff7070" });
const _ln2318 = overlay.addLine({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
await Promise.all([
  _ln2255.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.083, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2256.morphTo({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.1, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2257.morphTo({ mode: "scaled", x1: 0.1, y1: 0.471, x2: 0.117, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2258.morphTo({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.15, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2259.morphTo({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.167, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2260.morphTo({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.15, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2261.morphTo({ mode: "scaled", x1: 0.15, y1: 0.442, x2: 0.183, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2262.morphTo({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.2, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2263.morphTo({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.217, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2264.morphTo({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.25, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2265.morphTo({ mode: "scaled", x1: 0.25, y1: 0.442, x2: 0.233, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2266.morphTo({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.25, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2267.morphTo({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.283, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2268.morphTo({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.3, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2269.morphTo({ mode: "scaled", x1: 0.3, y1: 0.471, x2: 0.317, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2270.morphTo({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.35, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2271.morphTo({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.367, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2272.morphTo({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.35, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2273.morphTo({ mode: "scaled", x1: 0.35, y1: 0.442, x2: 0.383, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2274.morphTo({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.4, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2275.morphTo({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.383, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2276.morphTo({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.35, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2277.morphTo({ mode: "scaled", x1: 0.35, y1: 0.385, x2: 0.367, y2: 0.356 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2278.morphTo({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.35, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2279.morphTo({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.383, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2280.morphTo({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.4, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2281.morphTo({ mode: "scaled", x1: 0.4, y1: 0.298, x2: 0.417, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2282.morphTo({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.45, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2283.morphTo({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.467, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2284.morphTo({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.45, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2285.morphTo({ mode: "scaled", x1: 0.45, y1: 0.269, x2: 0.483, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2286.morphTo({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.5, y2: 0.24 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2287.morphTo({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.517, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2288.morphTo({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.55, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2289.morphTo({ mode: "scaled", x1: 0.55, y1: 0.269, x2: 0.533, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2290.morphTo({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.55, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2291.morphTo({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.583, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2292.morphTo({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.6, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2293.morphTo({ mode: "scaled", x1: 0.6, y1: 0.298, x2: 0.617, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2294.morphTo({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.65, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2295.morphTo({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.633, y2: 0.356 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2296.morphTo({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.65, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2297.morphTo({ mode: "scaled", x1: 0.65, y1: 0.385, x2: 0.617, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2298.morphTo({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.6, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2299.morphTo({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.617, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2300.morphTo({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.65, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2301.morphTo({ mode: "scaled", x1: 0.65, y1: 0.442, x2: 0.633, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2302.morphTo({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.65, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2303.morphTo({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.683, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2304.morphTo({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.7, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2305.morphTo({ mode: "scaled", x1: 0.7, y1: 0.471, x2: 0.717, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2306.morphTo({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.75, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2307.morphTo({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.767, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2308.morphTo({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.75, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2309.morphTo({ mode: "scaled", x1: 0.75, y1: 0.442, x2: 0.783, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2310.morphTo({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.8, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2311.morphTo({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.817, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2312.morphTo({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.85, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2313.morphTo({ mode: "scaled", x1: 0.85, y1: 0.442, x2: 0.833, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2314.morphTo({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.85, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2315.morphTo({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.883, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2316.morphTo({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.9, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2317.morphTo({ mode: "scaled", x1: 0.9, y1: 0.471, x2: 0.917, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln2318.morphTo({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
]);
overlay.clearLines();
const _ln2319 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.061, y2: 0.5, color: "#ff7070" });
const _ln2320 = overlay.addLine({ mode: "scaled", x1: 0.061, y1: 0.5, x2: 0.067, y2: 0.5, color: "#ff7070" });
const _ln2321 = overlay.addLine({ mode: "scaled", x1: 0.067, y1: 0.5, x2: 0.072, y2: 0.5, color: "#ff7070" });
const _ln2322 = overlay.addLine({ mode: "scaled", x1: 0.072, y1: 0.5, x2: 0.083, y2: 0.5, color: "#ff7070" });
const _ln2323 = overlay.addLine({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.089, y2: 0.49, color: "#ff7070" });
const _ln2324 = overlay.addLine({ mode: "scaled", x1: 0.089, y1: 0.49, x2: 0.092, y2: 0.486, color: "#ff7070" });
const _ln2325 = overlay.addLine({ mode: "scaled", x1: 0.092, y1: 0.486, x2: 0.094, y2: 0.481, color: "#ff7070" });
const _ln2326 = overlay.addLine({ mode: "scaled", x1: 0.094, y1: 0.481, x2: 0.1, y2: 0.471, color: "#ff7070" });
const _ln2327 = overlay.addLine({ mode: "scaled", x1: 0.1, y1: 0.471, x2: 0.106, y2: 0.481, color: "#ff7070" });
const _ln2328 = overlay.addLine({ mode: "scaled", x1: 0.106, y1: 0.481, x2: 0.108, y2: 0.486, color: "#ff7070" });
const _ln2329 = overlay.addLine({ mode: "scaled", x1: 0.108, y1: 0.486, x2: 0.111, y2: 0.49, color: "#ff7070" });
const _ln2330 = overlay.addLine({ mode: "scaled", x1: 0.111, y1: 0.49, x2: 0.117, y2: 0.5, color: "#ff7070" });
const _ln2331 = overlay.addLine({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.128, y2: 0.5, color: "#ff7070" });
const _ln2332 = overlay.addLine({ mode: "scaled", x1: 0.128, y1: 0.5, x2: 0.133, y2: 0.5, color: "#ff7070" });
const _ln2333 = overlay.addLine({ mode: "scaled", x1: 0.133, y1: 0.5, x2: 0.139, y2: 0.5, color: "#ff7070" });
const _ln2334 = overlay.addLine({ mode: "scaled", x1: 0.139, y1: 0.5, x2: 0.15, y2: 0.5, color: "#ff7070" });
const _ln2335 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.156, y2: 0.49, color: "#ff7070" });
const _ln2336 = overlay.addLine({ mode: "scaled", x1: 0.156, y1: 0.49, x2: 0.158, y2: 0.486, color: "#ff7070" });
const _ln2337 = overlay.addLine({ mode: "scaled", x1: 0.158, y1: 0.486, x2: 0.161, y2: 0.481, color: "#ff7070" });
const _ln2338 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.481, x2: 0.167, y2: 0.471, color: "#ff7070" });
const _ln2339 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.161, y2: 0.462, color: "#ff7070" });
const _ln2340 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.462, x2: 0.158, y2: 0.457, color: "#ff7070" });
const _ln2341 = overlay.addLine({ mode: "scaled", x1: 0.158, y1: 0.457, x2: 0.156, y2: 0.452, color: "#ff7070" });
const _ln2342 = overlay.addLine({ mode: "scaled", x1: 0.156, y1: 0.452, x2: 0.15, y2: 0.442, color: "#ff7070" });
const _ln2343 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.442, x2: 0.161, y2: 0.442, color: "#ff7070" });
const _ln2344 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.442, x2: 0.167, y2: 0.442, color: "#ff7070" });
const _ln2345 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.442, x2: 0.172, y2: 0.442, color: "#ff7070" });
const _ln2346 = overlay.addLine({ mode: "scaled", x1: 0.172, y1: 0.442, x2: 0.183, y2: 0.442, color: "#ff7070" });
const _ln2347 = overlay.addLine({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.189, y2: 0.433, color: "#ff7070" });
const _ln2348 = overlay.addLine({ mode: "scaled", x1: 0.189, y1: 0.433, x2: 0.192, y2: 0.428, color: "#ff7070" });
const _ln2349 = overlay.addLine({ mode: "scaled", x1: 0.192, y1: 0.428, x2: 0.194, y2: 0.423, color: "#ff7070" });
const _ln2350 = overlay.addLine({ mode: "scaled", x1: 0.194, y1: 0.423, x2: 0.2, y2: 0.413, color: "#ff7070" });
const _ln2351 = overlay.addLine({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.206, y2: 0.423, color: "#ff7070" });
const _ln2352 = overlay.addLine({ mode: "scaled", x1: 0.206, y1: 0.423, x2: 0.208, y2: 0.428, color: "#ff7070" });
const _ln2353 = overlay.addLine({ mode: "scaled", x1: 0.208, y1: 0.428, x2: 0.211, y2: 0.433, color: "#ff7070" });
const _ln2354 = overlay.addLine({ mode: "scaled", x1: 0.211, y1: 0.433, x2: 0.217, y2: 0.442, color: "#ff7070" });
const _ln2355 = overlay.addLine({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.228, y2: 0.442, color: "#ff7070" });
const _ln2356 = overlay.addLine({ mode: "scaled", x1: 0.228, y1: 0.442, x2: 0.233, y2: 0.442, color: "#ff7070" });
const _ln2357 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.442, x2: 0.239, y2: 0.442, color: "#ff7070" });
const _ln2358 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.442, x2: 0.25, y2: 0.442, color: "#ff7070" });
const _ln2359 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.442, x2: 0.244, y2: 0.452, color: "#ff7070" });
const _ln2360 = overlay.addLine({ mode: "scaled", x1: 0.244, y1: 0.452, x2: 0.242, y2: 0.457, color: "#ff7070" });
const _ln2361 = overlay.addLine({ mode: "scaled", x1: 0.242, y1: 0.457, x2: 0.239, y2: 0.462, color: "#ff7070" });
const _ln2362 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.462, x2: 0.233, y2: 0.471, color: "#ff7070" });
const _ln2363 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.239, y2: 0.481, color: "#ff7070" });
const _ln2364 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.481, x2: 0.242, y2: 0.486, color: "#ff7070" });
const _ln2365 = overlay.addLine({ mode: "scaled", x1: 0.242, y1: 0.486, x2: 0.244, y2: 0.49, color: "#ff7070" });
const _ln2366 = overlay.addLine({ mode: "scaled", x1: 0.244, y1: 0.49, x2: 0.25, y2: 0.5, color: "#ff7070" });
const _ln2367 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.261, y2: 0.5, color: "#ff7070" });
const _ln2368 = overlay.addLine({ mode: "scaled", x1: 0.261, y1: 0.5, x2: 0.267, y2: 0.5, color: "#ff7070" });
const _ln2369 = overlay.addLine({ mode: "scaled", x1: 0.267, y1: 0.5, x2: 0.272, y2: 0.5, color: "#ff7070" });
const _ln2370 = overlay.addLine({ mode: "scaled", x1: 0.272, y1: 0.5, x2: 0.283, y2: 0.5, color: "#ff7070" });
const _ln2371 = overlay.addLine({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.289, y2: 0.49, color: "#ff7070" });
const _ln2372 = overlay.addLine({ mode: "scaled", x1: 0.289, y1: 0.49, x2: 0.292, y2: 0.486, color: "#ff7070" });
const _ln2373 = overlay.addLine({ mode: "scaled", x1: 0.292, y1: 0.486, x2: 0.294, y2: 0.481, color: "#ff7070" });
const _ln2374 = overlay.addLine({ mode: "scaled", x1: 0.294, y1: 0.481, x2: 0.3, y2: 0.471, color: "#ff7070" });
const _ln2375 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.471, x2: 0.306, y2: 0.481, color: "#ff7070" });
const _ln2376 = overlay.addLine({ mode: "scaled", x1: 0.306, y1: 0.481, x2: 0.308, y2: 0.486, color: "#ff7070" });
const _ln2377 = overlay.addLine({ mode: "scaled", x1: 0.308, y1: 0.486, x2: 0.311, y2: 0.49, color: "#ff7070" });
const _ln2378 = overlay.addLine({ mode: "scaled", x1: 0.311, y1: 0.49, x2: 0.317, y2: 0.5, color: "#ff7070" });
const _ln2379 = overlay.addLine({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.328, y2: 0.5, color: "#ff7070" });
const _ln2380 = overlay.addLine({ mode: "scaled", x1: 0.328, y1: 0.5, x2: 0.333, y2: 0.5, color: "#ff7070" });
const _ln2381 = overlay.addLine({ mode: "scaled", x1: 0.333, y1: 0.5, x2: 0.339, y2: 0.5, color: "#ff7070" });
const _ln2382 = overlay.addLine({ mode: "scaled", x1: 0.339, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ff7070" });
const _ln2383 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.356, y2: 0.49, color: "#ff7070" });
const _ln2384 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.49, x2: 0.358, y2: 0.486, color: "#ff7070" });
const _ln2385 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.486, x2: 0.361, y2: 0.481, color: "#ff7070" });
const _ln2386 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.481, x2: 0.367, y2: 0.471, color: "#ff7070" });
const _ln2387 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.361, y2: 0.462, color: "#ff7070" });
const _ln2388 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.462, x2: 0.358, y2: 0.457, color: "#ff7070" });
const _ln2389 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.457, x2: 0.356, y2: 0.452, color: "#ff7070" });
const _ln2390 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.452, x2: 0.35, y2: 0.442, color: "#ff7070" });
const _ln2391 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.442, x2: 0.361, y2: 0.442, color: "#ff7070" });
const _ln2392 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.442, x2: 0.367, y2: 0.442, color: "#ff7070" });
const _ln2393 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.442, x2: 0.372, y2: 0.442, color: "#ff7070" });
const _ln2394 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.442, x2: 0.383, y2: 0.442, color: "#ff7070" });
const _ln2395 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.389, y2: 0.433, color: "#ff7070" });
const _ln2396 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.433, x2: 0.392, y2: 0.428, color: "#ff7070" });
const _ln2397 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.428, x2: 0.394, y2: 0.423, color: "#ff7070" });
const _ln2398 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.423, x2: 0.4, y2: 0.413, color: "#ff7070" });
const _ln2399 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.394, y2: 0.404, color: "#ff7070" });
const _ln2400 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.404, x2: 0.392, y2: 0.399, color: "#ff7070" });
const _ln2401 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.399, x2: 0.389, y2: 0.394, color: "#ff7070" });
const _ln2402 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.394, x2: 0.383, y2: 0.385, color: "#ff7070" });
const _ln2403 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.372, y2: 0.385, color: "#ff7070" });
const _ln2404 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.385, x2: 0.367, y2: 0.385, color: "#ff7070" });
const _ln2405 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.385, x2: 0.361, y2: 0.385, color: "#ff7070" });
const _ln2406 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.385, x2: 0.35, y2: 0.385, color: "#ff7070" });
const _ln2407 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.385, x2: 0.356, y2: 0.375, color: "#ff7070" });
const _ln2408 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.375, x2: 0.358, y2: 0.37, color: "#ff7070" });
const _ln2409 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.37, x2: 0.361, y2: 0.365, color: "#ff7070" });
const _ln2410 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.365, x2: 0.367, y2: 0.356, color: "#ff7070" });
const _ln2411 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.361, y2: 0.346, color: "#ff7070" });
const _ln2412 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.346, x2: 0.358, y2: 0.341, color: "#ff7070" });
const _ln2413 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.341, x2: 0.356, y2: 0.336, color: "#ff7070" });
const _ln2414 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.336, x2: 0.35, y2: 0.327, color: "#ff7070" });
const _ln2415 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.361, y2: 0.327, color: "#ff7070" });
const _ln2416 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.327, x2: 0.367, y2: 0.327, color: "#ff7070" });
const _ln2417 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.327, x2: 0.372, y2: 0.327, color: "#ff7070" });
const _ln2418 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.327, x2: 0.383, y2: 0.327, color: "#ff7070" });
const _ln2419 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.389, y2: 0.317, color: "#ff7070" });
const _ln2420 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.317, x2: 0.392, y2: 0.312, color: "#ff7070" });
const _ln2421 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.312, x2: 0.394, y2: 0.308, color: "#ff7070" });
const _ln2422 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.308, x2: 0.4, y2: 0.298, color: "#ff7070" });
const _ln2423 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.298, x2: 0.406, y2: 0.308, color: "#ff7070" });
const _ln2424 = overlay.addLine({ mode: "scaled", x1: 0.406, y1: 0.308, x2: 0.408, y2: 0.312, color: "#ff7070" });
const _ln2425 = overlay.addLine({ mode: "scaled", x1: 0.408, y1: 0.312, x2: 0.411, y2: 0.317, color: "#ff7070" });
const _ln2426 = overlay.addLine({ mode: "scaled", x1: 0.411, y1: 0.317, x2: 0.417, y2: 0.327, color: "#ff7070" });
const _ln2427 = overlay.addLine({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.428, y2: 0.327, color: "#ff7070" });
const _ln2428 = overlay.addLine({ mode: "scaled", x1: 0.428, y1: 0.327, x2: 0.433, y2: 0.327, color: "#ff7070" });
const _ln2429 = overlay.addLine({ mode: "scaled", x1: 0.433, y1: 0.327, x2: 0.439, y2: 0.327, color: "#ff7070" });
const _ln2430 = overlay.addLine({ mode: "scaled", x1: 0.439, y1: 0.327, x2: 0.45, y2: 0.327, color: "#ff7070" });
const _ln2431 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.456, y2: 0.317, color: "#ff7070" });
const _ln2432 = overlay.addLine({ mode: "scaled", x1: 0.456, y1: 0.317, x2: 0.458, y2: 0.312, color: "#ff7070" });
const _ln2433 = overlay.addLine({ mode: "scaled", x1: 0.458, y1: 0.312, x2: 0.461, y2: 0.308, color: "#ff7070" });
const _ln2434 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.308, x2: 0.467, y2: 0.298, color: "#ff7070" });
const _ln2435 = overlay.addLine({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.461, y2: 0.288, color: "#ff7070" });
const _ln2436 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.288, x2: 0.458, y2: 0.283, color: "#ff7070" });
const _ln2437 = overlay.addLine({ mode: "scaled", x1: 0.458, y1: 0.283, x2: 0.456, y2: 0.279, color: "#ff7070" });
const _ln2438 = overlay.addLine({ mode: "scaled", x1: 0.456, y1: 0.279, x2: 0.45, y2: 0.269, color: "#ff7070" });
const _ln2439 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.269, x2: 0.461, y2: 0.269, color: "#ff7070" });
const _ln2440 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.269, x2: 0.467, y2: 0.269, color: "#ff7070" });
const _ln2441 = overlay.addLine({ mode: "scaled", x1: 0.467, y1: 0.269, x2: 0.472, y2: 0.269, color: "#ff7070" });
const _ln2442 = overlay.addLine({ mode: "scaled", x1: 0.472, y1: 0.269, x2: 0.483, y2: 0.269, color: "#ff7070" });
const _ln2443 = overlay.addLine({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.489, y2: 0.259, color: "#ff7070" });
const _ln2444 = overlay.addLine({ mode: "scaled", x1: 0.489, y1: 0.259, x2: 0.492, y2: 0.255, color: "#ff7070" });
const _ln2445 = overlay.addLine({ mode: "scaled", x1: 0.492, y1: 0.255, x2: 0.494, y2: 0.25, color: "#ff7070" });
const _ln2446 = overlay.addLine({ mode: "scaled", x1: 0.494, y1: 0.25, x2: 0.5, y2: 0.24, color: "#ff7070" });
const _ln2447 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.506, y2: 0.25, color: "#ff7070" });
const _ln2448 = overlay.addLine({ mode: "scaled", x1: 0.506, y1: 0.25, x2: 0.508, y2: 0.255, color: "#ff7070" });
const _ln2449 = overlay.addLine({ mode: "scaled", x1: 0.508, y1: 0.255, x2: 0.511, y2: 0.259, color: "#ff7070" });
const _ln2450 = overlay.addLine({ mode: "scaled", x1: 0.511, y1: 0.259, x2: 0.517, y2: 0.269, color: "#ff7070" });
const _ln2451 = overlay.addLine({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.528, y2: 0.269, color: "#ff7070" });
const _ln2452 = overlay.addLine({ mode: "scaled", x1: 0.528, y1: 0.269, x2: 0.533, y2: 0.269, color: "#ff7070" });
const _ln2453 = overlay.addLine({ mode: "scaled", x1: 0.533, y1: 0.269, x2: 0.539, y2: 0.269, color: "#ff7070" });
const _ln2454 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.269, x2: 0.55, y2: 0.269, color: "#ff7070" });
const _ln2455 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.269, x2: 0.544, y2: 0.279, color: "#ff7070" });
const _ln2456 = overlay.addLine({ mode: "scaled", x1: 0.544, y1: 0.279, x2: 0.542, y2: 0.283, color: "#ff7070" });
const _ln2457 = overlay.addLine({ mode: "scaled", x1: 0.542, y1: 0.283, x2: 0.539, y2: 0.288, color: "#ff7070" });
const _ln2458 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.288, x2: 0.533, y2: 0.298, color: "#ff7070" });
const _ln2459 = overlay.addLine({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.539, y2: 0.308, color: "#ff7070" });
const _ln2460 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.308, x2: 0.542, y2: 0.312, color: "#ff7070" });
const _ln2461 = overlay.addLine({ mode: "scaled", x1: 0.542, y1: 0.312, x2: 0.544, y2: 0.317, color: "#ff7070" });
const _ln2462 = overlay.addLine({ mode: "scaled", x1: 0.544, y1: 0.317, x2: 0.55, y2: 0.327, color: "#ff7070" });
const _ln2463 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.561, y2: 0.327, color: "#ff7070" });
const _ln2464 = overlay.addLine({ mode: "scaled", x1: 0.561, y1: 0.327, x2: 0.567, y2: 0.327, color: "#ff7070" });
const _ln2465 = overlay.addLine({ mode: "scaled", x1: 0.567, y1: 0.327, x2: 0.572, y2: 0.327, color: "#ff7070" });
const _ln2466 = overlay.addLine({ mode: "scaled", x1: 0.572, y1: 0.327, x2: 0.583, y2: 0.327, color: "#ff7070" });
const _ln2467 = overlay.addLine({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.589, y2: 0.317, color: "#ff7070" });
const _ln2468 = overlay.addLine({ mode: "scaled", x1: 0.589, y1: 0.317, x2: 0.592, y2: 0.312, color: "#ff7070" });
const _ln2469 = overlay.addLine({ mode: "scaled", x1: 0.592, y1: 0.312, x2: 0.594, y2: 0.308, color: "#ff7070" });
const _ln2470 = overlay.addLine({ mode: "scaled", x1: 0.594, y1: 0.308, x2: 0.6, y2: 0.298, color: "#ff7070" });
const _ln2471 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.298, x2: 0.606, y2: 0.308, color: "#ff7070" });
const _ln2472 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.308, x2: 0.608, y2: 0.312, color: "#ff7070" });
const _ln2473 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.312, x2: 0.611, y2: 0.317, color: "#ff7070" });
const _ln2474 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.317, x2: 0.617, y2: 0.327, color: "#ff7070" });
const _ln2475 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.628, y2: 0.327, color: "#ff7070" });
const _ln2476 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.327, x2: 0.633, y2: 0.327, color: "#ff7070" });
const _ln2477 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.327, x2: 0.639, y2: 0.327, color: "#ff7070" });
const _ln2478 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.327, x2: 0.65, y2: 0.327, color: "#ff7070" });
const _ln2479 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.644, y2: 0.336, color: "#ff7070" });
const _ln2480 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.336, x2: 0.642, y2: 0.341, color: "#ff7070" });
const _ln2481 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.341, x2: 0.639, y2: 0.346, color: "#ff7070" });
const _ln2482 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.346, x2: 0.633, y2: 0.356, color: "#ff7070" });
const _ln2483 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.639, y2: 0.365, color: "#ff7070" });
const _ln2484 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.365, x2: 0.642, y2: 0.37, color: "#ff7070" });
const _ln2485 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.37, x2: 0.644, y2: 0.375, color: "#ff7070" });
const _ln2486 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.375, x2: 0.65, y2: 0.385, color: "#ff7070" });
const _ln2487 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.385, x2: 0.639, y2: 0.385, color: "#ff7070" });
const _ln2488 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.385, x2: 0.633, y2: 0.385, color: "#ff7070" });
const _ln2489 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.385, x2: 0.628, y2: 0.385, color: "#ff7070" });
const _ln2490 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.385, x2: 0.617, y2: 0.385, color: "#ff7070" });
const _ln2491 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.611, y2: 0.394, color: "#ff7070" });
const _ln2492 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.394, x2: 0.608, y2: 0.399, color: "#ff7070" });
const _ln2493 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.399, x2: 0.606, y2: 0.404, color: "#ff7070" });
const _ln2494 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.404, x2: 0.6, y2: 0.413, color: "#ff7070" });
const _ln2495 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.606, y2: 0.423, color: "#ff7070" });
const _ln2496 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.423, x2: 0.608, y2: 0.428, color: "#ff7070" });
const _ln2497 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.428, x2: 0.611, y2: 0.433, color: "#ff7070" });
const _ln2498 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.433, x2: 0.617, y2: 0.442, color: "#ff7070" });
const _ln2499 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.628, y2: 0.442, color: "#ff7070" });
const _ln2500 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.442, x2: 0.633, y2: 0.442, color: "#ff7070" });
const _ln2501 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.442, x2: 0.639, y2: 0.442, color: "#ff7070" });
const _ln2502 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.442, x2: 0.65, y2: 0.442, color: "#ff7070" });
const _ln2503 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.442, x2: 0.644, y2: 0.452, color: "#ff7070" });
const _ln2504 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.452, x2: 0.642, y2: 0.457, color: "#ff7070" });
const _ln2505 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.457, x2: 0.639, y2: 0.462, color: "#ff7070" });
const _ln2506 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.462, x2: 0.633, y2: 0.471, color: "#ff7070" });
const _ln2507 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.639, y2: 0.481, color: "#ff7070" });
const _ln2508 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.481, x2: 0.642, y2: 0.486, color: "#ff7070" });
const _ln2509 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.486, x2: 0.644, y2: 0.49, color: "#ff7070" });
const _ln2510 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.49, x2: 0.65, y2: 0.5, color: "#ff7070" });
const _ln2511 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.661, y2: 0.5, color: "#ff7070" });
const _ln2512 = overlay.addLine({ mode: "scaled", x1: 0.661, y1: 0.5, x2: 0.667, y2: 0.5, color: "#ff7070" });
const _ln2513 = overlay.addLine({ mode: "scaled", x1: 0.667, y1: 0.5, x2: 0.672, y2: 0.5, color: "#ff7070" });
const _ln2514 = overlay.addLine({ mode: "scaled", x1: 0.672, y1: 0.5, x2: 0.683, y2: 0.5, color: "#ff7070" });
const _ln2515 = overlay.addLine({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.689, y2: 0.49, color: "#ff7070" });
const _ln2516 = overlay.addLine({ mode: "scaled", x1: 0.689, y1: 0.49, x2: 0.692, y2: 0.486, color: "#ff7070" });
const _ln2517 = overlay.addLine({ mode: "scaled", x1: 0.692, y1: 0.486, x2: 0.694, y2: 0.481, color: "#ff7070" });
const _ln2518 = overlay.addLine({ mode: "scaled", x1: 0.694, y1: 0.481, x2: 0.7, y2: 0.471, color: "#ff7070" });
const _ln2519 = overlay.addLine({ mode: "scaled", x1: 0.7, y1: 0.471, x2: 0.706, y2: 0.481, color: "#ff7070" });
const _ln2520 = overlay.addLine({ mode: "scaled", x1: 0.706, y1: 0.481, x2: 0.708, y2: 0.486, color: "#ff7070" });
const _ln2521 = overlay.addLine({ mode: "scaled", x1: 0.708, y1: 0.486, x2: 0.711, y2: 0.49, color: "#ff7070" });
const _ln2522 = overlay.addLine({ mode: "scaled", x1: 0.711, y1: 0.49, x2: 0.717, y2: 0.5, color: "#ff7070" });
const _ln2523 = overlay.addLine({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.728, y2: 0.5, color: "#ff7070" });
const _ln2524 = overlay.addLine({ mode: "scaled", x1: 0.728, y1: 0.5, x2: 0.733, y2: 0.5, color: "#ff7070" });
const _ln2525 = overlay.addLine({ mode: "scaled", x1: 0.733, y1: 0.5, x2: 0.739, y2: 0.5, color: "#ff7070" });
const _ln2526 = overlay.addLine({ mode: "scaled", x1: 0.739, y1: 0.5, x2: 0.75, y2: 0.5, color: "#ff7070" });
const _ln2527 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.756, y2: 0.49, color: "#ff7070" });
const _ln2528 = overlay.addLine({ mode: "scaled", x1: 0.756, y1: 0.49, x2: 0.758, y2: 0.486, color: "#ff7070" });
const _ln2529 = overlay.addLine({ mode: "scaled", x1: 0.758, y1: 0.486, x2: 0.761, y2: 0.481, color: "#ff7070" });
const _ln2530 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.481, x2: 0.767, y2: 0.471, color: "#ff7070" });
const _ln2531 = overlay.addLine({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.761, y2: 0.462, color: "#ff7070" });
const _ln2532 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.462, x2: 0.758, y2: 0.457, color: "#ff7070" });
const _ln2533 = overlay.addLine({ mode: "scaled", x1: 0.758, y1: 0.457, x2: 0.756, y2: 0.452, color: "#ff7070" });
const _ln2534 = overlay.addLine({ mode: "scaled", x1: 0.756, y1: 0.452, x2: 0.75, y2: 0.442, color: "#ff7070" });
const _ln2535 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.442, x2: 0.761, y2: 0.442, color: "#ff7070" });
const _ln2536 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.442, x2: 0.767, y2: 0.442, color: "#ff7070" });
const _ln2537 = overlay.addLine({ mode: "scaled", x1: 0.767, y1: 0.442, x2: 0.772, y2: 0.442, color: "#ff7070" });
const _ln2538 = overlay.addLine({ mode: "scaled", x1: 0.772, y1: 0.442, x2: 0.783, y2: 0.442, color: "#ff7070" });
const _ln2539 = overlay.addLine({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.789, y2: 0.433, color: "#ff7070" });
const _ln2540 = overlay.addLine({ mode: "scaled", x1: 0.789, y1: 0.433, x2: 0.792, y2: 0.428, color: "#ff7070" });
const _ln2541 = overlay.addLine({ mode: "scaled", x1: 0.792, y1: 0.428, x2: 0.794, y2: 0.423, color: "#ff7070" });
const _ln2542 = overlay.addLine({ mode: "scaled", x1: 0.794, y1: 0.423, x2: 0.8, y2: 0.413, color: "#ff7070" });
const _ln2543 = overlay.addLine({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.806, y2: 0.423, color: "#ff7070" });
const _ln2544 = overlay.addLine({ mode: "scaled", x1: 0.806, y1: 0.423, x2: 0.808, y2: 0.428, color: "#ff7070" });
const _ln2545 = overlay.addLine({ mode: "scaled", x1: 0.808, y1: 0.428, x2: 0.811, y2: 0.433, color: "#ff7070" });
const _ln2546 = overlay.addLine({ mode: "scaled", x1: 0.811, y1: 0.433, x2: 0.817, y2: 0.442, color: "#ff7070" });
const _ln2547 = overlay.addLine({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.828, y2: 0.442, color: "#ff7070" });
const _ln2548 = overlay.addLine({ mode: "scaled", x1: 0.828, y1: 0.442, x2: 0.833, y2: 0.442, color: "#ff7070" });
const _ln2549 = overlay.addLine({ mode: "scaled", x1: 0.833, y1: 0.442, x2: 0.839, y2: 0.442, color: "#ff7070" });
const _ln2550 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.442, x2: 0.85, y2: 0.442, color: "#ff7070" });
const _ln2551 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.442, x2: 0.844, y2: 0.452, color: "#ff7070" });
const _ln2552 = overlay.addLine({ mode: "scaled", x1: 0.844, y1: 0.452, x2: 0.842, y2: 0.457, color: "#ff7070" });
const _ln2553 = overlay.addLine({ mode: "scaled", x1: 0.842, y1: 0.457, x2: 0.839, y2: 0.462, color: "#ff7070" });
const _ln2554 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.462, x2: 0.833, y2: 0.471, color: "#ff7070" });
const _ln2555 = overlay.addLine({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.839, y2: 0.481, color: "#ff7070" });
const _ln2556 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.481, x2: 0.842, y2: 0.486, color: "#ff7070" });
const _ln2557 = overlay.addLine({ mode: "scaled", x1: 0.842, y1: 0.486, x2: 0.844, y2: 0.49, color: "#ff7070" });
const _ln2558 = overlay.addLine({ mode: "scaled", x1: 0.844, y1: 0.49, x2: 0.85, y2: 0.5, color: "#ff7070" });
const _ln2559 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.861, y2: 0.5, color: "#ff7070" });
const _ln2560 = overlay.addLine({ mode: "scaled", x1: 0.861, y1: 0.5, x2: 0.867, y2: 0.5, color: "#ff7070" });
const _ln2561 = overlay.addLine({ mode: "scaled", x1: 0.867, y1: 0.5, x2: 0.872, y2: 0.5, color: "#ff7070" });
const _ln2562 = overlay.addLine({ mode: "scaled", x1: 0.872, y1: 0.5, x2: 0.883, y2: 0.5, color: "#ff7070" });
const _ln2563 = overlay.addLine({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.889, y2: 0.49, color: "#ff7070" });
const _ln2564 = overlay.addLine({ mode: "scaled", x1: 0.889, y1: 0.49, x2: 0.892, y2: 0.486, color: "#ff7070" });
const _ln2565 = overlay.addLine({ mode: "scaled", x1: 0.892, y1: 0.486, x2: 0.894, y2: 0.481, color: "#ff7070" });
const _ln2566 = overlay.addLine({ mode: "scaled", x1: 0.894, y1: 0.481, x2: 0.9, y2: 0.471, color: "#ff7070" });
const _ln2567 = overlay.addLine({ mode: "scaled", x1: 0.9, y1: 0.471, x2: 0.906, y2: 0.481, color: "#ff7070" });
const _ln2568 = overlay.addLine({ mode: "scaled", x1: 0.906, y1: 0.481, x2: 0.908, y2: 0.486, color: "#ff7070" });
const _ln2569 = overlay.addLine({ mode: "scaled", x1: 0.908, y1: 0.486, x2: 0.911, y2: 0.49, color: "#ff7070" });
const _ln2570 = overlay.addLine({ mode: "scaled", x1: 0.911, y1: 0.49, x2: 0.917, y2: 0.5, color: "#ff7070" });
const _ln2571 = overlay.addLine({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.928, y2: 0.5, color: "#ff7070" });
const _ln2572 = overlay.addLine({ mode: "scaled", x1: 0.928, y1: 0.5, x2: 0.933, y2: 0.5, color: "#ff7070" });
const _ln2573 = overlay.addLine({ mode: "scaled", x1: 0.933, y1: 0.5, x2: 0.939, y2: 0.5, color: "#ff7070" });
const _ln2574 = overlay.addLine({ mode: "scaled", x1: 0.939, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ff7070" });
await Promise.all([
  _ln2319.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.061, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2320.morphTo({ mode: "scaled", x1: 0.061, y1: 0.5, x2: 0.067, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2321.morphTo({ mode: "scaled", x1: 0.067, y1: 0.49, x2: 0.072, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2322.morphTo({ mode: "scaled", x1: 0.072, y1: 0.5, x2: 0.083, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2323.morphTo({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.089, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2324.morphTo({ mode: "scaled", x1: 0.089, y1: 0.49, x2: 0.083, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2325.morphTo({ mode: "scaled", x1: 0.083, y1: 0.481, x2: 0.094, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2326.morphTo({ mode: "scaled", x1: 0.094, y1: 0.481, x2: 0.1, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2327.morphTo({ mode: "scaled", x1: 0.1, y1: 0.471, x2: 0.106, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2328.morphTo({ mode: "scaled", x1: 0.106, y1: 0.481, x2: 0.117, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2329.morphTo({ mode: "scaled", x1: 0.117, y1: 0.481, x2: 0.111, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2330.morphTo({ mode: "scaled", x1: 0.111, y1: 0.49, x2: 0.117, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2331.morphTo({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.128, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2332.morphTo({ mode: "scaled", x1: 0.128, y1: 0.5, x2: 0.133, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2333.morphTo({ mode: "scaled", x1: 0.133, y1: 0.49, x2: 0.139, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2334.morphTo({ mode: "scaled", x1: 0.139, y1: 0.5, x2: 0.15, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2335.morphTo({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.156, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2336.morphTo({ mode: "scaled", x1: 0.156, y1: 0.49, x2: 0.15, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2337.morphTo({ mode: "scaled", x1: 0.15, y1: 0.481, x2: 0.161, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2338.morphTo({ mode: "scaled", x1: 0.161, y1: 0.481, x2: 0.167, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2339.morphTo({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.161, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2340.morphTo({ mode: "scaled", x1: 0.161, y1: 0.462, x2: 0.15, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2341.morphTo({ mode: "scaled", x1: 0.15, y1: 0.462, x2: 0.156, y2: 0.452 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2342.morphTo({ mode: "scaled", x1: 0.156, y1: 0.452, x2: 0.15, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2343.morphTo({ mode: "scaled", x1: 0.15, y1: 0.442, x2: 0.161, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2344.morphTo({ mode: "scaled", x1: 0.161, y1: 0.442, x2: 0.167, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2345.morphTo({ mode: "scaled", x1: 0.167, y1: 0.433, x2: 0.172, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2346.morphTo({ mode: "scaled", x1: 0.172, y1: 0.442, x2: 0.183, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2347.morphTo({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.189, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2348.morphTo({ mode: "scaled", x1: 0.189, y1: 0.433, x2: 0.183, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2349.morphTo({ mode: "scaled", x1: 0.183, y1: 0.423, x2: 0.194, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2350.morphTo({ mode: "scaled", x1: 0.194, y1: 0.423, x2: 0.2, y2: 0.413 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2351.morphTo({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.206, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2352.morphTo({ mode: "scaled", x1: 0.206, y1: 0.423, x2: 0.217, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2353.morphTo({ mode: "scaled", x1: 0.217, y1: 0.423, x2: 0.211, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2354.morphTo({ mode: "scaled", x1: 0.211, y1: 0.433, x2: 0.217, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2355.morphTo({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.228, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2356.morphTo({ mode: "scaled", x1: 0.228, y1: 0.442, x2: 0.233, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2357.morphTo({ mode: "scaled", x1: 0.233, y1: 0.433, x2: 0.239, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2358.morphTo({ mode: "scaled", x1: 0.239, y1: 0.442, x2: 0.25, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2359.morphTo({ mode: "scaled", x1: 0.25, y1: 0.442, x2: 0.244, y2: 0.452 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2360.morphTo({ mode: "scaled", x1: 0.244, y1: 0.452, x2: 0.25, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2361.morphTo({ mode: "scaled", x1: 0.25, y1: 0.462, x2: 0.239, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2362.morphTo({ mode: "scaled", x1: 0.239, y1: 0.462, x2: 0.233, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2363.morphTo({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.239, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2364.morphTo({ mode: "scaled", x1: 0.239, y1: 0.481, x2: 0.25, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2365.morphTo({ mode: "scaled", x1: 0.25, y1: 0.481, x2: 0.244, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2366.morphTo({ mode: "scaled", x1: 0.244, y1: 0.49, x2: 0.25, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2367.morphTo({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.261, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2368.morphTo({ mode: "scaled", x1: 0.261, y1: 0.5, x2: 0.267, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2369.morphTo({ mode: "scaled", x1: 0.267, y1: 0.49, x2: 0.272, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2370.morphTo({ mode: "scaled", x1: 0.272, y1: 0.5, x2: 0.283, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2371.morphTo({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.289, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2372.morphTo({ mode: "scaled", x1: 0.289, y1: 0.49, x2: 0.283, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2373.morphTo({ mode: "scaled", x1: 0.283, y1: 0.481, x2: 0.294, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2374.morphTo({ mode: "scaled", x1: 0.294, y1: 0.481, x2: 0.3, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2375.morphTo({ mode: "scaled", x1: 0.3, y1: 0.471, x2: 0.306, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2376.morphTo({ mode: "scaled", x1: 0.306, y1: 0.481, x2: 0.317, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2377.morphTo({ mode: "scaled", x1: 0.317, y1: 0.481, x2: 0.311, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2378.morphTo({ mode: "scaled", x1: 0.311, y1: 0.49, x2: 0.317, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2379.morphTo({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.328, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2380.morphTo({ mode: "scaled", x1: 0.328, y1: 0.5, x2: 0.333, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2381.morphTo({ mode: "scaled", x1: 0.333, y1: 0.49, x2: 0.339, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2382.morphTo({ mode: "scaled", x1: 0.339, y1: 0.5, x2: 0.35, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2383.morphTo({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.356, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2384.morphTo({ mode: "scaled", x1: 0.356, y1: 0.49, x2: 0.35, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2385.morphTo({ mode: "scaled", x1: 0.35, y1: 0.481, x2: 0.361, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2386.morphTo({ mode: "scaled", x1: 0.361, y1: 0.481, x2: 0.367, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2387.morphTo({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.361, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2388.morphTo({ mode: "scaled", x1: 0.361, y1: 0.462, x2: 0.35, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2389.morphTo({ mode: "scaled", x1: 0.35, y1: 0.462, x2: 0.356, y2: 0.452 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2390.morphTo({ mode: "scaled", x1: 0.356, y1: 0.452, x2: 0.35, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2391.morphTo({ mode: "scaled", x1: 0.35, y1: 0.442, x2: 0.361, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2392.morphTo({ mode: "scaled", x1: 0.361, y1: 0.442, x2: 0.367, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2393.morphTo({ mode: "scaled", x1: 0.367, y1: 0.433, x2: 0.372, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2394.morphTo({ mode: "scaled", x1: 0.372, y1: 0.442, x2: 0.383, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2395.morphTo({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.389, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2396.morphTo({ mode: "scaled", x1: 0.389, y1: 0.433, x2: 0.383, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2397.morphTo({ mode: "scaled", x1: 0.383, y1: 0.423, x2: 0.394, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2398.morphTo({ mode: "scaled", x1: 0.394, y1: 0.423, x2: 0.4, y2: 0.413 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2399.morphTo({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.394, y2: 0.404 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2400.morphTo({ mode: "scaled", x1: 0.394, y1: 0.404, x2: 0.383, y2: 0.404 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2401.morphTo({ mode: "scaled", x1: 0.383, y1: 0.404, x2: 0.389, y2: 0.394 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2402.morphTo({ mode: "scaled", x1: 0.389, y1: 0.394, x2: 0.383, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2403.morphTo({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.372, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2404.morphTo({ mode: "scaled", x1: 0.372, y1: 0.385, x2: 0.367, y2: 0.394 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2405.morphTo({ mode: "scaled", x1: 0.367, y1: 0.394, x2: 0.361, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2406.morphTo({ mode: "scaled", x1: 0.361, y1: 0.385, x2: 0.35, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2407.morphTo({ mode: "scaled", x1: 0.35, y1: 0.385, x2: 0.356, y2: 0.375 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2408.morphTo({ mode: "scaled", x1: 0.356, y1: 0.375, x2: 0.35, y2: 0.365 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2409.morphTo({ mode: "scaled", x1: 0.35, y1: 0.365, x2: 0.361, y2: 0.365 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2410.morphTo({ mode: "scaled", x1: 0.361, y1: 0.365, x2: 0.367, y2: 0.356 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2411.morphTo({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.361, y2: 0.346 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2412.morphTo({ mode: "scaled", x1: 0.361, y1: 0.346, x2: 0.35, y2: 0.346 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2413.morphTo({ mode: "scaled", x1: 0.35, y1: 0.346, x2: 0.356, y2: 0.336 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2414.morphTo({ mode: "scaled", x1: 0.356, y1: 0.336, x2: 0.35, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2415.morphTo({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.361, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2416.morphTo({ mode: "scaled", x1: 0.361, y1: 0.327, x2: 0.367, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2417.morphTo({ mode: "scaled", x1: 0.367, y1: 0.317, x2: 0.372, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2418.morphTo({ mode: "scaled", x1: 0.372, y1: 0.327, x2: 0.383, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2419.morphTo({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.389, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2420.morphTo({ mode: "scaled", x1: 0.389, y1: 0.317, x2: 0.383, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2421.morphTo({ mode: "scaled", x1: 0.383, y1: 0.308, x2: 0.394, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2422.morphTo({ mode: "scaled", x1: 0.394, y1: 0.308, x2: 0.4, y2: 0.298 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2423.morphTo({ mode: "scaled", x1: 0.4, y1: 0.298, x2: 0.406, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2424.morphTo({ mode: "scaled", x1: 0.406, y1: 0.308, x2: 0.417, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2425.morphTo({ mode: "scaled", x1: 0.417, y1: 0.308, x2: 0.411, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2426.morphTo({ mode: "scaled", x1: 0.411, y1: 0.317, x2: 0.417, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2427.morphTo({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.428, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2428.morphTo({ mode: "scaled", x1: 0.428, y1: 0.327, x2: 0.433, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2429.morphTo({ mode: "scaled", x1: 0.433, y1: 0.317, x2: 0.439, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2430.morphTo({ mode: "scaled", x1: 0.439, y1: 0.327, x2: 0.45, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2431.morphTo({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.456, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2432.morphTo({ mode: "scaled", x1: 0.456, y1: 0.317, x2: 0.45, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2433.morphTo({ mode: "scaled", x1: 0.45, y1: 0.308, x2: 0.461, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2434.morphTo({ mode: "scaled", x1: 0.461, y1: 0.308, x2: 0.467, y2: 0.298 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2435.morphTo({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.461, y2: 0.288 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2436.morphTo({ mode: "scaled", x1: 0.461, y1: 0.288, x2: 0.45, y2: 0.288 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2437.morphTo({ mode: "scaled", x1: 0.45, y1: 0.288, x2: 0.456, y2: 0.279 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2438.morphTo({ mode: "scaled", x1: 0.456, y1: 0.279, x2: 0.45, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2439.morphTo({ mode: "scaled", x1: 0.45, y1: 0.269, x2: 0.461, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2440.morphTo({ mode: "scaled", x1: 0.461, y1: 0.269, x2: 0.467, y2: 0.259 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2441.morphTo({ mode: "scaled", x1: 0.467, y1: 0.259, x2: 0.472, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2442.morphTo({ mode: "scaled", x1: 0.472, y1: 0.269, x2: 0.483, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2443.morphTo({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.489, y2: 0.259 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2444.morphTo({ mode: "scaled", x1: 0.489, y1: 0.259, x2: 0.483, y2: 0.25 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2445.morphTo({ mode: "scaled", x1: 0.483, y1: 0.25, x2: 0.494, y2: 0.25 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2446.morphTo({ mode: "scaled", x1: 0.494, y1: 0.25, x2: 0.5, y2: 0.24 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2447.morphTo({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.506, y2: 0.25 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2448.morphTo({ mode: "scaled", x1: 0.506, y1: 0.25, x2: 0.517, y2: 0.25 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2449.morphTo({ mode: "scaled", x1: 0.517, y1: 0.25, x2: 0.511, y2: 0.259 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2450.morphTo({ mode: "scaled", x1: 0.511, y1: 0.259, x2: 0.517, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2451.morphTo({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.528, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2452.morphTo({ mode: "scaled", x1: 0.528, y1: 0.269, x2: 0.533, y2: 0.259 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2453.morphTo({ mode: "scaled", x1: 0.533, y1: 0.259, x2: 0.539, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2454.morphTo({ mode: "scaled", x1: 0.539, y1: 0.269, x2: 0.55, y2: 0.269 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2455.morphTo({ mode: "scaled", x1: 0.55, y1: 0.269, x2: 0.544, y2: 0.279 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2456.morphTo({ mode: "scaled", x1: 0.544, y1: 0.279, x2: 0.55, y2: 0.288 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2457.morphTo({ mode: "scaled", x1: 0.55, y1: 0.288, x2: 0.539, y2: 0.288 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2458.morphTo({ mode: "scaled", x1: 0.539, y1: 0.288, x2: 0.533, y2: 0.298 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2459.morphTo({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.539, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2460.morphTo({ mode: "scaled", x1: 0.539, y1: 0.308, x2: 0.55, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2461.morphTo({ mode: "scaled", x1: 0.55, y1: 0.308, x2: 0.544, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2462.morphTo({ mode: "scaled", x1: 0.544, y1: 0.317, x2: 0.55, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2463.morphTo({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.561, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2464.morphTo({ mode: "scaled", x1: 0.561, y1: 0.327, x2: 0.567, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2465.morphTo({ mode: "scaled", x1: 0.567, y1: 0.317, x2: 0.572, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2466.morphTo({ mode: "scaled", x1: 0.572, y1: 0.327, x2: 0.583, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2467.morphTo({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.589, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2468.morphTo({ mode: "scaled", x1: 0.589, y1: 0.317, x2: 0.583, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2469.morphTo({ mode: "scaled", x1: 0.583, y1: 0.308, x2: 0.594, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2470.morphTo({ mode: "scaled", x1: 0.594, y1: 0.308, x2: 0.6, y2: 0.298 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2471.morphTo({ mode: "scaled", x1: 0.6, y1: 0.298, x2: 0.606, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2472.morphTo({ mode: "scaled", x1: 0.606, y1: 0.308, x2: 0.617, y2: 0.308 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2473.morphTo({ mode: "scaled", x1: 0.617, y1: 0.308, x2: 0.611, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2474.morphTo({ mode: "scaled", x1: 0.611, y1: 0.317, x2: 0.617, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2475.morphTo({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.628, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2476.morphTo({ mode: "scaled", x1: 0.628, y1: 0.327, x2: 0.633, y2: 0.317 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2477.morphTo({ mode: "scaled", x1: 0.633, y1: 0.317, x2: 0.639, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2478.morphTo({ mode: "scaled", x1: 0.639, y1: 0.327, x2: 0.65, y2: 0.327 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2479.morphTo({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.644, y2: 0.336 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2480.morphTo({ mode: "scaled", x1: 0.644, y1: 0.336, x2: 0.65, y2: 0.346 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2481.morphTo({ mode: "scaled", x1: 0.65, y1: 0.346, x2: 0.639, y2: 0.346 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2482.morphTo({ mode: "scaled", x1: 0.639, y1: 0.346, x2: 0.633, y2: 0.356 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2483.morphTo({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.639, y2: 0.365 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2484.morphTo({ mode: "scaled", x1: 0.639, y1: 0.365, x2: 0.65, y2: 0.365 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2485.morphTo({ mode: "scaled", x1: 0.65, y1: 0.365, x2: 0.644, y2: 0.375 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2486.morphTo({ mode: "scaled", x1: 0.644, y1: 0.375, x2: 0.65, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2487.morphTo({ mode: "scaled", x1: 0.65, y1: 0.385, x2: 0.639, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2488.morphTo({ mode: "scaled", x1: 0.639, y1: 0.385, x2: 0.633, y2: 0.394 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2489.morphTo({ mode: "scaled", x1: 0.633, y1: 0.394, x2: 0.628, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2490.morphTo({ mode: "scaled", x1: 0.628, y1: 0.385, x2: 0.617, y2: 0.385 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2491.morphTo({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.611, y2: 0.394 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2492.morphTo({ mode: "scaled", x1: 0.611, y1: 0.394, x2: 0.617, y2: 0.404 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2493.morphTo({ mode: "scaled", x1: 0.617, y1: 0.404, x2: 0.606, y2: 0.404 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2494.morphTo({ mode: "scaled", x1: 0.606, y1: 0.404, x2: 0.6, y2: 0.413 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2495.morphTo({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.606, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2496.morphTo({ mode: "scaled", x1: 0.606, y1: 0.423, x2: 0.617, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2497.morphTo({ mode: "scaled", x1: 0.617, y1: 0.423, x2: 0.611, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2498.morphTo({ mode: "scaled", x1: 0.611, y1: 0.433, x2: 0.617, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2499.morphTo({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.628, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2500.morphTo({ mode: "scaled", x1: 0.628, y1: 0.442, x2: 0.633, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2501.morphTo({ mode: "scaled", x1: 0.633, y1: 0.433, x2: 0.639, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2502.morphTo({ mode: "scaled", x1: 0.639, y1: 0.442, x2: 0.65, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2503.morphTo({ mode: "scaled", x1: 0.65, y1: 0.442, x2: 0.644, y2: 0.452 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2504.morphTo({ mode: "scaled", x1: 0.644, y1: 0.452, x2: 0.65, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2505.morphTo({ mode: "scaled", x1: 0.65, y1: 0.462, x2: 0.639, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2506.morphTo({ mode: "scaled", x1: 0.639, y1: 0.462, x2: 0.633, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2507.morphTo({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.639, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2508.morphTo({ mode: "scaled", x1: 0.639, y1: 0.481, x2: 0.65, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2509.morphTo({ mode: "scaled", x1: 0.65, y1: 0.481, x2: 0.644, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2510.morphTo({ mode: "scaled", x1: 0.644, y1: 0.49, x2: 0.65, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2511.morphTo({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.661, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2512.morphTo({ mode: "scaled", x1: 0.661, y1: 0.5, x2: 0.667, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2513.morphTo({ mode: "scaled", x1: 0.667, y1: 0.49, x2: 0.672, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2514.morphTo({ mode: "scaled", x1: 0.672, y1: 0.5, x2: 0.683, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2515.morphTo({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.689, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2516.morphTo({ mode: "scaled", x1: 0.689, y1: 0.49, x2: 0.683, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2517.morphTo({ mode: "scaled", x1: 0.683, y1: 0.481, x2: 0.694, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2518.morphTo({ mode: "scaled", x1: 0.694, y1: 0.481, x2: 0.7, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2519.morphTo({ mode: "scaled", x1: 0.7, y1: 0.471, x2: 0.706, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2520.morphTo({ mode: "scaled", x1: 0.706, y1: 0.481, x2: 0.717, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2521.morphTo({ mode: "scaled", x1: 0.717, y1: 0.481, x2: 0.711, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2522.morphTo({ mode: "scaled", x1: 0.711, y1: 0.49, x2: 0.717, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2523.morphTo({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.728, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2524.morphTo({ mode: "scaled", x1: 0.728, y1: 0.5, x2: 0.733, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2525.morphTo({ mode: "scaled", x1: 0.733, y1: 0.49, x2: 0.739, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2526.morphTo({ mode: "scaled", x1: 0.739, y1: 0.5, x2: 0.75, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2527.morphTo({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.756, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2528.morphTo({ mode: "scaled", x1: 0.756, y1: 0.49, x2: 0.75, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2529.morphTo({ mode: "scaled", x1: 0.75, y1: 0.481, x2: 0.761, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2530.morphTo({ mode: "scaled", x1: 0.761, y1: 0.481, x2: 0.767, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2531.morphTo({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.761, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2532.morphTo({ mode: "scaled", x1: 0.761, y1: 0.462, x2: 0.75, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2533.morphTo({ mode: "scaled", x1: 0.75, y1: 0.462, x2: 0.756, y2: 0.452 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2534.morphTo({ mode: "scaled", x1: 0.756, y1: 0.452, x2: 0.75, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2535.morphTo({ mode: "scaled", x1: 0.75, y1: 0.442, x2: 0.761, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2536.morphTo({ mode: "scaled", x1: 0.761, y1: 0.442, x2: 0.767, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2537.morphTo({ mode: "scaled", x1: 0.767, y1: 0.433, x2: 0.772, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2538.morphTo({ mode: "scaled", x1: 0.772, y1: 0.442, x2: 0.783, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2539.morphTo({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.789, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2540.morphTo({ mode: "scaled", x1: 0.789, y1: 0.433, x2: 0.783, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2541.morphTo({ mode: "scaled", x1: 0.783, y1: 0.423, x2: 0.794, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2542.morphTo({ mode: "scaled", x1: 0.794, y1: 0.423, x2: 0.8, y2: 0.413 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2543.morphTo({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.806, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2544.morphTo({ mode: "scaled", x1: 0.806, y1: 0.423, x2: 0.817, y2: 0.423 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2545.morphTo({ mode: "scaled", x1: 0.817, y1: 0.423, x2: 0.811, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2546.morphTo({ mode: "scaled", x1: 0.811, y1: 0.433, x2: 0.817, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2547.morphTo({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.828, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2548.morphTo({ mode: "scaled", x1: 0.828, y1: 0.442, x2: 0.833, y2: 0.433 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2549.morphTo({ mode: "scaled", x1: 0.833, y1: 0.433, x2: 0.839, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2550.morphTo({ mode: "scaled", x1: 0.839, y1: 0.442, x2: 0.85, y2: 0.442 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2551.morphTo({ mode: "scaled", x1: 0.85, y1: 0.442, x2: 0.844, y2: 0.452 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2552.morphTo({ mode: "scaled", x1: 0.844, y1: 0.452, x2: 0.85, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2553.morphTo({ mode: "scaled", x1: 0.85, y1: 0.462, x2: 0.839, y2: 0.462 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2554.morphTo({ mode: "scaled", x1: 0.839, y1: 0.462, x2: 0.833, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2555.morphTo({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.839, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2556.morphTo({ mode: "scaled", x1: 0.839, y1: 0.481, x2: 0.85, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2557.morphTo({ mode: "scaled", x1: 0.85, y1: 0.481, x2: 0.844, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2558.morphTo({ mode: "scaled", x1: 0.844, y1: 0.49, x2: 0.85, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2559.morphTo({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.861, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2560.morphTo({ mode: "scaled", x1: 0.861, y1: 0.5, x2: 0.867, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2561.morphTo({ mode: "scaled", x1: 0.867, y1: 0.49, x2: 0.872, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2562.morphTo({ mode: "scaled", x1: 0.872, y1: 0.5, x2: 0.883, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2563.morphTo({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.889, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2564.morphTo({ mode: "scaled", x1: 0.889, y1: 0.49, x2: 0.883, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2565.morphTo({ mode: "scaled", x1: 0.883, y1: 0.481, x2: 0.894, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2566.morphTo({ mode: "scaled", x1: 0.894, y1: 0.481, x2: 0.9, y2: 0.471 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2567.morphTo({ mode: "scaled", x1: 0.9, y1: 0.471, x2: 0.906, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2568.morphTo({ mode: "scaled", x1: 0.906, y1: 0.481, x2: 0.917, y2: 0.481 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2569.morphTo({ mode: "scaled", x1: 0.917, y1: 0.481, x2: 0.911, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2570.morphTo({ mode: "scaled", x1: 0.911, y1: 0.49, x2: 0.917, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2571.morphTo({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.928, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2572.morphTo({ mode: "scaled", x1: 0.928, y1: 0.5, x2: 0.933, y2: 0.49 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2573.morphTo({ mode: "scaled", x1: 0.933, y1: 0.49, x2: 0.939, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
  _ln2574.morphTo({ mode: "scaled", x1: 0.939, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 0.200, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "XaoS can generate a different\ncategory of fractals - called\nescape time fractals.",
  "cs": "XaoS je ale program\npro výpočet jiného typu fraktálů -\nznámych jako escape time fractals",
  "de": "XaoS kann Fraktale erzeugen,\ndie einer anderen Kategorie angehören\nund Fliehzeit-Fraktale genannt werden.",
  "es": "XaoS puede generar una categoría\ndistinta de fractales, llamada \n\"Fractales fuera de tiempo\" (Escape\n Time Fractals).",
  "fr": "XaoS peut générer une catégorie\ndifférente de fractales - appelées ici\nfractales à temps de fuite.",
  "hu": "A XaoS programmal más típusú\nfraktálok gyárthatók:\naz ún. szökési sebességen\nalapuló fraktálok.",
  "it": "XaoS può generare una diversa\ncategoria di frattali, chiamati\nfrattali con tempo di fuga.",
  "pt": "O XaoS pode gerar uma categoria\ndiferente de fractais - chamados\nfractais escape time.",
  "ro": "XaoS poate genera o alta\ncategorie de fractali - numiti\nfractali escape time.",
  "ru": "XaoS может генерировать другую\nкатегорию фракталов - так\nназываемые фракталы побега времени.",
  "ar": "يمكن لـ XaoS توليد فئة مختلفة\nمن الفركتلات - تُسمى\nفركتلات زمن الهروب.",
  "bn": "XaoS ভিন্ন ধরনের ফ্র্যাক্টাল তৈরি করে -\nযাদের বলা হয় এস্কেপ-টাইম ফ্র্যাক্টাল।",
  "he": "XaoS יכולה ליצור קטגוריה אחרת\nשל פרקטלים - הנקראים\nפרקטלי זמן-בריחה.",
  "hi": "XaoS एक अलग श्रेणी के फ्रैक्टल\nबना सकता है - जिन्हें\nएस्केप टाइम फ्रैक्टल कहते हैं।",
  "hy": "XaoS-ը կարող է ստեղծել մեկ այլ\nտեսակի ֆրակտալներ՝ փախուստի\nժամանակի ֆրակտալներ։",
  "id": "XaoS dapat membuat kategori fraktal lain\nyang disebut fraktal waktu lolos\n(escape time fractals).",
  "is": "XaoS getur búið til annan flokk\nfraktala – svokallaða\nflóttatímafraktala.",
  "ja": "XaoSはこれとは別の種類、\n「脱出時間フラクタル」と呼ばれる\nフラクタルを生成できます。",
  "ko": "XaoS는 다른 종류의 프랙탈,\n즉 탈출 시간 프랙탈을\n생성할 수 있습니다.",
  "nl": "XaoS genereert een andere categorie:\nzogenoemde ontsnappingstijdfractals.",
  "pl": "XaoS potrafi generować inną kategorię\nfraktali — tak zwane fraktale\nczasu ucieczki.",
  "sk": "XaoS dokáže generovať inú kategóriu\nfraktálov – takzvané fraktály\ns únikovým časom.",
  "sr": "XaoS ствара другу категорију\nфрактала – такозване фрактале\nвремена бекства.",
  "sv": "XaoS kan skapa en annan kategori\nav fraktaler – så kallade\nflykttidsfraktaler.",
  "tr": "XaoS farklı bir fraktal kategorisi\nüretebilir: kaçış zamanlı fraktallar.",
  "uk": "XaoS уміє створювати іншу категорію\nфракталів — так звані фрактали\nчасу втечі.",
  "vi": "XaoS có thể tạo một loại phân hình\nkhác - gọi là phân hình\nthời gian thoát.",
  "zh": "XaoS 可以生成另一类分形——\n称为逃逸时间分形。",
  "zh-TW": "XaoS 也能產生另一類碎形，\n稱為「逃逸時間碎形」。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "The method to generate them\nis somewhat different, but is also\nbased on using iteration.",
  "cs": "Metoda jejich generování\nje trohu odlišná, ale také založena\nna iterování",
  "de": "Die Methode diese zu erzeugen,\nunterscheidet sich von der im\nvorhergehenden Kapitel erläuterten,\nbasiert aber auch auf der Iteration\n(Wiederholung).",
  "es": "El método para generarlos es un\npoco diferente, pero también está\nbasado en el uso de la iteración.",
  "fr": "La méthode utilisée pour les\nengendrer est quelque peu différente,\nmais elle repose aussi sur un\nmécanisme d'itérations.",
  "hu": "Kicsit másképpen hozhatók\nlétre, de az eljárás lényege\nitt is az iteráció.",
  "it": "Il metodo per ottenerli è\nin qualche modo diverso, ma è basato\nanche sull'utilizzo di iterazioni.",
  "pt": "O método que os gera\né um tanto diferente, mas também é\nbaseado no uso de iterações.",
  "ro": "Metoda pentru generarea acestora\neste un pic diferita, dar se bazeaza\ntot pe iteratie.",
  "ru": "Метод их генерации несколько\nотличается, но также основан на\nиспользовании итерации.",
  "ar": "طريقة توليدها مختلفة إلى حد ما،\nلكنها تعتمد أيضاً على\nاستخدام التكرار.",
  "bn": "এগুলো তৈরির পদ্ধতি কিছুটা আলাদা,\nতবে এটিও পুনরাবৃত্তির ওপরই\nনির্ভরশীল।",
  "he": "השיטה ליצירתם שונה במקצת,\nאך גם היא מבוססת\nעל שימוש באיטרציות.",
  "hi": "इन्हें बनाने की विधि थोड़ी अलग है,\nपरंतु यह भी पुनरावृत्ति के\nउपयोग पर आधारित है।",
  "hy": "Դրանց ստեղծման մեթոդը մի փոքր\nտարբերվում է, բայց նույնպես հիմնված\nէ իտերացիայի վրա։",
  "id": "Metode pembuatannya agak berbeda,\ntetapi tetap didasarkan pada iterasi.",
  "is": "Aðferðin við að búa þá til er nokkuð\nólík en byggir einnig á ítrun.",
  "ja": "生成方法は少し異なりますが、\nやはり反復処理に基づいています。",
  "ko": "생성 방식은 약간 다르지만,\n마찬가지로 반복에 기반합니다.",
  "nl": "De berekeningsmethode is iets anders,\nmaar steunt ook op iteratie.",
  "pl": "Metoda ich generowania jest nieco\ninna, ale również opiera się\nna iteracji.",
  "sk": "Metóda ich generovania je trochu\niná, ale tiež je založená na\niterácii.",
  "sr": "Метод за њихово прављење је мало\nдругачији, али се такође заснива\nна итерацији.",
  "sv": "Metoden för att skapa dem är något\nannorlunda, men bygger också på\niteration.",
  "tr": "Bunları üretme yöntemi biraz farklıdır,\nama o da iterasyon kullanmaya dayanır.",
  "uk": "Спосіб їх створення дещо інший,\nале він теж ґрунтується\nна ітераціях.",
  "vi": "Phương pháp tạo có hơi khác,\nnhưng vẫn dựa trên phép lặp.",
  "zh": "它们的生成方法有所不同，\n但同样基于迭代。",
  "zh-TW": "產生它們的方法有些不同，\n但同樣也是基於迭代運算。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "They treat the whole screen as\na complex plane",
  "cs": "Obrazovka je považována\nza rovinu komplexních čísel",
  "de": "Betrachten wir den ganzen\nBildschirm als eine komplexe Ebene.",
  "es": "Se toma la pantalla completa como\nel plano complejo",
  "fr": "On considère l'écran tout entier\ncomme un plan complexe.",
  "hu": "Képzeljük el a számítógép képernyőjét\núgy, mintha az a komplex számsík lenne!",
  "it": "Questi frattali considerano l'intero\nschermo come un piano complesso.",
  "pt": "Eles tratam a tela toda como\num plano complexo",
  "ro": "Ei considera tot ecranul ca\nun plan complex",
  "ru": "Они трактуют весь экран как\nкомплексную плоскость",
  "ar": "إنها تعامل الشاشة بأكملها\nكمستوى مركّب.",
  "bn": "এরা পুরো পর্দাটিকে একটি\nজটিল সমতল হিসেবে ধরে।",
  "he": "הם מתייחסים למסך כולו\nכאל המישור המרוכב.",
  "hi": "ये पूरी स्क्रीन को एक समिश्र\nतल मानते हैं।",
  "hy": "Ամբողջ էկրանը դիտարկվում է որպես\nկոմպլեքս հարթություն",
  "id": "Layar diperlakukan seluruhnya sebagai\nsebuah bidang kompleks.",
  "is": "Þeir líta á allan skjáinn sem\ntvinntölusléttu.",
  "ja": "画面全体を複素平面として\n扱います。",
  "ko": "화면 전체를 복소평면으로\n다룹니다.",
  "nl": "Ze behandelen het hele scherm als\neen complex vlak.",
  "pl": "Traktuje ona cały ekran jako\npłaszczyznę zespoloną.",
  "sk": "Celú obrazovku považujú za\nkomplexnú rovinu.",
  "sr": "Они читав екран посматрају као\nкомплексну раван.",
  "sv": "De betraktar hela skärmen som\nett komplext talplan.",
  "tr": "Tüm ekranı karmaşık bir düzlem\nolarak ele alırlar",
  "uk": "Вони розглядають увесь екран\nяк комплексну площину.",
  "vi": "Chúng xem toàn bộ màn hình\nnhư một mặt phẳng phức.",
  "zh": "它们把整个屏幕当作\n一个复平面。",
  "zh-TW": "它們將整個畫面視為\n一個複數平面。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "The real axis is placed horizontally",
  "cs": "Reálná osa je horizontálně",
  "de": "Die reelle Achse ist\nhorizontal orientiert.",
  "es": "El eje real es colocado horizontalmente",
  "fr": "L'axe réel est placé horizontalement",
  "hu": "A valós tengely (a szokásos\nszámegyenes) vízszintesen,",
  "it": "L'asse reale è posto orizzontalmente",
  "pt": "O eixo real se encontra horizontalmente",
  "ro": "Axa reala este plasata orizontal",
  "ru": "Реальная ось расположена горизонтально",
  "ar": "يوضع المحور الحقيقي أفقياً",
  "bn": "বাস্তব অক্ষটি আনুভূমিকভাবে থাকে",
  "he": "הציר הממשי מונח אופקית",
  "hi": "वास्तविक अक्ष क्षैतिज रूप से रखा है",
  "hy": "Իրական առանցքը հորիզոնական է,",
  "id": "Sumbu riil diletakkan secara horizontal",
  "is": "Raunásinn liggur lárétt",
  "ja": "横方向が実軸、",
  "ko": "실수축은 가로 방향에,",
  "nl": "De reële as loopt horizontaal",
  "pl": "Oś rzeczywista biegnie poziomo,",
  "sk": "Reálna os je umiestnená vodorovne",
  "sr": "Реална оса је постављена водоравно,",
  "sv": "Den reella axeln ligger horisontellt",
  "tr": "Reel eksen yatay olarak yerleştirilir",
  "uk": "Дійсна вісь розташована горизонтально,",
  "vi": "Trục thực nằm ngang",
  "zh": "实轴水平放置，",
  "zh-TW": "實軸水平放置，",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
const _ln2575 = overlay.addLine({ mode: "complex", x1: "-3", y1: "0", x2: "-3", y2: "0", color: "#ff7070" });
await _ln2575.morphTo({ mode: "complex", x1: "-3", y1: "0", x2: "2", y2: "0" }, { duration: 1.000, easing: ease.smoothInOut });
await sleep(1.000);
overlay.setSubtitle({
  "en": "and the imaginary is placed vertically",
  "cs": "a imaginární vertikálně",
  "de": "Die imaginäre Achse ist\nvertikal orientiert.",
  "es": "y el eje imaginario es colocado \nverticalmente.",
  "fr": "et l'axe imaginaire verticalement.",
  "hu": "a képzetes tengely függőlegesen\nhelyezkedik el.",
  "it": "e quello immaginario verticalmente.",
  "pt": "e o imaginário verticalmente",
  "ro": "si cea imaginara este plasata vertical",
  "ru": "а мнимая расположена вертикально",
  "ar": "والمحور التخيلي رأسياً.",
  "bn": "এবং কাল্পনিক অক্ষটি উল্লম্বভাবে থাকে।",
  "he": "והציר המדומה מונח אנכית.",
  "hi": "और काल्पनिक अक्ष ऊर्ध्वाधर रूप से।",
  "hy": "իսկ կեղծ առանցքը՝ ուղղահայաց",
  "id": "dan sumbu imajiner secara vertikal.",
  "is": "og þverásinn liggur lóðrétt.",
  "ja": "縦方向が虚軸です。",
  "ko": "허수축은 세로 방향에 놓입니다.",
  "nl": "en de imaginaire as verticaal.",
  "pl": "a urojona — pionowo.",
  "sk": "a imaginárna os zvislo.",
  "sr": "а имагинарна усправно.",
  "sv": "och den imaginära vertikalt.",
  "tr": "sanal eksen ise dikey olarak",
  "uk": "а уявна — вертикально.",
  "vi": "và trục ảo nằm dọc.",
  "zh": "虚轴垂直放置。",
  "zh-TW": "虛軸則垂直放置。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
const _ln2576 = overlay.addLine({ mode: "complex", x1: "0", y1: "-2", x2: "0", y2: "-2", color: "#ff7070" });
await _ln2576.morphTo({ mode: "complex", x1: "0", y1: "-2", x2: "0", y2: "2" }, { duration: 1.000, easing: ease.smoothInOut });
overlay.setSubtitle("", { pos: "bottom", align: "center", color: "#f5f7fc" });
await sleep(1.000);
overlay.display();
overlay.setSubtitle({
  "en": "Each point has its own orbit",
  "cs": "Každý bod má svůj orbit",
  "de": "Jeder Punkt hat sein eigenes Orbital,",
  "es": "Cada punto tiene su propia órbita.",
  "fr": "Chaque point a sa propre orbite",
  "hu": "Minden egyes ponthoz\negy-egy pálya tartozik.",
  "it": "Ogni punto possiede la sua orbita,",
  "pt": "Cada ponto tem sua p´ropria órbita",
  "ro": "Fiecare punct are propria orbita",
  "ru": "Каждая точка имеет свою орбиту.",
  "ar": "لكل نقطة مدارها الخاص.",
  "bn": "প্রতিটি বিন্দুর নিজস্ব কক্ষপথ আছে।",
  "he": "לכל נקודה יש מסלול משלה,",
  "hi": "प्रत्येक बिंदु की अपनी कक्षा होती है",
  "hy": "Յուրաքանչյուր կետ ունի իր ուղեծիրը",
  "id": "Setiap titik memiliki orbitnya sendiri.",
  "is": "Hver punktur á sína eigin braut.",
  "ja": "各点はそれぞれ自分の軌道を持ちます。",
  "ko": "각 점은 저마다의 궤도를 가집니다.",
  "nl": "Elk punt heeft zijn eigen baan.",
  "pl": "Każdy punkt ma własną orbitę,",
  "sk": "Každý bod má svoju vlastnú orbitu,",
  "sr": "Свака тачка има своју орбиту,",
  "sv": "Varje punkt har sin egen bana.",
  "tr": "Her noktanın kendi yörüngesi vardır",
  "uk": "Кожна точка має власну орбіту,",
  "vi": "Mỗi điểm có quỹ đạo riêng,",
  "zh": "每个点都有自己的轨道，",
  "zh-TW": "平面上的每個點\n都有自己的軌道。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "The trajectory of which is calculated\nusing the iterative function, f(z,c)\nwhere z is the previous position and c\nis the new position on the screen.",
  "cs": "Jehož trajektorie se vypočte\npomocí iterační funkce f(z,c),\nkde z je hodnota z předchozí iterace\na c je parametr (bod na obrazovce)",
  "de": "dessen Laufbahn durch die iterative\nFormel f(z,c) beschrieben wird, wobei\nz der Position im Orbital entspricht,\ndie der zu berechnenden voran geht,\nund c der Punkt ist, dem das Orbital\nangehört.",
  "es": "La trayectoria sobre la que se calcula\nutilizando la función iterativa, f(z,c)\ndonde z es la posición previa y c es \nla nueva posición en la pantalla.",
  "fr": "La trajectoire d'un point est calculée\nen itérant une certaine fonction f(z,c)\noù z représente la position précédente,\nz'=f(z,c) la nouvelle position, et où\nc est un paramètre (valeur donnée).",
  "hu": "Ezt a pályát az f(z,c) függvénnyel\nszámítjuk ki iteratív módon, ahol\nz a pálya előző pozícióját, c pedig\na következő pozíciót jelenti\nkomplex számban kifejezve a képernyő\nkoordináta-rendszerében.",
  "it": "la traiettoria della quale è calcolata\nusando la funzione iterativa f(z,c),\ndove z è la posizione precedente\ne c è la nuova posizione sullo schermo.",
  "pt": "A trajetória que é calculada\nutizando a função iterativa, f(z,c)\nonde z é a posição anterior e c\né a nova posição na tela.",
  "ro": "Traiectoria orbitei se calculeaza\nfolosind functia iterativa, f(z,c)\nunde z este pozitia anterioara si c\neste noua pozitie de pe ecran.",
  "ru": "Траектория которого рассчитывается\nс использованием итерационной функции,\nf(z,c), где z - предыдущая позиция, а c -\nновая позиция на экране.",
  "ar": "يُحسب مساره باستخدام الدالة\nالتكرارية f(z,c) حيث z هو الموضع\nالسابق و c هو الموضع الجديد على الشاشة.",
  "bn": "এর গতিপথ হিসাব করা হয় f(z,c) পুনরাবৃত্ত\nফাংশন দিয়ে, যেখানে z আগের অবস্থান\nএবং c পর্দায় নতুন অবস্থান।",
  "he": "שמסלולו מחושב בעזרת\nהפונקציה האיטרטיבית f(z,c),\nכאשר z הוא המיקום הקודם\nו-c הוא המיקום החדש על המסך.",
  "hi": "जिसका पथ पुनरावृत्त फलन f(z,c)\nसे गिना जाता है, जहाँ z पिछली\nस्थिति है और c स्क्रीन पर\nनई स्थिति है।",
  "hy": "Ուղեծրի հետագիծը հաշվվում է\nf(z,c) իտերացիոն ֆունկցիայով,\nորտեղ z-ը նախորդ դիրքն է,\nիսկ c-ն՝ էկրանի նոր դիրքը։",
  "id": "Lintasannya dihitung memakai fungsi\niteratif f(z,c), dengan z adalah posisi\nsebelumnya dan c posisi baru di layar.",
  "is": "Brautin er reiknuð með ítrunarfallinu\nf(z,c), þar sem z er fyrri staða og c\ner nýja staðan á skjánum.",
  "ja": "軌道は反復関数 f(z,c) で計算されます。\nzは前の位置、cは画面上の\n新しい位置（座標）です。",
  "ko": "궤도는 반복 함수 f(z,c)로 계산됩니다.\nz는 이전 위치이고, c는 화면 위의\n새로운 위치입니다.",
  "nl": "De baan wordt berekend met de iteratieve\nfunctie f(z,c), waarbij z de vorige\npositie is en c de nieuwe positie op\nhet scherm.",
  "pl": "której trajektorię oblicza się funkcją\niteracyjną f(z,c), gdzie z to poprzednia\npozycja, a c to nowa pozycja na ekranie.",
  "sk": "ktorej trajektória sa počíta pomocou\niteračnej funkcie f(z,c), kde z je\npredchádzajúca pozícia a c je nová\npozícia na obrazovke.",
  "sr": "чија се путања рачуна итеративном\nфункцијом f(z,c), где је z претходни\nположај, а c нови положај на екрану.",
  "sv": "Banans väg beräknas med den\niterativa funktionen f(z,c), där z\när föregående position och c är\nden nya positionen på skärmen.",
  "tr": "Yörüngenin izi f(z,c) iterasyon\nfonksiyonuyla hesaplanır; burada z\nönceki konum, c ise ekrandaki yeni\nkonumdur.",
  "uk": "траєкторію якої обчислює ітераційна\nфункція f(z,c), де z — попереднє\nположення, а c — нове положення\nна екрані.",
  "vi": "đường đi của nó được tính bằng\nhàm lặp f(z,c), trong đó z là\nvị trí trước và c là vị trí mới\ntrên màn hình.",
  "zh": "其轨迹通过迭代函数 f(z,c) 计算，\n其中 z 是上一次的位置，\nc 是屏幕上对应的新位置。",
  "zh-TW": "軌道軌跡是利用迭代函數 f(z,c)\n計算出來的，其中 z 是前一個位置，\nc 則是畫面上的新位置。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
await sleep(1.000);
overlay.setSubtitle({
  "en": "For example in the Mandelbrot\nset, the iterative function is z=z^2+c",
  "cs": "Například u Mandelbrotovy\nmnožiny iterační funkce je z = z^2 + c",
  "de": "Die iterative Funktion\nfür die Mandelbrotmenge lautet\nz=z^2+c.",
  "es": "Por ejemplo, en el conjunto Mandelbrot,\nla función iterativa es z=z^2+c",
  "fr": "Par exemple, dans l'ensemble de \nMandelbrot, la fonction itérative est \nf(z,c)=z^2+c.",
  "hu": "Például a Mandelbrot-halmaz esetében\naz iteratív függvény a z=z^2+c.",
  "it": "Nell'insieme di Mandelbrot, ad esempio,\nla funzione iterativa è z=z^2+c",
  "pt": "Por exemplo no conjunto Mandelbrot,\na função iterativa é z=z^2+c",
  "ro": "De exemplu pentru multimea Mandelbrot,\nfunctia iterativa este z=z^2+c",
  "ru": "Например, в множестве Мандельброта\nитерационная функция имеет вид z=z^2+c",
  "ar": "مثلاً في مجموعة Mandelbrot،\nالدالة التكرارية هي z=z^2+c",
  "bn": "যেমন Mandelbrot সেটে\nপুনরাবৃত্ত ফাংশনটি হলো z=z^2+c",
  "he": "לדוגמה, בקבוצת מנדלברוט,\nהפונקציה האיטרטיבית היא z=z^2+c",
  "hi": "उदाहरणार्थ मैंडलब्रॉट सेट में\nपुनरावृत्त फलन z=z^2+c है।",
  "hy": "Օրինակ՝ Mandelbrot-ի բազմության\nիտերացիոն ֆունկցիան է z=z^2+c",
  "id": "Misalnya pada himpunan Mandelbrot,\nfungsi iteratifnya adalah z=z^2+c",
  "is": "Í Mandelbrot-menginu er ítrunarfallið\ntil dæmis z=z^2+c.",
  "ja": "たとえばマンデルブロ集合では、\n反復関数は z=z^2+c です。",
  "ko": "예를 들어 만델브로트 집합에서\n반복 함수는 z=z^2+c입니다.",
  "nl": "Bij de Mandelbrot-verzameling is de\niteratieve functie bijvoorbeeld z=z^2+c",
  "pl": "Na przykład w zbiorze Mandelbrota\nfunkcją iteracyjną jest z=z^2+c",
  "sk": "Napríklad v Mandelbrotovej množine\nje iteračná funkcia z=z^2+c.",
  "sr": "На пример, у Манделбротовом скупу\nитеративна функција је z=z^2+c.",
  "sv": "I Mandelbrotmängden är till exempel\nden iterativa funktionen z=z^2+c.",
  "tr": "Örneğin Mandelbrot kümesinde\niterasyon fonksiyonu z=z^2+c'dir",
  "uk": "Наприклад, для множини Мандельброта\nітераційною функцією є z=z^2+c",
  "vi": "Ví dụ trong tập Mandelbrot,\nhàm lặp là z=z^2+c",
  "zh": "例如在 Mandelbrot 集中，\n迭代函数是 z=z^2+c。",
  "zh-TW": "例如在曼德布洛特集合中，\n迭代函數就是 z=z^2+c。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "In case we want to examine\npoint 0 - 0.6i",
  "cs": "například pokud se budeme\nzajímat o bod 0 - 0.6i",
  "de": "Um das Orbital, das dem Punkt\n0 - 0.6i angehört, zu untersuchen,",
  "es": "En caso de que queramos examinar\nel punto 0 - 0.6i,",
  "fr": "Supposons par exemple qu'on\nexamine le point complexe 0 - 0.6i",
  "hu": "Képzeljük el, hogy a 0-0.6i\nkomplex számhoz tartozó pályát\nakarjuk bejárni!",
  "it": "Nel caso volessimo esaminare\nil punto 0 - 0.6i,",
  "pt": "No caso de querermos examinar\no ponto 0 - 0.6i",
  "ro": "In cazul in care dorim sa studiem\npunctul 0 - 0.6i",
  "ru": "В случае если мы хотим\nпроверить точку 0 - 0,6i",
  "ar": "إذا أردنا فحص\nالنقطة 0 - 0.6i",
  "bn": "যদি আমরা 0 - 0.6i বিন্দুটি\nপরীক্ষা করতে চাই",
  "he": "אם נרצה לבחון את הנקודה\n0 - 0.6i",
  "hi": "यदि हम बिंदु 0 - 0.6i की\nजाँच करना चाहें",
  "hy": "Եթե ուզում ենք ուսումնասիրել\n0 - 0.6i կետը,",
  "id": "Jika kita ingin memeriksa titik\n0 - 0.6i,",
  "is": "Ef við viljum skoða\npunktinn 0 - 0.6i",
  "ja": "点 0 - 0.6i を調べたい場合、",
  "ko": "점 0 - 0.6i를 살펴보고 싶다면,",
  "nl": "Als we het punt 0 - 0.6i\nwillen onderzoeken,",
  "pl": "Jeśli chcemy zbadać punkt 0 - 0.6i,",
  "sk": "Ak chceme preskúmať\nbod 0 - 0.6i,",
  "sr": "Ако желимо да испитамо\nтачку 0 - 0.6i,",
  "sv": "Om vi vill undersöka\npunkten 0 - 0.6i",
  "tr": "0 - 0.6i noktasını incelemek\nistediğimizi varsayalım",
  "uk": "Якщо хочемо дослідити точку 0 - 0.6i,",
  "vi": "Giả sử ta muốn khảo sát\nđiểm 0 - 0.6i",
  "zh": "假设我们想考察\n点 0 - 0.6i，",
  "zh-TW": "假設我們想檢視\n點 0 - 0.6i，",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "We assign this parameter to c",
  "cs": "použijeme ho jako hodnotu pro\nparametr c",
  "de": "müssen wir diese komplexe Zahl c\nzuweisen.",
  "es": "asignamos este parámetro a c",
  "fr": "On assigne alors cette valeur au\nparamètre c",
  "hu": "Ezt a számot először c-be tesszük.",
  "it": "assegniamo il valore stesso a c.",
  "pt": "Nós atribuímos o parâmetro para c",
  "ro": "Atribuim acest parametru la c",
  "ru": "Мы назначаем этот параметр для с",
  "ar": "نُسند هذا المعامل إلى c.",
  "bn": "তাহলে আমরা এই মানটি c-তে বসাই।",
  "he": "נציב את הפרמטר הזה ב-c.",
  "hi": "तो हम इस पैरामीटर को c मान देते हैं।",
  "hy": "այս պարամետրը վերագրում ենք c-ին",
  "id": "kita berikan nilai ini ke parameter c.",
  "is": "gefum við c þetta gildi.",
  "ja": "この値をパラメータ c に代入します。",
  "ko": "이 매개변수를 c에 대입합니다.",
  "nl": "kennen we deze parameter toe aan c.",
  "pl": "przypisujemy tę wartość do c.",
  "sk": "priradíme tento parameter do c.",
  "sr": "додељујемо овај параметар за c.",
  "sv": "tilldelar vi denna parameter till c.",
  "tr": "Bu parametreyi c'ye atarız",
  "uk": "присвоюємо це значення параметру c.",
  "vi": "Ta gán tham số này cho c.",
  "zh": "我们把这个参数赋给 c。",
  "zh-TW": "就把這個參數指定給 c。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
const _ln2577 = overlay.addLine({ mode: "complex", x1: "-0.03", y1: "-0.63", x2: "0.03", y2: "-0.57", color: "#f5f7fc" });
const _ln2578 = overlay.addLine({ mode: "complex", x1: "0.03", y1: "-0.63", x2: "-0.03", y2: "-0.57", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "Iteration of the orbit\nstarts at z=0+0i",
  "cs": "Orbit vždy začíná na pozici\nz = 0 + 0i",
  "de": "Das Orbital beginnt bei\nz = 0 + 0.6i",
  "es": "la iteración de la órbita comienza\nen z= 0 + 0i",
  "fr": "Le calcul itératif de l'orbite\ndémarre par convention à z=0+0i",
  "hu": "A függvény első iteráltja a\nz=0+0i komplex szám:\na pálya az origóból indul.",
  "it": "L'iterazione dell'orbita\ninizia a z=0+0i,",
  "pt": "Iteração da órbita\ncomeça em z=0+0i",
  "ro": "Iteratia orbitei incepe\nla z=0+0i",
  "ru": "Итерация орбиты\nначинается с z=0+0i",
  "ar": "يبدأ تكرار المدار\nعند z=0+0i",
  "bn": "কক্ষপথের পুনরাবৃত্তি শুরু হয়\nz=0+0i থেকে।",
  "he": "איטרציית המסלול\nמתחילה ב-z=0+0i",
  "hi": "कक्षा की पुनरावृत्ति\nz=0+0i से शुरू होती है।",
  "hy": "Ուղեծրի իտերացիան սկսվում է\nz=0+0i-ից",
  "id": "Iterasi orbit dimulai dari z=0+0i.",
  "is": "Ítrun brautarinnar\nhefst í z=0+0i.",
  "ja": "軌道の反復は\nz=0+0i から始めます。",
  "ko": "궤도의 반복은 z=0+0i에서\n시작합니다.",
  "nl": "De iteratie van de baan\nbegint bij z=0+0i.",
  "pl": "Iteracja orbity zaczyna się\nod z=0+0i.",
  "sk": "Iterácia orbity sa začína\nv bode z=0+0i.",
  "sr": "Итерација орбите почиње\nу z=0+0i.",
  "sv": "Iterationen av banan\nbörjar vid z=0+0i.",
  "tr": "Yörüngenin iterasyonu z=0+0i\nnoktasından başlar",
  "uk": "Ітерація орбіти починається\nз z=0+0i.",
  "vi": "Phép lặp quỹ đạo bắt đầu\ntại z=0+0i",
  "zh": "轨道迭代从 z=0+0i 开始。",
  "zh-TW": "軌道的迭代從\nz=0+0i 開始。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "Then we repeatedly calculate\nthe iterative function, and we\nrepeatedly get a new z value for\nthe next iteration.",
  "cs": "potom budeme opakovaně\npočítat iterační funkci a pokaždé\nzískáme novou hodnotu z pro další\niteraci",
  "de": "Wir werten die iterative Funktion\nwiederholt aus, und erhalten bei jeder\nAuswertung einen neuen Punkt im\nOrbital, den wir sogleich für die\nnächste Auswertung verwenden.",
  "es": "Luego, repetidamente calculamos la \nfunción iterativa, y repetidamente \nobtenemos un nuevo valor para z para la\nsiguiente iteración.",
  "fr": "On calcule ensuite de façon\nrépétitive la fonction f(z,c), en \nremplaçant z par z=f(z,c) à chaque\nnouvelle itération.",
  "hu": "Ezután ismételten kiszámítjuk az\niterációt, minden egyes lépésben\nújabb z számokat kapva.",
  "it": "quindi calcoliamo ripetutamente\nla funzione iterativa, ottenendo ad ogni \npassaggio un nuovo valore z da\nutilizzare nell'iterazione successiva.",
  "pt": "Então repetidamente nós calculamos\na função iterativa e \nrepetidamente obtemos um novo valor\nz para a próxima iteração.",
  "ro": "Apoi calculam in mod repetat\nfunctia iterativa, si obtinem in mod\nrepetat o noua valoare z pentru\niteratia urmatoare.",
  "ru": "Затем мы многократно вычисляем\nитеративную функцию и повторно\nполучаем новое значение z для\nследующей итерации.",
  "ar": "ثم نحسب الدالة التكرارية مراراً،\nونحصل في كل مرة على قيمة z جديدة\nللتكرار التالي.",
  "bn": "এরপর আমরা বারবার ফাংশনটি হিসাব করি,\nএবং পরের পুনরাবৃত্তির জন্য প্রতিবার\nএকটি নতুন z মান পাই।",
  "he": "לאחר מכן מחשבים שוב ושוב\nאת הפונקציה האיטרטיבית, ומקבלים\nבכל פעם ערך z חדש\nלאיטרציה הבאה.",
  "hi": "फिर हम बार-बार पुनरावृत्त फलन\nकी गणना करते हैं और अगली\nपुनरावृत्ति के लिए नया z मान\nप्राप्त करते हैं।",
  "hy": "Այնուհետև բազմիցս հաշվում ենք\nիտերացիոն ֆունկցիան և ստանում\nնոր z արժեք հաջորդ քայլի համար։",
  "id": "Lalu kita hitung fungsi iteratifnya\nberulang kali untuk mendapat nilai z\nbaru bagi iterasi berikutnya.",
  "is": "Síðan reiknum við ítrunarfallið ítrekað\nog fáum nýtt z-gildi fyrir næstu\nítrun.",
  "ja": "あとは反復関数を繰り返し計算し、\n次の反復のための新しい z の値を\n次々と求めていきます。",
  "ko": "그런 다음 반복 함수를 계속 계산하며,\n다음 반복에 쓸 새로운 z 값을\n거듭 얻어냅니다.",
  "nl": "Dan berekenen we herhaaldelijk de\niteratieve functie en krijgen telkens\neen nieuwe waarde voor z.",
  "pl": "Potem wielokrotnie obliczamy funkcję\niteracyjną, otrzymując kolejne\nwartości z do następnej iteracji.",
  "sk": "Potom opakovane počítame iteračnú\nfunkciu a opakovane získavame novú\nhodnotu z pre ďalšiu iteráciu.",
  "sr": "Затим изнова рачунамо итеративну\nфункцију и сваки пут добијамо нову\nвредност z за следећу итерацију.",
  "sv": "Sedan beräknar vi upprepade gånger\nden iterativa funktionen och får ett\nnytt z-värde för nästa iteration.",
  "tr": "Sonra iterasyon fonksiyonunu tekrar\ntekrar hesaplar ve bir sonraki adım\niçin yeni bir z değeri elde ederiz.",
  "uk": "Потім ми багато разів обчислюємо\nітераційну функцію й отримуємо нове\nзначення z для наступної ітерації.",
  "vi": "Rồi ta liên tục tính hàm lặp\nvà nhận được giá trị z mới cho\nlần lặp tiếp theo.",
  "zh": "然后我们不断计算迭代函数，\n每次都得到一个新的 z 值\n用于下一次迭代。",
  "zh-TW": "接著我們重複計算迭代函數，\n不斷得到新的 z 值\n供下一次迭代使用。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
const _ln2579 = overlay.addLine({ mode: "complex", x1: "0.000", y1: "-0.600", x2: "0.000", y2: "-1.200", color: "#f5f7fc" });
overlay.setSubtitle("z=z^2+c\nz=0,  c=0-0.6i\nz=(0+0i)^2-0.6i=-0.6i", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
await sleep(2.000);
const _ln2580 = overlay.addLine({ mode: "complex", x1: "0.000", y1: "-1.200", x2: "-0.360", y2: "-1.200", color: "#f5f7fc" });
overlay.setSubtitle("z=z^2+c\nz=0-0.6i,  c=0-0.6i\nz=(0-0.6i)^2-0.6i=-0.36-0.6i", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
await sleep(1.000);
const _ln2581 = overlay.addLine({ mode: "complex", x1: "-0.360", y1: "-1.200", x2: "-0.230", y2: "-0.768", color: "#f5f7fc" });
overlay.setSubtitle("z=z^2+c\nz=-0.36-0.6i,  c=0-0.6i\nz=(-0.36-0.6i)^2-0.6i=-0.23-0.16i", { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
await sleep(1.000);
const _ln2582 = overlay.addLine({ mode: "complex", x1: "-0.230", y1: "-0.768", x2: "0.025", y2: "-1.123", color: "#f5f7fc" });
overlay.setSubtitle({
  "en": "We define the point that belongs to the\nset, in case the orbit stays finite.",
  "cs": "Pokud orbit zůstane v konečných\nhodnotách, bod patří do množiny.",
  "de": "Der Punkt gehört der Mandelbrotmenge an,\nfalls das Orbital in der\nEndlichkeit bleibt.",
  "es": "Revisamos si el punto que pertenece al\nconjunto, es decir, si la órbita \npermanece finita.",
  "fr": "Par définition, un point c\nest dans l'esnemble de Mandelbrot si\nl'orbite du point z reste à distance\nfinie.",
  "hu": "Ha a pálya véges területen belül\nmarad, a c számot bevesszük a halmazba,\nellenkező esetben nem.\nEz a Mandelbrot-halmaz definíciója.",
  "it": "Delimitiamo il punto appartenente\nall'insieme, nel caso in cui l'orbita\nrisulti finita.",
  "pt": "Nós definimos o ponto que pertence ao \nconjunto, se a \nórbita permanecer finita.",
  "ro": "Definim punctul care apartine multimii,\nin cazul in care orbita ramane finita.",
  "ru": "Мы определяем точку, которая принадлежит\nмножеству, в случае, если орбита остаётся конечной.",
  "ar": "نُعرِّف النقطة بأنها تنتمي للمجموعة\nإذا بقي المدار محدوداً.",
  "bn": "কক্ষপথটি সসীম থাকলে বিন্দুটিকে\nসেটের অন্তর্ভুক্ত বলা হয়।",
  "he": "אנו מגדירים שנקודה שייכת לקבוצה\nאם המסלול שלה נשאר סופי.",
  "hi": "यदि कक्षा परिमित रहे तो हम बिंदु\nको सेट का सदस्य मानते हैं।",
  "hy": "Կետը պատկանում է բազմությանը,\nեթե ուղեծիրը մնում է վերջավոր։",
  "id": "Suatu titik termasuk dalam himpunan\njika orbitnya tetap terbatas.",
  "is": "Við skilgreinum að punktur tilheyri\nmenginu ef brautin helst endanleg.",
  "ja": "軌道が有限の範囲にとどまる点を、\n集合に属する点と定義します。",
  "ko": "궤도가 유한하게 유지되는 점을\n집합에 속하는 점으로 정의합니다.",
  "nl": "Een punt hoort bij de verzameling\nals de baan eindig blijft.",
  "pl": "Punkt należy do zbioru wtedy,\ngdy jego orbita pozostaje ograniczona.",
  "sk": "Bod definujeme ako súčasť množiny,\nak jeho orbita zostáva konečná.",
  "sr": "Кажемо да тачка припада скупу\nако орбита остаје коначна.",
  "sv": "Vi definierar att punkten tillhör\nmängden om banan förblir ändlig.",
  "tr": "Yörünge sonlu kalırsa noktanın\nkümeye ait olduğunu tanımlarız.",
  "uk": "Точка належить множині, якщо її\nорбіта залишається обмеженою.",
  "vi": "Ta định nghĩa điểm thuộc tập hợp\nnếu quỹ đạo của nó luôn hữu hạn.",
  "zh": "如果轨道始终保持有限，\n我们就定义该点属于集合。",
  "zh-TW": "如果軌道保持在有限範圍內，\n我們就定義該點屬於這個集合。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
await sleep(0.100);
const _ln2583 = overlay.addLine({ mode: "complex", x1: "0.025", y1: "-1.123", x2: "-0.272", y2: "-1.226", color: "#f5f7fc" });
await sleep(0.100);
const _ln2584 = overlay.addLine({ mode: "complex", x1: "-0.272", y1: "-1.226", x2: "-0.318", y2: "-0.859", color: "#f5f7fc" });
await sleep(0.100);
const _ln2585 = overlay.addLine({ mode: "complex", x1: "-0.318", y1: "-0.859", x2: "0.034", y2: "-1.036", color: "#f5f7fc" });
await sleep(0.100);
const _ln2586 = overlay.addLine({ mode: "complex", x1: "0.034", y1: "-1.036", x2: "-0.189", y2: "-1.230", color: "#f5f7fc" });
await sleep(0.100);
const _ln2587 = overlay.addLine({ mode: "complex", x1: "-0.189", y1: "-1.230", x2: "-0.361", y2: "-0.963", color: "#f5f7fc" });
await sleep(0.100);
const _ln2588 = overlay.addLine({ mode: "complex", x1: "-0.361", y1: "-0.963", x2: "-0.001", y2: "-0.938", color: "#f5f7fc" });
await sleep(0.100);
const _ln2589 = overlay.addLine({ mode: "complex", x1: "-0.001", y1: "-0.938", x2: "-0.115", y2: "-1.199", color: "#f5f7fc" });
await sleep(0.100);
const _ln2590 = overlay.addLine({ mode: "complex", x1: "-0.115", y1: "-1.199", x2: "-0.346", y2: "-1.063", color: "#f5f7fc" });
await sleep(0.100);
const _ln2591 = overlay.addLine({ mode: "complex", x1: "-0.346", y1: "-1.063", x2: "-0.095", y2: "-0.880", color: "#f5f7fc" });
await sleep(0.100);
const _ln2592 = overlay.addLine({ mode: "complex", x1: "-0.095", y1: "-0.880", x2: "-0.069", y2: "-1.147", color: "#f5f7fc" });
await sleep(0.100);
const _ln2593 = overlay.addLine({ mode: "complex", x1: "-0.069", y1: "-1.147", x2: "-0.294", y2: "-1.124", color: "#f5f7fc" });
await sleep(0.100);
const _ln2594 = overlay.addLine({ mode: "complex", x1: "-0.294", y1: "-1.124", x2: "-0.188", y2: "-0.891", color: "#f5f7fc" });
await sleep(0.100);
const _ln2595 = overlay.addLine({ mode: "complex", x1: "-0.188", y1: "-0.891", x2: "-0.050", y2: "-1.090", color: "#f5f7fc" });
await sleep(0.100);
const _ln2596 = overlay.addLine({ mode: "complex", x1: "-0.050", y1: "-1.090", x2: "-0.238", y2: "-1.151", color: "#f5f7fc" });
await sleep(0.100);
const _ln2597 = overlay.addLine({ mode: "complex", x1: "-0.238", y1: "-1.151", x2: "-0.247", y2: "-0.937", color: "#f5f7fc" });
await sleep(0.100);
const _ln2598 = overlay.addLine({ mode: "complex", x1: "-0.247", y1: "-0.937", x2: "-0.053", y2: "-1.033", color: "#f5f7fc" });
await sleep(0.100);
const _ln2599 = overlay.addLine({ mode: "complex", x1: "-0.053", y1: "-1.033", x2: "-0.185", y2: "-1.154", color: "#f5f7fc" });
await sleep(0.100);
const _ln2600 = overlay.addLine({ mode: "complex", x1: "-0.185", y1: "-1.154", x2: "-0.273", y2: "-0.995", color: "#f5f7fc" });
await sleep(0.100);
const _ln2601 = overlay.addLine({ mode: "complex", x1: "-0.273", y1: "-0.995", x2: "-0.082", y2: "-0.984", color: "#f5f7fc" });
await sleep(0.100);
const _ln2602 = overlay.addLine({ mode: "complex", x1: "-0.082", y1: "-0.984", x2: "-0.141", y2: "-1.137", color: "#f5f7fc" });
await sleep(0.100);
const _ln2603 = overlay.addLine({ mode: "complex", x1: "-0.141", y1: "-1.137", x2: "-0.269", y2: "-1.049", color: "#f5f7fc" });
await sleep(0.100);
const _ln2604 = overlay.addLine({ mode: "complex", x1: "-0.269", y1: "-1.049", x2: "-0.129", y2: "-0.959", color: "#f5f7fc" });
await sleep(0.100);
const _ln2605 = overlay.addLine({ mode: "complex", x1: "-0.129", y1: "-0.959", x2: "-0.112", y2: "-1.108", color: "#f5f7fc" });
await sleep(0.100);
const _ln2606 = overlay.addLine({ mode: "complex", x1: "-0.112", y1: "-1.108", x2: "-0.245", y2: "-1.086", color: "#f5f7fc" });
await sleep(0.100);
const _ln2607 = overlay.addLine({ mode: "complex", x1: "-0.245", y1: "-1.086", x2: "-0.176", y2: "-0.962", color: "#f5f7fc" });
await sleep(0.100);
const _ln2608 = overlay.addLine({ mode: "complex", x1: "-0.176", y1: "-0.962", x2: "-0.100", y2: "-1.072", color: "#f5f7fc" });
await sleep(0.100);
const _ln2609 = overlay.addLine({ mode: "complex", x1: "-0.100", y1: "-1.072", x2: "-0.213", y2: "-1.106", color: "#f5f7fc" });
await sleep(0.100);
const _ln2610 = overlay.addLine({ mode: "complex", x1: "-0.213", y1: "-1.106", x2: "-0.210", y2: "-0.984", color: "#f5f7fc" });
await sleep(0.100);
const _ln2611 = overlay.addLine({ mode: "complex", x1: "-0.210", y1: "-0.984", x2: "-0.103", y2: "-1.038", color: "#f5f7fc" });
await sleep(0.100);
const _ln2612 = overlay.addLine({ mode: "complex", x1: "-0.103", y1: "-1.038", x2: "-0.181", y2: "-1.109", color: "#f5f7fc" });
await sleep(0.100);
const _ln2613 = overlay.addLine({ mode: "complex", x1: "-0.181", y1: "-1.109", x2: "-0.226", y2: "-1.015", color: "#f5f7fc" });
await sleep(0.100);
const _ln2614 = overlay.addLine({ mode: "complex", x1: "-0.226", y1: "-1.015", x2: "-0.121", y2: "-1.012", color: "#f5f7fc" });
await sleep(0.100);
const _ln2615 = overlay.addLine({ mode: "complex", x1: "-0.121", y1: "-1.012", x2: "-0.155", y2: "-1.100", color: "#f5f7fc" });
await sleep(0.100);
const _ln2616 = overlay.addLine({ mode: "complex", x1: "-0.155", y1: "-1.100", x2: "-0.226", y2: "-1.045", color: "#f5f7fc" });
await sleep(0.100);
const _ln2617 = overlay.addLine({ mode: "complex", x1: "-0.226", y1: "-1.045", x2: "-0.147", y2: "-0.999", color: "#f5f7fc" });
await sleep(0.100);
const _ln2618 = overlay.addLine({ mode: "complex", x1: "-0.147", y1: "-0.999", x2: "-0.137", y2: "-1.083", color: "#f5f7fc" });
await sleep(0.100);
const _ln2619 = overlay.addLine({ mode: "complex", x1: "-0.137", y1: "-1.083", x2: "-0.214", y2: "-1.067", color: "#f5f7fc" });
await sleep(0.100);
const _ln2620 = overlay.addLine({ mode: "complex", x1: "-0.214", y1: "-1.067", x2: "-0.172", y2: "-1.000", color: "#f5f7fc" });
await sleep(0.100);
const _ln2621 = overlay.addLine({ mode: "complex", x1: "-0.172", y1: "-1.000", x2: "-0.130", y2: "-1.062", color: "#f5f7fc" });
await sleep(0.100);
const _ln2622 = overlay.addLine({ mode: "complex", x1: "-0.130", y1: "-1.062", x2: "-0.197", y2: "-1.080", color: "#f5f7fc" });
await sleep(0.100);
const _ln2623 = overlay.addLine({ mode: "complex", x1: "-0.197", y1: "-1.080", x2: "-0.191", y2: "-1.011", color: "#f5f7fc" });
await sleep(0.100);
const _ln2624 = overlay.addLine({ mode: "complex", x1: "-0.191", y1: "-1.011", x2: "-0.132", y2: "-1.043", color: "#f5f7fc" });
await sleep(0.100);
const _ln2625 = overlay.addLine({ mode: "complex", x1: "-0.132", y1: "-1.043", x2: "-0.178", y2: "-1.083", color: "#f5f7fc" });
await sleep(0.100);
const _ln2626 = overlay.addLine({ mode: "complex", x1: "-0.178", y1: "-1.083", x2: "-0.201", y2: "-1.028", color: "#f5f7fc" });
await sleep(0.100);
const _ln2627 = overlay.addLine({ mode: "complex", x1: "-0.201", y1: "-1.028", x2: "-0.143", y2: "-1.028", color: "#f5f7fc" });
await sleep(0.100);
const _ln2628 = overlay.addLine({ mode: "complex", x1: "-0.143", y1: "-1.028", x2: "-0.163", y2: "-1.078", color: "#f5f7fc" });
await sleep(0.100);
overlay.setSubtitle({
  "en": "In this case it does...",
  "cs": "V tomto případě posloupnost\nkonverguje",
  "de": "In unserem Beispiel ist dies der Fall...",
  "es": "En este caso, sí lo está...",
  "fr": "Ici, c'est bien ce qui se passe...",
  "hu": "Esetünkben ez történt.",
  "it": "In questo caso lo è...",
  "pt": "Nesse caso, ela permanece...",
  "ro": "In acest caz ramane...",
  "ru": "В этом случае это делает...",
  "ar": "في هذه الحالة يظل كذلك...",
  "bn": "এই ক্ষেত্রে তা থাকে...",
  "he": "במקרה הזה הוא אכן נשאר...",
  "hi": "इस मामले में यह परिमित रहती है...",
  "hy": "Այս դեպքում այդպես է...",
  "id": "Dalam kasus ini memang demikian...",
  "is": "Í þessu tilviki gerir hún það...",
  "ja": "この場合はとどまっています…",
  "ko": "이 경우에는 유한하게 남습니다...",
  "nl": "In dit geval blijft hij dat...",
  "pl": "W tym przypadku tak jest...",
  "sk": "V tomto prípade zostáva...",
  "sr": "У овом случају остаје...",
  "sv": "I det här fallet gör den det...",
  "tr": "Bu durumda öyle oluyor...",
  "uk": "У цьому випадку так і є...",
  "vi": "Trong trường hợp này là đúng...",
  "zh": "在这个例子中确实如此...",
  "zh-TW": "以這個例子來說，它確實保持有限……",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "So this point is inside the set.",
  "cs": "Proto tento bod patří do množiny",
  "de": "Somit gehört dieser Punkt der\nMandelbrotmenge an.",
  "es": "Así que el punto está dentro del \nconjunto.",
  "fr": "Ce point est donc dans l'ensemble.",
  "hu": "Világosan látszik, hogy\ndefiníciónk alapján\na c számot reprezentáló pont\na halmaz belsejében van.",
  "it": "Questo punto, quindi, risulta\ninterno all'insieme.",
  "pt": "Então esse ponto está dentro do conjunto.",
  "ro": "Asa ca acest punct apartine multimii.",
  "ru": "Так что эта точка находится внутри множества.",
  "ar": "إذن هذه النقطة داخل المجموعة.",
  "bn": "তাই এই বিন্দুটি সেটের ভেতরে।",
  "he": "לכן הנקודה הזו נמצאת בתוך הקבוצה.",
  "hi": "इसलिए यह बिंदु सेट के भीतर है।",
  "hy": "Ուրեմն այս կետը բազմության ներսում է։",
  "id": "Jadi titik ini berada di dalam himpunan.",
  "is": "Svo þessi punktur er inni í menginu.",
  "ja": "よってこの点は集合の内側です。",
  "ko": "따라서 이 점은 집합 내부에 있습니다.",
  "nl": "Dus ligt dit punt binnen de set.",
  "pl": "Więc ten punkt leży wewnątrz zbioru.",
  "sk": "Tento bod je teda vnútri množiny.",
  "sr": "Тако је ова тачка унутар скупа.",
  "sv": "Så den här punkten ligger i mängden.",
  "tr": "Dolayısıyla bu nokta kümenin içindedir.",
  "uk": "Тож ця точка всередині множини.",
  "vi": "Nên điểm này nằm trong tập hợp.",
  "zh": "所以这个点在集合内部。",
  "zh-TW": "所以這個點位於集合內部。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "In other cases it would\ngo quickly to infinity.",
  "cs": "V jiných případech ale nemusí",
  "de": "In anderen Fällen verschwinden\ndie Orbitale in der Unendlichkeit.",
  "es": "En otros casos, irá rápidamente hacia \nel infinito.",
  "fr": "Dans d'autre cas, le point z peut\n\"fuir\" rapidement vers l'infini.",
  "hu": "Más esetekben gyakran\na végtelenbe tart az iteráció,\nsok esetben igen gyorsan",
  "it": "In altri casi sarebbe andato\nvelocemente all'infinito.",
  "pt": "Em outros casos ele poderia\nescapar rapidamente para o infinito.",
  "ro": "In alte cazuri ar tinde repede\nla infinit.",
  "ru": "В других случаях это быстро\nушло бы в бесконечность.",
  "ar": "وفي حالات أخرى ينطلق المدار\nبسرعة نحو اللانهاية.",
  "bn": "অন্য ক্ষেত্রে এটি দ্রুত\nঅসীমের দিকে চলে যায়।",
  "he": "במקרים אחרים הוא יגיע\nבמהירות לאינסוף.",
  "hi": "अन्य मामलों में यह तेज़ी से\nअनंत की ओर बढ़ जाएगी।",
  "hy": "Այլ դեպքերում այն արագ գնում է\nդեպի անվերջություն։",
  "id": "Pada kasus lain, orbitnya akan cepat\nmenuju tak hingga.",
  "is": "Í öðrum tilvikum stefnir hún hratt\ná óendanlegt.",
  "ja": "そうでない場合は、\nたちまち無限大へ発散します。",
  "ko": "그렇지 않은 경우에는 순식간에\n무한대로 발산합니다.",
  "nl": "In andere gevallen schiet de baan\nsnel naar oneindig.",
  "pl": "W innych przypadkach szybko\nucieka do nieskończoności.",
  "sk": "V iných prípadoch by rýchlo\nuletela do nekonečna.",
  "sr": "У другим случајевима она би брзо\nотишла у бесконачност.",
  "sv": "I andra fall går den snabbt\nmot oändligheten.",
  "tr": "Diğer durumlarda hızla sonsuza gider.",
  "uk": "В інших випадках вона швидко\nпрямує до нескінченності.",
  "vi": "Trong các trường hợp khác, nó sẽ\nnhanh chóng tiến ra vô cực.",
  "zh": "在其他情况下，它会迅速\n趋向无穷大。",
  "zh-TW": "在其他情況下，\n軌道會迅速趨向無窮大。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "(for example, the value 10+0i\nThe first iteration is 110, \nthe second 12110 etc..)",
  "cs": "(například pro bod 10 + 0i\nprvní iterace je 110, druhá\n12110 atd.)",
  "de": "Untersuchen wir zum Beispiel den Punkt\n10 + 0i, erhalten wir nach der ersten\nIteration 10, nach der zweiten 110,\nnach der dritten 12110, usw.",
  "es": "(por ejemplo, el valor 10+0i cuya\nprimera iteración es 110, la segunda es\n12110, etc...)",
  "fr": "(par exemple, pour la valeur c=10+0i,\nla première itération donne 110, \nla deuxième 12110 etc..)",
  "hu": "(például a 10+0i szám\nelső iteráltja 110, a második\n12110 és így tovább...)",
  "it": "(ad esempio con il valore 10+0i\nLa prima iterazione risulta 110, \nla seconda 12110, ecc..)",
  "pt": "(por exemple, o valor 10+0i\nA primeira iteração é 110, \na segunda 12110 etc..)",
  "ro": "(de exemplu, valoarea 10+0i\nPrima iteratie este 110,\na doua 12110 etc..)",
  "ru": "(например, значение 10+0i\nПервая итерация - 110,\nвторая - 12110 и т.д.)",
  "ar": "(مثلاً القيمة 10+0i،\nالتكرار الأول 110،\nوالثاني 12110 وهكذا..)",
  "bn": "(যেমন 10+0i মানের জন্য:\nপ্রথম পুনরাবৃত্তি 110,\nদ্বিতীয়টি 12110 ইত্যাদি..)",
  "he": "(לדוגמה, עבור הערך 10+0i:\nהאיטרציה הראשונה היא 110,\nהשנייה 12110 וכן הלאה..)",
  "hi": "(उदाहरणार्थ, मान 10+0i के लिए:\nपहली पुनरावृत्ति 110 है,\nदूसरी 12110 आदि..)",
  "hy": "(օրինակ՝ 10+0i արժեքը.\nառաջին իտերացիան 110 է,\nերկրորդը՝ 12110 և այլն..)",
  "id": "(misalnya nilai 10+0i:\niterasi pertama adalah 110,\niterasi kedua 12110 dll...)",
  "is": "(til dæmis gildið 10+0i:\nfyrsta ítrunin er 110,\nnæsta 12110 o.s.frv.)",
  "ja": "（たとえば 10+0i の場合、\n1回目は 110、2回目は 12110、\nというように増えていきます…）",
  "ko": "(예를 들어 10+0i 값은\n첫 번째 반복이 110,\n두 번째는 12110 등...)",
  "nl": "(bijvoorbeeld voor 10+0i:\nde eerste iteratie is 110,\nde tweede 12110 enz...)",
  "pl": "(Na przykład dla wartości 10+0i:\npierwsza iteracja to 110,\ndruga 12110 itd...)",
  "sk": "(napríklad hodnota 10+0i:\nprvá iterácia je 110,\ndruhá 12110 atď...)",
  "sr": "(на пример, вредност 10+0i:\nпрва итерација је 110,\nдруга 12110 итд...)",
  "sv": "(till exempel värdet 10+0i:\nförsta iterationen blir 110,\nden andra 12110 osv.)",
  "tr": "(örneğin 10+0i değeri;\nilk iterasyon 110, ikincisi\n12110 vb.)",
  "uk": "(Наприклад, для значення 10+0i:\nперша ітерація — 110,\nдруга — 12110 тощо...)",
  "vi": "(ví dụ với giá trị 10+0i:\nlần lặp đầu là 110,\nlần hai là 12110 v.v..)",
  "zh": "（例如 10+0i：\n第一次迭代是 110，\n第二次是 12110，等等..）",
  "zh-TW": "（例如 10+0i 這個值：\n第一次迭代是 110，\n第二次是 12110，依此類推……）",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "So such points are outside the set.",
  "cs": "Takové body jsou mimo množinu",
  "de": "Solche Punkte gehören nicht der\nMandelbrotmenge an.",
  "es": "Así que estos puntos están fuera\ndel conjunto.",
  "fr": "De tels points sont donc en dehors\nde l'ensemble de Mandelbrot.",
  "hu": "A végtelenbe tartó pályák\nc pontjai kívül esnek a halmazon.",
  "it": "Tali punti sono esterni all'insieme.",
  "pt": "Tais pontos estão fora do conjunto.",
  "ro": "Asa ca astfel de puncte se afla in\nafara multimii.",
  "ru": "Так что такие точки находятся за пределами множества.",
  "ar": "إذن مثل هذه النقاط خارج المجموعة.",
  "bn": "তাই এ ধরনের বিন্দু সেটের বাইরে।",
  "he": "לכן נקודות כאלה נמצאות מחוץ לקבוצה.",
  "hi": "इसलिए ऐसे बिंदु सेट के बाहर होते हैं।",
  "hy": "Ուստի նման կետերը բազմությունից\nդուրս են։",
  "id": "Jadi titik-titik itu di luar himpunan.",
  "is": "Slíkir punktar eru utan mengisins.",
  "ja": "このような点は集合の外側です。",
  "ko": "이런 점들은 집합 외부에 있습니다.",
  "nl": "Zulke punten liggen dus buiten de set.",
  "pl": "Takie punkty leżą więc poza zbiorem.",
  "sk": "Takéto body sú teda mimo množiny.",
  "sr": "Тако су такве тачке ван скупа.",
  "sv": "Sådana punkter ligger utanför mängden.",
  "tr": "Dolayısıyla bu tür noktalar kümenin\ndışındadır.",
  "uk": "Тому такі точки лежать поза множиною.",
  "vi": "Nên những điểm đó nằm ngoài tập.",
  "zh": "所以这样的点在集合外部。",
  "zh-TW": "因此這類點位於集合外部。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
await sleep(1.000);
overlay.setSubtitle({
  "en": "We are still speaking about\ninfinite numbers and iterations\nof infinite numbers...",
  "cs": "Pořád ale mluvíme o nekonečném\npočtu iterací a nekonečných číslech",
  "de": "Bis jetzt sprechen wir immer noch von\nunendlich großen Zahlen.",
  "es": "Aún estamos hablando de números\ninfinitos y de iteraciones de números\ninfinitos...",
  "fr": "Nous en sommes à parler de\nquantités infinies, et de nombre \ninfini d'itérations...",
  "hu": "Bár eddig végtelen sok számról,\ns ezen végtelen sok szám\niterációjáról volt szó,",
  "it": "Stiamo ancora parlando di\nnumeri infiniti e iterazioni\ndi numeri infiniti...",
  "pt": "Nós ainda estamos falando sobre\nnúmeros infinitos e iterações\nde números infinitos...",
  "ro": "Vorbim tot despre numere infinite si\niteratii ale numerelor infinite...",
  "ru": "Мы всё ещё говорим о\nбесконечных числах и\nитерациях бесконечных чисел...",
  "ar": "ما زلنا نتحدث عن أعداد لا نهائية\nوتكرارات لا نهائية...",
  "bn": "আমরা এখনও অসীম সংখ্যা এবং\nঅসীম পুনরাবৃত্তির কথা বলছি...",
  "he": "אנחנו עדיין מדברים על\nמספרים אינסופיים ואיטרציות\nשל מספרים אינסופיים...",
  "hi": "हम अभी भी अनंत संख्याओं और अनंत\nसंख्याओं की पुनरावृत्तियों की\nबात कर रहे हैं...",
  "hy": "Մենք դեռ խոսում ենք անվերջ թվերի և\nդրանց անվերջ իտերացիաների մասին...",
  "id": "Kita masih membicarakan bilangan dan\niterasi yang tak terhingga...",
  "is": "Við tölum enn um óendanlegar tölur\nog ítranir óendanlegra talna...",
  "ja": "ここまでは無限の数や\n無限回の反復の話をしてきました…",
  "ko": "우리는 계속 무한한 수와\n무한한 반복을 이야기하고 있지만...",
  "nl": "We spreken nog steeds over oneindige\ngetallen en oneindig veel iteraties...",
  "pl": "Wciąż mówimy jednak o nieskończonych\nliczbach i nieskończenie wielu\niteracjach...",
  "sk": "Stále hovoríme o nekonečných\nčíslach a iteráciách nekonečného\npočtu krokov...",
  "sr": "И даље говоримо о бесконачним\nбројевима и итерацијама бесконачног\nброја корака...",
  "sv": "Vi talar fortfarande om oändliga tal\noch iterationer av oändliga tal...",
  "tr": "Hâlâ sonsuz sayılardan ve sonsuz\nsayıda iterasyondan söz ediyoruz...",
  "uk": "Ми все ще говоримо про нескінченні\nчисла та ітерації нескінченних\nчисел...",
  "vi": "Ta vẫn đang nói đến những con số\nvà phép lặp vô hạn...",
  "zh": "我们一直在讨论无穷大和\n无穷次的迭代...",
  "zh-TW": "我們討論的仍然是\n無窮大的數字與無限次的迭代……",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "But computers are\nfinite, so they can't\ncalculate fractals exactly.",
  "cs": "Protože jsou ale počítače\nkonečné, není možné provédst výpočet\npřesně",
  "de": "Da Computer nur endliche Zahlen\ndarstellen können, sind sie nicht in\nder Lage Fraktale exakt zu berechnen.",
  "es": "... pero los computadores son finitos,\nasí que no pueden calcular fractales de\nforma exacta.",
  "fr": "Mais les ordinateurs sont des machines\nfinies, et ne peuvent donc calculer\nexactement les fractales.",
  "hu": "mégis, mivel a számítógépek\ncsak véges mennyiségekben tudnak\n\"gondolkozni\", a fraktálokat\nnem tudjuk pontosan előállítani,\ncsak közelítőleg.",
  "it": "Ma i computer sono\nfiniti, quindi non possono\ncalcolare i frattali in maniera esatta.",
  "pt": "Mas computadores são\nfinitos, então eles não podem\ncalcular os fractais de forma exata.",
  "ro": "Dar calculatoarele sunt finite,\nasa ca nu pot calcula exact fractalii.",
  "ru": "Но компьютеры конечны,\nпоэтому они не могут точно\nрассчитать фракталы.",
  "ar": "لكن الحواسيب محدودة،\nلذا لا تستطيع حساب\nالفركتلات بدقة تامة.",
  "bn": "কিন্তু কম্পিউটার সসীম, তাই এরা\nফ্র্যাক্টালকে পুরোপুরি নির্ভুলভাবে\nহিসাব করতে পারে না।",
  "he": "אבל מחשבים הם סופיים,\nולכן אינם יכולים לחשב\nפרקטלים באופן מדויק.",
  "hi": "परंतु कंप्यूटर परिमित होते हैं,\nइसलिए वे फ्रैक्टल की सटीक\nगणना नहीं कर सकते।",
  "hy": "Բայց համակարգիչները վերջավոր են,\nուստի չեն կարող ֆրակտալները\nճշգրիտ հաշվել։",
  "id": "Namun komputer terbatas, sehingga tidak\ndapat menghitung fraktal secara persis.",
  "is": "En tölvur eru endanlegar, svo þær\ngeta ekki reiknað fraktala nákvæmlega.",
  "ja": "しかしコンピュータは有限なので、\nフラクタルを厳密には計算できません。",
  "ko": "컴퓨터는 유한하므로 프랙탈을\n정확히 계산할 수 없습니다.",
  "nl": "Maar computers zijn eindig, dus kunnen\nze fractals niet exact berekenen.",
  "pl": "Komputery są jednak skończone,\nwięc nie mogą obliczać fraktali\ndokładnie.",
  "sk": "Ale počítače sú konečné, takže\nnemôžu počítať fraktály presne.",
  "sr": "Али рачунари су коначни, па не могу\nтачно да израчунају фрактале.",
  "sv": "Men datorer är ändliga, så de kan\ninte beräkna fraktaler exakt.",
  "tr": "Ama bilgisayarlar sonludur, bu yüzden\nfraktalları tam olarak hesaplayamazlar.",
  "uk": "Але комп’ютери скінченні, тому\nне можуть обчислювати фрактали\nабсолютно точно.",
  "vi": "Nhưng máy tính là hữu hạn,\nnên không thể tính phân hình\nchính xác tuyệt đối.",
  "zh": "但计算机是有限的，\n无法精确地计算分形。",
  "zh-TW": "但電腦是有限的，\n因此無法精確計算出碎形。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "It can be proved that in the\ncase where the orbit's distance from\nzero is more than 2, the orbit\nalways goes to inifinity.",
  "cs": "Lze ale dokázat, že pokud\nvzdálenost orbitu od nuly větší, než 2,\norbit pokaždé uteče do nekonečna",
  "de": "Es kann jedoch bewiesen werden,\ndass Orbitale, die einen Abstand von\n2 vom Nullpunkt überschreiten, stets\nin der Unendlichkeit verschwinden.",
  "es": "Se puede probar que, en caso de que\nla distancia de la órbita desde cero es\nmayor que 2, siempre se irá al infinito.",
  "fr": "On peut cependant montrer, que dans\nle cas où la distance de l'orbite à \nzéro est grande que 2, l'orbite \ns'échappe toujours vers l'infini.",
  "hu": "Bebizonyítható, hogy ha a pálya\naz origótól 2 egységnél távolabbra\ntávozik el, akkor az a pálya egészen\nbiztosan a végtelenbe tart.",
  "it": "Si può dimostrare che nel caso\nin cui la distanza dell'orbita dal punto\nzero risulti maggiore di 2, l'orbita\nstessa andrà sempre all'infinito.",
  "pt": "Isso prova que no\ncaso onde a distância da órbita do\nzero é maior que 2, a órbita\nsempre escapa para o infinito.",
  "ro": "Se poate demonstra ca, in cazul in\ncare distanta dintre orbita si zero\neste mai mare decat 2, orbita va tinde\nintotdeauna la inifinit.",
  "ru": "Можно доказать, что в случае,\nкогда расстояние орбиты от\nнуля больше 2, орбита всегда\nстремится к бесконечности.",
  "ar": "يمكن إثبات أنه إذا كانت\nمسافة المدار عن الصفر أكبر من 2،\nفإن المدار يذهب دائماً\nإلى اللانهاية.",
  "bn": "প্রমাণ করা যায় যে কক্ষপথের\nশূন্য থেকে দূরত্ব 2-এর বেশি হলে\nকক্ষপথটি সবসময় অসীমে চলে যায়।",
  "he": "ניתן להוכיח שאם מרחק\nהמסלול מאפס גדול מ-2,\nהמסלול תמיד שואף לאינסוף.",
  "hi": "यह सिद्ध किया जा सकता है कि यदि\nकक्षा की शून्य से दूरी 2 से अधिक\nहो जाए, तो वह हमेशा अनंत की ओर जाती है।",
  "hy": "Կարելի է ապացուցել, որ երբ ուղեծրի\nհեռավորությունը զրոյից մեծ է 2-ից,\nայն միշտ գնում է դեպի անվերջություն։",
  "id": "Dapat dibuktikan bahwa jika jarak orbit\ndari nol lebih dari 2, orbit tersebut\nselalu menuju tak hingga.",
  "is": "Sanna má að ef fjarlægð brautarinnar\nfrá núlli er meiri en 2 þá stefnir\nbrautin alltaf á óendanlegt.",
  "ja": "軌道の原点からの距離が2を超えると、\n必ず無限大へ発散することが\n証明されています。",
  "ko": "궤도가 원점에서 거리 2를 벗어나면\n항상 무한대로 발산한다는 것이\n증명되어 있습니다.",
  "nl": "Er is bewezen dat zodra de afstand van\nde baan tot nul groter is dan 2, de baan\naltijd naar oneindig gaat.",
  "pl": "Można udowodnić, że jeśli odległość\norbity od zera przekroczy 2,\norbita zawsze ucieka do nieskończoności.",
  "sk": "Dá sa dokázať, že ak je vzdialenosť\norbity od nuly väčšia ako 2,\norbita vždy mieri do nekonečna.",
  "sr": "Може се доказати да ако је растојање\nорбите од нуле веће од 2, орбита\nувек иде у бесконачност.",
  "sv": "Det kan bevisas att om banans avstånd\nfrån noll är större än 2 går banan\nalltid mot oändligheten.",
  "tr": "Yörüngenin sıfıra uzaklığı 2'yi\naştığında her zaman sonsuza gideceği\nkanıtlanabilir.",
  "uk": "Можна довести, що коли відстань\nорбіти від нуля перевищує 2, вона\nзавжди тікає до нескінченності.",
  "vi": "Có thể chứng minh rằng nếu khoảng\ncách của quỹ đạo tới gốc 0 lớn hơn 2,\nquỹ đạo luôn tiến ra vô cực.",
  "zh": "可以证明，当轨道到原点的\n距离大于 2 时，\n轨道总是会趋向无穷大。",
  "zh-TW": "數學上可以證明，\n當軌道與原點的距離超過 2 時，\n軌道必定會發散到無窮大。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "So we can interrupt calculations\nafter the orbit fails this test.\n(This is called the bailout test)",
  "cs": "Proto můžeme přerušit výpočet,\npokud bod opusti okolí nuly\n(bailout test)",
  "de": "Somit können die Berechnungen\nabgebrochen werden, sobald das Orbital\neinen Abstand von 2 vom Nullpunkt\nüberschritten hat und damit den\nso genannten Bailout-Test nicht\nbestanden hat.",
  "es": "Entonces podemos interrumpir los\ncálculos para órbitas que fallan este \ntest. (Esto se conoce como el test de \nborde)",
  "fr": "Ainsi, on peut interrompre les calculs\ndès que l'orbite sort du cercle de\nrayon 2.\n(Ce test est appelé test de sortie).",
  "hu": "Ezért minden esetben abbahagyjuk\na számolást, amint a pálya az előző,\nún. kilépési teszten elbukik.",
  "it": "Possiamo quindi interrompere i calcoli\nquando l'orbita fallisce questo test.\n(Questo è chiamato il test di bailout)",
  "pt": "Então podemos interromper os cálculos\napós a órbita falhar nesse teste.\n(Isso é chamado de teste bailout)",
  "ro": "Asa ca putem intrerupe calculele\ndupa ce orbita pica acest test.\n(Acesta se numeste testul de salvare\n- bailout)",
  "ru": "Таким образом, мы можем прервать вычисления\nпосле того, как орбита не прошла этот тест.\n(Это называется тестом на спасение)",
  "ar": "لذا يمكننا إيقاف الحساب\nبعد فشل المدار في هذا الاختبار.\n(يُسمى اختبار الهروب - bailout)",
  "bn": "তাই এই পরীক্ষায় ব্যর্থ হলেই আমরা\nহিসাব থামাতে পারি।\n(একে বেইলআউট পরীক্ষা বলে)",
  "he": "לכן אפשר לעצור את החישובים\nלאחר שהמסלול נכשל במבחן זה.\n(זה נקרא מבחן הבריחה - bailout).",
  "hi": "इसलिए इस परीक्षण में विफल होने के\nबाद हम गणना रोक सकते हैं।\n(इसे बेलआउट परीक्षण कहते हैं।)",
  "hy": "Ուստի այս թեստը ձախողելուց հետո\nկարող ենք ընդհատել հաշվարկը։\n(Սա կոչվում է bailout թեստ)",
  "id": "Jadi kita bisa menghentikan perhitungan\nsetelah orbit gagal dalam uji ini.\n(Ini disebut uji bailout.)",
  "is": "Við getum því stöðvað útreikning\nþegar brautin fellur á þessu prófi.\n(Það kallast flóttaprófið.)",
  "ja": "そのため、この条件を超えたら\n計算を打ち切ることができます。\n（これを脱出判定／ベイルアウトと呼びます）",
  "ko": "그래서 궤도가 이 조건을 벗어나면\n계산을 중단할 수 있습니다.\n(이를 탈출 판정이라 합니다)",
  "nl": "We kunnen de berekening dus afbreken\nzodra de baan hieraan voldoet.\n(Dit heet de bailout-test.)",
  "pl": "Możemy więc przerwać obliczenia,\ngdy orbita nie przejdzie tego testu.\n(To tak zwany test ucieczki).",
  "sk": "Výpočet teda môžeme prerušiť,\nkeď orbita v tomto teste zlyhá.\n(Volá sa to test úniku – bailout.)",
  "sr": "Дакле, можемо прекинути рачунање\nкада орбита не прође овај тест.\n(Ово се зове тест бекства – bailout.)",
  "sv": "Så vi kan avbryta beräkningen när\nbanan inte klarar detta test.\n(Det kallas flyktvillkorstestet.)",
  "tr": "Bu yüzden yörünge bu testi geçemeyince\nhesaplamayı durdurabiliriz.\n(Buna kaçış/bailout testi denir)",
  "uk": "Тож обчислення можна перервати,\nщойно орбіта не пройде цю перевірку.\n(Це називається тестом втечі.)",
  "vi": "Vậy ta có thể dừng tính sau khi\nquỹ đạo không vượt qua phép thử này.\n(Gọi là phép thử thoát - bailout)",
  "zh": "因此只要轨道未通过该测试，\n就可以中断计算。\n（这称为逃逸测试 / bailout）",
  "zh-TW": "所以當軌道未通過這項測試時，\n我們就能中斷計算。\n（這稱為「逃逸測試」）",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "In cases where we calculate points\noutside the set, we now need just a\nfinite number of iterations.",
  "cs": "V příadě, že počítáme bod mimo\nmnožinu, potřebujeme tedy pouze\nkonečný počet iterací",
  "de": "Für Punkte die nicht der\nMandelbrotmenge angehören, benötigen\nwir jetzt nur noch eine endliche Anzahl\nIterationen.",
  "es": "En los casos de estar calculando puntos \nque están fuera del conjunto, \nnecesitamos sólo un cantidad finita de \niteraciones.",
  "fr": "Dans les cas où des points calculés\nsont situés en dehors du cercle de \nrayon 2, on n'a plus besoin que d'un\nnombre fini d'itérations.",
  "hu": "Ha tehát egy pont a halmazon\nkívül esik, egészen biztos,\nhogy csak véges sok lépésnyi\nszámítást kell elvégeznünk.",
  "it": "Se dobbiamo calcolare punti esterni\nall'insieme, è ora necessario solo\nun numero finito di iterazioni.",
  "pt": "Nos casos onde calculamos pontos\nfora do conjunto, precisamos de um\nnúmero finito de iterações.",
  "ro": "In cazurile in care calculam\npuncte din afara multimii, avem nevoie\nacum doar de un numar finit de\niteratii.",
  "ru": "В тех случаях, когда мы вычисляем\nточки за пределами множества, нам\nнужно просто конечное число итераций.",
  "ar": "عند حساب النقاط خارج المجموعة،\nلا نحتاج الآن إلا إلى عدد\nمحدود من التكرارات.",
  "bn": "সেটের বাইরের বিন্দু হিসাবের সময়\nএখন আমাদের শুধু সসীম সংখ্যক\nপুনরাবৃত্তি দরকার।",
  "he": "עבור נקודות מחוץ לקבוצה,\nנדרש כעת רק מספר סופי\nשל איטרציות.",
  "hi": "सेट के बाहर के बिंदुओं के लिए अब\nहमें केवल सीमित संख्या में\nपुनरावृत्तियों की आवश्यकता होती है।",
  "hy": "Բազմությունից դուրս կետերը հաշվելիս\nայժմ պետք է միայն վերջավոր թվով\nիտերացիա։",
  "id": "Untuk titik di luar himpunan, kita kini\nhanya butuh iterasi berjumlah terbatas.",
  "is": "Fyrir punkta utan mengisins þurfum\nvið nú aðeins endanlegan fjölda\nítrana.",
  "ja": "集合の外側の点を計算する場合は、\n有限回の反復で済むようになります。",
  "ko": "집합 외부의 점을 계산할 때는\n유한한 횟수의 반복만 필요합니다.",
  "nl": "Voor punten buiten de verzameling zijn\nnu slechts eindig veel iteraties nodig.",
  "pl": "Dla punktów poza zbiorem potrzebujemy\nteraz tylko skończonej liczby iteracji.",
  "sk": "Pre body mimo množiny nám tak\nstačí len konečný počet iterácií.",
  "sr": "За тачке ван скупа сада нам је\nпотребан само коначан број итерација.",
  "sv": "För punkter utanför mängden behöver\nvi nu bara ett ändligt antal\niterationer.",
  "tr": "Küme dışındaki noktaları hesaplarken\nartık yalnızca sonlu sayıda iterasyon\ngerekir.",
  "uk": "Для точок поза множиною нам тепер\nпотрібна лише скінченна кількість\nітерацій.",
  "vi": "Khi tính các điểm ngoài tập hợp,\nta chỉ cần một số lần lặp hữu hạn.",
  "zh": "计算集合外部的点时，\n现在只需要有限次迭代。",
  "zh-TW": "計算集合外部的點時，\n現在只需要有限次的迭代。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "This also creates the colorful\nstripes around the set.",
  "cs": "Také se pomocí tohoto testu\nvytváří barevné pruhy okolo množiny",
  "de": "Auf diese Weise entstehen die farbigen\nStreifen um die Mandelbrotmenge.",
  "es": "Esto es lo que crea las líneas\ncoloridas alrededor del conjunto.",
  "fr": "Ceci permet aussi de créer les zones\ncolorées entourant l'ensemble.",
  "hu": "Így készül a halmaz körüli\ncsodálatos színkavalkád.",
  "it": "Tutto questo genera anche le strisce\ncolorate intorno all'insieme.",
  "pt": "Isso também cria listras\ncoloridas ao redor do conjunto.",
  "ro": "Acestui fapt se datoreaza aparitia\ndungilor colorate din jurul multimii.",
  "ru": "Это также создаёт красочные\nполосы вокруг множества.",
  "ar": "وهذا يُنشئ أيضاً الخطوط الملوّنة\nحول المجموعة.",
  "bn": "এটি সেটের চারপাশের রঙিন\nডোরাগুলোও তৈরি করে।",
  "he": "זה יוצר גם את הפסים\nהצבעוניים מסביב לקבוצה.",
  "hi": "इससे सेट के चारों ओर रंगीन\nधारियाँ भी बनती हैं।",
  "hy": "Դա նաև ստեղծում է բազմության շուրջ\nգունավոր շերտերը։",
  "id": "Ini juga menghasilkan garis-garis\nberwarna di sekitar himpunan.",
  "is": "Þetta býr líka til litríku rendurnar\ní kringum mengið.",
  "ja": "これが集合の周囲にある\nカラフルな縞模様も作り出します。",
  "ko": "이것이 집합 주변의 알록달록한\n줄무늬도 만들어 냅니다.",
  "nl": "Dit creëert ook de kleurrijke\nstrepen rond de verzameling.",
  "pl": "To tworzy też kolorowe pasy\nwokół zbioru.",
  "sk": "Toto tiež vytvára farebné pruhy\nokolo množiny.",
  "sr": "Ово такође ствара шарене пруге\nоко скупа.",
  "sv": "Det skapar också de färgglada\nränderna runt mängden.",
  "tr": "Bu aynı zamanda kümenin etrafındaki\nrenkli şeritleri de oluşturur.",
  "uk": "Це також створює кольорові смуги\nнавколо множини.",
  "vi": "Điều này cũng tạo nên các dải màu\nrực rỡ quanh tập hợp.",
  "zh": "这也在集合周围\n形成了一圈圈彩色条纹。",
  "zh-TW": "這也創造出集合周圍\n色彩繽紛的條紋。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "They are colored according to the\nnumber of iterations of orbits needed\nto fall in the bailout set.",
  "cs": "Obarvují se podle počtu iterací,\nkteré orbit potřeboval k porušení\nbailout testu",
  "de": "Sie werden je nach Anzahl Iterationen\neingefärbt, die notwendig sind, um\neinen Abstand von 2 vom Nullpunkt zu\nüberschreitet.",
  "es": "Son coloreadas de acuerdo con el \nnúmero de iteraciones que necesita la\nórbita para fallar el test de borde.",
  "fr": "Celles-ci sont colorées en fonction\ndu nombre d'itérations de l'orbite \nnécessaires pour tomber dans la\n\"zone d'abandon\" (extérieur du cercle \nde rayon 2).",
  "hu": "A külső pontokat olyan sorszámú\nszínnel festjük be, ahány lépés után\na pálya kilép a 2 sugarú origó\nkörüli körből.",
  "it": "La colorazione viene effettuata in base\nal numero di iterazioni delle orbite\nche servono a rientrare nell'insieme\ndi bailout.",
  "pt": "Elas são coloridas de acordo com o\nnº de iterações da órbita necessário\npara cair no conjunto bailout.",
  "ro": "Ele sunt colorate in concordanta\ncu numarul iteratiilor orbitelor necesar\npentru a cadea in multimea de salvare\n(bailout).",
  "ru": "Они окрашены в соответствии с\nколичеством итераций орбит,\nнеобходимых для попадания в\nмножество спасения.",
  "ar": "تُلوَّن وفقاً لعدد التكرارات\nالتي يحتاجها المدار للوصول\nإلى حد الهروب.",
  "bn": "বেইলআউট সেটে পৌঁছাতে কক্ষপথের\nকতগুলো পুনরাবৃত্তি লেগেছে,\nসে অনুযায়ী এগুলো রঙ করা হয়।",
  "he": "הם נצבעים לפי מספר האיטרציות\nהדרושות למסלול כדי לעבור\nאת סף הבריחה.",
  "hi": "उन्हें इस आधार पर रंगा जाता है\nकि कक्षा को बेलआउट सीमा पार करने\nमें कितनी पुनरावृत्तियाँ लगीं।",
  "hy": "Դրանք գունավորվում են ըստ այն\nիտերացիաների քանակի, որոնք պետք են\nbailout բազմություն ընկնելու համար։",
  "id": "Warnanya ditentukan oleh jumlah iterasi\nyang diperlukan orbit untuk mencapai\nkondisi bailout.",
  "is": "Þær eru litaðar eftir því hversu\nmargar ítranir brautin þurfti til að\nfalla á flóttaprófinu.",
  "ja": "脱出条件に達するまでにかかった\n反復回数に応じて色が塗られるのです。",
  "ko": "탈출 집합에 들어가는 데 필요한\n궤도 반복 횟수에 따라\n색이 칠해지는 것입니다.",
  "nl": "Ze worden gekleurd volgens het aantal\niteraties dat nodig was om aan de\nbailout-voorwaarde te voldoen.",
  "pl": "Są one kolorowane według liczby\niteracji potrzebnych, by orbita\nspełniła warunek ucieczki.",
  "sk": "Sú zafarbené podľa počtu iterácií\npotrebných na dosiahnutie hranice\núniku (bailout).",
  "sr": "Обојене су према броју итерација\nпотребних да орбита упадне у скуп\nбекства (bailout).",
  "sv": "De färgas enligt hur många\niterationer banan behövde för att\nuppfylla flyktvillkoret.",
  "tr": "Bunlar, yörüngenin kaçış kümesine\ngirmesi için gereken iterasyon sayısına\ngöre renklendirilir.",
  "uk": "Вони розфарбовані за кількістю\nітерацій, потрібних орбіті, щоб\nвиконати умову втечі.",
  "vi": "Chúng được tô theo số lần lặp cần\nđể quỹ đạo rơi vào vùng thoát.",
  "zh": "它们是根据轨道落入逃逸区域\n所需的迭代次数来着色的。",
  "zh-TW": "這些條紋是根據軌道觸發逃逸\n所需的迭代次數來著色的。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
await sleep(1.000);
overlay.setSubtitle({
  "en": "Inside the set we still\nneed infinite numbers of calculations",
  "cs": "Uvnitř množiny ale stále\npotřebujeme nekonečně iterací",
  "de": "Auch für Punkte die der Mandelbrotmenge\nangehören, sind unendlich viele\nIterationen möglich.",
  "es": "Dentro del conjunto aún necesitamos\nuna cantidad infinita de cálculos",
  "fr": "À l'intérieur du cercle, on peut\névéntuellement avoir besoin de faire\nun nombre infini d'itérations.",
  "hu": "A halmaz belsejében viszont\ntovábbra is végtelen sok számítást\nkéne elvégeznünk.",
  "it": "All'interno dell'insieme sono ancora\nnecessari un numero infinito di calcoli.",
  "pt": "Dentro do conjunto nós ainda\nprecisamos de infinitos nº de cálculos",
  "ro": "In interiorul multimii avem\nin continuare nevoie de un numar\ninfinit de calcule",
  "ru": "Внутри множества нам ещё нужно\nбесконечное количество вычислений",
  "ar": "داخل المجموعة ما زلنا\nنحتاج عدداً لا نهائياً من الحسابات.",
  "bn": "সেটের ভেতরে এখনও আমাদের\nঅসীম সংখ্যক হিসাব দরকার।",
  "he": "בתוך הקבוצה עדיין נדרש\nמספר אינסופי של חישובים.",
  "hi": "सेट के भीतर अभी भी अनंत\nगणनाओं की आवश्यकता होती है।",
  "hy": "Բազմության ներսում դեռ պետք է\nանվերջ թվով հաշվարկ",
  "id": "Di dalam himpunan, kita tetap butuh\nperhitungan tak terhingga.",
  "is": "Inni í menginu þurfum við enn\nóendanlega marga útreikninga.",
  "ja": "一方、集合の内側では\nまだ無限回の計算が必要です。",
  "ko": "집합 내부에서는 여전히\n무한한 계산이 필요합니다.",
  "nl": "Binnen de verzameling hebben we nog\nsteeds oneindig veel iteraties nodig.",
  "pl": "Wewnątrz zbioru wciąż potrzebna jest\nnieskończona liczba obliczeń.",
  "sk": "Vnútri množiny stále potrebujeme\nnekonečný počet výpočtov.",
  "sr": "Унутар скупа и даље нам треба\nбесконачан број прорачуна.",
  "sv": "Inuti mängden behöver vi fortfarande\noändligt många beräkningar.",
  "tr": "Kümenin içinde hâlâ sonsuz sayıda\nhesaplama gerekir",
  "uk": "Усередині множини все ще потрібна\nнескінченна кількість обчислень.",
  "vi": "Bên trong tập hợp, ta vẫn cần\nvô số phép tính.",
  "zh": "但在集合内部，我们仍然需要\n无穷多次计算。",
  "zh-TW": "然而在集合內部，\n我們仍然需要無限次的計算。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "The only way to do it is to interrupt\nthe calculations after a given\nnumber of iterations and\nuse the approximate results",
  "cs": "Je tedy nutné výpočet\npřerušit po daném maximálním\npočtu iterací",
  "de": "Um die Berechnungen zu einem Ende\nzu bringen, wird nach einer\nvorgegebener Anzahl Iterationen\nabgebrochen und angenommen, dass der\nPunkt der Mandelbrotmenge angehört.",
  "es": "La única forma de hacerlo, es \ninterrumpiendo los cálculos después de \nuna cantidad determinada de iteraciones\ny utilizar los resultados aproximados.",
  "fr": "La seule façon de s'en sortir est\nd'interrompre les calculs après un \ncertain nombre d'itérations et de se\ncontenter du résultat approximatif.",
  "hu": "Hogy ezt elkerüljük, egy bizonyos\nlépésszám után mindenképpen leállítjuk\na számolást, s a közelítő eredményt\nrajzoljuk ki a képernyőre.",
  "it": "L'unica via praticabile risulta\nl'interruzione dei calcoli dopo un\ndato numero di iterazioni, utilizzando\npoi i risultati approssimati.",
  "pt": "O único modo é interrompendo\nos cálculos após um certo\nnúmero de iterações e\nutilizar os resultados aproximados",
  "ro": "Singura metoda de a face acest lucru\neste sa intrerupem calculele dupa un\nnumar dat de iteratii si sa folosim\nrezultatele aproximative",
  "ru": "Единственный способ сделать это -\nпрервать вычисления после заданного\nчисла итераций и использовать\nприблизительные результаты.",
  "ar": "الطريقة الوحيدة هي إيقاف الحساب\nبعد عدد معيّن من التكرارات\nواستخدام النتائج التقريبية.",
  "bn": "একমাত্র উপায় হলো নির্দিষ্ট সংখ্যক\nপুনরাবৃত্তির পর হিসাব থামিয়ে\nআসন্ন ফলাফল ব্যবহার করা।",
  "he": "הדרך היחידה היא לעצור\nאת החישובים לאחר מספר\nמוגדר של איטרציות\nולהשתמש בתוצאות המקורבות.",
  "hi": "इसका एकमात्र तरीका है कि तय संख्या\nमें पुनरावृत्तियों के बाद गणना\nरोककर अनुमानित परिणाम\nउपयोग किए जाएँ।",
  "hy": "Միակ ելքն է՝ ընդհատել հաշվարկը\nորոշակի թվով իտերացիաներից հետո\nև օգտագործել մոտավոր արդյունքը",
  "id": "Satu-satunya cara adalah menghentikan\nperhitungan setelah jumlah iterasi\ntertentu dan memakai hasil pendekatan.",
  "is": "Eina leiðin er að stöðva útreikning\neftir ákveðinn fjölda ítrana og nota\nnálgaða niðurstöðu.",
  "ja": "唯一の方法は、一定の反復回数で\n計算を打ち切り、その結果を\n近似値として使うことです。",
  "ko": "유일한 방법은 정해진 횟수만큼\n반복한 뒤 계산을 중단하고\n근사 결과를 사용하는 것입니다.",
  "nl": "De enige oplossing is de berekening na\neen vast aantal iteraties te stoppen\nen de benadering te gebruiken.",
  "pl": "Jedynym wyjściem jest przerwanie\nobliczeń po zadanej liczbie iteracji\ni użycie wyniku przybliżonego.",
  "sk": "Jediný spôsob je prerušiť výpočet\npo danom počte iterácií a použiť\npribližný výsledok.",
  "sr": "Једини начин је да прекинемо\nрачунање после датог броја итерација\nи искористимо приближан резултат.",
  "sv": "Det enda sättet är att avbryta\nberäkningen efter ett visst antal\niterationer och använda det\nungefärliga resultatet.",
  "tr": "Bunun tek yolu, belirli bir iterasyon\nsayısından sonra hesaplamayı durdurup\nyaklaşık sonuçları kullanmaktır",
  "uk": "Єдиний спосіб — перервати обчислення\nпісля певної кількості ітерацій\nі використати наближений результат.",
  "vi": "Cách duy nhất là ngắt tính toán\nsau một số lần lặp nhất định và\ndùng kết quả xấp xỉ.",
  "zh": "唯一的办法是在给定的\n迭代次数后中断计算，\n并使用近似结果。",
  "zh-TW": "唯一的辦法是在達到指定的\n迭代次數上限後中斷計算，\n並使用近似結果。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "The maximal number of iterations\ntherefore specifies how exact \nthe approximation will be.",
  "cs": "Maximální počet iterací\nurčuje přesnost výpočtu",
  "de": "Die maximale Anzahl der Iterationen\nbestimmt die Genauigkeit der\nAnnäherung.",
  "es": "El máximo de iteraciones, por lo tanto\ndetermina qué tan exacto la \naproximación será.",
  "fr": "Le nombre maximal d'itérations\nva donc déterminer la précision de \nl'approximation.",
  "hu": "Ezáltal az iteráció lépésszámának\nmaximuma meghatározza, hogy a\nközelítő rajz mennyire lesz pontos.",
  "it": "Il numero massimo di iterazioni\nspecifica dunque quanto sarà\nesatta l'approssimazione.",
  "pt": "O número máximo de iterações\nportanto especifica quão exata \nserá a aproximação.",
  "ro": "Astfel, numarul maxim de iteratii\ndetermina cat de exacta va fi\naproximarea.",
  "ru": "Максимальное количество итераций,\nследовательно, указывает, насколько\nточной будет аппроксимация.",
  "ar": "لذلك يحدد العدد الأقصى للتكرارات\nمدى دقة هذا التقريب.",
  "bn": "তাই সর্বোচ্চ পুনরাবৃত্তির সংখ্যা\nনির্ধারণ করে আসন্ন মানটি কতটা\nনির্ভুল হবে।",
  "he": "מספר האיטרציות המרבי קובע\nלכן עד כמה מדויק\nיהיה הקירוב.",
  "hi": "अधिकतम पुनरावृत्ति संख्या तय करती है\nकि सन्निकटन कितना सटीक होगा।",
  "hy": "Հետևաբար, առավելագույն իտերացիաների\nթիվը որոշում է մոտարկման ճշգրտությունը։",
  "id": "Karena itu jumlah iterasi maksimum\nmenentukan seberapa tepat pendekatannya.",
  "is": "Hámarksfjöldi ítrana ræður því\nhversu nákvæm nálgunin verður.",
  "ja": "そのため最大反復回数によって、\n近似がどれだけ正確かが決まります。",
  "ko": "따라서 최대 반복 횟수가\n근사의 정확도를 결정합니다.",
  "nl": "Het maximale aantal iteraties bepaalt\ndus hoe nauwkeurig de benadering is.",
  "pl": "Maksymalna liczba iteracji określa\nwięc dokładność tego przybliżenia.",
  "sk": "Maximálny počet iterácií teda\nurčuje, ako presná bude\naproximácia.",
  "sr": "Максималан број итерација зато\nодређује колико ће апроксимација\nбити тачна.",
  "sv": "Det maximala antalet iterationer\nanger därför hur exakt\napproximationen blir.",
  "tr": "Dolayısıyla azami iterasyon sayısı\nyaklaşımın ne kadar keskin olacağını\nbelirler.",
  "uk": "Отже, максимальна кількість ітерацій\nвизначає точність наближення.",
  "vi": "Do đó số lần lặp tối đa quy định\nđộ chính xác của phép xấp xỉ.",
  "zh": "因此最大迭代次数决定了\n这个近似有多精确。",
  "zh-TW": "因此，最大迭代次數\n決定了近似結果的精確度。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
await xaos.setPalette({ algo: "xaos-0", seed: 156627207, phase: 0.0000 });
await xaos.setView({ x: "0", y: "0", span: 4.000000000000e+00 });
await xaos.setMaxIterations(1);
overlay.setSubtitle({
  "en": "Without any iterations you would create\njust a circle with a radius of 2\n(because of the bailout condition)",
  "cs": "Pokud neprovedeme žádné\niterace, bailout test vytvoří\nkruh o poloměru 2",
  "de": "Ohne Iterationen würde lediglich\nein Kreis mit Radius 2 entstehen.",
  "es": "Sin iteraciones, crearías sólo un \ncírculo con radio 2 (por la condición \nde borde)",
  "fr": "Si on n'effectuait pas d'itérations, on \nobserverait juste un cercle de rayon 2\n(d'après la condition de sortie).",
  "hu": "Ha a maximális lépésszám 0,\nazaz egyáltalán nincs iteráció,\negyetlen, 2 sugarú kört kapnánk\naz origó körül.",
  "it": "Senza alcuna iterazione viene\ncreato solo un cerchio di raggio 2.\n(a causa della condizione di bailout)",
  "pt": "Sem iterações você criaria\napenas um círculo com uma raio 2\n(por causa da condição do bailout)",
  "ro": "Fara nici o iteratie, s-ar crea doar\nun cerc cu raza 2\n(din cauza conditiei de salvare\n(bailout))",
  "ru": "Без каких-либо итераций вы бы\nсоздали просто круг с радиусом\n2 (из-за условия спасения)",
  "ar": "بدون أي تكرارات ستحصل فقط\nعلى دائرة نصف قطرها 2\n(بسبب شرط الهروب).",
  "bn": "কোনো পুনরাবৃত্তি ছাড়া আপনি শুধু\n2 ব্যাসার্ধের একটি বৃত্ত পাবেন\n(বেইলআউট শর্তের কারণে)।",
  "he": "ללא איטרציות כלל, נקבל\nפשוט עיגול ברדיוס 2\n(בגלל תנאי הבריחה).",
  "hi": "बिना किसी पुनरावृत्ति के केवल\nत्रिज्या 2 का एक वृत्त बनेगा\n(बेलआउट शर्त के कारण)।",
  "hy": "Առանց իտերացիաների կստեղծվեր\nընդամենը 2 շառավղով շրջան\n(bailout պայմանի պատճառով)",
  "id": "Tanpa iterasi, Anda hanya akan membuat\nlingkaran berjari-jari 2\n(karena kondisi bailout).",
  "is": "Án nokkurra ítrana fengirðu aðeins\nhring með radíus 2\n(vegna flóttaskilyrðisins).",
  "ja": "反復を行わなければ、脱出条件のため\nただの半径2の円になってしまいます。",
  "ko": "반복을 전혀 하지 않으면 탈출 조건 때문에\n반지름 2짜리 원 하나만 생깁니다.",
  "nl": "Zonder iteraties krijg je alleen een\ncirkel met straal 2\n(door de bailout-voorwaarde).",
  "pl": "Bez żadnych iteracji powstałby tylko\nokrąg o promieniu 2\n(z powodu warunku ucieczki).",
  "sk": "Bez akýchkoľvek iterácií by ste\nvytvorili len kruh s polomerom 2\n(kvôli podmienke úniku).",
  "sr": "Без икаквих итерација добили бисте\nсамо круг полупречника 2\n(због услова бекства).",
  "sv": "Utan några iterationer skulle du bara\nfå en cirkel med radien 2\n(på grund av flyktvillkoret).",
  "tr": "Hiç iterasyon olmasaydı (kaçış koşulu\nyüzünden) yalnızca yarıçapı 2 olan\nbir daire oluşurdu",
  "uk": "Без жодних ітерацій вийшло б просто\nколо радіуса 2\n(через умову втечі).",
  "vi": "Nếu không lặp lần nào, bạn chỉ\ntạo được hình tròn bán kính 2\n(do điều kiện thoát).",
  "zh": "如果不进行任何迭代，\n只会得到一个半径为 2 的圆\n（因为逃逸条件的限制）。",
  "zh-TW": "如果完全不做任何迭代，\n就只會畫出一個半徑為 2 的圓\n（因為逃逸條件的緣故）。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "Greater numbers of iterations makes\nmore exact approximations, but\nit takes much longer to calculate.",
  "cs": "Zvyšováním maximálního počtu\niterací dostaneme přesnější a\npřesnější aproximaci",
  "de": "Je höher die maximale Anzahl\nIterationen, um so exakter die\nAnnäherung und um so mehr Zeit wird für\ndie Berechnung benötigt.",
  "es": "Mayor cantidad de iteraciones logran\naproximaciones más exactas, pero toma \nmás tiempo calcularlas.",
  "fr": "Un plus grand nombre d'itérations rend\nle calcul plus précis, mais réclame \naussi un temps de calcul plus long.",
  "hu": "Ha a maximális pályahosszot\negyre nagyobb lépésszámokkal határozzuk\nmeg, a megjelenő kép egyre pontosabban\nadja vissza a halmazt, de a számítások\nidőtartama is jóval hosszabb lesz.",
  "it": "Un maggior numero di iterazioni dà\napprossimazioni migliori, ma necessita\ndi tempi di calcolo più lunghi.",
  "pt": "Números maiores de iterações faz\naproximações mais exatas, mas\ndemora mais para serem calculadas.",
  "ro": "Cresterea numarului de iteratii va\ndetermina aproximari mai exacte, dar va\nlua si mai mult timp pentru calculare.",
  "ru": "Большее число итераций делает более\nточные приближения, но это занимает\nгораздо больше времени для расчёта.",
  "ar": "زيادة عدد التكرارات تعطي\nتقريباً أكثر دقة، لكنها\nتستغرق وقتاً أطول في الحساب.",
  "bn": "বেশি পুনরাবৃত্তি আরও নির্ভুল মান দেয়,\nতবে হিসাব করতে অনেক বেশি\nসময় লাগে।",
  "he": "מספר גדול יותר של איטרציות\nנותן קירוב מדויק יותר,\nאבל החישוב אורך זמן רב יותר.",
  "hi": "अधिक पुनरावृत्तियों से सन्निकटन\nअधिक सटीक होता है, पर गणना में\nकाफ़ी अधिक समय लगता है।",
  "hy": "Ավելի մեծ իտերացիաների քանակը\nտալիս է ավելի ճշգրիտ մոտարկում,\nբայց հաշվարկը շատ ավելի երկար է տևում։",
  "id": "Jumlah iterasi lebih besar memberi\npendekatan lebih akurat, tetapi waktu\nperhitungannya jauh lebih lama.",
  "is": "Fleiri ítranir gefa nákvæmari nálgun\nen taka miklu lengri tíma í útreikning.",
  "ja": "反復回数を増やすほど近似は正確に\nなりますが、計算時間も長くなります。",
  "ko": "반복 횟수가 많을수록 근사는 정확해지지만\n계산 시간이 훨씬 오래 걸립니다.",
  "nl": "Meer iteraties geven nauwkeurigere\nbenaderingen, maar kosten veel meer\nrekentijd.",
  "pl": "Większa liczba iteracji daje\ndokładniejsze przybliżenia, ale\nobliczenia trwają znacznie dłużej.",
  "sk": "Vyšší počet iterácií prináša\npresnejšiu aproximáciu, no výpočet\ntrvá oveľa dlhšie.",
  "sr": "Већи број итерација даје тачнију\nапроксимацију, али рачунање траје\nмного дуже.",
  "sv": "Fler iterationer ger mer exakta\napproximationer, men tar mycket\nlängre tid att beräkna.",
  "tr": "Daha yüksek iterasyon sayıları daha\nkeskin yaklaşımlar verir, ama\nhesaplaması çok daha uzun sürer.",
  "uk": "Більша кількість ітерацій дає\nточніші наближення, але потребує\nзначно більше часу.",
  "vi": "Số lần lặp càng lớn thì xấp xỉ\ncàng chính xác, nhưng thời gian\ntính toán cũng lâu hơn nhiều.",
  "zh": "迭代次数越多，近似越精确，\n但计算耗时也长得多。",
  "zh-TW": "增加迭代次數可以讓近似更精確，\n但計算時間也會大幅拉長。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
await xaos.setMaxIterations(1);
await sleep(0.100);
await xaos.setMaxIterations(2);
await sleep(0.100);
await xaos.setMaxIterations(3);
await sleep(0.100);
await xaos.setMaxIterations(4);
await sleep(0.100);
await xaos.setMaxIterations(5);
await sleep(0.100);
await xaos.setMaxIterations(8);
await sleep(0.100);
await xaos.setMaxIterations(12);
await sleep(0.100);
await xaos.setMaxIterations(18);
await sleep(0.100);
await xaos.setMaxIterations(30);
await sleep(0.100);
await xaos.setMaxIterations(170);
await sleep(1.000);
await xaos.reset();
overlay.setSubtitle({
  "en": "XaoS, by default, calculates\n170 iterations.",
  "cs": "XaoS standardně počítá 170\niterací",
  "de": "XaoS verwendet standardmäßig\n170 Iterationen.",
  "es": "XaoS, por defecto, calcula 170 \niteraciones.",
  "fr": "XaoS, par défaut, calcule\n170 itérations.",
  "hu": "A XaoS program alaphelyzetben\n170 lépésnyi iterációval dolgozik.",
  "it": "XaoS, in maniera predefinita, calcola\n170 iterazioni.",
  "pt": "O XaoS, por padrão, calcula\n170 iteratições.",
  "ro": "XaoS calculeaza implicit\n170 de iteratii.",
  "ru": "По умолчанию XaoS рассчитывает\n170 итераций.",
  "ar": "يحسب XaoS افتراضياً\n170 تكراراً.",
  "bn": "XaoS ডিফল্টভাবে\n170টি পুনরাবৃত্তি হিসাব করে।",
  "he": "כברירת מחדל, XaoS מחשבת\n170 איטרציות.",
  "hi": "डिफ़ॉल्ट रूप से XaoS 170\nपुनरावृत्तियों की गणना करता है।",
  "hy": "XaoS-ը լռելյայն հաշվում է\n170 իտերացիա։",
  "id": "Secara baku, XaoS menghitung\n170 iterasi.",
  "is": "XaoS reiknar sjálfgefið\n170 ítranir.",
  "ja": "XaoSはデフォルトで\n170回の反復を計算します。",
  "ko": "XaoS는 기본적으로\n170회 반복을 계산합니다.",
  "nl": "Standaard berekent XaoS\n170 iteraties.",
  "pl": "XaoS domyślnie wykonuje\n170 iteracji.",
  "sk": "XaoS štandardne počíta\n170 iterácií.",
  "sr": "XaoS подразумевано рачуна\n170 итерација.",
  "sv": "Som standard beräknar XaoS\n170 iterationer.",
  "tr": "XaoS varsayılan olarak 170 iterasyon\nhesaplar.",
  "uk": "Типово XaoS виконує\n170 ітерацій.",
  "vi": "Mặc định, XaoS tính 170 lần lặp.",
  "zh": "XaoS 默认计算 170 次迭代。",
  "zh-TW": "XaoS 預設會計算 170 次迭代。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "In some areas you could zoom for a\nlong time without reaching this limit.",
  "cs": "V některých místech je možné\nzoomomovat poměrně dlouho bez\ndosažení limitu přesnosti",
  "de": "In gewisse Bereiche können Sie\nweit hineinzoomen, ohne inexakte\nResultate zu erhalten.",
  "es": "En algunas áreas puedes hacer zoom\ndurante bastante tiempo sin encontrar \neste límite.",
  "fr": "Dans certaines zones, on peut zoomer\ntrès longtemps sans jamais atteindre \ncette limite.",
  "hu": "Vannak olyan területek, ahová\nsokáig belenagyíthatunk anélkül, hogy\nelérnénk ezt a maximumot.",
  "it": "In alcune aree è possibile effettuare\nmolti ingrandimenti senza mai\nraggiungere questo limite.",
  "pt": "Em algumas áreas você amplia por um\nlongo tempo sem alcançar esse limite.",
  "ro": "Unele zone se pot mari mult timp\nfara a se ajunge la aceasta limita.",
  "ru": "В некоторых областях вы можете долго\nувеличивать масштаб, не достигая этого предела.",
  "ar": "في بعض المناطق يمكنك التكبير\nلفترة طويلة دون بلوغ هذا الحد.",
  "bn": "কিছু এলাকায় এই সীমায় না পৌঁছেই\nঅনেকক্ষণ জুম করা যায়।",
  "he": "באזורים מסוימים תוכלו להתקרב\nזמן רב בלי להגיע למגבלה הזו.",
  "hi": "कुछ क्षेत्रों में आप इस सीमा तक\nपहुँचे बिना लंबे समय तक ज़ूम\nकर सकते हैं।",
  "hy": "Որոշ տիրույթներում կարող եք երկար\nմոտեցնել՝ չհասնելով այս սահմանին։",
  "id": "Di beberapa area, Anda dapat memperbesar\nlama tanpa mencapai batas ini.",
  "is": "Á sumum svæðum gætirðu þysjað lengi\nán þess að ná þessum mörkum.",
  "ja": "場所によっては、この上限に達せず\n長いことズームできますが、",
  "ko": "어떤 영역에서는 이 한계에 닿지 않고\n오랫동안 확대할 수 있지만,",
  "nl": "Op sommige plekken kun je lang inzoomen\nzonder deze limiet te bereiken.",
  "pl": "W niektórych miejscach można długo\nprzybliżać, nie osiągając tego limitu.",
  "sk": "V niektorých oblastiach môžete\ndlho približovať bez dosiahnutia\ntohoto limitu.",
  "sr": "У неким областима можете дуго\nда зумирате а да не достигнете\nову границу.",
  "sv": "I vissa områden kan du zooma länge\nutan att nå denna gräns.",
  "tr": "Bazı bölgelerde bu sınıra ulaşmadan\nuzun süre yakınlaşabilirsiniz.",
  "uk": "У деяких ділянках можна довго\nнаближати, не досягаючи цієї межі.",
  "vi": "Ở một số vùng bạn có thể phóng to\nrất lâu mà chưa chạm giới hạn này.",
  "zh": "在某些区域你可以放大很久，\n都不会触及这个上限。",
  "zh-TW": "在某些區域，您可以放大很久\n都不會碰到這個上限。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
await xaos.morphView({ x: "-1.9999999999999676", y: "1.2552775948625695E-14", span: 1.523738817413e-13, spanY: 1.523758250266e-13 }, { duration: 10.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await xaos.reset();
overlay.setSubtitle({
  "en": "In other areas you get\ninexact results quite soon.",
  "cs": "V jiných místech ale \nlze dosáhnout limitu docela brzo",
  "de": "In anderen Bereichen erhalten Sie\nrelativ schnell inexakte Resultate.",
  "es": "En otras áreas obtienes resultados\ninexactos muy rápidamente.",
  "fr": "Dans d'autres zones, on peut au\ncontraire aboutir assez vite à des\nrésultats imprécis ou inexacts.",
  "hu": "Más helyeken elég hamar\npontatlan, durva részleteket kapunk.",
  "it": "In altre zone risultati inesatti sono\nraggiunti abbastanza presto.",
  "pt": "Em outras áreas você chega\na resultados inexatos mais rapidamente.",
  "ro": "In alte zone se obtin rezultate\ninexacte destul de repede.",
  "ru": "В других областях вы получите\nнеточные результаты довольно скоро.",
  "ar": "وفي مناطق أخرى تحصل على\nنتائج غير دقيقة بسرعة.",
  "bn": "অন্য এলাকায় খুব দ্রুতই\nঅনভিপ্রেত বা কম নির্ভুল ফল আসে।",
  "he": "באזורים אחרים תקבלו תוצאות\nלא מדויקות מהר מאוד.",
  "hi": "अन्य क्षेत्रों में जल्दी ही असटीक\nपरिणाम मिलने लगते हैं।",
  "hy": "Այլ տիրույթներում շատ արագ\nստանում եք ոչ ճշգրիտ արդյունքներ։",
  "id": "Di area lain, hasil kurang akurat akan\ncukup cepat terlihat.",
  "is": "Á öðrum svæðum færðu ónákvæmar\nniðurstöður mjög fljótt.",
  "ja": "すぐに不正確な結果に\nなってしまう場所もあります。",
  "ko": "다른 영역에서는 금세 부정확한\n결과가 나타납니다.",
  "nl": "Op andere plekken krijg je al snel\nonnauwkeurige resultaten.",
  "pl": "W innych bardzo szybko dostaje się\nniedokładne wyniki.",
  "sk": "V iných oblastiach dostanete\nnepresné výsledky dosť skoro.",
  "sr": "У другим областима добијате\nнетачне резултате прилично брзо.",
  "sv": "I andra områden får du inexakta\nresultat ganska snabbt.",
  "tr": "Başka bölgelerde ise oldukça çabuk\nkesin olmayan sonuçlar alırsınız.",
  "uk": "В інших неточні результати з’являються\nдуже швидко.",
  "vi": "Ở những vùng khác, kết quả nhanh\nchóng mất độ chính xác.",
  "zh": "在另一些区域，很快就会\n得到不够精确的结果。",
  "zh-TW": "但在其他區域，很快就會\n出現不夠精確的結果。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
await xaos.morphView({ x: "-1.26634765", y: "-0.0442400569", span: 1.680406370000e-05 }, { duration: 5.000, easing: ease.smoothInOut });
overlay.setSubtitle({
  "en": "Images get quite boring\nwhen this happens.",
  "cs": "výsledek je potom poněkud\njednotvárný",
  "de": "Die Bilder werden ziemlich langweilig,\nwenn dies geschieht.",
  "es": "Las imágenes se vuelven muy aburridas\ncuando esto sucede.",
  "fr": "Dans ce cas, les images perdent de\nleur netteté et deviennent ennuyeuses.",
  "hu": "Ilyenkor a kép kevésbé látványos.",
  "it": "Le immagini, in questo caso,\nnon sono molto interessanti.",
  "pt": "As imagens tornam-se feias\nquando isso acontece",
  "ro": "Imaginile devin destul de\nplictisitoare cand se intampla acest\nlucru.",
  "ru": "Изображения становятся довольно\nскучными, когда это происходит.",
  "ar": "تصبح الصور مملة جداً\nعندما يحدث ذلك.",
  "bn": "এমন হলে ছবিগুলো বেশ\nএকঘেয়ে হয়ে যায়।",
  "he": "התמונות נעשות משעממות\nכשזה קורה.",
  "hi": "ऐसा होने पर छवियाँ काफ़ी\nउबाऊ हो जाती हैं।",
  "hy": "Երբ դա տեղի է ունենում, պատկերները\nբավականին ձանձրալի են դառնում։",
  "id": "Gambar menjadi agak membosankan ketika\nhal ini terjadi.",
  "is": "Myndirnar verða fremur leiðinlegar\nþegar það gerist.",
  "ja": "そうなると画像が\nかなり単調になってしまいます。",
  "ko": "그렇게 되면 이미지가\n꽤 지루해집니다.",
  "nl": "Afbeeldingen worden dan vrij saai.",
  "pl": "Obrazy stają się wtedy\ndość nudne.",
  "sk": "Keď sa to stane, obrazy začnú\nbyť dosť nudné.",
  "sr": "Слике постају прилично досадне\nкада се то догоди.",
  "sv": "Bilder blir ganska tråkiga\nnär detta händer.",
  "tr": "Böyle olduğunda görüntüler oldukça\nsıkıcılaşır.",
  "uk": "Тоді зображення стають\nдосить нудними.",
  "vi": "Khi đó hình ảnh trở nên\nkhá nhàm chán.",
  "zh": "发生这种情况时，\n图像会变得相当单调。",
  "zh-TW": "發生這種情況時，\n影像就會變得相當單調。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
await xaos.waitComplete();
overlay.setSubtitle({
  "en": "But after increasing the number\nof iterations, you will get lots of new\nand exciting details.",
  "cs": "Po zvýšení počtu iterací ale\nvznikne mnoho nových detailů",
  "de": "Nach erhöhen der maximalen Anzahl\nIterationen erhalten Sie neue,\ninteressante Details.",
  "es": "Pero después de aumentar el número\nde iteraciones, obtienes muchos \ndetallles nuevos e interesantes.",
  "fr": "Mais si on augmente de nouveau le\nnombre d'itérations, on retrouve de \nnouveau des tas de détails excitants.",
  "hu": "Ellenben ha az iterációk lehetséges\nmaximumát megnöveljük, nagyon sok új,\nérdekes részletet láthatunk meg.",
  "it": "Ma incrementando il numero di\niterazioni, otteniamo tanti\nnuovi ed eccitanti dettagli.",
  "pt": "Mas após acrescentar o número\nde iterações, você obterá muitos\ndetalhes novos e interessantes.",
  "ro": "Dar dupa cresterea numarului de\niteratii, se obtin multe detalii\nnoi si interesante.",
  "ru": "Но после увеличения количества\nитераций, вы получите много новых\nи интересных деталей.",
  "ar": "لكن بعد زيادة عدد التكرارات،\nستحصل على الكثير من التفاصيل\nالجديدة والمثيرة.",
  "bn": "তবে পুনরাবৃত্তির সংখ্যা বাড়ালে\nআপনি অনেক নতুন ও দারুণ\nসূক্ষ্ম বিবরণ পাবেন।",
  "he": "אך לאחר הגדלת מספר האיטרציות\nתגלו המון פרטים חדשים\nומרתקים.",
  "hi": "लेकिन पुनरावृत्तियों की संख्या\nबढ़ाने पर आपको कई नए और\nरोमांचक विवरण दिखेंगे।",
  "hy": "Բայց իտերացիաների թիվը մեծացնելով՝\nկստանաք բազմաթիվ նոր և\nհետաքրքիր մանրամասներ։",
  "id": "Tetapi setelah jumlah iterasi ditambah,\nAnda akan melihat banyak detail baru\nyang menarik.",
  "is": "En með því að auka fjölda ítrana\nfærðu fullt af nýjum og spennandi\nsmáatriðum.",
  "ja": "しかし反復回数を増やせば、\n新しくて面白い細部が\nたくさん現れてきます。",
  "ko": "하지만 반복 횟수를 늘리면\n새롭고 흥미로운 세부 모습들이\n수없이 드러납니다.",
  "nl": "Maar als je het aantal iteraties\nverhoogt, verschijnen er veel nieuwe\nen boeiende details.",
  "pl": "Lecz po zwiększeniu liczby iteracji\npojawi się mnóstwo nowych,\nciekawych szczegółów.",
  "sk": "Po zvýšení počtu iterácií však\nzískate veľa nových a vzrušujúcich\ndetailov.",
  "sr": "Али повећањем броја итерација\nдобићете много нових и узбудљивих\nдетаља.",
  "sv": "Men om du ökar antalet iterationer\nfår du massor av nya och\nspännande detaljer.",
  "tr": "Ama iterasyon sayısını artırdığınızda\npek çok yeni ve heyecan verici ayrıntı\nelde edersiniz.",
  "uk": "Але збільшивши кількість ітерацій,\nви отримаєте багато нових і цікавих\nдеталей.",
  "vi": "Nhưng sau khi tăng số lần lặp,\nbạn sẽ thấy thêm rất nhiều\nchi tiết mới đầy thú vị.",
  "zh": "但只要增加迭代次数，\n就能看到许多精彩的新细节。",
  "zh-TW": "不過只要提高迭代次數，\n就能顯現出許多\n全新又精彩的細節。",
}, { pos: "bottom", align: "center" });
await xaos.setMaxIterations(400);
await overlay.textSleep();
await xaos.reset();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "Other fractals in XaoS are\ncalculated using different formulae\nand bailout tests, but the method\nis basically the same.",
  "cs": "Ostatní fraktály v XaoSovi\njsou počítáný pomocí jiných formulí\na bailout testů, ale základní\npostup je stejný",
  "de": "Andere Fraktale in XaoS werden mit\nanderen Formeln und Bailout-Tests\nberechnet, die Methode bleibt aber\ngrundsätzlich die selbe.",
  "es": "Otros fractales en XaoS son \ncalculados usando diferentes formulas\ny pruebas de borde, pero el método es \nbásicamente el mismo.",
  "fr": "Les autres fractales de XaoS sont\ncalculées à partir de formules et de \ntests de sortie différents, mais la \nméthode est toujours à peu près \nla même.",
  "hu": "A XaoS program többi fraktáljához\nmás formulák és kilépési tesztek\ntartoznak, de a számolási eljárás\nlényegében ugyanez mindenütt.",
  "it": "Gli altri frattali in XaoS sono\ncalcolati usando differenti formule\ne test di bailout, ma il metodo\nutilizzato è principalmente lo stesso.",
  "pt": "Outros fractais no XaoS são\ncalculados por fórmulas diferentes\ne testes bailout, mas o método\né basicamente o mesmo.",
  "ro": "Alti fractali din XaoS se\ncalculeaza folosind alte formule si alte\nteste de salvare (bailout), dar la baza\neste aceeasi metoda.",
  "ru": "Другие фракталы в XaoS\nрассчитываются с использованием\nразличных формул и тестов по\nспасению, но метод в основном\nтакой же.",
  "ar": "تُحسب الفركتلات الأخرى في XaoS\nباستخدام صيغ واختبارات هروب مختلفة،\nلكن الطريقة واحدة في الأساس.",
  "bn": "XaoS-এর অন্যান্য ফ্র্যাক্টাল ভিন্ন সূত্র\nও বেইলআউট পরীক্ষা ব্যবহার করে,\nকিন্তু পদ্ধতি মূলত একই।",
  "he": "פרקטלים אחרים ב-XaoS מחושבים\nבעזרת נוסחאות ומבחני בריחה שונים,\nאך השיטה בעיקרה זהה.",
  "hi": "XaoS के अन्य फ्रैक्टल अलग सूत्रों\nऔर बेलआउट परीक्षणों से गिने जाते हैं,\nपर मूल विधि एक जैसी ही है।",
  "hy": "XaoS-ի այլ ֆրակտալները հաշվվում են\nտարբեր բանաձևերով և bailout\nթեստերով, բայց մեթոդը նույնն է։",
  "id": "Fraktal lain di XaoS dihitung dengan\nrumus dan uji bailout berbeda, tetapi\nmetodenya pada dasarnya sama.",
  "is": "Aðrir fraktalar í XaoS eru reiknaðir\nmeð öðrum formúlum og flóttaprófum,\nen aðferðin er í grundvallaratriðum\nsú sama.",
  "ja": "XaoSの他のフラクタルも、\n公式や脱出判定こそ異なりますが、\n基本的な方法は同じです。",
  "ko": "XaoS의 다른 프랙탈도 공식과\n탈출 판정은 다르지만,\n기본적인 방법은 같습니다.",
  "nl": "Andere fractals in XaoS gebruiken\nandere formules en bailout-tests, maar\nde methode is in principe gelijk.",
  "pl": "Inne fraktale w XaoS używają innych\nwzorów i testów ucieczki, ale sama\nmetoda jest w zasadzie taka sama.",
  "sk": "Ostatné fraktály v XaoS sa počítajú\npomocou iných vzorcov a testov úniku,\nno metóda je v zásade rovnaká.",
  "sr": "Други фрактали у XaoS-у рачунају се\nдругачијим формулама и тестовима\nбекства, али је метод у основи исти.",
  "sv": "Andra fraktaler i XaoS beräknas med\nolika formler och flyktvillkor, men\nmetoden är i grunden densamma.",
  "tr": "XaoS'taki diğer fraktallar farklı\nformüller ve kaçış testleriyle\nhesaplanır, ama yöntem temelde aynıdır.",
  "uk": "Інші фрактали у XaoS використовують\nінші формули та тести втечі, але\nсам метод по суті такий самий.",
  "vi": "Các phân hình khác trong XaoS dùng\ncông thức và điều kiện thoát khác,\nnhưng phương pháp cơ bản vẫn vậy.",
  "zh": "XaoS 中的其他分形使用\n不同的公式和逃逸测试，\n但基本方法是相同的。",
  "zh-TW": "XaoS 中的其他碎形\n使用的是不同的公式與逃逸測試，\n但基本原理是相同的。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "So many calculations are required\nthat XaoS performs lots of\noptimizations.\n\nYou might want to read about\nthese in the documentation.",
  "cs": "Tento postup je náročný\nna výkon počítače. XaoS\nmá mnoho optimalizací o kerých\nse můžete dočíst v dokumentaci",
  "de": "Es sind so viele Berechnungen notwendig,\ndass XaoS viele Optimierungen\nvornehmen muss.\n\nMehr Informationen darüber finden Sie\nin der Dokumentation",
  "es": "Se requiere mucho cálculo para\nque XaoS realice muchas optimizaciones.\n\nPuedes leer más sobre esto, en la \ndocumentación.",
  "fr": "Il y a une telle quantité de calculs\nà accomplir que XaoS doit effectuer\ndes tas d'optimisations pour gagner\ndu temps...\n\nSi vous le souhaitez, vous pouvez lire\nplus de détails dans la documentation.",
  "hu": "Olyan sok számításra van szükség,\nhogy a XaoS programba számos\noptimalizációs eljárást is\nbe kellett építeni.\n\nEzekről az eljárásokról részletesen a\ndokumentációban olvashat az\nérdeklődő felhasználó.",
  "it": "Sono richiesti così tanti calcoli\nche XaoS deve eseguire molte\nottimizzazioni.\n\nPer maggiori dettagli a riguardo\nconsultare la documentazione",
  "pt": "Então muitos cálculos são necessários\npara que o Xaos execute muitas\notimizações.\n\nVocê pode ler sobre\nisso na documentação",
  "ro": "Deoarece este nevoie de atat de multe\ncalcule, XaoS face foarte multe\noptimizari.\n\nDaca doriti, puteti citi despre acestea\nîn documentație",
  "ru": "Требуется так много\nвычислений, что XaoS\nвыполняет много оптимизаций.\n\nВы можете прочитать об\nэтом в документации.",
  "ar": "تُطلب حسابات كثيرة جداً لدرجة أن\nXaoS يُجري الكثير من التحسينات.\n\nقد ترغب في قراءة المزيد\nعنها في التوثيق.",
  "bn": "এত বেশি হিসাব দরকার হয় যে XaoS\nঅনেক অপ্টিমাইজেশন করে।\n\nডকুমেন্টেশনে এ সম্পর্কে\nআরও পড়তে পারেন।",
  "he": "נדרשים כל כך הרבה חישובים\nש-XaoS מבצעת שלל אופטימיזציות.\n\nתוכלו לקרוא עליהן\nבתיעוד.",
  "hi": "इतनी अधिक गणनाएँ लगती हैं कि XaoS\nकई ऑप्टिमाइज़ेशन करता है।\n\nइनके बारे में आप दस्तावेज़ों\nमें पढ़ सकते हैं।",
  "hy": "Պահանջվում են այնքան շատ հաշվարկներ,\nոր XaoS-ը կատարում է բազմաթիվ\nօպտիմալացումներ։\n\nԴրանց մասին կարող եք կարդալ\nփաստաթղթերում։",
  "id": "Saking banyaknya perhitungan, XaoS\nmelakukan banyak optimasi.\n\nBaca selengkapnya di dokumentasi.",
  "is": "Svo margir útreikningar eru nauðsynlegir\nað XaoS framkvæmir fjölda bestana.\n\nÞú getur lesið um þær í\nleiðbeiningunum.",
  "ja": "非常に多くの計算が必要なため、\nXaoSはさまざまな最適化を\n行っています。\n\n詳しくはドキュメントをご覧ください。",
  "ko": "계산량이 매우 많기 때문에\nXaoS는 수많은 최적화를 수행합니다.\n\n자세한 내용은 문서에서\n확인해 보십시오.",
  "nl": "Er is zo veel rekenwerk nodig dat XaoS\nvele optimalisaties toepast.\n\nLees daarover meer in de documentatie.",
  "pl": "Potrzeba tak wielu obliczeń,\nże XaoS stosuje liczne optymalizacje.\n\nWięcej na ten temat znajdziesz\nw dokumentacji.",
  "sk": "Vyžaduje sa toľko výpočtov, že XaoS\nvykonáva množstvo optimalizácií.\n\nMôžete si o nich prečítať\nv dokumentácii.",
  "sr": "Потребно је толико прорачуна да XaoS\nкористи многе оптимизације.\n\nО њима можете прочитати\nу документацији.",
  "sv": "Det krävs så många beräkningar att\nXaoS utför mängder av optimeringar.\n\nDu kan läsa om dessa i\ndokumentationen.",
  "tr": "O kadar çok hesaplama gerekir ki XaoS\npek çok iyileştirme uygular.\n\nBunları belgelerde okuyabilirsiniz.",
  "uk": "Потрібно стільки обчислень, що XaoS\nзастосовує безліч оптимізацій.\n\nПро них можна почитати\nв документації.",
  "vi": "Do cần quá nhiều phép tính nên XaoS\nthực hiện rất nhiều tối ưu hóa.\n\nBạn có thể đọc thêm về chúng\ntrong tài liệu hướng dẫn.",
  "zh": "所需计算量如此庞大，\n因此 XaoS 做了大量优化。\n\n你可以在文档中了解更多。",
  "zh-TW": "由於需要如此龐大的運算量，\nXaoS 實作了許多最佳化技術。\n\n您不妨到說明文件中閱讀相關介紹。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
