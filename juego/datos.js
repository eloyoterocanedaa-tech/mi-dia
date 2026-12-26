/* Datos y reglas del juego: elementos, especies, movimientos, economía y motor de combate. */
const EL={
 fuego:{n:'Fuego',c:'#ff6b35',d:'#c92f2b',l:'#ffd166',gana:['planta','hielo'],mov:['Ascua','Llamarada','Lluvia de brasas'],st:'dot'},
 agua:{n:'Agua',c:'#2f9bf0',d:'#1c5cc0',l:'#a8ecff',gana:['fuego','tierra'],mov:['Chorro','Torbellino','Marejada'],st:'weak'},
 planta:{n:'Planta',c:'#5cc44a',d:'#2b8747',l:'#dcf58a',gana:['agua','tierra'],mov:['Latigazo','Espina tóxica','Tormenta de hojas'],st:'dot'},
 tierra:{n:'Tierra',c:'#c98a4b',d:'#8a5130',l:'#f6d9a6',gana:['rayo','fuego'],mov:['Pedrada','Derrumbe','Terremoto'],st:'frag'},
 rayo:{n:'Rayo',c:'#ffcf24',d:'#e08a00',l:'#fff6b0',gana:['agua','sombra'],mov:['Calambre','Relámpago','Tormenta'],st:'stun'},
 hielo:{n:'Hielo',c:'#7fdcee',d:'#3f97cf',l:'#f0feff',gana:['planta','luz'],mov:['Carámbano','Ventisca','Granizada'],st:'stun'},
 sombra:{n:'Sombra',c:'#7a4fc9',d:'#472a86',l:'#e0a8ff',gana:['luz','hielo'],mov:['Zarpa oscura','Pesadilla','Eclipse'],st:'weak'},
 luz:{n:'Luz',c:'#ffe9a8',d:'#e8a94e',l:'#ffffff',gana:['sombra','rayo'],mov:['Destello','Rayo solar','Amanecer'],st:'drain'}
};
const ELS=Object.keys(EL);
const RAR=[{n:'Común',m:1,c:'#5f7f95'},{n:'Raro',m:1.12,c:'#1d7fd1'},{n:'Épico',m:1.25,c:'#8a3fd0'},{n:'Legendario',m:1.5,c:'#d4572a'}];
/* Papel en combate: vida, ataque, velocidad y movimiento especial */
const ROL={
 tanque:{n:'Tanque',hp:1.3,at:.85,sp:.8,x:{n:'Muro protector',k:'shield',c:45,t:'Escudo a todo el equipo durante 2 turnos'}},
 fuerte:{n:'Atacante',hp:.95,at:1.2,sp:1,x:{n:'Golpe brutal',k:'hit',p:2.6,c:60,t:'Daño enorme a un enemigo'}},
 veloz:{n:'Veloz',hp:.9,at:1.05,sp:1.3,x:{n:'Embestida fugaz',k:'hit',p:1.5,c:50,st:'stun',pr:.6,t:'Daño y 60 % de aturdir'}},
 apoyo:{n:'Apoyo',hp:1.1,at:.95,sp:1.05,x:{n:'Canto curativo',k:'heal',c:50,t:'Cura un 28 % de vida a todo el equipo'}},
 titan:{n:'Titán',hp:1.15,at:1.1,sp:1.1,x:{n:'Furia ancestral',k:'all',p:1.6,c:65,t:'Daño muy alto a todos los enemigos'}}
};
/* nombre, elementos, cuerpo, ojos, dibujo de la piel, papel, rareza, descripción */
const SP=[
['Brasito','fuego','blob','big','','fuerte',0,'Estornuda chispas cuando se ríe.'],
['Gotín','agua','ghost','big','','apoyo',0,'Se evapora un poco si le da vergüenza.'],
['Brotín','planta','beast','big','spots','apoyo',0,'Le crece una hoja por cada amigo.'],
['Pedrusco','tierra','golem','calm','spots','tanque',0,'Lleva siglos pensando qué desayunar.'],
['Chispín','rayo','cat','big','stripes','veloz',0,'Duerme enchufado.'],
['Copito','hielo','bird','big','','veloz',0,'Hace ángeles de nieve en pleno agosto.'],
['Tizne','sombra','ghost','angry','','fuerte',0,'Se esconde bajo su propia sombra.'],
['Lucero','luz','cat','calm','','apoyo',0,'Ilumina la isla si se queda despierto.'],
['Vaporcio','fuego agua','ghost','calm','','apoyo',2,'Mitad tetera, mitad tormenta.'],
['Chamizo','fuego planta','beast','angry','stripes','fuerte',2,'Sus hojas arden y vuelven a brotar.'],
['Magmoro','fuego tierra','golem','angry','','tanque',1,'Su barriga es un volcán en miniatura.'],
['Plasmín','fuego rayo','cat','angry','stripes','veloz',1,'Corre tanto que deja chispas.'],
['Escarfuego','fuego hielo','dragon','calm','','fuerte',2,'Respira frío y calor por turnos.'],
['Ascuanoche','fuego sombra','bird','angry','','fuerte',1,'Solo vuela cuando no hay luna.'],
['Solario','fuego luz','dragon','big','spots','apoyo',1,'Toma el sol para recargar.'],
['Nenúfo','agua planta','blob','calm','spots','apoyo',2,'Flota panza arriba en los estanques.'],
['Barrizal','agua tierra','blob','one','','tanque',2,'Todo lo que abraza queda perdido.'],
['Anguilux','agua rayo','serpent','angry','stripes','veloz',2,'Alumbra el fondo del mar.'],
['Témpano','agua hielo','beast','calm','','tanque',1,'Solo enseña una parte de sí.'],
['Abisal','agua sombra','serpent','one','spots','fuerte',1,'Vive donde no llega el sol.'],
['Perlino','agua luz','ghost','big','spots','apoyo',1,'Guarda una perla que nunca enseña.'],
['Raízor','planta tierra','golem','calm','stripes','tanque',2,'Si se para mucho rato, echa raíces.'],
['Zarzarrayo','planta rayo','serpent','big','stripes','veloz',1,'Pincha y da calambre.'],
['Acebín','planta hielo','bird','calm','spots','apoyo',2,'Florece en invierno.'],
['Belladono','planta sombra','cat','angry','spots','fuerte',1,'Huele de maravilla. No lo huelas.'],
['Girasolo','planta luz','blob','big','','apoyo',1,'Gira para mirar siempre al sol.'],
['Ferrotrón','tierra rayo','golem','one','stripes','veloz',2,'Atrae cucharas sin querer.'],
['Permafrón','tierra hielo','beast','angry','spots','tanque',1,'Despertó de un glaciar con hambre.'],
['Gargolino','tierra sombra','dragon','angry','','tanque',1,'De día es estatua, de noche no.'],
['Topacio','tierra luz','beast','big','spots','tanque',1,'Cada mancha es una gema.'],
['Granizor','rayo hielo','dragon','angry','spots','veloz',1,'Trae el mal tiempo a cuestas.'],
['Tronumbra','rayo sombra','bird','angry','stripes','veloz',2,'Se oye antes de verse.'],
['Fulgor','rayo luz','ghost','calm','stripes','veloz',2,'Un relámpago que aprendió a sonreír.'],
['Ventisco','hielo sombra','cat','one','','fuerte',2,'Su maullido congela pasillos.'],
['Auroro','hielo luz','serpent','calm','stripes','apoyo',2,'Pinta el cielo del norte.'],
['Eclipso','sombra luz','bird','angry','','fuerte',2,'Cuando parpadea, anochece.'],
['Volcanarca','fuego tierra','dragon','angry','stripes','titan',3,'El primer volcán lleva su nombre.'],
['Leviamar','agua hielo','serpent','angry','spots','titan',3,'Las mareas le piden permiso.'],
['Bosquiel','planta luz','beast','calm','spots','titan',3,'Donde pisa, nace un bosque.'],
['Voltumbra','rayo sombra','dragon','one','stripes','titan',3,'La tormenta que nadie vio venir.']
].map((a,i)=>({id:i,n:a[0],e:a[1].split(' '),b:a[2],eye:a[3],pat:a[4],rol:a[5],r:a[6],txt:a[7]}));

