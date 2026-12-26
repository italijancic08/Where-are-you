// @ts-nocheck
// Terraza del Hotel Aurora. Valen se ve de frente y Zoe de espaldas;
// después del SÍ, los dos juntos mirando la luna sobre el mar.
const O='#1a0f24',PIEL='#d6a184',SOMBRA='#b37c63',PELO='#231917',BRILLO='#54403a';
let c;
const R=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
const E=(x,y,rx,ry,k)=>{for(let j=-ry;j<=ry;j++){const w=Math.round(rx*Math.sqrt(1-j*j/((ry+.4)**2)));R(x-w,y+j,w*2,1,k)}};
// trapecio: centro y ancho arriba, centro y ancho abajo
const T=(x1,y1,a1,x2,y2,a2,k)=>{for(let y=y1;y<y2;y++){const q=(y-y1)/(y2-y1),a=a1+(a2-a1)*q;R(x1+(x2-x1)*q-a/2,y,a,1,k)}};
const L=(a,b,x,y,w,k)=>{const n=Math.ceil(Math.hypot(x-a,y-b))||1;for(let i=0;i<=n;i++)R(a+(x-a)*i/n-w/2,b+(y-b)*i/n-w/2,w,w,k)};
const luz=(x,y,r,color)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)};
const corazon=(x,y,k)=>{R(x-3,y,2,1,k);R(x+1,y,2,1,k);R(x-4,y+1,8,2,k);R(x-3,y+3,6,1,k);R(x-2,y+4,4,1,k);R(x-1,y+5,2,1,k)};

// dibuja en un lienzo aparte y le agrega contorno y el brillo de la luna en los bordes
const lienzos={};
function figura(nombre,dibujo){
const v=lienzos[nombre]||=Object.assign(document.createElement('canvas'),{width:80,height:100});
const x=v.getContext('2d',{willReadFrequently:true});x.clearRect(0,0,80,100);const antes=c;c=x;dibujo();
const img=x.getImageData(0,0,80,100),d=img.data,hay=(i,j)=>i>=0&&j>=0&&i<80&&j<100&&d[(j*80+i)*4+3]>0;
const borde=[],rim=[];
for(let j=0;j<100;j++)for(let i=0;i<80;i++){
if(hay(i,j)){if(!hay(i,j-1)||!hay(i-1,j)||!hay(i+1,j))rim.push([i,j])}
else if(hay(i-1,j)||hay(i+1,j)||hay(i,j-1)||hay(i,j+1))borde.push([i,j])}
rim.forEach(([i,j])=>R(i,j,1,1,'#ffc4a866'));borde.forEach(([i,j])=>R(i,j,1,1,O));c=antes;return v}

const piernas=(k,s,paso=0)=>{R(31,68,18,6,k);T(34,68,10,33-s,94-Math.max(0,paso),7,k);T(46,68,10,47+s,94-Math.max(0,-paso),7,k);
R(28-s,93-Math.max(0,paso),10,4,'#f4f2fa');R(43+s,93-Math.max(0,-paso),10,4,'#f4f2fa')};

function valenFrente(t,gesto){return figura('val',()=>{
const baja=gesto=='triste'?5:0,h=gesto=='triste'?2:0;
piernas('#b8b2a4',0);R(39,71,2,3,'#938d80');
T(40,41,28,40,70,21,'#26252e');T(40,41,8,40,52,1,'#f4f1ea');L(36,42,40,53,2,'#16151c');L(44,42,40,53,2,'#16151c');R(29,68,22,3,'#3a2c28');
R(36,35,8,7,SOMBRA);
E(40,23+h,13,14,PIEL);E(27,25+h,2,3,SOMBRA);E(53,25+h,2,3,SOMBRA);
// pelo
E(40,13+h,15,9,PELO);R(25,13+h,5,11,PELO);R(50,13+h,5,11,PELO);T(34,14+h,16,31,19+h,5,PELO);L(36,7+h,49,9+h,2,BRILLO);
// cara
const y=24+h;
for(const x of[34,46]){
if(gesto=='feliz'){R(x-2,y+1,1,1,O);R(x-1,y,3,1,O);R(x+2,y+1,1,1,O)}
else if(gesto=='enamorado')corazon(x,y-2,'#ff2f74');
else if(Math.sin(t*1.7)>.985)R(x-2,y+1,5,1,O);
else{const a=gesto=='sorpresa'?5:4;R(x-1,y-1,3,a,O);R(x,y-1,1,1,'#fff')}
R(x-6,y-3,12,1,'#2a1a2a');R(x-6,y-3,1,6,'#2a1a2a');R(x+5,y-3,1,6,'#2a1a2a');R(x-6,y+3,12,1,'#2a1a2a');
const triste=gesto=='nervioso'||gesto=='triste',s=x<40?1:-1;
if(triste){R(x-2,y-5-(s<0?1:0),3,1,PELO);R(x+1,y-5-(s>0?1:0),2,1,PELO)}else R(x-3,y-(gesto=='sorpresa'?7:5),6,1,PELO)}
R(39,y+1,2,1,'#2a1a2a');R(40,y+3,1,3,SOMBRA);
R(31,y+6,4,2,'#e58a80');R(46,y+6,4,2,'#e58a80');
const b=y+8;
if(gesto=='feliz'||gesto=='enamorado'){R(36,b,9,1,'#5a2030');R(37,b+1,7,1,'#fff');R(38,b+2,5,1,'#5a2030')}
else if(gesto=='sorpresa')E(40,b+1,2,2,'#5a2030');
else if(gesto=='triste'){R(38,b,5,1,'#8a4a48');R(37,b+1,1,1,'#8a4a48');R(43,b+1,1,1,'#8a4a48')}
else if(gesto=='nervioso')for(let i=0;i<7;i++)R(37+i,b+i%2,1,1,'#8a4a48');
else{R(37,b,7,1,'#9a5550');R(36,b-1,1,1,'#9a5550');R(44,b-1,1,1,'#9a5550')}
if(gesto=='triste')R(33,y+5+(t*9)%8,2,3,'#8fd8ff');
if(gesto=='nervioso')R(54,13+(t*7)%9,2,4,'#8fd8ff');
// brazos y ramo
for(const s of[-1,1]){L(40+s*13,44,40+s*16,57+baja,7,'#26252e');L(40+s*16,57+baja,40+s*6,61+baja,5,'#26252e')}
const by=51+baja+Math.round(Math.sin(t*2));
T(40,by+5,19,40,by+18,5,'#f3e9dc');
[[-7,3],[0,4],[7,3],[-4,-1],[4,-1],[0,-4]].forEach(([a,b],i)=>{E(40+a,by+b,4,3,i%2?'#ff5fa2':'#d8283c');R(39+a,by+b-1,2,1,'#ffd0dc')});
R(36,by+12,8,2,'#d8407a');E(34,61+baja,3,3,PIEL);E(46,61+baja,3,3,PIEL)})}

