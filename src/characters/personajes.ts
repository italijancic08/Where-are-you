// @ts-nocheck
// Diseños tomados tal cual de la hoja de personajes
const O='#1a0f1e';
const P={
zoe:{s:'#c99070',d:'#a8705a',h:'#1d1418',l:'#4a2f33',t:'#ffffff',u:'#d8dbe8',p:'#5b84b8',q:'#3f638f'},
val:{s:'#d6a184',d:'#b37c63',h:'#231917',l:'#54403a',t:'#26252e',u:'#16151c',p:'#b8b2a4',q:'#938d80'}};
let glasses=true,c;
const R=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)};
const E=(cx,cy,rx,ry,k)=>{for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(1-(y*y)/((ry+.4)*(ry+.4))));R(cx-w,cy+y,w*2,1,k)}};
function make(w,h){const v=document.createElement('canvas');v.width=w;v.height=h;c=v.getContext('2d');return v}
function outline(v){const x=v.getContext('2d'),{width:w,height:h}=v,d=x.getImageData(0,0,w,h).data;x.fillStyle=O;
for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=(p,q)=>p>=0&&q>=0&&p<w&&q<h&&d[(q*w+p)*4+3]>0;
if(!a(i,j)&&(a(i-1,j)||a(i+1,j)||a(i,j-1)||a(i,j+1)))x.fillRect(i,j,1,1)}return v}

export function sprite(who,dir,anim,f){
const v=make(32,50),k=P[who],z=who=='zoe',side=dir=='left'||dir=='right',back=dir=='up';
const run=anim=='run',mv=run||anim=='walk',st=mv?[0,1,0,-1][f%4]:0;
const crouch=anim=='pick'?[0,3,6,3][f%4]:0;
const y=1+crouch+(anim=='idle'?f%2:0)+(mv&&!st?-(run?2:1):0),lean=run&&side?-2:0;
const hairBack=()=>{if(!z)return;side?(R(15+lean,9+y,9,22,k.h),R(19+lean,12+y,2,17,k.l)):(E(16,13+y,9,10,k.h),R(7,14+y,18,19,k.h))};
const leg=(x,dx,lift,dark)=>{const top=35+crouch,len=11-crouch-lift;
const half=Math.round(dx/2);
if(z){R(x+half,top,4,3,dark?k.q:k.p);R(x+dx,top+3,3,len-3,dark?k.d:k.s)}
else{R(x+half,top,4,Math.ceil(len/2),dark?k.q:k.p);R(x+dx,top+Math.ceil(len/2),4,Math.floor(len/2),dark?k.q:k.p)}
R(x+dx-(dir=='left'||dir=='right'?1:0),top+len,4+(side?1:0),2,dark?'#b9b9c6':'#f5f5fa')};
if(!back)hairBack();
if(side){const d=st*(run?5:3);leg(14,d,run&&st<0?3:0,true);leg(14,-d,run&&st>0?3:0,false)}
else{const a=run?4:2;leg(11,0,st>0?a:0);leg(17,0,st<0?a:0)}
const tx=side?12+lean:11,tw=side?8:10;
R(tx,21+y,tw,13,k.t);R(tx,31+y,tw,3,k.u);
if(z)R(tx,33+y,tw,3+(crouch?0:1),k.p);else R(tx,33+y,tw,2,'#3a2c28');
R(14+lean,19+y,4,3,k.s);
if(!back&&!side){if(z){}
else{R(14,21+y,4,3,k.s);R(15,24+y,2,2,k.s);R(16,27+y,1,6,'#4a4856')}}
const arm=(x,sw,len)=>{const ay=22+y+sw;R(x,ay,3,z?4:6,k.t);R(x,ay+(z?4:6),3,len-(z?4:6),k.s)};
if(anim=='phone'){arm(8,0,8);arm(21,0,8);R(12,23+y,8,11,'#4b3a5e');R(13,24+y,5,5,'#6d5a85');[[13,24],[13,27],[16,25]].forEach(([a,b])=>R(a,b+y,2,2,'#0c0a12'));R(17,24+y,1,1,'#fff');R(10,29+y,3,3,k.s);R(19,29+y,3,3,k.s)}
else if(side){const sw=st*(run?5:3);arm(14+lean-sw,run?-1:0,run?9:11)}
else{const s=st*(run?3:1),len=run?9:11+(crouch?2:0);arm(8,s,len);arm(21,-s,len);if(z&&!back)R(21,29+y-s,3,2,'#e8c9b8')}
if(side){const x=lean;E(16+x,12+y,7,8,k.s);R(8+x,13+y,2,2,k.s);
 E(17+x,8+y,8,z?5:6,k.h);R(18+x,9+y,7,z?10:8,k.h);R(9+x,6+y,5,z?4:5,k.h);R(14+x,5+y,7,2,k.l);
 R(11+x,13+y,2,2,O);R(17+x,13+y,2,3,k.d);
 if(z||glasses){const g=z?'#e0b35a':'#111';R(9+x,12+y,5,1,g);R(9+x,15+y,5,1,g);R(9+x,13+y,1,2,g);R(13+x,13+y,5,1,g)}
 if(!z){R(9+x,17+y,4,1,k.h);R(10+x,19+y,3,1,k.l)}else R(10+x,17+y,3,1,'#a04a55')}
else{E(16,12+y,8,8,k.s);R(12,19+y,8,1,k.d);
 if(back){E(16,z?11+y:10+y,9,z?9:8,k.h);if(z){hairBack();R(12,6+y,2,24,k.l);R(19,9+y,1,20,k.l)}else{R(11,5+y,9,2,k.l);R(12,17+y,8,2,k.h)}}
 else{if(z){E(16,7+y,9,4,k.h);R(7,8+y,3,22,k.h);R(22,8+y,3,22,k.h);R(10,8+y,3,3,k.h);R(19,8+y,3,3,k.h);R(15,3+y,1,5,k.l);R(8,15+y,1,12,k.l)}
  else{E(16,7+y,10,5,k.h);R(7,8+y,3,6,k.h);R(22,8+y,3,6,k.h);[10,13,16,19].forEach((x,i)=>R(x,11+y,2,i%2?2:1,k.h));R(11,4+y,4,1,k.l);R(17,5+y,4,1,k.l)}
  R(11,13+y,2,2,O);R(19,13+y,2,2,O);
  if(z||glasses){const g=z?'#e0b35a':'#111';[9,18].forEach(x=>{R(x,12+y,6,1,g);R(x,15+y,6,1,g);R(x,13+y,1,2,g);R(x+5,13+y,1,2,g)});R(15,13+y,3,1,g)}
  R(15,16+y,2,1,k.d);
  if(z)R(14,18+y,4,1,'#a04a55');else{R(13,17+y,6,1,'#3d2a24');R(14,18+y,4,1,'#b06a60');R(15,19+y,2,1,k.l)}}}
outline(v);
if(dir=='right'){const m=make(32,50);c.translate(32,0);c.scale(-1,1);c.drawImage(v,0,0);return m}
return v}

