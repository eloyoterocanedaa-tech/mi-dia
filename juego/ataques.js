/* Animaciones de ataque: cada especie combina movimientos (MOV) y efectos (FX) propios. */
/* Movimientos: ms de duración, h = momento del impacto (0-1), m = va hasta el rival, p = poses [momento, pose], k = fotogramas.
   X, Y: distancia al rival; d: 1 si mira a la derecha, -1 si mira a la izquierda */
const tr=(x,y,r=0,sx=1,sy=sx,o)=>({transform:`translate(${x}px,${y}px) rotate(${r}deg) scale(${sx},${sy})`,...(o!=null?{opacity:o}:{})});
const of=(k,offset,easing='ease-in-out')=>({...k,offset,easing});
const MOV={
 zarpazo:{ms:760,h:.5,m:1,p:[[0,1],[.42,2],[.68,0]],k:(X,Y,d)=>[of(tr(0,0),0),of(tr(-22*d,4,-6*d),.2,'ease-in'),of(tr(X*.72,Y*.9-16,8*d),.46),of(tr(X*.78,Y,14*d,1.08),.56),of(tr(X*.7,Y,0),.66),of(tr(0,0),1)]},
 mordisco:{ms:820,h:.52,m:1,p:[[0,1],[.45,2],[.7,0]],k:(X,Y,d)=>[of(tr(0,0),0),of(tr(-10*d,8,0,1.1,.85),.18,'ease-out'),of(tr(X*.45,Y*.5-60,-10*d,.95,1.08),.36,'ease-in'),of(tr(X*.8,Y,18*d,1.12),.52),of(tr(X*.76,Y,8*d,1.05),.64),of(tr(0,0),1)]},
 embiste:{ms:740,h:.48,m:1,p:[[0,1],[.3,2],[.64,0]],k:(X,Y,d)=>[of(tr(0,0),0),of(tr(-44*d,0,-8*d),.26,'cubic-bezier(.7,0,1,.6)'),of(tr(X*.84,Y,12*d,1.14,.95),.48,'ease-out'),of(tr(X*.6,Y-26,-6*d),.62),of(tr(0,0),1)]},
 salto:{ms:980,h:.56,m:1,p:[[0,1],[.5,2],[.74,0]],k:(X,Y,d)=>[of(tr(0,0),0),of(tr(0,12,0,1.16,.78),.16,'ease-out'),of(tr(X*.5,Y*.5-150,-14*d,.95,1.1),.38,'ease-in'),of(tr(X*.86,Y+6,6*d,1.22,.8),.56),of(tr(X*.86,Y,0,1),.68),of(tr(0,0),1)]},
 giro:{ms:860,h:.5,m:1,p:[[0,1],[.2,2],[.66,0]],k:(X,Y,d)=>[of(tr(0,0),0),of(tr(-16*d,6,-20*d,.95),.18,'ease-in'),of(tr(X*.82,Y,700*d,.95),.5,'linear'),of(tr(X*.6,Y-20,720*d),.64),of(tr(0,0,720*d),1)]},
 picado:{ms:1080,h:.6,m:1,p:[[0,1],[.42,2],[.76,0]],k:(X,Y,d)=>[of(tr(0,0),0),of(tr(-10*d,14,0,1.1,.86),.12,'ease-in'),of(tr(X*.35,-190,-24*d),.36),of(tr(X*.5,-196,34*d),.44,'ease-in'),of(tr(X*.88,Y,40*d,1.1),.6,'ease-out'),of(tr(X*.6,Y-60,-8*d),.76),of(tr(0,0),1)]},
 coletazo:{ms:840,h:.52,m:1,p:[[0,1],[.36,0],[.5,2],[.7,0]],k:(X,Y,d)=>[of(tr(0,0),0),of(tr(X*.66,Y,-10*d),.34),of(tr(X*.72,Y-8,-14*d,-.2,1.04),.43,'linear'),of(tr(X*.76,Y-8,10*d,-1.1,1.1),.52,'linear'),of(tr(X*.72,Y,0,.2,1),.6,'linear'),of(tr(X*.66,Y,0),.68),of(tr(0,0),1)]},
 punetazo:{ms:900,h:.55,m:1,p:[[0,1],[.5,2],[.76,0]],k:(X,Y,d)=>[of(tr(0,0),0),of(tr(X*.6,Y,-4*d),.28),of(tr(X*.56,Y+4,-18*d,1.04),.46,'cubic-bezier(.9,0,1,1)'),of(tr(X*.78,Y,16*d,1.18),.55),of(tr(X*.74,Y,8*d,1.06),.72),of(tr(0,0),1)]},
 sombra:{ms:900,h:.56,m:1,p:[[0,1],[.46,2],[.72,0]],k:(X,Y,d)=>[of(tr(0,0,0,1,1,1),0),of(tr(0,0,0,.3,1.5,0),.22),of(tr(X*.86,Y-40,0,.3,1.5,0),.36),of(tr(X*.84,Y-20,-8*d,1.15,1.15,1),.48),of(tr(X*.88,Y,14*d,1.2,1.2,1),.57),of(tr(X*.86,Y,0,.3,1.5,0),.76),of(tr(0,0,0,.3,1.5,0),.84),of(tr(0,0,0,1,1,1),1)]},
 rebote:{ms:980,h:.62,m:1,p:[[0,1],[.56,2],[.78,0]],k:(X,Y,d)=>[of(tr(0,0,0,1.14,.8),0,'ease-out'),of(tr(X*.16,Y*.16-60,0,.94,1.1),.13,'ease-in'),of(tr(X*.32,Y*.32,0,1.18,.78),.25,'ease-out'),of(tr(X*.46,Y*.46-80,20*d,.94,1.1),.38,'ease-in'),of(tr(X*.6,Y*.6,0,1.2,.76),.48,'ease-out'),of(tr(X*.74,Y-70,30*d),.55,'ease-in'),of(tr(X*.86,Y,0,1.26,.74),.63),of(tr(0,0),1)]},
 serpenteo:{ms:900,h:.54,m:1,p:[[0,1],[.46,2],[.72,0]],k:(X,Y,d)=>[of(tr(0,0),0),of(tr(X*.2,Y*.2-34,-12*d),.14),of(tr(X*.4,Y*.4+30,12*d),.27),of(tr(X*.6,Y*.6-30,-12*d),.4),of(tr(X*.82,Y,16*d,1.14),.54),of(tr(X*.74,Y,0),.68),of(tr(0,0),1)]},
 torpedo:{ms:700,h:.5,m:1,p:[[0,1],[.32,2],[.66,0]],k:(X,Y,d)=>[of(tr(0,0),0),of(tr(-34*d,-14,-10*d,.8,1.12),.3,'cubic-bezier(.8,0,1,.5)'),of(tr(X*.86,Y,4*d,1.4,.78),.5,'ease-out'),of(tr(X*.66,Y-24,0,.92,1.08),.66),of(tr(0,0),1)]},
 aliento:{ms:960,h:.42,p:[[0,1],[.36,2],[.82,0]],k:(X,Y,d)=>[of(tr(0,0),0),of(tr(-24*d,-6,-14*d,1.08),.32,'ease-in'),of(tr(16*d,2,8*d,1.1),.42),of(tr(6*d,2,6*d,1.08),.78),of(tr(0,0),1)]},
 levita:{ms:1060,h:.5,p:[[0,1],[.46,2],[.8,0]],k:(X,Y,d)=>[of(tr(0,0),0),of(tr(-6*d,-54,-6*d,1.06),.36),of(tr(0,-60,-6*d,1.1),.46,'ease-in'),of(tr(18*d,-50,8*d,1.14),.52),of(tr(8*d,-46,2*d,1.06),.76),of(tr(0,0),1)]},
 pisoton:{ms:940,h:.52,p:[[0,1],[.46,2],[.76,0]],k:(X,Y,d)=>[of(tr(0,0),0),of(tr(0,10,0,1.12,.84),.18,'ease-out'),of(tr(14*d,-90,-8*d,.96,1.1),.38,'ease-in'),of(tr(18*d,8,0,1.26,.76),.52,'ease-out'),of(tr(14*d,0,0,.97,1.05),.66),of(tr(0,0),1)]},
 rugido:{ms:1000,h:.44,p:[[0,1],[.34,2],[.84,0]],k:(X,Y,d)=>[of(tr(0,0),0),of(tr(-14*d,4,-10*d,.92),.3,'ease-in'),of(tr(12*d,-4,6*d,1.24),.42,'linear'),...[.48,.54,.6,.66,.72].map((t,i)=>of(tr((i%2?16:8)*d,-4+(i%2)*3,(i%2?7:4)*d,1.22),t,'linear')),of(tr(0,0),1)]},
 lanza:{ms:880,h:.46,p:[[0,1],[.4,2],[.76,0]],k:(X,Y,d)=>[of(tr(0,0),0),of(tr(-30*d,0,-22*d,1.04),.34,'ease-in'),of(tr(30*d,-6,20*d,1.08),.46,'ease-out'),of(tr(18*d,0,8*d),.68),of(tr(0,0),1)]},
 trompo:{ms:940,h:.5,p:[[0,1],[.24,2],[.78,0]],k:(X,Y,d)=>[of(tr(0,0),0),of(tr(0,-24,0,-1,1),.18,'linear'),of(tr(0,-30,0,1,1),.28,'linear'),of(tr(0,-34,0,-1,1),.38,'linear'),of(tr(10*d,-34,0,1.12),.5),of(tr(6*d,-20,0,1.05),.7),of(tr(0,0),1)]}
};
/* Por especie: movimiento y efecto del ataque básico, movimiento y efecto del fuerte, movimiento y efecto en área */
const ANI=`punetazo choque|aliento bolas|pisoton lluvia
giro burbujas|levita haz|trompo torbellino
embiste choque|lanza hojas|rugido espinas
punetazo onda|pisoton espinas|salto onda
zarpazo garra|torpedo rayo|trompo rayo
picado plumas|aliento cuchillas|levita lluvia
sombra garra|levita orbe|rugido vortice
serpenteo garra|levita haz|rugido columna
torpedo burbujas|aliento torbellino|levita columna
mordisco bocado|embiste columna|rugido lluvia
punetazo choque|lanza lluvia|pisoton columna
torpedo garra|serpenteo rayo|trompo onda
coletazo choque|aliento haz|rugido cuchillas
picado garra|lanza bolas|trompo vortice
mordisco garra|aliento orbe|levita columna
rebote choque|lanza burbujas|trompo hojas
rebote onda|salto espinas|pisoton onda
serpenteo bocado|torpedo rayo|levita rayo
embiste bocado|aliento cuchillas|pisoton espinas
mordisco bocado|sombra vortice|levita torbellino
giro choque|levita burbujas|trompo columna
punetazo espinas|lanza hojas|pisoton hojas
torpedo bocado|coletazo rayo|serpenteo espinas
picado choque|lanza hojas|trompo lluvia
zarpazo bocado|sombra garra|rugido vortice
rebote bocado|aliento haz|levita columna
punetazo rayo|embiste rayo|pisoton rayo
mordisco choque|lanza espinas|rugido espinas
coletazo garra|picado onda|rugido onda
embiste garra|aliento orbe|pisoton columna
mordisco cuchillas|aliento rayo|rugido lluvia
picado rayo|sombra rayo|trompo rayo
giro rayo|torpedo haz|levita rayo
sombra bocado|zarpazo cuchillas|levita vortice
coletazo cuchillas|levita haz|serpenteo torbellino
picado bocado|sombra orbe|levita vortice
salto choque|aliento lluvia|rugido columna
coletazo onda|aliento torbellino|serpenteo lluvia
salto garra|aliento hojas|rugido columna
zarpazo rayo|levita orbe|rugido rayo`.split('\n').map(l=>l.split('|').map(x=>x.split(' ')));

