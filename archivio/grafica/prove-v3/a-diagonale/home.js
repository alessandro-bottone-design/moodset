(() => {
  const A = 20 * Math.PI / 180, SIN = Math.sin(A), COS = Math.cos(A), TAN = Math.tan(A);
  const $ = s => document.querySelector(s);
  const svg = $('#manifesto'), campo = $('#parola'), calma = $('.calma'), ferma = $('.ferma');
  const el = id => document.getElementById(id);
  const righe = [0, 1, 2].map(i => el('r' + i));
  const ctx = document.createElement('canvas').getContext('2d');
  const ridotto = matchMedia('(prefers-reduced-motion: reduce)');
  let fermo = false, attuale = null, raf = 0;

  const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0; };
  const larghezza = t => { ctx.font = '700 100px Oswald'; return ctx.measureText(t).width; };

  // Taglia la parola in n righe, preferendo gli spazi vicini al punto di taglio.
  function taglia(t, n) {
    const out = []; let resto = t;
    for (let k = n; k > 1; k--) {
      const ideale = Math.ceil(resto.length / k);
      let p = -1;
      for (let i = 1; i < resto.length; i++)
        if (resto[i] === ' ' && Math.abs(i - ideale) <= 6 && (p < 0 || Math.abs(i - ideale) < Math.abs(p - ideale))) p = i;
      const spezza = p < 0;
      if (spezza) p = ideale;
      out.push(resto.slice(0, p).trim() + (spezza ? '-' : '')); resto = resto.slice(p).trim();
    }
    out.push(resto);
    return out.filter(Boolean);
  }

  function disegno(parola) {
    const W = innerWidth, H = innerHeight, m = 40;
    const testo = (parola.trim() || 'Moodset').toUpperCase();
    const h = hash(testo), r1 = (h % 101) / 100, r2 = ((h >>> 8) % 101) / 100, r3 = ((h >>> 16) % 101) / 100;
    const box = calma.getBoundingClientRect();
    // La barra nera passa sempre sopra la zona calma.
    const y0 = box.top - (H < 800 ? 28 : 40) + box.left * TAN;
    let migliore = null;
    for (let n = 1; n <= 3; n++) {
      if (n > 1 && testo.length < 11 * (n - 1)) break;
      const parti = taglia(testo, n);
      if (parti.length !== n) continue;
      const prova = s => {
        const cap = s * .81, passo = cap * 1.16, out = [];
        for (let i = 0; i < n; i++) {
          const v = -40 - (n - 1 - i) * passo, w = larghezza(parti[i]) * s / 100;
          const u0 = Math.max((m - (v - cap) * SIN) / COS, (y0 + v * COS - (H - 24)) / SIN);
          const u1 = Math.min((W - 32 - v * SIN) / COS, (y0 + (v - cap) * COS - 56) / SIN);
          if (w > u1 - u0) return null;
          out.push({ t: parti[i], u: u0 + (u1 - u0 - w) * (.15 + .7 * r3), v, s });
        }
        return out;
      };
      let lo = 8, hi = H * [.46, .32, .23][n - 1] / .81, res = prova(8);
      for (let k = 0; k < 24; k++) { const mid = (lo + hi) / 2, p = prova(mid); if (p) { lo = mid; res = p; } else hi = mid; }
      if (res && (!migliore || lo > migliore.s * 1.15)) migliore = { s: lo, righe: res };
    }
    const s = migliore.s, cap = s * .81, n = migliore.righe.length;
    const rossoBasso = -40 - (n - 1) * cap * 1.16 - cap - 32;
    const spesso = 32 + Math.round(r1 * 5) * 8;
    const vF = rossoBasso - spesso - 24;
    // Cerchio e cuneo vivono dentro il campo nero.
    const cx = W * (.2 + .16 * r2);
    const libero = y0 + vF / COS - cx * TAN;
    let r = Math.min(H * .23, Math.max(0, libero * (.4 + .08 * r1)));
    let cy = libero - (r + 24) / COS;
    if (cy < r * .8) { r = Math.max(0, (libero - 24 / COS) / (1 / COS + .8)); cy = r * .8; }
    if (r < 24) r = 0;
    const out = { y0, rb: rossoBasso, sp: spesso, vF, cx, cy, r, ap: .8 + .3 * r3, n };
    for (let i = 0; i < 3; i++) {
      const l = migliore.righe[i] || migliore.righe[n - 1];
      Object.assign(out, { ['u' + i]: l.u, ['v' + i]: l.v, ['s' + i]: l.s });
    }
    return { num: out, testi: migliore.righe.map(l => l.t) };
  }

  function dipingi(d) {
    const W = innerWidth, H = innerHeight;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const P = (u, v) => [u * COS + v * SIN, d.y0 - u * SIN + v * COS];
    const banda = (v1, v2) => [P(-3000, v1), P(4000, v1), P(4000, v2), P(-3000, v2)].join(' ');
    el('campo').setAttribute('points', banda(d.vF, d.vF - 3000));
    el('rossa').setAttribute('points', banda(d.rb, d.rb - d.sp));
    el('nera').setAttribute('points', banda(-16, 16));
    const c = el('cerchio');
    c.setAttribute('cx', d.cx); c.setAttribute('cy', d.cy); c.setAttribute('r', d.r);
    const uc = d.cx * COS - (d.cy - d.y0) * SIN, vc = d.cx * SIN + (d.cy - d.y0) * COS;
    el('cuneo').setAttribute('points', [P(uc + d.r * .55, vc), P(uc - d.cx - 200, vc - d.r * d.ap), P(uc - d.cx - 200, vc + d.r * d.ap * .9)].join(' '));
    righe.forEach((t, i) => {
      const [x, y] = P(d['u' + i], d['v' + i]);
      t.setAttribute('transform', `translate(${x} ${y}) rotate(-20)`);
      t.setAttribute('font-size', d['s' + i]);
    });
  }

  function aggiorna(subito) {
    $('.calma h1').classList.toggle('attesa', !campo.value.trim());
    const { num, testi } = disegno(campo.value);
    righe.forEach((t, i) => t.textContent = testi[i] || '');
    cancelAnimationFrame(raf);
    if (subito || fermo || ridotto.matches || !attuale) { attuale = num; dipingi(num); return; }
    const da = { ...attuale }, t0 = performance.now();
    const passo = t => {
      const k = Math.min(1, (t - t0) / 400), e = 1 - Math.pow(1 - k, 4);
      attuale = {};
      for (const key in num) attuale[key] = da[key] + (num[key] - da[key]) * e;
      dipingi(attuale);
      if (k < 1) raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
  }

  campo.addEventListener('input', () => aggiorna());
  document.querySelectorAll('.esempi button').forEach(b => b.addEventListener('click', () => { campo.value = b.textContent; aggiorna(); }));
  $('form').addEventListener('submit', e => { e.preventDefault(); if (campo.value.trim()) location.href = 'direzione.html'; else campo.focus(); });
  ferma.addEventListener('click', () => {
    fermo = !fermo;
    ferma.setAttribute('aria-pressed', fermo);
  });
  addEventListener('resize', () => aggiorna(true));
  document.fonts.load('700 100px Oswald').then(() => aggiorna(true));
})();
