/* Pantallas, partida guardada y combate animado. Las reglas están en datos.js y los dibujos en arte.js. */
const $=i=>document.getElementById(i),KEY='isla-bestial-1',now=()=>Date.now();
const fmt=n=>{n=Math.floor(n);return n>=1e6?(n/1e6).toFixed(1).replace('.',',')+' M':n>=1e5?Math.floor(n/1e3)+' k':n.toLocaleString('es-ES',{useGrouping:'always'})};
const dur=ms=>{let s=Math.max(0,Math.ceil(ms/1000));const h=s/3600|0,m=s%3600/60|0;s%=60;return h?`${h} h ${m} min`:m?`${m} min ${s} s`:`${s} s`};
const price=(k,n)=>`<span class="price">${ic(k)}${fmt(n)}</span>`;

/* ---------- Partida ---------- */
const fresh=()=>({v:1,t:0,gold:600,food:40,gems:15,xp:0,lv:1,nid:4,
 mon:[{id:1,sp:0,l:1,h:0},{id:2,sp:1,l:1,h:1},{id:3,sp:2,l:1,h:2}],team:[1,2,3],
 plots:[{k:'h',el:'fuego',l:1,last:now(),g:60},{k:'h',el:'agua',l:1,last:now(),g:60},{k:'h',el:'planta',l:1,last:now(),g:60},{k:'g',l:1},...Array(20).fill(null)],
 nest:null,eggs:[],stars:{},tower:0,q:{},n:{},seen:{0:1,1:1,2:1},day:'',streak:0,snd:1,x2:0});
const valid=s=>s&&s.v===1&&Array.isArray(s.mon)&&Array.isArray(s.plots)&&s.plots.length>=12;
/* Las partidas antiguas tenían menos terrenos */
const adopt=s=>{const o={...fresh(),...s};while(o.plots.length<PLOTLV.length)o.plots.push(null);return o};
let S=fresh(),bootT=0,nube=null,saveTimer=0;
try{const s=JSON.parse(localStorage.getItem(KEY));if(valid(s))S=adopt(s)}catch{}
bootT=S.t;
function save(){S.t=now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}
 if(nube&&!saveTimer)saveTimer=setTimeout(pushCloud,6000)}
async function pushCloud(){saveTimer=0;try{await nube.set({t:S.t,j:JSON.stringify(S)})}catch{}}
/* Dentro de claude.ai la partida también se guarda en la cuenta, para seguir en otro dispositivo */
async function linkCloud(){
 if(!window.claude?.use)return;
 try{const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]);if(!db||!user)return;
  const id=await user.id();if(!id)return;const ref=db.doc(`data/users/${id}/partida`),snap=await ref.get();
  if(snap.metadata?.fromCache)return;
  if(snap.exists){const d=snap.data(),s=JSON.parse(d.j);if(d.t>bootT&&valid(s)){while(B)await new Promise(r=>setTimeout(r,1000));S=adopt(s);close();render()}}
  nube=ref;if(S.t)save();
 }catch{}
}
window.claude?.hot?.snapshot?.(()=>({t:S.t}));

/* ---------- Sonido ---------- */
let AC=null;
function snd(k){if(!S.snd)return;try{AC??=new(window.AudioContext||webkitAudioContext)();if(AC.state==='suspended')AC.resume();
 const T={tap:[[520,.05]],coin:[[880,.06],[1320,.1]],hit:[[160,.12,'sawtooth',60]],crit:[[240,.2,'sawtooth',50]],heal:[[520,.1],[660,.1],[880,.14]],up:[[523,.09],[659,.09],[784,.09],[1047,.2]],win:[[523,.12],[523,.1],[784,.14],[1047,.35]],lose:[[330,.2],[262,.2],[196,.4]],no:[[180,.12,'square']],zap:[[700,.14,'triangle',220]]}[k];
 let t=AC.currentTime;for(const[f,d,w,to]of T){const o=AC.createOscillator(),g=AC.createGain();o.type=w||'triangle';o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(.13,t);g.gain.exponentialRampToValueAtTime(.001,t+d+.05);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d+.06);t+=d*.8}}catch{}}

