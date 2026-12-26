# Joumi: Meilensteine

Stand: 26.12.2026, Version 0.5 · Was die App heute kann, steht in der [Dokumentation](DOKUMENTATION.md).

**Fest** heißt: so gewünscht oder entschieden. **Vorschlag** heißt: noch nicht bestätigt. Alle Termine sind Vorschläge.

## Überblick

| Meilenstein | Inhalt | Termin | Weiter, wenn … |
|---|---|---|---|
| 1 Testtage | benutzen, Fehler beheben, Hinweis zur Sicherung | 1. bis 14. Januar | an 10 von 14 Tagen benutzt |
| 2 Countdown | wachsende Figuren, Sammlung, mehr Sprüche | Anfang Februar | der erste kurze Countdown fertig ist und die Figur gefällt |
| 3 Sammlungen | Bücherregal, Zukunftsbriefe, eigene Übersichten | März | – |
| Farben | weitere Farbschemata | jederzeit möglich | – |

**Stoppregel (Vorschlag):** Wird die App in den Testtagen an weniger als 5 von 14 Tagen benutzt, kommt nichts Neues dazu, bis der Grund klar ist. Bei 5 bis 9 Tagen wird zuerst das Vorhandene verbessert.

## Meilenstein 1: Testtage

**Vor dem ersten echten Eintrag**

- [x] Keks-Animation auf dem iPhone geprüft
- [ ] Eintrag nach Mitternacht auf dem iPhone prüfen
- [ ] Version 0.5 auf dem iPhone prüfen: Hinweis zur Sicherung im Testbereich
- [ ] Wiederherstellungsschlüssel liegt auf Papier an einem festen Ort
- [ ] Erste Sicherung liegt außerhalb des Handys, zum Beispiel in iCloud Drive

**Zu bauen**

- [x] **Wöchentlicher Hinweis zur Sicherung, der von selbst erscheint (fest).** Fertig mit Version 0.5.
- [ ] Fehler aus den Testtagen

**Für die nächste Version vorgemerkt, zusammen mit neuen Funktionen (fest)**

- [ ] **Keks-Animation fehlt auf dem iPhone mit Version 0.5.** Mit 0.4 lief sie dort. Der Code der Animation ist in beiden Versionen gleich, und im Browser läuft sie. Die Ursache ist offen. Zuerst prüfen: War der Keks an dem Tag schon offen? Ist auf dem iPhone „Bewegung reduzieren“ eingeschaltet?
- [ ] Im Testbereich anzeigen, ob das iPhone „Bewegung reduzieren“ meldet (Vorschlag)

**Nach 14 Tagen beantworten:** Was hat genervt? Was wurde nie benutzt? Was hat gefehlt?

## Meilenstein 2: Countdown

**Zuerst die Grundlage**

- [ ] Datenbank erweitern, ohne dass Einträge verloren gehen
- [ ] Sicherung um neue Inhalte erweitern, alte Sicherungen laden weiterhin
- [ ] Prüfung auf dem iPhone wiederholen

Ohne diesen Schritt würden Countdowns, Bücher und Briefe in der Sicherung fehlen.

**Countdown**

- [ ] Ereignis mit Anfangs- und Enddatum, zum Beispiel Ferien, Geburtstag oder Halloween (fest)
- [ ] Figur wächst mit jedem vergangenen Tag, auch ohne Eintrag (fest)
- [ ] Tier, Pflanze, Sternbild oder Gegenstand, kein Mensch (fest)
- [ ] Fertige Figuren kommen in eine Sammlung (fest)
- [ ] Bis zu drei Countdowns gleichzeitig (fest)
- [ ] Drei Figuren zum Start, gezeichnet aus Punkten und Linien wie Sternbilder (Vorschlag)
- [ ] Neue Teile warten, bis man die Figur antippt (Vorschlag)

**Glückskeks**

- [ ] Von 60 auf 365 Sprüche erweitern (Vorschlag). Bei täglichem Öffnen ab dem 1. Januar beginnen die Wiederholungen am 2. März.
- [ ] Behaltene Sprüche als Pinnwand statt als Liste (Vorschlag)

**Gewünscht, Umfang noch offen**

- [ ] **To-do-Liste.** Vorschlag: „Morgen wichtig“ mit höchstens drei Punkten, abends aufschreiben, am nächsten Abend abhaken. Ohne Uhrzeiten, Prioritäten und Erinnerungen.
- [ ] **Kalender.** Vorschlag: Merktage im Monatsblatt, nur Name und Datum. Daraus lässt sich ein Countdown starten. Termine mit Uhrzeit bleiben im iPhone-Kalender.

Beides kommt nur in diesen Meilenstein, wenn der Umfang bis Mitte Januar geklärt ist. Sonst rückt es nach hinten, damit der Countdown nicht wartet.

## Meilenstein 3: Sammlungen

**Bücherregal**

- [ ] Nur ausgelesene Bücher, getrennt vom täglichen Lesetracker (fest)
- [ ] „Total“ zählt die Bücher (fest)
- [ ] Buchdeckel mit Titel und Farbe (fest)
- [ ] Aufgeschlagenes Buch mit Sternen, drei Worten und Zitat (aus den Skizzen, vor dem Bau bestätigen)
- [ ] Eigenes Foto als Buchdeckel, freiwillig (Vorschlag)

**Zukunftsbriefe**

- [ ] Brief schreiben, Datum wählen, erst dann wieder öffnen (fest)
- [ ] Darstellung als Ballons, die näher kommen (Vorschlag)

Der Brief erscheint beim nächsten Öffnen der App. Eine Nachricht am Stichtag geht ohne Server nicht.

**Eigene Übersichten**

- [ ] Weitere Jahresraster selbst anlegen, zum Beispiel für Freunde (fest)
- [ ] Name, Farbe und zwei bis sechs Stufen frei wählbar (Vorschlag)

## Farben

- [ ] Weitere Farbschemata auswählen und einbauen (fest). Die Auswahl wird gesondert erarbeitet. Die Technik ist fertig und hängt von keinem Meilenstein ab.

## Vor jedem Meilenstein klären

| Frage | Spätestens |
|---|---|
| Kalender: wichtige Tage im Blick haben, zurückblicken oder Termine verwalten? | Mitte Januar |
| To-do-Liste: reichen drei Punkte für morgen? | Mitte Januar |
| Welche drei Figuren zuerst? | Mitte Januar |
| Gefallen Ballons für die Briefe? | Ende Februar |

## Bewusst nicht geplant

- **Zähler für Tage in Folge:** vorerst nicht. Er kann an schlechten Tagen Druck machen.
- **Automatische Buchcover:** Ein fremder Server würde erfahren, welche Bücher gelesen werden.
- **Mitteilungen der App selbst:** bräuchten einen Server. Der Kalendertermin ersetzt sie.
- **Terminverwaltung mit Uhrzeiten:** Das kann der iPhone-Kalender besser.
