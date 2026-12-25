// Einrichtung beim ersten Start und Code-Sperre.
import { h, blaetterZu } from '../dom.js';
import { huegel, wolke, sonne } from '../bilder.js';
import { neuerSchluessel, codePruefwert, codeStimmt, pur } from '../krypto.js';
import { schluesselKarte, ladenDialog, dateiWaehlen } from './meins.js';
import * as db from '../db.js';

const buehne = () => document.querySelector('#sperre');
function zeige(...inhalt) {
  const b = buehne(); b.hidden = false; document.querySelector('#app').inert = true;
  b.replaceChildren(wolke('-24px', '14%', 116, .9), wolke('75%', '11%', 112, .8), huegel(), ...inhalt);
}
function weg() { buehne().hidden = true; buehne().replaceChildren(); document.querySelector('#app').inert = false; }
const kopf = (t, s) => h('header.sperrkopf', null, h('h1', null, t), h('p', { 'aria-live': 'polite' }, s));

// Zahlenfeld. fertig(code) liefert bei Ablehnung den neuen Hinweistext zurück, sonst nichts.
function zahlenfeld(titel, hinweis, fertig, unten) {
  let code = '', arbeitet = false;
  const k = kopf(titel, hinweis), punkte = Array.from({ length: 6 }, () => h('i')), reihe = h('div.codepunkte', { 'aria-hidden': 'true' }, ...punkte);
  const malen = () => punkte.forEach((p, i) => p.toggleAttribute('data-voll', i < code.length));
  const tippe = async z => {
    if (arbeitet) return;
    code = z === 'x' ? code.slice(0, -1) : (code + z).slice(0, 6); malen();
    if (code.length < 6) return;
    arbeitet = true;
    const nein = await fertig(code);
    arbeitet = false; code = '';
    if (nein) { k.lastChild.textContent = nein; malen(); reihe.classList.remove('falsch'); void reihe.offsetWidth; reihe.classList.add('falsch'); }
  };
  const feld = h('div.ziffern', { role: 'group', 'aria-label': 'Code eingeben' }, ...['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'x'].map(z =>
    z === '' ? h('span') : h('button', { class: z === 'x' ? 'loeschen' : null, onclick: () => tippe(z) }, z === 'x' ? 'Löschen' : z)));
  zeige(k, reihe, feld, h('div.sperrfuss', null, unten));
  buehne().onkeydown = e => { if (/^\d$/.test(e.key)) tippe(e.key); else if (e.key === 'Backspace') tippe('x'); };
  buehne().focus({ preventScroll: true });

}

// ---------- Code wählen: zweimal eingeben ----------
export const neuerCode = (abbruch) => new Promise(ok => {
  const zurueck = () => abbruch && h('button.text', { onclick: () => { weg(); ok(null); } }, 'Abbrechen');
  const eins = (hinweis = 'Sechs Ziffern, die nur du kennst.') => zahlenfeld('Wähl deinen Code', hinweis, async a => {
    zahlenfeld('Noch einmal', 'Gib den Code zur Sicherheit ein zweites Mal ein.', async b => {
      if (a !== b) { eins('Das war nicht gleich. Fang noch einmal an.'); return; }
      ok(await codePruefwert(a));
    }, zurueck());
  }, zurueck());
  eins();
});
export async function codeAendern() {
  const neu = await neuerCode(true);
  if (!neu) return false;
  await db.setzeWert('code', neu); weg(); return true;
}

