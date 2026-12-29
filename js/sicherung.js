// Sicherungsdatei (.joumi)
// "JOUMI1\n\0" | Länge Kopf (u32) | Kopf als JSON | Blöcke
// Block: Länge (u32) | IV (12) | AES-GCM. Block 0 = Einträge, danach ein Block pro Foto.
// Nummer und Endmarke jedes Blocks sind mitgesichert, daher fallen fehlende, vertauschte oder abgeschnittene Teile auf.
import * as db from './db.js';
import { anreihen } from './tage.js';
import { datenSchluessel, vonB64, b64, zufall, aufschliessen } from './krypto.js';
const enc = new TextEncoder(), dec = new TextDecoder();
const MARKE = enc.encode('JOUMI1\n\0');
const u32 = n => { const b = new Uint8Array(4); new DataView(b.buffer).setUint32(0, n); return b; };
const lies32 = b => new DataView(b.buffer, b.byteOffset, 4).getUint32(0);
// Stand des Inhalts: 1 bis Version 0.6, 2 mit Countdowns (0.7), 3 mit Büchern (0.8). Ältere Dateien laden immer, neuere lehnt die App ab, statt etwas wegzulassen.
const STAND = 3;
export class Fehler extends Error { constructor(art, text) { super(text); this.art = art; } }

// Testbereich und Tagebuch nehmen nur ihre eigenen Dateien an. Sonst läge der echte Schlüssel im Testbereich, der keinen Code hat.
function herkunft(ausTest) {
  if (ausTest === db.TEST) return;
  throw new Fehler('herkunft', ausTest ? 'Diese Datei stammt aus dem Testbereich und passt nur dort' : 'Das ist eine echte Sicherung. Lade sie in deinem Tagebuch, nicht im Testbereich');
}

async function siegel(kopf, nr, letzter) {
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', kopf)), a = new Uint8Array(37);
  a.set(h); a.set(u32(nr), 32); a[36] = letzter ? 1 : 0; return a;
}

export async function erstellen(fortschritt = () => {}) {
  const s = await db.wert('schluessel');
  if (!s) throw new Fehler('schluessel', 'Es gibt noch keinen Wiederherstellungsschlüssel');
  const [tage, kekse, countdowns, buecher, eigene] = await Promise.all([db.alle('tage'), db.alle('kekse'), db.alle('countdowns'), db.alle('buecher'), db.wert('eigene')]);
  // Sollte je ein Foto im Speicher fehlen, darf das die Sicherung des Rests nicht verhindern.
  const da = new Set(await db.alleIds('fotos'));
  const erwartet = tage.flatMap(t => t.fotos ?? []), ids = erwartet.filter(id => da.has(id));
  for (const t of tage) {
    t.fotos = (t.fotos ?? []).filter(id => da.has(id));
    if (!t.fotos.includes(t.kreis)) t.kreis = t.fotos[0] ?? null;
  }
  const kopf = enc.encode(JSON.stringify({ v: STAND, test: db.TEST, erstellt: new Date().toISOString(), salz: s.salz, runden: s.runden, paket: s.paket, fotos: ids.length }));
  const key = await datenSchluessel(vonB64(s.daten));
  const teile = [new Blob([MARKE, u32(kopf.length), kopf])];
  const block = async (klar, nr) => {
    const iv = zufall(12);
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: await siegel(kopf, nr, nr === ids.length) }, key, klar);
    teile.push(new Blob([u32(ct.byteLength), iv, ct]));
  };
  await block(enc.encode(JSON.stringify({ tage, kekse, countdowns, buecher, eigene: eigene ?? [], schluessel: s.text })), 0);
  for (let i = 0; i < ids.length; i++) {
    const [f, m] = await Promise.all([db.holen('fotos', ids[i]), db.holen('mini', ids[i])]);
    if (!f || !m) throw new Fehler('foto', 'Ein Foto fehlt im Speicher');
    const info = enc.encode(JSON.stringify({ id: f.id, typ: f.typ, mini: m.daten.byteLength }));
    const klar = new Uint8Array(4 + info.length + m.daten.byteLength + f.daten.byteLength);
    klar.set(u32(info.length)); klar.set(info, 4);
    klar.set(new Uint8Array(m.daten), 4 + info.length); klar.set(new Uint8Array(f.daten), 4 + info.length + m.daten.byteLength);
    await block(klar, i + 1);
    fortschritt((i + 1) / ids.length);
  }
  const datei = new File(teile, `joumi-${datumHeute()}.joumi`, { type: 'application/octet-stream' });
  return { datei, tage: tage.length, fotos: ids.length, sprueche: behalten(kekse), countdowns: countdowns.length, buecher: buecher.length, fehlend: erwartet.length - ids.length };
}
const behalten = kekse => kekse.filter(k => k.behalten).length;
const datumHeute = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-'); };
const stueck = async (datei, von, laenge) => {
  if (von + laenge > datei.size) throw new Fehler('defekt', 'Die Datei ist unvollständig');
  return new Uint8Array(await datei.slice(von, von + laenge).arrayBuffer());
};

