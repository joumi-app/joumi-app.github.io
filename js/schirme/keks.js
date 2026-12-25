// Täglicher Glückskeks und behaltene Sprüche.
import { h, ic, blatt } from '../dom.js';
import { melde, gehe } from '../weg.js';
import { heute, lang, zufaellig, anreihen } from '../tage.js';
import { SPRUECHE } from '../sprueche.js';
import { huegel, wolke, keksGanz, keksOffen } from '../bilder.js';
import * as db from '../db.js';

async function oeffnen() {
  await anreihen(async () => {
    if (await db.holen('kekse', heute())) return;
    const alte = await db.alle('kekse');
    // Kein Spruch kommt zweimal, bevor alle einmal dran waren.
    const oft = new Map(SPRUECHE.map(s => [s, 0]));
    for (const k of alte) if (oft.has(k.text)) oft.set(k.text, oft.get(k.text) + 1);
    const min = Math.min(...oft.values());
    await db.legeKeks({ datum: heute(), text: zufaellig([...oft].filter(([, n]) => n === min).map(([s]) => s)), behalten: false });
  });
  gehe('keks', { frisch: true });
}
melde('keks', async ({ frisch } = {}) => {
  const alle = await db.alle('kekse'), k = alle.find(x => x.datum === heute()), himmel = [wolke('-26px', '16%', 116, .9), wolke('74%', '22%', 124, .8), wolke('79%', '12%', 56, .7)];
  const behalten = () => alle.filter(x => x.behalten).sort((a, b) => b.datum.localeCompare(a.datum));
  const sammlung = h('button.text', { onclick: () => blatt('Deine Sprüche', () => behalten().map(x => h('div.spruch', null, h('p', null, x.text), h('small', null, `${lang(x.datum)} ${x.datum.slice(0, 4)}`)))) });
  const zaehlen = () => { const n = behalten().length; sammlung.hidden = !n; sammlung.replaceChildren(`Deine Sprüche (${n})`, ic('rechts', 18)); };
  zaehlen();
  if (!k) return h('main.schirm.himmel.keks', null, ...himmel,
    h('header.kopf', null, h('h1', null, 'Dein Glückskeks'), h('p', null, 'Jeden Tag einer, einfach so.')),
    h('div.szene', null, huegel(), h('button.ganzer-keks', { 'aria-label': 'Glückskeks öffnen', onclick: oeffnen }, keksGanz())),
    h('div.boden', null, h('p.aufruf', null, 'Tipp den Keks an'), sammlung));
  const knopf = h('button.behalten', { onclick: async () => { k.behalten = !k.behalten; malen(); await anreihen(() => db.legeKeks({ ...k })); } });
  const malen = () => { knopf.setAttribute('aria-pressed', k.behalten); knopf.replaceChildren(ic('herz'), k.behalten ? 'Behalten' : 'Spruch behalten'); zaehlen(); };
  malen();
  return h(`main.schirm.himmel.keks${frisch ? '.frisch' : ''}`, null, ...himmel,
    h('header.kopf', null, h('h1', null, 'Dein Glückskeks'), h('p', null, lang(k.datum))),
    h('div.szene', null, huegel(), keksOffen(), h('div.zettel', null, h('p', null, k.text))),
    h('div.boden', null, knopf, h('p.klein', null, 'Morgen gibt es einen neuen.'), sammlung));
}, 'keks');
