// Converted from XaoS tutorial/intro.xaf
// SPDX-License-Identifier: GPL-2.0-or-later

await xaos.setPalette({ preset: 0, phase: 0.0000 });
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
await xaos.setSolidGuessRange(50);
await xaos.setFormula("barnsley");
await xaos.setAngle(0.0000);
await xaos.setMaxIterations(7);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
await xaos.setView({ x: "0.63179", y: "0.75369", span: 4.193200000000e-01 });
overlay.clearScreen();
overlay.setSubtitle({
  "en": "...Fractals...",
  "cs": "...Fraktály...",
  "de": "...Fraktale...",
  "es": "...Fractales...",
  "fr": "...Fractales...",
  "hu": "Fraktálok...",
  "it": "...Frattali...",
  "pt": "...Fractais...",
  "ro": "...Fractalii...",
  "ru": "...Фракталы...",
  "ar": "...الفركتلات...",
  "bn": "...ফ্র্যাক্টাল...",
  "he": "...פרקטלים...",
  "hi": "...फ्रैक्टल...",
  "hy": "...Ֆրակտալներ...",
  "id": "...Fraktal...",
  "is": "...Fraktalar...",
  "ja": "…フラクタル…",
  "ko": "...프랙탈...",
  "nl": "...Fractals...",
  "pl": "...Fraktale...",
  "sk": "...Fraktály...",
  "sr": "...Фрактали...",
  "sv": "...Fraktaler...",
  "tr": "...Fraktallar...",
  "uk": "...Фрактали...",
  "vi": "...Phân hình...",
  "zh": "...分形...",
  "zh-TW": "……碎形……",
}, { pos: "center", align: "center" });
await sleep(5.000);
overlay.clearScreen();
overlay.setSubtitle({
  "en": "What is a fractal?",
  "cs": "Co to je?",
  "de": "Was ist ein Fraktal?",
  "es": "¿Qué es un fractal?",
  "fr": "Qu'est ce que c'est ?",
  "hu": "Mit is nevezünk fraktálnak?",
  "it": "Cos'è un frattale?",
  "pt": "O que é um fractal?",
  "ro": "Ce este un fractal?",
  "ru": "Что такое фрактал?",
  "ar": "ما هو الفركتل؟",
  "bn": "ফ্র্যাক্টাল কী?",
  "he": "מהו פרקטל?",
  "hi": "फ्रैक्टल क्या है?",
  "hy": "Ի՞նչ է ֆրակտալը։",
  "id": "Apa itu fraktal?",
  "is": "Hvað er fraktall?",
  "ja": "フラクタルとは何でしょうか？",
  "ko": "프랙탈이란 무엇일까요?",
  "nl": "Wat is een fractal?",
  "pl": "Czym jest fraktal?",
  "sk": "Čo je to fraktál?",
  "sr": "Шта је фрактал?",
  "sv": "Vad är en fraktal?",
  "tr": "Fraktal nedir?",
  "uk": "Що таке фрактал?",
  "vi": "Phân hình (fractal) là gì?",
  "zh": "什么是分形？",
  "zh-TW": "什麼是碎形？",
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
  "en": "Still in the dark?",
  "cs": "Něco snad není jasné?",
  "de": "Noch Fragen?",
  "es": "¿Todavía en tinieblas?",
  "fr": "Vous ne comprenez toujours pas?",
  "hu": "Még mindig nem világos?",
  "it": "Brancolate nel buio?",
  "pt": "Ainda não entendeu?",
  "ro": "Esti inca in bezna?",
  "ru": "Всё ещё в темноте?",
  "ar": "هل ما زال الأمر غامضاً؟",
  "bn": "এখনও ধোঁয়াশা লাগছে?",
  "he": "עדיין לא ברור?",
  "hi": "अभी भी समझ नहीं आया?",
  "hy": "Դեռ անհասկանալի՞ է։",
  "id": "Masih bingung?",
  "is": "Er þetta enn óljóst?",
  "ja": "まだピンときませんか？",
  "ko": "아직 감이 안 오시나요?",
  "nl": "Nog steeds geen idee?",
  "pl": "Nadal niejasne?",
  "sk": "Stále tápate v tme?",
  "sr": "И даље вам није јасно?",
  "sv": "Känns det fortfarande oklart?",
  "tr": "Hâlâ anlaşılmadı mı?",
  "uk": "Усе ще незрозуміло?",
  "vi": "Vẫn thấy mù mờ ư?",
  "zh": "还是有点摸不着头脑？",
  "zh-TW": "還是一頭霧水嗎？",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "Don't worry.\nThis definition is only important if\nyou're a mathematician.",
  "cs": "Nevadí.\n\nVětšina matematiků stejně není\ntouto definicí uspokojena",
  "de": "Egal. Diese Definition ist anfechtbar.",
  "es": "No te preocupes.\nEsta definición sólo es importante\nsi eres un matemático.",
  "fr": "Ne vous inquiétez pas :\nCette définition est discutable.",
  "hu": "Semmi baj!\nEz a definíció csupán\nmatematikusok számára fontos.",
  "it": "Non preoccupatevi.\nQuesta definizione è importante solo se\nsiete dei matematici.",
  "pt": "Não se preocupe.\nEssa definição só será importante se\nvocê for um matemático.",
  "ro": "Nu te ingrijora.\nAceasta definitie este importanta numai\ndaca esti matematician.",
  "ru": "Не беспокойся\nЭто определение важно,\nтолько если вы математик.",
  "ar": "لا تقلق.\nهذا التعريف مهم فقط\nإذا كنت عالِم رياضيات.",
  "bn": "চিন্তা করবেন না।\nএই সংজ্ঞাটি শুধু গণিতবিদদের\nজন্যই গুরুত্বপূর্ণ।",
  "he": "אל תדאגו.\nההגדרה הזו חשובה רק אם\nאתם מתמטיקאים.",
  "hi": "चिंता न करें।\nयह परिभाषा केवल तभी महत्वपूर्ण है\nजब आप गणितज्ञ हों।",
  "hy": "Մի անհանգստացեք։\nԱյս սահմանումը կարևոր է միայն\nեթե դուք մաթեմատիկոս եք։",
  "id": "Jangan khawatir.\nDefinisi ini hanya penting jika Anda\nseorang matematikawan.",
  "is": "Hafðu engar áhyggjur.\nÞessi skilgreining skiptir aðeins máli\nef þú ert stærðfræðingur.",
  "ja": "ご心配なく。\nこの定義が重要なのは\n数学者だけですから。",
  "ko": "걱정하지 마십시오.\n이 정의는 수학자에게만 중요합니다.",
  "nl": "Geen zorgen.\nDeze definitie is alleen belangrijk\nals je wiskundige bent.",
  "pl": "Nie martw się.\nTa definicja jest ważna tylko wtedy,\ngdy jesteś matematykiem.",
  "sk": "Nebojte sa.\nTáto definícia je dôležitá len vtedy,\nak ste matematik.",
  "sr": "Не брините.\nОва дефиниција је важна само\nако сте математичар.",
  "sv": "Oroa dig inte.\nDenna definition är bara viktig om\ndu är matematiker.",
  "tr": "Endişelenmeyin.\nBu tanım yalnızca bir matematikçiyseniz\nönemlidir.",
  "uk": "Не хвилюйтеся.\nЦе визначення важливе лише тоді,\nякщо ви математик.",
  "vi": "Đừng lo lắng.\nĐịnh nghĩa này chỉ quan trọng\nnếu bạn là nhà toán học.",
  "zh": "别担心。\n这个定义只有数学家\n才需要真正关心。",
  "zh-TW": "別擔心。\n這個定義只有在您是數學家時\n才需要特別在意。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "In English,\na fractal is a shape",
  "cs": "Jednoduše:",
  "de": "In einfacheren Worten:\nEin Fraktal ist eine Form,",
  "es": "Un fractal es, simplemente,\nuna figura",
  "fr": "Plus simplement :\nUne fractale est une forme",
  "hu": "Hétköznapi fogalmazással\na fraktál olyan alakzat",
  "it": "In termini pratici,\nun frattale è una forma",
  "pt": "Em inglês,\num fractal é uma forma",
  "ro": "In romana,\nun fractal este o forma",
  "ru": "По-английски,\nфрактал - это форма",
  "ar": "ببساطة،\nالفركتل هو شكل",
  "bn": "সহজ ভাষায়,\nফ্র্যাক্টাল হলো এমন একটি আকার",
  "he": "במילים פשוטות,\nפרקטל הוא צורה",
  "hi": "सरल शब्दों में,\nफ्रैक्टल एक ऐसी आकृति है",
  "hy": "Պարզ ասած՝\nֆրակտալը մի պատկեր է,",
  "id": "Dengan bahasa sederhana,\nfraktal adalah sebuah bentuk",
  "is": "Á einföldu máli\ner fraktall form",
  "ja": "わかりやすく言うと、\nフラクタルとは",
  "ko": "쉽게 말해서,\n프랙탈은 어떤 도형인데,",
  "nl": "In gewone taal:\neen fractal is een vorm",
  "pl": "Po polsku:\nfraktal to kształt,",
  "sk": "Jednoducho povedané,\nfraktál je útvar,",
  "sr": "Једноставно речено,\nфрактал је облик",
  "sv": "På ren svenska\när en fraktal en form",
  "tr": "Sade bir dille ifade edersek,\nfraktal bir şekildir;",
  "uk": "Простими словами:\nфрактал — це фігура,",
  "vi": "Nói một cách dễ hiểu,\nphân hình là một hình dạng",
  "zh": "通俗地说，\n分形就是一种图形，",
  "zh-TW": "用白話來說，\n碎形是一種形狀，",
}, { pos: "center", align: "center" });
await overlay.textSleep();
await xaos.setMaxIterations(9);
overlay.display();
overlay.setSubtitle({
  "en": "that is built from pieces",
  "cs": "fraktál je složený z částí",
  "de": "zusammengesetzt aus Einzelstücken,",
  "es": "que es construida a partir de \npiezas",
  "fr": "composée d'éléments",
  "hu": "mely bizonyos részekből áll,",
  "it": "costituita da parti",
  "pt": "que é construída de fragmentos",
  "ro": "care se construieste din bucati,",
  "ru": "который построен из кусочков",
  "ar": "مكوّن من أجزاء",
  "bn": "যা অনেক টুকরো দিয়ে তৈরি,",
  "he": "הבנויה מחלקים",
  "hi": "जो ऐसे हिस्सों से बनी होती है",
  "hy": "որը կազմված է մասերից,",
  "id": "yang tersusun dari bagian-bagian",
  "is": "sem samanstendur af hlutum",
  "ja": "いくつかの部分から\n組み立てられた図形で、",
  "ko": "여러 조각으로 이루어져 있고",
  "nl": "die is opgebouwd uit stukjes",
  "pl": "który składa się z części,",
  "sk": "ktorý sa skladá z častí,",
  "sr": "који је састављен од делова,",
  "sv": "som är uppbyggd av delar",
  "tr": "parçalardan oluşan",
  "uk": "яка складається з частин,",
  "vi": "được cấu tạo từ các mảnh nhỏ,",
  "zh": "它由许多部分组成，",
  "zh-TW": "它由許多小部分組成，",
}, { pos: "center", align: "center" });
await overlay.textSleep();
await xaos.setMaxIterations(11);
overlay.setSubtitle({
  "en": "each of which is approximately a\nreduced size copy of the whole\nfractal.",
  "cs": "kde každá je přibližná\nzmenšená kopie celku",
  "de": "von denen jedes angenähert eine\nverkleinerte Kopie des Ganzen ist.",
  "es": "cada una de las cuales es\naproximadamente una copia reducida\ndel fractal completo.",
  "fr": "qui sont chacun une copie en\nréduction de la forme générale",
  "hu": "minden egyes rész \naz egész fraktálhoz nagyon\nhasonló kicsinyített kópia.",
  "it": "ognuna delle quali è approssimativamente\nuna copia in misura ridotta dell'intero\nfrattale.",
  "pt": "sendo que cada fragmento é uma\ncópia reduzida de todo o \nfractal.",
  "ro": "si fiecare dintre aceste bucati\neste o copie aproximativa la scara\nredusa a intregului fractal.",
  "ru": "каждый из которых представляет\nсобой уменьшенную копию всего\nфрактала.",
  "ar": "كل جزء منها يمثل تقريباً\nنسخة مصغّرة من\nالفركتل الكامل.",
  "bn": "যার প্রতিটি অংশই প্রায় পুরো\nফ্র্যাক্টালটির একটি ছোট\nঅনুরূপ প্রতিলিপি।",
  "he": "שכל אחד מהם הוא בקירוב\nעותק מוקטן של\nהפרקטל השלם.",
  "hi": "जिनमें से प्रत्येक लगभग पूरे\nफ्रैक्टल की एक छोटी प्रति\nहोता है।",
  "hy": "որոնցից յուրաքանչյուրն ամբողջ\nֆրակտալի մոտավոր փոքրացված\nպատճենն է։",
  "id": "yang masing-masing kurang lebih berupa\nsalinan diperkecil dari seluruh fraktal.",
  "is": "þar sem hver hluti er nokkurn veginn\nminnkuð eftirmynd af öllum\nfraktalnum.",
  "ja": "それぞれの部分が全体の\nおおよそ縮小コピーに\nなっているもののことです。",
  "ko": "각 조각이 전체 프랙탈의\n대략적인 축소 복사본인\n도형을 말합니다.",
  "nl": "die elk bij benadering een verkleinde\nkopie zijn van de gehele fractal.",
  "pl": "z których każda jest w przybliżeniu\npomniejszoną kopią całego\nfraktala.",
  "sk": "z ktorých každá je približne\nzmenšenou kópiou celého\nfraktálu.",
  "sr": "од којих је сваки приближно\nумањена копија целог фрактала.",
  "sv": "där varje del ungefär är en\nförminskad kopia av hela\nfraktalen.",
  "tr": "ve bu parçaların her biri bütün\nfraktalın küçültülmüş yaklaşık bir\nkopyası olan.",
  "uk": "кожна з яких є приблизно\nзменшеною копією всього\nфрактала.",
  "vi": "mỗi mảnh gần giống một bản sao\nthu nhỏ của toàn bộ phân hình.",
  "zh": "每一部分都近似于\n整个分形缩小后的副本。",
  "zh-TW": "而每一小部分都近似於\n整個碎形縮小後的複製品。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
await xaos.setMaxIterations(12);
overlay.setSubtitle({
  "en": "This process repeats itself",
  "cs": "Neustálým kopírováním",
  "de": "Dieser Prozess, immer wieder angewendet,",
  "es": "Este proceso se repite",
  "fr": "ce processus répété à l'infini",
  "hu": "Ez az eljárás\nönmagát ismétli:",
  "it": "Questo processo si ripete all'infinito",
  "pt": "Esse processo se repete",
  "ro": "Acest proces se repeta",
  "ru": "Этот процесс повторяется сам",
  "ar": "تتكرر هذه العملية نفسها",
  "bn": "এই প্রক্রিয়াটি বারবার পুনরাবৃত্ত হয়",
  "he": "התהליך הזה חוזר על עצמו",
  "hi": "यह प्रक्रिया खुद को दोहराती है",
  "hy": "Այս գործընթացը կրկնվում է՝",
  "id": "Proses ini berulang terus-menerus",
  "is": "Þetta ferli endurtekur sig",
  "ja": "この過程が繰り返されて",
  "ko": "이 과정이 스스로 반복되면서",
  "nl": "Dit proces herhaalt zich",
  "pl": "Ten proces powtarza się,",
  "sk": "Tento proces sa opakuje,",
  "sr": "Овај процес се понавља",
  "sv": "Denna process upprepar sig",
  "tr": "Bu süreç kendi kendini tekrarlayarak",
  "uk": "Цей процес повторюється знову,",
  "vi": "Quá trình này tự lặp lại",
  "zh": "这个过程不断重复，",
  "zh-TW": "這個過程會不斷重複，",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setMaxIterations(13);
await sleep(1.000);
await xaos.setMaxIterations(14);
await sleep(0.500);
await xaos.setMaxIterations(15);
await sleep(0.200);
await xaos.setMaxIterations(17);
await sleep(0.200);
await xaos.setMaxIterations(20);
await sleep(0.200);
await xaos.setMaxIterations(25);
overlay.setSubtitle({
  "en": "to build the complete fractal.",
  "cs": "vznikne celý fraktál.",
  "de": "erzeugt das gesamte Fraktal.",
  "es": "hasta completar el fractal.",
  "fr": "construit la fractale en entier.",
  "hu": "így épül fel a teljes fraktál.",
  "it": "per creare l'intero frattale.",
  "pt": "até construir um fractal completo.",
  "ro": "pentru a construi fractalul complet.",
  "ru": "построить полный фрактал.",
  "ar": "لبناء الفركتل الكامل.",
  "bn": "সম্পূর্ণ ফ্র্যাক্টালটি তৈরি করতে।",
  "he": "כדי לבנות את הפרקטל המלא.",
  "hi": "और पूरा फ्रैक्टल बनाती है।",
  "hy": "ամբողջական ֆրակտալը ստեղծելու համար։",
  "id": "untuk membentuk fraktal yang utuh.",
  "is": "til að byggja upp allan fraktalinn.",
  "ja": "フラクタル全体が作られます。",
  "ko": "완전한 프랙탈을 이룹니다.",
  "nl": "om de volledige fractal op te bouwen.",
  "pl": "aby zbudować cały fraktal.",
  "sk": "aby vytvoril celý fraktál.",
  "sr": "да би се створио цео фрактал.",
  "sv": "för att bygga upp hela fraktalen.",
  "tr": "tüm fraktalı oluşturur.",
  "uk": "щоб побудувати повний фрактал.",
  "vi": "để tạo nên toàn bộ phân hình.",
  "zh": "从而构建出完整的分形。",
  "zh-TW": "進而構成完整的碎形。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "There are many surprising\nfacts about fractals:",
  "cs": "Co je na fraktálech tak zajímavého?",
  "de": "Fraktale haben viele\nüberraschende Eigenschaften.",
  "es": "Hay muchos hechos sorprendentes\nsobre los fractales:",
  "fr": "Les fractales possèdent des\npropriétés surprenantes.",
  "hu": "A fraktálok számos meglepő\ntulajdonsággal rendelkeznek:",
  "it": "I frattali sono caratterizzati\nda proprietà sorprendenti:",
  "pt": "Há muitos fatos surpreendentes\nsobre os fractais:",
  "ro": "Exista multe lucruri surprinzatoare\ndespre fractali:",
  "ru": "Есть много удивительных\nфактов о фракталах:",
  "ar": "هناك العديد من الحقائق\nالمدهشة حول الفركتلات:",
  "bn": "ফ্র্যাক্টাল সম্পর্কে অনেক\nবিস্ময়কর তথ্য আছে:",
  "he": "ישנן עובדות מפתיעות רבות\nעל פרקטלים:",
  "hi": "फ्रैक्टल के बारे में कई\nआश्चर्यजनक तथ्य हैं:",
  "hy": "Ֆրակտալների մասին կան բազմաթիվ\nզարմանալի փաստեր։",
  "id": "Ada banyak fakta mengejutkan\ntentang fraktal:",
  "is": "Til eru margar óvæntar staðreyndir\num fraktala:",
  "ja": "フラクタルには驚くべき\n性質がたくさんあります。",
  "ko": "프랙탈에는 놀라운 사실이\n아주 많습니다:",
  "nl": "Er zijn veel verrassende feiten\nover fractals:",
  "pl": "O fraktalach istnieje wiele\nzaskakujących faktów:",
  "sk": "O fraktáloch existuje mnoho\nprekvapivých skutočností:",
  "sr": "Постоји много изненађујућих\nчињеница о фракталима:",
  "sv": "Det finns många överraskande\nfakta om fraktaler:",
  "tr": "Fraktallar hakkında pek çok\nşaşırtıcı gerçek vardır:",
  "uk": "Про фрактали відомо багато\nдивовижних фактів:",
  "vi": "Có nhiều sự thật đáng ngạc nhiên\nvề phân hình:",
  "zh": "关于分形有许多\n令人惊奇的事实：",
  "zh-TW": "碎形有許多令人驚訝的特性：",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await sleep(1.000);
overlay.setSubtitle({
  "en": "Fractals are independent of scale,",
  "cs": "Jsou nezavislé na měřítku",
  "de": "Fraktale sind maßstabsunabhängig,",
  "es": "son independientes de la escala,",
  "fr": "Elles sont indépendantes de\nl'échelle choisie pour les visualiser.",
  "hu": "nemigen változnak,\nha kicsinyítjük vagy\nnagyítjuk őket,",
  "it": "I frattali non dipendono dalla scala,",
  "pt": "Os fractais são independentes de escala,",
  "ro": "Fractalii nu depind de scala,",
  "ru": "Фракталы не зависят от масштаба,",
  "ar": "الفركتلات مستقلة عن المقياس،",
  "bn": "ফ্র্যাক্টাল স্কেল-নিরপেক্ষ,",
  "he": "פרקטלים אינם תלויים בקנה מידה,",
  "hi": "फ्रैक्टल पैमाने से स्वतंत्र होते हैं,",
  "hy": "Ֆրակտալները կախված չեն մասշտաբից,",
  "id": "Fraktal tidak bergantung pada skala,",
  "is": "Fraktalar eru óháðir mælikvarða,",
  "ja": "スケールに依存せず、",
  "ko": "프랙탈은 축척과 무관하고,",
  "nl": "Fractals zijn schaalonafhankelijk,",
  "pl": "fraktale nie zależą od skali,",
  "sk": "Fraktály nezávisia od mierky,",
  "sr": "Фрактали не зависе од размере,",
  "sv": "Fraktaler är oberoende av skala,",
  "tr": "Fraktallar ölçekten bağımsızdır,",
  "uk": "фрактали не залежать від масштабу,",
  "vi": "Phân hình không phụ thuộc tỷ lệ,",
  "zh": "分形与尺度无关，",
  "zh-TW": "碎形與尺度無關，",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.morphView({ x: "0.0", y: "0.0", span: 2.500000000000e+00 }, { duration: 6.000, easing: ease.smoothInOut });
await xaos.waitComplete();
overlay.display();
overlay.setSubtitle({
  "en": "they are self similar,",
  "cs": "Jsou soběpodobné",
  "de": "sie sind selbstähnlich,",
  "es": "son autosimilares,",
  "fr": "l' Auto-similarité.",
  "hu": "önhasonlók,",
  "it": "sono autosomiglianti,",
  "pt": "eles são auto-similares,",
  "ro": "sunt auto-similari,",
  "ru": "они похожи друг на друга,",
  "ar": "وهي متشابهة ذاتياً،",
  "bn": "এগুলো স্ব-সদৃশ,",
  "he": "הם בעלי דמיון עצמי,",
  "hi": "वे स्व-समान होते हैं,",
  "hy": "դրանք ինքնանման են",
  "id": "memiliki kemiripan diri,",
  "is": "þeir eru sjálfslíkir,",
  "ja": "自己相似性を持ち、",
  "ko": "자기 유사성을 가지며,",
  "nl": "ze zijn zelfgelijkend,",
  "pl": "są samopodobne",
  "sk": "sú sebapodobné,",
  "sr": "они су самослични,",
  "sv": "de är självlikformiga,",
  "tr": "kendine benzerdirler,",
  "uk": "вони самоподібні",
  "vi": "chúng có tính tự đồng dạng,",
  "zh": "它们具有自相似性，",
  "zh-TW": "它們具有自相似性，",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "and they often resemble objects\nfound in the nature",
  "cs": "A často se vyskytují\nv přirodě.",
  "de": "und sie beschreiben Objekte,\nwie sie in der Natur vorkommen.",
  "es": "y recuerdan objetos encontrados\nen la naturaleza",
  "fr": "Elles ressemblent à des\nobjets naturels.",
  "hu": "és olyan, a természetben\nis előforduló alakzatokhoz\nhasonlítanak, mint\npéldául a felhők, hegyek\nvagy a partvonalak.",
  "it": "e spesso riproducono oggetti\nche si trovano in natura.",
  "pt": "e eles geralmente assemelham-se a objetos\nencontrados na natureza",
  "ro": "si de multe ori se aseamana unor\nobiecte din natura",
  "ru": "и они часто напоминают предметы,\nнайденные в природе",
  "ar": "وغالباً ما تشبه أشياءً\nموجودة في الطبيعة.",
  "bn": "এবং প্রায়ই প্রকৃতির বিভিন্ন\nবস্তুর মতো দেখতে হয়।",
  "he": "ולעיתים קרובות הם מזכירים\nעצמים המצויים בטבע.",
  "hi": "और अक्सर प्रकृति में पाई जाने\nवाली चीज़ों जैसे दिखते हैं।",
  "hy": "և հաճախ նման են բնության մեջ\nհանդիպող առարկաների։",
  "id": "dan sering kali menyerupai benda-benda\nyang ditemukan di alam.",
  "is": "og líkjast oft fyrirbærum\nsem finnast í náttúrunni.",
  "ja": "自然界にある形に\nよく似ています。",
  "ko": "자연에서 볼 수 있는 물체와\n닮은 경우가 많습니다.",
  "nl": "en ze lijken vaak op objecten\nuit de natuur.",
  "pl": "i często przypominają obiekty\nwystępujące w przyrodzie.",
  "sk": "a často pripomínajú objekty\nz prírody.",
  "sr": "и често подсећају на предмете\nиз природе.",
  "sv": "och de liknar ofta objekt\nsom finns i naturen.",
  "tr": "ve doğada bulunan nesnelere\nsıkça benzerler",
  "uk": "і часто нагадують об’єкти,\nякі трапляються в природі.",
  "vi": "và thường giống các vật thể\ntrong tự nhiên.",
  "zh": "并且常常与自然界中的\n物体十分相似。",
  "zh-TW": "而且常與自然界中的\n物體十分相似。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.display();
overlay.setSubtitle({
  "en": "There are also many\nmathematical structures\nthat define fractals,",
  "cs": "Ale i hodně matematických\nkonstrukcí jsou fraktály",
  "de": "Es gibt auch viele mathematische\nStrukturen, die Fraktale sind.",
  "es": "Hay muchas estructuras \nmatemáticas que son\nfractales,",
  "fr": "De nombreux objets mathématiques\nsont des fractales",
  "hu": "Nagyon sok matematikai\nstruktúra fraktált\nhatároz meg,",
  "it": "Esistono anche molte\nstrutture matematiche\nche definiscono i frattali,",
  "pt": "Há também muitas\nestruturas matemáticas\nque definem fractais,",
  "ro": "Exista si multe structuri\nmatematice care definesc fractalii,",
  "ru": "Есть также много\nматематических структур,\nкоторые определяют фракталы,",
  "ar": "وهناك أيضاً العديد من\nالبُنى الرياضية\nالتي تُعرِّف الفركتلات،",
  "bn": "এমন অনেক গাণিতিক গঠনও রয়েছে\nযা ফ্র্যাক্টালকে সংজ্ঞায়িত করে,",
  "he": "ישנם גם מבנים\nמתמטיים רבים\nהמגדירים פרקטלים,",
  "hi": "ऐसी कई गणितीय संरचनाएँ भी हैं\nजो फ्रैक्टल को परिभाषित करती हैं,",
  "hy": "Կան նաև բազմաթիվ մաթեմատիկական\nկառուցվածքներ, որոնք սահմանում են\nֆրակտալներ,",
  "id": "Ada juga banyak struktur matematika\nyang mendefinisikan fraktal,",
  "is": "Til eru einnig margar stærðfræðilegar\nformgerðir sem skilgreina fraktala,",
  "ja": "また、画面に見えている\nようなフラクタルを定義する",
  "ko": "또한 프랙탈을 정의하는\n수학적 구조도 많습니다.",
  "nl": "Er zijn ook veel wiskundige\nstructuren die fractals definiëren,",
  "pl": "Istnieje też wiele struktur\nmatematycznych definiujących\nfraktale,",
  "sk": "Existuje tiež veľa matematických\nštruktúr, ktoré definujú\nfraktály,",
  "sr": "Постоји и много математичких\nструктура које дефинишу фрактале,",
  "sv": "Det finns också många matematiska\nstrukturer som definierar\nfraktaler,",
  "tr": "Fraktalları tanımlayan pek çok\nmatematiksel yapı da vardır,",
  "uk": "Існує також багато математичних\nструктур, які визначають фрактали,",
  "vi": "Cũng có nhiều cấu trúc toán học\ndùng để định nghĩa phân hình,",
  "zh": "还有许多数学结构\n也可以定义分形，",
  "zh-TW": "也有許多數學結構\n能夠定義碎形，",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "like the one you see on the screen.",
  "cs": "Jednu právě sledujete na obrazovce",
  "de": "Wie jene, die Sie auf dem Bildschirm sehen.",
  "es": "como el que ves en la pantalla.",
  "fr": "Comme celle-ci",
  "hu": "olyasmit, ami a képernyőn\nis látható.",
  "it": "come quello visualizzato sullo schermo.",
  "pt": "como a que você vê na sua tela.",
  "ro": "ca cele pe care le vezi pe ecran.",
  "ru": "как тот, который вы видите на экране.",
  "ar": "مثل الشكل الذي تراه على الشاشة.",
  "bn": "যেমন পর্দায় যেটি দেখছেন।",
  "he": "כמו זה שאתם רואים על המסך.",
  "hi": "जैसे वह जो आप स्क्रीन पर देख रहे हैं।",
  "hy": "ինչպես այն, ինչ տեսնում եք էկրանին։",
  "id": "seperti yang Anda lihat di layar.",
  "is": "eins og þá sem þú sérð á skjánum.",
  "ja": "数学的構造も数多く存在します。",
  "ko": "지금 화면에 보이는 것처럼 말이지요.",
  "nl": "zoals degene die je op het scherm ziet.",
  "pl": "jak ta widoczna na ekranie.",
  "sk": "ako je tá, ktorú vidíte na obraze.",
  "sr": "попут ове коју видите на екрану.",
  "sv": "som den du ser på skärmen.",
  "tr": "tıpkı ekranda gördüğünüz gibi.",
  "uk": "як-от та, що ви бачите на екрані.",
  "vi": "như hình bạn đang thấy trên màn hình.",
  "zh": "就像你在屏幕上看到的这个。",
  "zh-TW": "就像您在畫面上看到的這個。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await sleep(1.000);
overlay.clearScreen();
await sleep(1.000);
overlay.setSubtitle({
  "en": "Most fractals are\ncreated by an iterative process",
  "cs": "Mnoho fraktálů lze konstruovat\niteračním postupem",
  "de": "Die meisten Fraktale entstehen durch\neinen iterativen Prozess.",
  "es": "Muchos fractales son creados por \nun proceso iterativo",
  "fr": "La plupart des fractales sont\ncrées à l'aide d'un procédé itératif",
  "hu": "A legtöbb fraktál\niteratív eljárással készül:\negy egyszerű lépés\nsokszori alkalmazásával.",
  "it": "La maggior parte dei frattali\nsono creati con processi iterativi,",
  "pt": "A maioria dos fractais são\ncriados por um processo repetitivo",
  "ro": "Cei mai multi fractali sunt creati\nprintr-un proces iterativ",
  "ru": "Большинство фракталов\nсозданы итеративным процессом",
  "ar": "تُنشأ معظم الفركتلات\nبواسطة عملية تكرارية،",
  "bn": "অধিকাংশ ফ্র্যাক্টালই তৈরি হয়\nএকটি পুনরাবৃত্ত প্রক্রিয়ায়,",
  "he": "רוב הפרקטלים\nנוצרים בתהליך איטרטיבי.",
  "hi": "अधिकतर फ्रैक्टल एक पुनरावृत्त\nप्रक्रिया से बनाए जाते हैं।",
  "hy": "Ֆրակտալների մեծ մասը ստեղծվում է\nիտերացիոն գործընթացով,",
  "id": "Sebagian besar fraktal dibuat melalui\nproses iteratif.",
  "is": "Flestir fraktalar verða til\nmeð ítrunarferli,",
  "ja": "ほとんどのフラクタルは\n反復処理によって作られます。",
  "ko": "대부분의 프랙탈은\n반복 과정으로 만들어집니다.",
  "nl": "De meeste fractals ontstaan door\neen iteratief proces.",
  "pl": "Większość fraktali powstaje\nw procesie iteracyjnym;",
  "sk": "Väčšina fraktálov vzniká\niteračným procesom,",
  "sr": "Већина фрактала настаје\nитеративним процесом;",
  "sv": "De flesta fraktaler skapas\ngenom en iterativ process.",
  "tr": "Çoğu fraktal bir iterasyon\nsüreciyle oluşturulur",
  "uk": "Більшість фракталів створюються\nшляхом ітерацій:",
  "vi": "Hầu hết phân hình được tạo ra\nbởi một quá trình lặp,",
  "zh": "大多数分形都是通过\n迭代过程创建的，",
  "zh-TW": "大多數碎形都是\n透過迭代過程產生的。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "for example the fractal known\nas the von Koch curve",
  "cs": "Například fraktál známý\njako křivka von Kochové",
  "de": "So wird zum Beispiel das Fraktal, das\nunter dem Name Koch'sche Schneeflocken Kurve\nbekannt ist,",
  "es": "por ejemplo: el fractal conocido\ncomo la \"curva de von Koch\".",
  "fr": "par exemple la fractale connue\nsous le nom de courbe de von Koch",
  "hu": "Ilyen például a Koch-görbe\nnéven ismert fraktál,",
  "it": "come ad esempio quello noto\ncome la curva di von Koch",
  "pt": "por exemplo o fractal conhecido\ncomo a curva de Koch",
  "ro": "de exemplu, fractalul conoscut\ndrept curba lui von Koch",
  "ru": "например, фрактал,\nизвестный как кривая Коха",
  "ar": "على سبيل المثال الفركتل المعروف\nبمنحنى فون كوخ (von Koch)",
  "bn": "উদাহরণস্বরূপ von Koch বক্ররেখা\nনামে পরিচিত ফ্র্যাক্টালটি",
  "he": "לדוגמה, הפרקטל המכונה\nעקומת פון קוך",
  "hi": "उदाहरण के लिए, वॉन कॉख वक्र\nनामक फ्रैक्टल",
  "hy": "օրինակ՝ von Koch-ի կոր կոչվող\nֆրակտալը",
  "id": "Misalnya fraktal yang dikenal sebagai\nkurva von Koch",
  "is": "til dæmis verður fraktallinn sem\nnefnist von Koch-ferill",
  "ja": "たとえば、フォン・コッホ曲線\nとして知られるフラクタルは、",
  "ko": "예를 들어 폰 코흐 곡선으로\n알려진 프랙탈은",
  "nl": "De fractal die bekendstaat als\nde kromme van Von Koch bijvoorbeeld",
  "pl": "na przykład fraktal znany\njako krzywa von Kocha",
  "sk": "napríklad fraktál známy ako\nvon Kochova krivka",
  "sr": "на пример, фрактал познат као\nфон Кохова крива",
  "sv": "Till exempel skapas fraktalen\nsom kallas von Koch-kurvan",
  "tr": "örneğin von Koch eğrisi olarak\nbilinen fraktal",
  "uk": "наприклад, фрактал, відомий\nяк крива фон Коха,",
  "vi": "ví dụ phân hình được gọi là\nđường cong von Koch",
  "zh": "例如被称为\nvon Koch 曲线的分形，",
  "zh-TW": "例如稱為馮·科赫（von Koch）曲線的碎形，",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "is created by changing\none line",
  "cs": "vznikne zaměňováním úsečky",
  "de": "durch iteratives Ändern einer Linie",
  "es": "es creada dividiendo una línea",
  "fr": "est crée en transformant un \nsegment de droite",
  "hu": "melyet egyetlen vonal\nátalakításával kapunk\noly módon,",
  "it": "che viene creata trasformando\nun segmento",
  "pt": "que é criada pela alteração\nde uma linha",
  "ro": "se creeaza prin schimbarea unei linii",
  "ru": "создан путём изменения\nодной линии",
  "ar": "يُنشأ بتحويل\nخط واحد",
  "bn": "তৈরি হয় একটি রেখাকে",
  "he": "נוצר על ידי הפיכת\nקו אחד",
  "hi": "एक रेखा को बदलकर\nबनाया जाता है",
  "hy": "ստեղծվում է մեկ գիծը",
  "id": "dibuat dengan mengubah satu garis",
  "is": "til með því að breyta\neinni línu",
  "ja": "1本の線を",
  "ko": "선분 하나를",
  "nl": "wordt gemaakt door één lijn",
  "pl": "powstaje przez zamianę\njednego odcinka",
  "sk": "vzniká zmenou jednej úsečky",
  "sr": "настаје тако што се једна дуж",
  "sv": "genom att man ändrar\nen linje",
  "tr": "tek bir çizginin",
  "uk": "створюється заміною\nодного відрізка",
  "vi": "được tạo bằng cách biến đổi\nmột đoạn thẳng",
  "zh": "就是通过把一条线段",
  "zh-TW": "是藉由將一條線段",
}, { pos: "bottom", align: "center" });
const _ln0 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
await _ln0.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut });
await overlay.textSleep();
overlay.clearScreen();
const _ln1 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ffe182" });
const _ln2 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.5, y2: 0.5, color: "#ffe182" });
const _ln3 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.5, x2: 0.65, y2: 0.5, color: "#ffe182" });
const _ln4 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
overlay.setSubtitle({
  "en": "into four lines",
  "cs": "za čtyři",
  "de": "in vier Linien erzeugt.",
  "es": "hasta obtener 4 líneas.",
  "fr": "en quatre segments",
  "hu": "hogy négy másikkal\nhelyettesítjük.",
  "it": "in quattro segmenti.",
  "pt": "em duas",
  "ro": "in patru linii",
  "ru": "в четыре линии",
  "ar": "إلى أربعة خطوط.",
  "bn": "চারটি রেখায় পরিবর্তন করে।",
  "he": "לארבעה קווים.",
  "hi": "चार रेखाओं में।",
  "hy": "չորս գծի վերածելով։",
  "id": "menjadi empat garis.",
  "is": "í fjórar línur.",
  "ja": "4本の線に変えることで\n作られます。",
  "ko": "네 개의 선분으로\n바꾸어 만듭니다.",
  "nl": "te veranderen in vier lijnen.",
  "pl": "na cztery odcinki.",
  "sk": "na štyri úsečky.",
  "sr": "претвара у четири дужи.",
  "sv": "till fyra linjer.",
  "tr": "dört çizgiye dönüştürülmesiyle oluşur",
  "uk": "на чотири відрізки.",
  "vi": "thành bốn đoạn thẳng.",
  "zh": "变成四条线段来创建的。",
  "zh-TW": "替換成四條線段來建立的。",
}, { pos: "bottom", align: "center" });
await Promise.all([
  _ln1.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.35, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln2.morphTo({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.5, y2: 0.24 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln3.morphTo({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.65, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln4.morphTo({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
overlay.setSubtitle({
  "en": "This is the first\niteration of the process",
  "cs": "Toto je první iterace",
  "de": "Dies ist die erste Iteration des\nProzesses.",
  "es": "Esta es la primera iteración\ndel proceso.",
  "fr": "Voici la première\nitération du processus",
  "hu": "Ez az iteráció első lépése.",
  "it": "Questa rappresenta la prima\niterazione del processo.",
  "pt": "Esta é a primeira \niteratição do processo",
  "ro": "Aceasta este prima iteratie\na procesului",
  "ru": "Это первая\nитерация процесса",
  "ar": "هذا هو التكرار الأول\nمن العملية.",
  "bn": "এটি প্রক্রিয়াটির প্রথম\nপুনরাবৃত্তি।",
  "he": "זוהי האיטרציה הראשונה\nשל התהליך.",
  "hi": "यह इस प्रक्रिया की\nपहली पुनरावृत्ति है।",
  "hy": "Սա գործընթացի առաջին\nիտերացիան է։",
  "id": "Ini adalah iterasi pertama\ndari proses tersebut.",
  "is": "Þetta er fyrsta ítrunin\ní ferlinu.",
  "ja": "これが1回目の反復です。",
  "ko": "이것이 첫 번째\n반복 단계입니다.",
  "nl": "Dit is de eerste iteratie\nvan het proces.",
  "pl": "To pierwsza iteracja\ntego procesu.",
  "sk": "Toto je prvá iterácia\ntohoto procesu.",
  "sr": "Ово је прва итерација\nовог процеса.",
  "sv": "Detta är den första\niterationen i processen.",
  "tr": "Bu, sürecin ilk iterasyonudur",
  "uk": "Це перша ітерація\nцього процесу.",
  "vi": "Đây là lần lặp đầu tiên\ncủa quá trình.",
  "zh": "这是该过程的\n第一次迭代。",
  "zh-TW": "這是該過程的\n第一次迭代。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "Then we repeat this change",
  "cs": "Nyní ale postup můžeme opakovat",
  "de": "Nun wiederholen wir den Vorgang.",
  "es": "Luego repetimos este cambio",
  "fr": "On répète ensuite cette transformation",
  "hu": "Ezt az átalakítást azután\nmegismételjük.",
  "it": "Quindi il processo stesso viene ripetuto",
  "pt": "Então repetimos essa alteração",
  "ro": "Apoi repetam aceasta schimbare",
  "ru": "Затем мы повторяем это изменение",
  "ar": "ثم نكرر هذا التغيير",
  "bn": "এরপর আমরা এই পরিবর্তনটি পুনরায় করি",
  "he": "לאחר מכן חוזרים על השינוי",
  "hi": "फिर हम इस बदलाव को दोहराते हैं",
  "hy": "Այնուհետև կրկնում ենք փոփոխությունը՝",
  "id": "Lalu kita ulangi perubahan ini",
  "is": "Síðan endurtökum við þessa breytingu",
  "ja": "次に、この変化を\n繰り返します。",
  "ko": "이제 이 변화를 반복합니다.",
  "nl": "Vervolgens herhalen we deze stap",
  "pl": "Potem powtarzamy tę zamianę:",
  "sk": "Potom túto zmenu opakujeme",
  "sr": "Затим понављамо ову промену",
  "sv": "Sedan upprepar vi denna ändring",
  "tr": "Sonra bu değişikliği tekrarlarız",
  "uk": "Потім повторюємо цю заміну:",
  "vi": "Sau đó ta lặp lại biến đổi này:",
  "zh": "然后我们重复这个变化：",
  "zh-TW": "接著我們重複這個變化，",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
const _ln5 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.15, y2: 0.5, color: "#ffe182" });
const _ln6 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.2, y2: 0.5, color: "#ffe182" });
const _ln7 = overlay.addLine({ mode: "scaled", x1: 0.2, y1: 0.5, x2: 0.25, y2: 0.5, color: "#ffe182" });
const _ln8 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ffe182" });
const _ln9 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.4, y2: 0.413, color: "#ffe182" });
const _ln10 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.425, y2: 0.37, color: "#ffe182" });
const _ln11 = overlay.addLine({ mode: "scaled", x1: 0.425, y1: 0.37, x2: 0.45, y2: 0.327, color: "#ffe182" });
const _ln12 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.5, y2: 0.24, color: "#ffe182" });
const _ln13 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.55, y2: 0.327, color: "#ffe182" });
const _ln14 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.575, y2: 0.37, color: "#ffe182" });
const _ln15 = overlay.addLine({ mode: "scaled", x1: 0.575, y1: 0.37, x2: 0.6, y2: 0.413, color: "#ffe182" });
const _ln16 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.65, y2: 0.5, color: "#ffe182" });
const _ln17 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.75, y2: 0.5, color: "#ffe182" });
const _ln18 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.8, y2: 0.5, color: "#ffe182" });
const _ln19 = overlay.addLine({ mode: "scaled", x1: 0.8, y1: 0.5, x2: 0.85, y2: 0.5, color: "#ffe182" });
const _ln20 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
overlay.setSubtitle({
  "en": "after 2 iterations...",
  "cs": "a získat druhou,",
  "de": "Nach 2 Iterationen...",
  "es": "luego de 2 iteraciones...",
  "fr": "après 2 itérations...",
  "hu": "Az alakzat két iteráció után...",
  "it": "...dopo 2 iterazioni...",
  "pt": "após 2 iterações...",
  "ro": "dupa 2 iteratii...",
  "ru": "после 2 итераций..",
  "ar": "بعد تكرارين...",
  "bn": "২টি পুনরাবৃত্তির পর...",
  "he": "אחרי 2 איטרציות...",
  "hi": "2 पुनरावृत्तियों के बाद...",
  "hy": "2 իտերացիայից հետո...",
  "id": "setelah 2 iterasi...",
  "is": "eftir 2 ítranir...",
  "ja": "2回目の反復の後…",
  "ko": "2회 반복 후...",
  "nl": "na 2 iteraties...",
  "pl": "po 2 iteracjach...",
  "sk": "po 2 iteráciách...",
  "sr": "после 2 итерације...",
  "sv": "efter 2 iterationer...",
  "tr": "2 iterasyon sonra...",
  "uk": "після 2 ітерацій...",
  "vi": "sau 2 lần lặp...",
  "zh": "2 次迭代后...",
  "zh-TW": "經過 2 次迭代後……",
}, { pos: "bottom", align: "center" });
await Promise.all([
  _ln5.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.15, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln6.morphTo({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.2, y2: 0.413 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln7.morphTo({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.25, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln8.morphTo({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.35, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln9.morphTo({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.4, y2: 0.413 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln10.morphTo({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.35, y2: 0.327 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln11.morphTo({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.45, y2: 0.327 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln12.morphTo({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.5, y2: 0.24 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln13.morphTo({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.55, y2: 0.327 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln14.morphTo({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.65, y2: 0.327 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln15.morphTo({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.6, y2: 0.413 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln16.morphTo({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.65, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln17.morphTo({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.75, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln18.morphTo({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.8, y2: 0.413 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln19.morphTo({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.85, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln20.morphTo({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
overlay.clearScreen();
const _ln21 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.083, y2: 0.5, color: "#ffe182" });
const _ln22 = overlay.addLine({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.1, y2: 0.5, color: "#ffe182" });
const _ln23 = overlay.addLine({ mode: "scaled", x1: 0.1, y1: 0.5, x2: 0.117, y2: 0.5, color: "#ffe182" });
const _ln24 = overlay.addLine({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.15, y2: 0.5, color: "#ffe182" });
const _ln25 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.167, y2: 0.471, color: "#ffe182" });
const _ln26 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.175, y2: 0.457, color: "#ffe182" });
const _ln27 = overlay.addLine({ mode: "scaled", x1: 0.175, y1: 0.457, x2: 0.183, y2: 0.442, color: "#ffe182" });
const _ln28 = overlay.addLine({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.2, y2: 0.413, color: "#ffe182" });
const _ln29 = overlay.addLine({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.217, y2: 0.442, color: "#ffe182" });
const _ln30 = overlay.addLine({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.225, y2: 0.457, color: "#ffe182" });
const _ln31 = overlay.addLine({ mode: "scaled", x1: 0.225, y1: 0.457, x2: 0.233, y2: 0.471, color: "#ffe182" });
const _ln32 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.25, y2: 0.5, color: "#ffe182" });
const _ln33 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.283, y2: 0.5, color: "#ffe182" });
const _ln34 = overlay.addLine({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.3, y2: 0.5, color: "#ffe182" });
const _ln35 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.5, x2: 0.317, y2: 0.5, color: "#ffe182" });
const _ln36 = overlay.addLine({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ffe182" });
const _ln37 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.367, y2: 0.471, color: "#ffe182" });
const _ln38 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.375, y2: 0.457, color: "#ffe182" });
const _ln39 = overlay.addLine({ mode: "scaled", x1: 0.375, y1: 0.457, x2: 0.383, y2: 0.442, color: "#ffe182" });
const _ln40 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.4, y2: 0.413, color: "#ffe182" });
const _ln41 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.383, y2: 0.385, color: "#ffe182" });
const _ln42 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.375, y2: 0.37, color: "#ffe182" });
const _ln43 = overlay.addLine({ mode: "scaled", x1: 0.375, y1: 0.37, x2: 0.367, y2: 0.356, color: "#ffe182" });
const _ln44 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.35, y2: 0.327, color: "#ffe182" });
const _ln45 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.383, y2: 0.327, color: "#ffe182" });
const _ln46 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.4, y2: 0.327, color: "#ffe182" });
const _ln47 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.327, x2: 0.417, y2: 0.327, color: "#ffe182" });
const _ln48 = overlay.addLine({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.45, y2: 0.327, color: "#ffe182" });
const _ln49 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.467, y2: 0.298, color: "#ffe182" });
const _ln50 = overlay.addLine({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.475, y2: 0.283, color: "#ffe182" });
const _ln51 = overlay.addLine({ mode: "scaled", x1: 0.475, y1: 0.283, x2: 0.483, y2: 0.269, color: "#ffe182" });
const _ln52 = overlay.addLine({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.5, y2: 0.24, color: "#ffe182" });
const _ln53 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.517, y2: 0.269, color: "#ffe182" });
const _ln54 = overlay.addLine({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.525, y2: 0.283, color: "#ffe182" });
const _ln55 = overlay.addLine({ mode: "scaled", x1: 0.525, y1: 0.283, x2: 0.533, y2: 0.298, color: "#ffe182" });
const _ln56 = overlay.addLine({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.55, y2: 0.327, color: "#ffe182" });
const _ln57 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.583, y2: 0.327, color: "#ffe182" });
const _ln58 = overlay.addLine({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.6, y2: 0.327, color: "#ffe182" });
const _ln59 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.327, x2: 0.617, y2: 0.327, color: "#ffe182" });
const _ln60 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.65, y2: 0.327, color: "#ffe182" });
const _ln61 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.633, y2: 0.356, color: "#ffe182" });
const _ln62 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.625, y2: 0.37, color: "#ffe182" });
const _ln63 = overlay.addLine({ mode: "scaled", x1: 0.625, y1: 0.37, x2: 0.617, y2: 0.385, color: "#ffe182" });
const _ln64 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.6, y2: 0.413, color: "#ffe182" });
const _ln65 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.617, y2: 0.442, color: "#ffe182" });
const _ln66 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.625, y2: 0.457, color: "#ffe182" });
const _ln67 = overlay.addLine({ mode: "scaled", x1: 0.625, y1: 0.457, x2: 0.633, y2: 0.471, color: "#ffe182" });
const _ln68 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.65, y2: 0.5, color: "#ffe182" });
const _ln69 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.683, y2: 0.5, color: "#ffe182" });
const _ln70 = overlay.addLine({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.7, y2: 0.5, color: "#ffe182" });
const _ln71 = overlay.addLine({ mode: "scaled", x1: 0.7, y1: 0.5, x2: 0.717, y2: 0.5, color: "#ffe182" });
const _ln72 = overlay.addLine({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.75, y2: 0.5, color: "#ffe182" });
const _ln73 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.767, y2: 0.471, color: "#ffe182" });
const _ln74 = overlay.addLine({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.775, y2: 0.457, color: "#ffe182" });
const _ln75 = overlay.addLine({ mode: "scaled", x1: 0.775, y1: 0.457, x2: 0.783, y2: 0.442, color: "#ffe182" });
const _ln76 = overlay.addLine({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.8, y2: 0.413, color: "#ffe182" });
const _ln77 = overlay.addLine({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.817, y2: 0.442, color: "#ffe182" });
const _ln78 = overlay.addLine({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.825, y2: 0.457, color: "#ffe182" });
const _ln79 = overlay.addLine({ mode: "scaled", x1: 0.825, y1: 0.457, x2: 0.833, y2: 0.471, color: "#ffe182" });
const _ln80 = overlay.addLine({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.85, y2: 0.5, color: "#ffe182" });
const _ln81 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.883, y2: 0.5, color: "#ffe182" });
const _ln82 = overlay.addLine({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.9, y2: 0.5, color: "#ffe182" });
const _ln83 = overlay.addLine({ mode: "scaled", x1: 0.9, y1: 0.5, x2: 0.917, y2: 0.5, color: "#ffe182" });
const _ln84 = overlay.addLine({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
overlay.setSubtitle({
  "en": "after 3 iterations...",
  "cs": "třetí,",
  "de": "Nach 3 Iterationen...",
  "es": "... de 3 iteraciones...",
  "fr": "après 3 itérations...",
  "hu": "3 iteráció után...",
  "it": "...dopo 3 iterazioni...",
  "pt": "após 3 iterações...",
  "ro": "dupa 3 iteratii...",
  "ru": "после 3 итераций..",
  "ar": "بعد 3 تكرارات...",
  "bn": "৩টি পুনরাবৃত্তির পর...",
  "he": "אחרי 3 איטרציות...",
  "hi": "3 पुनरावृत्तियों के बाद...",
  "hy": "3 իտերացիայից հետո...",
  "id": "setelah 3 iterasi...",
  "is": "eftir 3 ítranir...",
  "ja": "3回目の反復の後…",
  "ko": "3회 반복 후...",
  "nl": "na 3 iteraties...",
  "pl": "po 3 iteracjach...",
  "sk": "po 3 iteráciách...",
  "sr": "после 3 итерације...",
  "sv": "efter 3 iterationer...",
  "tr": "3 iterasyon sonra...",
  "uk": "після 3 ітерацій...",
  "vi": "sau 3 lần lặp...",
  "zh": "3 次迭代后...",
  "zh-TW": "經過 3 次迭代後……",
}, { pos: "bottom", align: "center" });
await Promise.all([
  _ln21.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.083, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln22.morphTo({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.1, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln23.morphTo({ mode: "scaled", x1: 0.1, y1: 0.471, x2: 0.117, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln24.morphTo({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.15, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln25.morphTo({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.167, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln26.morphTo({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.15, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln27.morphTo({ mode: "scaled", x1: 0.15, y1: 0.442, x2: 0.183, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln28.morphTo({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.2, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln29.morphTo({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.217, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln30.morphTo({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.25, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln31.morphTo({ mode: "scaled", x1: 0.25, y1: 0.442, x2: 0.233, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln32.morphTo({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.25, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln33.morphTo({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.283, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln34.morphTo({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.3, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln35.morphTo({ mode: "scaled", x1: 0.3, y1: 0.471, x2: 0.317, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln36.morphTo({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.35, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln37.morphTo({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.367, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln38.morphTo({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.35, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln39.morphTo({ mode: "scaled", x1: 0.35, y1: 0.442, x2: 0.383, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln40.morphTo({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.4, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln41.morphTo({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.383, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln42.morphTo({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.35, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln43.morphTo({ mode: "scaled", x1: 0.35, y1: 0.385, x2: 0.367, y2: 0.356 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln44.morphTo({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.35, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln45.morphTo({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.383, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln46.morphTo({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.4, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln47.morphTo({ mode: "scaled", x1: 0.4, y1: 0.298, x2: 0.417, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln48.morphTo({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.45, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln49.morphTo({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.467, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln50.morphTo({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.45, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln51.morphTo({ mode: "scaled", x1: 0.45, y1: 0.269, x2: 0.483, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln52.morphTo({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.5, y2: 0.24 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln53.morphTo({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.517, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln54.morphTo({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.55, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln55.morphTo({ mode: "scaled", x1: 0.55, y1: 0.269, x2: 0.533, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln56.morphTo({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.55, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln57.morphTo({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.583, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln58.morphTo({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.6, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln59.morphTo({ mode: "scaled", x1: 0.6, y1: 0.298, x2: 0.617, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln60.morphTo({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.65, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln61.morphTo({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.633, y2: 0.356 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln62.morphTo({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.65, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln63.morphTo({ mode: "scaled", x1: 0.65, y1: 0.385, x2: 0.617, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln64.morphTo({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.6, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln65.morphTo({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.617, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln66.morphTo({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.65, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln67.morphTo({ mode: "scaled", x1: 0.65, y1: 0.442, x2: 0.633, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln68.morphTo({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.65, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln69.morphTo({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.683, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln70.morphTo({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.7, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln71.morphTo({ mode: "scaled", x1: 0.7, y1: 0.471, x2: 0.717, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln72.morphTo({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.75, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln73.morphTo({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.767, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln74.morphTo({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.75, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln75.morphTo({ mode: "scaled", x1: 0.75, y1: 0.442, x2: 0.783, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln76.morphTo({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.8, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln77.morphTo({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.817, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln78.morphTo({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.85, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln79.morphTo({ mode: "scaled", x1: 0.85, y1: 0.442, x2: 0.833, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln80.morphTo({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.85, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln81.morphTo({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.883, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln82.morphTo({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.9, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln83.morphTo({ mode: "scaled", x1: 0.9, y1: 0.471, x2: 0.917, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln84.morphTo({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
]);
overlay.clearScreen();
const _ln85 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.061, y2: 0.5, color: "#ffe182" });
const _ln86 = overlay.addLine({ mode: "scaled", x1: 0.061, y1: 0.5, x2: 0.067, y2: 0.5, color: "#ffe182" });
const _ln87 = overlay.addLine({ mode: "scaled", x1: 0.067, y1: 0.5, x2: 0.072, y2: 0.5, color: "#ffe182" });
const _ln88 = overlay.addLine({ mode: "scaled", x1: 0.072, y1: 0.5, x2: 0.083, y2: 0.5, color: "#ffe182" });
const _ln89 = overlay.addLine({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.089, y2: 0.49, color: "#ffe182" });
const _ln90 = overlay.addLine({ mode: "scaled", x1: 0.089, y1: 0.49, x2: 0.092, y2: 0.486, color: "#ffe182" });
const _ln91 = overlay.addLine({ mode: "scaled", x1: 0.092, y1: 0.486, x2: 0.094, y2: 0.481, color: "#ffe182" });
const _ln92 = overlay.addLine({ mode: "scaled", x1: 0.094, y1: 0.481, x2: 0.1, y2: 0.471, color: "#ffe182" });
const _ln93 = overlay.addLine({ mode: "scaled", x1: 0.1, y1: 0.471, x2: 0.106, y2: 0.481, color: "#ffe182" });
const _ln94 = overlay.addLine({ mode: "scaled", x1: 0.106, y1: 0.481, x2: 0.108, y2: 0.486, color: "#ffe182" });
const _ln95 = overlay.addLine({ mode: "scaled", x1: 0.108, y1: 0.486, x2: 0.111, y2: 0.49, color: "#ffe182" });
const _ln96 = overlay.addLine({ mode: "scaled", x1: 0.111, y1: 0.49, x2: 0.117, y2: 0.5, color: "#ffe182" });
const _ln97 = overlay.addLine({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.128, y2: 0.5, color: "#ffe182" });
const _ln98 = overlay.addLine({ mode: "scaled", x1: 0.128, y1: 0.5, x2: 0.133, y2: 0.5, color: "#ffe182" });
const _ln99 = overlay.addLine({ mode: "scaled", x1: 0.133, y1: 0.5, x2: 0.139, y2: 0.5, color: "#ffe182" });
const _ln100 = overlay.addLine({ mode: "scaled", x1: 0.139, y1: 0.5, x2: 0.15, y2: 0.5, color: "#ffe182" });
const _ln101 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.156, y2: 0.49, color: "#ffe182" });
const _ln102 = overlay.addLine({ mode: "scaled", x1: 0.156, y1: 0.49, x2: 0.158, y2: 0.486, color: "#ffe182" });
const _ln103 = overlay.addLine({ mode: "scaled", x1: 0.158, y1: 0.486, x2: 0.161, y2: 0.481, color: "#ffe182" });
const _ln104 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.481, x2: 0.167, y2: 0.471, color: "#ffe182" });
const _ln105 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.161, y2: 0.462, color: "#ffe182" });
const _ln106 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.462, x2: 0.158, y2: 0.457, color: "#ffe182" });
const _ln107 = overlay.addLine({ mode: "scaled", x1: 0.158, y1: 0.457, x2: 0.156, y2: 0.452, color: "#ffe182" });
const _ln108 = overlay.addLine({ mode: "scaled", x1: 0.156, y1: 0.452, x2: 0.15, y2: 0.442, color: "#ffe182" });
const _ln109 = overlay.addLine({ mode: "scaled", x1: 0.15, y1: 0.442, x2: 0.161, y2: 0.442, color: "#ffe182" });
const _ln110 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.442, x2: 0.167, y2: 0.442, color: "#ffe182" });
const _ln111 = overlay.addLine({ mode: "scaled", x1: 0.167, y1: 0.442, x2: 0.172, y2: 0.442, color: "#ffe182" });
const _ln112 = overlay.addLine({ mode: "scaled", x1: 0.172, y1: 0.442, x2: 0.183, y2: 0.442, color: "#ffe182" });
const _ln113 = overlay.addLine({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.189, y2: 0.433, color: "#ffe182" });
const _ln114 = overlay.addLine({ mode: "scaled", x1: 0.189, y1: 0.433, x2: 0.192, y2: 0.428, color: "#ffe182" });
const _ln115 = overlay.addLine({ mode: "scaled", x1: 0.192, y1: 0.428, x2: 0.194, y2: 0.423, color: "#ffe182" });
const _ln116 = overlay.addLine({ mode: "scaled", x1: 0.194, y1: 0.423, x2: 0.2, y2: 0.413, color: "#ffe182" });
const _ln117 = overlay.addLine({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.206, y2: 0.423, color: "#ffe182" });
const _ln118 = overlay.addLine({ mode: "scaled", x1: 0.206, y1: 0.423, x2: 0.208, y2: 0.428, color: "#ffe182" });
const _ln119 = overlay.addLine({ mode: "scaled", x1: 0.208, y1: 0.428, x2: 0.211, y2: 0.433, color: "#ffe182" });
const _ln120 = overlay.addLine({ mode: "scaled", x1: 0.211, y1: 0.433, x2: 0.217, y2: 0.442, color: "#ffe182" });
const _ln121 = overlay.addLine({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.228, y2: 0.442, color: "#ffe182" });
const _ln122 = overlay.addLine({ mode: "scaled", x1: 0.228, y1: 0.442, x2: 0.233, y2: 0.442, color: "#ffe182" });
const _ln123 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.442, x2: 0.239, y2: 0.442, color: "#ffe182" });
const _ln124 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.442, x2: 0.25, y2: 0.442, color: "#ffe182" });
const _ln125 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.442, x2: 0.244, y2: 0.452, color: "#ffe182" });
const _ln126 = overlay.addLine({ mode: "scaled", x1: 0.244, y1: 0.452, x2: 0.242, y2: 0.457, color: "#ffe182" });
const _ln127 = overlay.addLine({ mode: "scaled", x1: 0.242, y1: 0.457, x2: 0.239, y2: 0.462, color: "#ffe182" });
const _ln128 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.462, x2: 0.233, y2: 0.471, color: "#ffe182" });
const _ln129 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.239, y2: 0.481, color: "#ffe182" });
const _ln130 = overlay.addLine({ mode: "scaled", x1: 0.239, y1: 0.481, x2: 0.242, y2: 0.486, color: "#ffe182" });
const _ln131 = overlay.addLine({ mode: "scaled", x1: 0.242, y1: 0.486, x2: 0.244, y2: 0.49, color: "#ffe182" });
const _ln132 = overlay.addLine({ mode: "scaled", x1: 0.244, y1: 0.49, x2: 0.25, y2: 0.5, color: "#ffe182" });
const _ln133 = overlay.addLine({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.261, y2: 0.5, color: "#ffe182" });
const _ln134 = overlay.addLine({ mode: "scaled", x1: 0.261, y1: 0.5, x2: 0.267, y2: 0.5, color: "#ffe182" });
const _ln135 = overlay.addLine({ mode: "scaled", x1: 0.267, y1: 0.5, x2: 0.272, y2: 0.5, color: "#ffe182" });
const _ln136 = overlay.addLine({ mode: "scaled", x1: 0.272, y1: 0.5, x2: 0.283, y2: 0.5, color: "#ffe182" });
const _ln137 = overlay.addLine({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.289, y2: 0.49, color: "#ffe182" });
const _ln138 = overlay.addLine({ mode: "scaled", x1: 0.289, y1: 0.49, x2: 0.292, y2: 0.486, color: "#ffe182" });
const _ln139 = overlay.addLine({ mode: "scaled", x1: 0.292, y1: 0.486, x2: 0.294, y2: 0.481, color: "#ffe182" });
const _ln140 = overlay.addLine({ mode: "scaled", x1: 0.294, y1: 0.481, x2: 0.3, y2: 0.471, color: "#ffe182" });
const _ln141 = overlay.addLine({ mode: "scaled", x1: 0.3, y1: 0.471, x2: 0.306, y2: 0.481, color: "#ffe182" });
const _ln142 = overlay.addLine({ mode: "scaled", x1: 0.306, y1: 0.481, x2: 0.308, y2: 0.486, color: "#ffe182" });
const _ln143 = overlay.addLine({ mode: "scaled", x1: 0.308, y1: 0.486, x2: 0.311, y2: 0.49, color: "#ffe182" });
const _ln144 = overlay.addLine({ mode: "scaled", x1: 0.311, y1: 0.49, x2: 0.317, y2: 0.5, color: "#ffe182" });
const _ln145 = overlay.addLine({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.328, y2: 0.5, color: "#ffe182" });
const _ln146 = overlay.addLine({ mode: "scaled", x1: 0.328, y1: 0.5, x2: 0.333, y2: 0.5, color: "#ffe182" });
const _ln147 = overlay.addLine({ mode: "scaled", x1: 0.333, y1: 0.5, x2: 0.339, y2: 0.5, color: "#ffe182" });
const _ln148 = overlay.addLine({ mode: "scaled", x1: 0.339, y1: 0.5, x2: 0.35, y2: 0.5, color: "#ffe182" });
const _ln149 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.356, y2: 0.49, color: "#ffe182" });
const _ln150 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.49, x2: 0.358, y2: 0.486, color: "#ffe182" });
const _ln151 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.486, x2: 0.361, y2: 0.481, color: "#ffe182" });
const _ln152 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.481, x2: 0.367, y2: 0.471, color: "#ffe182" });
const _ln153 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.361, y2: 0.462, color: "#ffe182" });
const _ln154 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.462, x2: 0.358, y2: 0.457, color: "#ffe182" });
const _ln155 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.457, x2: 0.356, y2: 0.452, color: "#ffe182" });
const _ln156 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.452, x2: 0.35, y2: 0.442, color: "#ffe182" });
const _ln157 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.442, x2: 0.361, y2: 0.442, color: "#ffe182" });
const _ln158 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.442, x2: 0.367, y2: 0.442, color: "#ffe182" });
const _ln159 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.442, x2: 0.372, y2: 0.442, color: "#ffe182" });
const _ln160 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.442, x2: 0.383, y2: 0.442, color: "#ffe182" });
const _ln161 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.389, y2: 0.433, color: "#ffe182" });
const _ln162 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.433, x2: 0.392, y2: 0.428, color: "#ffe182" });
const _ln163 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.428, x2: 0.394, y2: 0.423, color: "#ffe182" });
const _ln164 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.423, x2: 0.4, y2: 0.413, color: "#ffe182" });
const _ln165 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.394, y2: 0.404, color: "#ffe182" });
const _ln166 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.404, x2: 0.392, y2: 0.399, color: "#ffe182" });
const _ln167 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.399, x2: 0.389, y2: 0.394, color: "#ffe182" });
const _ln168 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.394, x2: 0.383, y2: 0.385, color: "#ffe182" });
const _ln169 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.372, y2: 0.385, color: "#ffe182" });
const _ln170 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.385, x2: 0.367, y2: 0.385, color: "#ffe182" });
const _ln171 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.385, x2: 0.361, y2: 0.385, color: "#ffe182" });
const _ln172 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.385, x2: 0.35, y2: 0.385, color: "#ffe182" });
const _ln173 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.385, x2: 0.356, y2: 0.375, color: "#ffe182" });
const _ln174 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.375, x2: 0.358, y2: 0.37, color: "#ffe182" });
const _ln175 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.37, x2: 0.361, y2: 0.365, color: "#ffe182" });
const _ln176 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.365, x2: 0.367, y2: 0.356, color: "#ffe182" });
const _ln177 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.361, y2: 0.346, color: "#ffe182" });
const _ln178 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.346, x2: 0.358, y2: 0.341, color: "#ffe182" });
const _ln179 = overlay.addLine({ mode: "scaled", x1: 0.358, y1: 0.341, x2: 0.356, y2: 0.336, color: "#ffe182" });
const _ln180 = overlay.addLine({ mode: "scaled", x1: 0.356, y1: 0.336, x2: 0.35, y2: 0.327, color: "#ffe182" });
const _ln181 = overlay.addLine({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.361, y2: 0.327, color: "#ffe182" });
const _ln182 = overlay.addLine({ mode: "scaled", x1: 0.361, y1: 0.327, x2: 0.367, y2: 0.327, color: "#ffe182" });
const _ln183 = overlay.addLine({ mode: "scaled", x1: 0.367, y1: 0.327, x2: 0.372, y2: 0.327, color: "#ffe182" });
const _ln184 = overlay.addLine({ mode: "scaled", x1: 0.372, y1: 0.327, x2: 0.383, y2: 0.327, color: "#ffe182" });
const _ln185 = overlay.addLine({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.389, y2: 0.317, color: "#ffe182" });
const _ln186 = overlay.addLine({ mode: "scaled", x1: 0.389, y1: 0.317, x2: 0.392, y2: 0.312, color: "#ffe182" });
const _ln187 = overlay.addLine({ mode: "scaled", x1: 0.392, y1: 0.312, x2: 0.394, y2: 0.308, color: "#ffe182" });
const _ln188 = overlay.addLine({ mode: "scaled", x1: 0.394, y1: 0.308, x2: 0.4, y2: 0.298, color: "#ffe182" });
const _ln189 = overlay.addLine({ mode: "scaled", x1: 0.4, y1: 0.298, x2: 0.406, y2: 0.308, color: "#ffe182" });
const _ln190 = overlay.addLine({ mode: "scaled", x1: 0.406, y1: 0.308, x2: 0.408, y2: 0.312, color: "#ffe182" });
const _ln191 = overlay.addLine({ mode: "scaled", x1: 0.408, y1: 0.312, x2: 0.411, y2: 0.317, color: "#ffe182" });
const _ln192 = overlay.addLine({ mode: "scaled", x1: 0.411, y1: 0.317, x2: 0.417, y2: 0.327, color: "#ffe182" });
const _ln193 = overlay.addLine({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.428, y2: 0.327, color: "#ffe182" });
const _ln194 = overlay.addLine({ mode: "scaled", x1: 0.428, y1: 0.327, x2: 0.433, y2: 0.327, color: "#ffe182" });
const _ln195 = overlay.addLine({ mode: "scaled", x1: 0.433, y1: 0.327, x2: 0.439, y2: 0.327, color: "#ffe182" });
const _ln196 = overlay.addLine({ mode: "scaled", x1: 0.439, y1: 0.327, x2: 0.45, y2: 0.327, color: "#ffe182" });
const _ln197 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.456, y2: 0.317, color: "#ffe182" });
const _ln198 = overlay.addLine({ mode: "scaled", x1: 0.456, y1: 0.317, x2: 0.458, y2: 0.312, color: "#ffe182" });
const _ln199 = overlay.addLine({ mode: "scaled", x1: 0.458, y1: 0.312, x2: 0.461, y2: 0.308, color: "#ffe182" });
const _ln200 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.308, x2: 0.467, y2: 0.298, color: "#ffe182" });
const _ln201 = overlay.addLine({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.461, y2: 0.288, color: "#ffe182" });
const _ln202 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.288, x2: 0.458, y2: 0.283, color: "#ffe182" });
const _ln203 = overlay.addLine({ mode: "scaled", x1: 0.458, y1: 0.283, x2: 0.456, y2: 0.279, color: "#ffe182" });
const _ln204 = overlay.addLine({ mode: "scaled", x1: 0.456, y1: 0.279, x2: 0.45, y2: 0.269, color: "#ffe182" });
const _ln205 = overlay.addLine({ mode: "scaled", x1: 0.45, y1: 0.269, x2: 0.461, y2: 0.269, color: "#ffe182" });
const _ln206 = overlay.addLine({ mode: "scaled", x1: 0.461, y1: 0.269, x2: 0.467, y2: 0.269, color: "#ffe182" });
const _ln207 = overlay.addLine({ mode: "scaled", x1: 0.467, y1: 0.269, x2: 0.472, y2: 0.269, color: "#ffe182" });
const _ln208 = overlay.addLine({ mode: "scaled", x1: 0.472, y1: 0.269, x2: 0.483, y2: 0.269, color: "#ffe182" });
const _ln209 = overlay.addLine({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.489, y2: 0.259, color: "#ffe182" });
const _ln210 = overlay.addLine({ mode: "scaled", x1: 0.489, y1: 0.259, x2: 0.492, y2: 0.255, color: "#ffe182" });
const _ln211 = overlay.addLine({ mode: "scaled", x1: 0.492, y1: 0.255, x2: 0.494, y2: 0.25, color: "#ffe182" });
const _ln212 = overlay.addLine({ mode: "scaled", x1: 0.494, y1: 0.25, x2: 0.5, y2: 0.24, color: "#ffe182" });
const _ln213 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.506, y2: 0.25, color: "#ffe182" });
const _ln214 = overlay.addLine({ mode: "scaled", x1: 0.506, y1: 0.25, x2: 0.508, y2: 0.255, color: "#ffe182" });
const _ln215 = overlay.addLine({ mode: "scaled", x1: 0.508, y1: 0.255, x2: 0.511, y2: 0.259, color: "#ffe182" });
const _ln216 = overlay.addLine({ mode: "scaled", x1: 0.511, y1: 0.259, x2: 0.517, y2: 0.269, color: "#ffe182" });
const _ln217 = overlay.addLine({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.528, y2: 0.269, color: "#ffe182" });
const _ln218 = overlay.addLine({ mode: "scaled", x1: 0.528, y1: 0.269, x2: 0.533, y2: 0.269, color: "#ffe182" });
const _ln219 = overlay.addLine({ mode: "scaled", x1: 0.533, y1: 0.269, x2: 0.539, y2: 0.269, color: "#ffe182" });
const _ln220 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.269, x2: 0.55, y2: 0.269, color: "#ffe182" });
const _ln221 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.269, x2: 0.544, y2: 0.279, color: "#ffe182" });
const _ln222 = overlay.addLine({ mode: "scaled", x1: 0.544, y1: 0.279, x2: 0.542, y2: 0.283, color: "#ffe182" });
const _ln223 = overlay.addLine({ mode: "scaled", x1: 0.542, y1: 0.283, x2: 0.539, y2: 0.288, color: "#ffe182" });
const _ln224 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.288, x2: 0.533, y2: 0.298, color: "#ffe182" });
const _ln225 = overlay.addLine({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.539, y2: 0.308, color: "#ffe182" });
const _ln226 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.308, x2: 0.542, y2: 0.312, color: "#ffe182" });
const _ln227 = overlay.addLine({ mode: "scaled", x1: 0.542, y1: 0.312, x2: 0.544, y2: 0.317, color: "#ffe182" });
const _ln228 = overlay.addLine({ mode: "scaled", x1: 0.544, y1: 0.317, x2: 0.55, y2: 0.327, color: "#ffe182" });
const _ln229 = overlay.addLine({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.561, y2: 0.327, color: "#ffe182" });
const _ln230 = overlay.addLine({ mode: "scaled", x1: 0.561, y1: 0.327, x2: 0.567, y2: 0.327, color: "#ffe182" });
const _ln231 = overlay.addLine({ mode: "scaled", x1: 0.567, y1: 0.327, x2: 0.572, y2: 0.327, color: "#ffe182" });
const _ln232 = overlay.addLine({ mode: "scaled", x1: 0.572, y1: 0.327, x2: 0.583, y2: 0.327, color: "#ffe182" });
const _ln233 = overlay.addLine({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.589, y2: 0.317, color: "#ffe182" });
const _ln234 = overlay.addLine({ mode: "scaled", x1: 0.589, y1: 0.317, x2: 0.592, y2: 0.312, color: "#ffe182" });
const _ln235 = overlay.addLine({ mode: "scaled", x1: 0.592, y1: 0.312, x2: 0.594, y2: 0.308, color: "#ffe182" });
const _ln236 = overlay.addLine({ mode: "scaled", x1: 0.594, y1: 0.308, x2: 0.6, y2: 0.298, color: "#ffe182" });
const _ln237 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.298, x2: 0.606, y2: 0.308, color: "#ffe182" });
const _ln238 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.308, x2: 0.608, y2: 0.312, color: "#ffe182" });
const _ln239 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.312, x2: 0.611, y2: 0.317, color: "#ffe182" });
const _ln240 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.317, x2: 0.617, y2: 0.327, color: "#ffe182" });
const _ln241 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.628, y2: 0.327, color: "#ffe182" });
const _ln242 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.327, x2: 0.633, y2: 0.327, color: "#ffe182" });
const _ln243 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.327, x2: 0.639, y2: 0.327, color: "#ffe182" });
const _ln244 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.327, x2: 0.65, y2: 0.327, color: "#ffe182" });
const _ln245 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.644, y2: 0.336, color: "#ffe182" });
const _ln246 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.336, x2: 0.642, y2: 0.341, color: "#ffe182" });
const _ln247 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.341, x2: 0.639, y2: 0.346, color: "#ffe182" });
const _ln248 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.346, x2: 0.633, y2: 0.356, color: "#ffe182" });
const _ln249 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.639, y2: 0.365, color: "#ffe182" });
const _ln250 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.365, x2: 0.642, y2: 0.37, color: "#ffe182" });
const _ln251 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.37, x2: 0.644, y2: 0.375, color: "#ffe182" });
const _ln252 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.375, x2: 0.65, y2: 0.385, color: "#ffe182" });
const _ln253 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.385, x2: 0.639, y2: 0.385, color: "#ffe182" });
const _ln254 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.385, x2: 0.633, y2: 0.385, color: "#ffe182" });
const _ln255 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.385, x2: 0.628, y2: 0.385, color: "#ffe182" });
const _ln256 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.385, x2: 0.617, y2: 0.385, color: "#ffe182" });
const _ln257 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.611, y2: 0.394, color: "#ffe182" });
const _ln258 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.394, x2: 0.608, y2: 0.399, color: "#ffe182" });
const _ln259 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.399, x2: 0.606, y2: 0.404, color: "#ffe182" });
const _ln260 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.404, x2: 0.6, y2: 0.413, color: "#ffe182" });
const _ln261 = overlay.addLine({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.606, y2: 0.423, color: "#ffe182" });
const _ln262 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.423, x2: 0.608, y2: 0.428, color: "#ffe182" });
const _ln263 = overlay.addLine({ mode: "scaled", x1: 0.608, y1: 0.428, x2: 0.611, y2: 0.433, color: "#ffe182" });
const _ln264 = overlay.addLine({ mode: "scaled", x1: 0.611, y1: 0.433, x2: 0.617, y2: 0.442, color: "#ffe182" });
const _ln265 = overlay.addLine({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.628, y2: 0.442, color: "#ffe182" });
const _ln266 = overlay.addLine({ mode: "scaled", x1: 0.628, y1: 0.442, x2: 0.633, y2: 0.442, color: "#ffe182" });
const _ln267 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.442, x2: 0.639, y2: 0.442, color: "#ffe182" });
const _ln268 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.442, x2: 0.65, y2: 0.442, color: "#ffe182" });
const _ln269 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.442, x2: 0.644, y2: 0.452, color: "#ffe182" });
const _ln270 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.452, x2: 0.642, y2: 0.457, color: "#ffe182" });
const _ln271 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.457, x2: 0.639, y2: 0.462, color: "#ffe182" });
const _ln272 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.462, x2: 0.633, y2: 0.471, color: "#ffe182" });
const _ln273 = overlay.addLine({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.639, y2: 0.481, color: "#ffe182" });
const _ln274 = overlay.addLine({ mode: "scaled", x1: 0.639, y1: 0.481, x2: 0.642, y2: 0.486, color: "#ffe182" });
const _ln275 = overlay.addLine({ mode: "scaled", x1: 0.642, y1: 0.486, x2: 0.644, y2: 0.49, color: "#ffe182" });
const _ln276 = overlay.addLine({ mode: "scaled", x1: 0.644, y1: 0.49, x2: 0.65, y2: 0.5, color: "#ffe182" });
const _ln277 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.661, y2: 0.5, color: "#ffe182" });
const _ln278 = overlay.addLine({ mode: "scaled", x1: 0.661, y1: 0.5, x2: 0.667, y2: 0.5, color: "#ffe182" });
const _ln279 = overlay.addLine({ mode: "scaled", x1: 0.667, y1: 0.5, x2: 0.672, y2: 0.5, color: "#ffe182" });
const _ln280 = overlay.addLine({ mode: "scaled", x1: 0.672, y1: 0.5, x2: 0.683, y2: 0.5, color: "#ffe182" });
const _ln281 = overlay.addLine({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.689, y2: 0.49, color: "#ffe182" });
const _ln282 = overlay.addLine({ mode: "scaled", x1: 0.689, y1: 0.49, x2: 0.692, y2: 0.486, color: "#ffe182" });
const _ln283 = overlay.addLine({ mode: "scaled", x1: 0.692, y1: 0.486, x2: 0.694, y2: 0.481, color: "#ffe182" });
const _ln284 = overlay.addLine({ mode: "scaled", x1: 0.694, y1: 0.481, x2: 0.7, y2: 0.471, color: "#ffe182" });
const _ln285 = overlay.addLine({ mode: "scaled", x1: 0.7, y1: 0.471, x2: 0.706, y2: 0.481, color: "#ffe182" });
const _ln286 = overlay.addLine({ mode: "scaled", x1: 0.706, y1: 0.481, x2: 0.708, y2: 0.486, color: "#ffe182" });
const _ln287 = overlay.addLine({ mode: "scaled", x1: 0.708, y1: 0.486, x2: 0.711, y2: 0.49, color: "#ffe182" });
const _ln288 = overlay.addLine({ mode: "scaled", x1: 0.711, y1: 0.49, x2: 0.717, y2: 0.5, color: "#ffe182" });
const _ln289 = overlay.addLine({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.728, y2: 0.5, color: "#ffe182" });
const _ln290 = overlay.addLine({ mode: "scaled", x1: 0.728, y1: 0.5, x2: 0.733, y2: 0.5, color: "#ffe182" });
const _ln291 = overlay.addLine({ mode: "scaled", x1: 0.733, y1: 0.5, x2: 0.739, y2: 0.5, color: "#ffe182" });
const _ln292 = overlay.addLine({ mode: "scaled", x1: 0.739, y1: 0.5, x2: 0.75, y2: 0.5, color: "#ffe182" });
const _ln293 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.756, y2: 0.49, color: "#ffe182" });
const _ln294 = overlay.addLine({ mode: "scaled", x1: 0.756, y1: 0.49, x2: 0.758, y2: 0.486, color: "#ffe182" });
const _ln295 = overlay.addLine({ mode: "scaled", x1: 0.758, y1: 0.486, x2: 0.761, y2: 0.481, color: "#ffe182" });
const _ln296 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.481, x2: 0.767, y2: 0.471, color: "#ffe182" });
const _ln297 = overlay.addLine({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.761, y2: 0.462, color: "#ffe182" });
const _ln298 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.462, x2: 0.758, y2: 0.457, color: "#ffe182" });
const _ln299 = overlay.addLine({ mode: "scaled", x1: 0.758, y1: 0.457, x2: 0.756, y2: 0.452, color: "#ffe182" });
const _ln300 = overlay.addLine({ mode: "scaled", x1: 0.756, y1: 0.452, x2: 0.75, y2: 0.442, color: "#ffe182" });
const _ln301 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.442, x2: 0.761, y2: 0.442, color: "#ffe182" });
const _ln302 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.442, x2: 0.767, y2: 0.442, color: "#ffe182" });
const _ln303 = overlay.addLine({ mode: "scaled", x1: 0.767, y1: 0.442, x2: 0.772, y2: 0.442, color: "#ffe182" });
const _ln304 = overlay.addLine({ mode: "scaled", x1: 0.772, y1: 0.442, x2: 0.783, y2: 0.442, color: "#ffe182" });
const _ln305 = overlay.addLine({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.789, y2: 0.433, color: "#ffe182" });
const _ln306 = overlay.addLine({ mode: "scaled", x1: 0.789, y1: 0.433, x2: 0.792, y2: 0.428, color: "#ffe182" });
const _ln307 = overlay.addLine({ mode: "scaled", x1: 0.792, y1: 0.428, x2: 0.794, y2: 0.423, color: "#ffe182" });
const _ln308 = overlay.addLine({ mode: "scaled", x1: 0.794, y1: 0.423, x2: 0.8, y2: 0.413, color: "#ffe182" });
const _ln309 = overlay.addLine({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.806, y2: 0.423, color: "#ffe182" });
const _ln310 = overlay.addLine({ mode: "scaled", x1: 0.806, y1: 0.423, x2: 0.808, y2: 0.428, color: "#ffe182" });
const _ln311 = overlay.addLine({ mode: "scaled", x1: 0.808, y1: 0.428, x2: 0.811, y2: 0.433, color: "#ffe182" });
const _ln312 = overlay.addLine({ mode: "scaled", x1: 0.811, y1: 0.433, x2: 0.817, y2: 0.442, color: "#ffe182" });
const _ln313 = overlay.addLine({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.828, y2: 0.442, color: "#ffe182" });
const _ln314 = overlay.addLine({ mode: "scaled", x1: 0.828, y1: 0.442, x2: 0.833, y2: 0.442, color: "#ffe182" });
const _ln315 = overlay.addLine({ mode: "scaled", x1: 0.833, y1: 0.442, x2: 0.839, y2: 0.442, color: "#ffe182" });
const _ln316 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.442, x2: 0.85, y2: 0.442, color: "#ffe182" });
const _ln317 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.442, x2: 0.844, y2: 0.452, color: "#ffe182" });
const _ln318 = overlay.addLine({ mode: "scaled", x1: 0.844, y1: 0.452, x2: 0.842, y2: 0.457, color: "#ffe182" });
const _ln319 = overlay.addLine({ mode: "scaled", x1: 0.842, y1: 0.457, x2: 0.839, y2: 0.462, color: "#ffe182" });
const _ln320 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.462, x2: 0.833, y2: 0.471, color: "#ffe182" });
const _ln321 = overlay.addLine({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.839, y2: 0.481, color: "#ffe182" });
const _ln322 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.481, x2: 0.842, y2: 0.486, color: "#ffe182" });
const _ln323 = overlay.addLine({ mode: "scaled", x1: 0.842, y1: 0.486, x2: 0.844, y2: 0.49, color: "#ffe182" });
const _ln324 = overlay.addLine({ mode: "scaled", x1: 0.844, y1: 0.49, x2: 0.85, y2: 0.5, color: "#ffe182" });
const _ln325 = overlay.addLine({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.861, y2: 0.5, color: "#ffe182" });
const _ln326 = overlay.addLine({ mode: "scaled", x1: 0.861, y1: 0.5, x2: 0.867, y2: 0.5, color: "#ffe182" });
const _ln327 = overlay.addLine({ mode: "scaled", x1: 0.867, y1: 0.5, x2: 0.872, y2: 0.5, color: "#ffe182" });
const _ln328 = overlay.addLine({ mode: "scaled", x1: 0.872, y1: 0.5, x2: 0.883, y2: 0.5, color: "#ffe182" });
const _ln329 = overlay.addLine({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.889, y2: 0.49, color: "#ffe182" });
const _ln330 = overlay.addLine({ mode: "scaled", x1: 0.889, y1: 0.49, x2: 0.892, y2: 0.486, color: "#ffe182" });
const _ln331 = overlay.addLine({ mode: "scaled", x1: 0.892, y1: 0.486, x2: 0.894, y2: 0.481, color: "#ffe182" });
const _ln332 = overlay.addLine({ mode: "scaled", x1: 0.894, y1: 0.481, x2: 0.9, y2: 0.471, color: "#ffe182" });
const _ln333 = overlay.addLine({ mode: "scaled", x1: 0.9, y1: 0.471, x2: 0.906, y2: 0.481, color: "#ffe182" });
const _ln334 = overlay.addLine({ mode: "scaled", x1: 0.906, y1: 0.481, x2: 0.908, y2: 0.486, color: "#ffe182" });
const _ln335 = overlay.addLine({ mode: "scaled", x1: 0.908, y1: 0.486, x2: 0.911, y2: 0.49, color: "#ffe182" });
const _ln336 = overlay.addLine({ mode: "scaled", x1: 0.911, y1: 0.49, x2: 0.917, y2: 0.5, color: "#ffe182" });
const _ln337 = overlay.addLine({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.928, y2: 0.5, color: "#ffe182" });
const _ln338 = overlay.addLine({ mode: "scaled", x1: 0.928, y1: 0.5, x2: 0.933, y2: 0.5, color: "#ffe182" });
const _ln339 = overlay.addLine({ mode: "scaled", x1: 0.933, y1: 0.5, x2: 0.939, y2: 0.5, color: "#ffe182" });
const _ln340 = overlay.addLine({ mode: "scaled", x1: 0.939, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
overlay.setSubtitle({
  "en": "after 4 iterations..",
  "cs": "a čtvrtou iteraci.",
  "de": "Nach 4 Iterationen...",
  "es": "luego de 4 iteraciones...",
  "fr": "après 4 itérations..",
  "hu": "4 iteráció után...",
  "it": "...dopo 4 iterazioni...",
  "pt": "após 4 iterações..",
  "ro": "dupa 4 iteratii..",
  "ru": "после 4 итераций..",
  "ar": "بعد 4 تكرارات..",
  "bn": "৪টি পুনরাবৃত্তির পর..",
  "he": "אחרי 4 איטרציות..",
  "hi": "4 पुनरावृत्तियों के बाद..",
  "hy": "4 իտերացիայից հետո..",
  "id": "setelah 4 iterasi...",
  "is": "eftir 4 ítranir...",
  "ja": "4回目の反復の後…",
  "ko": "4회 반복 후...",
  "nl": "na 4 iteraties...",
  "pl": "po 4 iteracjach...",
  "sk": "po 4 iteráciách...",
  "sr": "после 4 итерације...",
  "sv": "efter 4 iterationer...",
  "tr": "4 iterasyon sonra..",
  "uk": "після 4 ітерацій...",
  "vi": "sau 4 lần lặp..",
  "zh": "4 次迭代后..",
  "zh-TW": "經過 4 次迭代後……",
}, { pos: "bottom", align: "center" });
await Promise.all([
  _ln85.morphTo({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.061, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln86.morphTo({ mode: "scaled", x1: 0.061, y1: 0.5, x2: 0.067, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln87.morphTo({ mode: "scaled", x1: 0.067, y1: 0.49, x2: 0.072, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln88.morphTo({ mode: "scaled", x1: 0.072, y1: 0.5, x2: 0.083, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln89.morphTo({ mode: "scaled", x1: 0.083, y1: 0.5, x2: 0.089, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln90.morphTo({ mode: "scaled", x1: 0.089, y1: 0.49, x2: 0.083, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln91.morphTo({ mode: "scaled", x1: 0.083, y1: 0.481, x2: 0.094, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln92.morphTo({ mode: "scaled", x1: 0.094, y1: 0.481, x2: 0.1, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln93.morphTo({ mode: "scaled", x1: 0.1, y1: 0.471, x2: 0.106, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln94.morphTo({ mode: "scaled", x1: 0.106, y1: 0.481, x2: 0.117, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln95.morphTo({ mode: "scaled", x1: 0.117, y1: 0.481, x2: 0.111, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln96.morphTo({ mode: "scaled", x1: 0.111, y1: 0.49, x2: 0.117, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln97.morphTo({ mode: "scaled", x1: 0.117, y1: 0.5, x2: 0.128, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln98.morphTo({ mode: "scaled", x1: 0.128, y1: 0.5, x2: 0.133, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln99.morphTo({ mode: "scaled", x1: 0.133, y1: 0.49, x2: 0.139, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln100.morphTo({ mode: "scaled", x1: 0.139, y1: 0.5, x2: 0.15, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln101.morphTo({ mode: "scaled", x1: 0.15, y1: 0.5, x2: 0.156, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln102.morphTo({ mode: "scaled", x1: 0.156, y1: 0.49, x2: 0.15, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln103.morphTo({ mode: "scaled", x1: 0.15, y1: 0.481, x2: 0.161, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln104.morphTo({ mode: "scaled", x1: 0.161, y1: 0.481, x2: 0.167, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln105.morphTo({ mode: "scaled", x1: 0.167, y1: 0.471, x2: 0.161, y2: 0.462 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln106.morphTo({ mode: "scaled", x1: 0.161, y1: 0.462, x2: 0.15, y2: 0.462 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln107.morphTo({ mode: "scaled", x1: 0.15, y1: 0.462, x2: 0.156, y2: 0.452 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln108.morphTo({ mode: "scaled", x1: 0.156, y1: 0.452, x2: 0.15, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln109.morphTo({ mode: "scaled", x1: 0.15, y1: 0.442, x2: 0.161, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln110.morphTo({ mode: "scaled", x1: 0.161, y1: 0.442, x2: 0.167, y2: 0.433 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln111.morphTo({ mode: "scaled", x1: 0.167, y1: 0.433, x2: 0.172, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln112.morphTo({ mode: "scaled", x1: 0.172, y1: 0.442, x2: 0.183, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln113.morphTo({ mode: "scaled", x1: 0.183, y1: 0.442, x2: 0.189, y2: 0.433 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln114.morphTo({ mode: "scaled", x1: 0.189, y1: 0.433, x2: 0.183, y2: 0.423 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln115.morphTo({ mode: "scaled", x1: 0.183, y1: 0.423, x2: 0.194, y2: 0.423 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln116.morphTo({ mode: "scaled", x1: 0.194, y1: 0.423, x2: 0.2, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln117.morphTo({ mode: "scaled", x1: 0.2, y1: 0.413, x2: 0.206, y2: 0.423 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln118.morphTo({ mode: "scaled", x1: 0.206, y1: 0.423, x2: 0.217, y2: 0.423 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln119.morphTo({ mode: "scaled", x1: 0.217, y1: 0.423, x2: 0.211, y2: 0.433 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln120.morphTo({ mode: "scaled", x1: 0.211, y1: 0.433, x2: 0.217, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln121.morphTo({ mode: "scaled", x1: 0.217, y1: 0.442, x2: 0.228, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln122.morphTo({ mode: "scaled", x1: 0.228, y1: 0.442, x2: 0.233, y2: 0.433 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln123.morphTo({ mode: "scaled", x1: 0.233, y1: 0.433, x2: 0.239, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln124.morphTo({ mode: "scaled", x1: 0.239, y1: 0.442, x2: 0.25, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln125.morphTo({ mode: "scaled", x1: 0.25, y1: 0.442, x2: 0.244, y2: 0.452 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln126.morphTo({ mode: "scaled", x1: 0.244, y1: 0.452, x2: 0.25, y2: 0.462 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln127.morphTo({ mode: "scaled", x1: 0.25, y1: 0.462, x2: 0.239, y2: 0.462 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln128.morphTo({ mode: "scaled", x1: 0.239, y1: 0.462, x2: 0.233, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln129.morphTo({ mode: "scaled", x1: 0.233, y1: 0.471, x2: 0.239, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln130.morphTo({ mode: "scaled", x1: 0.239, y1: 0.481, x2: 0.25, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln131.morphTo({ mode: "scaled", x1: 0.25, y1: 0.481, x2: 0.244, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln132.morphTo({ mode: "scaled", x1: 0.244, y1: 0.49, x2: 0.25, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln133.morphTo({ mode: "scaled", x1: 0.25, y1: 0.5, x2: 0.261, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln134.morphTo({ mode: "scaled", x1: 0.261, y1: 0.5, x2: 0.267, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln135.morphTo({ mode: "scaled", x1: 0.267, y1: 0.49, x2: 0.272, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln136.morphTo({ mode: "scaled", x1: 0.272, y1: 0.5, x2: 0.283, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln137.morphTo({ mode: "scaled", x1: 0.283, y1: 0.5, x2: 0.289, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln138.morphTo({ mode: "scaled", x1: 0.289, y1: 0.49, x2: 0.283, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln139.morphTo({ mode: "scaled", x1: 0.283, y1: 0.481, x2: 0.294, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln140.morphTo({ mode: "scaled", x1: 0.294, y1: 0.481, x2: 0.3, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln141.morphTo({ mode: "scaled", x1: 0.3, y1: 0.471, x2: 0.306, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln142.morphTo({ mode: "scaled", x1: 0.306, y1: 0.481, x2: 0.317, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln143.morphTo({ mode: "scaled", x1: 0.317, y1: 0.481, x2: 0.311, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln144.morphTo({ mode: "scaled", x1: 0.311, y1: 0.49, x2: 0.317, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln145.morphTo({ mode: "scaled", x1: 0.317, y1: 0.5, x2: 0.328, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln146.morphTo({ mode: "scaled", x1: 0.328, y1: 0.5, x2: 0.333, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln147.morphTo({ mode: "scaled", x1: 0.333, y1: 0.49, x2: 0.339, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln148.morphTo({ mode: "scaled", x1: 0.339, y1: 0.5, x2: 0.35, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln149.morphTo({ mode: "scaled", x1: 0.35, y1: 0.5, x2: 0.356, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln150.morphTo({ mode: "scaled", x1: 0.356, y1: 0.49, x2: 0.35, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln151.morphTo({ mode: "scaled", x1: 0.35, y1: 0.481, x2: 0.361, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln152.morphTo({ mode: "scaled", x1: 0.361, y1: 0.481, x2: 0.367, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln153.morphTo({ mode: "scaled", x1: 0.367, y1: 0.471, x2: 0.361, y2: 0.462 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln154.morphTo({ mode: "scaled", x1: 0.361, y1: 0.462, x2: 0.35, y2: 0.462 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln155.morphTo({ mode: "scaled", x1: 0.35, y1: 0.462, x2: 0.356, y2: 0.452 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln156.morphTo({ mode: "scaled", x1: 0.356, y1: 0.452, x2: 0.35, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln157.morphTo({ mode: "scaled", x1: 0.35, y1: 0.442, x2: 0.361, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln158.morphTo({ mode: "scaled", x1: 0.361, y1: 0.442, x2: 0.367, y2: 0.433 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln159.morphTo({ mode: "scaled", x1: 0.367, y1: 0.433, x2: 0.372, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln160.morphTo({ mode: "scaled", x1: 0.372, y1: 0.442, x2: 0.383, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln161.morphTo({ mode: "scaled", x1: 0.383, y1: 0.442, x2: 0.389, y2: 0.433 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln162.morphTo({ mode: "scaled", x1: 0.389, y1: 0.433, x2: 0.383, y2: 0.423 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln163.morphTo({ mode: "scaled", x1: 0.383, y1: 0.423, x2: 0.394, y2: 0.423 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln164.morphTo({ mode: "scaled", x1: 0.394, y1: 0.423, x2: 0.4, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln165.morphTo({ mode: "scaled", x1: 0.4, y1: 0.413, x2: 0.394, y2: 0.404 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln166.morphTo({ mode: "scaled", x1: 0.394, y1: 0.404, x2: 0.383, y2: 0.404 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln167.morphTo({ mode: "scaled", x1: 0.383, y1: 0.404, x2: 0.389, y2: 0.394 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln168.morphTo({ mode: "scaled", x1: 0.389, y1: 0.394, x2: 0.383, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln169.morphTo({ mode: "scaled", x1: 0.383, y1: 0.385, x2: 0.372, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln170.morphTo({ mode: "scaled", x1: 0.372, y1: 0.385, x2: 0.367, y2: 0.394 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln171.morphTo({ mode: "scaled", x1: 0.367, y1: 0.394, x2: 0.361, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln172.morphTo({ mode: "scaled", x1: 0.361, y1: 0.385, x2: 0.35, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln173.morphTo({ mode: "scaled", x1: 0.35, y1: 0.385, x2: 0.356, y2: 0.375 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln174.morphTo({ mode: "scaled", x1: 0.356, y1: 0.375, x2: 0.35, y2: 0.365 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln175.morphTo({ mode: "scaled", x1: 0.35, y1: 0.365, x2: 0.361, y2: 0.365 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln176.morphTo({ mode: "scaled", x1: 0.361, y1: 0.365, x2: 0.367, y2: 0.356 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln177.morphTo({ mode: "scaled", x1: 0.367, y1: 0.356, x2: 0.361, y2: 0.346 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln178.morphTo({ mode: "scaled", x1: 0.361, y1: 0.346, x2: 0.35, y2: 0.346 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln179.morphTo({ mode: "scaled", x1: 0.35, y1: 0.346, x2: 0.356, y2: 0.336 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln180.morphTo({ mode: "scaled", x1: 0.356, y1: 0.336, x2: 0.35, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln181.morphTo({ mode: "scaled", x1: 0.35, y1: 0.327, x2: 0.361, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln182.morphTo({ mode: "scaled", x1: 0.361, y1: 0.327, x2: 0.367, y2: 0.317 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln183.morphTo({ mode: "scaled", x1: 0.367, y1: 0.317, x2: 0.372, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln184.morphTo({ mode: "scaled", x1: 0.372, y1: 0.327, x2: 0.383, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln185.morphTo({ mode: "scaled", x1: 0.383, y1: 0.327, x2: 0.389, y2: 0.317 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln186.morphTo({ mode: "scaled", x1: 0.389, y1: 0.317, x2: 0.383, y2: 0.308 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln187.morphTo({ mode: "scaled", x1: 0.383, y1: 0.308, x2: 0.394, y2: 0.308 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln188.morphTo({ mode: "scaled", x1: 0.394, y1: 0.308, x2: 0.4, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln189.morphTo({ mode: "scaled", x1: 0.4, y1: 0.298, x2: 0.406, y2: 0.308 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln190.morphTo({ mode: "scaled", x1: 0.406, y1: 0.308, x2: 0.417, y2: 0.308 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln191.morphTo({ mode: "scaled", x1: 0.417, y1: 0.308, x2: 0.411, y2: 0.317 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln192.morphTo({ mode: "scaled", x1: 0.411, y1: 0.317, x2: 0.417, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln193.morphTo({ mode: "scaled", x1: 0.417, y1: 0.327, x2: 0.428, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln194.morphTo({ mode: "scaled", x1: 0.428, y1: 0.327, x2: 0.433, y2: 0.317 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln195.morphTo({ mode: "scaled", x1: 0.433, y1: 0.317, x2: 0.439, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln196.morphTo({ mode: "scaled", x1: 0.439, y1: 0.327, x2: 0.45, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln197.morphTo({ mode: "scaled", x1: 0.45, y1: 0.327, x2: 0.456, y2: 0.317 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln198.morphTo({ mode: "scaled", x1: 0.456, y1: 0.317, x2: 0.45, y2: 0.308 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln199.morphTo({ mode: "scaled", x1: 0.45, y1: 0.308, x2: 0.461, y2: 0.308 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln200.morphTo({ mode: "scaled", x1: 0.461, y1: 0.308, x2: 0.467, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln201.morphTo({ mode: "scaled", x1: 0.467, y1: 0.298, x2: 0.461, y2: 0.288 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln202.morphTo({ mode: "scaled", x1: 0.461, y1: 0.288, x2: 0.45, y2: 0.288 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln203.morphTo({ mode: "scaled", x1: 0.45, y1: 0.288, x2: 0.456, y2: 0.279 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln204.morphTo({ mode: "scaled", x1: 0.456, y1: 0.279, x2: 0.45, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln205.morphTo({ mode: "scaled", x1: 0.45, y1: 0.269, x2: 0.461, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln206.morphTo({ mode: "scaled", x1: 0.461, y1: 0.269, x2: 0.467, y2: 0.259 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln207.morphTo({ mode: "scaled", x1: 0.467, y1: 0.259, x2: 0.472, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln208.morphTo({ mode: "scaled", x1: 0.472, y1: 0.269, x2: 0.483, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln209.morphTo({ mode: "scaled", x1: 0.483, y1: 0.269, x2: 0.489, y2: 0.259 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln210.morphTo({ mode: "scaled", x1: 0.489, y1: 0.259, x2: 0.483, y2: 0.25 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln211.morphTo({ mode: "scaled", x1: 0.483, y1: 0.25, x2: 0.494, y2: 0.25 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln212.morphTo({ mode: "scaled", x1: 0.494, y1: 0.25, x2: 0.5, y2: 0.24 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln213.morphTo({ mode: "scaled", x1: 0.5, y1: 0.24, x2: 0.506, y2: 0.25 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln214.morphTo({ mode: "scaled", x1: 0.506, y1: 0.25, x2: 0.517, y2: 0.25 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln215.morphTo({ mode: "scaled", x1: 0.517, y1: 0.25, x2: 0.511, y2: 0.259 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln216.morphTo({ mode: "scaled", x1: 0.511, y1: 0.259, x2: 0.517, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln217.morphTo({ mode: "scaled", x1: 0.517, y1: 0.269, x2: 0.528, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln218.morphTo({ mode: "scaled", x1: 0.528, y1: 0.269, x2: 0.533, y2: 0.259 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln219.morphTo({ mode: "scaled", x1: 0.533, y1: 0.259, x2: 0.539, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln220.morphTo({ mode: "scaled", x1: 0.539, y1: 0.269, x2: 0.55, y2: 0.269 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln221.morphTo({ mode: "scaled", x1: 0.55, y1: 0.269, x2: 0.544, y2: 0.279 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln222.morphTo({ mode: "scaled", x1: 0.544, y1: 0.279, x2: 0.55, y2: 0.288 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln223.morphTo({ mode: "scaled", x1: 0.55, y1: 0.288, x2: 0.539, y2: 0.288 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln224.morphTo({ mode: "scaled", x1: 0.539, y1: 0.288, x2: 0.533, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln225.morphTo({ mode: "scaled", x1: 0.533, y1: 0.298, x2: 0.539, y2: 0.308 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln226.morphTo({ mode: "scaled", x1: 0.539, y1: 0.308, x2: 0.55, y2: 0.308 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln227.morphTo({ mode: "scaled", x1: 0.55, y1: 0.308, x2: 0.544, y2: 0.317 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln228.morphTo({ mode: "scaled", x1: 0.544, y1: 0.317, x2: 0.55, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln229.morphTo({ mode: "scaled", x1: 0.55, y1: 0.327, x2: 0.561, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln230.morphTo({ mode: "scaled", x1: 0.561, y1: 0.327, x2: 0.567, y2: 0.317 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln231.morphTo({ mode: "scaled", x1: 0.567, y1: 0.317, x2: 0.572, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln232.morphTo({ mode: "scaled", x1: 0.572, y1: 0.327, x2: 0.583, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln233.morphTo({ mode: "scaled", x1: 0.583, y1: 0.327, x2: 0.589, y2: 0.317 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln234.morphTo({ mode: "scaled", x1: 0.589, y1: 0.317, x2: 0.583, y2: 0.308 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln235.morphTo({ mode: "scaled", x1: 0.583, y1: 0.308, x2: 0.594, y2: 0.308 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln236.morphTo({ mode: "scaled", x1: 0.594, y1: 0.308, x2: 0.6, y2: 0.298 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln237.morphTo({ mode: "scaled", x1: 0.6, y1: 0.298, x2: 0.606, y2: 0.308 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln238.morphTo({ mode: "scaled", x1: 0.606, y1: 0.308, x2: 0.617, y2: 0.308 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln239.morphTo({ mode: "scaled", x1: 0.617, y1: 0.308, x2: 0.611, y2: 0.317 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln240.morphTo({ mode: "scaled", x1: 0.611, y1: 0.317, x2: 0.617, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln241.morphTo({ mode: "scaled", x1: 0.617, y1: 0.327, x2: 0.628, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln242.morphTo({ mode: "scaled", x1: 0.628, y1: 0.327, x2: 0.633, y2: 0.317 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln243.morphTo({ mode: "scaled", x1: 0.633, y1: 0.317, x2: 0.639, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln244.morphTo({ mode: "scaled", x1: 0.639, y1: 0.327, x2: 0.65, y2: 0.327 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln245.morphTo({ mode: "scaled", x1: 0.65, y1: 0.327, x2: 0.644, y2: 0.336 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln246.morphTo({ mode: "scaled", x1: 0.644, y1: 0.336, x2: 0.65, y2: 0.346 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln247.morphTo({ mode: "scaled", x1: 0.65, y1: 0.346, x2: 0.639, y2: 0.346 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln248.morphTo({ mode: "scaled", x1: 0.639, y1: 0.346, x2: 0.633, y2: 0.356 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln249.morphTo({ mode: "scaled", x1: 0.633, y1: 0.356, x2: 0.639, y2: 0.365 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln250.morphTo({ mode: "scaled", x1: 0.639, y1: 0.365, x2: 0.65, y2: 0.365 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln251.morphTo({ mode: "scaled", x1: 0.65, y1: 0.365, x2: 0.644, y2: 0.375 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln252.morphTo({ mode: "scaled", x1: 0.644, y1: 0.375, x2: 0.65, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln253.morphTo({ mode: "scaled", x1: 0.65, y1: 0.385, x2: 0.639, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln254.morphTo({ mode: "scaled", x1: 0.639, y1: 0.385, x2: 0.633, y2: 0.394 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln255.morphTo({ mode: "scaled", x1: 0.633, y1: 0.394, x2: 0.628, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln256.morphTo({ mode: "scaled", x1: 0.628, y1: 0.385, x2: 0.617, y2: 0.385 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln257.morphTo({ mode: "scaled", x1: 0.617, y1: 0.385, x2: 0.611, y2: 0.394 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln258.morphTo({ mode: "scaled", x1: 0.611, y1: 0.394, x2: 0.617, y2: 0.404 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln259.morphTo({ mode: "scaled", x1: 0.617, y1: 0.404, x2: 0.606, y2: 0.404 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln260.morphTo({ mode: "scaled", x1: 0.606, y1: 0.404, x2: 0.6, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln261.morphTo({ mode: "scaled", x1: 0.6, y1: 0.413, x2: 0.606, y2: 0.423 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln262.morphTo({ mode: "scaled", x1: 0.606, y1: 0.423, x2: 0.617, y2: 0.423 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln263.morphTo({ mode: "scaled", x1: 0.617, y1: 0.423, x2: 0.611, y2: 0.433 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln264.morphTo({ mode: "scaled", x1: 0.611, y1: 0.433, x2: 0.617, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln265.morphTo({ mode: "scaled", x1: 0.617, y1: 0.442, x2: 0.628, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln266.morphTo({ mode: "scaled", x1: 0.628, y1: 0.442, x2: 0.633, y2: 0.433 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln267.morphTo({ mode: "scaled", x1: 0.633, y1: 0.433, x2: 0.639, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln268.morphTo({ mode: "scaled", x1: 0.639, y1: 0.442, x2: 0.65, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln269.morphTo({ mode: "scaled", x1: 0.65, y1: 0.442, x2: 0.644, y2: 0.452 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln270.morphTo({ mode: "scaled", x1: 0.644, y1: 0.452, x2: 0.65, y2: 0.462 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln271.morphTo({ mode: "scaled", x1: 0.65, y1: 0.462, x2: 0.639, y2: 0.462 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln272.morphTo({ mode: "scaled", x1: 0.639, y1: 0.462, x2: 0.633, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln273.morphTo({ mode: "scaled", x1: 0.633, y1: 0.471, x2: 0.639, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln274.morphTo({ mode: "scaled", x1: 0.639, y1: 0.481, x2: 0.65, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln275.morphTo({ mode: "scaled", x1: 0.65, y1: 0.481, x2: 0.644, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln276.morphTo({ mode: "scaled", x1: 0.644, y1: 0.49, x2: 0.65, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln277.morphTo({ mode: "scaled", x1: 0.65, y1: 0.5, x2: 0.661, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln278.morphTo({ mode: "scaled", x1: 0.661, y1: 0.5, x2: 0.667, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln279.morphTo({ mode: "scaled", x1: 0.667, y1: 0.49, x2: 0.672, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln280.morphTo({ mode: "scaled", x1: 0.672, y1: 0.5, x2: 0.683, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln281.morphTo({ mode: "scaled", x1: 0.683, y1: 0.5, x2: 0.689, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln282.morphTo({ mode: "scaled", x1: 0.689, y1: 0.49, x2: 0.683, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln283.morphTo({ mode: "scaled", x1: 0.683, y1: 0.481, x2: 0.694, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln284.morphTo({ mode: "scaled", x1: 0.694, y1: 0.481, x2: 0.7, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln285.morphTo({ mode: "scaled", x1: 0.7, y1: 0.471, x2: 0.706, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln286.morphTo({ mode: "scaled", x1: 0.706, y1: 0.481, x2: 0.717, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln287.morphTo({ mode: "scaled", x1: 0.717, y1: 0.481, x2: 0.711, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln288.morphTo({ mode: "scaled", x1: 0.711, y1: 0.49, x2: 0.717, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln289.morphTo({ mode: "scaled", x1: 0.717, y1: 0.5, x2: 0.728, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln290.morphTo({ mode: "scaled", x1: 0.728, y1: 0.5, x2: 0.733, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln291.morphTo({ mode: "scaled", x1: 0.733, y1: 0.49, x2: 0.739, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln292.morphTo({ mode: "scaled", x1: 0.739, y1: 0.5, x2: 0.75, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln293.morphTo({ mode: "scaled", x1: 0.75, y1: 0.5, x2: 0.756, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln294.morphTo({ mode: "scaled", x1: 0.756, y1: 0.49, x2: 0.75, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln295.morphTo({ mode: "scaled", x1: 0.75, y1: 0.481, x2: 0.761, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln296.morphTo({ mode: "scaled", x1: 0.761, y1: 0.481, x2: 0.767, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln297.morphTo({ mode: "scaled", x1: 0.767, y1: 0.471, x2: 0.761, y2: 0.462 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln298.morphTo({ mode: "scaled", x1: 0.761, y1: 0.462, x2: 0.75, y2: 0.462 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln299.morphTo({ mode: "scaled", x1: 0.75, y1: 0.462, x2: 0.756, y2: 0.452 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln300.morphTo({ mode: "scaled", x1: 0.756, y1: 0.452, x2: 0.75, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln301.morphTo({ mode: "scaled", x1: 0.75, y1: 0.442, x2: 0.761, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln302.morphTo({ mode: "scaled", x1: 0.761, y1: 0.442, x2: 0.767, y2: 0.433 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln303.morphTo({ mode: "scaled", x1: 0.767, y1: 0.433, x2: 0.772, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln304.morphTo({ mode: "scaled", x1: 0.772, y1: 0.442, x2: 0.783, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln305.morphTo({ mode: "scaled", x1: 0.783, y1: 0.442, x2: 0.789, y2: 0.433 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln306.morphTo({ mode: "scaled", x1: 0.789, y1: 0.433, x2: 0.783, y2: 0.423 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln307.morphTo({ mode: "scaled", x1: 0.783, y1: 0.423, x2: 0.794, y2: 0.423 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln308.morphTo({ mode: "scaled", x1: 0.794, y1: 0.423, x2: 0.8, y2: 0.413 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln309.morphTo({ mode: "scaled", x1: 0.8, y1: 0.413, x2: 0.806, y2: 0.423 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln310.morphTo({ mode: "scaled", x1: 0.806, y1: 0.423, x2: 0.817, y2: 0.423 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln311.morphTo({ mode: "scaled", x1: 0.817, y1: 0.423, x2: 0.811, y2: 0.433 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln312.morphTo({ mode: "scaled", x1: 0.811, y1: 0.433, x2: 0.817, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln313.morphTo({ mode: "scaled", x1: 0.817, y1: 0.442, x2: 0.828, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln314.morphTo({ mode: "scaled", x1: 0.828, y1: 0.442, x2: 0.833, y2: 0.433 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln315.morphTo({ mode: "scaled", x1: 0.833, y1: 0.433, x2: 0.839, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln316.morphTo({ mode: "scaled", x1: 0.839, y1: 0.442, x2: 0.85, y2: 0.442 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln317.morphTo({ mode: "scaled", x1: 0.85, y1: 0.442, x2: 0.844, y2: 0.452 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln318.morphTo({ mode: "scaled", x1: 0.844, y1: 0.452, x2: 0.85, y2: 0.462 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln319.morphTo({ mode: "scaled", x1: 0.85, y1: 0.462, x2: 0.839, y2: 0.462 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln320.morphTo({ mode: "scaled", x1: 0.839, y1: 0.462, x2: 0.833, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln321.morphTo({ mode: "scaled", x1: 0.833, y1: 0.471, x2: 0.839, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln322.morphTo({ mode: "scaled", x1: 0.839, y1: 0.481, x2: 0.85, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln323.morphTo({ mode: "scaled", x1: 0.85, y1: 0.481, x2: 0.844, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln324.morphTo({ mode: "scaled", x1: 0.844, y1: 0.49, x2: 0.85, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln325.morphTo({ mode: "scaled", x1: 0.85, y1: 0.5, x2: 0.861, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln326.morphTo({ mode: "scaled", x1: 0.861, y1: 0.5, x2: 0.867, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln327.morphTo({ mode: "scaled", x1: 0.867, y1: 0.49, x2: 0.872, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln328.morphTo({ mode: "scaled", x1: 0.872, y1: 0.5, x2: 0.883, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln329.morphTo({ mode: "scaled", x1: 0.883, y1: 0.5, x2: 0.889, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln330.morphTo({ mode: "scaled", x1: 0.889, y1: 0.49, x2: 0.883, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln331.morphTo({ mode: "scaled", x1: 0.883, y1: 0.481, x2: 0.894, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln332.morphTo({ mode: "scaled", x1: 0.894, y1: 0.481, x2: 0.9, y2: 0.471 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln333.morphTo({ mode: "scaled", x1: 0.9, y1: 0.471, x2: 0.906, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln334.morphTo({ mode: "scaled", x1: 0.906, y1: 0.481, x2: 0.917, y2: 0.481 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln335.morphTo({ mode: "scaled", x1: 0.917, y1: 0.481, x2: 0.911, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln336.morphTo({ mode: "scaled", x1: 0.911, y1: 0.49, x2: 0.917, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln337.morphTo({ mode: "scaled", x1: 0.917, y1: 0.5, x2: 0.928, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln338.morphTo({ mode: "scaled", x1: 0.928, y1: 0.5, x2: 0.933, y2: 0.49 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln339.morphTo({ mode: "scaled", x1: 0.933, y1: 0.49, x2: 0.939, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln340.morphTo({ mode: "scaled", x1: 0.939, y1: 0.5, x2: 0.95, y2: 0.5 }, { duration: 0.500, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
overlay.setSubtitle({
  "en": "and after an infinite number of\niterations we get a fractal.",
  "cs": "Po nekonečném počtu iterací\nvznikne fraktál,",
  "de": "Und nach unendlicher Anzahl Iterationen\nerhalten wir ein Fraktal.",
  "es": "y luego de una cantidad infinita \nde iteraciones, obtenemos un fractal.",
  "fr": "et après une infinité d'itérations\non obtient la fractale achevée.",
  "hu": "A végtelen sok iteráció\nután keletkezett alakzatot\ntekintjük fraktálnak.",
  "it": "...e dopo un infinito numero\ndi iterazioni otteniamo un frattale.",
  "pt": "e após um número infinito de\niterações obtemos um fractal.",
  "ro": "si dupa un numar infinit de\niteratii obtinem un fractal.",
  "ru": "и после бесконечного числа\nитераций мы получаем фрактал.",
  "ar": "وبعد عدد لا نهائي من\nالتكرارات نحصل على فركتل.",
  "bn": "এবং অসীম সংখ্যক পুনরাবৃত্তির পর\nআমরা একটি ফ্র্যাক্টাল পাই।",
  "he": "ואחרי אינסוף איטרציות\nמקבלים פרקטל.",
  "hi": "और अनंत पुनरावृत्तियों के बाद\nहमें एक फ्रैक्टल मिलता है।",
  "hy": "և անվերջ թվով իտերացիաներից հետո\nստանում ենք ֆրակտալ։",
  "id": "dan setelah iterasi tak hingga kita\nmendapatkan sebuah fraktal.",
  "is": "og eftir óendanlega margar ítranir\nfáum við fraktal.",
  "ja": "そして無限回繰り返すと\nフラクタルが得られます。",
  "ko": "그리고 무한히 반복하면\n프랙탈을 얻게 됩니다.",
  "nl": "en na oneindig veel iteraties\nkrijgen we een fractal.",
  "pl": "a po nieskończonej liczbie iteracji\notrzymujemy fraktal.",
  "sk": "a po nekonečnom počte iterácií\nzískame fraktál.",
  "sr": "и после бесконачног броја итерација\nдобијамо фрактал.",
  "sv": "och efter oändligt många\niterationer får vi en fraktal.",
  "tr": "ve sonsuz sayıda iterasyon sonra\nbir fraktal elde ederiz.",
  "uk": "а після нескінченної кількості\nітерацій ми отримуємо фрактал.",
  "vi": "và sau vô hạn lần lặp,\nta nhận được một phân hình.",
  "zh": "经过无限次迭代后，\n我们就得到了一个分形。",
  "zh-TW": "經過無限次迭代之後，\n我們就得到了一個碎形。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "Its shape looks like one third of\na snowflake.",
  "cs": "který připomíná jednu třetinu\nsněhové vločky",
  "de": "Seine Form sieht aus wie ein Teil einer\nSchneeflocke.",
  "es": "Su forma se parece a la tercera\nparte de un copo de nieve.",
  "fr": "Sa forme est celle d'un flocon de\nneige qui serait coupé en trois.",
  "hu": "A kapott alakzat hasonlít egy\nhópehely-forma harmadrészéhez.",
  "it": "La sua forma è simile a quella\ndi un terzo di un fiocco di neve.",
  "pt": "Sua forma é semelhante a um terço de\num floco de neve.",
  "ro": "Forma lui arata ca o treime\ndintr-un fulg de zapada.",
  "ru": "Его форма выглядит как одна\nтреть снежинки.",
  "ar": "يبدو شكله مثل ثُلث\nندفة ثلج.",
  "bn": "এর আকার একটি তুষারকণার\nএক-তৃতীয়াংশের মতো।",
  "he": "צורתו נראית כמו שליש\nמפתית שלג.",
  "hi": "इसका आकार बर्फ़ के टुकड़े के\nएक-तिहाई हिस्से जैसा दिखता है।",
  "hy": "Նրա ձևը նման է ձյան փաթիլի\nմեկ երրորդին։",
  "id": "Bentuknya tampak seperti sepertiga\nbagian dari kepingan salju.",
  "is": "Lögun hans líkist einum þriðja\naf snjókorni.",
  "ja": "その形は雪の結晶の\n3分の1のように見えます。",
  "ko": "그 모양은 눈송이의\n3분의 1처럼 생겼습니다.",
  "nl": "Zijn vorm lijkt op een derde deel\nvan een sneeuwvlok.",
  "pl": "Jego kształt wygląda jak jedna\ntrzecia płatka śniegu.",
  "sk": "Jeho tvar vyzerá ako tretina\nsnehovej vločky.",
  "sr": "Његов облик личи на трећину\nпахуљице.",
  "sv": "Dess form liknar en tredjedel\nav en snöflinga.",
  "tr": "Şekli bir kar tanesinin üçte birine\nbenzer.",
  "uk": "Його форма схожа на третину\nсніжинки.",
  "vi": "Hình dạng của nó trông giống\nmột phần ba của bông tuyết.",
  "zh": "它的形状看起来像\n雪花的三分之一。",
  "zh-TW": "它的形狀看起來像\n雪花的三分之一。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
const _ln341 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln342 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln343 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln344 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln345 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln346 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln347 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln348 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln349 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln350 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln351 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln352 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln353 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln354 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln355 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln356 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln357 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln358 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln359 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln360 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln361 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln362 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln363 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln364 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln365 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln366 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln367 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln368 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln369 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln370 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln371 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln372 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln373 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln374 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln375 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln376 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln377 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln378 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln379 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln380 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln381 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln382 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln383 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln384 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln385 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln386 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln387 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln388 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln389 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln390 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln391 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln392 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln393 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln394 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln395 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln396 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln397 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln398 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln399 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln400 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln401 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln402 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln403 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln404 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln405 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln406 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln407 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln408 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln409 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln410 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln411 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln412 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln413 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln414 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln415 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln416 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln417 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln418 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln419 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln420 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln421 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln422 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln423 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln424 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln425 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln426 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln427 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln428 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln429 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln430 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln431 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln432 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln433 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln434 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln435 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln436 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln437 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln438 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln439 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln440 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln441 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln442 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln443 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln444 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln445 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln446 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln447 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln448 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln449 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln450 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln451 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln452 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln453 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln454 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln455 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln456 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln457 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln458 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln459 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln460 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln461 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln462 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln463 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln464 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln465 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln466 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln467 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln468 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln469 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln470 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln471 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln472 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln473 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln474 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln475 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln476 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln477 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln478 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln479 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln480 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln481 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln482 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln483 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln484 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln485 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln486 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln487 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln488 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln489 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln490 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln491 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln492 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln493 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln494 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln495 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln496 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln497 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln498 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln499 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln500 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln501 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln502 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln503 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln504 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln505 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln506 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln507 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln508 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln509 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln510 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln511 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln512 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln513 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln514 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln515 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln516 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln517 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln518 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln519 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln520 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln521 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln522 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln523 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln524 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln525 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln526 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln527 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln528 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln529 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln530 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln531 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln532 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln533 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln534 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln535 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln536 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln537 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln538 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln539 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln540 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln541 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln542 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln543 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln544 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln545 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln546 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln547 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln548 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln549 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln550 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln551 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln552 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln553 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln554 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln555 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln556 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln557 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln558 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln559 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln560 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln561 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln562 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln563 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln564 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln565 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln566 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln567 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln568 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln569 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln570 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln571 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln572 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln573 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln574 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln575 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln576 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln577 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln578 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln579 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln580 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln581 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln582 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln583 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln584 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln585 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln586 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln587 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln588 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln589 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln590 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln591 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln592 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln593 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln594 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln595 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln596 = overlay.addLine({ mode: "scaled", x1: 0.95, y1: 0.5, x2: 0.95, y2: 0.5, color: "#ffe182" });
const _ln597 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln598 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln599 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln600 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln601 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln602 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln603 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln604 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln605 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln606 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln607 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln608 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln609 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln610 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln611 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln612 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln613 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln614 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln615 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln616 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln617 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln618 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln619 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln620 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln621 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln622 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln623 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln624 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln625 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln626 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln627 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln628 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln629 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln630 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln631 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln632 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln633 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln634 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln635 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln636 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln637 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln638 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln639 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln640 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln641 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln642 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln643 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln644 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln645 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln646 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln647 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln648 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln649 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln650 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln651 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln652 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln653 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln654 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln655 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln656 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln657 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln658 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln659 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln660 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln661 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln662 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln663 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln664 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln665 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln666 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln667 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln668 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln669 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln670 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln671 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln672 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln673 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln674 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln675 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln676 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln677 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln678 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln679 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln680 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln681 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln682 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln683 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln684 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln685 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln686 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln687 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln688 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln689 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln690 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln691 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln692 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln693 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln694 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln695 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln696 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln697 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln698 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln699 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln700 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln701 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln702 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln703 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln704 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln705 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln706 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln707 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln708 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln709 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln710 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln711 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln712 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln713 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln714 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln715 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln716 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln717 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln718 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln719 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln720 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln721 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln722 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln723 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln724 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln725 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln726 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln727 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln728 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln729 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln730 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln731 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln732 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln733 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln734 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln735 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln736 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln737 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln738 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln739 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln740 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln741 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln742 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln743 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln744 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln745 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln746 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln747 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln748 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln749 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln750 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln751 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln752 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln753 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln754 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln755 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln756 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln757 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln758 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln759 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln760 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln761 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln762 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln763 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln764 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln765 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln766 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln767 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln768 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln769 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln770 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln771 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln772 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln773 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln774 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln775 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln776 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln777 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln778 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln779 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln780 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln781 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln782 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln783 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln784 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln785 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln786 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln787 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln788 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln789 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln790 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln791 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln792 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln793 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln794 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln795 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln796 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln797 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln798 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln799 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln800 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln801 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln802 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln803 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln804 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln805 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln806 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln807 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln808 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln809 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln810 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln811 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln812 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln813 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln814 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln815 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln816 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln817 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln818 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln819 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln820 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln821 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln822 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln823 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln824 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln825 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln826 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln827 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln828 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln829 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln830 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln831 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln832 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln833 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln834 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln835 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln836 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln837 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln838 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln839 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln840 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln841 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln842 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln843 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln844 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln845 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln846 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln847 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln848 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln849 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln850 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln851 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
const _ln852 = overlay.addLine({ mode: "scaled", x1: 0.05, y1: 0.5, x2: 0.05, y2: 0.5, color: "#ffe182" });
await Promise.all([
  _ln85.morphTo({ mode: "scaled", x1: 0.2, y1: 0.3, x2: 0.207, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln86.morphTo({ mode: "scaled", x1: 0.207, y1: 0.3, x2: 0.211, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln87.morphTo({ mode: "scaled", x1: 0.211, y1: 0.294, x2: 0.215, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln88.morphTo({ mode: "scaled", x1: 0.215, y1: 0.3, x2: 0.222, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln89.morphTo({ mode: "scaled", x1: 0.222, y1: 0.3, x2: 0.226, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln90.morphTo({ mode: "scaled", x1: 0.226, y1: 0.294, x2: 0.222, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln91.morphTo({ mode: "scaled", x1: 0.222, y1: 0.287, x2: 0.23, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln92.morphTo({ mode: "scaled", x1: 0.23, y1: 0.287, x2: 0.233, y2: 0.281 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln93.morphTo({ mode: "scaled", x1: 0.233, y1: 0.281, x2: 0.237, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln94.morphTo({ mode: "scaled", x1: 0.237, y1: 0.287, x2: 0.244, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln95.morphTo({ mode: "scaled", x1: 0.244, y1: 0.287, x2: 0.241, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln96.morphTo({ mode: "scaled", x1: 0.241, y1: 0.294, x2: 0.244, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln97.morphTo({ mode: "scaled", x1: 0.244, y1: 0.3, x2: 0.252, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln98.morphTo({ mode: "scaled", x1: 0.252, y1: 0.3, x2: 0.256, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln99.morphTo({ mode: "scaled", x1: 0.256, y1: 0.294, x2: 0.259, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln100.morphTo({ mode: "scaled", x1: 0.259, y1: 0.3, x2: 0.267, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln101.morphTo({ mode: "scaled", x1: 0.267, y1: 0.3, x2: 0.27, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln102.morphTo({ mode: "scaled", x1: 0.27, y1: 0.294, x2: 0.267, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln103.morphTo({ mode: "scaled", x1: 0.267, y1: 0.287, x2: 0.274, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln104.morphTo({ mode: "scaled", x1: 0.274, y1: 0.287, x2: 0.278, y2: 0.281 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln105.morphTo({ mode: "scaled", x1: 0.278, y1: 0.281, x2: 0.274, y2: 0.274 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln106.morphTo({ mode: "scaled", x1: 0.274, y1: 0.274, x2: 0.267, y2: 0.274 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln107.morphTo({ mode: "scaled", x1: 0.267, y1: 0.274, x2: 0.27, y2: 0.268 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln108.morphTo({ mode: "scaled", x1: 0.27, y1: 0.268, x2: 0.267, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln109.morphTo({ mode: "scaled", x1: 0.267, y1: 0.262, x2: 0.274, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln110.morphTo({ mode: "scaled", x1: 0.274, y1: 0.262, x2: 0.278, y2: 0.255 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln111.morphTo({ mode: "scaled", x1: 0.278, y1: 0.255, x2: 0.281, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln112.morphTo({ mode: "scaled", x1: 0.281, y1: 0.262, x2: 0.289, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln113.morphTo({ mode: "scaled", x1: 0.289, y1: 0.262, x2: 0.293, y2: 0.255 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln114.morphTo({ mode: "scaled", x1: 0.293, y1: 0.255, x2: 0.289, y2: 0.249 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln115.morphTo({ mode: "scaled", x1: 0.289, y1: 0.249, x2: 0.296, y2: 0.249 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln116.morphTo({ mode: "scaled", x1: 0.296, y1: 0.249, x2: 0.3, y2: 0.242 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln117.morphTo({ mode: "scaled", x1: 0.3, y1: 0.242, x2: 0.304, y2: 0.249 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln118.morphTo({ mode: "scaled", x1: 0.304, y1: 0.249, x2: 0.311, y2: 0.249 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln119.morphTo({ mode: "scaled", x1: 0.311, y1: 0.249, x2: 0.307, y2: 0.255 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln120.morphTo({ mode: "scaled", x1: 0.307, y1: 0.255, x2: 0.311, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln121.morphTo({ mode: "scaled", x1: 0.311, y1: 0.262, x2: 0.319, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln122.morphTo({ mode: "scaled", x1: 0.319, y1: 0.262, x2: 0.322, y2: 0.255 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln123.morphTo({ mode: "scaled", x1: 0.322, y1: 0.255, x2: 0.326, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln124.morphTo({ mode: "scaled", x1: 0.326, y1: 0.262, x2: 0.333, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln125.morphTo({ mode: "scaled", x1: 0.333, y1: 0.262, x2: 0.33, y2: 0.268 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln126.morphTo({ mode: "scaled", x1: 0.33, y1: 0.268, x2: 0.333, y2: 0.274 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln127.morphTo({ mode: "scaled", x1: 0.333, y1: 0.274, x2: 0.326, y2: 0.274 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln128.morphTo({ mode: "scaled", x1: 0.326, y1: 0.274, x2: 0.322, y2: 0.281 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln129.morphTo({ mode: "scaled", x1: 0.322, y1: 0.281, x2: 0.326, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln130.morphTo({ mode: "scaled", x1: 0.326, y1: 0.287, x2: 0.333, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln131.morphTo({ mode: "scaled", x1: 0.333, y1: 0.287, x2: 0.33, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln132.morphTo({ mode: "scaled", x1: 0.33, y1: 0.294, x2: 0.333, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln133.morphTo({ mode: "scaled", x1: 0.333, y1: 0.3, x2: 0.341, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln134.morphTo({ mode: "scaled", x1: 0.341, y1: 0.3, x2: 0.344, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln135.morphTo({ mode: "scaled", x1: 0.344, y1: 0.294, x2: 0.348, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln136.morphTo({ mode: "scaled", x1: 0.348, y1: 0.3, x2: 0.356, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln137.morphTo({ mode: "scaled", x1: 0.356, y1: 0.3, x2: 0.359, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln138.morphTo({ mode: "scaled", x1: 0.359, y1: 0.294, x2: 0.356, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln139.morphTo({ mode: "scaled", x1: 0.356, y1: 0.287, x2: 0.363, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln140.morphTo({ mode: "scaled", x1: 0.363, y1: 0.287, x2: 0.367, y2: 0.281 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln141.morphTo({ mode: "scaled", x1: 0.367, y1: 0.281, x2: 0.37, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln142.morphTo({ mode: "scaled", x1: 0.37, y1: 0.287, x2: 0.378, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln143.morphTo({ mode: "scaled", x1: 0.378, y1: 0.287, x2: 0.374, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln144.morphTo({ mode: "scaled", x1: 0.374, y1: 0.294, x2: 0.378, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln145.morphTo({ mode: "scaled", x1: 0.378, y1: 0.3, x2: 0.385, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln146.morphTo({ mode: "scaled", x1: 0.385, y1: 0.3, x2: 0.389, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln147.morphTo({ mode: "scaled", x1: 0.389, y1: 0.294, x2: 0.393, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln148.morphTo({ mode: "scaled", x1: 0.393, y1: 0.3, x2: 0.4, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln149.morphTo({ mode: "scaled", x1: 0.4, y1: 0.3, x2: 0.404, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln150.morphTo({ mode: "scaled", x1: 0.404, y1: 0.294, x2: 0.4, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln151.morphTo({ mode: "scaled", x1: 0.4, y1: 0.287, x2: 0.407, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln152.morphTo({ mode: "scaled", x1: 0.407, y1: 0.287, x2: 0.411, y2: 0.281 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln153.morphTo({ mode: "scaled", x1: 0.411, y1: 0.281, x2: 0.407, y2: 0.274 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln154.morphTo({ mode: "scaled", x1: 0.407, y1: 0.274, x2: 0.4, y2: 0.274 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln155.morphTo({ mode: "scaled", x1: 0.4, y1: 0.274, x2: 0.404, y2: 0.268 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln156.morphTo({ mode: "scaled", x1: 0.404, y1: 0.268, x2: 0.4, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln157.morphTo({ mode: "scaled", x1: 0.4, y1: 0.262, x2: 0.407, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln158.morphTo({ mode: "scaled", x1: 0.407, y1: 0.262, x2: 0.411, y2: 0.255 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln159.morphTo({ mode: "scaled", x1: 0.411, y1: 0.255, x2: 0.415, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln160.morphTo({ mode: "scaled", x1: 0.415, y1: 0.262, x2: 0.422, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln161.morphTo({ mode: "scaled", x1: 0.422, y1: 0.262, x2: 0.426, y2: 0.255 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln162.morphTo({ mode: "scaled", x1: 0.426, y1: 0.255, x2: 0.422, y2: 0.249 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln163.morphTo({ mode: "scaled", x1: 0.422, y1: 0.249, x2: 0.43, y2: 0.249 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln164.morphTo({ mode: "scaled", x1: 0.43, y1: 0.249, x2: 0.433, y2: 0.242 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln165.morphTo({ mode: "scaled", x1: 0.433, y1: 0.242, x2: 0.43, y2: 0.236 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln166.morphTo({ mode: "scaled", x1: 0.43, y1: 0.236, x2: 0.422, y2: 0.236 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln167.morphTo({ mode: "scaled", x1: 0.422, y1: 0.236, x2: 0.426, y2: 0.229 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln168.morphTo({ mode: "scaled", x1: 0.426, y1: 0.229, x2: 0.422, y2: 0.223 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln169.morphTo({ mode: "scaled", x1: 0.422, y1: 0.223, x2: 0.415, y2: 0.223 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln170.morphTo({ mode: "scaled", x1: 0.415, y1: 0.223, x2: 0.411, y2: 0.229 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln171.morphTo({ mode: "scaled", x1: 0.411, y1: 0.229, x2: 0.407, y2: 0.223 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln172.morphTo({ mode: "scaled", x1: 0.407, y1: 0.223, x2: 0.4, y2: 0.223 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln173.morphTo({ mode: "scaled", x1: 0.4, y1: 0.223, x2: 0.404, y2: 0.217 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln174.morphTo({ mode: "scaled", x1: 0.404, y1: 0.217, x2: 0.4, y2: 0.21 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln175.morphTo({ mode: "scaled", x1: 0.4, y1: 0.21, x2: 0.407, y2: 0.21 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln176.morphTo({ mode: "scaled", x1: 0.407, y1: 0.21, x2: 0.411, y2: 0.204 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln177.morphTo({ mode: "scaled", x1: 0.411, y1: 0.204, x2: 0.407, y2: 0.197 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln178.morphTo({ mode: "scaled", x1: 0.407, y1: 0.197, x2: 0.4, y2: 0.197 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln179.morphTo({ mode: "scaled", x1: 0.4, y1: 0.197, x2: 0.404, y2: 0.191 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln180.morphTo({ mode: "scaled", x1: 0.404, y1: 0.191, x2: 0.4, y2: 0.185 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln181.morphTo({ mode: "scaled", x1: 0.4, y1: 0.185, x2: 0.407, y2: 0.185 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln182.morphTo({ mode: "scaled", x1: 0.407, y1: 0.185, x2: 0.411, y2: 0.178 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln183.morphTo({ mode: "scaled", x1: 0.411, y1: 0.178, x2: 0.415, y2: 0.185 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln184.morphTo({ mode: "scaled", x1: 0.415, y1: 0.185, x2: 0.422, y2: 0.185 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln185.morphTo({ mode: "scaled", x1: 0.422, y1: 0.185, x2: 0.426, y2: 0.178 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln186.morphTo({ mode: "scaled", x1: 0.426, y1: 0.178, x2: 0.422, y2: 0.172 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln187.morphTo({ mode: "scaled", x1: 0.422, y1: 0.172, x2: 0.43, y2: 0.172 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln188.morphTo({ mode: "scaled", x1: 0.43, y1: 0.172, x2: 0.433, y2: 0.165 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln189.morphTo({ mode: "scaled", x1: 0.433, y1: 0.165, x2: 0.437, y2: 0.172 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln190.morphTo({ mode: "scaled", x1: 0.437, y1: 0.172, x2: 0.444, y2: 0.172 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln191.morphTo({ mode: "scaled", x1: 0.444, y1: 0.172, x2: 0.441, y2: 0.178 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln192.morphTo({ mode: "scaled", x1: 0.441, y1: 0.178, x2: 0.444, y2: 0.185 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln193.morphTo({ mode: "scaled", x1: 0.444, y1: 0.185, x2: 0.452, y2: 0.185 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln194.morphTo({ mode: "scaled", x1: 0.452, y1: 0.185, x2: 0.456, y2: 0.178 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln195.morphTo({ mode: "scaled", x1: 0.456, y1: 0.178, x2: 0.459, y2: 0.185 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln196.morphTo({ mode: "scaled", x1: 0.459, y1: 0.185, x2: 0.467, y2: 0.185 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln197.morphTo({ mode: "scaled", x1: 0.467, y1: 0.185, x2: 0.47, y2: 0.178 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln198.morphTo({ mode: "scaled", x1: 0.47, y1: 0.178, x2: 0.467, y2: 0.172 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln199.morphTo({ mode: "scaled", x1: 0.467, y1: 0.172, x2: 0.474, y2: 0.172 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln200.morphTo({ mode: "scaled", x1: 0.474, y1: 0.172, x2: 0.478, y2: 0.165 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln201.morphTo({ mode: "scaled", x1: 0.478, y1: 0.165, x2: 0.474, y2: 0.159 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln202.morphTo({ mode: "scaled", x1: 0.474, y1: 0.159, x2: 0.467, y2: 0.159 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln203.morphTo({ mode: "scaled", x1: 0.467, y1: 0.159, x2: 0.47, y2: 0.152 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln204.morphTo({ mode: "scaled", x1: 0.47, y1: 0.152, x2: 0.467, y2: 0.146 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln205.morphTo({ mode: "scaled", x1: 0.467, y1: 0.146, x2: 0.474, y2: 0.146 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln206.morphTo({ mode: "scaled", x1: 0.474, y1: 0.146, x2: 0.478, y2: 0.14 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln207.morphTo({ mode: "scaled", x1: 0.478, y1: 0.14, x2: 0.481, y2: 0.146 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln208.morphTo({ mode: "scaled", x1: 0.481, y1: 0.146, x2: 0.489, y2: 0.146 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln209.morphTo({ mode: "scaled", x1: 0.489, y1: 0.146, x2: 0.493, y2: 0.14 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln210.morphTo({ mode: "scaled", x1: 0.493, y1: 0.14, x2: 0.489, y2: 0.133 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln211.morphTo({ mode: "scaled", x1: 0.489, y1: 0.133, x2: 0.496, y2: 0.133 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln212.morphTo({ mode: "scaled", x1: 0.496, y1: 0.133, x2: 0.5, y2: 0.127 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln213.morphTo({ mode: "scaled", x1: 0.5, y1: 0.127, x2: 0.504, y2: 0.133 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln214.morphTo({ mode: "scaled", x1: 0.504, y1: 0.133, x2: 0.511, y2: 0.133 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln215.morphTo({ mode: "scaled", x1: 0.511, y1: 0.133, x2: 0.507, y2: 0.14 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln216.morphTo({ mode: "scaled", x1: 0.507, y1: 0.14, x2: 0.511, y2: 0.146 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln217.morphTo({ mode: "scaled", x1: 0.511, y1: 0.146, x2: 0.519, y2: 0.146 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln218.morphTo({ mode: "scaled", x1: 0.519, y1: 0.146, x2: 0.522, y2: 0.14 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln219.morphTo({ mode: "scaled", x1: 0.522, y1: 0.14, x2: 0.526, y2: 0.146 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln220.morphTo({ mode: "scaled", x1: 0.526, y1: 0.146, x2: 0.533, y2: 0.146 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln221.morphTo({ mode: "scaled", x1: 0.533, y1: 0.146, x2: 0.53, y2: 0.152 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln222.morphTo({ mode: "scaled", x1: 0.53, y1: 0.152, x2: 0.533, y2: 0.159 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln223.morphTo({ mode: "scaled", x1: 0.533, y1: 0.159, x2: 0.526, y2: 0.159 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln224.morphTo({ mode: "scaled", x1: 0.526, y1: 0.159, x2: 0.522, y2: 0.165 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln225.morphTo({ mode: "scaled", x1: 0.522, y1: 0.165, x2: 0.526, y2: 0.172 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln226.morphTo({ mode: "scaled", x1: 0.526, y1: 0.172, x2: 0.533, y2: 0.172 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln227.morphTo({ mode: "scaled", x1: 0.533, y1: 0.172, x2: 0.53, y2: 0.178 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln228.morphTo({ mode: "scaled", x1: 0.53, y1: 0.178, x2: 0.533, y2: 0.185 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln229.morphTo({ mode: "scaled", x1: 0.533, y1: 0.185, x2: 0.541, y2: 0.185 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln230.morphTo({ mode: "scaled", x1: 0.541, y1: 0.185, x2: 0.544, y2: 0.178 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln231.morphTo({ mode: "scaled", x1: 0.544, y1: 0.178, x2: 0.548, y2: 0.185 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln232.morphTo({ mode: "scaled", x1: 0.548, y1: 0.185, x2: 0.556, y2: 0.185 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln233.morphTo({ mode: "scaled", x1: 0.556, y1: 0.185, x2: 0.559, y2: 0.178 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln234.morphTo({ mode: "scaled", x1: 0.559, y1: 0.178, x2: 0.556, y2: 0.172 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln235.morphTo({ mode: "scaled", x1: 0.556, y1: 0.172, x2: 0.563, y2: 0.172 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln236.morphTo({ mode: "scaled", x1: 0.563, y1: 0.172, x2: 0.567, y2: 0.165 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln237.morphTo({ mode: "scaled", x1: 0.567, y1: 0.165, x2: 0.57, y2: 0.172 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln238.morphTo({ mode: "scaled", x1: 0.57, y1: 0.172, x2: 0.578, y2: 0.172 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln239.morphTo({ mode: "scaled", x1: 0.578, y1: 0.172, x2: 0.574, y2: 0.178 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln240.morphTo({ mode: "scaled", x1: 0.574, y1: 0.178, x2: 0.578, y2: 0.185 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln241.morphTo({ mode: "scaled", x1: 0.578, y1: 0.185, x2: 0.585, y2: 0.185 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln242.morphTo({ mode: "scaled", x1: 0.585, y1: 0.185, x2: 0.589, y2: 0.178 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln243.morphTo({ mode: "scaled", x1: 0.589, y1: 0.178, x2: 0.593, y2: 0.185 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln244.morphTo({ mode: "scaled", x1: 0.593, y1: 0.185, x2: 0.6, y2: 0.185 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln245.morphTo({ mode: "scaled", x1: 0.6, y1: 0.185, x2: 0.596, y2: 0.191 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln246.morphTo({ mode: "scaled", x1: 0.596, y1: 0.191, x2: 0.6, y2: 0.197 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln247.morphTo({ mode: "scaled", x1: 0.6, y1: 0.197, x2: 0.593, y2: 0.197 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln248.morphTo({ mode: "scaled", x1: 0.593, y1: 0.197, x2: 0.589, y2: 0.204 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln249.morphTo({ mode: "scaled", x1: 0.589, y1: 0.204, x2: 0.593, y2: 0.21 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln250.morphTo({ mode: "scaled", x1: 0.593, y1: 0.21, x2: 0.6, y2: 0.21 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln251.morphTo({ mode: "scaled", x1: 0.6, y1: 0.21, x2: 0.596, y2: 0.217 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln252.morphTo({ mode: "scaled", x1: 0.596, y1: 0.217, x2: 0.6, y2: 0.223 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln253.morphTo({ mode: "scaled", x1: 0.6, y1: 0.223, x2: 0.593, y2: 0.223 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln254.morphTo({ mode: "scaled", x1: 0.593, y1: 0.223, x2: 0.589, y2: 0.229 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln255.morphTo({ mode: "scaled", x1: 0.589, y1: 0.229, x2: 0.585, y2: 0.223 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln256.morphTo({ mode: "scaled", x1: 0.585, y1: 0.223, x2: 0.578, y2: 0.223 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln257.morphTo({ mode: "scaled", x1: 0.578, y1: 0.223, x2: 0.574, y2: 0.229 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln258.morphTo({ mode: "scaled", x1: 0.574, y1: 0.229, x2: 0.578, y2: 0.236 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln259.morphTo({ mode: "scaled", x1: 0.578, y1: 0.236, x2: 0.57, y2: 0.236 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln260.morphTo({ mode: "scaled", x1: 0.57, y1: 0.236, x2: 0.567, y2: 0.242 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln261.morphTo({ mode: "scaled", x1: 0.567, y1: 0.242, x2: 0.57, y2: 0.249 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln262.morphTo({ mode: "scaled", x1: 0.57, y1: 0.249, x2: 0.578, y2: 0.249 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln263.morphTo({ mode: "scaled", x1: 0.578, y1: 0.249, x2: 0.574, y2: 0.255 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln264.morphTo({ mode: "scaled", x1: 0.574, y1: 0.255, x2: 0.578, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln265.morphTo({ mode: "scaled", x1: 0.578, y1: 0.262, x2: 0.585, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln266.morphTo({ mode: "scaled", x1: 0.585, y1: 0.262, x2: 0.589, y2: 0.255 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln267.morphTo({ mode: "scaled", x1: 0.589, y1: 0.255, x2: 0.593, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln268.morphTo({ mode: "scaled", x1: 0.593, y1: 0.262, x2: 0.6, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln269.morphTo({ mode: "scaled", x1: 0.6, y1: 0.262, x2: 0.596, y2: 0.268 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln270.morphTo({ mode: "scaled", x1: 0.596, y1: 0.268, x2: 0.6, y2: 0.274 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln271.morphTo({ mode: "scaled", x1: 0.6, y1: 0.274, x2: 0.593, y2: 0.274 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln272.morphTo({ mode: "scaled", x1: 0.593, y1: 0.274, x2: 0.589, y2: 0.281 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln273.morphTo({ mode: "scaled", x1: 0.589, y1: 0.281, x2: 0.593, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln274.morphTo({ mode: "scaled", x1: 0.593, y1: 0.287, x2: 0.6, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln275.morphTo({ mode: "scaled", x1: 0.6, y1: 0.287, x2: 0.596, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln276.morphTo({ mode: "scaled", x1: 0.596, y1: 0.294, x2: 0.6, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln277.morphTo({ mode: "scaled", x1: 0.6, y1: 0.3, x2: 0.607, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln278.morphTo({ mode: "scaled", x1: 0.607, y1: 0.3, x2: 0.611, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln279.morphTo({ mode: "scaled", x1: 0.611, y1: 0.294, x2: 0.615, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln280.morphTo({ mode: "scaled", x1: 0.615, y1: 0.3, x2: 0.622, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln281.morphTo({ mode: "scaled", x1: 0.622, y1: 0.3, x2: 0.626, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln282.morphTo({ mode: "scaled", x1: 0.626, y1: 0.294, x2: 0.622, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln283.morphTo({ mode: "scaled", x1: 0.622, y1: 0.287, x2: 0.63, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln284.morphTo({ mode: "scaled", x1: 0.63, y1: 0.287, x2: 0.633, y2: 0.281 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln285.morphTo({ mode: "scaled", x1: 0.633, y1: 0.281, x2: 0.637, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln286.morphTo({ mode: "scaled", x1: 0.637, y1: 0.287, x2: 0.644, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln287.morphTo({ mode: "scaled", x1: 0.644, y1: 0.287, x2: 0.641, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln288.morphTo({ mode: "scaled", x1: 0.641, y1: 0.294, x2: 0.644, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln289.morphTo({ mode: "scaled", x1: 0.644, y1: 0.3, x2: 0.652, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln290.morphTo({ mode: "scaled", x1: 0.652, y1: 0.3, x2: 0.656, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln291.morphTo({ mode: "scaled", x1: 0.656, y1: 0.294, x2: 0.659, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln292.morphTo({ mode: "scaled", x1: 0.659, y1: 0.3, x2: 0.667, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln293.morphTo({ mode: "scaled", x1: 0.667, y1: 0.3, x2: 0.67, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln294.morphTo({ mode: "scaled", x1: 0.67, y1: 0.294, x2: 0.667, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln295.morphTo({ mode: "scaled", x1: 0.667, y1: 0.287, x2: 0.674, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln296.morphTo({ mode: "scaled", x1: 0.674, y1: 0.287, x2: 0.678, y2: 0.281 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln297.morphTo({ mode: "scaled", x1: 0.678, y1: 0.281, x2: 0.674, y2: 0.274 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln298.morphTo({ mode: "scaled", x1: 0.674, y1: 0.274, x2: 0.667, y2: 0.274 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln299.morphTo({ mode: "scaled", x1: 0.667, y1: 0.274, x2: 0.67, y2: 0.268 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln300.morphTo({ mode: "scaled", x1: 0.67, y1: 0.268, x2: 0.667, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln301.morphTo({ mode: "scaled", x1: 0.667, y1: 0.262, x2: 0.674, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln302.morphTo({ mode: "scaled", x1: 0.674, y1: 0.262, x2: 0.678, y2: 0.255 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln303.morphTo({ mode: "scaled", x1: 0.678, y1: 0.255, x2: 0.681, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln304.morphTo({ mode: "scaled", x1: 0.681, y1: 0.262, x2: 0.689, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln305.morphTo({ mode: "scaled", x1: 0.689, y1: 0.262, x2: 0.693, y2: 0.255 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln306.morphTo({ mode: "scaled", x1: 0.693, y1: 0.255, x2: 0.689, y2: 0.249 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln307.morphTo({ mode: "scaled", x1: 0.689, y1: 0.249, x2: 0.696, y2: 0.249 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln308.morphTo({ mode: "scaled", x1: 0.696, y1: 0.249, x2: 0.7, y2: 0.242 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln309.morphTo({ mode: "scaled", x1: 0.7, y1: 0.242, x2: 0.704, y2: 0.249 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln310.morphTo({ mode: "scaled", x1: 0.704, y1: 0.249, x2: 0.711, y2: 0.249 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln311.morphTo({ mode: "scaled", x1: 0.711, y1: 0.249, x2: 0.707, y2: 0.255 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln312.morphTo({ mode: "scaled", x1: 0.707, y1: 0.255, x2: 0.711, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln313.morphTo({ mode: "scaled", x1: 0.711, y1: 0.262, x2: 0.719, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln314.morphTo({ mode: "scaled", x1: 0.719, y1: 0.262, x2: 0.722, y2: 0.255 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln315.morphTo({ mode: "scaled", x1: 0.722, y1: 0.255, x2: 0.726, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln316.morphTo({ mode: "scaled", x1: 0.726, y1: 0.262, x2: 0.733, y2: 0.262 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln317.morphTo({ mode: "scaled", x1: 0.733, y1: 0.262, x2: 0.73, y2: 0.268 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln318.morphTo({ mode: "scaled", x1: 0.73, y1: 0.268, x2: 0.733, y2: 0.274 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln319.morphTo({ mode: "scaled", x1: 0.733, y1: 0.274, x2: 0.726, y2: 0.274 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln320.morphTo({ mode: "scaled", x1: 0.726, y1: 0.274, x2: 0.722, y2: 0.281 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln321.morphTo({ mode: "scaled", x1: 0.722, y1: 0.281, x2: 0.726, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln322.morphTo({ mode: "scaled", x1: 0.726, y1: 0.287, x2: 0.733, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln323.morphTo({ mode: "scaled", x1: 0.733, y1: 0.287, x2: 0.73, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln324.morphTo({ mode: "scaled", x1: 0.73, y1: 0.294, x2: 0.733, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln325.morphTo({ mode: "scaled", x1: 0.733, y1: 0.3, x2: 0.741, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln326.morphTo({ mode: "scaled", x1: 0.741, y1: 0.3, x2: 0.744, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln327.morphTo({ mode: "scaled", x1: 0.744, y1: 0.294, x2: 0.748, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln328.morphTo({ mode: "scaled", x1: 0.748, y1: 0.3, x2: 0.756, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln329.morphTo({ mode: "scaled", x1: 0.756, y1: 0.3, x2: 0.759, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln330.morphTo({ mode: "scaled", x1: 0.759, y1: 0.294, x2: 0.756, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln331.morphTo({ mode: "scaled", x1: 0.756, y1: 0.287, x2: 0.763, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln332.morphTo({ mode: "scaled", x1: 0.763, y1: 0.287, x2: 0.767, y2: 0.281 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln333.morphTo({ mode: "scaled", x1: 0.767, y1: 0.281, x2: 0.77, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln334.morphTo({ mode: "scaled", x1: 0.77, y1: 0.287, x2: 0.778, y2: 0.287 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln335.morphTo({ mode: "scaled", x1: 0.778, y1: 0.287, x2: 0.774, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln336.morphTo({ mode: "scaled", x1: 0.774, y1: 0.294, x2: 0.778, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln337.morphTo({ mode: "scaled", x1: 0.778, y1: 0.3, x2: 0.785, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln338.morphTo({ mode: "scaled", x1: 0.785, y1: 0.3, x2: 0.789, y2: 0.294 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln339.morphTo({ mode: "scaled", x1: 0.789, y1: 0.294, x2: 0.793, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln340.morphTo({ mode: "scaled", x1: 0.793, y1: 0.3, x2: 0.8, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln341.morphTo({ mode: "scaled", x1: 0.8, y1: 0.3, x2: 0.796, y2: 0.306 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln342.morphTo({ mode: "scaled", x1: 0.796, y1: 0.306, x2: 0.8, y2: 0.313 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln343.morphTo({ mode: "scaled", x1: 0.8, y1: 0.313, x2: 0.793, y2: 0.313 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln344.morphTo({ mode: "scaled", x1: 0.793, y1: 0.313, x2: 0.789, y2: 0.319 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln345.morphTo({ mode: "scaled", x1: 0.789, y1: 0.319, x2: 0.793, y2: 0.326 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln346.morphTo({ mode: "scaled", x1: 0.793, y1: 0.326, x2: 0.8, y2: 0.326 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln347.morphTo({ mode: "scaled", x1: 0.8, y1: 0.326, x2: 0.796, y2: 0.332 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln348.morphTo({ mode: "scaled", x1: 0.796, y1: 0.332, x2: 0.8, y2: 0.338 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln349.morphTo({ mode: "scaled", x1: 0.8, y1: 0.338, x2: 0.793, y2: 0.338 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln350.morphTo({ mode: "scaled", x1: 0.793, y1: 0.338, x2: 0.789, y2: 0.345 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln351.morphTo({ mode: "scaled", x1: 0.789, y1: 0.345, x2: 0.785, y2: 0.338 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln352.morphTo({ mode: "scaled", x1: 0.785, y1: 0.338, x2: 0.778, y2: 0.338 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln353.morphTo({ mode: "scaled", x1: 0.778, y1: 0.338, x2: 0.774, y2: 0.345 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln354.morphTo({ mode: "scaled", x1: 0.774, y1: 0.345, x2: 0.778, y2: 0.351 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln355.morphTo({ mode: "scaled", x1: 0.778, y1: 0.351, x2: 0.77, y2: 0.351 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln356.morphTo({ mode: "scaled", x1: 0.77, y1: 0.351, x2: 0.767, y2: 0.358 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln357.morphTo({ mode: "scaled", x1: 0.767, y1: 0.358, x2: 0.77, y2: 0.364 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln358.morphTo({ mode: "scaled", x1: 0.77, y1: 0.364, x2: 0.778, y2: 0.364 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln359.morphTo({ mode: "scaled", x1: 0.778, y1: 0.364, x2: 0.774, y2: 0.371 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln360.morphTo({ mode: "scaled", x1: 0.774, y1: 0.371, x2: 0.778, y2: 0.377 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln361.morphTo({ mode: "scaled", x1: 0.778, y1: 0.377, x2: 0.785, y2: 0.377 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln362.morphTo({ mode: "scaled", x1: 0.785, y1: 0.377, x2: 0.789, y2: 0.371 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln363.morphTo({ mode: "scaled", x1: 0.789, y1: 0.371, x2: 0.793, y2: 0.377 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln364.morphTo({ mode: "scaled", x1: 0.793, y1: 0.377, x2: 0.8, y2: 0.377 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln365.morphTo({ mode: "scaled", x1: 0.8, y1: 0.377, x2: 0.796, y2: 0.383 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln366.morphTo({ mode: "scaled", x1: 0.796, y1: 0.383, x2: 0.8, y2: 0.39 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln367.morphTo({ mode: "scaled", x1: 0.8, y1: 0.39, x2: 0.793, y2: 0.39 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln368.morphTo({ mode: "scaled", x1: 0.793, y1: 0.39, x2: 0.789, y2: 0.396 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln369.morphTo({ mode: "scaled", x1: 0.789, y1: 0.396, x2: 0.793, y2: 0.403 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln370.morphTo({ mode: "scaled", x1: 0.793, y1: 0.403, x2: 0.8, y2: 0.403 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln371.morphTo({ mode: "scaled", x1: 0.8, y1: 0.403, x2: 0.796, y2: 0.409 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln372.morphTo({ mode: "scaled", x1: 0.796, y1: 0.409, x2: 0.8, y2: 0.415 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln373.morphTo({ mode: "scaled", x1: 0.8, y1: 0.415, x2: 0.793, y2: 0.415 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln374.morphTo({ mode: "scaled", x1: 0.793, y1: 0.415, x2: 0.789, y2: 0.422 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln375.morphTo({ mode: "scaled", x1: 0.789, y1: 0.422, x2: 0.785, y2: 0.415 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln376.morphTo({ mode: "scaled", x1: 0.785, y1: 0.415, x2: 0.778, y2: 0.415 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln377.morphTo({ mode: "scaled", x1: 0.778, y1: 0.415, x2: 0.774, y2: 0.422 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln378.morphTo({ mode: "scaled", x1: 0.774, y1: 0.422, x2: 0.778, y2: 0.428 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln379.morphTo({ mode: "scaled", x1: 0.778, y1: 0.428, x2: 0.77, y2: 0.428 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln380.morphTo({ mode: "scaled", x1: 0.77, y1: 0.428, x2: 0.767, y2: 0.435 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln381.morphTo({ mode: "scaled", x1: 0.767, y1: 0.435, x2: 0.763, y2: 0.428 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln382.morphTo({ mode: "scaled", x1: 0.763, y1: 0.428, x2: 0.756, y2: 0.428 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln383.morphTo({ mode: "scaled", x1: 0.756, y1: 0.428, x2: 0.759, y2: 0.422 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln384.morphTo({ mode: "scaled", x1: 0.759, y1: 0.422, x2: 0.756, y2: 0.415 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln385.morphTo({ mode: "scaled", x1: 0.756, y1: 0.415, x2: 0.748, y2: 0.415 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln386.morphTo({ mode: "scaled", x1: 0.748, y1: 0.415, x2: 0.744, y2: 0.422 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln387.morphTo({ mode: "scaled", x1: 0.744, y1: 0.422, x2: 0.741, y2: 0.415 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln388.morphTo({ mode: "scaled", x1: 0.741, y1: 0.415, x2: 0.733, y2: 0.415 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln389.morphTo({ mode: "scaled", x1: 0.733, y1: 0.415, x2: 0.73, y2: 0.422 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln390.morphTo({ mode: "scaled", x1: 0.73, y1: 0.422, x2: 0.733, y2: 0.428 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln391.morphTo({ mode: "scaled", x1: 0.733, y1: 0.428, x2: 0.726, y2: 0.428 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln392.morphTo({ mode: "scaled", x1: 0.726, y1: 0.428, x2: 0.722, y2: 0.435 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln393.morphTo({ mode: "scaled", x1: 0.722, y1: 0.435, x2: 0.726, y2: 0.441 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln394.morphTo({ mode: "scaled", x1: 0.726, y1: 0.441, x2: 0.733, y2: 0.441 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln395.morphTo({ mode: "scaled", x1: 0.733, y1: 0.441, x2: 0.73, y2: 0.448 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln396.morphTo({ mode: "scaled", x1: 0.73, y1: 0.448, x2: 0.733, y2: 0.454 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln397.morphTo({ mode: "scaled", x1: 0.733, y1: 0.454, x2: 0.726, y2: 0.454 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln398.morphTo({ mode: "scaled", x1: 0.726, y1: 0.454, x2: 0.722, y2: 0.46 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln399.morphTo({ mode: "scaled", x1: 0.722, y1: 0.46, x2: 0.719, y2: 0.454 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln400.morphTo({ mode: "scaled", x1: 0.719, y1: 0.454, x2: 0.711, y2: 0.454 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln401.morphTo({ mode: "scaled", x1: 0.711, y1: 0.454, x2: 0.707, y2: 0.46 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln402.morphTo({ mode: "scaled", x1: 0.707, y1: 0.46, x2: 0.711, y2: 0.467 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln403.morphTo({ mode: "scaled", x1: 0.711, y1: 0.467, x2: 0.704, y2: 0.467 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln404.morphTo({ mode: "scaled", x1: 0.704, y1: 0.467, x2: 0.7, y2: 0.473 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln405.morphTo({ mode: "scaled", x1: 0.7, y1: 0.473, x2: 0.704, y2: 0.48 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln406.morphTo({ mode: "scaled", x1: 0.704, y1: 0.48, x2: 0.711, y2: 0.48 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln407.morphTo({ mode: "scaled", x1: 0.711, y1: 0.48, x2: 0.707, y2: 0.486 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln408.morphTo({ mode: "scaled", x1: 0.707, y1: 0.486, x2: 0.711, y2: 0.492 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln409.morphTo({ mode: "scaled", x1: 0.711, y1: 0.492, x2: 0.719, y2: 0.492 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln410.morphTo({ mode: "scaled", x1: 0.719, y1: 0.492, x2: 0.722, y2: 0.486 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln411.morphTo({ mode: "scaled", x1: 0.722, y1: 0.486, x2: 0.726, y2: 0.492 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln412.morphTo({ mode: "scaled", x1: 0.726, y1: 0.492, x2: 0.733, y2: 0.492 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln413.morphTo({ mode: "scaled", x1: 0.733, y1: 0.492, x2: 0.73, y2: 0.499 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln414.morphTo({ mode: "scaled", x1: 0.73, y1: 0.499, x2: 0.733, y2: 0.505 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln415.morphTo({ mode: "scaled", x1: 0.733, y1: 0.505, x2: 0.726, y2: 0.505 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln416.morphTo({ mode: "scaled", x1: 0.726, y1: 0.505, x2: 0.722, y2: 0.512 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln417.morphTo({ mode: "scaled", x1: 0.722, y1: 0.512, x2: 0.726, y2: 0.518 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln418.morphTo({ mode: "scaled", x1: 0.726, y1: 0.518, x2: 0.733, y2: 0.518 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln419.morphTo({ mode: "scaled", x1: 0.733, y1: 0.518, x2: 0.73, y2: 0.525 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln420.morphTo({ mode: "scaled", x1: 0.73, y1: 0.525, x2: 0.733, y2: 0.531 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln421.morphTo({ mode: "scaled", x1: 0.733, y1: 0.531, x2: 0.741, y2: 0.531 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln422.morphTo({ mode: "scaled", x1: 0.741, y1: 0.531, x2: 0.744, y2: 0.525 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln423.morphTo({ mode: "scaled", x1: 0.744, y1: 0.525, x2: 0.748, y2: 0.531 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln424.morphTo({ mode: "scaled", x1: 0.748, y1: 0.531, x2: 0.756, y2: 0.531 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln425.morphTo({ mode: "scaled", x1: 0.756, y1: 0.531, x2: 0.759, y2: 0.525 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln426.morphTo({ mode: "scaled", x1: 0.759, y1: 0.525, x2: 0.756, y2: 0.518 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln427.morphTo({ mode: "scaled", x1: 0.756, y1: 0.518, x2: 0.763, y2: 0.518 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln428.morphTo({ mode: "scaled", x1: 0.763, y1: 0.518, x2: 0.767, y2: 0.512 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln429.morphTo({ mode: "scaled", x1: 0.767, y1: 0.512, x2: 0.77, y2: 0.518 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln430.morphTo({ mode: "scaled", x1: 0.77, y1: 0.518, x2: 0.778, y2: 0.518 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln431.morphTo({ mode: "scaled", x1: 0.778, y1: 0.518, x2: 0.774, y2: 0.525 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln432.morphTo({ mode: "scaled", x1: 0.774, y1: 0.525, x2: 0.778, y2: 0.531 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln433.morphTo({ mode: "scaled", x1: 0.778, y1: 0.531, x2: 0.785, y2: 0.531 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln434.morphTo({ mode: "scaled", x1: 0.785, y1: 0.531, x2: 0.789, y2: 0.525 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln435.morphTo({ mode: "scaled", x1: 0.789, y1: 0.525, x2: 0.793, y2: 0.531 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln436.morphTo({ mode: "scaled", x1: 0.793, y1: 0.531, x2: 0.8, y2: 0.531 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln437.morphTo({ mode: "scaled", x1: 0.8, y1: 0.531, x2: 0.796, y2: 0.537 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln438.morphTo({ mode: "scaled", x1: 0.796, y1: 0.537, x2: 0.8, y2: 0.544 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln439.morphTo({ mode: "scaled", x1: 0.8, y1: 0.544, x2: 0.793, y2: 0.544 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln440.morphTo({ mode: "scaled", x1: 0.793, y1: 0.544, x2: 0.789, y2: 0.55 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln441.morphTo({ mode: "scaled", x1: 0.789, y1: 0.55, x2: 0.793, y2: 0.557 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln442.morphTo({ mode: "scaled", x1: 0.793, y1: 0.557, x2: 0.8, y2: 0.557 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln443.morphTo({ mode: "scaled", x1: 0.8, y1: 0.557, x2: 0.796, y2: 0.563 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln444.morphTo({ mode: "scaled", x1: 0.796, y1: 0.563, x2: 0.8, y2: 0.569 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln445.morphTo({ mode: "scaled", x1: 0.8, y1: 0.569, x2: 0.793, y2: 0.569 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln446.morphTo({ mode: "scaled", x1: 0.793, y1: 0.569, x2: 0.789, y2: 0.576 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln447.morphTo({ mode: "scaled", x1: 0.789, y1: 0.576, x2: 0.785, y2: 0.569 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln448.morphTo({ mode: "scaled", x1: 0.785, y1: 0.569, x2: 0.778, y2: 0.569 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln449.morphTo({ mode: "scaled", x1: 0.778, y1: 0.569, x2: 0.774, y2: 0.576 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln450.morphTo({ mode: "scaled", x1: 0.774, y1: 0.576, x2: 0.778, y2: 0.582 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln451.morphTo({ mode: "scaled", x1: 0.778, y1: 0.582, x2: 0.77, y2: 0.582 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln452.morphTo({ mode: "scaled", x1: 0.77, y1: 0.582, x2: 0.767, y2: 0.589 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln453.morphTo({ mode: "scaled", x1: 0.767, y1: 0.589, x2: 0.77, y2: 0.595 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln454.morphTo({ mode: "scaled", x1: 0.77, y1: 0.595, x2: 0.778, y2: 0.595 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln455.morphTo({ mode: "scaled", x1: 0.778, y1: 0.595, x2: 0.774, y2: 0.602 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln456.morphTo({ mode: "scaled", x1: 0.774, y1: 0.602, x2: 0.778, y2: 0.608 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln457.morphTo({ mode: "scaled", x1: 0.778, y1: 0.608, x2: 0.785, y2: 0.608 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln458.morphTo({ mode: "scaled", x1: 0.785, y1: 0.608, x2: 0.789, y2: 0.602 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln459.morphTo({ mode: "scaled", x1: 0.789, y1: 0.602, x2: 0.793, y2: 0.608 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln460.morphTo({ mode: "scaled", x1: 0.793, y1: 0.608, x2: 0.8, y2: 0.608 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln461.morphTo({ mode: "scaled", x1: 0.8, y1: 0.608, x2: 0.796, y2: 0.614 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln462.morphTo({ mode: "scaled", x1: 0.796, y1: 0.614, x2: 0.8, y2: 0.621 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln463.morphTo({ mode: "scaled", x1: 0.8, y1: 0.621, x2: 0.793, y2: 0.621 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln464.morphTo({ mode: "scaled", x1: 0.793, y1: 0.621, x2: 0.789, y2: 0.627 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln465.morphTo({ mode: "scaled", x1: 0.789, y1: 0.627, x2: 0.793, y2: 0.634 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln466.morphTo({ mode: "scaled", x1: 0.793, y1: 0.634, x2: 0.8, y2: 0.634 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln467.morphTo({ mode: "scaled", x1: 0.8, y1: 0.634, x2: 0.796, y2: 0.64 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln468.morphTo({ mode: "scaled", x1: 0.796, y1: 0.64, x2: 0.8, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln469.morphTo({ mode: "scaled", x1: 0.8, y1: 0.646, x2: 0.793, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln470.morphTo({ mode: "scaled", x1: 0.793, y1: 0.646, x2: 0.789, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln471.morphTo({ mode: "scaled", x1: 0.789, y1: 0.653, x2: 0.785, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln472.morphTo({ mode: "scaled", x1: 0.785, y1: 0.646, x2: 0.778, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln473.morphTo({ mode: "scaled", x1: 0.778, y1: 0.646, x2: 0.774, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln474.morphTo({ mode: "scaled", x1: 0.774, y1: 0.653, x2: 0.778, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln475.morphTo({ mode: "scaled", x1: 0.778, y1: 0.659, x2: 0.77, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln476.morphTo({ mode: "scaled", x1: 0.77, y1: 0.659, x2: 0.767, y2: 0.666 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln477.morphTo({ mode: "scaled", x1: 0.767, y1: 0.666, x2: 0.763, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln478.morphTo({ mode: "scaled", x1: 0.763, y1: 0.659, x2: 0.756, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln479.morphTo({ mode: "scaled", x1: 0.756, y1: 0.659, x2: 0.759, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln480.morphTo({ mode: "scaled", x1: 0.759, y1: 0.653, x2: 0.756, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln481.morphTo({ mode: "scaled", x1: 0.756, y1: 0.646, x2: 0.748, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln482.morphTo({ mode: "scaled", x1: 0.748, y1: 0.646, x2: 0.744, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln483.morphTo({ mode: "scaled", x1: 0.744, y1: 0.653, x2: 0.741, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln484.morphTo({ mode: "scaled", x1: 0.741, y1: 0.646, x2: 0.733, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln485.morphTo({ mode: "scaled", x1: 0.733, y1: 0.646, x2: 0.73, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln486.morphTo({ mode: "scaled", x1: 0.73, y1: 0.653, x2: 0.733, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln487.morphTo({ mode: "scaled", x1: 0.733, y1: 0.659, x2: 0.726, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln488.morphTo({ mode: "scaled", x1: 0.726, y1: 0.659, x2: 0.722, y2: 0.666 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln489.morphTo({ mode: "scaled", x1: 0.722, y1: 0.666, x2: 0.726, y2: 0.672 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln490.morphTo({ mode: "scaled", x1: 0.726, y1: 0.672, x2: 0.733, y2: 0.672 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln491.morphTo({ mode: "scaled", x1: 0.733, y1: 0.672, x2: 0.73, y2: 0.678 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln492.morphTo({ mode: "scaled", x1: 0.73, y1: 0.678, x2: 0.733, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln493.morphTo({ mode: "scaled", x1: 0.733, y1: 0.685, x2: 0.726, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln494.morphTo({ mode: "scaled", x1: 0.726, y1: 0.685, x2: 0.722, y2: 0.691 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln495.morphTo({ mode: "scaled", x1: 0.722, y1: 0.691, x2: 0.719, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln496.morphTo({ mode: "scaled", x1: 0.719, y1: 0.685, x2: 0.711, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln497.morphTo({ mode: "scaled", x1: 0.711, y1: 0.685, x2: 0.707, y2: 0.691 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln498.morphTo({ mode: "scaled", x1: 0.707, y1: 0.691, x2: 0.711, y2: 0.698 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln499.morphTo({ mode: "scaled", x1: 0.711, y1: 0.698, x2: 0.704, y2: 0.698 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln500.morphTo({ mode: "scaled", x1: 0.704, y1: 0.698, x2: 0.7, y2: 0.704 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln501.morphTo({ mode: "scaled", x1: 0.7, y1: 0.704, x2: 0.696, y2: 0.698 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln502.morphTo({ mode: "scaled", x1: 0.696, y1: 0.698, x2: 0.689, y2: 0.698 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln503.morphTo({ mode: "scaled", x1: 0.689, y1: 0.698, x2: 0.693, y2: 0.691 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln504.morphTo({ mode: "scaled", x1: 0.693, y1: 0.691, x2: 0.689, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln505.morphTo({ mode: "scaled", x1: 0.689, y1: 0.685, x2: 0.681, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln506.morphTo({ mode: "scaled", x1: 0.681, y1: 0.685, x2: 0.678, y2: 0.691 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln507.morphTo({ mode: "scaled", x1: 0.678, y1: 0.691, x2: 0.674, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln508.morphTo({ mode: "scaled", x1: 0.674, y1: 0.685, x2: 0.667, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln509.morphTo({ mode: "scaled", x1: 0.667, y1: 0.685, x2: 0.67, y2: 0.678 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln510.morphTo({ mode: "scaled", x1: 0.67, y1: 0.678, x2: 0.667, y2: 0.672 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln511.morphTo({ mode: "scaled", x1: 0.667, y1: 0.672, x2: 0.674, y2: 0.672 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln512.morphTo({ mode: "scaled", x1: 0.674, y1: 0.672, x2: 0.678, y2: 0.666 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln513.morphTo({ mode: "scaled", x1: 0.678, y1: 0.666, x2: 0.674, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln514.morphTo({ mode: "scaled", x1: 0.674, y1: 0.659, x2: 0.667, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln515.morphTo({ mode: "scaled", x1: 0.667, y1: 0.659, x2: 0.67, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln516.morphTo({ mode: "scaled", x1: 0.67, y1: 0.653, x2: 0.667, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln517.morphTo({ mode: "scaled", x1: 0.667, y1: 0.646, x2: 0.659, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln518.morphTo({ mode: "scaled", x1: 0.659, y1: 0.646, x2: 0.656, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln519.morphTo({ mode: "scaled", x1: 0.656, y1: 0.653, x2: 0.652, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln520.morphTo({ mode: "scaled", x1: 0.652, y1: 0.646, x2: 0.644, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln521.morphTo({ mode: "scaled", x1: 0.644, y1: 0.646, x2: 0.641, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln522.morphTo({ mode: "scaled", x1: 0.641, y1: 0.653, x2: 0.644, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln523.morphTo({ mode: "scaled", x1: 0.644, y1: 0.659, x2: 0.637, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln524.morphTo({ mode: "scaled", x1: 0.637, y1: 0.659, x2: 0.633, y2: 0.666 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln525.morphTo({ mode: "scaled", x1: 0.633, y1: 0.666, x2: 0.63, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln526.morphTo({ mode: "scaled", x1: 0.63, y1: 0.659, x2: 0.622, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln527.morphTo({ mode: "scaled", x1: 0.622, y1: 0.659, x2: 0.626, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln528.morphTo({ mode: "scaled", x1: 0.626, y1: 0.653, x2: 0.622, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln529.morphTo({ mode: "scaled", x1: 0.622, y1: 0.646, x2: 0.615, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln530.morphTo({ mode: "scaled", x1: 0.615, y1: 0.646, x2: 0.611, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln531.morphTo({ mode: "scaled", x1: 0.611, y1: 0.653, x2: 0.607, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln532.morphTo({ mode: "scaled", x1: 0.607, y1: 0.646, x2: 0.6, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln533.morphTo({ mode: "scaled", x1: 0.6, y1: 0.646, x2: 0.596, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln534.morphTo({ mode: "scaled", x1: 0.596, y1: 0.653, x2: 0.6, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln535.morphTo({ mode: "scaled", x1: 0.6, y1: 0.659, x2: 0.593, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln536.morphTo({ mode: "scaled", x1: 0.593, y1: 0.659, x2: 0.589, y2: 0.666 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln537.morphTo({ mode: "scaled", x1: 0.589, y1: 0.666, x2: 0.593, y2: 0.672 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln538.morphTo({ mode: "scaled", x1: 0.593, y1: 0.672, x2: 0.6, y2: 0.672 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln539.morphTo({ mode: "scaled", x1: 0.6, y1: 0.672, x2: 0.596, y2: 0.678 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln540.morphTo({ mode: "scaled", x1: 0.596, y1: 0.678, x2: 0.6, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln541.morphTo({ mode: "scaled", x1: 0.6, y1: 0.685, x2: 0.593, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln542.morphTo({ mode: "scaled", x1: 0.593, y1: 0.685, x2: 0.589, y2: 0.691 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln543.morphTo({ mode: "scaled", x1: 0.589, y1: 0.691, x2: 0.585, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln544.morphTo({ mode: "scaled", x1: 0.585, y1: 0.685, x2: 0.578, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln545.morphTo({ mode: "scaled", x1: 0.578, y1: 0.685, x2: 0.574, y2: 0.691 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln546.morphTo({ mode: "scaled", x1: 0.574, y1: 0.691, x2: 0.578, y2: 0.698 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln547.morphTo({ mode: "scaled", x1: 0.578, y1: 0.698, x2: 0.57, y2: 0.698 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln548.morphTo({ mode: "scaled", x1: 0.57, y1: 0.698, x2: 0.567, y2: 0.704 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln549.morphTo({ mode: "scaled", x1: 0.567, y1: 0.704, x2: 0.57, y2: 0.711 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln550.morphTo({ mode: "scaled", x1: 0.57, y1: 0.711, x2: 0.578, y2: 0.711 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln551.morphTo({ mode: "scaled", x1: 0.578, y1: 0.711, x2: 0.574, y2: 0.717 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln552.morphTo({ mode: "scaled", x1: 0.574, y1: 0.717, x2: 0.578, y2: 0.723 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln553.morphTo({ mode: "scaled", x1: 0.578, y1: 0.723, x2: 0.585, y2: 0.723 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln554.morphTo({ mode: "scaled", x1: 0.585, y1: 0.723, x2: 0.589, y2: 0.717 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln555.morphTo({ mode: "scaled", x1: 0.589, y1: 0.717, x2: 0.593, y2: 0.723 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln556.morphTo({ mode: "scaled", x1: 0.593, y1: 0.723, x2: 0.6, y2: 0.723 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln557.morphTo({ mode: "scaled", x1: 0.6, y1: 0.723, x2: 0.596, y2: 0.73 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln558.morphTo({ mode: "scaled", x1: 0.596, y1: 0.73, x2: 0.6, y2: 0.736 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln559.morphTo({ mode: "scaled", x1: 0.6, y1: 0.736, x2: 0.593, y2: 0.736 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln560.morphTo({ mode: "scaled", x1: 0.593, y1: 0.736, x2: 0.589, y2: 0.743 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln561.morphTo({ mode: "scaled", x1: 0.589, y1: 0.743, x2: 0.593, y2: 0.749 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln562.morphTo({ mode: "scaled", x1: 0.593, y1: 0.749, x2: 0.6, y2: 0.749 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln563.morphTo({ mode: "scaled", x1: 0.6, y1: 0.749, x2: 0.596, y2: 0.755 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln564.morphTo({ mode: "scaled", x1: 0.596, y1: 0.755, x2: 0.6, y2: 0.762 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln565.morphTo({ mode: "scaled", x1: 0.6, y1: 0.762, x2: 0.593, y2: 0.762 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln566.morphTo({ mode: "scaled", x1: 0.593, y1: 0.762, x2: 0.589, y2: 0.768 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln567.morphTo({ mode: "scaled", x1: 0.589, y1: 0.768, x2: 0.585, y2: 0.762 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln568.morphTo({ mode: "scaled", x1: 0.585, y1: 0.762, x2: 0.578, y2: 0.762 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln569.morphTo({ mode: "scaled", x1: 0.578, y1: 0.762, x2: 0.574, y2: 0.768 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln570.morphTo({ mode: "scaled", x1: 0.574, y1: 0.768, x2: 0.578, y2: 0.775 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln571.morphTo({ mode: "scaled", x1: 0.578, y1: 0.775, x2: 0.57, y2: 0.775 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln572.morphTo({ mode: "scaled", x1: 0.57, y1: 0.775, x2: 0.567, y2: 0.781 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln573.morphTo({ mode: "scaled", x1: 0.567, y1: 0.781, x2: 0.563, y2: 0.775 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln574.morphTo({ mode: "scaled", x1: 0.563, y1: 0.775, x2: 0.556, y2: 0.775 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln575.morphTo({ mode: "scaled", x1: 0.556, y1: 0.775, x2: 0.559, y2: 0.768 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln576.morphTo({ mode: "scaled", x1: 0.559, y1: 0.768, x2: 0.556, y2: 0.762 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln577.morphTo({ mode: "scaled", x1: 0.556, y1: 0.762, x2: 0.548, y2: 0.762 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln578.morphTo({ mode: "scaled", x1: 0.548, y1: 0.762, x2: 0.544, y2: 0.768 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln579.morphTo({ mode: "scaled", x1: 0.544, y1: 0.768, x2: 0.541, y2: 0.762 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln580.morphTo({ mode: "scaled", x1: 0.541, y1: 0.762, x2: 0.533, y2: 0.762 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln581.morphTo({ mode: "scaled", x1: 0.533, y1: 0.762, x2: 0.53, y2: 0.768 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln582.morphTo({ mode: "scaled", x1: 0.53, y1: 0.768, x2: 0.533, y2: 0.775 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln583.morphTo({ mode: "scaled", x1: 0.533, y1: 0.775, x2: 0.526, y2: 0.775 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln584.morphTo({ mode: "scaled", x1: 0.526, y1: 0.775, x2: 0.522, y2: 0.781 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln585.morphTo({ mode: "scaled", x1: 0.522, y1: 0.781, x2: 0.526, y2: 0.788 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln586.morphTo({ mode: "scaled", x1: 0.526, y1: 0.788, x2: 0.533, y2: 0.788 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln587.morphTo({ mode: "scaled", x1: 0.533, y1: 0.788, x2: 0.53, y2: 0.794 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln588.morphTo({ mode: "scaled", x1: 0.53, y1: 0.794, x2: 0.533, y2: 0.8 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln589.morphTo({ mode: "scaled", x1: 0.533, y1: 0.8, x2: 0.526, y2: 0.8 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln590.morphTo({ mode: "scaled", x1: 0.526, y1: 0.8, x2: 0.522, y2: 0.807 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln591.morphTo({ mode: "scaled", x1: 0.522, y1: 0.807, x2: 0.519, y2: 0.8 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln592.morphTo({ mode: "scaled", x1: 0.519, y1: 0.8, x2: 0.511, y2: 0.8 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln593.morphTo({ mode: "scaled", x1: 0.511, y1: 0.8, x2: 0.507, y2: 0.807 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln594.morphTo({ mode: "scaled", x1: 0.507, y1: 0.807, x2: 0.511, y2: 0.813 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln595.morphTo({ mode: "scaled", x1: 0.511, y1: 0.813, x2: 0.504, y2: 0.813 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln596.morphTo({ mode: "scaled", x1: 0.504, y1: 0.813, x2: 0.5, y2: 0.82 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln597.morphTo({ mode: "scaled", x1: 0.5, y1: 0.82, x2: 0.496, y2: 0.813 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln598.morphTo({ mode: "scaled", x1: 0.496, y1: 0.813, x2: 0.489, y2: 0.813 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln599.morphTo({ mode: "scaled", x1: 0.489, y1: 0.813, x2: 0.493, y2: 0.807 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln600.morphTo({ mode: "scaled", x1: 0.493, y1: 0.807, x2: 0.489, y2: 0.8 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln601.morphTo({ mode: "scaled", x1: 0.489, y1: 0.8, x2: 0.481, y2: 0.8 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln602.morphTo({ mode: "scaled", x1: 0.481, y1: 0.8, x2: 0.478, y2: 0.807 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln603.morphTo({ mode: "scaled", x1: 0.478, y1: 0.807, x2: 0.474, y2: 0.8 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln604.morphTo({ mode: "scaled", x1: 0.474, y1: 0.8, x2: 0.467, y2: 0.8 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln605.morphTo({ mode: "scaled", x1: 0.467, y1: 0.8, x2: 0.47, y2: 0.794 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln606.morphTo({ mode: "scaled", x1: 0.47, y1: 0.794, x2: 0.467, y2: 0.788 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln607.morphTo({ mode: "scaled", x1: 0.467, y1: 0.788, x2: 0.474, y2: 0.788 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln608.morphTo({ mode: "scaled", x1: 0.474, y1: 0.788, x2: 0.478, y2: 0.781 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln609.morphTo({ mode: "scaled", x1: 0.478, y1: 0.781, x2: 0.474, y2: 0.775 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln610.morphTo({ mode: "scaled", x1: 0.474, y1: 0.775, x2: 0.467, y2: 0.775 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln611.morphTo({ mode: "scaled", x1: 0.467, y1: 0.775, x2: 0.47, y2: 0.768 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln612.morphTo({ mode: "scaled", x1: 0.47, y1: 0.768, x2: 0.467, y2: 0.762 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln613.morphTo({ mode: "scaled", x1: 0.467, y1: 0.762, x2: 0.459, y2: 0.762 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln614.morphTo({ mode: "scaled", x1: 0.459, y1: 0.762, x2: 0.456, y2: 0.768 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln615.morphTo({ mode: "scaled", x1: 0.456, y1: 0.768, x2: 0.452, y2: 0.762 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln616.morphTo({ mode: "scaled", x1: 0.452, y1: 0.762, x2: 0.444, y2: 0.762 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln617.morphTo({ mode: "scaled", x1: 0.444, y1: 0.762, x2: 0.441, y2: 0.768 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln618.morphTo({ mode: "scaled", x1: 0.441, y1: 0.768, x2: 0.444, y2: 0.775 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln619.morphTo({ mode: "scaled", x1: 0.444, y1: 0.775, x2: 0.437, y2: 0.775 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln620.morphTo({ mode: "scaled", x1: 0.437, y1: 0.775, x2: 0.433, y2: 0.781 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln621.morphTo({ mode: "scaled", x1: 0.433, y1: 0.781, x2: 0.43, y2: 0.775 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln622.morphTo({ mode: "scaled", x1: 0.43, y1: 0.775, x2: 0.422, y2: 0.775 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln623.morphTo({ mode: "scaled", x1: 0.422, y1: 0.775, x2: 0.426, y2: 0.768 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln624.morphTo({ mode: "scaled", x1: 0.426, y1: 0.768, x2: 0.422, y2: 0.762 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln625.morphTo({ mode: "scaled", x1: 0.422, y1: 0.762, x2: 0.415, y2: 0.762 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln626.morphTo({ mode: "scaled", x1: 0.415, y1: 0.762, x2: 0.411, y2: 0.768 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln627.morphTo({ mode: "scaled", x1: 0.411, y1: 0.768, x2: 0.407, y2: 0.762 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln628.morphTo({ mode: "scaled", x1: 0.407, y1: 0.762, x2: 0.4, y2: 0.762 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln629.morphTo({ mode: "scaled", x1: 0.4, y1: 0.762, x2: 0.404, y2: 0.755 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln630.morphTo({ mode: "scaled", x1: 0.404, y1: 0.755, x2: 0.4, y2: 0.749 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln631.morphTo({ mode: "scaled", x1: 0.4, y1: 0.749, x2: 0.407, y2: 0.749 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln632.morphTo({ mode: "scaled", x1: 0.407, y1: 0.749, x2: 0.411, y2: 0.743 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln633.morphTo({ mode: "scaled", x1: 0.411, y1: 0.743, x2: 0.407, y2: 0.736 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln634.morphTo({ mode: "scaled", x1: 0.407, y1: 0.736, x2: 0.4, y2: 0.736 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln635.morphTo({ mode: "scaled", x1: 0.4, y1: 0.736, x2: 0.404, y2: 0.73 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln636.morphTo({ mode: "scaled", x1: 0.404, y1: 0.73, x2: 0.4, y2: 0.723 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln637.morphTo({ mode: "scaled", x1: 0.4, y1: 0.723, x2: 0.407, y2: 0.723 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln638.morphTo({ mode: "scaled", x1: 0.407, y1: 0.723, x2: 0.411, y2: 0.717 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln639.morphTo({ mode: "scaled", x1: 0.411, y1: 0.717, x2: 0.415, y2: 0.723 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln640.morphTo({ mode: "scaled", x1: 0.415, y1: 0.723, x2: 0.422, y2: 0.723 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln641.morphTo({ mode: "scaled", x1: 0.422, y1: 0.723, x2: 0.426, y2: 0.717 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln642.morphTo({ mode: "scaled", x1: 0.426, y1: 0.717, x2: 0.422, y2: 0.711 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln643.morphTo({ mode: "scaled", x1: 0.422, y1: 0.711, x2: 0.43, y2: 0.711 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln644.morphTo({ mode: "scaled", x1: 0.43, y1: 0.711, x2: 0.433, y2: 0.704 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln645.morphTo({ mode: "scaled", x1: 0.433, y1: 0.704, x2: 0.43, y2: 0.698 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln646.morphTo({ mode: "scaled", x1: 0.43, y1: 0.698, x2: 0.422, y2: 0.698 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln647.morphTo({ mode: "scaled", x1: 0.422, y1: 0.698, x2: 0.426, y2: 0.691 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln648.morphTo({ mode: "scaled", x1: 0.426, y1: 0.691, x2: 0.422, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln649.morphTo({ mode: "scaled", x1: 0.422, y1: 0.685, x2: 0.415, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln650.morphTo({ mode: "scaled", x1: 0.415, y1: 0.685, x2: 0.411, y2: 0.691 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln651.morphTo({ mode: "scaled", x1: 0.411, y1: 0.691, x2: 0.407, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln652.morphTo({ mode: "scaled", x1: 0.407, y1: 0.685, x2: 0.4, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln653.morphTo({ mode: "scaled", x1: 0.4, y1: 0.685, x2: 0.404, y2: 0.678 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln654.morphTo({ mode: "scaled", x1: 0.404, y1: 0.678, x2: 0.4, y2: 0.672 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln655.morphTo({ mode: "scaled", x1: 0.4, y1: 0.672, x2: 0.407, y2: 0.672 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln656.morphTo({ mode: "scaled", x1: 0.407, y1: 0.672, x2: 0.411, y2: 0.666 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln657.morphTo({ mode: "scaled", x1: 0.411, y1: 0.666, x2: 0.407, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln658.morphTo({ mode: "scaled", x1: 0.407, y1: 0.659, x2: 0.4, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln659.morphTo({ mode: "scaled", x1: 0.4, y1: 0.659, x2: 0.404, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln660.morphTo({ mode: "scaled", x1: 0.404, y1: 0.653, x2: 0.4, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln661.morphTo({ mode: "scaled", x1: 0.4, y1: 0.646, x2: 0.393, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln662.morphTo({ mode: "scaled", x1: 0.393, y1: 0.646, x2: 0.389, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln663.morphTo({ mode: "scaled", x1: 0.389, y1: 0.653, x2: 0.385, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln664.morphTo({ mode: "scaled", x1: 0.385, y1: 0.646, x2: 0.378, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln665.morphTo({ mode: "scaled", x1: 0.378, y1: 0.646, x2: 0.374, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln666.morphTo({ mode: "scaled", x1: 0.374, y1: 0.653, x2: 0.378, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln667.morphTo({ mode: "scaled", x1: 0.378, y1: 0.659, x2: 0.37, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln668.morphTo({ mode: "scaled", x1: 0.37, y1: 0.659, x2: 0.367, y2: 0.666 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln669.morphTo({ mode: "scaled", x1: 0.367, y1: 0.666, x2: 0.363, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln670.morphTo({ mode: "scaled", x1: 0.363, y1: 0.659, x2: 0.356, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln671.morphTo({ mode: "scaled", x1: 0.356, y1: 0.659, x2: 0.359, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln672.morphTo({ mode: "scaled", x1: 0.359, y1: 0.653, x2: 0.356, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln673.morphTo({ mode: "scaled", x1: 0.356, y1: 0.646, x2: 0.348, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln674.morphTo({ mode: "scaled", x1: 0.348, y1: 0.646, x2: 0.344, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln675.morphTo({ mode: "scaled", x1: 0.344, y1: 0.653, x2: 0.341, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln676.morphTo({ mode: "scaled", x1: 0.341, y1: 0.646, x2: 0.333, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln677.morphTo({ mode: "scaled", x1: 0.333, y1: 0.646, x2: 0.33, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln678.morphTo({ mode: "scaled", x1: 0.33, y1: 0.653, x2: 0.333, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln679.morphTo({ mode: "scaled", x1: 0.333, y1: 0.659, x2: 0.326, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln680.morphTo({ mode: "scaled", x1: 0.326, y1: 0.659, x2: 0.322, y2: 0.666 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln681.morphTo({ mode: "scaled", x1: 0.322, y1: 0.666, x2: 0.326, y2: 0.672 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln682.morphTo({ mode: "scaled", x1: 0.326, y1: 0.672, x2: 0.333, y2: 0.672 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln683.morphTo({ mode: "scaled", x1: 0.333, y1: 0.672, x2: 0.33, y2: 0.678 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln684.morphTo({ mode: "scaled", x1: 0.33, y1: 0.678, x2: 0.333, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln685.morphTo({ mode: "scaled", x1: 0.333, y1: 0.685, x2: 0.326, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln686.morphTo({ mode: "scaled", x1: 0.326, y1: 0.685, x2: 0.322, y2: 0.691 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln687.morphTo({ mode: "scaled", x1: 0.322, y1: 0.691, x2: 0.319, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln688.morphTo({ mode: "scaled", x1: 0.319, y1: 0.685, x2: 0.311, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln689.morphTo({ mode: "scaled", x1: 0.311, y1: 0.685, x2: 0.307, y2: 0.691 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln690.morphTo({ mode: "scaled", x1: 0.307, y1: 0.691, x2: 0.311, y2: 0.698 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln691.morphTo({ mode: "scaled", x1: 0.311, y1: 0.698, x2: 0.304, y2: 0.698 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln692.morphTo({ mode: "scaled", x1: 0.304, y1: 0.698, x2: 0.3, y2: 0.704 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln693.morphTo({ mode: "scaled", x1: 0.3, y1: 0.704, x2: 0.296, y2: 0.698 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln694.morphTo({ mode: "scaled", x1: 0.296, y1: 0.698, x2: 0.289, y2: 0.698 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln695.morphTo({ mode: "scaled", x1: 0.289, y1: 0.698, x2: 0.293, y2: 0.691 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln696.morphTo({ mode: "scaled", x1: 0.293, y1: 0.691, x2: 0.289, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln697.morphTo({ mode: "scaled", x1: 0.289, y1: 0.685, x2: 0.281, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln698.morphTo({ mode: "scaled", x1: 0.281, y1: 0.685, x2: 0.278, y2: 0.691 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln699.morphTo({ mode: "scaled", x1: 0.278, y1: 0.691, x2: 0.274, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln700.morphTo({ mode: "scaled", x1: 0.274, y1: 0.685, x2: 0.267, y2: 0.685 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln701.morphTo({ mode: "scaled", x1: 0.267, y1: 0.685, x2: 0.27, y2: 0.678 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln702.morphTo({ mode: "scaled", x1: 0.27, y1: 0.678, x2: 0.267, y2: 0.672 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln703.morphTo({ mode: "scaled", x1: 0.267, y1: 0.672, x2: 0.274, y2: 0.672 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln704.morphTo({ mode: "scaled", x1: 0.274, y1: 0.672, x2: 0.278, y2: 0.666 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln705.morphTo({ mode: "scaled", x1: 0.278, y1: 0.666, x2: 0.274, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln706.morphTo({ mode: "scaled", x1: 0.274, y1: 0.659, x2: 0.267, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln707.morphTo({ mode: "scaled", x1: 0.267, y1: 0.659, x2: 0.27, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln708.morphTo({ mode: "scaled", x1: 0.27, y1: 0.653, x2: 0.267, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln709.morphTo({ mode: "scaled", x1: 0.267, y1: 0.646, x2: 0.259, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln710.morphTo({ mode: "scaled", x1: 0.259, y1: 0.646, x2: 0.256, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln711.morphTo({ mode: "scaled", x1: 0.256, y1: 0.653, x2: 0.252, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln712.morphTo({ mode: "scaled", x1: 0.252, y1: 0.646, x2: 0.244, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln713.morphTo({ mode: "scaled", x1: 0.244, y1: 0.646, x2: 0.241, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln714.morphTo({ mode: "scaled", x1: 0.241, y1: 0.653, x2: 0.244, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln715.morphTo({ mode: "scaled", x1: 0.244, y1: 0.659, x2: 0.237, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln716.morphTo({ mode: "scaled", x1: 0.237, y1: 0.659, x2: 0.233, y2: 0.666 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln717.morphTo({ mode: "scaled", x1: 0.233, y1: 0.666, x2: 0.23, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln718.morphTo({ mode: "scaled", x1: 0.23, y1: 0.659, x2: 0.222, y2: 0.659 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln719.morphTo({ mode: "scaled", x1: 0.222, y1: 0.659, x2: 0.226, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln720.morphTo({ mode: "scaled", x1: 0.226, y1: 0.653, x2: 0.222, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln721.morphTo({ mode: "scaled", x1: 0.222, y1: 0.646, x2: 0.215, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln722.morphTo({ mode: "scaled", x1: 0.215, y1: 0.646, x2: 0.211, y2: 0.653 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln723.morphTo({ mode: "scaled", x1: 0.211, y1: 0.653, x2: 0.207, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln724.morphTo({ mode: "scaled", x1: 0.207, y1: 0.646, x2: 0.2, y2: 0.646 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln725.morphTo({ mode: "scaled", x1: 0.2, y1: 0.646, x2: 0.204, y2: 0.64 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln726.morphTo({ mode: "scaled", x1: 0.204, y1: 0.64, x2: 0.2, y2: 0.634 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln727.morphTo({ mode: "scaled", x1: 0.2, y1: 0.634, x2: 0.207, y2: 0.634 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln728.morphTo({ mode: "scaled", x1: 0.207, y1: 0.634, x2: 0.211, y2: 0.627 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln729.morphTo({ mode: "scaled", x1: 0.211, y1: 0.627, x2: 0.207, y2: 0.621 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln730.morphTo({ mode: "scaled", x1: 0.207, y1: 0.621, x2: 0.2, y2: 0.621 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln731.morphTo({ mode: "scaled", x1: 0.2, y1: 0.621, x2: 0.204, y2: 0.614 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln732.morphTo({ mode: "scaled", x1: 0.204, y1: 0.614, x2: 0.2, y2: 0.608 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln733.morphTo({ mode: "scaled", x1: 0.2, y1: 0.608, x2: 0.207, y2: 0.608 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln734.morphTo({ mode: "scaled", x1: 0.207, y1: 0.608, x2: 0.211, y2: 0.602 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln735.morphTo({ mode: "scaled", x1: 0.211, y1: 0.602, x2: 0.215, y2: 0.608 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln736.morphTo({ mode: "scaled", x1: 0.215, y1: 0.608, x2: 0.222, y2: 0.608 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln737.morphTo({ mode: "scaled", x1: 0.222, y1: 0.608, x2: 0.226, y2: 0.602 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln738.morphTo({ mode: "scaled", x1: 0.226, y1: 0.602, x2: 0.222, y2: 0.595 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln739.morphTo({ mode: "scaled", x1: 0.222, y1: 0.595, x2: 0.23, y2: 0.595 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln740.morphTo({ mode: "scaled", x1: 0.23, y1: 0.595, x2: 0.233, y2: 0.589 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln741.morphTo({ mode: "scaled", x1: 0.233, y1: 0.589, x2: 0.23, y2: 0.582 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln742.morphTo({ mode: "scaled", x1: 0.23, y1: 0.582, x2: 0.222, y2: 0.582 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln743.morphTo({ mode: "scaled", x1: 0.222, y1: 0.582, x2: 0.226, y2: 0.576 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln744.morphTo({ mode: "scaled", x1: 0.226, y1: 0.576, x2: 0.222, y2: 0.569 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln745.morphTo({ mode: "scaled", x1: 0.222, y1: 0.569, x2: 0.215, y2: 0.569 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln746.morphTo({ mode: "scaled", x1: 0.215, y1: 0.569, x2: 0.211, y2: 0.576 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln747.morphTo({ mode: "scaled", x1: 0.211, y1: 0.576, x2: 0.207, y2: 0.569 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln748.morphTo({ mode: "scaled", x1: 0.207, y1: 0.569, x2: 0.2, y2: 0.569 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln749.morphTo({ mode: "scaled", x1: 0.2, y1: 0.569, x2: 0.204, y2: 0.563 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln750.morphTo({ mode: "scaled", x1: 0.204, y1: 0.563, x2: 0.2, y2: 0.557 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln751.morphTo({ mode: "scaled", x1: 0.2, y1: 0.557, x2: 0.207, y2: 0.557 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln752.morphTo({ mode: "scaled", x1: 0.207, y1: 0.557, x2: 0.211, y2: 0.55 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln753.morphTo({ mode: "scaled", x1: 0.211, y1: 0.55, x2: 0.207, y2: 0.544 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln754.morphTo({ mode: "scaled", x1: 0.207, y1: 0.544, x2: 0.2, y2: 0.544 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln755.morphTo({ mode: "scaled", x1: 0.2, y1: 0.544, x2: 0.204, y2: 0.537 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln756.morphTo({ mode: "scaled", x1: 0.204, y1: 0.537, x2: 0.2, y2: 0.531 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln757.morphTo({ mode: "scaled", x1: 0.2, y1: 0.531, x2: 0.207, y2: 0.531 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln758.morphTo({ mode: "scaled", x1: 0.207, y1: 0.531, x2: 0.211, y2: 0.525 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln759.morphTo({ mode: "scaled", x1: 0.211, y1: 0.525, x2: 0.215, y2: 0.531 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln760.morphTo({ mode: "scaled", x1: 0.215, y1: 0.531, x2: 0.222, y2: 0.531 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln761.morphTo({ mode: "scaled", x1: 0.222, y1: 0.531, x2: 0.226, y2: 0.525 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln762.morphTo({ mode: "scaled", x1: 0.226, y1: 0.525, x2: 0.222, y2: 0.518 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln763.morphTo({ mode: "scaled", x1: 0.222, y1: 0.518, x2: 0.23, y2: 0.518 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln764.morphTo({ mode: "scaled", x1: 0.23, y1: 0.518, x2: 0.233, y2: 0.512 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln765.morphTo({ mode: "scaled", x1: 0.233, y1: 0.512, x2: 0.237, y2: 0.518 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln766.morphTo({ mode: "scaled", x1: 0.237, y1: 0.518, x2: 0.244, y2: 0.518 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln767.morphTo({ mode: "scaled", x1: 0.244, y1: 0.518, x2: 0.241, y2: 0.525 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln768.morphTo({ mode: "scaled", x1: 0.241, y1: 0.525, x2: 0.244, y2: 0.531 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln769.morphTo({ mode: "scaled", x1: 0.244, y1: 0.531, x2: 0.252, y2: 0.531 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln770.morphTo({ mode: "scaled", x1: 0.252, y1: 0.531, x2: 0.256, y2: 0.525 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln771.morphTo({ mode: "scaled", x1: 0.256, y1: 0.525, x2: 0.259, y2: 0.531 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln772.morphTo({ mode: "scaled", x1: 0.259, y1: 0.531, x2: 0.267, y2: 0.531 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln773.morphTo({ mode: "scaled", x1: 0.267, y1: 0.531, x2: 0.27, y2: 0.525 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln774.morphTo({ mode: "scaled", x1: 0.27, y1: 0.525, x2: 0.267, y2: 0.518 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln775.morphTo({ mode: "scaled", x1: 0.267, y1: 0.518, x2: 0.274, y2: 0.518 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln776.morphTo({ mode: "scaled", x1: 0.274, y1: 0.518, x2: 0.278, y2: 0.512 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln777.morphTo({ mode: "scaled", x1: 0.278, y1: 0.512, x2: 0.274, y2: 0.505 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln778.morphTo({ mode: "scaled", x1: 0.274, y1: 0.505, x2: 0.267, y2: 0.505 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln779.morphTo({ mode: "scaled", x1: 0.267, y1: 0.505, x2: 0.27, y2: 0.499 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln780.morphTo({ mode: "scaled", x1: 0.27, y1: 0.499, x2: 0.267, y2: 0.492 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln781.morphTo({ mode: "scaled", x1: 0.267, y1: 0.492, x2: 0.274, y2: 0.492 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln782.morphTo({ mode: "scaled", x1: 0.274, y1: 0.492, x2: 0.278, y2: 0.486 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln783.morphTo({ mode: "scaled", x1: 0.278, y1: 0.486, x2: 0.281, y2: 0.492 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln784.morphTo({ mode: "scaled", x1: 0.281, y1: 0.492, x2: 0.289, y2: 0.492 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln785.morphTo({ mode: "scaled", x1: 0.289, y1: 0.492, x2: 0.293, y2: 0.486 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln786.morphTo({ mode: "scaled", x1: 0.293, y1: 0.486, x2: 0.289, y2: 0.48 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln787.morphTo({ mode: "scaled", x1: 0.289, y1: 0.48, x2: 0.296, y2: 0.48 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln788.morphTo({ mode: "scaled", x1: 0.296, y1: 0.48, x2: 0.3, y2: 0.473 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln789.morphTo({ mode: "scaled", x1: 0.3, y1: 0.473, x2: 0.296, y2: 0.467 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln790.morphTo({ mode: "scaled", x1: 0.296, y1: 0.467, x2: 0.289, y2: 0.467 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln791.morphTo({ mode: "scaled", x1: 0.289, y1: 0.467, x2: 0.293, y2: 0.46 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln792.morphTo({ mode: "scaled", x1: 0.293, y1: 0.46, x2: 0.289, y2: 0.454 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln793.morphTo({ mode: "scaled", x1: 0.289, y1: 0.454, x2: 0.281, y2: 0.454 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln794.morphTo({ mode: "scaled", x1: 0.281, y1: 0.454, x2: 0.278, y2: 0.46 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln795.morphTo({ mode: "scaled", x1: 0.278, y1: 0.46, x2: 0.274, y2: 0.454 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln796.morphTo({ mode: "scaled", x1: 0.274, y1: 0.454, x2: 0.267, y2: 0.454 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln797.morphTo({ mode: "scaled", x1: 0.267, y1: 0.454, x2: 0.27, y2: 0.448 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln798.morphTo({ mode: "scaled", x1: 0.27, y1: 0.448, x2: 0.267, y2: 0.441 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln799.morphTo({ mode: "scaled", x1: 0.267, y1: 0.441, x2: 0.274, y2: 0.441 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln800.morphTo({ mode: "scaled", x1: 0.274, y1: 0.441, x2: 0.278, y2: 0.435 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln801.morphTo({ mode: "scaled", x1: 0.278, y1: 0.435, x2: 0.274, y2: 0.428 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln802.morphTo({ mode: "scaled", x1: 0.274, y1: 0.428, x2: 0.267, y2: 0.428 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln803.morphTo({ mode: "scaled", x1: 0.267, y1: 0.428, x2: 0.27, y2: 0.422 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln804.morphTo({ mode: "scaled", x1: 0.27, y1: 0.422, x2: 0.267, y2: 0.415 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln805.morphTo({ mode: "scaled", x1: 0.267, y1: 0.415, x2: 0.259, y2: 0.415 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln806.morphTo({ mode: "scaled", x1: 0.259, y1: 0.415, x2: 0.256, y2: 0.422 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln807.morphTo({ mode: "scaled", x1: 0.256, y1: 0.422, x2: 0.252, y2: 0.415 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln808.morphTo({ mode: "scaled", x1: 0.252, y1: 0.415, x2: 0.244, y2: 0.415 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln809.morphTo({ mode: "scaled", x1: 0.244, y1: 0.415, x2: 0.241, y2: 0.422 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln810.morphTo({ mode: "scaled", x1: 0.241, y1: 0.422, x2: 0.244, y2: 0.428 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln811.morphTo({ mode: "scaled", x1: 0.244, y1: 0.428, x2: 0.237, y2: 0.428 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln812.morphTo({ mode: "scaled", x1: 0.237, y1: 0.428, x2: 0.233, y2: 0.435 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln813.morphTo({ mode: "scaled", x1: 0.233, y1: 0.435, x2: 0.23, y2: 0.428 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln814.morphTo({ mode: "scaled", x1: 0.23, y1: 0.428, x2: 0.222, y2: 0.428 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln815.morphTo({ mode: "scaled", x1: 0.222, y1: 0.428, x2: 0.226, y2: 0.422 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln816.morphTo({ mode: "scaled", x1: 0.226, y1: 0.422, x2: 0.222, y2: 0.415 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln817.morphTo({ mode: "scaled", x1: 0.222, y1: 0.415, x2: 0.215, y2: 0.415 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln818.morphTo({ mode: "scaled", x1: 0.215, y1: 0.415, x2: 0.211, y2: 0.422 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln819.morphTo({ mode: "scaled", x1: 0.211, y1: 0.422, x2: 0.207, y2: 0.415 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln820.morphTo({ mode: "scaled", x1: 0.207, y1: 0.415, x2: 0.2, y2: 0.415 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln821.morphTo({ mode: "scaled", x1: 0.2, y1: 0.415, x2: 0.204, y2: 0.409 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln822.morphTo({ mode: "scaled", x1: 0.204, y1: 0.409, x2: 0.2, y2: 0.403 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln823.morphTo({ mode: "scaled", x1: 0.2, y1: 0.403, x2: 0.207, y2: 0.403 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln824.morphTo({ mode: "scaled", x1: 0.207, y1: 0.403, x2: 0.211, y2: 0.396 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln825.morphTo({ mode: "scaled", x1: 0.211, y1: 0.396, x2: 0.207, y2: 0.39 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln826.morphTo({ mode: "scaled", x1: 0.207, y1: 0.39, x2: 0.2, y2: 0.39 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln827.morphTo({ mode: "scaled", x1: 0.2, y1: 0.39, x2: 0.204, y2: 0.383 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln828.morphTo({ mode: "scaled", x1: 0.204, y1: 0.383, x2: 0.2, y2: 0.377 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln829.morphTo({ mode: "scaled", x1: 0.2, y1: 0.377, x2: 0.207, y2: 0.377 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln830.morphTo({ mode: "scaled", x1: 0.207, y1: 0.377, x2: 0.211, y2: 0.371 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln831.morphTo({ mode: "scaled", x1: 0.211, y1: 0.371, x2: 0.215, y2: 0.377 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln832.morphTo({ mode: "scaled", x1: 0.215, y1: 0.377, x2: 0.222, y2: 0.377 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln833.morphTo({ mode: "scaled", x1: 0.222, y1: 0.377, x2: 0.226, y2: 0.371 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln834.morphTo({ mode: "scaled", x1: 0.226, y1: 0.371, x2: 0.222, y2: 0.364 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln835.morphTo({ mode: "scaled", x1: 0.222, y1: 0.364, x2: 0.23, y2: 0.364 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln836.morphTo({ mode: "scaled", x1: 0.23, y1: 0.364, x2: 0.233, y2: 0.358 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln837.morphTo({ mode: "scaled", x1: 0.233, y1: 0.358, x2: 0.23, y2: 0.351 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln838.morphTo({ mode: "scaled", x1: 0.23, y1: 0.351, x2: 0.222, y2: 0.351 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln839.morphTo({ mode: "scaled", x1: 0.222, y1: 0.351, x2: 0.226, y2: 0.345 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln840.morphTo({ mode: "scaled", x1: 0.226, y1: 0.345, x2: 0.222, y2: 0.338 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln841.morphTo({ mode: "scaled", x1: 0.222, y1: 0.338, x2: 0.215, y2: 0.338 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln842.morphTo({ mode: "scaled", x1: 0.215, y1: 0.338, x2: 0.211, y2: 0.345 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln843.morphTo({ mode: "scaled", x1: 0.211, y1: 0.345, x2: 0.207, y2: 0.338 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln844.morphTo({ mode: "scaled", x1: 0.207, y1: 0.338, x2: 0.2, y2: 0.338 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln845.morphTo({ mode: "scaled", x1: 0.2, y1: 0.338, x2: 0.204, y2: 0.332 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln846.morphTo({ mode: "scaled", x1: 0.204, y1: 0.332, x2: 0.2, y2: 0.326 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln847.morphTo({ mode: "scaled", x1: 0.2, y1: 0.326, x2: 0.207, y2: 0.326 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln848.morphTo({ mode: "scaled", x1: 0.207, y1: 0.326, x2: 0.211, y2: 0.319 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln849.morphTo({ mode: "scaled", x1: 0.211, y1: 0.319, x2: 0.207, y2: 0.313 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln850.morphTo({ mode: "scaled", x1: 0.207, y1: 0.313, x2: 0.2, y2: 0.313 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln851.morphTo({ mode: "scaled", x1: 0.2, y1: 0.313, x2: 0.204, y2: 0.306 }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln852.morphTo({ mode: "scaled", x1: 0.204, y1: 0.306, x2: 0.2, y2: 0.3 }, { duration: 2.000, easing: ease.smoothInOut }),
]);
overlay.setSubtitle("", { pos: "bottom", align: "center" });
await sleep(2.000);
overlay.setSubtitle({
  "en": "Lots of other shapes could\nbe constructed by similar methods.",
  "cs": "Mnoho jiných tvrarů lze zkonstruovat\npodobným postupem",
  "de": "Mit ähnlichen Methoden kann eine\nVielzahl anderer Formen erzeugt werden.",
  "es": "Muchas otras figuras pueden ser\nconstruídas por métodos similares.",
  "fr": "Quantités d'autres formes peuvent\nêtre construites par des méthodes \nvoisines.",
  "hu": "Sok más alakzat készíthető\nhasonló eljárásokkal.",
  "it": "Utilizzando metodi simili è possibile\ncostruire molte altre forme.",
  "pt": "Várias outras formas poderiam\nser construídas por métodos similares.",
  "ro": "Prin metode asemanatoare se pot\nconstrui si multe alte forme.",
  "ru": "Многие другие формы могут быть\nпостроены аналогичными методами.",
  "ar": "يمكن بناء الكثير من الأشكال الأخرى\nبطرق مماثلة.",
  "bn": "একই ধরনের পদ্ধতিতে আরও অনেক\nআকার তৈরি করা যায়।",
  "he": "ניתן לבנות צורות רבות אחרות\nבשיטות דומות.",
  "hi": "इसी तरह की विधियों से कई अन्य\nआकृतियाँ भी बनाई जा सकती हैं।",
  "hy": "Նմանատիպ մեթոդներով կարելի է\nստանալ բազմաթիվ այլ պատկերներ։",
  "id": "Banyak bentuk lain dapat dibangun\ndengan metode serupa.",
  "is": "Hægt er að búa til fjölda annarra\nforma með svipuðum aðferðum.",
  "ja": "同様の方法で他にも\nさまざまな形が作れます。",
  "ko": "비슷한 방법으로 다른 모양도\n수없이 만들 수 있습니다.",
  "nl": "Veel andere vormen kunnen op een\nvergelijkbare manier worden gemaakt.",
  "pl": "Podobnymi metodami można zbudować\nwiele innych kształtów.",
  "sk": "Podobnými metódami možno zostrojiť\nveľa ďalších tvarov.",
  "sr": "Много других облика може се\nконструисати сличним методама.",
  "sv": "Massor av andra former kan skapas\nmed liknande metoder.",
  "tr": "Benzer yöntemlerle pek çok başka\nşekil de oluşturulabilir.",
  "uk": "Подібними методами можна побудувати\nбезліч інших форм.",
  "vi": "Rất nhiều hình khác có thể được\nxây dựng bằng phương pháp tương tự.",
  "zh": "用类似的方法还能构建\n许多其他形状。",
  "zh-TW": "許多其他形狀也能用\n類似的方法建構出來。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "For example by changing a line\nin a different way",
  "cs": "Například jinou záměnou úsečky",
  "de": "Indem man eine Linie in anderer Weise\nändert,",
  "es": "Por ejemplo, cambiando una línea\nde manera distinta",
  "fr": "Par exemple, en transformant un \nsegment de manière différente",
  "hu": "Például ha egy vonalat\negy kicsit más módon alakítunk át,",
  "it": "Ad esempio modificando un segmento\nin un altro modo",
  "pt": "Por exemplo ao modificar uma linha\nde uma maneira diferente",
  "ro": "De exemplu prin schimbarea liniei\nin alt fel",
  "ru": "Например, изменив линию\nдругим способом",
  "ar": "على سبيل المثال، بتغيير الخط\nبطريقة مختلفة",
  "bn": "উদাহরণস্বরূপ, একটি রেখাকে\nভিন্নভাবে পরিবর্তন করে",
  "he": "לדוגמה, על ידי שינוי של קו\nבדרך אחרת",
  "hi": "उदाहरण के लिए, एक रेखा को\nअलग ढंग से बदलकर",
  "hy": "Օրինակ՝ գիծը մեկ այլ ձևով\nփոփոխելով,",
  "id": "Misalnya dengan mengubah garis\ndengan cara yang berbeda",
  "is": "Til dæmis getum við, með því að\nbreyta línu á annan hátt,",
  "ja": "たとえば、線を別の方法で\n変化させると",
  "ko": "예를 들어 선분을\n다른 방식으로 바꾸면",
  "nl": "Door een lijn bijvoorbeeld op een\nandere manier te veranderen",
  "pl": "Na przykład zamieniając odcinek\nw inny sposób,",
  "sk": "Napríklad inou úpravou úsečky",
  "sr": "На пример, променом дужи\nна другачији начин",
  "sv": "Till exempel kan vi, genom att ändra\nen linje på ett annat sätt,",
  "tr": "Örneğin bir çizgiyi farklı bir\nşekilde değiştirerek",
  "uk": "Наприклад, змінюючи відрізок\nіншим способом,",
  "vi": "Ví dụ, bằng cách biến đổi đoạn thẳng\ntheo một cách khác",
  "zh": "例如，用不同的方式\n改变一条线段，",
  "zh-TW": "例如，用不同的方式\n改變一條線段，",
}, { pos: "bottom", align: "center" });
const _ln853 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.8, x2: 0.5, y2: 0.5, color: "#ffe182" });
const _ln854 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.5, x2: 0.5, y2: 0.2, color: "#ffe182" });
const _ln855 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.5, x2: 0.5, y2: 0.2, color: "#ffe182" });
await overlay.textSleep();
await Promise.all([
  _ln853.morphTo({ mode: "scaled", x1: 0.5, y1: 0.8, x2: 0.5, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln854.morphTo({ mode: "scaled", x1: 0.5, y1: 0.5, x2: 0.65, y2: 0.24 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln855.morphTo({ mode: "scaled", x1: 0.5, y1: 0.5, x2: 0.35, y2: 0.24 }, { duration: 1.000, easing: ease.smoothInOut }),
]);
await sleep(1.000);
overlay.clearScreen();
const _ln856 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.8, x2: 0.5, y2: 0.533, color: "#ffe182" });
const _ln857 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.533, x2: 0.602, y2: 0.388, color: "#ffe182" });
const _ln858 = overlay.addLine({ mode: "scaled", x1: 0.602, y1: 0.388, x2: 0.713, y2: 0.347, color: "#ffe182" });
const _ln859 = overlay.addLine({ mode: "scaled", x1: 0.713, y1: 0.347, x2: 0.79, y2: 0.368, color: "#ffe182" });
const _ln860 = overlay.addLine({ mode: "scaled", x1: 0.79, y1: 0.368, x2: 0.824, y2: 0.408, color: "#ffe182" });
const _ln861 = overlay.addLine({ mode: "scaled", x1: 0.824, y1: 0.408, x2: 0.827, y2: 0.443, color: "#ffe182" });
const _ln862 = overlay.addLine({ mode: "scaled", x1: 0.824, y1: 0.408, x2: 0.857, y2: 0.417, color: "#ffe182" });
const _ln863 = overlay.addLine({ mode: "scaled", x1: 0.79, y1: 0.368, x2: 0.839, y2: 0.35, color: "#ffe182" });
const _ln864 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.35, x2: 0.873, y2: 0.359, color: "#ffe182" });
const _ln865 = overlay.addLine({ mode: "scaled", x1: 0.839, y1: 0.35, x2: 0.859, y2: 0.321, color: "#ffe182" });
const _ln866 = overlay.addLine({ mode: "scaled", x1: 0.713, y1: 0.347, x2: 0.759, y2: 0.282, color: "#ffe182" });
const _ln867 = overlay.addLine({ mode: "scaled", x1: 0.759, y1: 0.282, x2: 0.808, y2: 0.264, color: "#ffe182" });
const _ln868 = overlay.addLine({ mode: "scaled", x1: 0.808, y1: 0.264, x2: 0.842, y2: 0.274, color: "#ffe182" });
const _ln869 = overlay.addLine({ mode: "scaled", x1: 0.808, y1: 0.264, x2: 0.828, y2: 0.236, color: "#ffe182" });
const _ln870 = overlay.addLine({ mode: "scaled", x1: 0.759, y1: 0.282, x2: 0.759, y2: 0.23, color: "#ffe182" });
const _ln871 = overlay.addLine({ mode: "scaled", x1: 0.759, y1: 0.23, x2: 0.779, y2: 0.201, color: "#ffe182" });
const _ln872 = overlay.addLine({ mode: "scaled", x1: 0.759, y1: 0.23, x2: 0.739, y2: 0.201, color: "#ffe182" });
const _ln873 = overlay.addLine({ mode: "scaled", x1: 0.602, y1: 0.388, x2: 0.602, y2: 0.269, color: "#ffe182" });
const _ln874 = overlay.addLine({ mode: "scaled", x1: 0.602, y1: 0.269, x2: 0.647, y2: 0.204, color: "#ffe182" });
const _ln875 = overlay.addLine({ mode: "scaled", x1: 0.647, y1: 0.204, x2: 0.697, y2: 0.186, color: "#ffe182" });
const _ln876 = overlay.addLine({ mode: "scaled", x1: 0.697, y1: 0.186, x2: 0.731, y2: 0.196, color: "#ffe182" });
const _ln877 = overlay.addLine({ mode: "scaled", x1: 0.697, y1: 0.186, x2: 0.717, y2: 0.158, color: "#ffe182" });
const _ln878 = overlay.addLine({ mode: "scaled", x1: 0.647, y1: 0.204, x2: 0.647, y2: 0.152, color: "#ffe182" });
const _ln879 = overlay.addLine({ mode: "scaled", x1: 0.647, y1: 0.152, x2: 0.667, y2: 0.123, color: "#ffe182" });
const _ln880 = overlay.addLine({ mode: "scaled", x1: 0.647, y1: 0.152, x2: 0.627, y2: 0.123, color: "#ffe182" });
const _ln881 = overlay.addLine({ mode: "scaled", x1: 0.602, y1: 0.269, x2: 0.557, y2: 0.204, color: "#ffe182" });
const _ln882 = overlay.addLine({ mode: "scaled", x1: 0.557, y1: 0.204, x2: 0.557, y2: 0.152, color: "#ffe182" });
const _ln883 = overlay.addLine({ mode: "scaled", x1: 0.557, y1: 0.152, x2: 0.577, y2: 0.123, color: "#ffe182" });
const _ln884 = overlay.addLine({ mode: "scaled", x1: 0.557, y1: 0.152, x2: 0.537, y2: 0.123, color: "#ffe182" });
const _ln885 = overlay.addLine({ mode: "scaled", x1: 0.557, y1: 0.204, x2: 0.507, y2: 0.186, color: "#ffe182" });
const _ln886 = overlay.addLine({ mode: "scaled", x1: 0.507, y1: 0.186, x2: 0.487, y2: 0.158, color: "#ffe182" });
const _ln887 = overlay.addLine({ mode: "scaled", x1: 0.507, y1: 0.186, x2: 0.473, y2: 0.196, color: "#ffe182" });
const _ln888 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.533, x2: 0.398, y2: 0.388, color: "#ffe182" });
const _ln889 = overlay.addLine({ mode: "scaled", x1: 0.398, y1: 0.388, x2: 0.398, y2: 0.269, color: "#ffe182" });
const _ln890 = overlay.addLine({ mode: "scaled", x1: 0.398, y1: 0.269, x2: 0.443, y2: 0.204, color: "#ffe182" });
const _ln891 = overlay.addLine({ mode: "scaled", x1: 0.443, y1: 0.204, x2: 0.493, y2: 0.186, color: "#ffe182" });
const _ln892 = overlay.addLine({ mode: "scaled", x1: 0.493, y1: 0.186, x2: 0.527, y2: 0.196, color: "#ffe182" });
const _ln893 = overlay.addLine({ mode: "scaled", x1: 0.493, y1: 0.186, x2: 0.513, y2: 0.158, color: "#ffe182" });
const _ln894 = overlay.addLine({ mode: "scaled", x1: 0.443, y1: 0.204, x2: 0.443, y2: 0.152, color: "#ffe182" });
const _ln895 = overlay.addLine({ mode: "scaled", x1: 0.443, y1: 0.152, x2: 0.463, y2: 0.123, color: "#ffe182" });
const _ln896 = overlay.addLine({ mode: "scaled", x1: 0.443, y1: 0.152, x2: 0.423, y2: 0.123, color: "#ffe182" });
const _ln897 = overlay.addLine({ mode: "scaled", x1: 0.398, y1: 0.269, x2: 0.353, y2: 0.204, color: "#ffe182" });
const _ln898 = overlay.addLine({ mode: "scaled", x1: 0.353, y1: 0.204, x2: 0.353, y2: 0.152, color: "#ffe182" });
const _ln899 = overlay.addLine({ mode: "scaled", x1: 0.353, y1: 0.152, x2: 0.373, y2: 0.123, color: "#ffe182" });
const _ln900 = overlay.addLine({ mode: "scaled", x1: 0.353, y1: 0.152, x2: 0.333, y2: 0.123, color: "#ffe182" });
const _ln901 = overlay.addLine({ mode: "scaled", x1: 0.353, y1: 0.204, x2: 0.303, y2: 0.186, color: "#ffe182" });
const _ln902 = overlay.addLine({ mode: "scaled", x1: 0.303, y1: 0.186, x2: 0.283, y2: 0.158, color: "#ffe182" });
const _ln903 = overlay.addLine({ mode: "scaled", x1: 0.303, y1: 0.186, x2: 0.269, y2: 0.196, color: "#ffe182" });
const _ln904 = overlay.addLine({ mode: "scaled", x1: 0.398, y1: 0.388, x2: 0.287, y2: 0.347, color: "#ffe182" });
const _ln905 = overlay.addLine({ mode: "scaled", x1: 0.287, y1: 0.347, x2: 0.241, y2: 0.282, color: "#ffe182" });
const _ln906 = overlay.addLine({ mode: "scaled", x1: 0.241, y1: 0.282, x2: 0.241, y2: 0.23, color: "#ffe182" });
const _ln907 = overlay.addLine({ mode: "scaled", x1: 0.241, y1: 0.23, x2: 0.261, y2: 0.201, color: "#ffe182" });
const _ln908 = overlay.addLine({ mode: "scaled", x1: 0.241, y1: 0.23, x2: 0.221, y2: 0.201, color: "#ffe182" });
const _ln909 = overlay.addLine({ mode: "scaled", x1: 0.241, y1: 0.282, x2: 0.192, y2: 0.264, color: "#ffe182" });
const _ln910 = overlay.addLine({ mode: "scaled", x1: 0.192, y1: 0.264, x2: 0.172, y2: 0.236, color: "#ffe182" });
const _ln911 = overlay.addLine({ mode: "scaled", x1: 0.192, y1: 0.264, x2: 0.158, y2: 0.274, color: "#ffe182" });
const _ln912 = overlay.addLine({ mode: "scaled", x1: 0.287, y1: 0.347, x2: 0.21, y2: 0.368, color: "#ffe182" });
const _ln913 = overlay.addLine({ mode: "scaled", x1: 0.21, y1: 0.368, x2: 0.161, y2: 0.35, color: "#ffe182" });
const _ln914 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.35, x2: 0.141, y2: 0.321, color: "#ffe182" });
const _ln915 = overlay.addLine({ mode: "scaled", x1: 0.161, y1: 0.35, x2: 0.127, y2: 0.359, color: "#ffe182" });
const _ln916 = overlay.addLine({ mode: "scaled", x1: 0.21, y1: 0.368, x2: 0.176, y2: 0.408, color: "#ffe182" });
const _ln917 = overlay.addLine({ mode: "scaled", x1: 0.176, y1: 0.408, x2: 0.143, y2: 0.417, color: "#ffe182" });
const _ln918 = overlay.addLine({ mode: "scaled", x1: 0.176, y1: 0.408, x2: 0.173, y2: 0.443, color: "#ffe182" });
overlay.setSubtitle({
  "en": "We can get a tree.",
  "cs": "vznikne strom",
  "de": "erhält man zum Beispiel einen Baum.",
  "es": "Obtenemos un árbol.",
  "fr": "on aboutit à un arbre.",
  "hu": "egy fát kapunk.",
  "it": "possiamo ottenere un albero.",
  "pt": "Nós obtemos uma árvore.",
  "ro": "Putem obtine un copac.",
  "ru": "Мы можем получить дерево.",
  "ar": "يمكننا الحصول على شجرة.",
  "bn": "আমরা একটি গাছ পেতে পারি।",
  "he": "אפשר לקבל עץ.",
  "hi": "हम एक पेड़ प्राप्त कर सकते हैं।",
  "hy": "կարող ենք ստանալ ծառ։",
  "id": "kita dapat memperoleh sebuah pohon.",
  "is": "fengið tré.",
  "ja": "木のような形ができます。",
  "ko": "나무를 얻을 수 있습니다.",
  "nl": "kunnen we een boom krijgen.",
  "pl": "możemy otrzymać drzewo.",
  "sk": "môžeme získať strom.",
  "sr": "можемо добити дрво.",
  "sv": "få ett träd.",
  "tr": "Bir ağaç elde edebiliriz.",
  "uk": "можна отримати дерево.",
  "vi": "ta có thể tạo ra một cái cây.",
  "zh": "我们就能得到一棵树。",
  "zh-TW": "我們可以得到一棵樹。",
}, { pos: "bottom", align: "center" });
await sleep(3.000);
overlay.setSubtitle("", { pos: "bottom", align: "center" });
await sleep(2.000);
overlay.setSubtitle({
  "en": "Iterations can possibly\nintroduce random noise into a fractal",
  "cs": "Iterace také mohou být založené\nna náhodných číslech",
  "de": "Iterationen können auch zufällige\nStörungen in das Fraktal einbringen.",
  "es": "Las iteraciones pueden ser introducir\nposiblemente algo de ruido aletario en \nun fractal",
  "fr": "Les itérations peuvent éventuellement\nintroduire des décalages aléatoires.",
  "hu": "Az egyes iterációk során\na fraktálokban véletlen zajokat,\nhibákat is létrehozhatunk.",
  "it": "Può darsi che le iterazioni introducano\ndisturbi casuali all'interno del frattale.",
  "pt": "Iterações podem possivelmente\nintroduzir ruídos ao acaso num fractal",
  "ro": "Iteratiile pot introduce\nzgomot aleator intr-un fractal",
  "ru": "Итерации могут привести к случайному\nшуму во фрактале",
  "ar": "يمكن للتكرارات أيضاً إدخال\nضوضاء عشوائية إلى الفركتل.",
  "bn": "পুনরাবৃত্তিতে এলোমেলো ত্রুটি বা নয়েজও\nফ্র্যাক্টালে যুক্ত হতে পারে।",
  "he": "איטרציות יכולות גם להכניס\nרעש אקראי לפרקטל.",
  "hi": "पुनरावृत्तियाँ फ्रैक्टल में\nयादृच्छिक शोर भी जोड़ सकती हैं।",
  "hy": "Իտերացիաները կարող են նաև\nպատահական աղմուկ ավելացնել\nֆրակտալին։",
  "id": "Iterasi juga dapat menambahkan derau\nacak ke dalam sebuah fraktal.",
  "is": "Ítranir geta einnig bætt\nslembnum hávaða í fraktal.",
  "ja": "反復処理にランダムなノイズを\n加えることもできます。",
  "ko": "반복 과정에 무작위 잡음을\n넣을 수도 있습니다.",
  "nl": "Iteraties kunnen ook willekeurige ruis\nin een fractal introduceren.",
  "pl": "Iteracje mogą też wprowadzać\ndo fraktala losowy szum.",
  "sk": "Iterácie môžu do fraktálu\nvniesť aj náhodný šum.",
  "sr": "Итерације могу у фрактал унети\nи насумичан шум.",
  "sv": "Iterationer kan även föra in\nslumpmässigt brus i en fraktal.",
  "tr": "İterasyonlar bir fraktala rastgele\ngürültü de katabilir",
  "uk": "Ітерації також можуть вносити\nу фрактал випадковий шум.",
  "vi": "Các phép lặp cũng có thể\nthêm nhiễu ngẫu nhiên vào phân hình.",
  "zh": "迭代过程还可以向分形中\n引入随机噪声。",
  "zh-TW": "迭代過程中也可以\n加入隨機雜訊。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "By changing a line into two",
  "cs": "Záměnou úsečky",
  "de": "Indem man eine Linie in zwei Linien\nändert",
  "es": "dividiendo una línea en dos líneas",
  "fr": "En remplaçant 1 segment par 2 segments",
  "hu": "Egy vonalat két vonallá",
  "it": "Passando da un segmento a due segmenti",
  "pt": "Ao transformar uma linha em duas",
  "ro": "Prin schimbarea unei linii in doua\nlinii",
  "ru": "Изменяя линию на две",
  "ar": "بتغيير خط إلى خطين",
  "bn": "একটি রেখাকে দুটি রেখায়",
  "he": "על ידי הפיכת קו לשני",
  "hi": "एक रेखा को दो में बदलकर",
  "hy": "Մեկ գիծը երկու գծի վերածելով",
  "id": "Dengan mengubah satu garis menjadi dua",
  "is": "Með því að breyta línu í tvær",
  "ja": "1本の線を2本に変えて",
  "ko": "선분 하나를 두 개로",
  "nl": "Door een lijn in twee lijnen",
  "pl": "Zamieniając odcinek na dwa",
  "sk": "Rozdelením úsečky na dve",
  "sr": "Променом једне дужи у две",
  "sv": "Genom att ändra en linje till två",
  "tr": "Bir çizgiyi iki çizgiye dönüştürüp",
  "uk": "Замінюючи один відрізок на два",
  "vi": "Bằng cách tách một đoạn thẳng\nthành hai",
  "zh": "把一条线段分成两条，",
  "zh-TW": "將一條線段變成兩條",
}, { pos: "bottom", align: "center" });
const _ln919 = overlay.addLine({ mode: "scaled", x1: 0, y1: 0.5, x2: 0.5, y2: 0.5, color: "#ffe182" });
const _ln920 = overlay.addLine({ mode: "scaled", x1: 0.5, y1: 0.5, x2: 1, y2: 0.5, color: "#ffe182" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "lines and adding some small error",
  "cs": "za dvě s malou chybou",
  "de": "und einen kleinen Fehler hinzufügt,",
  "es": "y agregando un poco de error",
  "fr": "et en introduisant une petite erreur,",
  "hu": "alakítva, s kis zajt hozzáadva",
  "it": "e aggiungendo qualche piccolo errore,",
  "pt": "e adicionar um pequeno erro",
  "ro": "si adaugand o mica eroare",
  "ru": "линии и добавляя небольшую ошибку",
  "ar": "وإضافة خطأ صغير",
  "bn": "পরিবর্তন করে সামান্য ত্রুটি যোগ করলে",
  "he": "קווים והוספת שגיאה קטנה",
  "hi": "और थोड़ी त्रुटि जोड़कर",
  "hy": "և փոքր սխալ ավելացնելով՝",
  "id": "garis dan menambahkan sedikit galat,",
  "is": "línur og bæta við lítilli skekkju",
  "ja": "小さな誤差を加えると、",
  "ko": "바꾸면서 작은 오차를 더하면",
  "nl": "te veranderen en een kleine afwijking\ntoe te voegen,",
  "pl": "i dodając niewielki błąd,",
  "sk": "časti s pridaním malej chyby",
  "sr": "и додавањем мале грешке",
  "sv": "linjer och lägga till ett litet fel",
  "tr": "küçük bir hata ekleyerek",
  "uk": "і додаючи невелику похибку,",
  "vi": "đoạn và thêm một sai số nhỏ,",
  "zh": "并加上一点小误差，",
  "zh-TW": "線段並加入一點小誤差，",
}, { pos: "bottom", align: "center" });
overlay.setSubtitle({
  "en": "lines and adding some small error",
  "cs": "za dvě s malou chybou",
  "de": "und einen kleinen Fehler hinzufügt,",
  "es": "y agregando un poco de error",
  "fr": "et en introduisant une petite erreur,",
  "hu": "alakítva, s kis zajt hozzáadva",
  "it": "e aggiungendo qualche piccolo errore,",
  "pt": "e adicionar um pequeno erro",
  "ro": "si adaugand o mica eroare",
  "ru": "линии и добавляя небольшую ошибку",
  "ar": "وإضافة خطأ صغير",
  "bn": "পরিবর্তন করে সামান্য ত্রুটি যোগ করলে",
  "he": "קווים והוספת שגיאה קטנה",
  "hi": "और थोड़ी त्रुटि जोड़कर",
  "hy": "և փոքր սխալ ավելացնելով՝",
  "id": "garis dan menambahkan sedikit galat,",
  "is": "línur og bæta við lítilli skekkju",
  "ja": "小さな誤差を加えると、",
  "ko": "바꾸면서 작은 오차를 더하면",
  "nl": "te veranderen en een kleine afwijking\ntoe te voegen,",
  "pl": "i dodając niewielki błąd,",
  "sk": "časti s pridaním malej chyby",
  "sr": "и додавањем мале грешке",
  "sv": "linjer och lägga till ett litet fel",
  "tr": "küçük bir hata ekleyerek",
  "uk": "і додаючи невелику похибку,",
  "vi": "đoạn và thêm một sai số nhỏ,",
  "zh": "并加上一点小误差，",
  "zh-TW": "線段並加入一點小誤差，",
}, { pos: "bottom", align: "center" });
await Promise.all([
  _ln919.morphTo({ mode: "scaled", x1: 0, y1: 0.5, x2: 0.665, y2: 0.68 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln920.morphTo({ mode: "scaled", x1: 0.665, y1: 0.68, x2: 1, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
const _ln921 = overlay.addLine({ mode: "scaled", x1: 0, y1: 0.5, x2: 0.041, y2: 0.494, color: "#ffe182" });
const _ln922 = overlay.addLine({ mode: "scaled", x1: 0.041, y1: 0.494, x2: 0.058, y2: 0.483, color: "#ffe182" });
const _ln923 = overlay.addLine({ mode: "scaled", x1: 0.058, y1: 0.483, x2: 0.083, y2: 0.481, color: "#ffe182" });
const _ln924 = overlay.addLine({ mode: "scaled", x1: 0.083, y1: 0.481, x2: 0.103, y2: 0.49, color: "#ffe182" });
const _ln925 = overlay.addLine({ mode: "scaled", x1: 0.103, y1: 0.49, x2: 0.131, y2: 0.492, color: "#ffe182" });
const _ln926 = overlay.addLine({ mode: "scaled", x1: 0.131, y1: 0.492, x2: 0.149, y2: 0.501, color: "#ffe182" });
const _ln927 = overlay.addLine({ mode: "scaled", x1: 0.149, y1: 0.501, x2: 0.165, y2: 0.528, color: "#ffe182" });
const _ln928 = overlay.addLine({ mode: "scaled", x1: 0.165, y1: 0.528, x2: 0.208, y2: 0.541, color: "#ffe182" });
const _ln929 = overlay.addLine({ mode: "scaled", x1: 0.208, y1: 0.541, x2: 0.233, y2: 0.515, color: "#ffe182" });
const _ln930 = overlay.addLine({ mode: "scaled", x1: 0.233, y1: 0.515, x2: 0.251, y2: 0.504, color: "#ffe182" });
const _ln931 = overlay.addLine({ mode: "scaled", x1: 0.251, y1: 0.504, x2: 0.261, y2: 0.491, color: "#ffe182" });
const _ln932 = overlay.addLine({ mode: "scaled", x1: 0.261, y1: 0.491, x2: 0.267, y2: 0.483, color: "#ffe182" });
const _ln933 = overlay.addLine({ mode: "scaled", x1: 0.267, y1: 0.483, x2: 0.27, y2: 0.471, color: "#ffe182" });
const _ln934 = overlay.addLine({ mode: "scaled", x1: 0.27, y1: 0.471, x2: 0.281, y2: 0.456, color: "#ffe182" });
const _ln935 = overlay.addLine({ mode: "scaled", x1: 0.281, y1: 0.456, x2: 0.295, y2: 0.457, color: "#ffe182" });
const _ln936 = overlay.addLine({ mode: "scaled", x1: 0.295, y1: 0.457, x2: 0.304, y2: 0.453, color: "#ffe182" });
const _ln937 = overlay.addLine({ mode: "scaled", x1: 0.304, y1: 0.453, x2: 0.308, y2: 0.453, color: "#ffe182" });
const _ln938 = overlay.addLine({ mode: "scaled", x1: 0.308, y1: 0.453, x2: 0.315, y2: 0.457, color: "#ffe182" });
const _ln939 = overlay.addLine({ mode: "scaled", x1: 0.315, y1: 0.457, x2: 0.326, y2: 0.455, color: "#ffe182" });
const _ln940 = overlay.addLine({ mode: "scaled", x1: 0.326, y1: 0.455, x2: 0.331, y2: 0.455, color: "#ffe182" });
const _ln941 = overlay.addLine({ mode: "scaled", x1: 0.331, y1: 0.455, x2: 0.345, y2: 0.458, color: "#ffe182" });
const _ln942 = overlay.addLine({ mode: "scaled", x1: 0.345, y1: 0.458, x2: 0.376, y2: 0.452, color: "#ffe182" });
const _ln943 = overlay.addLine({ mode: "scaled", x1: 0.376, y1: 0.452, x2: 0.38, y2: 0.456, color: "#ffe182" });
const _ln944 = overlay.addLine({ mode: "scaled", x1: 0.38, y1: 0.456, x2: 0.391, y2: 0.465, color: "#ffe182" });
const _ln945 = overlay.addLine({ mode: "scaled", x1: 0.391, y1: 0.465, x2: 0.399, y2: 0.47, color: "#ffe182" });
const _ln946 = overlay.addLine({ mode: "scaled", x1: 0.399, y1: 0.47, x2: 0.404, y2: 0.471, color: "#ffe182" });
const _ln947 = overlay.addLine({ mode: "scaled", x1: 0.404, y1: 0.471, x2: 0.412, y2: 0.474, color: "#ffe182" });
const _ln948 = overlay.addLine({ mode: "scaled", x1: 0.412, y1: 0.474, x2: 0.415, y2: 0.472, color: "#ffe182" });
const _ln949 = overlay.addLine({ mode: "scaled", x1: 0.415, y1: 0.472, x2: 0.417, y2: 0.47, color: "#ffe182" });
const _ln950 = overlay.addLine({ mode: "scaled", x1: 0.417, y1: 0.47, x2: 0.418, y2: 0.47, color: "#ffe182" });
const _ln951 = overlay.addLine({ mode: "scaled", x1: 0.418, y1: 0.47, x2: 0.421, y2: 0.468, color: "#ffe182" });
const _ln952 = overlay.addLine({ mode: "scaled", x1: 0.421, y1: 0.468, x2: 0.426, y2: 0.469, color: "#ffe182" });
const _ln953 = overlay.addLine({ mode: "scaled", x1: 0.426, y1: 0.469, x2: 0.427, y2: 0.479, color: "#ffe182" });
const _ln954 = overlay.addLine({ mode: "scaled", x1: 0.427, y1: 0.479, x2: 0.435, y2: 0.485, color: "#ffe182" });
const _ln955 = overlay.addLine({ mode: "scaled", x1: 0.435, y1: 0.485, x2: 0.434, y2: 0.494, color: "#ffe182" });
const _ln956 = overlay.addLine({ mode: "scaled", x1: 0.434, y1: 0.494, x2: 0.435, y2: 0.501, color: "#ffe182" });
const _ln957 = overlay.addLine({ mode: "scaled", x1: 0.435, y1: 0.501, x2: 0.442, y2: 0.501, color: "#ffe182" });
const _ln958 = overlay.addLine({ mode: "scaled", x1: 0.442, y1: 0.501, x2: 0.445, y2: 0.506, color: "#ffe182" });
const _ln959 = overlay.addLine({ mode: "scaled", x1: 0.445, y1: 0.506, x2: 0.453, y2: 0.51, color: "#ffe182" });
const _ln960 = overlay.addLine({ mode: "scaled", x1: 0.453, y1: 0.51, x2: 0.457, y2: 0.51, color: "#ffe182" });
const _ln961 = overlay.addLine({ mode: "scaled", x1: 0.457, y1: 0.51, x2: 0.464, y2: 0.523, color: "#ffe182" });
const _ln962 = overlay.addLine({ mode: "scaled", x1: 0.464, y1: 0.523, x2: 0.471, y2: 0.526, color: "#ffe182" });
const _ln963 = overlay.addLine({ mode: "scaled", x1: 0.471, y1: 0.526, x2: 0.489, y2: 0.535, color: "#ffe182" });
const _ln964 = overlay.addLine({ mode: "scaled", x1: 0.489, y1: 0.535, x2: 0.515, y2: 0.54, color: "#ffe182" });
const _ln965 = overlay.addLine({ mode: "scaled", x1: 0.515, y1: 0.54, x2: 0.521, y2: 0.539, color: "#ffe182" });
const _ln966 = overlay.addLine({ mode: "scaled", x1: 0.521, y1: 0.539, x2: 0.53, y2: 0.543, color: "#ffe182" });
const _ln967 = overlay.addLine({ mode: "scaled", x1: 0.53, y1: 0.543, x2: 0.533, y2: 0.544, color: "#ffe182" });
const _ln968 = overlay.addLine({ mode: "scaled", x1: 0.533, y1: 0.544, x2: 0.539, y2: 0.541, color: "#ffe182" });
const _ln969 = overlay.addLine({ mode: "scaled", x1: 0.539, y1: 0.541, x2: 0.559, y2: 0.546, color: "#ffe182" });
const _ln970 = overlay.addLine({ mode: "scaled", x1: 0.559, y1: 0.546, x2: 0.571, y2: 0.575, color: "#ffe182" });
const _ln971 = overlay.addLine({ mode: "scaled", x1: 0.571, y1: 0.575, x2: 0.606, y2: 0.567, color: "#ffe182" });
const _ln972 = overlay.addLine({ mode: "scaled", x1: 0.606, y1: 0.567, x2: 0.618, y2: 0.583, color: "#ffe182" });
const _ln973 = overlay.addLine({ mode: "scaled", x1: 0.618, y1: 0.583, x2: 0.622, y2: 0.591, color: "#ffe182" });
const _ln974 = overlay.addLine({ mode: "scaled", x1: 0.622, y1: 0.591, x2: 0.626, y2: 0.598, color: "#ffe182" });
const _ln975 = overlay.addLine({ mode: "scaled", x1: 0.626, y1: 0.598, x2: 0.63, y2: 0.602, color: "#ffe182" });
const _ln976 = overlay.addLine({ mode: "scaled", x1: 0.63, y1: 0.602, x2: 0.643, y2: 0.6, color: "#ffe182" });
const _ln977 = overlay.addLine({ mode: "scaled", x1: 0.643, y1: 0.6, x2: 0.65, y2: 0.609, color: "#ffe182" });
const _ln978 = overlay.addLine({ mode: "scaled", x1: 0.65, y1: 0.609, x2: 0.659, y2: 0.627, color: "#ffe182" });
const _ln979 = overlay.addLine({ mode: "scaled", x1: 0.659, y1: 0.627, x2: 0.664, y2: 0.63, color: "#ffe182" });
const _ln980 = overlay.addLine({ mode: "scaled", x1: 0.664, y1: 0.63, x2: 0.669, y2: 0.636, color: "#ffe182" });
const _ln981 = overlay.addLine({ mode: "scaled", x1: 0.669, y1: 0.636, x2: 0.67, y2: 0.645, color: "#ffe182" });
const _ln982 = overlay.addLine({ mode: "scaled", x1: 0.67, y1: 0.645, x2: 0.663, y2: 0.651, color: "#ffe182" });
const _ln983 = overlay.addLine({ mode: "scaled", x1: 0.663, y1: 0.651, x2: 0.668, y2: 0.669, color: "#ffe182" });
const _ln984 = overlay.addLine({ mode: "scaled", x1: 0.668, y1: 0.669, x2: 0.665, y2: 0.68, color: "#ffe182" });
const _ln985 = overlay.addLine({ mode: "scaled", x1: 0.665, y1: 0.68, x2: 0.668, y2: 0.679, color: "#ffe182" });
const _ln986 = overlay.addLine({ mode: "scaled", x1: 0.668, y1: 0.679, x2: 0.674, y2: 0.681, color: "#ffe182" });
const _ln987 = overlay.addLine({ mode: "scaled", x1: 0.674, y1: 0.681, x2: 0.684, y2: 0.678, color: "#ffe182" });
const _ln988 = overlay.addLine({ mode: "scaled", x1: 0.684, y1: 0.678, x2: 0.7, y2: 0.669, color: "#ffe182" });
const _ln989 = overlay.addLine({ mode: "scaled", x1: 0.7, y1: 0.669, x2: 0.699, y2: 0.661, color: "#ffe182" });
const _ln990 = overlay.addLine({ mode: "scaled", x1: 0.699, y1: 0.661, x2: 0.705, y2: 0.657, color: "#ffe182" });
const _ln991 = overlay.addLine({ mode: "scaled", x1: 0.705, y1: 0.657, x2: 0.711, y2: 0.655, color: "#ffe182" });
const _ln992 = overlay.addLine({ mode: "scaled", x1: 0.711, y1: 0.655, x2: 0.714, y2: 0.65, color: "#ffe182" });
const _ln993 = overlay.addLine({ mode: "scaled", x1: 0.714, y1: 0.65, x2: 0.716, y2: 0.643, color: "#ffe182" });
const _ln994 = overlay.addLine({ mode: "scaled", x1: 0.716, y1: 0.643, x2: 0.712, y2: 0.639, color: "#ffe182" });
const _ln995 = overlay.addLine({ mode: "scaled", x1: 0.712, y1: 0.639, x2: 0.71, y2: 0.633, color: "#ffe182" });
const _ln996 = overlay.addLine({ mode: "scaled", x1: 0.71, y1: 0.633, x2: 0.712, y2: 0.628, color: "#ffe182" });
const _ln997 = overlay.addLine({ mode: "scaled", x1: 0.712, y1: 0.628, x2: 0.713, y2: 0.626, color: "#ffe182" });
const _ln998 = overlay.addLine({ mode: "scaled", x1: 0.713, y1: 0.626, x2: 0.717, y2: 0.623, color: "#ffe182" });
const _ln999 = overlay.addLine({ mode: "scaled", x1: 0.717, y1: 0.623, x2: 0.722, y2: 0.622, color: "#ffe182" });
const _ln1000 = overlay.addLine({ mode: "scaled", x1: 0.722, y1: 0.622, x2: 0.723, y2: 0.618, color: "#ffe182" });
const _ln1001 = overlay.addLine({ mode: "scaled", x1: 0.723, y1: 0.618, x2: 0.727, y2: 0.611, color: "#ffe182" });
const _ln1002 = overlay.addLine({ mode: "scaled", x1: 0.727, y1: 0.611, x2: 0.733, y2: 0.601, color: "#ffe182" });
const _ln1003 = overlay.addLine({ mode: "scaled", x1: 0.733, y1: 0.601, x2: 0.732, y2: 0.597, color: "#ffe182" });
const _ln1004 = overlay.addLine({ mode: "scaled", x1: 0.732, y1: 0.597, x2: 0.732, y2: 0.596, color: "#ffe182" });
const _ln1005 = overlay.addLine({ mode: "scaled", x1: 0.732, y1: 0.596, x2: 0.737, y2: 0.594, color: "#ffe182" });
const _ln1006 = overlay.addLine({ mode: "scaled", x1: 0.737, y1: 0.594, x2: 0.743, y2: 0.585, color: "#ffe182" });
const _ln1007 = overlay.addLine({ mode: "scaled", x1: 0.743, y1: 0.585, x2: 0.742, y2: 0.58, color: "#ffe182" });
const _ln1008 = overlay.addLine({ mode: "scaled", x1: 0.742, y1: 0.58, x2: 0.744, y2: 0.574, color: "#ffe182" });
const _ln1009 = overlay.addLine({ mode: "scaled", x1: 0.744, y1: 0.574, x2: 0.745, y2: 0.569, color: "#ffe182" });
const _ln1010 = overlay.addLine({ mode: "scaled", x1: 0.745, y1: 0.569, x2: 0.746, y2: 0.566, color: "#ffe182" });
const _ln1011 = overlay.addLine({ mode: "scaled", x1: 0.746, y1: 0.566, x2: 0.75, y2: 0.56, color: "#ffe182" });
const _ln1012 = overlay.addLine({ mode: "scaled", x1: 0.75, y1: 0.56, x2: 0.751, y2: 0.558, color: "#ffe182" });
const _ln1013 = overlay.addLine({ mode: "scaled", x1: 0.751, y1: 0.558, x2: 0.753, y2: 0.556, color: "#ffe182" });
const _ln1014 = overlay.addLine({ mode: "scaled", x1: 0.753, y1: 0.556, x2: 0.754, y2: 0.55, color: "#ffe182" });
const _ln1015 = overlay.addLine({ mode: "scaled", x1: 0.754, y1: 0.55, x2: 0.754, y2: 0.548, color: "#ffe182" });
const _ln1016 = overlay.addLine({ mode: "scaled", x1: 0.754, y1: 0.548, x2: 0.755, y2: 0.546, color: "#ffe182" });
const _ln1017 = overlay.addLine({ mode: "scaled", x1: 0.755, y1: 0.546, x2: 0.759, y2: 0.542, color: "#ffe182" });
const _ln1018 = overlay.addLine({ mode: "scaled", x1: 0.759, y1: 0.542, x2: 0.761, y2: 0.542, color: "#ffe182" });
const _ln1019 = overlay.addLine({ mode: "scaled", x1: 0.761, y1: 0.542, x2: 0.765, y2: 0.542, color: "#ffe182" });
const _ln1020 = overlay.addLine({ mode: "scaled", x1: 0.765, y1: 0.542, x2: 0.771, y2: 0.541, color: "#ffe182" });
const _ln1021 = overlay.addLine({ mode: "scaled", x1: 0.771, y1: 0.541, x2: 0.772, y2: 0.542, color: "#ffe182" });
const _ln1022 = overlay.addLine({ mode: "scaled", x1: 0.772, y1: 0.542, x2: 0.776, y2: 0.544, color: "#ffe182" });
const _ln1023 = overlay.addLine({ mode: "scaled", x1: 0.776, y1: 0.544, x2: 0.779, y2: 0.545, color: "#ffe182" });
const _ln1024 = overlay.addLine({ mode: "scaled", x1: 0.779, y1: 0.545, x2: 0.789, y2: 0.55, color: "#ffe182" });
const _ln1025 = overlay.addLine({ mode: "scaled", x1: 0.789, y1: 0.55, x2: 0.795, y2: 0.558, color: "#ffe182" });
const _ln1026 = overlay.addLine({ mode: "scaled", x1: 0.795, y1: 0.558, x2: 0.806, y2: 0.557, color: "#ffe182" });
const _ln1027 = overlay.addLine({ mode: "scaled", x1: 0.806, y1: 0.557, x2: 0.808, y2: 0.566, color: "#ffe182" });
const _ln1028 = overlay.addLine({ mode: "scaled", x1: 0.808, y1: 0.566, x2: 0.816, y2: 0.577, color: "#ffe182" });
const _ln1029 = overlay.addLine({ mode: "scaled", x1: 0.816, y1: 0.577, x2: 0.834, y2: 0.587, color: "#ffe182" });
const _ln1030 = overlay.addLine({ mode: "scaled", x1: 0.834, y1: 0.587, x2: 0.841, y2: 0.584, color: "#ffe182" });
const _ln1031 = overlay.addLine({ mode: "scaled", x1: 0.841, y1: 0.584, x2: 0.852, y2: 0.578, color: "#ffe182" });
const _ln1032 = overlay.addLine({ mode: "scaled", x1: 0.852, y1: 0.578, x2: 0.859, y2: 0.577, color: "#ffe182" });
const _ln1033 = overlay.addLine({ mode: "scaled", x1: 0.859, y1: 0.577, x2: 0.864, y2: 0.578, color: "#ffe182" });
const _ln1034 = overlay.addLine({ mode: "scaled", x1: 0.864, y1: 0.578, x2: 0.868, y2: 0.577, color: "#ffe182" });
const _ln1035 = overlay.addLine({ mode: "scaled", x1: 0.868, y1: 0.577, x2: 0.872, y2: 0.574, color: "#ffe182" });
const _ln1036 = overlay.addLine({ mode: "scaled", x1: 0.872, y1: 0.574, x2: 0.877, y2: 0.57, color: "#ffe182" });
const _ln1037 = overlay.addLine({ mode: "scaled", x1: 0.877, y1: 0.57, x2: 0.895, y2: 0.557, color: "#ffe182" });
const _ln1038 = overlay.addLine({ mode: "scaled", x1: 0.895, y1: 0.557, x2: 0.912, y2: 0.56, color: "#ffe182" });
const _ln1039 = overlay.addLine({ mode: "scaled", x1: 0.912, y1: 0.56, x2: 0.918, y2: 0.562, color: "#ffe182" });
const _ln1040 = overlay.addLine({ mode: "scaled", x1: 0.918, y1: 0.562, x2: 0.924, y2: 0.571, color: "#ffe182" });
const _ln1041 = overlay.addLine({ mode: "scaled", x1: 0.924, y1: 0.571, x2: 0.936, y2: 0.561, color: "#ffe182" });
const _ln1042 = overlay.addLine({ mode: "scaled", x1: 0.936, y1: 0.561, x2: 0.949, y2: 0.545, color: "#ffe182" });
const _ln1043 = overlay.addLine({ mode: "scaled", x1: 0.949, y1: 0.545, x2: 0.947, y2: 0.532, color: "#ffe182" });
const _ln1044 = overlay.addLine({ mode: "scaled", x1: 0.947, y1: 0.532, x2: 0.948, y2: 0.524, color: "#ffe182" });
const _ln1045 = overlay.addLine({ mode: "scaled", x1: 0.948, y1: 0.524, x2: 0.949, y2: 0.505, color: "#ffe182" });
const _ln1046 = overlay.addLine({ mode: "scaled", x1: 0.949, y1: 0.505, x2: 0.963, y2: 0.5, color: "#ffe182" });
const _ln1047 = overlay.addLine({ mode: "scaled", x1: 0.963, y1: 0.5, x2: 0.983, y2: 0.497, color: "#ffe182" });
const _ln1048 = overlay.addLine({ mode: "scaled", x1: 0.983, y1: 0.497, x2: 1, y2: 0.5, color: "#ffe182" });
overlay.setSubtitle({
  "en": "you can get fractals looking like\na coastline.",
  "cs": "vznikne fraktál připomínající pobřeží",
  "de": "kann man Fraktale erzeugen, die wie\nKüstenlinien aussehen.",
  "es": "puedes obtener fractales que se \nparezcan a una costa de playa.",
  "fr": "on peut obtenir une fractale \nressemblant à une côte découpée.",
  "hu": "partvonalhoz hasonló\nfraktálok jöhetnek létre.",
  "it": "è possibile ottenere frattali che\nricordano una linea costiera.",
  "pt": "você pode obter fractais parecidos\ncom uma linha costeira.",
  "ro": "poti obtine fractali care arata ca\no linie de coasta.",
  "ru": "Вы можете получить фракталы,\nпохожие на береговую линию.",
  "ar": "يمكنك الحصول على فركتلات تشبه\nخط الساحل.",
  "bn": "আপনি উপকূলরেখার মতো দেখতে\nফ্র্যাক্টাল পেতে পারেন।",
  "he": "אפשר לקבל פרקטלים הנראים\nכמו קו חוף.",
  "hi": "आप समुद्र तट जैसे दिखने वाले\nफ्रैक्टल प्राप्त कर सकते हैं।",
  "hy": "կարող եք ստանալ ափագծի նման\nֆրակտալներ։",
  "id": "Anda bisa mendapatkan fraktal yang\nmenyerupai garis pantai.",
  "is": "má fá fraktala sem líkjast\nstrandlínu.",
  "ja": "海岸線のような形の\nフラクタルが得られます。",
  "ko": "해안선처럼 생긴 프랙탈을\n얻을 수 있습니다.",
  "nl": "krijg je fractals die op een\nkustlijn lijken.",
  "pl": "można uzyskać fraktale\nprzypominające linię brzegową.",
  "sk": "získate fraktály pripomínajúce\npobrežie.",
  "sr": "можете добити фрактале који личе\nна морску обалу.",
  "sv": "kan du få fraktaler som liknar\nen kustlinje.",
  "tr": "kıyı şeridine benzeyen fraktallar\nelde edebilirsiniz.",
  "uk": "можна отримати фрактали, схожі\nна берегову лінію.",
  "vi": "bạn có thể tạo ra phân hình trông\ngiống đường bờ biển.",
  "zh": "就能得到看起来像\n海岸线的分形。",
  "zh-TW": "就能產生看起來像\n海岸線的碎形。",
}, { pos: "bottom", align: "center" });
await Promise.all([
  _ln919.morphTo({ mode: "scaled", x1: 0, y1: 0.5, x2: 0, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln920.morphTo({ mode: "scaled", x1: 1, y1: 0.5, x2: 1, y2: 0.5 }, { duration: 1.000, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
overlay.setSubtitle("", { pos: "bottom", align: "center" });
await sleep(1.000);
overlay.setSubtitle({
  "en": "A similar process could\ncreate clouds, mountains, and lots of\nother shapes from nature",
  "cs": "Podobným postupem lze vytvořit\nmraky, pohoří a mnoho dalších \ntvarů z přírody",
  "de": "Ein ähnlicher Prozess könnte Wolken,\nBerge und viele andere natürliche\nFormen erzeugen.",
  "es": "Un proceso similar podría crear\nnubes, montañas, y muchas otras formas\nde la naturaleza.",
  "fr": "Des procédés semblables peuvent\nservir à créer des nuages, des \nmontagnes, et quantités d'autres \nformes présentes dans la nature.",
  "hu": "Talán hasonló módon születnek\na felhők, hegyek és a természet\nsok más alakzata.",
  "it": "Un processo simile potrebbe creare\nnuvole, montagne e molte altre forme\npresenti in natura.",
  "pt": "Um processo similar poderia\ncriar nuvens, montanhas, e muitas \noutras formas da natureza",
  "ro": "Un proces asemanator ar putea crea\nnori, munti, si multe atle forme din\nnatura",
  "ru": "Подобный процесс может создать\nоблака, горы и множество других\nформ от природы",
  "ar": "يمكن لعملية مماثلة\nإنشاء السحب والجبال والكثير من\nأشكال الطبيعة الأخرى.",
  "bn": "একই ধরনের প্রক্রিয়ায় মেঘ, পাহাড়\nএবং প্রকৃতির আরও অনেক আকার\nতৈরি করা সম্ভব।",
  "he": "תהליך דומה יכול ליצור\nעננים, הרים ועוד\nצורות רבות מהטבע.",
  "hi": "इसी तरह की प्रक्रिया से बादल,\nपर्वत और प्रकृति की कई अन्य\nआकृतियाँ बनाई जा सकती हैं।",
  "hy": "Նմանատիպ գործընթացով կարելի է\nստեղծել ամպեր, լեռներ և բնության\nբազմաթիվ այլ ձևեր։",
  "id": "Proses serupa dapat membentuk awan,\ngunung, dan berbagai bentuk alam\nlainnya.",
  "is": "Svipað ferli getur skapað ský,\nfjöll og fjölda annarra forma\núr náttúrunni.",
  "ja": "同じような手順で雲や山など、\n自然界の多くの形を\n作ることができます。",
  "ko": "비슷한 과정으로 구름, 산 등\n자연의 수많은 형태를\n만들어 낼 수 있습니다.",
  "nl": "Een soortgelijk proces kan wolken,\nbergen en tal van andere vormen\nuit de natuur creëren.",
  "pl": "Podobny proces może tworzyć chmury,\ngóry i wiele innych kształtów\nznanych z przyrody.",
  "sk": "Podobným procesom možno vytvoriť\noblaky, hory a mnoho ďalších\ntvarov z prírody.",
  "sr": "Сличним процесом могу настати\nоблаци, планине и многи други\nоблици из природе.",
  "sv": "En liknande process kan skapa moln,\nberg och massor av andra former\nfrån naturen.",
  "tr": "Benzer bir süreç bulutlar, dağlar\nve doğadaki pek çok başka şekli\noluşturabilir",
  "uk": "Схожий процес може створювати\nхмари, гори та безліч інших\nприродних форм.",
  "vi": "Quá trình tương tự có thể tạo ra\nmây, núi và nhiều hình dạng khác\ntrong tự nhiên.",
  "zh": "类似的过程还可以创造出\n云朵、山脉以及自然界中\n许多其他的形状。",
  "zh-TW": "類似的過程還能創造出\n雲朵、山脈，以及許多其他\n自然界中的形狀。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
