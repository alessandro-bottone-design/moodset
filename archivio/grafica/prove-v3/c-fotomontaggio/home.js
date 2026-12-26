(()=>{
const F=id=>`../../../../public/foto/${id}.webp`;
/* [id, object-position, zoom] */
const TEMI={
 '':        [['61859419','46% 45%',1.04],['62268396','62% 40%',1.15],['62273409','28% 40%',1.04]],
 nostalgia: [['159562590','50% 62%',1.06],['61902872','62% 50%',1.05],['123041638','50% 50%',1]],
 calma:     [['61882852','55% 62%',1.15],['61878841','34% 55%',1.25],['23734700','50% 52%',1.45]],
 energia:   [['61877977','20% 52%',1.85],['62297610','62% 72%',1.2],['88124860','62% 56%',1.35]]
};
/* per le altre parole: tre gruppi, uno per forma */
const GRANDI=[['62280902','45% 55%',1.1],['57048251','50% 48%',1.1],['61859419','46% 45%',1.04],['84372496','30% 55%',1.15],['62272793','40% 55%',1.1],['165210665','50% 46%',1.15]];
const PUNTE=[['62268396','62% 40%',1.15],['61914673','35% 40%',1.1],['61732950','50% 40%',1.15],['61719031','35% 40%',1.1],['61897073','45% 55%',1.1]];
const PICCOLE=[['62273409','28% 40%',1.04],['61859122','50% 46%',1.35],['23734700','50% 52%',1.45],['62058441','48% 46%',1.6],['97601532','50% 50%',1.2]];
const $=s=>document.querySelector(s);
const main=$('main'),campo=$('#parola'),ctx=document.createElement('canvas').getContext('2d');
const hash=s=>{let h=2166136261;for(const c of s){h^=c.codePointAt(0);h=Math.imul(h,16777619)}return h>>>0};
const box=(el,x,y,w,h)=>Object.assign(el.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
const poli=(el,pts,W,H)=>{box(el,0,0,W,H);el.style.clipPath=`polygon(${pts.map(p=>p[0]+'px '+p[1]+'px').join(',')})`};
function foto(el,[id,pos,z]){const i=el.querySelector('img');if(i.dataset.id!==id){i.dataset.id=id;i.src=F(id)}i.style.objectPosition=pos;i.style.transformOrigin=pos;i.style.transform=`scale(${z})`;i.style.filter=id==='159562590'?'grayscale(1) contrast(.95)':''}

function dividi(t){ if(t.length<=14)return[t];
 const m=t.length/2;let b=-1;for(let i=0;i<t.length;i++)if(t[i]===' '&&(b<0||Math.abs(i-m)<Math.abs(b-m)))b=i;
 if(b>0&&Math.abs(b-m)<t.length*.25)return[t.slice(0,b),t.slice(b+1)];
 const c=Math.ceil(m);return[t.slice(0,c),t.slice(c)];}

function componi(){
 const W=main.clientWidth,H=main.clientHeight;
 const testo=campo.value.trim().replace(/\s+/g,' ').toLowerCase();
 const h=hash(testo),v=testo===''||testo==='nostalgia'?0:['calma','energia'].includes(testo)?{calma:1,energia:2}[testo]:h%3;
 main.classList.toggle('vuota',!testo);
 const set=TEMI[testo]||[GRANDI[h%GRANDI.length],PUNTE[(h>>>5)%PUNTE.length],PICCOLE[(h>>>11)%PICCOLE.length]];
 foto($('#fa'),set[0]);foto($('#fb'),set[1]);foto($('#fc'),set[2]);

 const PW=536, alto=Math.round(H*(v===1?.64:v===2?.6:.62)), bh=H-alto;
 /* cerchio grande */
 const R=Math.round(H*[.44,.43,.47][v]);
 const cx=[W-R*.88,PW+(W-PW)*.56,W-R*.95][v], cy=[alto-R*.76,alto-R*.62,alto-R*.8][v];
 box($('#fa'),cx-R,cy-R,2*R,2*R);
 box($('#anello'),cx-R-24,cy-R-24,2*R+48,2*R+48);
 /* cuneo rosso che entra nel cerchio */
 const punta=[cx-R*[.3,.3,.45][v],alto*[.64,.55,.5][v]];
 const lati=v===0?[[PW,alto*.92],[PW,alto*.68]]:v===1?[[PW,alto*.5],[PW,alto*.86]]:[[PW,alto*.82],[PW,alto*.99]];
 poli($('#cuneo'),[lati[0],punta,lati[1]],W,H);
 /* triangolo con foto */
 const tri=[
  [[PW,0],[cx-R*.4,0],[PW+(cx-R-PW)*.5+24,alto*.66]],
  [[W,0],[W,alto],[cx+R*.45,alto*.38]],
  [[PW,0],[cx-R*.45,0],[PW,alto*.74]]][v];
 const xs=tri.map(p=>p[0]),ys=tri.map(p=>p[1]),x0=Math.min(...xs),y0=Math.min(...ys),tw=Math.max(...xs)-x0,th=Math.max(...ys)-y0;
 const fb=$('#fb');box(fb,x0,y0,tw,th);fb.style.clipPath=`polygon(${tri.map(p=>(p[0]-x0)+'px '+(p[1]-y0)+'px').join(',')})`;
 /* nero */
 poli($('#nero'),[
  [[W-(W-PW)*.2,0],[W,0],[W,alto]],
  [[PW,0],[cx,0],[PW,alto]],
  [[cx-R*.2,0],[W,0],[W,alto]]][v],W,H);
 /* fascia e parola */
 box($('#fascia'),0,alto,W,bh);
 box($('#filo'),0,alto-24,PW+(W-PW)*[.3,.55,.18][v],8);
 const righe=dividi(testo||'moodset');
 const margine=32, largo=W-2*margine, gap=16;
 ctx.font='700 100px Oswald';
 const cap=ctx.measureText('H').actualBoundingBoxAscent/100;
 const fm=ctx.measureText('H'),base=(100-(fm.fontBoundingBoxAscent+fm.fontBoundingBoxDescent))/200+fm.fontBoundingBoxAscent/100;
 const spazioCap=(bh-56-gap*(righe.length-1))/righe.length;
 const fs=Math.min(spazioCap/cap,...righe.map(r=>largo/(ctx.measureText(r.toUpperCase()).width/100)));
 const totale=righe.length*fs*cap+gap*(righe.length-1);
 const top=alto+(bh-totale)/2;
 ['#r1','#r2'].forEach((s,i)=>{const e=$(s);e.textContent=righe[i]||'';
  Object.assign(e.style,{left:margine+'px',top:(top+i*(fs*cap+gap)-(base-cap)*fs)+'px',fontSize:fs+'px'})});
 /* cerchio piccolo: la parola gli passa dietro, solo in testa alle lettere */
 const r=Math.round(H*.13);
 const larghezza=Math.max(...righe.map(t=>ctx.measureText(t.toUpperCase()).width/100*fs));
 const px=Math.min(W-r-24,Math.max(PW+r*.4,margine+larghezza*[.6,.36,.74][v]));
  box($('#fc'),px-r,top+Math.min(fs*cap*(righe.length>1?.1:.2),56)-2*r,2*r,2*r);
 box($('#disco'),px-r-r*.9,alto-20-r*.28,r*.56,r*.56);
 $('#vivo').textContent=testo;
}
campo.addEventListener('input',componi);
addEventListener('resize',componi);
document.querySelectorAll('.esempi button').forEach(b=>b.onclick=()=>{campo.value=b.textContent;componi();campo.focus()});
$('form').onsubmit=e=>{e.preventDefault();if(campo.value.trim())location.href='direzione.html';else campo.focus()};
$('#ferma').onclick=e=>{const b=e.currentTarget,on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);document.body.classList.toggle('fermo',on);b.title=on?'Riavvia animazioni':'Ferma animazioni';b.setAttribute('aria-label','Ferma animazioni')};
document.body.classList.add('fermo');
document.fonts.load('700 100px Oswald').then(()=>{componi();requestAnimationFrame(()=>requestAnimationFrame(()=>document.body.classList.remove('fermo')))});
})();
