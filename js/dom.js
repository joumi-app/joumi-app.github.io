// Kleine Helfer für die Oberfläche. Texte werden immer als Text eingesetzt, nie als HTML.
const NS = 'http://www.w3.org/2000/svg';
export function h(art, eig, ...kinder) {
  const [name, ...klassen] = art.split('.'), e = document.createElement(name || 'div');
  if (klassen.length) e.className = klassen.join(' ');
  for (const [k, v] of Object.entries(eig ?? {})) {
    if (v == null) continue;
    if (/^(aria|data)-/.test(k)) { e.setAttribute(k, v); continue; } // hier zählt auch "false"
    if (v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'stil') for (const [a, b] of Object.entries(v)) e.style.setProperty(a, b);
    else if (k === 'wert') e.value = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  if (name === 'button' && !e.hasAttribute('type')) e.type = 'button';
  e.append(...kinder.flat(3).filter(x => x != null && x !== false));
  return e;
}
// Nur für feste Zeichnungen aus dem Code, nie für Eingaben.
export function svg(breite, hoehe, kasten, inhalt, klasse = '', alt = '') {
  const s = document.createElementNS(NS, 'svg');
  for (const [k, v] of Object.entries({ width: breite, height: hoehe, viewBox: kasten })) s.setAttribute(k, v);
  if (klasse) s.setAttribute('class', klasse);
  if (alt) { s.setAttribute('role', 'img'); s.setAttribute('aria-label', alt); } else s.setAttribute('aria-hidden', 'true');
  s.innerHTML = inhalt;
  return s;
}
const I = {
  heute: '<circle cx="12" cy="12" r="4.2"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.400-1.400"/>',
  jahr: '<path d="M5 6h.01M12 6h.01M19 6h.01M5 12h.01M12 12h.01M19 12h.01M5 18h.01M12 18h.01M19 18h.01" stroke-width="4"/>',
  sammlung: '<path d="M4 11V9.500A4.500 4.500 0 0 1 8.500 5h7A4.500 4.500 0 0 1 20 9.500V11M4 11h16v8H4zM10.300 11v3.400h3.400V11"/>',
  meins: '<circle cx="12" cy="8.500" r="4"/><path d="M4.500 20c.6-4 3.700-6 7.500-6s6.900 2 7.500 6"/>',
  schloss: '<rect x="5" y="11" width="14" height="9" rx="3"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  laden: '<path d="M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 20h14"/>',
  schluessel: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l3 3"/>',
  kalender: '<rect x="4" y="5" width="16" height="15.500" rx="4"/><path d="M4 10h16M8.500 3v4M15.500 3v4"/>',
  farben: '<path d="M12 3.500a8.500 8.500 0 1 0 0 17c1.500 0 2-1 1.600-2.200-.5-1.500.4-2.800 2-2.800h2.100c1.800 0 2.800-1.400 2.800-3.300 0-4.900-3.900-8.700-8.500-8.700z"/><path d="M8 11h.01M11 7.500h.01M15.500 8.500h.01" stroke-width="2.800"/>',
  links: '<path d="M15 5l-7 7 7 7"/>', rechts: '<path d="M9 5l7 7-7 7"/>', plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  kamera: '<path d="M4 8.500h3.500L9 6h6l1.500 2.500H20a1 1 0 0 1 1 1V18a1.500 1.500 0 0 1-1.500 1.500h-15A1.500 1.500 0 0 1 3 18V9.500a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.500" r="3.500"/>',
  herz: '<path d="M12 20C6 15.500 3.500 12.500 3.500 9A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8.500 2c0 3.500-2.500 6.500-8.500 11z"/>',
  haken: '<path d="M5 12.500l4.500 4.500L19 7"/>', teilen: '<path d="M12 15V4M8 7.500L12 3.500l4 4M7 11H5.500v9h13v-9H17"/>',
  Freunde: '<circle cx="9" cy="8.500" r="3.200"/><path d="M3.500 19c0-3.500 2.500-5.500 5.500-5.500s5.500 2 5.500 5.500M15.500 5.600a3 3 0 0 1 0 5.800M17.500 14c2 .7 3.200 2.500 3.200 5"/>',
  Sport: '<circle cx="12" cy="12" r="8.500"/><path d="M5.500 6.500c4 3 4 8 0 11M18.500 6.500c-4 3-4 8 0 11"/>',
  Familie: '<path d="M4 11.500L12 5l8 6.500M6.500 10v9h11v-9"/>',
  Schule: '<path d="M6 9a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v9a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2zM9.500 5V3.500h5V5M6 14h12M10.500 14v2h3v-2"/>',
  Musik: '<path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>',
};
export const ic = (name, g = 22) => svg(g, g, '0 0 24 24', I[name], 'ic');

let zeit;
export function meldung(text, dauer = 3500) {
  document.querySelector('.meldung')?.remove(); clearTimeout(zeit);
  const m = h('div.meldung', { 'data-bleibt': !dauer, role: 'status', onclick: () => m.remove() }, text);
  document.querySelector('#geraet').append(m);
  if (dauer) zeit = setTimeout(() => m.remove(), dauer);
}
// Blatt, das von unten kommt. bauen(zu, halten) liefert den Inhalt. halten(true) verhindert das Schließen, solange etwas läuft.
export function blatt(titel, bauen) {
  let fest = false;
  const vorher = document.activeElement;
  document.querySelector('.meldung[data-bleibt=false]')?.remove();
  const zu = () => { huelle.remove(); document.removeEventListener('keydown', taste); vorher?.focus?.({ preventScroll: true }); };
  const taste = e => { if (e.key === 'Escape' && !fest) zu(); };
  const halten = an => { fest = an; kreuz.hidden = an; huelle.toggleAttribute('data-fest', an); };
  const inhalt = h('div.blatt-inhalt'), kreuz = h('button.rund', { 'aria-label': 'Schließen', onclick: zu }, ic('x', 20));
  const kasten = h('section.blatt', { role: 'dialog', 'aria-modal': 'true', 'aria-label': titel, tabindex: '-1' },
    h('header', null, h('h2', null, titel), kreuz), inhalt);
  const huelle = h('div.huelle', { onclick: e => { if (e.target === huelle && !fest) zu(); } }, kasten);
  inhalt.append(...[bauen(zu, halten)].flat().filter(Boolean));
  document.querySelector('#geraet').append(huelle);
  document.addEventListener('keydown', taste);
  kasten.focus({ preventScroll: true });
  return zu;
}
// Kopfzeile der Bildschirme ohne untere Leiste. links ist ein Knopf oder null.
export const vollKopf = (titel, links, raus) => h('header.vollkopf', null, h('span', null, links), h('h1', null, titel), h('button.rund.weiss', { 'aria-label': 'Schließen', onclick: raus }, ic('x', 20)));
export const gehaltene = () => document.querySelectorAll('.huelle[data-fest]');
export const blaetterZu = () => document.querySelectorAll('.huelle:not([data-fest]), .grossbild').forEach(x => x.remove());
