# Joumi: Dokumentation

Beschriebene Version: **0.8** · Zuletzt geändert: 29.12.2026

Joumi ist ein Tagebuch als Web-App für den iPhone-Home-Bildschirm. Alle Einträge bleiben auf dem Gerät. Was noch kommt, steht in den [Meilensteinen](MEILENSTEINE.md).

## 1. Grundsätze

- **Nur lokal:** kein Konto, kein Server, keine Auswertung, keine fremden Adressen im Code.
- **Kurz am Abend:** Ein Eintrag soll in fünf bis zehn Minuten fertig sein.
- **Kleines Display zuerst:** Zielgröße ist das iPhone 13 mini (375 × 812 Punkte).
- **Sanfte Pastelltöne**, kein Lila.
- **Ohne Bibliotheken:** reines HTML, CSS und JavaScript, kein Bauschritt.

## 2. Funktionen

### Heute

Der Eintrag besteht aus drei Schritten. Jede Eingabe wird sofort gespeichert.

1. **Stimmung:** fünf Stufen, je besser der Tag, desto höher steht die Sonne. Darunter lässt sich antippen, was dabei war: Freunde, Sport, Familie, Schule, Musik oder ein eigenes Stichwort (bis 18 Zeichen, die letzten 12 bleiben als Auswahl). Bei „sehr schlecht“ erscheint die Nummer gegen Kummer, 116 111.
2. **Tracker:** Sport, Lesen und Lernen in je sechs Stufen. Eine Stufe über „nicht“ beim Sport setzt das Stichwort „Sport“ von selbst.
3. **Tagebuch:** bis zu drei Fotos und ein Text mit höchstens 2.000 Zeichen.

| Thema | Stufen | Bild |
|---|---|---|
| Stimmung | sehr gut, gut, ok, schlecht, sehr schlecht | Sonne über den Hügeln |
| Sport | nicht, 1–15, 16–30, 31–45, 46–60, über 60 Minuten | Laufweg mit sechs Marken |
| Lernen | nicht, 1–15, 16–30, 31–45, 46–60, über 60 Minuten | Blatt, das sich mit Schrift füllt |
| Lesen | nicht, 1–20, 21–40, 41–60, 61–100, über 100 Seiten | Buch, das dicker wird |

**Tageswechsel:** Ein neuer Tag beginnt um 4 Uhr. Wer um 0:30 Uhr einträgt, schreibt also noch in den Abend davor. Das gilt auch für den Glückskeks und die Countdowns. Liegt die App um 4 Uhr offen da, wechseln „Heute“, Keks und Sammlung von selbst. Ein angefangener Tagebucheintrag bleibt stehen.

**Nachtragen und Ändern:** „Nachtragen“ bietet die letzten sieben Tage an, ältere Tage erreicht man über das Monatsblatt. Einträge lassen sich ohne Frist ändern.

**Countdown und Keks auf „Heute“:** Links auf dem Hügel steht die Figur des Countdowns, der als Nächstes endet, mit den verbleibenden Tagen. Antippen öffnet sie im Vollbild. Der runde Knopf neben „Weiter“ führt zum Glückskeks und verschwindet, sobald er geöffnet ist. Beides gibt es nur für den heutigen Tag und auf keinem anderen Bildschirm.

### Glückskeks

Jeden Tag lässt sich ein Glückskeks aufknacken, auch ohne Eintrag. Er ist über den Knopf auf „Heute“ zu erreichen und öffnet sich nach einem fertigen Tagebucheintrag von selbst. Die App enthält 60 Sprüche. Keiner kommt zweimal, bevor alle einmal dran waren.

Behalten oder nicht entscheidet sich, solange der Spruch zu sehen ist. Mit „Spruch behalten“ landet er in der Sammlung, sonst ist er nach dem Schließen weg.

### Rückblick

- **Monat:** ein Kreis pro Tag mit einem zufällig gewählten Foto dieses Tages. Die Auswahl ändert sich erst, wenn Fotos hinzukommen oder das gezeigte Foto entfernt wird. Tage ohne Foto zeigen die Farbe der Stimmung.
- **Tag:** Fotos, Text, Stichwörter und alle vier Themen. „Ändern“ öffnet den Eintrag.
- **Jahr:** je ein Punkteraster für Stimmung, Sport, Lesen und Lernen. Jede Stufe hat eine eigene Farbe.

