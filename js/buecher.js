// Bücherregal: Genres, Maße der Fächer und die Regeln, wo ein Buch stehen kann. Jedes Buch merkt sich sein Fach und seinen Platz darin.
import * as db from './db.js';
import { anreihen, heute } from './tage.js';
// Farben dazu stehen in css/farben.css als --g-…
export const GENRES = [{ id: 'romance', name: 'Romance' }, { id: 'fantasy', name: 'Fantasy' }, { id: 'romantasy', name: 'Romantasy' }, { id: 'krimi', name: 'Thriller/Krimi' }, { id: 'schule', name: 'Schulbuch' }, { id: 'andere', name: 'Andere' }];
export const genreName = id => GENRES.find(g => g.id === id)?.name ?? 'Andere';

// ---------- Regal ----------
// Ein Regalteil ist 334 x 534 Punkte groß. Drei Teile mit ungleichen Fächern wechseln sich ab: x, y, Breite, Höhe, 1 = Bücher liegen.
export const TEIL = { b: 334, h: 534, rand: 41 };
const TEILE = [
  [[8, 8, 196, 160], [212, 8, 114, 76, 1], [212, 92, 114, 76, 1], [8, 176, 318, 156], [8, 340, 136, 186, 1], [152, 340, 174, 186]],
  [[8, 8, 150, 104, 1], [8, 120, 150, 170], [166, 8, 160, 190], [166, 206, 160, 84, 1], [8, 298, 318, 150], [8, 456, 159, 70, 1], [175, 456, 151, 70, 1]],
  [[8, 8, 318, 170], [8, 186, 120, 150, 1], [136, 186, 190, 150], [8, 344, 198, 182], [214, 344, 112, 87, 1], [214, 439, 112, 87, 1]],
];
export const faecher = teil => TEILE[teil % 3].map(([x, y, b, h, liegt], i) => ({ id: `${teil}.${i}`, x, y, b, h, liegt: !!liegt }));
export const fachVon = id => { const [t, i] = id.split('.').map(Number); return faecher(t)[i]; };
export const imFach = (alle, fach) => alle.filter(b => b.fach === fach).sort((a, b) => a.platz - b.platz);
export const dicke = b => b.titel.length > (b.band ? 11 : 15) ? 39 : 33;
export const STAPEL = 26; // Höhe eines liegenden Buchs samt Fuge
export function passt(fach, liste) {
  const f = fachVon(fach);
  return f.liegt ? liste.length * STAPEL <= f.h - 4 : liste.reduce((s, b) => s + dicke(b) + 1, -1) <= f.b - 6;
}
// Ist kein Fach mehr leer, kommt rechts ein Teil dazu. So bleibt immer Platz zum Umsortieren.
export function anzahlTeile(alle) {
  const n = Math.max(2, ...alle.map(b => Number(b.fach.split('.')[0]) + 1)), belegt = new Set(alle.map(b => b.fach));
  return Array.from({ length: n }, (_, t) => faecher(t)).flat().some(f => !belegt.has(f.id)) ? n : n + 1;
}
const alleFaecher = alle => Array.from({ length: anzahlTeile(alle) }, (_, t) => faecher(t)).flat();
export const nachBand = (a, b) => a.band - b.band || a.erstellt - b.erstellt;