export async function kopfLesen(datei) {
  const a = datei.size < 12 ? null : await stueck(datei, 0, 12);
  if (!a || MARKE.some((x, i) => a[i] !== x)) throw new Fehler('fremd', 'Das ist keine Joumi-Sicherung');
  const n = lies32(a.subarray(8));
  if (n > 100000) throw new Fehler('defekt', 'Die Datei ist beschädigt');
  const roh = await stueck(datei, 12, n);
  let kopf; try { kopf = JSON.parse(dec.decode(roh)); } catch { throw new Fehler('defekt', 'Die Datei ist beschädigt'); }
  if (kopf.test != null) herkunft(kopf.test);
  return { roh, kopf, ab: 12 + n };
}

// Die alten Einträge bleiben unberührt, bis jedes Foto geprüft und gespeichert ist. Bis dahin lässt sich das Laden mit signal abbrechen.
export async function laden(datei, geheim, fortschritt = () => {}, signal = null) {
  const weiter = () => { if (signal?.aborted) throw new Fehler('abbruch', 'Abgebrochen'); };
  const { roh, kopf, ab } = await kopfLesen(datei);
  if (!(kopf.v <= STAND)) throw new Fehler('neu', 'Die Sicherung stammt aus einer neueren Version. Öffne Joumi noch einmal, damit es sich aktualisiert');
  const daten = await aufschliessen(geheim, kopf);
  if (!daten) throw new Fehler('schluessel', 'Dieser Wiederherstellungsschlüssel passt nicht zu der Datei');
  const key = await datenSchluessel(daten);
  const vorher = new Set(await db.alleIds('fotos')), neu = [];
  let pos = ab, inhalt;
  try {
    for (let nr = 0; nr <= kopf.fotos; nr++) {
      weiter();
      const n = lies32(await stueck(datei, pos, 4)), b = await stueck(datei, pos + 4, 12 + n);
      pos += 16 + n;
      let klar;
      try { klar = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12), additionalData: await siegel(roh, nr, nr === kopf.fotos) }, key, b.subarray(12))); }
      catch { throw new Fehler('defekt', 'Die Datei ist beschädigt'); }
      if (nr === 0) {
        inhalt = JSON.parse(dec.decode(klar));
        // Dateien bis Version 0.5 tragen kein Kennzeichen. Testdaten verraten sich dort an ihren Fotos.
        if (kopf.test == null) herkunft(inhalt.tage.some(t => t.fotos?.some(id => id.startsWith('test-'))));
        continue;
      }
      const li = lies32(klar), info = JSON.parse(dec.decode(klar.subarray(4, 4 + li))), m = 4 + li;
      if (!vorher.has(info.id)) {
        await db.legeFoto({ id: info.id, typ: info.typ, daten: klar.slice(m + info.mini).buffer }, { id: info.id, daten: klar.slice(m, m + info.mini).buffer });
        neu.push(info.id);
      }
      fortschritt(nr / kopf.fotos);
    }
    weiter();
  } catch (f) {
    for (const id of neu) await db.verwirfFoto(id).catch(() => {});
    throw f;
  }
  const { salz, runden, paket } = kopf, { countdowns = [], buecher = [] } = inhalt; // fehlen in Dateien älterer Versionen
  await anreihen(() => db.ersetzeAlles({
    tage: inhalt.tage, kekse: inhalt.kekse, countdowns, buecher,
    werte: { eigene: inhalt.eigene, letzteSicherung: Date.parse(kopf.erstellt), schluessel: { daten: b64(daten), text: inhalt.schluessel, salz, runden, paket, test: db.TEST } },
  }), true);
  return { tage: inhalt.tage.length, fotos: kopf.fotos, sprueche: behalten(inhalt.kekse), countdowns: countdowns.length, buecher: buecher.length };
}