/* ---------- Efectos sobre el lienzo ---------- */
let FXL=[];
const fxAdd=(ms,f,wait=0)=>{const k=S.x2?2:1;FXL.push({s:performance.now()+wait/k,d:ms/k,f});kick()};
const glow=(g,x,y,r,c,a=1)=>{if(r<=0)return;const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'#ffffff');q.addColorStop(.35,c);q.addColorStop(1,c+'00');g.globalAlpha=a;g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.globalAlpha=1};
const line=(g,P,w,c,a=1)=>{g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();g.globalAlpha=1};
const poly=(g,P,c,s='#1a0a24',w=2.5,a=1)=>{g.globalAlpha=a;g.beginPath();P.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle=c;g.fill();if(s){g.strokeStyle=s;g.lineWidth=w;g.lineJoin='round';g.stroke()}g.globalAlpha=1};
const zig=(a,b,j=22,n=9)=>Array.from({length:n+1},(_,i)=>{const t=i/n,k=i&&i<n?j:0;return[a[0]+(b[0]-a[0])*t+(Math.random()-.5)*k,a[1]+(b[1]-a[1])*t+(Math.random()-.5)*k*1.6]});
const out=t=>1-(1-t)**3,arc=t=>Math.sin(t*Math.PI);
/* Cada efecto recibe origen, destino, elemento y tamaño, y devuelve los ms que tarda en golpear */
const FX={
 garra(a,b,e,k){const d=Math.sign(b[0]-a[0])||1;for(let i=0;i<3;i++)fxAdd(330,(g,t)=>{const u=Math.min(1,t*2.4),o=(i-1)*24*k,P=[];for(let j=0;j<=12;j++){const v=j/12*u;P.push([b[0]+d*(-46+v*84)*k+o*.7,b[1]+(-58+v*112)*k+o*.2+Math.sin(v*3.1)*-16])}const f=1-Math.max(0,t-.45)/.55;line(g,P,15*k*f,e.d,f*.8);line(g,P,9*k*f,e.l,f);line(g,P,4*k*f,'#fff',f)},i*45);return 90},
 bocado(a,b,e,k){fxAdd(430,(g,t)=>{const c=t<.4?1-out(t/.4):0,f=t>.6?1-(t-.6)/.4:1;for(const s of[-1,1])for(let i=-2;i<=2;i++){const x=b[0]+i*19*k,y=b[1]+s*(8+c*62-Math.abs(i)*-5)*k;poly(g,[[x-10*k,y+s*30*k],[x+10*k,y+s*30*k],[x,y-s*6*k]],'#fffbe6',e.d,3,f)}if(!c)glow(g,b[0],b[1],60*k*f,e.c,f*.7)});return 170},
 choque(a,b,e,k){fxAdd(380,(g,t)=>{const r=(20+out(t)*66)*k,f=1-t;for(const[m,c]of[[1,e.c],[.68,e.l],[.4,'#ffffff']])poly(g,Array.from({length:18},(_,i)=>{const q=i/18*6.283+.2,l=r*m*(i%2?.46:1);return[b[0]+Math.cos(q)*l,b[1]+Math.sin(q)*l]}),c,m===1?e.d:null,3,f);line(g,Array.from({length:25},(_,i)=>[b[0]+Math.cos(i/4)*r*1.2,b[1]+Math.sin(i/4)*r*1.2]),5*f,'#fff',f*.8)});return 0},
 rayo(a,b,e,k){for(let i=0;i<3;i++)fxAdd(150,(g,t)=>{const P=zig(a,b,34*k,11);line(g,P,17*k,e.c,.45);line(g,P,8*k,e.l);line(g,P,3.5*k,'#fff');glow(g,b[0],b[1],52*k,e.c,.8);glow(g,a[0],a[1],28*k,e.c,.8)},i*110);return 70},
 haz(a,b,e,k){fxAdd(300,(g,t)=>glow(g,a[0],a[1],46*k*t,e.c));fxAdd(520,(g,t)=>{const u=Math.min(1,t*5),f=t>.65?1-(t-.65)/.35:1,q=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u],w=(1+Math.sin(t*50)*.14)*k*f;line(g,[a,q],44*w,e.c,.35);line(g,[a,q],27*w,e.c,.9);line(g,[a,q],15*w,e.l);line(g,[a,q],7*w,'#fff');glow(g,q[0],q[1],62*w,e.c);glow(g,a[0],a[1],36*w,e.c)},280);return 390},
 bolas(a,b,e,k){for(let i=0;i<3;i++)fxAdd(340,(g,t)=>{for(let j=6;j>=0;j--){const u=Math.max(0,t-j*.045);glow(g,a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-arc(u)*(50-i*46),(26-j*2.8)*k,j?e.c:e.l,1-j*.12)}},i*110);return 340},
 lluvia(a,b,e,k){for(let i=0;i<8;i++){const x=b[0]+(i%4-1.5)*28*k+(i>3?12:0),y=b[1]+20+(i%3)*14;fxAdd(290,(g,t)=>{const u=t*t,px=x-90*(1-u),py=y-300*(1-u);line(g,[[px-26,py-86],[px,py]],13*k,e.c,.5);line(g,[[px-14,py-46],[px,py]],7*k,e.l,.9);glow(g,px,py,23*k,e.c)},i*65);fxAdd(220,(g,t)=>{glow(g,x,y,38*k*(1-t),e.c);line(g,Array.from({length:17},(_,j)=>[x+Math.cos(j*.4)*36*k*t,y+Math.sin(j*.4)*12*k*t]),4*(1-t)+.1,e.l,1-t)},290+i*65)}return 330},
 columna(a,b,e,k){const y=b[1]+62;fxAdd(620,(g,t)=>{const u=out(Math.min(1,t*3)),f=t>.6?1-(t-.6)/.4:1,h=250*u*k,w=(44+Math.sin(t*36)*5)*k*f;for(const[m,c,o]of[[1.35,e.c,.3],[1,e.c,.8],[.6,e.l,.9],[.26,'#ffffff',1]]){const q=g.createLinearGradient(0,y,0,y-h);q.addColorStop(0,c);q.addColorStop(.75,c);q.addColorStop(1,c+'00');g.globalAlpha=o*f;g.fillStyle=q;g.fillRect(b[0]-w*m,y-h,w*2*m,h);g.beginPath();g.ellipse(b[0],y,w*m,w*m*.3,0,0,7);g.fill()}g.globalAlpha=1;for(let i=0;i<7;i++){const v=(t*2+i/7)%1;glow(g,b[0]+Math.sin(i*2.4+t*9)*w*1.25,y-v*h,9*k*(1-v),e.l,f)}});return 130},
 torbellino(a,b,e,k){fxAdd(760,(g,t)=>{const u=Math.min(1,t*2.6),f=t>.72?1-(t-.72)/.28:1,x=a[0]+(b[0]-a[0])*out(u),y=b[1]+60;for(let i=0;i<11;i++){const r=(13+i*6.4)*k,yy=y-i*17*k,o=Math.sin(t*20+i*.8)*7;g.globalAlpha=f*.85;g.lineWidth=8*k;g.strokeStyle=i%3?e.c:e.l;const s=t*30+i*1.1;g.beginPath();g.ellipse(x+o,yy,r,r*.32,0,s,s+4.4);g.stroke();g.lineWidth=2.5;g.strokeStyle='#fff';g.beginPath();g.ellipse(x+o,yy,r,r*.32,0,s+1,s+2.4);g.stroke()}g.globalAlpha=1});return 300},
 onda(a,b,e,k){const y=b[1]+58;for(let i=0;i<3;i++)fxAdd(470,(g,t)=>{const r=(18+out(t)*112)*k,f=1-t;for(const[w,c]of[[17,e.d],[10,e.c],[4,'#ffffff']]){g.globalAlpha=f;g.strokeStyle=c;g.lineWidth=w*f*k;g.beginPath();g.ellipse(b[0],y,r,r*.3,0,0,7);g.stroke()}g.globalAlpha=1},i*95);for(let i=0;i<9;i++)fxAdd(480,(g,t)=>{const q=(i-4)*17*k;const x=b[0]+q*(1+t*1.3),yy=y-arc(t)*(70+i%3*32)*k,s=(9-i%3*2)*k;poly(g,[[x-s,yy],[x,yy-s],[x+s,yy+s*.3],[x,yy+s]],i%2?e.c:e.d,'#1a0a24',2,1-t*.6)});return 20},
 espinas(a,b,e,k){const y=b[1]+64;for(let i=0;i<9;i++){const x=b[0]+(i-4)*15*k,h=(66+(i%3)*30-Math.abs(i-4)*7)*k;fxAdd(560,(g,t)=>{const u=t<.24?out(t/.24):t>.7?1-(t-.7)/.3:1,l=(i-4)*5*k;poly(g,[[x-10*k,y],[x+l,y-h*u],[x+10*k,y]],e.c,mix(e.d,'#1a0a24',.6),2.5);poly(g,[[x-5*k,y],[x+l,y-h*u],[x+1,y]],e.l,null,0,.85)},Math.abs(i-4)*28)}return 110},
 burbujas(a,b,e,k){for(let i=0;i<8;i++){const r=(9+i%3*6)*k,o=(i%4-1.5)*22;fxAdd(430,(g,t)=>{const x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t+o*arc(t)+Math.sin(t*12+i)*8;g.globalAlpha=.55;g.fillStyle=e.c;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.globalAlpha=1;g.strokeStyle='#fff';g.lineWidth=2.4;g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(x-r*.35,y-r*.35,r*.25,0,7);g.fill()},i*42);fxAdd(180,(g,t)=>{for(let j=0;j<6;j++){const q=j*1.05,z=r*(1+t*1.7);line(g,[[b[0]+o*.5+Math.cos(q)*z,b[1]+Math.sin(q)*z],[b[0]+o*.5+Math.cos(q)*(z+7),b[1]+Math.sin(q)*(z+7)]],3,e.l,1-t)}},430+i*42)}return 440},
 plumas(a,b,e,k){for(let i=0;i<8;i++)fxAdd(270,(g,t)=>{const o=(i-3.5)*20*k,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t+o*arc(t*.5+.5)*1.1,q=Math.atan2(b[1]-a[1],b[0]-a[0]),c=Math.cos(q),s=Math.sin(q),L=25*k,W=6*k,p=(u,v)=>[x+u*c-v*s,y+u*s+v*c];line(g,[p(-L*2.2,0),p(-L*.6,0)],3,e.l,.5);poly(g,[p(L,0),p(0,-W),p(-L,-W*.4),p(-L*.7,0),p(-L,W*.4),p(0,W)],i%2?e.l:e.c,mix(e.d,'#1a0a24',.4),2)},i*34);return 290},
 orbe(a,b,e,k){fxAdd(400,(g,t)=>{for(let i=0;i<9;i++){const q=i*.7+t*7,r=74*(1-t)*k;glow(g,a[0]+Math.cos(q)*r,a[1]+Math.sin(q)*r,8*k,e.l)}glow(g,a[0],a[1],56*t*k,e.c)});fxAdd(260,(g,t)=>{const u=t*t;for(let j=4;j>=0;j--){const v=Math.max(0,u-j*.06);glow(g,a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v,(56-j*8)*k,e.c,1-j*.18)}},390);fxAdd(420,(g,t)=>{glow(g,b[0],b[1],(60+out(t)*92)*k,e.c,1-t);for(const m of[1,.7])line(g,Array.from({length:26},(_,i)=>[b[0]+Math.cos(i/4)*130*out(t)*m*k,b[1]+Math.sin(i/4)*130*out(t)*m*k]),9*(1-t)+.1,m===1?e.l:'#ffffff',1-t)},650);return 650},
 vortice(a,b,e,k){fxAdd(700,(g,t)=>{const f=t>.75?1-(t-.75)/.25:Math.min(1,t*5);g.globalAlpha=f*.75;g.fillStyle='#12041e';g.beginPath();g.arc(b[0],b[1],(18+30*arc(t))*k,0,7);g.fill();g.globalAlpha=1;for(let i=0;i<26;i++){const v=(t*1.7+i/26)%1,q=i*2.4+v*7,r=108*(1-v)*k;glow(g,b[0]+Math.cos(q)*r,b[1]+Math.sin(q)*r*.75,(9-5*v)*k,i%2?e.c:e.l,f)}for(let j=0;j<3;j++)line(g,Array.from({length:14},(_,i)=>{const v=i/13,q=j*2.09-t*16+v*2.8,r=(16+v*62)*k;return[b[0]+Math.cos(q)*r,b[1]+Math.sin(q)*r*.75]}),5*k,e.c,f*.8)});return 400},
 cuchillas(a,b,e,k){for(let i=0;i<4;i++)fxAdd(400,(g,t)=>{const u=Math.min(1,t*1.15),x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u+(i%2?1:-1)*(24+i*12)*arc(u),q=t*24+i,r=27*k,P=[];for(let j=0;j<=9;j++){const z=q+j/9*2.9;P.push([x+Math.cos(z)*r,y+Math.sin(z)*r])}for(let j=9;j>=0;j--){const z=q+j/9*2.9;P.push([x+Math.cos(z)*r*.55-Math.cos(q+1.45)*r*.16,y+Math.sin(z)*r*.55-Math.sin(q+1.45)*r*.16])}poly(g,P,e.l,e.d,2.5,1-Math.max(0,t-.85)/.15)},i*75);return 350},
 hojas(a,b,e,k){for(let i=0;i<13;i++)fxAdd(460,(g,t)=>{const x=a[0]+(b[0]-a[0])*t,q=t*9+i*1.3,y=a[1]+(b[1]-a[1])*t+Math.sin(q)*(34-20*t)*k,z=q*1.4,L=14*k,W=6*k,p=(u,v)=>[x+u*Math.cos(z)-v*Math.sin(z),y+u*Math.sin(z)+v*Math.cos(z)];poly(g,[p(L,0),p(L*.3,-W),p(-L*.5,-W*.8),p(-L,0),p(-L*.5,W*.8),p(L*.3,W)],i%3?e.c:e.l,mix(e.d,'#1a0a24',.3),1.8);line(g,[p(-L,0),p(L*.7,0)],1.4,e.d)},i*26);return 440},
 cura(a,b,e,k){fxAdd(720,(g,t)=>{for(let i=0;i<7;i++){const v=Math.min(1,Math.max(0,t*1.5-i*.07)),x=b[0]+Math.sin(i*2.1)*40,y=b[1]+54-v*120,s=8*k,f=arc(v);g.globalAlpha=f;g.fillStyle=i%2?'#9dff8a':'#fff';g.fillRect(x-s,y-s*.33,s*2,s*.66);g.fillRect(x-s*.33,y-s,s*.66,s*2)}g.globalAlpha=1;glow(g,b[0],b[1],72*arc(t),'#7dff6a',.4)});return 220},
 escudo(a,b,e,k){fxAdd(760,(g,t)=>{const u=out(Math.min(1,t*3)),f=t>.65?1-(t-.65)/.35:1,r=74*u,H=Array.from({length:6},(_,i)=>[b[0]+Math.cos(i*1.0472+.5236)*r,b[1]+Math.sin(i*1.0472+.5236)*r]);poly(g,H,'#8fdcff',null,0,.28*f);line(g,[...H,H[0],H[1]],6,'#c8f4ff',f);line(g,[...H,H[0],H[1]],2.5,'#fff',f)});return 220}
};