const MAXL=40;
const stage=l=>l>=15?3:l>=7?2:1;
const stats=(sp,l)=>{const s=SP[sp],r=ROL[s.rol],m=RAR[s.r].m*(1+.13*(l-1))*(1+.06*(stage(l)-1));return{hp:Math.round(150*r.hp*m),at:Math.round(24*r.at*m),sp:Math.round(50*r.sp*(1+.02*l)*RAR[s.r].m)}};
const moves=sp=>{const s=SP[sp],a=s.e[0],b=s.e[1]||a,x=ROL[s.rol].x;return[
 {n:EL[a].mov[0],e:a,k:'hit',p:1,c:0,t:'Daño a un enemigo y recupera energía'},
 {n:EL[a].mov[1],e:a,k:'hit',p:1.65,c:30,st:EL[a].st,pr:EL[a].st==='stun'?.3:.7,t:'Daño alto. '+STT[EL[a].st]},
 {n:EL[b].mov[2],e:b,k:'all',p:.85,c:40,t:'Daño a todos los enemigos'},
 {...x,e:b}]};
const STT={dot:'Puede dañar cada turno.',weak:'Puede bajar el ataque.',frag:'Puede bajar la defensa.',stun:'Puede hacer perder un turno.',drain:'Recupera vida.'};
const foodFor=l=>Math.round(6*l**1.6);
const income=m=>(5+2*m.l)*RAR[SP[m.sp].r].m;           /* oro por minuto */
const HAB=[null,{cap:2,max:500},{cap:3,max:1800,up:400},{cap:4,max:5000,up:1500},{cap:5,max:12000,up:5000}];
const FARM=[null,{m:1},{m:1.5,up:500},{m:2,up:2000},{m:3,up:7000}];
const CROPS=[{n:'Bayas',s:30,g:20,f:40},{n:'Setas',s:300,g:80,f:200},{n:'Calabazas',s:1800,g:300,f:800},{n:'Fruta dragón',s:14400,g:1000,f:3500}];
const PLOTLV=[1,1,1,1,1,1,1,2,4,6,8,10,5,7,9,11,12,13,14,15,16,17,18,20];
const EGGP=[100,100,100,150,200,250,350,400];
const hatchS=sp=>[30,180,600,1800][SP[sp].r];
const breedS=sp=>[30,120,420,1200][SP[sp].r];
const gemsFor=ms=>Math.max(1,Math.ceil(ms/120000));
const xpFor=L=>Math.round(40*L**1.5);

