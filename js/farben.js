// Liste der wählbaren Farbschemata. Die Farben selbst stehen in css/farben.css.
import { wert, setzeWert } from './db.js';
export const FARBEN = [
  { id: 'rosa-mint', name: 'Rosa und Mint', proben: ['#D9F3E8', '#F7AFC0', '#FBDD85', '#63B3A5'], leiste: '#D9F3E8' },
];
let aktuell = FARBEN[0];
export const farbe = () => aktuell;
function zeigen(id) {
  aktuell = FARBEN.find(f => f.id === id) ?? FARBEN[0]; // unbekanntes Schema: zurück zum Standard
  document.documentElement.dataset.farbe = aktuell.id;
  document.querySelector('meta[name=theme-color]').content = aktuell.leiste;
}
export const farbeLaden = async () => zeigen(await wert('farbe'));
export async function farbeWaehlen(id) { zeigen(id); await setzeWert('farbe', id); }
