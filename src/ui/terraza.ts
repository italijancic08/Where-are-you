// @ts-nocheck
// Terraza del Hotel Aurora: la escena del reencuentro de la hoja de personajes
const O='#1a0f1e';
const P={
zoe:{s:'#c99070',d:'#a8705a',h:'#1d1418',l:'#4a2f33',t:'#ffffff',u:'#d8dbe8',p:'#5b84b8',q:'#3f638f'},
val:{s:'#d6a184',d:'#b37c63',h:'#231917',l:'#54403a',t:'#26252e',u:'#16151c',p:'#b8b2a4',q:'#938d80'},
cano:{s:'#d9a88a',d:'#b98266',h:'#1c1412',l:'#4a362e',t:'#f2f0ee',u:'#d9d6d6',p:'#22212a',q:'#15141a'},
mozo:{s:'#c4906e',d:'#a06e52',h:'#57505a',l:'#958c96',t:'#f4f1ea',u:'#d9d4c8',p:'#2b2933',q:'#1d1c24'}};
let glasses=true,c;
const R=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)};
const E=(cx,cy,rx,ry,k)=>{for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(1-(y*y)/((ry+.4)*(ry+.4))));R(cx-w,cy+y,w*2,1,k)}};
function make(w,h){const v=document.createElement('canvas');v.width=w;v.height=h;c=v.getContext('2d',{willReadFrequently:true});return v}
function outline(v){const x=v.getContext('2d',{willReadFrequently:true}),{width:w,height:h}=v,d=x.getImageData(0,0,w,h).data;x.fillStyle=O;
for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=(p,q)=>p>=0&&q>=0&&p<w&&q<h&&d[(q*w+p)*4+3]>0;
if(!a(i,j)&&(a(i-1,j)||a(i+1,j)||a(i,j-1)||a(i,j+1)))x.fillRect(i,j,1,1)}return v}

