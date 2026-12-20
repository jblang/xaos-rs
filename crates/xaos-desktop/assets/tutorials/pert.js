// Converted from XaoS tutorial/pert.xaf
// SPDX-License-Identifier: GPL-2.0-or-later

await xaos.reset();
overlay.clearScreen();
overlay.setSubtitle({
  "en": "Perturbation",
  "ar": "الاضطراب (Perturbation)",
  "bn": "পারটারবেশন (Perturbation)",
  "cs": "Perturbation",
  "de": "Perturbation",
  "es": "Perturbación",
  "fr": "Perturbation",
  "he": "הפרעה (Perturbation)",
  "hi": "विक्षोभ (Perturbation)",
  "hu": "Perturbáció",
  "hy": "Խոտորում (Perturbation)",
  "id": "Perturbasi",
  "is": "Truflun (Perturbation)",
  "it": "Perturbazioni",
  "ja": "摂動（Perturbation）",
  "ko": "섭동 (Perturbation)",
  "nl": "Perturbatie",
  "pl": "Perturbacja",
  "pt": "Distorção",
  "ro": "Perturbarea",
  "ru": "Возмущение",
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
  "ar": "تماماً كما تستخدم صيغة Julia\nبذوراً مختلفة لتوليد مجموعات Julia\nمتعددة من صيغة واحدة،",
  "bn": "যেভাবে Julia সূত্র একটি সূত্র থেকে\nভিন্ন বীজ দিয়ে নানা Julia তৈরি করে,",
  "cs": "Podobně jako u Juliovy\nmnožiny můžete měnit parametr\npro generování",
  "de": "Der Anfangswert bei Darstellung einer\nJuliamenge erlaubt es, mit derselben\nBerechnungsformel verschiedene\nJuliamengen zu erzeugen.",
  "es": "Como las fórmulas de los Julia\nutilizan diferentes semillas para generar\nvarios Julias a partir de una fórmula,",
  "fr": "Comme pour la formule générant\nl'ensemble de Julia, qui utilise \ndifférentes valeurs initiales pour \nproduire différents ensembles à \npartir d'une même formule,",
  "he": "כפי שנוסחת ז'וליה משתמשת\nבזרעים שונים ליצירת קבוצות\nז'וליה שונות מנוסחה אחת,",
  "hi": "जैसे जूलिया सूत्र एक ही सूत्र से\nविभिन्न जूलिया बनाने के लिए अलग-अलग\nसीड का उपयोग करता है,",
  "hu": "A Julia-halmazoknál más és más\nmag-pontokkal más és más fraktálok\nhozhatók létre ugyanazon képlettel.",
  "hy": "Ինչպես Julia բանաձևն է տարբեր\nսերմերով ստեղծում տարբեր Julia-ներ\nմեկ բանաձևից,",
  "id": "Seperti rumus Julia memakai benih\nberbeda untuk menghasilkan beragam Julia\ndari satu rumus,",
  "is": "Rétt eins og Julia-formúlan notar\nólík fræ til að skapa ólík Julia-mengi\núr einni formúlu,",
  "it": "Nello stesso modo in cui semi differenti\nproducono vari insiemi di Julia\npartendo da un unica formula,",
  "ja": "ジュリアの式でシードを変えて\nさまざまなジュリア集合を作るように、",
  "ko": "줄리아 공식이 하나의 공식에서\n서로 다른 시드로 여러 줄리아 집합을\n생성하듯이,",
  "nl": "Net zoals de Julia-formule verschillende\nzaadpunten gebruikt om diverse Julia's\nuit één formule te maken,",
  "pl": "Tak jak wzór Julii używa różnych\nziaren do generowania wielu zbiorów\nz jednego wzoru,",
  "pt": "Assim como as fórmulas Julia utilizam\ndiferentes sementes para gerar\nvários Julias a partir de uma fórmula,",
  "ro": "Asa cum formula Julia foloseste\ndiferite seminte (valori initiale)\npentru a genera diferite multimi\nJulia dintr-o singura formula,",
  "ru": "Так же, как формула Жюлиа использует\nразные зёрна для создания различных\nЖюлиа из одной формулы,",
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
  "ar": "يمكنك تغيير قيمة الاضطراب\nلمجموعات Mandelbrot.",
  "bn": "আপনি Mandelbrot সেটের জন্যও\nপারটারবেশন মান বদলাতে পারেন।",
  "cs": "Je možné v Mandelbrotově\nmnožině měnit parametr jménem\n\"perturbation\"",
  "de": "Sie können für die Mandelbrotmenge durch\nAngabe eines Perturbationswertes einen\nähnlichen Effekt erreichen.",
  "es": "puedes cambiar el valor de perturbación\npara los conjuntos Mandelbrot.",
  "fr": "vous pouvez changer la valeur de\nperturbation pour les ensembles de\nMandelbrot.",
  "he": "ניתן לשנות את ערך ההפרעה\nעבור קבוצות מנדלברוט.",
  "hi": "उसी तरह आप मैंडलब्रॉट सेट के लिए\nविक्षोभ का मान बदल सकते हैं।",
  "hu": "Ehhez hasonlóan a Mandelbrot-halmaz\nis parametrizálható perturbáció\nhozzáadásával.",
  "hy": "Mandelbrot բազմությունների համար էլ\nկարող եք փոխել խոտորման արժեքը։",
  "id": "Anda dapat mengubah nilai perturbasi\nuntuk himpunan Mandelbrot.",
  "is": "geturðu breytt truflunargildinu fyrir\nMandelbrot-mengin.",
  "it": "l'insieme di Mandelbrot\npuò essere modificato attraverso\nil valore di perturbazione.",
  "ja": "マンデルブロ集合でも摂動の値を\n変更できます。",
  "ko": "만델브로트 집합에서도 섭동 값을\n바꿀 수 있습니다.",
  "nl": "kun je de perturbatiewaarde voor de\nMandelbrot-verzamelingen aanpassen.",
  "pl": "możesz zmieniać wartość perturbacji\ndla zbiorów Mandelbrota.",
  "pt": "você pode alterar o valor da distorção\npara os conjuntos Mandelbrot.",
  "ro": "la fel poti schimba valoarea de\nperturbare pentru multimile Mandelbrot.",
  "ru": "Вы можете изменить значение\nвозмущения для множеств Мандельброта.",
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
  "ar": "إنه يغيّر موضع بداية المدار\nمن القيمة الافتراضية 0.",
  "bn": "এটি কক্ষপথের শুরুর অবস্থান\nডিফল্ট 0 থেকে পরিবর্তন করে।",
  "cs": "Ovlivní se tím startovní\npozice orbitu, která je obvykle [0,0]",
  "de": "Dieser Wert verändert den Ausgangspunkt\nfür die Iteration (normal [0,0]).",
  "es": "Esto cambia la posición de inicio\nde la órbita desde el valor por defecto, 0.",
  "fr": "Cela change la position initiale \nde l'orbite, en une valeur autre que \n0 par défaut.",
  "he": "הוא משנה את נקודת ההתחלה של\nהמסלול מערך ברירת המחדל 0.",
  "hi": "यह कक्षा की प्रारंभिक स्थिति को\nडिफ़ॉल्ट मान 0 से बदल देता है।",
  "hu": "A kiinduló z számot ily módon\nmegváltoztathatjuk: az alapérték 0.",
  "hy": "Այն փոխում է ուղեծրի մեկնարկային\nդիրքը լռելյայն 0 արժեքից։",
  "id": "Ini mengubah posisi awal orbit dari\nnilai baku 0.",
  "is": "Það breytir upphafsstöðu brautarinnar\nfrá sjálfgefna gildinu 0.",
  "it": "Quest'ultimo cambia la posizione di\npartenza dell'orbita, predefinita a 0.",
  "ja": "これにより、軌道の開始位置が\nデフォルトの0から変化します。",
  "ko": "이 값은 궤도의 시작 위치를\n기본값 0에서 바꿉니다.",
  "nl": "Deze wijzigt de startpositie van de\nbaan ten opzichte van standaard 0.",
  "pl": "Zmienia ona początkową pozycję orbity\nz domyślnej wartości 0.",
  "pt": "Isso troca a posição inicial da\nórbita a partir do valor padrão 0.",
  "ro": "Se schimba pozitia de inceput a\norbitei de la valoarea implicita 0.",
  "ru": "Это изменяет начальную позицию\nорбиты со значения по умолчанию 0.",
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
  "ar": "لا تؤثر قيمته في الفركتل الناتج\nبقدر تأثير البذرة في Julia،\nلكنه مفيد عندما تريد جعل\nالفركتل أكثر عشوائية.",
  "bn": "এর মান Julia-র বীজের মতো অতটা\nপ্রভাব ফেলে না, তবে ফ্র্যাক্টালকে আরও\nএলোমেলো করতে এটি বেশ কাজের।",
  "cs": "Nedělá tak zajímavé změny\njako parametr Juliovy Množiny,\nale je tím možné fraktál udělat\nnáhodnější.",
  "de": "Er verändert das Fraktal nicht so stark\nwie es der Startwert einer Juliamenge\ntut, aber er ist nützlich, wenn Sie das\nFraktal etwas zufälliger machen wollen.",
  "es": "Su valor no afecta al resultado\ndel fractal tanto como la semilla lo hace\nen los Julias, pero es útil cuando quieres\nhacer el fractal más aleatorio.",
  "fr": "Sa valeur n'affecte pas la\nfractale qui en résulte autant \nque le choix de la valeur initiale\npour les Julias, mais elle est \nutile pour obtenir des fractales \nplus aléatoires.",
  "he": "הערך שלו לא משפיע על הפרקטל\nכמו שהזרע משפיע על ז'וליה,\nאבל הוא שימושי כשרוצים\nלהפוך פרקטל לאקראי יותר.",
  "hi": "इसका मान फ्रैक्टल को उतना नहीं\nबदलता जितना सीड जूलिया को, पर\nफ्रैक्टल को अधिक यादृच्छिक बनाने\nमें यह उपयोगी है।",
  "hu": "A perturbáció-változtatás a\nmegjelenített képre nincs akkora\nhatással, mint a Julia-halmazok\nmagpont-választása, de a fraktál\nezáltal véletlenszerűbbé tehető.",
  "hy": "Դա այնքան մեծ ազդեցություն չունի,\nորքան սերմը Julia-ների համար, բայց\nօգտակար է պատահականություն տալու համար։",
  "id": "Pengaruhnya tidak sebesar benih pada\nJulia, tetapi berguna bila Anda ingin\nmembuat fraktal tampak lebih acak.",
  "is": "Gildið hefur ekki eins mikil áhrif á\nfraktalinn og fræið í Julia, en nýtist\nþegar þú vilt gera fraktalinn\nslembnari.",
  "it": "Il valore di perturbazione non influenza\nil frattale tanto quanto il seme nei\nconfronti degli insiemi di Julia,\nma è utile per ottenere un frattale\npiù casuale.",
  "ja": "ジュリアのシードほど劇的には\n変化しませんが、フラクタルに\n変化やランダムさを加えたいときに\n便利です。",
  "ko": "줄리아의 시드만큼 프랙탈을 크게\n바꾸지는 않지만, 프랙탈에 무작위성을\n더하고 싶을 때 유용합니다.",
  "nl": "De invloed is kleiner dan die van het\nzaadpunt bij Julia's, maar het is nuttig\nom een fractal willekeuriger te maken.",
  "pl": "Jej wartość nie wpływa na fraktal\ntak mocno jak ziarno na zbiory Julii,\nale przydaje się do uzyskania bardziej\nlosowych kształtów.",
  "pt": "Seu valor não afeta o\nfractal resultante assim como a semente\ndos Julias, mas é útil\nquando você quer fazer um fractal mais\ncasual.",
  "ro": "Valoarea ei nu afecteaza\nfractalul rezultat atat de tare precum afecteaza\nsamanta (valoarea initiala) multimile\nJulia, dar este folositor cand doresti\nsa faci astfel incat un fractal sa fie\nmai aleator.",
  "ru": "Его значение не влияет на\nрезультирующий фрактал так\nсильно, как зерно для Жюлиа,\nно полезно, когда вы хотите\nсделать фрактал более случайным.",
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
overlay.display();
