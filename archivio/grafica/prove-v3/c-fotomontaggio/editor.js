(()=>{
const $=s=>document.querySelector(s);
senzaMarchi();
const dati=DATI.nostalgia[1];
const scorta=[['57966134','Braccio del giradischi sul disco'],['158548221','Grammofono con tromba su cassa di legno'],['158548105','Giradischi a valigetta aperto'],['62315895','Giradischi con coperchio alzato']].map(([id,alt])=>({src:`../../../../public/foto/${id}.webp`,alt}));
let st={foto:dati.foto.map(f=>({src:f.src,alt:f.alt})),colori:['#4A2E21','#E1CCB0','#77462F','#75746E','#0A0806'],blocco:{},font:'Oswald'};
let sel='f0';const storia=[],futuro=[];
const copia=()=>JSON.parse(JSON.stringify(st));
function fai(fn){storia.push(copia());futuro.length=0;fn();disegna()}
const lum=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
const rapporto=(a,b)=>{const[x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return(x+.05)/(y+.05)};
const esito=t=>$('#esito').textContent=t;

function disegna(){
 const g=$('#griglia'),lk=k=>st.blocco[k]?`<span class="lucch">${icona('lucchetto')}</span>`:'';
 g.innerHTML=st.foto.map((f,i)=>`<button type="button" class="f" data-k="f${i}" aria-pressed="${sel==='f'+i}" aria-label="Foto ${i+1}: ${f.alt}${st.blocco['f'+i]?', bloccata':''}"><img src="${f.src}" alt="">${lk('f'+i)}</button>`).join('')+
  st.colori.map((c,i)=>`<button type="button" class="c" data-k="c${i}" aria-pressed="${sel==='c'+i}" aria-label="Colore ${c}${st.blocco['c'+i]?', bloccato':''}" style="background:${c}">${lk('c'+i)}</button>`).join('');
 $('#titolo').style.fontFamily=`"${st.font}"`;
 document.querySelector(`[name=font][value="${st.font}"]`).checked=true;
 $('#annulla').disabled=!storia.length;$('#ripeti').disabled=!futuro.length;
 $('#codici').innerHTML=st.colori.map(c=>`<li><button type="button" data-c="${c}" aria-label="Copia ${c}"><i style="background:${c}"></i>${c}${icona('copia')}</button></li>`).join('');
 pezzo();
}
function pezzo(){
 const i=+sel[1],foto=sel[0]==='f',b=st.blocco[sel],c=st.colori[i];
 const blocca=`<button type="button" id="blocca" aria-pressed="${!!b}">${icona(b?'lucchetto':'aperto')}${b?'Bloccato':'Blocca'}</button>`;
 const cambia=`<button type="button" id="cambia" ${b?'disabled':''}>${icona('cambia')}Cambia</button>`;
 $('#s0').innerHTML=foto?
  `<h2>Foto ${i+1} di 5</h2><img class="anteprima" src="${st.foto[i].src}" alt=""><p class="nota">${st.foto[i].alt}</p><div class="due">${cambia}${blocca}</div><button type="button" id="carica">${icona('carica')}Carica una foto</button>`:
  `<h2>Colore ${i+1} di 5</h2><div class="campione" style="background:${c}"></div><div><label for="hex">Codice</label><input type="text" id="hex" value="${c}" maxlength="7" spellcheck="false" ${b?'readonly':''}></div>
   <div class="contrasto">${[['#000000','Testo nero'],['#FFFFFF','Testo bianco']].map(([t,n])=>{const r=rapporto(c,t);return`<div><p style="background:${c};color:${t}">${n}</p><p><strong>${r.toFixed(1).replace('.',',')}:1</strong><br>${r>=4.5?'Leggibile':'Non basta'}</p></div>`}).join('')}</div><div class="due">${cambia}${blocca}</div>`;
}
$('#griglia').onclick=e=>{const b=e.target.closest('button');if(!b)return;sel=b.dataset.k;scheda(0);disegna();$(`[data-k=${sel}]`).focus()};
$('#s0').onclick=e=>{const b=e.target.closest('button');if(!b)return;const i=+sel[1];
 if(b.id==='carica'){$('#file').click();return}
 if(b.id==='blocca')fai(()=>st.blocco[sel]=!st.blocco[sel]);
 if(b.id==='cambia')fai(()=>{if(sel[0]==='f'){const usate=st.foto.map(f=>f.src),n=scorta.findIndex(f=>!usate.includes(f.src));const vecchia=st.foto[i];const [nuova]=scorta.splice(n,1);scorta.push(vecchia);st.foto[i]={src:nuova.src,alt:nuova.alt}}
  else{const tutti=dati.foto.flatMap(f=>f.colori).filter(c=>!st.colori.includes(c));st.colori[i]=tutti[(storia.length*7+i)%tutti.length]}});
 $('#'+b.id).focus()};
$('#s0').addEventListener('change',e=>{if(e.target.id!=='hex')return;const v=e.target.value.trim().toUpperCase().replace(/^#?/,'#');
 if(/^#[0-9A-F]{6}$/.test(v))fai(()=>st.colori[+sel[1]]=v);else esito('Scrivi 6 cifre, per esempio #4A2E21.')});
$('#file').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader;r.onload=()=>fai(()=>st.foto[+sel[1]]={src:r.result,alt:'La tua foto'});r.readAsDataURL(f);e.target.value=''};
function annulla(da,a){if(!da.length)return;a.push(copia());st=da.pop();disegna()}
$('#annulla').onclick=()=>annulla(storia,futuro);$('#ripeti').onclick=()=>annulla(futuro,storia);
$('#rimescola').onclick=()=>fai(()=>{for(const [lista,p] of [[st.foto,'f'],[st.colori,'c']]){const liberi=lista.map((_,i)=>i).filter(i=>!st.blocco[p+i]),v=liberi.map(i=>lista[i]);v.push(v.shift());liberi.forEach((i,k)=>lista[i]=v[k])}});
const tab=[...document.querySelectorAll('[role=tab]')];
function scheda(n){tab.forEach((t,i)=>{t.setAttribute('aria-selected',i===n);t.tabIndex=i===n?0:-1;$('#s'+i).hidden=i!==n});esito('')}
tab.forEach((t,i)=>{t.onclick=()=>scheda(i);t.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){const n=(i+d+3)%3;scheda(n);tab[n].focus()}}});
document.querySelectorAll('[name=font]').forEach(r=>r.onchange=()=>fai(()=>st.font=r.value));
$('#sfida').onclick=()=>$('#testo-sfida').textContent='Oggi: usa 2 foto senza oggetti e un solo colore chiaro.';
$('#png').onclick=()=>esito('In questa prova il PNG non viene generato.');
$('#codici').onclick=e=>{const b=e.target.closest('button');if(b)navigator.clipboard.writeText(b.dataset.c).then(()=>esito(b.dataset.c+' copiato'),()=>esito('Copia non riuscita. Seleziona '+b.dataset.c))};
document.querySelectorAll('.formati button,#salva').forEach(b=>b.onclick=()=>esito(b.textContent+': non attivo in questa prova.'));
$('#affina').onsubmit=e=>{e.preventDefault();esito($('#frase').value.trim()?'In questa prova la frase non cambia la moodboard.':'Scrivi una frase, per esempio "più caldo".')};
mettiIcone();disegna();
})();
