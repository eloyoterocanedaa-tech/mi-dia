/* Dibujos: monstruos, edificios y escenarios se generan aquí en SVG con volumen y se guardan como imagen. */
const INK='#14203f';let uid=0;
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>{const x=hx(a),y=hx(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
/* Convierte un SVG en una imagen reutilizable: se dibuja una vez y se anima sin coste */
const cache={};
const asImg=(key,cls,svg)=>{const u=cache[key]??=(s=>{try{return URL.createObjectURL(new Blob([s],{type:'image/svg+xml'}))}catch{return'data:image/svg+xml,'+encodeURIComponent(s)}})(svg().replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"'));return`<img class="${cls}" src="${u}" alt="" draggable="false">`};

/* Una forma con volumen: degradado, sombra interior abajo a la derecha, luz arriba a la izquierda y contorno fino */
const form=(p,c,d,extra='',w=5)=>{const i='k'+uid++,sh=mix(d,'#1a0a3a',.55);
 return`<radialGradient id="g${i}" cx=".34" cy=".2" r=".95"><stop stop-color="${mix(c,'#ffffff',.42)}"/><stop offset=".32" stop-color="${c}"/><stop offset=".74" stop-color="${d}"/><stop offset="1" stop-color="${mix(d,'#1a0a3a',.35)}"/></radialGradient><clipPath id="${i}"><path d="${p}"/></clipPath><path d="${p}" fill="url(#g${i})"/><g clip-path="url(#${i})">${extra}<g fill="none" stroke-linejoin="round"><g stroke="${sh}" opacity=".17" transform="translate(-${w*.7} -${w*.9})"><path d="${p}" stroke-width="${w*4}"/><path d="${p}" stroke-width="${w*3}"/><path d="${p}" stroke-width="${w*2}"/><path d="${p}" stroke-width="${w}"/></g><g stroke="#fff" opacity=".2" transform="translate(${w*.5} ${w*.6})"><path d="${p}" stroke-width="${w*1.7}"/><path d="${p}" stroke-width="${w}"/><path d="${p}" stroke-width="${w*.45}"/></g></g></g><path d="${p}" fill="none" stroke="${mix(d,'#150728',.72)}" stroke-width="${w*.52}" stroke-linejoin="round" stroke-linecap="round"/>`};
const ell=(x,y,a,b=a)=>`M${x-a} ${y}a${a} ${b} 0 1 0 ${a*2} 0a${a} ${b} 0 1 0 ${-a*2} 0Z`;
const at=(x,y,k,s,r=0,kx=k)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${kx} ${k})">${s}</g>`;
const n1=v=>Math.round(v*10)/10;
/* Tubo orgánico que pasa por [x,y,radio]: cuellos, patas, colas */
function tube(P){
 const L=[],R=[],n=P.length;
 P.forEach(([x,y,r],i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,tx=dx/l,ty=dy/l;
  if(i===0)L.push([x-tx*r*.9,y-ty*r*.9]);
  L.push([x+nx*r,y+ny*r]);R.unshift([x-nx*r,y-ny*r]);
  if(i===n-1)L.push([x+tx*r*.9,y+ty*r*.9]);});
 const Q=[...L,...R],m=Q.length;let s=`M${n1(Q[0][0])} ${n1(Q[0][1])}`;
 for(let i=0;i<m;i++){const a=Q[(i-1+m)%m],b=Q[i],c=Q[(i+1)%m],d=Q[(i+2)%m];s+=`C${n1(b[0]+(c[0]-a[0])/6)} ${n1(b[1]+(c[1]-a[1])/6)} ${n1(c[0]-(d[0]-b[0])/6)} ${n1(c[1]-(d[1]-b[1])/6)} ${n1(c[0])} ${n1(c[1])}`}
 return s+'Z';
}
const T=(pts,p,x='',w=5)=>form(tube(pts),p.c,p.d,x,w);
const claw=(x,y,k,r,c='#fff4d6')=>at(x,y,k,form('M-5 0C-6-6 5-6 6 0C6 8 5 13 1 18C-3 12-5 7-5 0Z',c,'#c9a26a','',2.4),r);
const claws=(L,k=1,c)=>L.map(a=>claw(a[0],a[1],k,a[2],c)).join('');

/* Pinchos del lomo según el elemento, con la base en 0,0 y apuntando hacia arriba */
const SPK={
 fuego:p=>form('M-11 6C-16-8-6-14-9-30C2-24 3-16 6-10C9-14 9-20 13-24C17-12 15 0 9 6Z',p.c,p.d,`<path d="M-4 6C-6-4 0-8 1-16C6-8 8-2 5 6Z" fill="${p.l}"/>`,3),
 agua:p=>form('M-10 6C-12-10-4-26 14-32C8-20 14-6 11 6Z',p.c,p.d,`<path d="M-3 6C-3-8 2-18 11-28M4 6C4-4 7-12 11-18" stroke="${p.l}" stroke-width="2.5" fill="none"/>`,3),
 planta:p=>form('M0 6C-14-4-14-22 0-36C14-22 14-4 0 6Z',p.c,p.d,`<path d="M0 6V-30M0-6L-8-14M0-6L8-14M0-16L-6-23M0-16L6-23" stroke="${p.l}" stroke-width="2" fill="none"/>`,3),
 tierra:p=>form('M-13 6L-11-14L-1-30L10-16L13 6Z',p.c,p.d,`<path d="M-1-30L-2 6L-13 6L-11-14Z" fill="#fff" opacity=".22"/>`,3),
 rayo:p=>form('M-9 6L-5-14L-13-14L6-38L3-20L12-20L7 6Z',p.c,p.d,`<path d="M-3 6L0-12L-4-14L4-28L1-14L6-14L3 6Z" fill="${p.l}"/>`,3),
 hielo:p=>form('M-9 6L-11-18L-1-38L10-20L9 6Z',p.l,p.c,`<path d="M-1-38L-3 6H-12V-18Z" fill="#fff" opacity=".6"/><path d="M-1-38L3-16L2 6" stroke="${p.d}" stroke-width="2" fill="none"/>`,3),
 sombra:p=>form('M-10 6C-10-10-4-24 10-36C8-22 14-8 11 6Z',mix(p.c,'#201040',.35),mix(p.d,'#100620',.5),`<path d="M-4 6C-4-8 0-18 8-30" stroke="${p.l}" stroke-width="2.5" fill="none"/>`,3),
 luz:p=>form('M0 6C-12-2-10-20-2-38C10-24 14-6 0 6Z',p.l,p.d,`<path d="M0 4C-2-10-2-20-2-32" stroke="#ffb52e" stroke-width="2.5" fill="none"/>`,3)
};
/* Cuernos y crestas, base en 0,0 (nuca) */
const horn=(p,a='#fff0cf',b='#b98a58')=>form('M-12 8C-22-10-22-38-2-58C-4-40 6-30 14-14C18-4 12 8 4 12Z',a,b,'<path d="M-16-4L10-6M-17-18L6-20M-14-32L0-32" stroke="#8a5f3c" stroke-width="2.500" opacity=".5"/>',3.6);
const TOP={
 fuego:p=>form('M-26 14C-48-4-34-20-52-44C-32-42-26-32-20-26C-22-44-14-54-20-72C2-60 6-44 8-32C14-38 14-48 22-54C32-34 30-8 14 12Z',p.c,p.d,`<path d="M-16 12C-32-6-20-20-26-34C-10-28-8-20-4-12C0-22-2-34-4-44C10-28 16-8 8 12Z" fill="${p.l}"/><path d="M-8 12C-14 0-8-8-10-16C2-8 6 2 2 12Z" fill="#fff" opacity=".7"/>`,4),
 agua:p=>form('M-22 14C-50 6-60-16-58-40C-46-30-38-34-34-54C-22-38-12-42-6-62C8-40 16-14 12 10Z',p.c,p.d,`<path d="M-14 12L-54-32M-8 8L-34-46M0 6L-6-52" stroke="${p.l}" stroke-width="4" fill="none"/>`,4),
 planta:p=>form('M-4 10C-34 12-56-2-62-26C-38-30-14-18-4 10Z',p.c,p.d,`<path d="M-6 8C-22-8-38-18-56-24" stroke="${p.l}" stroke-width="3" fill="none"/>`,4)+form('M0 10C-22-12-28-40-12-66C10-48 18-18 0 10Z',p.c,p.d,`<path d="M0 8C-6-16-10-36-11-58M-6-14L-16-24M-7-28L4-40" stroke="${p.l}" stroke-width="3" fill="none"/>`,4)+form('M4 10C8-10 20-28 38-32C38-12 26 6 4 10Z',p.c,p.d,'',4),
 tierra:p=>at(-14,2,1.05,horn(p,mix(p.l,'#ffffff',.3),p.d),-34)+at(12,-2,.8,horn(p,p.l,p.d),-4),
 rayo:p=>form('M-20 12L-34-14L-24-16L-58-52L-30-38L-34-52L-4-10Z',p.c,p.d,`<path d="M-14 10L-28-18L-38-32L-26-26L-8-6Z" fill="${p.l}"/>`,4)+form('M-4 8L-6-26L4-22L0-66L22-24L14-26L18 6Z',p.c,p.d,`<path d="M2 6L2-20L8-18L5-46L14-18L10 4Z" fill="${p.l}"/>`,4),
 hielo:p=>[[-24,4,.85,-52],[-10,-2,1.35,-26],[8,-4,1.05,4]].map(a=>at(a[0],a[1],a[2],SPK.hielo(p),a[3])).join(''),
 sombra:p=>at(-12,2,1.2,horn(p,mix(p.c,'#1a0a30',.4),'#160828'),-40)+at(14,-4,.9,horn(p,mix(p.c,'#1a0a30',.3),'#160828'),-6),
 luz:p=>[[-28,8,.9,-66],[-18,0,1.25,-42],[-4,-4,1.35,-18],[10,-4,.95,4]].map(a=>at(a[0],a[1],a[2],SPK.luz(p),a[3])).join('')
};
/* Ala cercana, base en 0,0 y extendida hacia arriba a la izquierda */
const WING={
 fuego:p=>form('M8 14C-14 14-26 2-34-12C-46-10-56-18-60-32C-74-32-86-46-84-68C-70-58-62-60-56-64C-58-78-54-90-42-100C-40-82-28-74-14-60C2-44 16-16 8 14Z',p.c,p.d,`<path d="M4 8C-14 0-20-12-24-22C-38-26-44-34-48-46C-34-46-32-56-34-72C-18-56 4-30 4 8Z" fill="${p.l}"/><path d="M2 2C-10-10-12-24-20-36C-6-30 2-16 2 2Z" fill="#fff" opacity=".7"/>`),
 agua:p=>form('M10 14C-10 20-34 14-48 2C-48-6-56-12-70-12C-72-24-78-32-92-38C-84-50-84-60-88-74C-50-78-6-46 10 14Z',p.c,p.d,`<path d="M6 8L-46 0M4 4L-68-14M2 0L-90-38M0-4L-86-72" stroke="${p.l}" stroke-width="4.5"/>`),
 planta:p=>[[-72,.95],[-38,1.25],[-6,.9]].map(a=>at(2,8,a[1],form('M0 8C-22-10-24-52 0-86C24-52 22-10 0 8Z',p.c,p.d,`<path d="M0 6V-76M0-14L-14-28M0-14L14-28M0-34L-12-48M0-34L12-48M0-52L-8-62" stroke="${p.l}" stroke-width="3" fill="none"/>`,4),a[0])).join(''),
 tierra:p=>form('M12 16L-26 20L-56 4L-48-14L-74-26L-62-52L-38-46L-34-74L-10-66L8-34Z',p.c,p.d,`<path d="M-48-14L-22-22L-38-46M-22-22L-4 4L-26 20M-22-22L8-34M-10-66L-22-22" stroke="${mix(p.d,'#200a10',.4)}" stroke-width="3.5" fill="none"/><path d="M-48-14L-22-22L-38-46L-62-52L-74-26Z" fill="#fff" opacity=".2"/>`),
 rayo:p=>form('M12 14L-24 8L-14-2L-62-10L-44-22L-94-52L-52-46L-62-70L-26-46L-34-96L4-34Z',p.c,p.d,`<path d="M6 8L-8 2L-34-14L-24-22L-60-42L-30-36L-18-34L-22-66L0-26Z" fill="${p.l}"/>`),
 hielo:p=>[[-86,1.5],[-62,2.1],[-36,2.4],[-10,1.6]].map(a=>at(0,6,a[1],SPK.hielo(p),a[0])).join(''),
 sombra:p=>form('M10 16C2 2-8 0-22 12C-24-4-38-8-54 2C-54-16-66-22-84-18C-78-46-60-76-34-98C-34-70 6-50 10 16Z',mix(p.c,'#201040',.2),mix(p.d,'#100620',.35),`<path d="M6 8C-2-40-18-66-32-88M-6-34L-22 8M-14-54L-54-2M-22-70L-80-22" stroke="${p.l}" stroke-width="4" fill="none" opacity=".8"/>`)+claw(-34,-94,.9,160),
 luz:p=>[[-98,.95],[-78,1.3],[-58,1.6],[-38,1.85],[-18,1.7]].map(a=>at(0,6,a[1],form('M0 8C-9-4-10-34 0-52C10-34 9-4 0 8Z','#fffdf2','#f0bd62','<path d="M0 4V-42" stroke="#ffb52e" stroke-width="2" opacity=".7"/>',2.8),a[0])).join('')+form(ell(-4,2,15,12),'#fff6d8','#f0b850','',4)
};

/* Ojo: redondo en las crías y fiero en las demás */
function eye(x,y,r,col,sl,skin,baby){
 const i='e'+uid++,lid=baby?'':`<path d="M${x-r*1.4} ${y-r*1.5}H${x+r*1.4}V${y-r*.42+sl*r*.62}L${x-r*1.4} ${y-r*.42-sl*r*.62}Z" fill="${mix(skin,'#1a0a30',.35)}"/>`;
 return`<radialGradient id="g${i}"><stop stop-color="${mix(col,'#ffffff',.65)}"/><stop offset="1" stop-color="${col}"/></radialGradient><clipPath id="${i}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><g clip-path="url(#${i})"><circle cx="${x}" cy="${y}" r="${r}" fill="#fffdf0"/><circle cx="${x+r*.22}" cy="${y+r*.1}" r="${r*.68}" fill="url(#g${i})" stroke="${mix(col,'#100020',.5)}" stroke-width="${r*.12}"/><ellipse cx="${x+r*.28}" cy="${y+r*.1}" rx="${r*(baby?.38:.19)}" ry="${r*(baby?.42:.5)}" fill="#12061f"/><path d="M${x-r} ${y-r}h${2*r}v${r*.55}h${-2*r}Z" fill="#1a0a30" opacity=".25"/>${lid}</g><circle cx="${x-r*.1}" cy="${y-r*(baby?.35:0)}" r="${r*.2}" fill="#fff"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${mix(skin,'#1a0a24',.6)}" stroke-width="${r*.11}"/>`;
}
const brow=(x,y,k,sl,p)=>at(x,y,k,form('M-22-2C-10-12 12-10 24 6C12 5-8 4-20 7C-26 5-26 0-22-2Z',mix(p.c,'#ffffff',.12),p.d,'',3),sl);
const teeth=(L,k=1,up)=>L.map(([x,y,s=1])=>at(x,y,k*s,`<path d="M-5 0H5L${up?'1-13':'1 13'}Z" fill="#fffbe6" stroke="#5c3a3a" stroke-width="1.6" stroke-linejoin="round"/>`)).join('');
const MOUTH='#5a0f2e';
/* Dos ojos (cercano y lejano) o uno solo */
const eyes=(s,o,p,col,baby)=>s.eye==='one'?eye(o[0]+(o[3]-o[0])*.45,o[1]-2,o[2]*1.5,col,.15,p.c,baby)+(baby?'':brow(o[0]+(o[3]-o[0])*.4,o[1]-o[2]*1.5,o[2]/13,6,p))
 :eye(o[3],o[4],o[2]*.8,col,s.eye==='angry'?-.9:-.2,p.c,baby)+eye(o[0],o[1],o[2],col,s.eye==='angry'?.9:.25,p.c,baby)+(baby?'':brow(o[0]-1,o[1]-o[2]*.95,o[2]/13,s.eye==='angry'?14:0,p));

/* Cabezas mirando a la derecha, centradas en 0,0 */
const HEAD={
 dragon:(s,p,q,col,b)=>form('M-18 14C0 48 38 56 66 40C66 30 46 24 20 12Z',p.c,p.d)+`<path d="M0 18C18 38 44 40 62 33L64 16L20 10Z" fill="${MOUTH}"/><path d="M22 32C34 26 50 28 56 34C44 40 32 38 22 32Z" fill="#ff6f7f"/>`+(b?'':teeth([[36,37,.7],[48,37,.8],[59,34,.9]],1,1))
  +form('M-46 8C-52-26-26-48 6-42C26-38 30-24 46-19C68-14 80-2 76 11C72 22 48 18 26 18C8 20-8 34-26 31C-39 28-45 20-46 8Z',p.c,p.d,s.pat?PAT[s.pat](q):'')+teeth(b?[[62,16,.7]]:[[34,17,.7],[47,17,.8],[60,17,1.1],[70,14,.8]])+`<path d="M62-6q7-1 9 5" stroke="#1a0a24" stroke-width="4" fill="none" stroke-linecap="round"/>`+eyes(s,[4,-10,14,33,-17],p,col,b)+(b?'':form('M-40 22C-58 24-68 16-74 6C-60 8-52 2-44 6Z',q.c,q.d,'',3)),
 beast:(s,p,q,col,b)=>form('M-34-22C-58-46-42-60-24-52C-14-46-14-34-16-26Z',p.c,p.d,`<path d="M-30-26C-44-42-36-50-26-44C-20-40-20-32-22-28Z" fill="#ff9aa8" opacity=".7"/>`,4)+form('M-4 20C6 44 40 50 56 32L50 12Z',p.c,p.d)+`<path d="M4 20C16 36 40 38 52 26L50 12Z" fill="${MOUTH}"/><path d="M18 31q12-9 26-2q-12 9-26 2Z" fill="#ff6f7f"/>`+(b?'':teeth([[24,34,.6],[42,33,.9]],1,1))
  +form('M-48 6C-54-28-26-50 6-46C32-42 40-26 48-15C62-13 68-4 64 7C58 20 40 19 24 21C6 25-6 40-24 37C-40 32-47 22-48 6Z',p.c,p.d,(s.pat?PAT[s.pat](q):'')+`<path d="M8 4C22-6 54-14 68-2V24H12C2 20 0 10 8 4Z" fill="${q.l}" opacity=".9"/>`)+teeth(b?[]:[[32,17,.9],[52,15,1.2]])+`<path d="M48-15C58-20 70-14 68-5C62 2 52-2 48-15Z" fill="#2a1428"/><path d="M54-13q5-2 8 1" stroke="#fff" stroke-width="2.5" fill="none" opacity=".7"/>`+eyes(s,[2,-12,14,31,-19],p,col,b),
 cat:(s,p,q,col,b)=>form('M22-30L36-64L46-24Z',p.c,p.d,'',4)+form('M-40-14C-48-40-46-58-36-76C-20-64-8-52-4-36Z',p.c,p.d,`<path d="M-34-28C-40-44-38-52-33-62C-22-54-16-46-14-36Z" fill="${q.l}"/>`,4)+form('M0 22C10 38 36 40 48 26L42 14Z',p.c,p.d,'',4)+`<path d="M8 20C18 32 34 32 44 23L42 14Z" fill="${MOUTH}"/>`
  +form('M-46 4C-48-28-22-46 6-42C32-38 42-20 46-6C56 0 56 12 46 17C34 22 24 18 12 22C-2 27-10 34-24 31C-40 27-46 18-46 4Z',p.c,p.d,(s.pat?PAT[s.pat](q):'')+`<path d="M6 8C18-4 42-8 58 4V24H10C2 20 2 12 6 8Z" fill="${q.l}" opacity=".9"/>`)+teeth(b?[]:[[22,18,.9],[40,18,1.1]])+`<path d="M38-6L52-7L48 2Z" fill="#ff7d92" stroke="#3a1430" stroke-width="2.5" stroke-linejoin="round"/><path d="M14 10L-14 18M16 15L-8 26" stroke="#fff" stroke-width="2" opacity=".8"/>`+eyes(s,[-2,-9,14,27,-14],p,col,b),
 bird:(s,p,q,col,b)=>form('M22 8C30 20 46 26 56 24C52 14 42 8 34 2Z','#f29a2e','#a8501a','',4)
  +form('M-42 8C-48-26-22-46 6-42C30-38 38-18 34 2C30 26 6 38-16 36C-34 32-40 22-42 8Z',p.c,p.d,(s.pat?PAT[s.pat](q):'')+`<path d="M-30 40C-20 14 10 22 34 10V44Z" fill="${q.l}"/>`)+form('M22-18C44-26 74-12 76 24C66 12 52 10 26 12C16 4 14-10 22-18Z','#ffc94a','#d0701c',`<path d="M24-10C44-16 60-8 70 8" stroke="#fff" stroke-width="4" fill="none" opacity=".6"/>`,4)+`<path d="M36-8q5-2 8 2" stroke="#6b2f12" stroke-width="3.500" fill="none" stroke-linecap="round"/>`+eyes(s,[-2,-10,14,24,-19],p,col,b),
 golem:(s,p,q,col,b)=>form('M-32 12L-20 40L18 48L48 36L50 10Z',p.c,p.d,`<path d="M-20 14L-10 34M34 14L30 42" stroke="${mix(p.d,'#200a10',.4)}" stroke-width="3"/>`)+form('M-40 10L-44-20L-24-42L16-44L42-28L54-4L50 14L10 20Z',p.c,p.d,(s.pat?PAT[s.pat](q):'')+`<path d="M-24-42L-14-22L16-44M-14-22L-44-20" stroke="#fff" stroke-width="3" opacity=".4" fill="none"/>`)+`<path d="M-14 23L46 15L42 25L-10 32Z" fill="${MOUTH}"/>`+teeth(b?[[34,27,.8]]:[[0,31,1.2],[40,26,1.3]],1,1)+eyes(s,[2,-5,13,33,-9],p,col,b)+(b||s.eye==='one'?'':form('M-24-20L14-24L52-16L50-8L18-10L-20-6Z',p.c,p.d,'',4)),
 ghost:(s,p,q,col,b)=>`<path d="${b?'M8 18Q28 32 46 12Q36 38 22 36Q12 34 8 18Z':'M-14 14L0 21L10 14L22 23L34 13L44 19L54 6C54 38 34 52 16 48C-2 44-14 32-14 14Z'}" fill="${MOUTH}" stroke="#1a0a24" stroke-width="3" stroke-linejoin="round"/>${b?'':`<path d="M2 45L10 34L18 46L28 33L36 42L44 28" fill="none" stroke="#fffbe6" stroke-width="4" stroke-linejoin="round"/>`}`+eyes(s,[0,-10,17,38,-15],p,col,b)
};
HEAD.serpent=(s,p,q,col,b)=>`${b?'':form('M-20 30C-60 40-84 14-80-20C-66-14-62-22-66-44C-48-34-42-40-40-58C-20-46-4-20-6 14Z',q.c,q.d,`<path d="M-14 16L-74-12M-12 8L-60-34M-8 0L-38-50" stroke="${q.l}" stroke-width="4"/>`)}`+HEAD.dragon(s,p,q,col,1).replace('Z" fill="#ff6f7f"','Z" fill="#ff6f7f"')+(b?'':teeth([[60,16,1.7],[46,17,1]]));
HEAD.blob=(s,p,q,col,b)=>`<path d="M-30 18C-10 28 30 28 56 10C56 40 34 58 10 56C-14 54-30 40-30 18Z" fill="${MOUTH}" stroke="#1a0a24" stroke-width="3" stroke-linejoin="round"/><path d="M-12 46C2 32 28 32 38 42C28 56 2 58-12 46Z" fill="#ff6f7f"/>`+teeth(b?[[2,24,.9]]:[[-18,23,1],[-4,25,.8],[34,20,.9],[46,15,1.1]])+(b?'':teeth([[-8,48,1.2],[36,46,1.3]],1,1))+eyes(s,[-2,-12,18,38,-17],p,col,b);

/* Cuerpos de 240x240 mirando a la derecha. h: cabeza, t: cresta (respecto a la cabeza), w: ala cercana, v: ala lejana, s: pinchos [x,y,giro] */
const foot=(x,y,p,k=1)=>T([[x-8*k,y,11*k],[x+16*k,y+2,10*k]],p,'',4)+claws([[x+12*k,y+3,-60],[x+20*k,y+3,-75],[x+26*k,y,-88]],.75*k);
const BODY={
 dragon:{h:[146,72],t:[-12,-34],w:[96,112],v:[136,108],s:[[92,96,-46],[78,124,-62],[62,160,-52],[36,184,-36]],go:(p,q,f,x)=>
  [T([[92,182,28],[52,204,18],[22,192,11],[10,162,6],[16,138,2]],p,x)+T([[142,172,22],[160,194,14],[154,212,11]],f)+foot(158,216,f,.85)+T([[148,126,13],[172,138,9],[184,128,8]],f)+claws([[186,124,-110],[190,130,-90],[186,136,-70]],.7),
  T([[100,182,42],[110,142,41],[128,104,30],[140,78,24]],p,x+`<path d="${tube([[136,206,26],[142,152,27],[152,112,17],[156,84,13]])}" fill="${q.l}"/><path d="M112 118H178M108 134H180M106 150H180M106 166H178M108 182H176" stroke="${mix(q.c,'#301030',.25)}" stroke-width="3" opacity=".75"/>`)+T([[88,176,31],[108,200,19],[98,212,14]],p,x)+foot(102,217,p,1.05)+T([[114,126,17],[122,152,12],[148,152,10]],p,x)+claws([[152,146,-110],[158,152,-90],[152,159,-70]],.85)]},
 beast:{h:[170,96],t:[-20,-34],w:[92,124],v:[140,116],s:[[118,104,-14],[92,108,-20],[66,114,-34],[44,130,-60]],go:(p,q,f,x)=>
  [T([[46,140,12],[22,124,9],[12,98,8],[24,76,12],[30,66,5]],q)+T([[80,164,20],[92,190,12],[86,210,10]],f)+foot(90,217,f,.8)+T([[170,160,18],[180,188,12],[176,210,10]],f)+foot(180,216,f,.85),
  T([[56,148,33],[100,148,36],[144,142,40]],p,x+`<path d="M60 186C90 166 130 176 186 160V210H60Z" fill="${q.l}"/>`)+T([[134,140,36],[156,112,32],[166,96,28]],p,x+`<path d="M150 176C150 140 176 130 190 118V190Z" fill="${q.l}"/>`)+T([[58,158,30],[44,188,16],[54,210,12]],p,x)+foot(58,217,p,.95)+T([[136,156,25],[142,188,16],[138,210,13]],p,x)+foot(144,217,p,1.05)]},
 cat:{h:[166,92],t:[-14,-36],w:[96,132],v:[140,122],s:[[116,120,-10],[90,126,-14],[64,132,-30]],go:(p,q,f,x)=>
  [T([[48,160,13],[20,160,10],[4,132,9],[20,98,9],[10,68,8],[22,54,4]],p,x)+T([[84,172,18],[104,194,11],[96,212,9]],f)+foot(100,218,f,.75)+T([[164,158,15],[190,184,10],[204,206,9]],f)+foot(206,215,f,.75),
  T([[58,166,30],[98,160,27],[140,148,33]],p,x+`<path d="M60 200C96 176 130 184 178 164V214H60Z" fill="${q.l}"/>`)+T([[136,146,31],[154,118,26],[162,98,22]],p,x+`<path d="M146 178C150 146 172 132 184 118V190Z" fill="${q.l}"/>`)+T([[58,170,30],[74,198,17],[60,213,11]],p,x)+foot(64,218,p,.9)+T([[138,160,21],[152,190,13],[152,212,11]],p,x)+foot(156,218,p,.9)]},
 bird:{h:[146,74],t:[-14,-34],w:[90,122],v:[140,116],s:[[96,90,-44],[84,112,-60]],go:(p,q,f,x)=>
  [[-118,-100,-82].map(r=>at(74,170,1.3,form('M0 8C-10-6-11-38 0-60C11-38 10-6 0 8Z',q.c,q.d,`<path d="M0 0V-48" stroke="${q.l}" stroke-width="2.5"/>`,3.4),r)).join('')+T([[138,168,18],[150,190,8],[148,210,6]],{c:'#f2a83a',d:'#a8501a'},'',3.5)+claws([[142,212,40],[152,214,-20],[162,212,-70]],1),
  T([[78,172,22],[104,150,42],[126,112,34],[140,84,26]],p,x+`<path d="${tube([[104,200,20],[134,160,28],[150,116,18],[154,90,12]])}" fill="${q.l}"/><path d="M112 130q9 9 18 0q9 9 18 0q9 9 18 0M104 150q9 9 18 0q9 9 18 0q9 9 18 0M100 170q9 9 18 0q9 9 18 0" stroke="${q.c}" stroke-width="3" fill="none"/>`)+T([[104,176,20],[112,196,9],[108,212,7]],{c:'#ffbc4a',d:'#c0601c'},'',3.5)+claws([[98,212,50],[110,216,-10],[122,213,-65]],1.15)
  +[[150,1],[163,1.12],[176,1.05]].map(a=>at(106,118,1.15*a[1],form('M0 8C-13-6-14-46 0-72C14-46 13-6 0 8Z',p.c,p.d,`<path d="M0 0V-58" stroke="${q.l}" stroke-width="3" opacity=".7"/>`,4),-a[0]-14)).join('')]},
 golem:{h:[146,82],t:[-14,-36],w:[74,84],v:[146,92],s:[[104,56,-14],[76,62,-36],[50,82,-58]],go:(p,q,f,x)=>
  [T([[140,180,22],[146,200,19],[146,214,14]],f)+foot(148,216,f,1)+T([[168,112,22],[196,142,18],[200,172,24]],f)+claws([[204,190,-10],[214,182,-40]],1.1),
  form('M52 92L82 56L134 58L172 84L178 128L160 178L118 200L72 190L50 146Z',p.c,p.d,x+`<path d="M104 118L166 106L168 146L148 180L112 186L98 154Z" fill="${q.l}"/><path d="M134 116L126 142L142 160L136 184M98 154L126 142M82 56L92 86L70 112L50 146M92 86L134 58" stroke="${mix(p.d,'#200a10',.45)}" stroke-width="3.5" fill="none"/>`)+T([[84,184,25],[84,202,21],[84,214,15]],p,x)+foot(88,216,p,1.2)
  +form('M44 74L78 66L94 92L84 122L46 126L26 102Z',p.c,p.d,`<path d="M44 74L58 96L94 92M58 96L46 126" stroke="#fff" stroke-width="3" opacity=".35" fill="none"/>`)+T([[54,112,22],[42,142,21],[54,170,27],[66,184,25]],p,x)+claws([[56,204,20],[70,208,0],[84,202,-24]],1.2)]},
 serpent:{h:[150,72],t:[-14,-34],w:[100,120],v:[138,112],s:[[96,100,-46],[78,126,-70],[74,150,-86]],go:(p,q,f,x)=>
  [T([[150,190,22],[190,178,18],[214,160,11],[214,142,6],[222,130,2]],p,x)+T([[70,196,20],[60,176,20],[96,164,20],[150,168,20],[176,186,20]],f,x),
  T([[96,190,30],[92,154,31],[112,118,29],[138,84,24]],p,x+`<path d="${tube([[122,204,20],[116,158,18],[136,122,16],[154,92,13]])}" fill="${q.l}"/><path d="M94 142H150M92 156H146M92 170H146M100 128H160M112 114H166" stroke="${mix(q.c,'#301030',.25)}" stroke-width="3" opacity=".7"/>`)+T([[40,196,16],[70,210,20],[120,212,22],[170,206,20],[186,192,12]],p,x+`<path d="M30 222C80 226 150 228 200 208V240H30Z" fill="${q.l}"/>`)]},
 ghost:{h:[140,92],t:[-22,-50],w:[90,118],v:[146,112],fly:1,s:[[88,76,-46],[76,104,-68],[70,132,-80]],go:(p,q,f,x)=>
  [T([[166,132,12],[194,130,13],[206,122,12]],f)+claws([[210,112,-140],[218,120,-100],[214,132,-70]],1.05),
  T([[136,84,50],[122,122,46],[102,160,30],[78,188,18],[48,196,9],[34,186,2]],p,x+`<path d="${tube([[150,156,26],[122,176,18],[86,196,8]])}" fill="${q.l}" opacity=".85"/>`)+T([[94,132,15],[96,162,14],[118,170,16]],p,x)+claws([[126,160,-120],[134,170,-90],[126,182,-55]],1.2)]},
 blob:{h:[126,106],t:[-24,-54],w:[62,116],v:[158,112],s:[[74,66,-40],[52,92,-62],[42,126,-80]],go:(p,q,f,x)=>
  [foot(154,214,f,1.2)+T([[184,140,16],[210,150,14],[214,166,14]],f)+claws([[210,178,10],[220,176,-20]],.9),
  form('M120 48C172 44 200 86 202 134C204 184 176 214 122 214C62 214 36 184 38 138C40 92 70 52 120 48Z',p.c,p.d,x+`<path d="M86 226C70 170 110 152 150 152C194 152 206 180 190 226Z" fill="${q.l}"/>`)+foot(86,215,p,1.35)+T([[52,130,19],[42,158,16],[62,174,17]],p,x)+claws([[64,186,10],[76,182,-24],[80,172,-60]],1)]}
};
const PAT={spots:q=>[[60,66,9],[146,72,8],[52,128,11],[150,130,9],[96,118,8],[70,170,9],[-20,-26,7],[-32,-4,5],[-6,-34,4],[112,60,8],[90,190,6]].map(a=>`<circle cx="${a[0]}" cy="${a[1]}" r="${a[2]}" fill="${q.c}"/><circle cx="${a[0]}" cy="${a[1]}" r="${a[2]*.5}" fill="${q.l}" opacity=".6"/>`).join(''),
 stripes:q=>`<path d="M30 120L74 134L34 142ZM40 92L88 112L48 112ZM28 156L72 162L34 174ZM100 90L112 130L118 92ZM74 92L88 146L92 96ZM-46-12L-20-6L-46 2ZM-30-46L-14-22L-14-48ZM-50 10L-26 10L-44 20ZM60 180L90 190L62 200Z" fill="${mix(q.d,'#1a0a30',.25)}"/>`};
/* st: 1 cría cabezona, 2 joven, 3 forma final */
function monSvg(sp,st){
 const s=SP[sp],p=EL[s.e[0]],q0=EL[s.e[1]||s.e[0]],q=s.e[1]?q0:{...p,c:mix(p.c,p.l,.35)},f={c:mix(p.c,'#1a0a40',.32),d:mix(p.d,'#1a0a40',.42),l:p.l},b=BODY[s.b],leg=s.r===3,baby=st===1,k=[0,.74,.9,1.02][st],hk=[0,1.42,1.12,1][st]*(s.b==='golem'?.88:.94),wk=[0,.42,.78,1.05][st]*(leg?1.12:1),wing=WING[s.e[1]||s.e[0]](q0),x=s.pat?PAT[s.pat](q):'';
 const wf={fuego:0,agua:0}[s.e[0]],[back,front]=b.go(p,q,f,x),W=st>1||s.e[1]||leg;
 const head=s.b==='blob'||s.b==='ghost',hx=b.h[0]-(baby&&!head?14:0),hy=b.h[1]+(baby&&!head?16:0);
 const col=s.eye==='angry'?(leg?'#ff2d2d':q0.c==='#7a4fc9'?'#d63cff':'#ffb100'):s.e[1]?q0.d:mix(p.d,'#103060',.4);
 const spikes=st>1?b.s.slice(0,st===3?9:2).map((a,i)=>at(a[0],a[1],(st===3?1.05:.7)*(1-i*.1)*(leg?1.25:1),SPK[s.e[1]||s.e[0]](q0),a[2])).join(''):'';
 const gem=st===3?at(b.h[0]-(head?-10:6),b.h[1]+(head?-46:s.b==='golem'?56:52),leg?1.25:.95,form('M0-13L10-3L6 11H-6L-10-3Z',mix(q0.l,'#ffffff',.3),q0.c,'<path d="M0-13L-3-2L-10-3Z" fill="#fff"/>',3)):'';
 const crown=leg?at(hx-2,hy-40,.95,form('M-26 10L-32-16L-15-3L-4-26L9-4L25-18L22 8C8 14-12 14-26 10Z','#ffe58a','#d98a12','<circle cx="-4" cy="2" r="5" fill="#ff3d5a"/>',3.4),-6):'';
 const aura=st===3?`<radialGradient id="au"><stop stop-color="${q0.l}" stop-opacity="${leg?.85:.45}"/><stop offset="1" stop-color="${q0.c}" stop-opacity="0"/></radialGradient><circle cx="120" cy="120" r="${leg?138:122}" fill="url(#au)"/>`:'';
 return`<svg viewBox="-24 -52 288 292" width="432" height="438">${aura}<radialGradient id="sh"><stop stop-color="#0a0424" stop-opacity=".55"/><stop offset="1" stop-color="#0a0424" stop-opacity="0"/></radialGradient><ellipse cx="116" cy="222" rx="${104*k}" ry="${15*k}" fill="url(#sh)"/><g transform="translate(${118-118*k} ${222-222*k-(b.fly?8:0)}) scale(${k})">${W?at(b.v[0],b.v[1],wk*.8,`<g opacity=".96">${wing}</g><g/>`,8,-wk*.8):''}${back}${W?at(b.w[0],b.w[1],wk,wing):''}${spikes}${head?at(hx+b.t[0],hy+b.t[1],baby?.75:1.05,TOP[s.e[0]](p)):''}${front}${at(hx,hy,hk,(head?'':at(b.t[0],b.t[1],baby?.55:st===2?.8:1,TOP[s.e[0]](p)))+HEAD[s.b](s,p,q,col,baby))}${crown}${gem}</g></svg>`;
}
const monster=(sp,st=3,cls='')=>asImg('m'+sp+'-'+st,'mon '+cls,()=>monSvg(sp,st));
const egg=(sp,cls='')=>asImg('h'+sp,'egg '+cls,()=>{const s=SP[sp],p=EL[s.e[0]],q=EL[s.e[1]||s.e[0]];
 return`<svg viewBox="-6 -8 112 132" width="224" height="264"><ellipse cx="50" cy="114" rx="36" ry="6" fill="#0a0424" opacity=".35"/>${[[24,108,-60],[76,108,60],[38,112,-24],[62,112,24]].map(a=>at(a[0],a[1],.7,SPK[s.e[1]||s.e[0]](q),a[2])).join('')}${form('M50 4C78 4 90 48 90 72C90 98 72 112 50 112C28 112 10 98 10 72C10 48 22 4 50 4Z',p.c,p.d,`<path d="M0 62L16 48L32 64L50 48L68 64L84 48L100 62V82L84 68L68 84L50 68L32 84L16 68L0 82Z" fill="${s.e[1]?q.c:p.l}"/><circle cx="34" cy="32" r="7" fill="${q.l}"/><circle cx="62" cy="24" r="5" fill="${q.l}"/><circle cx="50" cy="98" r="6" fill="${q.l}"/>`)}<path d="M26 34C28 22 34 14 42 12" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".75"/></svg>`});

/* Edificios (140x120, suelo en y≈88) */
const base=(c,d,x='')=>`<ellipse cx="70" cy="106" rx="66" ry="14" fill="#0a2a18" opacity=".3"/>`+form('M6 86C10 102 30 116 70 118C110 116 130 102 134 86Z',mix(d,'#8a7a90',.35),mix(d,'#1a0a30',.45),'<path d="M26 90L34 114M52 94L54 120M84 94L82 120M110 90L104 114" stroke="#1a0a30" stroke-width="3" opacity=".35"/>',4)+form('M6 85C6 66 40 57 70 57C100 57 134 66 134 85C134 101 104 109 70 109C36 109 6 101 6 85Z',c,d,x,4);
const DECO={
 fuego:()=>base('#a3564c','#6b2f3d')+form('M34 72L54 26C62 20 78 20 86 26L108 72C90 80 52 80 34 72Z','#7a3c47','#54263a','<path d="M54 26C60 34 58 50 64 56C70 50 72 60 78 48C80 38 82 34 86 26Z" fill="#ffb02e"/>',4)+`<ellipse cx="70" cy="26" rx="16" ry="5" fill="#ffe27a" stroke="${INK}" stroke-width="3"/>`,
 agua:()=>base('#f0d391','#c9a25e',`<ellipse cx="70" cy="84" rx="50" ry="20" fill="#2f9bf0"/><path d="M36 82q8-5 16 0t16 0M76 94q8-5 16 0t16 0" stroke="#a8ecff" stroke-width="3" fill="none"/>`)+form('M92 70C88 48 100 40 112 44C122 50 120 66 116 74Z','#8aa6b8','#5b7488','',4)+`<path d="M104 48C98 52 98 62 98 74" stroke="#d6f6ff" stroke-width="7" fill="none" stroke-linecap="round"/>`,
 planta:()=>base('#7fcf55','#3f9a4a')+`<path d="M38 72V52M100 74V46" stroke="#3d2010" stroke-width="10" stroke-linecap="round"/><path d="M38 72V52M100 74V46" stroke="#9a6238" stroke-width="6" stroke-linecap="round"/>`+form(ell(38,38,22,20),'#5cc44a','#2b8747','',4)+form(ell(100,30,26,23),'#5cc44a','#2b8747','<circle cx="92" cy="24" r="4" fill="#ff6b6b"/><circle cx="108" cy="34" r="4" fill="#ff6b6b"/>',4),
 tierra:()=>base('#d9a066','#9c6238')+form('M24 74L30 40L46 30L58 48L60 76Z','#c08a58','#85532f','<path d="M20 52H64" stroke="#e8bd86" stroke-width="5"/>',4)+form('M84 74L86 24L102 16L116 30L118 74Z','#c08a58','#85532f','<path d="M80 40H122M80 56H122" stroke="#e8bd86" stroke-width="5"/>',4),
 rayo:()=>base('#8b93b8','#565c86')+form('M96 74L92 40H110L106 74Z','#c7cde6','#7d86b0','',4)+form(ell(101,30,15),'#ffcf24','#e08a00','',4)+form('M40 74L52 48L40 48L56 16L50 38L64 38L46 74Z','#ffcf24','#e08a00','',4),
 hielo:()=>base('#e4f8ff','#8fcbea')+form('M26 74L30 44L42 30L52 46L52 76Z','#bdf0fa','#5fb5de','',4)+form('M88 74L86 34L100 12L114 34L114 74Z','#bdf0fa','#5fb5de','<path d="M100 12V74" stroke="#fff" stroke-width="4"/>',4),
 sombra:()=>base('#6c5a96','#3e2c6b')+form('M90 74L94 30L102 8L112 30L116 74Z','#54408f','#33235f','<rect x="98" y="38" width="9" height="14" rx="4" fill="#ff9ee0"/>',4)+form('M28 74C24 56 34 52 32 34C46 42 54 56 50 74Z','#54408f','#33235f','',4),
 luz:()=>base('#fff3cf','#e3bd78')+form('M28 38L70 12L112 38Z','#fff9e6','#e8c37e','<circle cx="68" cy="30" r="6" fill="#ffb02e"/>',4)+[36,58,82,104].map(x=>form(`M${x-6} 40H${x+6}V72H${x-6}Z`,'#fff9e6','#e8c37e','',4)).join(''),
 granja:(ready,grow)=>base('#8a5a3c','#5f3a2c','<path d="M20 82H124M14 94H128M30 104H112" stroke="#6b4230" stroke-width="5"/>')+form('M78 70V38L98 20L118 38V70Z','#ef5350','#b32b3c','<rect x="90" y="48" width="16" height="24" fill="#fff"/><path d="M90 48L106 72M106 48L90 72" stroke="#b32b3c" stroke-width="3"/>',4)+(grow?[[26,84],[46,80],[36,98],[60,96],[84,100]].map(([x,y])=>`<path d="M${x} ${y}v-${ready?12:7}m0 3l-6-5m6 3l6-5" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M${x} ${y}v-${ready?12:7}m0 3l-6-5m6 3l6-5" stroke="#8be05a" stroke-width="3.5" stroke-linecap="round"/>${ready?`<circle cx="${x}" cy="${y-14}" r="6" fill="#ff5d8f" stroke="${INK}" stroke-width="3"/>`:''}`).join(''):''),
 nido:()=>base('#ffc2cf','#e07f9c')+`<path d="M70 74V44" stroke="#3d2010" stroke-width="14" stroke-linecap="round"/><path d="M70 74V44" stroke="#9a6238" stroke-width="10" stroke-linecap="round"/>`+form('M70 66C40 48 26 34 32 18C38 2 60 2 70 18C80 2 102 2 108 18C114 34 100 48 70 66Z','#ff6f91','#c93a68','<circle cx="46" cy="22" r="6" fill="#ffd0dc"/>',4)+form('M36 82C36 74 104 74 104 82C104 98 90 102 70 102C50 102 36 98 36 82Z','#e0b070','#a87440','<path d="M34 86L106 94M36 96L104 82" stroke="#a87440" stroke-width="3"/>',4),
 incubadora:()=>base('#c9d6f2','#8795c4')+form('M36 72H104L98 98H42Z','#7a86c0','#4c5590','',4)+`<path d="M42 72C38 10 102 10 98 72Z" fill="#d6fbff" opacity=".55"/><path d="M42 72C38 10 102 10 98 72" fill="none" stroke="${INK}" stroke-width="4"/><path d="M52 58C52 44 58 34 66 30" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="58" cy="86" r="4" fill="#7dff9a"/><circle cx="70" cy="86" r="4" fill="#ffcf24"/><circle cx="82" cy="86" r="4" fill="#ff6f6f"/>`
};
const building=(k,...a)=>asImg('b'+k+a.join(),'bld',()=>`<svg viewBox="0 -4 140 126" width="420" height="378">${DECO[k](...a)}</svg>`);

/* Iconos 24x24 */
const S2=`stroke="${INK}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
const IC={
 gold:`<circle cx="12" cy="12" r="10" fill="#ffc52e" ${S2}/><circle cx="12" cy="12" r="6" fill="#ffe27a"/><path d="M12 8v8" stroke="#c97a00" stroke-width="3" stroke-linecap="round"/>`,
 food:`<path d="M12 7C4 3 1 11 5 17c2 4 5 5 7 3c2 2 5 1 7-3c4-6 1-14-7-10Z" fill="#ff5d6c" ${S2}/><path d="M12 7c0-3 2-5 5-5c0 3-2 5-5 5Z" fill="#7ed957" ${S2}/>`,
 gem:`<path d="M6 3H18L23 10L12 22L1 10Z" fill="#4fd8e8" ${S2}/><path d="M1 10H23M8 10L12 21L16 10L12 3Z" fill="#b8f7ff" ${S2}/>`,
 star:`<path d="M12 1.5L15.3 8.6L23 9.6L17.3 14.9L18.8 22.5L12 18.7L5.2 22.5L6.7 14.9L1 9.6L8.7 8.6Z" fill="#ffc52e" ${S2}/>`,
 star0:`<path d="M12 1.5L15.3 8.6L23 9.6L17.3 14.9L18.8 22.5L12 18.7L5.2 22.5L6.7 14.9L1 9.6L8.7 8.6Z" fill="#cbbfe0" ${S2}/>`,
 lock:`<path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="${INK}" stroke-width="3"/><rect x="4" y="11" width="16" height="11" rx="3" fill="#cbbfe0" ${S2}/>`,
 isla:`<path d="M2 17C2 13 7 12 12 12s10 1 10 5s-5 5-10 5S2 21 2 17Z" fill="#7fcf55" ${S2}/><path d="M12 15V7" stroke="${INK}" stroke-width="3"/><path d="M12 8C8 9 4 8 4 5c4-2 7 0 8 3c1-4 5-6 8-3c0 3-4 4-8 3Z" fill="#3f9a4a" ${S2}/>`,
 monstruos:`<path d="M4 7L4 1L9 4H15L20 1V7C23 13 21 22 12 22S1 13 4 7Z" fill="#a06be8" ${S2}/><circle cx="8.500" cy="11" r="2.300" fill="#fff"/><circle cx="15.500" cy="11" r="2.300" fill="#fff"/><path d="M8 16q4 4 8 0" fill="none" ${S2}/>`,
 batalla:`<path d="M3 2L15 14M21 2L9 14" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M3 2L15 14M21 2L9 14" stroke="#e8f0ff" stroke-width="2.500" stroke-linecap="round"/><path d="M12 18L18 12M12 18L6 12" stroke="${INK}" stroke-width="2"/><path d="M17 16L21 21M7 16L3 21M13 17L19 11M11 17L5 11" stroke="#ff8a3a" stroke-width="3.500" stroke-linecap="round"/>`,
 tienda:`<path d="M3 10V21H21V10" fill="#fff" ${S2}/><path d="M9 21V14H15V21" fill="#ffc52e" ${S2}/><path d="M3 3H21L23 9C22 12 18 12 17 9C16 12 13 12 12 9C11 12 8 12 7 9C6 12 2 12 1 9Z" fill="#ff5d6c" ${S2}/>`,
 misiones:`<path d="M5 3H20V18C20 21 18 22 16 22H6C4 22 3 20 3 18H15" fill="#fff0c8" ${S2}/><path d="M9 8H16M9 12H16" ${S2}/>`,
 snd:`<path d="M3 9H7L13 4V20L7 15H3Z" fill="#fff" ${S2}/><path d="M16 8q3 4 0 8M19 5q5 7 0 14"  fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`,
 mute:`<path d="M3 9H7L13 4V20L7 15H3Z" fill="#cbbfe0" ${S2}/><path d="M16 9L22 15M22 9L16 15" stroke="#ff8a92" stroke-width="3" stroke-linecap="round"/>`,
 clock:`<circle cx="12" cy="12" r="10" fill="#fff" ${S2}/><path d="M12 6V12L16 14" fill="none" ${S2}/>`,
 fuego:`<path d="M12 1C14 6 20 9 20 15a8 8 0 0 1-16 0C4 11 7 10 8 6c2 1 3 3 3 5c2-3 2-6 1-10Z" fill="#fff"/>`,
 agua:`<path d="M12 1C16 7 20 11 20 15.500a8 7.500 0 0 1-16 0C4 11 8 7 12 1Z" fill="#fff"/>`,
 planta:`<path d="M21 3C8 2 2 9 5 17L2 22L5 21L7 19C16 21 21 14 21 3Z" fill="#fff"/><path d="M6 18L15 9" stroke="#2b8747" stroke-width="2"/>`,
 tierra:`<path d="M1 21L9 5L13 12L16 8L23 21Z" fill="#fff"/>`,
 rayo:`<path d="M14 1L4 14H11L9 23L20 9H13Z" fill="#fff"/>`,
 hielo:`<path d="M12 1V23M2.500 6.500L21.500 17.500M21.500 6.500L2.500 17.500M9 3L12 6L15 3M9 21L12 18L15 21" stroke="#fff" stroke-width="2.800" stroke-linecap="round" fill="none"/>`,
 sombra:`<path d="M15 2A10 10 0 1 0 22 16A9 9 0 0 1 15 2Z" fill="#fff"/>`,
 luz:`<circle cx="12" cy="12" r="5" fill="#fff"/><path d="M12 1V4M12 20V23M1 12H4M20 12H23M4 4L6.500 6.500M17.500 17.500L20 20M20 4L17.500 6.500M6.500 17.500L4 20" stroke="#fff" stroke-width="2.800" stroke-linecap="round"/>`
};
const ic=(k,c='')=>`<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
const DARKEL={rayo:'#d98a00',hielo:'#3f97cf',luz:'#cf8d2c',fuego:'#e24e23',agua:'#1f7fd6',planta:'#36963c',tierra:'#9c6238',sombra:'#6a3fb8'};
const elb=(e,txt)=>`<span class="el" style="background:${DARKEL[e]}" title="${EL[e].n}">${ic(e)}${txt?EL[e].n:''}</span>`;

const cloud=(x,y,k,o=1)=>`<g transform="translate(${x} ${y}) scale(${k})" opacity="${o}"><path d="M0 22C-14 6 6-6 18 2C24-16 50-14 54 4C70-2 86 14 72 24Z" fill="#a9d4f5"/><path d="M0 18C-10 6 8-4 18 2C24-14 50-12 54 4C68-2 82 12 70 18C50 12 24 24 0 18Z" fill="#fff"/></g>`;
const lg=(i,...c)=>`<linearGradient id="${i}" x2="0" y2="1">${c.map((x,k)=>`<stop offset="${k/(c.length-1)}" stop-color="${x}"/>`).join('')}</linearGradient>`;
const tree=(x,y,k,c='#58c13e',d='#1f7a3a')=>at(x,y,k,`<ellipse cx="4" cy="2" rx="22" ry="6" fill="#0a3018" opacity=".35"/>`+form('M-5 2L-3-22H4L7 2Z','#a8703e','#5e341c','',3)+form('M-24-22C-32-40-14-48-10-58C0-72 18-62 18-50C34-44 30-22 16-18C4-10-14-12-24-22Z',c,d,'<path d="M-14-40q8-8 16-2M-4-26q9-7 18-1" stroke="#e8ff9a" stroke-width="3" fill="none" opacity=".5"/>',3.6));
const pine=(x,y,k,c,d)=>at(x,y,k,form('M-4 2V-12H5V2Z','#7a4a30','#3f2218','',3)+form('M0-78L16-50H9L24-28H14L28-8H-28L-14-28H-24L-9-50H-16Z',c,d,'',3.4));
const rock=(x,y,k,c='#a9a3b8',d='#5d5674')=>at(x,y,k,form('M-24 4L-20-14L-4-24L14-18L24 4Z',c,d,'<path d="M-20-14L-6-8L-4-24M-6-8L-2 4" stroke="#fff" stroke-width="2" opacity=".4" fill="none"/>',3));
const flower=(x,y,c)=>`<g stroke="#7a2050" stroke-width=".6"><circle cx="${x-3}" cy="${y}" r="3" fill="${c}"/><circle cx="${x+3}" cy="${y}" r="3" fill="${c}"/><circle cx="${x}" cy="${y-3}" r="3" fill="${c}"/><circle cx="${x}" cy="${y+3}" r="3" fill="${c}"/></g><circle cx="${x}" cy="${y}" r="2" fill="#ffe45c"/>`;
/* Terraza de hierba con acantilado: y es el borde superior */
const terrace=(y,h,a,b)=>{const x0=14+a,x1=386-b,m=y+h,top=`M${x0} ${y+34}C${x0+10} ${y} ${x0+70} ${y+6} 200 ${y}C${x1-70} ${y+6} ${x1-10} ${y} ${x1} ${y+34}V${m-34}C${x1-6} ${m-6} ${x1-60} ${m-8} 200 ${m}C${x0+60} ${m-8} ${x0+6} ${m-6} ${x0} ${m-34}Z`;
 return`<path d="M${x0} ${m-40}C${x0+4} ${m+30} ${x0+30} ${m+34} ${x0+52} ${m+46}L${x0+86} ${m+30}L${x0+120} ${m+52}L200 ${m+38}L${x1-120} ${m+54}L${x1-84} ${m+32}L${x1-50} ${m+46}C${x1-26} ${m+30} ${x1-2} ${m+30} ${x1} ${m-40}Z" fill="url(#gr)" stroke="#3a1c22" stroke-width="2.5"/><path d="M${x0+30} ${m}l6 30M${x0+74} ${m+4}l-3 24M${x0+118} ${m+4}l4 34M200 ${m+6}l-4 26M${x1-110} ${m+6}l-4 36M${x1-66} ${m+4}l3 24M${x1-28} ${m}l-6 28" stroke="#3a1c22" stroke-width="4" opacity=".35"/><path d="${top}" transform="translate(0 7)" fill="#2c7d35"/><path d="${top}" fill="url(#gg)" stroke="#2a6b2c" stroke-width="2"/><path d="${top}" fill="none" stroke="#e4ff94" stroke-width="3" opacity=".55" transform="translate(0 3)"/>`};
const SCENE=asImg('isla','land',()=>`<svg viewBox="0 0 400 760" width="800" height="1520" preserveAspectRatio="none"><defs>${lg('gs','#1e7fdc','#4db4f2','#b6e9fb','#6fc4ee')}${lg('gg','#b4ea55','#5cb83a')}${lg('gr','#c08a5e','#6a3b38','#3f2440')}${lg('gf','#ffffff','#7fd6ff')}</defs><rect width="400" height="760" fill="url(#gs)"/><circle cx="340" cy="40" r="80" fill="#fff" opacity=".12"/><circle cx="340" cy="40" r="50" fill="#fff" opacity=".2"/><circle cx="340" cy="40" r="26" fill="#fffbd6"/>
${cloud(14,34,1.1)}${cloud(180,20,.8,.9)}${cloud(-20,96,.8,.8)}${cloud(330,100,1,.9)}<g opacity=".75">${at(62,92,.5,`<path d="M-60 0L-30 50L0 70L34 44L60 0Z" fill="#7a5a86"/><ellipse rx="62" ry="14" fill="#7fcf6a"/>`)+at(318,80,.36,`<path d="M-60 0L-30 50L0 70L34 44L60 0Z" fill="#7a5a86"/><ellipse rx="62" ry="14" fill="#7fcf6a"/>`)}</g>
${terrace(126,110,22,22)}${terrace(248,132,0,0)}${terrace(368,130,4,2)}${terrace(484,130,0,4)}${terrace(592,116,10,8)}
<g fill="none" stroke-linecap="round"><path d="M200 214C196 260 206 300 200 350M200 350C204 400 194 430 200 460M200 460C196 520 206 540 200 575M200 575V690" stroke="#c79a5a" stroke-width="21"/><path d="M200 214C196 260 206 300 200 350M200 350C204 400 194 430 200 460M200 460C196 520 206 540 200 575M200 575V690" stroke="#f0d596" stroke-width="16"/><path d="M200 224V690" stroke="#c79a5a" stroke-width="3" stroke-dasharray="4 13" opacity=".7"/></g>
<path d="M4 720C40 700 60 736 100 730S180 742 220 734S300 736 340 726S390 716 404 722V760H-4Z" fill="#fff" opacity=".85"/><path d="M376 330C392 336 392 350 392 380V520H380V380Z" fill="url(#gf)" opacity=".9"/><path d="M384 346V516" stroke="#fff" stroke-width="3" stroke-dasharray="20 10"/>${cloud(350,508,.9)}${cloud(-34,470,.9,.95)}${cloud(-30,690,1.2)}${cloud(300,700,1.4)}
${tree(36,170,.62)}${tree(362,176,.7)}${tree(200,162,.5,'#7ad14a','#2f8f3a')}${tree(26,302,.5)}${tree(136,268,.42)}${pine(376,296,.45,'#3fae4a','#14603a')}${rock(268,266,.5)}${tree(262,400,.45)}${rock(136,398,.45)}${pine(24,416,.42,'#3fae4a','#14603a')}${tree(138,512,.42)}${tree(376,632,.5)}${rock(266,512,.5)}${pine(136,628,.45,'#3fae4a','#14603a')}${tree(266,630,.45)}
${[[60,214,'#ff7fb6'],[90,224,'#fff'],[320,224,'#ffb03a'],[250,226,'#ff7fb6'],[130,356,'#fff'],[270,360,'#ff7fb6'],[30,352,'#ffb03a'],[128,470,'#ff7fb6'],[274,474,'#fff'],[366,474,'#ffb03a'],[132,588,'#ffb03a'],[270,590,'#ff7fb6'],[34,696,'#fff'],[364,690,'#ff7fb6']].map(a=>flower(...a)).join('')}</svg>`);
const HILL=['M0 210C60 190 100 170 150 200C220 230 300 160 400 196V400H0Z','M0 240L70 140L110 180L176 70L196 86L214 80L236 74L300 200L340 160L400 230V400H0Z','M0 240L60 150L110 200L190 80L270 200L320 130L400 230V400H0Z','M0 210C10 120 60 110 80 160C100 90 160 90 180 160C200 100 260 90 280 160C300 100 370 100 400 190V400H0Z'];
const arena=w=>asImg('w'+w,'land',()=>{const W=WORLD[w],D='#150a30',dk=mix(W.near,D,.35),deco=[
 ()=>[tree(26,330,1.3,'#4fc24a','#176b48'),tree(376,322,1.2,'#4fc24a','#176b48'),rock(330,350,.8),rock(70,352,.7)],
 ()=>[rock(28,340,2,'#a0555a','#43182c'),rock(372,336,2.1,'#a0555a','#43182c'),at(80,350,1.2,SPK.fuego(EL.fuego)),at(326,348,1.2,SPK.fuego(EL.fuego)),at(98,352,.8,SPK.fuego(EL.fuego))],
 ()=>[pine(30,344,1.3,'#dff4ff','#4d93bd'),pine(76,336,.9,'#dff4ff','#4d93bd'),pine(372,342,1.4,'#dff4ff','#4d93bd'),at(318,348,1.3,SPK.hielo(EL.hielo)),at(336,350,.9,SPK.hielo(EL.hielo),20)],
 ()=>[pine(24,350,1.8,'#5a3f9e','#1d1244'),pine(84,336,1.1,'#5a3f9e','#1d1244'),pine(376,348,1.9,'#5a3f9e','#1d1244'),pine(320,334,1.1,'#5a3f9e','#1d1244'),at(112,352,.8,SPK.luz({c:'#b9ff6a',l:'#f0ffb0',d:'#3f9a4a'}))]][w]();
 return`<svg viewBox="0 0 400 640" width="800" height="1280" preserveAspectRatio="xMidYMid slice"><defs>${lg('s',mix(W.sky[0],'#0a1a60',.25),W.sky[0],W.sky[1])}${lg('f',mix(W.far,'#ffffff',.25),W.far)}${lg('m',W.mid,mix(W.mid,D,.35))}${lg('n',mix(W.near,'#ffffff',.25),W.near,dk)}<radialGradient id="v" cy=".52" r=".72"><stop offset=".55" stop-color="${D}" stop-opacity="0"/><stop offset="1" stop-color="${D}" stop-opacity=".62"/></radialGradient><radialGradient id="u"><stop stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect width="400" height="640" fill="url(#s)"/><circle cx="290" cy="110" r="150" fill="url(#u)" opacity=".7"/><path d="M290 110L60 640H170ZM290 110L250 640H350ZM290 110L-60 400L0 520Z" fill="#fff" opacity=".09"/>${cloud(20,80,1.3,.75)}${cloud(210,150,.9,.5)}
<path d="${HILL[w]}" fill="url(#f)"/><path d="${HILL[w]}" fill="none" stroke="#fff" stroke-width="3" opacity=".35"/>${w===1?'<path d="M176 70L196 86L214 80L236 74L246 96L226 120L214 104L204 150L190 108L166 90Z" fill="#ff7a2a"/><path d="M196 84L214 80L212 100L204 134L196 100Z" fill="#ffe27a"/>':w===2?'<path d="M190 80L158 128L182 118L194 138L206 120L226 134Z M60 150L40 180L60 172L76 184Z" fill="#fff"/>':w===0?'<path d="M0 262H400V300H0Z" fill="#2f9fe0"/><path d="M20 272h60M130 280h90M260 270h80" stroke="#fff" stroke-width="3" opacity=".6"/>':''}
<path d="M0 270C80 236 130 286 210 262C290 240 340 276 400 250V460H0Z" fill="url(#m)"/>${w===3?[70,150,230,300].map((x,i)=>pine(x,290,.8+i%2*.3,'#46328a','#22164f')).join(''):''}<path d="M0 330C100 304 300 304 400 330V640H0Z" fill="url(#n)"/>${deco.join('')}
<g><ellipse cx="200" cy="474" rx="192" ry="96" fill="${mix(W.near,D,.3)}" opacity=".5"/><ellipse cx="200" cy="468" rx="186" ry="90" fill="${mix(W.near,'#ffffff',.22)}" opacity=".55"/><ellipse cx="200" cy="468" rx="150" ry="68" fill="none" stroke="${mix(W.near,D,.25)}" stroke-width="4" opacity=".45"/><path d="M200 400L252 492L148 492ZM200 536L148 444H252Z" fill="none" stroke="${mix(W.near,D,.25)}" stroke-width="3" opacity=".35"/></g>
${rock(14,600,2.2,mix(W.mid,'#ffffff',.2),mix(W.mid,D,.6))}${rock(390,612,2.5,mix(W.mid,'#ffffff',.2),mix(W.mid,D,.6))}<rect width="400" height="640" fill="url(#v)"/></svg>`});
