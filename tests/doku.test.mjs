// Ausführen mit: node --test
// Schlägt an, wenn die Dokumentation nicht zur Version oder zu den Dateien der App passt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
const wurzel = new URL('../', import.meta.url), lies = f => readFileSync(new URL(f, wurzel), 'utf8');
const doku = lies('docs/DOKUMENTATION.md'), version = lies('js/version.js').match(/'([^']+)'/)[1];

test('Dokumentation und Meilensteine nennen die aktuelle Version', () => {
  assert.equal(doku.match(/Beschriebene Version: \*\*([^*]+)\*\*/)?.[1], version, 'Kopf der Dokumentation');
  assert.ok(doku.includes(`\n| ${version} |`), 'Versionsverlauf');
  assert.equal(lies('docs/MEILENSTEINE.md').match(/Version (\d+\.\d+(?:\.\d+)?)/)?.[1], version, 'Kopf der Meilensteine');
});
test('jede Datei in js/ und css/ steht in der Dokumentation', () => {
  for (const ordner of ['js', 'css']) for (const f of readdirSync(new URL(ordner, wurzel), { recursive: true }).map(x => x.replaceAll('\\', '/')).filter(x => /\.(js|css)$/.test(x)))
    assert.ok(doku.includes(`\`${ordner}/${f}\``), `${ordner}/${f} fehlt`);
});