### Sammlung

- **Läuft gerade:** bis zu drei Countdowns gleichzeitig, der nächste zuerst. „Neuer“ legt einen an.
- **Figuren:** alle ausgewachsenen Figuren mit Name und Datum. Antippen zeigt sie im Vollbild.
- **Sprüche:** alle behaltenen Sprüche, auch die aus früheren Versionen.
- **Bücher:** kleine Ansicht des Regals mit der Anzahl. Antippen öffnet das Bücherregal.
- **Briefe:** Platzhalter mit „kommt bald“.

**Countdown:** Name (bis 20 Zeichen), Enddatum (ab morgen, höchstens ein Jahr voraus) und eine von vier Figuren: Schmetterling, Tulpe, Dahlie oder Glockenblume. Er startet am selben Tag. Die Figur wächst mit jedem vergangenen Tag, auch ohne Eintrag und ohne dass die App geöffnet wird. Am Zieltag ist sie fertig, ab dem Tag danach liegt sie bei den Figuren. Name, Datum und Figur lassen sich ändern, solange der Countdown läuft. Löschen fragt vorher nach.

### Bücherregal

Hier stehen nur ausgelesene Bücher. Das Regal ist vom täglichen Lesetracker getrennt.

- **Regalwand:** füllt den Bildschirm und lässt sich seitlich verschieben. Die Fächer sind ungleich groß, in den niedrigen liegen die Bücher gestapelt. Jeder Buchrücken trägt den Titel, sehr lange Titel sind gekürzt.
- **Genres:** Romance, Fantasy, Romantasy, Thriller/Krimi, Schulbuch und Andere, jedes mit eigener Farbe. Antippen eines Genres hebt seine Bücher hervor.
- **Buch eintragen:** Titel (bis 60 Zeichen), auf Wunsch eine Reihe mit Bandnummer, Genre. Als Enddatum ist der heutige Tag eingetragen. Ein neuer Band kommt neben seine Reihe, solange dort Platz ist. Sonst sagt die App Bescheid.
- **Reihen:** bis zu fünf verschnörkelte Zeichen im Wechsel, dazu die Bandnummer. Auf sehr schmalen liegenden Büchern entfällt das Zeichen, damit der Titel Platz hat.
- **Buch antippen:** Es schlägt mittig auf. Eintragen lassen sich ein bis fünf Sterne, angefangen, beendet und ein Zitat (bis 600 Zeichen). Alles wird sofort gespeichert.
- **Buch ändern:** Titel, Reihe, Band und Genre. Löschen fragt vorher nach.
- **Umsortieren:** Buch gedrückt halten, ziehen, loslassen. Am Rand läuft die Wand mit. „Ganze Reihe“ bewegt alle Bände zusammen. Es geht auch ohne Ziehen: Buch antippen, dann das Fach, oder die Knöpfe unten. In ein volles Fach passt nichts mehr, das Buch bleibt dann, wo es war.
- **Wachsen:** Das Regal beginnt mit zwei Teilen. Ist kein Fach mehr leer, kommt rechts ein Teil dazu.

### Meins

- **Sicherung** erstellen und laden (Abschnitt 3)
- **Wiederherstellungsschlüssel** ansehen und kopieren
- **Code ändern**
- **Abends erinnern:** übergibt dem iPhone-Kalender einen täglichen Termin zwischen 17:00 und 22:30 Uhr. Darin steht nur „Joumi“. Selbst melden kann sich die App ohne Server nicht.
- **Farben:** bisher ein Schema, „Rosa und Mint“
- **Version:** belegter Speicherplatz und Zugang zum Testbereich

## 3. Sicherheit und Sicherung

### Code-Sperre

Ein sechsstelliger Code sperrt die App bei jedem Öffnen und nach mehr als einer Minute im Hintergrund. Während der Fotoauswahl sind es zehn Minuten. Nach jeweils fünf falschen Eingaben folgt eine Pause von 30 Sekunden.

**Grenze:** Der Code schützt vor neugierigen Blicken. Die Daten auf dem Gerät verschlüsselt er nicht.

### Wiederherstellungsschlüssel

Er hat 16 Zeichen, entsteht bei der Einrichtung und gehört auf Papier. Er öffnet die App bei vergessenem Code und jede Sicherung.