// ---------- Erster Start ----------
export function einrichten() {
  return new Promise(fertig => {
    const start = () => zeige(h('div.willkommen', null, h('div.logo', null, sonne(0)), kopf('Hallo bei Joumi', 'Dein Tagebuch, das nur auf diesem Handy liegt.'),
      h('p.testhinweis', null, h('b', null, 'Testversion. '), 'Schreib noch nichts hinein, was du behalten willst. Erst wird geprüft, ob Speichern und Wiederherstellen auf dem iPhone sicher klappen.'),
      h('button.haupt', { onclick: neu }, 'Neu anfangen'),
      h('button.neben.breit', { onclick: () => dateiWaehlen(datei => ladenDialog(datei, code)) }, 'Sicherung laden')));
    async function neu() {
      const s = await neuerSchluessel();
      const zeigen = () => zeige(h('div.willkommen.schluessel', null, kopf('Schreib das auf', 'Das ist dein Wiederherstellungsschlüssel. Er öffnet die App, wenn du den Code vergisst, und jede Sicherung.'),
        schluesselKarte(s.text), h('p.testhinweis', null, 'Am besten auf Papier, an einem Ort, den du wiederfindest. Sind Code und Schlüssel weg, kommt niemand mehr an deine Einträge, auch wir nicht.'),
        h('button.haupt', { onclick: pruefen }, 'Ich habe ihn aufgeschrieben')));
      const pruefen = () => {
        const feld = h('input.feld.gross', { maxlength: 4, autocapitalize: 'characters', autocomplete: 'off', autocorrect: 'off', spellcheck: 'false', 'aria-label': 'Die letzten vier Zeichen' }), hinweis = h('p.fehler', { role: 'status' });
        zeige(h('div.willkommen', null, kopf('Kurze Probe', 'Tipp die letzten vier Zeichen von deinem Zettel ab.'),
          h('form', { onsubmit: async e => {
            e.preventDefault();
            if (pur(feld.value) !== pur(s.text).slice(-4)) { hinweis.textContent = 'Das passt nicht. Schau noch einmal auf deinen Zettel.'; return; }
            feld.blur(); await db.setzeWert('schluessel', s); code();
          } }, feld, hinweis, h('button.haupt', { type: 'submit' }, 'Weiter'), h('button.neben.breit', { onclick: zeigen }, 'Schlüssel noch einmal zeigen'))));
        feld.focus();
      };
      zeigen();
    }
    async function code() {
      const c = await neuerCode(false);
      await db.setzeWert('code', c); weg(); fertig();
    }
    // Wurde die Einrichtung nach dem Schlüssel unterbrochen, geht es mit dem Code weiter.
    db.wert('schluessel').then(s => s ? code() : start());
  });
}

// ---------- Sperre ----------
let sperrt = false;
export const istGesperrt = () => sperrt;
export function sperren() {
  sperrt = true; blaetterZu();
  document.activeElement?.blur?.();
  return new Promise(async auf => {
    const oeffnen = async () => { await db.setzeWert('versuche', null); sperrt = false; weg(); auf(); };
    zahlenfeld('Schön, dass du da bist', 'Gib deinen Code ein.', async c => {
      const v = await db.wert('versuche') ?? { n: 0, bis: 0 };
      if (v.bis > Date.now()) return `Zu oft falsch. Warte noch ${Math.ceil((v.bis - Date.now()) / 1000)} Sekunden.`;
      if (await codeStimmt(c, await db.wert('code'))) { await oeffnen(); return; }
      v.n++; v.bis = v.n % 5 === 0 ? Date.now() + 30000 : 0;
      await db.setzeWert('versuche', v);
      return v.bis ? 'Zu oft falsch. Warte 30 Sekunden.' : 'Der Code stimmt nicht.';
    }, h('button.text', { onclick: vergessen }, 'Code vergessen?'));
    function vergessen() {
      const feld = h('input.feld', { autocapitalize: 'characters', autocomplete: 'off', autocorrect: 'off', spellcheck: 'false', placeholder: 'XXXX-XXXX-XXXX-XXXX', 'aria-label': 'Wiederherstellungsschlüssel' }), hinweis = h('p.fehler', { role: 'status' });
      zeige(h('div.willkommen', null, kopf('Code vergessen?', 'Gib deinen Wiederherstellungsschlüssel ein. Danach wählst du einen neuen Code.'),
        h('form', { onsubmit: async e => {
          e.preventDefault();
          const s = await db.wert('schluessel');
          if (pur(feld.value) !== pur(s.text)) { hinweis.textContent = 'Der Schlüssel stimmt nicht.'; return; }
          feld.blur(); await db.setzeWert('code', await neuerCode(false)); await oeffnen();
        } }, feld, hinweis, h('button.haupt', { type: 'submit' }, 'Weiter'), h('button.neben.breit', { onclick: () => sperren().then(auf) }, 'Zurück'))));
      feld.focus();
    }
  });
}
