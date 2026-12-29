// Ausführen mit: node --test
// Der Testbereich hat keinen Code. Eine echte Sicherung und ihr Schlüssel dürfen dort nie landen.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { openAsBlob } from 'node:fs';
import { app, leerRaeumen } from './hilfe.mjs';
const { db, sicherung } = await app('?test');
const KEY = 'ABCD-EFGH-JKLM-NPQR', beispiel = n => openAsBlob(new URL(`daten/${n}.joumi`, import.meta.url));
beforeEach(leerRaeumen);
for (const v of ['0.5', '0.6', '0.7', '0.8']) {
  test(`echte Sicherung aus Version ${v} wird abgelehnt`, async () => {
    await assert.rejects(sicherung.laden(await beispiel(`tagebuch-${v}`), KEY), { art: 'herkunft' });
    assert.equal(await db.wert('schluessel'), undefined); assert.equal((await db.alleIds('tage')).length + (await db.alleIds('fotos')).length, 0);
  });
  test(`Testsicherung aus Version ${v} lädt`, async () => {
    assert.equal((await sicherung.laden(await beispiel(`testbereich-${v}`), KEY)).tage, 1);
    assert.equal((await db.wert('schluessel')).test, true);
  });
}