**Sind Code und Schlüssel verloren, gibt es keinen Weg zurück.** Der Zettel sollte getrennt vom Handy liegen.

### Sicherungsdatei

- Die Datei heißt `joumi-JJJJ-MM-TT.joumi` und enthält Einträge, Fotos, Kekse, Countdowns, Bücher und eigene Stichwörter. Nicht enthalten sind der Code und das gewählte Farbschema.
- Sie ist mit AES-256-GCM verschlüsselt. Fehlende, vertauschte oder beschädigte Teile erkennt die App beim Laden.
- Laden **ersetzt** alle Einträge auf dem Gerät. Die alten bleiben unberührt, bis die ganze Datei geprüft ist. So lange bleibt das Fenster offen, sperrt andere Eingaben und lässt sich mit „Abbrechen“ beenden.
- Tagebuch und Testbereich nehmen nur ihre eigenen Dateien an. Der Testbereich hat keinen Code, deshalb darf dort kein echter Schlüssel liegen. Dateien bis Version 0.5 tragen noch kein Kennzeichen. Bei ihnen erkennt die App Testdaten an den Testfotos.
- Sichern geht auch, wenn es nur behaltene Sprüche, Countdowns oder Bücher gibt.
- Dateien aus älteren Versionen laden immer. Eine Datei aus einer neueren Version lehnt die App ab, statt Inhalte stillschweigend wegzulassen. Version 0.7 kann Dateien ab 0.8 deshalb nicht laden.
- Ist die letzte Sicherung sieben Tage alt oder fehlt sie, zeigt „Meins“ einen Punkt und eine gelbe Karte. Zusätzlich öffnet sich beim Öffnen der App von selbst ein Hinweis mit „Jetzt sichern“ und „Morgen erinnern“. Er kommt höchstens einmal am Tag, bis gesichert ist, und nur auf dem Bildschirm „Heute“. Ohne jede Sicherung erscheint er, sobald es einen Eintrag, einen behaltenen Spruch, einen Countdown oder ein Buch von einem früheren Tag gibt. Gezählt werden Kalendertage mit Wechsel um 4 Uhr.
- Speichern muss man die Datei selbst, am besten in iCloud Drive. Bei drei Fotos am Tag wächst sie auf etwa 350 MB im Jahr.

### Datenschutz

- Die Inhaltsrichtlinie in `index.html` erlaubt nur die eigene Adresse. Ein Test prüft das.
- Fotos werden auf höchstens 1.600 Punkte verkleinert. Der Aufnahmeort geht dabei verloren.
- GitHub sieht als Anbieter der Seite wie jeder Webserver die IP-Adresse beim Abruf.
- Unter dieser Adresse darf keine zweite Web-App liegen. Sie würde sich den Speicher mit dem Tagebuch teilen.

## 4. Installieren und Aktualisieren

1. https://joumi-app.github.io in Safari öffnen.
2. „Teilen“, dann „Zum Home-Bildschirm“.
3. Joumi nur von dort öffnen. Safari und Home-Bildschirm haben getrennte Speicher, deshalb zeigt Safari nur die Anleitung.

**Neue Version:** App öffnen, wegwischen und noch einmal öffnen. Der erste Start holt sie, der zweite zeigt sie. Die Einträge bleiben erhalten.

**Joumi nie vom Home-Bildschirm löschen, ohne vorher zu sichern.** Mit der App verschwinden alle Einträge.

## 5. Technik

### Dateien

