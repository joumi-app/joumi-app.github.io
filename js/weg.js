// Wechsel zwischen den Bildschirmen.
import { h, ic, blaetterZu, meldung } from './dom.js';
import { TEST } from './db.js';
import { fertigGeschrieben } from './tage.js';
const schirme = {};
// reiter ist der Name in der unteren Leiste. Ohne ihn füllt der Bildschirm alles aus, dann mit der Klasse "voll".
export const melde = (name, bauen, reiter) => { schirme[name] = { bauen, reiter }; };
export const ort = { name: null, daten: {}, sicherungFaellig: false };
let lauf = 0, vorWechsel = null;
export const beimVerlassen = fn => { vorWechsel = fn; };
export const verlassen = () => { const f = vorWechsel; vorWechsel = null; return f?.(); };

// Klappt ein Wechsel nicht, sagt die App das. Ein Knopf, der stumm nichts tut, sieht aus wie Datenverlust.
export async function gehe(name, daten) {
  try { await wechseln(name, daten); }
  catch (f) { console.error(f); meldung('Das hat gerade nicht geklappt. Wisch Joumi weg und öffne die App neu. Deine Einträge bleiben erhalten.', 0); }
}
async function wechseln(name, daten = {}) {
  document.querySelector('.meldung[data-bleibt=false]')?.remove(); // sie gehört zum alten Bildschirm und würde hier Knöpfe verdecken
  const meiner = ++lauf;
  await verlassen();
  await fertigGeschrieben(); // der neue Bildschirm soll immer den letzten Stand lesen
  blaetterZu();
  const { bauen, reiter } = schirme[name];
  const inhalt = await bauen(daten);
  if (meiner !== lauf) return; // inzwischen wurde schon weitergetippt
  bilderFreigebenNach(inhalt);
  Object.assign(ort, { name, daten });
  const app = document.querySelector('#app');
  app.dataset.schirm = name;
  app.querySelector('.schirm')?.remove(); app.querySelector('.leiste')?.remove();
  app.prepend(inhalt);
  if (reiter) app.append(leiste(reiter));
}
// Erst nach dem Aufbau: Adressen des neuen Bildschirms sollen gültig bleiben.
let alteBilder = [];
function bilderFreigebenNach(inhalt) {
  const jetzt = [...inhalt.querySelectorAll('img')].map(i => i.src);
  alteBilder.filter(u => !jetzt.includes(u)).forEach(u => URL.revokeObjectURL(u));
  alteBilder = jetzt;
}
export const testVerlassen = async () => { await fertigGeschrieben(); location.assign('./'); };
function leiste(aktiv) {
  const knopf = (k, name, ziel) => h('button', { 'aria-current': k === aktiv ? 'page' : null, onclick: () => gehe(ziel) }, ic(k, 21), name,
    k === 'meins' && ort.sicherungFaellig && h('i.punkt', { 'aria-label': 'Sicherung fällig' }));
  // Im Testbereich gibt es kein "Heute", damit ihn niemand mit dem echten Tagebuch verwechselt.
  if (TEST) return h('nav.leiste.im-test', { 'aria-label': 'Testbereich' }, h('button', { onclick: testVerlassen }, ic('links', 21), 'Verlassen'), knopf('jahr', 'Rückblick', 'monat'), knopf('sammlung', 'Sammlung', 'sammlung'), knopf('meins', 'Testbereich', 'meins'));
  return h('nav.leiste', { 'aria-label': 'Hauptmenü' }, knopf('heute', 'Heute', 'heute'), knopf('jahr', 'Rückblick', 'monat'), knopf('sammlung', 'Sammlung', 'sammlung'), knopf('meins', 'Meins', 'meins'));
}