// de espaldas: quien = 'zoe' o 'val'; lado inclina la cabeza, abraza acerca un brazo
function espalda(nombre,quien,t,paso=0,lado=0,abraza=0){return figura(nombre,()=>{
const z=quien=='zoe',piel=z?'#c99070':PIEL,ropa=z?'#f4f2fa':'#26252e',h=lado*4;
piernas(z?'#5b84b8':'#b8b2a4',0,paso);R(39,70,2,4,z?'#3f638f':'#938d80');
T(40,41,z?22:29,40,68,z?17:22,ropa);if(z)T(40,62,17,40,72,22,'#5b84b8');else R(30,66,20,3,'#16151c');
for(const s of[-1,1]){const junta=abraza==s;L(40+s*(z?11:13),44,40+s*(junta?22:15),junta?57:66,z?5:7,ropa);E(40+s*(junta?22:15),junta?57:69,2,3,piel)}
R(36,35,8,7,piel);E(40+h,23,13,14,z?'#1d1418':piel);
if(z){const v=Math.sin(t*1.6)*2;T(40+h,18,27,40+v,62,23,'#1d1418');E(40+h,17,14,11,'#1d1418');
for(const a of[-7,0,6])L(40+h+a,14,40+a+v,56-Math.abs(a),1,'#4a2f33');E(46+h,11,3,2,'#ff7fae')}
else{E(40+h,19,14,12,PELO);R(30+h,24,20,9,PELO);E(27+h,25,2,3,SOMBRA);E(53+h,25,2,3,SOMBRA);L(34+h,9,46+h,10,2,BRILLO)}})}

function fondo(t){
const g=c.createLinearGradient(0,0,0,112);
[[0,'#120f36'],[.4,'#32235f'],[.72,'#874078'],[1,'#f59a86']].forEach(([p,k])=>g.addColorStop(p,k));
c.fillStyle=g;c.fillRect(-30,-30,380,142);
for(let i=0;i<70;i++){c.globalAlpha=.3+.7*Math.abs(Math.sin(t*.8+i));R(i*83%340-10,i*37%68,1,1,'#fff')}c.globalAlpha=1;
luz(160,76,80,'#ffd9b066');E(160,76,30,30,'#fff0d2');E(150,68,6,5,'#f6ddc0');E(172,85,8,6,'#f6ddc0');E(169,66,3,3,'#f6ddc0');
// mar con el reflejo de la luna
R(-30,110,380,40,'#2d2a62');R(-30,110,380,1,'#f8b49a');
for(let i=0;i<13;i++){const y=113+i*2,a=30-i*1.4+Math.sin(t*2+i*1.7)*7;R(160-a/2+Math.sin(t+i)*3,y,a,1,i<5?'#ffe4c0':'#d99aa8')}
// ciudad a los costados
for(const s of[-1,1])for(let i=0;i<8;i++){const x=160+s*(78+i*13),alto=8+(i*29%23)+i*2;R(x-6,112-alto,13,alto+8,i%2?'#1d1746':'#261d55');
for(let a=3;a<alto;a+=6)for(const b of[-4,2])if((a+b+i*5)%3)R(x+b,112-alto+a,2,2,'#ffcf86')}
// piso de madera y baranda
R(-30,141,380,80,'#4a2c4e');for(let i=-9;i<=9;i++)L(160+i*17,142,160+i*44,215,1,'#341e3c');
luz(160,143,120,'#ff9a8033');
for(let x=-20;x<345;x+=11){R(x,121,2,22,'#1a1030');E(x+6,132,2,2,'#1a1030')}
R(-30,119,380,3,'#1a1030');R(-30,118,380,1,'#f0a08c');R(-30,141,380,3,'#1a1030');
// guirnaldas
for(const[y0,caida,fase]of[[2,30,0],[-6,22,.5]])for(let x=-20;x<=340;x+=4){const u=((x+20)/180+fase)%1,y=y0+Math.sin(u*Math.PI)*caida;R(x,y,4,1,'#140c28');
if(x%20==0){luz(x+1,y+3,7,'#ffd27a55');R(x,y+1,3,4,Math.sin(t*2+x)>-.8?'#ffe9a8':'#e8a860')}}
// velas en el piso
for(const s of[-1,1])for(let i=0;i<4;i++){const x=160+s*(58+i*27),y=146+i*9,f=Math.sin(t*9+i*3+s);luz(x,y-3,13+f,'#ffb05a55');
R(x-2,y,5,6,'#f3e4d4');R(x-1,y-4+(f>0?0:1),3,4,'#ffc24a');R(x,y-3,1,2,'#fff6c8')}}

