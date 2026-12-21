// Converted from XaoS tutorial/fractal.xaf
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
  "cs": "Nejznámější je...",
  "de": "Die vielleicht bekannteste ist...",
  "es": "Sin lugar a dudas el fractal\nmás famoso es...",
  "fr": "Sans aucun doute, la plus fameuse est...",
  "hu": "A legismertebb fraktál\nkétségtelenül a...",
  "it": "Indubbiamente il frattale più famoso è...",
  "pt": "Sem dúvida o fractal mais famoso é..",
  "ro": "Fara nici un dubiu, cel mai faimos\nfractal este..",
  "ru": "Несомненно, самый известный фрактал это...",
  "ar": "بلا شك، أشهر فركتل هو..",
  "bn": "নিঃসন্দেহে সবচেয়ে বিখ্যাত ফ্র্যাক্টালটি হলো..",
  "he": "ללא ספק הפרקטל המפורסם ביותר הוא..",
  "hi": "निस्संदेह सबसे प्रसिद्ध फ्रैक्टल है..",
  "hy": "Անկասկած, ամենահայտնի ֆրակտալը..",
  "id": "Fraktal paling terkenal tentu saja..",
  "is": "Án efa er frægasti fraktallinn...",
  "ja": "間違いなく最も有名な\nフラクタルは…",
  "ko": "의심할 여지 없이 가장 유명한\n프랙탈은...",
  "nl": "De beroemdste fractal is ongetwijfeld..",
  "pl": "Bez wątpienia najsłynniejszy fraktal to...",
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
  "cs": "Mandelbrotova množina",
  "de": "Die Mandelbrotmenge.",
  "es": "El conjunto Mandelbrot",
  "fr": "l'ensemble de Mandelbrot",
  "hu": "...Mandelbrot-halmaz,",
  "it": "...l'insieme di Mandelbrot.",
  "pt": "O Conjunto Mandelbrot",
  "ro": "Multimea Mandelbrot",
  "ru": "Множество Мандельброта",
  "ar": "مجموعة ماندلبروت (Mandelbrot)",
  "bn": "Mandelbrot সেট",
  "he": "קבוצת מנדלברוט",
  "hi": "मैंडलब्रॉट सेट",
  "hy": "Mandelbrot-ի բազմությունն է",
  "id": "Himpunan Mandelbrot",
  "is": "Mandelbrot-mengið",
  "ja": "マンデルブロ集合です。",
  "ko": "만델브로트 집합입니다.",
  "nl": "De Mandelbrot-verzameling",
  "pl": "Zbiór Mandelbrota",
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
  "cs": "Je generována jednoduchým\nvýrazem",
  "de": "Sie wird durch eine sehr\neinfache Formel erzeugt,",
  "es": "Es generado por una fórmula\nmuy simple,",
  "fr": "créée par une formule\ntrès simple.",
  "hu": "melyet egy nagyon\negyszerű képlet:",
  "it": "È generato da\nuna formula molto semplice",
  "pt": "Ele é gerado por\numa fórmula muito simples,",
  "ro": "Este generat dintr-o formula\nfoarte simpla,",
  "ru": "Он генерируется из\nочень простой формулы,",
  "ar": "تُولَّد من صيغة\nبسيطة جداً،",
  "bn": "এটি খুব সহজ একটি সূত্র\nথেকে তৈরি হয়,",
  "he": "היא נוצרת\nמנוסחה פשוטה מאוד,",
  "hi": "यह एक बहुत ही सरल सूत्र से\nबनाया जाता है,",
  "hy": "Այն ստեղծվում է շատ պարզ\nբանաձևով,",
  "id": "Himpunan ini dihasilkan dari rumus\nyang sangat sederhana,",
  "is": "Það verður til út frá\nmjög einfaldri formúlu,",
  "ja": "とても単純な公式から\n生成されますが、",
  "ko": "아주 단순한 공식에서\n생성되지만,",
  "nl": "Deze wordt gegenereerd door\neen heel eenvoudige formule,",
  "pl": "Generuje go bardzo prosty wzór,",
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
  "cs": "Ale je to jeden\nz nejkrásnějších fraktálů",
  "de": "aber sie ist eines der\nschönsten Fraktale.",
  "es": "pero es uno de los fractales\nmás hermosos.",
  "fr": "Mais l'une des plus\nbelles des fractales",
  "hu": "generál - mégis ez az egyik\nlegszebb fraktál.",
  "it": "ma risulta uno dei\nfrattali più belli.",
  "pt": "mas ele é um dos\nfractais mais lindos.",
  "ro": "dar este unul dintre cei mai\nfrumosi fractali.",
  "ru": "но это один из самых\nкрасивых фракталов.",
  "ar": "لكنها واحدة من\nأجمل الفركتلات.",
  "bn": "তবু এটি অন্যতম সুন্দর\nএকটি ফ্র্যাক্টাল।",
  "he": "אך היא אחד הפרקטלים\nהיפים ביותר.",
  "hi": "फिर भी यह सबसे सुंदर\nफ्रैक्टल में से एक है।",
  "hy": "բայց ամենագեղեցիկ ֆրակտալներից\nմեկն է։",
  "id": "tetapi merupakan salah satu fraktal\npaling indah.",
  "is": "en er einn fegursti\nfraktallinn.",
  "ja": "最も美しいフラクタルの\n一つです。",
  "ko": "가장 아름다운 프랙탈 중\n하나입니다.",
  "nl": "maar het is een van de\nmooiste fractals.",
  "pl": "a mimo to jest jednym\nz najpiękniejszych fraktali.",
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
await xaos.setView({ x: "-0", y: "0", span: 3.000000000000e-01 });
await xaos.waitComplete();
overlay.display();
await xaos.setView({ x: "0.0", y: "0.0", span: 3.000000000000e-01 });
overlay.setSubtitle({
  "en": "Since the Mandelbrot set is a fractal,",
  "cs": "Protože je soběpodobná,",
  "de": "Weil die Mandelbrotmenge ein Fraktal ist,",
  "es": "Puesto que el conjunto Mandelbrot\nes un fractal,",
  "fr": "Comme l'ensemble de Mandelbrot\nest une fractale",
  "hu": "Mivel a Mandelbrot-halmaz fraktál,",
  "it": "Dato che l'insieme di Mandelbrot\nè un frattale,",
  "pt": "Visto que ele é um fractal,",
  "ro": "Deoarece multimea Mandelbrot este un\nfractal,",
  "ru": "Поскольку множество Мандельброта является фракталом,",
  "ar": "بما أن مجموعة Mandelbrot فركتل،",
  "bn": "যেহেতু Mandelbrot সেট একটি ফ্র্যাক্টাল,",
  "he": "מכיוון שקבוצת מנדלברוט היא פרקטל,",
  "hi": "चूँकि मैंडलब्रॉट सेट एक फ्रैक्टल है,",
  "hy": "Քանի որ Mandelbrot-ի բազմությունը\nֆրակտալ է,",
  "id": "Karena himpunan Mandelbrot adalah\nsebuah fraktal,",
  "is": "Þar sem Mandelbrot-mengið er fraktall",
  "ja": "マンデルブロ集合は\nフラクタルなので、",
  "ko": "만델브로트 집합은 프랙탈이므로,",
  "nl": "Omdat de Mandelbrot-verzameling\neen fractal is,",
  "pl": "Ponieważ zbiór Mandelbrota jest fraktalem,",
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
await xaos.morphView({ x: "-0.75", y: "0", span: 2.500000000000e+00 }, { duration: 5.000, easing: ease.smoothInOut });
overlay.display();
await xaos.waitComplete();
overlay.setSubtitle({
  "en": "its boundaries contain",
  "cs": "hranice množiny obsahují",
  "de": "enthalten ihre Randbereiche",
  "es": "sus límites contienen",
  "fr": "ses frontières recèlent des",
  "hu": "a határán",
  "it": "i suoi contorni contengono",
  "pt": "seus perímetros contém",
  "ro": "granitele sale contin",
  "ru": "его границы содержат",
  "ar": "فإن حدودها تحتوي على",
  "bn": "এর সীমানায় লুকিয়ে থাকে",
  "he": "גבולותיה מכילים",
  "hi": "इसकी सीमाओं में होते हैं",
  "hy": "նրա սահմանները պարունակում են",
  "id": "batas-batasnya mengandung",
  "is": "innihalda jaðrar þess",
  "ja": "その境界には",
  "ko": "그 경계에는",
  "nl": "bevatten haar randen",
  "pl": "jego brzeg zawiera",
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
  "cs": "miniaturní kopie celku",
  "de": "verkleinerte Kopien der Gesamtmenge.",
  "es": "pequeñas copias del conjunto\ncompleto.",
  "fr": "copies en miniature de\nl'ensemble complet",
  "hu": "a teljes halmaz miniatűr\nmásai láthatók.",
  "it": "copie in miniatura\ndell'intero insieme.",
  "pt": "minicópias de\ntodo o conjunto.",
  "ro": "copii in miniatura a intregii\nmultimi.",
  "ru": "миниатюрные копии\nвсего множества.",
  "ar": "نسخ مصغّرة من\nالمجموعة بأكملها.",
  "bn": "সম্পূর্ণ সেটের ছোট ছোট\nপ্রতিলিপি।",
  "he": "עותקים זעירים של\nהקבוצה כולה.",
  "hi": "पूरे सेट की\nनन्ही प्रतियाँ।",
  "hy": "ամբողջ բազմության մանրակերտ\nպատճեններ։",
  "id": "salinan miniatur dari\nkeseluruhan himpunan.",
  "is": "smækkaðar eftirmyndir af\nöllu menginu.",
  "ja": "集合全体のミニチュアコピーが\n含まれています。",
  "ko": "전체 집합의 작은 복사본들이\n포함되어 있습니다.",
  "nl": "miniatuurkopieën van\nde gehele verzameling.",
  "pl": "miniaturowe kopie\ncałego zbioru.",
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
  "cs": "Toto je největší kopie.\nPouze přibližně 50krát zmenšená",
  "de": "Dies ist die größte davon,\nnur ungefähr 50 mal kleiner.",
  "es": "Esta es la más grande, aprox.\n50 veces más pequeña que el\nconjunto original.",
  "fr": "celui-ci est le plus grand,\nà peu près 50 fois plus petit.",
  "hu": "Ez közülük a legnagyobb.\nKb. 50-szer kisebb\na teljes halmaz méreténél.",
  "it": "Questa è la copia più grande, circa 50\nvolte più piccola dell'intero insieme.",
  "pt": "Este é o maior, cerca de 50\nvezes menor que o conjunto todo.",
  "ro": "Aceasta este cea mai mare, cam de\n50 de ori mai mica decat intreaga\nmultime.",
  "ru": "Этот самый большой, примерно в\n50 раз меньше, чем всё множество.",
  "ar": "هذه هي أكبرها، أصغر بنحو 50\nمرة من المجموعة الكاملة.",
  "bn": "এটিই সবচেয়ে বড়টি, পুরো সেটের\nতুলনায় প্রায় 50 গুণ ছোট।",
  "he": "זהו הגדול שבהם, קטן בערך\nפי 50 מהקבוצה כולה.",
  "hi": "यह सबसे बड़ी है, जो पूरे सेट से\nलगभग 50 गुना छोटी है।",
  "hy": "Սա ամենամեծն է՝ ամբողջ\nբազմությունից մոտ 50 անգամ փոքր։",
  "id": "Ini yang terbesar, sekitar 50 kali\nlebih kecil dari himpunan utuhnya.",
  "is": "Þetta er sú stærsta, um það bil 50\nsinnum minni en allt mengið.",
  "ja": "これが最大のもので、全体の\n約50分の1の大きさです。",
  "ko": "이것이 가장 큰 복사본으로,\n전체의 약 50분의 1 크기입니다.",
  "nl": "Dit is de grootste, ongeveer 50 keer\nkleiner dan de hele verzameling.",
  "pl": "To największa z nich — około 50\nrazy mniejsza od całego zbioru.",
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
  "cs": "Mandelbrotova množina není\nčistě soběpodobná",
  "de": "Weil die Mandelbrotmenge nicht\nstrikt selbstähnlich ist,",
  "es": "El conjunto Mandelbrot no es\ncompletamente autosimilar,",
  "fr": "Comme l'ensemble de Mandelbrot\nn'est pas strictement auto-similaire",
  "hu": "A Mandelbrot-halmaz\nnem teljesen önhasonló:",
  "it": "L'insieme di Mandelbrot non è\ncompletamente autosomigliante,",
  "pt": "O conjunto Mandelbrot não é\ncompletamente autossemelhante,",
  "ro": "Multimea Mandelbrot nu este complet\nauto-similara,",
  "ru": "Множество Мандельброта\nне совсем самоподобно,",
  "ar": "مجموعة Mandelbrot ليست\nمتشابهة ذاتياً بشكل تام،",
  "bn": "Mandelbrot সেট পুরোপুরি\nস্ব-সদৃশ নয়,",
  "he": "קבוצת מנדלברוט אינה בעלת\nדמיון עצמי מוחלט,",
  "hi": "मैंडलब्रॉट सेट पूरी तरह\nस्व-समान नहीं है,",
  "hy": "Mandelbrot-ի բազմությունը լիովին\nինքնանման չէ,",
  "id": "Himpunan Mandelbrot tidak sepenuhnya\nmirip diri,",
  "is": "Mandelbrot-mengið er ekki\nað öllu leyti sjálfslíkt,",
  "ja": "マンデルブロ集合は\n完全に自己相似ではないため、",
  "ko": "만델브로트 집합은 완전히\n자기 유사하지는 않기 때문에,",
  "nl": "De Mandelbrot-verzameling is niet\nvolledig zelfgelijkend,",
  "pl": "Zbiór Mandelbrota nie jest\nw pełni samopodobny,",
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
  "cs": "Každá miniaturní kopie\nse liší",
  "de": "sind alle diese Mini-Kopien verschieden.",
  "es": "luego cada copia pequeña es\ndiferente.",
  "fr": "chaque copie est subtilement\ndifférente de l'originale",
  "hu": "minden miniatűr kópia\negy kicsit más.",
  "it": "quindi ogni copia in miniatura\nrisulta diversa.",
  "pt": "então cada minicópia\né diferente.",
  "ro": "astfel incat fiecare copie in\nminiatura este diferita.",
  "ru": "поэтому каждая миниатюрная\nкопия отличается.",
  "ar": "لذا فإن كل نسخة\nمصغّرة مختلفة.",
  "bn": "তাই প্রতিটি ছোট প্রতিলিপিই\nআলাদা রকমের।",
  "he": "ולכן כל עותק זעיר\nהוא שונה.",
  "hi": "इसलिए प्रत्येक नन्ही प्रति\nअलग होती है।",
  "hy": "ուստի յուրաքանչյուր մանրակերտ\nպատճեն տարբերվում է։",
  "id": "sehingga setiap salinan miniatur\nberbeda satu sama lain.",
  "is": "svo hver smámynd\ner öðruvísi.",
  "ja": "それぞれのミニチュアコピーは\n少しずつ異なります。",
  "ko": "각각의 작은 복사본이\n조금씩 다릅니다.",
  "nl": "dus elke miniatuurkopie\nis anders.",
  "pl": "więc każda miniaturowa\nkopia jest inna.",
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
  "cs": "Tato je 76000krát menší",
  "de": "Diese ist 76000 mal kleiner.",
  "es": "Este es 76000 veces más pequeño\nque el completo.",
  "fr": "Celle-ci est 76000 fois plus petite.",
  "hu": "Ez itt kb. 76000-szer\nkisebb a teljes halmaznál.",
  "it": "Questa è circa 76.000 volte\npiù piccola di tutto l'intero.",
  "pt": "Esta é aproximadamente 76,000 vezes\nmenor que o conjunto.",
  "ro": "Aceasa este cam de 76,000 de ori\nmai mica decat intregul.",
  "ru": "Этот примерно в 76000\nраз меньше целого.",
  "ar": "هذه النسخة أصغر بنحو 76,000\nمرة من الكل.",
  "bn": "এটি পুরো সেটের চেয়ে প্রায়\n76,000 গুণ ছোট।",
  "he": "העותק הזה קטן בערך\nפי 76,000 מהשלם.",
  "hi": "यह वाली पूरे सेट से लगभग\n76,000 गुना छोटी है।",
  "hy": "Սա ամբողջ բազմությունից մոտ\n76,000 անգամ փոքր է։",
  "id": "Yang ini sekitar 76.000 kali lebih kecil\ndari keseluruhannya.",
  "is": "Þessi er um það bil 76.000 sinnum\nminni en heildin.",
  "ja": "これは全体の約76,000分の1の\n大きさです。",
  "ko": "이것은 전체의 약 76,000분의 1\n크기입니다.",
  "nl": "Deze is ongeveer 76.000 keer\nkleiner dan het geheel.",
  "pl": "Ta jest około 76 000 razy\nmniejsza od całości.",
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
  "cs": "Kopie z jiných částí\njsou odlišnější.",
  "de": "Kopien in anderen Bereichen der Menge\nweisen größere Unterschiede auf.",
  "es": "Otras copias en las distintas \npartes del conjunto difieren más.",
  "fr": "Des copies situées ailleurs peuvent\ndifférer encore plus",
  "hu": "A halmaz más és más\nrészén az eltérések is\nkülönfélék lehetnek.",
  "it": "Altre copie, che si trovano in zone\ndiverse dell'insieme, sono ancora\npiù differenti.",
  "pt": "Cópias em partes diferentes\ndo conjunto diferem ainda mais.",
  "ro": "Copii din diferite zone ale\nmultimii difera si mai mult.",
  "ru": "Копии в разных частях\nмножества отличаются больше.",
  "ar": "النسخ في أجزاء مختلفة\nمن المجموعة تختلف أكثر.",
  "bn": "সেটের ভিন্ন ভিন্ন অংশের প্রতিলিপিগুলো\nআরও বেশি ভিন্ন হয়।",
  "he": "עותקים בחלקים שונים\nשל הקבוצה שונים יותר זה מזה.",
  "hi": "सेट के अलग-अलग हिस्सों की प्रतियाँ\nअधिक भिन्न होती हैं।",
  "hy": "Բազմության տարբեր մասերի\nպատճեններն ավելի շատ են տարբերվում։",
  "id": "Salinan di bagian berbeda dari himpunan\nmemiliki perbedaan lebih besar.",
  "is": "Eftirmyndir á ólíkum stöðum\ní menginu eru ólíkari.",
  "ja": "別の場所にあるコピーほど\n違いが大きくなります。",
  "ko": "서로 다른 영역에 있는 복사본일수록\n차이가 더 큽니다.",
  "nl": "Kopieën in verschillende delen van\nde verzameling verschillen meer.",
  "pl": "Kopie w różnych częściach\nzbioru różnią się jeszcze bardziej.",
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
  "cs": "Hranice množiny\nneobsahují pouze miniaturní\nkopie celku",
  "de": "Aber die Randbereiche enthalten\nnicht nur Kopien der Gesamtmenge.",
  "es": "Los límites no sólo contienen\ncopias del conjunto,",
  "fr": "Les frontières ne contiennent pas que\ndes copies de l'ensemble, mais aussi",
  "hu": "A halmaz határán nem csak\na teljes halmaz másait\nfigyelhetjük meg,",
  "it": "I contorni non contengono solamente\ncopie dell'intero insieme,",
  "pt": "Os perímetros não contém apenas\ncópias de todo o conjunto,",
  "ro": "Granitele nu contin doar copii ale\nintregii multimi,",
  "ru": "Границы не только содержат\nкопии всего множества,",
  "ar": "الحدود لا تحتوي فقط على\nنسخ من المجموعة الكاملة،",
  "bn": "সীমানায় শুধু পুরো সেটের\nপ্রতিলিপিই থাকে না,",
  "he": "הגבולות אינם מכילים רק\nעותקים של הקבוצה כולה,",
  "hi": "सीमाओं में केवल पूरे सेट की\nप्रतियाँ ही नहीं हैं,",
  "hy": "Սահմանները պարունակում են ոչ միայն\nամբողջ բազմության պատճեններ,",
  "id": "Batas-batasnya tidak hanya berisi\nsalinan dari seluruh himpunan,",
  "is": "Jaðrarnir innihalda ekki aðeins\neftirmyndir af öllu menginu,",
  "ja": "境界には集合全体の\nコピーだけでなく、",
  "ko": "경계에는 전체 집합의\n복사본뿐만 아니라,",
  "nl": "De randen bevatten niet alleen kopieën\nvan de gehele verzameling,",
  "pl": "Brzeg zawiera nie tylko\nkopie całego zbioru,",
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
  "cs": "Ale i nekonečné množství\njiných tvarů",
  "de": "Sie enthalten auch unendliche\nVariationen verschiedener Ornamente.",
  "es": "sino una verdadera variedad de\nfiguras diferentes.",
  "fr": "des variations infinies de \ndiverses structures",
  "hu": "hanem ténylegesen végtelen sok\nlényegesen különböző formát!",
  "it": "ma una vera e propria varietà infinita\ndi forme differenti.",
  "pt": "como também uma variedade infinita\nde formas diferentes.",
  "ro": "ci o varietate cu adevarat infinita\nde forme diferite.",
  "ru": "но действительно бесконечное\nразнообразие различных форм.",
  "ar": "بل على تنوّع لا نهائي حقاً\nمن الأشكال المختلفة.",
  "bn": "বরং থাকে ভিন্ন ভিন্ন আকারের\nসত্যিই এক অসীম বৈচিত্র্য।",
  "he": "אלא מגוון אינסופי באמת\nשל צורות שונות.",
  "hi": "बल्कि अलग-अलग आकृतियों की\nवास्तव में अनंत विविधता है।",
  "hy": "այլև տարբեր ձևերի իսկապես անվերջ\nբազմազանություն։",
  "id": "tetapi juga keragaman bentuk yang\nbenar-benar tak terhingga.",
  "is": "heldur óendanlega fjölbreytni\naf ólíkum formum.",
  "ja": "まさに無限に多様な形が\n含まれています。",
  "ko": "실로 무한히 다양한 형태가\n담겨 있습니다.",
  "nl": "maar een werkelijk oneindige\nvariatie aan verschillende vormen.",
  "pl": "ale prawdziwie nieskończoną\nróżnorodność kształtów.",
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
  "cs": "Některé jsou neuvěřitelně\npodobné těm z přírody",
  "de": "Einige davon ähneln in überraschender\nWeise Formen, wie man sie in der Natur\nvorfindet.",
  "es": "Algunas de ellas son sorprendentemente\nsimilares a aquellas encontradas en la\nnaturaleza:",
  "fr": "Certaines sont étonnamment\nproches de formes naturelles",
  "hu": "Néhány közülük meglepően\nhasonlít természeti képződményekre:",
  "it": "Alcune di queste sono sorprendentemente\nsimili a quelle presenti in natura:",
  "pt": "Algumas delas são surpreendentemente\nsimilares às formas da natureza:",
  "ro": "Unele dintre acestea seamana\nsurprinzator cu cele gasite in natura:",
  "ru": "Некоторые из них удивительно\nпохожи на те, что встречаются в природе:",
  "ar": "بعضها يشبه بشكل مدهش\nما يوجد في الطبيعة:",
  "bn": "এর কিছু কিছু প্রকৃতির বস্তুর সাথে\nবিস্ময়করভাবে মিলে যায়:",
  "he": "חלקן דומות באופן מפתיע\nלאלה שבטבע:",
  "hi": "उनमें से कुछ आश्चर्यजनक रूप से\nप्रकृति जैसी लगती हैं:",
  "hy": "Դրանցից մի քանիսը զարմանալիորեն\nնման են բնությանը.",
  "id": "Sebagian sangat mirip dengan bentuk\nyang ditemukan di alam:",
  "is": "Sum þeirra líkjast furðulega vel\nformum úr náttúrunni:",
  "ja": "その中には自然界のものと\n驚くほど似た形もあります。",
  "ko": "그중에는 자연 속 모습과\n놀라울 만큼 닮은 것도 있습니다:",
  "nl": "Sommige lijken verrassend veel op\nvormen uit de natuur:",
  "pl": "Niektóre są zaskakująco podobne\ndo tych z przyrody:",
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
  "cs": "Vypadají jako stromy,",
  "de": "Sie können dort Bäume,",
  "es": "puedes ver árboles,",
  "fr": "cela ressemble à des arbres",
  "hu": "láthatunk fákat,",
  "it": "si vedono alberi,",
  "pt": "você pode ver árvores,",
  "ro": "puteti vedea copaci,",
  "ru": "вы можете видеть деревья,",
  "ar": "يمكنك رؤية أشجار،",
  "bn": "আপনি দেখতে পাবেন গাছ,",
  "he": "אפשר לראות עצים,",
  "hi": "आप पेड़ देख सकते हैं,",
  "hy": "կարող եք տեսնել ծառեր,",
  "id": "Anda dapat melihat pohon,",
  "is": "þú getur séð tré,",
  "ja": "木や、",
  "ko": "나무,",
  "nl": "je ziet bomen,",
  "pl": "można zobaczyć drzewa,",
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
  "cs": "řeky a jezera,",
  "de": "Flüsse und Seen,",
  "es": "rios con lagos,",
  "fr": "des rivières et des lacs",
  "hu": "folyókat tavakkal,",
  "it": "fiumi con laghi,",
  "pt": "rios com lagos,",
  "ro": "rauri cu lacuri,",
  "ru": "реки с озёрами,",
  "ar": "وأنهار مع بحيرات،",
  "bn": "হ্রদসহ নদী,",
  "he": "נהרות עם אגמים,",
  "hi": "झीलों वाली नदियाँ,",
  "hy": "գետեր և լճեր,",
  "id": "sungai dengan danau,",
  "is": "ár með vötnum,",
  "ja": "湖のある川、",
  "ko": "호수가 있는 강,",
  "nl": "rivieren met meren,",
  "pl": "rzeki z jeziorami,",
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
  "cs": "galaxie",
  "de": "Galaxien",
  "es": "galaxias,",
  "fr": "des galaxies",
  "hu": "galaxisokat",
  "it": "galassie",
  "pt": "galáxias,",
  "ro": "galaxii,",
  "ru": "галактики,",
  "ar": "ومجرات،",
  "bn": "ছায়াপথ,",
  "he": "גלקסיות,",
  "hi": "आकाशगंगाएँ,",
  "hy": "գալակտիկաներ",
  "id": "galaksi,",
  "is": "vetrarbrautir,",
  "ja": "銀河、",
  "ko": "은하,",
  "nl": "sterrenstelsels",
  "pl": "galaktyki",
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
await xaos.setFilter("palette", true);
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
  "cs": "nebo vodopády",
  "de": "und Wasserfälle finden.",
  "es": "y cascadas.",
  "fr": "et des chutes d'eau",
  "hu": "és vízeséseket.",
  "it": "e cascate.",
  "pt": "e quedas d'água.",
  "ro": "si cascade.",
  "ru": "и водопады.",
  "ar": "وشلالات.",
  "bn": "আর জলপ্রপাত।",
  "he": "ומפלי מים.",
  "hi": "और झरने।",
  "hy": "և ջրվեժներ։",
  "id": "dan air terjun.",
  "is": "og fossa.",
  "ja": "滝などが見られます。",
  "ko": "그리고 폭포도 볼 수 있습니다.",
  "nl": "en watervallen.",
  "pl": "i wodospady.",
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
await xaos.setFilter("palette", false);
await xaos.setPalette({ cycleEnabled: false });
await xaos.setPalette({ algo: "xaos-0", seed: 155652149, phase: 0.0000 });
await xaos.setMaxIterations(127);
await xaos.setColoring({ in: "zero" });
await xaos.setView({ x: "0.19232992", y: "0.59284158", span: 1.547890100000e-04 });
overlay.setSubtitle({
  "en": "The Mandelbrot set also contains many\ncompletely novel shapes.",
  "cs": "Obsahuje ale i naprosto nové tvary",
  "de": "Das Fraktal enthält auch Formen\nohne jede Entsprechung.",
  "es": "El conjunto Mandelbrot también\ncontiene figuras completamente \nnuevas.",
  "fr": "l'ensemble contient de nombreuses\nformes complètement originales",
  "hu": "A Mandelbrot-halmaz egyes\nrészletei sci-fi novellák hőseire\nis emlékeztethetnek...",
  "it": "L'insieme di Mandelbrot contiene anche\nmolte forme fiabesche.",
  "pt": "O onjunto Mandelbrot também contem\nformas completamente fora do comum.",
  "ro": "Multimea Mandelbrot contine si multe forme\ncomplet noi.",
  "ru": "Множество Мандельброта также\nсодержит много совершенно новых форм.",
  "ar": "كما تحتوي مجموعة Mandelbrot على\nالعديد من الأشكال المبتكرة تماماً.",
  "bn": "Mandelbrot সেটে সম্পূর্ণ নতুন\nধরনের আরও অনেক আকারও রয়েছে।",
  "he": "קבוצת מנדלברוט מכילה גם צורות\nרבות חדשות לחלוטין.",
  "hi": "मैंडलब्रॉट सेट में कई बिल्कुल\nनई आकृतियाँ भी शामिल हैं।",
  "hy": "Mandelbrot-ի բազմությունը պարունակում\nէ նաև բազմաթիվ լիովին նոր ձևեր։",
  "id": "Himpunan Mandelbrot juga mengandung\nbanyak bentuk yang benar-benar baru.",
  "is": "Mandelbrot-mengið geymir einnig mörg\nalveg nýstárleg form.",
  "ja": "さらにマンデルブロ集合には、\nまったく新しい未知の形も\n数多く含まれています。",
  "ko": "또한 만델브로트 집합에는\n완전히 새로운 형태도 많습니다.",
  "nl": "De Mandelbrot-verzameling bevat ook\nveel volstrekt nieuwe vormen.",
  "pl": "Zbiór Mandelbrota zawiera też wiele\nzupełnie nowych kształtów.",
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
await xaos.reset();
await xaos.setSolidGuessRange(65536);
await xaos.setPalette({ algo: "xaos-1", seed: 1449951317, phase: 0.0000 });
await xaos.setView({ x: "-0.22311", y: "-0.018983", span: 5.477900000000e-01 });
overlay.setSubtitle({
  "en": "An introduction to fractals\n\nChapter 2-Julia",
  "cs": "Úvod do fraktálů\n\nČást druhá - Juliova množina",
  "de": "Fraktale - Eine Einführung\n\nKapitel 2 - Julia",
  "es": "Una introducción a los fractales\n\nCapítulo 2 - Conjuntos Julia",
  "fr": "An introduction to fractals",
  "hu": "Bevezetés a fraktálok világába\n\n2. fejezet\nJulia-halmazok",
  "it": "Una introduzione ai frattali\n\nCapitolo 2-Julia",
  "pt": "Uma introdução aos fractais\n\nChapter 2-Julia",
  "ro": "Fractali - O introducere\n\nCapitolul 2-Julia",
  "ru": "Введение в фракталы\n\nГлава 2-Жюлиа",
  "ar": "مقدمة في الفركتلات\n\nالفصل 2 - مجموعة Julia",
  "bn": "ফ্র্যাক্টালের পরিচিতি\n\nঅধ্যায় ২ - Julia",
  "he": "מבוא לפרקטלים\n\nפרק 2 - ז'וליה",
  "hi": "फ्रैक्टल का परिचय\n\nअध्याय 2 - जूलिया",
  "hy": "Ներածություն ֆրակտալների մասին\n\nԳլուխ 2 - Julia",
  "id": "Pengantar fraktal\n\nBab 2 - Julia",
  "is": "Kynning á fraktölum\n\n2. kafli – Julia",
  "ja": "フラクタル入門\n\n第2章 - ジュリア集合",
  "ko": "프랙탈 입문\n\n2장 - 줄리아",
  "nl": "Een inleiding tot fractals\n\nHoofdstuk 2 - Julia",
  "pl": "Wprowadzenie do fraktali\n\nRozdział 2 — Julia",
  "sk": "Úvod do fraktálov\n\nKapitola 2 – Julia",
  "sr": "Увод у фрактале\n\nПоглавље 2 – Јулија (Julia)",
  "sv": "En introduktion till fraktaler\n\nKapitel 2 – Julia",
  "tr": "Fraktallara giriş\n\nBölüm 2 - Julia",
  "uk": "Вступ до фракталів\n\nРозділ 2 — Жюліа",
  "vi": "Nhập môn phân hình (fractal)\n\nChương 2 - Tập Julia",
  "zh": "分形入门\n\n第 2 章 - Julia 集",
  "zh-TW": "碎形簡介\n\n第 2 章－茱莉亞（Julia）集合",
}, { pos: "center", align: "center" });
await sleep(5.000);
overlay.display();
await xaos.morphView({ x: "-0.75", y: "0.0", span: 2.500000000000e+00 }, { duration: 2.000, easing: ease.smoothInOut });
overlay.setSubtitle({
  "en": "The Mandelbrot set is not the only\nfractal generated by the formula:\nz=z^2+c",
  "cs": "Mandelbrotova množina\nnení jediným fraktálem generovaným\nvýrazem z=z^2+c,",
  "de": "Die Mandelbrotmenge ist nicht das\neinzige Fraktal, das durch die Formel\nz=z^2+c erzeugt wird.",
  "es": "El conjunto Mandelbrot no es el\núnico fractal generado por la\nfórmula z=z^2+c.",
  "fr": "l'ensemble de Mandelbrot n'est pas\nla seule fractale générée par la\nformule z=z^2+c",
  "hu": "Nem csak a Mandelbrot-halmaz\nképlete a z=z^2+c\nformula, hanem",
  "it": "L'insieme di Mandelbrot non è l'unico\nfrattale generato dalla formula:\nz=z^2+c",
  "pt": "O conjunto Mandelbrot não é o único\nfractal gerado pela fórmula:\nz=z^2+c",
  "ro": "Multimea Mandelbrot nu este singurul\nfractal generat de formula:\nz=z^2+c",
  "ru": "Множество Мандельброта - не единственный\nфрактал, порождённый формулой\nz=z^2+c",
  "ar": "ليست مجموعة Mandelbrot الفركتل\nالوحيد المولّد بالصيغة:\nz=z^2+c",
  "bn": "এই সূত্র থেকে তৈরি হওয়া\nএকমাত্র ফ্র্যাক্টাল Mandelbrot সেট নয়:\nz=z^2+c",
  "he": "קבוצת מנדלברוט אינה הפרקטל היחיד\nהנוצר מהנוסחה:\nz=z^2+c",
  "hi": "सूत्र z=z^2+c से बनने वाला\nमैंडलब्रॉट सेट एकमात्र\nफ्रैक्टल नहीं है।",
  "hy": "Mandelbrot-ը միակ ֆրակտալը չէ,\nորը ստեղծվում է z=z^2+c բանաձևով։",
  "id": "Himpunan Mandelbrot bukan satu-satunya\nfraktal dari rumus:\nz=z^2+c",
  "is": "Mandelbrot-mengið er ekki eini\nfraktallinn sem verður til af:\nz=z^2+c",
  "ja": "公式 z=z^2+c から生成される\nフラクタルは、マンデルブロ集合\nだけではありません。",
  "ko": "공식 z=z^2+c로 생성되는 프랙탈은\n만델브로트 집합만이 아닙니다.",
  "nl": "De Mandelbrot-verzameling is niet de\nenige fractal voor de formule:\nz=z^2+c",
  "pl": "Zbiór Mandelbrota nie jest jedynym\nfraktalem generowanym przez wzór:\nz=z^2+c",
  "sk": "Mandelbrotova množina nie je jediný\nfraktál vytvorený vzorcom:\nz=z^2+c",
  "sr": "Манделбротов скуп није једини\nфрактал који ствара формула:\nz=z^2+c",
  "sv": "Mandelbrotmängden är inte den enda\nfraktalen som skapas av formeln:\nz=z^2+c",
  "tr": "z=z^2+c formülünün ürettiği tek\nfraktal Mandelbrot kümesi değildir",
  "uk": "Множина Мандельброта — не єдиний\nфрактал, що задається формулою:\nz=z^2+c",
  "vi": "Tập Mandelbrot không phải phân hình\nduy nhất được tạo bởi công thức:\nz=z^2+c",
  "zh": "Mandelbrot 集并不是公式\nz=z^2+c\n生成的唯一分形。",
  "zh-TW": "公式 z=z^2+c 所產生的碎形\n並不只有曼德布洛特集合，",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "The other is...",
  "cs": "dalším je",
  "de": "Ebenfalls berühmt sind die",
  "es": "El otro es...",
  "fr": "une autre souvent utilisée",
  "hu": "egy másiké is...",
  "it": "L'altro è...",
  "pt": "O outro é...",
  "ro": "Celalalt este...",
  "ru": "Другой...",
  "ar": "الفركتل الآخر هو...",
  "bn": "অন্যটি হলো...",
  "he": "השני הוא...",
  "hi": "दूसरा है...",
  "hy": "Մյուսը...",
  "id": "Yang lainnya adalah...",
  "is": "Hinn er...",
  "ja": "もう一つは…",
  "ko": "다른 하나는 바로...",
  "nl": "De andere is...",
  "pl": "Drugim jest...",
  "sk": "Tým ďalším je...",
  "sr": "Други је...",
  "sv": "Den andra är...",
  "tr": "Diğeri...",
  "uk": "Інший — це...",
  "vi": "Phân hình còn lại là...",
  "zh": "另一个是...",
  "zh-TW": "另一種則是……",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setFastJulia(true);
await xaos.setJuliaPreviewSeed({ re: "-0.75470740436081123169", im: "0.27208353381654335628" });
overlay.display();
overlay.setSubtitle({
  "en": "the Julia set",
  "cs": "Juliova množina",
  "de": "Juliamengen.",
  "es": "el conjunto Julia",
  "fr": "est l'ensemble de Julia",
  "hu": "...a Julia-halmazé.",
  "it": "l'insieme di Julia",
  "pt": "o conjunto Julia",
  "ro": "multimea Julia",
  "ru": "множество Жюлиа",
  "ar": "مجموعة جوليا (Julia)",
  "bn": "Julia সেট",
  "he": "קבוצת ז'וליה",
  "hi": "जूलिया सेट",
  "hy": "Julia-ի բազմությունն է",
  "id": "himpunan Julia",
  "is": "Julia-mengið",
  "ja": "ジュリア集合です。",
  "ko": "줄리아 집합입니다.",
  "nl": "de Julia-verzameling",
  "pl": "zbiór Julii.",
  "sk": "Juliova množina",
  "sr": "Јулијев скуп",
  "sv": "Juliamängden",
  "tr": "Julia kümesidir",
  "uk": "множина Жюліа.",
  "vi": "tập Julia",
  "zh": "Julia 集",
  "zh-TW": "茱莉亞（Julia）集合",
}, { pos: "bottom", align: "center" });
await sleep(3.000);
overlay.display();
overlay.setSubtitle({
  "en": "There is not just one Julia set,",
  "cs": "Zajímavé je, že není\npouze jediná taková množina,",
  "de": "Interessant an ihnen ist, dass es\nnicht nur eine einzige Juliamenge gibt,",
  "es": "No hay un único conjunto \nJulia,",
  "fr": "il existe non pas un\nseul ensemble de Julia,",
  "hu": "Nem csupán egy Julia-halmaz létezik,",
  "it": "Non esiste un unico insieme di Julia,",
  "pt": "Não há apenas um conjunto Julia,",
  "ro": "Nu este doar o singura multime Julia,",
  "ru": "Существует не только одно множество Жюлиа,",
  "ar": "لا توجد مجموعة Julia واحدة فقط،",
  "bn": "শুধু একটি Julia সেটই নেই,",
  "he": "אין רק קבוצת ז'וליה אחת,",
  "hi": "केवल एक जूलिया सेट नहीं है,",
  "hy": "Գոյություն չունի միայն մեկ Julia\nբազմություն,",
  "id": "Tidak hanya ada satu himpunan Julia,",
  "is": "Það er ekki til bara eitt Julia-mengi,",
  "ja": "ジュリア集合は\n一つだけではなく、",
  "ko": "줄리아 집합은 하나만\n있는 것이 아니라,",
  "nl": "Er is niet slechts één\nJulia-verzameling,",
  "pl": "Nie istnieje tylko jeden zbiór Julii,",
  "sk": "Neexistuje len jedna\nJuliova množina,",
  "sr": "Не постоји само један\nЈулијев скуп,",
  "sv": "Det finns inte bara en Juliamängd,",
  "tr": "Yalnızca tek bir Julia kümesi yoktur,",
  "uk": "Існує не одна множина Жюліа,",
  "vi": "Không chỉ có một tập Julia,",
  "zh": "Julia 集不止一个，",
  "zh-TW": "茱莉亞集合不只一個，",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "but an infinite\nvariety of them.",
  "cs": "ale je jich hned\nnekonečně mnoho",
  "de": "sondern unendlich viele Variationen.",
  "es": "sino una variedad infinita\nde ellos.",
  "fr": "mais une infinité de variations",
  "hu": "hanem végtelen sok.",
  "it": "ma ce ne sono un'infinita\nvarietà.",
  "pt": "mas uma variedade\ninfinita deles.",
  "ro": "ci o varietate infinita de\nmultimi Julia.",
  "ru": "но их бесконечное\nразнообразие.",
  "ar": "بل تنوّع لا نهائي\nمنها.",
  "bn": "এর অসীম বৈচিত্র্য\nরয়েছে।",
  "he": "אלא מגוון אינסופי\nשלהן.",
  "hi": "बल्कि इनकी अनंत\nविविधता है।",
  "hy": "այլ դրանց անվերջ\nբազմազանություն։",
  "id": "melainkan ragam yang tak terhingga.",
  "is": "heldur óendanlegur fjöldi\nþeirra.",
  "ja": "無限に多様な種類が\n存在します。",
  "ko": "무한히 다양한 종류가\n존재합니다.",
  "nl": "maar een oneindige variatie.",
  "pl": "lecz nieskończona\nich różnorodność.",
  "sk": "ale nekonečné množstvo\nich variantov.",
  "sr": "већ бесконачна разноликост\nњих.",
  "sv": "utan en oändlig mängd\nolika varianter.",
  "tr": "sonsuz çeşitlilikte\nJulia kümesi vardır.",
  "uk": "а нескінченна\nїх різноманітність.",
  "vi": "mà có vô số dạng\nkhác nhau.",
  "zh": "而是有无穷无尽的种类。",
  "zh-TW": "而是有無窮多種變化。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "Each is constructed from a \"seed\",",
  "cs": "Každá se liší pouze jednou hodnotou",
  "de": "Sie alle unterscheiden sich nur\nim Startwert der Formel,",
  "es": "Cada uno es construido a partir\nde una \"semilla\",",
  "fr": "et chacune diffère juste du\nnombre complexe qui leur sert\nde valeur initiale:",
  "hu": "Mindegyiket más és más \"mag\"\nsegítségével hozzuk létre,",
  "it": "Ognuno è creato partendo da un \"seme\",",
  "pt": "Cada um é construído por uma \"semente\",",
  "ro": "Fiecare se construieste dintr-o\n\"samanta\" (valoare initiala),",
  "ru": "Каждый построен из \"зерна\",",
  "ar": "تُبنى كل واحدة من \"بذرة\" (seed)،",
  "bn": "প্রতিটি তৈরি হয় একটি \"বীজ\" (seed) থেকে,",
  "he": "כל אחת נבנית מ\"זרע\",",
  "hi": "प्रत्येक एक \"सीड\" से बनता है,",
  "hy": "Յուրաքանչյուրը կառուցվում է\n«սերմից»,",
  "id": "Masing-masing dibangun dari \"benih\",",
  "is": "Hvert þeirra er gert úr „fræi“,",
  "ja": "それぞれが「シード」\nから作られます。",
  "ko": "각각은 하나의 \"시드\"로부터\n만들어지는데,",
  "nl": "Elke wordt opgebouwd uit een \"zaadpunt\",",
  "pl": "Każdy powstaje z „ziarna”,",
  "sk": "Každá vzniká zo „zárodku“ (seed),",
  "sr": "Сваки се гради из „семена“ (seed),",
  "sv": "Var och en skapas ur ett ”frö”,",
  "tr": "Her biri bir \"tohum\"dan oluşturulur;",
  "uk": "Кожна будується за «зерном»,",
  "vi": "Mỗi tập được tạo từ một \"hạt giống\",",
  "zh": "每一个都由一个“种子”构造，",
  "zh-TW": "每一個都是由一個「種子點」建構的，",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "which is a point selected \nfrom the Mandelbrot set.",
  "cs": "Bodem zvoleným v Mandelbrotově množine",
  "de": "einem Punkt aus der Mandelbrotmenge.",
  "es": "que es un punto elegido del\nconjunto Mandelbrot.",
  "fr": "un point choisi dans l'ensemble\nde Mandelbrot.",
  "hu": "a magot pedig\na Mandelbrot-halmazból választjuk.",
  "it": "che non è altro che un punto selezionato\nda un insieme di Mandelbrot.",
  "pt": "que é um ponto selecionado \ndo conjunto Mandelbrot.",
  "ro": "care este un punct selectat\ndin multimea Mandelbrot.",
  "ru": "которая является точкой, выбранной\nиз множества Мандельброта.",
  "ar": "وهي نقطة مختارة\nمن مجموعة Mandelbrot.",
  "bn": "যা Mandelbrot সেট থেকে\nবেছে নেওয়া একটি বিন্দু।",
  "he": "שהוא נקודה הנבחרת\nמתוך קבוצת מנדלברוט.",
  "hi": "जो मैंडलब्रॉट सेट से चुना गया\nएक बिंदु होता है।",
  "hy": "որը Mandelbrot-ի բազմությունից\nընտրված կետ է։",
  "id": "yaitu sebuah titik yang dipilih dari\nhimpunan Mandelbrot.",
  "is": "sem er punktur valinn úr\nMandelbrot-menginu.",
  "ja": "シードとはマンデルブロ集合から\n選ばれた1つの点です。",
  "ko": "시드는 만델브로트 집합에서\n선택한 점입니다.",
  "nl": "een punt dat is gekozen\nuit de Mandelbrot-verzameling.",
  "pl": "czyli punktu wybranego\nze zbioru Mandelbrota.",
  "sk": "čo je bod vybraný\nz Mandelbrotovej množiny.",
  "sr": "што је тачка изабрана\nиз Манделбротовог скупа.",
  "sv": "som är en punkt vald ur\nMandelbrotmängden.",
  "tr": "bu, Mandelbrot kümesinden seçilen\nbir noktadır.",
  "uk": "тобто точкою, вибраною\nу множині Мандельброта.",
  "vi": "là một điểm được chọn\ntừ tập Mandelbrot.",
  "zh": "也就是从 Mandelbrot 集中\n选取的一个点。",
  "zh-TW": "也就是在曼德布洛特集合上\n選取的一個點。",
}, { pos: "bottom", align: "center" });
const _ln1049 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ffe182" });
const _ln1050 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ffe182" });
const _ln1051 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ffe182" });
const _ln1052 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ffe182" });
await Promise.all([
  _ln1049.morphTo({ mode: "complex", x1: "-0.788041", y1: "0.23875", x2: "-0.788041", y2: "0.305417" }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln1050.morphTo({ mode: "complex", x1: "-0.788041", y1: "0.305417", x2: "-0.721374", y2: "0.305417" }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln1051.morphTo({ mode: "complex", x1: "-0.788041", y1: "0.23875", x2: "-0.721374", y2: "0.23875" }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln1052.morphTo({ mode: "complex", x1: "-0.721374", y1: "0.305417", x2: "-0.721374", y2: "0.23875" }, { duration: 0.500, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
overlay.setSubtitle({
  "en": "The Mandelbrot set can be seen\nas a map of various Julia sets.",
  "cs": "Mandelbrotova množina je\nvpodstatě mapa Juliových množin.",
  "de": "Man kann die Mandelbrotmenge\nals Karte der Juliamengen betrachten.",
  "es": "El conjunto Mandelbrot puede\nconsiderarse como un mapa de varios\nconjuntos Julia.",
  "fr": "la fractale de Mandelbrot peut être vue\ncomme une carte des Julias",
  "hu": "A Mandelbrot-halmaz úgy is\ntekinthető, mint különböző\nJulia-halmazok térképe.",
  "it": "L'insieme di Mandelbrot può essere visto\ncome una mappa di vari insiemi di Julia.",
  "pt": "O conjunto Mandelbrot pode ser visto\ncomo um mapa de vários conjuntos Julia.",
  "ro": "Multimea Mandelbrot poate fi vazuta\nca o harta formata din mai multe\nmultimi Julia.",
  "ru": "Множество Мандельброта можно\nрассматривать как карту различных\nмножеств Жюлиа.",
  "ar": "يمكن النظر إلى مجموعة Mandelbrot\nكخريطة لمجموعات Julia المختلفة.",
  "bn": "Mandelbrot সেটকে বিভিন্ন Julia সেটের\nএকটি মানচিত্র হিসেবে দেখা যায়।",
  "he": "אפשר לראות בקבוצת מנדלברוט\nמפה של קבוצות ז'וליה שונות.",
  "hi": "मैंडलब्रॉट सेट को विभिन्न जूलिया\nसेट के मानचित्र जैसा देखा जा सकता है।",
  "hy": "Mandelbrot-ի բազմությունը կարելի է\nդիտել որպես տարբեր Julia\nբազմությունների քարտեզ։",
  "id": "Himpunan Mandelbrot dapat dilihat\nsebagai peta berbagai himpunan Julia.",
  "is": "Líta má á Mandelbrot-mengið sem\nkort af ólíkum Julia-mengjum.",
  "ja": "マンデルブロ集合は、\nさまざまなジュリア集合の\n地図と見ることができます。",
  "ko": "만델브로트 집합은 다양한\n줄리아 집합의 지도로 볼 수 있습니다.",
  "nl": "De Mandelbrot-verzameling kan worden\ngezien als een kaart van Julia-sets.",
  "pl": "Zbiór Mandelbrota można traktować\njako mapę różnych zbiorów Julii.",
  "sk": "Mandelbrotovu množinu možno vnímať\nako mapu rôznych Juliových množín.",
  "sr": "Манделбротов скуп се може схватити\nкао мапа разних Јулијевих скупова.",
  "sv": "Mandelbrotmängden kan ses som en\nkarta över olika Juliamängder.",
  "tr": "Mandelbrot kümesi çeşitli Julia\nkümelerinin bir haritası olarak\ngörülebilir.",
  "uk": "Множину Мандельброта можна вважати\nмапою різних множин Жюліа.",
  "vi": "Tập Mandelbrot có thể được xem\nnhư bản đồ của các tập Julia.",
  "zh": "Mandelbrot 集可以被看作\n各种 Julia 集的地图。",
  "zh-TW": "曼德布洛特集合可以被視為\n各種茱莉亞集合的地圖。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.setSubtitle({
  "en": "Points inside the Mandelbrot set\ncorrespond to Julias with large\nconnected black areas,",
  "cs": "Body uvnitř množiny mají\nJuliovy množiny velké a spojité",
  "de": "Punkte im Innern der Menge entsprechen\nJuliamengen mit großen geschlossenen\nschwarzen Flächen.",
  "es": "Puntos dentro del conjunto\nMandelbrot corresponden a Julias con grandes\náreas negras conexas,",
  "fr": "les points à l'intérieur forment des\nJulias avec de grandes zones sombres",
  "hu": "A Mandelbrot-halmaz belső\nmag-pontjaihoz olyan Julia-halmazok\ntartoznak, melyeknek nagy,\nösszefüggő fekete területeik vannak.",
  "it": "Punti interni all'insieme di Mandelbrot\ncorrispondono a insiemi di Julia\ncon grandi aree nere connesse,",
  "pt": "Os pontos internos do conjunto Mandelbrot\ncorrespondem aos Julia com grandes\náreas negras conectadas,",
  "ro": "Puncte din interiorul multimii\nMandelbrot corespund multimilor Julia\ncu zone negre mari conectate intre ele,",
  "ru": "Точки внутри множества Мандельброта\nсоответствуют Жюлиа с большими\nсвязанными чёрными областями,",
  "ar": "النقاط داخل مجموعة Mandelbrot\nتقابل مجموعات Julia ذات مساحات\nسوداء كبيرة ومتصلة،",
  "bn": "Mandelbrot সেটের ভেতরের বিন্দুগুলো\nবড় সংযুক্ত কালো অংশযুক্ত\nJulia সেট নির্দেশ করে,",
  "he": "נקודות בתוך קבוצת מנדלברוט\nתואמות לקבוצות ז'וליה עם\nשטחים שחורים מחוברים גדולים,",
  "hi": "मैंडलब्रॉट सेट के भीतर के बिंदु\nबड़े जुड़े हुए काले क्षेत्रों वाले\nजूलिया से मेल खाते हैं,",
  "hy": "Mandelbrot-ի ներսի կետերը\nհամապատասխանում են մեծ կապակցված\nսև տիրույթներով Julia-ներին,",
  "id": "Titik di dalam himpunan Mandelbrot\nberkorespondensi dengan Julia berarea\nhitam luas yang terhubung,",
  "is": "Punktar innan Mandelbrot-mengisins\nsvara til Julia-mengja með stórum\nsamfelldum svörtum svæðum,",
  "ja": "集合の内側の点は、\n大きく連結した黒い領域を持つ\nジュリア集合に対応し、",
  "ko": "만델브로트 집합 내부의 점은\n크게 연결된 검은 영역을 가진\n줄리아 집합에 대응하며,",
  "nl": "Punten binnen de Mandelbrot-verzameling\nhoren bij Julia's met grote\nverbonden zwarte gebieden,",
  "pl": "Punkty wewnątrz zbioru Mandelbrota\nodpowiadają zbiorom Julii o dużych,\nspójnych czarnych obszarach,",
  "sk": "Body vnútri Mandelbrotovej množiny\nzodpovedajú Juliovým množinám\ns veľkými súvislými čiernymi plochami,",
  "sr": "Тачке унутар Манделбротовог скупа\nодговарају Јулијевим скуповима са\nвеликим повезаним црним површинама,",
  "sv": "Punkter inuti Mandelbrotmängden\nmotsvarar Juliamängder med stora\nsammanhängande svarta områden,",
  "tr": "Mandelbrot kümesinin içindeki noktalar\nbüyük, bağlantılı siyah alanlara sahip\nJulia kümelerine karşılık gelir,",
  "uk": "Точки всередині множини Мандельброта\nвідповідають множинам Жюліа з великими\nзв’язними чорними областями,",
  "vi": "Các điểm bên trong tập Mandelbrot\ntương ứng với các tập Julia có\nvùng đen lớn liên thông,",
  "zh": "Mandelbrot 集内部的点\n对应于具有大块连通\n黑色区域的 Julia 集，",
  "zh-TW": "曼德布洛特集合內部的點，\n對應到具有大面積連通黑色區域的\n茱莉亞集合；",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await Promise.all([
  xaos.morphJulia({ re: "0", im: "0" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1049.morphTo({ mode: "complex", x1: "-0.0333333", y1: "-0.0333333", x2: "-0.0333333", y2: "0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1050.morphTo({ mode: "complex", x1: "-0.0333333", y1: "0.0333333", x2: "0.0333333", y2: "0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1051.morphTo({ mode: "complex", x1: "-0.0333333", y1: "-0.0333333", x2: "0.0333333", y2: "-0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1052.morphTo({ mode: "complex", x1: "0.0333333", y1: "0.0333333", x2: "0.0333333", y2: "-0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
overlay.setSubtitle({
  "en": "whereas points outside the Mandelbrot set\ncorrespond to disconnected Julias.",
  "cs": "Body vně mají Juliovy \nmnožiny nespojité",
  "de": "Punkte außerhalb der Menge entsprechen\nnicht zusammenhängenden Juliamengen.",
  "es": "mientras que los puntos fuera\ndel conjunto Mandelbrot corresponden\na Julias inconexos.",
  "fr": "à l'extérieur, cela fait\nun nuage de points",
  "hu": "A Mandelbrot-halmaz külső\npontjaihoz ún. \"nem összefüggő\"\nJulia-halmazok tartoznak.",
  "it": "mentre punti esterni all'insieme stesso\ncorrispondono a Julia non connessi.",
  "pt": "enquanto que os externos ao\nconjunto Mandelbrot\ncorrespondem aos Julia desconectados.",
  "ro": "si punctele din exteriorul multimii\nMandelbrot corespund unor multimi Julia\nneconectate.",
  "ru": "тогда как точки вне множества Мандельброта\nсоответствуют несвязному Жюлиа.",
  "ar": "بينما النقاط خارج مجموعة Mandelbrot\nتقابل مجموعات Julia منفصلة.",
  "bn": "অন্যদিকে বাইরের বিন্দুগুলো\nবিচ্ছিন্ন Julia সেট নির্দেশ করে।",
  "he": "ואילו נקודות מחוץ לה תואמות\nלקבוצות ז'וליה מנותקות.",
  "hi": "जबकि बाहर के बिंदु\nअलग-थलग (डिसकनेक्टेड) जूलिया से।",
  "hy": "իսկ դրսի կետերը՝ անկապ\nJulia բազմություններին։",
  "id": "sedangkan titik di luarnya menghasilkan\nhimpunan Julia yang terpisah-pisah.",
  "is": "en punktar utan Mandelbrot-mengisins\nsvara til ótengdra Julia-mengja.",
  "ja": "外側の点は、不連続な（ばらばらな）\nジュリア集合に対応します。",
  "ko": "외부의 점은 서로 떨어져 있는\n줄리아 집합에 대응합니다.",
  "nl": "terwijl punten erbuiten horen bij\nniet-verbonden Julia-verzamelingen.",
  "pl": "natomiast punkty na zewnątrz\nodpowiadają niespójnym zbiorom Julii.",
  "sk": "zatiaľ čo body mimo nej zodpovedajú\nnesúvislým Juliovým množinám.",
  "sr": "док тачке ван Манделбротовог скупа\nодговарају неповезаним Јулијевим\nскуповима.",
  "sv": "medan punkter utanför Mandelbrotmängden\nmotsvarar osammanhängande Juliamängder.",
  "tr": "dışındaki noktalar ise bağlantısız\nJulia kümelerine karşılık gelir.",
  "uk": "а точки ззовні множини Мандельброта\nвідповідають незв’язним множинам Жюліа.",
  "vi": "còn các điểm bên ngoài tập Mandelbrot\ntương ứng với các tập Julia rời rạc.",
  "zh": "而外部的点则对应于\n不连通的 Julia 集。",
  "zh-TW": "而曼德布洛特集合外部的點，\n則對應到互不連通的茱莉亞集合。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await Promise.all([
  xaos.morphJulia({ re: "-0.76053779069767441922", im: "-0.16250000000000001043" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1049.morphTo({ mode: "complex", x1: "-0.793871", y1: "-0.195833", x2: "-0.793871", y2: "-0.129167" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1050.morphTo({ mode: "complex", x1: "-0.793871", y1: "-0.129167", x2: "-0.727204", y2: "-0.129167" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1051.morphTo({ mode: "complex", x1: "-0.793871", y1: "-0.195833", x2: "-0.727204", y2: "-0.195833" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1052.morphTo({ mode: "complex", x1: "-0.727204", y1: "-0.129167", x2: "-0.727204", y2: "-0.195833" }, { duration: 1.000, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
overlay.setSubtitle({
  "en": "The most interesting Julias have\ntheir seed just at the boundaries of\nthe Mandelbrot set.",
  "cs": "Nejzajímavější jsou body\nna hranicích",
  "de": "Die interessantesten Juliamengen\ngehören aber zu den Randpunkten.",
  "es": "Los Julias más interesantes\ntienen su semilla en los límites del\nconjunto Mandelbrot.",
  "fr": "Les plus intéressantes sont\nsituées juste à la frontière",
  "hu": "A legérdekesebb Julia-halmazoknál\na mag-pontot a Mandelbrot-halmaz\nhatáráról választjuk.",
  "it": "Gli insiemi di Julia più interessanti\nhanno i loro semi proprio sui confini\ndell'insieme di Mandelbrot.",
  "pt": "Os Julia mais interessantes têm\nsua semente nos perímetros do\nconjunto Mandelbrot.",
  "ro": "Cele mai interesante multimi Julia\nisi au samanta (valoarea initiala)\nexact pe granita multimii Mandelbrot.",
  "ru": "Самое интересное, что Жюлиа\nимеют свои зёрна только на границах\nмножества Мандельброта.",
  "ar": "أكثر مجموعات Julia إثارة للاهتمام\nتكون بذورها عند حدود\nمجموعة Mandelbrot تماماً.",
  "bn": "সবচেয়ে আকর্ষণীয় Julia সেটগুলোর বীজ\nথাকে ঠিক Mandelbrot সেটের\nসীমানার ওপরে।",
  "he": "קבוצות ז'וליה המעניינות ביותר\nנוצרות מזרע הנמצא ממש\nעל גבולות קבוצת מנדלברוט.",
  "hi": "सबसे रोचक जूलिया सेट का सीड\nठीक मैंडलब्रॉट सेट की\nसीमाओं पर होता है।",
  "hy": "Ամենահետաքրքիր Julia-ների սերմերը\nգտնվում են հենց Mandelbrot-ի\nսահմաններին։",
  "id": "Julia paling menarik memiliki benih\ntepat di batas himpunan Mandelbrot.",
  "is": "Áhugaverðustu Julia-mengin eiga\nsitt fræ alveg við jaðar\nMandelbrot-mengisins.",
  "ja": "最も興味深いジュリア集合は、\nマンデルブロ集合の境界付近に\nシードを持っています。",
  "ko": "가장 흥미로운 줄리아 집합은\n만델브로트 집합의 경계 바로 위에\n시드를 둔 경우입니다.",
  "nl": "De interessantste Julia's hebben hun\nzaadpunt precies op de rand van\nde Mandelbrot-verzameling.",
  "pl": "Najciekawsze zbiory Julii mają\nziarno tuż przy brzegu zbioru\nMandelbrota.",
  "sk": "Najzaujímavejšie Juliove množiny\nmajú zárodok presne na hraniciach\nMandelbrotovej množiny.",
  "sr": "Најзанимљивији Јулијеви скупови\nимају семе тачно на границама\nМанделбротовог скупа.",
  "sv": "De mest intressanta Juliamängderna\nhar sitt frö precis vid kanten av\nMandelbrotmängden.",
  "tr": "En ilginç Julia kümelerinin tohumları\ntam Mandelbrot kümesinin sınırlarında\nyer alır.",
  "uk": "Найцікавіші множини Жюліа мають\nзерно просто на межі множини\nМандельброта.",
  "vi": "Những tập Julia thú vị nhất có\nhạt giống nằm ngay trên biên của\ntập Mandelbrot.",
  "zh": "最有趣的 Julia 集，\n其种子恰好位于\nMandelbrot 集的边界上。",
  "zh-TW": "最有趣的茱莉亞集合，\n其種子點正好位於\n曼德布洛特集合的邊界上。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
await xaos.setJuliaPreviewSeed({ re: "0.36700581395348844398", im: "0.025" });
const _ln1053 = overlay.addLine({ mode: "complex", x1: "0.333672", y1: "-0.00833333", x2: "0.333672", y2: "0.0583333", color: "#f5f7fc" });
const _ln1054 = overlay.addLine({ mode: "complex", x1: "0.333672", y1: "0.0583333", x2: "0.400339", y2: "0.0583333", color: "#f5f7fc" });
const _ln1055 = overlay.addLine({ mode: "complex", x1: "0.333672", y1: "-0.00833333", x2: "0.400339", y2: "-0.00833333", color: "#f5f7fc" });
const _ln1056 = overlay.addLine({ mode: "complex", x1: "0.400339", y1: "0.0583333", x2: "0.400339", y2: "-0.00833333", color: "#f5f7fc" });
await Promise.all([
  xaos.morphJulia({ re: "0.33539244186046518622", im: "-0.0125" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1053.morphTo({ mode: "complex", x1: "0.302059", y1: "-0.0458333", x2: "0.302059", y2: "0.0208333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1054.morphTo({ mode: "complex", x1: "0.302059", y1: "0.0208333", x2: "0.368726", y2: "0.0208333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1055.morphTo({ mode: "complex", x1: "0.302059", y1: "-0.0458333", x2: "0.368726", y2: "-0.0458333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1056.morphTo({ mode: "complex", x1: "0.368726", y1: "0.0208333", x2: "0.368726", y2: "-0.0458333" }, { duration: 1.000, easing: ease.smoothInOut }),
]);
await Promise.all([
  xaos.morphJulia({ re: "0.3775436046511628633", im: "-0.6125" }, { duration: 1.000, easing: ease.linear }),
  _ln1053.morphTo({ mode: "complex", x1: "0.34421", y1: "-0.645833", x2: "0.34421", y2: "-0.579167" }, { duration: 1.000, easing: ease.linear }),
  _ln1054.morphTo({ mode: "complex", x1: "0.34421", y1: "-0.579167", x2: "0.410877", y2: "-0.579167" }, { duration: 1.000, easing: ease.linear }),
  _ln1055.morphTo({ mode: "complex", x1: "0.34421", y1: "-0.645833", x2: "0.410877", y2: "-0.645833" }, { duration: 1.000, easing: ease.linear }),
  _ln1056.morphTo({ mode: "complex", x1: "0.410877", y1: "-0.579167", x2: "0.410877", y2: "-0.645833" }, { duration: 1.000, easing: ease.linear }),
]);
await Promise.all([
  xaos.morphJulia({ re: "-0.086119186046511585078", im: "-0.975" }, { duration: 1.000, easing: ease.linear }),
  _ln1053.morphTo({ mode: "complex", x1: "-0.119453", y1: "-1.00833", x2: "-0.119453", y2: "-0.941667" }, { duration: 1.000, easing: ease.linear }),
  _ln1054.morphTo({ mode: "complex", x1: "-0.119453", y1: "-0.941667", x2: "-0.0527859", y2: "-0.941667" }, { duration: 1.000, easing: ease.linear }),
  _ln1055.morphTo({ mode: "complex", x1: "-0.119453", y1: "-1.00833", x2: "-0.0527859", y2: "-1.00833" }, { duration: 1.000, easing: ease.linear }),
  _ln1056.morphTo({ mode: "complex", x1: "-0.0527859", y1: "-0.941667", x2: "-0.0527859", y2: "-1.00833" }, { duration: 1.000, easing: ease.linear }),
]);
await Promise.all([
  xaos.morphJulia({ re: "-0.59193313953488371076", im: "-0.65" }, { duration: 1.000, easing: ease.linear }),
  _ln1053.morphTo({ mode: "complex", x1: "-0.625266", y1: "-0.683333", x2: "-0.625266", y2: "-0.616667" }, { duration: 1.000, easing: ease.linear }),
  _ln1054.morphTo({ mode: "complex", x1: "-0.625266", y1: "-0.616667", x2: "-0.5586", y2: "-0.616667" }, { duration: 1.000, easing: ease.linear }),
  _ln1055.morphTo({ mode: "complex", x1: "-0.625266", y1: "-0.683333", x2: "-0.5586", y2: "-0.683333" }, { duration: 1.000, easing: ease.linear }),
  _ln1056.morphTo({ mode: "complex", x1: "-0.5586", y1: "-0.616667", x2: "-0.5586", y2: "-0.683333" }, { duration: 1.000, easing: ease.linear }),
]);
await Promise.all([
  xaos.morphJulia({ re: "-0.76053779069767441922", im: "-0.1375" }, { duration: 1.000, easing: ease.linear }),
  _ln1053.morphTo({ mode: "complex", x1: "-0.793871", y1: "-0.170833", x2: "-0.793871", y2: "-0.104167" }, { duration: 1.000, easing: ease.linear }),
  _ln1054.morphTo({ mode: "complex", x1: "-0.793871", y1: "-0.104167", x2: "-0.727204", y2: "-0.104167" }, { duration: 1.000, easing: ease.linear }),
  _ln1055.morphTo({ mode: "complex", x1: "-0.793871", y1: "-0.170833", x2: "-0.727204", y2: "-0.170833" }, { duration: 1.000, easing: ease.linear }),
  _ln1056.morphTo({ mode: "complex", x1: "-0.727204", y1: "-0.104167", x2: "-0.727204", y2: "-0.170833" }, { duration: 1.000, easing: ease.linear }),
]);
await Promise.all([
  xaos.morphJulia({ re: "-0.77107558139534883854", im: "0.175" }, { duration: 1.000, easing: ease.linear }),
  _ln1053.morphTo({ mode: "complex", x1: "-0.804409", y1: "0.141667", x2: "-0.804409", y2: "0.208333" }, { duration: 1.000, easing: ease.linear }),
  _ln1054.morphTo({ mode: "complex", x1: "-0.804409", y1: "0.208333", x2: "-0.737742", y2: "0.208333" }, { duration: 1.000, easing: ease.linear }),
  _ln1055.morphTo({ mode: "complex", x1: "-0.804409", y1: "0.141667", x2: "-0.737742", y2: "0.141667" }, { duration: 1.000, easing: ease.linear }),
  _ln1056.morphTo({ mode: "complex", x1: "-0.737742", y1: "0.208333", x2: "-0.737742", y2: "0.141667" }, { duration: 1.000, easing: ease.linear }),
]);
await Promise.all([
  xaos.morphJulia({ re: "-0.57085755813953487222", im: "0.6625" }, { duration: 1.000, easing: ease.linear }),
  _ln1053.morphTo({ mode: "complex", x1: "-0.604191", y1: "0.629167", x2: "-0.604191", y2: "0.695833" }, { duration: 1.000, easing: ease.linear }),
  _ln1054.morphTo({ mode: "complex", x1: "-0.604191", y1: "0.695833", x2: "-0.537524", y2: "0.695833" }, { duration: 1.000, easing: ease.linear }),
  _ln1055.morphTo({ mode: "complex", x1: "-0.604191", y1: "0.629167", x2: "-0.537524", y2: "0.629167" }, { duration: 1.000, easing: ease.linear }),
  _ln1056.morphTo({ mode: "complex", x1: "-0.537524", y1: "0.695833", x2: "-0.537524", y2: "0.629167" }, { duration: 1.000, easing: ease.linear }),
]);
await Promise.all([
  xaos.morphJulia({ re: "-0.10719476744186042373", im: "0.925" }, { duration: 1.000, easing: ease.linear }),
  _ln1053.morphTo({ mode: "complex", x1: "-0.140528", y1: "0.891667", x2: "-0.140528", y2: "0.958333" }, { duration: 1.000, easing: ease.linear }),
  _ln1054.morphTo({ mode: "complex", x1: "-0.140528", y1: "0.958333", x2: "-0.0738614", y2: "0.958333" }, { duration: 1.000, easing: ease.linear }),
  _ln1055.morphTo({ mode: "complex", x1: "-0.140528", y1: "0.891667", x2: "-0.0738614", y2: "0.891667" }, { duration: 1.000, easing: ease.linear }),
  _ln1056.morphTo({ mode: "complex", x1: "-0.0738614", y1: "0.958333", x2: "-0.0738614", y2: "0.891667" }, { duration: 1.000, easing: ease.linear }),
]);
await Promise.all([
  xaos.morphJulia({ re: "0.34593023255813960533", im: "0.625" }, { duration: 1.000, easing: ease.linear }),
  _ln1053.morphTo({ mode: "complex", x1: "0.312597", y1: "0.591667", x2: "0.312597", y2: "0.658333" }, { duration: 1.000, easing: ease.linear }),
  _ln1054.morphTo({ mode: "complex", x1: "0.312597", y1: "0.658333", x2: "0.379264", y2: "0.658333" }, { duration: 1.000, easing: ease.linear }),
  _ln1055.morphTo({ mode: "complex", x1: "0.312597", y1: "0.591667", x2: "0.379264", y2: "0.591667" }, { duration: 1.000, easing: ease.linear }),
  _ln1056.morphTo({ mode: "complex", x1: "0.379264", y1: "0.658333", x2: "0.379264", y2: "0.591667" }, { duration: 1.000, easing: ease.linear }),
]);
await Promise.all([
  xaos.morphJulia({ re: "0.28270348837209308981", im: "0" }, { duration: 1.000, easing: ease.linear }),
  _ln1053.morphTo({ mode: "complex", x1: "0.24937", y1: "-0.0333333", x2: "0.24937", y2: "0.0333333" }, { duration: 1.000, easing: ease.linear }),
  _ln1054.morphTo({ mode: "complex", x1: "0.24937", y1: "0.0333333", x2: "0.316037", y2: "0.0333333" }, { duration: 1.000, easing: ease.linear }),
  _ln1055.morphTo({ mode: "complex", x1: "0.24937", y1: "-0.0333333", x2: "0.316037", y2: "-0.0333333" }, { duration: 1.000, easing: ease.linear }),
  _ln1056.morphTo({ mode: "complex", x1: "0.316037", y1: "0.0333333", x2: "0.316037", y2: "-0.0333333" }, { duration: 1.000, easing: ease.linear }),
]);
await Promise.all([
  xaos.morphJulia({ re: "0.36700581395348844398", im: "0.025" }, { duration: 1.000, easing: ease.linear }),
  _ln1053.morphTo({ mode: "complex", x1: "0.333672", y1: "-0.00833333", x2: "0.333672", y2: "0.0583333" }, { duration: 1.000, easing: ease.linear }),
  _ln1054.morphTo({ mode: "complex", x1: "0.333672", y1: "0.0583333", x2: "0.400339", y2: "0.0583333" }, { duration: 1.000, easing: ease.linear }),
  _ln1055.morphTo({ mode: "complex", x1: "0.333672", y1: "-0.00833333", x2: "0.400339", y2: "-0.00833333" }, { duration: 1.000, easing: ease.linear }),
  _ln1056.morphTo({ mode: "complex", x1: "0.400339", y1: "0.0583333", x2: "0.400339", y2: "-0.00833333" }, { duration: 1.000, easing: ease.linear }),
]);
await Promise.all([
  xaos.morphJulia({ re: "0.36700581395348844398", im: "0.025" }, { duration: 1.000, easing: ease.linear }),
  _ln1053.morphTo({ mode: "complex", x1: "0.333672", y1: "-0.00833333", x2: "0.333672", y2: "0.0583333" }, { duration: 1.000, easing: ease.linear }),
  _ln1054.morphTo({ mode: "complex", x1: "0.333672", y1: "0.0583333", x2: "0.400339", y2: "0.0583333" }, { duration: 1.000, easing: ease.linear }),
  _ln1055.morphTo({ mode: "complex", x1: "0.333672", y1: "-0.00833333", x2: "0.400339", y2: "-0.00833333" }, { duration: 1.000, easing: ease.linear }),
  _ln1056.morphTo({ mode: "complex", x1: "0.400339", y1: "0.0583333", x2: "0.400339", y2: "-0.00833333" }, { duration: 1.000, easing: ease.linear }),
]);
await xaos.setFastJulia(false);
await xaos.waitComplete();
overlay.setSubtitle({
  "en": "The theme of a Julia set also\ndepends heavily on the seed point\nyou choose.",
  "cs": "Téma juliovy množiny záleží\nna bodu zvolém v Mandelbrotově množině",
  "de": "Das Aussehen der Juliamenge hängt stark\nvon dem ausgewählten Startpunkt ab.",
  "es": "El tema de un conjunto Julia\ntambién depende fuertemente de\nla semilla que escojas.",
  "fr": "la forme générale de l'ensemble de Julia\ndépend beaucoup du point choisi",
  "hu": "A Julia-halmazok részletei,\n\"témája\" általában azon múlik, hogy\nhol választjuk a mag-pontot.",
  "it": "Il tema di un insieme di Julia\ndipende moltissimo dal punto in cui\nviene scelto il seme.",
  "pt": "O tema do conjunto Julia também\ndepende diretamente do ponto da semente\nescolhido.",
  "ro": "Tema unei multimi Julia\ndepinde tare de punctul pe care il\nalegi drept samanta (valoare initiala).",
  "ru": "Тема множества Жюлиа также\nсильно зависит от выбранной\nвами точки зерна.",
  "ar": "يعتمد طابع مجموعة Julia أيضاً\nبشكل كبير على نقطة البذرة\nالتي تختارها.",
  "bn": "একটি Julia সেটের ধরনও আপনার\nবেছে নেওয়া বীজ বিন্দুটির ওপর\nঅনেকটা নির্ভর করে।",
  "he": "המוטיב של קבוצת ז'וליה תלוי\nמאוד גם בנקודת הזרע\nשתבחרו.",
  "hi": "जूलिया सेट की थीम भी आपके चुने\nगए सीड बिंदु पर बहुत अधिक\nनिर्भर करती है।",
  "hy": "Julia բազմության թեման նույնպես\nխիստ կախված է ընտրված\nսերմ-կետից։",
  "id": "Tema himpunan Julia juga sangat\nbergantung pada titik benih yang\nAnda pilih.",
  "is": "Þema Julia-mengis ræðst einnig mjög\naf þeim fræpunkti sem þú velur.",
  "ja": "ジュリア集合の雰囲気も、\n選んだシードの位置に\n大きく左右されます。",
  "ko": "줄리아 집합의 분위기 역시\n선택한 시드 점에 크게 좌우됩니다.",
  "nl": "Het thema van een Julia-verzameling\nhangt ook sterk af van het gekozen\nzaadpunt.",
  "pl": "Motyw zbioru Julii również silnie\nzależy od wybranego punktu ziarna.",
  "sk": "Motív Juliovej množiny tiež silne\nzávisí od zvoleného zárodku.",
  "sr": "Тема Јулијевог скупа такође много\nзависи од тачке семена коју изаберете.",
  "sv": "Temat för en Juliamängd beror också\nstarkt på vilken fröpunkt du väljer.",
  "tr": "Bir Julia kümesinin teması da seçtiğiniz\ntohum noktasına büyük ölçüde bağlıdır.",
  "uk": "Мотив множини Жюліа також дуже\nсильно залежить від вибраного зерна.",
  "vi": "Chủ đề hình ảnh của tập Julia cũng\nphụ thuộc nhiều vào điểm hạt giống\nbạn chọn.",
  "zh": "Julia 集的视觉主题也在很大程度上\n取决于你所选的种子点。",
  "zh-TW": "茱莉亞集合的圖案主題，\n也在很大程度上取決於\n您所選擇的種子點。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await Promise.all([
  _ln1053.morphTo({ mode: "screen", x1: 1, y1: 0, x2: 1, y2: 0 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln1054.morphTo({ mode: "screen", x1: 1, y1: 0, x2: 1, y2: 0 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln1055.morphTo({ mode: "screen", x1: 1, y1: 0, x2: 1, y2: 0 }, { duration: 0.500, easing: ease.smoothInOut }),
  _ln1056.morphTo({ mode: "screen", x1: 1, y1: 0, x2: 1, y2: 0 }, { duration: 0.500, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "When you zoom in\nto the Mandelbrot set, you will get\na very thematically similar fractal",
  "cs": "Ve zmenšení jsou\ndetaily kolem zvoleného bodu",
  "de": "Bei starker Vergrößerung erhält man ein\nsehr ähnlich aussehendes Fraktal,",
  "es": "Cuando te aproximas al\nconjunto Mandelbrot, obtendras\nun fractal temáticamente muy similar",
  "fr": "en zoomant, vous verrez\nque le thème de l'ensemble d'origine\nest reproduit",
  "hu": "A Mandelbrot-halmazba belenagyítva\na látott \"témához\" nagyon hasonló\nfraktált kapunk, ha",
  "it": "Quando un insieme di Mandelbrot\nviene ingrandito, passando all'insieme\ndi Julia corrispondente",
  "pt": "Se você ampliar\no conjunto Mandelbrot, você obterá\num fractal tematicamente muito similar",
  "ro": "Cand maresti multimea Mandelbrot,\nobtii un fractal foarte similar\ntematic",
  "ru": "Когда вы приблизитесь к множеству\nМандельброта, вы получите очень\nтематически похожий фрактал.",
  "ar": "عندما تُكبِّر داخل\nمجموعة Mandelbrot، ستحصل على\nفركتل متشابه الطابع جداً",
  "bn": "আপনি যখন Mandelbrot সেটের ভেতরে\nজুম করবেন, তখন সংশ্লিষ্ট Julia-তে\nগেলে একই ধরনের নকশার",
  "he": "כשמתקרבים אל קבוצת מנדלברוט,\nתקבלו פרקטל דומה מאוד\nבסגנונו",
  "hi": "मैंडलब्रॉट सेट में ज़ूम इन करने पर,\nआपको थीम के लिहाज़ से बहुत\nमिलता-जुलता फ्रैक्टल मिलेगा",
  "hy": "Երբ մոտենում եք Mandelbrot-ի\nբազմությանը, համապատասխան Julia-ին\nանցնելիս կստանաք թեմայով",
  "id": "Saat Anda memperbesar himpunan\nMandelbrot, Anda akan mendapat fraktal\ndengan tema sangat mirip",
  "is": "Þegar þú þysjar inn í Mandelbrot-\nmengið færðu mjög svipað þema í\nfraktalnum",
  "ja": "マンデルブロ集合を拡大してから\n対応するジュリア集合に\n切り替えると、",
  "ko": "만델브로트 집합을 확대한 뒤\n해당하는 줄리아 집합으로 전환하면,",
  "nl": "Als je inzoomt op de Mandelbrot-set,\nkrijg je een thematisch sterk\nlijkende fractal",
  "pl": "Gdy przybliżasz zbiór Mandelbrota,\nuzyskasz bardzo podobny motyw,",
  "sk": "Keď priblížite Mandelbrotovu množinu,\ndostanete tematicky veľmi podobný\nfraktál,",
  "sr": "Када зумирате Манделбротов скуп,\nдобићете тематски веома сличан\nфрактал",
  "sv": "När du zoomar in i Mandelbrotmängden\nfår du en tematiskt mycket likartad\nfraktal",
  "tr": "Mandelbrot kümesine yakınlaştığınızda,\nilgili Julia kümesine geçince",
  "uk": "Коли ви наближаєте множину Мандельброта,\nто отримаєте дуже схожий за мотивом\nфрактал,",
  "vi": "Khi phóng to vào tập Mandelbrot,\nbạn sẽ thấy một phân hình có\nchủ đề rất giống",
  "zh": "当你放大进入 Mandelbrot 集，\n切换到对应的 Julia 集时，",
  "zh-TW": "當您放大曼德布洛特集合時，\n再切換到對應的茱莉亞集合，",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await sleep(0.500);
await xaos.setPalette({ algo: "xaos-1", seed: 179327363, phase: 0.0000 });
await xaos.morphView({ x: "-0.563733", y: "-0.642253", span: 1.933720000000e-02 }, { duration: 5.000, easing: ease.smoothInOut });
overlay.display();
await xaos.waitComplete();
overlay.display();
overlay.setSubtitle({
  "en": "when switching to the\ncorresponding Julia.",
  "cs": "velmi podobné s Mandlebrotovou množinou.",
  "de": "nachdem man auf die Julia-\nDarstellung umschaltet.",
  "es": "cuando cambias a su correspondiente\nJulia.",
  "fr": "en affichant le Julia correspondant",
  "hu": "átkapcsolunk a megfelelő\nJulia-halmazra.",
  "it": "otteniamo un frattale\ncon una tema molto simile.",
  "pt": "a sua alteração para o\ncorrespondente em Julia.",
  "ro": "cand ne uitam la multimea\nJulia corespunzatoare.",
  "ru": "при переходе к\nсоответствующему Жюлиа.",
  "ar": "عند التبديل إلى\nمجموعة Julia المقابلة.",
  "bn": "একটি ফ্র্যাক্টাল দেখতে পাবেন।",
  "he": "בעת מעבר לקבוצת ז'וליה\nהמתאימה.",
  "hi": "जब आप संबंधित जूलिया पर\nस्विच करेंगे।",
  "hy": "շատ նման ֆրակտալ։",
  "id": "ketika beralih ke himpunan Julia\nyang bersesuaian.",
  "is": "þegar þú skiptir yfir í samsvarandi\nJulia-mengi.",
  "ja": "テーマがよく似た\nフラクタルが現れます。",
  "ko": "주제가 매우 비슷한 프랙탈을\n보게 됩니다.",
  "nl": "wanneer je overschakelt naar de\nbijbehorende Julia-verzameling.",
  "pl": "przełączając się na odpowiadający\nmu zbiór Julii.",
  "sk": "keď sa prepnete na zodpovedajúcu\nJuliovu množinu.",
  "sr": "када се пребаците на одговарајући\nЈулијев скуп.",
  "sv": "när du byter till motsvarande\nJuliamängd.",
  "tr": "tema olarak çok benzer bir\nfraktal görürsünüz.",
  "uk": "якщо перемкнетеся на відповідну\nмножину Жюліа.",
  "vi": "khi chuyển sang tập Julia\ntương ứng.",
  "zh": "你会得到一个主题\n非常相似的分形。",
  "zh-TW": "會得到一個主題\n非常相似的碎形。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
await xaos.setJuliaMode(true);
await xaos.setJuliaPreviewSeed({ re: "-0.56373290058361424286", im: "-0.64225330414353426158" });
overlay.setSubtitle({
  "en": "But zoom out again, and you discover",
  "cs": "Po zmenšení ale zjistíte",
  "de": "Aber beim Herausfahren werden Sie sehen,",
  "es": "aléjate denuevo, y descubres",
  "fr": "Mais en voyant l'image dans\nsa totalité",
  "hu": "De a nagyítást visszaállítva",
  "it": "Ma rimpicciolendo nuovamente,",
  "pt": "Mas ao desfazer o zoom, você descobrirá",
  "ro": "Dar daca micsorezi inapoi, dupa marire,\ndescoperi",
  "ru": "Но снова уменьшите масштаб, и вы обнаружите,",
  "ar": "لكن صغّر الصورة مجدداً، وستكتشف",
  "bn": "কিন্তু আবার জুম আউট করলেই দেখবেন",
  "he": "אך התרחקו שוב, ותגלו",
  "hi": "पर फिर से ज़ूम आउट करें, और पाएँगे",
  "hy": "Բայց կրկին հեռանալիս կհայտնաբերեք,",
  "id": "Namun perkecil lagi, dan Anda akan\nmenyadari",
  "is": "En þysjaðu út aftur og þá uppgötvarðu",
  "ja": "しかし、もう一度ズームアウトすると、",
  "ko": "하지만 다시 축소해 보면",
  "nl": "Maar zoom weer uit, en je ontdekt",
  "pl": "Lecz gdy znów oddalisz, odkryjesz,",
  "sk": "Ale opäť oddiaľte a zistíte,",
  "sr": "Али удаљите се поново и открићете",
  "sv": "Men zooma ut igen, så upptäcker du",
  "tr": "Ama tekrar uzaklaşırsanız,",
  "uk": "Але якщо знову віддалите, то побачите,",
  "vi": "Nhưng khi thu nhỏ lại, bạn sẽ nhận ra",
  "zh": "但再次缩小后，你会发现",
  "zh-TW": "但只要再次縮小，您就會發現",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await sleep(1.000);
await xaos.morphView({ x: "0", y: "0", span: 2.500000000000e+00 }, { duration: 4.000, easing: ease.smoothInOut });
overlay.display();
await xaos.waitComplete();
overlay.setSubtitle({
  "en": "that you are in a completely\ndifferent fractal.",
  "cs": "že se jedná o úplně jiný fraktál",
  "de": "dass Sie sich in einem völlig\nanderen Fraktal befinden.",
  "es": "que estas en un fractal completamete\ndiferente.",
  "fr": "l'image est très différente",
  "hu": "azt tapasztaljuk, hogy\negy teljesen más fraktált vizsgálunk.",
  "it": "scopriamo di essere\nin un frattale completamente differente.",
  "pt": "que está num fractal completamente\ndiferente.",
  "ro": "ca te afli intr-un fractal\ncomplet diferit.",
  "ru": "что вы находитесь в\nсовершенно другом фрактале.",
  "ar": "أنك في فركتل مختلف\nتماماً.",
  "bn": "আপনি সম্পূর্ণ ভিন্ন একটি\nফ্র্যাক্টালে চলে এসেছেন।",
  "he": "שאתם נמצאים בפרקטל\nשונה לחלוטין.",
  "hi": "कि आप एक बिल्कुल अलग\nफ्रैक्टल में हैं।",
  "hy": "որ գտնվում եք լիովին տարբեր\nֆրակտալում։",
  "id": "bahwa Anda berada di dalam fraktal\nyang sama sekali berbeda.",
  "is": "að þú ert í allt öðrum\nfraktal.",
  "ja": "まったく異なるフラクタルの中に\nいることに気づくでしょう。",
  "ko": "완전히 다른 프랙탈 속에\n와 있음을 알게 됩니다.",
  "nl": "dat je in een volstrekt andere\nfractal bent beland.",
  "pl": "że znajdujesz się w zupełnie\ninnym fraktalu.",
  "sk": "že sa nachádzate v úplne\ninom fraktáli.",
  "sr": "да се налазите у потпуно\nдругачијем фракталу.",
  "sv": "att du befinner dig i en helt\nannan fraktal.",
  "tr": "tamamen farklı bir fraktalın içinde\nolduğunuzu keşfedersiniz.",
  "uk": "що опинилися в зовсім іншому\nфракталі.",
  "vi": "rằng mình đang ở trong một\nphân hình hoàn toàn khác.",
  "zh": "自己身处一个完全不同的\n分形之中。",
  "zh-TW": "自己置身於一個\n截然不同的碎形之中。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "Julia sets may seem to be quite\nboring since they don't change themes",
  "cs": "Juliovy množiny na první pohled\nvypadají nudně, protože se téma nemění",
  "de": "Juliamengen scheinen recht\nlangweilig zu sein, weil sich\nihr Aussehen nicht ändert,",
  "es": "Los conjuntos Julia pueden parecer\naburridos puesto que no cambian de tema",
  "fr": "Les Julias peuvent sembler moins\nriches",
  "hu": "Lehet, hogy úgy tűnik:\na Julia-halmazok elég unalmasak,\nhiszen tematikájuk nemigen változik.",
  "it": "Gli insiemi di Julia\npossono sembrare piuttosto noiosi\ndato che non cambiano tematica",
  "pt": "Conjuntos Julia podem ser muito\nfeios porque não alteram os temas",
  "ro": "Multimile Julia pot parea destul\nde plictisitoare, deoarece nu-si\nschimba tema",
  "ru": "Множества Жюлиа могут показаться довольно\nскучными, поскольку они не меняют темы",
  "ar": "قد تبدو مجموعات Julia مملة نوعاً ما\nلأنها لا تغيّر طابعها",
  "bn": "Julia সেটগুলো কিছুটা একঘেয়ে মনে\nহতে পারে কারণ এরা নকশা বদলায় না",
  "he": "קבוצות ז'וליה עשויות להיראות\nמשעממות משום שהן לא משנות מוטיב",
  "hi": "जूलिया सेट उबाऊ लग सकते हैं क्योंकि\nवे अपनी थीम नहीं बदलते",
  "hy": "Julia բազմությունները կարող են\nձանձրալի թվալ, քանի որ չեն փոխում\nիրենց թեման",
  "id": "Himpunan Julia mungkin tampak agak\nmembosankan karena temanya tidak berubah",
  "is": "Julia-mengi geta virst frekar\nleiðinleg þar sem þau breyta ekki\num þema",
  "ja": "ジュリア集合はテーマが変わらないため\n少し退屈に思えるかもしれません。",
  "ko": "줄리아 집합은 주제가 바뀌지 않아\n다소 지루해 보일 수도 있습니다.",
  "nl": "Julia-verzamelingen lijken misschien\nsaai omdat hun thema niet verandert",
  "pl": "Zbiory Julii mogą wydawać się nudne,\nponieważ nie zmieniają motywu",
  "sk": "Juliove množiny môžu pôsobiť dosť\nnudne, keďže nemenia svoj motív",
  "sr": "Јулијеви скупови могу деловати досадно\nјер не мењају тему",
  "sv": "Juliamängder kan verka ganska\ntråkiga eftersom de inte byter tema",
  "tr": "Julia kümeleri tema değiştirmedikleri\niçin oldukça sıkıcı görünebilir",
  "uk": "Множини Жюліа можуть здатися нудними,\nоскільки вони не змінюють мотив",
  "vi": "Các tập Julia có vẻ hơi nhàm chán\nvì chúng không thay đổi chủ đề",
  "zh": "Julia 集似乎有些单调，\n因为它们不会变换主题，",
  "zh-TW": "茱莉亞集合看似有些單調，\n因為它的主題不會改變，",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "and remain faithful to the\nseed chosen from the Mandelbrot set.",
  "cs": "Zůstává to zvolené \nv Mandelbrotové množině",
  "de": "sondern immer der ausgewählten Stelle\naus der Mandelbrotmenge ähnlich sieht.",
  "es": "y permanecen fieles a la\nsemilla elegida del conjunto Mandelbrot.",
  "fr": "car elle imitent une seule forme",
  "hu": "A mag-pont választásával\nmár szinte minden meghatározott.",
  "it": "e restano fedeli al seme scelto\ndall'insieme di Mandelbrot.",
  "pt": "e permanecem fiéis à\nsemente escolhida (Mandelbrot).",
  "ro": "si raman fidele samantei (valorii\ninitiale) alese din multimea\nMandelbrot.",
  "ru": "и оставаётся верным зерну, выбранному\nиз множества Мандельброта.",
  "ar": "وتظل وفية للبذرة\nالمختارة من مجموعة Mandelbrot.",
  "bn": "এবং Mandelbrot সেট থেকে বেছে নেওয়া\nবীজের প্রতি অনুগত থাকে।",
  "he": "ונשארות נאמנות לזרע\nשנבחר מתוך קבוצת מנדלברוט.",
  "hi": "और मैंडलब्रॉट सेट से चुने गए सीड\nके प्रति वफ़ादार रहते हैं।",
  "hy": "և հավատարիմ են մնում Mandelbrot-ից\nընտրված սերմին։",
  "id": "dan tetap setia pada benih yang dipilih\ndari himpunan Mandelbrot.",
  "is": "og halda tryggð við fræið sem\nvalið var úr Mandelbrot-menginu.",
  "ja": "選んだシードの性質に\n忠実なままだからです。",
  "ko": "만델브로트 집합에서 고른\n시드에 계속 충실하기 때문입니다.",
  "nl": "en ze trouw blijven aan het gekozen\nzaadpunt in de Mandelbrot-verzameling.",
  "pl": "i pozostają wierne ziarnu wybranemu\nze zbioru Mandelbrota.",
  "sk": "a zostávajú verné zárodku vybranému\nz Mandelbrotovej množiny.",
  "sr": "и остају верни семену изабраном\nиз Манделбротовог скупа.",
  "sv": "och förblir trogna det frö som\nvalts ur Mandelbrotmängden.",
  "tr": "ve Mandelbrot kümesinden seçilen\ntohuma sadık kalırlar.",
  "uk": "і залишаються вірними зерну, вибраному\nз множини Мандельброта.",
  "vi": "và luôn trung thành với hạt giống\nđược chọn từ tập Mandelbrot.",
  "zh": "而是始终忠实于从 Mandelbrot 集\n中选出的种子。",
  "zh-TW": "始終忠於從曼德布洛特集合中\n選定的那個種子點。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await xaos.morphView({ x: "-0.0075841", y: "0.00025775", span: 1.274500000000e-01 }, { duration: 6.000, easing: ease.smoothInOut });
await xaos.waitComplete();
overlay.setSubtitle({
  "en": "But by carefully choosing the\nseed point you can generate",
  "cs": "Pečlivým výběrem bodu lze\nale získat",
  "de": "Aber durch sorgfältige Wahl\ndes Anfangspunktes ergeben sich",
  "es": "Pero si eliges cuidadosamente\nla semilla puedes generar",
  "fr": "mais en choisissant avec soin\nvotre point de départ",
  "hu": "Azonban ügyesen megválasztott\nmag-pont segítségével",
  "it": "Ma scegliendo con cura\nil punto di seme,",
  "pt": "Mas ao escolher cuidadosamente o\nponto da semente você poderá gerar",
  "ro": "Dar daca alegi cu atentie samanta,\n(valoarea initiala) poti genera",
  "ru": "Но, тщательно выбрав\nточку зерна, вы можете создать",
  "ar": "لكن باختيار نقطة البذرة بعناية\nيمكنك توليد",
  "bn": "তবে যত্নসহকারে বীজ বিন্দু বেছে নিয়ে\nআপনি তৈরি করতে পারেন",
  "he": "אבל בבחירה קפדנית של נקודת\nהזרע תוכלו ליצור",
  "hi": "परंतु सीड बिंदु को सावधानी से\nचुनकर आप बना सकते हैं",
  "hy": "Սակայն սերմ-կետը զգուշորեն ընտրելով՝\nկարող եք ստեղծել",
  "id": "Tetapi dengan memilih titik benih secara\ncermat, Anda dapat menghasilkan",
  "is": "En með því að velja fræpunktinn\nvarlega geturðu búið til",
  "ja": "それでも、シードを注意深く選べば",
  "ko": "하지만 시드 점을 신중히 고르면",
  "nl": "Maar door het zaadpunt zorgvuldig\nte kiezen, kun je prachtige",
  "pl": "Ale starannie wybierając punkt\nziarna, można uzyskać",
  "sk": "Starostlivým výberom zárodku však\nmôžete vytvoriť",
  "sr": "Али пажљивим избором тачке семена\nможете створити",
  "sv": "Men genom att välja fröpunkten\nomsorgsfullt kan du skapa",
  "tr": "Ama tohum noktasını dikkatle seçerek",
  "uk": "Проте, ретельно підібравши точку\nзерна, можна створити",
  "vi": "Nhưng nếu chọn kỹ điểm hạt giống,\nbạn có thể tạo ra",
  "zh": "但只要精心挑选种子点，\n你就能生成",
  "zh-TW": "不過只要仔細挑選種子點，\n就能產生",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "beautiful images.",
  "cs": "zajímavé obrázky",
  "de": "schöne Bilder.",
  "es": "preciosas imagenes.",
  "fr": "dans l'ensemble de Mandelbrot,\nde belles surprises peuvent arriver.",
  "hu": "szép képek hozhatók létre.",
  "it": "si possono generare bellissime immagini.",
  "pt": "lindas imagens.",
  "ro": "imagini frumoase.",
  "ru": "красивые образы.",
  "ar": "صور رائعة الجمال.",
  "bn": "অসাধারণ সব ছবি।",
  "he": "תמונות יפהפיות.",
  "hi": "बेहद सुंदर छवियाँ।",
  "hy": "գեղեցիկ պատկերներ։",
  "id": "gambar yang sangat indah.",
  "is": "fallegar myndir.",
  "ja": "美しい画像を生み出すことが\nできます。",
  "ko": "아름다운 이미지를 만들 수 있습니다.",
  "nl": "afbeeldingen genereren.",
  "pl": "piękne obrazy.",
  "sk": "nádherné obrazy.",
  "sr": "прелепе слике.",
  "sv": "vackra bilder.",
  "tr": "muhteşem görüntüler üretebilirsiniz.",
  "uk": "прекрасні зображення.",
  "vi": "những hình ảnh tuyệt đẹp.",
  "zh": "极其美丽的图像。",
  "zh-TW": "非常美麗的影像。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ algo: "xaos-0", seed: 155652149, phase: 0.0000 });
await xaos.setPeriodicity(true);
await xaos.setJuliaPreviewSeed({ re: "0.29449576229535342093", im: "-0.016332967445424519366" });
await xaos.setMaxIterations(127);
await xaos.setColoring({ out: "iter+real" });
await xaos.setColoring({ in: "zero" });
await xaos.setJuliaMode(true);
await xaos.setView({ x: "0.000765158", y: "-0.000268691", span: 1.863720000000e-02 });
await sleep(1.000);
await xaos.morphView({ x: "0", y: "0", span: 2.500000000000e+00 }, { duration: 10.000, easing: ease.smoothInOut });
overlay.display();
await xaos.waitComplete();
await sleep(1.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1843312520, phase: 0.0000 });
await xaos.setJuliaPreviewSeed({ re: "-0.72892441860465116144", im: "-0.17500000000000001123" });
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter+real" });
await xaos.setColoring({ in: "zero" });
await xaos.setJuliaMode(true);
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0.462", y: "1.25", span: 5.620000000000e+01 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1191063399, phase: 0.0000 });
await xaos.setJuliaPreviewSeed({ re: "0.30305461922625852807", im: "0.4504536191559173757" });
await xaos.setAngle(0.0000);
await xaos.setMaxIterations(388);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.052981", y: "-0.50406", span: 1.303900000000e-01 });
await xaos.setPalette({ algo: "xaos-0", seed: 1112927008, phase: 0.0000 });
await xaos.setJuliaPreviewSeed({ re: "-0.08085029069767437552", im: "0.68229166666666671054" });
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter+real" });
await xaos.setColoring({ in: "zmag" });
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "0", y: "0", span: 2.500000000000e+00 });
await sleep(1.000);
await xaos.morphView({ x: "0.239593", y: "-0.462394", span: 5.749630000000e-02 }, { duration: 4.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await sleep(1.000);
await xaos.setPalette({ algo: "xaos-1", seed: 1442034059, phase: 0.0000 });
await xaos.setJuliaPreviewSeed({ re: "0.093023255813953431353", im: "-0.64999999999999995623" });
await xaos.setColoring({ out: "iter+imag" });
await xaos.setJuliaMode(true);
await xaos.setView({ x: "0.141299", y: "0.507061", span: 3.835280000000e-02 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1231368671, phase: 0.0000 });
await xaos.setJuliaPreviewSeed({ re: "-0.76746965570853886306", im: "0.067526146212247640361" });
await xaos.setAngle(-31.0990);
await xaos.setMaxIterations(290);
await xaos.setColoring({ out: "iter+imag" });
await xaos.setColoring({ in: "zmag" });
await xaos.setView({ x: "-0.49868", y: "0.045671", span: 2.835300000000e-01 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1034201341, phase: 0.0000 });
await xaos.setJuliaPreviewSeed({ re: "0.27541729708396692038", im: "-0.0067143955333554104651" });
await xaos.setAngle(-30.5590);
await xaos.setMaxIterations(227);
await xaos.setJuliaMode(true);
await xaos.setPlane("inv-lambda");
await xaos.setColoring({ in: "zero" });
await xaos.setSolidGuessRange(65536);
await xaos.setView({ x: "3.3489798", y: "1.1601067", span: 9.521958300000e-04 });
await xaos.morphView({ x: "0.396", y: "0.209", span: 1.910000000000e+01 }, { duration: 25.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await sleep(1.000);
await xaos.reset();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "An introduction to fractals\n\nChapter 3-Higher power Mandelbrot sets",
  "cs": "Úvod do fraktálů\n\nČást třetí-Mandelbrotovy množiny \nvyšších řádů",
  "de": "Fraktale - Eine Einführung\n\nKapitel 3\nMandelbrotmengen höherer Ordnung",
  "es": "Una introducción a los fractales\n\nCapítulo 3 - Conjuntos Mandelbrot      \nde potencias superiores",
  "fr": "Une introduction aux fractales\n\nChapitre 3 - Ensemble de Mandelbrot\ndes fonctions puissances plus élevées",
  "hu": "Bevezetés a fraktálok világába\n\n3. fejezet\nMagasabbfokú Mandelbrot-halmazok",
  "it": "Una introduzione ai frattali\n\nCapitolo 3-Mandelbrot a potenze superiori",
  "pt": "Uma introdução aos fractais\n\nChapter 3-Os\nMandelbrot de maior potência",
  "ro": "Fractali - O introducere\n\nCapitolul 3-Multimi Mandelbrot de ordin superior",
  "ru": "Введение в фракталы\n\nГлава 3-Множества Мандельброта высшей силы",
  "ar": "مقدمة في الفركتلات\n\nالفصل 3 - مجموعات Mandelbrot من قوى أعلى",
  "bn": "ফ্র্যাক্টালের পরিচিতি\n\nঅধ্যায় ৩ - উচ্চ ঘাতের Mandelbrot সেট",
  "he": "מבוא לפרקטלים\n\nפרק 3 - קבוצות מנדלברוט מחזקות גבוהות",
  "hi": "फ्रैक्टल का परिचय\n\nअध्याय 3 - उच्च घात के मैंडलब्रॉट सेट",
  "hy": "Ներածություն ֆրակտալների մասին\n\nԳլուխ 3 - Բարձր աստիճանի Mandelbrot",
  "id": "Pengantar fraktal\n\nBab 3 - Mandelbrot pangkat lebih tinggi",
  "is": "Kynning á fraktölum\n\n3. kafli – Mandelbrot-mengi\naf hærra veldi",
  "ja": "フラクタル入門\n\n第3章 - 高次のマンデルブロ集合",
  "ko": "프랙탈 입문\n\n3장 - 고차 만델브로트 집합",
  "nl": "Een inleiding tot fractals\n\nHoofdstuk 3 - Hogere machten",
  "pl": "Wprowadzenie do fraktali\n\nRozdział 3 — Wyższe potęgi Mandelbrota",
  "sk": "Úvod do fraktálov\n\nKapitola 3 – Vyššie mocniny\nMandelbrotovej množiny",
  "sr": "Увод у фрактале\n\nПоглавље 3 – Виши степени Манделброта",
  "sv": "En introduktion till fraktaler\n\nKapitel 3 – Mandelbrotmängder\nav högre grad",
  "tr": "Fraktallara giriş\n\nBölüm 3 - Yüksek dereceli Mandelbrot",
  "uk": "Вступ до фракталів\n\nРозділ 3 — Вищі степені Мандельброта",
  "vi": "Nhập môn phân hình (fractal)\n\nChương 3 - Mandelbrot bậc cao",
  "zh": "分形入门\n\n第 3 章 - 高次 Mandelbrot 集",
  "zh-TW": "碎形簡介\n\n第 3 章－高次曼德布洛特集合",
}, { pos: "center", align: "center" });
await sleep(5.000);
overlay.display();
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("mandel");
await xaos.setAngle(0.0000);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.75", y: "0", span: 2.500000000000e+00 });
overlay.setSubtitle({
  "en": "z^2+c is not the only\nformula that generates fractals.",
  "cs": "z^2+c není jediný vzorec\ngenerující fraktál",
  "de": "z^2+c ist nicht die einzige Formel,\ndie ein Fraktal erzeugt.",
  "es": "z^2+c no es la única\nfórmula que genera fractales.",
  "fr": "z^2+c n'est pas la seule formule\nqui génère des fractales",
  "hu": "Nem csupán a z^2+c képlettel\nkészíthetünk fraktálokat.",
  "it": "z^2+c non è l'unica formula\nche genera frattali.",
  "pt": "z^2+c não é a única\nfórmula que gera fractals.",
  "ro": "z^2+c nu este singura formula\ncare genereaza fractali.",
  "ru": "z^2+c - не единственная формула,\nпорождающая фракталы.",
  "ar": "ليست z^2+c الصيغة الوحيدة\nالتي تُولِّد الفركتلات.",
  "bn": "z^2+c-ই একমাত্র সূত্র নয়\nযা ফ্র্যাক্টাল তৈরি করে।",
  "he": "z^2+c אינה הנוסחה היחידה\nשיוצרת פרקטלים.",
  "hi": "z^2+c फ्रैक्टल बनाने वाला\nएकमात्र सूत्र नहीं है।",
  "hy": "z^2+c-ն ֆրակտալներ ստեղծող\nմիակ բանաձևը չէ։",
  "id": "z^2+c bukan satu-satunya rumus\nyang menghasilkan fraktal.",
  "is": "z^2+c er ekki eina formúlan\nsem skapar fraktala.",
  "ja": "フラクタルを生成する公式は\nz^2+c だけではありません。",
  "ko": "프랙탈을 생성하는 공식이\nz^2+c뿐인 것은 아닙니다.",
  "nl": "z^2+c is niet de enige formule\ndie fractals genereert.",
  "pl": "z^2+c to nie jedyny wzór\ngenerujący fraktale.",
  "sk": "z^2+c nie je jediný vzorec,\nktorý vytvára fraktály.",
  "sr": "z^2+c није једина формула\nкоја ствара фрактале.",
  "sv": "z^2+c är inte den enda formeln\nsom skapar fraktaler.",
  "tr": "Fraktal üreten tek formül\nz^2+c değildir.",
  "uk": "z^2+c — не єдина формула,\nяка породжує фрактали.",
  "vi": "z^2+c không phải công thức duy nhất\ntạo ra phân hình.",
  "zh": "z^2+c 并不是唯一\n能生成分形的公式。",
  "zh-TW": "能產生碎形的公式\n並不只有 z^2+c。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setFormula("mandel3");
overlay.setSubtitle({
  "en": "Just a slightly modified one: x^3+c\ngenerates a similar fractal.",
  "cs": "Jenom trochu upravený - x^3+c\ngeneruje fraktál také",
  "de": "Eine leicht veränderte Version - z^3+c -\nergibt ein ähnliches Fraktal.",
  "es": "Sólo una pequeña modificación: x^3+c\ngenera un fractal similar.",
  "fr": "En la modifiant très peu - x^3+c\npar exemple, une autre fractale \napparaît.",
  "hu": "Csak egy kissé módosítva képletünket:\naz x^3+c formula a Mandelbrot-halmazhoz\nhasonló fraktált hoz létre.",
  "it": "Con una leggermente modificata, x^3+c,\notteniamo un frattale simile,",
  "pt": "Apenas uma mudança maior: x^3+c\ngera um fractal similar.",
  "ro": "Una doar putin modificata: x^3+c\ngenereaza un fractal asemanator.",
  "ru": "Просто слегка модифицированный: x^3+c\nгенерирует аналогичный фрактал.",
  "ar": "صيغة معدّلة قليلاً: x^3+c\nتُولِّد فركتلاً مشابهاً.",
  "bn": "সামান্য পরিবর্তিত সূত্র: x^3+c\nএকই ধরনের একটি ফ্র্যাক্টাল তৈরি করে।",
  "he": "נוסחה ששונה במעט: x^3+c\nיוצרת פרקטל דומה.",
  "hi": "थोड़ा बदला हुआ सूत्र: x^3+c\nभी ऐसा ही फ्रैक्टल बनाता है।",
  "hy": "Մի փոքր փոփոխված բանաձևը՝ x^3+c,\nստեղծում է նմանատիպ ֆրակտալ։",
  "id": "Modifikasi kecil saja: x^3+c\nmenghasilkan fraktal yang serupa.",
  "is": "Aðeins lítillega breytt formúla: x^3+c\nskapar svipaðan fraktal.",
  "ja": "少し変えた x^3+c という式からも\nよく似たフラクタルが生成されます。",
  "ko": "조금만 바꾼 x^3+c 공식도\n비슷한 프랙탈을 생성합니다.",
  "nl": "Een iets aangepaste versie: x^3+c\ngenereert een soortgelijke fractal.",
  "pl": "Nieco zmodyfikowany wzór x^3+c\ngeneruje podobny fraktal.",
  "sk": "Už mierne upravený vzorec x^3+c\nvytvára podobný fraktál.",
  "sr": "Већ мало измењена: x^3+c\nствара сличан фрактал.",
  "sv": "Bara en lätt ändrad formel: x^3+c\nskapar en liknande fraktal.",
  "tr": "Biraz değiştirilmiş x^3+c formülü de\nbenzer bir fraktal üretir.",
  "uk": "Трохи змінена формула x^3+c\nпороджує схожий фрактал.",
  "vi": "Chỉ cần sửa nhẹ thành x^3+c\nlà tạo được phân hình tương tự.",
  "zh": "只需稍微修改一下：x^3+c\n就能生成类似的分形。",
  "zh-TW": "只要稍加修改：x^3+c，\n就能產生類似的碎形。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "And it is, of course, also\nfull of copies of the main set.",
  "cs": "Ten samozřejmě také obsahuje\nkopie hlavni nožiny",
  "de": "Es enthält natürlich auch\nKopien der Gesamtmenge.",
  "es": "Y hay copias completas del conjunto\nprincipal.",
  "fr": "Elle contient encore beaucoup de\ncopies en miniature de l'ensemble dans\nson entier",
  "hu": "Ez a fraktál is sok-sok példányban\ntartalmazza a teljes halmaz\nkicsinyített mását.",
  "it": "che naturalmente è pieno\ndi copie dell'insieme principale.",
  "pt": "E ele, é claro, também é\ncheio de cópias do conjunto todo.",
  "ro": "Si contine, desigur, multe\ncopii ale multimii principale.",
  "ru": "И, конечно же, он также полон\nкопий основного множества.",
  "ar": "وهو أيضاً، بالطبع،\nمليء بنسخ من المجموعة الرئيسية.",
  "bn": "আর এটিও অবশ্যই মূল সেটের\nঅসংখ্য প্রতিলিপিতে ভরা।",
  "he": "וכמובן, גם הוא מלא\nבעותקים של הקבוצה הראשית.",
  "hi": "और निस्संदेह यह भी मुख्य सेट की\nप्रतियों से भरा होता है।",
  "hy": "Եվ այն, իհարկե, նույնպես լի է\nհիմնական բազմության պատճեններով։",
  "id": "Dan tentu saja, fraktal ini juga penuh\ndengan salinan himpunan utamanya.",
  "is": "Og hann er auðvitað líka fullur\naf eftirmyndum af aðalmenginu.",
  "ja": "そしてもちろん、ここにも\n集合全体のコピーが\nたくさん含まれています。",
  "ko": "그리고 물론 이 역시 본체 집합의\n복사본들로 가득합니다.",
  "nl": "En natuurlijk zit ook deze vol\nkopieën van de hoofdverzameling.",
  "pl": "I on oczywiście jest pełen\nkopii głównego zbioru.",
  "sk": "A samozrejme je tiež plný\nkópií hlavnej množiny.",
  "sr": "И наравно, и он је пун\nкопија главног скупа.",
  "sv": "Och den är naturligtvis också\nfull av kopior av huvudmängden.",
  "tr": "Ve elbette o da ana kümenin\nkopyalarıyla doludur.",
  "uk": "І він, звісно, також сповнений\nкопій головної множини.",
  "vi": "Và tất nhiên, nó cũng chứa đầy\ncác bản sao của tập chính.",
  "zh": "而且它当然也充满了\n主集合的微缩副本。",
  "zh-TW": "而且它當然也充滿了\n主集合的迷你複製品。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.morphView({ x: "0.266403", y: "-1.26024", span: 3.885970000000e-02 }, { duration: 5.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await xaos.setPalette({ algo: "xaos-0", seed: 590960451, phase: 0.0000 });
await xaos.setFormula("mandel3");
await xaos.setMaxIterations(311);
await xaos.setColoring({ out: "iter+real" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
await xaos.setView({ x: "0.4441447404", y: "0.0215520724", span: 6.388399051000e-06 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1311787594, phase: 0.0000 });
await xaos.setAngle(-23.3000);
await xaos.setMaxIterations(168);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.584730623", y: "-0.221175898", span: 3.222281920000e-05 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1307004302, phase: 0.0000 });
await xaos.setAngle(-23.3000);
await xaos.setMaxIterations(168);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
await xaos.setView({ x: "0.41330684", y: "-0.64510606", span: 1.145949000000e-04 });
await sleep(2.000);
overlay.display();
await xaos.setPalette({ algo: "xaos-0", seed: 1307004302, phase: 0.0000 });
await xaos.setAngle(-23.3000);
await xaos.setAutoRotate(false);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setMaxIterations(400);
await xaos.setView({ x: "-0.451065423507224", y: "-0.022533000686388", span: 6.955553895436e-11, spanY: 6.955553895775e-11 });
await sleep(2.000);
await xaos.setPlane("mu");
await xaos.morphView({ x: "-0.4510654227194", y: "-0.02253299961891", span: 7.419813071352e-09, spanY: 7.419813071496e-09 }, { duration: 7.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await sleep(2.000);
overlay.setSubtitle({
  "en": "Similar fractals can be generated\nby slightly modified formulae",
  "cs": "Další takové fraktály\nvzniknou upravenými vzorci",
  "de": "Ähnliche Fraktale können mit\nweiteren leicht veränderten\nFormeln erzeugt werden.",
  "es": "Fractales similares pueden ser generados\ncambiando ligeramente las fórmulas",
  "fr": "Des fractales similaires peuvent être\nengendrées par des formules voisines",
  "hu": "Hasonló fraktálok gyárthatók,\nha a képleteket kicsit megváltozatjuk.",
  "it": "Frattali simili possono essere generati\nusando formule leggermente modificate",
  "pt": "Fractais similares podem ser gerados\npor uma fórmula mais modificada",
  "ro": "Fractali asemanatori pot fi generati\nde formule putin modificate",
  "ru": "Подобные фракталы могут быть\nполучены с помощью слегка\nмодифицированных формул",
  "ar": "يمكن توليد فركتلات مشابهة\nبصيغ معدّلة قليلاً",
  "bn": "সামান্য পরিবর্তিত সূত্র দিয়ে\nঅনুরূপ ফ্র্যাক্টাল তৈরি করা যায়",
  "he": "פרקטלים דומים יכולים להיווצר\nמנוסחאות עם שינויים קלים,",
  "hi": "थोड़े बदले हुए सूत्रों से\nऐसे ही फ्रैक्टल बनाए जा सकते हैं",
  "hy": "Նմանատիպ ֆրակտալներ կարելի է\nստանալ թեթևակի փոփոխված\nբանաձևերով,",
  "id": "Fraktal serupa dapat dibuat dengan rumus\nyang sedikit dimodifikasi,",
  "is": "Svipaða fraktala má búa til með\nlítillega breyttum formúlum",
  "ja": "少し修正したさまざまな公式で\n似たフラクタルが生成でき、",
  "ko": "약간 변형한 공식들로도\n비슷한 프랙탈을 만들 수 있으며,",
  "nl": "Vergelijkbare fractals ontstaan met\nlicht aangepaste formules,",
  "pl": "Podobne fraktale można generować\nnieco zmodyfikowanymi wzorami,",
  "sk": "Podobné fraktály možno vytvárať\nmierne upravenými vzorcami",
  "sr": "Слични фрактали се могу добити\nмало измењеним формулама",
  "sv": "Liknande fraktaler kan skapas med\nlätt ändrade formler,",
  "tr": "Biraz değiştirilmiş formüllerle\nbenzer fraktallar üretilebilir",
  "uk": "Подібні фрактали можна створювати\nтрохи зміненими формулами,",
  "vi": "Các phân hình tương tự có thể được\ntạo từ những công thức biến đổi nhẹ",
  "zh": "稍加修改的公式都能\n生成类似的分形，",
  "zh-TW": "只要稍微修改公式，\n就能產生許多類似的碎形，",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("mandel4");
await xaos.setAngle(0.0000);
overlay.display();
overlay.setSubtitle("z^4+c", { pos: "bottom", align: "center" });
await sleep(2.000);
await xaos.setFormula("mandel5");
overlay.display();
overlay.setSubtitle("z^5+c", { pos: "bottom", align: "center" });
await sleep(2.000);
await xaos.setFormula("mandel6");
overlay.display();
overlay.setSubtitle("z^6+c", { pos: "bottom", align: "center" });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1158270005, phase: 0.0000 });
overlay.display();
await xaos.setFormula("mandel5");
await xaos.setJuliaPreviewSeed({ re: "-0.51635174418604654479", im: "0.70000000000000004515" });
await xaos.setAngle(0.0000);
await xaos.setJuliaMode(true);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0.1249", y: "0.1893", span: 5.961000000000e+00 });
overlay.setSubtitle({
  "en": "and each has a corresponding series\nof Julia sets too.",
  "cs": "A každá taková množina \nmá odpovidající Juliovy množiny",
  "de": "Jedes davon hat auch\nentsprechende Juliamengen.",
  "es": "y cada uno tiene sus correspondientes\nconjuntos Julia.",
  "fr": "et à chacune correspond une famille\nd'ensemble de Julia correspondants.",
  "hu": "Ezeknek a halmazoknak is\nlétezik a megfelelő Julia-halmazuk.",
  "it": "e ognuno di essi possiede una serie\ndi insiemi di Julia corrispondenti.",
  "pt": "e  cada um tem uma série correspondente\ndos conjuntos Julia também.",
  "ro": "si fiecare dintre ei are si un sir\ncorespunzator de multimi Julia.",
  "ru": "и у каждого есть соответствующая\nсерия множества Жюлиа также.",
  "ar": "ولكل منها أيضاً سلسلة مقابلة\nمن مجموعات Julia.",
  "bn": "এবং প্রতিটিরই অনুরূপ\nJulia সেটের ধারা রয়েছে।",
  "he": "ולכל אחד מהם יש סדרה\nמתאימה של קבוצות ז'וליה.",
  "hi": "और हर एक के संगत जूलिया सेट की\nअपनी श्रृंखला भी होती है।",
  "hy": "և յուրաքանչյուրն ունի իր\nհամապատասխան Julia շարքը։",
  "id": "dan masing-masing juga memiliki deretan\nhimpunan Julia yang bersesuaian.",
  "is": "og hver þeirra á sína röð af\nsamsvarandi Julia-mengjum.",
  "ja": "それぞれに対応する一連の\nジュリア集合も存在します。",
  "ko": "각각에 대응하는 일련의\n줄리아 집합도 존재합니다.",
  "nl": "en elke heeft ook een bijbehorende\nreeks Julia-verzamelingen.",
  "pl": "a każdy ma także własną rodzinę\nzbiorów Julii.",
  "sk": "a každý má aj vlastnú sériu\nJuliových množín.",
  "sr": "и сваки има и одговарајућу серију\nЈулијевих скупова.",
  "sv": "och varje har också sin egen serie\nav motsvarande Juliamängder.",
  "tr": "ve her birinin karşılık gelen bir\nJulia kümesi serisi de vardır.",
  "uk": "і кожен також має відповідне\nсімейство множин Жюліа.",
  "vi": "và mỗi công thức cũng có một loạt\ntập Julia tương ứng.",
  "zh": "而且每一个也都有\n对应的一系列 Julia 集。",
  "zh-TW": "而每一個也都有對應的一系列\n茱莉亞集合。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ algo: "xaos-0", seed: 1586552168, phase: 0.0000 });
await xaos.setFormula("mandel3");
await xaos.setJuliaPreviewSeed({ re: "0.36882267441860467488", im: "-0.66250000000000004263" });
await xaos.setAngle(0.0000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setJuliaMode(true);
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "-0.02118", y: "0.5241", span: 7.847000000000e+00 });
await sleep(2.000);
overlay.display();
await xaos.setFormula("mandel5");
await xaos.setPalette({ algo: "xaos-0", seed: 2087220895, phase: 0.0000 });
await xaos.setJuliaPreviewSeed({ re: "0.33669790083813088669", im: "-0.70478147175782891021" });
await xaos.setAngle(0.0000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setJuliaMode(true);
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0.092", y: "0.164", span: 1.120000000000e+01 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 111980511, phase: 0.0000 });
await xaos.setFormula("mandel5");
await xaos.setJuliaPreviewSeed({ re: "-0.62735732725661988549", im: "-0.50514451660129260405" });
await xaos.setAngle(0.0000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setJuliaMode(true);
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0.3083", y: "0.0967", span: 8.469000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1530690807, phase: 0.0000 });
await xaos.setFormula("mandel9");
await xaos.setJuliaPreviewSeed({ re: "0.51635174418604654479", im: "-0.50000000000000003215" });
await xaos.setJuliaMode(true);
await xaos.setAngle(0.0000);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0.07038", y: "0.1477", span: 6.786000000000e+00 });
await sleep(2.000);
await xaos.reset();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "An introduction to fractals\n\nChapter 4-Newton's method",
  "cs": "Úvod do fraktálů\n\nČást čtvrtá-Newtonova metoda",
  "de": "Fraktale - Eine Einführung\n\nKapitel 4 - Die Newton-Methode",
  "es": "Una introducción a los fractales\nCapítulo 4 - El método Newton",
  "fr": "Une introduction aux fractales\n\nChapitre 4 - La méthode de Newton",
  "hu": "Bevezetés a fraktálok világába\n\n4. fejezet\nA Newton-algoritmus",
  "it": "Una introduzione ai frattali\n\nCapitolo 4-Metodo di Newton",
  "pt": "Uma introdução aos fractais\n\nChapter 4-Método de Newton",
  "ro": "Fractali - O introducere\n\nCapitolul 4-Metoda lui Newton",
  "ru": "Введение в фракталы\n\nГлава 4-Метод Ньютона",
  "ar": "مقدمة في الفركتلات\n\nالفصل 4 - طريقة Newton",
  "bn": "ফ্র্যাক্টালের পরিচিতি\n\nঅধ্যায় ৪ - Newton-এর পদ্ধতি",
  "he": "מבוא לפרקטלים\n\nפרק 4 - שיטת ניוטון",
  "hi": "फ्रैक्टल का परिचय\n\nअध्याय 4 - न्यूटन की विधि",
  "hy": "Ներածություն ֆրակտալների մասին\n\nԳլուխ 4 - Newton-ի մեթոդը",
  "id": "Pengantar fraktal\n\nBab 4 - Metode Newton",
  "is": "Kynning á fraktölum\n\n4. kafli – Aðferð Newtons",
  "ja": "フラクタル入門\n\n第4章 - ニュートン法",
  "ko": "프랙탈 입문\n\n4장 - 뉴턴 방법",
  "nl": "Een inleiding tot fractals\n\nHoofdstuk 4 - Methode van Newton",
  "pl": "Wprowadzenie do fraktali\n\nRozdział 4 — Metoda Newtona",
  "sk": "Úvod do fraktálov\n\nKapitola 4 – Newtonova metóda",
  "sr": "Увод у фрактале\n\nПоглавље 4 – Њутнов метод",
  "sv": "En introduktion till fraktaler\n\nKapitel 4 – Newtons metod",
  "tr": "Fraktallara giriş\n\nBölüm 4 - Newton yöntemi",
  "uk": "Вступ до фракталів\n\nРозділ 4 — Метод Ньютона",
  "vi": "Nhập môn phân hình (fractal)\n\nChương 4 - Phương pháp Newton",
  "zh": "分形入门\n\n第 4 章 - Newton 方法",
  "zh-TW": "碎形簡介\n\n第 4 章－牛頓法（Newton's method）",
}, { pos: "center", align: "center" });
await sleep(5.000);
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("newton");
await xaos.setPeriodicity(true);
await xaos.setAngle(0.0000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
overlay.display();
overlay.setSubtitle({
  "en": "This fractal is generated by\na completely different formula:",
  "cs": "Tento fraktál je generovaný\nuplně jiným výpočtem",
  "de": "Dieses Fraktal wird auf eine\nvöllig andere Weise berechnet -",
  "es": "Este fractal es generado por\nuna fórmula completamente \ndiferente:",
  "fr": "La formule de celle-ci est\ntrès différente.",
  "hu": "Ezt a fraktált egy teljesen\nmás képlet hozza létre:",
  "it": "Questo frattale è generato\nda una formula completamente differente:",
  "pt": "Este fractal é gerado por\numa fórumla completamente diferente:",
  "ro": "Acest fractal se genereaza printr-o\nformula complet diferita:",
  "ru": "Этот фрактал сгенерирован\nсовершенно другой формулой:",
  "ar": "يُولَّد هذا الفركتل بواسطة\nصيغة مختلفة تماماً:",
  "bn": "এই ফ্র্যাক্টালটি তৈরি হয়\nসম্পূর্ণ ভিন্ন একটি সূত্র দিয়ে:",
  "he": "פרקטל זה נוצר על ידי\nנוסחה שונה לחלוטין:",
  "hi": "यह फ्रैक्टल बिल्कुल अलग सूत्र से\nबनाया जाता है:",
  "hy": "Այս ֆրակտալը ստեղծվում է լիովին\nայլ բանաձևով.",
  "id": "Fraktal ini dihasilkan oleh rumus\nyang sama sekali berbeda:",
  "is": "Þessi fraktall verður til af\nallt annarri formúlu:",
  "ja": "このフラクタルは、\nまったく異なる公式で生成されます。",
  "ko": "이 프랙탈은 완전히 다른\n공식으로 생성됩니다:",
  "nl": "Deze fractal wordt gegenereerd door\neen totaal andere formule:",
  "pl": "Ten fraktal jest generowany przez\nzupełnie inny wzór:",
  "sk": "Tento fraktál vzniká z úplne\niného vzorca:",
  "sr": "Овај фрактал настаје из потпуно\nдругачије формуле:",
  "sv": "Denna fraktal skapas av en\nhelt annan formel:",
  "tr": "Bu fraktal tamamen farklı bir\nformülle üretilir:",
  "uk": "Цей фрактал породжується\nзовсім іншою формулою:",
  "vi": "Phân hình này được tạo bởi\nmột công thức hoàn toàn khác:",
  "zh": "这个分形是由一个\n完全不同的公式生成的：",
  "zh-TW": "這個碎形是由一個\n完全不同的公式所產生的：",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "Newton's numerical method for finding\nthe roots of a polynomial x^3=1.",
  "cs": "Newtonovou aproximační metodou\npro hledání kořenů polynomu x^3=1",
  "de": "Newtonsche Approximation zum Auffinden\nder Wurzeln des Polynoms x^3=1.",
  "es": "El método numérico de Newton\npara encontrar las raices de un polinomio\nx^3=1.",
  "fr": "L'approximation de Newton\npour trouver les racines de\npolynomes cubique du type x^3=1",
  "hu": "a Newton-féle numerikus gyökvonó\neljárás, mellyel az x^3=1 egyenlet\nmegoldásait keressük.",
  "it": "metodo numerico di Newton per\ntrovare le radici di un polinomio x^3=1.",
  "pt": "O método num.de Newton para achar\nas raízes de um polinômio x^3=1.",
  "ro": "Metoda numerica a lui Newton pentru\ngasirea radacinilor ecuatiei polnomiale\nx^3=1.",
  "ru": "Численный метод Ньютона для\nнахождения корней многочлена x^3=1.",
  "ar": "طريقة Newton العددية لإيجاد\nجذور كثير الحدود x^3=1.",
  "bn": "x^3=1 বহুপদীর মূল নির্ণয়ের জন্য\nNewton-এর সংখ্যাসূচক পদ্ধতি।",
  "he": "השיטה הנומרית של ניוטון למציאת\nשורשי הפולינום x^3=1.",
  "hi": "बहुपद x^3=1 के मूल खोजने की\nन्यूटन की संख्यात्मक विधि।",
  "hy": "x^3=1 բազմանդամի արմատները գտնելու\nNewton-ի թվային մեթոդով։",
  "id": "metode numerik Newton untuk mencari\nakar polinomial x^3=1.",
  "is": "Tölulegri aðferð Newtons til að finna\nrætur margliðunnar x^3=1.",
  "ja": "多項式 x^3=1 の解を求める\nニュートンの数値解法です。",
  "ko": "다항식 x^3=1의 근을 찾는\n뉴턴의 수치해법입니다.",
  "nl": "Newtons numerieke methode om de\nnulpunten van x^3=1 te vinden.",
  "pl": "numeryczną metodę Newtona szukania\npierwiastków wielomianu x^3=1.",
  "sk": "Newtonovej numerickej metódy\nna hľadanie koreňov polynómu x^3=1.",
  "sr": "Њутновог нумеричког метода за\nтражење корена полинома x^3=1.",
  "sv": "Newtons numeriska metod för att\nhitta rötterna till polynomet x^3=1.",
  "tr": "x^3=1 polinomunun köklerini bulmak\niçin kullanılan Newton sayısal yöntemi.",
  "uk": "чисельним методом Ньютона для пошуку\nкоренів полінома x^3=1.",
  "vi": "phương pháp số Newton để tìm\nnghiệm của đa thức x^3=1.",
  "zh": "求多项式 x^3=1 的根的\nNewton 数值方法。",
  "zh-TW": "用以求多項式 x^3=1 之根的\n牛頓數值法。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "It counts the number of iterations\nrequired to get the approximate root.",
  "cs": "Sleduje se počet iterací\nnutný k dosažení přibližného výsledku",
  "de": "Gezählt wird die Anzahl der Iterationen\nbeim Auffinden der genäherten Wurzel.",
  "es": "Cuenta el número de iteraciones\nrequeridas para conseguir la raíz \naproximada.",
  "fr": "Elle compte le nombre de cycles requis\npour atteindre une racine assez juste",
  "hu": "Azt vizsgáljuk, hogy hány\niteráció szükséges ahhoz, hogy egy\nkiinduló számból eljussunk valamelyik\ngyök egy megfelelő közelítéséhez.",
  "it": "Vengono contate le iterazioni richieste\nper ottenere la radice approssimata.",
  "pt": "Ele conta o número de iterações\nnecessárias para obter a\nraiz aproximada.",
  "ro": "Numara iteratiile necesare pentru\ngasirea radacinii aproximante.",
  "ru": "Он подсчитывает количество итераций,\nнеобходимое для получения\nприблизительного корня.",
  "ar": "إنها تحسب عدد التكرارات\nاللازمة للوصول إلى الجذر التقريبي.",
  "bn": "এটি আসন্ন মূল পেতে প্রয়োজনীয়\nপুনরাবৃত্তির সংখ্যা গণনা করে।",
  "he": "היא סופרת את מספר האיטרציות\nהדרושות לקבלת קירוב לשורש.",
  "hi": "यह लगभग सही मूल पाने के लिए\nआवश्यक पुनरावृत्तियों को गिनती है।",
  "hy": "Այն հաշվում է մոտավոր արմատը\nգտնելու համար անհրաժեշտ\nիտերացիաների քանակը։",
  "id": "Metode ini menghitung jumlah iterasi\nuntuk mencapai pendekatan akar tersebut.",
  "is": "Hún telur fjölda ítrana sem þarf\ntil að nálgast rótina.",
  "ja": "近似解に到達するまでに必要な\n反復回数を数えています。",
  "ko": "근사근을 구하는 데 필요한\n반복 횟수를 셉니다.",
  "nl": "Deze telt het aantal iteraties dat\nnodig is om een wortel te benaderen.",
  "pl": "Liczy ona liczbę iteracji potrzebną\ndo uzyskania przybliżonego pierwiastka.",
  "sk": "Počíta počet iterácií potrebných\nna získanie približného koreňa.",
  "sr": "Броји итерације потребне да се\nдобије приближан корен.",
  "sv": "Den räknar antalet iterationer som\nkrävs för att nå den ungefärliga roten.",
  "tr": "Yaklaşık köke ulaşmak için gereken\niterasyon sayısını sayar.",
  "uk": "Він рахує кількість ітерацій,\nпотрібних для наближеного кореня.",
  "vi": "Nó đếm số lần lặp cần thiết\nđể đạt được nghiệm xấp xỉ.",
  "zh": "它统计求得近似根\n所需的迭代次数。",
  "zh-TW": "它計算的是逼近根\n所需的迭代次數。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "You can see the three roots\nas blue circles.",
  "cs": "Tři kořeny můžete vidět jako\nmodré kolečka",
  "de": "Sie können die drei Wurzeln\nsehen (als blaue Kreise).",
  "es": "Se pueden ver las tres raices\ncomo círculos azules.",
  "fr": "Les trois racines sont\nreprésentées par des cercles bleus",
  "hu": "A három egységgyököt kék körök jelzik.",
  "it": "I cerchi blu corrispondono\nalle tre radici.",
  "pt": "Você pode ver três raízes\nnos círculos azuis.",
  "ro": "Poti vedea cele trei radacini ca\ncercuri albastre.",
  "ru": "Вы можете видеть три\nкорня в виде синих кружков.",
  "ar": "يمكنك رؤية الجذور الثلاثة\nعلى شكل دوائر زرقاء.",
  "bn": "আপনি তিনটি মূলকে\nনীল বৃত্ত হিসেবে দেখতে পাচ্ছেন।",
  "he": "אפשר לראות את שלושת השורשים\nכעיגולים כחולים.",
  "hi": "आप तीनों मूलों को\nनीले वृत्तों के रूप में देख सकते हैं।",
  "hy": "Երեք արմատները կարող եք տեսնել\nորպես կապույտ շրջաններ։",
  "id": "Anda dapat melihat ketiga akar\nsebagai lingkaran biru.",
  "is": "Þú sérð ræturnar þrjár\nsem bláa hringi.",
  "ja": "青い円として見えているのが\n3つの解（根）です。",
  "ko": "파란 원으로 보이는 것이\n세 개의 근입니다.",
  "nl": "Je ziet de drie wortels\nals blauwe cirkels.",
  "pl": "Trzy pierwiastki widać jako\nniebieskie okręgi.",
  "sk": "Tri korene vidíte ako\nmodré kruhy.",
  "sr": "Три корена видите као\nплаве кругове.",
  "sv": "Du kan se de tre rötterna\nsom blå cirklar.",
  "tr": "Üç kökü mavi daireler olarak\ngörebilirsiniz.",
  "uk": "Три корені видно як\nсині кола.",
  "vi": "Bạn có thể thấy ba nghiệm\nlà ba hình tròn màu xanh lam.",
  "zh": "你可以看到那三个根\n显示为蓝色圆圈。",
  "zh-TW": "您可以看到那三個根\n呈現為藍色圓圈。",
}, { pos: "bottom", align: "center" });
const _ln1057 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1058 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1059 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1060 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1061 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1062 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1063 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1064 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1065 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1066 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1067 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1068 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
await Promise.all([
  _ln1057.morphTo({ mode: "complex", x1: "0.966667", y1: "-0.0333333", x2: "0.966667", y2: "0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1058.morphTo({ mode: "complex", x1: "0.966667", y1: "0.0333333", x2: "1.03333", y2: "0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1059.morphTo({ mode: "complex", x1: "0.966667", y1: "-0.0333333", x2: "1.03333", y2: "-0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1060.morphTo({ mode: "complex", x1: "1.03333", y1: "0.0333333", x2: "1.03333", y2: "-0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1061.morphTo({ mode: "complex", x1: "-0.533415", y1: "0.83323", x2: "-0.533415", y2: "0.899896" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1062.morphTo({ mode: "complex", x1: "-0.533415", y1: "0.899896", x2: "-0.466749", y2: "0.899896" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1063.morphTo({ mode: "complex", x1: "-0.533415", y1: "0.83323", x2: "-0.466749", y2: "0.83323" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1064.morphTo({ mode: "complex", x1: "-0.466749", y1: "0.899896", x2: "-0.466749", y2: "0.83323" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1065.morphTo({ mode: "complex", x1: "-0.533415", y1: "-0.83323", x2: "-0.533415", y2: "-0.899896" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1066.morphTo({ mode: "complex", x1: "-0.533415", y1: "-0.899896", x2: "-0.466749", y2: "-0.899896" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1067.morphTo({ mode: "complex", x1: "-0.533415", y1: "-0.83323", x2: "-0.466749", y2: "-0.83323" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1068.morphTo({ mode: "complex", x1: "-0.466749", y1: "-0.899896", x2: "-0.466749", y2: "-0.83323" }, { duration: 1.000, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "The most interesting parts are in places\nwhere the starting point is almost\nequidistant from two or three roots.",
  "cs": "Nejzajímavější jsou ale\nčásti, kde si výpočet nebyl jistý,\nke kterému kořenu se vydá",
  "de": "Die interessantesten Stellen sind jene,\nan denen das Newton-Verfahren unsicher\nist, welche der Wurzeln richtig ist.",
  "es": "Las partes más interesantes\nestan donde el punto de inicio es\nequidistante de dos o tres raices.",
  "fr": "Les parties intéressantes\nsont aux endroits où il est difficile\nde déterminer quelle est la racine\nla plus proche",
  "hu": "A legérdekesebbek azok a részek,\nahol a kiinduló szám kb. egyforma\ntávolságra van legalább\nkét egységgyöktől.",
  "it": "Le parti più interessanti sono nelle\nzone in cui il punto di partenza è\nquasi equidistante a due o a tre radici.",
  "pt": "As partes mais bonitas estão\nonde o ponto inicial está quase\nequidistante de duas ou três raízes.",
  "ro": "Cele mai interesante zone sunt\nlocurile in care punctul de plecare\neste aproape echidistant fata de doua\nsau trei radacini.",
  "ru": "Самые интересные части находятся в\nместах, где отправная точка почти\nравноудалена от двух или трёх корней.",
  "ar": "الأجزاء الأكثر إثارة هي في الأماكن\nالتي تكون فيها نقطة البداية\nعلى مسافة متساوية تقريباً من جذرين أو ثلاثة.",
  "bn": "সবচেয়ে আকর্ষণীয় অংশগুলো সেখানে,\nযেখানে শুরুর বিন্দুটি দুই বা তিনটি\nমূল থেকে প্রায় সমদূরত্বে অবস্থিত।",
  "he": "האזורים המעניינים ביותר הם\nמקומות שבהם נקודת ההתחלה כמעט\nשווה במרחקה משניים או שלושה שורשים.",
  "hi": "सबसे रोचक हिस्से वे हैं जहाँ\nप्रारंभिक बिंदु दो या तीन मूलों से\nलगभग समान दूरी पर होता है।",
  "hy": "Ամենահետաքրքիր մասերն այնտեղ են,\nորտեղ մեկնարկային կետը գրեթե\nհավասարահեռ է երկու կամ երեք\nարմատից։",
  "id": "Bagian paling menarik berada di tempat\ntitik awal hampir berjarak sama dari\ndua atau tiga akar.",
  "is": "Áhugaverðustu hlutarnir eru þar sem\nupphafspunkturinn er næstum jafnlangt\nfrá tveimur eða þremur rótum.",
  "ja": "最も興味深い部分は、開始点が\n2つか3つの解からほぼ等距離にある\n場所です。",
  "ko": "가장 흥미로운 부분은 시작점이\n두 개 또는 세 개의 근에서\n거의 같은 거리에 있는 곳입니다.",
  "nl": "De boeiendste delen liggen waar het\nstartpunt bijna even ver verwijderd\nis van twee of drie wortels.",
  "pl": "Najciekawsze obszary znajdują się tam,\ngdzie punkt startowy jest prawie równo\noddalony od dwóch lub trzech pierwiastków.",
  "sk": "Najzaujímavejšie časti sú tam,\nkde je počiatočný bod takmer rovnako\nvzdialený od dvoch či troch koreňov.",
  "sr": "Најзанимљивији делови су тамо где је\nпочетна тачка скоро једнако удаљена\nод два или три корена.",
  "sv": "De mest intressanta delarna finns\ndär startpunkten ligger nästan lika\nlångt från två eller tre rötter.",
  "tr": "En ilginç bölgeler, başlangıç\nnoktasının iki veya üç köke neredeyse\neşit uzaklıkta olduğu yerlerdir.",
  "uk": "Найцікавіші ділянки розташовані там,\nде початкова точка майже рівновіддалена\nвід двох або трьох коренів.",
  "vi": "Những vùng thú vị nhất là nơi\nđiểm xuất phát gần như cách đều\nhai hoặc ba nghiệm.",
  "zh": "最有趣的部分出现在\n起点到两个或三个根\n几乎等距的地方。",
  "zh-TW": "最有趣的區域位於起始點\n與兩個或三個根\n幾乎等距的位置。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
await xaos.morphView({ x: "-0.486472951", y: "-0.239423987", span: 3.400527810000e-05 }, { duration: 5.000, easing: ease.smoothInOut });
await xaos.waitComplete();
overlay.setSubtitle({
  "en": "This fractal is very self similar\nand not very interesting to explore.",
  "cs": "Fraktál je velmi soběpodobný\na tak tu už nic moc nového nenajdete",
  "de": "Das Fraktal ist sehr selbstähnlich\nund nicht besonders interessant.",
  "es": "Este fractal es muy autosimilar\ny no muy interesante para explorar.",
  "fr": "Cette fractale est trop\nrépétitive pour être intéressante\nà explorer",
  "hu": "Ez a fraktál túlságosan is önhasonló,\nezért talán nem is annyira érdekes.",
  "it": "Questo frattale è molto autosomigliante\ne non è molto interessante da esplorare.",
  "pt": "Este fractal é bastante autossemelhante\ne não muito interessante para explorar.",
  "ro": "Acest fractal este foarte auto-\nsimilar si nu prea interesant de\ncercetat.",
  "ru": "Этот фрактал очень похож на себя\nи не очень интересен для изучения.",
  "ar": "هذا الفركتل متشابه ذاتياً جداً\nوليس مثيراً كثيراً للاستكشاف.",
  "bn": "এই ফ্র্যাক্টালটি খুব স্ব-সদৃশ\nএবং ঘুরে দেখতে খুব আকর্ষণীয় নয়।",
  "he": "פרקטל זה בעל דמיון עצמי רב\nואינו מאוד מעניין לחקירה.",
  "hi": "यह फ्रैक्टल बहुत स्व-समान है और\nइसे एक्सप्लोर करना अधिक रोचक नहीं है।",
  "hy": "Այս ֆրակտալը խիստ ինքնանման է և\nուսումնասիրելու համար այնքան էլ\nհետաքրքիր չէ։",
  "id": "Fraktal ini sangat mirip diri dan tidak\nterlalu menarik untuk dijelajahi.",
  "is": "Þessi fraktall er mjög sjálfslíkur\nog ekki mjög áhugaverður til skoðunar.",
  "ja": "このフラクタルは自己相似性が強く、\n探索してもあまり変化がありません。",
  "ko": "이 프랙탈은 자기 유사성이 매우 강해\n탐험하기에 그리 흥미롭지는 않습니다.",
  "nl": "Deze fractal is sterk zelfgelijkend\nen niet erg boeiend om te verkennen.",
  "pl": "Ten fraktal jest silnie samopodobny\ni mało ciekawy do eksploracji.",
  "sk": "Tento fraktál je veľmi sebapodobný\na nie je veľmi zaujímavé ho skúmať.",
  "sr": "Овај фрактал је веома самосличан\nи није баш занимљив за истраживање.",
  "sv": "Denna fraktal är mycket självlikformig\noch inte så intressant att utforska.",
  "tr": "Bu fraktal çok kendine benzerdir ve\nkeşfetmesi pek ilginç değildir.",
  "uk": "Цей фрактал дуже самоподібний\nі не надто цікавий для дослідження.",
  "vi": "Phân hình này rất tự đồng dạng\nvà không thú vị lắm để khám phá.",
  "zh": "这个分形自相似性太强，\n探索起来不太有趣。",
  "zh-TW": "這個碎形具有很強的自相似性，\n探索起來並不是特別有趣。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "But XaoS is able to\ngenerate \"Julia-like\" sets,",
  "cs": "Ale je možné vygenerovat\n\"skoro-Juliovy\" množiny",
  "de": "Aber XaoS kann \"Pseudo-Juliamengen\"\ndafür erzeugen.",
  "es": "Pero XaoS puede generar conjuntos\nsimilares a los Julias,",
  "fr": "Mais XaoS est capable de\ngénérer des \"Julias\" dérivés.",
  "hu": "De a XaoS programmal\n\"Julia-szerű\" halmazok is készíthetők,",
  "it": "Ma XaoS è capace di\ngenerare insiemi \"tipo Julia\"",
  "pt": "Mas o XaoS é capaz de\ngerar \"conjuntos\" parecidos com Julias,",
  "ro": "Dar XaoS poate genera multimi\nasemanatoare cu multimile Julia,",
  "ru": "Но XaoS способен генерировать\n«Жюлиа-подобные» множества,",
  "ar": "لكن XaoS قادر على\nتوليد مجموعات \"شبيهة بـ Julia\"،",
  "bn": "তবে XaoS \"Julia-সদৃশ\" সেট\nতৈরি করতে পারে,",
  "he": "אך XaoS מסוגלת ליצור\nקבוצות \"דמויות ז'וליה\",",
  "hi": "लेकिन XaoS \"जूलिया जैसे\" सेट\nबना सकता है,",
  "hy": "Բայց XaoS-ը կարող է ստեղծել\n«Julia-անման» բազմություններ,",
  "id": "Namun XaoS dapat menghasilkan himpunan\n\"mirip Julia\",",
  "is": "En XaoS getur búið til\n„Julia-lík“ mengi,",
  "ja": "しかしXaoSでは、近似誤差を\nシードとして使うことで、",
  "ko": "하지만 XaoS는 근사 오차를\n시드로 사용하여",
  "nl": "Maar XaoS kan \"Julia-achtige\"\nverzamelingen genereren,",
  "pl": "Ale XaoS potrafi generować\nzbiory „typu Julii”,",
  "sk": "XaoS však dokáže generovať\n„Juliovité“ množiny,",
  "sr": "Али XaoS може да ствара\n„јулијевске“ скупове,",
  "sv": "Men XaoS kan skapa\n”Julialiknande” mängder,",
  "tr": "Ama XaoS \"Julia benzeri\" kümeler\nüretebilir;",
  "uk": "Але XaoS уміє створювати\nмножини «типу Жюліа»,",
  "vi": "Nhưng XaoS có thể tạo ra\ncác tập \"kiểu Julia\",",
  "zh": "但 XaoS 能够生成\n“类 Julia”集合，",
  "zh-TW": "但 XaoS 能夠產生\n「類茱莉亞」集合，",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "where it uses the error in the\napproximation as the seed.",
  "cs": "Kde se zvolený bod\npřičte jako chyba při aproximaci",
  "de": "Es benutzt dazu den Startwert als\nFehler bei der Approximation.",
  "es": "donde el error en la aproximación\nes la semilla.",
  "fr": "l'origine utilisée\nest l'erreur de l'approximation",
  "hu": "melyben a mag-pont\na közelítés hibája lesz.",
  "it": "dove viene utilizzato l'errore\ndi approssimazione come seme.",
  "pt": "onde ele utiliza o erro na\naproximação como a semente.",
  "ro": "unde foloseste eroarea de aproximare\ndrept samanta (valoare initiala).",
  "ru": "где он использует ошибку в\nприближении в качестве зерна.",
  "ar": "حيث يستخدم الخطأ في التقريب\nكبذرة.",
  "bn": "যেখানে আসন্ন মানের ত্রুটিটিকে\nবীজ হিসেবে ব্যবহার করা হয়।",
  "he": "שבהן היא משתמשת בשגיאת\nהקירוב בתור הזרע.",
  "hi": "जहाँ वह सन्निकटन की त्रुटि को\nसीड के रूप में उपयोग करता है।",
  "hy": "որտեղ մոտարկման սխալն օգտագործվում\nէ որպես սերմ։",
  "id": "yang menggunakan galat pendekatan\nsebagai benihnya.",
  "is": "þar sem skekkjan í nálguninni\ner notuð sem fræ.",
  "ja": "「ジュリア風」の集合を\n生成することができます。",
  "ko": "\"줄리아풍\" 집합을\n생성할 수 있습니다.",
  "nl": "waarbij de benaderingsfout als\nzaadpunt wordt gebruikt.",
  "pl": "używając błędu przybliżenia\njako ziarna.",
  "sk": "kde ako zárodok použije chybu\naproximácie.",
  "sr": "где као семе користи грешку\nапроксимације.",
  "sv": "där felet i approximationen\nanvänds som frö.",
  "tr": "burada yaklaşımdaki hata tohum\nolarak kullanılır.",
  "uk": "використовуючи похибку наближення\nяк зерно.",
  "vi": "trong đó sai số xấp xỉ được\ndùng làm hạt giống.",
  "zh": "它把近似误差作为种子。",
  "zh-TW": "將逼近過程中的誤差\n作為種子點。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "This makes the Newton fractal\nmore interesting.",
  "cs": "To vnese do výpočtu nepořadek\na učiní fraktál zajímavějším",
  "de": "Das macht das Fraktal interessanter.",
  "es": "Esto hace al fractal Newton más\ninteresante.",
  "fr": "Cela rend cette fractale\nplus intéressante",
  "hu": "Ezáltal a Newton-féle fraktál\ntalán kicsit érdekesebb.",
  "it": "Questo rende il frattale di Newton\nmolto più interessante.",
  "pt": "Isso torna o fractal de Newton\nmais interessante.",
  "ro": "Acest lucru face ca fractalul Newton\nsa devina mai interesant.",
  "ru": "Это делает фрактал Ньютона\nболее интересным.",
  "ar": "هذا يجعل فركتل Newton\nأكثر إثارة للاهتمام.",
  "bn": "এটি Newton ফ্র্যাক্টালকে\nআরও আকর্ষণীয় করে তোলে।",
  "he": "זה הופך את פרקטל ניוטון\nלמעניין יותר.",
  "hi": "इससे न्यूटन फ्रैक्टल\nअधिक रोचक हो जाता है।",
  "hy": "Դա Newton-ի ֆրակտալն ավելի\nհետաքրքիր է դարձնում։",
  "id": "Hal ini membuat fraktal Newton\nmenjadi lebih menarik.",
  "is": "Það gerir Newton-fraktalinn\náhugaverðari.",
  "ja": "これによりニュートンフラクタルが\nもっと面白くなります。",
  "ko": "이 덕분에 뉴턴 프랙탈이\n훨씬 흥미로워집니다.",
  "nl": "Dat maakt de Newton-fractal\neen stuk interessanter.",
  "pl": "Dzięki temu fraktal Newtona\nstaje się ciekawszy.",
  "sk": "Vďaka tomu je Newtonov fraktál\nomnoho zaujímavejší.",
  "sr": "То чини Њутнов фрактал\nзанимљивијим.",
  "sv": "Det gör Newtonfraktalen\nmer intressant.",
  "tr": "Bu, Newton fraktalını daha ilginç\nhâle getirir.",
  "uk": "Це робить фрактал Ньютона\nнабагато цікавішим.",
  "vi": "Điều này giúp phân hình Newton\ntrở nên thú vị hơn.",
  "zh": "这让 Newton 分形\n变得更有趣了。",
  "zh-TW": "這讓牛頓碎形變得有趣許多。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("newton");
await xaos.setJuliaPreviewSeed({ re: "1.0010901162790698318", im: "0" });
await xaos.setAngle(90.0000);
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.5467", y: "-0.02844", span: 1.927000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 959136425, phase: 0.0000 });
await xaos.waitComplete();
await xaos.morphView({ x: "-0.603817", y: "0.000543598", span: 6.292320000000e-02 }, { duration: 10.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await xaos.setPalette({ algo: "xaos-0", seed: 871883963, phase: 0.0000 });
await xaos.setFormula("newton");
await xaos.setJuliaPreviewSeed({ re: "-0.80087209302325586545", im: "0" });
await xaos.setAngle(-90.9000);
await xaos.setMaxIterations(256);
await xaos.setJuliaMode(true);
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "-2.254", y: "0.006638", span: 1.532000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1233017465, phase: 0.0000 });
await xaos.setFormula("newton");
await xaos.setJuliaPreviewSeed({ re: "-1.1275436046511628632", im: "0" });
await xaos.setAngle(92.0000);
await xaos.setMaxIterations(256);
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.33483", y: "0.0033715", span: 2.202900000000e-01 });
await xaos.setPalette({ algo: "xaos-0", seed: 1357086155, phase: 0.0000 });
await xaos.setJuliaPreviewSeed({ re: "-1.1275436046511628632", im: "0" });
await xaos.setAngle(90.0000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(256);
await xaos.setJuliaMode(true);
await xaos.setPlane("inv-mu-plus-quarter");
await xaos.setView({ x: "0.5762", y: "0.1221", span: 8.249000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1810645372, phase: 0.0000 });
await xaos.setFormula("newton");
await xaos.setJuliaPreviewSeed({ re: "-1.1275436046511628632", im: "0" });
await xaos.setAngle(92.0000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(256);
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.6110601", y: "-2.484229E-05", span: 6.533619000000e-03 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1281050362, phase: 0.0000 });
await xaos.setJuliaPreviewSeed({ re: "1.0010901162790698318", im: "0" });
await xaos.setAngle(98.0000);
await xaos.setMaxIterations(170);
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "0.252905", y: "-0.5152498", span: 4.158874000000e-03 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-1", seed: 448045853, phase: 0.0000 });
await xaos.setJuliaPreviewSeed({ re: "-0.57957848837209298431", im: "-1.084202172485504434E-19" });
await xaos.setAngle(90.0000);
await xaos.setView({ x: "-0.45641", y: "-0.0079525", span: 4.876600000000e-01 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 985867394, phase: 0.0000 });
await xaos.setJuliaPreviewSeed({ re: "0.0058931089247213081752", im: "0.0044899066259199158438" });
await xaos.setAngle(98.0000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(170);
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "0.04955468", y: "0.3812751", span: 4.336217000000e-03 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1233017465, phase: 0.0000 });
await xaos.setJuliaPreviewSeed({ re: "-1.1275436046511628632", im: "0" });
await xaos.setAngle(92.6000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(246);
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.33483", y: "0.0033715", span: 2.202900000000e-01 });
await sleep(2.000);
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("newton4");
await xaos.setPeriodicity(true);
await xaos.setAngle(0.0000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
overlay.display();
overlay.setSubtitle({
  "en": "XaoS can also generate an other\nNewton fractal.",
  "de": "XaoS kann auch noch ein anderes\nNewton Fraktal erzeugen.",
  "hu": "A XaoS program egy másik\nNewton-fraktált is ismer.",
  "it": "XaoS può anche generare\nun altro frattale di Newton.",
  "pt": "O XaoS pode ainda gerar um outro\nfractal de Newton.",
  "ro": "XaoS poate genera si un alt\nfractal Newton.",
  "ru": "XaoS также может генерировать\nдругой фрактал Ньютона.",
  "ar": "يمكن لـ XaoS أيضاً توليد\nفركتل Newton آخر.",
  "bn": "XaoS আরেকটি Newton ফ্র্যাক্টালও\nতৈরি করতে পারে।",
  "cs": "XaoS umí vygenerovat také\ndalší Newtonův fraktál.",
  "es": "XaoS también puede generar\notro fractal de Newton.",
  "fr": "XaoS peut aussi générer une autre\nfractale de Newton.",
  "he": "XaoS מסוגלת גם ליצור פרקטל\nניוטון נוסף.",
  "hi": "XaoS एक अन्य न्यूटन फ्रैक्टल भी\nबना सकता है।",
  "hy": "XaoS-ը կարող է ստեղծել նաև մեկ այլ\nNewton ֆրակտալ։",
  "id": "XaoS juga dapat menghasilkan fraktal\nNewton yang lain.",
  "is": "XaoS getur líka búið til annan\nNewton-fraktal.",
  "ja": "XaoSはもう一つの\nニュートンフラクタルも生成できます。",
  "ko": "XaoS는 또 다른 뉴턴 프랙탈도\n생성할 수 있습니다.",
  "nl": "XaoS kan ook nog een andere\nNewton-fractal genereren.",
  "pl": "XaoS potrafi też generować\ninny fraktal Newtona.",
  "sk": "XaoS dokáže vytvoriť aj ďalší\nNewtonov fraktál.",
  "sr": "XaoS може да створи и још један\nЊутнов фрактал.",
  "sv": "XaoS kan också skapa en annan\nNewtonfraktal.",
  "tr": "XaoS başka bir Newton fraktalı da\nüretebilir.",
  "uk": "XaoS також може створювати\nінший фрактал Ньютона.",
  "vi": "XaoS cũng có thể tạo ra một\nphân hình Newton khác.",
  "zh": "XaoS 还能生成另一个\nNewton 分形。",
  "zh-TW": "XaoS 也能產生\n另一個牛頓碎形：",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "Newton's numerical method for finding\nthe roots of a polynomial x^4=1.",
  "de": "Newtonsche Approximation zum Auffinden\nder Wurzeln des Polynoms x^4=1.",
  "hu": "Ez a kép a Newton-féle 4.\ngyök-vonó algoritmust mutatja be.",
  "it": "Metodo numerico di Newton per\ntrovare le radici di un polinomio x^4=1.",
  "pt": "O método num.de Newton para achar\nas raízes do polinômio x^4=1.",
  "ro": "Metoda numerica a lui Newton pentru\ngasirea radacinilor ecuatiei polinomoale\nx^4=1.",
  "ru": "Численный метод Ньютона для\nнахождения корней многочлена x^4=1.",
  "ar": "طريقة Newton العددية لإيجاد\nجذور كثير الحدود x^4=1.",
  "bn": "x^4=1 বহুপদীর মূল নির্ণয়ের জন্য\nNewton-এর সংখ্যাসূচক পদ্ধতি।",
  "cs": "Newtonovu numerickou metodu\npro hledání kořenů polynomu x^4=1.",
  "es": "El método numérico de Newton para\nhallar las raíces del polinomio\nx^4=1.",
  "fr": "La méthode numérique de Newton pour\ntrouver les racines du polynôme\nx^4=1.",
  "he": "השיטה הנומרית של ניוטון למציאת\nשורשי הפולינום x^4=1.",
  "hi": "बहुपद x^4=1 के मूल खोजने की\nन्यूटन की संख्यात्मक विधि।",
  "hy": "x^4=1 բազմանդամի արմատները գտնելու\nNewton-ի թվային մեթոդը։",
  "id": "Metode numerik Newton untuk mencari\nakar polinomial x^4=1.",
  "is": "Tölulega aðferð Newtons til að finna\nrætur margliðunnar x^4=1.",
  "ja": "多項式 x^4=1 の解を求める\nニュートンの数値解法です。",
  "ko": "다항식 x^4=1의 근을 찾는\n뉴턴의 수치해법입니다.",
  "nl": "Newtons numerieke methode om de\nnulpunten van x^4=1 te vinden.",
  "pl": "Numeryczną metodę Newtona szukania\npierwiastków wielomianu x^4=1.",
  "sk": "Newtonovu numerickú metódu\nna hľadanie koreňov polynómu x^4=1.",
  "sr": "Њутнов нумерички метод за тражење\nкорена полинома x^4=1.",
  "sv": "Newtons numeriska metod för att\nhitta rötterna till polynomet x^4=1.",
  "tr": "x^4=1 polinomunun köklerini bulmak\niçin kullanılan Newton sayısal yöntemi.",
  "uk": "Чисельним методом Ньютона для пошуку\nкоренів полінома x^4=1.",
  "vi": "Phương pháp số Newton để tìm\nnghiệm của đa thức x^4=1.",
  "zh": "求多项式 x^4=1 的根的\nNewton 数值方法。",
  "zh-TW": "用以求多項式 x^4=1 之根的\n牛頓數值法。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "You can see the four roots\nas blue circles.",
  "de": "Auch hier können Sie die vier Wurzeln\nsehen (als blaue Kreise).",
  "hu": "A négy gyököt kék\nkörök szemléltetik.",
  "it": "I cerchi blu corrispondono\nalle quattro radici.",
  "pt": "Você pode ver as quatro raízes\nnos círculos azuis.",
  "ro": "Poti vedea cele patru radacini\ndrept cercuri albastre.",
  "ru": "Вы можете увидеть четыре\nкорня в виде синих кружков.",
  "ar": "يمكنك رؤية الجذور الأربعة\nعلى شكل دوائر زرقاء.",
  "bn": "আপনি চারটি মূলকে\nনীল বৃত্ত হিসেবে দেখতে পাচ্ছেন।",
  "cs": "Čtyři kořeny můžete vidět\njako modré kruhy.",
  "es": "Puedes ver las cuatro raíces\ncomo círculos azules.",
  "fr": "Vous pouvez voir les quatre racines\nsous forme de cercles bleus.",
  "he": "אפשר לראות את ארבעת השורשים\nכעיגולים כחולים.",
  "hi": "आप चारों मूलों को\nनीले वृत्तों के रूप में देख सकते हैं।",
  "hy": "Չորս արմատները կարող եք տեսնել\nորպես կապույտ շրջաններ։",
  "id": "Anda dapat melihat keempat akar\nsebagai lingkaran biru.",
  "is": "Þú sérð ræturnar fjórar\nsem bláa hringi.",
  "ja": "青い円として見えているのが\n4つの解（根）です。",
  "ko": "파란 원으로 보이는 것이\n네 개의 근입니다.",
  "nl": "Je ziet de vier wortels\nals blauwe cirkels.",
  "pl": "Cztery pierwiastki widać jako\nniebieskie okręgi.",
  "sk": "Štyri korene vidíte ako\nmodré kruhy.",
  "sr": "Четири корена видите као\nплаве кругове.",
  "sv": "Du kan se de fyra rötterna\nsom blå cirklar.",
  "tr": "Dört kökü mavi daireler olarak\ngörebilirsiniz.",
  "uk": "Чотири корені видно як\nсині кола.",
  "vi": "Bạn có thể thấy bốn nghiệm\nlà bốn hình tròn màu xanh lam.",
  "zh": "你可以看到那四个根\n显示为蓝色圆圈。",
  "zh-TW": "您可以看到四個根\n呈現為藍色圓圈。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
const _ln1069 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1070 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1071 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1072 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1073 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1074 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1075 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1076 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1077 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1078 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1079 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1080 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1081 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1082 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1083 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
const _ln1084 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ff7070" });
await Promise.all([
  _ln1069.morphTo({ mode: "complex", x1: "0.966667", y1: "-0.0333333", x2: "0.966667", y2: "0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1070.morphTo({ mode: "complex", x1: "0.966667", y1: "0.0333333", x2: "1.03333", y2: "0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1071.morphTo({ mode: "complex", x1: "0.966667", y1: "-0.0333333", x2: "1.03333", y2: "-0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1072.morphTo({ mode: "complex", x1: "1.03333", y1: "0.0333333", x2: "1.03333", y2: "-0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1073.morphTo({ mode: "complex", x1: "-0.966667", y1: "-0.0333333", x2: "-0.966667", y2: "0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1074.morphTo({ mode: "complex", x1: "-0.966667", y1: "0.0333333", x2: "-1.03333", y2: "0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1075.morphTo({ mode: "complex", x1: "-0.966667", y1: "-0.0333333", x2: "-1.03333", y2: "-0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1076.morphTo({ mode: "complex", x1: "-1.03333", y1: "0.0333333", x2: "-1.03333", y2: "-0.0333333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1077.morphTo({ mode: "complex", x1: "-0.0333333", y1: "0.966667", x2: "0.0333333", y2: "0.966667" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1078.morphTo({ mode: "complex", x1: "0.0333333", y1: "0.966667", x2: "0.0333333", y2: "1.03333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1079.morphTo({ mode: "complex", x1: "-0.0333333", y1: "0.966667", x2: "-0.0333333", y2: "1.03333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1080.morphTo({ mode: "complex", x1: "0.0333333", y1: "1.03333", x2: "-0.0333333", y2: "1.03333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1081.morphTo({ mode: "complex", x1: "-0.0333333", y1: "-0.966667", x2: "0.0333333", y2: "-0.966667" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1082.morphTo({ mode: "complex", x1: "0.0333333", y1: "-0.966667", x2: "0.0333333", y2: "-1.03333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1083.morphTo({ mode: "complex", x1: "-0.0333333", y1: "-0.966667", x2: "-0.0333333", y2: "-1.03333" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1084.morphTo({ mode: "complex", x1: "0.0333333", y1: "-1.03333", x2: "-0.0333333", y2: "-1.03333" }, { duration: 1.000, easing: ease.smoothInOut }),
]);
await overlay.textSleep();
overlay.display();
await xaos.reset();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "An introduction to fractals\n\nChapter 5-Barnsley's formula",
  "cs": "Úvod do fraktálů\n\nČást pátá - Formulka pana Barnsleyho",
  "de": "Fraktale - Eine Einführung\n\nKapitel 5 - Die Barnsley-Formel",
  "es": "Una introducción a los fractales\n\nCapítulo 5 - Fórmula de Barnsley",
  "fr": "Une introduction aux fractales\n\nChapitre 5 - la formule de Barnsley",
  "hu": "Bevezetés a fraktálok világába\n\n5. fejezet\nBarnsley formulája",
  "it": "Una introduzione ai frattali\n\nCapitolo 5-La formula di Barnsley",
  "pt": "Uma introdução aos fractais\n\nChapter 5-Fórmula de Barnsley",
  "ro": "Fractali - O introducere\n\nCapitolul 5-Formula lui Barnsley",
  "ru": "Введение в фракталы\n\nГлава 5-Формула Барнсли",
  "ar": "مقدمة في الفركتلات\n\nالفصل 5 - صيغة Barnsley",
  "bn": "ফ্র্যাক্টালের পরিচিতি\n\nঅধ্যায় ৫ - Barnsley-এর সূত্র",
  "he": "מבוא לפרקטלים\n\nפרק 5 - הנוסחה של בארנסלי",
  "hi": "फ्रैक्टल का परिचय\n\nअध्याय 5 - बार्न्सली का सूत्र",
  "hy": "Ներածություն ֆրակտալների մասին\n\nԳլուխ 5 - Barnsley-ի բանաձևը",
  "id": "Pengantar fraktal\n\nBab 5 - Rumus Barnsley",
  "is": "Kynning á fraktölum\n\n5. kafli – Formúla Barnsleys",
  "ja": "フラクタル入門\n\n第5章 - バーンズリーの式",
  "ko": "프랙탈 입문\n\n5장 - 반슬리의 공식",
  "nl": "Een inleiding tot fractals\n\nHoofdstuk 5 - Formule van Barnsley",
  "pl": "Wprowadzenie do fraktali\n\nRozdział 5 — Wzór Barnsleya",
  "sk": "Úvod do fraktálov\n\nKapitola 5 – Barnsleyho vzorec",
  "sr": "Увод у фрактале\n\nПоглавље 5 – Барнслијева формула",
  "sv": "En introduktion till fraktaler\n\nKapitel 5 – Barnsleys formel",
  "tr": "Fraktallara giriş\n\nBölüm 5 - Barnsley formülü",
  "uk": "Вступ до фракталів\n\nРозділ 5 — Формула Барнслі",
  "vi": "Nhập môn phân hình (fractal)\n\nChương 5 - Công thức Barnsley",
  "zh": "分形入门\n\n第 5 章 - Barnsley 公式",
  "zh-TW": "碎形簡介\n\n第 5 章－巴恩斯利（Barnsley）公式",
}, { pos: "center", align: "center" });
await sleep(5.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1686618586, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setPalette({ cycleEnabled: false });
await xaos.setPeriodicity(true);
await xaos.setJuliaPreviewSeed({ re: "1.0010901162790698318", im: "-0.62500000000000004022" });
await xaos.setAngle(0.0000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setJuliaMode(false);
await xaos.setPlane("mu");
await xaos.setView({ x: "0", y: "0", span: 2.500000000000e+00 });
overlay.display();
overlay.setSubtitle({
  "en": "Another formula\nintroduced by Michael Barnsley",
  "cs": "Jinou formulku si\nvymyslel pan Michael Barnsley",
  "de": "Eine weitere Formel, die von\nMichael Barnsley eingeführt wurde.",
  "es": "Otra fórmula de\nMichael Barnsley",
  "fr": "Une autre formule, découverte\npar Michael Barnsley",
  "hu": "A Michael Barnsley\náltal bevezetett formula",
  "it": "Un'altra formula,\nintrodotta da Michael Barnsley,",
  "pt": "Uma outra fórmula\nintroduzida por Michael Barnsley",
  "ro": "Inca o formula a lui\nMichael Barnsley",
  "ru": "Ещё одна формула,\nпредставленная Майклом Барнсли",
  "ar": "صيغة أخرى\nقدمها مايكل بارنسلي (Michael Barnsley)",
  "bn": "Michael Barnsley-এর প্রবর্তিত\nআরেকটি সূত্র",
  "he": "נוסחה נוספת\nשהציג מייקל בארנסלי",
  "hi": "माइकल बार्न्सली द्वारा प्रस्तुत\nएक अन्य सूत्र",
  "hy": "Մեկ այլ բանաձև՝ առաջարկված\nMichael Barnsley-ի կողմից,",
  "id": "Rumus lain yang diperkenalkan\noleh Michael Barnsley",
  "is": "Önnur formúla sem Michael Barnsley\nkynnti til sögunnar",
  "ja": "マイケル・バーンズリーが\n紹介した別の公式から、",
  "ko": "마이클 반슬리가 소개한\n또 다른 공식은",
  "nl": "Een andere formule,\nbedacht door Michael Barnsley,",
  "pl": "Inny wzór wprowadzony\nprzez Michaela Barnsleya",
  "sk": "Ďalší vzorec, ktorý zaviedol\nMichael Barnsley,",
  "sr": "Још једна формула коју је увео\nМајкл Барнсли (Michael Barnsley)",
  "sv": "En annan formel som introducerades\nav Michael Barnsley",
  "tr": "Michael Barnsley tarafından\ntanıtılan bir başka formül",
  "uk": "Інша формула, запропонована\nМайклом Барнслі,",
  "vi": "Một công thức khác do\nMichael Barnsley giới thiệu",
  "zh": "Michael Barnsley 提出的\n另一个公式",
  "zh-TW": "由麥可·巴恩斯利（Michael Barnsley）\n提出的另一個公式",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "generates this strange fractal.",
  "cs": "Výsledkem je tento podivný fraktál",
  "de": "Sie erzeugt dieses seltsame Fraktal.",
  "es": "genera un estraño fractal.",
  "fr": "Crée de très étranges fractales",
  "hu": "generálja ezt a furcsa fraktált.",
  "it": "genera questo strano frattale.",
  "pt": "gera este fractal estranho.",
  "ro": "genereaza acest fractal ciudat.",
  "ru": "генерирует этот странный фрактал.",
  "ar": "تُولِّد هذا الفركتل الغريب.",
  "bn": "এই অদ্ভুত ফ্র্যাক্টালটি তৈরি করে।",
  "he": "יוצרת את הפרקטל המוזר הזה.",
  "hi": "यह अजीब फ्रैक्टल बनाता है।",
  "hy": "ստեղծում է այս տարօրինակ ֆրակտալը։",
  "id": "menghasilkan fraktal yang aneh ini.",
  "is": "skapar þennan undarlega fraktal.",
  "ja": "この不思議なフラクタルが\n生成されます。",
  "ko": "이 기묘한 프랙탈을\n생성합니다.",
  "nl": "genereert deze vreemde fractal.",
  "pl": "generuje ten niezwykły fraktal.",
  "sk": "vytvára tento zvláštny fraktál.",
  "sr": "ствара овај чудан фрактал.",
  "sv": "skapar denna märkliga fraktal.",
  "tr": "bu tuhaf fraktalı üretir.",
  "uk": "породжує цей дивний фрактал.",
  "vi": "tạo ra phân hình kỳ lạ này.",
  "zh": "生成了这个奇特的分形。",
  "zh-TW": "會產生這個奇特的碎形。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "It is not very interesting\nto explore,",
  "cs": "Nepatří zrovna k nejzajímavějším",
  "de": "Es hat keine besonders interessanten\nStellen -",
  "es": "No es muy interesante para\nexplorar,",
  "fr": "Peu intéressantes à explorer",
  "hu": "Belenagyítani nem\nannyira izgalmas,",
  "it": "Non è molto interessante\nda esplorare,",
  "pt": "Ele não é muito interesante\npara ser explorado,",
  "ro": "Nu este foarte interesant de\nexplorat,",
  "ru": "Его не очень интересно\nисследовать,",
  "ar": "ليس مثيراً جداً للاهتمام\nعند استكشافه،",
  "bn": "এটি ঘুরে দেখতে খুব একটা\nআকর্ষণীয় নয়,",
  "he": "הוא לא מאוד מעניין\nלחקירה,",
  "hi": "इसे एक्सप्लोर करना बहुत\nरोचक नहीं है,",
  "hy": "Այն ուսումնասիրելն այնքան էլ\nհետաքրքիր չէ,",
  "id": "Fraktal ini tidak terlalu menarik\nuntuk dijelajahi,",
  "is": "Hann er ekki mjög spennandi\ntil skoðunar,",
  "ja": "探索するにはあまり\n面白くありませんが、",
  "ko": "탐험하기에는 그다지\n흥미롭지 않지만,",
  "nl": "Hij is niet zo heel boeiend\nom te verkennen,",
  "pl": "Nie jest zbyt ciekawy\ndo eksploracji,",
  "sk": "Nie je veľmi zaujímavé\nho skúmať,",
  "sr": "Није баш занимљив за истраживање,",
  "sv": "Den är inte så intressant\natt utforska,",
  "tr": "Keşfetmesi pek ilginç sayılmaz,",
  "uk": "Його не дуже цікаво\nдосліджувати,",
  "vi": "Nó không thú vị lắm\nđể khám phá,",
  "zh": "它探索起来\n并不是很有趣，",
  "zh-TW": "探索這個碎形本身\n並不是非常有趣，",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
const _ln1085 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ffe182" });
const _ln1086 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ffe182" });
const _ln1087 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ffe182" });
const _ln1088 = overlay.addLine({ mode: "complex", x1: "0", y1: "0", x2: "0", y2: "0", color: "#ffe182" });
await xaos.setFastJulia(true);
await Promise.all([
  _ln1085.morphTo({ mode: "complex", x1: "0.97109", y1: "-0.655", x2: "1.03109", y2: "-0.655" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1086.morphTo({ mode: "complex", x1: "1.03109", y1: "-0.655", x2: "1.03109", y2: "-0.595" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1087.morphTo({ mode: "complex", x1: "0.97109", y1: "-0.595", x2: "1.03109", y2: "-0.595" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1088.morphTo({ mode: "complex", x1: "0.97109", y1: "-0.655", x2: "0.97109", y2: "-0.595" }, { duration: 1.000, easing: ease.smoothInOut }),
]);
overlay.setSubtitle({
  "en": "but it has beautiful Julias!",
  "cs": "Jeho Juliovy množiny\nvypadají mnohem lépe.",
  "de": "Aber ihre Juliamengen sind hübsch.",
  "es": "pero tiene maravillosos julias",
  "fr": "Mais qui pointe sur de\nsuperbes \"Julias\"!",
  "hu": "de szép Julia-halmazai vannak!",
  "it": "ma contiene bellissimi Julia!",
  "pt": "mas ele tem lindos conjuntos Julia!",
  "ro": "dar are multimi Julia foarte frumoase!",
  "ru": "но у него прекрасные Жюлиа!",
  "ar": "لكن له مجموعات Julia رائعة الجمال!",
  "bn": "তবে এর Julia সেটগুলো দারুণ সুন্দর!",
  "he": "אבל יש לו קבוצות ז'וליה יפהפיות!",
  "hi": "परंतु इसके जूलिया सेट\nबेहद सुंदर हैं!",
  "hy": "բայց ունի գեղեցիկ Julia բազմություններ։",
  "id": "tetapi memiliki himpunan Julia yang indah!",
  "is": "en hann á falleg Julia-mengi!",
  "ja": "美しいジュリア集合を\n持っています！",
  "ko": "아름다운 줄리아 집합을\n가지고 있습니다!",
  "nl": "maar heeft prachtige Julia-verzamelingen!",
  "pl": "ale ma piękne zbiory Julii!",
  "sk": "ale má nádherné Juliove množiny!",
  "sr": "али има прелепе Јулијеве скупове!",
  "sv": "men den har vackra Juliamängder!",
  "tr": "ama harika Julia kümeleri vardır!",
  "uk": "але він має чудові множини Жюліа!",
  "vi": "nhưng các tập Julia của nó rất đẹp!",
  "zh": "但它的 Julia 集非常美丽！",
  "zh-TW": "但它的茱莉亞集合卻非常美麗！",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
const _ln1089 = overlay.addLine({ mode: "complex", x1: "0.97109", y1: "-0.655", x2: "1.03109", y2: "-0.655", color: "#ffe182" });
const _ln1090 = overlay.addLine({ mode: "complex", x1: "1.03109", y1: "-0.655", x2: "1.03109", y2: "-0.595", color: "#ffe182" });
const _ln1091 = overlay.addLine({ mode: "complex", x1: "0.97109", y1: "-0.595", x2: "1.03109", y2: "-0.595", color: "#ffe182" });
const _ln1092 = overlay.addLine({ mode: "complex", x1: "0.97109", y1: "-0.655", x2: "0.97109", y2: "-0.595", color: "#ffe182" });
await Promise.all([
  xaos.morphJulia({ re: "1.0327", im: "0.5" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1089.morphTo({ mode: "complex", x1: "1.0027", y1: "0.47", x2: "1.0627", y2: "0.47" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1090.morphTo({ mode: "complex", x1: "1.0627", y1: "0.47", x2: "1.0627", y2: "0.53" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1091.morphTo({ mode: "complex", x1: "1.0027", y1: "0.53", x2: "1.0627", y2: "0.53" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1092.morphTo({ mode: "complex", x1: "1.0027", y1: "0.47", x2: "1.0027", y2: "0.53" }, { duration: 2.000, easing: ease.smoothInOut }),
]);
await Promise.all([
  xaos.morphJulia({ re: "0.3582", im: "1.237" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1089.morphTo({ mode: "complex", x1: "0.3282", y1: "1.207", x2: "0.3882", y2: "1.207" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1090.morphTo({ mode: "complex", x1: "0.3882", y1: "1.207", x2: "0.3882", y2: "1.267" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1091.morphTo({ mode: "complex", x1: "0.3282", y1: "1.267", x2: "0.3882", y2: "1.267" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1092.morphTo({ mode: "complex", x1: "0.3282", y1: "1.207", x2: "0.3282", y2: "1.267" }, { duration: 2.000, easing: ease.smoothInOut }),
]);
await Promise.all([
  xaos.morphJulia({ re: "-0.3582", im: "1.237" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1089.morphTo({ mode: "complex", x1: "-0.3882", y1: "1.207", x2: "-0.3282", y2: "1.207" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1090.morphTo({ mode: "complex", x1: "-0.3282", y1: "1.207", x2: "-0.3282", y2: "1.267" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1091.morphTo({ mode: "complex", x1: "-0.3882", y1: "1.267", x2: "-0.3282", y2: "1.267" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1092.morphTo({ mode: "complex", x1: "-0.3882", y1: "1.207", x2: "-0.3882", y2: "1.267" }, { duration: 2.000, easing: ease.smoothInOut }),
]);
await Promise.all([
  xaos.morphJulia({ re: "-1.0327", im: "0.65" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1089.morphTo({ mode: "complex", x1: "-1.0627", y1: "0.62", x2: "-1.0027", y2: "0.62" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1090.morphTo({ mode: "complex", x1: "-1.0027", y1: "0.62", x2: "-1.0027", y2: "0.68" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1091.morphTo({ mode: "complex", x1: "-1.0627", y1: "0.68", x2: "-1.0027", y2: "0.68" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1092.morphTo({ mode: "complex", x1: "-1.0627", y1: "0.62", x2: "-1.0627", y2: "0.68" }, { duration: 2.000, easing: ease.smoothInOut }),
]);
await Promise.all([
  xaos.morphJulia({ re: "-1.1591", im: "-0.6125" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1089.morphTo({ mode: "complex", x1: "-1.1891", y1: "-0.6425", x2: "-1.1291", y2: "-0.6425" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1090.morphTo({ mode: "complex", x1: "-1.1291", y1: "-0.6425", x2: "-1.1291", y2: "-0.5825" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1091.morphTo({ mode: "complex", x1: "-1.1891", y1: "-0.5825", x2: "-1.1291", y2: "-0.5825" }, { duration: 2.000, easing: ease.smoothInOut }),
  _ln1092.morphTo({ mode: "complex", x1: "-1.1891", y1: "-0.6425", x2: "-1.1891", y2: "-0.5825" }, { duration: 2.000, easing: ease.smoothInOut }),
]);
await Promise.all([
  _ln1089.morphTo({ mode: "complex", x1: "-1.1591", y1: "-0.6125", x2: "-1.1591", y2: "-0.6125" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1090.morphTo({ mode: "complex", x1: "-1.1591", y1: "-0.6125", x2: "-1.1591", y2: "-0.6125" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1091.morphTo({ mode: "complex", x1: "-1.1591", y1: "-0.6125", x2: "-1.1591", y2: "-0.6125" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1092.morphTo({ mode: "complex", x1: "-1.1591", y1: "-0.6125", x2: "-1.1591", y2: "-0.6125" }, { duration: 1.000, easing: ease.smoothInOut }),
]);
overlay.display();
overlay.setSubtitle({
  "en": "It is interesting because it has\na \"crystalline\" structure,",
  "cs": "Jejich struktura připomíná krystaly,",
  "de": "Es hat interessanterweise eine\n\"kristalline\" Struktur,",
  "es": "Es interesante por su estructura\ncristalina,",
  "fr": "C'est intéressant car les structures\nsont \"cristallines\"",
  "hu": "Érdekessége az ún.\nkristályvonal-struktúra,",
  "it": "È interessante perché ha\nuna struttura \"cristallina\",",
  "pt": "Ele é interessante porque tem\numa \"estrutura\" cristalina,",
  "ro": "Este interesant pentru ca are\no structura \"cristalina\",",
  "ru": "Он интересен, потому что имеет\n«кристаллическую» структуру,",
  "ar": "مثير للاهتمام لأن له\nبنية \"بلورية\"،",
  "bn": "এটি আকর্ষণীয় কারণ এর গঠন\n\"স্ফটিকের মতো\",",
  "he": "הוא מעניין משום שיש לו\nמבנה \"גבישי\",",
  "hi": "यह रोचक है क्योंकि इसकी संरचना\n\"क्रिस्टलीय\" है,",
  "hy": "Այն հետաքրքիր է, քանի որ ունի\n«բյուրեղային» կառուցվածք՝",
  "id": "Fraktal ini menarik karena memiliki\nstruktur \"kristalin\",",
  "is": "Hann er áhugaverður vegna þess að\nhann hefur „kristals“-uppbyggingu,",
  "ja": "他の多くのフラクタルで見られる\n「有機的」な構造ではなく、",
  "ko": "다른 많은 프랙탈에서 볼 수 있는\n\"유기적인\" 구조가 아니라,",
  "nl": "Hij is interessant omdat hij een\n\"kristallijne\" structuur heeft,",
  "pl": "Jest ciekawy, ponieważ ma\n„krystaliczną” strukturę,",
  "sk": "Je zaujímavý tým, že má\n„kryštalickú“ štruktúru,",
  "sr": "Занимљив је зато што има\n„кристалну“ структуру,",
  "sv": "Den är intressant eftersom den\nhar en ”kristallin” struktur,",
  "tr": "\"Kristalimsi\" bir yapıya sahip\nolması bakımından ilginçtir;",
  "uk": "Він цікавий своєю\n«кристалічною» структурою,",
  "vi": "Nó thú vị ở chỗ có\ncấu trúc dạng \"tinh thể\",",
  "zh": "有趣的是，它具有\n一种“晶体”般的结构，",
  "zh-TW": "它有趣的地方在於\n具有「結晶狀」的結構，",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "rather than the \"organic\"\nstructure found in many other\nfractals.",
  "cs": "narozdíl od většiny ostatních \nfraktálů v XaoSovi, které \nvypadají spíše organicky",
  "de": "im Gegensatz zu den \"organischen\"\nStrukturen vieler anderer Fraktale.",
  "es": "Mejor que la estructura orgánica\nencontrada en otros muchos fractales.",
  "fr": "au lieu des formes \"organiques\" \ndes autres fractales",
  "hu": "ami eltér a szokásos\n\"organikus\" struktúrától.",
  "it": "a differenza della struttura\n\"organica\" che che si trova\nin molti altri frattali.",
  "pt": "em vez da \"estrutura\"\norgânica encontrada em muitos outros\nfractais.",
  "ro": "mai degraba decat o structura\n\"organica\" gasita in multi alti\nfractali.",
  "ru": "скорее, чем «органическая» структура,\nвстречающаяся во многих других\nфракталах.",
  "ar": "بدلاً من البنية \"العضوية\"\nالموجودة في العديد من\nالفركتلات الأخرى.",
  "bn": "অন্যান্য অনেক ফ্র্যাক্টালে দেখা\n\"জৈবিক\" গঠনের মতো নয়।",
  "he": "ולא המבנה ה\"אורגני\"\nשנמצא בפרקטלים רבים אחרים.",
  "hi": "न कि अन्य कई फ्रैक्टल में पाई\nजाने वाली \"जैविक\" संरचना।",
  "hy": "ի տարբերություն այլ ֆրակտալների\n«օրգանական» կառուցվածքի։",
  "id": "bukan struktur \"organik\" seperti yang\nditemukan pada banyak fraktal lain.",
  "is": "frekar en þá „lífrænu“ uppbyggingu\nsem finnst í mörgum öðrum\nfraktölum.",
  "ja": "「結晶的」な構造を\n持っている点が興味深いところです。",
  "ko": "\"결정 같은\" 구조를 지닌다는\n점이 흥미롭습니다.",
  "nl": "in plaats van de \"organische\"\nstructuur die je bij veel andere\nfractals aantreft.",
  "pl": "zamiast „organicznej” struktury\nspotykanej w wielu innych\nfraktalach.",
  "sk": "na rozdiel od „organickej“\nštruktúry, ktorú nájdeme\nv mnohých iných fraktáloch.",
  "sr": "за разлику од „органске“ структуре\nкоја се налази код многих других\nфрактала.",
  "sv": "snarare än den ”organiska”\nstruktur som finns i många\nandra fraktaler.",
  "tr": "pek çok diğer fraktalda görülen\n\"organik\" yapının aksine.",
  "uk": "на відміну від «органічної»\nструктури багатьох інших\nфракталів.",
  "vi": "thay vì cấu trúc \"hữu cơ\"\nthường thấy ở nhiều phân hình khác.",
  "zh": "而不是许多其他分形中\n常见的“有机”结构。",
  "zh-TW": "而不是許多其他碎形中\n常見的「有機」結構。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setFastJulia(false);
await xaos.setJuliaMode(true);
await xaos.setPalette({ algo: "xaos-0", seed: 1183407127, phase: 0.0000 });
await xaos.setJuliaPreviewSeed({ re: "1.0485101744186047187", im: "-0.04166666666666666934" });
await xaos.setMaxIterations(311);
await xaos.setColoring({ out: "iter+real" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "-0.1884", y: "-0.202", span: 7.146000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 25997414, phase: 0.0000 });
await xaos.setFilter("edge2", true);
await xaos.setJuliaPreviewSeed({ re: "-1.0472928330130634481", im: "-0.087398343635324930658" });
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "-0.1851", y: "-0.09928", span: 7.507000000000e+00 });
await sleep(2.000);
await xaos.setFilter("edge2", false);
await xaos.setPalette({ algo: "xaos-2", seed: 558734359, phase: 0.0000 });
await xaos.setJuliaPreviewSeed({ re: "0.82617606890462195329", im: "-0.59250450310750061547" });
await xaos.setMaxIterations(54);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zmag" });
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.5141", y: "0.2394", span: 1.840000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-1", seed: 1355057888, phase: 0.0000 });
await xaos.setJuliaPreviewSeed({ re: "-1.0221656976744186704", im: "-0.062500000000000004012" });
await xaos.setAngle(-310.0000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(33);
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "-0.78537", y: "0.20149", span: 4.353500000000e-01 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-1", seed: 1808462409, phase: 0.0000 });
await xaos.setJuliaPreviewSeed({ re: "0.58205451272674395567", im: "0.83592626580482287831" });
await xaos.setAngle(-405.0000);
await xaos.setMaxIterations(50);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zmag" });
await xaos.setPlane("lambda");
await xaos.setView({ x: "1.009", y: "0.04757", span: 2.973000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-2", seed: 2052922397, phase: 0.0000 });
await xaos.setFormula("barnsley");
await xaos.setJuliaPreviewSeed({ re: "0.0054390291189111917214", im: "-1.0091451435058578867" });
await xaos.setMaxIterations(38);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "decomp" });
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "1.0166", y: "-0.015562", span: 5.597200000000e-01 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1686618586, phase: 0.0000 });
await xaos.setFormula("barnsley2");
await xaos.setPalette({ cycleEnabled: false });
await xaos.setPeriodicity(true);
await xaos.setJuliaPreviewSeed({ re: "1.0010901162790698318", im: "-0.62500000000000004022" });
await xaos.setAngle(0.0000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setJuliaMode(false);
await xaos.setPlane("mu");
await xaos.setView({ x: "0", y: "0", span: 2.500000000000e+00 });
overlay.display();
overlay.setSubtitle({
  "en": "Michael Barnsley has also introduced\nother formulas.",
  "de": "Michael Barnsley hat auch andere\nFormeln eingeführt.",
  "hu": "Michael Barnsley nevéhez\ntovábbi fraktálok is fűződnek.",
  "it": "Michael Barnsley ha anche introdotto\naltre formule.",
  "pt": "Michael Barnsley também introduziu\noutras fórmulas.",
  "ro": "Michael Barnsley a descoperit si\nalte formule.",
  "ru": "Майкл Барнсли также представил\nдругие формулы.",
  "ar": "قدم مايكل بارنسلي أيضاً\nصيغاً أخرى.",
  "bn": "Michael Barnsley আরও কিছু\nসূত্র প্রবর্তন করেছেন।",
  "cs": "Michael Barnsley zavedl\ni další formule.",
  "es": "Michael Barnsley también ha\nintroducido otras fórmulas.",
  "fr": "Michael Barnsley a aussi introduit\nd'autres formules.",
  "he": "מייקל בארנסלי הציג גם\nנוסחאות אחרות.",
  "hi": "माइकल बार्न्सली ने अन्य सूत्र भी\nप्रस्तुत किए हैं।",
  "hy": "Michael Barnsley-ն առաջարկել է\nնաև այլ բանաձևեր։",
  "id": "Michael Barnsley juga memperkenalkan\nrumus-rumus lainnya.",
  "is": "Michael Barnsley kynnti einnig\naðrar formúlur.",
  "ja": "マイケル・バーンズリーは\n他にも公式を紹介しています。",
  "ko": "마이클 반슬리는 다른 공식들도\n소개했습니다.",
  "nl": "Michael Barnsley heeft ook nog andere\nformules geïntroduceerd.",
  "pl": "Michael Barnsley wprowadził także\ninne wzory.",
  "sk": "Michael Barnsley zaviedol\naj ďalšie vzorce.",
  "sr": "Мајкл Барнсли је увео и\nдруге формуле.",
  "sv": "Michael Barnsley har även\nintroducerat andra formler.",
  "tr": "Michael Barnsley başka formüller de\ntanıtmıştır.",
  "uk": "Майкл Барнслі запропонував також\nінші формули.",
  "vi": "Michael Barnsley cũng đã giới thiệu\nnhững công thức khác.",
  "zh": "Michael Barnsley 还提出了\n其他公式。",
  "zh-TW": "麥可·巴恩斯利也提出了\n其他公式。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "One of them generates this fractal.",
  "de": "Eine davon erzeugt dieses Fraktal.",
  "hu": "A most látható is ezek egyike.",
  "it": "Una di queste genera questo frattale.",
  "pt": "Uma delas gera este fractal.",
  "ro": "Una dintre ele genereaza acest fractal.",
  "ru": "Один из них порождает этот фрактал.",
  "ar": "إحداها تُولِّد هذا الفركتل.",
  "bn": "তার মধ্যে একটি এই ফ্র্যাক্টালটি তৈরি করে।",
  "cs": "Jedna z nich vytváří tento fraktál.",
  "es": "Una de ellas genera este fractal.",
  "fr": "L'une d'elles génère cette fractale.",
  "he": "אחת מהן יוצרת את הפרקטל הזה.",
  "hi": "उनमें से एक यह फ्रैक्टल बनाता है।",
  "hy": "Դրանցից մեկը ստեղծում է այս ֆրակտալը։",
  "id": "Salah satunya menghasilkan fraktal ini.",
  "is": "Ein þeirra skapar þennan fraktal.",
  "ja": "その一つが\nこのフラクタルを生成します。",
  "ko": "그중 하나가 바로\n이 프랙탈을 생성합니다.",
  "nl": "Een daarvan genereert deze fractal.",
  "pl": "Jeden z nich generuje ten fraktal.",
  "sk": "Jeden z nich vytvára tento fraktál.",
  "sr": "Једна од њих ствара овај фрактал.",
  "sv": "En av dem skapar denna fraktal.",
  "tr": "Bunlardan biri bu fraktalı üretir.",
  "uk": "Одна з них породжує цей фрактал.",
  "vi": "Một trong số đó tạo ra phân hình này.",
  "zh": "其中之一生成了这个分形。",
  "zh-TW": "其中一個會產生這個碎形。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
await xaos.reset();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "An introduction to fractals\n\nChapter 6-Phoenix",
  "cs": "Úvod do fraktálů\n\nČást šestá - Phoenix",
  "de": "Fraktale - Eine Einführung\n\nKapitel 6 - Phoenix",
  "es": "Una introducción a los fractales\n\nCapítulo 6 - Phoenix",
  "fr": "Une introduction aux fractales\n\nChapitre 6 - Phoenix",
  "hu": "Bevezetés a fraktálok világába\n\n6. fejezet\nPhoenix",
  "it": "Una introduzione ai frattali\n\nCapitolo 6-Phoenix",
  "pt": "Uma introdução aos fractais\n\nChapter 6-Phoenix",
  "ro": "Fractali -O introducere\n\nCapitolul 6-Phoenix",
  "ru": "Введение в фракталы\n\nГлава 6-Феникс",
  "ar": "مقدمة في الفركتلات\n\nالفصل 6 - Phoenix",
  "bn": "ফ্র্যাক্টালের পরিচিতি\n\nঅধ্যায় ৬ - Phoenix",
  "he": "מבוא לפרקטלים\n\nפרק 6 - פיניקס",
  "hi": "फ्रैक्टल का परिचय\n\nअध्याय 6 - फ़ीनिक्स",
  "hy": "Ներածություն ֆրակտալների մասին\n\nԳլուխ 6 - Phoenix",
  "id": "Pengantar fraktal\n\nBab 6 - Phoenix",
  "is": "Kynning á fraktölum\n\n6. kafli – Phoenix",
  "ja": "フラクタル入門\n\n第6章 - フェニックス",
  "ko": "프랙탈 입문\n\n6장 - 피닉스",
  "nl": "Een inleiding tot fractals\n\nHoofdstuk 6 - Phoenix",
  "pl": "Wprowadzenie do fraktali\n\nRozdział 6 — Phoenix",
  "sk": "Úvod do fraktálov\n\nKapitola 6 – Phoenix",
  "sr": "Увод у фрактале\n\nПоглавље 6 – Phoenix",
  "sv": "En introduktion till fraktaler\n\nKapitel 6 – Phoenix",
  "tr": "Fraktallara giriş\n\nBölüm 6 - Phoenix",
  "uk": "Вступ до фракталів\n\nРозділ 6 — Phoenix",
  "vi": "Nhập môn phân hình (fractal)\n\nChương 6 - Phoenix",
  "zh": "分形入门\n\n第 6 章 - Phoenix",
  "zh-TW": "碎形簡介\n\n第 6 章－鳳凰（Phoenix）",
}, { pos: "center", align: "center" });
await sleep(5.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1792966073, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setJuliaMode(false);
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.379", y: "0.2916", span: 3.284000000000e+00 });
overlay.display();
overlay.setSubtitle({
  "en": "This is the Mandelbrot set for\na formula known as Phoenix.",
  "cs": "Toto je Mandelbrotova množina\npro formuli známou jako Phoenix",
  "de": "Dies ist die Mandelbrotmenge\nder Formel namens \"Phoenix\".",
  "es": "Este es el conjunto Mandelbrot para\nuna fórmula conocida como Phoenix.",
  "fr": "Ceci est l'ensemble de Mandelbrot\npour la formule nommée Phoenix",
  "hu": "Az ábrán a Phoenix nevű formulához\ntartozó Mandelbrot-halmaz látható.",
  "it": "Questo è l'insieme di Mandelbrot\ndi una formula conosciuta come Phoenix.",
  "pt": "Este é o conjunto Mandelbrot para\na fórmula conhecida como Phoenix.",
  "ro": "Aceasta este multimea Mandelbrot\npentru o formula conoscuta ca Phoenix.",
  "ru": "Это множество Мандельброта для\nформулы, известной как Феникс.",
  "ar": "هذه هي مجموعة Mandelbrot\nلصيغة تُعرف باسم Phoenix.",
  "bn": "এটি Phoenix নামে পরিচিত\nএকটি সূত্রের Mandelbrot সেট।",
  "he": "זוהי קבוצת מנדלברוט עבור\nנוסחה המכונה פיניקס.",
  "hi": "यह फ़ीनिक्स नामक सूत्र का\nमैंडलब्रॉट सेट है।",
  "hy": "Սա Phoenix անունով հայտնի բանաձևի\nMandelbrot բազմությունն է։",
  "id": "Ini adalah himpunan Mandelbrot untuk\nrumus yang dikenal sebagai Phoenix.",
  "is": "Þetta er Mandelbrot-mengið fyrir\nformúlu sem nefnist Phoenix.",
  "ja": "これはフェニックスと呼ばれる公式の\nマンデルブロ集合です。",
  "ko": "이것은 피닉스라 알려진 공식의\n만델브로트 집합입니다.",
  "nl": "Dit is de Mandelbrot-verzameling voor\neen formule die Phoenix heet.",
  "pl": "To jest zbiór Mandelbrota dla\nwzoru znanego jako Phoenix.",
  "sk": "Toto je Mandelbrotova množina\npre vzorec známy ako Phoenix.",
  "sr": "Ово је Манделбротов скуп за формулу\nпознату као Phoenix.",
  "sv": "Detta är Mandelbrotmängden för\nen formel som kallas Phoenix.",
  "tr": "Bu, Phoenix olarak bilinen formülün\nMandelbrot kümesidir.",
  "uk": "Це множина Мандельброта для\nформули, відомої як Phoenix.",
  "vi": "Đây là tập Mandelbrot của\nmột công thức gọi là Phoenix.",
  "zh": "这是一个名为 Phoenix 的\n公式所对应的 Mandelbrot 集。",
  "zh-TW": "這是稱為鳳凰（Phoenix）之公式\n所對應的曼德布洛特集合。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
await xaos.setPalette({ algo: "xaos-0", seed: 1324551901, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setJuliaMode(false);
await xaos.setPlane("mu");
await xaos.setView({ x: "0.188267", y: "0.923587", span: 1.009050000000e-02 });
overlay.display();
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1627920637, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setAngle(150.0000);
await xaos.setJuliaMode(false);
await xaos.setView({ x: "0.471443", y: "-0.296993", span: 3.020530000000e-02 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1627920637, phase: 0.0000 });
await xaos.morphView({ x: "0.390047", y: "-0.191011", span: 2.629580000000e-02 }, { duration: 6.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await xaos.setPalette({ algo: "xaos-0", seed: 18031315, phase: 0.0000 });
await xaos.setAngle(21.2000);
await xaos.setJuliaMode(false);
await xaos.setView({ x: "-1.7599358", y: "0.014872406", span: 1.697632400000e-04 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 257898815, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setColoring({ out: "decomp" });
await xaos.setJuliaMode(false);
await xaos.setView({ x: "0.25574", y: "0.45129", span: 1.979300000000e-01 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1729125249, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setAngle(177.0000);
await xaos.setJuliaMode(false);
await xaos.setView({ x: "0.22169", y: "0.75312", span: 1.761500000000e-01 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1090844670, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setAngle(21.2000);
await xaos.setColoring({ out: "iter" });
await xaos.setJuliaMode(false);
await xaos.setView({ x: "-1.6126147398", y: "-0.016209215424", span: 1.559293416500e-07 });
overlay.setSubtitle({
  "en": "It looks different than the other\nfractals in XaoS, but some similarity\nto the Mandelbrot set can be found:",
  "cs": "Vypadá trochu jinak než\nostatní fraktály v XaoSovi ale je\nmožne najít jistou podobnost\ns Mandelbrotovou množinou",
  "de": "Sie sieht anders aus als die anderen\nFraktale in XaoS, aber man kann einige\nÄhnlichkeiten zur Mandelbrotmenge\ndarin finden.",
  "es": "Parece muy diferente a otros fractales\nen XaoS, pero se puede encontrar alguna \nsimilitud con el conjunto Mandelbrot.",
  "fr": "Elles est très différente\ndes autres formules disponibles\ndans XaoS, mais elle ressemble\npar certains côtés à l'ensemble\nde Mandelbrot",
  "hu": "Nem hasonlít a XaoS programban\nlátható többi fraktálhoz, de van némi\nhasonlóság a Mandelbrot-halmaz\nés eközött:",
  "it": "Sembra diverso dagli altri frattali\ndi XaoS, ma è possibile trovare alcune\nsomiglianze con l'insieme di Mandelbrot:",
  "pt": "Ele é diferente dos outros\nfractais do XaoS, mas alguma semelhança\ncom o Mandelbrot pode ser vista:",
  "ro": "Arata altfel decat ceilalti fractali\ndin XaoS, dar se poate gasi o anumita\nasemanare cu multimea Mandelbrot:",
  "ru": "Он выглядит иначе, чем другие\nфракталы в XaoS, но можно найти\nнекоторое сходство с множеством\nМандельброта:",
  "ar": "تبدو مختلفة عن الفركتلات الأخرى\nفي XaoS، لكن يمكن ملاحظة\nبعض التشابه مع مجموعة Mandelbrot:",
  "bn": "এটি XaoS-এর অন্যান্য ফ্র্যাক্টাল থেকে\nআলাদা দেখতে, তবে Mandelbrot সেটের\nসাথে কিছু মিল খুঁজে পাওয়া যায়:",
  "he": "היא נראית שונה מהפרקטלים\nהאחרים ב-XaoS, אך אפשר למצוא\nדמיון מסוים לקבוצת מנדלברוט:",
  "hi": "यह XaoS के अन्य फ्रैक्टल से अलग\nदिखता है, फिर भी मैंडलब्रॉट सेट से\nकुछ समानता मिल जाती है:",
  "hy": "Այն տարբերվում է XaoS-ի մյուս\nֆրակտալներից, բայց Mandelbrot-ի հետ\nորոշ նմանություններ կան.",
  "id": "Tampilannya berbeda dari fraktal lain\ndi XaoS, tetapi ada beberapa kemiripan\ndengan himpunan Mandelbrot:",
  "is": "Hann lítur öðruvísi út en aðrir\nfraktalar í XaoS, en sjá má nokkur\nlíkindi við Mandelbrot-mengið:",
  "ja": "XaoSの他のフラクタルとは\n違って見えますが、マンデルブロ集合と\nいくつか似た点があります。",
  "ko": "XaoS의 다른 프랙탈과는\n다르게 보이지만, 만델브로트 집합과\n몇 가지 비슷한 점이 있습니다:",
  "nl": "Hij ziet er anders uit dan de andere\nfractals in XaoS, maar er zijn wel\ngelijkenissen met de Mandelbrot-set:",
  "pl": "Wygląda inaczej niż pozostałe\nfraktale w XaoS, lecz widać pewne\npodobieństwo do zbioru Mandelbrota:",
  "sk": "Vyzerá inak než ostatné fraktály\nv XaoS, no istá podobnosť\ns Mandelbrotovou množinou tu je:",
  "sr": "Изгледа другачије од других фрактала\nу XaoS-у, али постоји извесна сличност\nса Манделбротовим скупом:",
  "sv": "Den ser annorlunda ut än de andra\nfraktalerna i XaoS, men vissa likheter\nmed Mandelbrotmängden finns:",
  "tr": "XaoS'taki diğer fraktallardan farklı\ngörünür, ama Mandelbrot kümesiyle\nbazı benzerlikler bulunabilir:",
  "uk": "Вона відрізняється від інших фракталів\nу XaoS, але деяку подібність\nдо множини Мандельброта все ж видно:",
  "vi": "Nó khác với các phân hình khác\ntrong XaoS, nhưng vẫn có vài điểm\ngiống với tập Mandelbrot:",
  "zh": "它看起来和 XaoS 中其他分形不同，\n但仍能找到与 Mandelbrot 集的\n一些相似之处：",
  "zh-TW": "它看起來與 XaoS 中其他的碎形不同，\n但仍能找到與曼德布洛特集合\n相似的地方：",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
await xaos.setPalette({ algo: "xaos-0", seed: 1729125249, phase: 0.0000 });
await xaos.setFormula("phoenix");
overlay.display();
await xaos.setAngle(159.0000);
await xaos.setJuliaMode(false);
await xaos.setView({ x: "-1.0903", y: "0.1781", span: 1.226300000000e-01 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1792966073, phase: 0.0000 });
await xaos.setAngle(0.0000);
await xaos.setFormula("phoenix");
await xaos.setJuliaMode(false);
await xaos.setView({ x: "-0.379", y: "0.2916", span: 3.284000000000e+00 });
overlay.display();
overlay.setSubtitle({
  "en": "the Phoenix set also contains a\n\"tail\" with miniature copies of\nthe whole set,",
  "cs": "Také obsahuje \"anténu\" vepředu",
  "de": "Sie enthält ebenfalls eine \"Antenne\"\nmit Miniaturkopien der Gesamtmenge.",
  "es": "el conjunto Phoenix también tiene\nuna \"cola\" con pequeñas copias del conjunto,",
  "fr": "Elle aussi contient des copies\nréduite de la totalité",
  "hu": "a Phoenix-halmaznak is van egy\n\"farka\", mely a teljes halmaz\nminiatűr kópiáit tartalmazza,",
  "it": "L'insieme di Phoenix\ncontiene anche una \"coda\" con copie\nin miniatura dell'intero insieme,",
  "pt": "o conjunto Phoenix também contem uma\n\"cauda\" com minicópias do\nconjunto inteiro,",
  "ro": "multimea Phoenix contine si ea o\n\"coada\" cu copii in miniatura a\nintregii multimi,",
  "ru": "множество «Феникс» также содержит\n«хвост» с миниатюрными копиями\nвсего множества,",
  "ar": "تحتوي مجموعة Phoenix أيضاً على\n\"ذيل\" به نسخ مصغّرة من\nالمجموعة بأكملها،",
  "bn": "Phoenix সেটেও একটি \"লেজ\" আছে\nযাতে পুরো সেটের ছোট ছোট\nপ্রতিলিপি রয়েছে,",
  "he": "קבוצת פיניקס מכילה גם \"זנב\"\nעם עותקים זעירים של\nהקבוצה כולה,",
  "hi": "फ़ीनिक्स सेट में भी एक \"पूँछ\" होती है\nजिसमें पूरे सेट की\nनन्ही प्रतियाँ होती हैं,",
  "hy": "Phoenix-ը նույնպես ունի «պոչ»՝\nամբողջ բազմության մանրակերտ\nպատճեններով,",
  "id": "himpunan Phoenix juga memiliki \"ekor\"\ndengan salinan miniatur seluruh himpunan,",
  "is": "Phoenix-mengið hefur líka „hala“ með\nsmækkuðum eftirmyndum af öllu menginu,",
  "ja": "フェニックス集合にも、全体の\nミニチュアコピーを持つ「尾」があり、",
  "ko": "피닉스 집합에도 전체의 작은 복사본이\n달린 \"꼬리\"가 있고,",
  "nl": "de Phoenix-verzameling heeft ook een\n\"staart\" met miniatuurkopieën van\nde hele verzameling,",
  "pl": "zbiór Phoenix ma również „ogon”\nz miniaturowymi kopiami całego\nzbioru,",
  "sk": "množina Phoenix má tiež „chvost“\ns miniatúrnymi kópiami celej\nmnožiny,",
  "sr": "скуп Phoenix такође има „реп“ са\nминијатурним копијама целог скупа,",
  "sv": "Phoenixmängden har också en ”svans”\nmed miniatyrkopior av hela mängden,",
  "tr": "Phoenix kümesi de tüm kümenin\nminyatür kopyalarını taşıyan bir\n\"kuyruk\" içerir,",
  "uk": "множина Phoenix також має «хвіст»\nіз мініатюрними копіями всієї\nмножини,",
  "vi": "tập Phoenix cũng có một \"đuôi\"\nchứa các bản sao thu nhỏ của\ntoàn bộ tập,",
  "zh": "Phoenix 集也有一条“尾巴”，\n里面带着整个集合的微缩副本，",
  "zh-TW": "鳳凰集合同樣有一條「尾巴」，\n上面帶著整個集合的迷你複製品，",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.morphView({ x: "-1.75817", y: "-0.000301212", span: 3.783430000000e-02 }, { duration: 4.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await xaos.setPalette({ algo: "xaos-0", seed: 326098313, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setJuliaPreviewSeed({ re: "-1.7666199754006518578", im: "0.00687153883595452393" });
await xaos.setColoring({ out: "iter+real" });
await xaos.setPlane("mu");
await xaos.setView({ x: "-1.760882", y: "0.01045051", span: 3.687006000000e-03 });
overlay.setSubtitle({
  "en": "there is still a correspondence of\n\"theme\" between the Mandelbrot\nversion and the Julias,",
  "cs": "Pořád téma Jiliovy množiny\nodpovídá tématu kolem zvoleného bodu,",
  "de": "Es gibt auch thematische Zusammenhänge\nzwischen den Juliamengen und der\nMandelbrot-Version.",
  "es": "hay todavía una correspondencia de\n\"tema\" entre la versión Mandelbrot y los\nJulias,",
  "fr": "Il y a toujours des correspondances de\nthème entre les Julias et leur point\nde départ.",
  "hu": "s láthatóan a Mandelbrot- és\nJulia-témákban is van hasonlatosság,",
  "it": "esiste ancora una corrispondenza di\n\"tema\" tra la versione Mandelbrot\ne gli Julia,",
  "pt": "há ainda uma correspondência do\n\"tema\" entre a versão Mandelbrot\ne a versão Julia,",
  "ro": "exista totusi o corespondenta\nde \"tema\" intre versiunea Mandelbrot\nsi multimile Julia,",
  "ru": "всё ещё есть соответствие «темы»\nмежду версиями Мандельброта и\nЖюлиа,",
  "ar": "ولا يزال هناك توافق في \"الطابع\"\nبين نسخة Mandelbrot\nومجموعات Julia،",
  "bn": "Mandelbrot সংস্করণ ও Julia-গুলোর\nমধ্যে নকশার সামঞ্জস্য এখনও থাকে,",
  "he": "עדיין קיימת התאמה של\n\"מוטיב\" בין גרסת מנדלברוט\nלקבוצות ז'וליה,",
  "hi": "मैंडलब्रॉट संस्करण और जूलिया के बीच\nअभी भी \"थीम\" का मेल\nपाया जाता है,",
  "hy": "Mandelbrot տարբերակի և Julia-ների\nմիջև դեռ կա «թեմատիկ»\nհամապատասխանություն,",
  "id": "masih ada kesesuaian \"tema\" antara\nversi Mandelbrot dan himpunan Julia-nya,",
  "is": "það er enn samsvörun í „þema“ á\nmilli Mandelbrot-útgáfunnar og\nJulia-mengjanna,",
  "ja": "マンデルブロ版とジュリア版の間には\nやはり「テーマ」の対応があります。",
  "ko": "만델브로트 버전과 줄리아 버전 사이에는\n여전히 \"주제\"의 대응이 있습니다.",
  "nl": "er is nog steeds een overeenkomst in\n\"thema\" tussen de Mandelbrot-versie\nen de Julia's,",
  "pl": "nadal zachodzi zgodność „motywu”\nmiędzy wersją Mandelbrota\na zbiorami Julii,",
  "sk": "stále platí súvislosť „motívu“\nmedzi verziou Mandelbrot\na Juliovými množinami,",
  "sr": "још увек постоји веза у „теми“\nизмеђу Манделбротове верзије\nи Јулијевих скупова,",
  "sv": "det finns fortfarande en ”tematisk”\nmotsvarighet mellan Mandelbrot-\nversionen och Juliamängderna,",
  "tr": "Mandelbrot sürümü ile Julia'lar\narasında hâlâ bir \"tema\" ilişkisi\nvardır,",
  "uk": "між версією Мандельброта та\nмножинами Жюліа зберігається\nвідповідність «мотиву»,",
  "vi": "vẫn có sự tương ứng về \"chủ đề\"\ngiữa phiên bản Mandelbrot\nvà các tập Julia,",
  "zh": "它的 Mandelbrot 版本与\nJulia 集之间依然存在\n“主题”上的对应关系，",
  "zh-TW": "曼德布洛特版本與茱莉亞集合之間\n也仍然存在「主題」上的對應，",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "but the Julias are very different.",
  "cs": "ale Juliovy množiny vypadají\ndocela jinak",
  "de": "Aber die Juliamengen\nsind sehr verschieden.",
  "es": "pero los Julias son muy diferentes.",
  "fr": "Mais les Julias sont très différents",
  "hu": "ellenben a Julia-halmazok\negészen másak, mint\nMandelbrot-szerű megfelelőik.",
  "it": "ma gli Julia risultano molto diversi.",
  "pt": "mas os Julia são muito diferentes.",
  "ro": "dar multimie Julia sunt foarte diferite.",
  "ru": "но Жюлиа очень разные.",
  "ar": "لكن مجموعات Julia مختلفة جداً.",
  "bn": "কিন্তু Julia-গুলো বেশ আলাদা।",
  "he": "אך קבוצות ז'וליה שונות מאוד.",
  "hi": "लेकिन जूलिया सेट बहुत अलग हैं।",
  "hy": "բայց Julia-ները շատ տարբեր են։",
  "id": "tetapi himpunan Julia-nya sangat berbeda.",
  "is": "en Julia-mengin eru mjög ólík.",
  "ja": "ただしジュリア集合の形は\n大きく異なります。",
  "ko": "하지만 줄리아 집합의 모습은\n매우 다릅니다.",
  "nl": "maar de Julia's zijn heel anders.",
  "pl": "jednak same zbiory Julii są zupełnie inne.",
  "sk": "no jej Juliove množiny sú veľmi iné.",
  "sr": "али су Јулијеви скупови веома\nдругачији.",
  "sv": "men Juliamängderna är mycket olika.",
  "tr": "ama Julia kümeleri çok farklıdır.",
  "uk": "але самі множини Жюліа дуже інші.",
  "vi": "nhưng các tập Julia lại rất khác biệt.",
  "zh": "但它的 Julia 集非常不同。",
  "zh-TW": "不過它的茱莉亞集合則大不相同。",
}, { pos: "bottom", align: "center", color: "#f5f7fc" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setMaxIterations(271);
await xaos.setPlane("mu");
await xaos.setView({ x: "0.0068593", y: "-0.489751", span: 4.859720000000e-02 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 504531543, phase: 0.0000 });
await xaos.setJuliaPreviewSeed({ re: "0.14376580817539892084", im: "0.3944496374263076205" });
await xaos.setAngle(271.0000);
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0.7831", y: "0.2092", span: 6.044000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1794703246, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setFilter("edge2", true);
await xaos.setAngle(0.0000);
await xaos.setColoring({ out: "iter+imag" });
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.051043", y: "0.83791", span: 1.345500000000e-01 });
await sleep(3.000);
await xaos.setFilter("edge2", false);
await xaos.setPalette({ algo: "xaos-0", seed: 906148114, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setJuliaPreviewSeed({ re: "0.43390385732938146351", im: "-0.31608426045400182656" });
await xaos.setAngle(-270.0000);
await xaos.setColoring({ out: "iter" });
await xaos.setPlane("mu");
await xaos.setView({ x: "0.04333", y: "0.005463", span: 1.846000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1283437285, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setJuliaPreviewSeed({ re: "0.1901522684107088305", im: "0.76657698818178892958" });
await xaos.setAngle(-156.0000);
await xaos.setMaxIterations(331);
await xaos.setColoring({ out: "iter+real" });
await xaos.setPlane("mu");
await xaos.setView({ x: "0.29204", y: "0.63386", span: 1.613500000000e-01 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 245241219, phase: 0.0000 });
await xaos.setFormula("phoenix");
await xaos.setJuliaPreviewSeed({ re: "0.086781190600191699449", im: "0.56503351835647285618" });
await xaos.setAngle(33.7000);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter+real+imag+real/imag" });
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "-0.9381658", y: "0.3498999", span: 3.672936000000e-03 });
await sleep(3.000);
await xaos.reset();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "An introduction to fractals\n\nChapter 7-Octo",
  "cs": "Úvod do fraktálů\n\nČást sedmá-Octo",
  "de": "Fraktale - Eine Einführung\n\nKapitel 7 - Octo",
  "es": "Una introducción a los fractales\n\nCapítulo 7 - Octo",
  "fr": "Une introduction aux fractales\n\nChapitre 7 - Octo",
  "hu": "Bevezetés a fraktálok világába\n\n7. fejezet\nOcto",
  "it": "Una introduzione ai frattali\n\nCapitolo 7-Octo",
  "pt": "Uma introdução aos fractais\n\nChapter 7-Octo",
  "ro": "Fractali - O introducere\n\nCapitolul 7-Octo",
  "ru": "Введение в фракталы\n\nГлава 7-Окто",
  "ar": "مقدمة في الفركتلات\n\nالفصل 7 - Octo",
  "bn": "ফ্র্যাক্টালের পরিচিতি\n\nঅধ্যায় ৭ - Octo",
  "he": "מבוא לפרקטלים\n\nפרק 7 - אוקטו",
  "hi": "फ्रैक्टल का परिचय\n\nअध्याय 7 - ऑक्टो",
  "hy": "Ներածություն ֆրակտալների մասին\n\nԳլուխ 7 - Octo",
  "id": "Pengantar fraktal\n\nBab 7 - Octo",
  "is": "Kynning á fraktölum\n\n7. kafli – Octo",
  "ja": "フラクタル入門\n\n第7章 - Octo",
  "ko": "프랙탈 입문\n\n7장 - Octo",
  "nl": "Een inleiding tot fractals\n\nHoofdstuk 7 - Octo",
  "pl": "Wprowadzenie do fraktali\n\nRozdział 7 — Octo",
  "sk": "Úvod do fraktálov\n\nKapitola 7 – Octo",
  "sr": "Увод у фрактале\n\nПоглавље 7 – Octo",
  "sv": "En introduktion till fraktaler\n\nKapitel 7 – Octo",
  "tr": "Fraktallara giriş\n\nBölüm 7 - Octo",
  "uk": "Вступ до фракталів\n\nРозділ 7 — Octo",
  "vi": "Nhập môn phân hình (fractal)\n\nChương 7 - Octo",
  "zh": "分形入门\n\n第 7 章 - Octo",
  "zh-TW": "碎形簡介\n\n第 7 章－Octo",
}, { pos: "center", align: "center" });
await sleep(5.000);
overlay.display();
overlay.setSubtitle({
  "en": "Octo is a less well known fractal.",
  "cs": "Octo je jeden \nz méně známych fraktálů",
  "de": "Octo ist ein Fraktal, das durch\neine weniger oft benutzte Formel\nerzeugt wird.",
  "es": "Octo es un fractal menos conocido.",
  "fr": "Octo est une fractale\ngénérée par une formule\nmoins couramment utilisée",
  "hu": "Az Octo nem igazán ismert fraktál.",
  "it": "Octo è un frattale molto meno noto.",
  "pt": "O octo é o fractal menos conhecido.",
  "ro": "Octo este un fractal mai putin\ncunoscut.",
  "ru": "Окто - менее известный фрактал.",
  "ar": "Octo هو فركتل أقل شهرة.",
  "bn": "Octo একটি অপেক্ষাকৃত কম পরিচিত ফ্র্যাক্টাল।",
  "he": "אוקטו הוא פרקטל פחות מוכר.",
  "hi": "ऑक्टो एक कम जाना-पहचाना फ्रैक्टल है।",
  "hy": "Octo-ն քիչ հայտնի ֆրակտալ է։",
  "id": "Octo adalah fraktal yang kurang dikenal.",
  "is": "Octo er minna þekktur fraktall.",
  "ja": "Octoはあまり知られていない\nフラクタルです。",
  "ko": "Octo는 비교적 덜 알려진\n프랙탈입니다.",
  "nl": "Octo is een minder bekende fractal.",
  "pl": "Octo to mniej znany fraktal.",
  "sk": "Octo je menej známy fraktál.",
  "sr": "Octo је мање познат фрактал.",
  "sv": "Octo är en mindre känd fraktal.",
  "tr": "Octo daha az bilinen bir fraktaldır.",
  "uk": "Octo — менш відомий фрактал.",
  "vi": "Octo là một phân hình ít được biết đến.",
  "zh": "Octo 是一个不太知名的分形。",
  "zh-TW": "Octo 是一個較不為人知的碎形。",
}, { pos: "bottom", align: "center" });
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setPeriodicity(false);
await xaos.setFilter("edge", false);
await xaos.setFilter("edge2", false);
await xaos.setFilter("starfield", false);
await xaos.setFilter("stereogram", false);
await xaos.setFilter("dynres", false);
await xaos.setFilter("blur", true);
await xaos.setFormula("octo");
await xaos.setFastJulia(false);
await xaos.setPalette({ cycleEnabled: false });
await xaos.setAngle(0.0000);
await xaos.setFilter("rotate", true);
await xaos.setAutoRotate(true);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
await xaos.setAngle(1229.0000);
await xaos.setAutoRotate(true, 154.0000);
await xaos.setView({ x: "0", y: "0", span: 5.000000000000e-01 });
await xaos.morphView({ x: "0", y: "0", span: 2.500000000000e+00 }, { duration: 4.000, easing: ease.smoothInOut });
await sleep(0.246);
await xaos.setAutoRotate(true, 154.0000);
await sleep(0.344);
await xaos.setAutoRotate(true, 144.0000);
await sleep(0.342);
await xaos.setAutoRotate(true, 132.0000);
await sleep(0.310);
await xaos.setAutoRotate(true, 121.0000);
await sleep(0.309);
await xaos.setAutoRotate(true, 111.0000);
await sleep(0.339);
await xaos.setAutoRotate(true, 101.0000);
await sleep(0.347);
await xaos.setAutoRotate(true, 89.0000);
await sleep(0.341);
await xaos.setAutoRotate(true, 78.0000);
await sleep(0.307);
await xaos.setAutoRotate(true, 58.0000);
await sleep(0.306);
await xaos.setAutoRotate(true, 48.0000);
await sleep(0.308);
await xaos.setAutoRotate(true, 37.0000);
await sleep(0.314);
await xaos.setAutoRotate(true, 27.0000);
await sleep(0.323);
await xaos.setAutoRotate(true, 17.1000);
await sleep(0.325);
await xaos.setAutoRotate(true, 6.4000);
await sleep(0.325);
await xaos.setAutoRotate(true, 0.0000);
await xaos.animateView({ x: "0", y: "0", span: 2.500000000000e+00 });
await xaos.setAutoRotate(false);
overlay.display();
overlay.setSubtitle({
  "en": "We've chosen it for XaoS\nbecause of its unusual shape.",
  "cs": "Vybrali jsme jej,\nprotože má neobvyklý tvar",
  "de": "Wir haben es für XaoS wegen seiner\nungewöhnlichen Form ausgewählt.",
  "es": "Lo hemos escogido para XaoS por\nsu figura inusual.",
  "fr": "Elle a été choisie à cause\nde sa forme inhabituelle",
  "hu": "A XaoS programba szokatlan\nformája miatt került be.",
  "it": "È stato scelto per XaoS\na causa della sua insolita forma.",
  "pt": "Nós o escolhemos para o XaoS\npor causa do seu formato incomum.",
  "ro": "L-am ales pentru XaoS din cauza\nformei sale neobisnuite.",
  "ru": "Мы выбрали его для XaoS\nиз-за его необычной формы.",
  "ar": "لقد اخترناه لـ XaoS\nبسبب شكله غير المألوف.",
  "bn": "এর অস্বাভাবিক আকারের জন্য\nআমরা এটিকে XaoS-এ বেছে নিয়েছি।",
  "he": "בחרנו בו עבור XaoS\nבגלל צורתו יוצאת הדופן.",
  "hi": "इसकी अनोखी आकृति के कारण\nहमने इसे XaoS के लिए चुना है।",
  "hy": "Մենք ընտրել ենք այն XaoS-ի համար\nիր անսովոր ձևի պատճառով։",
  "id": "Kami memilihnya untuk XaoS karena\nbentuknya yang tidak biasa.",
  "is": "Við völdum hann í XaoS vegna\nóvenjulegrar lögunar hans.",
  "ja": "独特の珍しい形をしているため、\nXaoSに採用しました。",
  "ko": "독특한 모양 때문에\nXaoS에 포함했습니다.",
  "nl": "We hebben hem voor XaoS gekozen\nvanwege zijn ongewone vorm.",
  "pl": "Wybraliśmy go do XaoS ze względu\nna jego niezwykły kształt.",
  "sk": "Vybrali sme ho do XaoS\npre jeho nezvyčajný tvar.",
  "sr": "Изабрали смо га за XaoS\nзбог његовог необичног облика.",
  "sv": "Vi valde den till XaoS på grund av\ndess ovanliga form.",
  "tr": "Sıra dışı şekli nedeniyle onu\nXaoS için seçtik.",
  "uk": "Ми додали його до XaoS через\nйого незвичайну форму.",
  "vi": "Chúng tôi chọn nó cho XaoS\nvì hình dạng khác thường của nó.",
  "zh": "我们为 XaoS 选择了它，\n是因为它独特的形状。",
  "zh-TW": "我們因為它獨特的形狀\n而將它納入 XaoS。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setFilter("blur", false);
await xaos.setFilter("rotate", false);
await xaos.setPalette({ algo: "xaos-0", seed: 1272174002, phase: 0.0000 });
await xaos.setFormula("octo");
await xaos.setFastJulia(false);
await xaos.setPalette({ cycleEnabled: false });
await xaos.setAngle(91.8000);
await xaos.setAutoRotate(false);
await xaos.setMaxIterations(120);
await xaos.setColoring({ out: "smooth" });
await xaos.setColoring({ in: "zmag" });
await xaos.setPlane("inv-mu-plus-quarter");
await xaos.setView({ x: "0.615", y: "0.734", span: 3.100000000000e+01 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 2020627370, phase: 0.0000 });
await xaos.setAngle(268.0000);
await xaos.setMaxIterations(100);
await xaos.setColoring({ out: "iter" });
await xaos.setColoring({ in: "zmag" });
await xaos.setPlane("inv-lambda");
await xaos.setView({ x: "1.933", y: "0.04551", span: 1.146000000000e+00 });
await xaos.morphView({ x: "1.363", y: "0.01996", span: 3.548000000000e+00 }, { duration: 3.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await sleep(1.000);
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setAngle(0.0000);
await xaos.setMaxIterations(50);
await xaos.setPlane("inv-mu");
await xaos.setAngle(24.5000);
await xaos.setView({ x: "0.06508", y: "0.02173", span: 6.011000000000e+00 });
await xaos.waitComplete();
await xaos.morphView({ x: "0.1308", y: "-0.1578", span: 9.165000000000e+00 }, { duration: 2.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await xaos.setPalette({ algo: "xaos-0", seed: 1581679475, phase: 27.0000 });
await xaos.setMaxIterations(170);
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.07483202", y: "0.5429194", span: 9.544335000000e-03 });
await xaos.waitComplete();
await xaos.setPalette({ cycleSpeed: 47.0000 });
await xaos.setFilter("palette", true);
await xaos.setPalette({ cycleEnabled: true });
overlay.setSubtitle({
  "en": "XaoS is also able\nto generate \"Julia-like\" sets,\nsimilar to those in the Newton set.",
  "cs": "Podobně jako u Newtonova\nfraktálu XaoS umí generovat\n\"skoro-Juliovy\" množiny",
  "de": "XaoS kann \"Pseudo-Juliamengen\" dafür\nerzeugen, ähnlich wie bei \"Newton\".",
  "es": "XaoS Tambien puede generar\nconjuntos similares a los Julias, de\nuna manera similar al Newton.",
  "fr": "Xaos est capable\nde créer des Julias\nà partir de ce type de fractale.",
  "hu": "A XaoS programmal a Newton-féle\nfraktálhoz hasonlóan itt is\nkészíthetünk \"Julia-szerű\" halmazokat.",
  "it": "XaoS è anche in grado di\ngenerare insiemi \"tipo Julia\"\nsimili a quelli dell'insieme di Newton.",
  "pt": "O XaoS também é capaz\nde gerar \"conjuntos\" Julia,\nsimilares aos do conjunto Newton.",
  "ro": "XaoS poate genera multimi\nasemanatoare cu multimile Julia,\nsimilare cu cele din multimea\nNewton.",
  "ru": "XaoS также может генерировать\n«Жюлиа-подобные» множества,\nпохожие на множества Ньютона.",
  "ar": "يستطيع XaoS أيضاً توليد مجموعات\n\"شبيهة بـ Julia\"،\nمشابهة لتلك الموجودة في Newton.",
  "bn": "XaoS এখানেও \"Julia-সদৃশ\" সেট\nতৈরি করতে পারে,\nNewton সেটের মতোই।",
  "he": "XaoS מסוגלת גם ליצור קבוצות\n\"דמויות ז'וליה\", הדומות לאלו\nשבקבוצת ניוטון.",
  "hi": "XaoS \"जूलिया जैसे\" सेट भी बना\nसकता है, जो न्यूटन सेट के\nसेटों के समान होते हैं।",
  "hy": "XaoS-ը կարող է ստեղծել նաև\n«Julia-անման» բազմություններ՝\nնման Newton-ի բազմություններին։",
  "id": "XaoS juga dapat menghasilkan himpunan\n\"mirip Julia\", serupa dengan yang ada\npada himpunan Newton.",
  "is": "XaoS getur einnig búið til „Julia-lík“\nmengi, svipuð þeim í Newton-menginu.",
  "ja": "XaoSでは、ニュートン集合と同様に\n「ジュリア風」の集合も生成できます。",
  "ko": "XaoS는 뉴턴 집합과 비슷하게\n\"줄리아풍\" 집합도 생성할 수 있습니다.",
  "nl": "XaoS kan ook \"Julia-achtige\"\nverzamelingen genereren, vergelijkbaar\nmet die van de Newton-verzameling.",
  "pl": "XaoS potrafi też generować zbiory\n„typu Julii”, podobnie jak\nw przypadku zbioru Newtona.",
  "sk": "XaoS tiež dokáže generovať\n„Juliovité“ množiny,\npodobné tým v Newtonovej množine.",
  "sr": "XaoS може да ствара и „јулијевске“\nскупове, сличне онима у Њутновом\nскупу.",
  "sv": "XaoS kan också skapa ”Julialiknande”\nmängder, liknande dem i Newtonmängden.",
  "tr": "XaoS burada da Newton kümesindekilere\nbenzer \"Julia benzeri\" kümeler\nüretebilir.",
  "uk": "XaoS також уміє створювати множини\n«типу Жюліа», подібні до тих,\nщо є у множині Ньютона.",
  "vi": "XaoS cũng có thể tạo ra\ncác tập \"kiểu Julia\",\ntương tự như trong tập Newton.",
  "zh": "XaoS 也能生成“类 Julia”集，\n类似于 Newton 集中的那种。",
  "zh-TW": "XaoS 也能產生類似牛頓集合的\n「類茱莉亞」集合。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
await xaos.setPalette({ cycleEnabled: false });
await xaos.setFilter("palette", false);
overlay.display();
await xaos.setPalette({ algo: "xaos-0", seed: 2090959176, phase: 0.0000 });
await xaos.setFormula("octo");
await xaos.setJuliaPreviewSeed({ re: "0.010537790697674419326", im: "0.86250000000000005547" });
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "potential" });
await xaos.setColoring({ in: "zero" });
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "0.02298", y: "-0.9176", span: 2.769000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1251438586, phase: 0.0000 });
await xaos.setFormula("octo");
await xaos.setJuliaPreviewSeed({ re: "0.0013961132576639388808", im: "-0.42931197236250143498" });
await xaos.setAngle(0.0000);
await xaos.setMaxIterations(251);
await xaos.setColoring({ out: "potential" });
await xaos.setColoring({ in: "zmag" });
await xaos.setJuliaMode(true);
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "0.05096", y: "-0.2509", span: 3.124000000000e+00 });
await sleep(2.000);
await xaos.setPalette({ cycleSpeed: 10.0000 });
await sleep(1.000);
await xaos.morphView({ x: "1.08", y: "1.35", span: 2.680000000000e+01 }, { duration: 8.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await sleep(1.000);
await xaos.setPeriodicity(true);
await xaos.reset();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "An introduction to fractals\n\nChapter 8-Magnet",
  "cs": "Úvod do fraktálů\n\nČást osmá - Magnet",
  "de": "Fraktale - Eine Einführung\n\nKapitel 8 - Magnet",
  "es": "Una introducción a los fractales\n\nCapítulo 8 - Magnet",
  "fr": "Une introduction aux fractales\n\nChapitre 8 - Magnet",
  "hu": "Bevezetés a fraktálok világába\n\n8. fejezet\nMagnet (mágnes)",
  "it": "Una introduzione ai frattali\n\nCapitolo 8-Magnet",
  "pt": "Uma introdução aos fractais\n\nChapter 8-Magnet",
  "ro": "Fractali - O introducere\n\nCapitolul 8-Magnet",
  "ru": "Введение в фракталы\n\nГлава 8-Магнит",
  "ar": "مقدمة في الفركتلات\n\nالفصل 8 - Magnet",
  "bn": "ফ্র্যাক্টালের পরিচিতি\n\nঅধ্যায় ৮ - Magnet",
  "he": "מבוא לפרקטלים\n\nפרק 8 - מגנט",
  "hi": "फ्रैक्टल का परिचय\n\nअध्याय 8 - मैग्नेट",
  "hy": "Ներածություն ֆրակտալների մասին\n\nԳլուխ 8 - Magnet",
  "id": "Pengantar fraktal\n\nBab 8 - Magnet",
  "is": "Kynning á fraktölum\n\n8. kafli – Magnet",
  "ja": "フラクタル入門\n\n第8章 - マグネット",
  "ko": "프랙탈 입문\n\n8장 - 마그넷",
  "nl": "Een inleiding tot fractals\n\nHoofdstuk 8 - Magnet",
  "pl": "Wprowadzenie do fraktali\n\nRozdział 8 — Magnet",
  "sk": "Úvod do fraktálov\n\nKapitola 8 – Magnet",
  "sr": "Увод у фрактале\n\nПоглавље 8 – Magnet",
  "sv": "En introduktion till fraktaler\n\nKapitel 8 – Magnet",
  "tr": "Fraktallara giriş\n\nBölüm 8 - Magnet",
  "uk": "Вступ до фракталів\n\nРозділ 8 — Magnet",
  "vi": "Nhập môn phân hình (fractal)\n\nChương 8 - Magnet",
  "zh": "分形入门\n\n第 8 章 - Magnet",
  "zh-TW": "碎形簡介\n\n第 8 章－磁鐵（Magnet）",
}, { pos: "center", align: "center" });
await sleep(5.000);
overlay.display();
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setFormula("magnet");
await xaos.setAngle(0.0000);
await xaos.setColoring({ out: "iter" });
await xaos.setPlane("mu");
await xaos.setView({ x: "2.0193", y: "-1.6338", span: 1.781200000000e-01, spanY: 2.612400000000e-01 });
overlay.setSubtitle({
  "en": "This is NOT the Mandelbrot set.",
  "cs": "Toto není Mandelbrotova množina",
  "de": "Dies ist NICHT die Mandelbotmenge.",
  "es": "Este no es el conjunto Mandelbrot.",
  "fr": "Ceci n'est PAS l'ensemble de Mandelbrot",
  "hu": "Ez NEM a Mandelbrot-halmaz.",
  "it": "Questo NON è l'insieme di Mandelbrot.",
  "pt": "Este não é o conjunto Mandelbrot.",
  "ro": "Aceasta NU ESTE multimea Mandelbrot.",
  "ru": "Это НЕ множество Мандельброта.",
  "ar": "هذه ليست مجموعة Mandelbrot.",
  "bn": "এটি Mandelbrot সেট নয়।",
  "he": "זו אינה קבוצת מנדלברוט.",
  "hi": "यह मैंडलब्रॉट सेट नहीं है।",
  "hy": "Սա Mandelbrot-ի բազմությունը ՉԷ։",
  "id": "Ini BUKAN himpunan Mandelbrot.",
  "is": "Þetta er EKKI Mandelbrot-mengið.",
  "ja": "これはマンデルブロ集合では\nありません。",
  "ko": "이것은 만델브로트 집합이\n아닙니다.",
  "nl": "Dit is NIET de Mandelbrot-verzameling.",
  "pl": "To NIE jest zbiór Mandelbrota.",
  "sk": "Toto NIE JE Mandelbrotova množina.",
  "sr": "Ово НИЈЕ Манделбротов скуп.",
  "sv": "Detta är INTE Mandelbrotmängden.",
  "tr": "Bu Mandelbrot kümesi DEĞİLDİR.",
  "uk": "Це НЕ множина Мандельброта.",
  "vi": "Đây KHÔNG phải là tập Mandelbrot.",
  "zh": "这不是 Mandelbrot 集。",
  "zh-TW": "這並不是曼德布洛特集合。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.morphView({ x: "1.5", y: "0", span: 3.000000000000e+00, spanY: 4.400000000000e+00 }, { duration: 6.000, easing: ease.smoothInOut });
await xaos.waitComplete();
overlay.setSubtitle({
  "en": "This fractal is called \"magnet\"\nsince its formula comes\nfrom theoretical physics.",
  "cs": "Tento fraktál se nazývá magnet,\nprotože pochází z teoretické\nfyziky",
  "de": "Dieses Fraktal heißt \"Magnet\",\nweil seine Berechnungsformel aus\nder theoretischen Physik kommt.",
  "es": "Este fractal se llama \"magnet\"\nya que su fórmula viene de la\nfísica teórica.",
  "fr": "Cette fractale est appellée Magnet\ncar elle provient d'une formule\nde physique théorique",
  "hu": "Az itt látható fraktált \"mágnesnek\"\nhívják, mivel a képletét a kísérleti\nfizikából vették át.",
  "it": "Questo frattale è chiamato \"magnet\"\nperchè la sua formula viene\ndalla fisica teorica.",
  "pt": "Este fractal é chamado \"magnet\"\nporque sua fórmula vem\nda física teórica.",
  "ro": "Acest fractal se numeste \"magnet\"\npentru ca formula lui provine din\nfizica teoretica.",
  "ru": "Этот фрактал называется «магнитом»,\nпоскольку его формула исходит из\nтеоретической физики.",
  "ar": "يُسمى هذا الفركتل \"magnet\" (مغناطيس)\nلأن صيغته تأتي من\nالفيزياء النظرية.",
  "bn": "এই ফ্র্যাক্টালটির নাম \"magnet\"\nকারণ এর সূত্রটি তাত্ত্বিক\nপদার্থবিজ্ঞান থেকে এসেছে।",
  "he": "פרקטל זה נקרא \"מגנט\"\nמשום שנוסחתו מגיעה\nמפיזיקה תיאורטית.",
  "hi": "इस फ्रैक्टल को \"मैग्नेट\" कहते हैं\nक्योंकि इसका सूत्र\nसैद्धांतिक भौतिकी से आता है।",
  "hy": "Այս ֆրակտալը կոչվում է «magnet»,\nքանի որ դրա բանաձևը գալիս է\nտեսական ֆիզիկայից։",
  "id": "Fraktal ini disebut \"Magnet\" karena\nrumusnya berasal dari fisika teoretis.",
  "is": "Þessi fraktall kallast „magnet“\nþar sem formúla hans kemur úr\nfræðilegri eðlisfræði.",
  "ja": "公式が理論物理学に由来するため、\n「マグネット（磁石）」と呼ばれます。",
  "ko": "공식이 이론물리학에서 비롯되어\n\"마그넷(자석)\"이라 불립니다.",
  "nl": "Deze fractal heet \"Magnet\" omdat\nzijn formule afkomstig is uit de\ntheoretische natuurkunde.",
  "pl": "Ten fraktal nazywa się „magnet”,\nponieważ jego wzór pochodzi\nz fizyki teoretycznej.",
  "sk": "Tento fraktál sa volá „Magnet“,\npretože jeho vzorec pochádza\nz teoretickej fyziky.",
  "sr": "Овај фрактал се зове „Magnet“\nјер његова формула потиче\nиз теоријске физике.",
  "sv": "Denna fraktal kallas ”magnet”\neftersom dess formel kommer från\nteoretisk fysik.",
  "tr": "Bu fraktal, formülü teorik fizikten\ngeldiği için \"magnet\" (mıknatıs)\nolarak adlandırılır.",
  "uk": "Цей фрактал називається «magnet»,\nоскільки його формула походить\nіз теоретичної фізики.",
  "vi": "Phân hình này được gọi là \"magnet\"\nvì công thức của nó bắt nguồn\ntừ vật lý lý thuyết.",
  "zh": "这个分形叫做“magnet”（磁体），\n因为它的公式来自理论物理。",
  "zh-TW": "這個碎形稱為「磁鐵（Magnet）」，\n因為它的公式源自理論物理學。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
overlay.setSubtitle({
  "en": "It is derived from the study\nof theoretical lattices in the\ncontext of magnetic renormalization\ntransformations.",
  "cs": "Vychází ze studie\nmagnetických renormalizačních\ntransformací",
  "de": "Es stammt aus der Erforschung\ntheoretischer Gitterstrukturen\nauf dem Gebiet magnetischer\nRenormalisierungstransformationen.",
  "es": "Es derivado del estudio\nde rejillas teóricas en el contexto\nde transformaciones magnéticas.",
  "fr": "dérivé de l'étude des\nchamps magnétiques",
  "hu": "Mágneses renormalizációs\ntranszformációkkal kapcsolatos\nelméleti rácsok tanulmányozásakor\nfedezték fel.",
  "it": "Deriva dallo studio di reticoli teorici\nnel contesto delle trasformazioni di\nrinormalizzazione magnetica.",
  "pt": "Ele é derivado do estudo\nda teoria das estruturas no\ncontexto da renomartização magnética\ndas transformações.",
  "ro": "Este derivat din studiul\nlaticelor teoretice in contextul\ntransformarilor renormalizatoare\nmagnetice.",
  "ru": "Он получен из исследования\nтеоретических решеток в\nконтексте магнитных\nпреобразований перенормировки.",
  "ar": "وهو مشتق من دراسة الشبيكات النظرية\nفي سياق تحويلات\nإعادة التطبيع المغناطيسية.",
  "bn": "এটি চৌম্বক পুনঃস্বাভাবিকীকরণ রূপান্তরের\nপ্রেক্ষাপটে তাত্ত্বিক ল্যাটিস\nঅধ্যয়ন থেকে উদ্ভূত।",
  "he": "הוא נגזר מחקר סריגים\nתיאורטיים בהקשר של\nטרנספורמציות רנורמליזציה מגנטיות.",
  "hi": "यह चुंबकीय पुनर्सामान्यीकरण\nरूपांतरण के संदर्भ में सैद्धांतिक\nजालकों के अध्ययन से निकला है।",
  "hy": "Այն ստացվել է մագնիսական\nվերանորմավորման ձևափոխությունների\nհամատեքստում տեսական ցանցերի\nուսումնասիրությունից։",
  "id": "Rumus ini diturunkan dari studi kisi\nteoretis dalam konteks transformasi\nrenormalisasi magnetik.",
  "is": "Hún er leidd af rannsóknum á\nfræðilegum grindum í samhengi við\nendurnormunarvarpanir í segulfræði.",
  "ja": "磁気繰り込み変換の文脈における\n理論格子の研究から導かれた\n公式なのです。",
  "ko": "자기 재규격화 변환의 맥락에서\n이론적 격자를 연구하던 중\n도출된 공식입니다.",
  "nl": "Hij komt uit het onderzoek naar\ntheoretische roosters bij magnetische\nrenormalisatietransformaties.",
  "pl": "Wywodzi się z badań nad sieciami\nteoretycznymi w kontekście\ntransformacji renormalizacji\nmagnetycznej.",
  "sk": "Je odvodený zo štúdia teoretických\nmriežok v súvislosti s magnetickými\nrenormalizačnými transformáciami.",
  "sr": "Изведен је из проучавања теоријских\nрешетки у контексту магнетних\nренормализационих трансформација.",
  "sv": "Den härleds från studier av\nteoretiska gitter i samband med\nmagnetiska renormaliserings-\ntransformationer.",
  "tr": "Manyetik renormalizasyon dönüşümleri\nbağlamında teorik örgülerin\nincelenmesinden türetilmiştir.",
  "uk": "Її виведено під час вивчення\nтеоретичних ґраток у контексті\nмагнітних перетворень\nренормалізації.",
  "vi": "Nó xuất phát từ nghiên cứu\ncác mạng tinh thể lý thuyết trong\ncác phép biến đổi tái chuẩn hóa\ntừ tính.",
  "zh": "它源自磁重整化变换\n背景下的理论晶格研究。",
  "zh-TW": "它是從磁重整化轉換\n相關的理論晶格研究中\n推導出來的。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ algo: "xaos-0", seed: 2104064959, phase: 0.0000 });
await xaos.setFormula("magnet");
await xaos.setAngle(-361.0000);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter" });
await xaos.setPlane("mu");
await xaos.setView({ x: "1.847209822", y: "-1.339254931", span: 7.031666521000e-06, spanY: 1.031311090000e-05 });
overlay.setSubtitle({
  "en": "Its similarity to the Mandelbrot set\nis interesting since this is a real\nworld formula.",
  "cs": "Podobnost s Mandelbrotovou\nmnožinou je zajímavá, protože to\nuž není pouze matematická hřička.",
  "de": "Seine Ähnlichkeit mit der Mandelbrotmenge\nist interessant, weil dies eine Formel\naus der realen Welt ist.",
  "es": "Su similitud con el conjunto\nMandelbrot es interesante debido a que\nes una fórmula del mundo real.",
  "fr": "Sa similarité \navec l'ensemble de Mandelbrot\nest intéressante car elle\nvient du monde réel.",
  "hu": "Azért is érdekes a\nMandelbrot-halmazhoz való hasonlósága,\nmert a fraktált előállító formula\na valóságban is előfordul.",
  "it": "La sua somiglianza con l'insieme di\nMandelbrot è interessante, visto che\nè una formula del mondo reale.",
  "pt": "Sua semelhança com o conjunto Mandelbrot\né interessante porque é uma\nfórmula do mundo real.",
  "ro": "Asemanarea sa cu multimea Mandelbrot\neste interesanta deoarece este o\nformula din lumea reala.",
  "ru": "Его сходство с множеством\nМандельброта интересно,\nпоскольку это формула реального мира.",
  "ar": "تشابهه مع مجموعة Mandelbrot\nمثير للاهتمام لأنها صيغة\nمن العالم الحقيقي.",
  "bn": "Mandelbrot সেটের সাথে এর মিলটি\nআকর্ষণীয় কারণ এটি বাস্তব জগতের\nএকটি সূত্র।",
  "he": "הדמיון שלו לקבוצת מנדלברוט\nמעניין במיוחד משום שזו נוסחה\nמן העולם האמיתי.",
  "hi": "मैंडलब्रॉट सेट से इसकी समानता\nरोचक है क्योंकि यह वास्तविक\nदुनिया का सूत्र है।",
  "hy": "Mandelbrot-ի հետ նրա նմանությունը\nհետաքրքիր է, քանի որ սա իրական\nաշխարհի բանաձև է։",
  "id": "Kemiripannya dengan himpunan Mandelbrot\nmenarik karena ini adalah rumus dunia\nnyata.",
  "is": "Líkindi hans við Mandelbrot-mengið eru\náhugaverð þar sem þetta er formúla\núr raunveruleikanum.",
  "ja": "現実世界の公式でありながら、\nマンデルブロ集合に似ている点が\n非常に興味深いところです。",
  "ko": "현실 세계의 공식임에도 만델브로트\n집합과 닮았다는 점이 흥미롭습니다.",
  "nl": "De gelijkenis met de Mandelbrot-set is\nboeiend, aangezien dit een formule\nuit de echte wereld is.",
  "pl": "Jego podobieństwo do zbioru Mandelbrota\njest ciekawe, bo to wzór\nz rzeczywistego świata.",
  "sk": "Jeho podobnosť s Mandelbrotovou\nmnožinou je zaujímavá, keďže ide\no vzorec zo skutočného sveta.",
  "sr": "Његова сличност са Манделбротовим\nскупом је занимљива јер је ово\nформула из стварног света.",
  "sv": "Dess likhet med Mandelbrotmängden\när intressant eftersom detta är\nen formel från verkligheten.",
  "tr": "Gerçek dünyadan bir formül olduğu için\nMandelbrot kümesine benzerliği\noldukça ilginçtir.",
  "uk": "Його подібність до множини Мандельброта\nцікава тим, що це формула\nіз реального світу.",
  "vi": "Sự tương đồng với tập Mandelbrot\nrất thú vị vì đây là một công thức\nthế giới thực.",
  "zh": "由于这是来自现实世界的公式，\n它与 Mandelbrot 集的相似性\n令人着迷。",
  "zh-TW": "由於這是現實世界的物理公式，\n它與曼德布洛特集合的相似性\n格外耐人尋味。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.setPalette({ algo: "xaos-0", seed: 1979730731, phase: 0.0000 });
await xaos.setFormula("magnet");
await xaos.setAngle(26.7000);
await xaos.setColoring({ out: "biomorphs" });
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.33728908", y: "-0.37438809", span: 1.885626800000e-04, spanY: 2.765586000000e-04 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 765726463, phase: 0.0000 });
await xaos.setFormula("magnet");
await xaos.setAngle(88.3000);
await xaos.setColoring({ out: "biomorphs" });
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.3371366", y: "-0.37663387", span: 6.943987800000e-04, spanY: 1.018451500000e-03 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1510803482, phase: 0.0000 });
await xaos.setFormula("magnet");
await xaos.setAngle(-269.0000);
await xaos.setColoring({ out: "iter+real" });
await xaos.setPlane("mu");
await xaos.setView({ x: "1.275", y: "0.006127", span: 1.402700000000e-01, spanY: 2.057300000000e-01 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1734551171, phase: 0.0000 });
await xaos.setFormula("magnet");
await xaos.setAngle(-88.8000);
await xaos.setColoring({ out: "decomp" });
await xaos.setColoring({ in: "zero" });
await xaos.setPlane("mu");
await xaos.setView({ x: "2.095", y: "-0.01928", span: 1.292000000000e+00, spanY: 1.895000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 258644272, phase: 0.0000 });
await xaos.setFormula("magnet");
await xaos.setAngle(-540.0000);
await xaos.setColoring({ out: "iter" });
await xaos.setPlane("mu");
await xaos.setView({ x: "1.2689826", y: "-2.0404879", span: 2.588810000000e-04, spanY: 3.796921300000e-04 });
await sleep(1.000);
await xaos.morphView({ x: "1.5", y: "0", span: 3.000000000000e+00, spanY: 4.400000000000e+00 }, { duration: 10.000, easing: ease.smoothInOut });
await xaos.waitComplete();
await xaos.setJuliaPreviewSeed({ re: "1.5404263026792413359", im: "1.2313365559633509793" });
await xaos.setFastJulia(true);
overlay.setSubtitle({
  "en": "Its julia sets are quite unusual.",
  "cs": "Má neobvyklé juliovy množiny",
  "de": "Seine Juliamenge sind recht ungewöhnlich.",
  "es": "Sus conjuntos Julia son\nbastantes inusuales.",
  "fr": "Les Julias qui en dépendent sont\nétonnants",
  "hu": "A hozzá tartozó Julia-halmazok\nnagyon szokatlanok.",
  "it": "I suoi insiemi di Julia sono insoliti.",
  "pt": "Seus conjuntos Julia são bastante\nfora do comum.",
  "ro": "Multimile Julia ale sale sunt\ndestul de deosebite.",
  "ru": "Эти множества Жюлиа довольно необычны.",
  "ar": "مجموعات Julia الخاصة به غير عادية تماماً.",
  "bn": "এর Julia সেটগুলো বেশ অস্বাভাবিক।",
  "he": "קבוצות ז'וליה שלו יוצאות דופן למדי.",
  "hi": "इसके जूलिया सेट काफ़ी अनोखे हैं।",
  "hy": "Նրա Julia բազմությունները բավականին\nանսովոր են։",
  "id": "Himpunan Julia-nya cukup tidak biasa.",
  "is": "Julia-mengi hans eru mjög óvenjuleg.",
  "ja": "そのジュリア集合は\nかなり風変わりな形をしています。",
  "ko": "그 줄리아 집합들은\n상당히 독특합니다.",
  "nl": "Zijn Julia-verzamelingen zijn\nbehoorlijk ongewoon.",
  "pl": "Jego zbiory Julii są dość niezwykłe.",
  "sk": "Jeho Juliove množiny sú\nveľmi nezvyčajné.",
  "sr": "Његови Јулијеви скупови су\nприлично необични.",
  "sv": "Dess Juliamängder är ganska ovanliga.",
  "tr": "Julia kümeleri oldukça sıra dışıdır.",
  "uk": "Його множини Жюліа досить незвичні.",
  "vi": "Các tập Julia của nó khá khác thường.",
  "zh": "它的 Julia 集相当独特。",
  "zh-TW": "它的茱莉亞集合相當獨特。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
const _ln1093 = overlay.addLine({ mode: "complex", x1: "1.5404263026792413359", y1: "1.2313365559633509793", x2: "1.5404263026792413359", y2: "1.2313365559633509793", color: "#ffe182" });
const _ln1094 = overlay.addLine({ mode: "complex", x1: "1.5404263026792413359", y1: "1.2313365559633509793", x2: "1.5404263026792413359", y2: "1.2313365559633509793", color: "#ffe182" });
const _ln1095 = overlay.addLine({ mode: "complex", x1: "1.5404263026792413359", y1: "1.2313365559633509793", x2: "1.5404263026792413359", y2: "1.2313365559633509793", color: "#ffe182" });
const _ln1096 = overlay.addLine({ mode: "complex", x1: "1.5404263026792413359", y1: "1.2313365559633509793", x2: "1.5404263026792413359", y2: "1.2313365559633509793", color: "#ffe182" });
await Promise.all([
  _ln1093.morphTo({ mode: "complex", x1: "1.51043", y1: "1.20134", x2: "1.57043", y2: "1.20134" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1094.morphTo({ mode: "complex", x1: "1.57043", y1: "1.20134", x2: "1.57043", y2: "1.26134" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1095.morphTo({ mode: "complex", x1: "1.51043", y1: "1.26134", x2: "1.57043", y2: "1.26134" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1096.morphTo({ mode: "complex", x1: "1.51043", y1: "1.20134", x2: "1.51043", y2: "1.26134" }, { duration: 1.000, easing: ease.smoothInOut }),
]);
await Promise.all([
  xaos.morphJulia({ re: "1.4602", im: "-1.209" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1093.morphTo({ mode: "complex", x1: "1.4302", y1: "-1.239", x2: "1.4902", y2: "-1.239" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1094.morphTo({ mode: "complex", x1: "1.4902", y1: "-1.239", x2: "1.4902", y2: "-1.179" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1095.morphTo({ mode: "complex", x1: "1.4302", y1: "-1.179", x2: "1.4902", y2: "-1.179" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1096.morphTo({ mode: "complex", x1: "1.4302", y1: "-1.239", x2: "1.4302", y2: "-1.179" }, { duration: 3.000, easing: ease.smoothInOut }),
]);
await Promise.all([
  xaos.morphJulia({ re: "-0.3184", im: "-1.1289" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1093.morphTo({ mode: "complex", x1: "-0.3484", y1: "-1.1589", x2: "-0.2884", y2: "-1.1589" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1094.morphTo({ mode: "complex", x1: "-0.2884", y1: "-1.1589", x2: "-0.2884", y2: "-1.0989" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1095.morphTo({ mode: "complex", x1: "-0.3484", y1: "-1.0989", x2: "-0.2884", y2: "-1.0989" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1096.morphTo({ mode: "complex", x1: "-0.3484", y1: "-1.1589", x2: "-0.3484", y2: "-1.0989" }, { duration: 3.000, easing: ease.smoothInOut }),
]);
await Promise.all([
  xaos.morphJulia({ re: "-0.273", im: "1.378" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1093.morphTo({ mode: "complex", x1: "-0.303", y1: "1.348", x2: "-0.243", y2: "1.348" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1094.morphTo({ mode: "complex", x1: "-0.243", y1: "1.348", x2: "-0.243", y2: "1.408" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1095.morphTo({ mode: "complex", x1: "-0.303", y1: "1.408", x2: "-0.243", y2: "1.408" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1096.morphTo({ mode: "complex", x1: "-0.303", y1: "1.348", x2: "-0.303", y2: "1.408" }, { duration: 3.000, easing: ease.smoothInOut }),
]);
await Promise.all([
  xaos.morphJulia({ re: "1.5404", im: "1.2313" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1093.morphTo({ mode: "complex", x1: "1.5104", y1: "1.2013", x2: "1.5704", y2: "1.2013" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1094.morphTo({ mode: "complex", x1: "1.5704", y1: "1.2013", x2: "1.5704", y2: "1.2613" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1095.morphTo({ mode: "complex", x1: "1.5104", y1: "1.2613", x2: "1.5704", y2: "1.2613" }, { duration: 3.000, easing: ease.smoothInOut }),
  _ln1096.morphTo({ mode: "complex", x1: "1.5104", y1: "1.2013", x2: "1.5104", y2: "1.2613" }, { duration: 3.000, easing: ease.smoothInOut }),
]);
await Promise.all([
  _ln1093.morphTo({ mode: "complex", x1: "1.5404", y1: "1.2313", x2: "1.5404", y2: "1.2313" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1094.morphTo({ mode: "complex", x1: "1.5404", y1: "1.2313", x2: "1.5404", y2: "1.2313" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1095.morphTo({ mode: "complex", x1: "1.5404", y1: "1.2313", x2: "1.5404", y2: "1.2313" }, { duration: 1.000, easing: ease.smoothInOut }),
  _ln1096.morphTo({ mode: "complex", x1: "1.5404", y1: "1.2313", x2: "1.5404", y2: "1.2313" }, { duration: 1.000, easing: ease.smoothInOut }),
]);
overlay.display();
await xaos.setFastJulia(false);
await xaos.setPalette({ algo: "xaos-0", seed: 999460631, phase: 0.0000 });
await xaos.setFormula("magnet");
await xaos.setJuliaPreviewSeed({ re: "2.0193023255813953853", im: "-0.022000000000000001542" });
await xaos.setAngle(-268.0000);
await xaos.setMaxIterations(251);
await xaos.setColoring({ out: "iter+real" });
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.02084", y: "0.04831", span: 4.953000000000e+00, spanY: 7.265000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 523407644, phase: 0.0000 });
await xaos.setFormula("magnet");
await xaos.setJuliaPreviewSeed({ re: "-0.057906976744186156036", im: "0" });
await xaos.setAngle(89.6000);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "iter+real" });
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "0.88499", y: "0.039171", span: 7.298000000000e-01, spanY: 1.070400000000e+00 });
await xaos.setPalette({ algo: "xaos-0", seed: 1982820186, phase: 0.0000 });
await xaos.setFormula("magnet");
await xaos.setJuliaPreviewSeed({ re: "1.2774418604651162634", im: "-0.92400000000000006488" });
await xaos.setColoring({ out: "iter" });
await xaos.setJuliaMode(true);
await xaos.setPlane("inv-mu");
await xaos.setView({ x: "157", y: "380", span: 9.440000000000e+01, spanY: 1.380000000000e+02 });
await sleep(2.000);
await xaos.setPalette({ algo: "xaos-0", seed: 1716597759, phase: 0.0000 });
await xaos.setFormula("magnet");
await xaos.setJuliaPreviewSeed({ re: "3.0208139534883721999", im: "-0.022000000000000001542" });
await xaos.setAngle(-88.9000);
await xaos.setColoring({ out: "iter+real" });
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.9297", y: "-0.02747", span: 1.683000000000e+00, spanY: 2.468000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 98634059, phase: 0.0000 });
await xaos.setFormula("magnet");
await xaos.setJuliaPreviewSeed({ re: "-0.26191860465116291456", im: "-0.022000000000000001542" });
await xaos.setAngle(-274.0000);
await xaos.setMaxIterations(170);
await xaos.setColoring({ out: "potential" });
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "0.9202", y: "0.05028", span: 1.371000000000e+00, spanY: 2.010000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 952140389, phase: 0.0000 });
await xaos.setFormula("magnet");
await xaos.setJuliaPreviewSeed({ re: "1.3330813953488371976", im: "0" });
await xaos.setColoring({ out: "smooth" });
await xaos.setJuliaMode(true);
await xaos.setPlane("inv-lambda-minus-one");
await xaos.setView({ x: "-0.01039", y: "0.008669", span: 1.341000000000e+00, spanY: 1.966000000000e+00 });
await sleep(3.000);
await xaos.setPalette({ algo: "xaos-0", seed: 2094414250, phase: 0.0000 });
await xaos.setFormula("magnet");
await xaos.setJuliaPreviewSeed({ re: "1.6483720930232558244", im: "0" });
await xaos.setAngle(-91.6000);
await xaos.setColoring({ out: "potential" });
await xaos.setJuliaMode(true);
await xaos.setPlane("mu");
await xaos.setView({ x: "-0.011859", y: "0.016696", span: 8.126000000000e-01, spanY: 1.191800000000e+00 });
await sleep(3.000);
overlay.display();
await xaos.setPalette({ algo: "xaos-2", seed: 1083366997, phase: 0.0000 });
await xaos.setFormula("magnet2");
await xaos.setAngle(0.0000);
await xaos.setColoring({ out: "iter" });
await xaos.setPlane("mu");
await xaos.setView({ x: "1", y: "0", span: 3.000000000000e+00, spanY: 3.200000000000e+00 });
overlay.setSubtitle({
  "en": "There is also a second magnet fractal.",
  "de": "Es gibt auch noch ein zweites\nMagnet Fraktal.",
  "hu": "Van egy másik mágnes-fraktál is.",
  "it": "Esiste anche un secondo frattale magnet.",
  "pt": "Há ainda um segundo fractal magnet.",
  "ro": "Exista si un al doilea fractal magnet.",
  "ru": "Существует также второй магнитный фрактал.",
  "ar": "هناك أيضاً فركتل magnet ثانٍ.",
  "bn": "দ্বিতীয় আরেকটি magnet ফ্র্যাক্টালও আছে।",
  "cs": "Existuje také druhý magnetický\nfraktál.",
  "es": "También existe un segundo\nfractal magnet.",
  "fr": "Il existe aussi une seconde fractale\nMagnet.",
  "he": "קיים גם פרקטל מגנט שני.",
  "hi": "एक दूसरा मैग्नेट फ्रैक्टल भी है।",
  "hy": "Կա նաև երկրորդ magnet ֆրակտալը։",
  "id": "Ada juga fraktal Magnet kedua.",
  "is": "Til er einnig annar magnet-fraktall.",
  "ja": "2つ目のマグネットフラクタルも\nあります。",
  "ko": "두 번째 마그넷 프랙탈도\n있습니다.",
  "nl": "Er is ook nog een tweede\nMagnet-fractal.",
  "pl": "Istnieje także drugi fraktal Magnet.",
  "sk": "Existuje aj druhý fraktál Magnet.",
  "sr": "Постоји и други фрактал Magnet.",
  "sv": "Det finns också en andra magnetfraktal.",
  "tr": "İkinci bir magnet fraktalı da vardır.",
  "uk": "Існує також другий фрактал Magnet.",
  "vi": "Còn có một phân hình Magnet thứ hai.",
  "zh": "此外还有第二个 magnet 分形。",
  "zh-TW": "此外還有第二種磁鐵碎形。",
}, { pos: "bottom", align: "center" });
await overlay.textSleep();
overlay.display();
await xaos.morphView({ x: "1.94584", y: "-0.90656", span: 5.348060000000e-02, spanY: 5.704600000000e-02 }, { duration: 6.000, easing: ease.smoothInOut });
await xaos.waitComplete();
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
}, { pos: "center", align: "center" });
await sleep(4.000);
overlay.clearScreen();
overlay.setSubtitle({
  "en": "The introduction to fractals\nwas done by Jan Hubicka in July 1997\nand later modified and updated\nfor new versions of XaoS\n\nCorrections by:\nTim Goodwin <tgoodwin@cygnus.co.uk>\nand\nDavid Meleedy <dmm@skepsis.com>\nand\nNix <nix@esperi.demon.co.uk>",
  "cs": "Úvod do fraktálů\nvytvořil Jan Hubička \nv červenci roku 1997",
  "de": "Die Einführung in die Fraktale wurde\nim Juli 1997 von Jan Hubicka erstellt.\nÜbersetzung von Jens Kilian.",
  "es": "La introducción a los fractales\nfue hecha por Jan Hubicka en Julio 1997\n# Add your copyright here if you are translating/correcting this file\nY traducido al castellano por:\n César Pérez cpt2@geocities.com\nsuggestions\nPor favor envía tus ideas,\nsugerencias, agradecimientos, reproches\ne informes de errores a\n\nxaos-discuss@lists.sourceforge.net\n\nGracias.",
  "fr": "Cette introduction aux fractales\na été écrite par Jan Hubicka\nin Juillet 1997 et traduite\nen Français par\nEric Courteau [ecourteau@cplus.fr]\net\nJP Demailly [demailly@ujf-grenoble.fr]",
  "hu": "Bevezetés a fraktálok világába\n\nÍrta: Jan Hubička 1997 júliusában,\nilletve később további\nmódosításokat eszközölt\n\nMagyar fordítás:\nKovács Zoltán <kovzol@math.u-szeged.hu>",
  "it": "L'introduzione ai frattali è stata\ncreata da Jan Hubicka nel Luglio 1997 e\nsuccessivamente modificata e aggiornata\nper le nuove versioni di XaoS.\n\nCorrezioni a cura di:\nTim Goodwin <tgoodwin@cygnus.co.uk>\ne\nDavid Meleedy <dmm@skepsis.com>\ne\nNix <nix@esperi.demon.co.uk>",
  "pt": "Uma introdução aos fractais\nfoi feita por Jan Hubicka em 07/1997\ne mais tarde, modificada e atualizada\npara novas versões do XaoS\n\nCorreções de:\nTim Goodwin <tgoodwin@cygnus.co.uk>\ne\nDavid Meleedy <dmm@skepsis.com>\ne\nNix <nix@esperi.demon.co.uk>",
  "ro": "Introducerea la fractali\na fost facuta de Jan Hubicka in iulie\n1997, modificata si actualizata\nulterior pentru versiuni noi\nale XaoS\n\nCorecturi de catre:\nTim Goodwin <tgoodwin@cygnus.co.uk>\nsi\nDavid Meleedy <dmm@skepsis.com>\nsi\nNix <nix@esperi.demon.co.uk>",
  "ru": "Введение в фракталы было\nсделано Яном Хубицким в июле\n1997 года и позже изменено и\nобновлено для новых версий XaoS\n\nИсправления сделали:\nТим Гудвин <tgoodwin@cygnus.co.uk>\nи\nДэвид Милиди <dmm@skepsis.com>,\nа также\nNix <nix@esperi.demon.co>",
  "ar": "أعدّ هذه المقدمة في الفركتلات\nJan Hubicka في يوليو 1997\nوعُدّلت وحُدّثت لاحقاً\nللإصدارات الجديدة من XaoS\n\nتصحيحات من:\nTim Goodwin <tgoodwin@cygnus.co.uk>\nو\nDavid Meleedy <dmm@skepsis.com>\nو\nNix <nix@esperi.demon.co.uk>",
  "bn": "ফ্র্যাক্টালের এই পরিচিতিটি\n১৯৯৭ সালের জুলাইয়ে তৈরি করেন Jan Hubicka\nএবং পরে XaoS-এর নতুন সংস্করণের জন্য\nসংশোধন ও হালনাগাদ করা হয়।\n\nসংশোধনী:\nTim Goodwin <tgoodwin@cygnus.co.uk>\nএবং\nDavid Meleedy <dmm@skepsis.com>\nএবং\nNix <nix@esperi.demon.co.uk>",
  "he": "המבוא לפרקטלים נכתב על ידי\nJan Hubicka ביולי 1997,\nושונה ועודכן מאוחר יותר\nעבור גרסאות חדשות של XaoS\n\nתיקונים מאת:\nTim Goodwin <tgoodwin@cygnus.co.uk>\nו-\nDavid Meleedy <dmm@skepsis.com>\nו-\nNix <nix@esperi.demon.co.uk>",
  "hi": "फ्रैक्टल का परिचय जुलाई 1997 में\nJan Hubicka द्वारा तैयार किया गया\nऔर बाद में XaoS के नए संस्करणों\nके लिए संशोधित व अद्यतन किया गया\n\nसंशोधन:\nTim Goodwin <tgoodwin@cygnus.co.uk>\nतथा\nDavid Meleedy <dmm@skepsis.com>\nतथा\nNix <nix@esperi.demon.co.uk>",
  "hy": "Ֆրակտալների ներածությունը կատարել է\nJan Hubicka-ն 1997 թ. հուլիսին,\nհետագայում թարմացվել է XaoS-ի\nնոր տարբերակների համար\n\nՈւղղումներ.\nTim Goodwin <tgoodwin@cygnus.co.uk>\nև\nDavid Meleedy <dmm@skepsis.com>\nև\nNix <nix@esperi.demon.co.uk>",
  "id": "Pengantar fraktal ini dibuat oleh\nJan Hubicka pada Juli 1997 lalu diubah\ndan diperbarui untuk versi baru XaoS\n\nKoreksi oleh:\nTim Goodwin <tgoodwin@cygnus.co.uk>\ndan\nDavid Meleedy <dmm@skepsis.com>\ndan\nNix <nix@esperi.demon.co.uk>",
  "is": "Kynninguna á fraktölum vann\nJan Hubicka í júlí 1997 og henni var\nsíðar breytt og hún uppfærð fyrir\nnýjar útgáfur af XaoS.\n\nLeiðréttingar:\nTim Goodwin <tgoodwin@cygnus.co.uk>\nog\nDavid Meleedy <dmm@skepsis.com>\nog\nNix <nix@esperi.demon.co.uk>",
  "ja": "この「フラクタル入門」は1997年7月に\nJan Hubicka が作成し、その後の\nXaoSの新しいバージョンに合わせて\n修正・更新されました。\n\n校正協力：\nTim Goodwin <tgoodwin@cygnus.co.uk>\nDavid Meleedy <dmm@skepsis.com>\nNix <nix@esperi.demon.co.uk>",
  "ko": "프랙탈 입문은 1997년 7월\nJan Hubicka가 작성했으며, 이후\nXaoS 새 버전에 맞게 수정·갱신되었습니다.\n\n교정:\nTim Goodwin <tgoodwin@cygnus.co.uk>\nDavid Meleedy <dmm@skepsis.com>\nNix <nix@esperi.demon.co.uk>",
  "nl": "De inleiding tot fractals werd gemaakt\ndoor Jan Hubicka in juli 1997 en later\naangepast en bijgewerkt voor nieuwe\nversies van XaoS\n\nCorrecties door:\nTim Goodwin <tgoodwin@cygnus.co.uk>\nen\nDavid Meleedy <dmm@skepsis.com>\nen\nNix <nix@esperi.demon.co.uk>",
  "pl": "Wprowadzenie do fraktali przygotował\nJan Hubicka w lipcu 1997 roku,\na później je zmodyfikowano i zaktualizowano\ndla nowych wersji XaoS.\n\nPoprawki:\nTim Goodwin <tgoodwin@cygnus.co.uk>\noraz\nDavid Meleedy <dmm@skepsis.com>\noraz\nNix <nix@esperi.demon.co.uk>",
  "sk": "Úvod do fraktálov vytvoril\nJan Hubicka v júli 1997 a neskôr\nho upravili a aktualizovali pre\nnové verzie programu XaoS.\n\nOpravy:\nTim Goodwin <tgoodwin@cygnus.co.uk>\na\nDavid Meleedy <dmm@skepsis.com>\na\nNix <nix@esperi.demon.co.uk>",
  "sr": "Увод у фрактале направио је\nJan Hubicka у јулу 1997. године,\nа касније је мењан и ажуриран\nза нове верзије XaoS-а.\n\nИсправке:\nTim Goodwin <tgoodwin@cygnus.co.uk>\nи\nDavid Meleedy <dmm@skepsis.com>\nи\nNix <nix@esperi.demon.co.uk>",
  "sv": "Introduktionen till fraktaler gjordes\nav Jan Hubicka i juli 1997 och ändrades\noch uppdaterades senare för nya\nversioner av XaoS.\n\nKorrigeringar av:\nTim Goodwin <tgoodwin@cygnus.co.uk>\noch\nDavid Meleedy <dmm@skepsis.com>\noch\nNix <nix@esperi.demon.co.uk>",
  "tr": "Fraktallara giriş Jan Hubicka\ntarafından Temmuz 1997'de hazırlandı\nve sonraki XaoS sürümleri için\ngüncellendi\n\nDüzeltmeler:\nTim Goodwin <tgoodwin@cygnus.co.uk>\nve\nDavid Meleedy <dmm@skepsis.com>\nve\nNix <nix@esperi.demon.co.uk>",
  "uk": "Вступ до фракталів підготував\nJan Hubicka у липні 1997 року,\nа згодом його змінили й оновили\nдля нових версій XaoS.\n\nВиправлення:\nTim Goodwin <tgoodwin@cygnus.co.uk>\nта\nDavid Meleedy <dmm@skepsis.com>\nта\nNix <nix@esperi.demon.co.uk>",
  "vi": "Phần nhập môn phân hình do\nJan Hubicka thực hiện tháng 7/1997\nvà được cập nhật cho các bản XaoS mới\n\nHiệu đính bởi:\nTim Goodwin <tgoodwin@cygnus.co.uk>\nvà\nDavid Meleedy <dmm@skepsis.com>\nvà\nNix <nix@esperi.demon.co.uk>",
  "zh": "本分形入门教程由 Jan Hubicka\n于 1997 年 7 月制作，并在后续\nXaoS 版本中经过修改与更新\n\n校对：\nTim Goodwin <tgoodwin@cygnus.co.uk>\n与\nDavid Meleedy <dmm@skepsis.com>\n与\nNix <nix@esperi.demon.co.uk>",
  "zh-TW": "這份碎形簡介由 Jan Hubicka\n於 1997 年 7 月撰寫，\n之後配合新版本的 XaoS 持續修改更新\n\n校訂與協助：\nTim Goodwin <tgoodwin@cygnus.co.uk>\n與\nDavid Meleedy <dmm@skepsis.com>\n與\nNix <nix@esperi.demon.co.uk>",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "Please visit xaos.sourceforge.net\nto download XaoS for yourself.\n\nThank You",
  "cs": "Pošlete mi všechny \nnápady a komentáře\nna moji adresu:\n\nxaos-discuss@lists.sourceforge.net\n\nDěkuji",
  "de": "Bitte schicken Sie alle Ideen,\nVorschläge, Danksagungen, Flames\nund Bug-Reports an\n\nxaos-discuss@lists.sourceforge.net\n\nDanke.",
  "fr": "Envoyez vos idées,\nsuggestions, remerciements,\nreproches et rapports\nd'erreurs à :\n\nxaos-discuss@lists.sourceforge.net\n\nMerci",
  "hu": "Bármiféle megjegyzést, ötletet,\njavaslatot, köszönetnyilvánítást,\nés hibajelentést a\n\nxaos-discuss@lists.sourceforge.net\n\ncímre várunk. Köszönjük!",
  "it": "Tradotto in italiano da:\nSergio Zanchetta <primes2h@gmail.com>\n\nInviare qualunque idea,\nconsiglio, ringraziamento, lamentela\ne segnalazione bug a:\n\njh@ucw.cz\n\nGrazie",
  "ro": "Please send all ideas,\nsuggestion, thanks, flames\nand bug-reports to:\n\nxaos-discuss@lists.sourceforge.net\n\nThank You",
  "ru": "Пожалуйста, присылайте все идеи,\nпредложение, благодарности, пламена\nи отчёты об ошибках на:\n\nxaos-discuss@lists.sourceforge.net\n\nБлагодарю вас",
  "ar": "تفضّل بزيارة xaos.sourceforge.net\nلتنزيل XaoS لنفسك.\n\nشكراً لك",
  "bn": "নিজের জন্য XaoS ডাউনলোড করতে\nদয়া করে xaos.sourceforge.net\nভিজিট করুন।\n\nধন্যবাদ",
  "es": "Por favor, visita xaos.sourceforge.net\npara descargar XaoS.\n\nGracias",
  "he": "בקרו בכתובת xaos.sourceforge.net\nכדי להוריד את XaoS בעצמכם.\n\nתודה רבה",
  "hi": "कृपया स्वयं XaoS डाउनलोड करने के लिए\nxaos.sourceforge.net पर जाएँ।\n\nधन्यवाद",
  "hy": "Այցելեք xaos.sourceforge.net՝\nXaoS-ն ինքներդ ներբեռնելու համար։\n\nՇնորհակալություն",
  "id": "Silakan kunjungi xaos.sourceforge.net\nuntuk mengunduh XaoS sendiri.\n\nTerima Kasih",
  "is": "Heimsæktu xaos.sourceforge.net\ntil að sækja XaoS fyrir þig.\n\nTakk fyrir",
  "ja": "XaoSのダウンロードは\nxaos.sourceforge.net をご覧ください。\n\nありがとうございました",
  "ko": "XaoS를 직접 내려받으려면\nxaos.sourceforge.net을 방문하십시오.\n\n감사합니다",
  "nl": "Bezoek xaos.sourceforge.net\nom XaoS zelf te downloaden.\n\nDank je wel",
  "pl": "Odwiedź xaos.sourceforge.net,\naby pobrać XaoS dla siebie.\n\nDziękujemy!",
  "pt": "Visite xaos.sourceforge.net\npara baixar o XaoS.\n\nObrigado",
  "sk": "Navštívte xaos.sourceforge.net\na stiahnite si XaoS aj vy.\n\nĎakujeme",
  "sr": "Посетите xaos.sourceforge.net\nда преузмете XaoS за себе.\n\nХвала",
  "sv": "Besök xaos.sourceforge.net\nför att ladda ner XaoS själv.\n\nTack",
  "tr": "XaoS'u kendiniz indirmek için lütfen\nxaos.sourceforge.net adresini ziyaret\nedin.\n\nTeşekkürler",
  "uk": "Відвідайте xaos.sourceforge.net,\nщоб завантажити XaoS.\n\nДякуємо!",
  "vi": "Vui lòng truy cập xaos.sourceforge.net\nđể tự tải về XaoS.\n\nXin cảm ơn!",
  "zh": "请访问 xaos.sourceforge.net\n下载属于你的 XaoS。\n\n谢谢！",
  "zh-TW": "歡迎造訪 xaos.sourceforge.net\n親自下載 XaoS。\n\n謝謝您",
}, { pos: "center", align: "center" });
await overlay.textSleep();
await xaos.reset();
overlay.display();
