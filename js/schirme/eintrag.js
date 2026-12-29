// Der tägliche Eintrag in drei Schritten: Stimmung, Tracker, Tagebuch.
import { h, ic, blatt, meldung } from '../dom.js';
import { melde, gehe, beimVerlassen } from '../weg.js';
import { STIMMUNG, TRACKER, DABEI, stufeText, tagHolen, sichern, heute, lang, versetzt, alsDatum, istLeer, farbeStufe } from '../tage.js';
import { sonne, huegel, wolke, laufweg, nadel, buch, lernblatt, keksKlein } from '../bilder.js';
import { figur } from '../figuren.js';
import { countdowns, stand, restText } from '../countdown.js';
import { hinzufuegen, entfernen, bild } from '../foto.js';
import * as db from '../db.js';
export const picker = { offen: 0 }; // Zeitpunkt, zu dem die Fotoauswahl aufging (für die Code-Sperre)

// ---------- Stimmung ----------
melde('heute', async ({ datum = heute() } = {}) => {
  const tag = await tagHolen(datum), istHeute = datum === heute();
  const mitte = h('div.himmel-mitte'), wahl = h('div.stimmungen', { role: 'group', 'aria-label': 'Stimmung wählen' });
  const zeile = h('div.zeile'), chips = h('div.chips', { role: 'group', 'aria-label': 'Was war dabei?' });
  const s = sonne(tag.stimmung); mitte.append(s);
  const knoepfe = STIMMUNG.map((n, i) => h('button', { onclick: () => { tag.stimmung = i; sichern(tag, 'stimmung'); malen(); } }, h('i', { stil: { background: `var(--m${i})` } }), n));
  wahl.append(...knoepfe);
  function malen() {
    const neu = sonne(tag.stimmung), alt = mitte.firstChild;
    alt.replaceChildren(...neu.childNodes); alt.dataset.m = neu.dataset.m; alt.style.setProperty('--farbe', neu.style.getPropertyValue('--farbe'));
    knoepfe.forEach((k, i) => k.setAttribute('aria-pressed', i === tag.stimmung));
    zeile.replaceChildren(tag.stimmung === 4
      ? h('span', null, 'Reden hilft: ', h('a', { href: 'tel:116111' }, 'Nummer gegen Kummer, 116 111'))
      : istHeute ? 'Was war heute dabei?' : 'Was war dabei?');
    const eigene = tag.dabei.filter(d => !DABEI.includes(d));
    chips.replaceChildren(...DABEI.map((n, i) => chip(n, ic(n, 19), tag.dabei.includes(n), i, () => { umschalten(tag, n); malen(); })),
      chip(eigene.length ? eigene.length > 1 ? `${eigene.length} eigene` : eigene[0] : 'Eigenes', ic(eigene.length ? 'haken' : 'plus', 19), !!eigene.length, 5, () => eigenes(tag, malen)));
  }
  malen();
  // Der nächste Countdown und der Keks gehören nur zu heute, nicht zu nachgetragenen Tagen.
  const [naechster] = istHeute ? (await countdowns()).laufend : [], keks = istHeute && !await db.holen('kekse', datum);
  return h('main.schirm.himmel', null, wolke('-26px', '15%', 104, .9), wolke('76%', '25%', 112, .8), wolke('78%', '12%', 54, .7),
    h('header.kopf', null,
      h('div.kopfzeile', null, h('span', null, lang(datum)),
        istHeute ? h('button.text', { onclick: () => nachtragen() }, ic('links'), 'Nachtragen') : h('button.text', { onclick: () => gehe('heute') }, 'Zu heute', ic('rechts', 20))),
      h('h1', null, istHeute ? 'Wie hell war dein Tag?' : 'Wie hell war der Tag?')),
    h('div.szene', null, mitte, huegel(), naechster && waechst(naechster)),
    h('div.boden', null, wahl, zeile, chips, h('div.weiter', null, h('button.haupt', { onclick: () => gehe('tracker', { datum }) }, 'Weiter'),
      keks && h('button.keksknopf', { 'aria-label': 'Zum Glückskeks von heute', onclick: () => gehe('keks', { danach: ['heute'] }) }, keksKlein()))));
}, 'heute');