| Datei | Aufgabe |
|---|---|
| `index.html`, `manifest.webmanifest` | Startseite, Inhaltsrichtlinie, Angaben für den Home-Bildschirm |
| `sw.js` | Offline-Betrieb, Liste aller Dateien, Cache-Nummer |
| `css/stil.css`, `css/farben.css` | Gestaltung und Farbschemata |
| `js/app.js` | Start, Sperre beim Zurückkommen, Tageswechsel bei offener App |
| `js/weg.js` | Wechsel zwischen den Bildschirmen, untere Leiste |
| `js/db.js` | Speicher (IndexedDB) |
| `js/tage.js` | Tage, Stufen, Speichern eines Eintrags |
| `js/countdown.js` | Regeln der Countdowns: Tage zählen, Grenzen, Anlegen und Ändern |
| `js/figuren.js` | die vier wachsenden Figuren, gezeichnet aus Formeln |
| `js/buecher.js` | Regeln des Bücherregals: Fächer, Platz finden, Umsortieren, Eintragen und Ändern |
| `js/regalbild.js` | Holz, Zeichen der Reihen und Buchrücken |
| `js/testbuecher.js` | erfundene Bücher für den Testbereich |
| `js/foto.js` | Fotos verkleinern und ablegen |
| `js/krypto.js`, `js/sicherung.js` | Verschlüsselung und Sicherungsdatei |
| `js/bilder.js`, `js/dom.js` | gezeichnete Bilder, Bausteine der Oberfläche |
| `js/farben.js`, `js/sprueche.js`, `js/version.js` | Farbauswahl, Sprüche, Versionsnummer |
| `js/schirme/eintrag.js` | Stimmung, Tracker, Tagebuch |
| `js/schirme/rueckblick.js` | Monat, Tag, Jahr |
| `js/schirme/keks.js` | Glückskeks |
| `js/schirme/sammlung.js` | Sammlung, Countdown im Vollbild, Anlegen und Ändern |
| `js/schirme/regal.js` | Regalwand, aufgeschlagenes Buch, Eintragen und Ändern |
| `js/schirme/meins.js` | Sicherung, Einstellungen, Testbereich |
| `js/schirme/sperre.js` | Einrichtung und Code-Sperre |
| `erinnerung/*.ics` | Termindateien für „Abends erinnern“ |
| `tests/*.mjs` | Prüfungen für Speichern, Umzug der Datenbank, Sicherung, Countdowns, Bücherregal, Tageswechsel, Datenschutz, Offline-Liste und Dokumentation |
| `tests/daten/*.joumi` | Beispielsicherungen mit erfundenem Inhalt, damit alte Dateien weiter laden |

### Datenbank

Name `joumi`, Schema-Version 3 (seit 0.8). Der Testbereich nutzt eine eigene Datenbank, `joumi-test`.

| Speicher | Inhalt |
|---|---|
| `tage` | ein Eintrag pro Datum: Stimmung, Stichwörter, Tracker, Text, Foto-Kennungen, Foto fürs Monatsblatt |
| `fotos`, `mini` | Bilddaten und Vorschaubilder |
| `kekse` | geöffnete Sprüche, mit Merkmal „behalten“ |
| `countdowns` | Name, Figur, Start- und Enddatum. Alles andere, auch ob ein Countdown fertig ist, wird daraus berechnet |
| `buecher` | Titel, Genre, Reihe mit Band und Zeichen, Sterne, angefangen, beendet, Zitat, Fach und Platz darin |
| `werte` | Code-Prüfsumme, Schlüssel, eigene Stichwörter, Farbschema, Zeitpunkt der letzten Sicherung, Tag des letzten Hinweises |

**Erweitern:** `js/db.js` enthält eine Liste von Stufen. Jede legt nur neue Speicher an und fasst vorhandene nie an. Eine veröffentlichte Stufe wird nicht mehr geändert, Neues kommt als weitere Stufe dazu.

**Zurück zu einer älteren Version:** Ab 0.7 startet die App auch dann, wenn eine spätere Version die Datenbank schon erweitert hat. Version 0.6 kann das nicht. Wer 0.7 oder neuer einmal geöffnet hat, bekommt mit 0.6 nur noch die Meldung, dass Joumi nicht starten konnte. Fehler also nach vorn beheben, nicht durch Zurücknehmen.

**Beim Speichern zu beachten:** Jede Änderung schreibt nur ihre eigenen Felder in den gespeicherten Eintrag (`sichern` in `js/tage.js`). Ein ganzer Eintrag aus einem Bildschirm kann veraltet sein und würde Neueres überschreiben, zum Beispiel ein Foto, das noch verkleinert wurde. Bei Büchern gilt dasselbe: Umsortieren schreibt nur Fach und Platz, das aufgeschlagene Buch nur Sterne, Daten und Zitat.

**Bei neuen Datenarten zu beachten:** Datenbank und Sicherung kennen nur diese Inhalte. Jede neue Funktion mit eigenen Daten braucht vier Dinge: eine neue Stufe der Datenbank, die Aufnahme in `EINTRAEGE` (`js/db.js`) und in die Sicherung, eine erhöhte Nummer `STAND` (`js/sicherung.js`) und eine Beispielsicherung in `tests/daten`.

### Neues Farbschema

