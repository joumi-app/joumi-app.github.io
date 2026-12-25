// Lokaler Speicher (IndexedDB). Nichts davon verlässt das Gerät.
// tage: Einträge ohne Fotos · fotos: Bilddaten · mini: kleine Vorschaubilder · kekse: geöffnete Sprüche · werte: Einstellungen
export const TEST = new URLSearchParams(location.search).has('test');
const NAME = TEST ? 'joumi-test' : 'joumi';
const LAGER = ['tage', 'fotos', 'mini', 'kekse', 'werte'];
let verbindung = null;

function oeffnen() {
  verbindung ??= new Promise((ok, nein) => {
    const r = indexedDB.open(NAME, 1);
    r.onupgradeneeded = () => {
      const d = r.result;
      d.createObjectStore('tage', { keyPath: 'datum' });
      d.createObjectStore('fotos', { keyPath: 'id' });
      d.createObjectStore('mini', { keyPath: 'id' });
      d.createObjectStore('kekse', { keyPath: 'datum' });
      d.createObjectStore('werte');
    };
    r.onsuccess = () => {
      const d = r.result;
      d.onclose = () => { verbindung = null; };
      d.onversionchange = () => { d.close(); verbindung = null; };
      ok(d);
    };
    r.onerror = () => { verbindung = null; nein(r.error); };
  });
  return verbindung;
}

// Führt fn in einer Transaktion aus und meldet erst Erfolg, wenn sie abgeschlossen ist.
async function tx(lager, modus, fn, nochmal = true) {
  try {
    const d = await oeffnen();
    return await new Promise((ok, nein) => {
      const t = d.transaction(lager, modus);
      let ergebnis;
      t.oncomplete = () => ok(ergebnis?.result);
      t.onabort = () => nein(t.error ?? new Error('Speichern abgebrochen'));
      t.onerror = () => {};
      ergebnis = fn(t);
    });
  } catch (f) {
    // Safari verliert nach längerer Pause gelegentlich die Verbindung: einmal neu öffnen.
    if (nochmal && f?.name !== 'QuotaExceededError') { verbindung = null; return tx(lager, modus, fn, false); }
    throw f;
  }
}

export const holen = (lager, id) => tx([lager], 'readonly', t => t.objectStore(lager).get(id));
export const alle = lager => tx([lager], 'readonly', t => t.objectStore(lager).getAll());
export const alleIds = lager => tx([lager], 'readonly', t => t.objectStore(lager).getAllKeys());
export const wert = name => holen('werte', name);
export const setzeWert = (name, v) => tx(['werte'], 'readwrite', t => { t.objectStore('werte').put(v, name); });

export const legeTag = tag => tx(['tage'], 'readwrite', t => { t.objectStore('tage').put(tag); });
export const loescheTag = datum => tx(['tage'], 'readwrite', t => { t.objectStore('tage').delete(datum); });
export const legeKeks = k => tx(['kekse'], 'readwrite', t => { t.objectStore('kekse').put(k); });

// Foto und Eintrag gehören zusammen und werden deshalb gemeinsam geschrieben.
export const legeFoto = (foto, mini, tag) => tx(['fotos', 'mini', 'tage'], 'readwrite', t => {
  t.objectStore('fotos').put(foto); t.objectStore('mini').put(mini);
  if (tag) t.objectStore('tage').put(tag);
});
export const loescheFoto = (id, tag, leer) => tx(['fotos', 'mini', 'tage'], 'readwrite', t => {
  t.objectStore('fotos').delete(id); t.objectStore('mini').delete(id);
  if (leer) t.objectStore('tage').delete(tag.datum); else t.objectStore('tage').put(tag);
});

export const verwirfFoto = id => tx(['fotos', 'mini'], 'readwrite', t => { t.objectStore('fotos').delete(id); t.objectStore('mini').delete(id); });

// Letzter Schritt beim Laden einer Sicherung: erst hier wird Altes ersetzt, in einem Zug.
export async function ersetzeAlles({ tage, kekse, werte }) {
  const behalten = new Set(tage.flatMap(t => t.fotos ?? []));
  const weg = (await alleIds('fotos')).filter(id => !behalten.has(id));
  return tx(LAGER, 'readwrite', t => {
    t.objectStore('tage').clear(); t.objectStore('kekse').clear();
    for (const x of tage) t.objectStore('tage').put(x);
    for (const x of kekse) t.objectStore('kekse').put(x);
    for (const [k, v] of Object.entries(werte)) t.objectStore('werte').put(v, k);
    for (const id of weg) { t.objectStore('fotos').delete(id); t.objectStore('mini').delete(id); }
  });
}
// Nur für den Testbereich.
export const leeren = () => {
  if (!TEST) throw new Error('Nur im Testbereich erlaubt');
  return tx(LAGER, 'readwrite', t => { for (const l of LAGER) t.objectStore(l).clear(); });
};
