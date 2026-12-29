// Sicherung, Schlüssel, Code, Erinnerung, Farben und Testbereich.
import { h, ic, blatt, meldung } from '../dom.js';
import { melde, gehe, ort, testVerlassen } from '../weg.js';
import { wolke } from '../bilder.js';
import { erstellen, laden, kopfLesen } from '../sicherung.js';
import { neuerSchluessel } from '../krypto.js';
import { FARBEN, farbe, farbeWaehlen } from '../farben.js';
import { heute, tageSeit, versetzt, leer, fertigGeschrieben } from '../tage.js';
import { VERSION } from '../version.js';
import { eintragen } from '../buecher.js';
import { TESTBUECHER } from '../testbuecher.js';
import * as db from '../db.js';

export async function sicherungsstand() {
  const [letzte, tage, kekse, countdowns, buecher] = await Promise.all([db.wert('letzteSicherung'), db.alleIds('tage'), db.alle('kekse'), db.alle('countdowns'), db.alle('buecher')]);
  const sprueche = kekse.filter(k => k.behalten).map(k => k.datum), eigenes = [...tage, ...sprueche, ...countdowns.map(c => c.von), ...buecher.map(b => b.seit)]; // je der Tag, an dem etwas dazukam
  const alter = letzte ? tageSeit(letzte) : null;
  ort.sicherungFaellig = eigenes.length > 0 && (alter == null || alter >= 7);
  return { letzte, alter, tage: tage.length, sprueche: sprueche.length, countdowns: countdowns.length, buecher: buecher.length, voll: eigenes.length > 0, aelter: eigenes.some(d => d < heute()) };
}
// Kommt beim Öffnen von selbst, sobald eine Sicherung fällig ist, höchstens einmal am Tag.
// Ohne jede Sicherung erst ab dem zweiten Tag, damit er nicht in den ersten Eintrag platzt.
export async function sicherungsHinweis() {
  const { alter, tage, aelter } = await sicherungsstand();
  if (!ort.sicherungFaellig || (alter == null && !aelter) || await db.wert('hinweisAm') === heute()) return;
  if (ort.name !== 'heute' || document.querySelector('.huelle')) return; // nie über etwas anderes legen
  await db.setzeWert('hinweisAm', heute());
  hinweisZeigen(alter, tage);
}
const hinweisZeigen = (alter, tage) => blatt('Zeit für deine Sicherung', zu => [
  h('p', null, alter == null ? `${tage > 1 ? `Deine ${tage} Tage liegen` : tage ? 'Dein Eintrag liegt' : 'Was in deiner Sammlung ist, liegt'} bisher nur auf diesem Handy. Geht es verloren, ist alles weg.`
    : `Die letzte ist ${alter} Tage alt. Was seitdem dazukam, liegt nur auf diesem Handy.`),
  h('button.haupt', { onclick: () => { zu(); sichernDialog(); } }, 'Jetzt sichern'),
  h('button.neben.breit', { onclick: zu }, 'Morgen erinnern')]);
const zahl = (n, eins, viele) => `${n.toLocaleString('de-DE')} ${n === 1 ? eins : viele}`;
const menge = ({ tage, fotos, sprueche, countdowns, buecher }) => [zahl(tage, 'Tag', 'Tage'), zahl(fotos, 'Foto', 'Fotos'), sprueche && zahl(sprueche, 'Spruch', 'Sprüche'), countdowns && zahl(countdowns, 'Countdown', 'Countdowns'), buecher && zahl(buecher, 'Buch', 'Bücher')].filter(Boolean).join(', ');
const vorTagen = n => n <= 0 ? 'von heute' : n === 1 ? 'von gestern' : `${n} Tage alt`;
export const schluesselKarte = text => h('div.schluesselkarte', null, ...text.split('-').map(x => h('span', null, x)));
const balken = () => { const b = h('progress', { max: 1, wert: 0 }), t = h('p.klein', { role: 'status' }, 'Geht los …'); return { el: [b, t], setze: a => { b.value = a; t.textContent = `${Math.round(a * 100)} Prozent`; } }; };
const groesse = b => b > 1e6 ? `${(b / 1e6).toFixed(b > 1e7 ? 0 : 1).replace('.', ',')} MB` : `${Math.max(1, Math.round(b / 1000))} KB`;