Ein Block in `css/farben.css` und eine Zeile in `js/farben.js`. Die Auswahl unter „Meins, Farben“ zeigt es dann von selbst.

## 6. Neue Version veröffentlichen

1. `js/version.js` und die Cache-Nummer in `sw.js` erhöhen.
2. Diese Dokumentation anpassen: Version, Datum, geänderte Abschnitte und Versionsverlauf. Erledigtes in den [Meilensteinen](MEILENSTEINE.md) abhaken.
3. `node --test` ausführen. Der Test schlägt an, wenn Version und Dokumentation nicht zusammenpassen.
4. Pull Request öffnen. Nach dem Übernehmen veröffentlicht GitHub Pages die Seite von selbst.
5. Auf dem iPhone unter „Meins“ die Versionsnummer prüfen.

**Prüfung auf dem iPhone nach Änderungen am Speicher**

1. Testeintrag mit drei Fotos, Flugmodus, Neustart: alles noch da?
2. Sichern, App löschen, neu hinzufügen, Sicherung laden: alles wieder da?
3. Im Testbereich ein Testjahr mit 1.095 Fotos anlegen, sichern, löschen und wieder laden.
4. Öffnet „Abends erinnern“ den Kalender?

Alle vier Prüfungen sind am 25.12.2026 bestanden, die dritte mit Version 0.3. Weil die Versionen 0.7 und 0.8 Datenbank und Sicherung erweitern, sind Prüfung 1 und 2 mit 0.8 zu wiederholen.

## 7. Bekannte Punkte

- Direkt nach einem Neustart im Flugmodus lief die App einmal etwas hakelig. Die Ursache ist offen.
- Nach dem Löschen großer Datenmengen kann die Speicheranzeige zu hoch sein, bis die App neu geöffnet wird. Das ist aus dem Quelltext von Safari abgeleitet und auf dem iPhone noch nicht bestätigt.
- Ist auf dem iPhone „Bewegung reduzieren“ eingeschaltet, öffnet sich der Glückskeks ohne Animation. Das ist Absicht.
- Fotos und Stimmung sind mit Version 0.6 auf dem iPhone geprüft. Laden und Abbrechen einer Sicherung sowie der Sicherungshinweis sind dort noch nicht bestätigt.
- Die Versionen 0.7 und 0.8 sind im Browser geprüft, auf dem iPhone noch nicht. Bei 0.8 zählen dort vor allem das Halten und Ziehen der Bücher und das Zitatfeld mit offener Tastatur.

## 8. Versionsverlauf

| Version | Datum | Änderungen |
|---|---|---|
| 0.8 | 29.12.2026 | Bücherregal: verschiebbare Regalwand, Umsortieren durch Ziehen, aufgeschlagenes Buch mit Sternen, Daten und Zitat, sechs Genres, Buchreihen; Datenbank und Sicherung um Bücher erweitert, alte Sicherungen laden weiter |
| 0.7 | 29.12.2026 | Countdowns mit vier wachsenden Figuren; „Sammlung“ ersetzt „Keks“ in der unteren Leiste; Glückskeks als runder Knopf auf „Heute“; Datenbank und Sicherung um Countdowns erweitert, alte Sicherungen laden weiter |
| 0.6 | 26.12.2026 | Nach einer externen Prüfung: kein Datenverlust mehr, wenn während der Fotoverarbeitung etwas geändert wird; Wiederherstellung sperrt andere Eingaben und lässt sich abbrechen; Testbereich und Tagebuch nehmen nur eigene Sicherungen an; Sprüche allein lassen sich sichern; Tageswechsel bei offener App; Tests für Speichern und Sicherung |
| 0.5 | 25.12.2026 | Hinweis zur Sicherung erscheint wöchentlich von selbst, im Testbereich jederzeit anzusehen |
| 0.4 | 25.12.2026 | Tageswechsel um 4 Uhr, Glückskeks mit Animation, Warnhinweise entfernt, Testkeks im Testbereich |
| 0.3 | 25.12.2026 | Testbereich mit eigener Leiste klar getrennt, Fehlermeldung statt stummer Knöpfe |
| 0.2 | 25.12.2026 | Testdaten in kleinen Schritten löschen und Speicherplatz freigeben, zusammen mit 0.3 veröffentlicht |
| 0.1 | 25.12.2026 | Erste Testversion |