const L=(a,b,x,y,w,k)=>{const n=Math.ceil(Math.hypot(x-a,y-b))||1;for(let i=0;i<=n;i++)R(Math.round(a+(x-a)*i/n-w/2),Math.round(b+(y-b)*i/n-w/2),w,w,k)};
function person(who,o){const v=make(90,120),k=P[who],z=who=='zoe',t=o.t,w=Math.sin(t*2.5)*2;
const leg=(hx,fx,ky,dark)=>{const kx=(hx+fx)/2+2;L(hx,70,kx,ky,9,z?(dark?k.d:k.s):(dark?k.q:k.p));L(kx,ky,fx,106,7,z?(dark?k.d:k.s):(dark?k.q:k.p));if(z){L(hx,70,(hx+kx)/2,80,10,dark?k.q:k.p);R((hx+kx)/2-5,83,10,1,'#c4d6ee')}R(fx-4,106,12,6,'#f4f4fa');R(fx-4,110,12,2,'#9a9ab0')};
const arm=(sx,hx,hy,dark)=>{const ex=(sx+hx)/2-2,ey=(46+hy)/2+3;L(sx,46,ex,ey,6,dark?k.d:k.s);L(ex,ey,hx,hy,5,dark?k.d:k.s);const f=z?.6:1.1;L(sx,46,sx+(ex-sx)*f,46+(ey-46)*f,8,dark?k.u:k.t);R(hx-2,hy-2,5,5,dark?k.d:k.s)};
const boca=(bx,by)=>{const g=o.gesto,rojo=z?'#b8505f':'#b06a60';
if(g=='feliz'||g=='enamorado'){R(bx-1,by,7,3,'#5a2030');R(bx,by,5,1,'#fff')}
else if(g=='sorpresa')R(bx+1,by,3,4,'#5a2030');
else if(g=='triste'){R(bx+1,by,3,1,rojo);R(bx,by+1,1,1,rojo);R(bx+4,by+1,1,1,rojo)}
else if(g=='nervioso'){for(let i=0;i<6;i++)R(bx+i,by+(i%2),1,1,rojo)}
else R(bx,by,5,z?2:1,rojo)};
if(o.back){leg(39,38,90);leg(51,52,90);L(45,48,45,66,23,k.t);L(45,48,45,66,1,k.u);R(34,67,23,6,k.p);arm(34,31,74);arm(56,59,74);R(41,36,9,8,k.d);E(45,27,12,13,k.s);E(45,23,14,13,k.h);[36,41,47,52].forEach((x,i)=>L(x,15+i%2*3,x+w,31,2,k.l));return outline(v)}
if(z){for(let i=0;i<16;i++)L(34+i*.8,22,25+i+Math.sin(t*3+i*.6)*2.5,66+i%3*3,3,i%5==2?k.l:k.h)}
const s=o.walk?Math.sin(t*7)*11:4;
arm(43,45-s*.7+o.reach*18,72-o.reach*22,true);leg(43,44-s,89,true);leg(47,47+s,89);
L(45,48,45,65,17,k.t);R(37,66,17,6,k.p);R(37,66,17,2,z?k.q:'#3a2c28');L(46,36,46,43,7,k.d);
E(46,27,12,13,k.s);R(57,27,3,4,k.s);R(36,27,4,6,k.d);
const g_=o.gesto,corazon=(a,b,col)=>{R(a,b,2,2,col);R(a+3,b,2,2,col);R(a,b+1,5,2,col);R(a+1,b+3,3,1,col);R(a+2,b+4,1,1,col)};
if(o.shut||g_=='feliz'){R(50,26,1,1,O);R(51,25,3,1,O);R(54,26,1,1,O)}
else if(g_=='enamorado')corazon(50,23,'#ff2f74');
else if(g_=='sorpresa'){R(50,23,5,6,'#fff');R(51,24,3,4,O);R(52,24,1,1,'#fff')}
else if(Math.sin(t*1.7+(z?2:0))>.985)R(50,26,5,1,O);
else{R(51,24,3,4,O);R(52,24,1,1,'#fff')}
if(g_=='sorpresa')R(50,19,6,1,k.h);
else if(g_=='nervioso'||g_=='triste'){R(49,22,3,1,k.h);R(52,21,2,1,k.h);R(54,20,3,1,k.h)}
else R(50,21,6,1,k.h);
R(48,31,4,2,'#d8806f');if(g_&&g_!='sorpresa'&&g_!='triste')R(46,30,8,3,'#e8687a');
if(z){E(42,17,13,7,k.h);R(50,13,5,5,k.h);L(38,18,34+w,48,5,k.h);R(36,13,11,1,k.l);boca(52,35)}
else{E(43,17,15,8,k.h);E(35,24,6,9,k.h);for(let i=0;i<5;i++)L(46+i*2,13,49+i*2+w*.5,18+i%2*3,3,k.h);L(34,13,50,11,1,k.l);R(51,33,7,2,'#3d2a24');boca(52,36);for(let i=0;i<5;i++)R(48+i*2,39-i%2,1,1,k.l)}
if(z||glasses){const g=z?'#d9aa4e':'#15121a';R(49,22,9,1,g);R(49,29,9,1,g);R(49,22,1,8,g);R(57,22,1,8,g);R(39,24,10,1,g)}
arm(46,49+s*.7+o.reach*16,74-o.reach*18);
if(o.gesto=='nervioso'){const y=16+(t*9)%10;R(61,y,3,4,'#8fd8ff');R(62,y-2,1,2,'#8fd8ff')}
if(o.gesto=='triste'){const y=29+(t*14)%14;R(53,y,2,3,'#8fd8ff')}
return outline(v)}

