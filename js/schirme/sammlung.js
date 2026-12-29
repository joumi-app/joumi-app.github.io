// Sammlung: laufende Countdowns, fertige Figuren, behaltene Sprüche und Platzhalter für das, was noch kommt.
import { h, ic, blatt, meldung } from '../dom.js';
import { melde, gehe } from '../weg.js';
import { lang, heute } from '../tage.js';
import { wolke, huegel, zettelBild, regalBild, briefeBild } from '../bilder.js';
import { FIGUREN, figur } from '../figuren.js';
import { HOECHSTENS, countdowns, stand, restText, pruefen, anlegen, aendern, loeschen, fruehestens, spaetestens } from '../countdown.js';
import * as db from '../db.js';

const mitJahr = d => `${lang(d)} ${d.slice(0, 4)}`;
const kurz = d => { const [j, m, t] = d.split('-').map(Number); return `${t}.${m}.${j}`; };

melde('sammlung', async () => {
  const [{ laufend, fertig }, kekse] = await Promise.all([countdowns(), db.alle('kekse')]);
  const sprueche = kekse.filter(k => k.behalten).sort((a, b) => b.datum.localeCompare(a.datum));
  const zeigen = c => gehe('countdown', { id: c.id, zurueck: 'sammlung' }), neu = () => gehe('countdown-neu');
  const lauf = c => { const { rest, t } = stand(c); return h('button', { onclick: () => zeigen(c) }, figur(c.figur, t), h('b', null, c.name), h('small', null, restText(rest))); };
  const kachel = (name, zahl, bild, tun, bald) => h('button.kachel', { 'data-bald': !!bald, onclick: tun }, h('span.kachelbild', null, bild), h('span.kachelname', null, h('b', null, name), h('small', null, bald ? 'kommt bald' : zahl)));
  const figurenBlatt = () => fertig.length
    ? blatt('Deine Figuren', () => h('div.figuren', null, ...fertig.map(c => h('button', { onclick: () => zeigen(c) }, figur(c.figur, 1), h('b', null, c.name), h('small', null, kurz(c.bis))))))
    : meldung('Noch keine. Sobald ein Countdown sein Ziel erreicht hat, steht seine Figur hier.', 5000);
  const spruecheBlatt = () => sprueche.length
    ? blatt('Deine Sprüche', () => sprueche.map(x => h('div.spruch', null, h('p', null, x.text), h('small', null, mitJahr(x.datum)))))
    : meldung('Noch keiner. Tipp auf das Herz, wenn dir ein Spruch aus dem Glückskeks gefällt.', 5000);
  return h('main.schirm.sammlung', null, wolke('74%', '4%', 104, .8), h('header.kopf', null, h('h1', null, 'Sammlung')),
    h('h2', null, 'Läuft gerade'),
    laufend.length
      ? h('section.karte.laufend', null, ...laufend.map(lauf), laufend.length < HOECHSTENS && h('button', { onclick: neu }, h('i', null, ic('plus')), h('b', null, 'Neuer'), h('small', { 'aria-hidden': 'true' }, '\u00a0')))
      : h('section.karte.leer', null, figur('falter', .5), h('div', null, h('p', null, 'Worauf freust du dich? Bis dahin wächst jeden Tag eine Figur.'), h('button.haupt', { onclick: neu }, 'Countdown starten'))),
    h('h2', null, 'Aufgehoben'),
    h('div.kachelfeld', null,
      kachel('Figuren', fertig.length, fertig.length ? fertig.slice(0, 2).map(c => figur(c.figur, 1)) : [figur('dahlie', 1, 'blass'), figur('glocken', 1, 'blass')], figurenBlatt),
      kachel('Sprüche', sprueche.length, zettelBild(), spruecheBlatt),
      kachel('Bücher', 0, regalBild(), () => meldung('Das Bücherregal kommt mit der nächsten Version.'), true),
      kachel('Briefe', 0, briefeBild(), () => meldung('Briefe an dein späteres Ich kommen später dazu.'), true)));
}, 'sammlung');

