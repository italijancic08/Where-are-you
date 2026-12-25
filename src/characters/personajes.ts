// @ts-nocheck
// Diseños tomados tal cual de la hoja de personajes
const O='#1a0f1e';
const P={
zoe:{s:'#c99070',d:'#a8705a',h:'#1d1418',l:'#4a2f33',t:'#ffffff',u:'#d8dbe8',p:'#5b84b8',q:'#3f638f'},
val:{s:'#d6a184',d:'#b37c63',h:'#231917',l:'#54403a',t:'#26252e',u:'#16151c',p:'#b8b2a4',q:'#938d80'},
cano:{s:'#d9a88a',d:'#b98266',h:'#1c1412',l:'#4a362e',t:'#f2f0ee',u:'#d9d6d6',p:'#22212a',q:'#15141a'},
mozo:{s:'#c4906e',d:'#a06e52',h:'#57505a',l:'#958c96',t:'#f4f1ea',u:'#d9d4c8',p:'#2b2933',q:'#1d1c24'}};
let glasses=true,c;
const R=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)};
const E=(cx,cy,rx,ry,k)=>{for(let y=-ry;y<=ry;y++){const w=Math.round(rx*Math.sqrt(1-(y*y)/((ry+.4)*(ry+.4))));R(cx-w,cy+y,w*2,1,k)}};
function make(w,h){const v=document.createElement('canvas');v.width=w;v.height=h;c=v.getContext('2d');return v}
function outline(v){const x=v.getContext('2d'),{width:w,height:h}=v,d=x.getImageData(0,0,w,h).data;x.fillStyle=O;
for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=(p,q)=>p>=0&&q>=0&&p<w&&q<h&&d[(q*w+p)*4+3]>0;
if(!a(i,j)&&(a(i-1,j)||a(i+1,j)||a(i,j-1)||a(i,j+1)))x.fillRect(i,j,1,1)}return v}

export function sprite(who,dir,anim,f){
const v=make(32,50),k=P[who],z=who=='zoe',lentes=z||(glasses&&who!='mozo'),side=dir=='left'||dir=='right',back=dir=='up';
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
 if(lentes){const g=z?'#e0b35a':'#111';R(9+x,12+y,5,1,g);R(9+x,15+y,5,1,g);R(9+x,13+y,1,2,g);R(13+x,13+y,5,1,g)}
 if(!z){R(9+x,17+y,4,1,k.h);R(10+x,19+y,3,1,k.l)}else R(10+x,17+y,3,1,'#a04a55')}
else{E(16,12+y,8,8,k.s);R(12,19+y,8,1,k.d);
 if(back){E(16,z?11+y:10+y,9,z?9:8,k.h);if(z){hairBack();R(12,6+y,2,24,k.l);R(19,9+y,1,20,k.l)}else{R(11,5+y,9,2,k.l);R(12,17+y,8,2,k.h)}}
 else{if(z){E(16,7+y,9,4,k.h);R(7,8+y,3,22,k.h);R(22,8+y,3,22,k.h);R(10,8+y,3,3,k.h);R(19,8+y,3,3,k.h);R(15,3+y,1,5,k.l);R(8,15+y,1,12,k.l)}
  else{E(16,7+y,10,5,k.h);R(7,8+y,3,6,k.h);R(22,8+y,3,6,k.h);[10,13,16,19].forEach((x,i)=>R(x,11+y,2,i%2?2:1,k.h));R(11,4+y,4,1,k.l);R(17,5+y,4,1,k.l)}
  R(11,13+y,2,2,O);R(19,13+y,2,2,O);
  if(lentes){const g=z?'#e0b35a':'#111';[9,18].forEach(x=>{R(x,12+y,6,1,g);R(x,15+y,6,1,g);R(x,13+y,1,2,g);R(x+5,13+y,1,2,g)});R(15,13+y,3,1,g)}
  R(15,16+y,2,1,k.d);
  if(z)R(14,18+y,4,1,'#a04a55');else{R(13,17+y,6,1,'#3d2a24');R(14,18+y,4,1,'#b06a60');R(15,19+y,2,1,k.l)}}}
// Cano: rulos, lentes negros y remera blanca con estampa roja
if(who=='cano'){const x=lean,curls=a=>a.forEach(([i,j])=>E(i+x,j+y,2,2,k.h));
if(side){curls([[10,6],[13,3],[18,2],[22,4],[25,8],[24,13]]);R(10+x,19+y,3,1,k.s);R(9+x,17+y,4,1,k.s);}
else{curls([[9,6],[12,3],[16,2],[20,3],[23,6],[7,9],[25,9]]);
if(!back){R(14,21+y,4,3,k.t);R(13,17+y,6,1,k.s);R(15,19+y,2,1,k.s);R(14,18+y,4,1,'#b06a60');
R(11,11+y,4,1,k.h);R(13,12+y,2,1,k.h);R(17,11+y,2,1,k.h);
if(anim!='phone'){R(15,24+y,2,2,k.t);R(16,27+y,1,6,k.t);R(17,24+y,4,1,'#c43a40');R(18,26+y,3,1,'#c43a40')}}}
[[10,5],[15,2],[19,6],[22,5],[13,8]].forEach(([i,j])=>R(i+x,j+y,2,1,k.l))}
if(who=='mozo'&&!back){R(tx,29+y,tw,9,'#8a2f52');R(tx,29+y,tw,1,'#ff5fa2');
if(!side){R(13,21+y,2,3,'#d8283c');R(17,21+y,2,3,'#d8283c');R(15,22+y,2,1,'#d8283c')}else R(tx,21+y,3,2,'#d8283c')}
outline(v);
if(dir=='right'){const m=make(32,50);c.translate(32,0);c.scale(-1,1);c.drawImage(v,0,0);return m}
return v}

