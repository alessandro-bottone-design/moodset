(() => {
  const $ = s => document.querySelector(s);
  const lucchetto = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="11" width="18" height="11"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
  const lato = DATI[1].foto, altre = [...DATI[0].foto, ...DATI[2].foto];
  const FONT = { Oswald: ['"Oswald",sans-serif', 'uppercase'], Archivo: ['"Archivo",sans-serif', 'none'], Playfair: ['"Playfair Display",serif', 'none'], 'Space Mono': ['"Space Mono",monospace', 'none'] };
  // posizioni in % della tavola: 5 foto e 5 colori
  const POS = {
    'Griglia aperta': [[3,5,42,63],[47,5,25,36],[74,5,23,26],[47,44,25,28],[74,34,23,38]],
    Diagonale: [[3,5,28,48],[33,13,22,42],[57,21,20,38],[79,29,18,34],[45,60,26,36]]
  };
  let s = { foto: lato.map(f => [f.src, f.alt]), colori: ['#4A2E21','#E1CCB0','#77462F','#8D8980','#C6BFB4'], blocchi: {}, font: 'Oswald', impianto: 'Griglia aperta' };
  let sel = { tipo: 'foto', i: 0 }, passato = [], futuro = [], aperta = false, giro = 0;

  const cambia = fn => { passato.push(JSON.stringify(s)); futuro = []; fn(); disegna(); };
  const lum = h => [1,3,5].map(i => parseInt(h.substr(i,2),16)/255).map(c => c <= .03928 ? c/12.92 : ((c+.055)/1.055)**2.4).reduce((a,c,i) => a + c*[.2126,.7152,.0722][i], 0);
  const avviso = t => $('#avviso').textContent = t;

  function tavola() {
    const pos = POS[s.impianto] || POS['Griglia aperta'];
    const pezzo = (tipo, i, box, dentro, nome) => `<button class="pezzo ${tipo}" data-t="${tipo}" data-i="${i}" aria-pressed="${sel.tipo === tipo && sel.i === i}" aria-label="${nome}" style="--x:${box[0]}%;--y:${box[1]}%;--w:${box[2]}%;--h:${box[3]}%">${dentro}${s.blocchi[tipo+i] ? `<span class="lucchetto">${lucchetto}</span>` : ''}</button>`;
    const [fam, tt] = FONT[s.font];
    $('#tavola').innerHTML = s.foto.map((f,i) => pezzo('foto', i, pos[i], `<img src="${f[0]}" alt="">`, 'Foto: ' + f[1])).join('')
      + s.colori.map((c,i) => pezzo('colore', i, s.impianto === 'Diagonale' ? [56+i*8.4, 2, 7.8, 17] : [47 + i*10.1, 76, 9.4, 19], `<i style="background:${c}"></i>${c}`, 'Colore ' + c)).join('')
      + `<p class="titolo" style="font-family:${fam.replace(/"/g,"'")};text-transform:${tt};font-weight:700;${s.impianto === 'Diagonale' ? '' : ''}">nostalgia</p>`;
    const t = $('.titolo'), max = $('#tavola').clientWidth * .41;
    if (t.scrollWidth > 0) { t.style.width = 'max-content'; if (t.offsetWidth > max) t.style.fontSize = parseFloat(getComputedStyle(t).fontSize) * max / t.offsetWidth + 'px'; }
  }

  function scheda() {
    const k = sel.tipo + sel.i, blocco = !!s.blocchi[k], p = $('#p-pezzo');
    const azioni = `<div class="coppia"><button class="btn" id="cambia" ${blocco ? 'disabled' : ''}>Cambia</button><button class="btn" id="blocca" aria-pressed="${blocco}">${lucchetto}${blocco ? 'Sblocca' : 'Blocca'}</button></div>`;
    if (sel.tipo === 'foto') {
      const f = s.foto[sel.i];
      p.innerHTML = `<img class="anteprima" src="${f[0]}" alt=""><p class="nota">${f[1]}</p>${azioni}<label class="btn">Carica una foto<input class="sr" type="file" accept="image/*" id="carica"></label>`;
      $('#carica').onchange = e => { const file = e.target.files[0]; if (file) cambia(() => s.foto[sel.i] = [URL.createObjectURL(file), file.name]); };
    } else {
      const c = s.colori[sel.i], l = lum(c);
      const riga = (nome, fg, r) => `<div><b style="background:${c};color:${fg}" aria-hidden="true">Aa</b>Testo ${nome}<br>${r.toFixed(1).replace('.',',')}:1, ${r >= 4.5 ? 'leggibile' : 'scarso'}</div>`;
      p.innerHTML = `<div class="anteprima" style="background:${c}"></div><label for="hex" class="nota"><b>Codice colore</b></label><input type="text" id="hex" value="${c}" maxlength="7" ${blocco ? 'disabled' : ''}><div class="contrasti">${riga('nero', '#000', (l+.05)/.05)}${riga('bianco', '#fff', 1.05/(l+.05))}</div>${azioni}`;
      $('#hex').onchange = e => { const v = e.target.value.toUpperCase(); if (/^#[0-9A-F]{6}$/.test(v)) cambia(() => s.colori[sel.i] = v); else avviso('Scrivi il codice così: #4A2E21'); };
    }
    $('#cambia').onclick = () => { cambia(() => {
      if (sel.tipo === 'foto') { const libere = altre.filter(a => !s.foto.some(f => f[0] === a.src)); const n = libere[giro++ % libere.length]; s.foto[sel.i] = [n.src, n.alt]; }
      else { const tutti = lato.flatMap(f => f.colori).filter(c => !s.colori.includes(c)); s.colori[sel.i] = tutti[giro++ % tutti.length]; }
    }); $('#cambia').focus(); };
    $('#blocca').onclick = () => { cambia(() => s.blocchi[k] = !blocco); $('#blocca').focus(); };
  }

  function composizione() {
    const nomi = ['Griglia aperta','Diagonale','Cuneo','Fascia'];
    const mini = [
      '<path d="M2 2h40v30H2zM46 2h24v20H46zM74 2h24v14H74zM46 25h24v21H46zM74 19h24v18H74z"/>',
      '<path d="M2 2h24v22H2zM28 7h22v20H28zM52 12h22v18H52zM76 17h22v16H76z"/>',
      '<path d="M2 46 98 2v20zM2 2h38L2 20zM60 46l38-18v18z"/>',
      '<path d="M2 2h30v14H2zM35 2h30v14H35zM68 2h30v14H68zM2 19h96v12H2zM2 34h47v12H2zM51 34h47v12H51z"/>'];
    $('#impianti').innerHTML = nomi.map((n,i) => { const chiusa = i > 1 || (i === 1 && !aperta); return `<label><input class="sr" type="radio" name="imp" value="${n}" ${s.impianto === n ? 'checked' : ''} ${chiusa ? 'disabled' : ''}><svg class="mini" viewBox="0 0 100 48" preserveAspectRatio="none" aria-hidden="true">${mini[i]}</svg><span>${chiusa ? lucchetto : ''}${n}</span>${i === (aperta ? 2 : 1) ? '<small>Si apre al prossimo PNG</small>' : ''}</label>`; }).join('');
    $('#font').innerHTML = Object.entries(FONT).map(([n,[fam]]) => `<label style="font-family:${fam.replace(/"/g,"'")};font-weight:700"><input class="sr" type="radio" name="font" value="${n}" ${s.font === n ? 'checked' : ''}>${n}</label>`).join('');
  }

  function disegna() {
    // le schede vengono ridisegnate: il focus da tastiera deve restare dov'era
    const a = document.activeElement;
    const ritorno = !a || a === document.body ? null
      : a.type === 'radio' ? `input[name="${a.name}"][value="${a.value}"]`
      : a.dataset.t ? `.pezzo[data-t="${a.dataset.t}"][data-i="${a.dataset.i}"]`
      : a.dataset.c ? `[data-c="${a.dataset.c}"]` : a.id ? '#' + a.id : null;
    tavola(); scheda(); composizione();
    $('#codici').innerHTML = s.colori.map(c => `<button data-c="${c}" aria-label="Copia ${c}"><i style="background:${c}"></i>${c}</button>`).join('');
    $('#annulla').disabled = !passato.length; $('#ripeti').disabled = !futuro.length;
    let f = ritorno && $(ritorno);
    // annulla e ripeti si spengono a fine storia: il focus passa all'altro
    if (f?.disabled) f = $(f.id === 'annulla' ? '#ripeti' : '#annulla');
    f?.focus();
  }

  const apri = tab => {
    document.querySelectorAll('[role=tab]').forEach(t => { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; $('#' + t.getAttribute('aria-controls')).hidden = !on; });
    avviso('');
  };
  const tabs = [...document.querySelectorAll('[role=tab]')];
  tabs.forEach((t,i) => { t.onclick = () => apri(t); t.onkeydown = e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = tabs[(i+d+3)%3]; apri(n); n.focus(); } }; });
  $('#tavola').onclick = e => { const b = e.target.closest('.pezzo'); if (!b) return; sel = { tipo: b.dataset.t, i: +b.dataset.i }; apri(tabs[0]); disegna(); $(`.pezzo[data-t=${sel.tipo}][data-i="${sel.i}"]`).focus(); };
  $('#impianti').onchange = e => cambia(() => s.impianto = e.target.value);
  $('#font').onchange = e => cambia(() => s.font = e.target.value);
  $('#annulla').onclick = () => { futuro.push(JSON.stringify(s)); s = JSON.parse(passato.pop()); disegna(); };
  $('#ripeti').onclick = () => { passato.push(JSON.stringify(s)); s = JSON.parse(futuro.pop()); disegna(); };
  $('#rimescola').onclick = () => cambia(() => {
    for (const [nome, tipo] of [['foto','foto'], ['colori','colore']]) {
      const liberi = s[nome].map((_,i) => i).filter(i => !s.blocchi[tipo+i]), v = liberi.map(i => s[nome][i]);
      v.push(v.shift()); liberi.forEach((i,k) => s[nome][i] = v[k]);
    }
  });
  $('#sfida').onclick = () => avviso('Sfida di oggi: la moodboard con un solo colore chiaro.');
  $('#png').onclick = () => { aperta = true; composizione(); avviso('Prova: nessun file scaricato. Diagonale ora è aperta.'); };
  $('#codici').onclick = e => { const b = e.target.closest('button'); if (b) { navigator.clipboard?.writeText(b.dataset.c).catch(() => {}); avviso('Copiato ' + b.dataset.c); } };
  document.querySelectorAll('.formati .btn').forEach(b => b.onclick = () => avviso('Prova: ' + b.textContent + ' non genera file.'));
  $('#affina').onsubmit = e => { e.preventDefault(); avviso($('#frase').value.trim() ? 'Prova: la frase non modifica la tavola.' : 'Scrivi una frase, per esempio: più caldo.'); };
  addEventListener('resize', tavola);
  disegna();
  document.fonts.ready.then(tavola);
})();
