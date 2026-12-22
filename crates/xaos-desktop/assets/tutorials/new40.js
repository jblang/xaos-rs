// Converted from XaoS tutorial/new40.xaf
// SPDX-License-Identifier: GPL-2.0-or-later

await xaos.reset();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "What's new in version 4.0?",
  "de": "Was gibt's Neues in Version 4.0?",
  "hu": "Mi új a 4.0-s verzióban?",
  "ar": "ما الجديد في الإصدار 4.0؟",
  "bn": "সংস্করণ 4.0-এ নতুন কী আছে?",
  "cs": "Co je nového ve verzi 4.0?",
  "es": "¿Qué hay de nuevo en la\nversión 4.0?",
  "fr": "Les nouveautés de la version 4.0",
  "he": "מה חדש בגרסה 4.0?",
  "hi": "संस्करण 4.0 में नया क्या है?",
  "hy": "Ի՞նչ նորություն կա 4.0 տարբերակում",
  "id": "Apa yang baru di versi 4.0?",
  "is": "Hvað er nýtt í útgáfu 4.0?",
  "it": "Novità della versione 4.0",
  "ja": "バージョン4.0の新機能",
  "ko": "버전 4.0의 새로운 기능",
  "nl": "Wat is nieuw in versie 4.0?",
  "pl": "Co nowego w wersji 4.0?",
  "pt": "Quais as novidades da versão 4.0?",
  "ro": "Ce aduce nou versiunea 4.0?",
  "ru": "Что нового в версии 4.0?",
  "sk": "Čo je nové vo verzii 4.0?",
  "sr": "Шта је ново у верзији 4.0?",
  "sv": "Vad är nytt i version 4.0?",
  "tr": "Sürüm 4.0'da neler yeni?",
  "uk": "Що нового у версії 4.0?",
  "vi": "Có gì mới ở phiên bản 4.0?",
  "zh": "4.0 版本有哪些新变化？",
  "zh-TW": "4.0 版有哪些新功能？",
}, { pos: "center", align: "center" });
await sleep(5.000);
overlay.clearScreen();
overlay.setSubtitle({
  "en": "XaoS version 4.0 does not have so many\nnew features like the previous releases.\nIt focuses mainly on bug fixing and\nintroduction of the Qt driver\nthat provides a modern look\non all platforms.",
  "de": "Die Version 4.0 hat weniger neue Features\nals die vorherige Versionen.\nIm Fokus sind Fehlerbehebungen und der neue grafische Qt-Treiber,\nder für alle Betriebssysteme eine moderne Oberfläche anbietet.",
  "hu": "A XaoS 4.0-s verziójában nincs annyi újdonság,\nmint a korábbi változatokban.\nEz a verzió főként hibajavításokra és\naz új Qt grafikus meghajtóra koncentrál,\nmely minden rendszeren korszerű megjelenést biztosít.",
  "ar": "لا يحتوي الإصدار 4.0 من XaoS على\nميزات جديدة كثيرة كالإصدارات السابقة.\nإنه يركّز أساساً على إصلاح الأخطاء\nوتقديم برنامج تشغيل Qt الذي يوفّر\nمظهراً عصرياً على جميع المنصات.",
  "bn": "XaoS সংস্করণ 4.0-এ আগের মতো\nঅত নতুন বৈশিষ্ট্য নেই। এটি মূলত\nবাগ ঠিক করা এবং সব প্ল্যাটফর্মে\nআধুনিক রূপ দেওয়ার জন্য Qt ড্রাইভার\nচালু করার ওপর গুরুত্ব দিয়েছে।",
  "cs": "XaoS verze 4.0 nemá tolik novinek\njako předchozí vydání.\nZaměřuje se hlavně na opravy chyb\na zavedení ovladače Qt,\nkterý nabízí moderní vzhled\nna všech platformách.",
  "es": "La versión 4.0 de XaoS no tiene tantas\nnovedades como las anteriores.\nSe centra sobre todo en corregir\nerrores e introducir el controlador Qt,\nque ofrece un aspecto moderno\nen todas las plataformas.",
  "fr": "La version 4.0 de XaoS n'apporte pas\nautant de nouveautés que les versions\nprécédentes. Elle se concentre sur la\ncorrection de bugs et le pilote Qt,\nqui offre une apparence moderne\nsur toutes les plateformes.",
  "he": "לגרסה 4.0 של XaoS אין כל כך הרבה\nתכונות חדשות כמו לגרסאות קודמות.\nהיא מתמקדת בעיקר בתיקון באגים\nובהוספת מנהל ההתקן של Qt\nהמעניק מראה מודרני בכל הפלטפורמות.",
  "hi": "XaoS संस्करण 4.0 में पिछली रिलीज़\nजितनी नई विशेषताएँ नहीं हैं।\nयह मुख्यतः बग सुधार और Qt ड्राइवर\nपर केंद्रित है जो सभी प्लेटफ़ॉर्म पर\nआधुनिक रूप प्रदान करता है।",
  "hy": "XaoS 4.0 տարբերակը չունի այնքան\nշատ նոր հնարավորություններ։ Այն\nկենտրոնանում է սխալների ուղղման և\nբոլոր հարթակներում ժամանակակից տեսք\nապահովող Qt դրայվերի վրա։",
  "id": "XaoS versi 4.0 tidak memiliki banyak\nfitur baru seperti rilis sebelumnya.\nFokusnya terutama pada perbaikan bug\ndan pengenalan driver Qt agar tampil\nmodern di semua platform.",
  "is": "XaoS útgáfa 4.0 hefur ekki jafn marga\nnýja eiginleika og fyrri útgáfur.\nHún beinist aðallega að villuleiðréttingum\nog innleiðingu Qt-rekilsins sem gefur\nnútímalegt útlit á öllum kerfum.",
  "it": "La versione 4.0 di XaoS non ha tante\nnuove funzionalità come le precedenti.\nSi concentra soprattutto sulla\ncorrezione di bug e sul driver Qt,\nche offre un aspetto moderno\nsu tutte le piattaforme.",
  "ja": "XaoS 4.0には以前のリリースほど\n多くの新機能はありません。\n主にバグ修正と、どの環境でも\nモダンな見た目を提供する\nQtドライバの導入に注力しています。",
  "ko": "XaoS 4.0은 이전 릴리스만큼\n새 기능이 많지는 않습니다.\n주로 버그 수정과 모든 플랫폼에서\n현대적인 외관을 제공하는\nQt 드라이버 도입에 집중했습니다.",
  "nl": "XaoS versie 4.0 heeft niet zo veel\nnieuwe functies als vorige uitgaven.\nDe focus ligt vooral op het oplossen\nvan bugs en de Qt-driver voor een\nmodern uiterlijk op alle platformen.",
  "pl": "XaoS w wersji 4.0 nie ma tylu nowych\nfunkcji co poprzednie wydania.\nSkupia się głównie na poprawkach błędów\ni wprowadzeniu sterownika Qt,\nzapewniającego nowoczesny wygląd\nna wszystkich platformach.",
  "pt": "A versão 4.0 do XaoS não tem tantos\nnovos recursos quanto as anteriores.\nEla foca principalmente na correção de\nerros e na introdução do driver Qt,\nque oferece um visual moderno\nem todas as plataformas.",
  "ro": "Versiunea 4.0 a XaoS nu are la fel de\nmulte funcții noi ca cele anterioare.\nSe concentrează în principal pe\ncorectarea erorilor și driverul Qt,\ncare oferă un aspect modern\npe toate platformele.",
  "ru": "Версия XaoS 4.0 не имеет столько новых\nвозможностей, как предыдущие выпуски.\nОна в основном посвящена исправлению\nошибок и внедрению драйвера Qt,\nкоторый обеспечивает современный вид\nна всех платформах.",
  "sk": "XaoS verzie 4.0 neprináša toľko\nnových funkcií ako predošlé vydania.\nZameriava sa hlavne na opravy chýb\na zavedenie ovládača Qt, ktorý prináša\nmoderný vzhľad na všetkých platformách.",
  "sr": "XaoS верзије 4.0 нема толико нових\nмогућности као претходна издања.\nУглавном је усмерен на исправке грешака\nи увођење Qt драјвера који пружа\nмодеран изглед на свим платформама.",
  "sv": "XaoS version 4.0 har inte lika många\nnya funktioner som tidigare utgåvor.\nDen fokuserar främst på buggfixar och\ninförandet av Qt-drivrutinen som ger\nett modernt utseende på alla plattformar.",
  "tr": "XaoS 4.0 sürümünde önceki sürümler\nkadar çok yeni özellik yoktur.\nDaha çok hata düzeltmelerine ve tüm\nplatformlarda modern bir görünüm sunan\nQt sürücüsüne odaklanır.",
  "uk": "XaoS версії 4.0 не має стільки нових\nфункцій, як попередні випуски.\nВін зосереджений переважно на\nвиправленні помилок і драйвері Qt,\nщо забезпечує сучасний вигляд\nна всіх платформах.",
  "vi": "Phiên bản XaoS 4.0 không có nhiều\ntính năng mới như các bản trước.\nNó chủ yếu tập trung sửa lỗi và\ngiới thiệu trình điều khiển Qt\ncho giao diện hiện đại trên mọi nền tảng.",
  "zh": "XaoS 4.0 没有像以前的版本那样\n加入太多新功能。\n它主要专注于修复缺陷，\n并引入 Qt 驱动，\n在所有平台上提供现代化的外观。",
  "zh-TW": "XaoS 4.0 版的新功能不像\n先前版本那麼多。\n它主要專注於修正錯誤，\n並導入 Qt 驅動程式，\n讓所有平台都能擁有現代化的外觀。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "Nevertheless, some new types of formulas\ncan be created by inserting\nthe current iteration number n\nin the user formula.",
  "de": "Allerdings, einige neue Fraktaltypen können\nmithilfe der Iteration n angegeben werden.",
  "hu": "Ezen kívül néhány új fajta fraktál\njeleníthető meg, mivel a felhasználói képleteknél\naz iterációk száma (n) is megadható.",
  "ar": "ومع ذلك، يمكن إنشاء أنواع جديدة من\nالصيغ بإدراج رقم التكرار الحالي n\nفي صيغة المستخدم.",
  "bn": "তবুও, ব্যবহারকারীর সূত্রে বর্তমান\nপুনরাবৃত্তি সংখ্যা n বসিয়ে কিছু\nনতুন ধরনের সূত্র তৈরি করা যায়।",
  "cs": "Přesto lze vytvářet nové typy\nformulí vložením aktuálního čísla\niterace n do uživatelské formule.",
  "es": "Sin embargo, se pueden crear nuevos\ntipos de fórmulas insertando el número\nde iteración actual n en la fórmula\ndel usuario.",
  "fr": "Néanmoins, de nouveaux types de\nformules peuvent être créés en insérant\nle numéro d'itération courant n\ndans la formule utilisateur.",
  "he": "למרות זאת, ניתן ליצור סוגי\nנוסחאות חדשים על ידי שילוב\nמספר האיטרציה הנוכחי n\nבנוסחת המשתמש.",
  "hi": "फिर भी, उपयोगकर्ता सूत्र में वर्तमान\nपुनरावृत्ति संख्या n डालकर कुछ नए\nप्रकार के सूत्र बनाए जा सकते हैं।",
  "hy": "Այնուամենայնիվ, հնարավոր է ստեղծել\nնոր բանաձևեր՝ օգտատիրոջ բանաձևում\nներմուծելով ընթացիկ իտերացիայի n թիվը։",
  "id": "Namun beberapa jenis rumus baru dapat\ndibuat dengan menyisipkan nomor iterasi\nsaat ini n pada rumus pengguna.",
  "is": "Þó má búa til nýjar tegundir formúla\nmeð því að setja núverandi ítrunarnúmer\nn inn í notendaformúluna.",
  "it": "Tuttavia, si possono creare nuovi tipi\ndi formule inserendo il numero di\niterazione corrente n nella formula\nutente.",
  "ja": "それでも、ユーザー定義式に\n現在の反復回数 n を入れることで、\n新しい種類の公式を\n作れるようになりました。",
  "ko": "그럼에도 사용자 정의 공식에\n현재 반복 횟수 n을 넣어서\n새로운 유형의 공식을\n만들 수 있게 되었습니다.",
  "nl": "Toch zijn er nieuwe formuletypes\nmogelijk door het huidige iteratienummer\nn in de gebruikersformule op te nemen.",
  "pl": "Mimo to można tworzyć nowe typy wzorów,\nwstawiając bieżący numer iteracji n\nwe wzorze użytkownika.",
  "pt": "Mesmo assim, novos tipos de fórmulas\npodem ser criados inserindo o número\nda iteração atual n na fórmula do\nusuário.",
  "ro": "Totuși, se pot crea noi tipuri de\nformule introducând numărul curent al\niterației n în formula utilizatorului.",
  "ru": "Тем не менее, некоторые новые типы\nформул можно создать, подставив\nтекущий номер итерации n\nв пользовательскую формулу.",
  "sk": "Napriek tomu možno vytvárať nové\ntypy vzorcov vložením aktuálneho\nčísla iterácie n do používateľského\nvzorca.",
  "sr": "Ипак, неки нови типови формула могу\nсе направити убацивањем тренутног\nброја итерације n у корисничку формулу.",
  "sv": "Ändå kan vissa nya typer av formler\nskapas genom att infoga det aktuella\niterationsnumret n i användarformeln.",
  "tr": "Yine de kullanıcı formülüne geçerli\niterasyon sayısı n eklenerek bazı yeni\nformül türleri oluşturulabilir.",
  "uk": "Утім, можна створювати нові типи\nформул, вставляючи поточний номер\nітерації n у формулу користувача.",
  "vi": "Tuy nhiên, một số loại công thức mới\ncó thể được tạo bằng cách chèn\nsố lần lặp hiện tại n vào công thức.",
  "zh": "不过，现在可以在用户公式中\n插入当前迭代次数 n，\n从而创建一些新类型的公式。",
  "zh-TW": "不過，現在可以在使用者公式中\n加入目前的迭代次數 n，\n藉此創造出幾種新型態的公式。",
}, { pos: "center", align: "center" });
await overlay.textSleep();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "One example is the formula z=z±1/z.\nIt can be entered by typing z+(1/z)*(-1)^n.",
  "de": "Ein Beispiel ist die Formel z=z±1/z.\nDies kann mit dem Input z+(1/z)*(-1)^n eingetippt werden.",
  "hu": "Például a z=z±1/z formulát a\na z+(1/z)*(-1)^n képlet beírásával lehet előállítani.",
  "ar": "أحد الأمثلة هو الصيغة z=z±1/z.\nيمكن إدخالها بكتابة z+(1/z)*(-1)^n.",
  "bn": "একটি উদাহরণ হলো z=z±1/z সূত্র।\nএটি z+(1/z)*(-1)^n লিখে প্রবেশ করা যায়।",
  "cs": "Jedním příkladem je formule z=z±1/z.\nLze ji zadat zápisem z+(1/z)*(-1)^n.",
  "es": "Un ejemplo es la fórmula z=z±1/z.\nSe introduce escribiendo\nz+(1/z)*(-1)^n.",
  "fr": "Un exemple est la formule z=z±1/z.\nOn peut la saisir en tapant\nz+(1/z)*(-1)^n.",
  "he": "דוגמה אחת היא הנוסחה z=z±1/z.\nניתן להזין אותה כ- z+(1/z)*(-1)^n.",
  "hi": "एक उदाहरण सूत्र z=z±1/z है।\nइसे z+(1/z)*(-1)^n लिखकर\nदर्ज किया जा सकता है।",
  "hy": "Օրինակ է z=z±1/z բանաձևը։\nԱյն մուտքագրվում է որպես\nz+(1/z)*(-1)^n։",
  "id": "Salah satu contohnya adalah z=z±1/z.\nDapat ditulis sebagai z+(1/z)*(-1)^n.",
  "is": "Eitt dæmi er formúlan z=z±1/z.\nHana má slá inn sem z+(1/z)*(-1)^n.",
  "it": "Un esempio è la formula z=z±1/z.\nSi può inserire digitando\nz+(1/z)*(-1)^n.",
  "ja": "一例が z=z±1/z という式です。\nz+(1/z)*(-1)^n と入力すれば使えます。",
  "ko": "한 예로 z=z±1/z 공식이 있습니다.\nz+(1/z)*(-1)^n으로 입력하면 됩니다.",
  "nl": "Een voorbeeld is de formule z=z±1/z.\nDie voer je in als z+(1/z)*(-1)^n.",
  "pl": "Przykładem jest wzór z=z±1/z.\nMożna go wpisać jako z+(1/z)*(-1)^n.",
  "pt": "Um exemplo é a fórmula z=z±1/z.\nEla pode ser inserida digitando\nz+(1/z)*(-1)^n.",
  "ro": "Un exemplu este formula z=z±1/z.\nEa poate fi introdusă tastând\nz+(1/z)*(-1)^n.",
  "ru": "Один из примеров — формула z=z±1/z.\nЕё можно задать, введя\nz+(1/z)*(-1)^n.",
  "sk": "Príkladom je vzorec z=z±1/z.\nZadáva sa zápisom z+(1/z)*(-1)^n.",
  "sr": "Један пример је формула z=z±1/z.\nМоже се унети као z+(1/z)*(-1)^n.",
  "sv": "Ett exempel är formeln z=z±1/z.\nDen kan skrivas in som z+(1/z)*(-1)^n.",
  "tr": "Bir örnek z=z±1/z formülüdür.\nz+(1/z)*(-1)^n yazılarak girilebilir.",
  "uk": "Один із прикладів — формула z=z±1/z.\nЇї можна ввести як z+(1/z)*(-1)^n.",
  "vi": "Một ví dụ là công thức z=z±1/z.\nCó thể nhập là z+(1/z)*(-1)^n.",
  "zh": "一个例子是公式 z=z±1/z。\n可以通过输入 z+(1/z)*(-1)^n 得到。",
  "zh-TW": "其中一個例子是公式 z=z±1/z。\n只要輸入 z+(1/z)*(-1)^n 即可建立。",
}, { pos: "center", align: "center" });
await sleep(5.000);
await xaos.reset();
await xaos.setPalette({ preset: 0, phase: 0.0000 });
await xaos.setView({ x: "0", y: "0", span: 5.000000000000e+00 });
// Note: XaoS usrform requires Plan-09 user formula engine (not yet implemented).
// Note: XaoS usrform requires Plan-09 user formula engine (not yet implemented).
await sleep(2.959);
await xaos.setZoomCenter("-0.036363020650572499106", "0.15609214017496222341");
await xaos.setContinuousZoom(1);
await sleep(0.013);
await xaos.setZoomCenter("-0.50512921832317822469", "-0.068113017154389505613");
await xaos.animateView({ x: "-0.0004599", y: "-6.201E-05", span: 4.995000000000e+00 });
await sleep(0.821);
await xaos.setZoomCenter("-0.50873279026478676851", "-0.075311766498850337922");
await xaos.animateView({ x: "-0.147", y: "-0.01986", span: 3.545000000000e+00 });
await sleep(0.021);
await xaos.setZoomCenter("-0.51229495543543281761", "-0.078869782628757682569");
await sleep(0.019);
await xaos.setZoomCenter("-0.51582533374935828356", "-0.078869782628757682677");
await sleep(0.019);
await xaos.setZoomCenter("-0.51931937416402432521", "-0.085849724073570153528");
await sleep(0.040);
await xaos.setZoomCenter("-0.52275499687137783771", "-0.08928134513083368928");
await sleep(0.021);
await xaos.setZoomCenter("-0.52955670667644959152", "-0.092678238879166689886");
await sleep(0.184);
await xaos.setZoomCenter("-0.53266740396611493482", "-0.095785312976430132771");
await sleep(0.021);
await xaos.setZoomCenter("-0.54497844739176919322", "-0.10500784105684267346");
await sleep(0.021);
await xaos.setZoomCenter("-0.55717157424261605156", "-0.11414203471386741566");
await sleep(0.021);
await xaos.setZoomCenter("-0.56018856085622740311", "-0.11414203471386741577");
await sleep(0.161);
await xaos.setZoomCenter("-0.56297340320923414201", "-0.11692363341481986196");
await xaos.animateView({ x: "-0.2357", y: "-0.03798", span: 2.745000000000e+00 });
await sleep(0.890);
await xaos.setZoomCenter("-0.56478321853498043349", "-0.11873134075366595873");
await xaos.animateView({ x: "-0.3506", y: "-0.0657", span: 1.782000000000e+00 });
await sleep(0.022);
await xaos.setZoomCenter("-0.56657423414548585647", "-0.11873134075366595873");
await sleep(0.023);
await xaos.setZoomCenter("-0.56657423414548585636", "-0.12050130565689074982");
await sleep(0.140);
await xaos.setZoomCenter("-0.5682299273660215901", "-0.12215507040463150808");
await sleep(0.031);
await xaos.setZoomCenter("-0.56985741115567818183", "-0.12378065857849787483");
await sleep(0.022);
await xaos.setZoomCenter("-0.57308048970134121134", "-0.13021930749232548579");
await sleep(0.022);
await xaos.setZoomCenter("-0.57786459435628814208", "-0.13659068396853338132");
await sleep(0.023);
await xaos.setZoomCenter("-0.58101786593889167447", "-0.14288988157190955091");
await sleep(0.030);
await xaos.setZoomCenter("-0.58101786593889167447", "-0.14444702450552960953");
await sleep(0.025);
await xaos.setZoomCenter("-0.58255427340625130512", "-0.14751626037141407632");
await sleep(0.067);
await xaos.setZoomCenter("-0.58255427340625130512", "-0.14900169639343308043");
await sleep(0.080);
await xaos.setZoomCenter("-0.58541404320674251876", "-0.15471457414644544111");
await sleep(0.024);
await xaos.setZoomCenter("-0.58541404320674251876", "-0.1589481336695267947");
await xaos.animateView({ x: "-0.3999", y: "-0.08105", span: 1.391000000000e+00 });
await sleep(0.022);
await xaos.setZoomCenter("-0.58681066290874322772", "-0.16452810561244900109");
await sleep(0.021);
await xaos.setZoomCenter("-0.58819252256144351199", "-0.17004910612538598404");
await sleep(0.022);
await xaos.setZoomCenter("-0.58956016681786535354", "-0.17414725999350786479");
await sleep(0.023);
await xaos.setZoomCenter("-0.58956016681786535343", "-0.17549878236003682135");
await sleep(0.031);
await xaos.setZoomCenter("-0.58956016681786535354", "-0.17683529706207917086");
await sleep(0.390);
await xaos.setZoomCenter("-0.59066218986229886677", "-0.17793603652243184928");
await xaos.animateView({ x: "-0.4414", y: "-0.1017", span: 1.086000000000e+00 });
await sleep(0.052);
await xaos.setZoomCenter("-0.59173859870203701004", "-0.18008634670216366717");
await sleep(0.023);
await xaos.setZoomCenter("-0.59280309153090764244", "-0.18221285261856702998");
await sleep(0.187);
await xaos.setZoomCenter("-0.59280309153090764255", "-0.18318395921974198889");
await sleep(0.067);
await xaos.setZoomCenter("-0.59280309153090764249", "-0.18412381425992940966");
await sleep(0.462);
await xaos.setZoomCenter("-0.59355473229115545791", "-0.18487457954473301012");
await xaos.animateView({ x: "-0.48971", y: "-0.12779", span: 7.395000000000e-01 });
await sleep(0.028);
await xaos.setZoomCenter("-0.59355473229115545791", "-0.18561382053076396945");
await sleep(0.094);
await xaos.setZoomCenter("-0.59426298789253012838", "-0.18561382053076396951");
await sleep(0.022);
await xaos.setZoomCenter("-0.59426298789253012838", "-0.18631406491707011927");
await sleep(0.796);
await xaos.setZoomCenter("-0.59426298789253012849", "-0.18583916946755901947");
await xaos.animateView({ x: "-0.52799", y: "-0.14919", span: 4.685800000000e-01 });
await sleep(1.027);
await xaos.setZoomCenter("-0.59310835316512109072", "-0.18439755713788445087");
await xaos.animateView({ x: "-0.55402", y: "-0.16359", span: 2.844800000000e-01 });
await sleep(0.021);
await xaos.setZoomCenter("-0.59253696836623033777", "-0.18382683786085877309");
await sleep(0.022);
await xaos.setZoomCenter("-0.59225425792277785933", "-0.18354445670509817587");
await sleep(0.596);
await xaos.setZoomCenter("-0.59204228560604256455", "-0.18333273128364580027");
await xaos.animateView({ x: "-0.56424", y: "-0.16892", span: 2.085200000000e-01 });
await sleep(0.026);
await xaos.setZoomCenter("-0.59183301551023826932", "-0.18291467858776595343");
await sleep(0.025);
await xaos.setZoomCenter("-0.59162625030932757968", "-0.18270815421713708062");
await sleep(0.061);
await xaos.setZoomCenter("-0.59162625030932757962", "-0.18250772266133817625");
await sleep(0.137);
await xaos.setZoomCenter("-0.59143855202990357835", "-0.18232024300395178635");
await sleep(0.074);
await xaos.setZoomCenter("-0.59143855202990357835", "-0.1821394285627748941");
await sleep(0.078);
await xaos.setZoomCenter("-0.59143855202990357835", "-0.18196510836741492566");
await sleep(0.081);
await xaos.setZoomCenter("-0.59143855202990357829", "-0.1816300188384070749");
await sleep(0.025);
await xaos.setZoomCenter("-0.59143855202990357829", "-0.18146462279068043777");
await xaos.animateView({ x: "-0.5702", y: "-0.17185", span: 1.629400000000e-01 });
await sleep(0.142);
await xaos.setZoomCenter("-0.59143855202990357829", "-0.18131026414511915025");
await sleep(0.155);
await xaos.setZoomCenter("-0.59158191766214193383", "-0.18102386685159560464");
await sleep(0.022);
await xaos.setZoomCenter("-0.59172367506914840885", "-0.18074068226216714589");
await sleep(0.155);
await xaos.setZoomCenter("-0.59185507113099643115", "-0.18060943924420883579");
await sleep(0.022);
await xaos.setZoomCenter("-0.59198514892983448039", "-0.18047951295381038032");
await sleep(0.133);
await xaos.setZoomCenter("-0.59210711169458306113", "-0.18035769224549526229");
await xaos.animateView({ x: "-0.57586", y: "-0.17424", span: 1.200200000000e-01 });
await sleep(0.654);
await xaos.setZoomCenter("-0.59210711169458306096", "-0.18018028996693816009");
await xaos.animateView({ x: "-0.580281", y: "-0.175905", span: 8.736060000000e-02 });
await sleep(0.023);
await xaos.setZoomCenter("-0.59210711169458306102", "-0.18009257421491699093");
await sleep(0.162);
await xaos.setZoomCenter("-0.59218826550800253417", "-0.18009257421491699093");
await sleep(0.776);
await xaos.setZoomCenter("-0.5922440576729067014", "-0.18014830139575837659");
await xaos.animateView({ x: "-0.584721", y: "-0.177469", span: 5.475130000000e-02 });
await sleep(0.162);
await xaos.setZoomCenter("-0.59229549895228835929", "-0.1801483013957583766");
await sleep(0.184);
await xaos.setZoomCenter("-0.59234252619498319769", "-0.18019527386335536778");
await sleep(0.229);
await xaos.setZoomCenter("-0.59242670405558557118", "-0.18023731377047034543");
await xaos.animateView({ x: "-0.58657", y: "-0.178127", span: 4.140610000000e-02 });
await sleep(0.025);
await xaos.setZoomCenter("-0.59250987481951542858", "-0.18027885071575824156");
await sleep(0.380);
await xaos.setZoomCenter("-0.59254445745275343094", "-0.18027885071575824157");
await sleep(0.025);
await xaos.setZoomCenter("-0.59257861807600554154", "-0.18027885071575824158");
await sleep(0.050);
await xaos.setZoomCenter("-0.59261196466015469725", "-0.18027885071575824158");
await sleep(0.058);
await xaos.setZoomCenter("-0.59264434473333203225", "-0.18027885071575824158");
await xaos.animateView({ x: "-0.587939", y: "-0.178621", span: 3.189880000000e-02 });
await sleep(0.022);
await xaos.setZoomCenter("-0.59270845194954293114", "-0.18027885071575824158");
await sleep(1.277);
await xaos.setZoomCenter("-0.59272567512364268325", "-0.18027885071575824158");
await xaos.animateView({ x: "-0.590172", y: "-0.179397", span: 1.696480000000e-02 });
await sleep(0.027);
await xaos.setZoomCenter("-0.59274270914901411138", "-0.18029586490070626859");
await sleep(0.025);
await xaos.setZoomCenter("-0.59282677755606692533", "-0.18034624719360628247");
await sleep(0.023);
await xaos.setZoomCenter("-0.59286001526216055635", "-0.18036284668980269421");
await sleep(0.024);
await xaos.setZoomCenter("-0.59286001526216055635", "-0.1803792622116904229");
await sleep(0.608);
await xaos.setZoomCenter("-0.59288446925303490054", "-0.18040368771971809925");
await xaos.animateView({ x: "-0.590952", y: "-0.179681", span: 1.203210000000e-02 });
await sleep(0.024);
await xaos.setZoomCenter("-0.59289655974823227938", "-0.18041576413248113773");
await sleep(0.025);
await xaos.setZoomCenter("-0.59290850631349631362", "-0.18041576413248113772");
await sleep(0.201);
await xaos.setZoomCenter("-0.5929193452119782328", "-0.18042659040632910272");
await sleep(0.031);
await xaos.setZoomCenter("-0.59294071490797066383", "-0.18042659040632910273");
await sleep(0.090);
await xaos.setZoomCenter("-0.59295093989112147327", "-0.18042659040632910273");
await sleep(0.225);
await xaos.setZoomCenter("-0.59296009598260487005", "-0.18042659040632910273");
await xaos.animateView({ x: "-0.591449", y: "-0.1798674", span: 9.010607000000e-03 });
await sleep(0.023);
await xaos.setZoomCenter("-0.59296915189823464333", "-0.18042659040632910273");
await sleep(0.024);
await xaos.setZoomCenter("-0.59299600485217752896", "-0.18042659040632910272");
await sleep(0.024);
await xaos.setZoomCenter("-0.5930048532393547016", "-0.18042659040632910272");
await sleep(0.025);
await xaos.setZoomCenter("-0.59300485323935470171", "-0.18043532101845908656");
await sleep(0.265);
await xaos.setZoomCenter("-0.59301253444799871306", "-0.18043532101845908652");
await sleep(0.037);
await xaos.setZoomCenter("-0.59302008154699579779", "-0.18043532101845908654");
await sleep(0.025);
await xaos.setZoomCenter("-0.59302753709610407109", "-0.18044276788369800005");
await sleep(0.214);
await xaos.setZoomCenter("-0.59303425638925117878", "-0.18044276788369800006");
await xaos.animateView({ x: "-0.5918655", y: "-0.1800192", span: 6.610655000000e-03 });
await sleep(0.242);
await xaos.setZoomCenter("-0.59304620293006350023", "-0.18044276788369800007");
await sleep(0.024);
await xaos.setZoomCenter("-0.59306391132683181376", "-0.18044276788369800007");
await sleep(0.025);
await xaos.setZoomCenter("-0.59307557318456635578", "-0.18044276788369800007");
await sleep(0.110);
await xaos.setZoomCenter("-0.59309217852743374315", "-0.18044276788369800005");
await sleep(0.036);
await xaos.setZoomCenter("-0.59311942864144677609", "-0.18044276788369800003");
await sleep(0.037);
await xaos.setZoomCenter("-0.59312477972575926186", "-0.18044276788369800003");
await sleep(0.097);
await xaos.setZoomCenter("-0.59315030523451968202", "-0.18043766872812587397");
await xaos.animateView({ x: "-0.5921585", y: "-0.1801218", span: 5.009071000000e-03 });
await sleep(0.035);
await xaos.setZoomCenter("-0.59319043872285215753", "-0.18043265788528185384");
await sleep(0.029);
await xaos.setZoomCenter("-0.59321019389908799887", "-0.18043265788528185384");
await sleep(0.029);
await xaos.setZoomCenter("-0.59324427035890105875", "-0.18042779548968588638");
await sleep(0.026);
await xaos.setZoomCenter("-0.59324907463893468814", "-0.18042779548968588638");
await sleep(0.621);
await xaos.setZoomCenter("-0.59324907463893468824", "-0.18042069997222459716");
await xaos.animateView({ x: "-0.5924862", y: "-0.1802143", span: 3.495924000000e-03 });
await sleep(0.024);
await xaos.setZoomCenter("-0.59325258643829720863", "-0.18040666913628266949");
await sleep(0.022);
await xaos.setZoomCenter("-0.59325605975129825612", "-0.18039973060138048106");
await sleep(0.023);
await xaos.setZoomCenter("-0.59325605975129825617", "-0.180396298602239389");
await sleep(0.047);
await xaos.setZoomCenter("-0.59325941903354208694", "-0.18039629860223938901");
await sleep(0.297);
await xaos.setZoomCenter("-0.59325651118441031037", "-0.18039048967782484697");
await sleep(0.025);
await xaos.setZoomCenter("-0.59325076722787765065", "-0.18038475241157983921");
await sleep(0.081);
await xaos.setZoomCenter("-0.59324800659926923919", "-0.18038199499842046282");
await xaos.animateView({ x: "-0.5926579", y: "-0.1802545", span: 2.716822000000e-03 });
await sleep(0.206);
await xaos.setZoomCenter("-0.5932480065992692393", "-0.18037949615888914749");
await sleep(0.156);
await xaos.setZoomCenter("-0.59324568725575547079", "-0.18037486287478385871");
await sleep(0.161);
await xaos.setZoomCenter("-0.59324354527403203139", "-0.1803748628747838587");
await xaos.animateView({ x: "-0.5927901", y: "-0.1802824", span: 2.107440000000e-03 });
await sleep(0.083);
await xaos.setZoomCenter("-0.5932414878261930851", "-0.18037486287478385872");
await sleep(0.100);
await xaos.setZoomCenter("-0.59324148782619308504", "-0.18037290431460929726");
await sleep(0.042);
await xaos.setZoomCenter("-0.59323956645119527717", "-0.18037290431460929724");
await sleep(0.080);
await xaos.setZoomCenter("-0.59323771590977550486", "-0.18037290431460929724");
await sleep(0.220);
await xaos.setZoomCenter("-0.59323605653483288652", "-0.18037290431460929727");
await xaos.animateView({ x: "-0.5928914", y: "-0.1803029", span: 1.632529000000e-03 });
await sleep(0.073);
await xaos.setZoomCenter("-0.59323445494390275834", "-0.18037290431460929729");
await sleep(0.048);
await xaos.setZoomCenter("-0.59323289038399504031", "-0.18037290431460929727");
await sleep(0.071);
await xaos.setZoomCenter("-0.59323137893598232388", "-0.18037290431460929727");
await sleep(0.131);
await xaos.setZoomCenter("-0.59322851838972369567", "-0.18037290431460929727");
await sleep(0.520);
await xaos.setZoomCenter("-0.5932296193663844098", "-0.18037290431460929731");
await xaos.animateView({ x: "-0.5930052", y: "-0.1803264", span: 1.083810000000e-03 });
await sleep(0.038);
await xaos.setZoomCenter("-0.5932296193663844098", "-0.18037398472118648267");
await sleep(0.988);
await xaos.setZoomCenter("-0.59322894999080253456", "-0.18037398472118648267");
await xaos.animateView({ x: "-0.59309323", y: "-0.18034508", span: 6.585143300000e-04 });
await sleep(0.025);
await xaos.setZoomCenter("-0.5932289499908025345", "-0.18037332408512803594");
await sleep(0.834);
await xaos.setZoomCenter("-0.59322850753911971004", "-0.1803733240851280359");
await xaos.animateView({ x: "-0.5931395", y: "-0.18035471", span: 4.339919700000e-04 });
await sleep(0.249);
await xaos.setZoomCenter("-0.59322850753911971004", "-0.18037371490936201281");
await sleep(0.166);
await xaos.setZoomCenter("-0.59322778557520280306", "-0.18037371490936201281");
await sleep(0.303);
await xaos.setZoomCenter("-0.59322747375989079416", "-0.18037371490936201281");
await xaos.animateView({ x: "-0.59316562", y: "-0.18036028", span: 3.061075900000e-04 });
await sleep(0.085);
await xaos.setZoomCenter("-0.59322717517800038772", "-0.18037371490936201281");
await sleep(0.062);
await xaos.setZoomCenter("-0.59322688471508342448", "-0.18037371490936201283");
await sleep(0.100);
await xaos.setZoomCenter("-0.59322660811175773266", "-0.18037371490936201283");
await sleep(0.066);
await xaos.setZoomCenter("-0.59322607273095652957", "-0.18037371490936201283");
await sleep(0.147);
await xaos.setZoomCenter("-0.59322582230721429948", "-0.18037371490936201284");
await sleep(0.075);
await xaos.setZoomCenter("-0.59322485113500065629", "-0.18037395741962161104");
await xaos.animateView({ x: "-0.59317953", y: "-0.18036336", span: 2.360958900000e-04 });
await sleep(0.143);
await xaos.setZoomCenter("-0.59322326565112187439", "-0.18037463612127125061");
await sleep(0.250);
await xaos.setZoomCenter("-0.59322306509609986833", "-0.18037463612127125063");
await sleep(0.107);
await xaos.setZoomCenter("-0.59322211309061880039", "-0.1803750164799233774");
await xaos.animateView({ x: "-0.593189", y: "-0.18036577", span: 1.851700600000e-04 });
await sleep(0.220);
await xaos.setZoomCenter("-0.5932219420874772716", "-0.1803750164799233774");
await sleep(0.076);
await xaos.setZoomCenter("-0.59322177719182688334", "-0.18037534588709891653");
await sleep(0.073);
await xaos.setZoomCenter("-0.59322129981312036274", "-0.18037566376888457342");
await sleep(1.938);
await xaos.setZoomCenter("-0.59322123810161719436", "-0.18037560212926003191");
await xaos.animateView({ x: "-0.593210816", y: "-0.180372406", span: 6.033118600000e-05 });
await sleep(0.215);
await xaos.setZoomCenter("-0.59322118270492186142", "-0.18037560212926003195");
await sleep(0.257);
await xaos.setZoomCenter("-0.59322113385931910169", "-0.18037555334055030956");
await sleep(0.042);
await xaos.setZoomCenter("-0.59322108606495035937", "-0.18037555334055030954");
await xaos.animateView({ x: "-0.593213108", y: "-0.180373111", span: 4.700478990000e-05 });
await sleep(0.028);
await xaos.setZoomCenter("-0.59322108606495035932", "-0.18037550625635723665");
await sleep(0.028);
await xaos.setZoomCenter("-0.59322103951296343205", "-0.18037550625635723667");
await sleep(0.100);
await xaos.setZoomCenter("-0.59322095078465793657", "-0.1803754619438777461");
await sleep(0.125);
await xaos.setZoomCenter("-0.59322090907919463687", "-0.18037542028699098843");
await sleep(0.215);
await xaos.setZoomCenter("-0.59322087149160300935", "-0.18037538274317960165");
await sleep(0.026);
await xaos.setZoomCenter("-0.5932207973439163193", "-0.18037534571251810783");
await xaos.animateView({ x: "-0.593214869", y: "-0.180373635", span: 3.645010620000e-05 });
await sleep(0.027);
await xaos.setZoomCenter("-0.59322076076420087191", "-0.18037527263829984229");
await sleep(0.027);
await xaos.setZoomCenter("-0.59322072464848713967", "-0.18037527263829984229");
await sleep(0.025);
await xaos.setZoomCenter("-0.59322068899088941263", "-0.18037523702223439083");
await sleep(0.105);
await xaos.setZoomCenter("-0.59322062113585805716", "-0.18037520313423587131");
await sleep(0.029);
await xaos.setZoomCenter("-0.593220587698441804", "-0.18037516973576593188");
await sleep(0.037);
await xaos.setZoomCenter("-0.59322055483508601413", "-0.18037510408560970289");
await sleep(0.117);
await xaos.setZoomCenter("-0.59322049283429914194", "-0.18037507312132405215");
await sleep(0.100);
await xaos.setZoomCenter("-0.59322043372084331148", "-0.18037504359902240927");
await sleep(0.049);
await xaos.setZoomCenter("-0.59322040483405208742", "-0.18037504359902240929");
await xaos.animateView({ x: "-0.593216136", y: "-0.18037397", span: 2.836099960000e-05 });
await sleep(1.538);
await xaos.setZoomCenter("-0.59322039103377262347", "-0.18037504359902240926");
await xaos.animateView({ x: "-0.593218383", y: "-0.180374535", span: 1.343114700000e-05 });
await sleep(0.107);
await xaos.setZoomCenter("-0.59322039103377262347", "-0.18037503051074073368");
await sleep(0.289);
await xaos.setZoomCenter("-0.59322037964454753928", "-0.18037503051074073367");
await sleep(0.400);
await xaos.setZoomCenter("-0.59322037025619890036", "-0.18037503051074073367");
await xaos.animateView({ x: "-0.5932190243", y: "-0.1803746944", span: 9.124942994000e-06 });
await sleep(1.832);
await xaos.setZoomCenter("-0.59322036640813737197", "-0.18037503051074073372");
await xaos.animateView({ x: "-0.5932198176", y: "-0.1803748925", span: 3.746519631000e-06 });
await sleep(0.208);
await xaos.setZoomCenter("-0.59322036292882890883", "-0.18037503051074073373");
await sleep(0.312);
await xaos.setZoomCenter("-0.59322035096889859525", "-0.18037502752424074496");
await xaos.animateView({ x: "-0.5932199395", y: "-0.1803749233", span: 2.909546496000e-06 });
await sleep(0.069);
await xaos.setZoomCenter("-0.59322034518891641862", "-0.18037502463761578095");
await sleep(0.104);
await xaos.setZoomCenter("-0.59322033694764833621", "-0.18037502463761578095");
await sleep(0.071);
await xaos.setZoomCenter("-0.59322033429136050551", "-0.18037502198442186804");
await sleep(0.350);
await xaos.setZoomCenter("-0.59322032757246611522", "-0.18037502198442186806");
await xaos.animateView({ x: "-0.593220039", y: "-0.1803749483", span: 2.180311097000e-06 });
await sleep(0.271);
await xaos.setZoomCenter("-0.59322031972181268775", "-0.18037502198442186806");
await sleep(0.065);
await xaos.setZoomCenter("-0.59322031401833167659", "-0.18037502198442186807");
await sleep(0.189);
await xaos.setZoomCenter("-0.59322030187365199671", "-0.18037502545028876349");
await xaos.animateView({ x: "-0.5932201022", y: "-0.1803749649", span: 1.689424577000e-06 });
await sleep(0.065);
await xaos.setZoomCenter("-0.59322030019420056256", "-0.18037502545028876349");
await sleep(0.208);
await xaos.setZoomCenter("-0.59322029107518060051", "-0.1803750284864216171");
await sleep(0.140);
await xaos.setZoomCenter("-0.59322028539404452271", "-0.18037503132368109732");
await sleep(2.355);
await xaos.setZoomCenter("-0.59322028494161792956", "-0.18037503132368109732");
await xaos.animateView({ x: "-0.59322023827", y: "-0.18037501378", span: 4.400226023500e-07 });
await sleep(0.336);
await xaos.setZoomCenter("-0.5932202841730905008", "-0.18037503209131338195");
await sleep(0.332);
await xaos.setZoomCenter("-0.59322028417309050075", "-0.18037503241806800212");
await xaos.animateView({ x: "-0.59322025108", y: "-0.18037501878", span: 3.179917716400e-07 });
await sleep(0.112);
await xaos.setZoomCenter("-0.5932202841730905008", "-0.18037503272729023588");
await sleep(0.147);
await xaos.setZoomCenter("-0.59322028359676928159", "-0.18037503359076515741");
await sleep(0.075);
await xaos.setZoomCenter("-0.59322028220629098111", "-0.18037503553516738984");
await sleep(0.433);
await xaos.setZoomCenter("-0.59322028220629098116", "-0.1803750359851630415");
await xaos.animateView({ x: "-0.59322026096", y: "-0.18037502372", span: 2.190193066100e-07 });
await sleep(0.111);
await xaos.setZoomCenter("-0.59322028220629098116", "-0.18037503619837189587");
await sleep(0.073);
await xaos.setZoomCenter("-0.5932202820004111703", "-0.18037503619837189588");
await sleep(0.175);
await xaos.setZoomCenter("-0.59322028181145996237", "-0.18037503657583414897");
await sleep(0.207);
await xaos.setZoomCenter("-0.59322028146965422225", "-0.18037503708794558057");
await xaos.animateView({ x: "-0.59322026601", y: "-0.18037502677", span: 1.663328206800e-07 });
await sleep(0.069);
await xaos.setZoomCenter("-0.59322028146965422225", "-0.18037503725301565603");
await sleep(0.394);
await xaos.setZoomCenter("-0.59322028146965422225", "-0.1803750373880165622");
await sleep(0.031);
await xaos.setZoomCenter("-0.59322028133641899715", "-0.1803750376541766405");
await sleep(0.025);
await xaos.setZoomCenter("-0.59322028120504001041", "-0.18037503778540260325");
await xaos.animateView({ x: "-0.59322026945", y: "-0.18037502911", span: 1.292519480100e-07 });
await sleep(0.159);
await xaos.setZoomCenter("-0.59322028108332820246", "-0.18037503802854269078");
await sleep(0.028);
await xaos.setZoomCenter("-0.59322028072301981902", "-0.1803750383884314042");
await sleep(0.035);
await xaos.setZoomCenter("-0.59322028072301981902", "-0.18037503850655826462");
await sleep(0.343);
await xaos.setZoomCenter("-0.59322028052255164197", "-0.1803750386066756052");
await xaos.animateView({ x: "-0.593220272186", y: "-0.180375031321", span: 9.823118120960e-08, spanY: 9.823118120980e-08 });
await sleep(0.047);
await xaos.setZoomCenter("-0.59322028042435392622", "-0.18037503880284228448");
await sleep(0.049);
await xaos.setZoomCenter("-0.59322028032854428871", "-0.18037503889854032754");
await sleep(0.129);
await xaos.setZoomCenter("-0.5932202802381018325", "-0.18037503889854032751");
await sleep(2.895);
await xaos.setZoomCenter("-0.59322028014932628656", "-0.18037503903154854401");
await xaos.animateView({ x: "-0.593220278472", y: "-0.180375037236", span: 2.156671510980e-08, spanY: 2.156671511010e-08 });
await sleep(1.135);
await xaos.setZoomCenter("-0.59322028016210499618", "-0.18037503903154854401");
await xaos.animateView({ x: "-0.593220279183", y: "-0.180375037997", span: 1.242415323030e-08, spanY: 1.242415323020e-08 });
await sleep(4.589);
await xaos.setZoomCenter("-0.59322028015935512337", "-0.18037503903017520899");
await xaos.animateView({ x: "-0.5932202800567", y: "-0.1803750389202", span: 1.336859757986e-09, spanY: 1.336859758121e-09 });
await sleep(0.112);
await xaos.setZoomCenter("-0.59322028015153111658", "-0.18037503902496527985");
await sleep(0.077);
await xaos.setZoomCenter("-0.59322028014776621006", "-0.18037503902120475852");
await sleep(4.401);
await xaos.setZoomCenter("-0.59322028014791235851", "-0.18037503902120475859");
await xaos.setContinuousZoom(0);
await xaos.animateView({ x: "-0.59322028013804", y: "-0.1803750390104", span: 1.437660499546e-10, spanY: 1.437660496157e-10 });
await sleep(0.019);
await xaos.setZoomCenter("-0.59322028014834610735", "-0.18037503902163800225");
await sleep(0.017);
await xaos.setZoomCenter("-0.59322028014963745568", "-0.18037503902321447852");
await sleep(0.018);
await xaos.setZoomCenter("-0.59322028015376611012", "-0.18037503902705392096");
await sleep(0.018);
await xaos.setZoomCenter("-0.59322028015771575266", "-0.18037503902874465331");
await sleep(0.017);
await xaos.setZoomCenter("-0.59322028016555906319", "-0.18037503903322132476");
await sleep(0.016);
await xaos.setZoomCenter("-0.59322028017891173296", "-0.18037503904072345322");
await sleep(0.016);
await xaos.setZoomCenter("-0.59322028019852510487", "-0.18037503905120852409");
await sleep(0.016);
await xaos.setZoomCenter("-0.59322028021197361882", "-0.18037503905888443828");
await sleep(0.016);
await xaos.setZoomCenter("-0.59322028022342831126", "-0.18037503906651200529");
await sleep(0.016);
await xaos.setZoomCenter("-0.59322028023210255396", "-0.18037503907273935542");
await sleep(0.017);
await xaos.setZoomCenter("-0.59322028023776164689", "-0.1803750390765076897");
await sleep(0.017);
await xaos.setZoomCenter("-0.59322028024124553964", "-0.18037503907838144695");
await sleep(0.305);
await xaos.animateView({ x: "-0.59322028014803", y: "-0.18037503901721", span: 1.238445831889e-10, spanY: 1.238445829720e-10 });
await sleep(0.574);
await xaos.animateView({ x: "-0.59322028014879", y: "-0.1803750390177", span: 1.228424999526e-10, spanY: 1.228424998848e-10 });
await sleep(0.512);
await xaos.animateView({ x: "-0.59322028014879", y: "-0.1803750390177", span: 1.228424999526e-10, spanY: 1.228424998848e-10 });
await sleep(0.545);
await xaos.animateView({ x: "-0.59322028014879", y: "-0.1803750390177", span: 1.228424999526e-10, spanY: 1.228424998848e-10 });
await sleep(0.514);
await xaos.animateView({ x: "-0.59322028014879", y: "-0.1803750390177", span: 1.228424999526e-10, spanY: 1.228424998848e-10 });
overlay.display();
