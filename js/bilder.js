// Gezeichnete Bilder: Himmel, Sonne, Laufweg, Buch, Lernblatt, Keks, Kacheln der Sammlung. Farben kommen aus dem Farbschema.
import { h, svg } from './dom.js';
export const wolke = (links, oben, breite, sicht) => {
  const s = svg(breite, breite / 2, '0 0 100 50', '<path d="M20 48a16 16 0 0 1 0-32 24 24 0 0 1 45-5 19 19 0 0 1 18 37z" fill="#fff"/>', 'wolke');
  s.style.left = links; s.style.top = oben; s.style.opacity = sicht; return s;
};
export const huegel = () => {
  const s = svg(390, 170, '0 0 390 170', '<path class="f-h1" d="M0 62C70 20 130 26 190 52s130 14 200-18v136H0z"/><path class="f-h2" d="M0 92c60-30 120-22 180 0s140 16 210-22v100H0z"/><path class="f-base" d="M0 126c80-26 150-20 220-4s120 6 170-12v60H0z"/>', 'huegel');
  s.setAttribute('preserveAspectRatio', 'none'); return s;
};
const GESICHT = [
  ['M80 98v12M160 98v12', 'M72 142c17 38 79 38 96 0'], ['M80 98v12M160 98v12', 'M82 146c15 22 61 22 76 0'],
  ['M80 100v12M160 100v12', 'M88 156h64'], ['M80 102v12M160 102v12', 'M84 164c15-18 57-18 72 0'],
  ['M70 110c7 6 14 6 20 0M150 110c7 6 14 6 20 0', 'M88 170c12-22 52-22 64 0'],
];
// m: 0 (sehr gut) bis 4 (sehr schlecht), null = noch nicht gewählt
export function sonne(m) {
  const g = m == null ? ['M70 104c7 6 14 6 20 0M150 104c7 6 14 6 20 0', 'M96 152c10 10 38 10 48 0'] : GESICHT[m];
  const s = h('div.sonne', { 'data-m': m ?? 'offen' }, svg(140, 140, '0 0 240 240', g.map(d => `<path d="${d}"/>`).join(''), 'gesicht'));
  s.style.setProperty('--farbe', m == null ? 'var(--none)' : `var(--m${m})`);
  return s;
}
const WEG = 'M26 78C44 78 62 56 79 56S114 78 132 78 168 56 185 56 220 78 238 78 274 56 291 56';
export function laufweg(stufe) {
  const s = svg(318, 92, '0 0 318 92', `<path class="strasse" d="${WEG}"/>${stufe ? `<path class="gelaufen" d="${WEG}" pathLength="100" stroke-dasharray="${stufe * 20} 200"/>` : ''}`, 'weg');
  s.setAttribute('preserveAspectRatio', 'none'); return s;
}
export const nadel = (g, art) => svg(g, g * 1.25, '0 0 24 30', '<path d="M12 29C5 20 2 16 2 11a10 10 0 0 1 20 0c0 5-3 9-10 18z"/><circle cx="12" cy="11" r="4" fill="#fff"/>', `nadel ${art}`);
export function buch(r) {
  const d = [5, 14, 26, 40, 56, 72][r ?? 0], y = 134 - d; let linien = '';
  for (let i = y + 6; i < 132; i += 6) linien += `M20 ${i}h70`;
  return svg(104, 152, '0 0 104 152', `${r === 5 ? '<g class="seiten"><path d="M24 26l22-8 5 14-22 8z"/><path d="M58 12l22 3-3 15-22-3z"/><path d="M74 38l16 9-7 12-16-9z"/></g>' : ''}
<rect class="deckel" x="6" y="${y - 9}" width="92" height="9" rx="4.500"/><rect class="papier" x="12" y="${y}" width="82" height="${d}"/><path class="linien" d="${linien || 'M0 0'}"/>
<rect class="ruecken" x="6" y="${y - 9}" width="10" height="${d + 18}" rx="4.500"/><rect class="deckel" x="6" y="134" width="92" height="9" rx="4.500"/>`, `buch${r ? '' : ' blass'}`);
}
export function lernblatt(l) {
  const welle = y => `<path d="M30 ${y}${'q2.750 -5 5.500 0t5.500 0'.repeat(4)}"/>`;
  const zeilen = [[28, 40], [58, 70], [88, 100], [116, 128]].map((z, i) => `<g${(l ?? 0) > i ? '' : ' opacity=".14"'}>${z.map(welle).join('')}</g>`).join('');
  return svg(104, 152, '0 0 104 152', `${l === 5 ? '<rect class="zweites" x="46" y="22" width="50" height="112" rx="5" transform="rotate(9 71 78)"/>' : ''}<rect class="bogen" x="22" y="10" width="60" height="132" rx="6"/><g class="schrift">${zeilen}</g><g class="zahlen"><text x="17" y="38">15</text><text x="17" y="68">30</text><text x="17" y="98">45</text><text x="17" y="126">60</text></g>`, 'lernblatt');
}
export const keksGanz = () => svg(280, 220, '0 0 240 188', '<ellipse cx="120" cy="168" rx="92" ry="10" fill="#000" opacity=".08"/><g class="keks-koerper"><path d="M18 122C18 52 68 18 120 18s102 34 102 104c0 34-28 46-50 34-20-11-24-36-52-36s-32 25-52 36c-22 12-50 0-50-34z" fill="#F4CF9C"/><path d="M38 100C44 62 76 38 112 34" fill="none" stroke="#FBE6C6" stroke-width="9" stroke-linecap="round"/><path d="M120 18c-11 32-11 70 0 102M68 156c20-11 24-36 52-36s32 25 52 36" fill="none" stroke="#D7A263" stroke-width="5" stroke-linecap="round"/><path class="riss" pathLength="100" d="M118 18l9 20-15 16 12 18-13 18 9 32"/></g>');
const HALB = '<path d="M18 122C18 54 62 22 106 18l8 20-13 16 11 18-12 18 9 28c-22 5-24 28-41 38-22 12-50 0-50-34z" fill="#F4CF9C"/><path d="M38 100C44 66 68 46 92 38" fill="none" stroke="#FBE6C6" stroke-width="9" stroke-linecap="round"/><path d="M106 18l8 20-13 16 11 18-12 18 9 28" fill="none" stroke="#D7A263" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>';
export const keksOffen = () => svg(375, 240, '0 0 390 250', `<g class="haelfte">${HALB}</g><g transform="translate(390 0) scale(-1 1)"><g class="haelfte">${HALB}</g></g><g class="brocken" fill="#E3B77C"><circle cx="150" cy="196" r="5"/><circle cx="172" cy="214" r="3.500"/><circle cx="205" cy="200" r="4"/><circle cx="236" cy="212" r="5"/><circle cx="190" cy="184" r="3"/></g>`, 'keks-offen');

