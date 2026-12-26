// Tage, Stufen und das Speichern eines Eintrags.
import * as db from './db.js';
import { meldung } from './dom.js';
export const STIMMUNG = ['sehr gut', 'gut', 'ok', 'schlecht', 'sehr schlecht'];
const MIN = ['nicht', '1–15', '16–30', '31–45', '46–60', '60+'], SEITEN = ['nicht', '1–20', '21–40', '41–60', '61–100', '100+'];
export const TRACKER = {
  sport: { name: 'Sport', stufen: MIN, einheit: 'Minuten', kurz: 'Min.', farbe: 's', tat: 'Sport gemacht' },
  lesen: { name: 'Lesen', stufen: SEITEN, einheit: 'Seiten', kurz: 'S.', farbe: 'l', tat: 'gelesen' },
  lernen: { name: 'Lernen', stufen: MIN, einheit: 'Minuten', kurz: 'Min.', farbe: 'e', tat: 'gelernt' },
};
export const DABEI = ['Freunde', 'Sport', 'Familie', 'Schule', 'Musik'];
export const farbeStufe = (t, i) => i ? `var(--${TRACKER[t].farbe}${i})` : 'var(--none)';
export const stufeText = (t, i) => {
  const { stufen, einheit } = TRACKER[t];
  return i == null ? 'noch offen' : i === 0 ? 'nicht' : i === 5 ? `über ${stufen[5].replace('+', '')} ${einheit}` : `${stufen[i]} ${einheit}`;
};

const zwei = n => String(n).padStart(2, '0');
export const iso = d => `${d.getFullYear()}-${zwei(d.getMonth() + 1)}-${zwei(d.getDate())}`;
export const alsDatum = s => { const [j, m, t] = s.split('-').map(Number); return new Date(j, m - 1, t, 12); };
// Der Tag wechselt erst um 4 Uhr. Wer nach Mitternacht einträgt, landet noch beim Abend davor.
const TAGESWECHSEL = 4;
const tagVon = zeit => { const d = new Date(zeit); d.setHours(d.getHours() - TAGESWECHSEL); return iso(d); };
export const heute = () => tagVon(Date.now());
export const tageSeit = zeit => Math.round((alsDatum(heute()) - alsDatum(tagVon(zeit))) / 86400000); // Kalendertage, nicht 24 Stunden
export const versetzt = (s, n) => { const d = alsDatum(s); d.setDate(d.getDate() + n); return iso(d); };
export const MONATE = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const TAGE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
export const lang = s => { const d = alsDatum(s); return `${TAGE[d.getDay()]}, ${d.getDate()}. ${MONATE[d.getMonth()]}`; };

export const leer = datum => ({ datum, stimmung: null, dabei: [], sport: null, lesen: null, lernen: null, text: '', fotos: [], kreis: null });
export const istLeer = t => !t || (t.stimmung == null && !t.dabei.length && t.sport == null && t.lesen == null && t.lernen == null && !t.text.trim() && !t.fotos.length);
export const tagHolen = async datum => ({ ...leer(datum), ...await db.holen('tage', datum) });

// Schreibvorgänge laufen nacheinander, damit ein älterer Stand nie einen neueren überschreibt.
let kette = Promise.resolve();
export function anreihen(fn, leise = false) {
  const p = kette.then(fn);
  kette = p.catch(f => { if (leise) return; console.error(f); meldung(f?.name === 'QuotaExceededError' ? 'Nicht gespeichert: Der Speicher ist voll.' : 'Nicht gespeichert. Schließ die App und versuch es noch einmal.', 0); });
  return p;
}
export const fertigGeschrieben = () => kette;
// Schreibt nur die genannten Felder in den gespeicherten Stand. Ein ganzer Eintrag aus dem Bildschirm
// kann veraltet sein, etwa wenn im Hintergrund noch ein Foto dazukommt, und würde es überschreiben.
export function sichern(tag, ...felder) {
  const neu = structuredClone(Object.fromEntries(felder.map(f => [f, tag[f]])));
  return anreihen(async () => {
    const stand = { ...await tagHolen(tag.datum), ...neu, geaendert: Date.now() };
    await (istLeer(stand) ? db.loescheTag(stand.datum) : db.legeTag(stand));
  });
}
export const zufaellig = liste => liste.length ? liste[Math.floor(Math.random() * liste.length)] : null;