/* Cría: devuelve [[especie, peso], ...] */
function offspring(a,b){
 const es=[...new Set([...SP[a].e,...SP[b].e])],out={};
 for(const s of SP){
  if(s.r===3){if(es.length>=4&&s.e.every(e=>es.includes(e)))out[s.id]=5;continue}
  if(s.e.every(e=>es.includes(e)))out[s.id]=s.e.length===1?14:s.r===2?16:26;
 }
 if(SP[a].r<3)out[a]=(out[a]||0)+6;if(SP[b].r<3)out[b]=(out[b]||0)+6;
 const t=Object.values(out).reduce((x,y)=>x+y,0);
 return Object.entries(out).map(([k,w])=>[+k,w/t]).sort((x,y)=>y[1]-x[1]);
}
const pick=l=>{let r=Math.random();for(const[k,p]of l)if((r-=p)<0)return k;return l[0][0]};

/* Aventura */
const WORLD=[
 {n:'Playa Coral',els:['agua','planta','tierra'],sky:['#8fe3f5','#fff0c2'],far:'#59bcd0',mid:'#3aa6a0',near:'#f3cf86',boss:16},
 {n:'Monte Ceniza',els:['fuego','tierra','rayo'],sky:['#ff9a62','#ffe0a0'],far:'#c65a4d',mid:'#8c3a45',near:'#b56a4a',boss:36},
 {n:'Cumbre Blanca',els:['hielo','agua','luz'],sky:['#8cc4f0','#f2fbff'],far:'#a9d3ec',mid:'#6fa9d4',near:'#e6f6fd',boss:37},
 {n:'Bosque Sombrío',els:['sombra','planta','rayo'],sky:['#4a2f86','#e58fb5'],far:'#54408f',mid:'#35276a',near:'#4d7a5c',boss:39}];
const NODES=8;
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function foes(i,tower){
 const r=rng(i*97+(tower?7777:13)),w=tower?null:Math.floor(i/NODES),W=WORLD[w],l=tower?6+Math.round(i*1.1):1+i;
 const n=tower?3:i<2?1:i<5?2:3,maxr=tower?2:Math.min(2,Math.floor(i/6)),boss=tower?i%10===0:i%NODES===NODES-1;
 const pool=SP.filter(s=>s.r<=maxr&&(tower||s.e.some(e=>W.els.includes(e))));
 const t=Array.from({length:n},()=>({sp:pool[Math.floor(r()*pool.length)].id,l:Math.min(60,l)}));
 if(boss)t[1]={sp:tower?36+(i/10|0)%4:W.boss,l,boss:1};
 return t;
}
const prize=(i,first,tower)=>{const k=tower?i+8:i;return{gold:Math.round((70+38*k)*(first?1:.4)),food:Math.round((30+16*k)*(first?1:.4)),gems:first?(tower?(i%5===0?5:1):(i%NODES===NODES-1?10:2)):0,xp:10+2*k}};

