// Fotos verkleinern. Dabei fallen auch versteckte Angaben wie der Aufnahmeort weg.
import * as db from './db.js';
import { anreihen, zufaellig, tagHolen, istLeer } from './tage.js';
const KANTE = 1600, ZIEL = 330000, MINI = 240;

async function lesen(datei) {
  const url = URL.createObjectURL(datei);
  try { const b = new Image(); b.src = url; await b.decode(); return b; } finally { setTimeout(() => URL.revokeObjectURL(url), 5000); }
}
const flaeche = (b, h) => { const c = document.createElement('canvas'); c.width = b; c.height = h; return c; };
const alsJpeg = (c, q) => new Promise((ok, nein) => c.toBlob(b => b ? ok(b) : nein(new Error('Bild nicht lesbar')), 'image/jpeg', q));

export async function verkleinern(datei) {
  const b = await lesen(datei), w = b.naturalWidth, h = b.naturalHeight;
  if (!w || !h) throw new Error('Bild nicht lesbar');
  const f = Math.min(1, KANTE / Math.max(w, h));
  const c = flaeche(Math.round(w * f), Math.round(h * f));
  c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
  let gross; for (const q of [.82, .7, .58, .46]) { gross = await alsJpeg(c, q); if (gross.size <= ZIEL) break; }
  const m = flaeche(MINI, MINI), s = Math.min(c.width, c.height);
  m.getContext('2d').drawImage(c, (c.width - s) / 2, (c.height - s) / 2, s, s, 0, 0, MINI, MINI);
  const klein = await alsJpeg(m, .75);
  const erg = { typ: 'image/jpeg', gross: await gross.arrayBuffer(), mini: await klein.arrayBuffer() };
  c.width = m.width = 0; // gibt den Bildspeicher auf dem iPhone sofort frei
  return erg;
}
// Beides liest erst den gespeicherten Eintrag und ändert dort nur die Fotos (siehe sichern in tage.js).
export const ablegen = (datum, b) => anreihen(async () => {
  const tag = await tagHolen(datum), id = crypto.randomUUID();
  if (tag.fotos.length >= 3) return;
  const fotos = [...tag.fotos, id];
  await db.legeFoto({ id, typ: b.typ, daten: b.gross }, { id, daten: b.mini }, { ...tag, fotos, kreis: zufaellig(fotos), geaendert: Date.now() });
});
export const hinzufuegen = async (datum, datei) => ablegen(datum, await verkleinern(datei));
export const entfernen = (datum, id) => anreihen(async () => {
  const tag = await tagHolen(datum), fotos = tag.fotos.filter(x => x !== id);
  const neu = { ...tag, fotos, kreis: tag.kreis === id ? zufaellig(fotos) : tag.kreis, geaendert: Date.now() };
  await db.loescheFoto(id, neu, istLeer(neu));
});
// Die Adresse wird freigegeben, sobald der Bildschirm wechselt (siehe weg.js).
export async function bild(id, art = 'mini') {
  const f = id && await db.holen(art, id);
  return f ? URL.createObjectURL(new Blob([f.daten], { type: 'image/jpeg' })) : null;
}
