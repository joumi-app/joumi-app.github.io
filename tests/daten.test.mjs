// Ausführen mit: node --test
// Speichern, gleichzeitige Änderungen, Sicherung und Tageswechsel im Tagebuch.
// Die Dateien in tests/daten enthalten nur erfundene Beispiele. Sie sichern ab, dass alte Sicherungen weiter laden.
process.env.TZ = 'Europe/Berlin';
import { test, beforeEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import { openAsBlob } from 'node:fs';
import { app, leerRaeumen, bildDaten } from './hilfe.mjs';
const { db, tage, foto, sicherung, krypto } = await app();
const D = '2027-01-05', KEY = 'ABCD-EFGH-JKLM-NPQR', beispiel = n => openAsBlob(new URL(`daten/${n}.joumi`, import.meta.url));
const CD = { id: 'c1', name: 'Ferien äöü', figur: 'dahlie', von: D, bis: '2027-02-01', erstellt: 1 };
const BUCH = { id: 'b1', titel: 'Größe ß', genre: 'krimi', reihe: 'R', band: 2, zeichen: 1, fach: '1.4', platz: 0, stern: 4, von: '2027-01-01', bis: D, zitat: '„Ja.“', seit: D, erstellt: 1 };
const neu = await krypto.neuerSchluessel();
const hol = () => db.holen('tage', D);
const lage = async () => JSON.stringify([await db.alle('tage'), await db.alleIds('fotos'), await db.alleIds('mini'), await db.alle('kekse'), await db.alle('countdowns'), await db.alle('buecher'), await db.wert('schluessel'), await db.wert('eigene')]);
beforeEach(async () => { await tage.fertigGeschrieben(); leerRaeumen(); await db.setzeWert('schluessel', neu); });
async function fuellen() {
  await tage.sichern({ ...tage.leer(D), stimmung: 2, text: 'Hallo äöü' }, 'stimmung', 'text');
  for (const n of [1, 2]) await foto.ablegen(D, bildDaten(n));
  await db.setzeWert('eigene', ['Kino']); await db.legeKeks({ datum: D, text: 'Spruch', behalten: true }); await db.legeCountdown(CD); await db.legeBuecher([BUCH]);
}

test('ein spät fertiges Foto überschreibt keine neuere Stimmung', async () => {
  const bildschirm = await tage.tagHolen(D);
  bildschirm.stimmung = 2; await tage.sichern(bildschirm, 'stimmung');
  bildschirm.stimmung = 0; tage.sichern(bildschirm, 'stimmung'); await foto.ablegen(D, bildDaten(1));
  assert.equal((await hol()).stimmung, 0); assert.equal((await hol()).fotos.length, 1);
});
test('ein veralteter Bildschirm löscht kein Foto', async () => {
  const bildschirm = await tage.tagHolen(D);
  await foto.ablegen(D, bildDaten(1));
  bildschirm.stimmung = 3; await tage.sichern(bildschirm, 'stimmung');
  bildschirm.stimmung = null; await tage.sichern(bildschirm, 'stimmung'); // der Bildschirm hält den Tag jetzt für leer
  assert.equal((await hol()).fotos.length, 1);
});
test('nie mehr als drei Fotos, auch wenn viele gleichzeitig fertig werden', async () => {
  await Promise.all([1, 2, 3, 4, 5].map(n => foto.ablegen(D, bildDaten(n))));
  assert.equal((await hol()).fotos.length, 3); assert.equal((await db.alleIds('fotos')).length, 3);
});
test('das letzte Foto zu entfernen löscht einen sonst leeren Tag', async () => {
  await foto.ablegen(D, bildDaten(1)); await foto.entfernen(D, (await hol()).fotos[0]);
  assert.equal(await hol(), undefined); assert.equal((await db.alleIds('mini')).length, 0);
});
test('sichern und laden stellt alles wieder her', async () => {
  await fuellen();
  const vorher = await lage(), { datei, ...n } = await sicherung.erstellen();
  assert.deepEqual(n, { tage: 1, fotos: 2, sprueche: 1, countdowns: 1, buecher: 1, fehlend: 0 });
  leerRaeumen();
  assert.deepEqual(await sicherung.laden(datei, neu.text.toLowerCase()), { tage: 1, fotos: 2, sprueche: 1, countdowns: 1, buecher: 1 });
  const [t] = await db.alle('tage'), [vt, , , vk] = JSON.parse(vorher);
  assert.deepEqual(t, vt[0]); assert.deepEqual(await db.alle('kekse'), vk); assert.deepEqual(await db.alle('countdowns'), [CD]); assert.deepEqual(await db.alle('buecher'), [BUCH]);
  assert.deepEqual(new Uint8Array((await db.holen('fotos', t.fotos[1])).daten), new Uint8Array(500).fill(2));
});
test('nur behaltene Sprüche lassen sich auch sichern', async () => {
  await db.legeKeks({ datum: D, text: 'Spruch', behalten: true });
  const { datei } = await sicherung.erstellen(); leerRaeumen(); await sicherung.laden(datei, neu.text);
  assert.equal((await db.alle('kekse'))[0].text, 'Spruch');
});
test('Abbrechen, falscher Schlüssel und kaputte Dateien ersetzen nichts', async () => {
  await fuellen(); const { datei } = await sicherung.erstellen();
  leerRaeumen(); await db.setzeWert('schluessel', neu); await tage.sichern({ ...tage.leer(D), stimmung: 4 }, 'stimmung');
  const vorher = await lage(), stopp = new AbortController();
  await assert.rejects(sicherung.laden(datei, neu.text, () => stopp.abort(), stopp.signal), { art: 'abbruch' }); assert.equal(await lage(), vorher);
  await assert.rejects(sicherung.laden(datei, KEY), { art: 'schluessel' }); assert.equal(await lage(), vorher);
  await assert.rejects(sicherung.laden(datei.slice(0, datei.size - 100), neu.text), { art: 'defekt' }); assert.equal(await lage(), vorher);
});
for (const [v, countdowns, buecher] of [['0.5', 0, 0], ['0.6', 0, 0], ['0.7', 2, 0], ['0.8', 2, 3]]) test(`Sicherung aus Version ${v} lädt weiterhin`, async () => {
  assert.deepEqual(await sicherung.laden(await beispiel(`tagebuch-${v}`), KEY), { tage: 1, fotos: 1, sprueche: 1, countdowns, buecher });
  assert.deepEqual([(await db.alle('countdowns')).length, (await db.alle('buecher')).length], [countdowns, buecher]);
  const [t] = await db.alle('tage'); assert.equal(t.text, 'Beispieltext'); assert.ok(await db.holen('fotos', t.fotos[0])); assert.equal((await db.wert('schluessel')).text, KEY);
});
for (const v of ['0.5', '0.6', '0.7', '0.8']) test(`Testsicherung aus Version ${v} wird im Tagebuch abgelehnt`, async () => {
  await fuellen(); const vorher = await lage();
  await assert.rejects(sicherung.laden(await beispiel(`testbereich-${v}`), KEY), { art: 'herkunft' }); assert.equal(await lage(), vorher);
});
test('eine Sicherung aus einer neueren Version wird abgelehnt und ersetzt nichts', async () => {
  await fuellen(); const vorher = await lage(), alt = new Uint8Array(await (await sicherung.erstellen()).datei.arrayBuffer());
  const stelle = new TextDecoder('latin1').decode(alt.subarray(0, 40)).indexOf('"v":') + 4; alt[stelle] = '9'.charCodeAt(0);
  await assert.rejects(sicherung.laden(new Blob([alt]), neu.text), { art: 'neu' }); assert.equal(await lage(), vorher);
});
test('der Tag wechselt um 4 Uhr, auch an Silvester und bei der Zeitumstellung', () => {
  for (const [zeit, soll] of [['2027-01-01T03:59', '2026-12-31'], ['2027-01-01T04:00', '2027-01-01'], ['2027-03-28T04:00', '2027-03-28'], ['2027-10-31T03:59', '2027-10-30'], ['2027-10-31T04:00', '2027-10-31']]) {
    mock.timers.enable({ apis: ['Date'], now: new Date(zeit) });
    try { assert.equal(tage.heute(), soll, zeit); } finally { mock.timers.reset(); }
  }
});