/* Motor de combate, sin nada de pantalla */
const fighter=(m,side)=>{const s=stats(m.sp,m.l),h=m.boss?1.1:1,w=side?.86:1;return{sp:m.sp,l:m.l,boss:m.boss,side,hp:Math.round(s.hp*h),max:Math.round(s.hp*h),at:s.at*w,spd:s.sp,en:60,st:{},mv:moves(m.sp)}};
const eff=(e,sp)=>SP[sp].e.reduce((x,t)=>x*(EL[e].gana.includes(t)?1.5:EL[t].gana.includes(e)?.7:1),1);
const dmg=(a,d,m)=>a.at*m.p*eff(m.e,d.sp)*(a.st.weak?.7:1)*(d.st.frag?1.3:1)*(d.st.shield?.55:1);
/* Aplica un movimiento y devuelve lo ocurrido para poder animarlo */
function act(F,a,m,target){
 const ev=[],foe=F.filter(f=>f.side!==a.side&&f.hp>0),ally=F.filter(f=>f.side===a.side&&f.hp>0);
 a.en=Math.min(100,a.en-m.c+(m.c?0:15));
 if(m.k==='heal')for(const f of ally){const v=Math.min(f.max-f.hp,Math.round(f.max*.28));f.hp+=v;ev.push({f,heal:v})}
 else if(m.k==='shield')for(const f of ally){f.st.shield=2;ev.push({f,st:'shield'})}
 else for(const f of m.k==='all'?foe:[target]){
  const crit=Math.random()<.08,v=Math.max(1,Math.round(dmg(a,f,m)*(.9+Math.random()*.2)*(crit?1.5:1)));
  f.hp=Math.max(0,f.hp-v);const e={f,v,crit,eff:eff(m.e,f.sp)};
  if(m.st&&f.hp>0&&Math.random()<m.pr){if(m.st==='drain'){const h=Math.min(a.max-a.hp,Math.round(v*.35));a.hp+=h;ev.push({f:a,heal:h})}else if(!(m.st==='stun'&&(f.boss||f.st.stun))){f.st[m.st]=m.st==='stun'?1:3;e.st=m.st}}
  ev.push(e);
 }
 return ev;
}
/* Al empezar el turno: energía, daño continuo y aturdimiento */
function begin(a){const r={};a.en=Math.min(100,a.en+15);if(a.st.dot){r.v=Math.max(1,Math.round(a.max*(a.boss?.03:.06)));a.hp=Math.max(0,a.hp-r.v)}if(a.st.stun)r.stun=1;for(const k in a.st)if(--a.st[k]<=0)delete a.st[k];return r}
function ai(F,a){
 const foe=F.filter(f=>f.side!==a.side&&f.hp>0),ally=F.filter(f=>f.side===a.side&&f.hp>0);let best=null;
 for(const m of a.mv){if(m.c>a.en)continue;
  const add=(v,t)=>{v*=.85+Math.random()*.3;if(!best||v>best.v)best={v,m,t}};
  if(m.k==='heal'){const miss=ally.reduce((s,f)=>s+Math.min(f.max-f.hp,f.max*.28),0);if(ally.some(f=>f.hp<f.max*.55))add(miss*1.1,a)}
  else if(m.k==='shield'){if(!ally.some(f=>f.st.shield))add(a.at*.8*ally.length,a)}
  else if(m.k==='all')add(foe.reduce((s,f)=>s+Math.min(f.hp,dmg(a,f,m)),0)*.9,foe[0]);
  else for(const f of foe){const d=dmg(a,f,m);add(Math.min(d,f.hp)*(d>=f.hp?1.4:1)*(m.c?.85:1),f)}}
 return best;
}

const QUESTS=[
 {t:'Cultiva comida en la granja',k:'crop',n:1,go:'isla',g:100,f:40},
 {t:'Gana tu primer combate',k:'win',n:1,go:'batalla',g:120,x:2},
 {t:'Sube a un monstruo al nivel 4',k:'maxl',n:4,go:'monstruos',g:150,f:60},
 {t:'Sube a dos monstruos al nivel 4',k:'lv4',n:2,go:'monstruos',g:200,x:3},
 {t:'Cría una pareja en el nido',k:'breed',n:1,go:'isla',g:200,x:3},
 {t:'Haz nacer un huevo',k:'hatch',n:1,go:'isla',g:200,f:150},
 {t:'Construye un hábitat nuevo',k:'build',n:1,go:'isla',g:250,x:3},
 {t:'Descubre 6 especies',k:'seen',n:6,go:'monstruos',g:400,x:4},
 {t:'Evoluciona un monstruo (nivel 7)',k:'maxl',n:7,go:'monstruos',g:400,f:300},
 {t:'Derrota al jefe de Playa Coral',k:'node',n:8,go:'batalla',g:800,x:8},
 {t:'Descubre 12 especies',k:'seen',n:12,go:'monstruos',g:1200,x:8},
 {t:'Consigue la forma final (nivel 15)',k:'maxl',n:15,go:'monstruos',g:1500,f:1000},
 {t:'Derrota al jefe de Monte Ceniza',k:'node',n:16,go:'batalla',g:2500,x:12},
 {t:'Descubre 20 especies',k:'seen',n:20,go:'monstruos',g:3000,x:15},
 {t:'Consigue un legendario',k:'leg',n:1,go:'isla',g:5000,x:20},
 {t:'Completa la aventura',k:'node',n:32,go:'batalla',g:10000,x:40},
 {t:'Descubre las 40 especies',k:'seen',n:40,go:'monstruos',g:25000,x:100}];
