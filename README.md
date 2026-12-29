# Pi Finder

[![CI](https://github.com/Castle-A/pi_finder_cpp/actions/workflows/ci.yml/badge.svg)](https://github.com/Castle-A/pi_finder_cpp/actions/workflows/ci.yml)

Wo steht dein Geburtsdatum in den Dezimalstellen von π? Pi Finder berechnet die Stellen selbst, in C++ mit der Formel der Brüder Chudnovsky, und findet darin jedes Datum als TTMMJJJJ und TTMMJJ sowie jede andere Ziffernfolge.

![Die Webseite: ein Rad mit den Ziffern von π, das Datum steht oben](docs/web.png)

## Webseite

Die Seite im Ordner `web/` läuft ohne Server und ohne Installation:

- **Geburtsdatum:** gefunden in der ersten Milliarde Stellen. Die Seite lädt eine fertige Tabelle, das Datum verlässt den Browser nur, wenn man es selbst teilt.
- **Andere Ziffernfolgen:** Der Browser berechnet eine Million Stellen selbst. Es ist derselbe C++-Code, übersetzt in WebAssembly. Währenddessen laufen die Ziffern vorbei, und die Seite nennt den Schritt, an dem das Programm wirklich ist (`web/working.js`).
- Deutsch, Englisch und Französisch.

### Die Geschichte dahinter

Unter der Suche erzählt die Seite viertausend Jahre π, von Babylon bis zum Rekord mit 314 Billionen Stellen. Dazu zeigt sie das Programm bei der Arbeit:

- **Geschichte:** Elf Stationen mit Lottie-Animationen. Zu jeder steht das Rechenverfahren und wie viele Stellen ein Schritt damals brachte: vom Vieleck (0,6) bis zur Formel der Brüder Chudnovsky (14).
- **Chudnovsky:** Jeder Klick rechnet ein Glied der Reihe, also 14 weitere Stellen. Nach drei Schritten ist Ludolph van Ceulen überholt.
- **Vier Kerne:** Die binäre Aufteilung Schritt für Schritt, daneben die passende Zeile C++.
- **Suche:** Knuth, Morris und Pratt am laufenden Ziffernband, auch mit der eigenen Zahl.
- **Kalender:** 47.847 Punkte leuchten in der Reihenfolge auf, in der die Tage wirklich in π stehen. Zwei bleiben dunkel. Danach ist er eine Karte: zoomen, ziehen, zwei Tage antippen oder eingeben und ihren Abstand in π ablesen, und welcher von beiden zuerst kommt.

- **Wettlauf:** Die einfache Suche gegen Knuth, Morris und Pratt, mit echten Vergleichszahlen. In den Ziffern von π steht es fast unentschieden (700 zu 704 Vergleiche), im schlimmsten Fall 5.064 zu 1.272.

### Teilen, hören, mitnehmen

- **Bild oder Film zum Teilen:** neun Motive, fünf mit Datum (Rad, Porträt, Ziffern, Karte, Welle) und vier, die nur die Position zeigen (Plakat, Strecke, Platte, Punkte), in drei Farben und vier Formaten: 9:16 für Story, Status, Reels und TikTok, 4:5 für Instagram, Facebook und LinkedIn, 1:1 für WhatsApp, 16:9 für X und YouTube. In 9:16 bleiben Titel, Datum und Zahl dort, wo die Apps keine Knöpfe darüberlegen. Alles wird im Browser gezeichnet (`web/share.js`, `web/cards/`). Als Film dauert jedes Motiv acht Sekunden, mit oder ohne Ton. Die MP4-Datei entsteht ebenfalls im Browser (`web/film.js`).
- **Porträt:** Ein eigenes Foto, gezeichnet aus den rund 15.000 Ziffern von π, zwischen denen das eigene Datum steht. Ein kleines Feld unter dem großen Datum zeigt die Stelle. Nur Farbe, Größe und Stärke der Ziffern folgen dem Bild. Das Datum steht groß und farbig unten. Alles rechnet der Browser, ohne KI, und das Foto verlässt das Gerät nicht. Die Ziffern kommen aus [pi-digits](https://github.com/Castle-A/pi-digits), einer Milliarde Stellen in 834 Dateien. Eine davon genügt immer, und in jeder stehen über hundert Daten. Ohne Verbindung nimmt das Porträt die ersten Ziffern von π (`web/passage.js`, `web/photo.js`, `web/cards/face.js`, `web/cards/mosaic.js`).
- **Strecke zum Vorstellen:** Bei einem Zentimeter pro Ziffer wird aus der Position ein Weg. Dazu nennt die Seite zwei bekannte Städte, die etwa so weit auseinanderliegen. Der Zufall wählt sie aus allen Paaren, deren Luftlinie auf fünf Prozent passt. Die Entfernung wird aus den Koordinaten berechnet (`web/cities.js`). Beides steht auch auf allen Bildern und im Film.
- **Zu zweit:** Der Knopf „Mit Freunden vergleichen“ steht direkt unter dem Ergebnis. Der Link enthält das eigene Datum, wer ihn öffnet, gibt den eigenen Tag ein, sieht den Abstand in π und welches Datum zuerst kommt, und kann das Ergebnis zurückschicken (`web/duo.js`, `web/link.js`). Die Daten stehen hinter dem `#`. Dieser Teil einer Adresse wird nie an den Server geschickt. Auf dem Handy geht ein Bild mit dem eigenen Tag mit, die Antwort zeigt beide. Es entsteht im Browser. Die Vorschau des Links hat jede Sprache für sich (`tools/pages.mjs`, `web/og/`).
- **Anhören:** Kein Ton ist ausgesucht. Die Ziffern selbst sind die Schallwelle, 48.000 pro Sekunde: So schnell gelesen rauscht π. Dann wird das Datum gefangen und wiederholt. Das Lesetempo halbiert sich etwa alle 0,3 Sekunden, der Ton fällt von 6.000 Hz (48.000 Ziffern pro Sekunde durch 8 Ziffern), bis er in seine acht Ziffern zerfällt (`web/wave.js`).
- **Als App:** Die Seite lässt sich installieren und läuft nach dem ersten Besuch ohne Verbindung (`web/sw.js`).

Ein Test vergleicht die gezeigten Zeilen C++ mit den Quelldateien.

Alle Ziffern berechnet der Browser beim Laden selbst (`web/series.js`).

Quellen: [MacTutor, A chronology of π](https://mathshistory.st-andrews.ac.uk/HistTopics/Pi_chronology/), [MacTutor, William Shanks](https://mathshistory.st-andrews.ac.uk/Biographies/Shanks/), [Richard Preston, The Mountains of Pi](https://www2.math.uconn.edu/~glaz/math2720f17/Handouts/Preston_TheMountainsofPi_NYer_2Mar92.pdf), [y-cruncher, Records](https://www.numberworld.org/y-cruncher/records.html), [NASA JPL, How many decimals of pi do we really need?](https://www.jpl.nasa.gov/edu/news/how-many-decimals-of-pi-do-we-really-need/)

## Kommandozeile

```bash
sudo apt-get install -y cmake build-essential pkg-config libgmp-dev libmpfr-dev   # Ubuntu
brew install cmake pkgconf gmp mpfr                                               # macOS

cmake -B build -S . && cmake --build build
./build/pi_finder --datum 26.10.1995
```

```
Berechne 10.000.000 Dezimalstellen von π, nur beim ersten Mal...
Fertig nach 4.5 s, gespeichert in ~/.cache/pi_finder/pi.txt

Datum 26101995
  Position 15.480 nach dem Komma
  ...127834679 [26101995] 585224717...
  Chance bei 10.000.000 Stellen: 9,5 %

Kurzform 261095
  Position 3.270.298 nach dem Komma
  ...139492493 [261095] 024649285...
  Chance bei 10.000.000 Stellen: über 99,9 %
```

| Option | Bedeutung |
| :-- | :-- |
| `--datum 26.10.1995` | sucht TTMMJJJJ und TTMMJJ |
| `--folge 999999` | sucht eine beliebige Ziffernfolge |
| `--stellen N` | 1.000 bis 1.000.000.000 Stellen, Standard 10.000.000 |
| `--datei PFAD` | Datei für die berechneten Stellen |

Rückgabewert: 0 gefunden, 1 nicht gefunden, 2 falsche Eingabe. Windows: Bibliotheken über vcpkg, nicht in der CI getestet.

## Wie viele Stellen braucht ein Datum?

Verhalten sich die Ziffern wie Zufall, steht eine Folge aus acht Ziffern mit dieser Wahrscheinlichkeit in den ersten N Stellen:

| Stellen | TTMMJJJJ | TTMMJJ |
| --: | --: | --: |
| 100.000 | 0,1 % | 9,5 % |
| 10.000.000 | 9,5 % | über 99,9 % |
| 100.000.000 | 63 % | über 99,9 % |
| 1.000.000.000 | über 99,9 % | über 99,9 % |

Nachgezählt: In der ersten Milliarde stehen 47.845 der 47.847 Tage von 1900 bis 2030. Es fehlen nur der 18.09.1947 und der 28.06.1971. In der Kurzform TTMMJJ steht jeder Tag schon in den ersten 13 Millionen Stellen.

## Wo Schluss ist

| Stellen | Zeit auf vier Kernen | Arbeitsspeicher |
| --: | --: | --: |
| 100.000.000 | 1 Minute | 1 GB |
| 1.000.000.000 | 16 Minuten | rund 10 GB |
| 2.000.000.000 | abgebrochen | über 14 GB |

Die zweite Milliarde hätte die beiden fehlenden Tage sehr wahrscheinlich enthalten. Der Speicher ist die Grenze: Beim Zusammenfassen der Reihe wachsen Zähler und Nenner, und jede große Multiplikation braucht zusätzlich Platz für Zwischenwerte. Weiter ginge es mit gekürzten gemeinsamen Faktoren oder mit Zwischenwerten auf der Festplatte.

## So funktioniert es

1. **Berechnen** (`src/chudnovsky.hpp`): Jedes Glied der Reihe liefert rund 14 Stellen. Binäres Aufteilen fasst die Glieder paarweise zusammen, mehrere Threads rechnen parallel. GMP übernimmt nur die Rechnung mit großen Zahlen. Zehn Millionen Stellen brauchen auf vier Kernen 4,5 Sekunden, MPFR braucht auf demselben Rechner 12,8.
2. **Speichern** (`src/digits_store.hpp`): Die Stellen werden einmal berechnet. Jede weitere Suche dauert Millisekunden.
3. **Suchen** (`src/kmp.hpp`, `src/pi_search.hpp`): Knuth, Morris und Pratt lesen jede Ziffer genau einmal, Block für Block aus der Datei.
4. **Alle Daten zugleich** (`tools/date_index.cpp`): Ein Durchgang trägt für jeden Tag von 1900 bis 2030 die erste Position in eine Tabelle ein. Die Jahre 1600 bis 1899 stehen in einer eigenen Tabelle, die nur bei Bedarf geladen wird. Dort fehlt ein einziger von 109.573 Tagen, der 13.08.1719.

## Geprüft

```bash
ctest --test-dir build --output-on-failure
```

- Eine Million eigener Stellen gleichen Ziffer für Ziffer denen von MPFR.
- Der Feynman-Punkt, sechs Neunen, steht an Position 762.
- Treffer auf der Grenze zwischen zwei Blöcken, falsche Daten und falsche Optionen.
- `tests/web.test.mjs` vergleicht die Tabellen der Webseite mit Stellen, die das WebAssembly-Modul neu berechnet.

## Webseite bauen

```bash
web/build.sh                          # braucht Emscripten, curl und m4
node tools/pages.mjs                  # je Sprache eine Seite mit eigener Vorschau
node --test tests/web.test.mjs
python3 -m http.server -d web
```

Die Tabellen neu erzeugen (rund 10 GB Arbeitsspeicher, 16 Minuten auf vier Kernen):

```bash
./build/pi_finder --folge 0 --stellen 1000000000 --datei pi.txt
./build/date_index pi.txt web/data/lang.bin 8
./build/date_index pi.txt web/data/kurz.bin 6
```

## Lizenz

© 2025, 2026 Castole Agossou Yao. Alle Rechte vorbehalten, siehe [LICENSE](LICENSE). Der Code ist öffentlich, damit man ihn lesen kann, aber nicht zum Kopieren oder Weiterverwenden freigegeben. Die Webseite enthält [GMP](https://gmplib.org) (LGPL 3), [mp4-muxer](https://github.com/Vanilagy/mp4-muxer) (MIT) und die Schriften Martian Mono und Familjen Grotesk (OFL). Die Animationen stammen von [LottieFiles](https://lottiefiles.com), Urheber und Lizenz stehen in [web/anim/LICENSE.txt](web/anim/LICENSE.txt).
