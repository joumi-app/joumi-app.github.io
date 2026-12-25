// Wechsel zwischen den Bildschirmen.
import { h, ic, blaetterZu } from './dom.js';
import { fertigGeschrieben } from './tage.js';
const schirme = {};
export const melde = (name, bauen, reiter) => { schirme[name] = { bauen, reiter }; };
export const ort = { name: null, daten: {}, sicherungFaellig: false };
let lauf = 0, vorWechsel = null;
export const beimVerlassen = fn => { vorWechsel = fn; };
export const verlassen = () => { const f = vorWechsel; vorWechsel = null; return f?.(); };

export async function gehe(name, daten = {}) {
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
function leiste(aktiv) {
  const knopf = (k, name, ziel) => h('button', { 'aria-current': k === aktiv ? 'page' : null, onclick: () => gehe(ziel) }, ic(k, 21), name,
    k === 'meins' && ort.sicherungFaellig && h('i.punkt', { 'aria-label': 'Sicherung fällig' }));
  return h('nav.leiste', { 'aria-label': 'Hauptmenü' }, knopf('heute', 'Heute', 'heute'), knopf('jahr', 'Rückblick', 'monat'), knopf('keks', 'Keks', 'keks'), knopf('meins', 'Meins', 'meins'));
}