// Retrato de 64x72
export function face(who){
const v=make(64,72),k=P[who],z=who=='zoe';
if(z){E(32,32,23,26,k.h);R(9,34,46,38,k.h);R(14,30,3,40,k.l)}
E(32,70,24,14,k.t);R(27,48,10,12,k.d);
if(z){E(32,57,7,4,k.s)}
else if(who=='cano'){E(32,58,9,5,k.u);E(32,56,7,4,k.s);R(39,64,11,2,'#c43a40');R(41,67,8,1,'#c43a40');R(40,69,9,2,'#c43a40')}
else{R(26,57,12,6,k.s);R(29,63,6,4,k.s);R(31,66,2,6,'#565463');R(17,57,9,4,k.u);R(38,57,9,4,k.u)}
E(32,34,z?15:16,z?19:20,k.s);
if(!z){E(15,35,2,4,k.d);E(49,35,2,4,k.d)}
if(z){E(32,17,18,8,k.h);R(14,18,6,16,k.h);R(46,18,5,18,k.h);R(14,30,3,36,k.h);R(48,30,5,36,k.h);R(31,9,2,13,k.d);R(19,20,7,3,k.h);R(39,20,8,3,k.h)}
else if(who=='cano'){E(32,17,20,12,k.h);R(12,18,6,15,k.h);R(46,18,6,15,k.h);
[[13,18,5],[16,11,6],[24,7,6],[33,5,6],[42,8,6],[49,13,5],[52,21,4],[11,26,3],[20,21,4],[27,23,3],[33,20,4],[40,23,3],[46,20,4]].forEach(([a,b,r])=>E(a,b,r,r,k.h));
[[17,9],[25,5],[34,3],[43,7],[49,12],[20,16],[31,13],[40,17],[27,21],[14,20]].forEach(([a,b])=>{R(a,b,3,1,k.l);R(a+2,b+1,1,2,k.l)})}
else{E(32,16,21,13,k.h);R(12,18,6,14,k.h);R(46,18,6,14,k.h);
 [[17,11],[21,13],[25,9],[29,12],[33,8],[37,11],[41,9],[44,13]].forEach(([x,h],i)=>{R(x,22,3,h-5,k.h);R(x+1,11+i%3*3,1,9,k.l)})}
[25,39].forEach(x=>{R(x-4,29,9,z?1:2,k.h);R(x-3,33,7,3,'#fff');R(x-1,33,4,3,'#35201a');R(x,33,1,1,'#fff');R(x-4,32,9,1,O)});
R(31,35,2,8,k.d);R(29,43,6,1,k.d);R(28,42,1,1,k.d);R(35,42,1,1,k.d);
if(z){R(28,48,8,1,'#8f3b48');R(29,49,6,2,'#c56a74');R(20,40,4,2,'#d8856f');R(40,40,4,2,'#d8856f')}
else if(who=='cano'){R(27,48,10,1,'#a85a56');R(28,49,8,2,'#c4736c');}
else{R(26,46,12,1,'#4a3028');R(25,47,4,1,'#4a3028');R(35,47,4,1,'#4a3028');R(28,49,8,2,'#b56a62');for(let i=0;i<9;i++){R(27+i,53+(i%2),1,1,k.l)}}
if(who=='cano'){[24,40].forEach(x=>{R(x-8,28,16,2,'#0d0b10');R(x-7,39,14,2,'#0d0b10');R(x-8,30,2,9,'#0d0b10');R(x+6,30,2,9,'#0d0b10')});R(31,31,3,2,'#0d0b10');R(12,31,5,2,'#0d0b10');R(47,31,5,2,'#0d0b10')}
else if(z||(glasses&&who!='mozo')){const g=z?'#d9aa4e':'#15121a';[24,40].forEach(x=>{R(x-7,29,14,1,g);R(x-6,39,12,1,g);R(x-7,30,1,9,g);R(x+6,30,1,9,g)});R(31,32,3,1,g);R(12,32,5,1,g);R(47,32,5,1,g)}
if(who=='mozo'){R(22,54,8,7,'#d8283c');R(34,54,8,7,'#d8283c');R(30,56,4,4,'#a81c2c');R(26,45,12,2,k.h);R(24,47,4,2,k.h);R(36,47,4,2,k.h)}
return outline(v)}
