// Erfundene Bücher für das Testjahr im Testbereich. Genre, Name der Reihe oder null, Titel.
const LISTE = [
  ['fantasy', 'Nebelinsel', ['Nebelinsel', 'Das Lied der Klippen', 'Die gläserne Bucht', 'Salz und Schatten', 'Unter dem Moor']],
  ['fantasy', null, ['Windläufer', 'Fuchsfeuer', 'Tausend Türen', 'Drachenpost']],
  ['krimi', 'Rabenhof ermittelt', ['Der falsche Förster', 'Spuren im Schnee', 'Das leere Hotel', 'Zug nach Nirgendwo', 'Der dritte Schlüssel', 'Tinte und Lügen']],
  ['krimi', null, ['Der Fall Magnolia']],
  ['schule', null, ['Mathematik 8', 'Green Road 4', 'Biologie heute', 'Zeitreise 2', 'Weltatlas']],
  ['romantasy', 'Aschenkrone', ['Aschenkrone', 'Dornenthron', 'Der stumme König', 'Glut und Gold']],
  ['romance', null, ['Sommer in Lissabon', 'Nur ein Tanz', 'Immer wieder du']],
  ['romantasy', 'Mondhof', ['Mondhof', 'Sternenschwur', 'Silberne Nacht']],
  ['romance', null, ['Zwei wie Zimt', 'Briefe an Jonas', 'Verliebt in Chaos', 'Und dann wir']],
  ['krimi', null, ['Wer klopft um Mitternacht?', 'Kaltes Wasser']],
  ['fantasy', 'Wintergarten', ['Wintergarten', 'Frostlied', 'Das weiße Tor']],
  ['romantasy', null, ['Ein Kuss aus Rauch', 'Die Prinzessin im Exil']],
  ['romance', null, ['Haus am Kanal']],
  ['schule', null, ['Physik 8']],
  ['krimi', null, ['Der letzte Zeuge', 'Zimmer 13']],
  ['fantasy', null, ['Der Garten hinter Mitternacht']],
  ['romance', null, ['Als der Regen blieb']],
  ['romantasy', null, ['Herz aus Glas']],
  ['schule', null, ['Deutsch 8', 'Chemie Basis']],
  ['andere', null, ['Pasta für Anfänger', 'Hundert Knoten']],
];
export const TESTBUECHER = LISTE.flatMap(([genre, reihe, titel]) => titel.map((t, i) => ({ titel: t, genre, reihe, band: reihe && i + 1 })));