// ---------- Sichern ----------
// Zwei Schritte, weil das Teilen-Menü auf dem iPhone nur direkt nach einem Fingertipp aufgehen darf.
export function sichernDialog() {
  blatt('Sicherung', zu => {
    const box = h('div.stapel'), b = balken();
    box.append(h('p', null, 'Alle Einträge und Fotos kommen verschlüsselt in eine Datei.'), ...b.el);
    fertigGeschrieben().then(() => erstellen(b.setze)).then(({ datei, fehlend, ...n }) => {
      const erledigt = async () => { await db.setzeWert('letzteSicherung', Date.now()); zu(); await sicherungsstand(); document.querySelector('.leiste .punkt')?.remove(); if (ort.name === 'meins') gehe('meins'); meldung('Gesichert. Schau kurz nach, ob die Datei da ist.', 5000); };
      const teilbar = navigator.canShare?.({ files: [datei] }) && matchMedia('(pointer: coarse)').matches;
      const speichern = async () => {
        if (teilbar) {
          try { await navigator.share({ files: [datei] }); erledigt(); return; }
          catch (f) { if (f.name === 'AbortError') return; console.warn(f); }
        }
        const url = URL.createObjectURL(datei), a = h('a', { href: url, download: datei.name });
        document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
        knopf.replaceWith(h('button.haupt', { onclick: erledigt }, 'Ja, die Datei ist gespeichert'));
      };
      const knopf = h('button.haupt', { onclick: speichern }, 'Datei speichern');
      box.replaceChildren(h('p', null, h('b', null, `${menge(n)}, ${groesse(datei.size)}. `), 'Speicher sie in „Dateien“, am besten in iCloud Drive. Nur auf dem Handy hilft sie nicht, wenn das Handy weg ist.'),
        ...(fehlend ? [h('p.fehler', null, `Achtung: ${fehlend} ${fehlend === 1 ? 'Foto fehlt' : 'Fotos fehlen'} im Speicher und ${fehlend === 1 ? 'ist' : 'sind'} nicht dabei.`)] : []), knopf);
    }).catch(f => { console.error(f); box.replaceChildren(h('p.fehler', null, `Die Sicherung hat nicht geklappt: ${f.message}`), h('button.neben.breit', { onclick: zu }, 'Schließen')); });
    return box;
  });
}

// ---------- Laden ----------
export function dateiWaehlen(dann) {
  const i = h('input', { type: 'file', hidden: true, onchange: () => { if (i.files[0]) dann(i.files[0]); i.remove(); }, oncancel: () => i.remove() });
  document.body.append(i); i.click(); // ohne "accept", weil das iPhone die eigene Endung sonst ausgraut
}
export async function ladenDialog(datei, dann) {
  let kopf; try { ({ kopf } = await kopfLesen(datei)); } catch (f) { return meldung(f.message, 6000); }
  const { tage, sprueche, countdowns, buecher, voll } = await sicherungsstand(), fotos = (await db.alleIds('fotos')).length, vom = new Date(kopf.erstellt).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
  blatt('Sicherung laden', (zu, halten) => {
    const feld = h('input.feld', { autocapitalize: 'characters', autocomplete: 'off', autocorrect: 'off', spellcheck: 'false', placeholder: 'XXXX-XXXX-XXXX-XXXX', 'aria-label': 'Wiederherstellungsschlüssel' }), fehler = h('p.fehler', { role: 'status' }), box = h('form.stapel');
    const knopf = h('button.haupt', { type: 'submit' }, voll ? 'Ersetzen und laden' : 'Laden');
    box.append(h('p', null, `Vom ${vom}. Gib den Wiederherstellungsschlüssel ein, der zu dieser Datei gehört.`),
      voll ? h('p.warnung', null, `Auf diesem Gerät: ${menge({ tage, fotos, sprueche, countdowns, buecher })}. Das alles wird durch den Inhalt der Datei ersetzt.`) : '', feld, fehler, knopf);
    box.addEventListener('submit', async e => {
      e.preventDefault(); feld.blur(); fehler.textContent = '';
      // Solange geladen wird, bleibt das Blatt offen. Sonst ließe sich nebenbei etwas eintragen, das am Ende überschrieben wird.
      const b = balken(), stopp = new AbortController(), abbrechen = h('button.neben.breit', { onclick: () => { abbrechen.disabled = true; abbrechen.textContent = 'Wird abgebrochen …'; stopp.abort(); } }, 'Abbrechen');
      const laeuft = an => { halten(an); feld.hidden = knopf.hidden = an; };
      laeuft(true); knopf.before(...b.el, abbrechen);
      try {
        const n = await laden(datei, feld.value, a => { b.setze(a); if (a === 1) abbrechen.disabled = true; }, stopp.signal);
        halten(false); zu(); await sicherungsstand(); await dann(n);
      } catch (f) {
        if (!f.art) console.error(f);
        [...b.el, abbrechen].forEach(x => x.remove()); laeuft(false);
        if (f.art === 'abbruch') { zu(); meldung('Abgebrochen. Es wurde nichts ersetzt.', 5000); return; }
        fehler.textContent = f.name === 'QuotaExceededError' ? 'Auf dem Gerät ist zu wenig Platz. Es wurde nichts ersetzt.' : `${f.message}. Es wurde nichts ersetzt.`;
      }
    });
    return box;
  });
}

