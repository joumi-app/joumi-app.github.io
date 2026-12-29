// Start, Sperre beim Zurückkommen, Tageswechsel.
import { h, svg } from './dom.js';
import { wert, TEST } from './db.js';
import { farbeLaden } from './farben.js';
import { gehe, ort, verlassen } from './weg.js';
import { heute } from './tage.js';
import { sonne, huegel, wolke } from './bilder.js';
import { sicherungsstand, sicherungsHinweis, testSchluessel } from './schirme/meins.js';
import { einrichten, sperren, istGesperrt } from './schirme/sperre.js';
import { picker } from './schirme/eintrag.js';
import './schirme/rueckblick.js';
import './schirme/keks.js';
import './schirme/sammlung.js';
import './schirme/regal.js';

const wurzel = document.documentElement;
const istIphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const alsApp = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

// Safari und die App auf dem Home-Bildschirm haben getrennte Speicher. Im Safari-Tab gibt es deshalb nur die Anleitung.
function anleitung() {
  const b = document.querySelector('#sperre'); b.hidden = false;
  const teilen = svg(22, 22, '0 0 24 24', '<path d="M12 15V4M8 7.500L12 3.500l4 4M7 11H5.500v9h13v-9H17"/>', 'ic');
  b.append(wolke('-24px', '14%', 116, .9), wolke('75%', '11%', 112, .8), huegel(), h('div.willkommen', null, h('div.logo', null, sonne(0)),
    h('header.sperrkopf', null, h('h1', null, 'Hol Joumi auf deinen Home-Bildschirm'), h('p', null, 'Nur dort läuft die App, auch ohne Internet.')),
    h('ol.schritte', null, h('li', null, 'Tipp auf „Teilen“ ', teilen, ' (je nach iPhone erst auf „…“)'), h('li', null, 'Wähl „Zum Home-Bildschirm“'), h('li', null, 'Tipp auf „Hinzufügen“ und öffne Joumi dort'))));
}
async function start() {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(f => console.warn(f));
  if (istIphone && !alsApp) return anleitung();
  await farbeLaden();
  if (TEST) { await testSchluessel(); wurzel.classList.add('testbereich'); await gehe('meins'); return; }
  if (await wert('code')) await sperren(); else await einrichten();
  navigator.storage?.persist?.().catch(() => {});
  await sicherungsstand();
  await gehe('heute');
  await sicherungsHinweis();
  let weg = 0, tag = heute();
  document.addEventListener('visibilitychange', async () => {
    if (document.hidden) { weg = Date.now(); wurzel.classList.add('verdeckt'); return; }
    navigator.serviceWorker?.getRegistration().then(r => r?.update()).catch(() => {});
    // Nach einer Minute wieder sperren. Während der Fotoauswahl gelten zehn Minuten.
    const grenze = picker.offen ? 600000 : 60000, lange = Date.now() - weg > grenze;
    if (lange && !istGesperrt()) { const p = sperren(); wurzel.classList.remove('verdeckt'); await p; } else wurzel.classList.remove('verdeckt');
    if (tag !== heute() && !istGesperrt()) { tag = heute(); await sicherungsstand(); if (ort.name !== 'meins') await gehe('heute'); }
    if (!istGesperrt()) await sicherungsHinweis();
  });
  // Liegt die App um 4 Uhr offen da, zieht sie selbst in den neuen Tag um. Angefangenes bleibt stehen.
  setInterval(() => {
    if (tag === heute() || document.hidden || istGesperrt() || document.querySelector('.huelle')) return;
    if (!['heute', 'keks', 'sammlung', 'countdown'].includes(ort.name) || (ort.daten.datum ?? tag) !== tag) return;
    tag = heute(); gehe(ort.name, { ...ort.daten, datum: undefined, frisch: undefined }).then(sicherungsstand);
  }, 20000);
  addEventListener('pagehide', () => verlassen());
}
// Höhe über der Bildschirmtastatur, damit das Textfeld sichtbar bleibt
const vv = window.visualViewport;
const messen = () => { wurzel.style.setProperty('--sicht', `${vv.height}px`); if (wurzel.classList.contains('schreibt')) scrollTo(0, 0); };
if (vv) { vv.addEventListener('resize', messen); vv.addEventListener('scroll', messen); messen(); }

start().catch(f => {
  console.error(f);
  document.querySelector('#app').replaceChildren(h('p.startfehler', null, 'Joumi konnte nicht starten. Schließ die App ganz und öffne sie neu. Lösch sie nicht vom Home-Bildschirm, sonst sind die Einträge weg.'));
});