/* ---------- Utilidades de partida ---------- */
let toastT;const toast=m=>{$('toast').textContent=m;clearTimeout(toastT);toastT=setTimeout(()=>$('toast').textContent='',2400)};
const no=m=>{snd('no');toast(m);return false};
const NOM={gold:'oro',food:'comida',gems:'gemas'};
const pay=(k,n)=>{if(S[k]<n)return no(`Te falta ${k==='gems'?'n':''} ${fmt(n-S[k])} de ${NOM[k]}`.replace('falta n','faltan').replace('gemas','gemas').replace(' de gemas',' gemas'));S[k]-=n;return true};
const count=(k,n=1)=>S.n[k]=(S.n[k]||0)+n;
const mon=id=>S.mon.find(m=>m.id===id);
const inHab=i=>S.mon.filter(m=>m.h===i);
const fits=(sp,i)=>{const p=S.plots[i];return p?.k==='h'&&SP[sp].e.includes(p.el)&&inHab(i).length<HAB[p.l].cap};
const freeHab=sp=>S.plots.findIndex((_,i)=>fits(sp,i));
const habGold=i=>{const p=S.plots[i];return Math.min(HAB[p.l].max,(p.g||0)+inHab(i).reduce((s,m)=>s+income(m),0)*(now()-p.last)/60000)};
const settle=i=>{const p=S.plots[i];if(p?.k==='h'){p.g=habGold(i);p.last=now()}};
const habCost=()=>(n=>Math.round(150*1.55**Math.min(n,8)*1.18**Math.max(0,n-8)/10)*10)(Math.max(0,S.plots.filter(p=>p?.k==='h').length-3));
const giveXp=n=>{S.xp+=n;let up=0;while(S.xp>=xpFor(S.lv)){S.xp-=xpFor(S.lv);S.lv++;S.gems+=3;up=1}if(up){snd('up');toast(`¡Nivel de criador ${S.lv}! +3 gemas`)}};
const see=sp=>{S.seen[sp]=1};
const wins=()=>Object.keys(S.stars).length;
const qv=q=>q.k==='maxl'?Math.max(...S.mon.map(m=>m.l)):q.k==='lv4'?S.mon.filter(m=>m.l>=4).length:q.k==='seen'?Object.keys(S.seen).length:q.k==='node'?wins():q.k==='leg'?+S.mon.some(m=>SP[m.sp].r===3):S.n[q.k]||0;
const today=()=>{const d=new Date();return`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
const yest=()=>{const d=new Date();d.setDate(d.getDate()-1);return`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
const dayN=()=>S.day===yest()?S.streak%7:0,DAY=[[200,50,2],[300,80,2],[400,120,3],[600,200,3],[800,300,5],[1000,500,5],[2000,1000,15]];
const claimable=()=>QUESTS.filter((q,i)=>!S.q[i]&&qv(q)>=q.n).length+(S.day!==today());

/* ---------- Pantallas ---------- */
const DRIFT='<svg class="drift" viewBox="-6 -10 92 38" aria-hidden="true">'+cloud(0,0,1,.8)+'</svg>';
const LIFE=DRIFT+DRIFT+[0,-1.4,-2.8].map(d=>`<i class="puff" style="left:792px;top:70px;animation-delay:${d}s"></i>`).join('')+[[1300,500],[1330,540],[1164,660],[1300,720],[190,205],[470,212],[330,250],[1310,190],[1290,220],[790,655],[830,650],[226,680]].map(([x,y],i)=>`<i class="twk" style="left:${x}px;top:${y}px;animation-delay:${-i*.37}s"></i>`).join('');
const TOWER=`<svg viewBox="0 0 100 130" aria-hidden="true">${form('M22 124L28 50H72L78 124Z','#c9b8e8','#5d4790','<path d="M20 72H80M20 96H80" stroke="#3a2868" stroke-width="3" opacity=".5"/><path d="M42 124V106a8 9 0 0 1 16 0V124Z" fill="#2a1450"/><rect x="45" y="76" width="10" height="14" rx="5" fill="#ffd75a"/>')}${form('M20 52L22 34H32V42H44V34H56V42H68V34H78L80 52Z','#dccff5','#6d56a6','',4)}${form('M30 34L50 4L70 34Z','#ff7a5a','#b0243a','',4)}</svg>`;
let tab='isla',sub='mios',sheetFn=null;
/* Cuatro terrenos por isla, en el orden de ISLES; el nido y la incubadora están en la Pradera */
const POS=[[458,576],[152,684],[306,694],[458,682],[730,594],[888,594],[722,702],[894,702],[1234,594],[1384,594],[1228,702],[1392,702],...[[810,250],[330,235],[1310,250]].flatMap(([x,y])=>[[x-86,y-44],[x+86,y-44],[x-86,y+62],[x+86,y+62]])];
const pos=(x,y)=>`left:${x}px;top:${y}px`;
const lab=end=>`<span class="tag" data-end="${end}">${dur(end-now())}</span>`;
const TABS=[['isla','Isla'],['monstruos','Monstruos'],['batalla','Batalla'],['tienda','Tienda'],['misiones','Misiones']];

const hudN=n=>n>=1e4&&n<1e6?(Math.floor(n/100)/10).toLocaleString('es-ES')+' k':fmt(n);
function goalHtml(){const op=QUESTS.map((q,i)=>i).filter(i=>!S.q[i]),qi=op.find(i=>qv(QUESTS[i])>=QUESTS[i].n)??op[0],q=QUESTS[qi];if(!q)return'<h2></h2>';const ok=qv(q)>=q.n;
 return`<button id="goal" class="${ok?'ok':''}" data-a="${ok?'claim':'tab'}" data-v="${ok?qi:q.go}">${ic(ok?'star':'misiones')}<span>${ok?'¡Misión cumplida! Recoge el premio':q.t}</span><b class="num">${Math.min(q.n,qv(q))}/${q.n}</b></button>`}
function hud(){
 $('col').className=tab;
 $('top').innerHTML=(tab==='isla'?goalHtml():`<h2>${{monstruos:'Monstruos',batalla:'Aventura',tienda:'Tienda',misiones:'Misiones'}[tab]}</h2>`)+['gold','food','gems'].map(k=>`<div class="cu num" aria-label="${NOM[k]}">${ic(k==='gems'?'gem':k)}${hudN(S[k])}</div>`).join('')+`<button class="cog" data-a="ajustes" aria-label="Ajustes">${ic('ajustes')}</button>`;
 const c=claimable();
 $('nav').innerHTML=`<div class="lv num" style="--p:${S.xp/xpFor(S.lv)*100}%" aria-label="Nivel de criador ${S.lv}"><b>${S.lv}</b></div>`+TABS.map(([k,n])=>`<button data-a="tab" data-v="${k}" aria-current="${tab===k}">${ic(k)}${n}${k==='misiones'&&c?`<span class="dot">${c}</span>`:''}</button>`).join('');
 $('over').innerHTML=tab==='isla'||tab==='batalla'?`<div class="zz">${tab==='isla'&&S.plots.some((p,i)=>p?.k==='h'&&habGold(i)>=40||p?.end<=now())?'<button class="btn" data-a="all">Recoger todo</button>':''}<button class="cog num" data-a="zoom" data-v="0.77" aria-label="Alejar">−</button><button class="cog num" data-a="zoom" data-v="1.3" aria-label="Acercar">+</button></div>`:'';
}
function plotHtml(p,i){
 const[x,y]=POS[i],st=pos(x,y);
 if(!p)return S.lv>=PLOTLV[i]?`<button class="plot" style="${st}" data-a="plot" data-v="${i}" aria-label="Construir aquí"><span class="hole">+</span></button>`:`<button class="plot" style="${st}" data-a="locked" data-v="${PLOTLV[i]}"><span class="hole no">${ic('lock')}Nivel ${PLOTLV[i]}</span></button>`;
 if(p.k==='g'){const rdy=p.end&&p.end<=now();return`<button class="plot" style="${st}" data-a="plot" data-v="${i}" aria-label="Granja">${building('granja',rdy,!!p.end)}${p.end?(rdy?'':lab(p.end)):'<span class="tag">Granja</span>'}</button>${rdy?`<button class="coin" style="${pos(x+42,y-48)}" data-a="crop" data-v="${i}" aria-label="Recoger comida">${ic('food')}</button>`:''}`}
 const ms=inHab(i),g=habGold(i),max=HAB[p.l].max;
 return`<button class="plot" style="${st}" data-a="plot" data-v="${i}" aria-label="Hábitat de ${EL[p.el].n}">${building(p.el,p.l)}${ms.slice(0,3).map((m,k)=>monster(m.sp,stage(m.l)).replace('class="mon "',`class="mon" style="left:${ms.length===1?19:ms.length===2?-4+k*42:[-10,20,48][k]}%;bottom:${k===1&&ms.length>2?-8:2}%"`)).join('')}</button>${g>=Math.min(40,max)?`<button class="coin ${g>=max?'full':''}" style="${pos(x+42,y-48)}" data-a="gold" data-v="${i}" aria-label="Recoger oro">${ic('gold')}</button>`:''}`;
}
const V={
 isla(){
  const n=S.nest,rn=n&&n.end<=now(),e=[...S.eggs].sort((a,b)=>a.end-b.end)[0],re=e&&e.end<=now();
  return`<div id="isle">${SCENE()}${LIFE}${ISLES.map(([n,x,y])=>`<span class="isn num" style="${pos(x,y+150)}">${n}</span>`).join('')}<button class="plot" style="${pos(164,572)}" data-a="nest" aria-label="Nido de cría">${building('nido')}${n?(rn?'<span class="tag">¡Huevo listo!</span>':lab(n.end)):'<span class="tag">Nido</span>'}</button>
<button class="plot" style="${pos(310,564)}" data-a="eggs" aria-label="Incubadora">${building('incubadora')}${e?egg(e.sp):''}${e?(re?'<span class="tag">¡A punto de nacer!</span>':lab(e.end)):'<span class="tag">Incubadora</span>'}</button>
${S.plots.map(plotHtml).join('')}</div>`},
 monstruos(){
  const mine=[...S.mon].sort((a,b)=>b.l-a.l||a.sp-b.sp);
  return`<div class="pg" id="list"><div class="seg"><button data-a="sub" data-v="mios" aria-pressed="${sub==='mios'}">Míos (${S.mon.length})</button><button data-a="sub" data-v="libro" aria-pressed="${sub==='libro'}">Libro (${Object.keys(S.seen).length} de ${SP.length})</button></div><div class="grid">${sub==='mios'?mine.map(m=>mcard(m,'mon')).join(''):SP.map(s=>S.seen[s.id]?`<button class="card r${s.r}" data-a="sp" data-v="${s.id}">${monster(s.id,3)}${s.e.map(e=>elb(e)).join('')}<b>${s.n}</b><small>${RAR[s.r].n}</small></button>`:`<button class="card un r${s.r}" data-a="sp" data-v="${s.id}">${monster(s.id,3)}${s.e.map(e=>elb(e)).join('')}<b>???</b><small>${RAR[s.r].n}</small></button>`).join('')}</div></div>`},
 batalla(){
  const cur=wins(),X=[70,165,262,360,455,548,640,730],Y=[250,180,262,190,268,184,256,176],L=X.map((x,k)=>x+','+Y[k]).join(' ');
  return`<div id="map"><section class="tower">${TOWER}<h2>Torre infinita</h2><p>${cur>=8?`Piso ${S.tower+1}. Cada piso es más duro.`:'Se abre al vencer al jefe de Playa Coral.'}</p><button class="btn" data-a="pre" data-v="t" ${cur>=8?'':'disabled'}>Subir</button></section>`+WORLD.map((W,w)=>`<section class="world ${cur>=w*NODES?'':'no'}">${arena(w)}<svg class="path" viewBox="0 0 800 333" preserveAspectRatio="none"><polyline points="${L}" fill="none" stroke="#5a3408" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/><polyline points="${L}" fill="none" stroke="#ffe9a0" stroke-width="8" stroke-dasharray="2 14" stroke-linecap="round"/></svg><h2>${W.n}</h2>${X.map((x,k)=>{const i=w*NODES+k,s=S.stars[i],o=i<=cur,boss=k===NODES-1;return`<button class="node ${boss?'boss':''} ${o?'':'no'} ${i===cur?'now':''}" id="${i===cur?'cur':''}" style="left:${x}px;top:${Y[k]}px" data-a="pre" data-v="${i}" aria-label="Combate ${i+1}">${boss?monster(W.boss,3):o?i+1:ic('lock')}${s?`<span class="ss">${[1,2,3].map(z=>ic(z<=s?'star':'star0')).join('')}</span>`:''}</button>`}).join('')}</section>`).join('')+'</div>'},
 tienda(){
  return`<div class="pg"><h2>Huevos</h2><p>Van a la incubadora (${S.eggs.length} de 4 huecos).</p><div class="grid">${ELS.map((e,i)=>`<button class="card" data-a="buy" data-v="${i}">${egg(i)}${elb(e)}<b>${S.seen[i]?SP[i].n:'Huevo de '+EL[e].n}</b><small>${price('gold',EGGP[i])}</small></button>`).join('')}<button class="card" data-a="buyx" data-v="2">${egg(33)}<b>Huevo épico</b><small>${price('gem',40)}</small></button><button class="card" data-a="buyx" data-v="3">${egg(36)}<b>Huevo legendario</b><small>${price('gem',150)}</small></button></div>
<h2 style="margin-top:20px">Cambio</h2><p>Las gemas se ganan jugando: aquí no se paga con dinero real.</p><div class="duo">${[['gold',5,800],['food',5,500],['gold',20,5000],['food',20,3000]].map(([k,g,n])=>`<div class="li"><div><h3>${price(k,n)}</h3><p>${k==='gold'?'Oro':'Comida'}</p></div><button class="btn b" data-a="swap" data-v="${k},${g},${n}">${price('gem',g)}</button></div>`).join('')}</div></div>`},
 misiones(){
  const d=DAY[dayN()],got=S.day===today();
  const L=QUESTS.map((q,i)=>({q,i,ok:qv(q)>=q.n})).filter(x=>!S.q[x.i]).sort((a,b)=>b.ok-a.ok).slice(0,6);
  return`<div class="pg"><h2>Regalo diario</h2><p>Día ${got?((S.streak-1)%7)+1:dayN()+1} de 7. Vuelve cada día para no romper la racha.</p><div class="li"><div><h3>${got?'Vuelve mañana':`${price('gold',d[0])} ${price('food',d[1])} ${price('gem',d[2])}`}</h3></div><button class="btn" data-a="daily" ${got?'disabled':''}>${got?'Recogido':'Recoger'}</button></div>
<h2 style="margin:16px 0 10px">Misiones</h2><div class="duo">${L.map(({q,i,ok})=>`<div class="li"><div><h3>${q.t}</h3><p class="row" style="margin:4px 0">${q.g?price('gold',q.g):''}${q.f?price('food',q.f):''}${q.x?price('gem',q.x):''}</p><div class="bar"><i style="width:${Math.min(100,qv(q)/q.n*100)}%"></i></div></div><button class="btn ${ok?'':'w'}" data-a="${ok?'claim':'tab'}" data-v="${ok?i:q.go}">${ok?'Recoger':'Ir'}</button></div>`).join('')||'<p style="color:#fff">Has cumplido todas las misiones. ¡Leyenda de la isla!</p>'}</div></div>`}
};
const mcard=(m,a,c='')=>`<button class="card r${SP[m.sp].r} ${c}" data-a="${a}" data-v="${m.id}">${monster(m.sp,stage(m.l))}${SP[m.sp].e.map(e=>elb(e)).join('')}<span class="lvl num">${m.l}</span><b>${SP[m.sp].n}</b></button>`;
const isMap=()=>tab==='isla'||tab==='batalla';
function render(){hud();const m=$('main'),y=m.scrollTop;m.classList.toggle('h',isMap());m.innerHTML=V[tab]();if(isMap()){m.scrollTop=m.scrollLeft=0;look()}else m.scrollTop=y;if(sheetFn)drawSheet()}
/* Cámara de los mapas: x, y en unidades del mapa y zoom z */
const CAM={isla:{x:330,y:640,z:.86},batalla:{x:0,y:188,z:1}};
function look(){const m=$('main'),e=m.firstElementChild,c=CAM[tab],w=m.clientWidth,h=m.clientHeight,W=e.offsetWidth,H=e.offsetHeight,isle=tab==='isla';
 c.z=Math.min(2.4,Math.max(isle?Math.max(w/W,h/H):.5,c.z));
 const cl=(v,s,S)=>s/c.z>=S?S/2:Math.min(S-s/c.z/2,Math.max(s/c.z/2,v));c.x=cl(c.x,w,W);c.y=cl(c.y,h,H);
 e.style.transform=`translate(${w/2-c.x*c.z}px,${h/2-c.y*c.z}px) scale(${c.z})`}
/* Zoom manteniendo fijo el punto (px, py) de la ventana */
function zoomAt(k,px,py){const m=$('main'),c=CAM[tab],w=m.clientWidth/2,h=m.clientHeight/2,mx=c.x+(px-w)/c.z,my=c.y+(py-h)/c.z;c.z=Math.min(2.4,Math.max(tab==='isla'?Math.max(m.clientWidth/MAPW,m.clientHeight/MAPH):.5,c.z*k));c.x=mx-(px-w)/c.z;c.y=my-(py-h)/c.z;look()}
const toCur=()=>{const c=$('cur');if(c){CAM.batalla.x=c.offsetParent.offsetLeft+c.offsetLeft;look()}};
const go=t=>{tab=t;close();render();if(!isMap())$('main').scrollTop=0;if(t==='batalla')toCur()};

/* ---------- Hojas ---------- */
const head=(t,s='')=>`<div class="hd"><div><h2>${t}</h2>${s?`<p>${s}</p>`:''}</div><button class="x" data-a="close" aria-label="Cerrar">✕</button></div>`;
function drawSheet(){const h=sheetFn();if(!h)return close();const s=$('sheet'),y=s.scrollTop;s.innerHTML=h;s.scrollTop=y}
function open(f){sheetFn=f;$('shade').hidden=false;$('sheet').scrollTop=0;drawSheet();$('sheet').querySelector('.x')?.focus({preventScroll:true})}
function close(){sheetFn=null;$('shade').hidden=true}
const speed=(a,end)=>`<button class="btn b" data-a="${a}">Terminar ya ${price('gem',gemsFor(end-now()))}</button>`;

const shHab=i=>()=>{const p=S.plots[i],H=HAB[p.l],ms=inHab(i),N=HAB[p.l+1];return head(`Hábitat de ${EL[p.el].n}`,`Nivel ${p.l}. ${ms.length} de ${H.cap} monstruos.`)+
 `<div class="row num"><span>${price('gold',habGold(i))} de ${fmt(H.max)}</span><span>+${fmt(ms.reduce((s,m)=>s+income(m),0))} por minuto</span></div><div class="grid">${ms.map(m=>mcard(m,'mon')).join('')||'<p>Está vacío. Haz nacer o traslada aquí un monstruo.</p>'}</div>
<div class="row">${N?`<button class="btn" data-a="uphab" data-v="${i}">Mejorar a ${N.cap} plazas ${price('gold',N.up)}</button>`:''}${ms.length?'':`<button class="btn r" data-a="raze" data-v="${i}">Quitar hábitat</button>`}</div>`};
const shFarm=i=>()=>{const p=S.plots[i],F=FARM[p.l],N=FARM[p.l+1],rdy=p.end&&p.end<=now();return head('Granja',`Nivel ${p.l}. Cosecha ×${String(F.m).replace('.',',')}.`)+
 (p.end?`<div class="li"><div><h3>${CROPS[p.c].n}</h3><p>${rdy?'Lista para recoger':`Quedan <span data-end="${p.end}">${dur(p.end-now())}</span>`}</p></div>${rdy?`<button class="btn" data-a="crop" data-v="${i}">Recoger ${price('food',CROPS[p.c].f*F.m)}</button>`:speed(`fastcrop" data-v="${i}`,p.end)}</div>`
 :CROPS.map((c,k)=>`<div class="li"><div><h3>${c.n}</h3><p>${price('food',c.f*F.m)} en ${c.s<60?c.s+' s':c.s<3600?c.s/60+' min':c.s/3600+' h'}</p></div><button class="btn" data-a="plant" data-v="${i},${k}">${price('gold',c.g)}</button></div>`).join(''))+(N?`<div class="row"><button class="btn w" data-a="upfarm" data-v="${i}">Mejorar a ×${String(N.m).replace('.',',')} ${price('gold',N.up)}</button></div>`:'')};
const shBuild=i=>()=>{const c=habCost(),fc=400*S.plots.filter(p=>p?.k==='g').length;return head('Construir','Cada monstruo vive en un hábitat de alguno de sus elementos.')+`<div class="grid">${ELS.map(e=>`<button class="card" data-a="build" data-v="${i},${e}">${building(e)}<b>${EL[e].n}</b><small>${price('gold',c)}</small></button>`).join('')}<button class="card" data-a="build" data-v="${i},granja">${building('granja',1,1)}<b>Granja</b><small>${price('gold',fc)}</small></button></div>`};
let pair=[];
const shNest=()=>{const n=S.nest;if(n){const A=mon(n.a),r=n.end<=now();return head('Nido de cría')+`<div class="hero" style="background:#ffc2cf;grid-template-columns:1fr 1fr">${[n.sa,n.sb].map(s=>monster(s,2).replace('class="mon "','class="mon" style="width:100%"')).join('')}</div>${r?`<div class="row"><button class="btn" data-a="lay">Llevar el huevo a la incubadora</button></div>`:`<div class="li"><div><h3>Preparando un huevo</h3><p>Quedan <span data-end="${n.end}">${dur(n.end-now())}</span></p></div>${speed('fastnest',n.end)}</div>`}`}
 const ok=S.mon.filter(m=>m.l>=4).sort((a,b)=>b.l-a.l);pair=pair.filter(mon);const[a,b]=pair.map(mon);
 return head('Nido de cría','Elige dos monstruos de nivel 4 o más.')+(a&&b?`<div><h3>Pueden nacer</h3><div class="row" style="gap:6px;margin-top:6px">${offspring(a.sp,b.sp).map(([s,p])=>`<span class="card r${SP[s].r} ${S.seen[s]?'':'un'}" style="width:74px;padding:2px">${monster(s,1)}<small>${Math.round(p*100)||1} %</small></span>`).join('')}</div></div><div class="row"><button class="btn" data-a="breed">Criar</button></div>`:'')+
 (ok.length>=2?`<div class="grid">${ok.map(m=>mcard(m,'pair',pair.includes(m.id)?'sel':'')).join('')}</div>`:`<div class="li"><div><h3>Aún no hay pareja</h3><p>Tienes ${ok.length} de los 2 monstruos de nivel 4 que hacen falta. Dales comida para subirlos.</p></div><button class="btn" data-a="tab" data-v="monstruos">Ir</button></div>`)};
const shSet=()=>head('Ajustes')+`<div class="row"><button class="btn" data-a="full">${document.fullscreenElement?'Salir de pantalla completa':'Pantalla completa'}</button><button class="btn w" data-a="snd">${ic(S.snd?'snd':'mute')} Sonido: ${S.snd?'sí':'no'}</button></div><p>La pantalla completa esconde la barra del navegador. En los mapas, pellizca con dos dedos para acercar o alejar.</p><div class="row"><button class="btn r" data-a="reset">Empezar de cero</button></div>`;
const shEggs=()=>head('Incubadora',`${S.eggs.length} de 4 huecos ocupados.`)+(S.eggs.map((e,k)=>{const r=e.end<=now(),h=freeHab(e.sp),els=SP[e.sp].e;return`<div class="li">${egg(e.sp)}<div><h3>Huevo ${RAR[SP[e.sp].r].n.toLowerCase()}</h3><p>${r?(h<0?`Necesita sitio en un hábitat de ${els.map(x=>EL[x].n).join(' o ')}`:'¡Se mueve!'):`Quedan <span data-end="${e.end}">${dur(e.end-now())}</span>`}</p><div class="row" style="margin-top:6px">${r?`${h<0?'':`<button class="btn" data-a="hatch" data-v="${k}">Abrir</button>`}<button class="btn w" data-a="sellegg" data-v="${k}">Vender ${price('gold',[60,200,500,2000][SP[e.sp].r])}</button>`:speed(`fastegg" data-v="${k}`,e.end)}</div></div></div>`}).join('')||`<div class="li"><div><h3>No hay huevos</h3><p>Compra uno en la tienda o cría una pareja en el nido.</p></div><button class="btn" data-a="tab" data-v="tienda">Tienda</button></div>`);
const mvrow=m=>`<div class="mv">${elb(m.e)}<div><b>${m.n}</b>${m.t}</div><span class="num">${m.c?m.c+' en.':'Gratis'}</span></div>`;
const hero=(sp,st)=>{const s=SP[sp];return`<div class="hero" style="background:linear-gradient(${EL[s.e[0]].l},${EL[s.e[1]||s.e[0]].c})">${monster(sp,st)}<div class="els">${s.e.map(e=>elb(e,1)).join('')}</div><span class="rr num" style="background:${RAR[s.r].c}">${RAR[s.r].n}</span></div>`};
const bars=s=>`<div class="st">${[['Vida',s.hp,s.hp/22],['Ataque',s.at,s.at/3.6],['Velocidad',s.sp,s.sp/1.7]].map(a=>`<span>${a[0]}</span><div class="bar"><i style="width:${Math.min(100,a[2])}%"></i></div><b class="num">${fmt(a[1])}</b>`).join('')}</div>`;
let moving=0;
const shMon=id=>()=>{const m=mon(id);if(!m)return'';const s=SP[m.sp],c=foodFor(m.l),nx=m.l<7?7:m.l<15?15:0;
 if(moving===id){const L=S.plots.map((p,i)=>i).filter(i=>i!==m.h&&fits(m.sp,i));return head('Trasladar a '+s.n)+(L.map(i=>`<div class="li">${building(S.plots[i].el,S.plots[i].l)}<div><h3>${EL[S.plots[i].el].n}</h3><p>${inHab(i).length} de ${HAB[S.plots[i].l].cap} plazas</p></div><button class="btn" data-a="moveto" data-v="${id},${i}">Mover</button></div>`).join('')||'<p>No hay otro hábitat compatible con sitio libre.</p>')}
 return head(s.n,`Nivel ${m.l}. ${ROL[s.rol].n}. ${nx?`Evoluciona al nivel ${nx}.`:'Forma final.'}`)+`<div class="two"><div>${hero(m.sp,stage(m.l))}<p>${s.txt}</p></div><div>`+(m.l<MAXL?`<div class="row"><button class="btn" data-a="feed" data-v="${id}" ${S.food<c?'disabled':''}>Subir nivel ${price('food',c)}</button><button class="btn w" data-a="feedmax" data-v="${id}" ${S.food<c?'disabled':''}>Al máximo</button></div>${S.food<c?`<p>Te falta comida: tienes ${fmt(S.food)}. Cultiva en la granja o gana combates.</p>`:''}`:'<h3>Nivel máximo</h3>')+bars(stats(m.sp,m.l))+`<div>${moves(m.sp).map(mvrow).join('')}</div><div class="row"><button class="btn w" data-a="move" data-v="${id}">Trasladar</button><button class="btn r" data-a="sell" data-v="${id}">${selling===id?'¿Seguro? Vender':'Vender'} ${price('gold',sellP(m))}</button></div></div></div>`};
let selling=0;const sellP=m=>Math.round([50,150,400,1500][SP[m.sp].r]*(1+m.l*.3));
const shSp=i=>()=>{const s=SP[i],k=S.seen[i];return head(k?s.n:'Especie sin descubrir',`${s.e.map(e=>EL[e].n).join(' y ')}. ${RAR[s.r].n}.`)+(k?`<div class="hero" style="background:${EL[s.e[0]].l};grid-template-columns:repeat(3,1fr);align-items:end">${[1,2,3].map(z=>monster(i,z).replace('class="mon "','class="mon" style="width:100%"')).join('')}</div><p>${s.txt} Evoluciona a los niveles 7 y 15.</p>${bars(stats(i,20))}<p>Valores al nivel 20.</p><div class="duo" style="gap:0 10px">${moves(i).map(mvrow).join('')}</div>`:`<p>${s.r===3?'Se consigue al cruzar dos híbridos que sumen cuatro elementos distintos, incluidos los suyos, o en el huevo legendario.':s.e.length>1?`Cruza un monstruo de ${EL[s.e[0]].n} con uno de ${EL[s.e[1]].n}.`:'Compra su huevo en la tienda.'}</p>`)};
const teamOk=()=>{S.team=S.team.filter(mon);if(!S.team.length)S.team=[...S.mon].sort((a,b)=>b.l-a.l).slice(0,3).map(m=>m.id);return S.team};
const shPre=(i,tw)=>()=>{const f=foes(i,tw),z=prize(i,tw||!S.stars[i],tw),t=teamOk();return head(tw?`Torre, piso ${i}`:`${WORLD[i/NODES|0].n}, combate ${i%NODES+1}`)+
 `<div class="two eq"><div><h3>Rivales</h3><div class="grid" style="grid-template-columns:repeat(3,1fr)">${f.map(x=>`<div class="card r${SP[x.sp].r}">${monster(x.sp,stage(x.l))}${SP[x.sp].e.map(e=>elb(e)).join('')}<span class="lvl num">${x.l}</span><b>${SP[x.sp].n}</b>${x.boss?'<small>Jefe</small>':''}</div>`).join('')}</div>
<div class="row num" style="font-size:18px">Premio: ${price('gold',z.gold)}${price('food',z.food)}${z.gems?price('gem',z.gems):''}${!tw&&i%NODES===7&&!S.stars[i]?' y un huevo':''}</div>
<div class="row"><button class="btn y" data-a="fight" data-v="${i},${tw?1:0}">${ic('batalla')} Luchar</button></div></div><div><h3>Tu equipo (${t.length} de 3)</h3><div class="grid">${[...S.mon].sort((a,b)=>b.l-a.l).map(m=>mcard(m,'team',t.includes(m.id)?'sel':'')).join('')}</div></div></div>
<details><summary class="num" style="min-height:44px;padding-top:10px">Qué elemento gana a cuál</summary>${ELS.map(e=>`<div class="row" style="margin-top:6px">${elb(e,1)} gana a ${EL[e].gana.map(x=>elb(x,1)).join('')}</div>`).join('')}</details>`};

/* ---------- Momentos a pantalla completa ---------- */
let bigNext=null;
function big(img,html,btn='Seguir',cls=''){return new Promise(r=>{$('big').className=cls;$('big').innerHTML=`<div>${img}</div><div class="tx">${html}<button class="btn" data-a="big">${btn}</button></div>`;$('big').hidden=false;$('big').querySelector('button').focus({preventScroll:true});bigNext=()=>{$('big').hidden=true;r()}})}
const addEgg=(sp,force)=>{if(!force&&S.eggs.length>=4)return no('La incubadora está llena');S.eggs.push({sp,end:now()+hatchS(sp)*1000});return true};
function levelUp(m){m.l++;giveXp(m.l)}

/* ---------- Acciones ---------- */
const A={
 tab:v=>go(v),sub:v=>{sub=v;render();$('main').scrollTop=0},close:()=>{moving=selling=0;close()},big:()=>bigNext?.(),
 snd:()=>{S.snd^=1;snd('tap')},full:()=>full(),zoom:v=>{const m=$('main');zoomAt(+v,m.clientWidth/2,m.clientHeight/2)},ajustes:()=>open(shSet),locked:v=>no(`Este terreno se abre en el nivel de criador ${v}`),
 plot:v=>{const p=S.plots[v];open(!p?shBuild(+v):p.k==='g'?shFarm(+v):shHab(+v))},nest:()=>{pair=[];open(shNest)},eggs:()=>open(shEggs),
 gold:(v,q)=>{settle(v);const p=S.plots[v],g=Math.floor(p.g);S.gold+=g;p.g=0;if(!q){snd('coin');toast(`+${fmt(g)} de oro`)}return g},
 crop:(v,q)=>{const p=S.plots[v];if(!(p.end<=now()))return 0;const f=Math.round(CROPS[p.c].f*FARM[p.l].m);S.food+=f;p.end=0;count('crop');giveXp(3+p.c*6);if(!q){snd('coin');toast(`+${fmt(f)} de comida`)}return f},
 all:()=>{let g=0,f=0;S.plots.forEach((p,i)=>{if(p?.k==='h')g+=A.gold(i,1);else if(p?.end)f+=A.crop(i,1)});snd('coin');toast(`+${fmt(g)} de oro${f?` y +${fmt(f)} de comida`:''}`)},
 plant:v=>{const[i,k]=v.split(',').map(Number);if(S.plots[i].end||!pay('gold',CROPS[k].g))return;S.plots[i].c=k;S.plots[i].end=now()+CROPS[k].s*1000;close()},
 fastcrop:v=>{const p=S.plots[v];if(p.end>now()&&pay('gems',gemsFor(p.end-now())))p.end=now()},
 upfarm:v=>{const p=S.plots[v];if(pay('gold',FARM[p.l+1].up)){p.l++;snd('up');giveXp(20)}},
 uphab:v=>{const p=S.plots[v];if(pay('gold',HAB[p.l+1].up)){settle(v);p.l++;snd('up');giveXp(20)}},
 raze:v=>{if(inHab(+v).length)return;S.gold+=75+Math.floor(habGold(v));S.plots[v]=null;close()},
 build:v=>{const[i,e]=v.split(','),g=e==='granja';if(S.plots[i]||!pay('gold',g?400*S.plots.filter(p=>p?.k==='g').length:habCost()))return;S.plots[i]=g?{k:'g',l:1}:{k:'h',el:e,l:1,last:now(),g:0};count('build');snd('up');giveXp(20);close()},
 pair:v=>{v=+v;pair=pair.includes(v)?pair.filter(x=>x!==v):[...pair,v].slice(-2)},
 breed:()=>{const[a,b]=pair.map(mon);if(!a||!b||S.nest)return;const sp=pick(offspring(a.sp,b.sp));S.nest={a:a.id,b:b.id,sa:a.sp,sb:b.sp,sp,end:now()+breedS(sp)*1000};count('breed');snd('heal')},
 fastnest:()=>{const n=S.nest;if(n?.end>now()&&pay('gems',gemsFor(n.end-now())))n.end=now()},
 lay:()=>{if(S.nest&&addEgg(S.nest.sp)){S.nest=null;snd('up');open(shEggs)}},
 fastegg:v=>{const e=S.eggs[v];if(e?.end>now()&&pay('gems',gemsFor(e.end-now())))e.end=now()},
 sellegg:v=>{const e=S.eggs.splice(v,1)[0];S.gold+=[60,200,500,2000][SP[e.sp].r];snd('coin')},
 hatch:v=>{const e=S.eggs[v],h=e&&freeHab(e.sp);if(!e||h<0)return;S.eggs.splice(v,1);settle(h);const m={id:S.nid++,sp:e.sp,l:1,h},nw=!S.seen[e.sp],s=SP[e.sp];S.mon.push(m);if(S.team.length<3)S.team.push(m.id);see(e.sp);count('hatch');giveXp(15+s.r*15);close();snd('win');big(monster(e.sp,1),`<h2>${nw?'¡Especie nueva!':'¡Ha nacido!'}</h2><h2>${s.n}</h2><div class="row">${s.e.map(x=>elb(x,1)).join('')}</div><p>${s.txt}</p>`,'¡Hola!')},
 mon:v=>{moving=selling=0;open(shMon(+v))},sp:v=>open(shSp(+v)),
 feed:(v,q)=>{const m=mon(+v),c=foodFor(m.l);if(m.l>=MAXL||S.food<c)return;settle(m.h);S.food-=c;const a=stage(m.l);levelUp(m);if(!q)snd('up');if(stage(m.l)>a)A.evo(m)},
 feedmax:v=>{const m=mon(+v),a=stage(m.l);if(S.food>=foodFor(m.l))snd('up');while(m.l<MAXL&&S.food>=foodFor(m.l)&&stage(m.l)===a)A.feed(v,1)},
 evo:m=>big(monster(m.sp,stage(m.l)),`<h2>¡Evolución!</h2><h2>${SP[m.sp].n}</h2><p>${stage(m.l)===3?'Ha alcanzado su forma final.':'Ya no es una cría.'} Ahora es más fuerte.</p>`,'¡Genial!'),
 move:v=>{moving=+v},moveto:v=>{const[m,i]=v.split(',').map(Number),x=mon(m);if(!fits(x.sp,i))return;settle(x.h);settle(i);x.h=i;moving=0;snd('tap')},
 sell:v=>{v=+v;if(S.mon.length<=3)return no('Necesitas al menos 3 monstruos');if(selling!==v){selling=v;return}const m=mon(v);settle(m.h);S.gold+=sellP(m);S.mon=S.mon.filter(x=>x!==m);selling=0;teamOk();snd('coin');close()},
 buy:v=>{v=+v;if(S.eggs.length>=4)return no('La incubadora está llena');if(pay('gold',EGGP[v])){addEgg(v);snd('coin');toast('Huevo en la incubadora de la isla')}},
 buyx:v=>{if(S.eggs.length>=4)return no('La incubadora está llena');if(pay('gems',v==='3'?150:40)){const L=SP.filter(s=>s.r===+v);addEgg(L[Math.random()*L.length|0].id);snd('up');toast('Huevo en la incubadora de la isla')}},
 swap:v=>{const[k,g,n]=v.split(',');if(pay('gems',+g)){S[k]+=+n;snd('coin')}},
 daily:()=>{if(S.day===today())return;const k=dayN(),d=DAY[k];S.streak=k+1;S.day=today();S.gold+=d[0];S.food+=d[1];S.gems+=d[2];snd('win')},
 claim:v=>{const q=QUESTS[v];if(S.q[v]||qv(q)<q.n)return;S.q[v]=1;S.gold+=q.g||0;S.food+=q.f||0;S.gems+=q.x||0;giveXp(20);snd('win');toast('Premio recogido')},
 reset:()=>open(()=>head('¿Empezar de cero?')+'<p>Perderás todos tus monstruos, edificios y progreso. No se puede deshacer.</p><div class="row"><button class="btn w" data-a="close">Seguir jugando</button><button class="btn r" data-a="wipe">Borrar partida</button></div>'),
 wipe:()=>{S=fresh();go('isla')},
 pre:v=>{if(v==='t'){if(wins()>=8)open(shPre(S.tower+1,true));return}if(+v>wins())return no('Gana antes el combate anterior');open(shPre(+v,false))},
 team:v=>{v=+v;const t=S.team;if(t.includes(v)){if(t.length>1)S.team=t.filter(x=>x!==v)}else S.team=[...t,v].slice(-3)},
 fight:v=>{const[i,t]=v.split(',').map(Number);close();battle(i,!!t)},
 /* Primer toque: elegir ataque (enseña el daño en cada rival). Segundo toque: el objetivo */
 use:v=>{v=+v;if(!B?.choose||B.turn.mv[v].c>B.turn.en)return;snd('tap');B.pre=B.pre===v?null:v;cmd()},
 aim:v=>{const c=B?.choose;if(!c)return;const f=B.F[v];if(B.pre==null){if(f.side)toast('Elige primero un ataque');return}const m=B.turn.mv[B.pre];if(!canHit(f,m))return toast(m.k==='heal'||m.k==='shield'?'Toca a uno de tus monstruos':'Toca a un enemigo');B.choose=null;B.pre=null;c({m,t:f})},
 auto:()=>{B.auto^=1;B.pre=null;fbar();if(B.auto&&B.choose){const c=B.choose;B.choose=null;c(ai(B.F,B.turn))}},
 x2:()=>{S.x2^=1;fbar()},
 flee:()=>{B.over='flee';const c=B.choose;B.choose=null;c?.(null)}
};
const LIVE=new Set(['zoom','full','aim','use','auto','x2','flee','big']);
/* Pantalla completa: esconde la barra del navegador. Se pide con el primer toque y desde Ajustes */
let asked=0;
async function full(auto){asked=1;const d=document,el=d.documentElement;try{if(d.fullscreenElement){if(!auto)await d.exitFullscreen();return}
  const f=el.requestFullscreen||el.webkitRequestFullscreen;if(!f)throw 0;await f.call(el,{navigationUI:'hide'});try{await screen.orientation.lock('landscape')}catch{}}
 catch{if(!auto)toast('Este navegador no permite la pantalla completa')}}
document.addEventListener('fullscreenchange',()=>{fit();if(sheetFn)drawSheet()});
$('app').addEventListener('click',e=>{if(!asked&&matchMedia('(pointer:coarse)').matches)full(1);if(e.target===$('shade'))return A.close();const b=e.target.closest('[data-a]');if(!b&&e.target.closest('#ar'))return tapAr(e);if(!b||b.disabled)return;const a=b.dataset.a;if(!A[a])return;if(!LIVE.has(a)&&!['gold','crop','all','feed'].includes(a))snd('tap');A[a](b.dataset.v);if(!LIVE.has(a)){save();render()}else if(a==='big')render()});
addEventListener('keydown',e=>{const q=e.key==='Enter'&&e.target.dataset?.f;if(q)A.aim(+q);if(e.key==='Escape'&&sheetFn)A.close()});

/* ---------- Combate ---------- */
let B=null;
const wait=ms=>new Promise(r=>setTimeout(r,ms/(S.x2?2:1)));
/* Tu equipo a la izquierda y los rivales a la derecha: [x, y] en % */
const SPOT=n=>n===1?[[27,50]]:n===2?[[34,53],[17,46]]:[[38,54],[24,38],[11,56]];
const STN={dot:'Quemado',weak:'Débil',frag:'Frágil',stun:'Aturdido',shield:'Escudo'};
function fbar(){$('fb').innerHTML=`<button class="btn w" data-a="flee">Huir</button><span></span><button class="btn ${B.auto?'y':'w'}" data-a="auto" aria-pressed="${!!B.auto}">Auto</button><button class="btn ${S.x2?'y':'w'}" data-a="x2" aria-pressed="${!!S.x2}">×2</button>`}
/* Lo que haría el ataque elegido sobre cada luchador: daño medio o vida curada */
const canHit=(f,m)=>f.hp>0&&(m.k==='heal'||m.k==='shield'?!f.side:!!f.side);
/* Con un ataque elegido vale tocar cerca del monstruo: se toma el objetivo válido más próximo */
function tapAr(e){if(!B)return;const r=$('ar').getBoundingClientRect(),p=ROT?[(e.clientY-r.top)/K,(r.right-e.clientX)/K]:[(e.clientX-r.left)/K,(e.clientY-r.top)/K];let b=null,bd=105;const m=B.pre!=null&&B.turn?.mv[B.pre];B.F.forEach((f,i)=>{if(f.hp<=0||m&&!canHit(f,m))return;const q=mid(f),d=Math.hypot(q[0]-p[0],(q[1]-p[1])*.85);if(d<bd){bd=d;b=i}});if(b!=null)A.aim(b)}
function forecast(f){const m=B.choose&&B.pre!=null&&B.turn.mv[B.pre];if(!m||f.hp<=0)return null;if(m.k==='heal')return f.side?null:{h:Math.min(f.max-f.hp,Math.round(f.max*.28))};if(m.k==='shield'||!f.side)return null;return{d:Math.max(1,Math.round(dmg(B.turn,f,m))),k:eff(m.e,f.sp)}}
function sync(){B.F.forEach((f,i)=>{const e=$('f'+i);const pc=f.hp/f.max*100,fc=forecast(f),bar=e.querySelector('.hp');bar.querySelector('i').style.width=bar.querySelector('s').style.width=pc+'%';bar.querySelector('u')?.remove();e.querySelector('.dm')?.remove();
  if(fc){const a=fc.d!=null?Math.max(0,(f.hp-fc.d)/f.max*100):pc,w=fc.d!=null?pc-a:fc.h/f.max*100;bar.insertAdjacentHTML('beforeend',`<u class="${fc.d!=null?'':'cu'}" style="left:${a}%;width:${w}%"></u>`);e.insertAdjacentHTML('beforeend',`<span class="dm num ${fc.d!=null?'':'cu'}">${fc.d!=null?(fc.d>=f.hp?'¡KO! ':'')+'−'+fmt(fc.d)+(fc.k>1.1?' ▲':fc.k<.9?' ▼':''):'+'+fmt(fc.h)}</span>`)}
  const n=e.querySelector('.en i');if(n)n.style.width=f.en+'%';e.classList.toggle('ko',f.hp<=0);e.classList.toggle('turn',B.turn===f);e.classList.toggle('aim',!!B.choose&&B.pre!=null&&canHit(f,B.turn.mv[B.pre]));e.querySelector('.sts').innerHTML=Object.keys(f.st).map(k=>`<span>${STN[k]}</span>`).join('')})}
function cmd(){
 const a=B.turn;if(!a||a.side||!B.choose){$('say').className='num';$('mvs').innerHTML='';sync();return}
 $('say').className='num'+(B.pre!=null?' go':'');$('say').textContent=B.pre!=null?`${a.mv[B.pre].n}: ${{hit:'toca al enemigo que quieras atacar',all:'toca a un enemigo para darles a todos',heal:'toca a uno de tus monstruos para curar',shield:'toca a uno de tus monstruos para protegerlos'}[a.mv[B.pre].k]}`:`Turno de ${SP[a.sp].n}. Energía: ${Math.round(a.en)}`;
 $('mvs').innerHTML=a.mv.map((m,i)=>{return`<button data-a="use" data-v="${i}" class="${B.pre===i?'on':''}" style="background:${DARKEL[m.e]}" ${m.c>a.en?'disabled':''}>${ic(m.e)}<span>${m.n}</span><small>${m.k==='hit'?'Un rival':m.k==='all'?'A todos':m.k==='heal'?'Curar':'Proteger'}${m.c?` · ${m.c} en.`:''}</small></button>`}).join('');sync();
}
const mid=f=>{const e=$('f'+B.F.indexOf(f)),m=e.querySelector('.mw');return[e.offsetLeft,e.offsetTop-e.offsetHeight/2+m.offsetTop+m.offsetHeight*.55]};
function pop(f,html,c='#fff'){const[x,y]=mid(f),d=document.createElement('div');d.className='pop num';d.style.cssText=`left:${x}px;top:${y-24}px;color:${c}`;d.innerHTML=html;$('ar').append(d);setTimeout(()=>d.remove(),950)}
/* Partículas */
let P=[],raf=0;
/* Brasas, nieve, hojas o motas según el mundo */
let AMB=[];const AMBC=[['#fff6c8','#ffe08a'],['#ffb03a','#ff5a1e'],['#ffffff','#d6f0ff'],['#b9ff8a','#e08aff']];
const ambient=(w,W,H)=>AMB=matchMedia('(prefers-reduced-motion:reduce)').matches?[]:Array.from({length:34},(_,i)=>({x:Math.random()*W,y:Math.random()*H,s:1+Math.random()*2.6,vx:w===2?-.5:.2+Math.random()*.3,vy:w===2?.6+Math.random()*.8:w===0?.12:-.3-Math.random()*.6,p:Math.random()*6,c:AMBC[w][i%2]}));
function draw(){const c=$('fx');if(!c||$('fight').hidden){P=[];AMB=[];FXL=[];raf=0;return}const g=c.getContext('2d'),k=c.width/c.clientWidth;g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,c.clientWidth,c.clientHeight);for(const a of AMB){a.p+=.03;a.x+=a.vx+Math.sin(a.p)*.3;a.y+=a.vy;const W=c.clientWidth,H=c.clientHeight;a.x=(a.x+W)%W;a.y=(a.y+H)%H;g.globalAlpha=.45+.4*Math.sin(a.p*1.7);g.fillStyle=a.c;g.beginPath();g.arc(a.x,a.y,a.s,0,7);g.fill()}g.globalAlpha=1;P=P.filter(p=>p.t<p.d);for(const p of P){p.t++;if(p.t<0)continue;p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;const s=Math.max(.1,p.s*(1-p.t/p.d))*2.1,r=g.createRadialGradient(p.x,p.y,0,p.x,p.y,s);r.addColorStop(0,'#fff');r.addColorStop(.35,p.c);r.addColorStop(1,p.c+'00');g.fillStyle=r;g.beginPath();g.arc(p.x,p.y,s,0,7);g.fill()}const T=performance.now();g.globalCompositeOperation='source-over';FXL=FXL.filter(f=>T<f.s+f.d);for(const f of FXL)if(T>=f.s)f.f(g,(T-f.s)/f.d);raf=P.length||AMB.length||FXL.length?requestAnimationFrame(draw):0}
const kick=()=>{if(!raf)raf=requestAnimationFrame(draw)};
const burst=(x,y,e,n=16)=>{for(let i=0;i<n;i++){const a=Math.random()*6.3,v=2+Math.random()*4;P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-1,g:.16,s:4+Math.random()*7,c:[EL[e].c,EL[e].l,EL[e].d][i%3],t:0,d:24+Math.random()*14})}kick()};
const CALM=matchMedia('(prefers-reduced-motion:reduce)');
const shake=()=>{const q=$('ar');q.classList.remove('quake');void q.offsetWidth;q.classList.add('quake')};
/* Un ataque: la especie decide movimiento y efecto (ANI); el movimiento usado decide el color */
async function perform(a,m,t){
 const my=B,ft=$('f'+B.F.indexOf(a)),el=ft.querySelector('.mw'),d=a.side?-1:1,buff=m.k==='heal'||m.k==='shield',sty=ANI[a.sp],[mk,fk]=buff?['levita',m.k==='heal'?'cura':'escudo']:m.k==='all'?sty[2]:m.c?sty[1]:sty[0];
 $('say').textContent=`${SP[a.sp].n} usa ${m.n}`;cmd();
 const tg=buff?B.F.filter(f=>f.side===a.side&&f.hp>0):m.k==='all'?B.F.filter(f=>f.side!==a.side&&f.hp>0):[t],mv=MOV[mk],e=EL[m.e],sp=S.x2?2:1,ms=mv.ms/sp,big=m.p>2?1.35:a.boss?1.2:1;
 const c=mid(a),to=m.k==='all'&&mv.m?[tg.reduce((s,f)=>s+mid(f)[0],0)/tg.length,tg.reduce((s,f)=>s+mid(f)[1],0)/tg.length]:mid(tg[0]),X=to[0]-c[0],Y=to[1]-c[1],z=ft.style.zIndex;
 ft.style.zIndex=9;const timers=[];
 if(!CALM.matches){el.animate(mv.k(X,Y,d),{duration:ms});for(const[p,q]of mv.p)timers.push(setTimeout(()=>el.dataset.p=q,p*ms))}
 snd(buff?'heal':'zap');
 /* El efecto sale antes para que llegue justo en el momento del golpe */
 const src=mv.m?[c[0]+X*.72,c[1]+Y]:[c[0]+38*d,c[1]-34],lead={garra:90,bocado:170,choque:0,rayo:70,haz:390,bolas:340,lluvia:330,columna:130,torbellino:300,onda:20,espinas:110,burbujas:440,plumas:290,orbe:650,vortice:400,cuchillas:350,hojas:440,cura:220,escudo:220}[fk]/sp,h=mv.h*ms,travel=mv.m?Math.min(lead,h):0;
 const pause=x=>new Promise(r=>setTimeout(r,Math.max(0,x)));
 if(!mv.m){fxAdd(h*sp,(g,k)=>glow(g,src[0],src[1],8+30*k*big,e.c,.85));}
 await pause(h-travel);if(my.over)return done();
 /* Cuerpo a cuerpo con proyectil: nace en el atacante; a distancia, sale al soltar */
 for(const f of tg)FX[fk](mv.m&&travel?[c[0]+X*.25,c[1]+Y*.25]:src,mid(f),e,big*(m.c||buff?1:.82));
 await pause(lead);if(my.over)return done();
 const ev=act(B.F,a,m,t);
 for(const v of ev){const id=$('f'+B.F.indexOf(v.f));
  if(v.heal!=null){if(v.heal){pop(v.f,'+'+fmt(v.heal),'#9dff8a')}}
  else if(v.v){const[x,y]=mid(v.f),w=id.querySelector('.mw');burst(x,y,m.e,m.c?18:10);id.classList.remove('hit');void id.offsetWidth;id.classList.add('hit');w.dataset.p=1;setTimeout(()=>w.dataset.p=0,340/sp);pop(v.f,fmt(v.v)+(v.crit?'<small>¡Crítico!</small>':v.eff>1.1?'<small>¡Muy eficaz!</small>':v.eff<.9?'<small>Poco eficaz</small>':''),v.crit?'#ffd23f':'#fff')}
  else if(v.st)pop(v.f,'Escudo','#a8ecff')}
 if(ev.some(v=>v.crit||v.v&&m.c))shake();
 if(ev.some(v=>v.v))snd(ev.some(v=>v.crit)?'crit':'hit');
 sync();await pause(Math.max(ms-h-(lead-travel),560/sp)+90/sp);done();
 function done(){timers.forEach(clearTimeout);el.dataset.p=0;ft.style.zIndex=z}
}
async function battle(i,tw){
 const W=tw?i%4:i/NODES|0,me=teamOk().map(id=>fighter(mon(id),0)),en=foes(i,tw).map(m=>fighter(m,1));
 B={F:[...me,...en],auto:0,over:null};const my=B;
 $('fight').hidden=false;$('fight').innerHTML=`<div id="ar">${arena(W)}<div class="fb" id="fb"></div>${B.F.map((f,k)=>{const L=f.side?en:me,s=SPOT(L.length)[L.indexOf(f)];return`<div class="ft s${f.side} ${f.boss?'boss':''}" id="f${k}" style="left:${f.side?100-s[0]:s[0]}%;top:${s[1]}%;z-index:${Math.round(s[1]/10)-(f.boss?1:0)}" data-f="${k}" tabindex="0" role="button" aria-label="${SP[f.sp].n}"><div class="nm num">${SP[f.sp].e.map(e=>elb(e)).join('')}${f.l}</div><div class="hp"><s></s><i></i></div>${f.side?'':'<div class="hp en"><i></i></div>'}<div class="mw">${[0,1,2].map(p=>monster(f.sp,stage(f.l),'p'+p,p)).join('')}</div><div class="sts"></div></div>`}).join('')}<canvas id="fx"></canvas></div><div id="cmd"><p class="num" id="say">¡Empieza el combate!</p><div id="mvs"></div></div>`;
 const c=$('fx'),dpr=Math.min(2,devicePixelRatio||1);c.width=c.clientWidth*dpr;c.height=c.clientHeight*dpr;ambient(W,c.clientWidth,c.clientHeight);kick();fbar();sync();await wait(700);
 const end=()=>my.over||(!en.some(f=>f.hp>0)?'win':!me.some(f=>f.hp>0)?'lose':null);
 let round=0;
 fight:while(round++<60){for(const a of [...B.F].sort((x,y)=>y.spd-x.spd)){
  if(end())break fight;if(a.hp<=0)continue;
  const b=begin(a);B.turn=a;sync();if(b.v){pop(a,fmt(b.v),'#ff9a5c');await wait(420)}
  if(a.hp<=0){sync();continue}
  if(b.stun){pop(a,'Aturdido','#ffe27a');$('say').textContent=`${SP[a.sp].n} pierde el turno`;await wait(700);continue}
  let ch;if(a.side||B.auto){await wait(180);ch=ai(B.F,a)}
  else{B.pre=null;ch=await new Promise(r=>{B.choose=r;cmd()})}
  if(my.over||!ch)break fight;await perform(a,ch.m,ch.t)}}
 const res=end()||'lose';B.turn=null;await wait(300);
 if(res==='win'){
  const alive=me.filter(f=>f.hp>0).length,s=alive===me.length?3:alive*2>=me.length?2:1,first=tw||!S.stars[i],z=prize(i,first,tw);
  S.gold+=z.gold;S.food+=z.food;S.gems+=z.gems;count('win');let gift=null;
  if(tw)S.tower=i;else{if(first&&i%NODES===NODES-1){const r=[1,2,3,3][i/NODES|0],L=SP.filter(x=>x.r===r);gift=L[Math.random()*L.length|0].id;addEgg(gift,true)}S.stars[i]=Math.max(S.stars[i]||0,s)}
  B=null;$('fight').hidden=true;save();render();snd('win');
  await big(monster(me.find(f=>f.hp>0).sp,stage(me.find(f=>f.hp>0).l)),`<h2>¡Victoria!</h2><div class="ss">${[1,2,3].map(k=>ic(k<=s?'star':'star0')).join('')}</div><div class="pz num">${price('gold',z.gold)}${price('food',z.food)}${z.gems?price('gem',z.gems):''}</div>`,'Recoger');
  if(gift!=null)await big(egg(gift),`<h2>¡Premio del jefe!</h2><p>Un huevo ${RAR[SP[gift].r].n.toLowerCase()} te espera en la incubadora.</p>`);
  giveXp(z.xp);
 }else{B=null;$('fight').hidden=true;render();if(res==='lose'){snd('lose');await big(monster(me[0].sp,stage(me[0].l)),`<h2>Derrota</h2><p>Sube de nivel a tu equipo o elige elementos que ganen a los del rival.</p>`,'Volver','lose')}}
 save();render();if(tab==='batalla')toCur();
}

