// Täglicher Glückskeks. Behaltene Sprüche liegen in der Sammlung.
import { h, ic } from '../dom.js';
import { melde, gehe, ort } from '../weg.js';
import { heute, lang, zufaellig, anreihen } from '../tage.js';
import { SPRUECHE } from '../sprueche.js';
import { huegel, wolke, keksGanz, keksOffen, funken } from '../bilder.js';
import * as db from '../db.js';

const KNACKEN = 780; // Millisekunden, wie .knackt in css/stil.css
async function oeffnen(e, danach) {
  const keks = e.currentTarget;
  if (keks.classList.contains('knackt')) return;
  keks.classList.add('knackt');
  const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches, fertig = new Promise(ok => setTimeout(ok, ruhig ? 0 : KNACKEN));
  // Der Spruch ist gespeichert, bevor der Keks aufspringt. Wer mittendrin weggeht, verliert nichts.
  await anreihen(async () => {
    if (await db.holen('kekse', heute())) return;
    const alte = await db.alle('kekse');
    // Kein Spruch kommt zweimal, bevor alle einmal dran waren.
    const oft = new Map(SPRUECHE.map(s => [s, 0]));
    for (const k of alte) if (oft.has(k.text)) oft.set(k.text, oft.get(k.text) + 1);
    const min = Math.min(...oft.values());
    await db.legeKeks({ datum: heute(), text: zufaellig([...oft].filter(([, n]) => n === min).map(([s]) => s)), behalten: false });
  });
  await fertig;
  if (ort.name === 'keks' && keks.isConnected) gehe('keks', { frisch: !ruhig, danach });
}
// danach: wohin es nach dem Keks geht. Vom Knopf auf "Heute" zurück dorthin, nach dem Tagebuch zum fertigen Tag.
melde('keks', async ({ frisch, danach = [db.TEST ? 'meins' : 'heute'] } = {}) => {
  if (db.TEST && frisch == null) await db.loescheKeks(heute()); // im Testbereich ist der Keks jedes Mal wieder zu
  const k = await db.holen('kekse', heute()), himmel = [wolke('-26px', '16%', 116, .9), wolke('74%', '22%', 124, .8), wolke('79%', '12%', 56, .7)];
  const raus = () => gehe(...danach);
  const kopf = zeile => h('header.kopf.mit-x', null, h('div', null, h('h1', null, 'Dein Glückskeks'), h('p', null, zeile)), h('button.rund.weiss', { 'aria-label': 'Schließen', onclick: raus }, ic('x', 20)));
  if (!k) return h('main.schirm.himmel.keks', null, ...himmel, kopf('Jeden Tag einer, einfach so.'),
    h('div.szene', null, huegel(), h('button.ganzer-keks', { 'aria-label': 'Glückskeks öffnen', onclick: e => oeffnen(e, danach) }, keksGanz())),
    h('div.boden', null, h('p.aufruf', null, 'Tipp den Keks an')));
  const knopf = h('button.behalten', { onclick: async () => { k.behalten = !k.behalten; malen(); await anreihen(() => db.legeKeks({ ...k })); } }), hinweis = h('p.klein', { 'aria-live': 'polite' });
  const malen = () => {
    knopf.setAttribute('aria-pressed', k.behalten); knopf.replaceChildren(ic('herz'), k.behalten ? 'Behalten' : 'Spruch behalten');
    hinweis.textContent = k.behalten ? 'Er liegt jetzt in deiner Sammlung.' : 'Ohne Herz ist er danach weg.';
  };
  malen();
  return h(`main.schirm.himmel.keks${frisch ? '.frisch' : ''}`, null, ...himmel, kopf(lang(k.datum)),
    h('div.szene', null, huegel(), frisch && h('div.licht'), keksOffen(), frisch && funken(), h('div.zettel', null, h('p', null, k.text))),
    h('div.boden', null, knopf, hinweis, h('button.text', { onclick: raus }, 'Fertig', ic('rechts', 18))));
}, 'heute');
