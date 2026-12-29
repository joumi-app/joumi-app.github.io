// Bücherregal: Regalwand mit Umsortieren, aufgeschlagenes Buch, Eintragen und Ändern.
import { h, svg, blatt, meldung, vollKopf } from '../dom.js';
import { melde, gehe, beimVerlassen } from '../weg.js';
import { GENRES, genreName, TEIL, faecher, imFach, passt, anzahlTeile, nachBand, umstellen, schritt, buecher, reihen, neuesZeichen, stellenSichern, felderSichern, eintragen, aendern, loeschen } from '../buecher.js';
import { holz, ruecken, liegend, zeichen, buchLabel } from '../regalbild.js';

const HALTEN = 380, HALTEN_ORDNEN = 170; // Millisekunden, bis sich ein Buch vom Brett löst
let scrollStand = 0; // wo die Wand zuletzt stand

melde('regal', async ({ zeige } = {}) => {
  let alle = await buecher(), griff = null, bewegt = false, ziel = null;
  const z = { ordnen: false, wahl: null, ganz: false, genre: null, voll: false };
  const kopf = h('div'), oben = h('div.regaloben'), unten = h('div.regalunten');
  const inhalt = h('div.wandinhalt'), mass = h('div.wandmass', null, inhalt), wand = h('div.wand', { role: 'region', 'aria-label': 'Regalwand, seitlich verschiebbar', tabindex: '0' }, mass);
  const flaeche = h('div.regalflaeche', null, kopf, oben, wand, unten), schirm = h('main.schirm.voll.regal', null, flaeche);
  const buch = id => alle.find(b => b.id === id);
  const gruppe = () => { const b = buch(z.wahl); return !b ? [] : z.ganz && b.reihe ? alle.filter(x => x.reihe === b.reihe).sort(nachBand).map(x => x.id) : [b.id]; };
  const element = id => inhalt.querySelector(`[data-b="${id}"]`);

  // ---------- Zeichnen ----------
  function rahmen() {
    const n = alle.length, b = buch(z.wahl);
    kopf.replaceChildren(vollKopf(z.ordnen ? 'Umsortieren' : n > 1 ? `${n} Bücher` : n ? '1 Buch' : 'Bücherregal',
      n > 0 && h('button.ordnen', { 'aria-pressed': z.ordnen, onclick: () => { Object.assign(z, { ordnen: !z.ordnen, wahl: null, ganz: false, genre: null, voll: false }); malen(); } }, z.ordnen ? 'Fertig' : 'Umsortieren'), () => gehe('sammlung')));
    if (z.ordnen) {
      const hinweis = z.voll ? 'Das passt dort nicht mehr hinein.' : griff?.hub ? (ziel && !ziel.ok ? 'In diesem Fach ist kein Platz.' : 'Lass los, wo es stehen soll.') : b ? 'Zieh es an seinen Platz oder tippe ins Fach.' : 'Halte ein Buch gedrückt und zieh es an seinen Platz.';
      const anzahl = b?.reihe ? alle.filter(x => x.reihe === b.reihe).length : 0, wahl = (an, text) => h('button', { 'aria-pressed': z.ganz === an, onclick: () => { z.ganz = an; z.voll = false; malen(); } }, text);
      oben.replaceChildren(h('p', { 'aria-live': 'polite' }, hinweis), anzahl > 1 ? h('div.umschalter', { role: 'group', 'aria-label': 'Was bewegt wird' }, wahl(false, 'Nur dieses Buch'), wahl(true, `Ganze Reihe (${anzahl})`)) : '');
      const liegt = b && faecher(Number(b.fach.split('.')[0])).find(f => f.id === b.fach).liegt, pfeil = (d, text) => h('button.neben', { disabled: !b, onclick: () => uebernehmen(schritt(alle, gruppe(), d)) }, text);
      unten.replaceChildren(pfeil(-1, liegt ? 'Nach unten' : 'Nach links'), pfeil(1, liegt ? 'Nach oben' : 'Nach rechts'));
    } else {
      oben.replaceChildren(n ? h('div.genres', { role: 'group', 'aria-label': 'Genre hervorheben' }, ...GENRES.map(g => h('button', { 'aria-pressed': z.genre === g.id, 'data-genre': g.id, onclick: () => { z.genre = z.genre === g.id ? null : g.id; rahmen(); faerben(); } }, h('i'), g.name)))
        : h('p', null, 'Noch leer. Hier stehen alle Bücher, die du ausgelesen hast.'));
      unten.replaceChildren(h('button.haupt', { onclick: () => gehe('buch') }, 'Buch eintragen'));
    }
  }
  function faerben() {
    const g = z.ordnen ? gruppe() : [];
    for (const e of inhalt.querySelectorAll('[data-b]')) { e.dataset.blass = !!z.genre && e.dataset.genre !== z.genre; e.dataset.gewaehlt = g.includes(e.dataset.b); e.dataset.gehoben = !!griff?.hub && g.includes(e.dataset.b); }
  }
  const teile = [], rand = h('div.regalrand', { 'aria-hidden': 'true' }, holz(TEIL.rand, TEIL.h, 60, 4711));
  function malen() {
    const fokus = document.activeElement?.dataset?.b, g = gruppe(), n = anzahlTeile(alle), dabei = alle.filter(b => g.includes(b.id));
    const fach = f => {
      const im = imFach(alle, f.id), frei = z.ordnen && g.length > 0 && !dabei.every(b => b.fach === f.id) && passt(f.id, [...im.filter(b => !g.includes(b.id)), ...dabei]);
      return h('div.fach', { 'data-f': f.id, 'data-liegt': f.liegt, stil: { left: `${f.x}px`, top: `${f.y}px`, width: `${f.b}px`, height: `${f.h}px` } },
        frei && h('button.fachfrei', { 'data-frei': f.id, 'aria-label': `In dieses Fach ${f.liegt ? 'legen' : 'stellen'}` }),
        ...im.map(b => { const eig = { 'data-b': b.id, 'aria-label': buchLabel(b) }; return f.liegt ? liegend(b, f.b, eig) : ruecken(b, 'button', eig); }));
    };
    while (teile.length < n) teile.push(h('div.regalteil', null, holz(TEIL.b, TEIL.h, 95, 7 + teile.length % 3 * 101)));
    teile.slice(0, n).forEach((t, i) => t.replaceChildren(t.firstChild, ...faecher(i).map(fach)));
    inhalt.replaceChildren(...teile.slice(0, n), rand);
    rahmen(); faerben(); messen();
    if (fokus) element(fokus)?.focus({ preventScroll: true });
  }
  // Die Wand füllt die freie Höhe. Auf kleinen Bildschirmen wird sie kleiner, auf großen größer.
  function messen() {
    if (!wand.clientHeight) return;
    const k = Math.max(.72, Math.min(1.35, wand.clientHeight / TEIL.h)), breit = anzahlTeile(alle) * TEIL.b + TEIL.rand;
    inhalt.style.transform = `scale(${k})`; mass.style.width = `${breit * k}px`; mass.style.height = `${TEIL.h * k}px`;
    if (zeige === false) return;
    const e = zeige && element(zeige);
    wand.scrollLeft = e ? wand.scrollLeft + e.getBoundingClientRect().left - wand.getBoundingClientRect().left - wand.clientWidth / 2 : scrollStand;
    if (e) { e.classList.add('neu'); nebenDerReihe(buch(zeige)); }
    zeige = false;
  }
  function nebenDerReihe(b) {
    if (b.reihe && alle.some(x => x.reihe === b.reihe && x !== b) && !alle.some(x => x.reihe === b.reihe && x !== b && x.fach === b.fach)) meldung('Neben der Reihe war kein Platz mehr. Mit „Umsortieren“ kannst du sie zusammenstellen.', 6000);
  }

  // ---------- Umsortieren ----------
  function uebernehmen(neu) {
    z.voll = !neu;
    if (neu) { if (neu !== alle) stellenSichern(alle, neu); alle = neu; }
    malen();
  }
  function heben() {
    const g = griff; clearTimeout(g.uhr); g.hub = bewegt = true;
    if (!gruppe().includes(g.id)) Object.assign(z, { wahl: g.id, ganz: false });
    Object.assign(z, { ordnen: true, genre: null, voll: false });
    inhalt.querySelectorAll('.fachfrei').forEach(x => x.remove());
    const n = gruppe().length;
    g.geist = h('div.geist', { 'aria-hidden': 'true' }, ruecken(buch(g.id), 'span'), n > 1 && h('b', null, String(n)));
    schirm.append(g.geist); rahmen(); faerben(); fuehren();
    // Am Rand läuft die Wand mit, damit auch weit entfernte Fächer zu erreichen sind.
    const lauf = () => { if (griff !== g) return; const r = wand.getBoundingClientRect(), d = g.x < r.left + 34 ? -7 : g.x > r.right - 34 ? 7 : 0; if (d) { wand.scrollLeft += d; fuehren(); } requestAnimationFrame(lauf); };
    requestAnimationFrame(lauf);
  }
  function fuehren() {
    const { x, y, geist } = griff, m = schirm.getBoundingClientRect(), ids = gruppe(), dabei = alle.filter(b => ids.includes(b.id)); let neu = null;
    geist.style.transform = `translate(${x - m.left}px, ${y - m.top + schirm.scrollTop}px)`;
    for (const f of inhalt.querySelectorAll('.fach')) {
      const r = f.getBoundingClientRect();
      if (x < r.left || x > r.right || y < r.top || y > r.bottom) continue;
      const liegt = f.dataset.liegt === 'true', rest = [...f.querySelectorAll('[data-b]')].filter(e => !ids.includes(e.dataset.b));
      const vor = rest.find(e => { const q = e.getBoundingClientRect(); return liegt ? (q.top + q.bottom) / 2 < y : (q.left + q.right) / 2 > x; });
      neu = { f, fach: f.dataset.f, vor: vor ?? null, letztes: vor ? null : rest.at(-1) ?? null, ok: passt(f.dataset.f, [...imFach(alle, f.dataset.f).filter(b => !ids.includes(b.id)), ...dabei]) };
    }
    if (neu?.fach === ziel?.fach && neu?.vor === ziel?.vor) return;
    marken(false); const vorher = ziel?.ok; ziel = neu; marken(true);
    if (ziel?.ok !== vorher) rahmen();
  }
  function marken(an) {
    if (!ziel) return;
    if (an) ziel.f.dataset.ziel = ziel.ok ? 'ja' : 'nein'; else delete ziel.f.dataset.ziel;
    if (ziel.ok) { ziel.vor?.classList.toggle('davor', an); ziel.letztes?.classList.toggle('danach', an); }
  }
  function loslassen(ablegen) {
    const g = griff; if (!g) return;
    clearTimeout(g.uhr); griff = null;
    if (!g.hub) return;
    setTimeout(() => { bewegt = false; }, 60); // der Klick direkt nach dem Loslassen zählt nicht
    const t = ziel; marken(false); ziel = null; g.geist.remove();
    if (ablegen && t) uebernehmen(t.ok ? umstellen(alle, gruppe(), t.fach, t.vor?.dataset.b ?? null) : null); else malen();
  }
  const fassen = (e, x, y) => { const b = e.target.closest?.('[data-b]'); griff = b ? { id: b.dataset.b, x, y, sx: x, sy: y, uhr: setTimeout(heben, z.ordnen ? HALTEN_ORDNEN : HALTEN) } : null; };
  const ziehen = (x, y) => { Object.assign(griff, { x, y }); if (griff.hub) fuehren(); return Math.hypot(x - griff.sx, y - griff.sy) > 7; };
  // Finger: Vor dem Abheben gehört die Bewegung dem Verschieben der Wand, danach dem Buch.
  wand.addEventListener('touchstart', e => { loslassen(false); bewegt = false; if (e.touches.length === 1) fassen(e, e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  wand.addEventListener('touchmove', e => {
    if (!griff) return;
    if (griff.hub) e.preventDefault();
    if (ziehen(e.touches[0].clientX, e.touches[0].clientY) && !griff.hub) loslassen(false);
  }, { passive: false });
  wand.addEventListener('touchend', e => { if (griff?.hub) e.preventDefault(); loslassen(true); });
  wand.addEventListener('touchcancel', () => loslassen(false));
  // Maus: Ziehen verschiebt die Wand, beim Umsortieren das Buch.
  wand.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button) return;
    bewegt = false; fassen(e, e.clientX, e.clientY);
    const start = e.clientX, scroll = wand.scrollLeft, aufBuch = !!griff;
    const mv = v => {
      if (griff) { const weit = ziehen(v.clientX, v.clientY); if (griff.hub || !weit) return; if (z.ordnen) return heben(); loslassen(false); }
      if (z.ordnen && aufBuch) return;
      if (Math.abs(v.clientX - start) > 5) bewegt = true;
      wand.scrollLeft = scroll + start - v.clientX;
    };
    const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); loslassen(true); };
    addEventListener('pointermove', mv); addEventListener('pointerup', up);
  });
  wand.addEventListener('contextmenu', e => e.preventDefault());
  wand.addEventListener('click', e => {
    if (bewegt) { bewegt = false; return; }
    const b = e.target.closest('[data-b]')?.dataset.b, frei = e.target.closest('[data-frei]')?.dataset.frei;
    if (frei) return uebernehmen(umstellen(alle, gruppe(), frei));
    if (!b) return;
    if (!z.ordnen) return aufschlagen(b);
    Object.assign(z, { wahl: z.wahl === b ? null : b, ganz: false, voll: false }); malen();
  });

  // ---------- Aufgeschlagenes Buch ----------
  let zuklappen = null;
  function aufschlagen(id) {
    const b = { ...buch(id) }, frisch = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    const merke = felder => { Object.assign(b, felder); alle = alle.map(x => x.id === id ? { ...x, ...felder } : x); return felderSichern(id, felder); };
    const sterne = h('div.sterne', { role: 'group', 'aria-label': 'Bewertung' }), fehler = h('p.fehler', { 'aria-live': 'polite' });
    const sterneMalen = () => sterne.replaceChildren(...[1, 2, 3, 4, 5].map(n => h('button', { 'aria-pressed': n <= b.stern, 'aria-label': n === 1 ? '1 Stern' : `${n} Sterne`, onclick: () => { merke({ stern: b.stern === n ? 0 : n }); sterneMalen(); sterne.children[n - 1].focus(); } },
      svg(27, 27, '0 0 24 24', '<path d="M12 2.800l2.800 5.900 6.400.9-4.700 4.500 1.200 6.400L12 17.400l-5.700 3.100 1.200-6.400L2.800 9.600l6.400-.9z"/>', 'stern'))));
    const pruefen = () => { fehler.textContent = b.von && b.bis && b.von > b.bis ? 'Ende liegt vor dem Anfang' : ''; };
    const datum = (feld, text) => { const i = h('input', { id: `buch-${feld}`, type: 'date', wert: b[feld], oninput: () => { merke({ [feld]: i.value }); pruefen(); } }); return [h('label', { for: i.id }, text), i]; };
    let uhr = null; const wurzel = document.documentElement;
    const speichern = () => { if (!uhr) return; clearTimeout(uhr); uhr = null; return merke({ zitat: zitat.value }); };
    const zitat = h('textarea', { id: 'buch-zitat', maxlength: 600, placeholder: 'Ein Satz, der bleiben soll …', wert: b.zitat, oninput: () => { clearTimeout(uhr); uhr = setTimeout(speichern, 400); },
      onfocus: () => wurzel.classList.add('schreibt'), onblur: () => { wurzel.classList.remove('schreibt'); speichern(); } });
    sterneMalen(); pruefen();
    const offen = h(`div.offenes-buch${frisch ? '.frisch' : ''}`, { 'data-genre': b.genre },
      h('div.einband.rechts', null, h('div.seite', null, h('div.seitenkopf', null, h('label', { for: 'buch-zitat' }, 'Zitat aus dem Buch'), h('button.text.schreibfertig', { onpointerdown: e => e.preventDefault(), onclick: () => zitat.blur() }, 'Fertig')), zitat)),
      h('div.klappe', null, h('div.einband.links', null, h('div.seite', null, h('h2', { 'data-lang': b.titel.length > 22 }, b.titel), h('p', null, `${genreName(b.genre)}${b.reihe ? `, ${b.reihe} ${b.band}` : ''}`), sterne, ...datum('von', 'Angefangen'), ...datum('bis', 'Beendet'), fehler)),
        frisch && h('div.umschlag', { 'aria-hidden': 'true' }, b.band && zeichen(b.zeichen, 74, 60), b.titel)));
    // Nach dem Aufklappen entfällt die räumliche Darstellung, damit sich die Felder wie gewohnt bedienen lassen.
    if (frisch) setTimeout(() => { offen.classList.remove('frisch'); offen.querySelector('.umschlag')?.remove(); }, 1000);
    const zu = async () => { zuklappen = null; removeEventListener('keydown', taste); document.removeEventListener('visibilitychange', speichern); wurzel.classList.remove('schreibt'); huelle.remove(); flaeche.inert = false; element(id)?.focus({ preventScroll: true }); await speichern(); };
    const taste = e => { if (e.key === 'Escape') zu(); };
    const huelle = h('div.buchhuelle', { role: 'dialog', 'aria-modal': 'true', 'aria-label': b.titel, tabindex: '-1', onclick: e => { if (e.target === huelle) zu(); } }, offen,
      h('button.haupt', { onclick: zu }, 'Zuklappen'), h('button.neben', { onclick: () => gehe('buch', { id }) }, 'Buch ändern'));
    addEventListener('keydown', taste); document.addEventListener('visibilitychange', speichern);
    flaeche.inert = true; schirm.append(huelle); huelle.focus({ preventScroll: true }); zuklappen = zu;
  }

  malen();
  const beobachter = new ResizeObserver(messen); beobachter.observe(wand);
  beimVerlassen(() => { beobachter.disconnect(); loslassen(false); scrollStand = wand.scrollLeft; return zuklappen?.(); });
  return schirm;
});

