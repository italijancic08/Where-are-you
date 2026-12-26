// @ts-nocheck
// Dibujo y manejo del nivel 2 (antes estaba en public/prototipo/viaje.html)
export function crearViaje(canvas, alMensaje, hotel = false) {
const W='#f4f4f0',G='#c8ccd0',K='#17151c',D='#3a3742',R='#d8283c',P='#ff3d94',S='#c98e6c',M='#8d929a';
let c;
const box=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(Math.round(x),Math.round(y),w,h)};
const line=(x,y,X,Y,f,t=1)=>{const n=Math.max(Math.abs(X-x),Math.abs(Y-y))||1;for(let i=0;i<=n;i++)box(x+(X-x)*i/n-t/2,y+(Y-y)*i/n-t/2,t,t,f)};
const disc=(x,y,r,f)=>{for(let j=-r;j<=r;j++){const w=Math.floor(Math.sqrt(r*r-j*j+r*.8));box(x-w,y+j,2*w+1,1,f)}};
const poly=(p,f)=>{for(let y=0;y<80;y++){const x=[];p.forEach((a,i)=>{const b=p[(i+1)%p.length];if((a[1]<=y)!=(b[1]<=y))x.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]))});x.sort((a,b)=>a-b);for(let i=0;i<x.length;i+=2)box(x[i],y,Math.round(x[i+1]-x[i]),1,f)}};
const rider=true;
function backC2(keep){if(!keep)c.clearRect(0,0,48,72);
box(20,50,8,19,K);for(let y=52;y<68;y+=3)box(19,y,10,1,D);
box(30,48,5,8,M);box(31,50,3,4,K);
line(9,31,39,31,K,2);box(4,29,8,4,W);box(36,29,8,4,W);box(5,31,6,1,R);box(37,31,6,1,R);
line(12,30,8,22,K);line(36,30,40,22,K);box(4,19,7,4,K);box(37,19,7,4,K);
poly([[17,34],[31,34],[29,52],[19,52]],W);box(21,46,6,1,K);box(21,48,6,1,K);box(20,38,8,3,R);
box(16,36,2,8,D);box(30,36,2,8,D);box(18,33,12,5,K);
if(rider){
line(18,35,14,48,'#1f4a3a',5);line(30,35,34,48,'#1f4a3a',5);box(11,48,6,4,W);box(31,48,6,4,W);
poly([[18,17],[30,17],[29,34],[19,34]],'#f3e9dc');line(18,20,11,30,'#f3e9dc',3);line(30,20,37,30,'#f3e9dc',3);
poly([[18,14],[30,14],[28,31],[24,28],[21,32]],K);
disc(24,10,8,K);line(18,6,24,3,P);line(24,3,30,6,P);line(17,12,20,15,P);line(31,12,28,15,P)}
}

// ───────── recorrido ─────────
// el mensaje llega cuando el GPS marca 2,5 km (cada unidad del recorrido son 2 m)
const FALTA_MENSAJE=2500;
const END=2600,H=100,F=700,FAR=230,VW=426,VH=240,ESC=4;
const RIO=[1650,1870],MAR=[[-200,520],[2450,3000]];
const CRUCES=[90,190,590,650,710,770,830,890,950,1010,1070,1130,1230,1330];
const CURVAS=[[260,520,-1],[800,1040,-.6],[1360,1600,-.7],[1950,2220,.8],[2300,2480,-.4]];
const curve=d=>CURVAS.reduce((s,[a,z,f])=>d>a&&d<z?s+f*Math.sin(Math.PI*(d-a)/(z-a))**2:s,0);
const suave=(a,z,d)=>{const t=Math.max(0,Math.min(1,(d-a)/(z-a)));return t*t*(3-2*t)};
const ancho=d=>1.4-.55*suave(1480,1620,d);
const cantero=d=>.16*(1-suave(520,590,d));
const enRio=d=>d>RIO[0]&&d<RIO[1];
const enMar=d=>MAR.some(([a,z])=>d>a&&d<z);
const enCruce=(d,m=5)=>CRUCES.some(x=>Math.abs(d-x)<m);
const zona=d=>d<520?'costa':d<1150?'centro':d<1500?'barrio':'campo';
// El viaje al hotel es el mismo recorrido pero al revés (afueras → ciudad → avenida).
// "d" es lo que llevás andado; mundoD(d) es el punto del mapa donde estás.
const mundoD=d=>hotel?END-d:d;
const anchoEn=d=>ancho(mundoD(d));
const curvaEn=d=>hotel?-curve(END-d):curve(d); // al volver, las curvas doblan al otro lado
const V_MAX=hotel?30:45; // en el velocímetro se ve el doble: 60 y 90 km/h
const nombre=d=>hotel&&d<150?'Hotel Aurora':enRio(d)?'Puente Aguilar · Río Sereno':d<520?'Costanera':d<1150?'Centro':d<1500?'Barrio Keys':d<2450?'Ruta 76':'Camino del Flamingo';