function waechst(c) {
  const { rest, t } = stand(c);
  return h('button.waechst', { 'aria-label': `Countdown ${c.name}, ${restText(rest)}`, onclick: () => gehe('countdown', { id: c.id, zurueck: 'heute' }) }, figur(c.figur, t), h('span', null, rest ? `${rest} ${rest === 1 ? 'Tag' : 'Tage'}` : 'Heute!'));
}
const chip = (name, symbol, an, farbe, tun) => h('button.chip', { 'aria-pressed': an, onclick: tun, stil: { '--an': `var(--d${farbe})` } }, symbol, h('span', null, name));
function umschalten(tag, name) {
  tag.dabei = tag.dabei.includes(name) ? tag.dabei.filter(x => x !== name) : [...tag.dabei, name];
  sichern(tag, 'dabei');
}
async function eigenes(tag, fertig) {
  let liste = await db.wert('eigene') ?? [];
  blatt('Was war noch dabei?', zu => {
    const wahl = h('div.chips.frei'), feld = h('input.feld', { maxlength: 18, placeholder: 'Zum Beispiel Kino', 'aria-label': 'Eigenes Stichwort', autocomplete: 'off', enterkeyhint: 'done' });
    const malen = () => wahl.replaceChildren(...[...new Set([...liste, ...tag.dabei.filter(d => !DABEI.includes(d))])].map((n, i) => chip(n, null, tag.dabei.includes(n), i % 6, () => { umschalten(tag, n); malen(); fertig(); })));
    malen();
    const dazu = async e => {
      e.preventDefault();
      const n = feld.value.trim(); if (!n) return;
      feld.value = '';
      if (!DABEI.includes(n) && !liste.includes(n)) { liste = [n, ...liste].slice(0, 12); await db.setzeWert('eigene', liste); }
      if (!tag.dabei.includes(n)) umschalten(tag, n);
      malen(); fertig();
    };
    return [wahl, h('form.reihe', { onsubmit: dazu }, feld, h('button.neben', { type: 'submit' }, 'Dazu')), h('button.haupt', { onclick: zu }, 'Fertig')];
  });
}
async function nachtragen() {
  const tage = await Promise.all(Array.from({ length: 7 }, (_, i) => tagHolen(versetzt(heute(), -i - 1))));
  blatt('Welchen Tag nachtragen?', zu => [h('div.liste', null, ...tage.map((t, i) => h('button.eintrag', { onclick: () => { zu(); gehe('heute', { datum: t.datum }); } },
    h('i.kreis', { stil: { background: istLeer(t) ? 'transparent' : t.stimmung == null ? 'var(--none)' : `var(--m${t.stimmung})` }, 'data-leer': istLeer(t) }),
    h('span', null, i ? lang(t.datum) : `Gestern, ${lang(t.datum)}`), h('small', null, istLeer(t) ? 'leer' : 'eingetragen')))),
    h('button.neben.breit', { onclick: () => { zu(); gehe('monat'); } }, 'Weiter zurück im Monat')]);
}