// ---------- Eintragen und Ändern ----------
melde('buch', async ({ id } = {}) => {
  const alle = await buecher(), alt = alle.find(b => b.id === id), andere = alle.filter(b => b !== alt);
  const e = alt ? { titel: alt.titel, reihe: alt.reihe, band: alt.band, genre: alt.genre } : { titel: '', reihe: null, band: null, genre: null };
  let neu = false; // eine neue Reihe wird gerade benannt
  const raus = zeige => gehe('regal', { zeige });
  const vorschau = h('div.vorschauregal', { 'aria-hidden': 'true' }), wahlReihe = h('div.reihenwahl', { role: 'group', 'aria-labelledby': 'b-reihe' }), extra = h('div.reihenextra'), wahlGenre = h('div.genrewahl', { role: 'group', 'aria-labelledby': 'b-genre' });
  const naechsterBand = r => r === alt?.reihe ? alt.band : Math.max(0, ...andere.filter(b => b.reihe === r).map(b => b.band)) + 1;
  const bild = () => {
    const mit = andere.filter(b => e.reihe ? b.reihe === e.reihe : !b.reihe).sort(e.reihe ? nachBand : undefined), zeichenNr = (e.reihe && andere.find(b => b.reihe === e.reihe)?.zeichen) ?? (e.reihe === alt?.reihe ? alt?.zeichen : null) ?? neuesZeichen(andere);
    const selbst = { id: id ?? 'neu', titel: e.titel.trim() || 'Titel', reihe: neu ? e.reihe || 'neu' : e.reihe, band: e.band, genre: e.genre ?? 'andere', zeichen: zeichenNr };
    const i = e.reihe ? mit.filter(b => b.band <= e.band).length : mit.length, links = mit.slice(Math.max(0, i - 4), i), rechts = mit.slice(i, i + 4 - Math.min(links.length, 3));
    vorschau.replaceChildren(...links.map(b => ruecken(b, 'span')), ruecken(selbst, 'span', { 'data-gewaehlt': true }), ...rechts.map(b => ruecken(b, 'span')));
  };
  const titel = h('input.feld', { id: 'b-titel', maxlength: 60, placeholder: 'Wie heißt das Buch?', autocomplete: 'off', enterkeyhint: 'done', wert: e.titel, oninput: () => { e.titel = titel.value; bild(); }, onkeydown: x => { if (x.key === 'Enter') titel.blur(); } });
  const name = h('input.feld', { maxlength: 40, placeholder: 'Name der Reihe', 'aria-label': 'Name der Reihe', autocomplete: 'off', enterkeyhint: 'done', oninput: () => { e.reihe = name.value; bild(); }, onkeydown: x => { if (x.key === 'Enter') name.blur(); } });
  const malen = () => {
    const knopf = (an, text, tun) => h('button', { 'aria-pressed': an, onclick: () => { tun(); malen(); } }, text);
    const namen = reihen(alle).map(b => b.reihe); if (alt?.reihe) namen.unshift(...namen.splice(namen.indexOf(alt.reihe), 1));
    const stand = wahlReihe.scrollLeft;
    wahlReihe.replaceChildren(knopf(!neu && !e.reihe, 'Keine', () => { neu = false; e.reihe = e.band = null; }), knopf(neu, 'Neue …', () => { neu = true; e.reihe = name.value; e.band = 1; }),
      ...namen.map(r => knopf(!neu && e.reihe === r, r, () => { neu = false; e.reihe = r; e.band = naechsterBand(r); e.genre ??= andere.find(b => b.reihe === r)?.genre ?? null; })));
    wahlReihe.scrollLeft = stand;
    const band = d => h('button', { 'aria-label': d < 0 ? 'Band davor' : 'Band danach', disabled: e.band + d < 1 || e.band + d > 99, onclick: () => { e.band += d; malen(); } }, d < 0 ? '−' : '+');
    extra.hidden = !neu && !e.reihe;
    extra.replaceChildren(neu ? name : '', h('div.bandwahl', { role: 'group', 'aria-label': 'Band' }, band(-1), h('span', { 'aria-live': 'polite' }, `Band ${e.band}`), band(1)));
    wahlGenre.replaceChildren(...GENRES.map(g => h('button', { 'aria-pressed': e.genre === g.id, 'data-genre': g.id, onclick: () => { e.genre = g.id; malen(); } }, h('i'), g.name)));
    bild();
  };
  malen();
  let laeuft = false;
  const fertig = async () => {
    if (!e.titel.trim()) return meldung('Schreib noch den Titel dazu.');
    if (neu && !e.reihe.trim()) return meldung('Gib der Reihe noch einen Namen.');
    if (!e.genre) return meldung('Such noch ein Genre aus.');
    if (laeuft) return;
    laeuft = true;
    try { raus(alt ? (await aendern(id, e), id) : await eintragen(e)); } catch { laeuft = false; } // die Meldung dazu kommt aus anreihen
  };
  const frage = () => blatt('Buch löschen?', zu => [h('p', null, `„${alt.titel}“ verschwindet aus dem Regal, samt Sternen und Zitat. Zurückholen geht nicht.`),
    h('button.haupt', { onclick: zu }, 'Behalten'), h('button.neben.breit', { onclick: async () => { zu(); await loeschen(id); raus(); } }, 'Löschen')]);
  return h('main.schirm.voll.buchform', null, vollKopf(alt ? 'Buch ändern' : 'Ausgelesen', null, () => raus(id)), vorschau,
    h('label', { for: 'b-titel' }, 'Titel'), titel, h('h2', { id: 'b-reihe' }, 'Reihe'), wahlReihe, extra, h('h2', { id: 'b-genre' }, 'Genre'), wahlGenre,
    h('button.haupt', { onclick: fertig }, alt ? 'Speichern' : 'Ins Regal stellen'), alt && h('button.text.wegwerfen', { onclick: frage }, 'Buch löschen'));
});