// e = estado de la escena: t (reloj), zx y vx (posición de Zoe y Valen), camina, deEspaldas,
// abrazo (0 a 1), zoom (0 a 1) y corazones (segundos desde el abrazo)
export function dibujarTerraza(x, e) {
const q=c=x,{t,zx,vx,camina,deEspaldas,abrazo:hug,zoom:close,corazones,gestoZoe,gestoValen,ramo,fuegos}=e,Z=1+1.2*close;
q.setTransform(3,0,0,3,0,-30);q.imageSmoothingEnabled=false;
q.translate(160,120);q.scale(Z,Z);q.translate(-160-14*close,-120);
['#2b1b5a','#4a2674','#7a3285','#b34286','#e25c7c','#f7836a','#fdae66','#ffd27a'].forEach((k,i)=>R(-20,-60+i*22+(i?0:-20),360,i?23:43,k));
for(let i=0;i<30;i++)if((i+Math.floor(t*2))%5)R(i*73%320,i*29%50-30,1,1,'#fff');
E(95,108,26,26,'#ffe9a8');for(let i=0;i<5;i++)R(65,112+i*5,60,1+i/2,'#fdae66');
for(let i=0;i<4;i++){const cx=(i*110+t*3)%420-50,cy=30+i*17%50;E(cx,cy,26,4,'#d96a94');E(cx+10,cy-3,14,5,'#f08a9c')}
// fuegos artificiales después del SÍ
if(fuegos>0)for(let f=0;f<5;f++){const p=(fuegos*.6+f*.37)%1,fx=40+f*62,fy=38+(f%2)*24,col=['#ff6fb0','#ffe38a','#6ff0ff','#c9a0ff','#fff'][f];
if(p<.25)R(fx,fy+(1-p*4)*60,2,5,col);else{const r=(p-.25)*44;for(let i=0;i<14;i++){const a=i*.449;R(fx+Math.cos(a)*r,fy+Math.sin(a)*r+r*r*.008,p>.75?1:2,p>.75?1:2,col)}}}
R(-20,122,360,40,'#56367c');for(let i=0;i<60;i++){const y=124+i*7%34;R((i*47+t*(4+i%3))%340-10,y,i%4*3+3,1,i%2?'#f58a85':'#8a5aa8')}
for(let i=0;i<9;i++){const h=28+i*37%55,bx=150+i*21;R(bx,140-h,17,h+20,i%2?'#2d1d4e':'#3b265f');for(let a=0;a<h-6;a+=7)for(let b=3;b<14;b+=5)if((a+b+i*3)%4)R(bx+b,144-h+a,2,3,(a+i+b+Math.floor(t))%9?'#ffd27a':'#6ff0ff')}
for(const[px,h]of[[14,80],[303,95]]){L(px,165,px+6,165-h,5,'#1d1033');for(let i=0;i<7;i++){const a=i*1.05+Math.sin(t*1.5)*.08,ex=px+6+Math.cos(a)*30,ey=165-h+Math.sin(a)*14+8;L(px+6,165-h,(px+6+ex)/2,ey-14,3,'#1d1033');L((px+6+ex)/2,ey-14,ex,ey,2,'#1d1033')}}
R(-20,162,360,80,'#6b4a68');for(let i=-20;i<340;i+=24)L(i,170,i-18,240,1,'#4d3350');R(-20,141,360,3,'#1d1033');for(let i=-20;i<340;i+=12)R(i,143,2,22,'#1d1033');
for(let i=0;i<27;i++){const lx=i*13-15,ly=20+Math.sin((i%9)/8*3.14)*14;R(lx,ly,13,1,'#1d1033');R(lx+5,ly+2,3,4,(i+Math.floor(t*3))%4?'#ffe38a':'#ff6fb0')}
const draw=(who,o,px,left,hh)=>{const m=person(who,o);c=q;q.save();q.translate(Math.round(px),172);if(left)q.scale(-1,1);q.drawImage(m,-45,-112*hh,90,120*hh);q.restore()};
draw('val',{t,gesto:gestoValen,back:deEspaldas,shut:hug>.5,reach:hug},vx,!deEspaldas,1);
draw('zoe',{t,gesto:gestoZoe,walk:camina,shut:hug>.5,reach:hug},zx,false,.94);
if(hug>.9){const b=Math.sin(t*2);L(vx+4,108,zx+4,118+b,8,P.val.u);L(vx+4,108,zx+4,117+b,6,P.val.t);R(zx,115+b,6,6,P.val.s);L(zx+3,112,vx+7,108+b,5,P.zoe.s);R(vx+6,105+b,5,5,P.zoe.s)}
// ramo de flores en la mano de Valen
if(ramo){const bx=vx-21,by=121+Math.sin(t*2);L(bx+2,by+2,bx+6,by+16,2,'#2f8a55');L(bx-4,by+3,bx+6,by+16,2,'#2f8a55');
R(bx-5,by+9,12,8,'#f3e9dc');[[-6,0],[0,-4],[5,1],[-2,3]].forEach(([a,b],i)=>{E(bx+a,by+b,3,3,i%2?'#ff5fa2':'#d8283c');R(bx+a,by+b,1,1,'#ffe38a')})}
// pétalos que caen
for(let i=0;i<22;i++){const p=((t*.07+i*.173)%1),px=(i*67+Math.sin(t+i)*9)%320;R(px,p*185,3,2,i%3?'#ff7fae':'#ffc1d6')}
if(corazones>0)for(let i=0;i<14;i++){const p=(corazones*.25+i*.137)%1,hx=175+Math.sin(i*5+t)*(8+p*45),hy=80-p*75,s=i%3?2:3,k=i%2?'#ff4f8b':'#ff9ec4';R(hx-s,hy,s,s,k);R(hx+1,hy,s,s,k);R(hx-s,hy+s-1,s*2+1,s,k);R(hx-s+1,hy+s*2-1,s*2-1,1,k)}
q.setTransform(1,0,0,1,0,0);
}