/* ---------- Pantalla apaisada ---------- */
let K=1,ROT=false;
function fit(){const b=$('box'),w=b.clientWidth,h=b.clientHeight,rot=h>w&&w<600&&matchMedia('(pointer:coarse)').matches,W=rot?h:w,H=rot?w:h,r=Math.min(2.3,Math.max(1.75,W/H));
 ROT=rot;K=Math.min(H/430,W/(430*r));$('app').style.cssText=`width:${430*r}px;transform:translate(-50%,-50%) ${rot?'rotate(90deg) ':''}scale(${K})`;if($('main').firstElementChild&&isMap())look()}
addEventListener('resize',fit);fit();
/* Mapas: arrastrar con un dedo, pellizcar con dos; con ratón, arrastrar y rueda */
{const m=$('main'),T=new Map();let on=0,vx=0,vy=0,id=0;
 const loc=e=>{const r=m.getBoundingClientRect();return ROT?[(e.clientY-r.top)/K,(r.right-e.clientX)/K]:[(e.clientX-r.left)/K,(e.clientY-r.top)/K]};
 const glide=()=>{if(T.size||!isMap()||Math.hypot(vx,vy)<.3){m.classList.remove('moviendo');return}const c=CAM[tab];c.x-=vx/c.z;c.y-=vy/c.z;vx*=.93;vy*=.93;look();id=requestAnimationFrame(glide)};
 m.addEventListener('pointerdown',e=>{if(!isMap())return;if(e.isPrimary){T.clear();on=0}cancelAnimationFrame(id);T.set(e.pointerId,loc(e));vx=vy=0});
 addEventListener('pointermove',e=>{const o=T.get(e.pointerId);if(!o||!isMap())return;const n=loc(e),dx=n[0]-o[0],dy=n[1]-o[1],c=CAM[tab];
  if(T.size===1){if(!on&&Math.hypot(dx,dy)<8)return;c.x-=dx/c.z;c.y-=dy/c.z;vx=vx*.4+dx*.6;vy=vy*.4+dy*.6}
  else{const q=[...T].find(a=>a[0]!==e.pointerId)[1],d0=Math.hypot(o[0]-q[0],o[1]-q[1])||1,d1=Math.hypot(n[0]-q[0],n[1]-q[1])||1;c.x-=dx/2/c.z;c.y-=dy/2/c.z;zoomAt(d1/d0,(n[0]+q[0])/2,(n[1]+q[1])/2);vx=vy=0}
  on=1;m.classList.add('moviendo');T.set(e.pointerId,n);look()});
 const up=e=>{if(!T.delete(e.pointerId)||T.size||!on)return;const st=x=>{x.stopPropagation();x.preventDefault()};addEventListener('click',st,{capture:true,once:true});setTimeout(()=>removeEventListener('click',st,true),60);glide()};
 addEventListener('pointerup',up);addEventListener('pointercancel',up);
 m.addEventListener('wheel',e=>{if(isMap()){e.preventDefault();zoomAt(Math.exp(-e.deltaY*.0015),...loc(e))}},{passive:false})}
