// Ausführen mit: node --test
// Bücherregal: Jedes Buch hat genau einen Platz, kein Fach läuft über, Reihen stehen zusammen.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { app, leerRaeumen } from './hilfe.mjs';
const { db, tage, buecher: r } = await app(), { TESTBUECHER } = await import('../js/testbuecher.js'), { schriftbild, hoehe, liegebild } = await import('../js/regalbild.js');
beforeEach(async () => { await tage.fertigGeschrieben(); leerRaeumen(); });
const fach = (alle, id) => r.imFach(alle, id).map(b => b.titel);
const neu = (titel, reihe = null, band = null, genre = 'fantasy') => r.eintragen({ titel, reihe, band, genre });
function heil(alle) { // kein Fach voller als erlaubt, Plätze lückenlos und eindeutig
  for (const id of new Set(alle.map(b => b.fach))) { const im = r.imFach(alle, id); assert.ok(r.fachVon(id), id); assert.ok(r.passt(id, im), `Fach ${id} läuft über`); assert.deepEqual(im.map(b => b.platz).sort((a, b) => a - b), [...new Set(im.map(b => b.platz))].sort((a, b) => a - b)); }
  assert.ok(alle.every(b => Number(b.fach.split('.')[0]) < r.anzahlTeile(alle)));
}

test('viele Bücher: jedes findet Platz, das Regal wächst nach rechts, ein Fach bleibt frei', async () => {
  for (let i = 0; i < 4; i++) for (const b of TESTBUECHER) await r.eintragen({ ...b, reihe: b.reihe && `${b.reihe} ${i}` });
  const alle = await r.buecher(); assert.equal(alle.length, 4 * TESTBUECHER.length); heil(alle);
  assert.ok(r.anzahlTeile(alle) > 5); assert.equal(r.anzahlTeile([]), 2);
  const belegt = new Set(alle.map(b => b.fach)), alles = Array.from({ length: r.anzahlTeile(alle) }, (_, t) => r.faecher(t)).flat(); assert.ok(alles.some(f => !belegt.has(f.id)));
});
test('Bände einer Reihe stehen nebeneinander, auch in anderer Reihenfolge eingetragen', async () => {
  await neu('Eins', 'R', 1); await neu('Fremd'); await neu('Drei', 'R', 3); await neu('Zwei', 'R', 2);
  const alle = await r.buecher(), eins = alle.find(b => b.titel === 'Eins');
  assert.deepEqual(fach(alle, eins.fach).filter(t => t !== 'Fremd'), ['Eins', 'Zwei', 'Drei']); assert.equal(new Set(alle.filter(b => b.reihe).map(b => b.zeichen)).size, 1); heil(alle);
});
test('Umsortieren: einzelnes Buch, ganze Reihe, volles Fach', async () => {
  for (let i = 1; i <= 4; i++) await neu(`B${i}`, 'R', i); await neu('Solo', null, null, 'krimi');
  let alle = await r.buecher(); const id = t => alle.find(b => b.titel === t).id, reihe = [1, 2, 3, 4].map(i => id(`B${i}`));
  let n = r.umstellen(alle, [id('B4')], alle[0].fach, id('B1')); assert.deepEqual(fach(n, alle[0].fach), ['B4', 'B1', 'B2', 'B3']); heil(n);
  assert.equal(r.umstellen(alle, reihe, '1.1', null) && fach(r.umstellen(alle, reihe, '1.1'), '1.1').join(), 'B1,B2,B3,B4');
  assert.equal(r.umstellen(alle, reihe, '0.1'), null); // dort liegen höchstens zwei
  assert.equal(r.umstellen(alle, reihe, alle[0].fach, reihe[1]), alle); // vor sich selbst ändert nichts
  await r.stellenSichern(alle, n); alle = await r.buecher(); assert.deepEqual(fach(alle, alle[0].fach), ['B4', 'B1', 'B2', 'B3']);
  n = r.schritt(alle, [id('B4')], 1); assert.deepEqual(fach(n, alle[0].fach), ['B1', 'B4', 'B2', 'B3']); assert.deepEqual(fach(r.schritt(n, [id('B4')], -1), alle[0].fach), ['B4', 'B1', 'B2', 'B3']);
  assert.deepEqual(fach(r.schritt(alle, [id('B4')], -1), alle[0].fach), ['B4', 'B1', 'B2', 'B3']);
});
test('Umsortieren und Notizen überschreiben sich nicht', async () => {
  const id = await neu('Buch'), alt = await r.buecher(), n = r.umstellen(alt, [id], '1.2');
  await Promise.all([r.felderSichern(id, { stern: 5, zitat: 'Satz' }), r.stellenSichern(alt, n), r.felderSichern(id, { von: '2027-01-01' })]);
  const [b] = await r.buecher(); assert.deepEqual([b.fach, b.stern, b.zitat, b.von, b.bis], ['1.2', 5, 'Satz', '2027-01-01', tage.heute()]);
});
test('Ändern: Titel bleibt am Platz, neue Reihe zieht um, Notizen bleiben', async () => {
  await neu('A1', 'A', 1); const id = await neu('Lose', null, null, 'schule'); await r.felderSichern(id, { stern: 3 }); const vorher = (await r.buecher()).find(b => b.id === id);
  await r.aendern(id, { titel: 'Los', reihe: null, band: null, genre: 'andere' }); let b = (await r.buecher()).find(x => x.id === id); assert.deepEqual([b.titel, b.genre, b.fach, b.platz, b.stern], ['Los', 'andere', vorher.fach, vorher.platz, 3]);
  await r.aendern(id, { titel: 'Los', reihe: 'A', band: 2, genre: 'fantasy' }); let alle = await r.buecher(); b = alle.find(x => x.id === id); assert.deepEqual(fach(alle, b.fach), ['A1', 'Los']); assert.equal(b.zeichen, alle[0].zeichen); heil(alle);
  await r.aendern(id, { titel: 'Ein sehr langer Titel, der einen breiten Rücken braucht', reihe: 'A', band: 2, genre: 'fantasy' }); alle = await r.buecher(); assert.equal(alle.length, 2); heil(alle);
  await r.loeschen(id); assert.deepEqual((await r.buecher()).map(x => x.titel), ['A1']);
});
test('lange Titel werden gekürzt, kurze nicht, und jeder Rücken passt ins niedrigste stehende Fach', () => {
  const b = { id: 'x', titel: 'Abc', reihe: null, band: null }; assert.equal(schriftbild(b).text, 'Abc');
  const lang = schriftbild({ ...b, titel: 'Wort '.repeat(12).trim() }).text; assert.ok(lang.endsWith('…') && lang.length < 50);
  const liegt = liegebild({ id: 'x', titel: 'Unter dem Moor', band: 5 }, 114); assert.deepEqual([liegt.mitZeichen, liegt.klein], [false, true]); assert.equal(liegebild({ id: 'x', titel: 'Moor', band: 5 }, 114).mitZeichen, true);
  for (let i = 0; i < 50; i++) assert.ok(hoehe({ id: `i${i}` }) <= 146);
});
