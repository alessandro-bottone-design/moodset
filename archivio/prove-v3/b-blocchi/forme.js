/* Moduli geometrici: campiture piatte che riempiono il blocco da bordo a bordo. */
const C = {nero:'var(--nero)', rosso:'var(--accento)', carta:'var(--carta)', carta2:'var(--carta-2)', grigio:'var(--grigio-1)'};

function forma(tipo, sfondo, segno, extra) {
  const f = C[segno], b = C[sfondo], x = C[extra || sfondo];
  let box = '0 0 100 100', par = 'xMidYMid slice', d = '';
  switch (tipo) {
    case 'quarto': par = 'xMinYMax slice'; d = `<path d="M0 0A100 100 0 0 1 100 100H0Z" fill="${f}"/><path d="M0 52A48 48 0 0 1 48 100H0Z" fill="${b}"/>`; break;
    case 'quarto2': par = 'xMaxYMin slice'; d = `<path d="M100 100A100 100 0 0 1 0 0H100Z" fill="${f}"/>`; break;
    case 'semi': box = '0 0 100 50'; par = 'xMidYMax slice'; d = `<path d="M0 50A50 50 0 0 1 100 50Z" fill="${f}"/><path d="M30 50A20 20 0 0 1 70 50Z" fill="${b}"/>`; break;
    case 'semiLato': box = '0 0 50 100'; par = 'xMinYMid slice'; d = `<path d="M0 0A50 50 0 0 1 0 100Z" fill="${f}"/>`; break;
    case 'cerchi': d = `<circle cx="50" cy="50" r="46" fill="${f}"/><circle cx="58" cy="50" r="28" fill="${b}"/><circle cx="58" cy="50" r="14" fill="${f}"/>`; break;
    case 'raggi': {
      let r = '';
      for (let i = 0; i < 36; i += 2) {
        const a = i * Math.PI / 18, c = (i + 1) * Math.PI / 18;
        r += `M50 50L${50 + 90 * Math.cos(a)} ${50 + 90 * Math.sin(a)}L${50 + 90 * Math.cos(c)} ${50 + 90 * Math.sin(c)}Z`;
      }
      d = `<g class="gira" style="transform-origin:50px 50px"><path d="${r}" fill="${f}"/></g><circle cx="50" cy="50" r="17" fill="${f}"/><circle cx="50" cy="50" r="8" fill="${b}"/>`; break;
    }
    case 'freccia': par = 'none'; d = `<path class="spingi" d="M0 30H56V4L96 50L56 96V70H0Z" fill="${f}"/>`; break;
    case 'gradoni': par = 'none'; d = `<path d="M0 100V75H25V50H50V25H75V0H100V100Z" fill="${f}"/>`; break;
    case 'taglio': par = 'none'; d = `<path d="M0 100L100 0V100Z" fill="${f}"/>`; break;
    case 'righe': par = 'xMidYMid slice'; d = [-60, -12, 36, 84, 132].map(o => `<path d="M${o} 100L${o + 100} 0H${o + 124}L${o + 24} 100Z" fill="${f}"/>`).join(''); break;
    case 'barre': par = 'none'; d = `<path d="M8 0H30V100H8ZM42 24H64V100H42ZM76 52H92V100H76Z" fill="${f}"/>`; break;
    case 'punti': par = 'xMidYMid meet'; d = [20, 50, 80].flatMap(cy => [20, 50, 80].map(cx => `<circle cx="${cx}" cy="${cy}" r="11" fill="${f}"/>`)).join(''); break;
    case 'disco': d = `<circle cx="50" cy="50" r="44" fill="${f}"/>`; break;
    case 'pieno': break;
  }
  return `<svg class="forma" viewBox="${box}" preserveAspectRatio="${par}" aria-hidden="true" focusable="false" style="background:${b}">${d}</svg>`;
}

const ICONE = {
  annulla: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-4"/>',
  ripeti: '<path d="m15 14 5-5-5-5"/><path d="M20 9H9a5 5 0 0 0 0 10h4"/>',
  rimescola: '<path d="m18 2 4 4-4 4"/><path d="m18 14 4 4-4 4"/><path d="M2 6h4c6 0 6 12 12 12h4M2 18h4c6 0 6-12 12-12h4"/>',
  chiuso: '<path d="M5 11h14v10H5z"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  aperto: '<path d="M5 11h14v10H5z"/><path d="M8 11V7a4 4 0 0 1 8 0"/>',
  spunta: '<path d="M20 6 9 17l-5-5"/>',
  freccia: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  indietro: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
  pausa: '<path d="M7 4h3v16H7zM14 4h3v16h-3z"/>',
  via: '<path d="m7 4 13 8-13 8z"/>',
  carica: '<path d="M12 15V3M7 8l5-5 5 5M4 17v4h16v-4"/>',
  scarica: '<path d="M12 3v12M7 10l5 5 5-5M4 17v4h16v-4"/>',
  copia: '<path d="M9 9h11v11H9z"/><path d="M5 15H4V4h11v1"/>'
};
const icona = n => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONE[n]}</svg>`;
document.querySelectorAll('[data-icona]').forEach(e => e.insertAdjacentHTML('afterbegin', icona(e.dataset.icona)));
