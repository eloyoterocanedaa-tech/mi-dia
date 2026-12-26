/* Dibujos: todos los monstruos, edificios e iconos se generan aquí en SVG. */
const INK='#2b1747';let uid=0;
/* Una forma con luz desde arriba a la izquierda: base oscura, color desplazado y borde */
const form=(p,c,d,extra='',w=5)=>{const i='k'+uid++;return`<clipPath id="${i}"><path d="${p}"/></clipPath><path d="${p}" fill="${d}"/><g clip-path="url(#${i})"><path d="${p}" fill="${c}" transform="translate(-9 -8)"/>${extra}</g><path d="${p}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`};
const ell=(x,y,a,b=a)=>`M${x-a} ${y}a${a} ${b} 0 1 0 ${a*2} 0a${a} ${b} 0 1 0 ${-a*2} 0Z`;
const both=s=>s+`<g transform="scale(-1 1)">${s}</g>`;
const at=(x,y,k,s)=>`<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;

const TOP={
 fuego:p=>form('M-24 8C-34-16-14-22-16-48C-2-40 0-30 4-22C10-30 8-40 16-46C18-26 34-14 24 8Z',p.c,p.d,`<path d="M-11 10C-16-6-4-10-2-22C6-12 14-4 10 10Z" fill="${p.l}"/>`),
 agua:p=>form('M-20 8C-22-18-8-42 24-48C12-32 24-14 20 8Z',p.c,p.d,`<path d="M-8 8C-8-12 0-26 14-38M4 8C4-8 8-16 14-24" stroke="${p.l}" stroke-width="4" fill="none"/>`),
 planta:p=>form('M0 6C-8-20-34-32-46-24C-42-6-20 6 0 6Z',p.c,p.d)+form('M0 6C2-26 26-44 44-38C44-16 24 4 0 6Z',p.c,p.d,`<path d="M2 4C14-10 26-22 38-32" stroke="${p.l}" stroke-width="3" fill="none"/>`),
 tierra:p=>both(form('M12 6C14-10 28-30 46-36C48-16 42 4 32 14Z',p.l,p.c)),
 rayo:p=>both(form('M10 8L22-22L16-24L42-54L34-30L42-28L24 10Z',p.c,p.d)),
 hielo:p=>form('M-34 10L-32-20L-20-30L-10 8Z',p.c,p.d)+form('M34 10L32-20L20-30L10 8Z',p.c,p.d)+form('M-13 10L-14-34L0-52L14-34L13 10Z',p.l,p.c,`<path d="M0-52V10" stroke="${p.c}" stroke-width="3"/>`),
 sombra:p=>both(form('M12 8C10-14 26-22 28-50C48-34 52-6 32 14Z',p.l,p.c)),
 luz:p=>`<ellipse cx="0" cy="-26" rx="32" ry="10" fill="none" stroke="${INK}" stroke-width="13"/><ellipse cx="0" cy="-26" rx="32" ry="10" fill="none" stroke="#ffd23f" stroke-width="6"/>`
};
const BACK={
 fuego:p=>both(form('M20 20C40 10 46-18 40-44C60-36 62-20 64-10C74-20 76-34 74-46C98-20 92 30 30 40Z',p.c,p.d,`<path d="M20 34C48 26 58 8 58-4C74 8 74 40 30 44Z" fill="${p.l}"/>`)),
 agua:p=>both(form('M24 0C50-34 76-40 96-34C86-22 92-10 98 0C86 4 84 14 86 24C66 22 44 30 26 30Z',p.c,p.d,`<path d="M28 8L88-28M30 16L92 0M30 24L80 20" stroke="${p.l}" stroke-width="4"/>`)),
 planta:p=>both(form('M20 20C30-24 66-46 96-40C98-8 70 28 20 26Z',p.c,p.d,`<path d="M22 22C46 6 66-14 90-34M50 2L52-22M62-8L82-10" stroke="${p.l}" stroke-width="4" fill="none"/>`)+form('M24 26C50 14 78 22 90 40C66 52 40 46 24 30Z',p.c,p.d)),
 tierra:p=>both(form('M22 10L34-30L58-36L70-12L88-14L92 14L66 36L26 36Z',p.c,p.d,`<path d="M34-30L48-6L70-12M48-6L46 36" stroke="${p.l}" stroke-width="3" fill="none"/>`)),
 rayo:p=>both(form('M20 6L62-44L58-20L94-34L76-4L98 0L60 18L74 30L24 32Z',p.c,p.d,`<path d="M20 24L56-10L64 4L30 34Z" fill="${p.l}"/>`)),
 hielo:p=>both(form('M20 8L58-48L70-40L46 14Z',p.l,p.c)+form('M24 18L88-18L96-4L44 30Z',p.c,p.d)+form('M24 26L82 24L84 36L34 42Z',p.l,p.c)),
 sombra:p=>both(form('M18 16C28-24 50-48 82-54C80-40 96-20 98 4C86-4 78 0 74 14C62 4 52 10 48 26C38 18 28 22 22 30Z',p.c,p.d,`<path d="M22 20L82-54M22 20L74 14M22 20L48 26" stroke="${INK}" stroke-width="3" opacity=".5"/>`)),
 luz:p=>both(form('M18 20C26-26 60-54 96-50C98-38 92-30 88-26C96-24 94-10 82-6C88 0 80 12 68 12C68 22 40 34 22 30Z',p.l,p.c,`<path d="M88-26C70-24 56-16 46-6M82-6C70-6 58 0 50 6" stroke="${p.d}" stroke-width="3" fill="none"/>`))
};
/* Cuerpos: h=[x,y] cima de la cabeza, f=[x,y] cara, w=separación de ojos, k=centro de la espalda */
const BODY={
 blob:{h:[100,56],f:[100,104],w:23,k:[100,112],go:(p,q,x)=>form(ell(72,176,22,13),p.c,p.d)+form(ell(128,176,22,13),p.c,p.d)+form('M100 48C150 48 170 98 166 136C162 170 134 178 100 178C66 178 38 170 34 136C30 98 50 48 100 48Z',p.c,p.d,x+`<ellipse cx="98" cy="160" rx="40" ry="28" fill="${q.l}"/>`)+form('M160 118C178 114 186 132 174 142C168 146 160 142 158 136Z',p.c,p.d)+form('M40 118C22 114 14 132 26 142C32 146 40 142 42 136Z',p.c,p.d)},
 beast:{h:[100,46],f:[100,88],w:22,k:[100,116],go:(p,q,x)=>form('M54 130C54 104 146 104 146 130L148 166C148 176 52 176 52 166Z',p.c,p.d,x+`<ellipse cx="100" cy="150" rx="28" ry="30" fill="${q.l}"/>`)+form('M50 142H80V170C80 184 46 184 46 172Z',p.c,p.d)+form('M150 142H120V170C120 184 154 184 154 172Z',p.c,p.d)+form('M48 70C28 58 22 78 34 96C40 104 50 102 54 98Z',p.c,p.d)+form('M152 70C172 58 178 78 166 96C160 104 150 102 146 98Z',p.c,p.d)+form('M100 40C140 40 156 66 154 92C152 122 128 130 100 130C72 130 48 122 46 92C44 66 60 40 100 40Z',p.c,p.d,x+`<ellipse cx="99" cy="116" rx="30" ry="18" fill="${q.l}"/>`)+`<path d="M92 103H108L100 111Z" fill="${INK}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`},
 dragon:{h:[100,34],f:[100,70],w:20,k:[100,112],go:(p,q,x)=>form('M128 150C160 160 176 150 172 128C184 122 192 134 188 150C182 178 146 184 120 174Z',p.c,p.d)+form(ell(70,174,21,13),p.c,p.d)+form(ell(130,174,21,13),p.c,p.d)+form('M100 84C136 84 146 118 144 146C142 172 122 178 100 178C78 178 58 172 56 146C54 118 64 84 100 84Z',p.c,p.d,x+`<path d="M100 100C124 104 128 130 124 178H76C72 130 76 104 100 100Z" fill="${q.l}"/><path d="M70 132H130M70 148H130M70 164H130" stroke="${q.c}" stroke-width="3.5"/>`)+form('M136 114C152 112 160 128 152 140C144 146 134 138 132 130Z',p.c,p.d)+form('M64 114C48 112 40 128 48 140C56 146 66 138 68 130Z',p.c,p.d)+form('M100 30C132 30 146 50 142 72C150 92 134 110 100 110C66 110 50 92 58 72C54 50 68 30 100 30Z',p.c,p.d,x+`<ellipse cx="98" cy="102" rx="38" ry="17" fill="${q.l}"/>`)+`<path d="M90 89v3M110 89v3" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`},
 bird:{h:[100,48],f:[100,88],w:23,k:[100,108],beak:1,go:(p,q,x)=>`<path d="M80 168V184M70 186H90M120 168V184M110 186H130" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M80 168V184M70 186H90M120 168V184M110 186H130" stroke="#ffb03a" stroke-width="3.5" stroke-linecap="round"/>`+form('M100 42C142 42 158 82 156 118C154 156 130 172 100 172C70 172 46 156 44 118C42 82 58 42 100 42Z',p.c,p.d,x+`<path d="M100 116C130 112 142 130 136 172H64C58 130 70 112 100 116Z" fill="${q.l}"/><path d="M84 138q8 8 16 0q8 8 16 0M76 152q8 8 16 0q8 8 16 0q8 8 16 0" stroke="${q.c}" stroke-width="3.5" fill="none"/>`)+form('M150 94C178 100 184 130 170 152C162 148 158 140 156 146C150 138 148 120 146 110Z',p.c,p.d)+form('M50 94C22 100 16 130 30 152C38 148 42 140 44 146C50 138 52 120 54 110Z',p.c,p.d)},
 golem:{h:[100,48],f:[100,82],w:20,k:[100,96],go:(p,q,x)=>form('M56 150H92V182H52Z',p.c,p.d)+form('M144 150H108V182H148Z',p.c,p.d)+form('M62 44L138 44L162 76L156 150L136 164L64 164L44 150L38 76Z',p.c,p.d,x+`<path d="M70 118L132 118L126 152L76 152Z" fill="${q.l}"/><path d="M86 118L92 134L84 152M114 118L108 132L118 152" stroke="${q.d}" stroke-width="3" fill="none"/>`)+form('M160 84L184 92L192 134L180 158L154 154L150 128L160 118Z',p.c,p.d)+form('M40 84L16 92L8 134L20 158L46 154L50 128L40 118Z',p.c,p.d)},
 serpent:{h:[100,34],f:[100,72],w:20,k:[100,86],go:(p,q,x)=>form('M150 156C176 152 186 134 178 118C192 122 198 146 186 162C176 176 156 176 146 172Z',q.c,q.d)+form(ell(100,162,62,20),p.c,p.d,x)+form(ell(98,142,46,18),p.c,p.d,x)+form('M76 96H124C130 116 134 134 128 146C112 156 88 156 72 146C66 134 70 116 76 96Z',p.c,p.d,`<path d="M88 90H112V152H88Z" fill="${q.l}"/><path d="M86 114H114M86 126H114M86 138H114" stroke="${q.c}" stroke-width="3.5"/>`)+form('M100 30C138 30 160 58 154 84C148 104 126 112 100 112C74 112 52 104 46 84C40 58 62 30 100 30Z',p.c,p.d,x+`<ellipse cx="98" cy="102" rx="34" ry="14" fill="${q.l}"/>`)},
 ghost:{h:[100,40],f:[100,88],w:23,k:[100,108],fly:1,go:(p,q,x)=>form('M100 34C146 34 160 74 158 112C156 144 166 156 150 166C138 170 134 154 124 160C114 168 112 178 100 176C88 178 86 166 76 160C66 154 60 170 50 166C34 156 44 144 42 112C40 74 54 34 100 34Z',p.c,p.d,x+`<ellipse cx="98" cy="136" rx="32" ry="24" fill="${q.l}"/>`)+form('M152 104C174 92 188 106 178 118C170 126 158 128 154 124Z',p.c,p.d)+form('M48 104C26 92 12 106 22 118C30 126 42 128 46 124Z',p.c,p.d)},
 cat:{h:[100,50],f:[100,88],w:23,k:[100,120],go:(p,q,x)=>form('M130 164C166 168 172 140 160 122C154 108 172 98 180 112C194 142 182 184 134 180Z',p.c,p.d)+form('M100 112C130 112 140 142 138 164C136 180 64 180 62 164C60 142 70 112 100 112Z',p.c,p.d,x+`<ellipse cx="99" cy="150" rx="22" ry="28" fill="${q.l}"/>`)+form(ell(80,176,16,9),p.c,p.d)+form(ell(120,176,16,9),p.c,p.d)+form('M54 78L42 22L88 46Z',p.c,p.d,`<path d="M60 66L50 36L76 50Z" fill="${q.l}"/>`)+form('M146 78L158 22L112 46Z',p.c,p.d,`<path d="M140 66L150 36L124 50Z" fill="${q.l}"/>`)+form('M100 42C142 42 158 66 156 90C154 118 130 126 100 126C70 126 46 118 44 90C42 66 58 42 100 42Z',p.c,p.d,x)+`<path d="M40 96L22 92M40 106L24 110M160 96L178 92M160 106L176 110" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M94 102H106L100 108Z" fill="${INK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`}
};
const PAT={spots:q=>[[60,66,9],[146,72,8],[52,128,10],[150,130,9],[128,56,6],[70,50,5]].map(a=>`<circle cx="${a[0]}" cy="${a[1]}" r="${a[2]}" fill="${q.c}"/>`).join(''),
 stripes:q=>`<path d="M36 74L66 82L36 92ZM164 74L134 82L164 92ZM34 118L62 126L34 136ZM166 118L138 126L166 136ZM88 28L100 60L112 28Z" fill="${q.d}"/>`};