// ───────── sprites (se dibujan una sola vez) ─────────
let semilla=7;
const az=()=>(semilla=(semilla*16807)%2147483647)/2147483647;
const uno=a=>a[az()*a.length|0];
const lienzo=(w,h,f)=>{const s=document.createElement('canvas');s.width=w;s.height=h;const x=s.getContext('2d');
const r=(a,b,cw,ch,col)=>{x.fillStyle=col;x.fillRect(Math.round(a),Math.round(b),Math.round(cw),Math.round(ch))};
const o=(a,b,rad,col)=>{x.fillStyle=col;for(let j=-rad;j<=rad;j+=2){const q=Math.round(Math.sqrt(rad*rad-j*j+rad));x.fillRect(Math.round(a-q),Math.round(b+j),q*2,2)}};
f(r,o,x);return s};
const varios=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const texto=(x,t,a,b,col,px)=>{x.fillStyle=col;x.font='bold '+px+'px monospace';x.textAlign='center';x.textBaseline='middle';x.fillText(t,a,b)};
const PAREDES=['#e8739a','#5ec4c4','#f2a65a','#d9d2c4','#9b7bd0','#e9c46a','#c96f5a','#7fb8d8','#f3b6b0','#8fc0a0'];
const CARTELES=['CAFÉ','HELADOS','KIOSCO','PIZZA','LIBROS','FLORES','DISCOS','BAR','MODA','CINE'];
const edificio=(alto,w)=>lienzo(w,alto,(r,o,x)=>{
const col=uno(PAREDES),base=alto-46,top=14;
r(0,top,w,alto-top,col);r(w-10,top,10,alto-top,'#0003');r(0,top,w,7,'#fff6');r(0,top+7,w,3,'#0004');
if(az()<.5){r(12,2,22,12,'#6b5a66');r(10,0,26,3,'#4a3d4a')}else{r(w-40,8,28,6,'#aaa3b0');r(w-28,0,2,8,K)}
const n=Math.max(2,(w-12)/28|0),p=(w-10)/n,balcon=az()<.4;
for(let y=top+18;y<base-22;y+=30)for(let i=0;i<n;i++){const a=7+i*p+(p-18)/2;r(a-2,y-2,22,22,'#0003');r(a,y,18,18,az()<.45?'#ffe9a0':uno(['#3b4a72','#56739c','#2f3358']));r(a+8,y,2,18,'#0005');if(balcon){r(a-4,y+19,26,3,'#fff8');r(a-4,y+22,2,4,'#fff5');r(a+20,y+22,2,4,'#fff5')}}
r(0,base-4,w,4,'#0004');r(0,base,w,46,'#453453');
const toldo=uno(['#ff5fa2','#d8283c','#2fa7a0','#f4a13c','#6a58c0']);
for(let a=0;a<w-10;a+=10)r(a,base+12,10,9,(a/10)%2?toldo:W);
for(let a=6;a<w-44;a+=34){r(a,base+24,28,22,'#ffd98a');r(a+13,base+24,2,22,'#453453');r(a+4,base+36,6,10,'#7a4a5c')}
r(w-32,base+22,22,24,'#2a1c38');r(w-16,base+34,3,3,'#ffe9a0');
r(8,base-1,w-18,13,K);texto(x,uno(CARTELES),w/2,base+6,uno(['#ff5fa2','#6fe0e0','#ffe08a']),11)});
const BAJOS=varios(12,()=>edificio(120+az()*90|0,96+az()*44|0));
const ALTOS=varios(12,()=>edificio(210+az()*140|0,90+az()*50|0));
const casa=()=>lienzo(130,108,(r,o,x)=>{const col=uno(PAREDES),teja=uno(['#a5473f','#6b3a5c','#3f5a7a','#c4623f']);
for(let i=0;i<40;i+=2)r(52-i*1.4,6+i,26+i*2.8,2,teja);r(96,8,10,22,'#7a4a44');
r(12,46,106,62,col);r(108,46,10,62,'#0003');r(12,46,106,4,'#0004');
for(const a of[22,86]){r(a-2,58,26,24,W);r(a,60,22,20,az()<.6?'#ffe9a0':'#56739c');r(a+10,60,2,20,W);r(a-2,82,26,4,'#3f7a45');for(let k=0;k<4;k++)r(a+2+k*6,80,3,3,uno([P,'#ffe08a',W]))}
r(54,66,22,42,'#5c3440');r(70,86,3,3,'#ffe9a0')});
const CASAS=varios(10,casa);
const HOJAS={roble:['#24513a','#327048','#4a9156'],lima:['#3a6b32','#5a9140','#82b552'],jaca:['#5b3f8a','#8159b8','#ad86da'],ceibo:['#7a2a3a','#c0414c','#ee7058'],lapacho:['#9a3c6e','#d8609a','#f59ac0'],oliva:['#425a34','#64783e','#8c9c52']};
const copa=k=>lienzo(110,128,(r,o)=>{const [a,b,cc]=HOJAS[k];
r(49,70,12,58,'#5a3b34');r(56,70,5,58,'#3f2a28');r(38,78,14,5,'#5a3b34');r(60,86,14,4,'#5a3b34');
for(let i=0;i<9;i++)o(24+az()*62,34+az()*44,18+az()*8|0,a);
for(let i=0;i<9;i++)o(24+az()*56,28+az()*38,12+az()*8|0,b);
for(let i=0;i<8;i++)o(26+az()*44,20+az()*30,6+az()*7|0,cc);
for(let i=0;i<60;i++)r(14+az()*80,20+az()*66,3,3,uno([a,b,cc]))});
const ARBOLES={roble:varios(3,()=>copa('roble')),lima:varios(2,()=>copa('lima')),jaca:varios(2,()=>copa('jaca')),ceibo:[copa('ceibo')],lapacho:[copa('lapacho')],oliva:varios(2,()=>copa('oliva'))};
const PINOS=varios(3,i=>lienzo(72,150,r=>{r(32,120,9,30,'#4a302c');for(let y=4;y<126;y+=3){const q=4+(y%34)*.5+y*.17;r(36-q,y,q,3,['#1d4638','#22503a','#2a5e3e'][i]);r(36,y,q,3,['#163a30','#1a4232','#204a34'][i])}}));
const PALMAS=varios(3,i=>lienzo(120,170,(r,o)=>{for(let y=40;y<170;y+=4){r(56+Math.sin(y/60+i)*6,y,9,4,y%8?'#7a4a3c':'#5c362f')}const cx=60+Math.sin(40/60+i)*6;
for(const [dx,dy] of [[-1,.35],[1,.35],[-.85,-.35],[.85,-.35],[-.35,-.75],[.4,-.7]])for(let t=0;t<52;t+=3){const a=cx+dx*t,b=40+dy*t+t*t/90;r(a-4,b-2,9,5,'#1f6a4a');r(a-3,b+3,3,9-t/8,'#2f8a55')}o(cx,42,6,'#8a5a2c')}));
const ARBUSTOS=varios(6,i=>lienzo(70,36,(r,o)=>{const col=uno([HOJAS.roble,HOJAS.lima,HOJAS.oliva]);for(let k=0;k<7;k++)o(14+az()*42,20+az()*8,9+az()*5|0,col[k%2]);for(let k=0;k<16;k++)r(8+az()*54,10+az()*20,3,3,i<3?col[2]:uno([P,'#ffe08a',W,'#ff8a5c']))}));
const PASTOS=varios(5,i=>lienzo(60,22,r=>{for(let k=0;k<22;k++){const a=2+az()*54,h=6+az()*14;r(a,22-h,2,h,uno(['#6ea052','#3f7a45','#8cb862']));if(i>1&&k%3==0)r(a-1,22-h-3,4,4,uno([P,'#ffe08a',W,'#c9a0ff','#ff8a5c']))}}));
const FAROL=lienzo(44,190,(r,o)=>{r(20,8,5,182,D);r(8,8,28,5,D);for(const a of[6,32]){o(a+3,18,6,'#ffe9a0');r(a,12,7,4,D)}});
const BANDERIN=varios(4,i=>lienzo(40,190,r=>{r(18,0,4,190,D);r(2,20,16,50,['#ff5fa2','#6fe0e0','#f2a65a','#9b7bd0'][i]);r(6,30,8,8,W);r(6,46,8,16,'#fff8')}));
const SEMAFORO=lienzo(30,150,r=>{r(13,30,4,120,D);r(7,0,16,40,K);r(11,4,8,8,'#d8283c');r(11,16,8,8,'#6a5a20');r(11,28,8,8,'#3ce07a')});
const GENTE=varios(8,()=>lienzo(22,58,(r,o)=>{const ropa=uno(PAREDES),pant=uno(['#2f3358','#453453','#5a4436','#1f4a3a']);r(6,36,4,22,pant);r(12,36,4,22,pant);r(4,18,14,20,ropa);r(2,20,3,15,'#c98e6c');r(17,20,3,15,'#c98e6c');o(11,11,7,'#d9a07c');r(4,3,14,7,uno([K,'#6b3a3c','#c4903c','#8d8f9a']))}));
const PARADOS=varios(6,()=>lienzo(62,52,(r,o)=>{const col=uno(['#6fe0e0','#d8283c','#f4f4f0','#f2a65a','#4a5ab0','#2f2b38']);r(6,40,13,12,K);r(43,40,13,12,K);r(0,20,62,26,col);r(10,2,42,20,col);r(15,6,32,13,'#3b4a72');r(0,40,62,6,'#0004');r(3,26,11,7,R);r(48,26,11,7,R);r(24,30,14,7,W)}));
const SOMBRILLAS=varios(4,i=>lienzo(70,56,(r,o)=>{r(33,10,3,46,W);for(let y=0;y<20;y+=2){const q=8+y*1.3;for(let a=-q;a<q;a+=10)r(35+a,4+y,Math.min(10,q-a),2,(Math.floor((a+q)/10)%2)?W:['#ff5fa2','#2fa7a0','#f4a13c','#6a58c0'][i])}r(8,50,30,5,'#e8739a')}));
const BARANDA=lienzo(16,42,r=>{r(5,4,6,38,'#d9d2c4');r(2,0,12,6,W);r(8,4,3,38,'#0003')});
const CERCA=lienzo(56,28,r=>{for(let a=2;a<56;a+=12){r(a,4,5,24,'#b98a64');r(a,2,5,3,'#d8ac80')}r(0,10,56,3,'#9a7050');r(0,20,56,3,'#9a7050')});
const BOTES=varios(3,i=>lienzo(90,90,r=>{r(44,4,3,66,W);for(let y=10;y<62;y+=2)r(48,y,(y-8)*.65,2,[W,'#ff8fbc','#6fe0e0'][i]);for(let y=70;y<86;y+=2)r(8+(y-70),y,74-(y-70)*2,2,y<74?W:'#8c4a5c');r(4,86,82,2,'#fff7')}));
const VALLA=varios(3,i=>lienzo(150,130,(r,o,x)=>{r(24,66,7,64,D);r(118,66,7,64,D);r(0,0,150,70,W);r(4,4,142,62,['#2a1846','#0f4c5c','#6b2a4a'][i]);
texto(x,['BAHÍA NEÓN','FLAMINGO','HOTEL AURORA'][i],75,27,[P,'#ff8fbc','#ffe08a'][i],18);texto(x,['','Café frente al mar','donde se ve todo'][i],75,49,W,11)}));
const CAFE=lienzo(260,200,(r,o,x)=>{r(10,60,240,140,'#f3b6b0');r(10,60,240,10,W);r(0,44,260,18,'#2fa7a0');
for(let a=0;a<260;a+=20)r(a,108,20,16,(a/20)%2?P:W);for(const a of[22,70,164,212]){r(a,128,36,56,'#ffd98a');r(a+17,128,3,56,'#8c4a5c')}
r(112,130,36,70,'#5c3440');r(40,6,180,40,K);texto(x,'CAFÉ FLAMINGO',130,27,'#ff8fbc',20);
r(234,4,4,42,D);o(236,12,9,'#ff6fae');r(238,0,12,6,'#ff6fae');r(248,4,8,4,'#ffe08a');r(10,186,240,14,'#b0707c')});