// Stellt Bücher in ein Fach, vor das Buch "vor" oder ans Ende. Gibt die neue Liste zurück oder null, wenn der Platz nicht reicht.
export function umstellen(alle, ids, fach, vor = null) {
  if (ids.includes(vor)) return alle;
  const gruppe = ids.map(id => alle.find(b => b.id === id)), im = imFach(alle.filter(b => !ids.includes(b.id)), fach);
  if (!passt(fach, [...im, ...gruppe])) return null;
  const i = vor ? im.findIndex(b => b.id === vor) : im.length, neu = new Map([...im.slice(0, i), ...gruppe, ...im.slice(i)].map((b, platz) => [b.id, platz]));
  return alle.map(b => neu.has(b.id) && (b.fach !== fach || b.platz !== neu.get(b.id)) ? { ...b, fach, platz: neu.get(b.id) } : b);
}
// Innerhalb des Fachs einen Schritt weiter, d = -1 oder 1
export function schritt(alle, ids, d) {
  const erstes = alle.find(b => b.id === ids[0]), im = imFach(alle, erstes.fach);
  if (!ids.every(id => im.some(b => b.id === id))) return alle; // die Reihe ist auf mehrere Fächer verteilt
  const rest = im.filter(b => !ids.includes(b.id)), davor = im.slice(0, im.findIndex(b => ids.includes(b.id))).length, ziel = Math.max(0, Math.min(rest.length, davor + d));
  return umstellen(alle, ids, erstes.fach, rest[ziel]?.id) ?? alle;
}
// Platz für ein neues Buch: Bände einer Reihe stehen nebeneinander, sonst zu Büchern desselben Genres, sonst in ein leeres Fach.
// Vorhandene Bücher werden nie verschoben.
export function platzFinden(alle, buch) {
  const reihe = buch.reihe ? alle.filter(b => b.reihe === buch.reihe).sort(nachBand) : [], frei = f => passt(f.id, [...imFach(alle, f.id), buch]);
  const davor = reihe.findLast(b => b.band <= buch.band), danach = reihe.find(b => b.band > buch.band), alles = alleFaecher(alle);
  if (davor && frei({ id: davor.fach })) { const im = imFach(alle, davor.fach); return { fach: davor.fach, vor: im[im.indexOf(davor) + 1]?.id ?? null }; }
  if (danach && frei({ id: danach.fach })) return { fach: danach.fach, vor: danach.id };
  const leer = f => !alle.some(b => b.fach === f.id), gleich = f => alle.some(b => b.fach === f.id && b.genre === buch.genre);
  const hier = alles.findIndex(f => f.id === (davor ?? danach)?.fach), weiter = hier < 0 ? [] : [...alles.slice(hier + 1), ...alles.slice(0, hier).reverse()];
  const fach = weiter.find(frei) ?? (buch.reihe ? alles.find(f => leer(f) && !f.liegt) : null) ?? alles.find(f => gleich(f) && frei(f)) ?? alles.find(leer);
  return { fach: fach.id, vor: null };
}

// ---------- Speichern ----------
export const buecher = async () => (await db.alle('buecher')).sort((a, b) => a.erstellt - b.erstellt);
export const reihen = alle => [...new Map(alle.filter(b => b.reihe).map(b => [b.reihe, b])).values()].reverse(); // je ein Buch pro Reihe, die jüngste zuerst
const geaendert = (alt, neu) => neu.filter(b => !alt.includes(b));
// Nur Fach und Platz schreiben, damit ein Umsortieren nie Sterne oder Zitat überschreibt.
export const stellenSichern = (alt, neu) => anreihen(async () => {
  const stand = new Map((await db.alle('buecher')).map(b => [b.id, b]));
  await db.legeBuecher(geaendert(alt, neu).filter(b => stand.has(b.id)).map(b => ({ ...stand.get(b.id), fach: b.fach, platz: b.platz })));
});
export const felderSichern = (id, felder) => anreihen(async () => { const b = await db.holen('buecher', id); if (b) await db.legeBuecher([{ ...b, ...felder }]); });
// Fünf Zeichen für Reihen. Eine neue Reihe bekommt das bisher seltenste.
export const neuesZeichen = alle => { const oft = [0, 0, 0, 0, 0]; for (const r of reihen(alle)) oft[r.zeichen - 1]++; return oft.indexOf(Math.min(...oft)) + 1; };
const sauber = ({ titel, reihe, band, genre }, alle) => {
  const r = reihe?.trim() || null;
  return { titel: titel.trim(), genre, reihe: r, band: r ? band : null, zeichen: r ? alle.find(b => b.reihe === r)?.zeichen ?? neuesZeichen(alle) : null };
};
export const eintragen = (daten, id = crypto.randomUUID(), erstellt = Date.now()) => anreihen(async () => {
  const alle = await buecher(), b = { id, ...sauber(daten, alle), stern: 0, von: '', bis: daten.bis ?? heute(), zitat: '', seit: heute(), erstellt, fach: '', platz: 0 };
  const { fach, vor } = platzFinden(alle, b);
  await db.legeBuecher(geaendert(alle, umstellen([...alle, b], [b.id], fach, vor)));
  return b.id;
});
// Titel, Reihe oder Genre ändern. Das Buch bleibt stehen, außer es gehört jetzt zu einer anderen Reihe oder passt nicht mehr ins Fach.
export const aendern = (id, daten) => anreihen(async () => {
  const alle = await buecher(), alt = alle.find(b => b.id === id);
  if (!alt) return;
  const andere = alle.filter(x => x.id !== id), b = { ...alt, ...sauber(daten, andere) };
  if (b.reihe === alt.reihe) b.zeichen = alt.zeichen;
  if ((!b.reihe || b.reihe === alt.reihe) && passt(alt.fach, [...imFach(andere, alt.fach), b])) return db.legeBuecher([b]);
  const { fach, vor } = platzFinden(andere, b);
  await db.legeBuecher(geaendert(andere, umstellen([...andere, b], [id], fach, vor)));
});
export const loeschen = id => anreihen(() => db.loescheBuch(id));
