// Ausführen mit: node --test
// Countdown: Tage zählen, Grenzen und das Wachsen der Figuren.
process.env.TZ = 'Europe/Berlin';
import { test, beforeEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import { app, leerRaeumen } from './hilfe.mjs';
const { db, tage, countdown } = await app(), { FIGUREN, zeichnung } = await import('../js/figuren.js');
const { stand, pruefen, anlegen, aendern, countdowns, loeschen } = countdown;
beforeEach(async () => { await tage.fertigGeschrieben(); leerRaeumen(); });
const um = async (zeit, fn) => { mock.timers.enable({ apis: ['Date'], now: new Date(zeit) }); try { return await fn(); } finally { mock.timers.reset(); } };

test('zählt Kalendertage, auch über die Zeitumstellung', () => {
  const c = { von: '2027-03-20', bis: '2027-04-03' };
  assert.deepEqual(stand(c, '2027-03-20'), { gesamt: 14, tag: 0, rest: 14, t: .03, fertig: false });
  assert.deepEqual(stand(c, '2027-03-29'), { gesamt: 14, tag: 9, rest: 5, t: 9 / 14, fertig: false });
});
test('am Zieltag ist die Figur ausgewachsen, am Tag danach liegt sie in der Sammlung', () => {
  const c = { von: '2027-01-01', bis: '2027-01-11' };
  assert.deepEqual(stand(c, '2027-01-11'), { gesamt: 10, tag: 10, rest: 0, t: 1, fertig: false });
  assert.deepEqual(stand(c, '2027-01-12'), { gesamt: 10, tag: 10, rest: 0, t: 1, fertig: true });
  assert.equal(stand(c, '2026-12-01').tag, 0);
});
test('Name und Datum werden geprüft', () => um('2027-01-10T12:00', () => {
  assert.match(pruefen({ name: '  ', bis: '2027-02-01' }), /Namen/); assert.match(pruefen({ name: 'A', bis: '' }), /Datum/);
  assert.match(pruefen({ name: 'A', bis: '2027-01-10' }), /nach heute/); assert.match(pruefen({ name: 'A', bis: '2028-03-01' }), /ein Jahr/);
  assert.equal(pruefen({ name: 'A', bis: '2027-01-11' }), null);
  assert.equal(pruefen({ name: 'Neuer Name', bis: '2027-01-10' }, '2027-01-10'), null); // am Zieltag nur umbenennen
}));
test('höchstens drei gleichzeitig, auch bei schnellem Tippen, fertige zählen nicht mit', async () => {
  const neu = name => anlegen({ name, bis: tage.versetzt(tage.heute(), 5), figur: 'falter' });
  await db.legeCountdown({ id: 'alt', name: 'alt', figur: 'dahlie', von: '2026-01-01', bis: '2026-02-01', erstellt: 1 });
  assert.deepEqual(await Promise.all(['a', 'b', 'c', 'd'].map(neu)), [true, true, true, false]);
  const { laufend, fertig } = await countdowns();
  assert.deepEqual([laufend.map(c => c.name), fertig.map(c => c.name)], [['a', 'b', 'c'], ['alt']]);
});
test('der nächste Countdown steht vorn, Ändern behält den Starttag', () => um('2027-01-10T12:00', async () => {
  // Der Ersatzspeicher wartet auf setTimeout, das hier echt bleibt: nur Date ist angehalten.
  await anlegen({ name: ' später ', bis: '2027-03-01', figur: 'tulpen' }); await anlegen({ name: 'bald', bis: '2027-01-20', figur: 'falter' });
  let { laufend: [a, b] } = await countdowns(); assert.deepEqual([a.name, b.name], ['bald', 'später']);
  await db.legeCountdown({ ...b, von: '2027-01-01' }); await aendern(b.id, { name: 'früh', bis: '2027-01-15', figur: 'dahlie' });
  [a, b] = (await countdowns()).laufend; assert.deepEqual([a.name, a.von, a.bis, a.figur], ['früh', '2027-01-01', '2027-01-15', 'dahlie']);
  await loeschen(a.id); assert.equal((await countdowns()).laufend.length, 1);
}));
test('jede Figur sieht an jedem Tag anders aus und ist fehlerfrei gezeichnet', () => {
  for (const { id } of FIGUREN) {
    const bilder = Array.from({ length: 43 }, (_, i) => zeichnung(id, Math.max(.03, i / 42)).replace(/\bp\d+/g, 'p'));
    for (const b of bilder) assert.doesNotMatch(b, /NaN|undefined|style=/, id);
    for (let i = 2; i < bilder.length; i++) assert.notEqual(bilder[i], bilder[i - 1], `${id}, Tag ${i}`);
    const farben = new Set([...bilder.at(-1).matchAll(/url\(#(p[a-z]+)\)/g)].map(m => m[1])); // jede benutzte Farbe ist auch angelegt
    for (const f of farben) assert.ok(bilder.at(-1).includes(`id="${f}"`), `${id}: ${f}`);
  }
});