// ───────── mundo: todo lo que hay al costado ─────────
const mundo=[];
const pon=(d,u,s,e=1)=>mundo.push({d,u,s,e});
const arbol=(...k)=>uno(ARBOLES[uno(k)]);
const hueco=(d,a,paso,f)=>{for(let q=a;q<d;q+=paso)f(q+az()*paso*.4)};
semilla=1234;
for(const lado of[-1,1]){
const fila=(paso,off,jit,f,cond)=>hueco(END+260,az()*paso-(hotel?260:0),paso,d=>{if(enRio(d-6)||enRio(d+6)||!cond(d))return;const s=f(d);// hueco libre para el destino
const tapa=hotel?lado<0&&d>-40&&d<35:lado>0&&d>END-35&&d<END+40;
if(s&&!tapa)pon(d,lado*(ancho(d)+off+az()*jit),s[0]||s,s[1]||1)});
const costaMar=d=>lado>0&&enMar(d);
const ciudad=d=>(zona(d)=='centro'||zona(d)=='costa')&&!costaMar(d);
// ciudad: cuatro filas de edificios, con las calles transversales libres
fila(8,1.15,.1,()=>[uno(BAJOS),1.4],d=>ciudad(d)&&!enCruce(d,7));
fila(9,2.6,.4,()=>[uno(az()<.5?BAJOS:ALTOS),1.35],d=>ciudad(d)&&!enCruce(d,6));
fila(10,4.3,.9,()=>[uno(ALTOS),1.3],d=>ciudad(d)&&!enCruce(d,6));
fila(13,7,2,()=>[uno(ALTOS),1.2],ciudad);
fila(16,11,4,()=>[uno(ALTOS),1.35],ciudad);
// vereda
fila(14,.34,.05,()=>az()<.55?arbol('jaca','lima','lapacho'):uno(PALMAS),d=>zona(d)=='centro'&&!enCruce(d,7));
fila(21,.18,0,()=>FAROL,d=>d<1500&&!enCruce(d));
fila(6,.5,.25,()=>uno(GENTE),d=>ciudad(d)&&az()<.6);
fila(27,.13,0,()=>uno(PARADOS),d=>zona(d)=='centro'&&!enCruce(d,9)&&az()<.6);
fila(8,.75,.3,()=>uno(ARBUSTOS),d=>ciudad(d)&&az()<.45&&!enCruce(d,7));
// costanera con playa
fila(11,.3,.1,()=>uno(PALMAS),costaMar);
fila(7,.85,.5,()=>az()<.45?uno(SOMBRILLAS):uno(GENTE),d=>costaMar(d)&&d<520);
fila(5,.62,.05,()=>az()<.6?uno(ARBUSTOS):uno(PASTOS),costaMar);
fila(31,5,9,()=>[uno(BOTES),1.3],costaMar);
// barrio: casas con jardín y muchos árboles
const barrio=d=>zona(d)=='barrio'&&!enCruce(d,8);
fila(10,1.15,.2,()=>uno(CASAS),barrio);
fila(7,.55,.2,()=>az()<.5?CERCA:uno(ARBUSTOS),barrio);
fila(11,.35,.1,()=>arbol('jaca','jaca','lapacho','lima'),barrio);
fila(11,2.6,.5,()=>uno(CASAS),d=>zona(d)=='barrio');
fila(5,1.9,.5,()=>arbol('roble','lima','jaca','ceibo'),d=>zona(d)=='barrio');
for(const off of[3.6,5.5,8,11.5])fila(7,off,1.6,()=>[az()<.2?uno(CASAS):arbol('roble','lima','oliva'),1.1],d=>zona(d)=='barrio');
// afueras: bosque
const campo=d=>zona(d)=='campo'&&!costaMar(d)&&(lado<0||Math.abs(d-END)>40);
const bosque=()=>az()<.32?uno(PINOS):az()<.04?uno(CASAS):arbol('roble','roble','lima','oliva','oliva','ceibo','lapacho');
fila(2.6,.22,.12,()=>uno(PASTOS),campo);
fila(3.6,.45,.45,()=>az()<.65?uno(ARBUSTOS):uno(PASTOS),campo);
fila(5.5,1,.5,bosque,campo);
fila(5,1.9,.8,bosque,campo);
for(const off of[3.2,4.8,7,10,14])fila(6,off,1.8,()=>[bosque(),1.15],campo);
fila(9,.3,0,()=>CERCA,d=>d>2150&&d<2420&&campo(d));
// orillas del río: sauces y juncos
for(const [a,z] of[[RIO[0]-60,RIO[0]-8],[RIO[1]+8,RIO[1]+55]])for(let d=a;d<z;d+=4)for(const off of[.7,2,3.5,6,9])pon(d+az()*3,lado*(1+off+az()),az()<.5?arbol('oliva','lima'):uno(PASTOS),1.1);
// puente
for(let d=RIO[0];d<=RIO[1];d+=3.5)pon(d,lado*(ancho(d)+.22),BARANDA);
for(let d=RIO[0]+18;d<RIO[1];d+=29)pon(d+az()*9,lado*(3+az()*9),uno(BOTES),1.2);
}
for(const x of CRUCES)if(x<1150){const q=x+(hotel?6:-6);pon(q,ancho(x)+.14,SEMAFORO);pon(q,-ancho(x)-.14,SEMAFORO)}
for(let d=hotel?-244:40;d<510;d+=23)if(cantero(d)>.1&&!enCruce(d))pon(d,0,uno(PALMAS),.5);
for(let d=560;d<1500;d+=34)if(!enCruce(d))pon(d,(d/34%2<1?1:-1)*(ancho(d)+.22),uno(BANDERIN));
pon(1520,-1.9,VALLA[0]);pon(1960,1.8,VALLA[1]);pon(2330,-1.8,VALLA[2]);pon(330,1.9,VALLA[1]);
const HOTEL=lienzo(240,330,(r,o,x)=>{r(20,40,200,290,'#4b3a7a');r(20,40,200,8,'#ffe08a');r(200,40,20,290,'#0004');
for(let y=66;y<250;y+=32)for(let a=34;a<200;a+=34){r(a,y,20,22,(a+y)%3?'#ffd98a':'#2a1c48');r(a-3,y+22,26,3,W)}
r(44,6,152,34,K);texto(x,'HOTEL AURORA',120,23,'#ff8fbc',18);
r(70,262,100,10,P);r(92,272,56,58,'#ffd98a');r(119,272,3,58,'#8c4a5c');for(let a=40;a<210;a+=12)o(a,36+(a%24?3:0),3,'#fff3b0')});
if(hotel)pon(-10,-ancho(-10)-1.15,HOTEL,1.25);else pon(END+10,ancho(END)+1.15,CAFE,1.25);
for(const d of[1690,1830])mundo.push({d,u:0,torre:true});
if(hotel)for(const o of mundo){o.d=END-o.d;o.u=-o.u}
mundo.sort((a,b)=>a.d-b.d);

