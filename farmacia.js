/* FARMACIA para el sistema de recepción. Generado por hace_farm.py; no editar a mano. */
const p2=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate()),dma=f=>f.split('-').reverse().join('/'),E=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
async function leePDF(buf){
 const L=await import(new URL('pdf.min.mjs',import.meta.url));L.GlobalWorkerOptions.workerSrc=new URL('pdf.worker.min.mjs',import.meta.url).href;
 const doc=await L.getDocument({data:buf,isEvalSupported:false}).promise,R=[];
 {const p=await doc.getPage(1),z=(await p.getTextContent()).items.map(i=>i.str).join(' ');if(/Consulta de Lotes/i.test(z))return leeLotes(doc)}
let tot=null,fe='',tit=false;
 for(let n=1;n<=doc.numPages;n++){const p=await doc.getPage(n),h=p.view[3],W=(await p.getTextContent()).items.filter(i=>i.str.trim()).map(i=>({t:i.str.trim(),x:i.transform[4],y:h-i.transform[5]}));
  if(W.some(w=>/Reporte de Existencias/i.test(w.t)))tit=true;const cl=W.find(w=>w.t=='Clave'),to=W.find(w=>/^Total/.test(w.t));if(!cl||!to)throw Error('formato');
  W.forEach(w=>{const m=w.t.match(/(\d{1,2})\/(\d{1,2})\/(\d{4}) (\d+):(\d\d):\d\d ([AP])M/);if(m)fe=`${m[3]}-${p2(m[2])}-${p2(m[1])} ${p2(+m[4]%12+(m[6]=='P'?12:0))}:${m[5]}`});
  const tv=W.find(w=>Math.abs(w.y-to.y)<4&&w.x>to.x+40);if(tv)tot=+tv.t.replace(/,/g,'');
  const B=W.filter(w=>w.y>cl.y+4&&w.y<to.y-5),X=B.filter(w=>w.x>540&&/^-?[\d,]+\.\d+$/.test(w.t)).sort((a,b)=>a.y-b.y),D=B.filter(w=>w.x>=105&&w.x<330).sort((a,b)=>a.y-b.y||a.x-b.x),S=[];
  D.forEach(w=>{const u=S.at(-1);if(u&&Math.abs(u.y-w.y)<2.5)u.t+=' '+w.t;else S.push({y:w.y,t:w.t})});
  /* cada descripción va centrada con su renglón: se reparte buscando el mejor acomodo de toda la página */
  const Q=X.length,N=S.length,co=[...Array(Q+1)].map(()=>Array(N+1).fill(1e9)),de=[...Array(Q+1)].map(()=>Array(N+1).fill(0));co[0][0]=0;
  /* un producto puede quedar partido entre dos páginas: su final aparece solo arriba de la siguiente */
  if(n>1)for(let j=1;j<=4&&j<=N-Q&&S[j-1].y<X[0].y;j++)co[0][j]=4*j;
  for(let q=1;q<=Q;q++)for(let j=q;j<=N;j++)for(let k=1;k<=6&&k<=j;k++){const c=co[q-1][j-k];if(c>=1e9)continue;const e=c+Math.abs((S[j-k].y+S[j-1].y)/2-X[q-1].y)+(S[j-k].t[0]=='('?60:0);if(e<co[q][j]){co[q][j]=e;de[q][j]=k}}
  if(co[Q][N]>=1e9)throw Error('formato');const o=[];for(let q=Q,j=N;q;q--){const k=de[q][j];o.unshift(S.slice(j-k,j).map(s=>s.t).join(' '));j-=k;if(q==1&&j)R.at(-1).desc+=' '+S.slice(0,j).map(s=>s.t).join(' ')}
  X.forEach((e,q)=>{const en=(a,b)=>B.filter(w=>Math.abs(w.y-e.y)<3&&w.x>=a&&w.x<b).map(w=>w.t).join(' ');R.push({c:en(0,105),desc:o[q].replace(/\s+/g,' '),ex:+e.t.replace(/,/g,'')})})}
 if(!tit)throw Error('formato');const s=R.reduce((a,r)=>a+r.ex,0);if(tot==null||Math.abs(s-tot)>.01||R.some(r=>!r.c))throw Error('cuadre');return{f:fe,r:R}}
async function leeLotes(doc){const R=[];let fe='';
 for(let n=1;n<=doc.numPages;n++){const p=await doc.getPage(n),v=p.getViewport({scale:1}),W=(await p.getTextContent()).items.filter(i=>i.str.trim()).map(i=>{const [x,y]=v.convertToViewportPoint(i.transform[4],i.transform[5]);return{t:i.str.trim(),x,y}});
  if(n==1&&!W.some(w=>/Caducarse/i.test(w.t)))throw Error('lotes');
  W.forEach(w=>{const m=w.t.match(/(\d{1,2})\/(\d{1,2})\/(\d{4}) (\d+):(\d\d):\d\d ([AP])M/);if(m)fe=`${m[3]}-${p2(m[2])}-${p2(m[1])}`});
  const c=W.find(w=>w.t=='Clave');if(!c)throw Error('formato');
  W.filter(w=>w.y>c.y+4&&w.x>440&&w.x<520&&/^\d\d\/\d\d\/\d{4}$/.test(w.t)).forEach(d=>{const F=W.filter(w=>Math.abs(w.y-d.y)<3),k=F.find(w=>w.x>60&&w.x<165&&/^[\w.-]+$/.test(w.t)),e=F.filter(w=>w.x>600&&w.x<672&&/^[\d,]+\.\d\d/.test(w.t))[0];if(!k||!e)throw Error('lotes');
   R.push({c:k.t,f:d.t.split('/').reverse().join('-'),ex:+e.t.match(/^[\d,]+\.\d\d/)[0].replace(/,/g,'')})})}
 if(!R.length||!fe)throw Error('lotes');return{lotes:1,f:fe,r:R}}

