// Converted from XaoS tutorial/anim.xaf
// SPDX-License-Identifier: GPL-2.0-or-later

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
overlay.display();
