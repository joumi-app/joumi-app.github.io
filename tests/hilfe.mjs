// Kleiner Ersatz für den Browserspeicher (IndexedDB), damit die Tests ohne Browser und ohne Bibliotheken laufen.
// Er kann nur, was js/db.js braucht. Das Verhalten auf dem iPhone ersetzt er nicht.
const speicher = new Map(), spaeter = fn => setTimeout(fn, 0);
function lager(d, name) {
  const l = d.get(name), id = (v, k) => l.pfad ? v[l.pfad] : k, frage = result => ({ result: structuredClone(result) });
  return {
    get: k => frage(l.daten.get(k)), getAll: () => frage([...l.daten.values()]), getAllKeys: () => frage([...l.daten.keys()].sort()),
    put: (v, k) => { l.daten.set(id(v, k), structuredClone(v)); return frage(); },
    delete: k => { l.daten.delete(k); return frage(); }, clear: () => { l.daten.clear(); return frage(); },
  };
}
globalThis.indexedDB = {
  open(name) {
    const r = {};
    spaeter(() => {
      const neu = !speicher.has(name); if (neu) speicher.set(name, new Map());
      const d = speicher.get(name);
      r.result = { createObjectStore: (n, o) => d.set(n, { pfad: o?.keyPath, daten: new Map() }), close() {},
        transaction: () => { const t = { objectStore: n => lager(d, n) }; spaeter(() => t.oncomplete()); return t; } };
      if (neu) r.onupgradeneeded();
      r.onsuccess();
    });
    return r;
  },
  deleteDatabase(name) { const r = {}; speicher.delete(name); spaeter(() => r.onsuccess()); return r; },
};
export const leerRaeumen = () => { for (const d of speicher.values()) for (const l of d.values()) l.daten.clear(); };
// adresse ist '' für das Tagebuch und '?test' für den Testbereich. wurzel zeigt auf den Ordner der App.
export async function app(adresse = '', wurzel = '../') {
  globalThis.location = { search: adresse };
  const lade = f => import(new URL(`${wurzel}js/${f}.js`, import.meta.url));
  const [db, tage, foto, sicherung, krypto] = await Promise.all(['db', 'tage', 'foto', 'sicherung', 'krypto'].map(lade));
  return { db, tage, foto, sicherung, krypto };
}
export const bildDaten = n => ({ typ: 'image/jpeg', gross: new Uint8Array(500).fill(n).buffer, mini: new Uint8Array(50).fill(n).buffer });