// ---------- Erinnerung, Farben, Schlüssel ----------
const erinnern = () => blatt('Abends erinnern', () => {
  const wahl = h('select.feld', { 'aria-label': 'Uhrzeit' }, ...Array.from({ length: 12 }, (_, i) => { const std = 17 + (i >> 1), min = i % 2 ? '30' : '00'; return h('option', { value: `${std}${min}`, selected: std === 20 && min === '00' }, `${std}:${min} Uhr`); }));
  const link = h('a.haupt', { href: 'erinnerung/2000.ics' }, 'In den Kalender');
  wahl.onchange = () => { link.href = `erinnerung/${wahl.value}.ics`; };
  return [h('p', null, 'Eine Web-App darf sich nicht selbst melden. Deshalb legt Joumi einen täglichen Termin in deinen Kalender. Darin steht nur „Joumi“.'), wahl, link,
    h('p.klein', null, 'Passiert nichts? Dann leg in der App Kalender selbst einen Termin an, der sich täglich wiederholt.')];
});
const farbenDialog = () => blatt('Farben', () => {
  const liste = h('div.liste');
  const malen = () => liste.replaceChildren(...FARBEN.map(f => h('button.eintrag', { 'aria-pressed': f === farbe(), onclick: async () => { await farbeWaehlen(f.id); malen(); } },
    h('span.proben', null, ...f.proben.map(p => h('i', { stil: { background: p } }))), h('span', null, f.name), f === farbe() && ic('haken'))));
  malen();
  return [liste, FARBEN.length === 1 && h('p.klein', null, 'Weitere Farben kommen später dazu.')];
});
const schluesselZeigen = async () => {
  const s = await db.wert('schluessel');
  blatt('Wiederherstellungsschlüssel', () => [h('p', null, 'Er öffnet die App, wenn du den Code vergisst, und jede Sicherung. Schreib ihn auf Papier.'), schluesselKarte(s.text),
    h('button.neben.breit', { onclick: async e => { try { await navigator.clipboard.writeText(s.text); e.target.textContent = 'Kopiert'; } catch { meldung('Kopieren geht hier nicht. Schreib ihn bitte ab.'); } } }, 'Kopieren, etwa in einen Passwort-Manager')]);
};