/* Listas y ventanas con el juego girado por CSS: el navegador no desplaza bien con el dedo, se hace aquí */
{let t=null,vy=0,id=0;const A0=$('app'),glide=()=>{if(!t||Math.abs(vy)<.3)return;t.el.scrollTop-=vy;vy*=.94;id=requestAnimationFrame(glide)};
 A0.addEventListener('touchstart',e=>{cancelAnimationFrame(id);const el=ROT&&e.touches.length===1&&e.target.closest('#sheet,#main:not(.h)');t=el?{el,x:e.touches[0].clientX,on:0}:null;vy=0},{passive:true});
 A0.addEventListener('touchmove',e=>{if(!t){if(e.cancelable&&(ROT||e.touches.length>1))e.preventDefault();return}const p=e.touches[0],dy=-(p.clientX-t.x)/K;if(!t.on&&Math.abs(dy)<7)return;t.on=1;if(e.cancelable)e.preventDefault();t.x=p.clientX;t.el.scrollTop-=dy;vy=vy*.4+dy*.6},{passive:false});
 A0.addEventListener('touchend',()=>{if(t?.on)glide()})}

/* ---------- Reloj ---------- */
let coins='';
const sig=()=>S.plots.map((p,i)=>p?.k==='h'?(habGold(i)>=40)+(habGold(i)>=HAB[p.l].max):p?.end<=now()).join()+(S.nest?.end<=now())+S.eggs.map(e=>e.end<=now()).join();
setInterval(()=>{if(B||document.hidden)return;const s=sig();if(s!==coins){coins=s;if(tab==='isla'||sheetFn)render()}document.querySelectorAll('[data-end]').forEach(e=>e.textContent=dur(e.dataset.end-now()))},1000);
coins=sig();render();linkCloud();
if('serviceWorker'in navigator&&location.hostname.endsWith('.github.io'))navigator.serviceWorker.register('sw.js').catch(()=>{});