function face(b,s,iris,st){
 const[x,y]=b.f,w=b.w,big=(s.eye==='big'?15:13)*(st===1?1.12:1),dark='#24123d';
 const eye=(ex,r)=>`<circle cx="${ex}" cy="${y}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="4"/><circle cx="${ex}" cy="${y+1}" r="${r*.68}" fill="${iris}"/><circle cx="${ex}" cy="${y+1}" r="${r*.42}" fill="${dark}"/><circle cx="${ex-r*.28}" cy="${y-r*.32}" r="${r*.27}" fill="#fff"/>`;
 let e=s.eye==='one'?eye(x,21):eye(x-w,big)+eye(x+w,big);
 if(s.eye==='angry')e+=`<path d="M${x-w-17} ${y-19}L${x-w+13} ${y-7}M${x+w+17} ${y-19}L${x+w-13} ${y-7}" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>`;
 if(s.eye==='calm')e+=`<path d="M${x-w-14} ${y-10}q14-9 28 0M${x+w-14} ${y-10}q14-9 28 0" stroke="${INK}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
 const m=y+(b.beak?18:s.eye==='one'?32:26);
 e+=b.beak?form(`M${x-13} ${m-8}Q${x} ${m-16} ${x+13} ${m-8}L${x} ${m+12}Z`,'#ffc04a','#e0801e','',4)
  :s.eye==='angry'?`<path d="M${x-15} ${m}Q${x} ${m+9} ${x+15} ${m}" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M${x-10} ${m+3}l4 8l4-6ZM${x+10} ${m+3}l-4 8l-4-6Z" fill="#fff" stroke="${INK}" stroke-width="2"/>`
  :s.eye==='big'?`<path d="M${x-11} ${m-1}H${x+11}Q${x+9} ${m+14} ${x} ${m+14}Q${x-9} ${m+14} ${x-11} ${m-1}Z" fill="#7a1f45" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M${x-5} ${m+10}q5-5 10 0" stroke="#ff8a9a" stroke-width="5" fill="none"/>`
  :`<path d="M${x-11} ${m}Q${x} ${m+10} ${x+11} ${m}" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
 if(s.eye!=='one')e+=`<ellipse cx="${x-w-15}" cy="${y+19}" rx="7" ry="4.5" fill="#ff5d73" opacity=".45"/><ellipse cx="${x+w+15}" cy="${y+19}" rx="7" ry="4.5" fill="#ff5d73" opacity=".45"/>`;
 return e;
}
/* st: 1 cría, 2 joven, 3 forma final */
function monster(sp,st=3,cls=''){
 const s=SP[sp],p=EL[s.e[0]],q=EL[s.e[1]||s.e[0]],b=BODY[s.b],leg=s.r===3,k=[0,.8,.9,1][st],fk=[0,.55,.85,1.08][st]*(leg?1.12:1);
 const q2=s.e[1]?q:{...p,c:p.l,l:p.l};
 let g=BACK[s.e[1]||s.e[0]](q),back=st===1&&!leg&&!s.e[1]?'':at(b.k[0],b.k[1],fk,(leg?at(0,18,.95,BACK[s.e[0]](p)):'')+g);
 const top=at(b.h[0],b.h[1],fk*.95,TOP[s.e[0]](p));
 const crown=leg?at(b.f[0],b.f[1]-32,.8,form('M-24 8L-28-14L-12-4L0-22L12-4L28-14L24 8Z','#ffe27a','#f0a020')):'';
 const chest=st===3?at(b.f[0],b.f[1]-(s.b==='golem'?24:28),leg?.01:1,form('M0-9L8 0L0 9L-8 0Z',q.l,q.c,'',3.5)):'';
 return`<svg class="mon ${cls}" viewBox="-6 -24 212 218" aria-hidden="true"><ellipse cx="100" cy="184" rx="${62*k}" ry="8" fill="#1b0f3a" opacity=".25"/><g class="bob"><g transform="translate(${100-100*k} ${184-184*k-(b.fly?6:0)}) scale(${k})">${back}${s.b==='cat'||s.e[0]==='luz'?'':top}${b.go(p,q2,s.pat?PAT[s.pat](q2):'')}${s.b==='cat'||s.e[0]==='luz'?top:''}${face(b,s,s.e[1]?q.d:p.d,st)}${crown}${chest}</g></g></svg>`;
}
function egg(sp,cls=''){const s=SP[sp],p=EL[s.e[0]],q=EL[s.e[1]||s.e[0]];
 return`<svg class="egg ${cls}" viewBox="0 0 100 120" aria-hidden="true"><ellipse cx="50" cy="112" rx="30" ry="5" fill="#1b0f3a" opacity=".25"/>${form('M50 8C78 8 90 50 90 72C90 98 72 112 50 112C28 112 10 98 10 72C10 50 22 8 50 8Z',p.c,p.d,`<path d="M0 62L16 48L32 64L50 48L68 64L84 48L100 62V82L84 68L68 84L50 68L32 84L16 68L0 82Z" fill="${s.e[1]?q.c:p.l}"/><circle cx="34" cy="32" r="7" fill="${q.l}"/><circle cx="62" cy="26" r="5" fill="${q.l}"/><circle cx="50" cy="98" r="6" fill="${q.l}"/>`)}</svg>`}

/* Edificios (140x120, suelo en y≈88) */
const base=(c,d,x='')=>form('M8 86C8 66 40 58 70 58C100 58 132 66 132 86C132 106 104 114 70 114C36 114 8 106 8 86Z',c,d,x,4);
const DECO={
 fuego:()=>base('#a3564c','#6b2f3d')+form('M34 72L54 26C62 20 78 20 86 26L108 72C90 80 52 80 34 72Z','#7a3c47','#54263a','<path d="M54 26C60 34 58 50 64 56C70 50 72 60 78 48C80 38 82 34 86 26Z" fill="#ffb02e"/>',4)+`<ellipse cx="70" cy="26" rx="16" ry="5" fill="#ffe27a" stroke="${INK}" stroke-width="3"/>`,
 agua:()=>base('#f0d391','#c9a25e',`<ellipse cx="70" cy="84" rx="50" ry="20" fill="#2f9bf0"/><path d="M36 82q8-5 16 0t16 0M76 94q8-5 16 0t16 0" stroke="#a8ecff" stroke-width="3" fill="none"/>`)+form('M92 70C88 48 100 40 112 44C122 50 120 66 116 74Z','#8aa6b8','#5b7488','',4)+`<path d="M104 48C98 52 98 62 98 74" stroke="#d6f6ff" stroke-width="7" fill="none" stroke-linecap="round"/>`,
 planta:()=>base('#7fcf55','#3f9a4a')+`<path d="M38 72V52M100 74V46" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M38 72V52M100 74V46" stroke="#9a6238" stroke-width="6" stroke-linecap="round"/>`+form(ell(38,38,22,20),'#5cc44a','#2b8747','',4)+form(ell(100,30,26,23),'#5cc44a','#2b8747','<circle cx="92" cy="24" r="4" fill="#ff6b6b"/><circle cx="108" cy="34" r="4" fill="#ff6b6b"/>',4),
 tierra:()=>base('#d9a066','#9c6238')+form('M24 74L30 40L46 30L58 48L60 76Z','#c08a58','#85532f','<path d="M20 52H64" stroke="#e8bd86" stroke-width="5"/>',4)+form('M84 74L86 24L102 16L116 30L118 74Z','#c08a58','#85532f','<path d="M80 40H122M80 56H122" stroke="#e8bd86" stroke-width="5"/>',4),
 rayo:()=>base('#8b93b8','#565c86')+form('M96 74L92 40H110L106 74Z','#c7cde6','#7d86b0','',4)+form(ell(101,30,15),'#ffcf24','#e08a00','',4)+form('M40 74L52 48L40 48L56 16L50 38L64 38L46 74Z','#ffcf24','#e08a00','',4),
 hielo:()=>base('#e4f8ff','#8fcbea')+form('M26 74L30 44L42 30L52 46L52 76Z','#bdf0fa','#5fb5de','',4)+form('M88 74L86 34L100 12L114 34L114 74Z','#bdf0fa','#5fb5de','<path d="M100 12V74" stroke="#fff" stroke-width="4"/>',4),
 sombra:()=>base('#6c5a96','#3e2c6b')+form('M90 74L94 30L102 8L112 30L116 74Z','#54408f','#33235f','<rect x="98" y="38" width="9" height="14" rx="4" fill="#ff9ee0"/>',4)+form('M28 74C24 56 34 52 32 34C46 42 54 56 50 74Z','#54408f','#33235f','',4),
 luz:()=>base('#fff3cf','#e3bd78')+form('M28 38L70 12L112 38Z','#fff9e6','#e8c37e','<circle cx="68" cy="30" r="6" fill="#ffb02e"/>',4)+[36,58,82,104].map(x=>form(`M${x-6} 40H${x+6}V72H${x-6}Z`,'#fff9e6','#e8c37e','',4)).join(''),
 granja:(ready,grow)=>base('#8a5a3c','#5f3a2c','<path d="M20 82H124M14 94H128M30 104H112" stroke="#6b4230" stroke-width="5"/>')+form('M78 70V38L98 20L118 38V70Z','#ef5350','#b32b3c','<rect x="90" y="48" width="16" height="24" fill="#fff"/><path d="M90 48L106 72M106 48L90 72" stroke="#b32b3c" stroke-width="3"/>',4)+(grow?[[26,84],[46,80],[36,98],[60,96],[84,100]].map(([x,y])=>`<path d="M${x} ${y}v-${ready?12:7}m0 3l-6-5m6 3l6-5" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M${x} ${y}v-${ready?12:7}m0 3l-6-5m6 3l6-5" stroke="#8be05a" stroke-width="3.5" stroke-linecap="round"/>${ready?`<circle cx="${x}" cy="${y-14}" r="6" fill="#ff5d8f" stroke="${INK}" stroke-width="3"/>`:''}`).join(''):''),
 nido:()=>base('#ffc2cf','#e07f9c')+`<path d="M70 74V44" stroke="${INK}" stroke-width="18" stroke-linecap="round"/><path d="M70 74V44" stroke="#9a6238" stroke-width="10" stroke-linecap="round"/>`+form('M70 66C40 48 26 34 32 18C38 2 60 2 70 18C80 2 102 2 108 18C114 34 100 48 70 66Z','#ff6f91','#c93a68','<circle cx="46" cy="22" r="6" fill="#ffd0dc"/>',4)+form('M36 82C36 74 104 74 104 82C104 98 90 102 70 102C50 102 36 98 36 82Z','#e0b070','#a87440','<path d="M34 86L106 94M36 96L104 82" stroke="#a87440" stroke-width="3"/>',4),
 incubadora:()=>base('#c9d6f2','#8795c4')+form('M36 72H104L98 98H42Z','#7a86c0','#4c5590','',4)+`<path d="M42 72C38 10 102 10 98 72Z" fill="#d6fbff" opacity=".55"/><path d="M42 72C38 10 102 10 98 72" fill="none" stroke="${INK}" stroke-width="4"/><path d="M52 58C52 44 58 34 66 30" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="58" cy="86" r="4" fill="#7dff9a"/><circle cx="70" cy="86" r="4" fill="#ffcf24"/><circle cx="82" cy="86" r="4" fill="#ff6f6f"/>`
};
const building=(k,...a)=>`<svg class="bld" viewBox="0 0 140 120" aria-hidden="true">${DECO[k](...a)}</svg>`;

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

