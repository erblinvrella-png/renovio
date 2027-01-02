'use strict';
/* BeautyDesk – Galerie: die Fotos aus den Behandlungen und eigene Bilder, zum Herzeigen im Laden. Deshalb steht hier nie ein Name. */
{
  const { esc, ic, heute, fDatum, seite, aktionen, blaetter, formulare, live, knopf, rund, feld } = BD, L = BD.logik;
  const T = id => L.finde(BD.S, 'termine', id), W = id => L.finde(BD.S, 'werke', id), was = x => (x.tid ? T(x.tid)?.was : W(x.wid)?.was) || (x.tid ? 'Behandlung' : 'Bild');
  BD.extra('galerie', { name: 'Galerie', i: 'images~', text: 'Deine Arbeiten zum Herzeigen', stand: S => { const x = L.galerie(S)[0]; return x ? { bild: BD.bild(x.bild) } : {}; } });
  const kachel = x => `<button type="button" data-akt="bild-gross" ${x.tid ? `data-tid="${x.tid}"` : `data-wid="${x.wid}"`} aria-label="${esc(was(x))} groß ansehen">${BD.bild(x.bild, was(x))}</button>`;
  seite('galerie', { tab: 'termine', zurueck: 'termine', titel: 'Galerie', taste: ['Bild hinzufügen', 'bild-neu', 'camera'],
    inhalt: () => { const l = L.galerie(BD.S); return l.length ? `<div class="galerie">${l.map(kachel).join('')}</div>` : '<p class="leise zu-text">Noch keine Bilder. Fotos, die du bei einer Behandlung machst, landen von selbst hier.</p>'; } });
  /* Groß: was es ist und wann, sonst nichts. So lässt sich das Handy auch einer anderen Kundin zeigen. */
  blaetter.bild = ({ tid, wid }) => { const t = tid && T(tid), w = wid && W(wid), b = t ? t.karte?.nachher || t.karte?.vorher : w?.bild; if (!b) return null;
    return { titel: was({ tid, wid }), inhalt: `<div class="g-gross">${BD.bild(b, was({ tid, wid }))}</div><p class="leise klein-text">${fDatum(t ? t.datum : w.am)}</p>`,
      fuss: t ? knopf('Zur Kundin', { akt: 'bild-kundin', d: { kid: t.kid }, art: 'neben' }) : `${knopf('Löschen', { akt: 'bild-weg', d: { wid }, art: 'gefahr', i: 'trash' })}${knopf('Ändern', { akt: 'bild-aendern', d: { wid }, art: 'neben' })}` }; };
  aktionen['bild-gross'] = d => BD.blatt('bild', d.tid ? { tid: d.tid } : { wid: d.wid });
  aktionen['bild-kundin'] = d => { BD.blattZu(true); BD.gehe('kundin-' + d.kid); };
  aktionen['bild-weg'] = d => { BD.blattZu(true); BD.aendern('Bild gelöscht', S => { S.werke = S.werke.filter(w => w.id !== d.wid); }); };

  let N = null; BD.entwurf('werk', () => N, x => { N = x; });
  blaetter.werk = () => N && { titel: N.id ? 'Bild ändern' : 'Neues Bild', inhalt: `<form data-form="werk" id="wf" class="form"><div class="foto-paar ganz"><div class="foto-platz">${N.bild ? `${BD.bild(N.bild, 'Dein Bild')}${rund('x', 'Anderes Foto nehmen', 'werk-foto-weg')}` : `<label>${ic('camera')}<span>Foto wählen</span><input type="file" accept="image/*" data-bei="werk-foto" aria-label="Foto aufnehmen oder auswählen"></label>`}</div></div>${feld('Was ist zu sehen?', 'was', N.was, { maxlength: 60, live: 'werk-was', placeholder: 'Kannst du auch leer lassen' })}</form>`, fuss: knopf(N.id ? 'Speichern' : 'Hinzufügen', { typ: 'submit', form: 'wf', art: 'haupt' }) };
  aktionen['bild-neu'] = () => { N = { id: '', was: '', bild: null }; BD.blatt('werk'); };
  aktionen['bild-aendern'] = d => { const { id, was, bild } = W(d.wid); N = { id, was, bild }; BD.blatt('werk'); };
  live['werk-was'] = v => { N.was = v; };
  aktionen['werk-foto'] = async (d, el) => { const f = el.files[0], n = N; el.value = ''; if (!f) return; try { const b = await BD.bildSpeichern(f); if (N !== n) return; N.bild = b; BD.zeigeBlatt(); } catch { BD.meldung('Dieses Bild lässt sich nicht öffnen. Nimm am besten ein Foto aus deiner Galerie.'); } };
  aktionen['werk-foto-weg'] = () => { N.bild = null; BD.zeigeBlatt(); };
  formulare.werk = () => { if (!N.bild) return BD.meldung('Wähl zuerst ein Foto.'); const { id, bild } = N, was = N.was.replace(/\s+/g, ' ').trim(); N = null; BD.blattZu(true); BD.aendern(id ? 'Gespeichert' : 'Bild hinzugefügt', S => { if (id) Object.assign(W(id), { was, bild }); else S.werke.push({ id: BD.neu('i'), was, am: heute(), bild }); }); };
}
