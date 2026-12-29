// Ausführen mit: node --test
// Beim Aktualisieren wird die Datenbank erweitert. Dabei darf kein einziger alter Eintrag verloren gehen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { app, vorbelegen, stufe, spaetereVersion } from './hilfe.mjs';
const tag = { datum: '2027-01-05', stimmung: 1, dabei: ['Sport'], sport: 2, lesen: null, lernen: null, text: 'alt', fotos: ['f1'], kreis: 'f1' }, keks = { datum: '2027-01-05', text: 'Spruch', behalten: true };
// So sieht die Datenbank nach Version 0.1 bis 0.6 aus.
vorbelegen('joumi', 1, {
  tage: { pfad: 'datum', daten: [[tag.datum, tag]] }, fotos: { pfad: 'id', daten: [['f1', { id: 'f1', typ: 'image/jpeg', daten: new Uint8Array([1, 2]).buffer }]] },
  mini: { pfad: 'id', daten: [['f1', { id: 'f1', daten: new Uint8Array([3]).buffer }]] }, kekse: { pfad: 'datum', daten: [[keks.datum, keks]] }, werte: { daten: [['farbe', 'rosa-mint'], ['code', { summe: 'x' }]] },
});
const { db } = await app();
const alles = async () => {
  assert.deepEqual(await db.alle('tage'), [tag]); assert.deepEqual(await db.alle('kekse'), [keks]);
  assert.equal(await db.wert('farbe'), 'rosa-mint'); assert.deepEqual(await db.wert('code'), { summe: 'x' });
  assert.deepEqual([(await db.holen('fotos', 'f1')).daten.byteLength, (await db.holen('mini', 'f1')).daten.byteLength], [2, 1]);
};
test('beim Aktualisieren von 0.6 bleibt alles erhalten, die neuen Speicher sind da', async () => {
  await alles(); assert.deepEqual([await db.alle('countdowns'), await db.alle('buecher')], [[], []]); assert.equal(stufe('joumi'), 3);
});
test('hat eine spätere Version die Datenbank erweitert, startet die App trotzdem', async () => {
  spaetereVersion('joumi', 99, 'zukunft');
  await alles(); await db.legeCountdown({ id: 'a' }); assert.equal((await db.alle('countdowns')).length, 1); assert.equal(stufe('joumi'), 99);
});
