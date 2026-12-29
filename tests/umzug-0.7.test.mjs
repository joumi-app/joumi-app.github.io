// Ausführen mit: node --test
// Wie umzug.test.mjs, hier von Version 0.7 mit laufendem Countdown aus.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { app, vorbelegen, stufe } from './hilfe.mjs';
const cd = { id: 'c1', name: 'Ferien', figur: 'tulpen', von: '2027-01-01', bis: '2027-02-01', erstellt: 1 }, tag = { datum: '2027-01-05', text: 'alt', fotos: [] };
vorbelegen('joumi', 2, { tage: { pfad: 'datum', daten: [[tag.datum, tag]] }, fotos: { pfad: 'id' }, mini: { pfad: 'id' }, kekse: { pfad: 'datum' }, werte: {}, countdowns: { pfad: 'id', daten: [['c1', cd]] } });
const { db } = await app();
test('beim Aktualisieren von 0.7 bleiben Einträge und Countdowns erhalten, das Regal ist da', async () => {
  assert.deepEqual(await db.alle('countdowns'), [cd]); assert.deepEqual(await db.alle('tage'), [tag]); assert.deepEqual(await db.alle('buecher'), []); assert.equal(stufe('joumi'), 3);
});
