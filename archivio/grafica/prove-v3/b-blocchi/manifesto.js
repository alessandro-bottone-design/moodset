/* La parola diventa architettura. Ogni lettera è un blocco appoggiato sulla stessa linea di base;
   sopra, moduli geometrici riempiono il resto. Stessa parola, stessa disposizione. */
(() => {
  const scena = document.getElementById('scena');
  const campo = document.getElementById('parola');
  const letta = document.getElementById('letta');
  const nodi = new Map();
  const tela = document.createElement('canvas').getContext('2d');

  function caso(testo) {
    let h = 2166136261;
    for (const c of testo) h = Math.imul(h ^ c.codePointAt(0), 16777619);
    return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
  }
  const scegli = (r, a) => a[Math.floor(r() * a.length)];

  function glifo(ch) {
    tela.font = '700 1000px Oswald, "Arial Narrow", sans-serif';
    const m = tela.measureText(ch);
    return {x: -m.actualBoundingBoxLeft, y: -m.actualBoundingBoxAscent,
      w: Math.max(1, m.actualBoundingBoxLeft + m.actualBoundingBoxRight),
      h: Math.max(1, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent)};
  }

  /* Righe: fino a 11 lettere una sola, poi 2, 3, 4. A capo fra le parole; una parola
     si spezza (con trattino) solo se è più lunga di una riga. */
  function inRighe(testo) {
    const n = testo.length;
    const q = n <= 11 ? 1 : n <= 22 ? 2 : n <= 33 ? 3 : 4;
    const max = Math.max(Math.ceil(n / q) + 2, 8);
    const pezzi = testo.split(' ').flatMap(p => {
      if (p.length <= max) return [p];
      const k = Math.ceil(p.length / max), l = Math.ceil(p.length / k);
      return Array.from({length: k}, (_, i) => p.slice(i * l, (i + 1) * l) + (i < k - 1 ? '-' : ''));
    });
    /* la larghezza di riga più piccola che sta in q righe */
    for (let largo = Math.ceil(n / q); ; largo++) {
      const righe = [];
      for (const p of pezzi) {
        const ultima = righe[righe.length - 1];
        if (ultima && !ultima.endsWith('-') && ultima.length + 1 + p.length <= largo) righe[righe.length - 1] += ' ' + p;
        else righe.push(p);
      }
      if (righe.length <= q || largo >= 40) return righe;
    }
  }

  const STILI = [['nero','carta'], ['rosso','carta'], ['carta','nero'], ['rosso','carta'], ['nero','carta'], ['carta','rosso'], ['carta2','nero']];
  const famiglia = c => c === 'carta2' ? 'carta' : c;
  const SEGNI = {nero: ['rosso','carta'], rosso: ['nero','carta'], carta: ['nero','rosso'], carta2: ['nero','rosso']};

  function piano(testo, W, H) {
    const caratteri = testo.toLocaleUpperCase('it');
    const righe = inRighe(caratteri);
    const r = caso(caratteri);
    const out = [];
    const n = caratteri.replace(/ /g, '').length;
    const forme = q => q > 1.7 ? ['freccia','semi','righe','gradoni'] : q < .65 ? ['semiLato','taglio','righe','quarto','gradoni'] : ['quarto','raggi','cerchi','quarto2','punti','semi'];
    let ultima = '', sfondoPrima = '';
    const modulo = (id, x, y, w, h, escluso, scelta) => {
      if (w < 1 || h < 1) return;
      let tipo, sfondo;
      do tipo = scegli(r, scelta || forme(w / h)); while (tipo === ultima);
      do sfondo = scegli(r, ['nero','rosso','carta','rosso','carta2']); while (famiglia(sfondo) === famiglia(sfondoPrima) || famiglia(sfondo) === famiglia(escluso));
      ultima = tipo; sfondoPrima = sfondo;
      out.push({id, tipo, sfondo, segno: scegli(r, SEGNI[sfondo]), x, y, w, h});
    };

    /* Blocco laterale fuori scala: si restringe quando la parola si allunga. */
    let lato = W * (n <= 9 ? .24 : n <= 11 ? .16 : n <= 22 ? .18 : n <= 33 ? .12 : .08);
    const pesiRighe = {1: [1], 2: [1.3, 1], 3: [1.25, .85, 1.1], 4: [1.2, .9, 1.1, .85]}[righe.length];
    const sommaRighe = pesiRighe.reduce((a, b) => a + b);
    const maxLung = Math.max(...righe.map(s => s.length));
    const campoW = Math.min(W - lato, maxLung * (H / righe.length) * .72);
    lato = W - campoW;
    const aSinistra = r() < .5;
    let x0 = aSinistra ? lato : 0;
    if (lato > W * .42) { /* parole cortissime: due blocchi, uno per lato */
      const a = lato * .38;
      x0 = a;
      modulo('s1', 0, 0, a, H);
      modulo('s2', a + campoW, 0, lato - a, H * .62);
      modulo('s3', a + campoW, H * .62, lato - a, H * .38);
    } else {
      const sx = aSinistra ? 0 : campoW, taglio = H * scegli(r, [.58, .66, .42]);
      modulo('s1', sx, 0, lato, taglio, '', ['raggi','cerchi','quarto']);
      modulo('s2', sx, taglio, lato, H - taglio, '', aSinistra ? ['freccia','semi','freccia'] : ['semi','gradoni','cerchi']);
    }

    let y = 0, k = 0;
    righe.forEach((riga, i) => {
      const hr = i === righe.length - 1 ? H - y : H * pesiRighe[i] / sommaRighe;
      const celle = [...riga].map(ch => {
        const g = ch === ' ' ? null : glifo(ch);
        const nat = ch === 'I' ? .36 : g ? Math.min(.62, Math.max(.3, g.w / 1000 + .06)) : .42;
        return {ch, g, peso: nat * (g && ch !== 'I' ? scegli(r, [.8, 1, 1, 1.45]) : 1)};
      });
      const somma = celle.reduce((a, c) => a + c.peso, 0);
      /* gruppi di 1-3 lettere con la stessa altezza */
      const quote = righe.length === 1 ? [.6, .72, .86, 1] : n <= 22 ? [.76, 1, 1] : [1];
      let x = x0, j = 0, prima = -1;
      while (j < celle.length) {
        const gruppo = celle.slice(j, j + 1 + Math.floor(r() * 3));
        let q; do q = scegli(r, quote); while (quote.length > 1 && (q === prima || (k === 0 && q < .7))); prima = q;
        const gx = x, hl = hr * q;
        let sfondoGruppo = '';
        for (const c of gruppo) {
          const w = campoW * c.peso / somma;
          if (c.g) {
            let st; do st = scegli(r, STILI); while (famiglia(st[0]) === famiglia(ultimoSfondo));
            /* la I è un'asta sola: prende il fondo del vicino, altrimenti i margini sembrano altre aste */
            if (c.ch === 'I' && ultimoStile) st = ultimoStile;
            ultimoStile = st;
            /* accanto a uno spazio (blocco nero vuoto) il fondo non è mai nero */
            if (st[0] === 'nero' && (celle[j - 1]?.ch === ' ' || celle[j + 1]?.ch === ' ')) st = ultimoStile = ['carta', 'nero'];
            ultimoSfondo = st[0]; sfondoGruppo = st[0];
            out.push({id: 'l' + k, lettera: c.ch, g: c.g, sfondo: st[0], segno: st[1], x, y: y + hr - hl, w, h: hl});
          } else {
            out.push({id: 'l' + k, tipo: 'pieno', sfondo: 'nero', segno: 'nero', x, y: y + hr - hl, w, h: hl});
          }
          x += w; j++; k++;
        }
        modulo('m' + k, gx, y, x - gx, hr - hl, sfondoGruppo);
        /* filetto fra modulo e lettere: le forme non si saldano alle aste */
        if (q < 1) out.filter(b => b.lettera && b.y === y + hr - hl && b.x >= gx && b.x < x).forEach(b => {
          const c = b.sfondo === 'nero' ? 'carta' : 'nero';
          out.push({id: 'r' + b.id, tipo: 'pieno', sfondo: c, segno: c, x: b.x, y: b.y - 6, w: b.w, h: 12, sopra: true});
        });
      }
      y += hr;
      if (i < righe.length - 1) out.push({id: 'f' + i, tipo: 'pieno', sfondo: 'nero', segno: 'nero', x: x0, y: y - 4, w: campoW, h: 8, sopra: true});
    });
    return out;
  }
  let ultimoSfondo = '', ultimoStile = null;

  const px = n => n + 'px';
  function disegna() {
    const testo = (campo.value.trim().replace(/\s+/g, ' ') || 'moodset').slice(0, 40);
    const W = scena.clientWidth, H = scena.clientHeight;
    ultimoSfondo = ''; ultimoStile = null;
    const blocchi = piano(testo, W, H);
    const vivi = new Set();
    for (const b of blocchi) {
      vivi.add(b.id);
      const x = Math.round(b.x), y = Math.round(b.y);
      const w = Math.round(b.x + b.w) - x, h = Math.round(b.y + b.h) - y;
      let n = nodi.get(b.id);
      if (!n) {
        n = document.createElement('div');
        n.className = 'blocco';
        Object.assign(n.style, {left: px(x), top: px(y), width: '0px', height: px(h)});
        scena.appendChild(n); nodi.set(b.id, n); n.offsetWidth;
      }
      Object.assign(n.style, {left: px(x), top: px(y), width: px(w), height: px(h), zIndex: b.sopra ? 2 : 1});
      const firma = [b.lettera, b.tipo, b.sfondo, b.segno].join();
      if (n.dataset.firma !== firma) {
        n.dataset.firma = firma;
        n.style.background = C[b.sfondo];
        n.innerHTML = b.lettera
          ? `<svg class="glifo" viewBox="${b.g.x} ${b.g.y} ${b.g.w} ${b.g.h}" preserveAspectRatio="none"><text style="font:700 1000px Oswald,'Arial Narrow',sans-serif" fill="${C[b.segno]}">${b.lettera.replace('&','&amp;').replace('<','&lt;')}</text></svg>`
          : forma(b.tipo, b.sfondo, b.segno);
      }
      if (b.lettera) {
        /* margine unico per tutta la composizione: le lettere stanno sulla stessa linea */
        const m = Math.max(8, Math.min(24, W / testo.length * .1, H * .025));
        let gw = w - 2 * m, gh = h - 2 * m;
        const nat = b.g.w / b.g.h, q = gw / gh / nat;
        if (q > 1.5) gw = gh * nat * 1.5;
        if (q < .22) gh = gw / nat / .22;
        if (b.lettera === 'I' || b.lettera === '1') gw = Math.min(gw, w * .46, gh * .24);
        /* punteggiatura: niente ingrandimento oltre la sua taglia */
        if (b.g.h < 500) { gh = (h - 2 * m) * b.g.h / 900; gw = Math.min(w - 2 * m, gh * nat); }
        const alto = b.lettera === '-' ? (h - gh) / 2 : h - m - gh;
        Object.assign(n.firstElementChild.style, {left: px((w - gw) / 2), top: px(alto), width: px(gw), height: px(gh)});
      }
    }
    for (const [id, n] of nodi) if (!vivi.has(id)) { n.remove(); nodi.delete(id); }
    letta.textContent = 'Composizione: ' + testo;
  }

  const q = new URLSearchParams(location.search).get('parola');
  if (q !== null) campo.value = q;
  campo.addEventListener('input', disegna);
  addEventListener('resize', disegna);
  document.querySelectorAll('[data-esempio]').forEach(b => b.addEventListener('click', () => { campo.value = b.dataset.esempio; disegna(); }));
  document.getElementById('cerca').addEventListener('submit', e => { e.preventDefault(); if (campo.value.trim()) location.href = 'direzione.html'; else campo.focus(); });
  const ferma = document.getElementById('ferma');
  ferma.addEventListener('click', () => {
    const on = document.body.classList.toggle('fermo');
    ferma.setAttribute('aria-pressed', on);
    ferma.innerHTML = icona(on ? 'via' : 'pausa');
  });
  document.fonts.load('700 100px Oswald').finally(disegna);
})();
