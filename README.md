# Joumi

Tagebuch als Web-App für den iPhone-Home-Bildschirm. Adresse: https://joumi-app.github.io

**Version 0.8.** Speichern, Wiederherstellen, ein volles Jahr mit 1.095 Fotos und der Kalendertermin sind mit früheren Versionen auf einem iPhone geprüft, die Versionen 0.7 und 0.8 bisher nur im Browser.

## Was die App kann

- **Heute:** Stimmung in fünf Stufen, was dabei war, Sport, Lesen und Lernen in Stufen, bis zu drei Fotos und ein kurzer Text. Frühere Tage lassen sich nachtragen. Ein neuer Tag beginnt um 4 Uhr, damit späte Einträge noch zum Abend davor gehören.
- **Rückblick:** Monatsblatt mit einem Foto des Tages im Kreis, einzelner Tag, vier Jahresübersichten.
- **Glückskeks:** täglich ein Spruch über den runden Knopf auf „Heute“, gute Sprüche lassen sich behalten.
- **Sammlung:** Countdowns, bei denen jeden Tag eine Figur wächst, fertige Figuren und behaltene Sprüche. Die Briefe sind als Platzhalter vorbereitet.
- **Bücherregal:** ausgelesene Bücher in einer verschiebbaren Regalwand, nach Genre gefärbt und frei umsortierbar. Antippen schlägt ein Buch auf, mit Sternen, Lesedaten und einem Zitat.
- **Meins:** verschlüsselte Sicherung mit wöchentlichem Hinweis beim Öffnen, Wiederherstellungsschlüssel, Code, Erinnerung über den Kalender, Farben.

## Datenschutz und Sicherheit

- Alle Einträge und Fotos liegen nur im Browserspeicher des Geräts. Es gibt kein Konto, keinen Server und keine Auswertung. Beim Öffnen wird kein fremder Server angesprochen. GitHub sieht als Anbieter der Seite wie jeder Webserver die IP-Adresse.
- Fotos werden verkleinert (längste Seite 1.600 Punkte). Der Aufnahmeort geht dabei verloren.
- Der Code schützt vor neugierigen Blicken. Die Daten auf dem Gerät selbst verschlüsselt er nicht.
- Die Sicherung ist verschlüsselt (AES-256-GCM). Sie öffnet sich nur mit dem Wiederherstellungsschlüssel. Er ersetzt auch einen vergessenen Code. Sind Code und Schlüssel verloren, gibt es keinen Weg zurück.
- Wird die App vom Home-Bildschirm gelöscht, sind die Einträge weg. Dann hilft nur eine Sicherung.
- Unter dieser Adresse darf keine zweite Web-App liegen, sie würde sich den Speicher mit dem Tagebuch teilen.

## Prüfung auf dem iPhone, nach größeren Änderungen am Speicher

1. Einen Testeintrag mit drei Fotos anlegen, Flugmodus an, App wegwischen, iPhone neu starten, App öffnen: alles noch da?
2. Sicherung in „Dateien“ speichern, App vom Home-Bildschirm löschen, neu hinzufügen, Sicherung laden: alles wieder da?
3. Meins, „Version 0.8“, Testbereich: Testjahr mit 1.095 Fotos anlegen, sichern, löschen, wieder laden. Das Testjahr enthält auch Countdowns und 53 Bücher, zum Beispiel um das Umsortieren zu üben. „Testkeks“ lässt sich beliebig oft öffnen.
4. „Abends erinnern“: Öffnet sich der Kalender mit dem Termin?

## Aufbau

- `index.html`, `css/`, `js/`: reines HTML, CSS und JavaScript, ohne Bibliotheken und ohne Bauschritt
- `js/db.js` Speicher, `js/krypto.js` und `js/sicherung.js` Verschlüsselung und Sicherung, `js/countdown.js` und `js/figuren.js` Countdowns, `js/buecher.js` und `js/regalbild.js` das Bücherregal, `js/schirme/` die Bildschirme
- `css/farben.css` und `js/farben.js` Farbschemata: ein neues Schema braucht einen Block in der ersten und eine Zeile in der zweiten Datei. Die Auswahl unter „Meins, Farben“ zeigt es dann von selbst.
- `sw.js` Offline-Betrieb. Bei jeder Änderung die Nummer in `CACHE` erhöhen und `js/version.js` anpassen.
- `docs/`: [Dokumentation](docs/DOKUMENTATION.md) und [Meilensteine](docs/MEILENSTEINE.md), bei jeder neuen Version mit anpassen
- `node --test` prüft Speichern, den Umzug der Datenbank, Sichern und Laden, alte Sicherungsdateien, Countdowns, das Bücherregal, den Tageswechsel, dass keine fremden Adressen im Code stehen und die Offline-Liste vollständig ist.

## Offene Punkte

- Im Flugmodus direkt nach einem Neustart lief die App einmal etwas hakelig, Ursache offen.
- Weitere Farbschemata.

## Lizenzen

Schrift Outfit: SIL Open Font License 1.1, siehe `schrift/LIZENZ-Outfit.txt`.