melde('meins', async () => {
  if (db.TEST) return testbereich();
  const { alter, voll } = await sicherungsstand(), faellig = ort.sicherungFaellig;
  const zeile = (t, s, symbol, tun) => h('button', { onclick: tun }, h('i', null, ic(symbol)), h('span', null, t, h('small', null, s)), ic('rechts', 20));
  return h('main.schirm.meins', null, wolke('76%', '6%', 100, .8),
    h('header.kopf', null, h('h1', null, 'Bleibt auf', h('br'), 'deinem Handy'), h('p', null, 'Kein Konto, kein Server. Geht das Handy verloren, hilft nur eine Sicherung.')),
    h(`section.karte.sicherung${faellig ? '.faellig' : ''}`, null, h('h2', null, faellig ? 'Zeit für deine Sicherung' : voll ? 'Deine Sicherung ist frisch' : 'Noch nichts zu sichern'),
      h('p', null, !voll ? 'Nach dem ersten Eintrag, Spruch, Countdown oder Buch kannst du hier sichern.' : alter == null ? 'Es gibt noch keine. In der Datei stecken auch alle Fotos, sie ist verschlüsselt.' : `Die letzte ist ${vorTagen(alter)}. In der Datei stecken auch alle Fotos, sie ist verschlüsselt.`),
      h('button.dunkel', { disabled: !voll, onclick: sichernDialog }, 'Jetzt sichern')),
    h('section.karte.zeilen', null,
      zeile('Wiederherstellungsschlüssel', 'Falls du den Code vergisst', 'schluessel', schluesselZeigen),
      zeile('Code ändern', 'Wird bei jedem Öffnen gefragt', 'schloss', async () => { const { codeAendern } = await import('./sperre.js'); if (await codeAendern()) meldung('Der neue Code gilt ab jetzt.'); }),
      zeile('Sicherung laden', 'Etwa auf einem neuen Handy', 'laden', () => dateiWaehlen(d => ladenDialog(d, async n => { await gehe('monat'); meldung(`Geladen: ${menge(n)}.`, 5000); }))),
      zeile('Abends erinnern', 'Als Termin in deinem Kalender', 'kalender', erinnern),
      zeile('Farben', farbe().name, 'farben', farbenDialog)),
    h('button.version', { onclick: versionDialog }, `Version ${VERSION}`));
}, 'meins');

const versionDialog = async () => {
  const [fest, platz] = await Promise.all([navigator.storage?.persisted?.() ?? false, navigator.storage?.estimate?.() ?? {}]);
  blatt(`Version ${VERSION}`, () => [
    h('p', null, `Belegt: ${groesse(platz.usage ?? 0)}. `, fest ? 'Das iPhone hat zugesagt, die Daten nicht von selbst zu löschen.' : 'Der Browser hat keinen dauerhaften Speicher zugesagt.'),
    h('p', null, 'Im Testbereich lässt sich ein ganzes Jahr mit 1.095 Testfotos anlegen und sichern. Er ist von deinen Einträgen getrennt.'),
    h('button.neben.breit', { onclick: async () => { await fertigGeschrieben(); location.assign('./?test'); } }, 'Testbereich öffnen')]);
};

