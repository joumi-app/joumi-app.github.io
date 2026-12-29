// Countdowns: Aus Start- und Enddatum ergibt sich alles andere. Deshalb wächst jede Figur auch ohne Eintrag und ohne geöffnete App.
import * as db from './db.js';
import { heute, alsDatum, versetzt, anreihen } from './tage.js';
export const HOECHSTENS = 3;
const JAHR = 366;
const tageZwischen = (a, b) => Math.round((alsDatum(b) - alsDatum(a)) / 86400000);

// Am Zieltag ist die Figur fertig, ab dem Tag danach liegt sie in der Sammlung.
export function stand(c, h = heute()) {
  const gesamt = Math.max(1, tageZwischen(c.von, c.bis)), tag = Math.min(gesamt, Math.max(0, tageZwischen(c.von, h)));
  return { gesamt, tag, rest: gesamt - tag, t: Math.max(.03, tag / gesamt), fertig: h > c.bis };
}
export const restText = rest => rest === 0 ? 'heute' : rest === 1 ? 'noch 1 Tag' : `noch ${rest} Tage`;
const nachEnde = (a, b) => a.bis.localeCompare(b.bis) || a.erstellt - b.erstellt;
export async function countdowns() {
  const alle = (await db.alle('countdowns')).sort(nachEnde), h = heute();
  return { laufend: alle.filter(c => !stand(c, h).fertig), fertig: alle.filter(c => stand(c, h).fertig).reverse() };
}
export const fruehestens = () => versetzt(heute(), 1), spaetestens = () => versetzt(heute(), JAHR);
// Gibt den Hinweistext zurück oder null. Das iPhone hält sich bei Datumsfeldern nicht an Grenzen, deshalb wird hier geprüft.
export function pruefen({ name, bis }, bisher = null) {
  if (!name.trim()) return 'Gib deinem Countdown noch einen Namen.';
  if (!bis) return 'Such noch das Datum aus.';
  if (bis === bisher) return null; // unverändert ist auch am Zieltag erlaubt
  if (bis < fruehestens()) return 'Das Datum muss nach heute liegen.';
  if (bis > spaetestens()) return 'Höchstens ein Jahr im Voraus.';
  return null;
}
// Gibt false zurück, wenn schon drei laufen.
export const anlegen = ({ name, bis, figur }) => anreihen(async () => {
  if ((await countdowns()).laufend.length >= HOECHSTENS) return false;
  await db.legeCountdown({ id: crypto.randomUUID(), name: name.trim(), figur, von: heute(), bis, erstellt: Date.now() });
  return true;
});
export const aendern = (id, { name, bis, figur }) => anreihen(async () => {
  const c = await db.holen('countdowns', id);
  if (c) await db.legeCountdown({ ...c, name: name.trim(), bis, figur });
});
export const loeschen = id => anreihen(() => db.loescheCountdown(id));
