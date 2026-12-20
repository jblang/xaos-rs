// Converted from XaoS tutorial/filter.xaf
// SPDX-License-Identifier: GPL-2.0-or-later

await xaos.reset();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "XaoS features overview\n\nfilters",
  "ar": "نظرة عامة على ميزات XaoS\n\nالمرشّحات",
  "bn": "XaoS-এর বৈশিষ্ট্য পরিচিতি\n\nফিল্টারসমূহ",
  "cs": "filtry",
  "de": "Überblick: Features von XaoS\n\nFilter",
  "es": "Características de XaoS \n\nfiltros",
  "fr": "Présentation des fonctions de XaoS\n\nLes filtres",
  "he": "סקירת תכונות XaoS\n\nמסננים",
  "hi": "XaoS विशेषताओं का अवलोकन\n\nफ़िल्टर",
  "hu": "Mit tud a XaoS...?\n\nSzűrők",
  "hy": "XaoS-ի հնարավորությունների ամփոփում\n\nֆիլտրեր",
  "id": "Ringkasan fitur XaoS\n\nFilter",
  "is": "Yfirlit yfir eiginleika XaoS\n\nSíur",
  "it": "Panoramica delle caratteristiche di XaoS\n\nfiltri",
  "ja": "XaoSの機能概要\n\nフィルタ",
  "ko": "XaoS 기능 개요\n\n필터",
  "nl": "Overzicht van XaoS-functies\n\nFilters",
  "pl": "Przegląd funkcji XaoS\n\nFiltry",
  "pt": "Resumo das características do Xaos\n\nfilters",
  "ro": "Privire generala\na caracteristicilor XaoS\n\nfiltre",
  "ru": "Обзор возможностей XaoS\n\nфильтры",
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
  "ar": "المرشّح هو تأثير يُطبَّق\nعلى كل إطار بعد\nحساب الفركتل.",
  "bn": "ফিল্টার হলো এমন একটি ইফেক্ট যা\nফ্র্যাক্টাল হিসাবের পর প্রতিটি\nফ্রেমে প্রয়োগ করা হয়।",
  "cs": "Filtr je efekt aplikovaný\nna data potom, co se fraktál vypočte",
  "de": "Ein Filter ist ein Effekt, der auf jedes\nTeilbild angewendet wird, nachdem das\nFraktal berechnet wurde.",
  "es": "Filtro es un efecto que\nse aplica a cada frame tras el\ncálculo del fractal.",
  "fr": "Les filtres sont des effets appliqués\nà chaque image fractale, après calcul",
  "he": "מסנן הוא אפקט המוחל\nעל כל פריים לאחר\nחישוב הפרקטל.",
  "hi": "फ़िल्टर एक प्रभाव है जो फ्रैक्टल\nकी गणना के बाद प्रत्येक फ़्रेम पर\nलागू होता है।",
  "hu": "Szűrőnek nevezzük azokat\naz effektusokat, melyeket az egyes\nfraktálok kiszámítása után\nhajthatunk végre, kissé módosítva\nezzel a megjelenő képet.",
  "hy": "Ֆիլտրը էֆեկտ է, որը կիրառվում է\nյուրաքանչյուր կադրի վրա ֆրակտալի\nհաշվարկից հետո։",
  "id": "Filter adalah efek yang diterapkan pada\nsetiap bingkai setelah fraktal selesai\ndihitung.",
  "is": "Sía er brella sem beitt er á hvern\nramma eftir að fraktallinn hefur\nverið reiknaður.",
  "it": "Un filtro è un effetto applicato\nad ogni fotogramma dopo che il frattale\nviene calcolato.",
  "ja": "フィルタとは、フラクタル計算後に\n各フレームへ適用される効果のことです。",
  "ko": "필터는 프랙탈 계산 후 각 프레임에\n적용되는 효과입니다.",
  "nl": "Een filter is een effect dat na het\nberekenen van de fractal op elk frame\nwordt toegepast.",
  "pl": "Filtr to efekt stosowany do każdej\nklatki po obliczeniu fraktala.",
  "pt": "Um filtro é um efeito aplicado\nem cada frame após o fractal\nser calculado.",
  "ro": "Un filtru este un efect aplicat\nfiecarui cadru, dupa ce se calculeaza\nfractalul.",
  "ru": "Фильтр - это эффект, применяемый\nк каждому кадру после вычисления\nфрактала.",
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
  "ar": "يوفّر XaoS المرشّحات التالية:",
  "bn": "XaoS নিচের ফিল্টারগুলো\nপ্রদান করে:",
  "cs": "XaoS má následující filtry",
  "de": "XaoS besitzt folgende Filter:",
  "es": "XaoS implementa los\nsiguientes filtros:",
  "fr": "Les filtres suivants sont présents\ndans XaoS",
  "he": "XaoS מממשת את\nהמסננים הבאים:",
  "hi": "XaoS निम्न फ़िल्टर\nप्रदान करता है:",
  "hu": "A XaoS programba beépített\nszűrők a következők:",
  "hy": "XaoS-ն իրականացնում է հետևյալ\nֆիլտրերը.",
  "id": "XaoS menyediakan filter berikut:",
  "is": "XaoS styður eftirfarandi síur:",
  "it": "XaoS implementa i\nseguenti filtri:",
  "ja": "XaoSには以下のフィルタが\n実装されています：",
  "ko": "XaoS는 다음과 같은 필터를\n구현하고 있습니다:",
  "nl": "XaoS biedt de volgende filters:",
  "pl": "XaoS udostępnia następujące filtry:",
  "pt": "O XaoS executa os\nseguintes filtros:",
  "ro": "XaoS implementeaza urmatoarele\nfiltre:",
  "ru": "XaoS реализует\nследующие фильтры:",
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
  "ar": "ضبابية الحركة (motion blur)،",
  "bn": "মোশন ব্লার,",
  "cs": "Motion blur",
  "de": "Motion Blur",
  "es": "motion blur,",
  "fr": "Flou de déplacement",
  "he": "טשטוש תנועה,",
  "hi": "मोशन ब्लर,",
  "hu": "motion blur (elkent mozgás);",
  "hy": "շարժման աղոտում,",
  "id": "buram gerak (motion blur),",
  "is": "hreyfiþoka,",
  "it": "motion blur,",
  "ja": "モーションブラー、",
  "ko": "모션 블러,",
  "nl": "bewegingsonscherpte,",
  "pl": "rozmycie ruchu,",
  "pt": "desfoque de movimento,",
  "ro": "estomparea miscarii,",
  "ru": "размытие в движении,",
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
  "ar": "مرشّحان لكشف الحواف،",
  "bn": "দুটি এজ ডিটেকশন ফিল্টার,",
  "cs": "Dva různé filtry \nna detekci hran",
  "de": "Zwei Kantenerkennungsfilter",
  "es": "2 filtros detectores de bordes",
  "fr": "détection de bord",
  "he": "שני מסננים לזיהוי קצוות,",
  "hi": "दो किनारा पहचान फ़िल्टर,",
  "hu": "kétféle edge detection\n(szél-felismerés):",
  "hy": "եզրերի հայտնաբերման երկու ֆիլտր,",
  "id": "dua filter deteksi tepi,",
  "is": "tvær brúngreiningarsíur,",
  "it": "filtri di rilevamento due bordi,",
  "ja": "2種類のエッジ検出フィルタ、",
  "ko": "두 가지 윤곽선 검출 필터,",
  "nl": "twee randdetectiefilters,",
  "pl": "dwa filtry wykrywania krawędzi,",
  "pt": "corretores de linha de contorno (2),",
  "ro": "doua filtre pentru detectatrea\nmarginilor,",
  "ru": "два фильтра обнаружения краёв,",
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
  "ar": "(الأول يرسم خطوطاً عريضة وهو\nمفيد في الدقات العالية،",
  "bn": "(প্রথমটি চওড়া রেখা তৈরি করে এবং\nউচ্চ রেজোলিউশনে উপযোগী,",
  "cs": "První dělá hrany tlustší\na proto je pěkný hlavně ve vysokých\nrozlišeních",
  "de": "Der erste erzeugt breite Linien\nund eignet sich besonders für\nhohe Auflösungen.",
  "es": "(el primero hace líneas gruesas\ny es útil a resoluciones altas, ...",
  "fr": "Le premier fait des \nlignes larges et est utilisable de\npréférence en haute résolution",
  "he": "(הראשון יוצר קווים רחבים\nושימושי ברזולוציות גבוהות,",
  "hi": "(पहला चौड़ी रेखाएँ बनाता है और उच्च\nरिज़ॉल्यूशन पर उपयोगी है,",
  "hu": "az elsővel vastagabb vonalak\nkészíthetők, melyet nagy felbontásnál\nérdemes használni,",
  "hy": "(առաջինը ստեղծում է լայն գծեր և\nօգտակար է բարձր թույլտվությամբ,",
  "id": "(yang pertama membuat garis lebar dan\nberguna pada resolusi tinggi,",
  "is": "(sú fyrri gerir breiðar línur og\nnýtist í hárri upplausn,",
  "it": "(il primo crea linee ampie ed è\nutile ad alte risoluzioni,",
  "ja": "（1つ目は太い線を作り、\n高解像度で便利です。",
  "ko": "(첫 번째는 굵은 선을 만들며\n고해상도에서 유용하고,",
  "nl": "(het eerste maakt brede lijnen en is\nhandig bij hoge resoluties,",
  "pl": "(pierwszy tworzy szerokie linie i jest\nprzydatny w wysokich rozdzielczościach,",
  "pt": "(o primeiro faz linhas largas e é\nutilizado para altas resoluções,",
  "ro": "(primul face linii groase si este\nutil la rezolutii mari,",
  "ru": "(первый делает широкие линии и\nполезен при высоких разрешениях,",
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
  "ar": "والثاني يرسم\nخطوطاً أرفع)،",
  "bn": "দ্বিতীয়টি আরও সরু\nরেখা তৈরি করে),",
  "cs": "Druhý dělá hrany tenčí",
  "de": "Der zweite macht die Linien schmaler.",
  "es": "... el segundo hace líneas\nmás delgadas);",
  "fr": "Le second écrase les lignes",
  "he": "השני יוצר קווים\nצרים יותר),",
  "hi": "दूसरा पतली रेखाएँ\nबनाता है),",
  "hu": "a másikkal vékonyabb vonalak\njelennek meg;",
  "hy": "երկրորդը ստեղծում է ավելի նեղ գծեր),",
  "id": "yang kedua membuat garis lebih sempit),",
  "is": "sú seinni gerir mjórri línur),",
  "it": "il secondo crea\nlinee più strette),",
  "ja": "2つ目はより細い線を作ります）、",
  "ko": "두 번째는 더 가는 선을 만듭니다),",
  "nl": "het tweede maakt\nsmallere lijnen),",
  "pl": "drugi tworzy węższe linie),",
  "pt": "o segundo faz\nlinhas mais finas),",
  "ro": "al doilea face linii mai inguste),",
  "ru": "второй делает более\nузкие линии),",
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
  "ar": "مرشّح بسيط لحقل النجوم،",
  "bn": "একটি সহজ স্টার-ফিল্ড ফিল্টার,",
  "cs": "Starfield",
  "de": "Ein einfacher Sternenfilter",
  "es": "filtro star-field,",
  "fr": "filtre \"champ d'étoiles\"",
  "he": "מסנן שדה כוכבים פשוט,",
  "hi": "एक सरल स्टार-फ़ील्ड फ़िल्टर,",
  "hu": "csillagmező-szűrő (star-field);",
  "hy": "պարզ աստղային դաշտի ֆիլտր,",
  "id": "filter medan bintang sederhana,",
  "is": "einföld stjörnuhiminssía,",
  "it": "un filtro campo stellato semplice,",
  "ja": "シンプルなスターフィールドフィルタ、",
  "ko": "간단한 별밭 필터,",
  "nl": "een eenvoudig sterrenveldfilter,",
  "pl": "prosty filtr pola gwiazd,",
  "pt": "um filtro de campo estelar simples,",
  "ro": "a filtru simplu \"star-field\",",
  "ru": "простой фильтр звёздного поля,",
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
  "ar": "مرشّح التشابك (يسرّع الحسابات\nويعطي تأثير ضبابية الحركة\nفي الدقات العالية)،",
  "bn": "একটি ইন্টারলেস ফিল্টার (এটি হিসাব\nদ্রুত করে এবং উচ্চ রেজোলিউশনে\nমোশন ব্লারের ইফেক্ট দেয়),",
  "cs": "Interlace filter \n\nzrychluje výpočet a ve výšším rozlíšení\ndělá podobný efekt jako Motion Blur",
  "de": "Der Halbbildfilter beschleunigt die\nBerechnung und erzeugt bei hoher\nAuflösung einen Bewegungseffekt.",
  "es": "filtro de entrelazado (aumenta la\nvelocidad y brinda un efecto similar al\nmotion blur en resoluciones altas);",
  "fr": "L'entrelacement accélère\nles calculs et donne un effet de\nflou de vitesse en haute résolution",
  "he": "מסנן שזירה (interlace) - מאיץ\nחישובים ונותן אפקט של טשטוש\nתנועה ברזולוציות גבוהות,",
  "hi": "एक इंटरलेस फ़िल्टर (यह गणना तेज़\nकरता है और उच्च रिज़ॉल्यूशन पर\nमोशन ब्लर जैसा प्रभाव देता है),",
  "hu": "ún. interlace-szűrő: \nhasználatával a számítások\nfelgyorsíthatók, s nagyobb\nfelbontásnál a motion blur-höz\nhasonló effektust kapunk;",
  "hy": "միջտողային (interlace) ֆիլտր\n(արագացնում է հաշվարկը և բարձր\nթույլտվությամբ տալիս է շարժման աղոտում),",
  "id": "filter interlace (mempercepat hitungan\ndan memberi efek buram gerak pada\nresolusi tinggi),",
  "is": "fléttusía (interlace) — hraðar\nútreikningum og gefur hreyfiþokuáhrif\ní hærri upplausn,",
  "it": "Un filtro incrociato, (Velocizza\ni calcoli e produce un effetto\n\"motion blur\" a risoluzioni più alte),",
  "ja": "インターレースフィルタ（計算を高速化し、\n高解像度ではモーションブラーのような\n効果を与えます）、",
  "ko": "인터레이스 필터 (계산 속도를 높이고\n고해상도에서 모션 블러 효과를\n줍니다),",
  "nl": "een interlacefilter (versnelt de\nberekening en geeft bewegingsonscherpte\nbij hogere resoluties),",
  "pl": "filtr przeplotu (przyspiesza obliczenia\ni daje efekt rozmycia ruchu\nw wyższych rozdzielczościach),",
  "pt": "um filtro interlaçador, (ele acelera\nos cálculos e dá o efeito de\ndesfoque de movimento\nem altas resoluções),",
  "ro": "un filtru de intretesere\n(\"interlace\"), (acesta\nmareste viteaza de calcul si da un\nefect de estompare a miscarii la\nrezolutii mai mari),",
  "ru": "чересстрочный фильтр (это ускоряет\nвычисления и даёт эффект размытия в\nдвижении при более высоких разрешениях)",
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
  "ar": "مرشّح الصورة المجسمة\nبالنقاط العشوائية،",
  "bn": "একটি র‍্যান্ডম ডট\nস্টেরিওগ্রাম ফিল্টার,",
  "cs": "Stereogram filter",
  "de": "Stereogramm-Filter",
  "es": "filtro RDS (genera estereogramas)",
  "fr": "Et le filtre stéréogramme",
  "he": "מסנן סטריאוגרמה\nשל נקודות אקראיות,",
  "hi": "एक रैंडम डॉट\nस्टीरियोग्राम फ़िल्टर,",
  "hu": "véletlen pontokból összeállított\n(random dot) sztereogram-szűrő",
  "hy": "պատահական կետերի ստերեոգրամի\nֆիլտր,",
  "id": "filter stereogram titik acak,",
  "is": "slembipunktaþrívíddarmyndarsía,",
  "it": "Un filtro stereogramma a\npunti casuali,",
  "ja": "ランダムドットステレオグラムフィルタ、",
  "ko": "랜덤 도트 스테레오그램 필터,",
  "nl": "een random-dot-stereogramfilter,",
  "pl": "filtr stereogramu\nz losowych kropek,",
  "pt": "um filtro de estereograma de pontos\naleatórios,",
  "ro": "un filtru de stereograma (random dot\nstereogram),",
  "ru": "фильтр стереограмм\nслучайных точек,",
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
  "ar": "(إذا لم تستطع رؤية أي شيء في الصور\nالتالية وكنت ترى هذه الصور عادةً،\nفربما أعددت حجم الشاشة بشكل خاطئ---\nاستخدم `xaos -help' لمزيد من المعلومات)،",
  "bn": "(পরের ছবিগুলোতে কিছু দেখতে না পেলে\nএবং আপনি সাধারণত স্টেরিওগ্রাম দেখতে পেলে,\nসম্ভবত পর্দার আকার ভুল সেট করা আছে---\nআরও তথ্যের জন্য `xaos -help' দেখুন),",
  "cs": "Pokud v následují\nčásti nic neuvidíte, možná\nto není tím, že neumíte šilhat,\nale proto, že XaoS předpokládá\nmenší monitor. To můžete změnit\nparametry z příkazové řádky.\nPřečtěte si xaos -help.",
  "de": "Falls Sie in den nächsten Beispielen\nnichts sehen können, obwohl Sie\nStereogramme schon kennen, ist wahr-\nscheinlich Ihre Bildschirmgröße falsch\nkonfiguriert. \"XaoS-Hilfe\" gibt Ihnen\nweitere Informationen.",
  "es": "(si no puedes ver nada en las\nsiguientes imagenes y sueles ser capaz\nde ver estereogramas, probablemente \ntengas un tamaño de pantalla mal \nconfigurado--pon 'xaos -help'para más\ninformación),\n-help' for more information),",
  "fr": "Si vous voyez d'habitude\nles stéréogrammes et si les images\nsuivantes n'apparaissent pas en 3D,\nles paramètres de taille écran\ndoivent être reconfigurés.\nLa commande xaos -help\nindique de plus amples informations",
  "he": "(אם אינכם מצליחים לראות דבר\nבתמונות הבאות ובדרך כלל אתם רואים\nסטריאוגרמות, כנראה גודל המסך\nמוגדר לא נכון --- הריצו\n`xaos -help' למידע נוסף),",
  "hi": "(यदि आप अगली छवियों में कुछ नहीं\nदेख पाते पर सामान्यतः स्टीरियोग्राम\nदेख लेते हैं, तो शायद स्क्रीन आकार\nगलत सेट है---अधिक जानकारी के लिए\n`xaos -help' चलाएँ),",
  "hu": "(ha a következő képeken semmit\nsem látsz, de máskor a sztereogramok\nműködni szoktak, akkor talán\na képernyő mérete nincs jól\nbeállítva - futtasd a XaoS-t\n\"-help\" paraméterrel és olvasd \nel az ott leírt információkat);",
  "hy": "(եթե հաջորդ պատկերներում ոչինչ չեք\nտեսնում, թեև սովորաբար տեսնում եք\nստերեոգրամներ, էկրանի չափը սխալ է\nկարգավորված---տես `xaos -help'),",
  "id": "(jika Anda tidak melihat apa pun pada\ngambar berikutnya padahal biasanya bisa,\nmungkin ukuran layar salah diatur —\nlihat `xaos -help'),",
  "is": "(ef þú sérð ekkert í næstu myndum\nþótt þú sjáir venjulega slíkar myndir\ner skjástærð líklega rangt stillt —\nnotaðu „xaos -help“ fyrir frekari uppl.),",
  "it": "(se le prossime immagini non sono\nvisualizzate bene, ma solitamente gli\nstereogrammi a punti casuali sono \nvisibili, è probabile che la dimensione\ndello schermo non sia configurata\ncorrettamente - usa `xaos -help'\nper maggiori informazioni),",
  "ja": "（普段ステレオグラムが見えるのに\n次の画像で何も見えない場合は、\n画面サイズの設定が誤っている可能性が\nあります。詳しくは `xaos -help'\nを参照してください）、",
  "ko": "(평소 랜덤 도트 스테레오그램을\n볼 수 있는데 다음 이미지에서 아무것도\n안 보인다면 화면 크기 설정이 잘못된\n것일 수 있습니다. 자세한 내용은\n`xaos -help'를 참고하십시오),",
  "nl": "(als je in de volgende beelden niets\nziet maar dat normaal wel kunt, staat\nje schermgrootte waarschijnlijk verkeerd\ningesteld — zie `xaos -help'),",
  "pl": "(jeśli nic nie widzisz na kolejnych\nobrazach, a zwykle widzisz stereogramy,\nprawdopodobnie masz źle skonfigurowany\nrozmiar ekranu — wpisz `xaos -help',\naby uzyskać więcej informacji),",
  "pt": "(se você não conseguir ver nada\nnas próximas imagens e começar a\nver estereogramas de pontos aleatórios,\nprovavelmente o tamanho da tela\nestá desconfigurado---utilize o `xaos\n-help' para mais informações),",
  "ro": "(daca nu puteti vedea nimic in\nurmatoarele imagini si in mod normal\nputeti vedea stereograme (random dot),\nprobabil ati configurat gresit\ndimensiunea ecranului---folositi `xaos\n-ajutor' pentru mai multe informatii),",
  "ru": "(если вы не видите ничего на следующих\nизображениях и обычно видите стереограммы\nсо случайными точками, возможно, вы\nнеправильно настроили размер экрана -\nиспользуйте `xaos -help` для получения\nдополнительной информации),",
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
  "ar": "مرشّح النقش البارز (emboss)،",
  "bn": "একটি এমবস (emboss) ফিল্টার,",
  "cs": "Emboss filter",
  "de": "Ein Prägeeffekt-Filter",
  "es": "filtro emboss (de repujado)",
  "fr": "Filtre de relief",
  "he": "מסנן תבליט (emboss),",
  "hi": "एक एम्बॉस फ़िल्टर,",
  "hu": "dombormű (emboss);",
  "hy": "ռելիեֆային (emboss) ֆիլտր,",
  "id": "filter emboss,",
  "is": "upphleypt sía (emboss),",
  "it": "un filtro rilievo,",
  "ja": "エンボスフィルタ、",
  "ko": "엠보스 필터,",
  "nl": "een reliëffilter,",
  "pl": "filtr wytłaczania,",
  "pt": "um filtro relevo,",
  "ro": "un filtru de reliefare,",
  "ru": "фильтр тиснения,",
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
  "ar": "مرشّح محاكي لوحة الألوان\n(يتيح تدوير الألوان على شاشات\nالألوان الحقيقية)،",
  "bn": "একটি প্যালেট এমুলেটর ফিল্টার\n(ট্রু-কালার ডিসপ্লেতে কালার সাইক্লিং\nচালু করে),",
  "cs": "Palette emulator umožňuje\nrotaci palety i v true-coloru",
  "de": "Ein Palettenemulator macht es möglich,\nauch auf Truecolor-Bildschirmen eine\nPalettenrotation darzustellen.",
  "es": "filtro que emula la paleta\n(permite rotación del color en\ndispositivos truecolor)",
  "fr": "Filtre de rotation de palette\n(active la rotation des couleurs\nen couleurs réelles, 16 bits et plus)",
  "he": "מסנן מדמה לוח צבעים\n(מאפשר החלפת צבעים מחזורית\nבתצוגות צבע אמיתי),",
  "hi": "एक पैलेट एमुलेटर फ़िल्टर,\n(ट्रू-कलर डिस्प्ले पर रंग साइक्लिंग\nसक्षम करता है)",
  "hu": "paletta-emulátor \n(true-color képernyőkön\nszínforgatásra ad módot);",
  "hy": "ներկապնակի էմուլյացիայի ֆիլտր\n(միացնում է գույների ցիկլը\ntruecolor էկրաններին),",
  "id": "filter emulator palet (mengaktifkan\nsiklus warna pada layar truecolor),",
  "is": "litatöfluhermisía (gerir litahringrás\nmögulega á sannlitsskjám),",
  "it": "un filtro di emulazione tavolozza, \n(abilita il ciclo dei colori su\nschermi truecolor)",
  "ja": "パレットエミュレータフィルタ\n（トゥルーカラー表示で色循環を\n可能にします）、",
  "ko": "팔레트 에뮬레이터 필터\n(트루 컬러 화면에서 색상 순환을\n가능하게 합니다),",
  "nl": "een paletemulatorfilter (maakt\nkleurcycli mogelijk op true-color-\nschermen),",
  "pl": "filtr emulatora palety\n(włącza cykliczną zmianę kolorów\nna wyświetlaczach truecolor),",
  "pt": "um filtro de simulação de paleta, \n(habilita a troca de cor no modo de\nexibição truecolor )",
  "ro": "un filtru de emulare a paletei,\n(activeaza ciclarea culorilor pe\nmonitoare truecolor)",
  "ru": "фильтр эмулятора палитры\n(включает циклическое изменение\nцвета на дисплеях истинного цвета)",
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
  "ar": "مرشّح الألوان الحقيقية (ينشئ\nصوراً بألوان حقيقية على شاشات 8bpp).",
  "bn": "একটি ট্রু-কালার ফিল্টার (8bpp ডিসপ্লেতে\nট্রু-কালার ছবি তৈরি করে)।",
  "cs": "Poslední filtr emuluje\ntrue-color.",
  "de": "Ein Truecolor-Filter erlaubt es Ihnen,\nauch auf 8-Bit-Bildschirmen Echtfarb-\nDarstellungen zu erzeugen.",
  "es": "filtro true color (permite\ngenerar imagenes true color en\ndispositivos de 8bpp).",
  "fr": "Un filtre 24 bit (génère\ndes images en couleurs réelles\navec un affichage en 256 couleurs)",
  "he": "ומסנן צבע אמיתי (יוצר תמונות\nבצבע אמיתי בתצוגות 8bpp).",
  "hi": "एक ट्रू-कलर फ़िल्टर (8bpp डिस्प्ले\nपर ट्रू-कलर छवियाँ बनाता है)।",
  "hu": "true-color szűrő\n(true-color képeket generál\n8 bites színmélységnél is).",
  "hy": "true color ֆիլտր (ստեղծում է\ntrue-color պատկերներ 8bpp էկրաններին)։",
  "id": "filter true color (membuat gambar\ntrue-color pada layar 8bpp).",
  "is": "sannlitssía (býr til sannlitsmyndir\ná 8bpp skjám).",
  "it": "un filtro truecolor, (crea\nimmagini truecolor su schermi con 8bpp).",
  "ja": "トゥルーカラーフィルタ\n（8bpp表示でトゥルーカラー画像を\n作成します）。",
  "ko": "트루 컬러 필터 (8bpp 화면에서\n트루 컬러 이미지를 만듭니다).",
  "nl": "een true-color-filter (maakt true-color-\nbeelden op 8bpp-schermen).",
  "pl": "filtr true color (tworzy obrazy\ntrue-color na wyświetlaczach 8bpp).",
  "pt": "um filtro true color, (cria\nimagens true-color em exibições 8bpp).",
  "ro": "un filtru true color, (creaza\nimagini true-color pe monitoare 8bpp).",
  "ru": "фильтр истинного цвета (создаёт\nизображения истинного цвета на дисплеях 8bpp).",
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
overlay.display();
