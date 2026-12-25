// Verschlüsselung der Sicherung. Ein zufälliger Datenschlüssel verschlüsselt den Inhalt (AES-GCM, 256 Bit).
// Er liegt in jeder Datei, verpackt mit dem Wiederherstellungsschlüssel. Ohne diesen bleibt die Datei zu.
const enc = new TextEncoder();
export const RUNDEN = 600000;
export const zufall = n => crypto.getRandomValues(new Uint8Array(n));
export const b64 = u => btoa(String.fromCharCode(...u));
export const vonB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

async function ableiten(geheim, salz, runden, zweck) {
  const k = await crypto.subtle.importKey('raw', enc.encode(geheim), 'PBKDF2', false, ['deriveKey', 'deriveBits']);
  const p = { name: 'PBKDF2', hash: 'SHA-256', salt: salz, iterations: runden };
  return zweck === 'bits' ? new Uint8Array(await crypto.subtle.deriveBits(p, k, 256))
    : crypto.subtle.deriveKey(p, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function verpacken(geheim, salz, daten) {
  const iv = zufall(12), k = await ableiten(geheim, salz, RUNDEN);
  return { iv: b64(iv), ct: b64(new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, k, daten))) };
}
async function auspacken(geheim, kopf, paket) {
  const k = await ableiten(geheim, vonB64(kopf.salz), kopf.runden);
  try { return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: vonB64(paket.iv) }, k, vonB64(paket.ct))); }
  catch { return null; }
}

const ZEICHEN = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // ohne I, O, 0, 1, weil sie sich beim Abschreiben verwechseln lassen
const neuerText = () => [...zufall(16)].map(x => ZEICHEN[x % 32]).join('').match(/.{4}/g).join('-');
export const pur = s => s.toUpperCase().replace(/[^A-Z0-9]/g, '');

// Wird einmal bei der Einrichtung erzeugt. "text" ist der Wiederherstellungsschlüssel zum Aufschreiben.
export async function neuerSchluessel() {
  const daten = zufall(32), text = neuerText(), salz = zufall(16);
  return { daten: b64(daten), text, salz: b64(salz), runden: RUNDEN, paket: await verpacken(pur(text), salz, daten) };
}
// Gibt den Datenschlüssel zurück oder null, wenn der Wiederherstellungsschlüssel nicht passt.
export const aufschliessen = (eingabe, kopf) => auspacken(pur(eingabe), kopf, kopf.paket);
export const datenSchluessel = roh => crypto.subtle.importKey('raw', roh, 'AES-GCM', false, ['encrypt', 'decrypt']);

// Code-Sperre: gespeichert wird nur eine Prüfsumme, nicht der Code.
export async function codePruefwert(code, salz = b64(zufall(16))) {
  return { salz, summe: b64(await ableiten(code, vonB64(salz), 150000, 'bits')) };
}
export const codeStimmt = async (code, w) => (await codePruefwert(code, w.salz)).summe === w.summe;