// ---------- Sport, Lesen, Lernen ----------
melde('tracker', async ({ datum = heute() }) => {
  const tag = await tagHolen(datum);
  const setze = (t, i, malen) => () => {
    tag[t] = i;
    if (t === 'sport') { // Sport über "nicht" setzt das Stichwort Sport selbst, "nicht" nimmt es zurück
      tag.dabei = tag.dabei.filter(x => x !== 'Sport');
      if (i) tag.dabei.push('Sport');
    }
    sichern(tag, t, ...(t === 'sport' ? ['dabei'] : [])); malen();
  };
  const kopf = (t, wert) => h('div.kartenkopf', null, h('h2', null, TRACKER[t].name), wert);
  function sport() {
    const wert = h('span', { 'aria-live': 'polite' }), feld = h('div.sportfeld', { role: 'group', 'aria-label': 'Sport in Minuten' });
    const malen = () => {
      const s = tag.sport; wert.textContent = stufeText('sport', s);
      feld.replaceChildren(laufweg(s), ...TRACKER.sport.stufen.map((n, i) => {
        const p = nadel(i === s ? 46 : 30, i === s ? 'gewaehlt' : i < (s ?? 0) ? 'vorbei' : '');
        p.style.top = `${i % 2 ? 57 : 79}px`;
        return h('button', { 'aria-pressed': i === s, onclick: setze('sport', i, malen) }, p, h('span', null, n));
      }));
    };
    malen(); return h('section.karte.sport', null, kopf('sport', wert), feld);
  }
  function mitBild(t, zeichnen) {
    const wert = h('span', { 'aria-live': 'polite' }), platz = h('div.bildplatz'), raster = h('div.stufen', { role: 'group', 'aria-label': `${TRACKER[t].name} in ${TRACKER[t].einheit}` });
    const malen = () => {
      const s = tag[t]; wert.textContent = stufeText(t, s); platz.replaceChildren(zeichnen(s));
      raster.replaceChildren(...TRACKER[t].stufen.map((n, i) => h('button', { 'aria-pressed': i === s, onclick: setze(t, i, malen), stil: { '--an': farbeStufe(t, i ? 2 : 0) } }, n)));
    };
    malen(); return h('section.karte.quer', null, platz, h('div', null, kopf(t, wert), raster));
  }
  return h('main.schirm', null,
    h('header.kopf.zurueck', null, h('button.rund', { 'aria-label': 'Zurück zur Stimmung', onclick: () => gehe('heute', { datum }) }, ic('links')),
      h('h1', null, datum === heute() ? 'Wie viel war es heute?' : `Wie viel am ${alsDatum(datum).getDate()}.${alsDatum(datum).getMonth() + 1}.?`)),
    h('div.karten', null, sport(), mitBild('lesen', buch), mitBild('lernen', lernblatt)),
    h('div.fuss', null, h('button.haupt', { onclick: () => gehe('tagebuch', { datum }) }, 'Weiter')));
}, 'heute');

