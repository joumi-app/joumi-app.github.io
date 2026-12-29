// Kleiner Ersatz für den Browserspeicher (IndexedDB), damit die Tests ohne Browser und ohne Bibliotheken laufen.
// Er kann nur, was js/db.js braucht. Das Verhalten auf dem iPhone ersetzt er nicht.
// Name der Datenbank → { v: Stufe, lager: Map, offen: letzte Verbindung }
const speicher = new Map(), spaeter = fn => setTimeout(fn, 0), fehler = name => Object.assign(new Error(name), { name });
function lager(d, name) {
  const l = d.lager.get(name), id = (v, k) => l.pfad ? v[l.pfad] : k, frage = result => ({ result: structuredClone(result) });
  if (!l) throw fehler('NotFoundError');
  return {
    get: k => frage(l.daten.get(k)), getAll: () => frage([...l.daten.values()]), getAllKeys: () => frage([...l.daten.keys()].sort()),
    put: (v, k) => { l.daten.set(id(v, k), structuredClone(v)); return frage(); },
    delete: k => { l.daten.delete(k); return frage(); }, clear: () => { l.daten.clear(); return frage(); },
  };
}
const anlegen = (d, n, o) => { if (d.lager.has(n)) throw fehler('ConstraintError'); d.lager.set(n, { pfad: o?.keyPath, daten: new Map() }); };
globalThis.indexedDB = {
  open(name, version) {
    const r = {};
    spaeter(() => {
      const d = speicher.get(name) ?? { v: 0, lager: new Map() }, alt = d.v, neu = version ?? (alt || 1);
      if (neu < alt) { r.error = fehler('VersionError'); return r.onerror(); }
      speicher.set(name, d); d.v = neu;
      r.result = d.offen = { createObjectStore: (n, o) => anlegen(d, n, o), close() {},
        transaction: namen => { const t = { objectStore: n => { if (!namen.includes(n)) throw fehler('NotFoundError'); return lager(d, n); } }; for (const n of namen) lager(d, n); spaeter(() => t.oncomplete()); return t; } };
      if (neu > alt) r.onupgradeneeded({ oldVersion: alt });
      r.onsuccess();
    });
    return r;
  },
  deleteDatabase(name) { const r = {}; speicher.delete(name); spaeter(() => r.onsuccess()); return r; },
};
export const leerRaeumen = () => { for (const d of speicher.values()) for (const l of d.lager.values()) l.daten.clear(); };
// Datenbank einer früheren Version, bevor die App startet. inhalt: { lager: { pfad, daten: [[schluessel, wert], …] } }
export function vorbelegen(name, v, inhalt) {
  speicher.set(name, { v, lager: new Map(Object.entries(inhalt).map(([n, { pfad, daten = [] }]) => [n, { pfad, daten: new Map(daten) }])) });
}
export const stufe = name => speicher.get(name).v;
// Tut so, als hätte eine spätere Version der App die Datenbank erweitert.
export function spaetereVersion(name, v, lagerName) { const d = speicher.get(name); d.v = v; anlegen(d, lagerName, { keyPath: 'id' }); d.offen.onversionchange(); }
// adresse ist '' für das Tagebuch und '?test' für den Testbereich. wurzel zeigt auf den Ordner der App.
export async function app(adresse = '', wurzel = '../') {
  globalThis.location = { search: adresse };
  const lade = f => import(new URL(`${wurzel}js/${f}.js`, import.meta.url));
  const [db, tage, foto, sicherung, krypto, countdown, buecher] = await Promise.all(['db', 'tage', 'foto', 'sicherung', 'krypto', 'countdown', 'buecher'].map(lade));
  return { db, tage, foto, sicherung, krypto, countdown, buecher };
}
export const bildDaten = n => ({ typ: 'image/jpeg', gross: new Uint8Array(500).fill(n).buffer, mini: new Uint8Array(50).fill(n).buffer });
