// Lokaler Speicher (IndexedDB). Nichts davon verlässt das Gerät.
// tage: Einträge ohne Fotos · fotos: Bilddaten · mini: kleine Vorschaubilder · kekse: geöffnete Sprüche · werte: Einstellungen
export const TEST = new URLSearchParams(location.search).has('test');
const NAME = TEST ? 'joumi-test' : 'joumi';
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
export const loescheKeks = datum => tx(['kekse'], 'readwrite', t => { t.objectStore('kekse').delete(datum); });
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

// Fotos in kleinen Gruppen löschen. Hunderte Megabyte in einem Zug können das iPhone lange blockieren.
async function fotosLoeschen(ids, fortschritt = () => {}) {
  for (let i = 0; i < ids.length; i += 15) {
    const teil = ids.slice(i, i + 15);
    await tx(['fotos', 'mini'], 'readwrite', t => { for (const id of teil) { t.objectStore('fotos').delete(id); t.objectStore('mini').delete(id); } });
    fortschritt(Math.min(i + 15, ids.length), ids.length);
  }
}

// Letzter Schritt beim Laden einer Sicherung: erst hier wird Altes ersetzt, die Einträge in einem Zug.
export async function ersetzeAlles({ tage, kekse, werte }) {
  await tx(['tage', 'kekse', 'werte'], 'readwrite', t => {
    t.objectStore('tage').clear(); t.objectStore('kekse').clear();
    for (const x of tage) t.objectStore('tage').put(x);
    for (const x of kekse) t.objectStore('kekse').put(x);
    for (const [k, v] of Object.entries(werte)) t.objectStore('werte').put(v, k);
  });
  // Übrig gebliebene Fotos belegen nur Platz. Klappt das Aufräumen nicht, holt es das nächste Laden nach.
  const behalten = new Set(tage.flatMap(t => t.fotos ?? []));
  try { await fotosLoeschen((await alleIds('fotos')).filter(id => !behalten.has(id))); } catch (f) { console.warn(f); }
}
// Nur für den Testbereich. Der Schlüssel bleibt, damit sich die Testsicherung danach laden lässt.
export async function leeren(fortschritt) {
  if (!TEST) throw new Error('Nur im Testbereich erlaubt');
  await tx(['tage', 'kekse', 'werte'], 'readwrite', t => {
    t.objectStore('tage').clear(); t.objectStore('kekse').clear();
    t.objectStore('werte').delete('eigene'); t.objectStore('werte').delete('letzteSicherung');
  });
  await fotosLoeschen(await alleIds('fotos'), fortschritt);
  // Ein geleerter Speicher behält auf dem Gerät oft seine Größe. Erst das Entfernen der ganzen Testdatenbank gibt den Platz frei.
  const schluessel = await wert('schluessel');
  (await oeffnen()).close(); verbindung = null;
  await new Promise((ok, nein) => {
    const uhr = setTimeout(() => nein(new Error('Die Fotos sind gelöscht, der Platz ist noch belegt. Wisch die App weg und tipp noch einmal auf Löschen')), 30000);
    const r = indexedDB.deleteDatabase(NAME);
    r.onsuccess = () => { clearTimeout(uhr); ok(); };
    r.onerror = () => { clearTimeout(uhr); nein(r.error); };
  });
  await setzeWert('schluessel', schluessel);
}