// Krümel und bunte Punkte, die beim Aufspringen aus dem Keks fliegen. Bewegung in css/stil.css, "steigen".
export const funken = () => h('div.funken', { 'aria-hidden': 'true' }, ...Array.from({ length: 30 }, (_, i) => {
  const kruemel = i % 5 < 2, zufall = (von, bis) => von + Math.random() * (bis - von);
  return h('i', { stil: {
    '--x': `${((i + .5) / 30 - .5) * 330 + zufall(-22, 22)}px`, '--hoch': `${zufall(kruemel ? -120 : -270, kruemel ? -40 : -90)}px`, '--tief': `${zufall(90, 130)}px`,
    '--g': `${zufall(kruemel ? 7 : 8, kruemel ? 15 : 14)}px`, '--rund': kruemel ? '40% 60% 55% 45%' : i % 3 ? '50%' : '2px', '--dreh': `${zufall(-400, 400)}deg`, '--dauer': `${zufall(.85, 1.35)}s`,
    '--f': kruemel ? (i % 2 ? '#E3B77C' : '#F4CF9C') : `var(--${['m0', 'm1', 'm3', 'd0', 'h2'][i % 5]})`,
  } });
}));

// Knopf auf "Heute", ohne Bodenschatten
export const keksKlein = () => svg(40, 29, '14 14 212 152', '<path d="M18 122C18 52 68 18 120 18s102 34 102 104c0 34-28 46-50 34-20-11-24-36-52-36s-32 25-52 36c-22 12-50 0-50-34z" fill="#F4CF9C"/><path d="M38 100C44 62 76 38 112 34" fill="none" stroke="#FBE6C6" stroke-width="9" stroke-linecap="round"/><path d="M120 18c-11 32-11 70 0 102M68 156c20-11 24-36 52-36s32 25 52 36" fill="none" stroke="#D7A263" stroke-width="7" stroke-linecap="round"/>');

// ---------- Kacheln der Sammlung, je 140 x 86 ----------
const kachel = inhalt => svg(140, 86, '0 0 140 86', inhalt);
const blaettchen = (x, y, w) => `<g transform="translate(${x} ${y}) rotate(${w} 42 16)"><rect width="84" height="32" rx="4" class="zettel-papier"/><path d="M10 11h64M10 19h42" class="zettel-zeile"/></g>`;
export const zettelBild = () => kachel(blaettchen(16, 6, -7) + blaettchen(38, 28, 5) + blaettchen(22, 50, -3));
// Das kleine Regal füllt sich mit den eigenen Büchern in der Farbe ihres Genres, bis die 18 gezeichneten Plätze belegt sind.
const STEHEND = [[7, 46, 7], [59, 82, 2], [91, 82, 4]], LIEGEND = [[112, 30, 3], [28, 82, 2]]; // x oder Mitte, Boden, Plätze
export function regalBild(genres) {
  const liste = [...genres]; let s = '';
  const jedes = (n, fn) => { for (let i = 0; i < n && liste.length; i++) s += fn(i, `class="buchfarbe" data-genre="${liste.shift()}"`); };
  for (const [x, unten, n] of STEHEND) jedes(n, (i, a) => { const hoch = 34 - i * 7 % 9; return `<rect x="${x + i * 11}" y="${unten - hoch}" width="10" height="${hoch}" rx="2" ${a}/>`; });
  for (const [mitte, unten, n] of LIEGEND) jedes(n, (i, a) => { const breit = 40 - i * 5 % 9; return `<rect x="${mitte - breit / 2}" y="${unten - 7 - i * 8}" width="${breit}" height="7" rx="2" ${a}/>`; });
  return kachel(`<rect width="140" height="86" rx="4" class="brett"/><path d="M4 4h80v42H4zM88 4h48v26H88zM4 50h48v32H4zM56 50h28v32H56zM88 34h48v48H88z" class="brett-tief"/>${s}`);
}
const ballon = (x, y, g, f) => `<g transform="translate(${x} ${y}) scale(${g})"><path d="M24 2C11 2 3 11 3 23c0 13 13 21 17 26h8c4-5 17-13 17-26C45 11 37 2 24 2z" fill="${f}"/><path d="M20 49l1 8M28 49l-1 8" class="ballon-strich"/><rect x="15" y="57" width="18" height="12" rx="2" class="ballon-korb"/><path d="M15 58l9 6 9-6" class="ballon-strich"/></g>`;
export const briefeBild = () => kachel(ballon(22, 9, 1.05, '#F79FB4') + ballon(82, 31, .75, '#96D3BE'));
