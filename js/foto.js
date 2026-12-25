// Fotos verkleinern. Dabei fallen auch versteckte Angaben wie der Aufnahmeort weg.
import * as db from './db.js';
import { anreihen, zufaellig } from './tage.js';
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
export async function hinzufuegen(tag, datei) {
  const b = await verkleinern(datei), id = crypto.randomUUID();
  return anreihen(async () => {
    if (tag.fotos.length >= 3) return;
    const fotos = [...tag.fotos, id], neu = { ...tag, fotos, kreis: zufaellig(fotos), geaendert: Date.now() };
    await db.legeFoto({ id, typ: b.typ, daten: b.gross }, { id, daten: b.mini }, neu);
    tag.fotos = fotos; tag.kreis = neu.kreis;
  });
}
export const entfernen = (tag, id, istLeer) => anreihen(async () => {
  const fotos = tag.fotos.filter(x => x !== id), kreis = tag.kreis === id ? zufaellig(fotos) : tag.kreis;
  const neu = { ...tag, fotos, kreis, geaendert: Date.now() };
  await db.loescheFoto(id, neu, istLeer(neu));
  tag.fotos = fotos; tag.kreis = kreis;
});
// Die Adresse wird freigegeben, sobald der Bildschirm wechselt (siehe weg.js).
export async function bild(id, art = 'mini') {
  const f = id && await db.holen(art, id);
  return f ? URL.createObjectURL(new Blob([f.daten], { type: 'image/jpeg' })) : null;
}