// ───────── fondo lejano ─────────
semilla=99;
const HORIZ_CIUDAD=lienzo(852,80,r=>{for(const [col,min,max] of[['#8a4a80',26,76],['#56306a',14,52]])for(let a=0;a<852;){const w=14+az()*26|0,h=min+az()*(max-min);r(a,80-h,w,h,col);if(az()<.25)r(a+w/2,80-h-9,2,9,col);for(let y=80-h+4;y<76;y+=6)for(let q=a+3;q<a+w-3;q+=6)if(az()<.18)r(q,y,2,2,'#ffd98a');a+=w+(az()*4|0)}});
const HORIZ_CAMPO=lienzo(852,80,r=>{for(const [col,base,amp,f] of[['#7a4a7c',44,18,3],['#4c4068',28,10,7],['#2c4a48',15,5,13]])for(let a=0;a<852;a+=2){const h=base+amp*Math.sin(a/852*Math.PI*2*f)+amp*.4*Math.sin(a/852*Math.PI*2*f*3+1);r(a,80-h,2,h,col)}
for(let a=0;a<852;a+=5){const h=8+az()*13;for(let y=0;y<h;y+=2)r(a-y/5,80-h+y,y/2.5+1,2,'#1f3c34')}});

// ───────── manejo (igual que antes) ─────────
const out=canvas.getContext('2d'),msg={textContent:hotel?'Seguí el GPS hasta el Hotel Aurora.':'Seguí el GPS hasta el Café Flamingo.'};
canvas.width=VW*ESC;canvas.height=VH*ESC;
const escena=document.createElement('canvas');escena.width=VW;escena.height=VH;
const gc=escena.getContext('2d'),bike=document.createElement('canvas');bike.width=48;bike.height=72;
let b,k={},autos,espera,reloj=0;
const reset=()=>{b={d:0,x:.4,v:0,hit:0,done:false,aviso:false};autos=[];espera=2};
reset();
function step(dt){
reloj+=dt;
if(b.done)return;
b.hit=Math.max(0,b.hit-dt);
if(k.a)b.v=Math.min(V_MAX,b.v+18*dt);else b.v*=1-.5*dt;
if(k.b)b.v=Math.max(0,b.v-55*dt);
if(b.v>2&&msg.textContent)msg.textContent='';
const q=b.v/45,w=anchoEn(b.d);
b.x+=((k.r?1:0)-(k.l?1:0))*1.5*dt*Math.min(1,q*3);
b.x-=curvaEn(b.d)*q*q*.55*dt;
const tope=w+(enRio(mundoD(b.d))?.05:.35);
b.x=Math.max(-tope,Math.min(tope,b.x));
if(Math.abs(b.x)>w)b.v=Math.min(b.v,16);
b.d+=b.v*dt;
if(!b.aviso&&(END-b.d)*2<=FALTA_MENSAJE){b.aviso=true;alMensaje()}
espera-=dt;
if(espera<=0&&b.d<END-260){
const contra=Math.random()<.45,d=b.d+150,lado=contra?-1:1;
const u=lado*(anchoEn(d)>1.1&&Math.random()<.5?1.02:.42);
autos.push({d,u,v:contra?-13:11,color:['#6fe0e0','#d8283c','#f4f4f0','#f2a65a'][Math.random()*4|0]});
espera=1.3+Math.random()*1.4}
for(const o of autos){o.d+=o.v*dt;const r=o.d-b.d;if(!b.hit&&r>4&&r<7&&Math.abs(o.u-b.x)<.27){b.v*=.3;b.hit=1.2}}
autos=autos.filter(o=>o.d>b.d+2);
if(b.d>=END){b.done=true;b.v=0;msg.textContent=hotel?'Llegaste al Hotel Aurora. Tocá E para entrar.':'Llegaste al Café Flamingo. Tocá E para entrar.'}
}