// e: t, entrada (0 a 1, Zoe llegando), camina, deEspaldas, gesto (de Valen),
// cerca (0 a 1, se acercan), juntos (0 a 1, cambio de plano), fiesta (segundos), zoom (0 a 1)
export function dibujarTerraza(x, e) {
c=x;const{t,entrada,camina,deEspaldas,gesto,cerca,juntos,fiesta,zoom}=e;
const Z=1+.12*zoom*(1-juntos);
x.setTransform(3,0,0,3,0,0);x.imageSmoothingEnabled=false;
x.translate(160,110);x.scale(Z,Z);x.translate(-160,-110);
fondo(t);
if(fiesta>0){
// fuegos artificiales
for(let f=0;f<4;f++){const p=(fiesta*.45+f*.29)%1,fx=[55,265,95,232][f],fy=[52,46,30,66][f],k=['#ff6fb0','#ffe38a','#8ff0ff','#c9a0ff'][f];
if(p<.2)R(fx,fy+(.2-p)*240,1,6,k);else{const r=(p-.2)*34;c.globalAlpha=1-p;luz(fx,fy,r+8,k+'66');for(let i=0;i<22;i++){const a=i*.2856,q=i%2?r:r*.6;R(fx+Math.cos(a)*q,fy+Math.sin(a)*q+r*r*.01,2,2,k)}c.globalAlpha=1}}
// farolitos que suben
for(let i=0;i<9;i++){const p=(fiesta*.05+i*.113)%1,fx=(i*79+30)%300+10+Math.sin(t*.7+i)*5,fy=120-p*140;if(fiesta*.05<i*.113&&p>=i*.113)continue;
luz(fx,fy,11,'#ffb45a66');T(fx,Math.round(fy)-4,7,fx,Math.round(fy)+4,5,'#ffb45a');R(fx-2,fy,4,3,'#ffe9a8')}}
const poner=(v,px,py,s=1)=>x.drawImage(v,Math.round(px-40*s),Math.round(py-97*s),80*s,100*s);
const sombra=(px,py,a)=>{c.globalAlpha=.35;E(px,py,a,3,O);c.globalAlpha=1};
if(juntos<.5){
sombra(188-6*cerca,161,19);
poner(deEspaldas?espalda('val','val',t):valenFrente(t,gesto),188-6*cerca,160);
const py=194+(1-entrada)*75-cerca*30;
poner(espalda('zoe','zoe',t,camina?Math.round(Math.sin(t*7)*3):0),108+48*cerca,py+(camina?Math.abs(Math.sin(t*7))*2:0),1.3-.25*cerca)}
else{
sombra(160,165,34);
poner(espalda('val','val',t,0,-.4,-1),172,164);
poner(espalda('zoe','zoe',t,0,1,0),149,164,.95);
// su brazo rodeándola
L(164,116,150,125,5,'#26252e');E(148,126,2,2,PIEL);
for(let i=0;i<7;i++){const p=(t*.12+i*.143)%1;c.globalAlpha=Math.min(1,(1-p)*2);corazon(162+Math.sin(i*4+t)*(5+p*16),80-p*55,i%2?'#ff4f8b':'#ff9ec4')}
c.globalAlpha=1}
// destello suave que tapa el cambio de plano
if(juntos>0&&juntos<1){c.globalAlpha=Math.sin(juntos*Math.PI);R(-30,-30,380,240,'#ffe6d8');c.globalAlpha=1}
// pétalos
for(let i=0;i<16;i++){const p=(t*.05+i*.173)%1;R((i*67+t*6+Math.sin(t+i)*8)%330-5,p*190-5,i%3?3:2,2,i%3?'#ff7fae':'#ffc1d6')}
x.setTransform(1,0,0,1,0,0);
}