const cloud=(x,y,k,o=1)=>`<path transform="translate(${x} ${y}) scale(${k})" opacity="${o}" d="M0 20C-10 6 8-4 18 2C24-14 50-12 54 4C70-2 82 14 70 22Z" fill="#fff"/>`;
const SCENE=`<svg class="land" viewBox="0 0 400 760" preserveAspectRatio="none" aria-hidden="true">
<defs><linearGradient id="gs" x2="0" y2="1"><stop stop-color="#4fc3f0"/><stop offset="1" stop-color="#c9f4ea"/></linearGradient><linearGradient id="gw" x2="0" y2="1"><stop stop-color="#23b3c4"/><stop offset="1" stop-color="#127a9e"/></linearGradient><linearGradient id="gg" x2="0" y2="1"><stop stop-color="#a5e065"/><stop offset="1" stop-color="#5dbb55"/></linearGradient></defs>
<rect width="400" height="160" fill="url(#gs)"/><circle cx="338" cy="42" r="24" fill="#fff3b0"/>${cloud(24,26,1)}${cloud(196,14,.8,.85)}${cloud(300,74,.7,.8)}
<path d="M-10 140C40 80 70 90 100 120C130 70 170 80 200 124C250 90 300 90 330 122C360 100 390 104 420 140V170H-10Z" fill="#8fd8dc"/>
<rect y="136" width="400" height="624" fill="url(#gw)"/><path d="M20 156h40M330 150h50M8 420h12M384 380h14M4 640h20M372 650h24M150 746h60" stroke="#bff3f3" stroke-width="4" stroke-linecap="round" opacity=".7"/>
<path d="M200 98C300 92 384 130 386 220C398 320 396 470 390 590C392 690 300 736 200 736C100 736 8 690 10 590C4 470 2 320 14 220C16 130 100 92 200 98Z" fill="#8a5a3c"/><path d="M200 94C300 88 380 124 382 210C394 310 392 460 386 570C386 666 296 706 200 706C104 706 14 666 14 570C8 460 6 310 18 210C20 124 100 88 200 94Z" fill="#f3d791"/>
<path d="M200 104C292 98 368 132 370 212C382 310 380 460 374 566C374 652 290 690 200 690C110 690 26 652 26 566C20 460 18 310 30 212C32 132 108 98 200 104Z" fill="url(#gg)"/>
<path d="M200 178C196 240 214 270 200 330S186 430 200 500S212 600 200 660M200 330C140 320 110 330 76 340M200 330C260 322 300 330 330 340M200 500C140 490 110 500 76 510M200 500C260 490 300 500 330 510" stroke="#e7cf8c" stroke-width="16" fill="none" stroke-linecap="round"/>
<g fill="#4aa648">${[[40,268],[136,240],[262,236],[362,276],[34,430],[368,436],[138,436],[262,440],[44,600],[356,604],[140,668],[262,668]].map(([x,y])=>`<path d="M${x-7} ${y}q2-12 5-1q2-14 4 0q4-9 4 1Z"/>`).join('')}</g><g stroke="#fff" stroke-width="3">${[[60,250,'#ff8fb1'],[348,250,'#ffd23f'],[142,556,'#ffd23f'],[260,560,'#ff8fb1'],[120,150,'#fff']].map(a=>`<circle cx="${a[0]}" cy="${a[1]}" r="4" fill="${a[2]}"/>`).join('')}</g></svg>`;
const arena=(w)=>{const W=WORLD[w],i='a'+uid++;return`<svg class="land" viewBox="0 0 400 640" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${i}" x2="0" y2="1"><stop stop-color="${W.sky[0]}"/><stop offset="1" stop-color="${W.sky[1]}"/></linearGradient></defs><rect width="400" height="640" fill="url(#${i})"/><circle cx="310" cy="80" r="38" fill="#fff" opacity=".55"/>${cloud(30,60,1.1,.7)}${cloud(180,110,.7,.5)}
<path d="${['M0 190C60 170 100 150 150 180C220 210 300 140 400 176V400H0Z','M0 220L70 120L110 160L190 60L230 74L300 190L340 150L400 220V400H0Z','M0 220L60 130L110 190L190 70L270 190L320 120L400 220V400H0Z','M0 200C10 120 60 110 80 160C100 90 160 90 180 160C200 100 260 90 280 160C300 100 370 100 400 190V400H0Z'][w]}" fill="${W.far}"/>
${w===2?'<path d="M190 70L164 109L182 102L192 118L204 104L222 116Z M60 130L44 154L60 148L74 156Z" fill="#fff"/>':w===1?'<path d="M190 60L230 74L222 100L210 88L200 112L190 84Z" fill="#ffd166"/>':''}
<path d="M0 230C80 190 130 240 210 214C290 190 340 230 400 204V420H0Z" fill="${W.mid}"/><path d="M0 262C100 236 300 236 400 262V640H0Z" fill="${W.near}"/><ellipse cx="200" cy="290" rx="180" ry="38" fill="${INK}" opacity=".1"/><ellipse cx="200" cy="500" rx="196" ry="52" fill="${INK}" opacity=".12"/><path d="M0 590C90 560 120 610 210 600S340 580 400 604V640H0Z" fill="${W.mid}"/></svg>`};