// ───────── GPS ─────────
const GIRO=.0068,RUTA=[];
{let x=0,y=0,h=0;for(let s=-300;s<=END+320;s++){RUTA.push({x,y,h});h+=curve(s)*GIRO;x+=Math.sin(h);y-=Math.cos(h)}}
const punto=(s,off=0)=>{const p=RUTA[Math.max(0,Math.min(RUTA.length-1,Math.round(s)+300))];return[p.x+Math.cos(p.h)*off,p.y+Math.sin(p.h)*off]};
// posición en el mapa según lo andado
const enMapa=(d,off=0)=>punto(mundoD(d),hotel?-off:off);
const camino=(pts,cerrar)=>{const p=new Path2D();pts.forEach((a,i)=>i?p.lineTo(...a):p.moveTo(...a));if(cerrar)p.closePath();return p};
const tramo=(a,z,off)=>{const l=[];for(let s=a;s<z;s+=10)l.push(punto(s,off));l.push(punto(z,off));return l};
const banda=(a,z,d1,d2)=>camino([...tramo(a,z,d1),...tramo(a,z,d2).reverse()],true);
const transversal=(s,off,t=0)=>{const p=RUTA[Math.round(s)+300],q=punto(s,off);return[q[0]+Math.sin(p.h)*t,q[1]-Math.cos(p.h)*t]};
const rioLado=a=>varios(29,i=>{const off=(i-14)*40;return transversal((RIO[0]+RIO[1])/2,off,a+Math.sin(off/90)*22*Math.min(1,Math.abs(off)/150))});
const M_RIO=camino([...rioLado(-105),...rioLado(105).reverse()],true);
const M_MAR=[banda(-300,520,62,700),banda(2450,END+320,62,700)];
const M_PARQUE=[banda(1500,1600,14,260),banda(1500,1600,-260,-14),banda(1900,2440,14,260),banda(1900,END+200,-260,-14)];
const M_CALLES=[],M_MANZANAS=[];
for(const off of[-190,-130,-65,65,130,190]){if(off<65)M_CALLES.push(camino(tramo(-100,1420,off)));else M_CALLES.push(camino(tramo(520,1420,off)))}
for(const s of CRUCES)M_CALLES.push(camino([transversal(s,-230),transversal(s,enMar(s)?52:230)]));
semilla=5;
for(let s=-90;s<1400;s+=22)for(const off of[-222,-165,-100,-35,35,100,165,222]){
if(off>0&&s<525)continue;if(CRUCES.some(x=>Math.abs(x-s-9)<17))continue;if(az()<.12)continue;
M_MANZANAS.push([banda(s,s+17,off-17-az()*3,off+17+az()*3),az()<.12])}
const M_ARBOLES=[];
for(let i=0;i<1500;i++){const s=1400+az()*(END-1250),off=(az()<.5?-1:1)*(18+az()*230);if(enRio(s)||Math.abs(s-1760)<135||(enMar(s)&&off>50))continue;M_ARBOLES.push(punto(s,off))}
const M_PISTA=camino(tramo(-100,END,0));
const redondo=(x,a,y,w,h,r)=>{x.beginPath();x.roundRect(a,y,w,h,r)};
function gps(){
const x=out,X=8,Y=170,Wm=88,Hm=62,K=.2,p=RUTA[Math.round(mundoD(b.d))+300],rumbo=p.h+(hotel?Math.PI:0),cx=X+Wm/2,cy=Y+Hm*.68;
x.save();
x.shadowColor='#000a';x.shadowBlur=18;redondo(x,X,Y,Wm,Hm,7);x.fillStyle='#33343c';x.fill();x.shadowBlur=0;x.clip();
x.translate(cx,cy);x.scale(K,K);x.rotate(-rumbo);const [px,py]=enMapa(b.d,b.x*7);x.translate(-px,-py);
x.fillStyle='#3d5a45';M_PARQUE.forEach(q=>x.fill(q));
x.fillStyle='#4e7356';for(const [a,y] of M_ARBOLES){x.beginPath();x.arc(a,y,5,0,7);x.fill()}
M_MANZANAS.forEach(([q,plaza])=>{x.fillStyle=plaza?'#47694e':'#484a55';x.fill(q)});
x.fillStyle='#2f6f9a';M_MAR.forEach(q=>x.fill(q));x.fill(M_RIO);x.strokeStyle='#6aa8c8';x.lineWidth=3;x.stroke(M_RIO);
x.lineJoin=x.lineCap='round';x.strokeStyle='#8b8e9a';x.lineWidth=7;M_CALLES.forEach(q=>x.stroke(q));
x.strokeStyle='#14141a';x.lineWidth=27;x.stroke(M_PISTA);x.strokeStyle='#d5d7de';x.lineWidth=21;x.stroke(M_PISTA);
// ruta GPS: solo lo que falta recorrer
if(b.d<END){const ruta=camino([[px,py],...(hotel?tramo(0,Math.max(END-b.d-12,0),0).reverse():tramo(Math.min(b.d+12,END),END,0))]);
x.strokeStyle='#4b1478';x.lineWidth=17;x.stroke(ruta);x.strokeStyle='#d27bff';x.lineWidth=12;x.stroke(ruta)}
x.fillStyle='#fff';for(const o of autos){const [a,y]=enMapa(o.d,o.u*7);x.beginPath();x.arc(a,y,6,0,7);x.fill()}
x.restore();
// flecha de la moto
x.save();x.translate(cx,cy);x.scale(.75,.75);x.shadowColor='#000c';x.shadowBlur=8;x.fillStyle='#fff';x.beginPath();x.moveTo(0,-8);x.lineTo(6,6);x.lineTo(0,3);x.lineTo(-6,6);x.closePath();x.fill();x.restore();
// brújula y distancia
const nx=X+Wm-9,ny=Y+9;
x.fillStyle='#000b';x.beginPath();x.arc(nx,ny,6,0,7);x.fill();
texto(x,'N',nx+Math.sin(-rumbo)*3,ny-Math.cos(-rumbo)*3,'#fff',7);
const falta=Math.max(0,END-b.d)*2;
x.fillStyle='#000b';redondo(x,X+3,Y+Hm-13,34,10,3);x.fill();
texto(x,falta>=1000?(falta/1000).toFixed(1).replace('.',',')+' km':Math.round(falta)+' m',X+20,Y+Hm-8,'#fff',7);
x.strokeStyle='#f4f4f0cc';x.lineWidth=1.4;redondo(x,X,Y,Wm,Hm,7);x.stroke();
x.fillStyle='#000b';redondo(x,X,Y-21,Wm,12,4);x.fill();
texto(x,nombre(mundoD(b.d)),X+Wm/2,Y-15,'#fff',6);
// destino (se dibuja último, sobre el marco): si está lejos, se apoya justo en el borde
const [fx,fy]=enMapa(END),dx=(fx-px)*K,dy=(fy-py)*K,co=Math.cos(-rumbo),si=Math.sin(-rumbo),
vx=dx*co-dy*si,vy=dx*si+dy*co,
t=Math.min(1,vx?(vx>0?X+Wm-cx:cx-X)/Math.abs(vx):1,vy?(vy>0?Y+Hm-cy:cy-Y)/Math.abs(vy):1),
mx=cx+vx*t,my=cy+vy*t;
x.fillStyle='#ff5fa2';x.strokeStyle='#fff';x.lineWidth=1.2;x.beginPath();x.arc(mx,my,6,0,7);x.fill();x.stroke();
texto(x,'♥',mx,my+.5,'#fff',8);
}