// ---------- Fotos und Text ----------
// Fotos werden im Hintergrund verkleinert, auch wenn man den Bildschirm verlässt. Wer zurückkommt, sieht den Stand.
const inArbeit = new Set(), fotosNeu = datum => document.dispatchEvent(new CustomEvent('fotos', { detail: datum }));
melde('tagebuch', async ({ datum = heute() }) => {
  const tag = await tagHolen(datum), plaetze = h('div.fotos'), zahl = h('p.klein', { 'aria-live': 'polite' });
  const auswahl = h('input', { type: 'file', accept: 'image/*', multiple: true, hidden: true, onchange: laden, oncancel: () => { picker.offen = 0; } });
  async function laden() {
    picker.offen = 0;
    const alle = [...auswahl.files], platz = 3 - tag.fotos.length, dateien = alle.slice(0, platz);
    auswahl.value = '';
    if (!dateien.length) return;
    inArbeit.add(datum); fotosNeu(datum);
    let fehler = 0;
    for (const d of dateien) { try { await hinzufuegen(datum, d); } catch (f) { console.warn(f); fehler++; } fotosNeu(datum); }
    inArbeit.delete(datum); fotosNeu(datum);
    if (fehler) meldung(fehler > 1 ? `${fehler} Fotos ließen sich nicht übernehmen.` : 'Ein Foto ließ sich nicht übernehmen.', 6000);
    else if (alle.length > platz) meldung('Mehr als drei Fotos passen nicht in einen Tag.');
  }
  const oeffnen = () => { picker.offen = Date.now(); auswahl.click(); };
  let stand = 0;
  async function malen() {
    const meiner = ++stand, { fotos } = await tagHolen(datum), n = fotos.length, laeuft = inArbeit.has(datum);
    const urls = await Promise.all(fotos.map((id, i) => bild(id, i ? 'mini' : 'fotos')));
    if (meiner !== stand) return; // inzwischen gibt es einen neueren Stand
    tag.fotos = fotos;
    plaetze.replaceChildren(...[0, 1, 2].map(i => i < n
      ? h('div.foto', null, h('img', { src: urls[i], alt: `Foto ${i + 1}` }), h('button', { 'aria-label': `Foto ${i + 1} entfernen`, onclick: () => weg(fotos[i]) }, h('span', null, ic('x', 16))))
      : h('button.foto.frei', { onclick: oeffnen, disabled: laeuft, 'data-naechstes': i === n, 'aria-label': 'Foto hinzufügen' }, h('span', null, ic(i ? 'plus' : 'kamera', i ? 22 : 28)), i === n && laeuft ? 'Lädt …' : i ? 'Foto' : 'Foto hinzufügen')));
    zahl.textContent = n ? `${n} von 3 Fotos` : 'Noch kein Foto. Bis zu drei sind möglich.';
  }
  const weg = id => blatt('Foto entfernen?', zu => [h('p', null, 'Es verschwindet aus diesem Tag. In deiner Fotos-App bleibt es, falls es dort liegt.'),
    h('button.haupt', { onclick: async () => { zu(); await entfernen(datum, id); malen(); } }, 'Entfernen'), h('button.neben.breit', { onclick: zu }, 'Behalten')]);

  let uhr;
  const speichern = () => { clearTimeout(uhr); uhr = null; return sichern(tag, 'text'); };
  const text = h('textarea', { 'aria-label': 'Kurz notiert', placeholder: datum === heute() ? 'Was bleibt von heute?' : 'Was bleibt von diesem Tag?', maxlength: 2000, wert: tag.text,
    oninput: () => { tag.text = text.value; clearTimeout(uhr); uhr = setTimeout(speichern, 400); },
    onfocus: () => document.documentElement.classList.add('schreibt'),
    onblur: () => { document.documentElement.classList.remove('schreibt'); if (uhr) speichern(); } });
  const raus = () => { if (uhr) speichern(); };
  const nachladen = e => { if (e.detail === datum) malen(); };
  document.addEventListener('visibilitychange', raus); document.addEventListener('fotos', nachladen);
  beimVerlassen(() => { document.removeEventListener('visibilitychange', raus); document.removeEventListener('fotos', nachladen); document.documentElement.classList.remove('schreibt'); return uhr ? speichern() : null; });
  await malen();
  return h('main.schirm.tagebuch', null,
    h('header.kopf.zurueck', null, h('button.rund', { 'aria-label': 'Zurück zu Sport, Lesen, Lernen', onclick: () => gehe('tracker', { datum }) }, ic('links')),
      h('h1', null, datum === heute() ? 'Was war heute los?' : 'Was war los?')),
    plaetze, zahl,
    h('section.karte.notiz', null, h('div.kartenkopf', null, h('h2', null, 'Kurz notiert'), h('button.text.schreibfertig', { onpointerdown: e => e.preventDefault(), onclick: () => text.blur() }, 'Fertig')), text, h('small', null, 'Ein, zwei Sätze reichen.')),
    h('div.fuss', null, h('button.haupt', { onclick: async () => {
      if (uhr) await speichern();
      if (datum === heute() && !await db.holen('kekse', datum)) return gehe('keks', { danach: ['tag', { datum }] });
      gehe('tag', { datum });
    } }, 'Fertig')), auswahl);
}, 'heute');