// ---------- Eine Figur im Vollbild ----------
melde('countdown', async ({ id, zurueck = 'sammlung' }) => {
  const c = await db.holen('countdowns', id), raus = () => gehe(zurueck);
  if (!c) return h('main.schirm.voll.wachsen', null, vollKopf('Countdown', null, raus), h('p.klein.mitte', null, 'Diesen Countdown gibt es nicht mehr.'));
  const { gesamt, tag, rest, t, fertig } = stand(c);
  const links = fertig ? h('button.text', { onclick: () => loeschFrage(c, 'sammlung') }, 'Löschen') : h('button.text', { onclick: () => gehe('countdown-neu', { id, zurueck }) }, 'Ändern');
  return h('main.schirm.voll.wachsen', null, wolke('-26px', '20%', 104, .9), wolke('76%', '27%', 112, .8), h('div.wiese', { 'aria-hidden': 'true' }, huegel()),
    vollKopf(c.name, links, raus),
    h('p.rest', null, fertig ? 'Fertig gewachsen' : rest ? restText(rest) : 'Heute ist es so weit'),
    h('div.figurbuehne', null, figur(c.figur, t, '', true)),
    h('section.karte', null, h('p', null, h('b', null, mitJahr(c.bis))),
      h('progress', { max: gesamt, wert: tag, 'aria-label': 'Vergangene Tage' }),
      h('small', null, fertig ? `Gewachsen in ${gesamt} ${gesamt === 1 ? 'Tag' : 'Tagen'}` : tag ? `Tag ${tag} von ${gesamt}` : 'Heute gestartet, morgen ist schon mehr zu sehen')));
});
const vollKopf = (titel, links, raus) => h('header.vollkopf', null, h('span', null, links), h('h1', null, titel), h('button.rund.weiss', { 'aria-label': 'Schließen', onclick: raus }, ic('x', 20)));
const loeschFrage = (c, dann) => blatt('Countdown löschen?', zu => [h('p', null, `„${c.name}“ verschwindet samt Figur. Zurückholen geht nicht.`),
  h('button.haupt', { onclick: zu }, 'Behalten'), h('button.neben.breit', { onclick: async () => { zu(); await loeschen(c.id); gehe(dann); } }, 'Löschen')]);

// ---------- Anlegen und Ändern ----------
melde('countdown-neu', async ({ id, zurueck = 'sammlung' } = {}) => {
  const alt = id && await db.holen('countdowns', id), e = alt ? { ...alt } : { name: '', bis: '', figur: FIGUREN[0].id };
  const raus = () => alt ? gehe('countdown', { id, zurueck }) : gehe('sammlung');
  const hinweis = h('p.klein.mitte', { 'aria-live': 'polite' });
  const sagen = () => {
    const datumFehlt = !e.bis, fehler = datumFehlt ? null : pruefen({ ...e, name: 'x' }, alt?.bis);
    huelle.dataset.leer = datumFehlt;
    hinweis.textContent = fehler ?? (datumFehlt ? 'Die Figur wächst ab heute, jeden Tag ein Stück.' : `${alt ? 'Dann sind es' : 'Startet heute,'} ${restText(stand({ von: heute(), bis: e.bis }).rest)}.`);
  };
  const name = h('input.feld', { id: 'cd-name', maxlength: 20, placeholder: 'Zum Beispiel Klassenfahrt', autocomplete: 'off', enterkeyhint: 'done', wert: e.name, oninput: () => { e.name = name.value; }, onkeydown: x => { if (x.key === 'Enter') name.blur(); } });
  const datum = h('input.feld', { id: 'cd-datum', type: 'date', min: fruehestens(), max: spaetestens(), wert: e.bis, oninput: () => { e.bis = datum.value; sagen(); } });
  const huelle = h('div.datumsfeld', null, datum);
  const wahl = FIGUREN.map(f => h('button', { onclick: () => { e.figur = f.id; malen(); } }, figur(f.id, 1), h('span', null, f.name)));
  const malen = () => wahl.forEach((k, i) => k.setAttribute('aria-pressed', FIGUREN[i].id === e.figur));
  malen(); sagen();
  let laeuft = false;
  const fertig = async () => {
    const fehler = pruefen(e, alt?.bis);
    if (fehler) return meldung(fehler);
    if (laeuft) return; // ein doppelter Tipp soll keinen zweiten Countdown anlegen
    laeuft = true;
    try {
      if (alt) { await aendern(id, e); return raus(); }
      const geht = await anlegen(e);
      gehe('sammlung');
      if (!geht) meldung(`Mehr als ${HOECHSTENS} Countdowns gleichzeitig gehen nicht.`);
    } catch { laeuft = false; } // die Meldung dazu kommt aus anreihen
  };
  return h('main.schirm.voll.countdown-neu', null, vollKopf(alt ? 'Countdown ändern' : 'Neuer Countdown', null, raus),
    h('label', { for: 'cd-name' }, 'Worauf freust du dich?'), name, h('label', { for: 'cd-datum' }, 'Wann ist es so weit?'), huelle,
    h('h2', { id: 'cd-figur' }, 'Was soll wachsen?'), h('div.figurwahl', { role: 'group', 'aria-labelledby': 'cd-figur' }, ...wahl), hinweis,
    h('button.haupt', { onclick: fertig }, alt ? 'Speichern' : 'Countdown starten'), alt && h('button.text.wegwerfen', { onclick: () => loeschFrage(alt, zurueck) }, 'Countdown löschen'));
});