// ---------- Testbereich: eigene Datenbank, echte Einträge bleiben unberührt ----------
async function testbereich() {
  await testSchluessel();
  const [tage, fotos, platz] = [(await db.alleIds('tage')).length, (await db.alleIds('fotos')).length, await navigator.storage?.estimate?.() ?? {}];
  const stand = h('p', { role: 'status' }, `Hier liegen ${tage} Testtage mit ${fotos.toLocaleString('de-DE')} Testfotos. Joumi belegt insgesamt ${groesse(platz.usage ?? 0)}. Gelöschtes zieht das iPhone oft erst ab, wenn du die App wegwischst und neu öffnest.`);
  // Bis Version 0.5 ließ sich hier eine echte Sicherung laden. Ihre Einträge stünden dann ohne Code offen.
  const fremd = (await db.alle('tage')).some(t => !t.fotos?.some(id => id.startsWith('test-')));
  // Lange Schritte zeigen ihren Fortschritt. Bis zum Ende sind die anderen Knöpfe gesperrt, Fehler bleiben stehen.
  const lang = tun => async e => {
    const alle = [...document.querySelectorAll('.schirm button, .leiste button')];
    alle.forEach(b => { b.disabled = true; });
    try { await tun(t => { stand.textContent = t; }); await gehe('meins'); }
    catch (f) { console.error(f); stand.textContent = `Abgebrochen: ${f.name}, ${f.message}`; alle.forEach(b => { b.disabled = false; }); }
  };
  const knopf = (t, tun, art = 'neben.breit') => h(`button.${art}`, { onclick: tun }, t);
  return h('main.schirm.test', null, h('header.kopf', null, h('h1', null, 'Testbereich'), h('p', null, 'Getrennt von deinen echten Einträgen.')),
    h('section.karte.stapel', null, stand, fremd && h('p.warnung', null, 'Hier liegen auch Einträge ohne Testfotos. Sind es echte, lösch sie mit Knopf 3. Dein Tagebuch bleibt unberührt.'), knopf('1. Testjahr mit 1.095 Fotos anlegen', lang(testjahr)),
      knopf('2. Sicherung erstellen', sichernDialog), knopf('3. Testdaten löschen', lang(async sagen => {
        sagen('Testdaten werden gelöscht …');
        await db.leeren((n, von) => sagen(`${n.toLocaleString('de-DE')} von ${von.toLocaleString('de-DE')} Testfotos gelöscht …`));
      })),
      knopf('4. Sicherung wieder laden', () => dateiWaehlen(d => ladenDialog(d, async n => { await gehe('meins'); meldung(`Geladen: ${menge(n)}.`, 6000); }))),
      knopf('5. Sicherungshinweis ansehen', () => hinweisZeigen(7, tage)), knopf('6. Testkeks öffnen', () => gehe('keks')),
      h('p.klein', null, 'Schlüssel für diesen Testbereich:'), schluesselKarte((await db.wert('schluessel')).text)),
    knopf('Testbereich verlassen', testVerlassen, 'haupt'), h('p.klein.mitte', null, `Version ${VERSION}`));
}
async function testjahr(sagen) {
  // Zwölf Rauschbilder in echter Fotogröße (etwa 300 KB), damit die Datenmenge der eines echten Jahres entspricht.
  const vorrat = [];
  for (let i = 0; i < 12; i++) {
    const c = h('canvas', { width: 1600, height: 1200 }), x = c.getContext('2d');
    x.fillStyle = `hsl(${i * 30} 60% 75%)`; x.fillRect(0, 0, 1600, 1200);
    const r = 1.6 + (i % 3) * .1;
    for (let k = 0; k < 26000; k++) { x.fillStyle = `hsl(${(i * 30 + Math.random() * 60) | 0} 60% ${(40 + Math.random() * 50) | 0}%)`; x.fillRect(Math.random() * 1600, Math.random() * 1200, r * 6, r * 6); }
    x.fillStyle = '#fff'; x.font = '300px sans-serif'; x.fillText(String(i + 1), 600, 700);
    const m = h('canvas', { width: 240, height: 240 }); m.getContext('2d').drawImage(c, 200, 0, 1200, 1200, 0, 0, 240, 240);
    const roh = async (l, q) => (await new Promise(ok => l.toBlob(ok, 'image/jpeg', q))).arrayBuffer();
    let gross; for (const q of [.8, .65, .5, .35, .2]) { gross = await roh(c, q); if (gross.byteLength < 330000) break; }
    vorrat.push([gross, await roh(m, .75)]);
  }
  // Countdowns in verschiedenen Stadien: drei laufen, zwei sind fertig. Feste Kennungen, damit nochmaliges Anlegen nichts verdoppelt.
  for (const [i, [figur, von, bis]] of [['falter', -20, 22], ['tulpen', -40, 9], ['glocken', -5, 60], ['dahlie', -60, -8], ['falter', -90, -30]].entries())
    await db.legeCountdown({ id: `test-${i}`, name: `Test ${i + 1}`, figur, von: versetzt(heute(), von), bis: versetzt(heute(), bis), erstellt: i });
  const da = new Set(await db.alleIds('buecher'));
  for (const [i, b] of TESTBUECHER.entries()) if (!da.has(`test-${i}`)) await eintragen({ ...b, bis: versetzt(heute(), -i * 7) }, `test-${i}`, i);
  for (let t = 0; t < 365; t++) {
    const tag = { ...leer(versetzt(heute(), -t)), stimmung: t % 5, sport: t % 6, lesen: (t + 2) % 6, lernen: (t + 4) % 6, text: `Testeintrag ${t + 1}` };
    for (let f = 0; f < 3; f++) {
      const id = `test-${t}-${f}`, [g, m] = vorrat[(t * 3 + f) % 12];
      tag.fotos.push(id); tag.kreis = tag.fotos[t % 3] ?? id;
      await db.legeFoto({ id, typ: 'image/jpeg', daten: g }, { id, daten: m }, tag);
    }
    if (t % 5 === 0) sagen(`${t * 3} von 1.095 Testfotos gespeichert …`);
  }
}
// Nur Schlüssel mit dem Kennzeichen "test" gehören hierher. Ein übernommener echter Schlüssel wird ersetzt, im Tagebuch bleibt er bestehen.
export const testSchluessel = async () => { if (!(await db.wert('schluessel'))?.test) await db.setzeWert('schluessel', { ...await neuerSchluessel(), test: true }); };
