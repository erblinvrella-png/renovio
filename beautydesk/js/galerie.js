'use strict';
/* BeautyDesk – Galerie: Inspiration, eigene Arbeiten, Vorher-Nachher. Bilder bleiben auf dem Gerät. */
{
  const { esc, ic, heute, fDatum, seite, knopf, feld, wahl, leer, zeile, aktionen, formulare, blaetter } = BD, L = BD.logik;
  const F = { f: 'alle' }, G = id => BD.S.galerie.find(g => g.id === id), K = id => L.finde(BD.S, 'kundinnen', id);
  const klickbar = g => `<button type="button" class="g-bild${g.vorher ? ' doppelt' : ''}${['foto', 'datei'].includes(g.bild.art) ? '' : ' quer'}" data-akt="bild" data-id="${g.id}" aria-label="${esc(g.titel || g.kat)} ansehen">${g.vorher ? `<span class="g-paar"><span>${BD.bild(g.vorher, 'Vorher')}<small>Vorher</small></span><span>${BD.bild(g.bild, 'Nachher')}<small>Nachher</small></span></span>` : BD.bild(g.bild, g.titel || g.kat)}${g.fav ? `<i class="g-herz">${ic('heart', 1)}</i>` : ''}<span class="g-titel">${esc(g.titel || g.kat)}</span></button>`;
  BD.bildraster = l => `<div class="raster">${l.map(klickbar).join('')}</div>`;

  seite('galerie', { titel: 'Galerie', haupt: true, funktion: 'galerie', wozu: 'Sammle Inspiration und eigene Arbeiten mit Vorher-Nachher-Vergleich.',
    aktionen: () => BD.rund('camera', 'Bild hinzufügen', 'bild-neu'),
    kopf: () => { const g = BD.S.galerie; if (!g.length) return '<p>Deine Arbeiten und Ideen an einem Ort.</p>'; const k = BD.GALERIEARTEN.filter(a => g.some(x => x.kat === a)); return `<div class="kopf-filter">${BD.filter('g-filter', [['alle', 'Alle'], ['fav', 'Favoriten'], ...k.map(a => [a, a])], F.f)}</div>`; },
    inhalt: () => { const l = BD.S.galerie.filter(g => F.f === 'alle' || (F.f === 'fav' ? g.fav : g.kat === F.f)); return l.length ? BD.bildraster(l) : leer('images', F.f === 'fav' ? 'Noch keine Favoriten' : 'Noch keine Bilder', F.f === 'fav' ? 'Tippe bei einem Bild auf das Herz.' : 'Lade deine Arbeiten hoch. Sie bleiben auf diesem Gerät.', knopf('Bild hinzufügen', { akt: 'bild-neu', art: 'haupt', i: 'camera' })); } });
  aktionen['g-filter'] = d => { F.f = d.wert; BD.zeige(); };

  /* ---------- Ansehen, mit Schieber bei Vorher-Nachher ---------- */
  blaetter.bild = ({ id }) => { const g = G(id); if (!g) return null; const k = K(g.kid), d = L.finde(BD.S, 'dienste', g.did), foto = ['foto', 'datei'].includes(g.bild.art);
    return { titel: g.titel || g.kat, klasse: 'breit', inhalt: `${g.vorher ? `<div class="vergleich ${foto ? '' : 'quer'}" style="--x:50%"><div>${BD.bild(g.bild, 'Nachher')}</div><div class="v-oben">${BD.bild(g.vorher, 'Vorher')}</div><i></i><input type="range" min="0" max="100" value="50" data-live="vergleich" aria-label="Zwischen Vorher und Nachher schieben"><span class="v-l">Vorher</span><span class="v-r">Nachher</span></div>` : `<div class="g-gross ${foto ? '' : 'quer'}">${BD.bild(g.bild, g.titel || g.kat)}</div>`}
      <div class="liste abstand">${k ? zeile({ vorn: BD.avatar(k), titel: L.voll(k), sub: 'Kundenkarte öffnen', akt: 'gehe', d: { hash: 'kundin-' + k.id } }) : ''}${d ? zeile({ i: BD.BEREICHE[d.bereich].ic, titel: d.name, sub: `${BD.fDauer(d.dauer)}, ${d.ab ? 'ab ' : ''}${BD.geld(d.preis)}`, akt: 'gehe', d: { hash: 'preise' } }) : ''}${zeile({ i: 'calendar-blank', titel: fDatum(g.datum), sub: esc(g.kat) })}</div>`,
      fuss: `<button type="button" class="knopf neben fav-knopf" data-akt="bild-fav" data-id="${id}" aria-pressed="${!!g.fav}">${ic('heart', g.fav)}Favorit</button>${knopf('Bearbeiten', { akt: 'bild-bearbeiten', d: { id }, i: 'pencil-simple' })}` }; };
  aktionen.bild = d => BD.blatt('bild', { id: d.id });
  aktionen['bild-fav'] = d => BD.aendern(null, () => { G(d.id).fav = !G(d.id).fav; });
  BD.live.vergleich = (v, el) => el.parentElement.style.setProperty('--x', v + '%');

  /* ---------- Hochladen und bearbeiten ---------- */
  let B = null; BD.entwurf('bild', () => B, x => { B = x; });
  const bildfeld = (name, titel, b) => `<label class="bildfeld${b ? ' voll' : ''}">${b ? BD.bild(b, titel) : ''}<span class="bf-text">${ic('camera')}${b ? 'Ersetzen' : titel}</span><input type="file" accept="image/*" data-bei="bild-datei" data-name="${name}" aria-label="${titel} auswählen"></label>`;
  BD.bildfeld = bildfeld;
  blaetter['bild-form'] = () => ({ titel: B.id ? 'Bild bearbeiten' : B.vn ? 'Vorher und Nachher' : 'Bild hinzufügen', inhalt: `<form id="bf" class="form" data-form="bild">${B.vn ? `<div class="reihe">${bildfeld('vorher', 'Vorher', B.vorher)}${bildfeld('bild', 'Nachher', B.bild)}</div>` : bildfeld('bild', 'Foto auswählen', B.bild)}
    ${B.id ? '' : `<p class="leise">Das Foto wird verkleinert und nur auf diesem Gerät gespeichert.</p>`}${feld('Titel', 'titel', B.titel)}${wahl('Sammlung', 'kat', BD.GALERIEARTEN, B.kat)}${wahl('Kundin', 'kid', [['', 'Keine'], ...BD.S.kundinnen.slice().sort((a, b) => L.voll(a).localeCompare(L.voll(b), 'de')).map(k => [k.id, L.voll(k)])], B.kid)}${wahl('Behandlung', 'did', [['', 'Keine'], ...BD.S.dienste.map(d => [d.id, d.name])], B.did)}${feld('Datum', 'datum', B.datum, { typ: 'date' })}
    ${B.id ? knopf('Bild löschen', { akt: 'bild-weg', d: { id: B.id }, art: 'gefahr', i: 'trash' }) : ''}</form>`, fuss: '<button type="submit" form="bf" class="knopf haupt">Speichern</button>' });
  aktionen['bild-neu'] = d => { B = { vn: !!d.vn, bild: null, vorher: null, titel: '', kat: d.vn ? 'Vorher-Nachher' : F.f !== 'alle' && F.f !== 'fav' ? F.f : 'Eigene Arbeiten', kid: d.kid || '', did: '', datum: heute() }; if (B.kat === 'Vorher-Nachher') B.vn = true; BD.blatt('bild-form'); };
  aktionen['bild-bearbeiten'] = d => { B = { ...BD.klon(G(d.id)) }; B.vn = !!B.vorher; BD.blatt('bild-form'); };
  /* Wird auch für Logo, Titelbild und Profilbild benutzt */
  aktionen['bild-datei'] = async (d, el) => { const f = el.files[0]; if (!f) return; const form = el.closest('form'); try { const b = await BD.bildSpeichern(f, d.max ? +d.max : 1400); if (d.ziel) return aktionen[d.ziel](d, b); ['titel', 'kat', 'kid', 'did', 'datum'].forEach(n => { if (form?.elements[n]) B[n] = form.elements[n].value; }); B[d.name] = b; BD.zeigeBlatt(); } catch { BD.meldung('Dieses Bild lässt sich nicht öffnen. Versuch es mit einem JPG oder PNG.'); } };
  formulare.bild = w => { if (!B.bild || (B.vn && !B.vorher)) return BD.meldung(B.vn ? 'Wähle beide Bilder aus.' : 'Wähle zuerst ein Foto aus.'); const b = B; BD.blattZu(true); BD.aendern(b.id ? 'Bild gespeichert' : 'Bild hinzugefügt', S => { const x = { titel: w.titel, kat: w.kat, kid: w.kid, did: w.did, datum: w.datum || heute(), bild: b.bild, vorher: b.vn ? b.vorher : null }; if (b.id) Object.assign(G(b.id), x); else S.galerie.unshift({ id: BD.neu('b'), fav: false, ...x }); }); };
  aktionen['bild-weg'] = d => { BD.blattZu(true); BD.aendern('Bild gelöscht', S => { S.galerie = S.galerie.filter(g => g.id !== d.id); }); };
}
