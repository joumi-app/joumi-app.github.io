// Lokaler Speicher (IndexedDB). Nichts davon verlässt das Gerät.
// tage: Einträge ohne Fotos · fotos: Bilddaten · mini: kleine Vorschaubilder · kekse: geöffnete Sprüche · countdowns: laufende und fertige Figuren · buecher: ausgelesene Bücher · werte: Einstellungen
export const TEST = new URLSearchParams(location.search).has('test');
const NAME = TEST ? 'joumi-test' : 'joumi';
let verbindung = null;

// Jede Stufe legt nur neue Speicher an und fasst vorhandene nie an. Eine bestehende Stufe wird nicht mehr geändert.
const STUFEN = [
  d => { // 1: Version 0.1
    d.createObjectStore('tage', { keyPath: 'datum' });
    d.createObjectStore('fotos', { keyPath: 'id' });
    d.createObjectStore('mini', { keyPath: 'id' });
    d.createObjectStore('kekse', { keyPath: 'datum' });
    d.createObjectStore('werte');
  },
  d => { d.createObjectStore('countdowns', { keyPath: 'id' }); }, // 2: Version 0.7
  d => { d.createObjectStore('buecher', { keyPath: 'id' }); }, // 3: Version 0.8
];
function oeffnen() {
  // Hat eine spätere Version die Datenbank schon erweitert, startet Joumi trotzdem und lässt das Neue unberührt.
  verbindung ??= verbinden(STUFEN.length).catch(f => f?.name === 'VersionError' ? verbinden() : Promise.reject(f)).catch(f => { verbindung = null; throw f; });
  return verbindung;
}
function verbinden(stufe) {
  return new Promise((ok, nein) => {
    const r = stufe ? indexedDB.open(NAME, stufe) : indexedDB.open(NAME);
    r.onupgradeneeded = e => { for (const anlegen of STUFEN.slice(e.oldVersion)) anlegen(r.result); };
    r.onsuccess = () => {
      const d = r.result;
      d.onclose = () => { verbindung = null; };
      d.onversionchange = () => { d.close(); verbindung = null; };
      ok(d);
    };
    r.onerror = () => nein(r.error);
  });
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

export const legeCountdown = c => tx(['countdowns'], 'readwrite', t => { t.objectStore('countdowns').put(c); });
export const loescheCountdown = id => tx(['countdowns'], 'readwrite', t => { t.objectStore('countdowns').delete(id); });

export const legeBuecher = liste => tx(['buecher'], 'readwrite', t => { for (const b of liste) t.objectStore('buecher').put(b); });
export const loescheBuch = id => tx(['buecher'], 'readwrite', t => { t.objectStore('buecher').delete(id); });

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

const EINTRAEGE = ['tage', 'kekse', 'countdowns', 'buecher']; // alles außer Fotos und Einstellungen, steht so auch in der Sicherung
// Letzter Schritt beim Laden einer Sicherung: erst hier wird Altes ersetzt, die Einträge in einem Zug.
export async function ersetzeAlles({ werte, ...neu }) {
  await tx([...EINTRAEGE, 'werte'], 'readwrite', t => {
    for (const l of EINTRAEGE) { t.objectStore(l).clear(); for (const x of neu[l]) t.objectStore(l).put(x); }
    for (const [k, v] of Object.entries(werte)) t.objectStore('werte').put(v, k);
  });
  // Übrig gebliebene Fotos belegen nur Platz. Klappt das Aufräumen nicht, holt es das nächste Laden nach.
  const behalten = new Set(neu.tage.flatMap(t => t.fotos ?? []));
  try { await fotosLoeschen((await alleIds('fotos')).filter(id => !behalten.has(id))); } catch (f) { console.warn(f); }
}
// Nur für den Testbereich. Der Schlüssel bleibt, damit sich die Testsicherung danach laden lässt.
export async function leeren(fortschritt) {
  if (!TEST) throw new Error('Nur im Testbereich erlaubt');
  await tx([...EINTRAEGE, 'werte'], 'readwrite', t => {
    for (const l of EINTRAEGE) t.objectStore(l).clear();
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
