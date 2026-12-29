// Zeichnungen für das Bücherregal: Holz, Zeichen der Reihen und Buchrücken.
import { h, svg } from './dom.js';
import { dicke, genreName } from './buecher.js';
// Leichte Maserung aus festen Zufallszahlen, damit das Holz bei jedem Öffnen gleich aussieht
export function holz(b, hoch, linien, saat) {
  let z = saat; const zu = () => (z = z * 16807 % 2147483647) / 2147483647;
  const maser = Array.from({ length: linien }, () => {
    const y = zu() * hoch, a = zu() * 5 - 2.5, c = zu() * 5 - 2.5, hell = zu() > .7, n = x => x.toFixed(1);
    return `<path d="M0 ${n(y)}C${b * .3 | 0} ${n(y + a)} ${b * .6 | 0} ${n(y + c)} ${b} ${n(y + a / 2)}" class="${hell ? 'maser-hell' : 'maser'}" stroke-width="${n(.6 + zu() * 1.3)}"/>`;
  }).join('');
  return svg(b, hoch, `0 0 ${b} ${hoch}`, `<path class="brett" d="M0 0h${b}v${hoch}H0z"/>${maser}`, 'holz');
}
const ZEICHEN = [
  'M16 25C16 17 11 15 7 17S3 24 7 24s4-5 1-5M16 25c0-8 5-10 9-8s4 7 0 7-4-5-1-5M16 25V10M16 10c-5-1-6-6-3-8 2 2 1 4 3 4s1-2 3-4c3 2 2 7-3 8M10 12c-3 0-4-2-3-4M22 12c3 0 4-2 3-4',
  'M16 25C16 19 4 21 4 14s8-6 7-1-5 2-4 0M16 25c0-6 12-4 12-11s-8-6-7-1 5 2 4 0M16 25V13M16 13c-4-3-4-8 0-11 4 3 4 8 0 11M16 9V7',
  'M16 23C7 18 5 10 9 7s7 1 7 5c0-4 3-8 7-5s2 11-7 16M9 7C4 4 1 8 3 11s5 1 4-1M23 7c5-3 8 1 6 4s-5 1-4-1M16 12c-2-4-2-7 0-10 2 3 2 6 0 10',
  'M21 4C13 2 7 8 9 15s10 9 14 4c-6 2-10-2-10-7s4-8 8-8M9 15c-4 1-7-1-6-4s4-2 3 0M23 19c4 0 6-3 5-6s-4-2-3 0M22 9l1 2 2 .5-2 1-1 2-1-2-2-1 2-.5z',
  'M16 25V3M16 3c-2 2-2 4 0 6 2-2 2-4 0-6M16 13C12 13 9 11 9 7s4-3 3-1M16 13c4 0 7-2 7-6s-4-3-3-1M16 20C10 21 4 19 4 14s5-4 4-1M16 20c6 1 12-1 12-6s-5-4-4-1',
];
export const zeichen = (nr, b, hoch) => svg(b, hoch, '0 0 32 26', `<path d="${ZEICHEN[nr - 1] ?? ZEICHEN[0]}"/>`, 'reihenzeichen');
// Kleine Unterschiede in Höhe und Lage, für jedes Buch immer dieselben
export const streuung = (text, n) => [...text].reduce((s, z) => (s * 31 + z.codePointAt(0)) % 9973, 7) % n;
export const hoehe = b => 136 + streuung(b.reihe ?? b.id, 6) * 2; // Bände einer Reihe sind gleich hoch
// Kürzt lange Titel und wählt die Schriftgröße, damit nichts abgeschnitten wird. Zwei Zeilen passen auf einen Rücken.
export function schriftbild(b) {
  const platz = hoehe(b) - (b.band ? 56 : 16), laengstes = Math.max(...b.titel.split(/[ -]/).map(w => w.length));
  const klein = b.titel.length * 7.4 > platz * 1.7 || laengstes * 7.8 > platz, max = Math.floor(platz / 6.2) * 2 - 3;
  return { klein, text: b.titel.length > max ? `${b.titel.slice(0, max - 2).trim()}…` : b.titel };
}
export const buchLabel = b => `${b.titel}, ${genreName(b.genre)}${b.reihe ? `, ${b.reihe} Band ${b.band}` : ''}`;
// Stehendes Buch. art ist 'button' im Regal und 'span' in der Vorschau.
export function ruecken(b, art = 'button', eig = {}) {
  const { klein, text } = schriftbild(b);
  return h(`${art}.regalbuch.steht`, { 'data-genre': b.genre, 'data-band': !!b.band, ...eig, stil: { width: `${dicke(b)}px`, height: `${hoehe(b)}px` } },
    b.band && zeichen(b.zeichen, 30, 25), h('span.titel', { 'data-klein': klein }, h('span', null, text)), b.band && h('span.band', { 'aria-hidden': 'true' }, String(b.band)));
}
// Liegendes Buch: Der Titel geht vor. Wird es eng, schrumpft erst die Schrift, dann entfällt das Zeichen der Reihe.
export function liegebild(b, breit) {
  const n = b.titel.length, rest = b.band ? 9 * String(b.band).length + 4 : 0, schritt = n * 6.2 > breit - 42 - rest ? 0 : breit < 125 ? 2 : 5; // lange Titel bekommen die volle Breite
  const einzug = streuung(b.id, 4) * schritt, breite = breit - 6 - einzug - streuung(b.titel, 3) * schritt, platz = breite - 12 - rest, mitZeichen = !!b.band && n * 6 <= platz - 29;
  return { einzug, breite, mitZeichen, klein: n * 7.2 > platz - (mitZeichen ? 29 : 0) };
}
export function liegend(b, breit, eig = {}) {
  const { einzug, breite, mitZeichen, klein } = liegebild(b, breit);
  return h('button.regalbuch.liegt', { 'data-genre': b.genre, ...eig, stil: { width: `${breite}px`, 'margin-left': `${einzug}px` } },
    mitZeichen && zeichen(b.zeichen, 25, 20), h('span.titel', { 'data-klein': klein }, b.titel), b.band && h('span.band', { 'aria-hidden': 'true' }, String(b.band)));
}
