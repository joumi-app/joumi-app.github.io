// Monatsblatt, einzelner Tag und Jahresübersichten.
import { h, ic } from '../dom.js';
import { melde, gehe } from '../weg.js';
import { STIMMUNG, TRACKER, DABEI, stufeText, farbeStufe, tagHolen, heute, lang, iso, istLeer, MONATE } from '../tage.js';
import { sonne } from '../bilder.js';
import { bild } from '../foto.js';
import * as db from '../db.js';

const umschalter = aktiv => h('div.umschalter', { role: 'group', 'aria-label': 'Zeitraum' }, ...[['monat', 'Monat'], ['jahr', 'Jahr']].map(([k, n]) => h('button', { 'aria-pressed': k === aktiv, onclick: () => gehe(k) }, n)));
const farbe = t => t?.stimmung == null ? 'var(--none)' : `var(--m${t.stimmung})`;
const monatVersetzt = (m, n) => { const [j, k] = m.split('-').map(Number), d = new Date(j, k - 1 + n, 1, 12); return iso(d).slice(0, 7); };
const monatName = m => MONATE[Number(m.slice(5)) - 1];

melde('monat', async ({ monat = heute().slice(0, 7), datum } = {}) => {
  const H = heute(), tage = new Map((await db.alle('tage')).map(t => [t.datum, t]));
  const erster = [...tage.keys()].sort()[0]?.slice(0, 7) ?? H.slice(0, 7);
  const [j, m] = monat.split('-').map(Number), anzahl = new Date(j, m, 0).getDate(), versatz = (new Date(j, m - 1, 1).getDay() + 6) % 7;
  const alle = Array.from({ length: anzahl }, (_, i) => `${monat}-${String(i + 1).padStart(2, '0')}`);
  let gewaehlt = datum ?? (monat === H.slice(0, 7) ? H : alle.findLast(d => tage.has(d)) ?? alle.at(-1));
  const urls = new Map(await Promise.all(alle.filter(d => tage.get(d)?.kreis).map(async d => [d, await bild(tage.get(d).kreis)])));
  const karte = h('button.vorschau');
  const knoepfe = alle.map((d, i) => {
    const t = tage.get(d), spaeter = d > H;
    return h('button', { disabled: spaeter, 'data-heute': d === H, 'aria-label': `${lang(d)}${t ? '' : spaeter ? '' : ', leer'}`, onclick: () => { gewaehlt = d; zeigen(); }, stil: i ? null : { 'grid-column-start': versatz + 1 } },
      h('i', { 'data-leer': !t, stil: t ? { background: farbe(t) } : null }, urls.get(d) && h('img', { src: urls.get(d), alt: '' })), String(i + 1));
  });
  function zeigen() {
    const t = tage.get(gewaehlt), url = urls.get(gewaehlt);
    knoepfe.forEach((k, i) => k.setAttribute('aria-pressed', alle[i] === gewaehlt));
    karte.onclick = () => t ? gehe('tag', { datum: gewaehlt }) : gehe('heute', { datum: gewaehlt });
    karte.replaceChildren(h('i', { 'data-leer': !t, stil: t ? { background: farbe(t) } : null }, url && h('img', { src: url, alt: '' })),
      h('span', null, h('b', null, lang(gewaehlt)), h('small', null, t ? t.text.trim() || (t.stimmung == null ? 'Kein Text.' : `Stimmung ${STIMMUNG[t.stimmung]}, kein Text.`) : gewaehlt === H ? 'Noch leer. Antippen und eintragen.' : 'Noch leer. Antippen zum Nachtragen.')), ic('rechts', 20));
  }
  zeigen();
  const vor = monatVersetzt(monat, -1), nach = monatVersetzt(monat, 1);
  return h(versatz + anzahl > 35 ? 'main.schirm.monat.sechs' : 'main.schirm.monat', null,
    h('header.kopf.mit-schalter', null, h('h1', null, monatName(monat), monat.slice(0, 4) !== H.slice(0, 4) && h('small', null, ` ${j}`)), umschalter('monat')),
    h('div.wochentage', { 'aria-hidden': 'true' }, ...['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(x => h('span', null, x))),
    h('div.kalender', { role: 'group', 'aria-label': `Tage im ${monatName(monat)}` }, ...knoepfe),
    h('p.klein', null, 'Tage ohne Foto zeigen die Farbe der Stimmung.'), karte,
    h('div.blaettern', null, h('button.text', { disabled: vor < monatVersetzt(erster, -1), onclick: () => gehe('monat', { monat: vor }) }, ic('links'), monatName(vor)),
      h('button.text', { disabled: nach > H.slice(0, 7), onclick: () => gehe('monat', { monat: nach }) }, monatName(nach), ic('rechts'))));
}, 'jahr');

melde('tag', async ({ datum }) => {
  const t = await tagHolen(datum);
  if (istLeer(t)) { queueMicrotask(() => gehe('heute', { datum })); return h('main.schirm'); }
  const ids = (await Promise.all(t.fotos.map(async id => [id, await bild(id, 'fotos')]))).filter(([, u]) => u);
  let oben;
  if (ids.length) {
    const gross = h('img', { alt: 'Foto des Tages' }), knopf = h('button.gross', { 'aria-label': 'Foto groß ansehen', onclick: () => {
      const g = h('button.grossbild', { 'aria-label': 'Schließen', onclick: () => g.remove() }, h('img', { src: gross.src, alt: 'Foto des Tages' }));
      document.querySelector('#geraet').append(g);
    } }, gross);
    const klein = ids.map(([, u], i) => h('button', { 'aria-label': `Foto ${i + 1}`, onclick: () => zeige(i) }, h('img', { src: u, alt: '' })));
    const zeige = i => { gross.src = ids[i][1]; klein.forEach((k, n) => k.setAttribute('aria-pressed', n === i)); };
    zeige(Math.max(0, ids.findIndex(([id]) => id === t.kreis)));
    oben = [knopf, ids.length > 1 && h('div.daumen', { role: 'group', 'aria-label': 'Fotos des Tages' }, ...klein)];
  } else oben = [h('div.stimmungsbild', { stil: { '--hinten': t.stimmung == null ? 'var(--none)' : 'var(--bg0)' } }, sonne(t.stimmung))];
  const kachel = (n, v, f) => h('div', null, h('i', { stil: { background: f } }), h('span', null, h('small', null, n), v));
  return h('main.schirm.einzeltag', null,
    h('header.kopf.zurueck', null, h('button.rund', { 'aria-label': 'Zurück zum Monat', onclick: () => gehe('monat', { monat: datum.slice(0, 7), datum }) }, ic('links')),
      h('h1.klein', null, lang(datum)), h('button.text', { onclick: () => gehe('heute', { datum }) }, 'Ändern')),
    ...oben, h('div.tagtext', { tabindex: '0', role: 'region', 'aria-label': 'Text des Tages' }, h('p', null, t.text.trim() || h('span', null, 'Kein Text an diesem Tag.')), t.dabei.length ? h('p.klein', null, `Dabei: ${[...DABEI.filter(d => t.dabei.includes(d)), ...t.dabei.filter(d => !DABEI.includes(d))].join(', ')}`) : null),
    h('div.kacheln', null, kachel('Stimmung', t.stimmung == null ? 'offen' : STIMMUNG[t.stimmung], farbe(t)),
      ...Object.keys(TRACKER).map(k => kachel(TRACKER[k].name, t[k] == null ? 'offen' : stufeText(k, t[k]), t[k] == null ? 'transparent' : farbeStufe(k, t[k])))));
}, 'jahr');

const THEMEN = { stimmung: { name: 'Stimmung', probe: 'var(--m1)' }, sport: { name: 'Sport', probe: 'var(--s2)' }, lesen: { name: 'Lesen', probe: 'var(--l2)' }, lernen: { name: 'Lernen', probe: 'var(--e2)' } };
melde('jahr', async ({ thema = 'stimmung', jahr = Number(heute().slice(0, 4)) } = {}) => {
  const H = heute(), liste = await db.alle('tage'), tage = new Map(liste.map(t => [t.datum, t]));
  const erstes = Math.min(Number(H.slice(0, 4)), ...liste.map(t => Number(t.datum.slice(0, 4))));
  const S = thema === 'stimmung', T = TRACKER[thema];
  const farben = S ? STIMMUNG.map((_, i) => `var(--m${i})`) : T.stufen.map((_, i) => farbeStufe(thema, i));
  const namen = S ? STIMMUNG : T.stufen.map((s, i) => i === 0 ? s : i === 5 ? `über ${s.replace('+', '')}` : `${s} ${T.kurz}`);
  let treffer = 0, alle = 0;
  const punkte = [];
  for (let m = 0; m < 12; m++) {
    const n = new Date(jahr, m + 1, 0).getDate();
    punkte.push(h('div', null, h('span', null, 'JFMAMJJASOND'[m]), ...Array.from({ length: n }, (_, i) => {
      const d = iso(new Date(jahr, m, i + 1, 12)), v = tage.get(d)?.[thema];
      if (v != null) { alle++; if (S ? v < 2 : v > 0) treffer++; }
      return h('i', { 'data-leer': v == null, 'data-heute': d === H, stil: v == null ? null : { background: farben[v] } });
    })));
  }
  const tag = n => n === 1 ? 'Tag' : 'Tagen';
  const info = !alle ? 'Hier wächst mit jedem Eintrag ein Punkt.' : S ? `${treffer} von ${alle} ${tag(alle)} ${treffer === 1 ? 'war' : 'waren'} gut oder sehr gut.` : `An ${treffer} von ${alle} ${tag(alle)} ${T.tat}.`;
  return h('main.schirm.jahr', null,
    h('header.kopf.mit-schalter', null, h('h1', null, `Dein ${jahr}`), umschalter('jahr')),
    h('div.themen', { role: 'group', 'aria-label': 'Thema der Übersicht' }, ...Object.entries(THEMEN).map(([k, x]) => h('button', { 'aria-pressed': k === thema, stil: { '--an': x.probe }, onclick: () => gehe('jahr', { thema: k, jahr }) }, x.name))),
    h('div.raster', { role: 'img', 'aria-label': `Jahresübersicht ${THEMEN[thema].name}: ${info}` }, ...punkte),
    h('div.legende', null, ...namen.map((n, i) => h('span', null, h('i', { stil: { background: farben[i] } }), n))),
    h('div.jahrfuss', null, h('p', null, info),
      jahr > erstes && h('button.text', { onclick: () => gehe('jahr', { thema, jahr: jahr - 1 }) }, ic('links', 18), String(jahr - 1)),
      jahr < Number(H.slice(0, 4)) && h('button.text', { onclick: () => gehe('jahr', { thema, jahr: jahr + 1 }) }, String(jahr + 1), ic('rechts', 18))));
}, 'jahr');
