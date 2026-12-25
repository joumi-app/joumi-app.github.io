// Ausführen mit: node --test
// Schlägt an, wenn die App einen fremden Server ansprechen könnte oder eine Datei offline fehlt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
const wurzel = new URL('../', import.meta.url), lies = f => readFileSync(new URL(f, wurzel), 'utf8');
const dateien = readdirSync(wurzel, { recursive: true }).map(f => f.replaceAll('\\', '/')).filter(f => /^(index\.html|sw\.js|manifest\.webmanifest|(css|js)\/.+\.(css|js))$/.test(f));

test('keine fremden Adressen im Code', () => {
  for (const f of dateien) {
    const funde = [...lies(f).matchAll(/(?:https?:)?\/\/[a-z0-9-]+\.[a-z]{2,}[^\s'"`)]*/gi)].map(m => m[0]).filter(u => u !== 'http://www.w3.org/2000/svg');
    assert.deepEqual(funde, [], f);
  }
});
test('Inhaltsrichtlinie erlaubt nur die eigene Adresse', () => {
  const regel = lies('index.html').match(/Content-Security-Policy" content="([^"]+)"/)[1];
  assert.match(regel, /^default-src 'none'/);
  assert.doesNotMatch(regel, /https?:|\*|unsafe/);
});
test('alle Dateien der App stehen in der Offline-Liste', () => {
  const liste = lies('sw.js');
  for (const f of dateien.filter(f => f !== 'sw.js')) assert.ok(liste.includes(`'${f}'`), `${f} fehlt in sw.js`);
});