// ───────── vista de la calle ─────────
function calle(){
c=gc;const g=c;g.imageSmoothingEnabled=false;
(hotel?['#0f0c2e','#1d1650','#33246b','#5c317d','#8f4585']:['#46286e','#7a3b85','#c2508a','#f0746f','#f8a35f']).forEach((f,i)=>box(0,i*20,VW,20,f));
if(hotel)for(let i=0;i<50;i++)if((i+Math.floor(reloj*2))%7)box((i*89)%VW,(i*37)%70,1,1,'#fff');
disc(243,82,22,'#ffe08a');
const campoK=suave(1350,1650,mundoD(b.d)),giro=RUTA[Math.round(mundoD(b.d))+300].h;
const fondo=(img,baja)=>{if(baja>=1)return;let q=Math.round((-giro*260)%852);if(q>0)q-=852;for(;q<VW;q+=852)g.drawImage(img,0,0,852,80-baja*80,q,H+6-80+baja*80,852,80-baja*80)};
fondo(HORIZ_CAMPO,1-campoK);fondo(HORIZ_CIUDAD,campoK);
const off=[0];for(let z=1,p=0,s=0;z<=FAR;z++){p+=curvaEn(b.d+z);s+=p;off[z]=s}
const at=z=>{const i=Math.max(0,Math.min(FAR-1,Math.floor(z))),o=off[i]+(off[i+1]-off[i])*(z-i),m=F/z;return{y:H+m,m:m/140,u:m*.95,cx:213-b.x*m*.95+2.3*o/z}};
// suelo, línea por línea
box(0,H,VW,8,enRio(mundoD(b.d+110))?'#3f7ea8':campoK>.5?'#3f6a48':'#8d8294');
for(let y=H+4;y<VH;y++){
const z=F/(y-H),d=mundoD(b.d+z),par=Math.floor(d/4)%2,{u,cx}=at(z),w=ancho(d)*u,t=Math.max(1,.02*u),urbano=d<1150,puente=enRio(d);
let suelo=puente?(par?'#3b76a0':'#4281ab'):d<1500?(urbano?(par?'#a79a8c':'#9d9083'):(par?'#66905a':'#5f8854')):(par?'#56834a':'#4f7a48');
box(0,y,VW,1,suelo);
if(puente){for(let i=0;i<5;i++){const q=((i*131+Math.floor(d*3)*47+reloj*14)%VW+VW)%VW;if((Math.floor(d*1.7)+i)%5==0)box(q,y,8,1,'#9fd8e8')}
box(cx-w-.3*u,y,2*w+.6*u,1,par?'#b9b2bc':'#a9a2ae')}
else if(enMar(d)&&!hotel){const playa=cx+w+.55*u,mar=cx+w+1.9*u;box(playa,y,VW,1,par?'#ecc98c':'#e4bf80');box(mar,y,VW,1,par?'#2f8fae':'#3799b6');box(mar+Math.sin(reloj*2+d/3)*.08*u,y,Math.max(1,.09*u),1,'#e8fbff');if(Math.floor(d*1.3)%6==0)box(mar+((d*37+reloj*9)%170),y,9,1,'#9fe8e8')}
else if(enMar(d)){const playa=cx-w-.55*u,mar=cx-w-1.9*u; // al volver, el mar queda a la izquierda
box(0,y,playa,1,par?'#ecc98c':'#e4bf80');box(0,y,mar,1,par?'#2f8fae':'#3799b6');box(mar-Math.sin(reloj*2+d/3)*.08*u,y,Math.max(1,.09*u),1,'#e8fbff');if(Math.floor(d*1.3)%6==0)box(mar-9-((d*37+reloj*9)%170),y,9,1,'#9fe8e8')}
if(!puente&&enCruce(d,5)&&d<1420){const desde=hotel&&enMar(d)?cx-w:0;box(desde,y,!hotel&&enMar(d)?cx+w:VW-desde,1,'#514d5c');if(Math.abs(d-CRUCES.find(q=>Math.abs(d-q)<5))<.5)box(0,y,cx-w,1,'#f4c542')}
else if(!puente)box(cx-w-.12*u,y,2*w+.24*u,1,d<1500?(par?'#d8d2c4':'#8c8478'):'#a98a62');
box(cx-w,y,2*w,1,par?'#4c4858':'#514d5c');
box(cx-w+t,y,t,1,W);box(cx+w-2*t,y,t,1,W);
const senda=CRUCES.some(q=>(d-q>6&&d-q<9)||(q-d>6&&q-d<9))&&d<1420;
const med=cantero(d)*u;
if(senda){for(let i=-6;i<6;i++)box(cx+(i+.2)*w/6,y,w/11,1,W);continue}
if(enCruce(d,5)&&d<1420)continue;
if(med>1){box(cx-med,y,2*med,1,par?'#3f7a45':'#4a8a50');if(Math.floor(d*1.5)%3==0)box(cx-med*.4,y,t,1,P)}
else if(d<1500){box(cx-2*t,y,t,1,'#f4c542');box(cx+t,y,t,1,'#f4c542')}
else if(par)box(cx-t/2,y,t,1,'#f4c542');
if(d<1500&&par){box(cx-w/2-t/2,y,t,1,W);box(cx+w/2-t/2,y,t,1,W)}
}
// objetos, del más lejano al más cercano
const lista=[];
let i=0,j=mundo.length;while(i<j){const m=(i+j)>>1;mundo[m].d<b.d+3.5?i=m+1:j=m}
for(;i<mundo.length&&mundo[i].d<b.d+FAR;i++)lista.push(mundo[i]);
for(const o of autos)if(o.d-b.d>3.5&&o.d-b.d<FAR)lista.push(o);
lista.sort((p,q)=>q.d-p.d);
for(const o of lista){
const z=o.d-b.d,{y,m,u,cx}=at(z),x=cx+o.u*u;
g.globalAlpha=Math.min(1,(FAR-z)/45);
if(o.s===BARANDA&&o.d+3.5<=(hotel?END-RIO[0]:RIO[1])&&o.d+3.5-b.d<FAR){const f=at(z+3.5),lx=f.cx+Math.sign(o.u)*(anchoEn(o.d+3.5)+.22)*f.u;
for(const h of[38,22]){g.strokeStyle=h>30?'#f4f4f0':'#c9bfc6';g.lineWidth=Math.max(1,3*m);g.beginPath();g.moveTo(x,y-h*m);g.lineTo(lx,f.y-h*f.m);g.stroke()}}
if(o.s){const e=m*o.e,w=o.s.width*e,h=o.s.height*e;if(x+w/2<0||x-w/2>VW||h<1)continue;g.drawImage(o.s,Math.round(x-w/2),Math.round(y-h),Math.ceil(w),Math.ceil(h))}
else if(o.torre){const a=(anchoEn(o.d)+.34)*u,h=330*m,t=Math.max(1,11*m);
for(const s of[-1,1]){box(cx+s*a-t/2,y-h,t,h,'#d8586c');box(cx+s*a-t/2,y-h,t/3,h,'#ff8a8a')
g.strokeStyle='#f3d9d0';g.lineWidth=1;for(const q of[-52,-34,-17,17,34,52]){if(o.d+q-b.d<4)continue;const f=at(o.d+q-b.d);g.beginPath();g.moveTo(cx+s*a,y-h*.96);g.lineTo(f.cx+s*(anchoEn(o.d+q)+.25)*f.u,f.y-4*f.m);g.stroke()}}
box(cx-a,y-h,2*a,t*1.3,'#d8586c');box(cx-a,y-h*.82,2*a,t*.7,'#d8586c')}
else{const r=(dx,dy,w,h,f)=>box(x+dx*m,y+dy*m,Math.max(1,w*m),Math.max(1,h*m),f);r(-28,-12,13,12,K);r(15,-12,13,12,K);r(-31,-38,62,28,o.color);r(-21,-57,42,21,o.color);r(-16,-53,32,13,D);const l=o.v<0?'#ffe9a0':R;r(-28,-29,11,7,l);r(17,-29,11,7,l)}
}
g.globalAlpha=1;
c=bike.getContext('2d');backC2();c=g;
g.save();g.translate(213,236);g.rotate(((k.r?1:0)-(k.l?1:0))*.15*Math.min(1,b.v/15));
if(!b.hit||Math.floor(b.hit*10)%2)g.drawImage(bike,0,0,48,70,-24,-70,48,70);
g.restore();
}
function dibujar(){
calle();
if(hotel){gc.fillStyle='#1a0f4a40';gc.fillRect(0,0,VW,VH)}
out.setTransform(1,0,0,1,0,0);out.imageSmoothingEnabled=false;out.drawImage(escena,0,0,VW*ESC,VH*ESC);
out.setTransform(ESC,0,0,ESC,0,0);
gps();
out.fillStyle='#000b';redondo(out,VW-72,8,64,26,7);out.fill();
texto(out,String(Math.round(b.v*2)),VW-52,21,'#fff',15);texto(out,'km/h',VW-24,22,'#c8ccd0',8);
}

return {
  // teclas: l (izquierda), r (derecha), a (acelerar), b (freno)
  cuadro(dt, teclas) { k = teclas; step(dt); dibujar(); },
  get aviso() { return msg.textContent; },
  get llego() { return b.done; },
  get sonido() { return { v: b.v, acelera: !!k.a, llego: b.done, choco: b.hit > 0, urbano: mundoD(b.d) < 1150, d: b.d, x: b.x, autos }; },
};
}
