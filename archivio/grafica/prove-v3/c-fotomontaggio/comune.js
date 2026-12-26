const ICONE={
 spunta:'<path d="M4 12l5 5L20 6"/>',freccia:'<path d="M20 12H4m7-7l-7 7 7 7"/>',
 annulla:'<path d="M9 14L4 9l5-5M4 9h11a5 5 0 010 10h-4"/>',ripeti:'<path d="M15 14l5-5-5-5M20 9H9a5 5 0 000 10h4"/>',
 mescola:'<path d="M3 7h4l10 10h4M3 17h4L17 7h4M18 4l3 3-3 3M18 14l3 3-3 3"/>',
 lucchetto:'<path d="M5 11h14v10H5zM8 11V7a4 4 0 018 0v4"/>',aperto:'<path d="M5 11h14v10H5zM8 11V7a4 4 0 017.5-2"/>',
 cambia:'<path d="M20 11A8 8 0 006 6L4 8m0-5v5h5M4 13a8 8 0 0014 5l2-2m0 5v-5h-5"/>',
 carica:'<path d="M12 16V4m-5 5l5-5 5 5M4 16v4h16v-4"/>',scarica:'<path d="M12 4v12m-5-5l5 5 5-5M4 16v4h16v-4"/>',
 copia:'<path d="M9 9h11v11H9zM15 9V4H4v11h5"/>'
};
const icona=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONE[n]}</svg>`;
const mettiIcone=(r=document)=>r.querySelectorAll('[data-i]').forEach(e=>{e.insertAdjacentHTML('afterbegin',icona(e.dataset.i));delete e.dataset.i});
/* foto con marchio leggibile sostituite nelle moodboard */
function senzaMarchi(){const d=DATI.nostalgia;
 d[0].foto[0]={src:'../../../../public/foto/62058441.webp',alt:'Cinepresa d\'epoca su un ripiano'};
 d[1].foto[3]={src:'../../../../public/foto/154823033.webp',alt:'Disco sul piatto con etichetta rossa'};}
