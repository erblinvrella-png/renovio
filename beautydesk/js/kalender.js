'use strict';
/* BeautyDesk – Kalender: Tag (eine Spalte je Mitarbeiterin), Woche (ein Tag je Zeile, Termine als liegende Nägel) und Monat */
{
  const { esc, ic, heute, jetztMin, minuten, uhr, plusTage, plusMonate, montag, tag, tageImMonat, wochentag, fLang, fMonat, fDauer, feiertag, wort, seite, aktionen, avatar, BEREICHE } = BD, L = BD.logik;
  const K = { sicht: 'tag', datum: heute(), aus: '' };
  const team = () => BD.S.team.filter(p => p.aktiv && (!BD.S.ansicht || L.darf(BD.S, 'alleTermine') || p.id === BD.S.ansicht));
  const am = d => { const ids = new Set(team().map(p => p.id)); return L.termineAm(BD.S, d).filter(t => L.belegt(t) && ids.has(t.mid)); };
  const name = t => { const k = L.finde(BD.S, 'kundinnen', t.kid); return k ? `${k.vor} ${k.nach[0] ? k.nach[0] + '.' : ''}` : 'Gelöscht'; };
  const kurzTag = d => tag(d).toLocaleDateString('de-DE', { weekday: 'short' }).replace('.', '');
  const label = t => `${t.von} Uhr, ${L.voll(L.finde(BD.S, 'kundinnen', t.kid))}, ${L.terminText(BD.S, t)}, ${fDauer(t.dauer)}, ${L.STATUS[t.status]}`;
  const geburtstagAm = d => BD.S.kundinnen.filter(k => k.geb && k.geb.slice(5) === d.slice(5));

  /* Zeitspanne, die alle Arbeitszeiten und Termine der Tage zeigt */
  function spanne(tage) {
    let a = 24 * 60, b = 0; for (const d of tage) { for (const p of team()) { const z = L.arbeitszeit(BD.S, p.id, d); if (z) { a = Math.min(a, z[0]); b = Math.max(b, z[1]); } } for (const t of am(d)) { a = Math.min(a, minuten(t.von)); b = Math.max(b, L.bis(t)); } }
    return a >= b ? [9 * 60, 18 * 60] : [Math.floor(a / 60) * 60, Math.ceil(b / 60) * 60];
  }

  /* ---------- Kopf ---------- */
  const titel = () => { if (K.sicht === 'monat') return fMonat(K.datum.slice(0, 7)); if (K.sicht === 'woche') { const m = montag(K.datum), s = plusTage(m, 6), kurz = d => tag(d).toLocaleDateString('de-DE', { day: 'numeric', month: 'short' }).replace(/\.$/, ''); return m.slice(0, 7) === s.slice(0, 7) ? `${+m.slice(8)}. bis ${kurz(s)}` : `${kurz(m)} bis ${kurz(s)}`; } return fLang(K.datum); };
  function kopf() {
    const m = montag(K.datum), istHeute = K.sicht === 'monat' ? K.datum.slice(0, 7) === heute().slice(0, 7) : K.sicht === 'woche' ? m === montag(heute()) : K.datum === heute();
    return `<div class="kal-leiste"><div class="segmente" role="group" aria-label="Ansicht">${[['tag', 'Tag'], ['woche', 'Woche'], ['monat', 'Monat']].map(([v, t]) => `<button type="button" data-akt="kal-sicht" data-wert="${v}" aria-pressed="${K.sicht === v}">${t}</button>`).join('')}</div>
      <div class="kal-pfeile">${istHeute ? '' : '<button type="button" class="kal-heute" data-akt="kal-heute">Heute</button>'}${BD.rund('caret-left', 'Zurück', 'kal-weiter', { n: -1 })}${BD.rund('caret-right', 'Weiter', 'kal-weiter', { n: 1 })}</div></div>
      ${K.sicht === 'tag' ? `<div class="kal-tage">${[0, 1, 2, 3, 4, 5, 6].map(i => { const d = plusTage(m, i), n = am(d).length; return `<button type="button" id="kt-${d}" data-akt="kal-tag" data-datum="${d}" aria-pressed="${d === K.datum}" class="${d === heute() ? 'heute' : ''}" aria-label="${fLang(d)}, ${n ? wort(n, 'Termin', 'Termine') : 'frei'}"><small>${kurzTag(d)}</small><b>${+d.slice(8)}</b><i>${n || ''}</i></button>`; }).join('')}</div>` : ''}`;
  }

  /* ---------- Tag ---------- */
  function tagesansicht() {
    const d = K.datum, sp = team(), [a, b] = spanne([d]), stunden = Array.from({ length: (b - a) / 60 + 1 }, (_, i) => a + i * 60), hinweise = [feiertag(d) && (BD.S.studio.feiertageZu ? `${feiertag(d)}, das Studio ist geschlossen` : feiertag(d)), ...geburtstagAm(d).map(k => `${L.voll(k)} hat Geburtstag`)].filter(Boolean);
    const spalten = sp.map(p => {
      const z = L.arbeitszeit(BD.S, p.id, d), u = L.abwesenheit(BD.S, p.id, d), l = am(d).filter(t => t.mid === p.id);
      return `<div class="kal-spalte" data-mid="${p.id}" data-akt="kal-frei" data-ab="${a}">${z ? `${z[0] > a ? `<i class="zu" style="--v:0;--l:${z[0] - a}"></i>` : ''}${z[1] < b ? `<i class="zu" style="--v:${z[1] - a};--l:${b - z[1]}"></i>` : ''}` : `<i class="zu" style="--v:0;--l:${b - a}"></i>${l.length ? '' : `<p>${esc(u ? u.grund : feiertag(d) || 'Nicht im Dienst')}</p>`}`}
        ${l.map(t => { const n = L.finde(BD.S, 'dienste', t.did)?.name || ''; return `<button type="button" class="kal-termin s-${t.status}${t.dauer < 45 ? ' knapp' : ''}" id="ka-${t.id}" data-akt="termin" data-id="${t.id}" data-b="${L.bereichVon(BD.S, t)}" style="--v:${minuten(t.von) - a};--l:${t.dauer}" aria-label="${esc(label(t))}"><b>${t.status === 'fertig' ? ic('check') : ''}${esc(name(t))}</b><span>${t.von}</span><small>${esc(n)}</small></button>`; }).join('')}</div>`;
    }).join('');
    return `${hinweise.length ? `<p class="kal-hinweis">${ic(feiertag(d) ? 'calendar-dots' : 'cake')}${esc(hinweise.join('. '))}</p>` : ''}
      <div class="kal-tag" style="--sp:${sp.length};--dauer:${b - a}"><div class="kal-koepfe"><span></span>${sp.map(p => `<div>${avatar(p)}<b>${esc(p.name.split(' ')[0])}</b></div>`).join('')}</div>
      <div class="kal-gitter"><div class="kal-stunden">${stunden.map(m => `<span style="--v:${m - a}">${Math.floor(m / 60)}</span>`).join('')}</div>${stunden.slice(0, -1).map(m => `<i class="linie" style="--v:${m - a}"></i>`).join('')}${spalten}
      ${d === heute() && jetztMin() >= a && jetztMin() <= b ? `<div class="kal-jetzt" style="--v:${jetztMin() - a}" aria-hidden="true"></div>` : ''}</div></div>${sp.length ? '<p class="leise kal-tipp">Tippe auf eine freie Stelle, um dort einen Termin einzutragen. Zum Verschieben hältst du einen Termin gedrückt und ziehst ihn.</p>' : ''}`;
  }

  /* ---------- Woche ---------- */
  function wochenansicht() {
    const m = montag(K.datum), tage = [0, 1, 2, 3, 4, 5, 6].map(i => plusTage(m, i)), sp = team(), [a, b] = spanne(tage), breit = b - a, marken = []; for (let x = a; x <= b; x += 120) marken.push(x);
    return `<div class="woche" style="--sp:${sp.length}"><div class="w-achse" aria-hidden="true">${marken.map(x => `<span style="left:${(x - a) / breit * 100}%">${x / 60}</span>`).join('')}</div>
      ${tage.map(d => { const l = am(d), moeglich = BD.summe(sp, p => { const z = L.arbeitszeit(BD.S, p.id, d); return z ? z[1] - z[0] : 0; }), frei = moeglich - BD.summe(l, t => t.dauer), f = feiertag(d);
        return `<section class="w-tag${d === heute() ? ' heute' : ''}"><button type="button" class="w-kopf" data-akt="kal-tag" data-datum="${d}" aria-label="${fLang(d)} öffnen"><small>${kurzTag(d)}</small><b>${+d.slice(8)}</b></button>
          <div class="w-spur">${marken.map(x => `<i style="left:${(x - a) / breit * 100}%"></i>`).join('')}${moeglich || l.length ? '' : `<p>${esc(f || 'Geschlossen')}</p>`}${sp.map((p, i) => l.filter(t => t.mid === p.id).map(t => `<button type="button" class="w-termin s-${t.status}" data-akt="termin" data-id="${t.id}" data-b="${L.bereichVon(BD.S, t)}" style="left:${(minuten(t.von) - a) / breit * 100}%;width:${t.dauer / breit * 100}%;--z:${i}" aria-label="${esc(label(t))}"><span>${esc(name(t))}</span></button>`).join('')).join('')}</div>
          <p class="w-text">${l.length ? wort(l.length, 'Termin', 'Termine') : moeglich ? 'Noch nichts eingetragen' : ''}${moeglich && l.length ? `, ${frei >= 60 ? `${Math.floor(frei / 60)} Std. frei` : 'ausgebucht'}` : ''}</p></section>`; }).join('')}</div>
      <div class="legende">${[...new Set(tage.flatMap(am).map(t => L.bereichVon(BD.S, t)))].map(x => `<span><i class="farbe" data-b="${x}"></i>${BEREICHE[x].name}</span>`).join('')}${sp.length > 1 ? `<span class="leise">Zeilen von oben: ${esc(BD.liste(sp.map(p => p.name.split(' ')[0])))}</span>` : ''}</div>`;
  }

  /* ---------- Monat ---------- */
  function monatsansicht() {
    const mo = K.datum.slice(0, 7), start = montag(mo + '-01'), ende = `${mo}-${tageImMonat(mo)}`, zellen = []; for (let d = start; d <= ende || wochentag(d) !== 1; d = plusTage(d, 1)) zellen.push(d);
    const alle = {}; const ids = new Set(team().map(p => p.id)); BD.S.termine.forEach(t => { if (L.belegt(t) && ids.has(t.mid) && t.datum >= start && t.datum <= zellen.at(-1)) (alle[t.datum] ||= []).push(t); });
    return `<div class="monat"><div class="m-kopf" aria-hidden="true">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(x => `<span>${x}</span>`).join('')}</div><div class="m-gitter">${zellen.map(d => { const l = (alle[d] || []).sort(L.nachZeit), g = geburtstagAm(d).length, fern = d.slice(0, 7) !== mo;
      return `<button type="button" data-akt="kal-tag" data-datum="${d}" class="${fern ? 'fern' : ''}${d === heute() ? ' heute' : ''}${feiertag(d) || wochentag(d) === 0 ? ' ruhe' : ''}" aria-label="${fLang(d)}, ${l.length ? wort(l.length, 'Termin', 'Termine') : 'frei'}${feiertag(d) ? ', ' + feiertag(d) : ''}"><b>${+d.slice(8)}</b>${g ? ic('cake') : ''}<span class="m-punkte">${l.slice(0, 8).map(t => `<i class="farbe" data-b="${L.bereichVon(BD.S, t)}"></i>`).join('')}</span><span class="m-liste">${l.slice(0, 4).map(t => `<span data-b="${L.bereichVon(BD.S, t)}"><i class="farbe" data-b="${L.bereichVon(BD.S, t)}"></i><span>${t.von} ${esc(name(t))}</span></span>`).join('')}${l.length > 4 ? `<em>${l.length - 4} weitere</em>` : ''}</span>${feiertag(d) ? `<small>${esc(feiertag(d))}</small>` : ''}</button>`; }).join('')}</div></div>
      <p class="leise kal-tipp">${wort(Object.entries(alle).filter(([d]) => d.startsWith(mo)).reduce((s, [, l]) => s + l.length, 0), 'Termin', 'Termine')} im ${fMonat(mo)}. Tippe auf einen Tag, um ihn zu öffnen.</p>`;
  }

  seite('kalender', { haupt: true, titel: () => { const [, sicht, d] = BD.weg(), schluessel = (sicht || '') + (d || ''); if (sicht && K.aus !== schluessel) { K.aus = schluessel; K.sicht = sicht; if (d) K.datum = `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`; } return titel(); }, kopf,
    inhalt: () => ({ tag: tagesansicht, woche: wochenansicht, monat: monatsansicht })[K.sicht](), nach: () => { if (K.sicht === 'tag') ziehen(); } });
  aktionen['kal-sicht'] = d => { K.sicht = d.wert; BD.zeige(); };
  aktionen['kal-tag'] = d => { K.datum = d.datum; K.sicht = 'tag'; BD.zeige(); };
  aktionen['kal-heute'] = () => { K.datum = heute(); BD.zeige(); };
  aktionen['kal-weiter'] = d => { const n = +d.n; K.datum = K.sicht === 'monat' ? plusMonate(K.datum.slice(0, 7), n) + '-01' : plusTage(K.datum, K.sicht === 'woche' ? n * 7 : n); BD.zeige(); };
  const minutenJePx = el => +getComputedStyle(el).getPropertyValue('--mpp') || 1.2;
  aktionen['kal-frei'] = (d, el, e) => { if (gezogen) return; const r = el.getBoundingClientRect(), x = +d.ab + (e.clientY - r.top) / minutenJePx(el), z = L.arbeitszeit(BD.S, d.mid, K.datum), davor = L.termineAm(BD.S, K.datum, d.mid).filter(L.belegt).map(L.bis).filter(b => b <= x); aktionen['termin-neu']({ mid: d.mid, datum: K.datum, von: uhr(Math.max(Math.floor(x / 30) * 30, z && x >= z[0] ? z[0] : 0, ...davor)) }); };   /* halbe Stunden, aber nie in den Termin davor */

  /* ---------- Verschieben durch Ziehen: mit der Maus sofort, auf dem Handy nach kurzem Halten ---------- */
  let gezogen = false, gerollt = -1e4; addEventListener('scroll', () => { gerollt = performance.now(); }, { passive: true });
  function ziehen() {
    const gitter = BD.$('.kal-gitter'); if (!gitter) return; let haelt = false;
    gitter.addEventListener('touchmove', e => { if (haelt) e.preventDefault(); }, { passive: false });      // von Anfang an, sonst scrollt Safari trotzdem
    gitter.addEventListener('pointerdown', e => {
      const el = e.target.closest('.kal-termin'); if (!el || e.button) return; const t = L.finde(BD.S, 'termine', el.dataset.id); if (!['bestaetigt', 'ausstehend'].includes(t.status)) return;
      const mpp = minutenJePx(gitter), x0 = e.clientX, y0 = e.clientY, ab = +gitter.querySelector('.kal-spalte').dataset.ab, touch = e.pointerType !== 'mouse', beginn = performance.now(); let an = false, neu = null, uhrwerk = null;
      const start = () => {
        if (touch && gerollt > beginn - 90) return ende();      // die Seite rollte beim Aufsetzen noch, dann gehört der Finger dem Browser
        an = gezogen = haelt = true; el.classList.add('zieht'); try { el.setPointerCapture(e.pointerId); } catch { /* schon losgelassen */ } navigator.vibrate?.(12);
      };
      if (touch) uhrwerk = setTimeout(start, 340);
      const bewegt = m => {
        const dx = m.clientX - x0, dy = m.clientY - y0; if (!an) { if (Math.hypot(dx, dy) > 7) { if (touch) return ende(); start(); } else return; }
        const spalten = [...gitter.querySelectorAll('.kal-spalte')], ziel = spalten.find(s => { const r = s.getBoundingClientRect(); return m.clientX >= r.left && m.clientX < r.right; }) || el.parentElement, von = Math.max(ab, Math.round((minuten(t.von) + dy / mpp) / 15) * 15);
        neu = { von: uhr(von), mid: ziel.dataset.mid }; el.style.setProperty('--v', von - ab); el.style.transform = `translateX(${ziel.getBoundingClientRect().left - el.parentElement.getBoundingClientRect().left}px)`; el.querySelector('span').textContent = neu.von;
      };
      const ende = () => { clearTimeout(uhrwerk); removeEventListener('pointermove', bewegt); removeEventListener('pointerup', los); removeEventListener('pointercancel', abbruch); haelt = false; };
      const abbruch = () => { ende(); if (an) { an = false; setTimeout(() => { gezogen = false; }, 60); BD.zeige(); } };
      const los = () => {
        ende(); if (!an) return; setTimeout(() => { gezogen = false; }, 60);
        if (!neu || (neu.von === t.von && neu.mid === t.mid)) return BD.zeige();
        const p = L.finde(BD.S, 'team', neu.mid), b = L.bereichVon(BD.S, t), f = !p.bereiche.includes(b) ? `${p.name.split(' ')[0]} bietet ${BEREICHE[b].name} nicht an.` : L.konflikt(BD.S, { id: t.id, mid: neu.mid, datum: t.datum, von: neu.von, dauer: t.dauer });
        if (f) { BD.zeige(); return BD.meldung(f); }
        BD.aendern(`Auf ${neu.von} Uhr verschoben${neu.mid !== t.mid ? `, jetzt bei ${p.name.split(' ')[0]}` : ''}`, S => { Object.assign(L.finde(S, 'termine', t.id), neu); delete S.erledigt['t-' + t.id]; });
      };
      addEventListener('pointermove', bewegt); addEventListener('pointerup', los); addEventListener('pointercancel', abbruch);
    });
    gitter.addEventListener('click', e => { if (gezogen) { e.stopPropagation(); e.preventDefault(); } }, true);
    gitter.addEventListener('contextmenu', e => { if (e.target.closest('.kal-termin')) e.preventDefault(); });
  }
}