const MESN=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
export function rango(h=iso(new Date())){const [a,m]=h.split('-').map(Number),f=new Date(a,m+5,0);return`del 1 de ${MESN[m-1]} de ${a} al ${f.getDate()} de ${MESN[f.getMonth()]} de ${f.getFullYear()}`}
export async function estado(cli){const o={};for(const t of['existencias','caducidades']){const {data,error}=await cli.from('cv_farmacia').select('n,fecha,cuando').eq('tipo',t).order('n',{ascending:false}).limit(1);if(error)throw error;o[t]=data[0]||null}
 const e=o.existencias,c=o.caducidades,d=e?Math.floor((Date.now()-new Date(e.fecha.replace(' ','T')))/864e5):null;
 return{e,c,d,faltaE:!e||d>1,faltaC:!c||c.fecha<iso(new Date()).slice(0,7)+'-01'}}
const MAL={cuadre:'no cuadró con el total del reporte. No se usó; sigue el anterior.',lotes:'no se pudieron leer los lotes. Debe ser "Consulta de Lotes, Próximos a Caducarse".',formato:'no es uno de los dos reportes de SICAR en PDF.',viejo:'es más viejo que el que ya está. No se usó.',subir:'sí se leyó, pero no se pudo guardar. Revise el internet.'};
export async function pinta(z,cli,listo){
 const fila=(t,x,falta,txt,como)=>`<div style="border:1.5px solid ${falta?'#E8A33D':'#9FD8C6'};background:${falta?'#FFF7E8':'#F0FAF6'};border-radius:10px;padding:12px 14px;margin-bottom:10px"><div style="font-size:14px;font-weight:800;color:#0A2A2A">${falta?'⚠️':'✅'} ${t}</div><div style="font-size:13px;margin-top:4px">${txt}</div><div style="font-size:12.5px;color:#52514e;margin-top:4px">${como}</div></div>`;
 let s;try{s=await estado(cli)}catch(e){z.innerHTML='<div style="padding:14px;font-size:13.5px;color:#A32D2D;font-weight:700">No se pudo revisar la farmacia. Revise el internet y abra la pestaña otra vez.</div>';return}
 z.innerHTML=`<div style="max-width:760px">${fila('Reporte de Existencias',s.e,s.faltaE,s.e?`Último: <b style="color:#185FA5;font-size:14.5px">${dma(s.e.fecha.slice(0,10))}, ${E(s.e.fecha.slice(11))}</b>${s.faltaE?`. <b>Tiene ${s.d} días.</b>`:''}`:'<b>Falta subirlo.</b>','Todos los días.')}${fila('Consulta de Lotes, Próximos a Caducarse',s.c,s.faltaC,s.c?`Último: <b style="color:#185FA5;font-size:14.5px">${dma(s.c.fecha)}</b>${s.faltaC?'. <b>Falta el de este mes.</b>':''}`:'<b>Falta subirlo.</b>',`Una vez al mes, los primeros días. Con 6 meses completos: <b>${rango()}</b>. El nuevo reemplaza al anterior.`)}
 <label id="fz" style="display:block;border:2px dashed #1A9E93;border-radius:10px;padding:22px;text-align:center;cursor:pointer;background:#fff;font-size:15px;font-weight:800;color:#0F6E56">📄 Subir los PDF de SICAR<div style="font-size:12.5px;font-weight:400;color:#52514e;margin-top:4px">Dé clic aquí o arrastre los archivos. Puede subir los dos juntos.</div><input type="file" multiple accept="application/pdf,.pdf" style="position:absolute;opacity:0;width:1px;height:1px"></label><div id="fm" role="status" style="margin-top:10px;font-size:13.5px;line-height:1.6"></div></div>`;
 const l=z.querySelector('#fz'),i=l.querySelector('input'),m=z.querySelector('#fm');let oc=false;
 const sube=async F=>{F=[...F];if(oc||!F.length)return;oc=true;m.textContent='Leyendo...';const o=[];
  for(const f of F){try{const x=await leePDF(await f.arrayBuffer()),t=x.lotes?'caducidades':'existencias';const a=(await estado(cli))[x.lotes?'c':'e'];if(a&&x.f<a.fecha)throw Error('viejo');
   const {error}=await cli.from('cv_farmacia').insert({tipo:t,fecha:x.f,datos:x});if(error)throw Error('subir');o.push(`<div style="color:#0F6E56;font-weight:700">✅ ${x.lotes?`Caducidades listas: ${x.r.length} lotes.`:'Existencias listas. Cuadraron con el total de SICAR.'}</div>`)}
   catch(e){o.push(`<div style="color:#A32D2D;font-weight:700">⚠️ ${E(f.name)}: ${MAL[e.message]||'no se pudo leer. Intente otra vez.'}</div>`)}}
  await pinta(z,cli,listo);const n=z.querySelector('#fm');if(n)n.innerHTML=o.join('');listo&&listo()};
 i.onchange=()=>sube(i.files);l.ondragover=e=>{e.preventDefault();l.style.background='#E1F5EE'};l.ondragleave=()=>l.style.background='#fff';l.ondrop=e=>{e.preventDefault();l.style.background='#fff';sube(e.dataTransfer.files)}}
