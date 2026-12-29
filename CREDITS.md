# Credits

xaos-rs is based on [XaoS](https://github.com/xaos-project/XaoS), originally created by Thomas Marsh and Jan Hubička, and builds on the work of its many contributors.

Files ported from XaoS or inspired by it link to the originals. xaos-rs is a separate project, so please report its bugs here, not to the XaoS developers.

The random numbers behind the classic palettes come from software developed by the University of California, Berkeley. The original notice is in [generate.rs](crates/xaos-core/src/palette/generate.rs).

Samuel Bizien added the Beryl formula to XaoS. The original list below doesn't mention this.

The tutorials and most of their Czech, French, German, Hungarian, Italian, Portuguese, Romanian, Russian and Spanish translations come from the [XaoS message catalogs](https://github.com/xaos-project/XaoS/tree/1c4bedad5cd3c285a484839c1ab19d4776b72649/catalogs), with changes:

> Copyright (C) 1997 by Jan Hubicka

The catalogs credit Tim Goodwin, David Meleedy and Nix for corrections, and these translators:

- **French:** Eric Courteau and JP Demailly
- **German:** Jens Kilian
- **Hungarian:** Zoltán Kovács
- **Portuguese:** Zélia Maria Horta Garcia, with a contribution by Lúcio Henrique de Araújo
- **Spanish:** César Pérez

The following list of contributors is reproduced from the [original XaoS credits](https://github.com/xaos-project/XaoS/blob/master/CREDITS.md).

The [algorithm guide](docs/algorithms.md) cites the sources of methods that don't come from XaoS, such as those for deep zoom.

See [dependencies](docs/dependencies.md) for the software that xaos-rs uses, with its licenses.

## Contributors

(alphabetically)

- [Anurag Aggarwal](mailto:kanurag94@gmail.com): Palette editor, palette saver, palette visualiser, Cartesian grid, batch rendering, user formulas history, powerful PNGs, bug fixes, Hindi translation, [contributions for GSoC 2020](https://github.com/xaos-project/XaoS/wiki/GSoC-2020)
- [Emine Nur Ünveren Bilgiç](mailto:eminenurbilgic@duzce.edu.tr): Turkish translation
- [Natalija Budinski](mailto:nbudinski@yahoo.com): Serbian translation
- [IoeCmcomc](https://github.com/IoeCmcomc): Vietnamese translation
- [Eric Courteau](mailto:ecourteau@cplus.fr): francais.cat (translation of tutorials)
- [Jean-Pierre Demailly](mailto:Jean-Pierre.Demailly@ujf-grenoble.fr): Updates for French translation
- [Radek Doulik](mailto:rodo@atrey.karlin.mff.cuni.cz): TK interface, windowid patches
- [Martin Dózsa](mailto:madsoft@centrum.cz): cs.po (Czech translation of menus)
- Árpád Fekete: some new fractals, and the 'More formulae' menu
- [Selen Galiç](mailto:selengalic@gmail.com): Turkish translation
- [Tim Goodwin](mailto:tgoodwin@cygnus.co.uk): english.cat corrections
- [Asher Gordon](mailto:AsDaGo@posteo.net): Bugfix for rendering files in a subdirectory
- [Jonas Hall](mailto:jonas.hall@norrtalje.se): Swedish translation
- [Davit Harutyunyan](mailto:rezocrypt@gmail.com): Armenian translation
- Ben Hines: autoconf suggestions, Mac OS X port
- [Jan Hubička](mailto:jh@ucw.cz): Zooming routines, ugly interface, palettes, drivers, autopilot, filters, documentation, tutorials etc.
- [iaoesch](https://github.com/iaoesch): Outcoloring mode smoothlog
- [Jens Kilian](mailto:jjk@acm.org): BeOS driver, deutsch.cat
- [Thomas A. K. Kjaer](mailto:takjaer@imv.aau.dk): OS/2 ports (320x200 graphics and AA-lib)
- [Zbyněk Konečný](mailto:zbynek@geogebra.org): Czech translation
- [Zoltán Kovács](mailto:zoltan@geogebra.org): Internationalization, Hungarian translations, finalizing version 3.1, bug fixes, web design, WebAssembly version, current maintainer
- [Zsigmond Kovács](mailto:kovzsi@gmail.com): Fractal examples
- [Bjarnheiður Kristinsdóttir](mailto:bjarnhek@hi.is): Icelandic translation
- [Prafulla Kumar](mailto:prafullakumar011@gmail.com): Hindi translation fixes
- [J.B. Langston III](mailto:jb-langston@austin.rr.com): Native Mac OS X port (from version 3.2.2); web redesign; co-maintainer
- [Alexey Loginov](mailto:alexl@mageia.org): Russian translation
- [Andreas Madritsch](mailto:amadritsch@datacomm.ch): New fractal types, bailout, many fixes
- [Adam Majewski](mailto:adammaj1@o2.pl): Fractal examples
- [Mateusz Malczak](mailto:xaos@malczak.info): User formula evaluation library
- [Giorgio Marazzi](mailto:gmarazzi@vtr.net): Improvements and fixes for espanhol.cat
- [Thomas Marsh](mailto:thomas.marsh2@gmail.com): First zoomer, formulae, planes, X11 driver, inversions, many ideas
- [Dominic Mazzoni](mailto:dmazzoni@cs.cmu.edu): Macintosh port (version 2.0)
- David Meleedy: Grammatical and spelling fixed version of xaos.6
- [Armin Müller](https://github.com/arm-in): Codespell fixes, translation fixes
- [Paul Nasca](mailto:zynaddsubfx@yahoo.com): Ministatus improvement
- [Nix](mailto:nix@esperi.demon.co.uk): Grammatical and spelling fixed version of xaos.hlp and other files
- [Terje Pedersen](mailto:terjepe@login.eunet.no): Amiga port
- [César Pérez](mailto:oroz@users.sourceforge.net): Spanish translations
- [Fabrice Premel](mailto:premelfa@etu.utc.fr): Periodicity checking
- [prrt714](https://github.com/prrt714): New fractal type "clock"
- [Jan Olderdissen](mailto:jan@olderdissen.com): Win32 port
- [Avinash Sharma](mailto:avinash.sharma.works@gmail.com): Mobile interface
- [Ilinca Sitaru](mailto:ilinca.sitaru@gmail.com): Romanian translation
- Daniel Skarda: Fractal examples
- Andrew Stone ([Stone Design](www.stone.com)): Videator Support, Cocoa improvements, performance mode, bug fixes
- [Abhishek Tiwari](mailto:tabhishek432@gmail.com): WebAssembly version, [contributions for GSoC 2023](https://github.com/tabhishek432/GSoC-2023-xaos)
- [Márton Török](mailto:marton.torok@gmail.com): Small fixes for pipes
- [Daniel Tsirkin](mailto:academictsirkin@gmail.com): Hebrew translation
- [Pavel Tzekov](mailto:paveltz@csoft.bg): Win32 support
- [Zuhal Ünan](mailto:zuhalu@omu.edu.tr): Turkish translation
- [Clément Vermot](https://github.com/cvermot): Updates for French translation
- Charles Vidal: Tcl/Tk interface
- [Tapio K. Vocaldo](mailto:taps@rmx.com): Macintosh port
- Tormod Volden: Fixes for X11 driver to improve compatibility with Xorg, XScreenSaver, Beryl and Compiz
- [Werner Volken](werner.volken@vsw.ch): Support for cmake, quad precision support for MacOS
- [Philippe Wautelet](mailto:p.wautelet@fractalzone.be): Bug fixes for version 3.1.1, French translation, gcc 4.0 fixes
- [xydcheng](https://github.com/xydcheng): Chinese translation
- [Veysel Yıldız](mailto:veyselyildiz11@gmail.com): Turkish translation
- Sergio Zanchetta: Italian translation
