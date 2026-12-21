// Converted from XaoS tutorial/other.xaf
// SPDX-License-Identifier: GPL-2.0-or-later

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
