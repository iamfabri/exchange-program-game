/* ===== ART: every picture in the game is drawn here with plain canvas 2D paths =====
   No images, fonts or libraries. Coordinates are game units: the ground is at y=0 for
   people, props and landmarks, and negative numbers go up. */
const ART=(()=>{
const TAU=Math.PI*2,INK='#2a2140',FONT='"Trebuchet MS",system-ui,sans-serif';

/* ===== small helpers ===== */
const rnd=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hash=s=>{let h=2166136261;for(const ch of s)h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0};
const mix=(a,b,t)=>{const x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16),f=s=>Math.round((x>>s&255)+((y>>s&255)-(x>>s&255))*t);return'#'+(1<<24|f(16)<<16|f(8)<<8|f(0)).toString(16).slice(1)};
const dark=(c,t)=>mix(c,'#1b1535',t==null?.25:t),light=(c,t)=>mix(c,'#ffffff',t==null?.3:t);
const wrapAt=(v,n)=>((v%n)+n)%n;
function R(c,x,y,w,h,f,r){c.fillStyle=f;if(r){c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}else c.fillRect(x,y,w,h)}
function O(c,x,y,rx,f,ry){c.fillStyle=f;c.beginPath();c.ellipse(x,y,rx,ry==null?rx:ry,0,0,TAU);c.fill()}
function trace(c,p){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])}
function P(c,f,...p){c.fillStyle=f;trace(c,p);c.closePath();c.fill()}
function S(c,f,w,...p){c.strokeStyle=f;c.lineWidth=w;c.lineCap=c.lineJoin='round';trace(c,p);c.stroke()}
function Q(c,f,w,x0,y0,cx,cy,x1,y1){c.strokeStyle=f;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(cx,cy,x1,y1);c.stroke()}
function ring(c,x,y,r,f,w){c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke()}
function dome(c,x,y,rx,f,ry){c.fillStyle=f;c.beginPath();c.ellipse(x,y,rx,ry==null?rx:ry,0,Math.PI,TAU);c.fill()}
/* words painted in the scenery, for trips in Spanish or Portuguese */
const PAINTED={es:{'EXIT':'SALIDA','EXCHANGE':'CAMBIO','Connections':'Conexiones','FISH  ·  SOUP':'PESCADO  ·  SOPA','SLOPE 1':'PISTA 1'},
 pt:{'EXIT':'SAÍDA','EXCHANGE':'CÂMBIO','TAXI':'TÁXI','AGACHE':'DUCK'}};
let painted={};
function text(c,s,x,y,px,f,max,font){c.fillStyle=f;c.font='bold '+px+'px '+(font||FONT);c.textAlign='center';c.textBaseline='middle';c.fillText(painted[s]||s,x,y,max)}
function glow(c,x,y,r,rgb,a){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(1,'rgba('+rgb+',0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
function vgrad(c,y0,y1,a,b){const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function arrow(c,x,y,s,dir,f){c.save();c.translate(x,y);c.rotate(dir);P(c,f,-s,-s*.35,0,-s*.35,0,-s*.8,s,0,0,s*.8,0,s*.35,-s,s*.35);c.restore()}

/* ===== people =====
   A jointed figure facing right with the feet at (0,0). Limb angles are measured from
   straight down, positive towards the front. */
const SKIN=['#fadcc1','#f0bd95','#da9f74','#b97b50','#8e5837','#66402a'];
const OUTFIT={
 airline:{top:'#264a86',bottom:'#1d2f57',shoes:'#23222c',scarf:'#e8474f',hat:'flight',badge:1,collar:1},
 suit:{top:'#46557a',bottom:'#303a58',shoes:'#3a2a22',tie:'#d64545',collar:1},
 officer:{top:'#24426b',bottom:'#182845',shoes:'#15151c',hat:'police',badge:1,tie:'#10182b',collar:1,belt:'#10182b'},
 worker:{top:'#3f74ab',bottom:'#2f4a6c',shoes:'#6a4a34',vest:'#ffb21c',hat:'hard'},
 artist:{top:'#f3efe4',bottom:'#5d4d8f',shoes:'#3b3247',hat:'beret',apron:'#8fd0d0',paint:1},
 guard:{top:'#cc2531',bottom:'#1d1d27',shoes:'#121218',hat:'bearskin',belt:'#f4f4f4',buttons:'#ffd75e'},
 security:{top:'#3a465e',bottom:'#252d40',shoes:'#17171f',badge:1,tie:'#111726',collar:1,belt:'#141a29'},
 casual:{top:'#e76f51',bottom:'#33658a',shoes:'#f1ece4',short:1},
 guide:{top:'#2a9d8f',bottom:'#4a4e69',shoes:'#5b4033',collar:1,badge:1},
 chef:{top:'#fbfaf5',bottom:'#3b4253',shoes:'#22222a',hat:'toque',apron:'#c9454e',buttons:'#8b93a7'},
 farmer:{top:'#c65b3f',bottom:'#3f6ea6',shoes:'#6a4a2e',overall:1,hat:'straw',short:1},
 scientist:{top:'#f7f9fc',bottom:'#4b5567',shoes:'#2e2a36',coat:1,collar:1},
 teacher:{top:'#93618e',bottom:'#4c4c66',shoes:'#3d2f2a',cardigan:'#f1e6d2'},
 student:{top:'#fdfdfd',bottom:'#2f6655',shoes:'#22222c',short:1,tie:'#2f6655',collar:1},
 swim:{top:'#e0313f',bottom:'#e0313f',shoes:'#f29b30',short:1,shorts:1,hat:'cap'},
 ranger:{top:'#6f8a3f',bottom:'#5a5136',shoes:'#4a3524',hat:'ranger',short:1,collar:1,badge:1},
 winter:{top:'#d1495b',bottom:'#33415c',shoes:'#3a2c24',hat:'beanie',scarf:'#f4d35e'},
 player:{top:'#ff7a45',bottom:'#3a5da8',shoes:'#f7f4ee',hoodie:1,pack:'#1f9e89'}
};
const seg=(x,y,a,l)=>[x+Math.sin(a)*l,y+Math.cos(a)*l];
function limb(c,col,w,...p){S(c,INK,w+2.6,...p);S(c,col,w,...p)}
function blob(c,x,y,rx,f,ry){O(c,x,y,rx+1.3,INK,(ry==null?rx:ry)+1.3);O(c,x,y,rx,f,ry)}

/* pose: {legs:[back,front] as [hip,knee], arms:[back,front] as [shoulder,elbow], lean, hip (height in the air), breath, tilt, sway, blink, mouth} */
function person(c,lk,ps){
 const legs=ps.legs.map(([th,kn])=>{const k=seg(0,0,th,17),a=seg(k[0],k[1],th-kn,17);return{k,a,sa:th-kn}});
 const hy=ps.hip!=null?ps.hip:-Math.max(legs[0].a[1],legs[1].a[1])-4.5;
 const lean=ps.lean||0,tl=22+(ps.breath||0),up=d=>[Math.sin(lean)*d,hy-Math.cos(lean)*d];
 const skin=lk.skin,[sx,sy]=up(tl-3.5);
 const leg=i=>{const l=legs[i],back=!i,x=back?-3:3,kx=x+l.k[0],ky=hy+l.k[1],ax=x+l.a[0],ay=hy+l.a[1],col=back?dark(lk.bottom,.22):lk.bottom;
  if(lk.shorts){limb(c,back?dark(skin,.15):skin,6.6,x,hy,kx,ky,ax,ay);limb(c,col,9,x,hy,(x+kx)/2,(hy+ky)/2)}
  else limb(c,col,8.2,x,hy,kx,ky,ax,ay);
  c.save();c.translate(ax,ay);c.rotate(-l.sa*.45);
  R(c,-6,-3.8,16,9,INK,4.5);R(c,-4.7,-2.6,13.4,6.6,back?dark(lk.shoes,.2):lk.shoes,3.3);
  if(lk.hoodie){R(c,-4.7,1.6,13.4,2.2,'#e8474f',1)}c.restore()};
 const arm=i=>{const back=!i,x=sx+(back?-5:2.5),y=sy+(back?0:1.5),[a,b]=ps.arms[i],e=seg(x,y,a,12),h=seg(e[0],e[1],a+b,11.5);
  const col=back?dark(lk.top,.2):lk.top,sk=back?dark(skin,.12):skin;
  if(lk.short){limb(c,sk,5.6,x,y,e[0],e[1],h[0],h[1]);limb(c,col,7.4,x,y,(x+e[0])/2,(y+e[1])/2)}
  else limb(c,col,6.8,x,y,e[0],e[1],h[0],h[1]);
  if(!back&&lk.prop)held(c,lk.prop,h[0],h[1],ps);
  blob(c,h[0],h[1],3.3,lk.gloves?'#2c3e6b':sk)};
 const head=()=>{const[nx,ny]=up(tl);c.save();c.translate(nx,ny);c.rotate(lean*.35+(ps.tilt||0));face(c,lk,ps);c.restore()};

 arm(0);leg(0);
 if(lk.pack){c.save();c.translate(0,hy);c.rotate(lean);R(c,-19.5,-tl+1,13,21,INK,6);R(c,-18,-tl+2.5,10.5,18,lk.pack,5);R(c,-18.5,-tl+11,9,8,light(lk.pack,.25),3);c.restore()}
 leg(1);
 if(lk.skirt){P(c,INK,-10.5,hy-4,10.5,hy-4,15,hy+14,-15,hy+14);P(c,lk.bottom,-9,hy-3,9,hy-3,13.3,hy+12.6,-13.3,hy+12.6);S(c,dark(lk.bottom,.2),1,-2,hy,-4,hy+12)}
 /* torso */
 c.save();c.translate(0,hy);c.rotate(lean);
 const body=()=>{c.beginPath();c.moveTo(-8.6,2.5);c.lineTo(-10.2,-tl+5);c.quadraticCurveTo(-9.5,-tl-1.5,-1,-tl-1.5);c.quadraticCurveTo(10.5,-tl-1,10.5,-tl+6);c.lineTo(9,2.5);c.quadraticCurveTo(0,5.5,-8.6,2.5);c.closePath()};
 body();c.strokeStyle=INK;c.lineWidth=2.8;c.stroke();c.fillStyle=lk.top;c.fill();
 c.save();body();c.clip();
 R(c,-12,-tl-3,7,tl+9,'rgba(20,14,50,.14)');
 if(!lk.coat&&!lk.skirt)R(c,-12,-1.5,24,8,lk.bottom);
 if(lk.overall){R(c,-6,-13,14,13,lk.bottom,2);S(c,lk.bottom,3,-5,-12,-7,-tl);S(c,lk.bottom,3,7,-12,9,-tl);O(c,-4,-10.5,1.4,'#ffd75e');O(c,6,-10.5,1.4,'#ffd75e')}
 if(lk.vest){R(c,-12,-tl-2,10,tl+3,lk.vest);R(c,4,-tl-2,10,tl+3,lk.vest);R(c,-12,-7,24,2.6,'#eef3f7')}
 if(lk.cardigan){P(c,lk.cardigan,1,-tl-2,10,-tl-2,6,2,4,2)}
 if(lk.collar){P(c,'#fff',-1,-tl-2,9,-tl-2,5,-tl+6);}
 if(lk.tie){P(c,lk.tie,4,-tl+1,6.6,-tl+1,7.6,-tl+12,5,-tl+15,3,-tl+12)}
 if(lk.hoodie){S(c,'#fff',1.3,3,-tl+2,3,-tl+10);S(c,'#fff',1.3,7,-tl+2,7.5,-tl+9);Q(c,dark(lk.top,.22),1.6,-6,-6,2,-10,10,-6)}
 if(lk.buttons)for(let k=0;k<3;k++)O(c,5,-tl+6+k*5.5,1.3,lk.buttons);
 if(lk.apron){R(c,-3,-12,14,20,lk.apron,2);if(lk.paint){O(c,2,-4,1.8,'#ff5d8f');O(c,7,-8,1.5,'#ffd23f')}}
 if(lk.belt)R(c,-12,-4.5,24,3.4,lk.belt);
 if(lk.coat){S(c,'#c3cad8',1.2,4,-tl+4,4,4);R(c,-6,-7,5,4,'#dde3ee',1)}
 c.restore();
 if(lk.coat){R(c,-9.6,0,19,10,lk.top,3);S(c,'#c3cad8',1.2,3,0,3,9)}
 if(lk.hoodie){O(c,-6,-tl+1,7,dark(lk.top,.15),4.5)}
 if(lk.pack)S(c,dark(lk.pack,.25),3,-8,-tl+2,-3,-tl+13);
 if(lk.scarf){R(c,-6,-tl-2.5,14,5.5,lk.scarf,2.5);P(c,lk.scarf,5,-tl+1,9,-tl+1,9.5,-tl+10,6,-tl+9)}
 if(lk.badge){O(c,-3,-tl+8,2.2,'#ffd75e')}
 c.restore();
 head();
 arm(1);
}

/* head and face, drawn from the neck point */
function face(c,lk,ps){
 const skin=lk.skin,h=lk.hair,style=lk.style,sw=ps.sway||0,hat=lk.hat;
 const hairBlob=(x,y,rx,ry)=>blob(c,x,y,rx,h,ry);
 R(c,-3.2,-5,7.4,8,dark(skin,.16),2);
 /* hair behind the head */
 if(style=='long'||style=='braids'){hairBlob(-4.5-sw,-8,11.5,16)}
 if(style=='bob')hairBlob(-2,-11,15,14.5);
 if(style=='pony'){c.save();c.translate(-10,-19);c.rotate(.5+sw*.12);hairBlob(-4,7,5.2,11);c.restore()}
 if(style=='bun')hairBlob(-10,-26,6.5);
 if(style=='afro')hairBlob(-1.5,-19,17.5,16.5);
 if(style=='curly')for(const[x,y]of[[-11,-6],[-13,-14],[-9,-23],[0,-27],[9,-24]])hairBlob(x,y,6.2);
 blob(c,1,-13.5,12.6,skin,13.2);
 O(c,-5.2,-11.5,3,dark(skin,.34),3.8);O(c,-4.9,-11.5,2.4,skin,3.1);Q(c,dark(skin,.3),1,-6,-13.2,-3.4,-12,-5,-9.8);
 /* face */
 O(c,3,-7.5,2.6,'rgba(232,84,96,.26)',1.9);
 if(ps.blink)S(c,INK,1.5,3.3,-14.5,6.3,-14.5),S(c,INK,1.5,9.6,-14.5,12,-14.5);
 else{O(c,5,-14.5,1.9,INK,2.5);O(c,10.8,-14.5,1.65,INK,2.35);O(c,5.6,-15.5,.7,'#fff');O(c,11.3,-15.5,.65,'#fff')}
 const brow=dark(h=='#d8d5dd'?'#8d8a96':h,.2);
 Q(c,brow,1.5,2.6,-18.6,5,-20.4,7.6,-19.2);Q(c,brow,1.4,9.4,-19.2,11.4,-20.2,13,-18.8);
 c.beginPath();c.moveTo(12.4,-13.4);c.quadraticCurveTo(17.2,-9.4,12.2,-8.4);c.fillStyle=skin;c.fill();c.strokeStyle=INK;c.lineWidth=1.3;c.stroke();
 if(lk.beard){c.fillStyle=h;c.beginPath();c.moveTo(-4,-9);c.quadraticCurveTo(-3,4,7,1.5);c.quadraticCurveTo(14,-.5,13,-8);c.quadraticCurveTo(8,-3,3,-6);c.closePath();c.fill()}
 if(ps.mouth)O(c,8.4,-4.6,2.1,'#7c2638',2.6);
 else Q(c,lk.beard?'#f6d9c8':'#9c3b47',1.5,5.6,-5.6,8.4,-2.8,11.2,-5.6);
 if(lk.mustache){Q(c,h,2.6,4,-6,8,-9,8.4,-7);Q(c,h,2.6,8.4,-7,11,-9,13,-6)}
 /* hair in front */
 if(style!='bald'&&style!='afro'){c.fillStyle=h;c.beginPath();c.ellipse(1,-14,14,14.6,0,Math.PI*.88,Math.PI*1.86);
  if(style=='spiky'){c.lineTo(9,-22);c.lineTo(7,-18);c.lineTo(3,-22.5);c.lineTo(0,-18.5);c.lineTo(-5,-20)}
  else if(style=='bob'||style=='long'||style=='braids'){c.quadraticCurveTo(7,-18,-2,-20);c.quadraticCurveTo(-5,-15,-5,-7)}
  else c.quadraticCurveTo(7,-20.5,-1,-20);
  c.quadraticCurveTo(-7,-19,-9.5,-10);c.closePath();c.fill();
  Q(c,light(h,.28),1.6,-4,-24.5,3,-27.5,8,-24)}
 else if(style=='afro'){c.fillStyle=h;c.beginPath();c.ellipse(1,-15,13.4,13.2,0,Math.PI*1.02,Math.PI*1.88);c.quadraticCurveTo(0,-23,-11,-14);c.fill()}
 else{Q(c,h,3.5,-10,-17,-11,-11,-9,-8)}
 if(style=='braids')for(let k=0;k<4;k++){hairBlob(-9-sw*(k/3),-2+k*5,3.4,3.2)}
 if(style=='braids')O(c,-9-sw,18,3,'#ffd23f',2);
 if(lk.glasses){ring(c,4.8,-14.4,4.2,INK,1.3);ring(c,12,-14.4,3.4,INK,1.3);S(c,INK,1.2,.6,-15,-5,-13)}
 const HAT={
  flight(){R(c,-11,-29.5,25,7,INK,3);R(c,-10,-28.6,23,5.4,'#24447c',2);dome(c,1,-28,11,'#2c5296',6);P(c,'#141c33',8,-23.6,19,-22,8,-20.5);O(c,6,-27,2,'#ffd75e')},
  police(){P(c,INK,-13,-22,-16,-33,18,-33,15,-22);P(c,'#24426b',-12,-23,-14.4,-31.6,16.4,-31.6,14,-23);R(c,-12,-25.5,26,3.6,'#f4f4f4');for(let k=0;k<5;k++)R(c,-12+k*5.4,-25.5,2.7,3.6,'#141c33');P(c,'#10131f',8,-22.4,20,-20.6,8,-19.4);O(c,4,-29,2.2,'#ffd75e')},
  toque(){R(c,-9.5,-32,21,9,INK,2);for(const[x,y,r]of[[-7,-34,6.5],[1,-38,8],[9.5,-34,6.5]])blob(c,x,y,r,'#fff');R(c,-8.5,-31.5,19,7.5,'#fff',1.5);S(c,'#cfd3df',1,-3,-31,-3,-25);S(c,'#cfd3df',1,4,-31,4,-25)},
  straw(){blob(c,1,-24,21,'#e8c46a',5);c.fillStyle=INK;dome(c,1,-24,12.6,INK,11.6);dome(c,1,-24.5,11.4,'#efd07c',10.4);R(c,-10,-28,22.6,4,'#a8552f')},
  beret(){c.save();c.translate(-1,-26);c.rotate(-.15);blob(c,0,0,15.5,'#c1334a',6.5);S(c,INK,2.4,-1,-6,0,-10);c.restore()},
  bearskin(){R(c,-14,-50,31,33,INK,14);R(c,-12.6,-48.6,28.2,30.6,'#1b1b24',13);R(c,-8,-45,5,20,'#2f2f3c',3);S(c,'#ffd75e',1.8,-9,-17,-1,-2,8,-1)},
  hard(){dome(c,1,-22.5,15,INK,13.5);dome(c,1,-23,13.6,'#ffd23f',12);R(c,-14,-24,31,4,INK,2);R(c,-12.8,-23.2,28.8,2.4,'#ffd23f',1);R(c,-1,-35,4.5,11,'#f0b51e',2)},
  cap(){dome(c,1,-21.5,14.2,INK,12);dome(c,1,-22,13,'#2b8fd6',10.8);P(c,'#1f6ea8',8,-23,22,-21,9,-19.4)},
  ranger(){blob(c,1,-25,18,'#8a7a4a',4);dome(c,1,-25,11.4,INK,12);dome(c,1,-25.4,10.2,'#a3925a',10.6);R(c,-9,-29,20,3.6,'#4a3a24')},
  beanie(){dome(c,1,-19,14.4,INK,16);dome(c,1,-19.4,13,'#3f7cc4',14.4);R(c,-13,-23,28,5,'#f4d35e',2.5);blob(c,1,-35,4,'#f4d35e')},
  sun(){blob(c,1,-23.5,19,'#f7ede0',4.6);dome(c,1,-23.5,11.6,'#f7ede0',9.5);R(c,-10,-26.5,22,3.4,'#e76f51')}
 };
 if(hat&&HAT[hat])HAT[hat]();
}

/* things people hold in the front hand */
function held(c,what,x,y,ps){const t=ps.t||0;
 const H={
  passport(){R(c,x-1,y-12,10,13,INK,2);R(c,x,y-11,8,11,'#8f2436',1.5);ring(c,x+4,y-6,2.2,'#ffd75e',1)},
  clipboard(){R(c,x-2,y-13,13,16,INK,2);R(c,x-1,y-12,11,14,'#c99560',1);R(c,x+.5,y-9,8,9,'#fff');for(let k=0;k<3;k++)R(c,x+2,y-7+k*3,5,1,'#8890a8')},
  spoon(){S(c,INK,4.4,x,y,x+6,y-13);S(c,'#dfe5ee',2.2,x,y,x+6,y-13);blob(c,x+7.5,y-15.5,3,'#dfe5ee',4)},
  mango(){blob(c,x+3,y-5,6,'#ffb22e',5);O(c,x+5,y-7,2.6,'#ff7b39');S(c,'#3f8f43',2.4,x+2,y-10,x+6,y-13)},
  pizza(){P(c,INK,x-5,y-6,x+17,y-9,x+7,y+10);P(c,'#ffd56b',x-3,y-5,x+14,y-7,x+7,y+7);S(c,'#c67a35',3.6,x-3,y-5.5,x+14,y-7.6);O(c,x+5,y-1,2,'#d6453d');O(c,x+9,y-4,1.6,'#d6453d')},
  umbrella(){S(c,INK,2.4,x,y+6,x,y-34);c.save();c.translate(x,y-34);dome(c,0,0,27,INK,17);dome(c,0,-.6,25.6,'#d1495b',15.6);for(const d of[-17,0,17])dome(c,d,.4,8.6,'#e8788a',3);S(c,INK,2,0,-15,0,-19);c.restore()},
  book(){R(c,x-2,y-11,13,14,INK,2);R(c,x-1,y-10,11,12,'#2f7d6d',1);R(c,x+1,y-7,7,2,'#f2e3b0')},
  map(){R(c,x-4,y-12,20,15,INK,2);R(c,x-3,y-11,18,13,'#fdf3d6',1);S(c,'#5aa0d8',1.6,x-1,y-8,x+5,y-5,x+9,y-8,x+13,y-3);O(c,x+10,y-6,1.8,'#e8474f')},
  drum(){const k=Math.sin(t/7)*2;blob(c,x-3,y+10+k*.3,11,'#e9d3a6',5);R(c,x-14,y+10,22,12,'#c8454f',3);S(c,'#ffd75e',1.2,x-14,y+11,x-9,y+21,x-4,y+11,x+1,y+21,x+6,y+11)},
  telescope(){S(c,INK,8,x-6,y+2,x+17,y-14);S(c,'#c9a227',5.4,x-6,y+2,x+17,y-14);S(c,INK,10,x+14,y-12,x+18,y-15)},
  ring(){ring(c,x+2,y+6,9,INK,7.6);ring(c,x+2,y+6,9,'#fff',5);for(let k=0;k<4;k++){c.strokeStyle='#e0313f';c.lineWidth=5;c.beginPath();c.arc(x+2,y+6,9,k*TAU/4,k*TAU/4+.7);c.stroke()}},
  skate(){R(c,x-2,y+1,12,9,INK,3);R(c,x-1,y+2,10,7,'#fff',2);S(c,'#9aa6b8',2,x-2,y+12,x+11,y+12)},
  fork(){S(c,INK,4,x,y,x+5,y-14);S(c,'#dfe5ee',2,x,y,x+5,y-14);for(const d of[-3,0,3])S(c,'#dfe5ee',1.4,x+5+d,y-14,x+6+d,y-20)},
  flag(){S(c,INK,2.4,x,y+4,x+3,y-24);P(c,'#ffd23f',x+3,y-24,x+19,y-20,x+3,y-15)},
  tray(){blob(c,x+4,y-4,13,'#c9cfdb',2.6);R(c,x-2,y-13,6,8,'#ffb22e',1.5);R(c,x+7,y-10,7,5,'#fff',1.5)},
  apple(){blob(c,x+3,y-4,5,'#e8474f');S(c,'#5a3a20',1.6,x+3,y-8,x+4,y-12)},
  fish(){blob(c,x+8,y-3,9,'#9fc0d8',4);P(c,'#7fa6c4',x-1,y-3,x-7,y-8,x-7,y+2);O(c,x+13,y-4,1,INK)},
  key(){ring(c,x+2,y-7,3.6,'#e0a526',2.4);S(c,'#e0a526',2.4,x+4,y-5,x+11,y+1);S(c,'#e0a526',2,x+8,y-2,x+6,y)}
 };
 if(H[what])H[what]();
}

/* ----- who is who: the person at each place, matching how the question calls them ----- */
/* [outfit, woman, skin, hair colour, hair style, extras] */
const HAIR={black:'#211a22',dark:'#3d2519',brown:'#6e4022',auburn:'#8d3a22',ginger:'#c25a24',blond:'#d9a53f',grey:'#b4b1bd',white:'#d8d5dd'};
const WHO={
 'CHECK-IN  FLIGHT BA248':['airline',1,1,'brown','bun',{prop:'passport'}],
 'DEPARTURES  LONDON  BA248  GATE 12  ON TIME':['casual',0,3,'black','short',{top:'#7a9e58',prop:'passport',pack:'#8c6a4f'}],
 'GATE 12  BOARDING NOW':['airline',1,4,'black','bun',{prop:'passport'}],
 'WELCOME TO LONDON  BORDER CONTROL':['officer',0,1,'brown','short',{mustache:1,prop:'passport'}],
 'LONDON UNDERGROUND  MIND THE GAP':['worker',0,3,'dark','short',{beard:1}],
 'WESTMINSTER  BIG BEN':['casual',0,0,'ginger','curly',{top:'#8266c9',prop:'map'}],
 'LONDON EYE  RIVER THAMES':['suit',1,2,'black','bob',{prop:'clipboard'}],
 'BUCKINGHAM PALACE  CHANGING OF THE GUARD':['guard',0,1,'dark','short',{still:1}],
 'TOWER BRIDGE  PHOTO SPOT':['casual',1,5,'black','braids',{top:'#f2b134',prop:'map'}],
 'WELCOME TO SYDNEY':['airline',0,2,'blond','spiky',{prop:'map'}],
 'TRAIN  CITY CENTRE  PLATFORM 3':['worker',1,1,'auburn','pony',{}],
 'BEACH CAFÉ  MENU':['chef',0,2,'dark','short',{hat:null,prop:'clipboard',short:1}],
 'SYDNEY OPERA HOUSE':['guide',1,0,'blond','long',{top:'#6a4c93',prop:'clipboard'}],
 'WILDLIFE PARK  KOALAS':['ranger',0,3,'dark','short',{beard:1}],
 'GREAT BARRIER REEF  BOAT TOUR':['swim',1,2,'brown','pony',{hat:null,top:'#127c9c',bottom:'#127c9c',prop:'ring'}],
 'TAXI  MANHATTAN':['casual',0,4,'black','short',{top:'#4b5563',hat:'cap',mustache:1,prop:'key'}],
 'HOTEL CENTRAL  RECEPTION':['suit',1,1,'auburn','bun',{top:'#7a2f45',prop:'key',tie:null,scarf:'#f4d35e'}],
 'SUBWAY  DOWNTOWN':['casual',1,3,'black','afro',{top:'#e05a8a',prop:'map'}],
 'CENTRAL PARK  MANHATTAN':['casual',1,1,'dark','long',{top:'#59a5d8',prop:'book'}],
 'LIBERTY ISLAND  FERRY':['airline',0,4,'black','short',{scarf:null,tie:'#e8474f',prop:'map'}],
 'TIMES SQUARE  BROADWAY':['chef',0,2,'black','short',{mustache:1,prop:'pizza'}],
 'WELCOME TO TORONTO  IMMIGRATION':['officer',0,0,'grey','short',{glasses:1,prop:'passport'}],
 'CN TOWER  TORONTO':['suit',0,5,'black','short',{prop:'clipboard'}],
 'COFFEE SHOP  HOT CHOCOLATE':['chef',1,1,'ginger','pony',{hat:null,apron:'#6b4a35',top:'#2f6655',prop:'tray'}],
 'NIAGARA FALLS  VIEWPOINT':['guide',1,2,'dark','pony',{top:'#f2c230',hat:'cap',prop:'flag'}],
 'RIDEAU CANAL  OTTAWA':['winter',0,0,'blond','short',{prop:'skate',gloves:1}],
 'BANFF NATIONAL PARK  ROCKIES':['ranger',0,1,'brown','short',{beard:1}],
 'WELCOME TO MANILA':['airline',1,2,'black','long',{prop:'map'}],
 'JEEPNEY  MANILA STREETS':['casual',0,3,'black','short',{top:'#f4f1e8',hat:'cap',mustache:1}],
 'FRESH MARKET  MANGOES':['chef',0,3,'black','short',{hat:'straw',apron:'#3f8f43',prop:'mango'}],
 'PALAWAN  ISLAND HOPPING':['casual',0,3,'black','spiky',{top:'#19a7a0',shorts:1,hat:'sun',prop:'map'}],
 'CHOCOLATE HILLS  BOHOL':['guide',0,2,'black','short',{prop:'flag'}],
 'SCHOOL VISIT  CEBU':['student',0,2,'black','spiky',{prop:'book'}],
 'WELCOME TO DUBLIN  ARRIVALS':['airline',0,0,'ginger','short',{scarf:null,tie:'#2f8f5b'}],
 'CLIFFS OF MOHER  COUNTY CLARE':['guide',0,0,'auburn','curly',{top:'#2e6f95',hat:'beanie',beard:1,prop:'flag'}],
 'IRISH PUB  STEW AND MUSIC':['chef',0,0,'ginger','short',{hat:null,apron:'#2f6655',prop:'tray'}],
 'DUBLIN CASTLE  HISTORY TOUR':['guide',1,1,'auburn','long',{top:'#37664f',prop:'flag'}],
 'TRINITY COLLEGE  OLD LIBRARY':['teacher',1,0,'grey','bun',{glasses:1,prop:'book'}],
 'HA’PENNY BRIDGE  RIVER LIFFEY':['teacher',1,1,'white','bun',{glasses:1,top:'#5c7fa8',prop:'umbrella'}],
 'WELCOME TO AUCKLAND  BIOSECURITY':['officer',1,3,'black','bun',{top:'#2b5d52',prop:'clipboard'}],
 'MILFORD SOUND  FIORDLAND':['guide',0,3,'black','curly',{top:'#c1503d',prop:'flag'}],
 'SHEEP FARM  WELCOME':['farmer',0,1,'grey','short',{beard:1}],
 'SKY TOWER  AUCKLAND':['suit',0,2,'dark','spiky',{tie:null,top:'#1f7a8c'}],
 'ROTORUA  GEOTHERMAL PARK':['ranger',1,3,'black','long',{prop:'map'}],
 'MARAE  A MĀORI WELCOME':['teacher',1,3,'black','long',{top:'#1f2433',cardigan:'#9c2f2f',bottom:'#1f2433'}],
 'WELCOME TO RIO  ARRIVALS':['casual',0,4,'black','short',{top:'#f2c230',prop:'key'}],
 'SUGARLOAF MOUNTAIN  CABLE CAR':['worker',0,3,'black','spiky',{hat:'cap'}],
 'STREET MARKET  PASTEL AND CANE JUICE':['farmer',1,4,'black','curly',{apron:'#f4d35e',overall:null,prop:'tray'}],
 'OURO PRETO  MINAS GERAIS':['guide',1,2,'brown','pony',{top:'#b5652d',prop:'flag'}],
 'IGUAZU FALLS  PARANÁ':['ranger',0,4,'black','short',{}],
 'PELOURINHO  SALVADOR':['casual',0,5,'black','afro',{top:'#f4d35e',bottom:'#2a9d5f',prop:'drum'}],
 'WELCOME TO SANTIAGO  ARRIVALS':['officer',0,2,'black','short',{prop:'clipboard'}],
 'THE ANDES  VIEWPOINT':['winter',1,2,'dark','long',{prop:'flag'}],
 'ATACAMA DESERT  STAR TOUR':['scientist',1,1,'black','bob',{glasses:1,prop:'telescope'}],
 'VALPARAÍSO  COLOURFUL HILLS':['artist',1,2,'auburn','curly',{}],
 'EASTER ISLAND  RAPA NUI':['guide',0,3,'black','long',{top:'#3f7d5a'}],
 'CENTRAL MARKET  SANTIAGO':['chef',0,2,'dark','short',{mustache:1,prop:'spoon'}],
 'WELCOME TO MADRID  TERMINAL 4':['airline',1,1,'dark','pony',{prop:'map'}],
 'PRADO MUSEUM  MADRID':['security',0,1,'grey','bald',{mustache:1,still:1}],
 'SAGRADA FAMÍLIA  BARCELONA':['suit',1,2,'brown','long',{tie:null,top:'#3d7a78',prop:'clipboard'}],
 'TAPAS RESTAURANT  SEVILLE':['chef',0,1,'black','short',{hat:null,apron:'#22222c',prop:'tray'}],
 'THE ALHAMBRA  GRANADA':['teacher',0,2,'dark','short',{cardigan:null,top:'#a8763e',beard:1,prop:'book'}],
 'BEACH  VALENCIA':['swim',0,2,'brown','spiky',{prop:'ring'}],
 'HARBOUR BRIDGE  SYDNEY':['guide',1,4,'black','bun',{top:'#2b5d8c',hat:'hard'}],
 'MELBOURNE  CITY TRAM':['airline',0,2,'brown','short',{scarf:null,tie:'#2f7d4f'}],
 'ULURU  NORTHERN TERRITORY':['ranger',1,4,'black','curly',{prop:'map'}],
 'NATURAL HISTORY MUSEUM  DINOSAURS':['scientist',1,5,'black','bun',{glasses:1,prop:'clipboard'}],
 'EMPIRE STATE BUILDING  OBSERVATION DECK':['suit',0,1,'brown','short',{prop:'telescope'}],
 'BROOKLYN BRIDGE  WALKWAY':['casual',1,2,'dark','pony',{top:'#35b0d0',hat:'cap'}],
 'OLD QUEBEC  UPPER TOWN':['teacher',1,4,'black','braids',{top:'#2e6f95',prop:'map'}],
 'SUGAR SHACK  MAPLE SYRUP':['farmer',1,1,'auburn','pony',{hat:'beanie',scarf:'#2e7fd6',short:0,prop:'tray'}],
 'STANLEY PARK  VANCOUVER':['casual',0,2,'black','spiky',{top:'#2a9d8f',hat:'cap',prop:'map'}],
 'INTRAMUROS  OLD MANILA':['farmer',0,3,'black','short',{overall:null,top:'#f4f1e8',mustache:1}],
 'BANAUE  RICE TERRACES':['farmer',1,3,'black','bun',{}],
 'BUTUAN  MINDANAO':['student',1,2,'black','long',{top:'#f2b134'}],
 'CROKE PARK  HURLING MATCH':['student',1,1,'ginger','pony',{top:'#2f9e57',tie:null,shorts:1}],
 'BLARNEY CASTLE  COUNTY CORK':['guide',0,5,'black','short',{beard:1,prop:'book'}],
 'KILLARNEY NATIONAL PARK  COUNTY KERRY':['ranger',0,1,'auburn','curly',{beard:1}],
 'WAITOMO  GLOWWORM CAVES':['guide',1,3,'black','long',{top:'#35506b'}],
 'KIWI SANCTUARY  NIGHT VISIT':['scientist',1,2,'dark','pony',{glasses:1}],
 'WELLINGTON  CAPITAL CITY':['casual',1,4,'black','afro',{top:'#8266c9',scarf:'#f4d35e',short:0}],
 'VARGINHA  MINAS GERAIS':['guide',1,3,'dark','curly',{top:'#4a9a6a',prop:'map'}],
 'BRASÍLIA  CAPITAL CITY':['suit',0,5,'black','short',{glasses:1,prop:'map'}],
 'MANAUS  AMAZON BOAT TRIP':['farmer',1,3,'black','long',{top:'#2f8fa0'}],
 'VALLE NEVADO  SKI RESORT':['winter',1,4,'black','braids',{gloves:1,top:'#2e7fd6'}],
 'CHILOÉ  WOODEN CHURCHES':['artist',0,2,'brown','short',{beard:1}],
 'TORRES DEL PAINE  PATAGONIA':['ranger',0,4,'black','short',{prop:'map'}],
 'SANTIAGO DE COMPOSTELA  THE WAY':['student',1,1,'brown','long',{top:'#c9762b',bottom:'#4a5a6a',tie:null,hat:'sun',pack:'#8c4a3a'}],
 'PARK GÜELL  BARCELONA':['artist',1,5,'black','afro',{}],
 'FLAMENCO SHOW  SEVILLE':['casual',1,2,'black','bun',{top:'#d1283b',bottom:'#d1283b',skirt:1,short:1,shoes:'#2a1a22'}]
};
/* a place with no character of its own gets a person chosen from its emoji */
const ROLE={'🧑‍✈️':'airline','🧑‍💼':'suit','💁':'airline','👮':'officer','🧑‍🔧':'worker','🧑‍🎨':'artist','💂':'guard','🧑‍🎤':'casual','🧑‍🍳':'chef','🧑‍🌾':'farmer','🧑‍🔬':'scientist','🧑‍🏫':'teacher','🧑‍🎓':'student','🏊':'swim'};
const looks={};
function lookOf(s){if(looks[s.sign])return looks[s.sign];const h=hash(s.sign),pick=(a,n)=>a[(h>>>n)%a.length];
 const w=WHO[s.sign]||[ROLE[s.npc]||'casual',h&1,(h>>>3)%6,pick(Object.keys(HAIR),7),pick((h&1)?['long','bob','bun','pony']:['short','spiky','curly'],11),{}];
 const lk=Object.assign({},OUTFIT[w[0]],{skin:SKIN[w[2]],hair:HAIR[w[3]],style:w[4]},w[5]);
 if(w[1]&&(w[0]=='suit'||w[0]=='teacher'||(w[0]=='airline'&&w[4]!='pony')))lk.skirt=1;
 return looks[s.sign]=lk}

/* the playable characters; "name" and "en" are only the spoken description of each picture button */
const hero=(name,en,o)=>({name,en,look:Object.assign({},OUTFIT.player,o)});
const HEROES=[
 hero('Menino de cabelo espetado e moletom laranja','Boy with spiky hair and an orange hoodie',{skin:SKIN[2],hair:'#4a2a1c',style:'spiky'}),
 hero('Menino negro de cabelo cacheado e moletom azul','Black boy with curly hair and a blue hoodie',{skin:SKIN[5],hair:HAIR.black,style:'curly',top:'#2e7fd6',pack:'#f2a024'}),
 hero('Menina negra de tranças e moletom roxo','Black girl with braids and a purple hoodie',{skin:SKIN[4],hair:HAIR.black,style:'braids',top:'#8a5ad0',pack:'#2a9d8f'}),
 hero('Menina ruiva de rabo de cavalo e moletom verde','Red-haired girl with a ponytail and a green hoodie',{skin:SKIN[1],hair:HAIR.auburn,style:'pony',top:'#2f9e6a',pack:'#c1456b'})
];
let chosen=0;
const setHero=i=>{chosen=HEROES[i]?i:0};

/* the player: state is {mode: idle|walk|run|jump|fall|crouch|dash|slide, phase, t, moving, hero} */
function player(c,x,y,dir,st){
 const m=st.mode,p=st.phase,t=st.t,calm=st.calm,ps={blink:!calm&&t%210<7,t,sway:0,lean:0,breath:0};
 if(m=='walk'||m=='run'){const run=m=='run',A=run?.85:.52,K=run?1.6:.95,B=run?.85:.48;
  ps.legs=[Math.PI,0].map(o=>{const f=p+o;return[Math.sin(f)*A+(run?.12:0),.1+K*Math.max(0,Math.cos(f))]});
  ps.arms=[0,Math.PI].map(o=>[Math.sin(p+o)*B,run?1.35:.3+.15*Math.max(0,Math.sin(p+o))]);
  ps.lean=run?.24:.06;ps.sway=Math.sin(p*2)*(run?3:1.4);
  if(run)ps.hip=-Math.max(...ps.legs.map(([th,kn])=>17*(Math.cos(th)+Math.cos(th-kn))))-4.5-Math.abs(Math.cos(p))*3}
 else if(m=='jump'){ps.legs=[[-.25,.7],[.95,1.55]];ps.arms=[[-2,.5],[2.35,.45]];ps.hip=-37;ps.lean=.08;ps.sway=-3;ps.mouth=1}
 else if(m=='fall'){ps.legs=[[-.35,.35],[.45,.55]];ps.arms=[[-1.9,.35],[1.75,.3]];ps.hip=-37.5;ps.sway=4}
 else if(m=='dash'){ps.legs=[[-1.15,.55],[-.45,1.1]];ps.arms=[[-1.5,.25],[1.55,.1]];ps.hip=-30;ps.lean=.95;ps.tilt=-.25;ps.sway=-5;ps.mouth=1}
 else if(m=='slide'){ps.legs=[[1.25,.3],[1.5,.05]];ps.arms=[[-1.1,.35],[.9,.7]];ps.hip=-9;ps.lean=-1.05;ps.tilt=.3;ps.sway=-3;ps.mouth=1}
 else if(m=='crouch'){const w=st.moving?Math.sin(p)*.22:0;ps.legs=[[.25+w,2.05],[1.45-w,2.3]];ps.arms=[[.5-w,.9],[.9+w,.9]];ps.lean=1.25;ps.tilt=-.12}
 else{const b=calm?0:Math.sin(t/28);ps.legs=[[-.09,.02],[.11,.04]];ps.arms=[[-.14-b*.03,.2],[.13+b*.03,.28]];ps.breath=b*.7}
 c.save();c.translate(x,y);
 const sq=st.land||0;c.scale(dir*.94*(1+sq*.012),.94*(1-sq*.016));
 if(m=='crouch')c.translate(-9,0);
 const lk=HEROES[st.hero!=null?st.hero:chosen].look;
 if(m=='slide')c.translate(6,0);
 /* speed lines, dust and after-images, left out when motion is reduced */
 if(!calm&&(m=='dash'||m=='slide')){
  if(m=='dash'){for(const[d,a]of[[34,.14],[18,.26]]){c.save();c.globalAlpha=a;c.translate(-d,0);person(c,lk,ps);c.restore()}
   for(const[y,l]of[[-56,30],[-40,46],[-24,26]])S(c,'rgba(255,255,255,.85)',2.6,-30-l,y,-30,y)}
  else for(let i=0;i<4;i++){const k=(t*3+i*9)%36;O(c,-22-k,-3-(i%2)*4-k*.12,6-k*.12,'rgba(255,255,255,'+(.75-k/52).toFixed(2)+')')}}
 person(c,lk,ps);c.restore()}

/* head and shoulders of a playable character, for the choosing screen and the title */
function heroBust(c,i,x,y,r,bg){
 c.save();c.beginPath();c.arc(x,y,r,0,TAU);c.clip();R(c,x-r,y-r,2*r,2*r,bg||'#cfe0ff');
 const k=r/29;c.translate(x-2*k,y+67*k);c.scale(k,k);
 person(c,HEROES[i].look,{legs:[[-.08,0],[.1,0]],arms:[[-.15,.2],[.22,.3]]});
 c.restore()}

/* ===== small flags for the destination names (the flag emoji shows as letters on Windows) =====
   The country code comes from the emoji at the end of the name. */
const flagCode=name=>{const m=name.match(/[\u{1F1E6}-\u{1F1FF}]{2}/u);return m?[...m[0]].map(ch=>String.fromCharCode(ch.codePointAt(0)-0x1F1E6+97)).join(''):''};
function star(c,x,y,r,n,col){c.fillStyle=col;c.beginPath();for(let i=0;i<n*2;i++){const a=i*Math.PI/n-Math.PI/2,d=i%2?r*.45:r;c.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}c.closePath();c.fill()}
function union(c,w,h){c.save();c.beginPath();c.rect(0,0,w,h);c.clip();R(c,0,0,w,h,'#21468b');
 S(c,'#fff',h*.2,0,0,w,h);S(c,'#fff',h*.2,w,0,0,h);S(c,'#d0342c',h*.08,0,0,w,h);S(c,'#d0342c',h*.08,w,0,0,h);
 R(c,w/2-h*.17,0,h*.34,h,'#fff');R(c,0,h/2-h*.17,w,h*.34,'#fff');R(c,w/2-h*.1,0,h*.2,h,'#d0342c');R(c,0,h/2-h*.1,w,h*.2,'#d0342c');c.restore()}
/* drawn in a 30x20 box */
const FLAGS={
 gb(c){union(c,30,20)},
 au(c){R(c,0,0,30,20,'#21468b');union(c,15,10);star(c,7.5,15,3.4,7,'#fff');for(const[x,y,r]of[[22.5,3.5,1.6],[19,8.5,1.6],[26,7.5,1.6],[22.5,16,1.8],[24.5,11,.9]])star(c,x,y,r,7,'#fff')},
 us(c){for(let i=0;i<13;i++)R(c,0,i*20/13,30,20/13+.1,i%2?'#fff':'#c8202f');R(c,0,0,14,10.8,'#2b3a7a');for(let j=0;j<4;j++)for(let i=0;i<5;i++)O(c,1.8+i*2.6,1.8+j*2.4,.6,'#fff')},
 ca(c){R(c,0,0,30,20,'#fff');R(c,0,0,7.5,20,'#d52b1e');R(c,22.5,0,7.5,20,'#d52b1e');P(c,'#d52b1e',15,3,16.6,6.4,18.4,5.6,17.6,10,20,8.8,20.4,10.4,22,10.8,18.6,13.6,19.2,14.8,15.5,14.4,15.5,17.4,14.5,17.4,14.5,14.4,10.8,14.8,11.4,13.6,8,10.8,9.6,10.4,10,8.8,12.4,10,11.6,5.6,13.4,6.4)},
 ph(c){R(c,0,0,30,10,'#0038a8');R(c,0,10,30,10,'#ce1126');P(c,'#fff',0,0,17,10,0,20);star(c,5.4,10,3.6,8,'#fcd116');for(const[x,y]of[[1.8,2.8],[1.8,17.2],[13.6,10]])star(c,x,y,1.2,5,'#fcd116')},
 ie(c){R(c,0,0,10,20,'#169b62');R(c,10,0,10,20,'#fff');R(c,20,0,10,20,'#ff883e')},
 nz(c){R(c,0,0,30,20,'#21468b');union(c,15,10);for(const[x,y]of[[22.5,3.5],[18.5,8.5],[26,8],[22.5,16]]){star(c,x,y,2.3,5,'#fff');star(c,x,y,1.4,5,'#d0342c')}},
 br(c){R(c,0,0,30,20,'#139b48');P(c,'#fedf00',15,2,27,10,15,18,3,10);O(c,15,10,5,'#002776');Q(c,'#fff',1.3,10.2,9,15,7.8,19.8,11.6)},
 cl(c){R(c,0,0,30,10,'#fff');R(c,0,10,30,10,'#d52b1e');R(c,0,0,10,10,'#0039a6');star(c,5,5,3.2,5,'#fff')},
 es(c){R(c,0,0,30,20,'#c60b1e');R(c,0,5,30,10,'#ffc400');R(c,8,7.4,4,5.4,'#c60b1e',1);R(c,7,7,1.2,5.8,'#b9a06a');R(c,12,7,1.2,5.8,'#b9a06a');R(c,8.4,6,3.2,1.4,'#b9a06a')}
};
const flags={};
/* an <img> with the flag of a destination name, painted once */
function flagImg(name){const code=flagCode(name);if(!FLAGS[code])return'';
 if(!flags[code]){const v=document.createElement('canvas');v.width=60;v.height=40;const c=v.getContext('2d');c.scale(2,2);FLAGS[code](c);flags[code]='<img class="flag" alt="" src="'+v.toDataURL()+'">'}
 return flags[code]}

/* the person to talk to */
function npc(c,s,x,y,dir,near,t){
 const lk=lookOf(s),h=hash(s.sign)%97,b=Math.sin((t+h*7)/30);
 const ps={legs:[[-.09,.02],[.12,.04]],arms:[[-.13-b*.03,.18],[.18+b*.03,.35]],breath:b*.6,tilt:Math.sin((t+h*13)/97)*.05,blink:(t+h*11)%230<7,t};
 if(lk.still){ps.breath*=.4;ps.tilt=0;ps.arms=[[-.06,.04],[.08,.06]]}
 else if(near){ps.arms[0]=[-.2,.3];if(!lk.prop)ps.arms[1]=[2.2,.75+Math.sin(t/5)*.45];else ps.arms[1]=[.75,.9+Math.sin(t/9)*.08];ps.mouth=t%24<9;ps.tilt=Math.sin(t/20)*.05}
 else if(lk.prop)ps.arms[1]=[.5+b*.04,.9];
 if(lk.prop=='umbrella')ps.arms[1]=[.6,1.7];
 if(lk.prop=='drum'){ps.arms=[[.5,1+Math.sin(t/7)*.25],[.75,.9-Math.sin(t/7)*.25]]}
 c.save();c.translate(x,y);
 O(c,0,0,19,'rgba(20,14,50,.22)',5);
 c.scale(dir*1.04,1.04);person(c,lk,ps);c.restore()}

/* head and shoulders in a round frame, used in the question box and by the off-screen marker */
function bust(c,s,x,y,r,bg){
 c.save();c.beginPath();c.arc(x,y,r,0,TAU);c.clip();R(c,x-r,y-r,2*r,2*r,bg||'#cfe0ff');
 const k=r/29;c.translate(x-2*k,y+67*k);c.scale(k,k);
 person(c,lookOf(s),{legs:[[-.08,0],[.1,0]],arms:[[-.15,.2],[.22,.3]]});
 c.restore()}

/* ===== landscape layers: each painter fills one tile (0..TW) with its base at y=LH, and repeats ===== */
const TW=1200,LH=250;
function towers(c,r,cols,minH,maxH,win,roofs){let x=0;while(x<TW){const w=Math.min(TW-x,34+Math.floor(r()*48)),h=minH+r()*(maxH-minH),col=cols[Math.floor(r()*cols.length)],y=LH-h;
  R(c,x,y,w+.6,h,col);
  if(roofs&&w>36){const k=Math.floor(r()*4);if(k==0)P(c,col,x+4,y,x+w/2,y-24,x+w-4,y);else if(k==1){R(c,x+w/2-1.5,y-26,3,26,col)}else if(k==2)R(c,x+6,y-10,w-12,10,col)}
  if(win)for(let wy=y+9;wy<LH-12;wy+=15)for(let wx=x+7;wx<x+w-8;wx+=11)if(r()<.62)R(c,wx,wy,5,7,win);
  x+=w+Math.floor(r()*6)}}
function hills(c,col,base,amp,n,ph){c.fillStyle=col;c.beginPath();c.moveTo(0,LH);
 for(let x=0;x<=TW;x+=20)c.lineTo(x,LH-base-amp*(.6*Math.sin(TAU*n*x/TW+ph)+.4*Math.sin(TAU*(n*2+1)*x/TW+ph*2)));
 c.lineTo(TW,LH);c.fill()}
function peaks(c,r,col,snow,minH,maxH,step){
 for(let x=0;x<TW;x+=step){const h=minH+r()*(maxH-minH),w=step*.95+r()*step*.5,cx=Math.min(TW-w,Math.max(w,x+step/2));
  P(c,col,cx-w,LH,cx,LH-h,cx+w,LH);P(c,'rgba(255,255,255,.14)',cx,LH-h,cx+w,LH,cx+w*.25,LH);
  if(snow){const s=.3;P(c,snow,cx-w*s,LH-h*(1-s),cx,LH-h,cx+w*s,LH-h*(1-s),cx+w*s*.45,LH-h*(1-s*.75),cx,LH-h*(1-s*1.15),cx-w*s*.5,LH-h*(1-s*.72))}}}
/* granite domes, as in Rio */
function domes(c,col,list){for(const[x,w,h]of list){c.fillStyle=col;c.beginPath();c.moveTo(x-w,LH);c.bezierCurveTo(x-w*.55,LH-h*.45,x-w*.5,LH-h,x,LH-h);c.bezierCurveTo(x+w*.5,LH-h,x+w*.55,LH-h*.3,x+w,LH);c.fill()}}
function smallHouses(c,r,cols,baseFn,n){for(let i=0;i<n;i++){const x=20+r()*(TW-60),y=baseFn(x)+r()*26,w=15+r()*14,h=13+r()*12;
  R(c,x,y-h,w,h+4,cols[Math.floor(r()*cols.length)]);P(c,'#a2503c',x-2,y-h,x+w/2,y-h-8,x+w+2,y-h);R(c,x+3,y-h+4,4,4,'#4a5578');R(c,x+w-7,y-h+4,4,4,'#4a5578')}}
const FAR={
 london(c,r,t){towers(c,r,t,50,130,'rgba(255,255,255,.28)',1);const d=t[0];dome(c,330,LH-95,52,d,58);R(c,282,LH-97,96,97,d);R(c,326,LH-170,8,22,d);
  c.fillStyle=t[1];c.beginPath();c.moveTo(838,LH);c.bezierCurveTo(820,LH-130,850,LH-190,868,LH-196);c.bezierCurveTo(890,LH-190,918,LH-120,898,LH);c.fill();for(let k=0;k<6;k++)S(c,'rgba(255,255,255,.25)',2,840+k*6,LH-30,875+k*3,LH-175+k*5)},
 nyc(c,r,t){towers(c,r,t,90,205,'rgba(255,255,255,.3)',1);const d=t[0];R(c,500,LH-190,62,190,d);R(c,510,LH-214,42,26,d);R(c,520,LH-232,22,20,d);R(c,529,LH-250,4,20,d)},
 toronto(c,r,t){towers(c,r,t,45,165,'rgba(255,255,255,.3)',1)},
 auckland(c,r,t){hills(c,'#8fb8a8',30,22,3,1);towers(c,r,t,30,120,'rgba(255,255,255,.3)',0)},
 sydney(c,r,t){towers(c,r,t,30,115,'rgba(255,255,255,.3)',0);const col='#5f6f8c';
  Q(c,col,9,560,LH-30,780,LH-250,1000,LH-30);R(c,540,LH-62,480,8,col);for(let x=590;x<990;x+=34){const k=(x-560)/440;S(c,col,2.5,x,LH-58,x,LH-30-440*k*(1-k))}
  R(c,548,LH-110,26,110,col);R(c,988,LH-110,26,110,col)},
 manila(c,r,t){towers(c,r,t,40,150,'rgba(255,255,255,.35)',0);for(let x=90;x<TW-60;x+=240){S(c,'#57745c',5,x,LH,x+8,LH-60);palmTop(c,x+8,LH-60,'#4f8a5b',.6)}},
 dublin(c,r,t){hills(c,'#8fbe8a',50,22,2,0);towers(c,r,['#a46d5e','#8f7a8c','#b08466'],30,75,'rgba(255,245,200,.6)',1);for(const x of[260,900]){R(c,x,LH-120,24,120,'#7d7488');P(c,'#7d7488',x-2,LH-120,x+12,LH-168,x+26,LH-120)}},
 madrid(c,r,t){hills(c,'#c9a97c',35,20,2,2);towers(c,r,['#c98d63','#d5a46f','#b87b5c','#caa58a'],35,100,'rgba(90,60,70,.45)',0);for(const x of[300,830]){R(c,x,LH-130,40,130,'#c5946a');dome(c,x+20,LH-130,24,'#5f7f86',28);R(c,x+17,LH-172,6,16,'#5f7f86')}},
 hills(c,r,t){hills(c,t[0],85,38,2,.5);hills(c,t[1],48,30,3,2.4)},
 green(c){hills(c,'#9cc9a0',90,36,2,1.2);hills(c,'#79b581',48,28,3,.2)},
 mountains(c,r){hills(c,'#a9bdd8',40,18,3,1);peaks(c,r,'#8097bd','#f4f8ff',120,215,200);hills(c,'#6d9a82',26,20,4,.7)},
 andes(c,r){peaks(c,r,'#a7a4c4','#fff',160,230,170);peaks(c,r,'#8b7f9e','#f2f4ff',90,160,240);hills(c,'#a88b72',22,16,5,1)},
 fiord(c,r){peaks(c,r,'#8fa9bd','#eef6fb',150,225,230);peaks(c,r,'#5e7f7a',null,80,160,190)},
 sea(c){R(c,0,LH-52,TW,52,'#4fa8c9');R(c,0,LH-52,TW,3,'#dff4fb');for(let k=0;k<40;k++)R(c,(k*137)%TW,LH-44+(k*29)%38,22,2,'rgba(255,255,255,.35)');
  for(const[x,w,h]of[[170,120,44],[690,80,30],[1010,140,52]])dome(c,x,LH-50,w,'#6fa58c',h)},
 rio(c){domes(c,'#8aa9ab',[[240,190,140],[520,120,205],[860,230,115],[1080,120,90]]);domes(c,'#6d9584',[[110,110,80],[660,180,70],[960,150,95]]);
  S(c,'#e9eef2',5,520,LH-205,520,LH-232);S(c,'#e9eef2',4,508,LH-226,532,LH-226);O(c,520,LH-235,3.4,'#e9eef2');
  R(c,0,LH-28,TW,28,'#56aecb');R(c,0,LH-28,TW,2,'#e3f6fb')},
 latin(c,r){hills(c,'#86ad83',80,40,2,.3);smallHouses(c,r,['#f2d9a0','#e7a58c','#a8c8e0','#f4efe4','#bcd9a8'],x=>LH-80-40*.6*Math.sin(TAU*2*x/TW+.3),34);hills(c,'#6f9b6c',34,18,3,1.8)},
 desert(c){peaks(c,rnd(5),'#6b4a73',null,70,150,260);hills(c,'#8a5566',40,16,2,1)},
 dunes(c){hills(c,'#e9c693',60,26,2,0);hills(c,'#d9ad78',26,18,3,2)},
 forest(c,r){peaks(c,r,'#8fa9c4','#f7fbff',120,200,240);for(let x=10;x<TW-10;x+=22){const h=30+r()*44;P(c,'#547f6c',x-10,LH,x,LH-h,x+10,LH)}R(c,0,LH-14,TW,14,'#547f6c')}
};
function palmTop(c,x,y,col,s){for(const[a,l]of[[-2.9,46],[-2.3,44],[-1.6,36],[-.8,44],[-.2,46],[.35,36],[2.8,36]]){const ex=x+Math.cos(a)*l*s,ey=y+Math.sin(a)*l*s;
  c.fillStyle=col;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+ex)/2,(y+ey)/2-20*s,ex,ey+10*s);c.quadraticCurveTo((x+ex)/2,(y+ey)/2-4*s,x,y+4*s);c.fill()}}
const MID={
 houses(c,r,cols){let x=0;cols=cols||['#c8786a','#d9a066','#8fa6b8','#b99ac2','#d8cbb0'];
  while(x<TW){const w=Math.min(TW-x,66+Math.floor(r()*60)),h=64+Math.floor(r()*66),col=cols[Math.floor(r()*cols.length)],y=LH-h;
   R(c,x,y,w,h,col);R(c,x,y,4,h,'rgba(0,0,0,.1)');
   if(r()<.55){P(c,'#7b4a52',x-3,y+1,x+w/2,y-24,x+w+3,y+1)}else{R(c,x-2,y-6,w+4,8,dark(col,.3));R(c,x+10,y-15,9,10,dark(col,.3))}
   for(let wy=y+13;wy<LH-34;wy+=27)for(let wx=x+10;wx<x+w-18;wx+=23){R(c,wx-1.5,wy-1.5,15,18,'#f7f1e3');R(c,wx,wy,12,15,r()<.2?'#ffd98a':'#6d86ab');R(c,wx+5.3,wy,1.4,15,'#f7f1e3')}
   R(c,x+w/2-8,LH-26,16,26,dark(col,.45),2);x+=w+2}},
 trees(c,r){for(let x=30;x<TW-30;x+=44+r()*40){const h=40+r()*44,col=['#5d9b5a','#6fae5e','#4f8a54'][Math.floor(r()*3)];R(c,x-3,LH-h*.6,6,h*.6,'#7a5a43');O(c,x,LH-h,22,col,26);O(c,x-14,LH-h+12,16,col);O(c,x+15,LH-h+10,17,col);O(c,x-5,LH-h-8,10,light(col,.16))}
  hills(c,'#6aa55c',8,7,6,1)},
 pines(c,r){for(let x=24;x<TW-24;x+=30+r()*34){const h=55+r()*70,col=r()<.5?'#3f6f5a':'#4f8266';R(c,x-3,LH-14,6,14,'#6b4a35');for(let k=0;k<3;k++)P(c,col,x-22+k*4,LH-12-k*h*.24,x,LH-12-k*h*.24-h*.45,x+22-k*4,LH-12-k*h*.24)}},
 palms(c,r){hills(c,'#7fb069',14,10,4,2);for(let x=80;x<TW-80;x+=130+r()*130){const h=70+r()*55,dx=r()*30-15;Q(c,'#9a7552',8,x,LH,x-dx,LH-h*.5,x+dx,LH-h);palmTop(c,x+dx,LH-h,'#3f8f52',1.05);O(c,x+dx,LH-h+5,5,'#7a5532');O(c,x+dx+7,LH-h+3,4.5,'#8a6238')}},
 bushes(c,r){hills(c,'#79ad62',26,12,3,0);for(let x=30;x<TW-30;x+=36+r()*60){O(c,x,LH-18,22,'#5f9a54',18);O(c,x+16,LH-12,18,'#6fab5c',13)}},
 jungle(c,r){for(let x=20;x<TW-20;x+=34+r()*24){O(c,x,LH-30-r()*40,30+r()*14,['#2f7d4f','#3c925a','#276c45'][Math.floor(r()*3)])}R(c,0,LH-34,TW,34,'#276c45');for(let x=100;x<TW-100;x+=260){Q(c,'#80603f',6,x,LH,x-8,LH-60,x+10,LH-105);palmTop(c,x+10,LH-105,'#54a85f',.9)}},
 stalls(c,r){const cols=['#d9534f','#2f8f83','#e8a33d','#5b6ee1','#9b59b6'];for(let x=20;x<TW-150;x+=170){const col=cols[Math.floor(r()*cols.length)];
   R(c,x+6,LH-92,5,92,'#7a5a43');R(c,x+119,LH-92,5,92,'#7a5a43');awning(c,x,LH-108,130,24,col);R(c,x+8,LH-38,114,38,'#a5764e');
   for(let k=0;k<22;k++)O(c,x+18+(k%11)*9.6,LH-42-(k>10?8:0),6,['#ffb22e','#e8474f','#8ac249','#ffd23f'][(k+Math.floor(x/170))%4])}},
 rocks(c,r){for(let x=40;x<TW-40;x+=80+r()*90){const w=26+r()*30;dome(c,x,LH,w,'#b9785a',14+r()*22);dome(c,x-5,LH,w*.6,'#c98d6a',10+r()*14)}},
 drifts(c,r){hills(c,'#e8f2fb',20,12,3,1);for(let x=60;x<TW-60;x+=120+r()*90){const h=45+r()*40;for(let k=0;k<3;k++){P(c,'#4a7765',x-18+k*3,LH-22-k*h*.22,x,LH-22-k*h*.22-h*.45,x+18-k*3,LH-22-k*h*.22);P(c,'#f4f9ff',x-7,LH-22-k*h*.22-h*.28,x,LH-22-k*h*.22-h*.45,x+7,LH-22-k*h*.22-h*.28)}R(c,x-3,LH-24,6,10,'#6b4a35')}}
};
function awning(c,x,y,w,h,col){const n=Math.round(w/16),s=w/n;P(c,col,x+6,y,x+w-6,y,x+w,y+h,x,y+h);for(let i=0;i<n;i++){const f=i%2?'#fff7e8':col;if(i%2)P(c,f,x+6+i*(w-12)/n,y,x+6+(i+1)*(w-12)/n,y,x+(i+1)*s,y+h,x+i*s,y+h);c.fillStyle=f;c.beginPath();c.arc(x+(i+.5)*s,y+h,s/2,0,Math.PI);c.fill()}}

/* ===== landmarks: origin at the bottom centre, about 380 wide and up to 320 tall ===== */
function gable(c,x,y,w,h,col){P(c,col,x-4,y,x+w/2,y-h,x+w+4,y)}
function windows(c,x,y,nx,ny,dx,dy,w,h,col,arch){for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){R(c,x+i*dx,y+j*dy,w,h,col);if(arch)dome(c,x+i*dx+w/2,y+j*dy+.5,w/2,col)}}
function flag(c,x,y,t,kind){const w=40,h=25,wave=i=>Math.sin(t/13+i*1.3)*2.4;S(c,'#8b8f9e',3,x,y+56,x,y);O(c,x,y-2,3,'#ffd75e');
 c.save();c.beginPath();c.moveTo(x+1,y);for(let i=1;i<=4;i++)c.lineTo(x+i*w/4,y+wave(i));for(let i=4;i>=1;i--)c.lineTo(x+i*w/4,y+h+wave(i));c.lineTo(x+1,y+h);c.clip();
 const bg={uk:'#21468b',ca:'#f7f7f7',nz:'#21468b',red:'#e0313f',ie:'#f7f7f7',cl:'#f7f7f7'}[kind]||'#e0313f';R(c,x,y-4,w+2,h+8,bg);
 if(kind=='uk'){S(c,'#fff',6,x,y,x+w,y+h);S(c,'#fff',6,x+w,y,x,y+h);S(c,'#d0342c',2,x,y,x+w,y+h);S(c,'#d0342c',2,x+w,y,x,y+h);R(c,x+w/2-5,y-4,10,h+8,'#fff');R(c,x,y+h/2-5,w,10,'#fff');R(c,x+w/2-3,y-4,6,h+8,'#d0342c');R(c,x,y+h/2-3,w,6,'#d0342c')}
 if(kind=='ca'){R(c,x,y-4,10,h+8,'#d52b1e');R(c,x+w-10,y-4,12,h+8,'#d52b1e');P(c,'#d52b1e',x+20,y+4,x+23,y+10,x+27,y+9,x+25,y+15,x+28,y+17,x+21,y+18,x+21,y+22,x+19,y+22,x+19,y+18,x+12,y+17,x+15,y+15,x+13,y+9,x+17,y+10)}
 if(kind=='nz')for(const[a,b]of[[28,5],[33,11],[27,18],[22,10]]){O(c,x+a,y+b,2.2,'#d0342c');ring(c,x+a,y+b,2.4,'#fff',.8)}
 if(kind=='nz'){R(c,x,y-4,17,17,'#21468b');S(c,'#fff',3,x,y,x+17,y+12);S(c,'#fff',3,x+17,y,x,y+12);R(c,x+6,y-4,5,17,'#fff');R(c,x,y+4,17,5,'#fff');R(c,x+7,y-4,3,17,'#d0342c');R(c,x,y+5,17,3,'#d0342c')}
 if(kind=='ie'){R(c,x,y-4,14,h+8,'#169b62');R(c,x+27,y-4,15,h+8,'#ff883e')}
 if(kind=='cl'){R(c,x,y+12,w+2,h,'#d52b1e');R(c,x,y-4,14,16,'#0039a6');O(c,x+7,y+6,3,'#fff')}
 c.restore()}
function plane(c,x,y,s,col){c.save();c.translate(x,y);c.scale(s,s);
 c.fillStyle=col||'#f4f7fc';c.beginPath();c.moveTo(-70,0);c.quadraticCurveTo(-68,-14,-40,-15);c.lineTo(52,-15);c.quadraticCurveTo(82,-10,82,0);c.quadraticCurveTo(78,13,48,13);c.lineTo(-44,11);c.closePath();c.fill();
 P(c,'#e8474f',-66,-8,-78,-46,-60,-46,-38,-14);P(c,'#c9d2e2',-12,4,-40,36,-18,36,24,4);P(c,'#c9d2e2',-60,0,-76,10,-62,10,-44,1);
 for(let i=0;i<8;i++)O(c,-32+i*10,-4,2.6,'#3d5a85');P(c,'#3d5a85',62,-11,76,-6,62,-5);R(c,-6,14,22,9,'#aab6cc',4);c.restore()}
function cloudShape(c,x,y,s,col){c.fillStyle=col;c.beginPath();c.moveTo(x-60*s,y+14*s);c.arc(x-38*s,y+2*s,22*s,Math.PI*.8,Math.PI*1.5);c.arc(x-6*s,y-10*s,30*s,Math.PI*1.05,Math.PI*1.75);c.arc(x+32*s,y,24*s,Math.PI*1.4,Math.PI*.2);c.lineTo(x+50*s,y+16*s);c.closePath();c.fill()}
function sheep(c,x,y,s,dir,t){c.save();c.translate(x,y);c.scale(s*dir,s);const graze=Math.sin(t/55+x)>.3?8:0;
 for(const l of[-13,-6,8,15])R(c,l,-14,4,14,'#3a3040',1.5);
 for(const[a,b,r]of[[-14,-24,13],[-2,-30,15],[12,-26,13],[0,-20,15],[-10,-18,11],[10,-18,11]])blob(c,a,b,r,'#fbf7ee');
 for(const[a,b,r]of[[-14,-24,12],[-2,-29,14],[12,-25,12],[0,-21,14]])O(c,a,b,r,'#fbf7ee');
 blob(c,23,-29+graze,8.5,'#4a3e4e',10);O(c,26,-31+graze,1.4,'#fff');O(c,17,-35+graze,4,'#4a3e4e',2.4);c.restore()}
function skater(c,x,t,dir,cols){c.save();c.translate(x,0);c.scale(dir*.62,.62);const p=t/14;
 person(c,Object.assign({},OUTFIT.winter,{skin:SKIN[1],hair:HAIR.dark,style:'short',top:cols,shoes:'#f4f4f4'}),{legs:[[-.45+Math.sin(p)*.35,.25],[.4-Math.sin(p)*.2,.6]],arms:[[-1+Math.sin(p)*.3,.3],[.9-Math.sin(p)*.3,.4]],lean:.3});
 S(c,'#8ea0b8',3,-22,1,-4,1);S(c,'#8ea0b8',3,6,1,26,1);c.restore()}
function stall(c,cols,label,goods,t){
 R(c,-168,-180,9,180,'#8a5f3e');R(c,159,-180,9,180,'#8a5f3e');awning(c,-190,-214,380,44,cols);
 R(c,-104,-172,208,30,INK,8);R(c,-101,-169,202,24,'#fff3d6',6);text(c,label,0,-156,17,'#5a3a24',190);
 goods(c,t);R(c,-172,-66,344,66,'#a8744c',4);R(c,-176,-74,352,12,'#c08a5c',3);for(let x=-150;x<160;x+=62)R(c,x,-52,50,42,'rgba(70,40,20,.22)',3)}
const pile=(c,x,cols,rx,ry)=>{for(let row=0;row<3;row++)for(let i=0;i<5-row*2+1;i++){const px=x-(5-row*2)*rx+i*rx*2,py=-82-row*ry*1.5;O(c,px,py,rx+1,INK,ry+1);O(c,px,py,rx,cols[(i+row)%cols.length],ry);O(c,px-rx*.3,py-ry*.35,rx*.28,'rgba(255,255,255,.55)',ry*.25)}};
function exitSign(c,x,y,dir){R(c,x-46,y-17,92,34,'#0f7a4d',5);text(c,'EXIT',x-dir*14,y+1,20,'#fff');arrow(c,x+dir*27,y,11,dir<0?Math.PI:0,'#fff')}
function glassDoor(c,x,w,h){R(c,x-5,-h-6,w+10,h+6,'#4d5773',4);R(c,x,-h,w,h,'#bfe2f7');R(c,x+w/2-2,-h,4,h,'#4d5773');P(c,'rgba(255,255,255,.5)',x+8,-h+8,x+26,-h+8,x+8,-h+44)}
function bus(c,x,col,label){R(c,x-78,-86,156,70,INK,16);R(c,x-75,-83,150,64,col,14);windows(c,x-64,-74,4,1,31,0,25,24,'#cfeaff');R(c,x+55,-74,18,40,'#cfeaff',4);R(c,x-75,-38,150,6,'rgba(255,255,255,.7)');if(label)text(c,label,x-12,-27,13,'#fff',100);for(const w of[-45,45]){O(c,x+w,-16,16,INK);O(c,x+w,-16,6,'#c9cfdb')}}
function car(c,x,col,sign,s){c.save();c.translate(x,0);c.scale(s,s);
 c.fillStyle=INK;c.beginPath();c.roundRect(-92,-58,184,42,14);c.fill();P(c,INK,-56,-56,-34,-94,38,-94,64,-56);
 P(c,col,-51,-56,-32,-91,36,-91,58,-56);R(c,-89,-55,178,36,col,12);P(c,'#cfeaff',-42,-58,-28,-84,-2,-84,-2,-58);P(c,'#cfeaff',5,-58,5,-84,32,-84,48,-58);
 if(sign){R(c,-22,-108,44,16,INK,4);R(c,-20,-106,40,12,'#fff7d0',3);text(c,sign,0,-99.5,10,INK,36);for(let i=0;i<12;i++)R(c,-60+i*10,-40,5,5,i%2?INK:'#fff')}
 R(c,82,-48,9,10,'#fff4b0',3);R(c,-91,-48,7,10,'#e8474f',3);
 for(const w of[-55,55]){O(c,w,-18,20,INK);O(c,w,-18,9,'#c9cfdb');O(c,w,-18,3,INK)}c.restore()}

const LM={
 checkin(c,t){R(c,-190,-232,380,34,'#24305c',8);text(c,'CHECK-IN',-62,-215,19,'#ffd23f');text(c,'BA248  LONDON',92,-215,16,'#fff');
  for(let i=0;i<3;i++){const x=-180+i*128;R(c,x+18,-166,80,42,INK,6);R(c,x+21,-163,74,36,'#2b4f8c',4);text(c,'DESK '+(i+1),x+58,-145,14,'#fff');
   R(c,x,-86,112,86,'#f4f6fb',8);R(c,x,-86,112,12,'#3d4f86',4);R(c,x+10,-64,92,50,'#dfe4f2',5);R(c,x+44,-108,26,20,INK,3);R(c,x+46,-106,22,15,'#8fd0ff',2)}
  R(c,-190,-12,380,12,'#3b4057',3);const x=wrapAt(t*.7,420)-210;if(x>-180&&x<150){R(c,x,-40,30,28,INK,5);R(c,x+2,-38,26,24,'#d1495b',4);S(c,INK,2.4,x+9,-40,x+9,-47,x+21,-47,x+21,-40)}},
 board(c,t){S(c,'#6b7391',5,-120,-330,-120,-276);S(c,'#6b7391',5,120,-330,120,-276);R(c,-184,-280,368,190,INK,10);R(c,-178,-274,356,178,'#151b38',7);
  plane(c,-146,-249,.27,'#ffd23f');text(c,'DEPARTURES',0,-250,24,'#ffd23f',220,'"Courier New",monospace');R(c,-166,-232,332,2,'#465083');
  const col=(a,b,d,y,f,px)=>{const m='"Courier New",monospace';c.textAlign='left';c.textBaseline='middle';c.font='bold '+px+'px '+m;c.fillStyle=f;c.fillText(a,-164,y,150);c.fillText(b,14,y);c.fillText(d,70,y,100)};
  col('DESTINATION','GATE','STATUS',-216,'#9aa6d8',13);
  [['PARIS 118','21','DELAYED','#ff9a76'],['LONDON BA248','12','ON TIME','#7ddc8a'],['ROME 204','2','BOARDING','#7fd4ff'],['LISBON 450','7','ON TIME','#7ddc8a']].forEach((v,i)=>{const y=-190+i*26;R(c,-170,y-12,340,24,i%2?'#1c2448':'#222b55',3);col(v[0],v[1],'',y,'#fff',16);col('','',v[2],y,v[3],16)});
  for(const x of[-150,30]){R(c,x,-52,120,12,'#4b62a8',4);for(const d of[8,46,84])R(c,x+d,-80,28,30,'#5874c4',7);S(c,'#3b4057',5,x+12,-40,x+12,0);S(c,'#3b4057',5,x+108,-40,x+108,0)}},
 gate(c,t){plane(c,60+Math.sin(t/90)*3,-190,1.5);R(c,-190,-170,190,56,'#aab3ca',6);for(let x=-176;x<-20;x+=34)R(c,x,-158,24,28,'#cfeaff',4);R(c,-6,-174,20,66,'#7b85a3',3);S(c,'#7b85a3',9,-70,-114,-70,0);
  R(c,-178,-258,112,66,'#24305c',8);text(c,'GATE',-122,-240,17,'#fff');text(c,'12',-122,-212,34,'#ffd23f');
  R(c,58,-88,46,88,'#3d4f86',5);R(c,52,-102,58,18,'#ffd23f',4);text(c,'BOARDING',81,-93,10,INK,52);
  for(const x of[-40,4]){R(c,x,-58,36,34,'#5874c4',8);R(c,x-2,-26,40,10,'#4b62a8',4);S(c,'#3b4057',4,x+18,-16,x+18,0)}for(const x of[128,164]){O(c,x,-52,5,'#ffd23f');S(c,'#8b93ab',4,x,-48,x,0)}Q(c,'#e8474f',5,128,-48,146,-30,164,-48)},
 booth(c,t,s){const nz=/AUCKLAND/.test(s),ca=/TORONTO/.test(s),cl=/SANTIAGO/.test(s);
  flag(c,-176,-262,t,nz?'nz':ca?'ca':cl?'cl':'uk');R(c,-118,-258,236,34,'#24305c',8);text(c,nz?'BIOSECURITY':ca?'IMMIGRATION':'PASSPORT CONTROL',0,-241,18,'#fff',220);
  for(let i=0;i<2;i++){const x=-160+i*200;R(c,x,-190,112,190,'#4d5773',8);R(c,x+8,-182,96,100,'rgba(190,228,255,.75)',5);P(c,'rgba(255,255,255,.55)',x+16,-176,x+38,-176,x+16,-134);R(c,x+40,-114,34,26,INK,4);R(c,x+43,-111,28,20,'#8fd0ff',2);R(c,x-4,-82,120,14,'#c9d0e2',4);R(c,x+10,-58,92,46,'#3b4560',5);O(c,x+56,-204,9,i?'#e8474f':'#4cc26b')}
  for(const x of[-30,22]){S(c,'#c9a227',5,x,0,x,-56);O(c,x,-60,6,'#e8c04a')}Q(c,'#c1334a',6,-30,-52,-4,-30,22,-52);
  if(nz){c.save();c.translate(178,0);for(const l of[-14,-4,10,18])R(c,l,-16,5,16,'#e8d4b0',2);blob(c,2,-22,20,'#b9743f',11);O(c,-4,-24,11,'#3a2a22',8);blob(c,24,-36,10,'#e8d4b0',9);O(c,18,-36,4.5,'#8a5230',10);O(c,28,-38,1.6,INK);O(c,33,-34,2.4,INK);S(c,'#e8d4b0',4,-18,-28,-26,-42);c.restore()}},
 arrivals(c,t,s){
  if(/MANILA/.test(s)){glassDoor(c,-178,96,168);exitSign(c,-130,-208,-1);for(const x of[60,128]){R(c,x,-40,46,40,'#a8744c',5);S(c,'#6f8f4a',5,x+23,-40,x+23,-74);palmTop(c,x+23,-74,'#3f8f52',.8)}}
  else if(/SYDNEY/.test(s)){bus(c,80,'#f2a024','SHUTTLE');glassDoor(c,-176,92,168);exitSign(c,-130,-208,1)}
  else if(/SANTIAGO/.test(s)){R(c,-20,-210,190,210,'#2b5d8c',10);R(c,-6,-168,162,96,'#cfeaff',6);R(c,-26,-72,202,16,'#e8eef8',5);text(c,'EXCHANGE',75,-190,24,'#ffd23f',170);['US$','£','CLP'].forEach((v,i)=>{O(c,26+i*50,-120,20,'#ffd23f');text(c,v,26+i*50,-119,14,INK,34)});glassDoor(c,-176,96,160);exitSign(c,-128,-200,1)}
  else if(/MADRID/.test(s)){R(c,-180,-246,230,76,'#ffd23f',10);text(c,'T2',-118,-208,42,INK);text(c,'Connections',-32,-208,17,INK,96);arrow(c,32,-208,12,0,INK);
   R(c,86,-150,96,150,'#4d5773',6);for(let k=0;k<3;k++)R(c,94,-140+k*46,80,38,'#2b3166',4),text(c,['T4','T2','T12'][k],134,-121+k*46,18,'#fff');
   for(const x of[-150,-78]){S(c,'#8b93ab',5,x,-6,x,-58,x-14,-70);S(c,'#8b93ab',5,x,-14,x+46,-14);R(c,x+6,-44,40,26,'#d1495b',5);R(c,x+12,-64,30,20,'#2a9d8f',5);O(c,x+6,-6,6,INK);O(c,x+44,-6,6,INK)}}
  else{car(c,66,'#f2c230','TAXI',.95);glassDoor(c,-176,96,168);exitSign(c,-128,-208,1)}},
 belt(c,t){R(c,-58,-270,116,82,'#24305c',10);text(c,'BELT',0,-250,18,'#fff');text(c,'5',0,-214,42,'#ffd23f');S(c,'#6b7391',5,0,-188,0,-90);
  blob(c,0,-54,186,'#3b4057',36);O(c,0,-58,168,'#565c78',26);O(c,0,-62,120,'#c9d0e2',14);
  const cols=['#d1495b','#2a9d8f','#e8a33d','#5b6ee1','#8d5a3c'];
  for(let i=0;i<5;i++){const a=t/150+i*TAU/5,x=Math.cos(a)*144,y=-60+Math.sin(a)*22;R(c,x-19,y-30,38,30,INK,7);R(c,x-17,y-28,34,26,cols[i],6);S(c,INK,2.6,x-6,y-30,x-6,y-37,x+6,y-37,x+6,y-30);R(c,x-17,y-18,34,4,'rgba(255,255,255,.4)')}
  R(c,-150,-24,300,24,'#2f3450',8)},
 train(c,t,s){const L=/LONDON/.test(s),syd=/PLATFORM 3/.test(s),body=L?'#f4f4f4':syd?'#f2c230':'#c3cad8',band=L?'#d0142c':syd?'#2b5d8c':'#2b3a8c',door=L?'#d0142c':syd?'#cfd5e0':'#8f99ae';
  const k=wrapAt(t+260,900),x=k<90?(1-k/90)**2*560:k>780?-(((k-780)/120)**2)*640:0;
  R(c,-230,-196,460,196,'#171a2b',14);c.save();c.beginPath();c.rect(-230,-196,460,196);c.clip();c.translate(x,0);
  R(c,-224,-176,470,160,INK,28);R(c,-221,-173,464,154,body,26);R(c,-221,-52,464,20,band);R(c,-221,-173,464,22,L?'#2b3a8c':'#9aa4ba');
  for(let i=0;i<4;i++){const d=-196+i*116;R(c,d,-148,30,132,door,5);R(c,d+32,-148,30,132,door,5);R(c,d+6,-138,18,52,'#bfe2f7',4);R(c,d+38,-138,18,52,'#bfe2f7',4);if(i<3)R(c,d+68,-138,42,50,'#bfe2f7',8)}
  R(c,-221,-30,464,14,'#3b4057');if(L)text(c,'UNDERGROUND',11,-162,14,'#fff',220);c.restore();
  R(c,-236,-8,472,8,'#ffd23f');
  if(L){R(c,-214,-272,128,44,'#24305c',8);text(c,'WESTMINSTER',-150,-254,15,'#fff',112);R(c,-206,-240,112,4,'#ffd23f',2)}
  else{R(c,-198,-274,100,56,'#24305c',8);text(c,syd?'PLATFORM':'UPTOWN',-148,-258,15,'#fff',90);text(c,syd?'3':'1',-148,-236,22,'#ffd23f')}
  S(c,'#3b4057',4,70,-260,70,-232,170,-232,170,-260);R(c,64,-244,112,28,INK,4);text(c,'Next train 2 min',120,-229,12,'#ffb000',104)},
 coffee(c,t){R(c,-170,-276,200,92,'#3c2a22',10);R(c,-164,-270,188,80,'#263a30',6);text(c,'HOT CHOCOLATE',-70,-254,17,'#fff',176);text(c,'COFFEE  ·  TEA',-70,-230,14,'#ffe9c7',170);text(c,'☺  Warm up here!',-70,-207,13,'#9fe3c4',170);
  R(c,64,-250,112,132,'#a9d7f2',8);for(let i=0;i<14;i++)O(c,70+(i*37)%100,-246+wrapAt(i*31+t*.4,122),2.2,'#fff');S(c,'#6b4a35',7,64,-250,176,-250,176,-118,64,-118,64,-250);S(c,'#6b4a35',4,120,-250,120,-118);
  R(c,-186,-84,372,84,'#7a4f36',6);R(c,-192,-96,384,14,'#c69a6d',5);for(let x=-170;x<170;x+=44)R(c,x,-72,34,62,'#6a432d',4);
  R(c,-150,-156,86,62,INK,8);R(c,-147,-153,80,56,'#c1334a',6);R(c,-136,-140,58,18,'#e6e9f0',3);O(c,-122,-114,5,INK);O(c,-92,-114,5,INK);R(c,-114,-108,14,12,'#fff',2);
  for(let k=0;k<3;k++)Q(c,'rgba(255,255,255,.6)',3,-108+k*9,-158,-100+k*9+Math.sin(t/20+k)*8,-174,-108+k*9,-192);
  R(c,20,-146,140,50,'rgba(220,240,255,.7)',8);for(let i=0;i<4;i++){P(c,'#c9783f',32+i*31,-100,56+i*31,-100,50+i*31,-118,38+i*31,-118);dome(c,44+i*31,-117,10,['#f48fb1','#7a4a30','#fff3d6','#8ac249'][i],9)}S(c,'#8fa4bd',2,20,-122,160,-122);
  for(const x of[-40,-16]){R(c,x,-116,18,20,'#fff',4);ring(c,x+19,-107,5,'#fff',3)}},
 pub(c,t){R(c,-186,-270,372,34,'#1f5c42',8);text(c,'☘  THE GREEN DOOR  ☘',0,-253,20,'#ffe9a8',340);
  for(const y of[-196,-150]){R(c,-180,y,200,10,'#5a3a24',3);for(let i=0;i<6;i++){const x=-166+i*32;if((i+(y<-170))%2){R(c,x-9,y-26,18,26,'#c9e4d8',5);R(c,x-10,y-30,20,6,'#a5764e',2);O(c,x,y-10,6,'#d98a4a')}else{O(c,x,y-15,14,'#f2ead8');ring(c,x,y-15,9,'#4a8f7a',2)}}}
  R(c,-186,-86,230,86,'#6b4330',6);R(c,-192,-98,242,14,'#b9875a',5);for(let x=-172;x<30;x+=50)R(c,x,-72,38,58,'#5a3625',5);
  blob(c,-70,-116,26,'#3b4057',18);R(c,-98,-128,56,7,'#565c78',3);for(let k=0;k<3;k++)Q(c,'rgba(255,255,255,.55)',3,-84+k*14,-136,-76+k*14+Math.sin(t/18+k)*7,-152,-84+k*14,-168);
  R(c,66,-36,120,36,'#8a5a38',4);c.save();c.translate(128,-36);const b=Math.sin(t/11);
  person(c,Object.assign({},OUTFIT.casual,{skin:SKIN[1],hair:HAIR.ginger,style:'curly',top:'#2f7d5a',short:0}),{legs:[[-.15,0],[.2,0]],arms:[[1.5,1.5],[1,1.5+b*.35]],tilt:.12});
  c.translate(9,-54);c.rotate(-.35);blob(c,4,0,10,'#b5652d',5);blob(c,-7,1,6,'#b5652d',5);S(c,INK,2.4,10,-1,24,-3);S(c,'#f4e4c4',1.4,-12+b*8,-11,8+b*8,11);c.restore();
  for(const[x,y]of[[60,-214],[176,-214]]){S(c,'#5a3a24',2,x,-236,x,y);glow(c,x,y+12,40,'255,210,120',.5);R(c,x-10,y,20,24,'#ffd98a',7);R(c,x-12,y-3,24,6,INK,2)}},
 reception(c,t){R(c,-196,-266,226,42,'#4a2f45',8);text(c,'HOTEL CENTRAL',-83,-244,22,'#f5d58a',210);
  for(let i=0;i<10;i++){const x=-180+(i%5)*38,y=-204+Math.floor(i/5)*34;R(c,x,y,32,28,'#7a5136',4);ring(c,x+16,y+9,4,'#f5d58a',2.4);S(c,'#f5d58a',2.4,x+16,y+12,x+16,y+22,x+21,y+22)}
  R(c,-192,-90,224,90,'#7a3b4a',8);R(c,-200,-102,240,16,'#e9d3b8',5);R(c,-176,-70,192,52,'#8f4a5a',6);S(c,'#f5d58a',3,-160,-44,0,-44);
  dome(c,-20,-102,17,'#f0c04a',14);O(c,-20,-118,4,'#f0c04a');R(c,-42,-103,44,5,INK,2);
  R(c,64,-214,126,214,'#8b7b6b',6);for(const x of[72,128])R(c,x,-196,54,196,'#d8d2c6',2),S(c,'#b4ac9c',2,x+27,-190,x+27,-8);R(c,98,-240,58,26,INK,5);text(c,'▲ '+(1+Math.floor(wrapAt(t/70,5))),127,-226,15,'#ffb000');R(c,48,-116,10,30,'#c9cfdb',3);O(c,53,-108,2.6,'#4cc26b');O(c,53,-96,2.6,'#6b7391');exitSign(c,126,-270,1)},
 bigben(c){const st='#d8b878',dk='#a9854e';
  R(c,-196,-96,110,96,'#c9a86c');R(c,34,-104,162,104,'#c9a86c');windows(c,-186,-80,5,2,20,38,10,24,'#6d5a48',1);windows(c,46,-86,7,2,21,40,11,26,'#6d5a48',1);
  for(let x=-190;x<196;x+=26){if(x>-90&&x<30)continue;const y=x<0?-96:-104;P(c,dk,x-4,y,x+1,y-20,x+6,y)}
  R(c,-66,-214,58,214,st);for(const x of[-66,-52,-38,-24,-12])R(c,x,-214,3,214,dk);windows(c,-48,-190,2,6,22,29,6,18,'#6d5a48',1);
  R(c,-72,-278,70,68,st);R(c,-72,-278,70,6,dk);R(c,-72,-216,70,6,dk);blob(c,-37,-244,25,'#fbf7ea');ring(c,-37,-244,21,'#c9a227',2.4);
  for(let i=0;i<12;i++){const a=i*TAU/12;S(c,INK,1.4,-37+Math.cos(a)*16,-244+Math.sin(a)*16,-37+Math.cos(a)*19,-244+Math.sin(a)*19)}
  const d=new Date(),ma=(d.getMinutes()/60)*TAU-Math.PI/2,ha=((d.getHours()%12+d.getMinutes()/60)/12)*TAU-Math.PI/2;S(c,INK,2.6,-37,-244,-37+Math.cos(ha)*11,-244+Math.sin(ha)*11);S(c,INK,1.8,-37,-244,-37+Math.cos(ma)*17,-244+Math.sin(ma)*17);O(c,-37,-244,2.4,INK);
  R(c,-68,-300,62,22,st);windows(c,-62,-297,5,1,11,0,6,16,'#4a3f38',1);P(c,'#4f6466',-72,-299,-37,-340,-2,-299);S(c,'#c9a227',3,-37,-338,-37,-356);P(c,'#728a8a',-46,-312,-37,-340,-28,-312)},
 eye(c,t){const cy=-176,r=132;S(c,'#8b93ab',11,0,cy,-72,0);S(c,'#8b93ab',11,0,cy,58,0);ring(c,0,cy,r,'#f1f5fb',8);ring(c,0,cy,r-13,'#c3cede',3);
  for(let i=0;i<20;i++){const a=i*TAU/20+t*.0022,x=Math.cos(a)*r,y=cy+Math.sin(a)*r;S(c,'rgba(235,242,252,.85)',1.4,0,cy,x*.9,cy+(y-cy)*.9)}
  for(let i=0;i<16;i++){const a=i*TAU/16+t*.0022,x=Math.cos(a)*(r+8),y=cy+Math.sin(a)*(r+8);blob(c,x,y,12,'#9fd8ff',9);R(c,x-11,y+1,22,2.4,'#3b6f99')}
  blob(c,0,cy,11,'#e8474f');R(c,-110,-16,220,16,'#6b7391',4);R(c,100,-62,80,62,'#f4f1e8',5);awning(c,94,-78,92,20,'#c1334a');text(c,'TICKETS',140,-42,13,INK,70);R(c,116,-32,48,22,'#2b3166',3)},
 buckingham(c,t){const w='#efe4c9',d='#c9b893';R(c,-190,-128,380,128,w);R(c,-196,-138,392,12,d);for(let x=-190;x<190;x+=16)R(c,x,-148,7,10,d);
  windows(c,-176,-112,5,3,24,36,11,22,'#5d6a86');windows(c,70,-112,5,3,24,36,11,22,'#5d6a86');R(c,-56,-160,112,160,'#f6edd5');gable(c,-56,-160,112,30,'#e6d8b6');
  for(let x=-48;x<50;x+=19)R(c,x,-132,8,80,'#fff');R(c,-52,-52,104,10,d);windows(c,-36,-118,3,1,30,0,13,36,'#5d6a86',1);dome(c,0,-12,18,'#5d4a3a',22);R(c,-18,-14,36,14,'#5d4a3a');
  flag(c,0,-240,t,'red');R(c,-13,-228,13,25,'#1e3a8c');
  for(let x=-188;x<=188;x+=14){R(c,x,-48,3.4,48,'#242833');O(c,x+1.7,-50,3.4,'#f0c04a')}R(c,-190,-38,380,4,'#242833');for(const x of[-190,-62,48,176]){R(c,x,-66,16,66,d,2);O(c,x+8,-70,8,'#f0c04a')}},
 towerbridge(c,t){const st='#e0d3b4',rf='#4a6b86',bl='#3f86b8';R(c,-230,-20,460,20,'#4d8fb5');for(let i=0;i<12;i++)R(c,-220+wrapAt(i*83+t*.3,430),-15+(i%3)*5,22,2,'rgba(255,255,255,.5)');
  Q(c,bl,6,-222,-90,-176,-80,-132,-226);Q(c,bl,6,222,-90,176,-80,132,-226);for(let x=-210;x<-140;x+=16){const k=(x+222)/90;S(c,bl,2,x,-70,x,-90-100*k*k);S(c,bl,2,-x,-70,-x,-90-100*k*k)}
  R(c,-76,-204,152,11,bl);R(c,-76,-180,152,7,bl);for(let x=-70;x<70;x+=15)S(c,bl,2,x,-193,x+8,-180);
  for(const x of[-132,70]){R(c,x-8,-34,78,20,'#b9ab8c',4);R(c,x,-226,62,194,st);for(const e of[x-4,x+54]){R(c,e,-240,12,208,'#d0c09c');P(c,rf,e-2,-240,e+6,-270,e+14,-240)}P(c,rf,x+8,-226,x+31,-280,x+54,-226);O(c,x+31,-282,4,'#f0c04a');
   windows(c,x+16,-210,2,3,20,38,10,24,'#5d6a86',1);dome(c,x+31,-70,17,'#5d6a86',26);R(c,x+14,-72,34,20,'#5d6a86')}
  R(c,-230,-76,460,13,bl);R(c,-230,-68,460,6,'#e8eef4');bus(c,((t*.5)%520)-260,'#d0342c','')},
 opera(c,t){R(c,-230,-22,460,22,'#3f97bd');for(let i=0;i<12;i++)R(c,-220+wrapAt(i*83+t*.35,430),-17+(i%3)*5,24,2,'rgba(255,255,255,.55)');
  R(c,-190,-62,380,40,'#c99d77',6);R(c,-190,-62,380,8,'#e2bc97');for(let x=-176;x<170;x+=24)R(c,x,-46,14,20,'#8a6450',3);
  const sail=(x,w,h,dir,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(x,-60);c.quadraticCurveTo(x+dir*w*.12,-60-h*.75,x+dir*w*.62,-60-h);c.quadraticCurveTo(x+dir*w*.72,-60-h*.4,x+dir*w,-60);c.closePath();c.fill();c.strokeStyle='#8d9bb3';c.lineWidth=1.6;c.stroke();
   for(const k of[.3,.55])Q(c,'rgba(140,155,180,.55)',1.2,x+dir*w*.62,-60-h,x+dir*w*k*.5,-60-h*.6,x+dir*w*k,-60)};
  sail(-40,118,128,-1,'#dfe5ee');sail(-72,108,100,-1,'#f7f9fc');sail(10,128,190,-1,'#fbfcfe');sail(-4,116,150,1,'#e6ebf3');sail(52,104,118,1,'#f7f9fc');sail(106,82,80,1,'#e9eef5');
  c.save();c.translate(((t*.35)%560)-280,-10);P(c,'#f4f4f4',-30,0,34,0,24,10,-24,10);P(c,'#e8474f',0,-2,0,-42,24,-2);c.restore()},
 koala(c,t){R(c,-108,-206,30,206,'#b9a58c',10);S(c,'#b9a58c',18,-92,-130,-30,-176);S(c,'#b9a58c',14,-96,-190,-150,-236);S(c,'#b9a58c',14,-88,-196,-60,-256);
  for(const[x,y,r]of[[-158,-244,38],[-118,-268,44],[-62,-272,40],[-28,-200,34],[-150,-206,26],[-80,-238,30]])O(c,x,y,r,'#6e9f72',r*.7);
  for(let i=0;i<26;i++){c.save();c.translate(-185+(i*67)%180,-285+(i*41)%96);c.rotate(.6+(i%4)*.5);O(c,0,0,3.4,'#4f8058',11);c.restore()}
  const koala=(x,y,s,sleep)=>{c.save();c.translate(x,y);c.scale(s,s);blob(c,0,0,17,'#9aa0ab',21);O(c,3,5,9,'#d8dbe2',13);for(const d of[-15,17]){blob(c,d,-30,11,'#9aa0ab');O(c,d,-30,5.5,'#e8cfd4')}blob(c,1,-23,16,'#a7adb8',14.5);O(c,6,-19,5,INK,7);if(sleep){S(c,INK,1.6,-9,-25,-3,-25);S(c,INK,1.6,9,-25,15,-25)}else{O(c,-5,-25,2,INK);O(c,12,-25,2,INK)}S(c,'#8b919c',8,-12,3,4,12);c.restore()};
  koala(-62,-166,1,true);koala(-124,-116,.82,false);text(c,'z z',-30,-212+Math.sin(t/25)*4,18,'#fff');
  const hop=Math.abs(Math.sin(t/24))*16;c.save();c.translate(92,-hop);const k='#c98a54';Q(c,k,13,-20,-30,-60,-10,-70,-2);blob(c,-8,-42,22,k,30);O(c,2,-36,11,'#efd4ae',20);
  S(c,INK,12,-10,-20,-20,-8,6,-2);S(c,k,9,-10,-20,-20,-8,6,-2);S(c,k,6,6,-52,22,-44);blob(c,14,-80,11,k,13);P(c,k,6,-90,5,-112,14,-92);P(c,k,15,-91,24,-110,24,-86);blob(c,23,-76,8,k,6);O(c,18,-83,2,INK);O(c,30,-77,2.4,INK);c.restore()},
 reef(c,t){R(c,-200,-150,400,150,'#1f8fc4',16);R(c,-200,-150,400,42,'#38abd8',16);for(let i=0;i<9;i++)Q(c,'rgba(255,255,255,.6)',2.4,-190+i*44,-148,-168+i*44+Math.sin(t/20+i)*4,-140,-146+i*44,-148);
  P(c,INK,-92,-176,82,-176,58,-140,-72,-140);P(c,'#f4f7fc',-88,-174,78,-174,56,-142,-70,-142);R(c,-84,-162,154,6,'#e8474f');R(c,-46,-208,76,34,'#f4f7fc',6);windows(c,-38,-200,3,1,23,0,16,16,'#3d7fae');S(c,'#8b93ab',3,44,-176,44,-230);P(c,'#ffd23f',44,-230,74,-220,44,-210);
  O(c,-90,0,90,'#e0c58c',20);O(c,120,0,80,'#d8ba80',16);
  for(const[x,col,h]of[[-160,'#ff7aa2',52],[-108,'#ffb347',36],[-40,'#b47cff',60],[36,'#ff6f61',42],[104,'#ffd166',54],[168,'#4fd1b0',40]]){S(c,col,9,x,-4,x,-h*.6,x-12,-h);S(c,col,7,x,-h*.45,x+14,-h*.8);S(c,col,6,x,-h*.7,x+2,-h-8);O(c,x+22,-8,12,light(col,.25),9)}
  const fish=(y,col,sp,off,s)=>{const x=wrapAt(t*sp+off,380)-190,d=sp>0?1:-1;c.save();c.translate(x,y+Math.sin(t/18+off)*4);c.scale(d*s,s);P(c,col,-9,0,-19,-8,-19,8);O(c,0,0,12,col,8);R(c,-3,-7,4,14,'#fff');O(c,6,-2,1.8,INK);c.restore()};
  fish(-86,'#ff8c42',.6,0,1);fish(-60,'#ffd23f',-.45,120,.85);fish(-108,'#ff5d8f',.35,240,.8);
  c.save();c.translate(wrapAt(-t*.25+300,420)-210,-74+Math.sin(t/30)*6);for(const[x,y]of[[-12,-12],[-12,12],[14,-12],[14,12]])O(c,x,y,10,'#6fae6a',4);blob(c,0,0,21,'#3f8f5a',14);ring(c,0,0,9,'#2c6b43',2);blob(c,-27,-2,8,'#6fae6a',6);O(c,-30,-4,1.6,INK);c.restore();
  for(let i=0;i<8;i++)ring(c,-170+(i*53)%340,-10-wrapAt(t*.5+i*37,110),2+(i%3),'rgba(255,255,255,.7)',1.2)},
 taxi(c,t){R(c,-196,-236,120,236,'#6d5a75');windows(c,-184,-222,4,6,27,34,15,22,'#ffe9a8');R(c,110,-270,86,270,'#4f6280');windows(c,120,-256,3,8,24,30,13,20,'#cfeaff');
  S(c,'#3b4057',5,-40,0,-40,-170);R(c,-92,-204,104,38,'#ffd23f',7);text(c,'TAXI STAND',-40,-185,15,INK,96);car(c,44,'#ffc61a','TAXI',1.15)},
 centralpark(c,t){O(c,0,-8,200,'#5fb0d8',22);for(let i=0;i<6;i++)R(c,-150+wrapAt(i*71+t*.25,290),-14+(i%3)*6,26,2,'rgba(255,255,255,.6)');
  c.fillStyle='#c9b79a';c.beginPath();c.moveTo(-168,-12);c.quadraticCurveTo(-60,-150,48,-12);c.lineTo(14,-12);c.quadraticCurveTo(-60,-108,-134,-12);c.fill();Q(c,'#a8957a',5,-168,-22,-60,-166,48,-22);for(let i=1;i<8;i++){const k=i/8,x=-168+216*k,y=-22-144*2*k*(1-k);S(c,'#a8957a',3,x,y,x,y+16)}
  c.save();c.translate(92+Math.sin(t/60)*14,-12);P(c,'#a8744c',-34,-8,34,-8,22,8,-22,8);S(c,'#6b4a35',3,-6,-10,-34,6);blob(c,2,-32,8,'#f0bd95');R(c,-6,-25,16,18,'#e8474f',5);c.restore();
  for(const[x,h,col]of[[-190,150,'#4f9a58'],[152,176,'#5fa85a'],[196,118,'#d9933f']]){R(c,x-6,-h*.55,12,h*.55,'#7a5a43');O(c,x,-h*.72,38,col,44);O(c,x-22,-h*.55,26,col);O(c,x+20,-h*.58,28,col);O(c,x-10,-h*.88,18,light(col,.18))}},
 liberty(c,t){const g='#79c2ae',gd='#549a88';R(c,-230,-16,460,16,'#4d9ac2');P(c,'#cbb894',-108,0,-88,-44,88,-44,108,0);R(c,-58,-132,116,90,'#dcc9a2');R(c,-66,-142,132,14,'#c4ae84');windows(c,-42,-112,4,1,25,0,11,34,'#8f7a56',1);
  P(c,g,-36,-142,-26,-228,-8,-244,14,-244,28,-226,40,-142);for(const x of[-18,0,16])Q(c,gd,3,x,-224,x-4,-180,x-10,-144);P(c,gd,-30,-196,30,-226,34,-214,-26,-184);
  S(c,g,13,18,-228,38,-258,46,-290);R(c,36,-298,20,8,'#c9a227',2);const f=Math.sin(t/6)*2;glow(c,46,-312,28,'255,200,80',.7);c.fillStyle='#ffb627';c.beginPath();c.moveTo(38,-298);c.quadraticCurveTo(34,-316,46+f,-330);c.quadraticCurveTo(60,-314,54,-298);c.fill();O(c,46,-306,4,'#ffe27a',7);
  c.save();c.translate(-22,-200);c.rotate(-.3);R(c,-14,-22,24,36,gd,3);R(c,-11,-18,18,28,g,2);c.restore();S(c,g,11,-18,-226,-28,-196);
  blob(c,3,-260,14,g,16);for(let i=0;i<7;i++){const a=Math.PI*(1.08+i*.14);P(c,gd,3+Math.cos(a-.09)*13,-264+Math.sin(a-.09)*13,3+Math.cos(a)*32,-264+Math.sin(a)*32,3+Math.cos(a+.09)*13,-264+Math.sin(a+.09)*13)}R(c,-11,-272,28,5,gd,2);O(c,-2,-261,1.8,INK);O(c,9,-261,1.8,INK);Q(c,gd,1.6,0,-253,4,-251,8,-253);
  c.save();c.translate(wrapAt(t*.3,520)-260,-14);P(c,'#f4f4f4',-52,-8,52,-8,38,10,-40,10);R(c,-32,-28,58,20,'#f4f4f4',4);windows(c,-26,-23,4,1,13,0,8,9,'#2b5d8c');R(c,-8,-40,12,12,'#e8a33d',2);R(c,-52,-6,104,5,'#e8a33d');c.restore()},
 times(c,t){const k=Math.floor(t/40),C=['#ff4d8d','#ffd23f','#35d0ba','#6c7bff','#ff7a45'];
  const board=(x,y,w,h,label,i)=>{R(c,x-4,y-4,w+8,h+8,'#12102a',5);const col=C[(k+i)%5];R(c,x,y,w,h,col,3);for(let j=0;j<4;j++)O(c,x+10+j*(w-20)/3,y+h-8,3,'#fff');text(c,label,x+w/2,y+h/2-3,Math.min(24,h*.42),'#12102a',w-12)};
  R(c,-196,-300,124,300,'#2c2a4a');R(c,76,-330,120,330,'#33305a');R(c,-70,-190,144,190,'#24223f');windows(c,-58,-176,6,3,22,30,10,16,'#ffe9a8');
  board(-188,-288,108,68,'BROADWAY',0);board(-188,-204,108,52,'★ SHOW ★',2);board(-188,-138,108,60,'PIZZA',4);board(84,-318,104,88,'MUSIC!',3);board(84,-216,104,56,'TONIGHT',1);board(84,-146,104,64,'HELLO ☺',0);board(-62,-250,128,46,'TIMES SQ',1);
  for(let i=0;i<5;i++)R(c,-88+i*9,-12-i*11,176-i*18,11,i%2?'#d0342c':'#e8474f');
  R(c,108,-62,80,62,'#f4f1e8',5);awning(c,102,-80,92,22,'#e8474f');text(c,'PIZZA $2',148,-42,13,INK,70);O(c,148,-22,18,'#ffd56b',9);O(c,142,-22,3,'#d6453d');O(c,155,-24,3,'#d6453d')},
 cntower(c,t){P(c,'#c9c6d4',-28,0,-9,-214,9,-214,28,0);P(c,'#a9a6b8',0,0,0,-214,9,-214,28,0);S(c,'#8f8ca0',2,-6,-4,-2,-210);
  const e=wrapAt(t*.8,420),y=-12-(e<210?e:420-e)*.95;R(c,-9,y-14,9,14,'#ffd23f',3);
  blob(c,0,-226,44,'#dcdae6',11);R(c,-38,-246,76,18,'#e8474f',8);windows(c,-32,-242,8,1,8.4,0,5,9,'#cfeaff');blob(c,0,-249,28,'#dcdae6',8);R(c,-7,-288,14,36,'#c9c6d4');blob(c,0,-288,13,'#dcdae6',6);P(c,'#c9c6d4',-4,-292,-1.5,-348,1.5,-348,4,-292);O(c,0,-349,2.6,t%60<30?'#ff5050':'#8f8ca0');
  for(const[x,h,col]of[[-178,86,'#7f93b8'],[-128,132,'#6b7fa6'],[78,104,'#8a9cc0'],[132,152,'#6f83ab']]){R(c,x,-h,42,h,col,3);windows(c,x+7,-h+10,3,Math.floor((h-20)/18),11,18,6,9,'#e3efff')}},
 skytower(c,t){P(c,'#e3e1ea',-13,0,-8,-216,8,-216,13,0);P(c,'#b9b6c8',0,0,0,-216,8,-216,13,0);P(c,'#e3e1ea',-36,0,-11,-86,-8,-60,-22,0);P(c,'#cfccda',36,0,11,-86,8,-60,22,0);
  blob(c,0,-226,32,'#f4f3f8',12);R(c,-28,-232,56,9,'#4d7fae',3);blob(c,0,-244,24,'#f4f3f8',9);R(c,-20,-249,40,7,'#4d7fae',3);R(c,-7,-278,14,32,'#e3e1ea');P(c,'#c1334a',-4,-278,0,-346,4,-278);for(const y of[-292,-310])R(c,-3,y,6,8,'#fff');
  const drop=30+Math.abs(Math.sin(t/55))*105,x=40+Math.sin(t/40)*4;S(c,'#5a5f7a',1.6,30,-222,x,-222+drop);c.save();c.translate(x,-222+drop);S(c,INK,5,0,0,0,12);O(c,0,18,6,'#f0bd95');R(c,-5,4,10,11,'#e8474f',3);S(c,'#e8474f',3,-4,8,-12,16);S(c,'#e8474f',3,4,8,12,16);c.restore();
  for(const[x2,h,col]of[[-176,72,'#8fb0c9'],[-124,104,'#7699b8'],[96,88,'#9bbbd2'],[148,62,'#7699b8']]){R(c,x2,-h,40,h,col,3);windows(c,x2+6,-h+9,3,Math.floor((h-18)/17),11,17,6,9,'#eaf5ff')}},
 niagara(c,t){falls(c,t,190,0);const x=Math.sin(t/110)*54;c.save();c.translate(x,-6+Math.sin(t/17)*2);P(c,INK,-48,-16,50,-16,34,8,-36,8);P(c,'#f4f7fc',-45,-14,46,-14,32,6,-34,6);R(c,-40,-10,80,5,'#2b5d8c');for(let i=0;i<5;i++){const px=-30+i*15;R(c,px-5,-30,11,17,i%2?'#2e7fd6':'#e8474f',5);O(c,px,-33,5,'#f0bd95');dome(c,px,-34,6.5,i%2?'#2e7fd6':'#e8474f',5.5)}c.restore();
  for(let i=0;i<5;i++)O(c,-140+i*70,-10+Math.sin(t/15+i)*3,30,'rgba(255,255,255,.55)',11)},
 iguazu(c,t){falls(c,t,210,1);for(let x=-190;x<=190;x+=38){S(c,'#8a5f3e',5,x,0,x,-38)}R(c,-196,-42,392,7,'#a5764e',3);R(c,-196,-10,392,10,'#8a5f3e')},
 canal(c,t){R(c,-132,-150,250,110,'#c9a98a');for(const x of[-148,96]){R(c,x,-188,52,148,'#d8bb9c');P(c,'#4f8f7a',x-6,-188,x+26,-244,x+58,-188)}P(c,'#4f8f7a',-132,-150,-108,-196,94,-196,118,-150);for(const x of[-72,-10,52])P(c,'#4f8f7a',x-14,-190,x,-218,x+14,-190);
  R(c,-28,-236,30,42,'#d8bb9c');P(c,'#4f8f7a',-34,-236,-13,-276,8,-236);windows(c,-80,-138,9,2,19,34,9,20,'#7a5a5a',1);windows(c,-138,-168,2,4,18,28,9,16,'#7a5a5a',1);windows(c,106,-168,2,4,18,28,9,16,'#7a5a5a',1);
  O(c,0,-26,226,'#dff3ff',32);O(c,0,-30,196,'#c3e7fa',21);for(let i=0;i<5;i++)Q(c,'rgba(255,255,255,.9)',1.4,-150+i*66,-34,-120+i*66,-24,-80+i*66,-32);
  const a=Math.sin(t/120),b=Math.sin(t/95+2);skater(c,a*140,t,Math.cos(t/120)>0?1:-1,'#d1495b');skater(c,b*110+20,t+17,Math.cos(t/95+2)>0?1:-1,'#2e7fd6');
  for(const x of[-196,190]){S(c,'#4a5578',5,x,0,x,-96);glow(c,x,-102,34,'255,220,140',.7);O(c,x,-102,9,'#ffe9a8')}},
 banff(c,t){O(c,10,-16,214,'#2fbcc4',28);O(c,10,-20,170,'#48d0d0',18);P(c,'rgba(255,255,255,.3)',-60,-30,-20,-8,20,-30);for(let i=0;i<7;i++)R(c,-150+wrapAt(i*59+t*.15,310),-28+(i%3)*9,24,2,'rgba(255,255,255,.6)');
  const pine=(x,h,col)=>{R(c,x-5,-24,10,24,'#6b4a35');for(let k=0;k<4;k++){const y=-18-k*h*.19,w=34-k*6;P(c,col,x-w,y,x,y-h*.34,x+w,y)}};
  pine(-188,190,'#2f6650');pine(-148,140,'#3c7a5e');pine(172,210,'#2f6650');pine(132,128,'#3c7a5e');
  c.save();c.translate(52,0);const dip=(Math.sin(t/50)+1)*5,b='#7a4a2c';for(const x of[-34,-14,16,34])R(c,x-7,-24,14,24,x<0?'#5f3820':b,5);blob(c,-2,-40,44,b,28);O(c,-20,-52,22,b);blob(c,42,-44+dip,19,b,17);for(const[x,y]of[[34,-61],[54,-59]]){blob(c,x,y+dip,7,b);O(c,x,y+dip,3,'#b98560')}blob(c,57,-38+dip,10,'#b98560',8);O(c,64,-41+dip,4,INK,3);O(c,47,-49+dip,2.2,INK);c.restore()},
 jeepney(c,t){R(c,-190,-190,100,190,'#e7a58c');R(c,96,-220,92,220,'#a8c8e0');windows(c,-178,-176,3,3,30,38,18,24,'#fff3d6');windows(c,108,-206,3,4,28,38,17,24,'#fff3d6');awning(c,-196,-92,112,22,'#2a9d8f');awning(c,90,-96,104,22,'#e8474f');
  c.fillStyle=INK;c.beginPath();c.roundRect(-152,-118,268,92,14);c.fill();P(c,INK,110,-92,170,-84,178,-30,110,-28);R(c,-148,-114,262,84,'#e6e9f2',11);P(c,'#e6e9f2',110,-88,167,-80,174,-34,110,-32);
  R(c,-156,-132,264,20,INK,8);R(c,-153,-129,258,14,'#e8474f',6);for(const x of[-132,-84,-36,12,60])R(c,x,-142,34,10,'#c9cfdb',3);
  for(let i=0;i<5;i++)R(c,-140+i*40,-106,34,34,'#4a5578',5),O(c,-123+i*40,-82,8,['#f0bd95','#b97b50','#da9f74','#8e5837','#f0bd95'][i]),R(c,-132+i*40,-78,18,8,['#2a9d8f','#e76f51','#5b6ee1','#f2c230','#c1334a'][i],3);
  R(c,64,-106,40,40,'#cfeaff',5);R(c,-148,-62,262,9,'#2e7fd6');R(c,-148,-52,262,7,'#ffd23f');R(c,-148,-44,262,6,'#2a9d5f');text(c,'MANILA ★ QUIAPO',-40,-69,13,'#1f2a55',170);
  R(c,166,-70,14,36,'#c9cfdb',3);for(let y=-66;y<-36;y+=7)R(c,168,y,10,3,'#6b7391');O(c,160,-74,6,'#fff4b0');
  for(const x of[-96,116]){O(c,x,-28,29,INK);O(c,x,-28,15,'#c9cfdb');for(let i=0;i<5;i++){const a=i*TAU/5;O(c,x+Math.cos(a)*8,-28+Math.sin(a)*8,2.4,INK)}}},
 mangostall(c,t){stall(c,'#2f8f4a','MANGOES  ₱50',g=>{pile(g,-108,['#ffc22e','#ff9f1c','#ffd23f'],14,11);pile(g,18,['#ffd23f','#ffb22e'],14,11);pile(g,126,['#ff9f1c','#ffc22e','#8ac249'],11,9)},t)},
 palawan(c,t){O(c,0,-6,226,'#2fc4c0',30);const karst=(x,w,h)=>{c.fillStyle='#8a8f9c';c.beginPath();c.moveTo(x-w,-14);c.bezierCurveTo(x-w*1.05,-h*.7,x-w*.6,-h,x-w*.1,-h*.96);c.bezierCurveTo(x+w*.6,-h*1.02,x+w*.9,-h*.6,x+w,-14);c.fill();
   for(const k of[-.5,.05,.55])S(c,'#72788a',3,x+w*k,-h*.55,x+w*k*1.08,-30);for(const[a,b,r]of[[-.55,.86,.36],[-.1,.98,.46],[.4,.9,.38],[.7,.66,.26]])O(c,x+w*a,-h*b,w*r,'#3f8f52',w*r*.7);O(c,x-w*.2,-h*1.03,w*.2,'#5fae62',w*.13)};
  karst(-132,62,230);karst(128,74,185);karst(186,36,118);O(c,-20,-6,120,'#f1dba8',13);for(const[x,h,dx]of[[-60,104,-18],[-26,78,14]]){Q(c,'#9a7552',7,x,-10,x-dx,-h*.5,x+dx,-h);palmTop(c,x+dx,-h,'#3f9a55',1)}
  c.save();c.translate(52,-16+Math.sin(t/22)*2.5);S(c,'#a8744c',3,-44,-4,-50,12,46,12,40,-4);P(c,INK,-72,-22,72,-22,42,2,-42,2);P(c,'#2e7fd6',-68,-20,68,-20,40,0,-40,0);R(c,-44,-15,88,5,'#fff');S(c,'#6b4a35',3,-24,-20,-24,-48);S(c,'#6b4a35',3,30,-20,30,-48);P(c,'#ffd23f',-40,-46,46,-46,34,-60,-28,-60);c.restore();
  for(let i=0;i<10;i++)R(c,-190+wrapAt(i*47+t*.2,370),-4+(i%3)*6,22,2,'rgba(255,255,255,.65)')},
 chocolate(c,t){for(const[x,w,h,col]of[[-132,72,132,'#a5764a'],[18,90,158,'#b98558'],[136,70,116,'#9c6d42'],[-62,66,92,'#8d5f38'],[72,58,80,'#966640'],[-168,48,66,'#8d5f38'],[180,40,60,'#8d5f38']]){
    const hill=()=>{c.beginPath();c.moveTo(x-w,0);c.bezierCurveTo(x-w*.62,-h*.7,x-w*.4,-h,x,-h);c.bezierCurveTo(x+w*.4,-h,x+w*.62,-h*.7,x+w,0)};
    c.fillStyle=col;hill();c.fill();c.save();hill();c.clip();O(c,x+w*.55,0,w*.8,'rgba(60,30,10,.2)',h);O(c,x-w*.2,-h*.85,w*.26,'rgba(255,230,190,.3)',h*.2);c.restore();S(c,'#5f9a54',5,x-w+4,-4,x-w*.6,-h*.22)}
  for(let i=0;i<9;i++){R(c,-44+i*6,-14-i*9,78-i*4,10,i%2?'#c9b49a':'#e0ccae',2)}S(c,'#7a5a43',3,-48,-12,6,-96);R(c,-12,-96,56,8,'#a5764e',2);for(let x=-10;x<46;x+=13)S(c,'#7a5a43',3,x,-96,x,-116);S(c,'#7a5a43',3,-12,-116,44,-116);
  for(let x=-196;x<200;x+=28)O(c,x,0,20,x%56?'#4f8f4a':'#5fa055',13)},
 classroom(c,t){R(c,-168,-254,336,164,'#8a5f3e',8);R(c,-160,-246,320,148,'#2f5d4a',4);
  text(c,'HELLO! WELCOME, FRIENDS',0,-216,21,'#fff',300);text(c,'Lunch time: 12 o’clock',0,-180,16,'#ffe9a8',280);
  c.strokeStyle='#fff';ring(c,-104,-134,20,'#fff',2);S(c,'#fff',2,-112,-139,-112,-137);S(c,'#fff',2,-96,-139,-96,-137);Q(c,'#fff',2,-114,-128,-104,-118,-94,-128);
  text(c,'ABC  123',20,-134,22,'#bfe3f5');S(c,'#ffd23f',3,96,-118,108,-150,120,-118,92,-138,124,-138,96,-118);R(c,-160,-98,320,8,'#a5764e');R(c,60,-102,22,5,'#fff',2);
  blob(c,190,-236,22,'#fff');S(c,INK,2.4,190,-236,190,-250);S(c,INK,2.4,190,-236,200,-232);
  for(const x of[-150,-20,110]){R(c,x,-52,84,10,'#c69a6d',3);S(c,'#5a3f2c',5,x+10,-42,x+10,0);S(c,'#5a3f2c',5,x+74,-42,x+74,0);R(c,x+20,-62,30,10,'#2e7fd6',2);R(c,x+52,-70,12,18,'#e8474f',3)}},
 library(c,t){const shelf=(x,w)=>{R(c,x,-292,w,292,'#5a3a26',6);for(let j=0;j<6;j++){const y=-280+j*46;R(c,x+6,y,w-12,38,'#3a2418');let bx=x+9,k=j*7+x;while(bx<x+w-14){k=(k*37+11)%101;const bw=5+k%6,bh=24+k%13;R(c,bx,y+38-bh,bw-1,bh,['#8f3b3b','#2f5d6b','#b08442','#4f6b3f','#6b4a7a','#c9b79a'][k%6]);bx+=bw}}};
  shelf(-200,100);shelf(100,100);c.strokeStyle='#8a5f3e';c.lineWidth=16;c.beginPath();c.arc(0,-200,104,Math.PI,TAU);c.stroke();R(c,-90,-200,180,120,'#f4ead2',4);dome(c,0,-198,90,'#f4ead2',96);
  for(let x=-60;x<=60;x+=40){S(c,'#b9a27c',4,x,-270+Math.abs(x)*.3,x,-84)}S(c,'#b9a27c',4,-90,-190,90,-190);glow(c,0,-190,120,'255,240,190',.5);
  S(c,'#a5764e',5,-152,0,-118,-200);S(c,'#a5764e',5,-124,0,-90,-200);for(let k=1;k<8;k++)S(c,'#a5764e',3,-152+k*4.2,-k*25,-124+k*4.2,-k*25);
  R(c,-56,-60,112,60,'#6b4330',5);R(c,-48,-106,96,46,'rgba(200,235,255,.75)',6);P(c,'#f7ecd0',-34,-66,0,-72,0,-88,-34,-82);P(c,'#fff7e0',34,-66,0,-72,0,-88,34,-82);S(c,'#b5452f',2,-26,-78,-6,-82);S(c,'#2f6fb5',2,8,-80,26,-77);
  for(const x of[-78,78]){R(c,x-12,-52,24,52,'#8a5f3e',3);blob(c,x,-70,11,'#e8e4da',13);R(c,x-14,-60,28,10,'#e8e4da',4)}},
 museum(c,t){const frame=(x,y,w,h,art)=>{R(c,x-9,y-9,w+18,h+18,'#8a6a1f',4);R(c,x-6,y-6,w+12,h+12,'#e0b84a',3);R(c,x,y,w,h,'#9cc9e8');c.save();c.beginPath();c.rect(x,y,w,h);c.clip();art(x,y,w,h);c.restore()};
  frame(-174,-236,104,128,(x,y,w,h)=>{R(c,x,y,w,h,'#3d2b3f');R(c,x+22,y+70,60,70,'#8f2436',20);blob(c,x+52,y+52,20,'#f0bd95',24);dome(c,x+52,y+46,22,'#3d2519',20);O(c,x+45,y+52,2,INK);O(c,x+59,y+52,2,INK);Q(c,'#9c3b47',2,x+46,y+64,x+52,y+68,x+58,y+64)});
  frame(-40,-262,120,92,(x,y,w,h)=>{O(c,x+88,y+22,13,'#ffd23f');dome(c,x+30,y+h,52,'#5fa055',46);dome(c,x+92,y+h,58,'#3f8f52',34);Q(c,'#5fb0d8',10,x+52,y+h,x+80,y+h-24,x+60,y+h-44)});
  frame(112,-228,72,108,(x,y,w,h)=>{R(c,x,y,w,h,'#f4ead2');blob(c,x+36,y+62,20,'#e8474f');blob(c,x+22,y+88,14,'#ffb22e');blob(c,x+52,y+90,13,'#8ac249');S(c,'#5a3a20',3,x+36,y+42,x+40,y+28)});
  frame(-24,-138,88,58,(x,y,w,h)=>{R(c,x,y,w,h,'#2b4f8c');for(let i=0;i<9;i++)O(c,x+8+(i*31)%74,y+6+(i*17)%34,2,'#ffe9a8');R(c,x,y+40,w,18,'#1f2a45')});
  for(const x of[-180,-60,60,180]){S(c,'#c9a227',5,x,0,x,-52);O(c,x,-56,6,'#e8c04a')}for(const x of[-180,-60,60])Q(c,'#a3243b',6,x,-48,x+60,-20,x+120,-48)},
 tapas(c,t){for(let i=0;i<3;i++){const x=-180+i*130;dome(c,x+50,-170,54,'#c97b4a',66);R(c,x-4,-170,108,100,'#c97b4a');dome(c,x+50,-168,42,'#8fc3e8',52);R(c,x+8,-170,84,92,'#8fc3e8');O(c,x+66,-182,12,'#ffd23f')}
  for(let x=-196;x<196;x+=28){R(c,x,-130,28,28,'#f4f7fc');P(c,'#2b5d9c',x+14,-128,x+26,-116,x+14,-104,x+2,-116);O(c,x+14,-116,4,'#e8a33d')}
  R(c,-186,-74,372,74,'#7a4a30',6);R(c,-192,-84,384,13,'#b9875a',5);for(let x=-160;x<170;x+=64)R(c,x,-62,46,52,'#6a3f28',8);
  [['#d6453d',-150],['#8ac249',-86],['#e8b04a',-22],['#c97b4a',42],['#f2d16b',106],['#e8785a',160]].forEach(([col,x],i)=>{O(c,x,-90,28,'#f4f7fc',7);dome(c,x,-91,19,col,i%2?10:14);for(const d of[-8,2,10])O(c,x+d,-97-Math.abs(d)*.2,3,light(col,.35))});
  for(const x of[-120,20,140]){S(c,'#3b2f2a',2,x,-292,x,-250);glow(c,x,-236,36,'255,210,120',.6);dome(c,x,-236,19,'#c1334a',18);O(c,x,-234,8,'#ffe9a8',5)}},
 castle(c,t){const st='#b9b4bd',dk='#8f8a96';R(c,-182,-214,96,214,st);for(let x=-188;x<-88;x+=22)R(c,x,-236,14,24,st);R(c,-188,-216,108,8,dk);windows(c,-166,-190,3,3,26,48,11,24,'#4a4458',1);
  for(let y=-200;y<0;y+=22)for(let x=-180;x<-100;x+=34)R(c,x+((y/22)%2?10:0),y,14,2,dk);
  R(c,-90,-146,130,146,'#d9794a');R(c,40,-166,70,166,'#e8c04a');R(c,110,-136,84,136,'#5f8fb4');windows(c,-78,-126,4,3,30,36,16,24,'#fdf3d6');windows(c,52,-146,2,3,28,38,15,26,'#fdf3d6',1);windows(c,122,-118,3,2,24,38,13,24,'#fdf3d6');
  gable(c,-90,-146,130,26,'#7a4a52');gable(c,40,-166,70,34,'#6b5a78');R(c,110,-148,84,12,'#3f6b86');dome(c,-25,0,22,'#5a3a2a',34);R(c,62,-30,26,30,'#5a3a2a',4);flag(c,-134,-290,t,'ie')},
 hapenny(c,t){R(c,-230,-26,460,26,'#3f88a8');for(let i=0;i<12;i++)R(c,-220+wrapAt(i*83+t*.3,430),-20+(i%3)*7,24,2,'rgba(255,255,255,.55)');
  for(const x of[-214,166]){R(c,x,-92,48,70,'#9a8f86',4);R(c,x-4,-100,56,12,'#b4a99e',3)}
  const arch=(y0,h,w)=>{Q(c,'#f4f6fa',w,-176,y0,0,y0-h*2,176,y0)};arch(-72,96,9);arch(-90,100,5);
  for(let i=1;i<14;i++){const k=i/14,x=-176+352*k;S(c,'#dfe4ee',2.4,x,-90-200*k*(1-k),x,-72-192*k*(1-k))}
  for(let i=0;i<=16;i++){const k=i/16,x=-176+352*k,y=-90-200*k*(1-k);S(c,'#f4f6fa',2,x,y,x,y-30)}Q(c,'#f4f6fa',4,-176,-120,0,-220,176,-120);
  for(const k of[.25,.5,.75]){const x=-176+352*k,y=-120-200*k*(1-k);Q(c,'#eef1f6',3,x-22,y+2,x,y-66,x+22,y+2);S(c,'#3b4560',3,x,y-32,x,y-40);glow(c,x,y-48,26,'255,225,150',.8);R(c,x-6,y-55,12,14,'#ffe9a8',4)}},
 moher(c,t){R(c,-230,-60,460,60,'#2e7a99');for(let i=0;i<14;i++)R(c,-222+wrapAt(i*67+t*.4,430),-52+(i%4)*13,26,2.4,'rgba(255,255,255,.5)');
  const head=(x0,x1,h,base,col,shade)=>{const face=()=>{c.beginPath();c.moveTo(x0,base);c.lineTo(x0,-h);c.lineTo(x1-34,-h-6);c.lineTo(x1-10,-h+2);c.lineTo(x1-16,-h*.62);c.lineTo(x1-2,-h*.55);c.lineTo(x1-8,-h*.22);c.lineTo(x1+10,base);c.closePath()};
   face();c.fillStyle=col;c.fill();c.save();face();c.clip();for(let y=-h+26;y<0;y+=24)R(c,x0,y,x1-x0+20,4,'rgba(20,14,30,.2)');for(let x=x0+16;x<x1;x+=27)R(c,x,-h+8+(x*7%20),5,h,shade);P(c,shade,x1-44,-h,x1+12,-h,x1+12,base,x1-30,base);c.restore();
   P(c,'#6fb35c',x0,-h-16,x1-34,-h-20,x1-8,-h,x1-12,-h+10,x1-36,-h+2,x0,-h+10);P(c,'#8fd070',x0,-h-16,x1-34,-h-20,x1-16,-h-10,x0,-h-8)};
  head(40,178,118,-34,'#8b8794','rgba(40,30,50,.16)');head(-70,86,178,-18,'#6e6875','rgba(30,20,40,.2)');head(-230,-24,232,0,'#544e5c','rgba(15,10,25,.24)');
  for(let x=-214;x<-70;x+=24){S(c,'#8a6a4a',3,x,-248,x,-264)}S(c,'#8a6a4a',2,-214,-260,-72,-264);
  for(const[x,r]of[[-30,24],[14,18],[86,22],[130,16],[186,20],[-96,20]])O(c,x+Math.sin(t/14+x)*4,-5,r,'rgba(255,255,255,.8)',7);
  for(const[px,py,sp]of[[96,-228,1],[160,-170,.7],[34,-262,.85]]){const x=px+Math.sin(t/60*sp+px)*26,y=py+Math.cos(t/45*sp)*9,f=Math.sin(t/7+px)*6;Q(c,'#fff',3,x-13,y-f,x-6,y-6,x,y);Q(c,'#fff',3,x,y,x+6,y-6,x+13,y-f)}},
 milford(c,t){const mt=(pts,col)=>P(c,col,...pts);mt([-210,-20,-150,-120,-112,-160,-66,-118,-20,-20],'#3f6f68');mt([-118,-20,-42,-212,-6,-300,18,-262,40,-190,96,-20],'#56788a');mt([-6,-300,18,-262,40,-190,96,-20,28,-20],'#446475');mt([-30,-240,-6,-300,18,-262,6,-250,-6,-270,-16,-246],'#f4f9ff');
  mt([50,-20,108,-168,152,-196,200,-120,226,-20],'#35655a');
  S(c,'#eaf8ff',7,150,-190,146,-110,152,-20);S(c,'#bfe6f8',3,154,-184,150,-100,157,-20);O(c,152,-22,22,'rgba(255,255,255,.7)',9);
  R(c,-232,-28,464,28,'#2f7f99',10);for(let i=0;i<11;i++)R(c,-220+wrapAt(i*79+t*.25,430),-22+(i%3)*7,24,2,'rgba(255,255,255,.5)');
  c.save();c.translate(-92,-24+Math.sin(t/23)*2);P(c,INK,-56,-16,58,-16,40,8,-44,8);P(c,'#f4f7fc',-52,-14,54,-14,38,6,-42,6);R(c,-30,-34,56,20,'#f4f7fc',5);windows(c,-24,-29,3,1,17,0,12,10,'#3d7fae');R(c,-46,-8,92,4,'#c1334a');c.restore();
  const k=wrapAt(t,170)/80;if(k<1){c.save();c.translate(-14+k*92,-20-Math.sin(k*Math.PI)*62);c.rotate((k-.5)*2);c.fillStyle='#6f8fb8';c.beginPath();c.moveTo(-24,2);c.quadraticCurveTo(-4,-16,18,-2);c.lineTo(28,1);c.quadraticCurveTo(10,10,-24,2);c.fill();P(c,'#587699',-4,-8,2,-19,8,-6);P(c,'#587699',-22,2,-34,-6,-31,4,-35,11);O(c,14,-3,1.6,INK);c.restore()}
  O(c,-14,-20,16,'rgba(255,255,255,.5)',4)},
 farm(c,t){R(c,-186,-150,146,150,'#c1453c');P(c,'#7a3b42',-196,-148,-166,-206,-60,-206,-30,-148);P(c,'#c1453c',-178,-150,-156,-192,-70,-192,-48,-150);R(c,-140,-92,54,92,'#7a2f30',4);S(c,'#f4ead2',4,-138,-90,-88,-2);S(c,'#f4ead2',4,-88,-90,-138,-2);S(c,'#f4ead2',4,-140,-92,-86,-92,-86,0);R(c,-128,-176,30,28,'#f4ead2',4);R(c,-124,-172,22,20,'#4a3a48',3);
  R(c,102,-188,20,188,'#e8dcc4');c.save();c.translate(112,-192);c.rotate(t*.025);for(let i=0;i<4;i++){c.rotate(TAU/4);R(c,-6,-70,12,62,'#f4f7fc',3);S(c,'#8b93ab',2,0,-8,0,-70)}c.restore();blob(c,112,-192,8,'#8b93ab');
  sheep(c,-20,-6,1,1,t);sheep(c,58,-2,1.18,-1,t+70);sheep(c,160,-8,.82,-1,t+140);sheep(c,-92,0,.74,1,t+30);
  for(let x=-192;x<=192;x+=48){R(c,x,-44,9,44,'#a5764e',2)}R(c,-196,-36,392,6,'#b9875a');R(c,-196,-20,392,6,'#b9875a')},
 geyser(c,t){O(c,0,-4,206,'#c9b49a',20);const k=wrapAt(t,420),up=k<230?Math.sin(k/230*Math.PI):0.06;
  dome(c,-60,-6,66,'#e0d2bc',42);dome(c,-60,-20,34,'#efe6d6',26);
  const h=40+up*220;for(let i=0;i<13;i++){const f=i/13,y=-44-f*h,r=8+f*26*(.4+up*.6);O(c,-60+Math.sin(t/8+i*1.7)*(4+f*12),y,r,'rgba(255,255,255,'+(.85-f*.55).toFixed(2)+')')}
  S(c,'rgba(190,230,255,.9)',9,-60,-42,-60,-42-h*.7);
  for(const[x,rx]of[[76,66],[170,34]]){O(c,x,-10,rx,'#8a7563',18);O(c,x,-12,rx-9,'#a8917c',12);for(let i=0;i<3;i++){const p=wrapAt(t+i*31+x,90)/90;ring(c,x-rx*.4+i*rx*.4,-14,2+p*9,'rgba(236,220,200,'+(1-p).toFixed(2)+')',2.4)}
   for(let i=0;i<3;i++)Q(c,'rgba(255,255,255,.55)',5,x-20+i*20,-24,x-8+i*20+Math.sin(t/25+i)*14,-58,x-20+i*20,-90)}
  R(c,-206,-2,412,8,'#8a5f3e',3);for(let x=-200;x<200;x+=56){S(c,'#8a5f3e',6,x,4,x,-34)}S(c,'#a5764e',6,-200,-32,200,-32)},
 marae(c,t){const red='#a3322b',wd='#7a2a26';R(c,-150,-118,300,118,'#8f302a');P(c,'#5a3b33',-168,-112,0,-232,168,-112,150,-112,0,-214,-150,-112);P(c,'#b9473a',-150,-112,0,-214,150,-112);
  S(c,wd,16,-178,-106,0,-232,178,-106);S(c,'#d8a25a',3,-176,-108,0,-232,176,-108);for(let k=1;k<9;k++){const f=k/9;O(c,-178+178*f,-106-126*f,4,'#f4ead2');O(c,178-178*f,-106-126*f,4,'#f4ead2')}
  const koru=(x,y,r,d)=>{c.strokeStyle='#f4ead2';c.lineWidth=3.4;c.lineCap='round';c.beginPath();for(let a=0;a<3.4*Math.PI;a+=.25){const q=r*(1-a/(4.2*Math.PI));const px=x+Math.cos(a*d+Math.PI/2)*q,py=y+Math.sin(a*d+Math.PI/2)*q;a?c.lineTo(px,py):c.moveTo(px,py)}c.stroke()};
  koru(-46,-138,19,1);koru(46,-138,19,-1);koru(0,-174,17,1);S(c,'#d8a25a',7,0,-232,0,-262);koru(0,-268,11,-1);
  for(const x of[-156,-112,100,144]){R(c,x,-116,13,116,wd);for(let y=-104;y<0;y+=26)koru(x+6.5,y,7,x<0?1:-1)}
  R(c,-34,-86,68,86,'#3d1f1c',4);S(c,'#d8a25a',5,-36,0,-36,-88,36,-88,36,0);R(c,56,-74,36,44,'#3d1f1c',3);S(c,'#d8a25a',4,56,-74,92,-74,92,-30,56,-30,56,-74);
  R(c,-168,-6,336,8,'#6b4a35',3);for(const[x,col]of[[-86,'#2e7fd6'],[-66,'#2e7fd6'],[46,'#e8474f'],[64,'#e8474f'],[82,'#2b2b33']]){R(c,x,-14,15,9,col,4);R(c,x+9,-11,10,6,col,3)}},
 sugarloaf(c,t){const dome2=(x,w,h,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(x-w,0);c.bezierCurveTo(x-w*.7,-h*.5,x-w*.55,-h,x,-h);c.bezierCurveTo(x+w*.5,-h,x+w*.62,-h*.45,x+w,0);c.fill()};
  dome2(84,104,282,'#8d7b72');c.save();c.beginPath();c.rect(84,-290,120,290);c.clip();dome2(84,104,282,'#7a6a63');c.restore();for(const k of[-.3,.1,.42])Q(c,'#6b5c56',3,84+k*90,-230,84+k*112,-130,84+k*124,-30);
  dome2(-118,108,142,'#97857a');for(let x=-210;x<200;x+=30)O(c,x,-6,26+(x*7%11),x%60?'#3f8f52':'#4fa05e',20);for(const[x,y]of[[-150,-126],[-104,-140],[-70,-122],[46,-262],[92,-280]])O(c,x,y,17,'#4a9358',10);
  R(c,-132,-162,48,26,'#f4ead2',4);P(c,'#c1334a',-138,-162,-108,-178,-78,-162);R(c,62,-304,50,24,'#f4ead2',4);P(c,'#c1334a',56,-304,87,-320,118,-304);
  S(c,'#4a4458',2,-104,-164,84,-292);const k=(Math.sin(t/140)+1)/2,x=-104+188*k,y=-164-128*k;S(c,'#4a4458',2.4,x,y,x,y+12);R(c,x-22,y+10,44,30,INK,9);R(c,x-20,y+12,40,26,'#e8474f',8);R(c,x-16,y+16,32,12,'#cfeaff',4);
  R(c,-232,-14,464,14,'#3fa8c4',6);for(let i=0;i<11;i++)R(c,-220+wrapAt(i*79+t*.3,430),-10+(i%3)*4,24,2,'rgba(255,255,255,.6)')},
 pastel(c,t){stall(c,'#e8a33d','PASTEL + CALDO DE CANA',g=>{for(let i=0;i<5;i++){const x=-140+i*26,y=-84-(i%2)*7;g.save();g.translate(x,y);R(g,-13,-9,26,18,INK,4);R(g,-11.5,-7.5,23,15,'#f0b64a',3);for(const d of[-8,-2,4])O(g,d,6,2,'#c98a2e');g.restore()}
   for(let i=0;i<7;i++)S(g,i%2?'#8ac249':'#a5c85a',7,40+i*7,-76,30+i*11,-140);R(g,108,-118,46,44,INK,6);R(g,111,-115,40,38,'#c9cfdb',4);ring(g,131,-96,11,'#6b7391',4);
   for(const x of[0,18]){R(g,x,-100,13,26,'rgba(220,245,220,.8)',3);R(g,x+1,-92,11,17,'#c8e05a',2);S(g,'#e8474f',2,x+8,-92,x+12,-110)}},t)},
 church(c,t){R(c,-196,-84,120,84,'#f2d9a0');R(c,92,-96,104,96,'#a8c8e0');for(const[x,y,w]of[[-196,-84,120],[92,-96,104]]){P(c,'#a2503c',x-6,y,x+14,y-28,x+w-14,y-28,x+w+6,y)}windows(c,-182,-66,4,1,28,0,16,30,'#3d6b5a',1);windows(c,104,-76,3,1,30,0,17,34,'#8f4a2f',1);
  const w='#fbf8ee',y='#e0a526';R(c,-52,-170,104,170,w);for(const x of[-92,52]){R(c,x,-214,40,214,w);R(c,x,-214,6,214,y);R(c,x+34,-214,6,214,y);R(c,x-4,-220,48,10,y);dome(c,x+20,-218,24,'#5d6a86',30);S(c,y,3,x+20,-248,x+20,-266);S(c,y,3,x+13,-260,x+27,-260);dome(c,x+20,-184,9,'#4a4458',14);R(c,x+11,-186,18,20,'#4a4458');windows(c,x+13,-130,1,2,0,52,14,26,'#4a4458',1)}
  c.fillStyle=w;c.beginPath();c.moveTo(-52,-168);c.bezierCurveTo(-30,-176,-34,-232,0,-236);c.bezierCurveTo(34,-232,30,-176,52,-168);c.fill();Q(c,y,6,-52,-170,-30,-178,-28,-206);Q(c,y,6,52,-170,30,-178,28,-206);Q(c,y,6,-28,-206,0,-262,28,-206);S(c,y,3.4,0,-236,0,-264);S(c,y,3.4,-9,-254,9,-254);ring(c,0,-194,13,y,5);O(c,0,-194,10,'#5d8fc4');
  dome(c,0,-60,24,'#6b3f2a',34);R(c,-24,-62,48,62,'#6b3f2a');S(c,y,5,-28,0,-28,-62);S(c,y,5,28,0,28,-62);windows(c,-38,-136,3,1,31,0,14,28,'#4a4458',1)},
 pelourinho(c,t){[['#ff8fab',-196,70,178],['#ffd23f',-126,74,214],['#4cc9f0',-52,68,162],['#8ac926',16,76,232],['#ff924c',92,64,186],['#b388eb',156,44,160]].forEach(([col,x,w,h])=>{R(c,x,-h,w,h,col);R(c,x,-h,w,7,'#fff');P(c,'#c46a4a',x,-h,x+w/2,-h-22,x+w,-h);
   for(let y=-h+22;y<-70;y+=50)for(let wx=x+10;wx<x+w-18;wx+=27){R(c,wx-2,y-2,18,32,'#fff',2);dome(c,wx+7,y-1,9,'#fff',9);R(c,wx,y,14,28,'#3b5a7a');dome(c,wx+7,y+.5,7,'#3b5a7a',7);R(c,wx-5,y+30,24,4,'#4a4458')}
   dome(c,x+w/2,-44,14,dark(col,.4),16);R(c,x+w/2-14,-46,28,46,dark(col,.4))});
  Q(c,'#5a5f7a',2,-196,-236,0,-178,200,-226);for(let i=1;i<20;i++){const k=i/20,x=-196+396*k,y=-236+10*k+106*k*(1-k),s=Math.sin(t/16+i)*2;P(c,['#e8474f','#ffd23f','#2a9d8f','#5b6ee1'][i%4],x-8,y,x+8,y,x+s,y+17)}
  for(const[x,col]of[[-150,'#e8474f'],[118,'#2a9d8f'],[154,'#5b6ee1']]){R(c,x-17,-42,34,42,col,7);S(c,'#ffd23f',2,x-17,-34,x-8,-8,x,-34,x+8,-8,x+17,-34);blob(c,x,-43,17,'#f4ead2',6)}},
 andes(c,t){R(c,-200,-10,400,10,'#8a7563');P(c,'#7b6a78',-210,0,-90,-216,-40,-150,10,-268,96,-130,136,-176,214,0);P(c,'#64566a',10,-268,96,-130,136,-176,214,0,60,0);P(c,'#f6f8ff',-124,-155,-90,-216,-40,-150,-58,-160,-72,-138,-88,-168,-104,-146);P(c,'#f6f8ff',-30,-196,10,-268,56,-198,36,-204,24,-180,6,-210,-12,-186);P(c,'#f6f8ff',113,-150,136,-176,156,-142,142,-148,132,-134,124,-150);
  const x=Math.sin(t/170)*120-20,y=-278+Math.sin(t/60)*8;P(c,'#2a2230',x-48,y-8,x-8,y-3,x,y-8,x+8,y-3,x+48,y-8,x+10,y+5,x,y+10,x-10,y+5);O(c,x+4,y-4,4,'#e8a89a');
  for(let x2=-186;x2<=186;x2+=46){S(c,'#8a5f3e',6,x2,0,x2,-42)}R(c,-192,-46,384,7,'#a5764e',3);R(c,140,-108,52,40,'#2b5d8c',5);text(c,'3 200 m',166,-88,11,'#fff',46);S(c,'#6b4a35',5,166,-68,166,-40)},
 observatory(c,t){const obs=(x,r,col)=>{R(c,x-r,-r*1.05,r*2,r*1.05,'#e8e4ee');R(c,x-r-5,-r*1.05-5,r*2+10,10,'#b9b4c8');dome(c,x,-r*1.05-4,r,col,r);P(c,'#201c3c',x-r*.1,-r*2.04,x+r*.34,-r*1.96,x+r*.34,-r*1.07,x-r*.1,-r*1.07);R(c,x-12,-34,24,34,'#6b5a78',4);for(const d of[-.6,.55])R(c,x+r*d-7,-r*.7,14,18,'#ffd98a',3)};
  P(c,'#8a5a5c',-220,0,-160,-34,150,-30,220,0);obs(-106,70,'#cfd3e6');obs(122,44,'#c3c8dd');S(c,INK,17,-100,-112,-64,-166);S(c,'#d8b04a',12,-100,-112,-64,-166);S(c,INK,20,-70,-157,-64,-166);
  S(c,'#4a4458',4,28,0,46,-42,64,0);S(c,'#4a4458',4,46,-42,46,-4);S(c,INK,13,30,-34,72,-64);S(c,'#e8e4ee',9,30,-34,72,-64);
  const k=wrapAt(t,260)/36;if(k<1){const x=-40+k*190,y=-318+k*70;S(c,'rgba(255,255,255,'+(1-k).toFixed(2)+')',2.6,x-40,y-15,x,y)}},
 valparaiso(c,t){P(c,'#7fa06a',-220,0,-190,-96,-86,-178,30,-232,120,-210,220,-110,220,0);
  const cols=['#ff8fab','#ffd23f','#4cc9f0','#8ac926','#ff924c','#b388eb','#f4f1e8','#e8474f'];let n=0;
  for(const[y,x0,x1]of[[-184,-46,104],[-136,-112,148],[-88,-166,176],[-42,-200,184],[0,-212,190]])for(let x=x0;x<x1;x+=44){if(x>86&&x<142)continue;const col=cols[(n*3+2)%8],h=34+(n*13)%16;n++;R(c,x,y-h,40,h,col,2);P(c,dark(col,.4),x-3,y-h,x+20,y-h-14,x+43,y-h);R(c,x+7,y-h+9,10,12,'#3b5a7a',2);R(c,x+24,y-h+9,10,12,'#3b5a7a',2)}
  for(let i=0;i<24;i++){R(c,88+i*.6,-8-i*9,46,9,i%2?'#d8cbb0':'#efe4c9')}S(c,'#4a4458',3,86,-14,100,-232);S(c,'#4a4458',3,138,-14,152,-232);
  for(let i=0;i<5;i++)O(c,100+i*3,-30-i*42,4,['#e8474f','#2e7fd6','#ffd23f'][i%3]);
  S(c,'#4a4458',2.4,162,-12,196,-168);const k=(Math.sin(t/100)+1)/2,fx=162+34*k,fy=-12-156*k;R(c,fx-15,fy-26,30,26,INK,5);R(c,fx-13,fy-24,26,22,'#e8474f',4);R(c,fx-9,fy-20,18,9,'#cfeaff',2)},
 moai(c,t){R(c,-232,-30,464,30,'#3f97bd',10);R(c,-204,-48,408,48,'#8a7a6c',6);for(let x=-198;x<196;x+=40)S(c,'#6f6154',2,x,-44,x+6,-6);R(c,-210,-54,420,10,'#a39382',3);
  const head=(x,h,w,hat)=>{const y=-52;P(c,INK,x-w*.62,y,x-w*.5,y-h*.42,x-w*.46,y-h,x+w*.46,y-h,x+w*.52,y-h*.42,x+w*.64,y);P(c,'#8f8a86',x-w*.56,y,x-w*.44,y-h*.42,x-w*.4,y-h+3,x+w*.4,y-h+3,x+w*.46,y-h*.42,x+w*.58,y);
   R(c,x-w*.46,y-h*.78,w*.92,h*.09,'#6b6662',2);R(c,x-w*.32,y-h*.69,w*.2,h*.07,'#4f4a48',2);R(c,x+w*.12,y-h*.69,w*.2,h*.07,'#4f4a48',2);P(c,'#a7a29c',x-w*.08,y-h*.7,x+w*.08,y-h*.7,x+w*.17,y-h*.34,x-w*.17,y-h*.34);S(c,'#5c5754',3,x-w*.24,y-h*.22,x+w*.24,y-h*.22);R(c,x-w*.54,y-h*.66,w*.09,h*.3,'#7b7672',3);R(c,x+w*.45,y-h*.66,w*.09,h*.3,'#7b7672',3);
   if(hat){R(c,x-w*.34,y-h-22,w*.68,24,'#a8503c',8)}};
  head(-150,134,56,false);head(-78,172,66,true);head(4,150,60,false);head(84,188,70,true);head(160,120,52,false);
  for(let x=-204;x<=204;x+=51){S(c,'#8a5f3e',4,x,0,x,-24)}Q(c,'#e8e0c8',3,-204,-20,0,-4,204,-20)},
 fishstall(c,t){R(c,-196,-286,392,30,'#3f6b5a',6);for(let x=-190;x<190;x+=38){c.fillStyle='#3f6b5a',c.beginPath(),c.ellipse(x+19,-256,19,12,0,0,Math.PI),c.fill()}text(c,'MERCADO CENTRAL',0,-270,18,'#ffe9a8',330);for(const x of[-186,176])R(c,x,-258,10,258,'#3f6b5a');
  stall(c,'#2e7fd6','FISH  ·  SOUP',g=>{for(let i=0;i<9;i++){const x=-138+(i%5)*34+(i>4?17:0),y=-84-(i>4?14:0);O(g,x,y,18,INK,8);O(g,x,y,16.6,i%3?'#b9d4e6':'#e89a8a',6.8);P(g,'#8fb0c9',x-15,y,x-24,y-7,x-24,y+7);O(g,x+9,y-2,1.6,INK)}
   for(let i=0;i<14;i++)R(g,-160+i*14,-78,10,7,'rgba(230,248,255,.85)',2);blob(g,100,-96,30,'#c1334a',20);R(g,66,-118,68,8,'#8f2436',4);for(let k=0;k<3;k++)Q(g,'rgba(255,255,255,.65)',3,86+k*14,-122,94+k*14+Math.sin(t/18+k)*7,-138,86+k*14,-152)},t)},
 sagrada(c,t){const st='#cfa878',dk='#a9835a';R(c,-132,-104,264,104,st);
  const spire=(x,h,w,top)=>{c.fillStyle=INK;c.beginPath();c.moveTo(x-w-1.4,-60);c.quadraticCurveTo(x-w*.85,-h*.75,x,-h-2);c.quadraticCurveTo(x+w*.85,-h*.75,x+w+1.4,-60);c.fill();c.fillStyle=st;c.beginPath();c.moveTo(x-w,-60);c.quadraticCurveTo(x-w*.82,-h*.74,x,-h);c.quadraticCurveTo(x+w*.82,-h*.74,x+w,-60);c.fill();
   for(let y=-112;y>-h+44;y-=18){const k=(-y-60)/(h-60),ww=w*(1-k*k*.7);O(c,x-ww*.35,y,2.6,'#6b4f3a',5);O(c,x+ww*.35,y,2.6,'#6b4f3a',5)}O(c,x,-h-6,7,top);O(c,x,-h-14,3.6,'#fff')};
  spire(-112,240,19,'#e8474f');spire(-70,296,22,'#ffd23f');spire(-26,262,18,'#8ac249');spire(30,330,24,'#ffd23f');spire(76,284,21,'#e8474f');spire(116,226,18,'#8ac249');
  for(const x of[-74,0,74]){c.fillStyle=dk;c.beginPath();c.moveTo(x-36,0);c.quadraticCurveTo(x-32,-84,x,-112);c.quadraticCurveTo(x+32,-84,x+36,0);c.fill();dome(c,x,-28,19,'#4a3528',42);R(c,x-19,-30,38,30,'#4a3528');ring(c,x,-86,9,'#f4e4c4',3)}
  S(c,'#e8a33d',5,168,0,168,-276,58,-276);S(c,'#e8a33d',5,168,-276,200,-276);S(c,'#e8a33d',3,168,-300,58,-276);S(c,'#e8a33d',3,168,-300,200,-276);S(c,'#e8a33d',3,168,-276,168,-300);for(let y=0;y>-260;y-=26){S(c,'#c98a2e',2,160,y,176,y-26)}S(c,'#4a4458',1.6,84,-276,84,-236);R(c,76,-236,16,12,'#8a8f9c',2)},
 alhambra(c,t){const w='#c8704e',dk='#a5583c';R(c,-196,-106,392,106,w);for(let x=-196;x<196;x+=24)R(c,x,-120,14,16,w);
  for(const[x,wd,h]of[[-184,66,196],[-40,86,236],[118,62,178]]){R(c,x,-h,wd,h,'#d27c58');R(c,x+wd*.62,-h,wd*.38,h,dk);for(let i=0;i<4;i++)R(c,x+i*wd/3.6,-h-16,wd/7,18,'#d27c58');for(let y=-h+24;y<-112;y+=40)for(const d of[.24,.62]){dome(c,x+wd*d,y,6,'#4a2f2a',9);R(c,x+wd*d-6,y-1,12,16,'#4a2f2a')}}
  for(let i=0;i<6;i++){const x=-108+i*44;dome(c,x,-58,17,'#f4e4c4',24);R(c,x-17,-60,34,60,'#f4e4c4');dome(c,x,-56,11,'#6b4434',17);R(c,x-11,-58,22,58,'#6b4434');S(c,'#f4e4c4',3,x-22,-58,x-22,0)}
  for(const x of[-168,156,190]){O(c,x,-58,11,'#2f6b45',60)}
  O(c,0,0,86,'#e8dcc4',13);O(c,0,-2,72,'#5fb8d8',8);R(c,-7,-30,14,28,'#e8dcc4',3);blob(c,0,-32,27,'#e8dcc4',5);for(const d of[-1,1])for(let i=0;i<9;i++){const p=wrapAt(t*.9+i*8,72)/72;O(c,d*p*40,-36-Math.sin(p*Math.PI)*30+p*30,2.4,'rgba(220,245,255,.95)')}S(c,'rgba(220,245,255,.95)',3,0,-34,0,-58+Math.sin(t/9)*3)},
 lifeguard(c,t){for(const[x,col]of[[-150,'#2e7fd6'],[-70,'#ffd23f']]){S(c,'#c9cfdb',5,x,0,x+6,-90);c.save();c.translate(x+7,-92);for(let i=0;i<6;i++){c.fillStyle=i%2?'#fff':col;c.beginPath();c.moveTo(0,-16);c.lineTo(-56+i*18.7,14);c.quadraticCurveTo(-47+i*18.7,8,-37.3+i*18.7,14);c.fill()}c.restore();R(c,x+14,-10,44,7,'#e8474f',3)}
  S(c,'#f4f1e8',9,46,0,70,-126);S(c,'#f4f1e8',9,150,0,126,-126);for(const y of[-34,-70])S(c,'#f4f1e8',5,52+(-y)*.19,y,144-(-y)*.19,y);
  R(c,52,-134,92,12,'#c1334a',3);R(c,62,-184,72,50,'#f4f1e8',4);R(c,72,-174,52,30,'#3b5a7a',3);P(c,'#e8474f',50,-182,98,-214,146,-182);ring(c,72,-108,13,'#fff',7);ring(c,72,-108,13,'#e8474f',2.4);
  S(c,'#6b7391',5,170,0,170,-262);c.fillStyle='#e0202f';c.beginPath();c.moveTo(170,-262);for(let i=1;i<=6;i++)c.lineTo(170-i*12,-262+Math.sin(t/8+i)*3.6);for(let i=6;i>=0;i--)c.lineTo(170-i*12,-222+Math.sin(t/8+i)*3.6);c.fill()},
 /* fallback for a place with no drawing of its own: its emoji on a plinth */
 emoji(c,t,s,e){O(c,0,-8,110,'rgba(255,255,255,.55)',16);R(c,-70,-30,140,30,'#d8cbb0',8);c.textAlign='center';c.textBaseline='bottom';c.font='150px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';c.fillStyle=INK;c.fillText(e||'📍',0,-28)}
};
/* a wide waterfall with cliffs; tropical = 1 adds jungle and a second drop */
function falls(c,t,h,tropical){
 const rock=tropical?'#7a4f3a':'#6f6a70',green=tropical?'#2f8a4a':'#4f8a54';
 const cliff=(top,bottom,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(-222,bottom);c.lineTo(-212,top+8);c.quadraticCurveTo(-190,top-12,-160,top+2);c.quadraticCurveTo(0,top+40,160,top);c.quadraticCurveTo(190,top-14,212,top+10);c.lineTo(222,bottom);c.closePath();c.fill()};
 const sheet=(x,w,top,bottom)=>{const shape=()=>{c.beginPath();c.moveTo(x,top);c.quadraticCurveTo(x+w/2,top+26,x+w,top);c.lineTo(x+w+9,bottom);c.lineTo(x-9,bottom);c.closePath()};
  shape();c.fillStyle=vgrad(c,top,bottom,'#eaf8ff','#8fcbe8');c.fill();c.save();shape();c.clip();
  for(let i=0;i<w/11;i++){const px=x+3+i*11,off=wrapAt(t*3+i*47,70);for(let y=top+off-70;y<bottom;y+=70)R(c,px+((y-top)/(bottom-top))*((i*11/w)-.5)*14,y,3,28,'rgba(255,255,255,.9)')}c.restore();
  Q(c,'#f7fdff',7,x,top,x+w/2,top+26,x+w,top)};
 cliff(-h,0,rock);for(const x of[-196,-174,188,200])R(c,x,-h+34,4,h-60,'rgba(0,0,0,.15)',2);
 if(tropical){sheet(-184,66,-h+6,-92);sheet(-70,122,-h+22,-92);sheet(106,70,-h+4,-92);cliff(-108,-70,rock);R(c,-216,-92,432,30,rock,8);sheet(-146,94,-94,0);sheet(30,122,-92,0)}
 else sheet(-158,314,-h+10,0);
 for(const[x,y,r]of[[-204,-h+2,24],[-176,-h-8,20],[192,-h-4,28],[164,-h+4,18],[-208,-h+44,17],[210,-h+52,19],[-214,-60,22],[214,-50,24]])O(c,x,y,r,green,r*.75);
 if(tropical)for(const[x,y,r]of[[-94,-h+14,22],[78,-h+14,22],[-206,-96,28],[204,-96,28],[-10,-92,20]])O(c,x,y,r,green,r*.7);
 for(let i=0;i<9;i++)O(c,-190+i*48,-8+Math.sin(t/12+i*2)*4,28,'rgba(255,255,255,.72)',15);
 c.save();c.globalAlpha=.45;['#ff5d5d','#ffb347','#ffe66d','#7ddc8a','#6ec6ff','#b388eb'].forEach((col,i)=>{c.strokeStyle=col;c.lineWidth=5;c.beginPath();c.arc(20,-20,160-i*5,Math.PI*1.12,Math.PI*1.88);c.stroke()});c.restore()}

/* ===== what each place looks like: [kind, landmark, distant view, sky] ===== */
const SCENE={
 'CHECK-IN  FLIGHT BA248':['terminal','checkin','london'],
 'DEPARTURES  LONDON  BA248  GATE 12  ON TIME':['terminal','board','london'],
 'GATE 12  BOARDING NOW':['terminal','gate','london'],
 'WELCOME TO LONDON  BORDER CONTROL':['terminal','booth','london'],
 'LONDON UNDERGROUND  MIND THE GAP':['metro','train'],
 'WESTMINSTER  BIG BEN':['city','bigben','london'],
 'LONDON EYE  RIVER THAMES':['river','eye','london'],
 'BUCKINGHAM PALACE  CHANGING OF THE GUARD':['park','buckingham','london'],
 'TOWER BRIDGE  PHOTO SPOT':['river','towerbridge','london'],
 'WELCOME TO SYDNEY':['terminal','arrivals','sydney'],
 'TRAIN  CITY CENTRE  PLATFORM 3':['metro','train'],
 'BEACH CAFÉ  MENU':['beach','beachcafe','sea'],
 'SYDNEY OPERA HOUSE':['river','opera','sydney','sunset'],
 'WILDLIFE PARK  KOALAS':['park','koala','hills'],
 'GREAT BARRIER REEF  BOAT TOUR':['beach','reef','sea'],
 'TAXI  MANHATTAN':['city','taxi','nyc'],
 'HOTEL CENTRAL  RECEPTION':['hotel','reception'],
 'SUBWAY  DOWNTOWN':['metro','train'],
 'CENTRAL PARK  MANHATTAN':['park','centralpark','nyc'],
 'LIBERTY ISLAND  FERRY':['river','liberty','nyc'],
 'TIMES SQUARE  BROADWAY':['city','times','nyc','dusk'],
 'WELCOME TO TORONTO  IMMIGRATION':['terminal','booth','toronto'],
 'CN TOWER  TORONTO':['city','cntower','toronto'],
 'COFFEE SHOP  HOT CHOCOLATE':['cafe','coffee'],
 'NIAGARA FALLS  VIEWPOINT':['park','niagara','green'],
 'RIDEAU CANAL  OTTAWA':['snow','canal','toronto','winter'],
 'BANFF NATIONAL PARK  ROCKIES':['park','banff','mountains'],
 'WELCOME TO MANILA':['terminal','arrivals','manila'],
 'JEEPNEY  MANILA STREETS':['city','jeepney','manila'],
 'FRESH MARKET  MANGOES':['market','mangostall','manila'],
 'PALAWAN  ISLAND HOPPING':['beach','palawan','sea'],
 'CHOCOLATE HILLS  BOHOL':['park','chocolate','green'],
 'SCHOOL VISIT  CEBU':['classroom','classroom'],
 'WELCOME TO DUBLIN  ARRIVALS':['terminal','belt','dublin'],
 'CLIFFS OF MOHER  COUNTY CLARE':['park','moher','sea'],
 'IRISH PUB  STEW AND MUSIC':['pub','pub'],
 'DUBLIN CASTLE  HISTORY TOUR':['city','castle','dublin'],
 'TRINITY COLLEGE  OLD LIBRARY':['library','library'],
 'HA’PENNY BRIDGE  RIVER LIFFEY':['river','hapenny','dublin','cloudy'],
 'WELCOME TO AUCKLAND  BIOSECURITY':['terminal','booth','auckland'],
 'MILFORD SOUND  FIORDLAND':['river','milford','fiord'],
 'SHEEP FARM  WELCOME':['park','farm','green'],
 'SKY TOWER  AUCKLAND':['city','skytower','auckland'],
 'ROTORUA  GEOTHERMAL PARK':['park','geyser','hills'],
 'MARAE  A MĀORI WELCOME':['park','marae','green'],
 'WELCOME TO RIO  ARRIVALS':['terminal','arrivals','rio'],
 'SUGARLOAF MOUNTAIN  CABLE CAR':['beach','sugarloaf','rio','sunset'],
 'STREET MARKET  PASTEL AND CANE JUICE':['market','pastel','latin'],
 'OURO PRETO  MINAS GERAIS':['city','church','latin'],
 'IGUAZU FALLS  PARANÁ':['jungle','iguazu','green'],
 'PELOURINHO  SALVADOR':['city','pelourinho','latin'],
 'WELCOME TO SANTIAGO  ARRIVALS':['terminal','arrivals','andes'],
 'THE ANDES  VIEWPOINT':['mountain','andes','andes'],
 'ATACAMA DESERT  STAR TOUR':['desert','observatory','desert','night'],
 'VALPARAÍSO  COLOURFUL HILLS':['river','valparaiso','sea'],
 'EASTER ISLAND  RAPA NUI':['park','moai','sea'],
 'CENTRAL MARKET  SANTIAGO':['market','fishstall','latin'],
 'WELCOME TO MADRID  TERMINAL 4':['terminal','arrivals','madrid'],
 'PRADO MUSEUM  MADRID':['museum','museum'],
 'SAGRADA FAMÍLIA  BARCELONA':['city','sagrada','madrid'],
 'TAPAS RESTAURANT  SEVILLE':['tapas','tapas'],
 'THE ALHAMBRA  GRANADA':['park','alhambra','madrid','sunset'],
 'BEACH  VALENCIA':['beach','lifeguard','sea'],
 'HARBOUR BRIDGE  SYDNEY':['river','harbourbridge','sydney'],
 'MELBOURNE  CITY TRAM':['city','melbtram','toronto'],
 'ULURU  NORTHERN TERRITORY':['outback','uluru','dunes','sunset'],
 'NATURAL HISTORY MUSEUM  DINOSAURS':['museum','dinosaur'],
 'EMPIRE STATE BUILDING  OBSERVATION DECK':['city','empire','nyc','dusk'],
 'BROOKLYN BRIDGE  WALKWAY':['river','brooklyn','nyc'],
 'OLD QUEBEC  UPPER TOWN':['city','frontenac','latin'],
 'SUGAR SHACK  MAPLE SYRUP':['snow','sugarshack','forest','winter'],
 'STANLEY PARK  VANCOUVER':['river','stanley','mountains'],
 'INTRAMUROS  OLD MANILA':['city','intramuros','manila'],
 'BANAUE  RICE TERRACES':['tropical','terraces','green'],
 'BUTUAN  MINDANAO':['river','butuan','green','sunset'],
 'CROKE PARK  HURLING MATCH':['park','crokepark','dublin'],
 'BLARNEY CASTLE  COUNTY CORK':['park','blarney','green'],
 'KILLARNEY NATIONAL PARK  COUNTY KERRY':['park','killarney','mountains'],
 'WAITOMO  GLOWWORM CAVES':['mountain','waitomo','forest','night'],
 'KIWI SANCTUARY  NIGHT VISIT':['park','kiwi','forest','night'],
 'WELLINGTON  CAPITAL CITY':['city','beehive','auckland','cloudy'],
 'VARGINHA  MINAS GERAIS':['city','saucertower','latin','dusk'],
 'BRASÍLIA  CAPITAL CITY':['plaza','brasilia','toronto'],
 'MANAUS  AMAZON BOAT TRIP':['jungle','amazon','green'],
 'VALLE NEVADO  SKI RESORT':['snow','skislope','andes'],
 'CHILOÉ  WOODEN CHURCHES':['river','palafitos','green','cloudy'],
 'TORRES DEL PAINE  PATAGONIA':['mountain','paine','mountains'],
 'SANTIAGO DE COMPOSTELA  THE WAY':['city','compostela','green'],
 'PARK GÜELL  BARCELONA':['park','guell','latin'],
 'FLAMENCO SHOW  SEVILLE':['tapas','flamenco']
};
LM.beachcafe=(c,t)=>{R(c,-150,-152,230,152,'#f4f1e8',8);for(let x=-138;x<76;x+=30)R(c,x,-152,4,152,'#ded8c8');awning(c,-166,-184,262,40,'#0e7c86');R(c,-122,-236,174,44,'#c98a54',8);text(c,'BEACH CAFÉ',-35,-213,21,'#fff',160);
 R(c,-128,-134,186,62,'#5a3a2a',6);R(c,-138,-78,206,14,'#c98a54',5);for(const[x,col]of[[-104,'#ffb22e'],[-64,'#ff6f61'],[-24,'#8ac249'],[18,'#ffd23f']]){R(c,x,-104,20,26,'rgba(235,250,255,.8)',4);R(c,x+2,-96,16,16,col,3);S(c,'#e8474f',2.4,x+12,-96,x+18,-116)}
 for(let i=0;i<4;i++)O(c,-108+i*48,-122,8,'#ffd98a');
 for(const[x,col]of[[112,'#ff7a45'],[146,'#35d0ba']]){c.save();c.translate(x,0);c.rotate(.08);blob(c,0,-80,13,col,80);S(c,'#fff',4,0,-150,0,-14);c.restore()}
 S(c,'#c9cfdb',5,-182,0,-182,-112);dome(c,-182,-108,44,'#e8474f',28);dome(c,-182,-108,16,'#fff',28);R(c,-208,-52,52,8,'#c98a54',3);S(c,'#8a5f3e',5,-200,-46,-204,0);S(c,'#8a5f3e',5,-164,-46,-160,0)};

/* small people in the background of the landmarks */
function folk(c,x,y,s,skin,top,o){o=o||{};c.save();c.translate(x,y);c.scale((o.dir||1)*s,s);
 person(c,Object.assign({},OUTFIT.casual,{skin:SKIN[skin],hair:HAIR[o.hair||'black'],style:o.style||'short',top},o.look),
  {legs:o.legs||[[-.1,0],[.12,0]],arms:o.arms||[[-.16,.2],[.2,.3]],lean:o.lean||0,hip:o.hip,tilt:o.tilt});c.restore()}
function stroll(c,x,y,s,skin,top,t,o){const p=t/13+x;folk(c,x,y,s,skin,top,Object.assign({
 legs:[Math.PI,0].map(d=>[Math.sin(p+d)*.45,.1+.8*Math.max(0,Math.cos(p+d))]),arms:[0,Math.PI].map(d=>[Math.sin(p+d)*.4,.3])},o))}
function waves(c,t,y,h,col){R(c,-230,y,460,h,col);for(let i=0;i<14;i++)R(c,-222+wrapAt(i*67+t*.3,430),y+5+(i%4)*(h-10)/4,24,2,'rgba(255,255,255,.55)')}
function placard(c,x,y,w,label,bg,fg){R(c,x-w/2-2,y-13,w+4,26,INK,6);R(c,x-w/2,y-11,w,22,bg,4);text(c,label,x,y+1,13,fg,w-8)}

LM.harbourbridge=(c,t)=>{const st='#5f7185';waves(c,t,-26,26,'#3f97bd');
 const lo=k=>-40-720*k*(1-k),hi=k=>-122-600*k*(1-k),X=k=>-180+360*k;
 for(let i=0;i<=18;i++){const k=i/18,x=X(k);S(c,st,3,x,lo(k),x,hi(k));if(i<18)S(c,st,2,x,i%2?hi(k):lo(k),X(k+1/18),i%2?lo(k+1/18):hi(k+1/18));
  if(lo(k)<-116)S(c,'#8fa0b4',2,x,lo(k),x,-104);else if(i>0&&i<18)S(c,st,4,x,-104,x,lo(k))}
 Q(c,'#4a5a70',9,-180,-40,0,-400,180,-40);Q(c,'#4a5a70',7,-180,-122,0,-422,180,-122);
 R(c,-232,-108,464,13,'#4a5a70',3);R(c,-232,-108,464,3,'#c9d4e2');for(let i=0;i<4;i++){const x=-230+wrapAt(t*.9+i*120,440);R(c,x,-117,22,9,['#e8474f','#ffd23f','#f4f7fc','#2a9d8f'][i],3)}
 for(const x of[-214,170]){R(c,x,-160,44,138,'#d8b98a',3);R(c,x-4,-170,52,12,'#c3a274',3);R(c,x+6,-184,32,16,'#d8b98a',2);windows(c,x+10,-146,2,3,18,28,7,15,'#7a6248',1)}
 for(const[k,s]of[[.34,4],[.41,1],[.48,2]])folk(c,X(k),hi(k)-3,.26,s,'#2b5d8c',{look:{bottom:'#2b5d8c',hat:'cap'}});
 c.save();c.translate(wrapAt(t*.35,520)-260,-12);P(c,'#f4f4f4',-40,-8,40,-8,30,8,-32,8);R(c,-24,-22,44,14,'#2f7d4f',3);for(let i=0;i<4;i++)R(c,-19+i*10,-19,6,6,'#dff4fb');c.restore()};

LM.melbtram=(c,t)=>{const house=(x,w,h,col,roof)=>{R(c,x,-h,w,h,col);R(c,x-4,-h-10,w+8,12,roof,2);for(let k=0;k<3;k++)O(c,x+w/2-24+k*24,-h-14,7,roof);windows(c,x+12,-h+20,Math.floor((w-16)/28),3,28,48,16,30,'#4a5578',1)};
 house(-206,112,236,'#d9a066','#8a5a38');house(-88,104,196,'#efe4c9','#a9854e');house(22,86,252,'#c98a7a','#8a4a3a');house(114,92,214,'#a8b8c8','#5d6a86');
 S(c,'#3b4057',2,-230,-178,230,-178);for(const x of[-214,214]){S(c,'#4a5070',6,x,0,x,-186)}
 const k=wrapAt(t+240,900),dx=k<90?(1-k/90)**2*420:k>780?-(((k-780)/120)**2)*480:0;
 R(c,-236,-10,472,4,'#6b7391');R(c,-236,-4,472,4,'#6b7391');
 c.save();c.beginPath();c.rect(-232,-200,464,200);c.clip();c.translate(dx,0);
 S(c,INK,3,-30,-132,-8,-178,14,-132);R(c,-166,-136,322,122,INK,22);R(c,-163,-133,316,116,'#2f7d4f',20);R(c,-163,-133,316,24,'#f2e6c0',14);R(c,-163,-52,316,12,'#f2e6c0');
 text(c,'96  CITY CENTRE',-4,-120,13,'#1f4a30',150);
 [2,5,1,4,3].forEach((s,i)=>{const x=-148+i*60;R(c,x,-104,48,46,'#cfeaff',6);O(c,x+24,-82,9,SKIN[s]);dome(c,x+24,-84,10,HAIR[i%2?'black':'brown'],9);R(c,x+12,-72,24,14,['#e8474f','#ffd23f','#5b6ee1','#f4f1e8','#b388eb'][i],5)});
 for(const x of[-112,-74,74,112]){O(c,x,-14,14,INK);O(c,x,-14,6,'#c9cfdb')}c.restore();
 S(c,'#4a5070',5,188,0,188,-96);placard(c,168,-104,104,'FREE TRAM ZONE','#ffd23f',INK)};

LM.uluru=(c,t)=>{const shape=()=>{c.beginPath();c.moveTo(-222,-12);c.bezierCurveTo(-214,-70,-196,-132,-138,-150);c.quadraticCurveTo(-112,-172,-76,-158);c.quadraticCurveTo(-30,-178,8,-166);c.quadraticCurveTo(60,-180,104,-164);c.quadraticCurveTo(150,-168,172,-138);c.bezierCurveTo(206,-108,212,-60,224,-12);c.closePath()};
 shape();c.fillStyle=vgrad(c,-174,-12,'#e0723c','#a83f28');c.fill();c.save();shape();c.clip();
 for(const[x,y,dx,len]of[[-168,-130,-10,86],[-122,-156,4,120],[-84,-150,-6,70],[-40,-166,8,132],[6,-160,-4,84],[52,-170,10,140],[98,-156,-8,96],[140,-156,6,110],[176,-126,10,74]])Q(c,'rgba(90,20,20,.38)',6,x,y,x+dx*2,y+len*.5,x+dx,y+len);
 O(c,190,-60,70,'rgba(70,15,30,.25)',110);Q(c,'rgba(255,200,150,.45)',7,-190,-110,-60,-170,120,-160);
 for(const[x,y,r]of[[-70,-60,13],[30,-90,8],[116,-54,11]])O(c,x,y,r,'rgba(80,20,20,.4)',r*.6);c.restore();
 R(c,-232,-14,464,14,'#b85a30',4);for(let i=0;i<17;i++){const x=-216+i*27;for(const a of[-8,-3,2,7])S(c,i%2?'#d9b45a':'#a9a352',2,x,-4,x+a,-18-(i*7+a*a)%11)}
 for(const[x,s,col]of[[-58,4,'#f4f1e8'],[-32,1,'#2a9d8f'],[-6,2,'#ffd23f']])stroll(c,x,-6,.5,s,col,t,{look:{hat:'sun'}});
 const ex=Math.sin(t/120)*90+20,ey=-236+Math.sin(t/50)*8;Q(c,'#3a2430',5,ex-30,ey-6,ex-12,ey-6,ex,ey+4);Q(c,'#3a2430',5,ex,ey+4,ex+12,ey-6,ex+30,ey-6);O(c,ex,ey+4,5,'#3a2430',3)};

LM.dinosaur=(c,t)=>{const bone='#efe6cf',dk='#b9ab8c',bar=(w,...p)=>{S(c,INK,w+3,...p);S(c,bone,w,...p)};
 R(c,-118,-316,236,34,'#2a1a22',8);text(c,'DINOSAUR HALL',0,-298,20,'#f5d58a',216);
 S(c,dk,11,-22,-132,-52,-80,-34,-36,-58,-32);
 for(let i=0;i<13;i++){const k=i/12,x=-26-166*k,y=-140+96*k*k;blob(c,x,y,9-6*k,bone,8-5*k);if(i<10)S(c,bone,2.4,x,y+6,x-4,y+17-8*k)}
 for(let i=0;i<6;i++){const x=-6+i*14,y=-146-i*3;Q(c,INK,7,x,y,x+18,y+28,x+2,y+56-i*3);Q(c,bone,4,x,y,x+18,y+28,x+2,y+56-i*3)}
 for(const[x,y]of[[-24,-141],[-12,-144],[1,-147],[15,-150],[29,-153],[43,-157],[57,-161],[70,-168],[80,-179],[87,-191],[93,-203],[100,-214],[109,-223]])blob(c,x,y,8,bone,9);
 bar(10,-18,-134,18,-84,-8,-42,22,-34);bar(5,62,-142,84,-116,104,-122);bar(3,104,-122,113,-116);bar(3,104,-122,112,-128);
 P(c,INK,102,-244,130,-262,166,-254,192,-236,190,-220,142,-214,112,-204,100,-220);P(c,bone,105,-242,131,-259,165,-251,189,-234,187,-223,141,-217,112,-208,103,-221);
 P(c,INK,112,-206,184,-206,176,-190,128,-188);P(c,bone,116,-203,181,-203,174,-193,129,-191);
 for(let x=134;x<184;x+=9){P(c,bone,x,-217,x+4,-208,x+8,-218);P(c,bone,x-3,-203,x+1,-211,x+5,-203)}
 O(c,126,-238,9,INK,8);O(c,158,-240,6,'#5a4a3a',5);O(c,180,-236,2.6,INK);
 R(c,-206,-32,412,32,'#6b4a5a',6);R(c,-206,-32,412,7,'#8f6a7a',3);
 folk(c,-150,-2,.6,4,'#2a9d8f',{arms:[[-.1,.2],[2,.4]],tilt:-.2});folk(c,-122,-2,.46,1,'#ffd23f',{style:'bob',hair:'brown',tilt:-.25});folk(c,166,-2,.6,2,'#e76f51',{dir:-1,style:'long',tilt:-.2});
 for(const x of[-192,-76,40,194]){S(c,'#c9a227',5,x,0,x,-44);O(c,x,-47,5,'#e8c04a')}for(const x of[-192,-76,40])Q(c,'#a3243b',5,x,-42,x+(x==40?77:58),-20,x+(x==40?154:116),-42)};

LM.empire=(c,t)=>{const st='#cfc3ad',dk='#a89c88',block=(x,w,y,h,n)=>{R(c,x,y,w,h,st);R(c,x+w*.72,y,w*.28,h,dk);for(let i=0;i<n;i++){const wx=x+6+i*(w-12)/n;R(c,wx,y+8,(w-12)/n-5,h-14,'#56678a');for(let wy=y+16;wy<y+h-10;wy+=13)R(c,wx,wy,(w-12)/n-5,2.4,(wy*7+i*13)%5?st:'#ffe9a8')}};
 for(const[x,w,h,col]of[[-206,66,132,'#7f93b8'],[-134,56,96,'#6b7fa6'],[84,60,118,'#8a9cc0'],[150,58,160,'#6f83ab']]){R(c,x,-h,w,h,col,3);windows(c,x+8,-h+12,3,Math.floor((h-22)/18),(w-16)/3,18,8,10,'#ffe9a8')}
 block(-70,140,-96,96,6);block(-50,100,-200,104,5);block(-34,68,-252,52,3);R(c,-44,-258,88,8,dk,2);R(c,-44,-270,88,3,'#4a4458');for(let x=-42;x<=42;x+=12)S(c,'#4a4458',1.6,x,-268,x,-258);
 for(const[x,s,col]of[[-30,5,'#e8474f'],[-10,1,'#2e7fd6'],[24,3,'#ffd23f']])folk(c,x,-258,.24,s,col);
 block(-20,40,-290,32,2);R(c,-12,-304,24,16,st,3);P(c,dk,-8,-304,-3,-326,3,-326,8,-304);S(c,'#8f8ca0',3,0,-324,0,-352);O(c,0,-353,3,t%60<30?'#ff5050':'#8f8ca0');
 R(c,-24,-40,48,40,'#4a3a48',4);R(c,-20,-36,18,36,'#ffd98a');R(c,2,-36,18,36,'#ffd98a');R(c,-30,-46,60,8,'#c9a227',3);
 placard(c,142,-180,84,'86th FLOOR','#24305c','#ffd23f');car(c,wrapAt(t*.6,540)-270,'#ffc61a','TAXI',.5)};

LM.brooklyn=(c,t)=>{const st='#c3a483',dk='#9b7d5f';waves(c,t,-30,30,'#4d8fb5');
 const tower=x=>{R(c,x-36,-286,72,268,st,3);R(c,x+14,-286,22,268,dk);R(c,x-42,-296,84,14,dk,3);R(c,x-40,-112,80,10,dk,2);
  for(const d of[-17,17]){c.fillStyle='#8fb4d4';c.beginPath();c.moveTo(x+d-11,-122);c.lineTo(x+d-11,-222);c.quadraticCurveTo(x+d-9,-248,x+d,-258);c.quadraticCurveTo(x+d+9,-248,x+d+11,-222);c.lineTo(x+d+11,-122);c.fill()}R(c,x-46,-28,92,14,dk,3)};
 tower(-104);tower(104);
 const cable='#4a4458';for(const d of[-1,1]){Q(c,cable,4,d*232,-112,d*168,-140,d*104,-290);for(let i=1;i<9;i++)S(c,'rgba(74,68,88,.55)',1.2,d*104,-286,d*(104+i*15),-104);for(let i=1;i<6;i++)S(c,'rgba(74,68,88,.55)',1.2,d*104,-286,d*(104-i*17),-104)}
 Q(c,cable,4,-104,-290,0,-10,104,-290);for(let i=1;i<12;i++){const k=i/12,x=-104+208*k;S(c,'rgba(74,68,88,.8)',1.4,x,-290+560*k*(1-k),x,-104)}
 R(c,-232,-106,464,14,'#6b4a3a',3);R(c,-232,-106,464,3,'#c99d77');for(let x=-226;x<230;x+=20)S(c,'#4a4458',1.6,x,-106,x,-118);S(c,'#4a4458',2.4,-232,-118,232,-118);
 stroll(c,-176+wrapAt(t*.2,120),-106,.42,4,'#e8474f',t);stroll(c,-10+wrapAt(t*.16,90),-106,.42,1,'#2a9d8f',t,{style:'long',hair:'brown'});stroll(c,150+wrapAt(t*.12,60),-106,.4,5,'#ffd23f',t,{style:'afro'});
 const bx=wrapAt(-t*.7+400,500)-240;ring(c,bx-12,-112,7,INK,2);ring(c,bx+12,-112,7,INK,2);S(c,'#e8474f',2.4,bx-12,-112,bx-2,-122,bx+12,-112,bx-2,-112,bx-2,-122);folk(c,bx+2,-112,.4,2,'#5b6ee1',{dir:-1,lean:.4,legs:[[.9,1.4],[1.3,1.3]],arms:[[1,.3],[1.2,.3]],hip:-26,look:{hat:'hard'}})};

LM.frontenac=(c,t)=>{const brick='#b5654a',dk='#8f4a36',roof='#4f8a78',rd='#3c6f60';
 const tower=(x,w,h,cone)=>{R(c,x,-h,w,h-60,brick);R(c,x+w*.66,-h,w*.34,h-60,dk);windows(c,x+8,-h+16,Math.floor((w-8)/18),Math.floor((h-100)/30),18,30,9,18,'#fdf3d6',1);R(c,x-4,-h-6,w+8,8,'#e8dcc4');P(c,roof,x-5,-h-6,x+w/2,-h-cone,x+w+5,-h-6);P(c,rd,x+w/2,-h-cone,x+w+5,-h-6,x+w*.62,-h-6);S(c,'#c9a227',2.4,x+w/2,-h-cone,x+w/2,-h-cone-14)};
 const wing=(x,w,h)=>{R(c,x,-h,w,h-60,brick);windows(c,x+10,-h+14,Math.floor((w-10)/20),Math.floor((h-84)/28),20,28,10,18,'#fdf3d6');P(c,roof,x-4,-h,x+12,-h-30,x+w-12,-h-30,x+w+4,-h);for(let dx=18;dx<w-20;dx+=28){R(c,x+dx,-h-24,13,14,'#e8dcc4');P(c,rd,x+dx-2,-h-24,x+dx+6.5,-h-34,x+dx+15,-h-24)}};
 wing(-150,110,170);wing(40,116,160);tower(-184,44,190,54);tower(148,42,180,48);tower(-42,84,240,70);tower(-78,30,200,46);tower(48,28,204,44);
 R(c,-226,-66,452,66,'#a9a295');for(let y=-54;y<0;y+=16)for(let x=-222+((y/16)%2?12:0);x<214;x+=30)R(c,x,y,16,2,'#8a8378');for(let x=-226;x<226;x+=34)R(c,x,-78,18,13,'#a9a295');
 dome(c,0,-28,24,'#4a4458',30);R(c,-24,-30,48,30,'#4a4458');
 S(c,INK,11,110,-76,142,-84);S(c,'#4a4f66',7,110,-76,142,-84);ring(c,112,-70,8,INK,3.4);
 stroll(c,-160+wrapAt(t*.2,100),-2,.5,4,'#2e7fd6',t,{style:'bun'});stroll(c,108+wrapAt(t*.15,90),-2,.5,0,'#c1334a',t,{hair:'ginger',style:'curly'})};

LM.sugarshack=(c,t)=>{R(c,-232,-12,464,12,'#eef6fd',6);
 const maple=(x,h)=>{S(c,'#6b4a35',16,x,0,x,-h*.7);for(const[a,b]of[[-34,-h],[30,-h-6],[-14,-h-28],[16,-h*.86],[-40,-h*.72]])S(c,'#6b4a35',6,x,-h*.62,x+a,b);
  S(c,'#8b93ab',3,x+6,-58,x+18,-55);P(c,INK,x+10,-56,x+34,-56,x+31,-30,x+13,-30);P(c,'#c9cfdb',x+12,-54,x+32,-54,x+29,-32,x+15,-32);R(c,x+10,-58,24,5,'#8b93ab',2);
  const d=wrapAt(t+x,50)/50;O(c,x+18,-55+d*3,2.2,'#e8a33d',3)};
 maple(-176,190);maple(150,214);
 R(c,-108,-146,216,140,'#9a6a42',4);for(let y=-132;y<-8;y+=18)R(c,-108,y,216,3,'#7a5030');
 P(c,'#a8392f',-126,-142,0,-226,126,-142);P(c,'#f4f9ff',-126,-142,0,-226,126,-142,108,-142,0,-208,-108,-142);
 R(c,50,-236,28,52,'#8a6a5a',3);R(c,46,-240,36,9,'#f4f9ff',3);for(let k=0;k<4;k++){const p=wrapAt(t/3+k*24,96);O(c,64+p*.3+Math.sin(p/14)*6,-248-p*.8,8+p*.14,'rgba(255,255,255,'+(.75-p/150).toFixed(2)+')')}
 R(c,-28,-84,56,78,'#5a3a26',4);for(const x of[-86,52]){R(c,x-3,-101,40,40,'#5a3a26',4);R(c,x,-98,34,34,'#ffd98a',2);S(c,'#5a3a26',3,x+17,-98,x+17,-64);S(c,'#5a3a26',3,x,-81,x+34,-81)}
 placard(c,0,-124,150,'MAPLE SYRUP','#fff3d6','#8a2f22');
 R(c,52,-40,78,8,'#c99560',3);S(c,'#7a5030',5,60,-32,60,-6);S(c,'#7a5030',5,122,-32,122,-6);for(let k=0;k<4;k++)O(c,76,-44-k*6,17,k%2?'#e8a33d':'#f0b64a',5);O(c,76,-66,7,'#a5541f',3);
 R(c,102,-66,17,27,INK,6);R(c,104,-64,13,23,'#a5541f',5);R(c,106,-72,9,9,'#e8474f',2);
 folk(c,-138,-6,.66,4,'#f2a024',{look:{hat:'beanie',scarf:'#2e7fd6',short:0},arms:[[-.2,.2],[1.2,.8]]})};

LM.stanley=(c,t)=>{waves(c,t,-34,34,'#3f88a8');
 const pine=(x,h,col)=>{R(c,x-5,-60,10,26,'#6b4a35');for(let k=0;k<4;k++){const y=-44-k*h*.19,w=34-k*6;P(c,col,x-w,y,x,y-h*.34,x+w,y)}};
 pine(-206,150,'#2f6650');pine(178,170,'#2f6650');pine(214,120,'#3c7a5e');
 const totem=(x,h,cols)=>{R(c,x-17,-h-34,34,h,INK,4);let y=-34,i=0;while(y>-h-10){const col=cols[i%cols.length],s=Math.min(44,y+h+34);R(c,x-15,y-s,30,s,col);
   R(c,x-15,y-s,30,4,'#3a2a22');O(c,x-6,y-s*.64,5,'#f4ead2',4);O(c,x+6,y-s*.64,5,'#f4ead2',4);O(c,x-6,y-s*.64,2.2,INK);O(c,x+6,y-s*.64,2.2,INK);
   if(i%2)P(c,'#e8b04a',x-5,y-s*.54,x+5,y-s*.54,x,y-s*.24);else{R(c,x-9,y-s*.36,18,8,'#f4ead2',3);S(c,INK,1.4,x-9,y-s*.36+4,x+9,y-s*.36+4)}y-=s;i++}
  P(c,cols[0],x-42,y-6,x-8,y+14,x-8,y-4);P(c,cols[0],x+42,y-6,x+8,y+14,x+8,y-4);blob(c,x,y-2,11,cols[1],12);O(c,x-4,y-4,2,INK);O(c,x+4,y-4,2,INK);P(c,'#e8b04a',x-4,y,x+4,y,x,y+9)};
 totem(-118,208,['#a8322b','#2f6650','#8a5a38']);totem(-42,246,['#2b5d8c','#a8322b','#c99560']);totem(36,184,['#8a5a38','#3a3a4a','#a8322b']);
 R(c,-232,-40,464,10,'#c9c0ae',3);R(c,-232,-30,464,12,'#8a8378');for(let x=-220;x<230;x+=34)R(c,x,-30,2,12,'#6f685f');
 const bx=wrapAt(t*.6,520)-260;ring(c,bx-15,-49,9,INK,2.6);ring(c,bx+15,-49,9,INK,2.6);S(c,'#ffd23f',3,bx-15,-49,bx-2,-62,bx+15,-49,bx-2,-49,bx-2,-62);
 folk(c,bx-1,-51,.5,2,'#e8474f',{lean:.4,legs:[[.8+Math.sin(t/7)*.3,1.3],[1.2-Math.sin(t/7)*.3,1.2]],arms:[[1,.3],[1.15,.3]],hip:-26,look:{hat:'hard'}});
 c.save();c.translate(130+Math.sin(t/90)*20,-14);P(c,'#f4f4f4',-22,-4,22,-4,14,5,-14,5);S(c,'#8b93ab',2,0,-4,0,-34);P(c,'#e8474f',1,-34,18,-8,1,-8);c.restore()};

LM.intramuros=(c,t)=>{const st='#b3a48c',dk='#8f8068';
 R(c,-216,-150,432,150,st);for(let y=-132;y<0;y+=21)for(let x=-212+((y/21)%2?16:0);x<200;x+=38)R(c,x,y,22,2,dk);for(let x=-216;x<216;x+=36)R(c,x,-166,22,18,st);
 R(c,-232,-188,66,188,'#a89a82',6);dome(c,-199,-188,36,'#a5503c',30);windows(c,-216,-164,2,1,24,0,12,24,'#4a4458',1);
 dome(c,-12,-72,60,'#d8cbb0',76);R(c,-72,-74,120,74,'#d8cbb0');dome(c,-12,-70,46,'#3b3247',60);R(c,-58,-72,92,72,'#3b3247');
 R(c,-66,-196,108,34,'#e8dcc4',4);text(c,'INTRAMUROS',-12,-179,15,'#5a3a24',98);
 for(let i=0;i<9;i++){const x=-150+i*38,sw=Math.sin(t/14+i)*2;P(c,['#e8474f','#ffd23f','#2e7fd6'][i%3],x,-148,x+20,-148,x+10+sw,-128)}S(c,'#4a4458',1.6,-154,-148,206,-148);
 for(const[x,y]of[[-150,-34],[96,-92],[176,-48]])for(let k=0;k<6;k++)O(c,x+Math.sin(k*2.4)*16,y+Math.cos(k*1.7)*14,8,'#5f9a54',6);
 c.save();c.translate(68+Math.sin(t/110)*26,0);const hop=Math.abs(Math.sin(t/13))*3,br='#8a5434';
 for(const[x,d]of[[-84,1],[-72,-1],[-40,-1],[-28,1]])S(c,br,6,x,-34,x+Math.sin(t/13)*5*d,-4);
 blob(c,-56,-44-hop,34,br,18);S(c,INK,18,-82,-52-hop,-98,-80-hop);S(c,br,14,-82,-52-hop,-98,-80-hop);blob(c,-106,-83-hop,15,br,10);O(c,-108,-87-hop,2,INK);P(c,br,-98,-92-hop,-96,-104-hop,-91,-91-hop);S(c,'#3a2418',5,-92,-86-hop,-78,-60-hop);S(c,'#3a2418',5,-24,-50-hop,-14,-30);
 S(c,'#6b4a35',4,-30,-40,18,-38);folk(c,6,-40,.62,3,'#f4f1e8',{dir:-1,hip:-12,legs:[[1.4,1.5],[1.6,1.6]],arms:[[1,.5],[1.2,.4]],look:{hat:'straw'}});
 folk(c,50,-42,.6,1,'#2a9d8f',{dir:-1,hip:-10,legs:[[1.4,1.5],[1.6,1.5]],style:'long',hair:'brown'});
 R(c,18,-58,70,32,'#2e6f95',8);S(c,'#4a4458',3,28,-58,28,-104);S(c,'#4a4458',3,82,-58,82,-104);R(c,18,-112,74,11,'#a8322b',5);
 ring(c,54,-24,24,INK,7);ring(c,54,-24,24,'#e8b04a',3.4);for(let i=0;i<8;i++){const a=i*TAU/8+t/30;S(c,'#e8b04a',2.4,54,-24,54+Math.cos(a)*22,-24+Math.sin(a)*22)}c.restore()};

LM.terraces=(c,t)=>{const step=(y,x0,x1,lift,i)=>{c.beginPath();c.moveTo(x0,y);c.bezierCurveTo(x0+(x1-x0)*.25,y-lift,x0+(x1-x0)*.7,y+lift*.6,x1,y-lift*.4);c.lineTo(x1,0);c.lineTo(x0,0);c.closePath();c.fillStyle=['#8fc756','#7ab84a','#a3d060','#6ba944','#94c95c'][i%5];c.fill();
   c.strokeStyle='#8a7a5a';c.lineWidth=7;c.beginPath();c.moveTo(x0,y);c.bezierCurveTo(x0+(x1-x0)*.25,y-lift,x0+(x1-x0)*.7,y+lift*.6,x1,y-lift*.4);c.stroke();c.strokeStyle='#bfe8d8';c.lineWidth=2.4;c.beginPath();c.moveTo(x0,y+6);c.bezierCurveTo(x0+(x1-x0)*.25,y-lift+6,x0+(x1-x0)*.7,y+lift*.6+6,x1,y-lift*.4+6);c.stroke()};
 step(-190,-170,110,24,0);step(-158,-196,160,-18,1);step(-126,-214,188,22,2);step(-94,-224,208,-20,3);step(-62,-230,224,18,4);step(-30,-232,232,-12,1);
 const hut=(x,y,s)=>{c.save();c.translate(x,y);c.scale(s,s);for(const d of[-18,18])R(c,d-3,-24,6,24,'#6b4a35');R(c,-26,-48,52,26,'#9a6a42',2);R(c,-7,-44,14,22,'#4a3326');P(c,'#b5893c',-44,-44,0,-102,44,-44);for(const d of[-24,-8,8,24])S(c,'#8a6428',2,0,-100,d,-46);c.restore()};
 hut(150,-150,.82);hut(-176,-128,1);
 for(const[x,y,s,col]of[[-70,-80,3,'#e8474f'],[34,-52,2,'#2e7fd6'],[112,-86,4,'#f2a024']]){const b=Math.sin(t/20+x)*.18;folk(c,x,y,.5,s,col,{lean:.8+b,hip:-30,arms:[[.5,.2],[.8+b,.2]],legs:[[-.15,.15],[.25,.2]],look:{hat:'straw'}});for(let k=0;k<5;k++)S(c,'#3f8f43',2,x+14+k*6,y,x+12+k*7,y-9)}};

LM.butuan=(c,t)=>{glow(c,0,-190,210,'255,196,120',.55);O(c,0,-178,44,'#ffe3a0');waves(c,t,-54,54,'#4f97ad');for(let i=0;i<9;i++)R(c,-30+(i%3)*16-i*2,-50+i*5,26-(i%3)*6,2.4,'rgba(255,224,150,.75)');
 for(const[x,h,s]of[[-206,150,.95],[-172,104,.72],[206,166,1]]){Q(c,'#8a6444',9,x,-6,x+(x<0?-10:10),-h*.6,x+(x<0?8:-8),-h);palmTop(c,x+(x<0?8:-8),-h,'#3f8f52',s)}
 /* a balangay: a long plank boat with a woven sail */
 c.save();c.translate(Math.sin(t/110)*14,-30+Math.sin(t/23)*1.8);
 S(c,'#6b4a35',6,0,-6,0,-190);S(c,'#6b4a35',4,-66,-176,66,-182);
 P(c,INK,-68,-175,68,-181,56+Math.sin(t/19)*3,-78,-58+Math.sin(t/19)*3,-74);P(c,'#eed9a8',-64,-173,64,-179,53+Math.sin(t/19)*3,-81,-55+Math.sin(t/19)*3,-77);
 for(let i=1;i<6;i++)S(c,'#d2b472',1.6,-64+i*1.8,-173+i*16,64-i*1.8,-179+i*16.4);for(let i=-2;i<=2;i++)S(c,'#d2b472',1.6,i*24,-176,i*21,-80);
 O(c,0,-128,15,'#d1553f');for(let i=0;i<8;i++){const a=i*TAU/8;S(c,'#d1553f',3,Math.cos(a)*19,-128+Math.sin(a)*19,Math.cos(a)*26,-128+Math.sin(a)*26)}
 folk(c,-62,-6,.5,3,'#e8785a',{hip:-8,legs:[[1.4,1.6],[1.6,1.6]],arms:[[.9,.4],[1.2,.4]],look:{hat:'straw'}});folk(c,52,-6,.5,2,'#2a9d8f',{dir:-1,hip:-8,legs:[[1.4,1.6],[1.6,1.6]],arms:[[.9,.4],[1.2,.4]],style:'bob'});
 c.fillStyle='#8a5a34';c.strokeStyle=INK;c.lineWidth=2.6;c.beginPath();c.moveTo(-146,-34);c.quadraticCurveTo(-106,16,0,16);c.quadraticCurveTo(106,16,148,-38);c.quadraticCurveTo(84,-8,0,-8);c.quadraticCurveTo(-82,-8,-146,-34);c.fill();c.stroke();
 Q(c,'#c99560',3,-118,-6,0,12,118,-8);for(let x=-90;x<=90;x+=30)O(c,x,2,2.4,'#e8c98a');S(c,'#6b4a35',5,-96,-14,-118+Math.sin(t/21)*6,20);S(c,'#6b4a35',5,94,-14,114+Math.sin(t/21)*6,20);c.restore();
 R(c,-232,-12,464,12,'#b98a58',4);for(let x=-220;x<230;x+=34)R(c,x,-12,2,12,'#8a5f3e');
 for(let i=0;i<22;i++){const x=-222+i*21;if(x>-110&&x<120&&i%3)continue;const sw=Math.sin(t/28+i)*1.6;S(c,'#3f7a45',2,x,-10,x+sw,-24);for(let k=0;k<5;k++){const a=k*TAU/5;O(c,x+sw+Math.cos(a)*4,-26+Math.sin(a)*4,3.4,['#ff8fab','#ffd23f','#fff','#ff7a59'][i%4])}O(c,x+sw,-26,2.2,'#f2a024')}
 S(c,'#8a5f3e',5,150,-82,150,-12);placard(c,150,-84,96,'BALANGAY','#fff3d6','#8a4a22');
 folk(c,-146,-12,.62,2,'#d1495b',{style:'pony',arms:[[-.2,.2],[2.7,.3+Math.sin(t/8)*.25]]});
 for(let i=0;i<6;i++){const x=-150+i*58+Math.sin(t/37+i)*10,y=-230+(i*47)%90+Math.sin(t/21+i*2)*8;O(c,x,y,2.6,'rgba(255,240,180,.9)')}};

LM.crokepark=(c,t)=>{R(c,-224,-196,448,156,'#4d5773',8);
 for(let j=0;j<5;j++){const y=-184+j*28;R(c,-216,y+16,432,8,'#aab2c9');for(let i=0;i<34;i++){const x=-208+i*12.6+(j%2)*6,n=(i*7+j*13)%11,up=t&&(n+Math.floor(t/22))%9==0?3:0;O(c,x,y+6-up,4.6,SKIN[(i*5+j*3)%6]);R(c,x-5,y+10-up,10,8,['#2f9e57','#e8474f','#ffd23f','#2e7fd6','#f4f1e8'][n%5],3)}}
 P(c,'#c9cfdb',-236,-196,236,-196,212,-222,-212,-222);placard(c,0,-240,146,'CROKE PARK','#14452f','#ffe9a8');
 for(const x of[-222,222]){S(c,'#8b93ab',5,x,-200,x,-290);R(c,x-22,-308,44,20,INK,4);for(let i=0;i<4;i++)O(c,x-14+i*9.4,-298,3.6,'#fff7d0')}
 R(c,-232,-44,464,44,'#4f9a4a',4);for(let x=-232;x<232;x+=58)R(c,x,-44,29,44,'#5fab55');S(c,'#f4f7fc',3,-232,-12,232,-12);
 for(const x of[82,158])S(c,'#f4f7fc',6,x,-10,x,-176);S(c,'#f4f7fc',5,82,-88,158,-88);for(let x=90;x<158;x+=11)S(c,'rgba(244,247,252,.6)',1.2,x,-88,x+6,-14);for(let y=-72;y<-14;y+=14)S(c,'rgba(244,247,252,.6)',1.2,82,y,158,y);
 const hurl=(x,y,a)=>{S(c,INK,5.6,x,y,x+Math.cos(a)*24,y+Math.sin(a)*24);S(c,'#e0b070',3.4,x,y,x+Math.cos(a)*24,y+Math.sin(a)*24);O(c,x+Math.cos(a)*25,y+Math.sin(a)*25,6,'#e0b070',4)};
 const k=(Math.sin(t/22)+1)/2;
 folk(c,-120,-4,.8,1,'#2f9e57',{lean:.2,legs:[[-.6,.5],[.6,.4]],arms:[[-.4,.4],[1.5+k*.7,.4]],look:{short:1,shorts:1,hat:'hard'}});hurl(-100,-52,-.2-k*.9);
 folk(c,4,-4,.8,4,'#e8a33d',{dir:-1,legs:[[-.4,.3],[.5,.5]],arms:[[-.5,.3],[1.4,.5]],look:{short:1,shorts:1,hat:'hard'}});hurl(-18,-48,Math.PI+.7);
 const bx=-82+((t%88)<44?(t%44)*1.6:70-(t%44)*1.6),by=-74-Math.sin((t%44)/44*Math.PI)*44;blob(c,bx,by,5,'#fff')};

LM.blarney=(c,t)=>{const st='#a8a39b',dk='#8a857e';R(c,-232,-16,464,16,'#6fb04f',6);
 R(c,-92,-262,150,262,st);R(c,24,-262,34,262,dk);for(let x=-92;x<52;x+=24)R(c,x,-282,15,22,st);R(c,-100,-266,166,10,dk);
 for(let y=-244;y<0;y+=18)for(let x=-86+((y/18)%2?13:0);x<40;x+=34)R(c,x,y,16,2,dk);
 for(const[x,y]of[[-62,-218],[-10,-218],[-36,-164],[-66,-110],[-4,-110]]){dome(c,x+7,y,7,'#4a4458',10);R(c,x,y-1,14,28,'#4a4458')}dome(c,-18,-40,24,'#5a3a2a',30);R(c,-42,-42,48,42,'#5a3a2a');
 R(c,58,-200,66,200,'#b3aea6');for(let x=58;x<118;x+=23)R(c,x,-216,14,18,'#b3aea6');windows(c,72,-176,2,3,24,48,9,22,'#4a4458',1);
 for(const[x,y]of[[-88,-60],[-84,-92],[-90,-30],[110,-40],[118,-74],[-74,-48],[104,-26]])for(let k=0;k<7;k++)O(c,x+Math.sin(k*2.1)*14,y+Math.cos(k*1.6)*14,7,k%2?'#3f7a45':'#55915a',6);
 folk(c,-58,-280,.36,2,'#e8474f',{dir:-1,lean:-1.2,hip:-12,legs:[[1.5,1.6],[1.7,1.6]],arms:[[2.4,.2],[2.7,.2]]});folk(c,-26,-280,.4,4,'#2e6f95',{dir:-1,hip:-24,lean:.4,arms:[[1,.3],[1.3,.3]]});
 blob(c,-78,-270,7,'#7a746c',5);
 for(let i=0;i<14;i++){const x=-214+i*32;if(x>-100&&x<130)continue;const sw=Math.sin(t/30+i)*1.5;S(c,'#3f7a45',2,x,-6,x+sw,-24);O(c,x+sw,-25,5,['#ff8fab','#ffd23f','#fff','#b388eb'][i%4])}
 for(const[x,h]of[[-176,118],[186,104]]){R(c,x-5,-h*.5,10,h*.5,'#7a5a43');O(c,x,-h*.7,32,'#4f8f4a',38);O(c,x-12,-h*.82,18,'#69a85a')}
 stroll(c,142+wrapAt(t*.14,50),-6,.5,5,'#ffd23f',t,{style:'curly'})};

LM.killarney=(c,t)=>{O(c,0,-26,226,'#4f93b8',34);O(c,20,-30,170,'#6fb0cc',22);for(let i=0;i<9;i++)R(c,-170+wrapAt(i*47+t*.2,340),-40+(i%3)*9,22,2,'rgba(255,255,255,.6)');
 R(c,-232,-12,464,12,'#6fb04f',6);
 const oak=(x,h)=>{S(c,'#6b4a35',14,x,0,x,-h*.55);S(c,'#6b4a35',7,x,-h*.4,x-24,-h*.66);S(c,'#6b4a35',7,x,-h*.44,x+22,-h*.7);for(const[a,b,r]of[[0,1,40],[-34,.8,30],[34,.82,32],[-14,.66,26],[18,.64,24]]){O(c,x+a,-h*b,r,'#4a8246',r*.78);O(c,x+a-7,-h*b-8,r*.5,'#66a156',r*.34)}};
 oak(-182,206);oak(190,172);
 c.save();c.translate(-30+Math.sin(t/80)*30,-30+Math.sin(t/19)*1.5);P(c,INK,-40,-10,42,-10,26,8,-28,8);P(c,'#c1453c',-37,-8,39,-8,24,6,-26,6);folk(c,-4,-8,.46,4,'#f4f1e8',{hip:-14,legs:[[1.4,1.6],[1.6,1.6]],arms:[[.9,.4],[1.2,.4]],look:{hat:'sun'}});S(c,'#8a5f3e',3,4,-22,30+Math.sin(t/17)*6,10);c.restore();
 const dip=Math.max(0,Math.sin(t/60))*34,fur='#a8623a';c.save();c.translate(88,-10);
 for(const x of[-30,-18,20,32])S(c,x%20?fur:'#8a4a2a',6,x,-34,x+(x<0?-3:3),-2);blob(c,0,-44,40,fur,21);O(c,-34,-48,9,'#f4ead2',11);
 S(c,INK,19,28,-52,46,-82+dip);S(c,fur,15,28,-52,46,-82+dip);const hx=50,hy=-88+dip;blob(c,hx,hy,16,fur,11);O(c,hx+13,hy+3,4,INK,3.4);O(c,hx+4,hy-3,2,INK);P(c,fur,hx-8,hy-7,hx-20,hy-16,hx-2,hy-11);
 for(const d of[-1,1]){S(c,'#e8d4a8',4,hx+d*4,hy-9,hx+d*14,hy-30,hx+d*10,hy-48);S(c,'#e8d4a8',3,hx+d*12,hy-24,hx+d*28,hy-34);S(c,'#e8d4a8',3,hx+d*12,hy-38,hx+d*24,hy-50)}c.restore();
 P(c,'#c1334a',-150,-4,-86,-4,-96,-16,-140,-16);for(let k=0;k<4;k++)S(c,'#f4f1e8',1.6,-146+k*16,-4,-136+k*11,-16);dome(c,-118,-14,12,'#b5804c',10);Q(c,'#8a5f3e',2.4,-130,-14,-118,-32,-106,-14)};

LM.waitomo=(c,t)=>{const rock=(pts,col)=>P(c,col,...pts);
 rock([-236,0,-236,-190,-196,-268,-132,-300,-52,-318,44,-312,128,-292,198,-250,236,-168,236,0,188,0,184,-150,150,-216,80,-252,-20,-262,-112,-240,-168,-196,-190,-128,-188,0],'#2b3650');
 O(c,0,-130,186,'rgba(20,40,80,.55)',132);
 for(const[x,y,h]of[[-150,-216,46],[-112,-240,30],[-62,-254,54],[8,-262,34],[66,-254,50],[126,-230,36],[164,-196,48]]){P(c,'#3a4766',x-12,y,x+12,y,x,y+h)}
 for(let i=0;i<150;i++){const x=-172+((i*97)%344),y=-250+((i*53)%150)+Math.abs(x)*.22,tw=t?.55+.45*Math.sin(t/17+i*2.3):.8;if(y>-84)continue;if(i%6==0){S(c,'rgba(150,255,220,.3)',1,x,y,x,y+10+(i%5)*4)}O(c,x,y,i%9==0?3:1.7,'rgba('+(i%3?'130,255,214':'140,210,255')+','+tw.toFixed(2)+')')}
 for(const[x,y]of[[-90,-200],[50,-214],[118,-168],[-36,-150]])glow(c,x,y,46,'110,255,210',.28);
 waves(c,t,-42,42,'#12324a');for(let i=0;i<20;i++)O(c,-200+(i*79)%400,-34+(i*13)%28,1.4,'rgba(130,255,214,.6)');
 c.save();c.translate(Math.sin(t/130)*46,-24+Math.sin(t/24));P(c,INK,-74,-14,76,-14,56,10,-58,10);P(c,'#5a7a92',-70,-12,72,-12,54,8,-56,8);
 [[-40,4,'#e8a33d'],[-8,1,'#e8474f'],[24,3,'#2a9d8f'],[52,5,'#5b6ee1']].forEach(([x,s,col],i)=>folk(c,x,-10,.44,s,col,{hip:-6,legs:[[1.4,1.6],[1.6,1.6]],arms:[[.3,.4],[.5,.5]],tilt:-.3,style:['short','long','bun','curly'][i]}));c.restore()};

LM.kiwi=(c,t)=>{R(c,-232,-16,464,16,'#3f5a3a',8);
 const fern=(x,h,s)=>{Q(c,'#5a4430',10*s,x,0,x+8,-h*.5,x,-h);for(const[a,l]of[[-3,58],[-2.5,62],[-1.9,46],[-1.25,46],[-.65,62],[-.15,58]]){const ex=x+Math.cos(a)*l*s,ey=-h+Math.sin(a)*l*s;Q(c,'#2f6b48',5*s,x,-h,(x+ex)/2,-h-26*s,ex,ey+14*s);for(let k=1;k<6;k++){const q=k/6,px=(1-q)**2*x+2*q*(1-q)*(x+ex)/2+q*q*ex,py=(1-q)**2*-h+2*q*(1-q)*(-h-26*s)+q*q*(ey+14*s);S(c,'#3f8a58',2.4*s,px-7*s,py+7*s,px,py,px+7*s,py+7*s)}}};
 fern(-182,190,1.05);fern(188,158,.95);fern(-128,96,.6);
 R(c,40,-42,150,30,'#6b4a35',14);O(c,188,-27,11,'#c99560',14);ring(c,188,-27,6,'#8a5f3e',2);for(const x of[62,96,128])S(c,'#4a3326',2.4,x,-38,x+22,-34);
 const kiwi=(x,s,d,phase)=>{c.save();c.translate(x,-10);c.scale(d*s,s);const peck=Math.max(0,Math.sin(t/26+phase))*.55;
  S(c,'#c99560',7,-6,-16,-10,0,0,0);S(c,'#c99560',7,12,-16,14,0,24,0);
  blob(c,0,-36,34,'#8a5f3e',27);for(let i=0;i<22;i++){const a=i*.9,px=Math.cos(a)*(8+i%3*8),py=-36+Math.sin(a*1.7)*18;S(c,i%2?'#a5764e':'#6b4a35',2,px,py,px-7,py+4)}
  c.translate(24,-50);c.rotate(peck);blob(c,8,-2,15,'#9a6a46',14);O(c,13,-7,2.6,INK);O(c,14,-8,.9,'#fff');S(c,INK,6,18,2,40,16,58,34);S(c,'#e8c9a0',3.6,18,2,40,16,58,34);c.restore()};
 kiwi(-72,1.2,1,0);kiwi(96,.82,-1,2);
 for(let k=0;k<12;k++)S(c,'#b59a5a',2.6,-34+k*6,-8,-22+k*4,-22-(k%3)*3);for(const[x,y]of[[-8,-22],[8,-24]])blob(c,x,y,9,'#f4ead2',12);
 placard(c,-6,-178,128,'QUIET, PLEASE','#24305c','#ffe9a8');S(c,'#6b4a35',5,-6,-164,-6,-112);
 for(let i=0;i<9;i++){const x=-170+(i*47)%340+Math.sin(t/40+i)*12,y=-70-(i*31)%90+Math.sin(t/23+i*2)*8;glow(c,x,y,12,'220,255,150',.8);O(c,x,y,1.8,'#eaffb0')}};

LM.beehive=(c,t)=>{const st='#d8ccb4',dk='#b3a68c';
 R(c,-226,-150,190,150,st);R(c,-232,-164,202,16,dk,3);gable(c,-184,-164,106,34,st);for(let x=-216;x<-48;x+=24){R(c,x,-132,10,96,'#f4ecd8');R(c,x-3,-138,16,7,dk);R(c,x-3,-38,16,7,dk)}for(let x=-204;x<-52;x+=24)R(c,x,-122,9,70,'#56678a');R(c,-232,-30,202,30,dk,3);
 for(let i=0;i<9;i++){const y=-12-i*27,w=100-i*i*.85;R(c,26-w,y-24,w*2,24,'#e6dcc4',8);R(c,26-w+4,y-19,w*2-8,12,'#4a5a7a',5);for(let x=26-w+14;x<26+w-10;x+=15)S(c,'#e6dcc4',2.6,x,y-21,x,y-5)}
 dome(c,26,-252,40,'#c3b79c',16);R(c,19,-280,14,14,dk,2);flag(c,26,-336,t*2.4,'nz');
 P(c,'#6fa05a',128,0,232,-176,232,0);S(c,'#4a4458',3,134,-6,230,-170);const k=(Math.sin(t/90)+1)/2,x=142+70*k,y=-20-119*k;c.save();c.translate(x,y);c.rotate(-1.04);R(c,-26,-18,52,26,INK,7);R(c,-24,-16,48,22,'#c1334a',6);for(let i=0;i<3;i++)R(c,-19+i*14,-12,10,11,'#cfeaff',2);c.restore();
 const kx=-108+Math.sin(t/21)*24,ky=-262+Math.sin(t/13)*12;Q(c,'rgba(60,50,80,.7)',1.4,-92,-42,-60,-150,kx,ky+20);P(c,INK,kx,ky-26,kx+21,ky,kx,ky+24,kx-21,ky);P(c,'#e8474f',kx,ky-23,kx+18,ky,kx,ky);P(c,'#ffd23f',kx,ky-23,kx-18,ky,kx,ky);P(c,'#2e7fd6',kx-18,ky,kx,ky+21,kx,ky);P(c,'#2a9d8f',kx+18,ky,kx,ky+21,kx,ky);
 for(let i=0;i<4;i++)S(c,['#ffd23f','#e8474f'][i%2],2.6,kx+Math.sin(t/8+i)*7,ky+28+i*9,kx+Math.sin(t/8+i+1)*7,ky+35+i*9);
 folk(c,-92,-2,.7,5,'#e8a33d',{style:'bun',arms:[[-.3,.2],[1.9,.5]],look:{short:0}});Q(c,'#c1334a',5,-92,-44,-116,-50+Math.sin(t/7)*5,-134,-42+Math.sin(t/6)*7);
 for(let i=0;i<6;i++){const lx=wrapAt(t*2.6+i*83,460)-230,ly=-40-(i*47)%150+Math.sin(t/11+i)*9;O(c,lx,ly,5,'#c98a3e',2.6)}};

LM.saucertower=(c,t)=>{R(c,-232,-10,464,10,'#c9c0ae',4);
 for(let i=0;i<40;i++){const x=-216+(i*97)%432,y=-322+(i*41)%92,tw=t?.5+.5*Math.sin(t/15+i*1.9):.8;O(c,x,y,i%7?1.2:2.2,'rgba(255,255,255,'+(.3+tw*.6).toFixed(2)+')')}
 P(c,'#c9cdd8',-20,0,-13,-190,13,-190,20,0);P(c,'#a9afbe',2,0,2,-190,13,-190,20,0);for(const y of[-52,-104,-154])R(c,-18,y,36,4,'#8b93ab');
 glow(c,0,-222,190,'150,220,255',.26);
 P(c,'#7f8aa0',-52,-190,52,-190,108,-214,-108,-214);blob(c,0,-222,132,'#d5dbe8',20);O(c,0,-227,118,'#eef2fa',12);
 dome(c,0,-232,62,INK,46);dome(c,0,-232,59,'#aeb8cc',43);for(let i=-3;i<=3;i++){O(c,i*15.5,-249+Math.abs(i)*1.6,5.6,INK,7);O(c,i*15.5,-249+Math.abs(i)*1.6,4,'#ffe9a8',5.4)}
 dome(c,0,-272,24,'#e4e9f4',12);S(c,'#8b93ab',3,0,-282,0,-304);O(c,0,-307,5,t%70<35?'#ff6f6f':'#ffd23f');
 for(let i=0;i<13;i++){const a=Math.PI*(i/12),x=-Math.cos(a)*122,y=-219+Math.sin(a)*14,on=(i+Math.floor(t/18))%3;O(c,x,y,4.6,['#7fe8ff','#ffe27a','#8affb0'][on])}
 const tree=(x,h)=>{R(c,x-5,-h*.55,10,h*.55,'#6b4a35');O(c,x,-h*.72,28,'#4f8a54',30);O(c,x-14,-h*.58,19,'#4f8a54');O(c,x+15,-h*.6,20,'#5f9a5f');O(c,x-6,-h*.84,12,'#72ab6c')};
 tree(-190,126);tree(196,108);
 for(const x of[-150,-112,136]){O(c,x,-22,18,'#2f6b45',18);O(c,x+11,-15,12,'#3c7a52',11);for(const[a,b]of[[-8,-24],[0,-14],[7,-28],[11,-16],[-3,-32]])O(c,x+a,b,2.8,'#d8392f')}
 /* a friendly statue on a plinth */
 R(c,62,-40,52,40,'#b9b2a4',4);R(c,56,-46,64,9,'#d8d2c4',3);text(c,'ET',88,-19,17,'#4a4458');
 R(c,77,-74,22,28,'#7fae8a',8);S(c,'#7fae8a',5,79,-68,70,-56);S(c,'#7fae8a',5,97,-68,108,-86);blob(c,88,-91,20,'#8fc49a',17);for(const d of[-8,8]){c.save();c.translate(88+d,-91);c.rotate(d>0?-.35:.35);O(c,0,0,6,INK,8.4);O(c,-1.6,-3,1.8,'#fff');c.restore()}Q(c,'#3a6b48',1.8,83,-81,88,-77,93,-81);
 stroll(c,-78+wrapAt(t*.18,80),-4,.52,5,'#e8474f',t,{style:'curly'});folk(c,158,-4,.55,1,'#5b6ee1',{dir:-1,style:'long',hair:'brown',arms:[[-.2,.2],[2.3,.5]],tilt:-.25})};

LM.brasilia=(c,t)=>{const w='#f4f1ea',dk='#c9c4b8';
 for(const x of[-25,5]){R(c,x,-270,20,210,w,2);R(c,x+13,-270,7,210,dk);for(let y=-260;y<-70;y+=12)R(c,x+2,y,10,5,'#5f7fa8')}R(c,-5,-168,10,12,dk);
 R(c,-216,-72,432,22,w,3);R(c,-216,-56,432,6,dk);
 dome(c,-124,-72,62,dk,44);dome(c,-128,-73,56,w,40);
 c.fillStyle=w;c.beginPath();c.moveTo(58,-120);c.quadraticCurveTo(76,-72,122,-72);c.quadraticCurveTo(168,-72,190,-120);c.closePath();c.fill();O(c,124,-120,66,dk,7);
 P(c,dk,-44,-72,-16,-72,-52,-30,-98,-30);
 waves(c,t,-30,24,'#7fc4e0');for(const x of[-25,5]){R(c,x,-28,20,20,'rgba(255,255,255,.35)')}
 R(c,-232,-8,464,8,'#6fb04f',4);
 c.save();c.translate(188,-6);for(let i=0;i<8;i++){const a=(i-3.5)*.115;Q(c,dk,7,i*6-21,0,(i-3.5)*1,-64,(i-3.5)*9.6,-112);Q(c,w,4,i*6-21,0,(i-3.5)*1,-64,(i-3.5)*9.6,-112)}ring(c,0,-66,9,dk,3);S(c,'#4a4458',2,0,-106,0,-124);S(c,'#4a4458',2,-5,-119,5,-119);c.restore();
 for(const x of[-206,-176]){Q(c,'#9a7552',6,x,-6,x-5,-52,x+2,-94);palmTop(c,x+2,-94,'#3f8f52',.7)}
 stroll(c,-130+wrapAt(t*.2,110),-8,.46,5,'#2e7fd6',t);stroll(c,40+wrapAt(t*.15,90),-8,.46,2,'#e8474f',t,{style:'bob',hair:'brown'})};

LM.amazon=(c,t)=>{const bank=(x0,x1,y)=>{for(let x=x0;x<x1;x+=26){O(c,x,y-14-(x*7%23+23)%23,24,'#2f7d4f',26);O(c,x+9,y-4,20,'#276c45',16)}};
 bank(-224,240,-124);
 R(c,-232,-132,464,132,'#c9a063');c.fillStyle='#3a2a2c';c.beginPath();c.moveTo(-232,-132);c.lineTo(60,-132);c.bezierCurveTo(30,-108,64,-92,14,-70);c.bezierCurveTo(-34,-50,12,-30,-46,0);c.lineTo(-232,0);c.closePath();c.fill();
 for(let i=0;i<16;i++){const y=-122+(i*31)%116,x=-222+wrapAt(i*59+t*.35,420);R(c,x,y,22,2,x<20-(y+70)*.4?'rgba(190,150,140,.4)':'rgba(255,240,200,.6)')}
 const d=wrapAt(t,260)/90;if(d<1){c.save();c.translate(70+d*96,-52-Math.sin(d*Math.PI)*50);c.rotate((d-.5)*1.9);c.fillStyle='#e8a0a8';c.beginPath();c.moveTo(-26,2);c.quadraticCurveTo(-6,-17,18,-4);c.lineTo(36,0);c.lineTo(18,4);c.quadraticCurveTo(-4,11,-26,2);c.fill();P(c,'#d88a94',-8,-8,0,-16,4,-7);P(c,'#d88a94',-24,2,-36,-7,-33,4,-37,11);O(c,14,-4,1.8,INK);c.restore()}
 c.save();c.translate(-60+Math.sin(t/120)*40,-44+Math.sin(t/21)*1.6);
 folk(c,-34,2,.56,3,'#e8474f',{hip:-8,legs:[[1.4,1.6],[1.6,1.6]],arms:[[.8,.4],[1.1,.3]],look:{hat:'straw'}});folk(c,6,2,.54,1,'#ffd23f',{hip:-8,legs:[[1.4,1.6],[1.6,1.6]],style:'long',hair:'brown'});folk(c,38,2,.54,4,'#2a9d8f',{hip:-8,legs:[[1.4,1.6],[1.6,1.6]],arms:[[.3,.4],[2,.6]],style:'curly'});
 c.fillStyle='#8a5a34';c.strokeStyle=INK;c.lineWidth=2.4;c.beginPath();c.moveTo(-84,-16);c.quadraticCurveTo(-58,16,0,16);c.quadraticCurveTo(58,16,86,-18);c.quadraticCurveTo(40,-2,0,-2);c.quadraticCurveTo(-42,-2,-84,-16);c.fill();c.stroke();S(c,'#c99560',3,-58,4,60,4);S(c,'#6b4a35',4,-42,-32,-62+Math.sin(t/21)*5,20);c.restore();
 for(const[x,h]of[[-206,250],[212,224]]){S(c,'#6b4a35',13,x,0,x+(x<0?8:-8),-h*.8);for(const[a,b,r]of[[0,1,34],[-22,.88,26],[22,.86,28]]){O(c,x+a,-h*b,r,'#2f8a4a',r*.72);O(c,x+a-6,-h*b-7,r*.5,'#46a35c',r*.34)}}
 S(c,'#6b4a35',8,-200,-176,-120,-188);const sw=Math.sin(t/30)*5;Q(c,'#5a3a26',5,-150,-190,-130+sw,-134,-150+sw,-146);blob(c,-146,-198,13,'#6b4a35',16);blob(c,-140,-219,11,'#6b4a35',10);O(c,-137,-218,7,'#e0b890',7);O(c,-140,-219,1.6,INK);O(c,-134,-219,1.6,INK);S(c,'#5a3a26',5,-148,-200,-134,-188);
 S(c,'#6b4a35',7,204,-160,140,-172);blob(c,158,-186,11,'#20202a',15);O(c,154,-190,6,'#fff',8);blob(c,150,-203,9,'#20202a',9);c.fillStyle='#f2a024';c.beginPath();c.moveTo(144,-208);c.quadraticCurveTo(116,-214,112,-196);c.quadraticCurveTo(128,-198,145,-198);c.fill();O(c,151,-205,2,'#fff')};

LM.skislope=(c,t)=>{P(c,'#eef6ff',-234,0,-234,-60,234,-210,234,0);P(c,'#dbe9f8',-234,0,-60,-44,234,-120,234,0);
 S(c,'#c3d6ee',3,-200,-52,-90,-64,-20,-112,90,-128,200,-188);
 for(const[x,y]of[[-206,-72],[168,-190]]){S(c,'#6b7391',8,x,y+2,x,y-90);R(c,x-16,y-96,32,9,'#4a5070',3)}S(c,'#4a4458',2.4,-206,-166,168,-284);
 for(let i=0;i<4;i++){const k=((t*.0022+i/4)%1),x=-206+374*k,y=-166-118*k;S(c,'#4a4458',2.4,x,y,x,y+26);S(c,'#c1453c',5,x-16,y+46,x+16,y+46);S(c,'#c1453c',3,x-16,y+46,x-16,y+28,x,y+26);folk(c,x+2,y+48,.36,[1,4,2,5][i],['#2e7fd6','#f2a024','#8ac249','#e8474f'][i],{hip:-4,legs:[[1.3,1.4],[1.5,1.3]],look:{hat:'beanie',short:0}})}
 const skier=(x,s,col,hat,d)=>{const y=-60-(x+234)*.32;c.save();c.translate(x,y);c.rotate(-.3*d);S(c,'#3b4057',4,-26,2,30,2,36,-4);folk(c,0,0,.62,s,col,{dir:d,lean:.35,hip:-30,legs:[[.2,.6],[.55,.9]],arms:[[-.3,.4],[1,.5]],look:{hat,short:0,bottom:'#24305c'}});S(c,'#8b93ab',2.4,d*8,-28,d*-18,0);for(let k=0;k<3;k++)O(c,-d*(30+k*9),-2-k*3,5-k,'rgba(255,255,255,.9)');c.restore()};
 skier(-150+wrapAt(t*.3,110),5,'#ffd23f','beanie',-1);skier(40+wrapAt(t*.45,110),1,'#e8474f','hard',-1);
 R(c,92,-112,104,74,'#9a6a42',4);for(let y=-100;y<-44;y+=16)R(c,92,y,104,2.4,'#7a5030');P(c,'#5a3a30',80,-108,144,-156,208,-108);P(c,'#fff',80,-108,144,-156,208,-108,196,-108,144,-144,92,-108);R(c,104,-92,26,24,'#ffd98a',3);R(c,152,-92,26,54,'#5a3a26',3);
 for(const[x,col]of[[-118,'#e8474f'],[-44,'#2e7fd6'],[34,'#e8474f']]){S(c,'#4a4458',3,x,-30,x,-74);P(c,col,x,-74,x+22,-68,x,-60)}placard(c,-150,-30,66,'SLOPE 1','#2e7fd6','#fff')};

LM.palafitos=(c,t)=>{const church=()=>{R(c,-56,-206,112,100,'#f2d16b');R(c,-24,-278,48,74,'#f2d16b');P(c,'#5a4a6a',-70,-204,0,-246,70,-204);R(c,-30,-282,60,10,'#e8e4da');P(c,'#5a4a6a',-28,-282,0,-326,28,-282);S(c,'#4a4458',3,0,-324,0,-342);S(c,'#4a4458',3,-7,-336,7,-336);
  R(c,-20,-264,40,30,'#e8e4da',3);for(const x of[-13,3])dome(c,x+5,-256,5,'#4a4458',8),R(c,x,-257,10,17,'#4a4458');ring(c,0,-214,9,'#5a4a6a',4);for(const x of[-44,-24,14,34])dome(c,x+5,-178,5,'#5a4a6a',8),R(c,x,-179,10,30,'#5a4a6a')};
 church();waves(c,t,-46,46,'#4f8aa8');
 [['#e8785a',-226,78,132],['#4cc9f0',-144,70,108],['#8ac249',-70,66,146],['#ffd23f',0,72,116],['#b388eb',76,68,140],['#ff8fab',148,80,104]].forEach(([col,x,w,h],i)=>{for(const d of[8,w/2,w-8]){S(c,'#6b4a35',5,x+d,-70,x+d,-8-(i%2)*4);S(c,'rgba(60,40,30,.35)',4,x+d,-6,x+d+Math.sin(t/19+d)*3,8-16)}
  R(c,x,-h-8,w-4,h-58,col);for(let y=-h;y<-70;y+=9)R(c,x,y,w-4,1.6,'rgba(0,0,0,.14)');P(c,dark(col,.45),x-5,-h-8,x+w/2-2,-h-36,x+w+1,-h-8);
  for(const d of[10,w-30]){R(c,x+d-2,-h+8,20,22,'#fff',2);R(c,x+d,-h+10,16,18,'#3b5a7a',2)}R(c,x-4,-70,w+4,7,'#8a5f3e',2);R(c,x+5,-32+(i%3)*4,w-14,3,dark(col,.15))});
 c.save();c.translate(wrapAt(t*.25,520)-260,-14+Math.sin(t/22)*1.5);folk(c,-4,-2,.44,4,'#e8474f',{hip:-8,legs:[[1.4,1.6],[1.6,1.6]],arms:[[.7,.4],[1,.4]],look:{hat:'beanie'}});P(c,INK,-40,-8,42,-8,28,8,-30,8);P(c,'#f4f1e8',-37,-6,39,-6,26,6,-28,6);R(c,-32,-2,62,3,'#c1453c');c.restore()};

LM.paine=(c,t)=>{P(c,'#7f8fa8',-234,-34,-176,-150,-132,-112,-86,-176,-40,-120,234,-34);P(c,'#f4f8ff',-196,-108,-176,-150,-154,-128,-166,-122,-176,-132,-186,-112);P(c,'#f4f8ff',-106,-150,-86,-176,-64,-148,-78,-146,-88,-156,-96,-144);
 const tower=(x,w,h)=>{P(c,'#c89478',x-w,-60,x-w*.7,-h*.72,x-w*.45,-h,x+w*.1,-h*.93,x+w*.5,-h*.98,x+w*.72,-h*.6,x+w,-60);P(c,'#a8735e',x+w*.1,-h*.93,x+w*.5,-h*.98,x+w*.72,-h*.6,x+w,-60,x+w*.2,-60);S(c,'#8a5a4a',2.4,x-w*.1,-h*.9,x-w*.2,-h*.45,x-w*.05,-70);P(c,'#f4f8ff',x-w*.56,-h*.88,x-w*.45,-h,x-w*.05,-h*.95,x-w*.22,-h*.87)};
 tower(-22,34,292);tower(52,36,318);tower(122,34,276);P(c,'#6f7f78',-90,-50,-20,-148,40,-108,96,-138,190,-84,234,-50);
 P(c,'#bfe6f8',-4,-112,34,-106,50,-64,70,-36,-22,-36,-2,-74);for(const[a,b]of[[6,-104],[20,-86],[2,-60],[34,-52]])S(c,'#8fcbe8',2.4,a,b,a+8,b+16);
 O(c,0,-30,228,'#2fb0c4',28);O(c,24,-34,160,'#4cc6d4',17);for(let i=0;i<8;i++)R(c,-160+wrapAt(i*53+t*.18,320),-44+(i%3)*9,22,2,'rgba(255,255,255,.65)');for(const[x,w]of[[-24,13],[36,9]]){P(c,'#eaf8ff',x-w,-36,x-w*.3,-46,x+w,-38,x+w*.5,-30)}
 R(c,-232,-12,464,12,'#b5a46a',6);for(let i=0;i<16;i++){const x=-222+i*29;for(const a of[-6,0,6])S(c,'#c9b45a',2,x,-6,x+a,-19-(i*5)%9)}
 const guanaco=(x,s,d,graze)=>{c.save();c.translate(x,-6);c.scale(d*s,s);const f='#c98a4a';for(const p of[-20,-10,14,24])S(c,p%4?f:'#a86e3a',5,p,-32,p+(p<0?-2:2),0);blob(c,0,-40,30,f,17);O(c,0,-33,21,'#f4ead2',9);S(c,f,6,-28,-44,-38,-30);
  const hx=graze?46:34,hy=graze?-24:-84;S(c,INK,14,20,-46,hx,hy);S(c,f,11,20,-46,hx,hy);blob(c,hx+6,hy-4,11,'#8f8a92',8);P(c,f,hx,hy-9,hx-2,hy-22,hx+6,hy-11);P(c,f,hx+6,hy-11,hx+9,hy-23,hx+12,hy-9);O(c,hx+9,hy-6,1.8,INK);c.restore()};
 guanaco(-150,1,1,false);guanaco(-88,.8,-1,Math.sin(t/50)>0);
 P(c,INK,98,-6,142,-66,188,-6);P(c,'#f2a024',102,-8,142,-62,184,-8);P(c,'#c97f1c',142,-62,184,-8,156,-8);P(c,'#5a3a26',126,-8,142,-42,154,-8);
 folk(c,78,-6,.56,3,'#2e6f95',{style:'pony',look:{pack:'#e8474f',hat:'beanie',short:0},arms:[[-.2,.2],[1.7,.4]]})};

LM.compostela=(c,t)=>{const st='#cdbb98',dk='#a8946f',op='#5a4a48';
 const tower=x=>{R(c,x,-212,66,212,st);R(c,x+46,-212,20,212,dk);for(const y of[-212,-150,-92])R(c,x-4,y,74,8,dk,2);windows(c,x+14,-196,2,1,24,0,13,34,op,1);windows(c,x+14,-132,2,1,24,0,13,28,op,1);
  R(c,x+8,-244,50,32,st);windows(c,x+16,-236,2,1,20,0,11,20,op,1);R(c,x+4,-250,58,7,dk,2);dome(c,x+33,-250,24,st,20);R(c,x+23,-280,20,14,st);dome(c,x+33,-280,13,dk,14);S(c,'#4a4458',2.4,x+33,-292,x+33,-308);S(c,'#4a4458',2.4,x+28,-302,x+38,-302);for(const d of[2,64]){P(c,st,x+d-5,-212,x+d,-236,x+d+5,-212)}};
 R(c,-90,-186,180,186,'#d8c8a6');P(c,st,-66,-186,0,-262,66,-186);R(c,-30,-250,60,9,dk,2);dome(c,0,-200,16,dk,22);R(c,-12,-202,24,20,dk);O(c,0,-208,6,'#f4ead2',10);S(c,'#4a4458',3,0,-262,0,-284);S(c,'#4a4458',3,-7,-276,7,-276);
 ring(c,0,-142,22,dk,7);ring(c,0,-142,16,'#5d8fc4',5);for(let i=0;i<8;i++){const a=i*TAU/8;S(c,dk,2,0,-142,Math.cos(a)*19,-142+Math.sin(a)*19)}
 for(const x of[-74,-40,40,74]){R(c,x-5,-178,10,122,st);R(c,x-8,-182,16,7,dk)}dome(c,0,-64,28,op,38);R(c,-28,-66,56,36,op);for(const x of[-58,58])dome(c,x,-60,11,op,18),R(c,x-11,-62,22,30,op);
 tower(-182);tower(116);
 for(let i=0;i<4;i++){R(c,-100-i*18,-34+i*9,200+i*36,9,i%2?dk:'#bba983')}
 R(c,-236,-96,42,42,'#1f4fa8',6);for(let i=0;i<9;i++){const a=Math.PI*(.12+i*.095)+Math.PI;S(c,'#ffd23f',3.4,-215,-61,-215+Math.cos(a)*17,-61+Math.sin(a)*27)}O(c,-215,-62,5,'#ffd23f');S(c,'#6b4a35',5,-215,-54,-215,0);
 const pilgrim=(x,s,col,pack)=>{const p=t/14+x;stroll(c,x,-2,.62,s,col,t,{look:{pack,hat:'sun',short:0}});S(c,'#8a5a34',2.6,x+13+Math.sin(p)*3,-44,x+19+Math.sin(p)*6,-1)};
 pilgrim(-130+wrapAt(t*.22,90),4,'#c9762b','#2f6650');pilgrim(-18+wrapAt(t*.22,90),1,'#2e7fd6','#8c4a3a');pilgrim(128+wrapAt(t*.16,60),5,'#8ac249','#5b6ee1')};

LM.guell=(c,t)=>{const tiles=(x,y,w,h,n,seed)=>{const cols=['#2e9fd6','#ffd23f','#2a9d8f','#e8785a','#f4f1e8','#8ac249','#5b6ee1'];for(let i=0;i<n;i++){const px=x+((i*47+seed)%Math.round(w-8)),py=y+((i*29+seed*3)%Math.round(h-8));P(c,cols[(i+seed)%7],px,py,px+8,py+1,px+6,py+8,px+1,py+6)}};
 const house=(x,w,h)=>{R(c,x,-h,w,h,'#c99a62',8);for(let y=-h+14;y<-8;y+=17)for(let px=x+5+((y/17)%2?7:0);px<x+w-12;px+=19)O(c,px,y,7,'#b5854e',5);
  c.fillStyle='#f4f1e8';c.beginPath();c.moveTo(x-12,-h);c.quadraticCurveTo(x+w*.2,-h-58,x+w/2,-h-52);c.quadraticCurveTo(x+w*.82,-h-60,x+w+12,-h);c.quadraticCurveTo(x+w/2,-h+12,x-12,-h);c.fill();
  c.save();c.clip();tiles(x-10,-h-52,w+20,58,26,x+300);c.restore();R(c,x+w/2-7,-h-74,14,26,'#f4f1e8',5);O(c,x+w/2,-h-78,10,'#2e9fd6');S(c,'#f4f1e8',3,x+w/2,-h-86,x+w/2,-h-102);S(c,'#f4f1e8',3,x+w/2-7,-h-96,x+w/2+7,-h-96);
  dome(c,x+w/2,-44,15,'#4a3528',20);R(c,x+w/2-15,-46,30,46,'#4a3528');for(const d of[14,w-28])dome(c,x+d+7,-h+40,7,'#3b5a7a',9),R(c,x+d,-h+39,14,22,'#3b5a7a')};
 house(-216,78,150);house(140,74,174);
 const wall=()=>{c.beginPath();c.moveTo(-134,-126);c.bezierCurveTo(-100,-168,-60,-108,-22,-138);c.bezierCurveTo(20,-172,64,-106,134,-140);c.lineTo(134,-102);c.bezierCurveTo(64,-70,20,-132,-22,-102);c.bezierCurveTo(-60,-72,-100,-128,-134,-90);c.closePath()};
 wall();c.fillStyle='#e8dcc4';c.fill();c.save();c.clip();tiles(-134,-170,268,100,120,7);c.restore();
 for(let i=0;i<6;i++){const y=-12-i*13;R(c,-112+i*9,y,224-i*18,13,i%2?'#d8cbb0':'#efe4c9')}
 for(const x of[-116,88]){R(c,x,-86,28,86,'#f4f1e8',4);c.save();c.beginPath();c.rect(x,-86,28,86);c.clip();tiles(x,-86,28,86,16,x+200);c.restore()}
 const lz=(col,w)=>{S(c,col,w,-6,-86,8,-62,-4,-42,8,-22);S(c,col,w*.45,8,-22,26,-12,20,-4);S(c,col,w*.36,0,-72,-28,-66,-32,-52);S(c,col,w*.36,6,-66,34,-62,36,-48);S(c,col,w*.36,-2,-36,-28,-28,-28,-16);S(c,col,w*.36,6,-34,32,-30,36,-18)};
 lz(INK,25);lz('#2a9d8f',21);for(let i=0;i<22;i++){const k=i/21,px=-6+Math.sin(k*Math.PI*2.4)*9+((i%3)-1)*6,py=-84+60*k;O(c,px,py,3.2,['#ffd23f','#2e9fd6','#e8785a','#f4f1e8'][i%4])}
 blob(c,-10,-96,17,'#2a9d8f',13);for(const d of[-7,7]){O(c,-10+d,-101,5,'#ffd23f');O(c,-10+d,-101,2.2,INK)}for(const d of[-6,0,6])O(c,-10+d,-90,2.4,'#e8785a');
 folk(c,-72,-64,.52,5,'#f4f1e8',{style:'curly',arms:[[-.2,.2],[2.3,.5]]});folk(c,64,-52,.5,1,'#e76f51',{dir:-1,style:'long',hair:'brown'})};

LM.flamenco=(c,t)=>{R(c,-226,-320,452,290,'#4a1f2c',8);
 for(let x=-226;x<216;x+=36){c.fillStyle=(x/36)%2?'#8f2436':'#a3243b';c.beginPath();c.moveTo(x,-306);c.quadraticCurveTo(x+18+Math.sin(x)*4,-180,x+4,-34);c.lineTo(x+34,-34);c.quadraticCurveTo(x+18,-180,x+36,-306);c.fill()}
 R(c,-232,-320,464,26,'#c9a227',6);for(let x=-222;x<230;x+=30)dome(c,x,-294.5,0,'#c9a227',0),O(c,x,-290,13,'#c9a227',9);
 placard(c,0,-266,124,'FLAMENCO','#2a1a22','#f5d58a');
 for(const x of[-96,40]){const g=c.createLinearGradient(0,-240,0,-34);g.addColorStop(0,'rgba(255,240,190,.4)');g.addColorStop(1,'rgba(255,240,190,.04)');P(c,g,x-10,-246,x+10,-246,x+58,-34,x-58,-34);R(c,x-13,-256,26,13,INK,4)}
 R(c,-232,-36,464,36,'#8a5a38',4);R(c,-232,-36,464,7,'#c99560',3);for(let x=-220;x<230;x+=30)S(c,'#6b4430',2,x,-29,x-8,0);
 const k=Math.sin(t/13),sw=k*13,hem=()=>{c.beginPath();c.moveTo(-108,-104);c.lineTo(-84,-104);c.quadraticCurveTo(-66+sw*.3,-76,-54+sw,-44);c.quadraticCurveTo(-96+sw*.6,-22,-142+sw,-46);c.quadraticCurveTo(-124+sw*.3,-78,-108,-104);c.closePath()};
 folk(c,-96,-34,1.06,2,'#c1283b',{style:'bun',tilt:k*.12,arms:[[2.9+k*.25,.5],[2.4-k*.3,.9]],look:{short:1,shoes:'#2a1a22'}});
 hem();c.fillStyle='#d1283b';c.fill();c.strokeStyle=INK;c.lineWidth=2.4;c.stroke();for(const d of[0,13])Q(c,'#f4a0a8',3.4,-137+sw+d*.5,-50-d*1.6,-96+sw*.6,-28-d*2,-58+sw-d*.5,-49-d*1.6);blob(c,-84,-128,5,'#ffd23f');
 R(c,58,-70,42,8,'#8a5a38',3);S(c,'#5a3a26',5,62,-62,60,-34);S(c,'#5a3a26',5,96,-62,98,-34);S(c,'#5a3a26',5,96,-70,100,-112);
 folk(c,78,-34,.96,1,'#2b2b38',{dir:-1,hip:-36,legs:[[1.45,1.5],[1.65,1.6]],arms:[[.7,1.3],[.4,1.9]],look:{short:0,mustache:1}});
 c.save();c.translate(66,-76);c.rotate(-.35);blob(c,6,0,17,'#c9853f',13);blob(c,-12,0,11,'#c9853f',10);O(c,-1,0,5,'#4a2f1f');R(c,-52,-3,32,6,'#6b4430',2);R(c,-62,-5,12,10,'#4a2f1f',2);S(c,'#f4e4c4',1.2,-54,0,16,0);c.restore();S(c,SKIN[1],5,58+Math.sin(t/4)*2,-84,70,-72+Math.sin(t/4)*5);
 const clap=Math.abs(Math.sin(t/13))*.5;folk(c,160,-34,.94,3,'#2f6650',{dir:-1,style:'long',arms:[[1.7+clap,1.1],[2.2-clap,.6]],look:{short:0,skirt:1,bottom:'#24303a'}});
 for(const[x,s,h]of[[-196,4,'black'],[-164,1,'brown'],[206,5,'black']]){O(c,x,-20,14,SKIN[s]);dome(c,x,-22,15,HAIR[h],15);R(c,x-19,-12,38,12,'#2a1a22',6)}
 for(const x of[-30,4,30])S(c,'rgba(255,233,168,.9)',2,x-70,-22-Math.abs(k)*8,x-72,-12)};

/* a place with no scene of its own gets one chosen from its theme */
const BY_THEME={air:'terminal',tube:'metro',city:'city',river:'river',park:'park',beach:'beach',market:'market',cafe:'cafe',school:'classroom',hotel:'hotel'};
const KIND={
 terminal:{indoor:1,floor:'tiles',ob:'case',props:['trolley','plant','stanchion','bench','screen']},
 metro:{indoor:1,floor:'platform',ob:'case',props:['bench','bin','poster','mapstand']},
 cafe:{indoor:1,floor:'wood',ob:'barrel',props:['table','plant','chalk']},
 pub:{indoor:1,floor:'wood',ob:'barrel',props:['table','barrel','chalk']},
 hotel:{indoor:1,floor:'carpet',ob:'case',props:['plant','trolley','lamp','sofa']},
 classroom:{indoor:1,floor:'wood',ob:'books',props:['globe','plant','shelf']},
 library:{indoor:1,floor:'wood',ob:'books',props:['globe','deskset','shelf']},
 museum:{indoor:1,floor:'tiles',ob:'crate',props:['bench','plant','statue']},
 tapas:{indoor:1,floor:'terracotta',ob:'barrel',props:['table','barrel','plant']},
 city:{floor:'pavement',mid:'houses',ob:'crate',props:['streetlamp','tree','hydrant','postbox','bench','trafficlight']},
 river:{floor:'quay',mid:'water',ob:'rock',props:['streetlamp','bench','duck','bike','tree']},
 park:{floor:'grass',mid:'trees',ob:'rock',props:['tree','bush','flowers','bench','pine']},
 jungle:{floor:'grass',mid:'jungle',ob:'rock',props:['palm','bush','flowers','bush']},
 mountain:{floor:'gravel',mid:'rocks',ob:'rock',props:['pine','rock','flowers','signpost']},
 beach:{floor:'sand',mid:'sea',ob:'cooler',props:['palm','parasol','shell','crab','bucket']},
 market:{floor:'cobble',mid:'stalls',ob:'crate',props:['basket','barrel','flowers','basket']},
 desert:{floor:'earth',mid:'rocks',ob:'rock',props:['cactus','rock','signpost','cactus']},
 snow:{floor:'snow',mid:'drifts',ob:'snow',props:['pine','snowman','streetlamp','bench']},
 tropical:{floor:'grass',mid:'palms',ob:'rock',props:['palm','bush','flowers','bush']},
 outback:{floor:'earth',mid:'rocks',ob:'rock',props:['bush','rock','signpost','bush']},
 plaza:{floor:'pavement',mid:'trees',ob:'crate',props:['palm','bench','streetlamp','bush']}
};
const FAR_TINT={london:['#8ea0c0','#7d90b4','#a0aecb'],nyc:['#8d84b4','#7a73a6','#9f98c4'],toronto:['#8aa5c4','#7893b6','#9db6d0'],auckland:['#7fa9c4','#6e96b4','#97bbd2'],sydney:['#c59a9e','#b0868f','#d3aeac'],manila:['#86b0b4','#74a0a8','#9cc0c0'],hills:['#a3c592','#86b176']};
const SKY={sunset:['#6d7fc4','#ffb27d','#ffe2a8'],dusk:['#2b2a66','#8a5aa8','#ffb08a'],night:['#090b2a','#1c1f4f','#5a3f6e'],cloudy:['#93a5ba','#c2cfdb','#e3e9ee'],winter:['#8fb4dc','#c8def2','#eef6fd']};

function sceneOf(s){const v=SCENE[s.sign];
 if(v)return{kind:v[0],lm:v[1],far:v[2],sky:v[3],sign:s.sign};
 const kind=BY_THEME[s.th]||'terminal';return{kind,lm:s.bg?'emoji':null,far:KIND[kind].indoor?'london':'hills',sign:s.sign,emoji:s.bg}}

/* ===== cached layers, so the far and middle scenery cost one drawImage each per frame ===== */
const cache=new Map();
function layer(key,w,h,k,paint){let v=cache.get(key);
 if(!v){if(cache.size>5)cache.clear();v=document.createElement('canvas');v.width=Math.ceil(w*k);v.height=Math.ceil(h*k);const c=v.getContext('2d');c.setTransform(k,0,0,k,0,0);paint(c);cache.set(key,v)}
 return v}
function tiled(c,v,env,shift,y){const k=env.k,w=v.width/k,h=v.height/k,tw=TW;
 let x=-wrapAt(shift,tw);for(;x<env.W;x+=tw)c.drawImage(v,Math.round(x*k)/k,Math.round(y*k)/k,w,h)}
function farLayer(c,env,name,shift,base,scale){
 const paint=g=>{(FAR[name]||FAR.hills)(g,rnd(hash(name)),FAR_TINT[name]||FAR_TINT.hills)};
 if(env.still){for(let x=-wrapAt(shift,TW*scale);x<env.W;x+=TW*scale){c.save();c.translate(x,base-LH*scale);c.scale(scale,scale);paint(c);c.restore()}return}
 const v=layer('far|'+name+'|'+env.k+'|'+scale,TW*scale,LH*scale,env.k,g=>{g.scale(scale,scale);paint(g)});
 let x=-wrapAt(shift,TW*scale);for(;x<env.W;x+=TW*scale)c.drawImage(v,Math.round(x*env.k)/env.k,Math.round((base-LH*scale)*env.k)/env.k,v.width/env.k,v.height/env.k)}
function midLayer(c,env,name,shift,base,scale){
 const paint=g=>MID[name](g,rnd(hash(name)+7));
 if(env.still){for(let x=-wrapAt(shift,TW*scale);x<env.W;x+=TW*scale){c.save();c.translate(x,base-LH*scale);c.scale(scale,scale);paint(c);c.restore()}return}
 const v=layer('mid|'+name+'|'+env.k+'|'+scale,TW*scale,LH*scale,env.k,g=>{g.scale(scale,scale);paint(g)});
 let x=-wrapAt(shift,TW*scale);for(;x<env.W;x+=TW*scale)c.drawImage(v,Math.round(x*env.k)/env.k,Math.round((base-LH*scale)*env.k)/env.k,v.width/env.k,v.height/env.k)}

/* ===== backgrounds (screen space) =====
   env: {W,H,gy: ground line on screen, cam, t: time for decoration (0 when motion is reduced),
   k: device pixels per unit, still: draw without caching} */
function skyBox(c,env,sc,tint,top,bottom,x0,x1){
 const sky=SKY[sc.sky],t=env.t,w=x1-x0;
 const g=c.createLinearGradient(0,top,0,bottom);
 if(sky){g.addColorStop(0,sky[0]);g.addColorStop(.62,sky[1]);g.addColorStop(1,sky[2])}
 else{g.addColorStop(0,mix(tint,'#3f7fd0',.45));g.addColorStop(.6,tint);g.addColorStop(1,mix(tint,'#fff6dd',.7))}
 c.fillStyle=g;c.fillRect(x0,top,w,bottom-top);
 const hh=bottom-top;
 if(sc.sky=='night'){for(let i=0;i<110;i++){const x=x0+(i*97.31)%w,y=top+(i*57.7)%(hh*.8),r=.6+(i%5)*.3;O(c,x,y,t&&(i*7+Math.floor(t/20))%23==0?r*2:r,'rgba(255,255,255,'+(.5+(i%4)*.12).toFixed(2)+')')}
   for(let i=0;i<60;i++)O(c,x0+w*.1+(i/60)*w*.8+((i*31)%23),top+hh*.45-(i/60)*hh*.3+((i*17)%29),1,'rgba(200,190,255,.5)');O(c,x0+w*.82,top+hh*.14,19,'#f4f1ff');O(c,x0+w*.82+8,top+hh*.14-5,17,sky[0])}
 else if(sc.sky!='cloudy'){const sx=x0+w*(sky?.3:.84),sy=top+hh*(sc.sky=='sunset'?.55:sc.sky=='dusk'?.6:.14);glow(c,sx,sy,90,sc.sky=='sunset'||sc.sky=='dusk'?'255,190,120':'255,240,180',.75);O(c,sx,sy,sc.sky=='sunset'?30:22,sc.sky=='sunset'||sc.sky=='dusk'?'#ffd28a':'#fff2b0')}
 const cc=sc.sky=='night'?'rgba(150,140,200,.18)':sc.sky=='dusk'?'rgba(255,200,210,.5)':sc.sky=='sunset'?'rgba(255,226,214,.75)':sc.sky=='cloudy'?'rgba(245,247,250,.95)':'rgba(255,255,255,.9)';
 const n=Math.max(3,Math.round(w/190)),span=w+240;
 for(let i=0;i<n;i++){const s=.55+(i*37%10)/18,x=x0+wrapAt(i*span/n+(i*83%90)+t*(.08+(i%3)*.04)-env.cam*.08,span)-120,y=top+hh*(.07+(i*29%47)/150);cloudShape(c,x,y,s,cc)}
}
function outdoor(c,env,sc,k,tint){
 const{W,H,gy,cam,t}=env,sky=sc.sky;
 skyBox(c,env,sc,tint,0,gy,0,W);
 const scale=Math.min(1.5,Math.max(.72,gy/430));
 farLayer(c,env,sc.far||'hills',cam*.12,gy-(k.mid?34:8),scale);
 if(sky=='night'||sky=='dusk'){c.fillStyle='rgba(20,14,70,'+(sky=='night'?.42:.24)+')';c.fillRect(0,gy-34-LH*scale*.95,W,LH*scale)}
 else if(sky=='sunset'){c.fillStyle='rgba(255,140,90,.14)';c.fillRect(0,gy-LH*scale*.9,W,LH*scale*.9)}
 const bird=sc.kind!='desert'&&sky!='night'&&sc.kind!='snow';
 if(bird)for(let i=0;i<3;i++){const x=wrapAt(t*(.5+i*.1)+i*210+260,W+160)-80,y=gy*.2+i*17+Math.sin((t+i*40)/36)*7,f=t?Math.sin(t/8+i*2)*5:2;Q(c,'rgba(50,45,90,.6)',2,x-10,y-f,x-5,y-5,x,y);Q(c,'rgba(50,45,90,.6)',2,x,y,x+5,y-5,x+10,y-f)}
 if(k.mid=='water'||k.mid=='sea'){const top=gy-58,col=k.mid=='sea'?['#3fb6cc','#7fd6d6']:['#4f93b8','#77b6d0'];c.fillStyle=vgrad(c,top,gy,col[0],col[1]);c.fillRect(0,top,W,gy-top+1);R(c,0,top,W,2,'rgba(255,255,255,.7)');for(let i=0;i<26;i++)R(c,wrapAt(i*149-cam*.3+t*(i%3?.3:-.2),W+80)-40,top+7+(i*23)%46,14+(i%4)*8,2,'rgba(255,255,255,.45)')}
 else if(k.mid)midLayer(c,env,k.mid,cam*.3,gy+2,Math.min(1.25,Math.max(.8,scale)));
 if(sky=='night'||sky=='dusk'){c.fillStyle='rgba(30,20,80,.2)';c.fillRect(0,gy-150,W,150)}
}
function indoor(c,env,sc,tint){
 const{W,H,gy,cam,t}=env,kind=sc.kind,par=cam*.45;
 const wall={terminal:['#e9edf6','#d2d9ea'],metro:['#e4e0d4','#d3cdbd'],cafe:['#f0ddc2','#e2c7a2'],pub:['#2f6a4c','#24563d'],hotel:['#f3e7da','#e6d2c0'],classroom:['#eaf1dc','#d8e4c4'],library:['#7a5138','#5d3c29'],museum:['#8f3f4c','#76303d'],tapas:['#f6e6c8','#ecd2a2']}[kind]||['#e9edf6','#d2d9ea'];
 c.fillStyle=vgrad(c,0,gy,wall[1],wall[0]);c.fillRect(0,0,W,gy);
 const each=(step,fn)=>{for(let i=Math.floor(par/step)-1;i*step-par<W+step;i++)fn(i*step-par,i)};
 const ceil=Math.max(0,gy-470);
 if(kind=='terminal'){const top=Math.max(14,gy-430),bot=gy-96;
  c.save();c.beginPath();c.rect(0,top,W,bot-top);c.clip();skyBox(c,env,sc,tint,top,bot,0,W);
  farLayer(c,env,sc.far||'london',cam*.12,bot-38,Math.min(1.2,Math.max(.6,(bot-top)/330)));
  R(c,0,bot-42,W,42,'#8c93a8');R(c,0,bot-42,W,3,'#c3c9da');for(let i=0;i<W/60+2;i++)R(c,wrapAt(i*60-cam*.2,W+120)-60,bot-18,30,3,'#ffd23f');
  plane(c,wrapAt(1100-par*.6+t*.22,W+700)-200,bot-44,.82);
  const fly=wrapAt(t*1.1+200,W+900)-200;plane(c,fly,top+(bot-top)*.28-fly*.04,.42);c.restore();
  each(190,x=>{R(c,x,top,9,bot-top,'#c3cadc');P(c,'rgba(255,255,255,.16)',x+30,top,x+74,top,x+22,bot,x-22,bot)});
  R(c,0,top-8,W,10,'#aab2c9');R(c,0,(top+bot)/2-60,W,5,'#c3cadc');R(c,0,bot,W,10,'#aab2c9');R(c,0,bot+10,W,gy-bot-10,'#dde2ee');each(95,x=>R(c,x,bot+22,3,gy-bot-30,'#c6cde0'))}
 else if(kind=='metro'){for(let y=gy-22;y>0;y-=22){R(c,0,y,W,1.6,'#bdb6a4');const off=(Math.floor((gy-y)/22)%2)*22;for(let x=-wrapAt(par+off,44);x<W;x+=44)R(c,x,y,1.6,22,'#bdb6a4')}
  const line=/LONDON/.test(sc.sign)?'#d0142c':/PLATFORM/.test(sc.sign)?'#f2a024':'#2b3a8c';R(c,0,gy-236,W,16,line);R(c,0,gy-74,W,10,line);
  each(520,x=>{R(c,x+10,gy-214,110,128,'#2b3166',4);R(c,x+14,gy-210,102,120,'#ffe9a8',3);O(c,x+65,gy-170,26,'#ff7a45');R(c,x+28,gy-132,74,8,'#2b3166',3);R(c,x+40,gy-114,50,8,'#2b3166',3)});
  c.fillStyle='#3b4057';c.beginPath();c.moveTo(0,0);c.lineTo(W,0);c.lineTo(W,gy-330);c.quadraticCurveTo(W/2,gy-420,0,gy-330);c.fill();
  each(300,x=>{R(c,x+80,Math.max(6,gy-388),90,12,'#fff7d0',6);glow(c,x+125,Math.max(12,gy-382),60,'255,240,190',.45)})}
 else if(kind=='cafe'||kind=='tapas'){each(80,(x,i)=>{if(i%2)R(c,x,0,80,gy-130,'rgba(255,255,255,.14)')});R(c,0,gy-130,W,130,kind=='cafe'?'#a9764e':'#2b5d9c');each(46,x=>R(c,x,gy-122,3,116,'rgba(0,0,0,.14)'));R(c,0,gy-136,W,9,kind=='cafe'?'#8a5a38':'#e8a33d');
  each(430,x=>{R(c,x+40,gy-300,120,120,'#8a5a38',8);R(c,x+48,gy-292,104,104,sc.kind=='tapas'?'#8fc3e8':'#bfe0f5',4);S(c,'#8a5a38',6,x+100,gy-292,x+100,gy-188);S(c,'#8a5a38',6,x+48,gy-240,x+152,gy-240)})}
 else if(kind=='pub'){each(40,x=>R(c,x,0,2,gy,'rgba(0,0,0,.12)'));R(c,0,gy-126,W,126,'#6b4330');each(96,x=>R(c,x+10,gy-112,76,96,'#5a3625',6));R(c,0,gy-132,W,9,'#b9875a');
  each(470,x=>{R(c,x+30,gy-290,110,90,'#b9875a',6);R(c,x+38,gy-282,94,74,'#1d4632',3);text(c,'♫ ☘ ♫',x+85,gy-244,24,'#ffe9a8',86)})}
 else if(kind=='hotel'){each(64,x=>{R(c,x+20,0,20,gy-110,'rgba(122,59,74,.09)')});R(c,0,gy-110,W,110,'#8d6a5a');each(130,x=>{R(c,x+14,gy-94,102,72,'#7d5a4c',6)});R(c,0,gy-118,W,10,'#f5d58a');
  each(390,x=>{R(c,x+70,gy-296,74,96,'#f5d58a',6);R(c,x+77,gy-289,60,82,'#9cc9e8',3);dome(c,x+107,gy-207,34,'#5fa055',42);O(c,x+122,gy-268,9,'#ffd23f');glow(c,x+250,gy-236,60,'255,225,150',.6);dome(c,x+250,gy-228,17,'#c99a3f',20)})}
 else if(kind=='classroom'){R(c,0,gy-100,W,100,'#bcd1a4');R(c,0,gy-106,W,8,'#8a5f3e');
  each(460,(x,i)=>{R(c,x+20,gy-290,112,140,'#8a5f3e',6);R(c,x+28,gy-282,96,124,'#bfe0f5',2);O(c,x+76,gy-178,40,'#5fa055',24);S(c,'#8a5f3e',5,x+76,gy-282,x+76,gy-158);S(c,'#8a5f3e',5,x+28,gy-222,x+124,gy-222);
   R(c,x+240,gy-260,80,58,'#fff',4);R(c,x+247,gy-253,66,44,['#ffd23f','#ff7a45','#35a7d0'][wrapAt(i,3)],3);text(c,['ABC','HI!','123'][wrapAt(i,3)],x+280,gy-231,18,'#fff',60)})}
 else if(kind=='library'){each(150,(x,i)=>{R(c,x+4,gy-290,132,290,'#4a2f1f');for(let j=0;j<6;j++){const y=gy-278+j*46;R(c,x+10,y,120,36,'#2f1d12');let bx=x+13,n=(i*31+j*7)&1023;while(bx<x+122){n=(n*37+11)%101;const bw=6+n%6,bh=22+n%13;R(c,bx,y+36-bh,bw-1.4,bh,['#8f3b3b','#2f5d6b','#b08442','#4f6b3f','#6b4a7a','#c9b79a'][n%6]);bx+=bw}}
    c.strokeStyle='#a5764e';c.lineWidth=10;c.beginPath();c.arc(x+145,gy-300,72,Math.PI,TAU);c.stroke();R(c,x+138,gy-300,12,300,'#a5764e')})}
 else if(kind=='museum'){R(c,0,gy-90,W,90,'#e8dcc4');R(c,0,gy-96,W,8,'#c9a227');each(340,x=>{R(c,x+20,gy-340,30,250,'#e8dcc4',3);R(c,x+12,gy-348,46,16,'#d8c8a8',3);R(c,x+12,gy-104,46,16,'#d8c8a8',3);for(const d of[27,35,43])R(c,x+d,gy-330,2,222,'#c9b890')})}
 if(ceil>0&&kind!='metro'){R(c,0,0,W,ceil*.55,dark(wall[1],.45));R(c,0,ceil*.55,W,8,dark(wall[1],.6));each(260,x=>{S(c,dark(wall[1],.65),3,x+130,ceil*.55,x+130,ceil*.55+26);glow(c,x+130,ceil*.55+44,70,'255,235,170',.55);dome(c,x+130,ceil*.55+44,26,'#4a5070',20);O(c,x+130,ceil*.55+45,14,'#fff2b8',5)})}
}
/* sky or wall, distant view, middle layer, landmark and weather */
function backdrop(c,s,env,tint){
 const sc=sceneOf(s),k=KIND[sc.kind],{W,H,gy,cam,t}=env;
 if(k.indoor)indoor(c,env,sc,tint);else outdoor(c,env,sc,k,tint);
 if(sc.lm){const size=Math.min(k.indoor&&!env.still?1.12:1.45,Math.max(.62,Math.min((gy-22)/330,W/(W<600?395:520))));
  const par=Math.min(.24,W*.34/(env.span||2000)),x=W*(W<600?.53:env.still?.5:.68)-cam*par;
  c.save();c.translate(x,gy-(k.indoor?2:6));c.scale(size,size);LM[sc.lm](c,t,s.sign,sc.emoji);
  c.restore()}
 if(sc.sky=='night'){c.fillStyle='rgba(20,14,70,.14)';c.fillRect(0,gy-220,W,220)}
}
/* things that float in front of everything: snow, leaves, butterflies, mist */
function weather(c,s,env){
 const sc=sceneOf(s),{W,gy,cam,t}=env;if(!t)return;
 if(sc.kind=='snow'||sc.sky=='winter')for(let i=0;i<46;i++){const x=wrapAt(i*131+Math.sin((t+i*30)/40)*18-cam*.5,W),y=wrapAt(i*67+t*(.6+(i%4)*.2),gy);O(c,x,y,1.4+(i%3),'rgba(255,255,255,.9)')}
 else if(sc.kind=='jungle')for(let i=0;i<5;i++){const x=wrapAt(i*233+Math.sin((t+i*70)/55)*60-cam*.6,W),y=gy-70-((i*47)%130)-Math.sin((t+i*33)/23)*24,f=Math.abs(Math.sin(t/5+i))*.8+.2,col=['#ffb22e','#4cc9f0','#ff5d8f','#ffd23f','#b388eb'][i];O(c,x-6*f,y-3,6*f,col,7);O(c,x+6*f,y-3,6*f,col,7);S(c,INK,2,x,y-7,x,y+4)}
 else if(sc.kind=='park'&&sc.lm!='moher')for(let i=0;i<9;i++){const x=wrapAt(i*173+t*(.5+(i%3)*.2)-cam,W),y=wrapAt(i*89+t*(.45+(i%2)*.2),gy),a=(t+i*40)/22;c.save();c.translate(x+Math.sin(a)*10,y);c.rotate(a);O(c,0,0,5,i%2?'rgba(232,170,60,.85)':'rgba(140,190,80,.85)',2.6);c.restore()}
}

/* ===== ground (world space, ground at y=0) ===== */
function ground(c,s,x0,x1,depth,t){
 const sc=sceneOf(s),f=KIND[sc.kind].floor,w=x1-x0,each=(step,fn)=>{for(let i=Math.floor(x0/step)-1;i*step<x1+step;i++)fn(i*step,i)};
 const fill=(a,b)=>{c.fillStyle=vgrad(c,0,depth,a,b);c.fillRect(x0,0,w,depth)};
 if(f=='tiles'){fill('#cdd2e0','#9ea5ba');R(c,x0,0,w,5,'#eef1f8');for(const y of[22,52,90,140])if(y<depth)R(c,x0,y,w,1.6,'#aeb5c9');each(90,(x,i)=>{S(c,'#aeb5c9',1.6,x,5,x-24,depth);P(c,'rgba(255,255,255,.35)',x+22,8,x+44,8,x+30,30,x+8,30)})}
 else if(f=='platform'){fill('#8b8f9e','#565a6c');R(c,x0,0,w,7,'#f1ede2');R(c,x0,12,w,12,'#ffd23f');each(20,x=>O(c,x+10,18,3,'#d9ad16'));each(160,x=>R(c,x,28,2,depth-28,'#6b6f80'));const warn=/SUBWAY/.test(s.sign)?'STAND CLEAR':'MIND THE GAP';text(c,warn,150,48,15,'#f1ede2');text(c,warn,1150,48,15,'#f1ede2')}
 else if(f=='wood'){fill('#a9764e','#6f4a30');R(c,x0,0,w,5,'#d2a175');for(let y=18,j=0;y<depth;y+=20,j++){R(c,x0,y,w,2,'#7c5236');each(130,x=>R(c,x+(j%3)*43,y-18,2,18,'#7c5236'))}}
 else if(f=='carpet'){fill('#9b3f52','#6e2b3b');R(c,x0,0,w,6,'#f5d58a');R(c,x0,26,w,3,'#f5d58a');each(70,x=>{P(c,'rgba(245,213,138,.35)',x+35,42,x+47,54,x+35,66,x+23,54);O(c,x,78,4,'rgba(245,213,138,.3)')})}
 else if(f=='terracotta'){fill('#c9744a','#93502f');R(c,x0,0,w,5,'#e9a176');for(let y=28;y<depth;y+=30)R(c,x0,y,w,2,'#a55c38');each(54,x=>S(c,'#a55c38',2,x,4,x-18,depth))}
 else if(f=='pavement'){fill('#b9bcc8','#8d91a0');R(c,x0,0,w,5,'#e2e4ec');each(64,x=>S(c,'#9fa3b3',1.6,x,5,x-6,30));R(c,x0,30,w,9,'#d8dae2');R(c,x0,39,w,6,'#7d8190');if(depth>45){R(c,x0,45,w,depth-45,'#4f5263');each(120,x=>R(c,x,70,58,6,'#f4f1e8',2))}}
 else if(f=='quay'){fill('#a79d8e','#6f675c');R(c,x0,0,w,8,'#d8cfbd');for(let y=30,j=0;y<depth;y+=26,j++){R(c,x0,y,w,2,'#857c6e');each(70,x=>R(c,x+(j%2)*35,y-24,2,24,'#857c6e'))}}
 else if(f=='cobble'){fill('#a99784','#776656');R(c,x0,0,w,4,'#c9b7a2');for(let y=13,j=0;y<depth;y+=17,j++)each(28,x=>O(c,x+(j%2)*14,y,12,j%2?'#b8a794':'#a18f7c',6.6))}
 else if(f=='grass'){fill('#8a6a45','#5f4630');R(c,x0,0,w,26,'#6fb04f');R(c,x0,0,w,7,'#8fd060');each(18,(x,i)=>{const h=5+wrapAt(i*7,6);P(c,'#8fd060',x,3,x+3,-h,x+6,3);P(c,'#5f9a44',x+8,26,x+14,26+wrapAt(i*5,9),x+18,26)});each(96,(x,i)=>{O(c,x+30,48+wrapAt(i*13,34),9,'#7a5c3c',5);if(i%2)O(c,x+70,15,3,'#ffd23f'),O(c,x+76,12,3,'#fff')})}
 else if(f=='sand'){fill('#f5dca4','#d8b272');R(c,x0,0,w,6,'#ffedc2');each(46,(x,i)=>{Q(c,'#e3c184',2,x,20+wrapAt(i*11,28),x+12,14+wrapAt(i*11,28),x+26,20+wrapAt(i*11,28));O(c,x+32,56+wrapAt(i*17,30),2.4,'#c99a5c')})}
 else if(f=='snow'){fill('#f4f9ff','#c3d6ee');R(c,x0,0,w,7,'#fff');each(40,(x,i)=>{O(c,x+14,22+wrapAt(i*13,40),7,'#dbe8f8',3);O(c,x+30,10+wrapAt(i*7,22),1.6,'#fff')})}
 else if(f=='gravel'||f=='earth'){const e=f=='earth';fill(e?'#c9825c':'#a89a86',e?'#8a4f38':'#6f6355');R(c,x0,0,w,5,e?'#e5a57e':'#c9bca6');each(22,(x,i)=>{O(c,x+6,13+wrapAt(i*13,50),4,e?'#b46d4a':'#8d806e',2.6);O(c,x+16,30+wrapAt(i*29,48),2.6,e?'#dc9a72':'#c2b49e')})}
}

/* ===== decorative props (world space, feet on the ground, never solid) ===== */
function prop(c,name,x,z,t){
 c.save();c.translate(x,0);c.scale(z,z);
 const F={
  tree(){R(c,-5,-52,10,52,'#85603f',3);O(c,0,-74,30,'#57a052',28);O(c,-19,-58,19,'#57a052');O(c,20,-60,20,'#57a052');O(c,-7,-86,13,'#74b964');O(c,13,-70,6,'#74b964')},
  pine(){R(c,-4,-16,8,16,'#7a543a');for(let k=0;k<3;k++)P(c,'#3f7a5c',-26+k*5,-14-k*22,0,-50-k*22,26-k*5,-14-k*22)},
  bush(){O(c,-12,-12,15,'#4f9450',13);O(c,8,-17,19,'#62a85a',17);O(c,22,-9,12,'#4f9450',10);O(c,4,-24,6,'#80bf6c')},
  flowers(){for(let i=0;i<5;i++){const px=-22+i*11,h=12+(i*7)%10,sw=Math.sin(t/30+i)*1.5;S(c,'#4f8a44',2,px,0,px+sw,-h);O(c,px+sw,-h,4.4,['#ff6f91','#ffd23f','#fff','#b388eb','#ff924c'][i]);O(c,px+sw,-h,1.6,'#e8a33d')}},
  rock(){dome(c,0,0,24,'#9a93a0',17);dome(c,16,0,14,'#aea7b4',11);dome(c,-6,-6,9,'#b9b3c0',7)},
  palm(){Q(c,'#a57c55',8,0,0,-10,-46,10,-88);palmTop(c,10,-88,'#45995a',1);O(c,8,-82,5,'#8a6238');O(c,15,-84,4.5,'#9a6f42')},
  cactus(){R(c,-7,-62,14,62,'#4f8f5a',7);S(c,'#4f8f5a',9,-6,-30,-20,-32,-20,-46);S(c,'#4f8f5a',9,6,-40,19,-42,19,-56);O(c,0,-62,4,'#ff8fab')},
  streetlamp(){R(c,-3,-108,6,108,'#3f4560',2);R(c,-9,-6,18,6,'#3f4560',2);glow(c,0,-114,34,'255,230,160',.6);R(c,-8,-124,16,18,'#ffe9a8',5);P(c,'#3f4560',-12,-124,12,-124,6,-132,-6,-132)},
  trafficlight(){R(c,-3,-78,6,78,'#4a4f66');R(c,-11,-118,22,44,'#2b2f45',6);const k=Math.floor(t/120)%2;O(c,0,-108,6,k?'#5a2a30':'#ff5050');O(c,0,-96,6,'#5a4a20');O(c,0,-84,6,k?'#4cd964':'#23472e')},
  hydrant(){R(c,-9,-30,18,30,'#d0453c',5);dome(c,0,-29,10,'#d0453c',8);R(c,-14,-22,28,7,'#b5362f',3);O(c,0,-18,4,'#e8786f')},
  postbox(){R(c,-13,-52,26,52,'#c8202c',5);dome(c,0,-51,13,'#c8202c',9);R(c,-8,-42,16,3.4,INK,1);R(c,-13,-6,26,6,'#242833')},
  bench(){R(c,-30,-22,60,7,'#a5764e',3);R(c,-30,-40,60,6,'#a5764e',3);R(c,-30,-31,60,5,'#b9875a',2);for(const px of[-25,21]){R(c,px,-42,4,42,'#3f4560',1.5)}},
  bin(){R(c,-12,-32,24,32,'#4a5578',5);R(c,-14,-37,28,7,'#3b4560',3);for(const px of[-6,0,6])R(c,px-1,-27,2,22,'#6b7699')},
  plant(){P(c,'#b5654a',-14,-24,14,-24,10,0,-10,0);R(c,-16,-28,32,6,'#c97a5c',3);for(const[a,l]of[[-1,30],[-.45,40],[.1,44],[.55,36],[1.05,28]]){c.save();c.translate(0,-26);c.rotate(a);O(c,0,-l/2,6,'#4f9a58',l/2);c.restore()}},
  trolley(){S(c,'#8b93ab',4,-20,-6,-20,-48,-30,-56);S(c,'#8b93ab',4,-20,-10,26,-10);R(c,-16,-32,34,20,'#d1495b',4);R(c,-10,-48,26,16,'#2a9d8f',4);O(c,-16,-4,5,INK);O(c,22,-4,5,INK)},
  stanchion(){for(const px of[-26,26]){S(c,'#c9a227',4,px,0,px,-40);O(c,px,-42,5,'#e8c04a');R(c,px-8,-4,16,4,'#c9a227',2)}Q(c,'#c1334a',5,-26,-36,0,-20,26,-36)},
  screen(){R(c,-3,-54,6,54,'#6b7391');R(c,-28,-92,56,40,'#2b3166',5);for(let i=0;i<3;i++){R(c,-22,-85+i*10,28,4,'#ffd23f',1);R(c,12,-85+i*10,10,4,'#7ddc8a',1)}R(c,-14,-4,28,4,'#4a5070',2)},
  poster(){R(c,-24,-96,48,62,'#3b4560',4);R(c,-20,-92,40,54,'#bfe0f5',2);dome(c,-4,-40,20,'#5fa055',26);O(c,9,-76,8,'#ffd23f');R(c,-18,-4,4,4,'#3b4560');S(c,'#3b4560',4,-14,-34,-14,0);S(c,'#3b4560',4,14,-34,14,0)},
  mapstand(){R(c,-3,-42,6,42,'#4a5070');R(c,-26,-90,52,50,'#f4f1e8',5);S(c,'#d0142c',3,-20,-52,-6,-68,8,-60,20,-80);S(c,'#2b5d9c',3,-20,-78,-2,-72,6,-50,20,-48);S(c,'#2a9d5f',3,-12,-84,-10,-46);for(const[a,b]of[[-6,-68],[8,-60],[-11,-74]])O(c,a,b,2.6,'#fff'),ring(c,a,b,2.6,INK,1)},
  table(){S(c,'#5a3f2c',5,0,0,0,-30);R(c,-12,-4,24,4,'#5a3f2c',2);blob(c,0,-32,28,'#c69a6d',5);R(c,-14,-47,10,12,'#fff',3);ring(c,-3,-41,4,'#fff',2);dome(c,12,-36,10,'#e8b04a',8);for(const px of[-42,42]){const d=px<0?1:-1;S(c,'#8a5a38',5,px,0,px,-24,px+d*16,-24,px+d*16,0);S(c,'#8a5a38',5,px,-24,px-d*3,-50)}},
  chalk(){P(c,'#8a5f3e',-22,0,-16,-54,16,-54,22,0,16,0,13,-8,-13,-8,-16,0);R(c,-15,-49,30,38,'#2f4a40',2);text(c,'MENU',0,-40,10,'#fff',26);for(let i=0;i<3;i++)R(c,-10,-31+i*7,20,2,'#cfe8da')},
  barrel(){barrelShape(c,-19,-46,38,46)},
  sofa(){R(c,-40,-44,80,30,'#2f6b6b',10);R(c,-48,-32,16,26,'#3a8080',7);R(c,32,-32,16,26,'#3a8080',7);R(c,-34,-24,68,14,'#4a9a9a',5);for(const px of[-38,34])R(c,px,-8,5,8,'#5a3f2c')},
  lamp(){S(c,'#8a6a2f',4,0,0,0,-74);R(c,-12,-4,24,4,'#8a6a2f',2);glow(c,0,-78,40,'255,225,150',.55);P(c,'#f5d58a',-18,-68,18,-68,10,-92,-10,-92)},
  globe(){R(c,-14,-5,28,5,'#6b4a35',2);S(c,'#6b4a35',5,0,-4,0,-20);blob(c,0,-38,18,'#5fb0d8');O(c,-6,-42,8,'#6fb04f',6);O(c,8,-32,6,'#6fb04f',5);Q(c,'#c9a227',3,-18,-52,-28,-30,0,-18)},
  shelf(){R(c,-30,-74,60,74,'#8a5f3e',3);for(let j=0;j<3;j++){R(c,-26,-70+j*23,52,19,'#5a3a26');for(let i=0;i<6;i++)R(c,-24+i*8.4,-70+j*23+19-(11+(i*5+j)%7),6.6,11+(i*5+j)%7,['#d1495b','#2a9d8f','#e8a33d','#5b6ee1','#f4ead2','#8ac249'][(i+j*2)%6])}},
  deskset(){R(c,-34,-36,68,7,'#8a5f3e',3);S(c,'#5a3a26',5,-28,-30,-28,0);S(c,'#5a3a26',5,28,-30,28,0);R(c,-20,-44,26,8,'#f7ecd0',2);S(c,'#c9a227',3,18,-36,18,-58,10,-62);glow(c,8,-56,22,'255,230,160',.7);dome(c,8,-58,10,'#2f7d5a',8)},
  statue(){R(c,-18,-40,36,40,'#d8c8a8',3);R(c,-22,-46,44,8,'#c9b890',3);c.fillStyle='#eee9df';c.beginPath();c.moveTo(-20,-46);c.quadraticCurveTo(-18,-66,-5,-67);c.lineTo(-4,-74);c.lineTo(5,-74);c.lineTo(6,-67);c.quadraticCurveTo(19,-66,21,-46);c.closePath();c.fill();c.strokeStyle='#b4ac9c';c.lineWidth=1.4;c.stroke();blob(c,0,-81,9,'#eee9df',11);dome(c,0,-83,11,'#cfc8ba',10);O(c,-3,-80,1.3,'#8f8778');O(c,4,-80,1.3,'#8f8778');Q(c,'#b4ac9c',1.2,-2,-75,1,-74,3,-75)},
  duck(){O(c,0,-12,17,'#fff',11);blob(c,13,-26,8,'#fff');P(c,'#ff9f1c',20,-28,30,-25,20,-22);O(c,15,-28,1.6,INK);Q(c,'#dfe4ee',3,-10,-15,0,-8,10,-14);S(c,'#ff9f1c',3,-3,-3,-3,0,2,0);S(c,'#ff9f1c',3,7,-3,7,0,12,0)},
  bike(){ring(c,-22,-17,16,INK,3.6);ring(c,22,-17,16,INK,3.6);S(c,'#e8474f',4,-22,-17,-6,-40,14,-40,2,-17,-22,-17);S(c,'#e8474f',4,-6,-40,2,-17);S(c,'#e8474f',4,22,-17,12,-48,18,-50);R(c,-13,-46,14,5,INK,2)},
  parasol(){S(c,'#c9cfdb',4,0,0,8,-74);c.save();c.translate(8,-74);dome(c,0,0,36,'#e8474f',22);dome(c,0,0,24,'#fff',22);dome(c,0,0,11,'#e8474f',22);c.restore();R(c,14,-6,34,6,'#4cc9f0',3)},
  shell(){dome(c,0,0,13,'#ffb3a0',13);for(const a of[-1,-.5,0,.5,1])S(c,'#e08a78',1.6,0,-1,a*11,-11+Math.abs(a)*4);O(c,26,-4,6,'#fff3e0',4)},
  crab(){const k=Math.sin(t/14)*3;c.translate(k,0);for(const d of[-1,1]){for(let i=0;i<3;i++)S(c,'#c1453c',2.4,d*(5+i*3),-7,d*(14+i*3),-9+i*3,d*(16+i*3),0);S(c,'#c1453c',3.4,d*9,-12,d*17,-20);O(c,d*18,-23,5,'#e8574c')}O(c,0,-10,13,'#e8574c',8);for(const d of[-4,4]){S(c,'#c1453c',2,d,-15,d,-20);O(c,d,-21,2.4,'#fff');O(c,d,-21,1.2,INK)}},
  bucket(){P(c,'#2e7fd6',-12,-22,12,-22,8,0,-8,0);Q(c,'#c9cfdb',2.4,-12,-22,0,-38,12,-22);S(c,'#e8474f',4,18,0,28,-20);R(c,24,-30,10,12,'#e8474f',3)},
  basket(){dome(c,0,-18,20,'#e8a33d',12);for(const[a,b,col]of[[-9,-23,'#e8474f'],[2,-27,'#ffd23f'],[11,-22,'#8ac249'],[-1,-20,'#ff924c']])O(c,a,b,7,col);P(c,'#a5764e',-24,-20,24,-20,17,0,-17,0);for(let y=-14;y<0;y+=6)S(c,'#8a5f3e',1.6,-21,y,21,y)},
  snowman(){blob(c,0,-18,18,'#fff');blob(c,0,-44,13,'#fff');O(c,-4,-48,1.8,INK);O(c,5,-48,1.8,INK);P(c,'#ff8c1a',1,-44,14,-42,1,-40);R(c,-13,-36,26,5,'#e8474f',2);for(const y of[-24,-14])O(c,0,y,2,INK);R(c,-9,-66,18,13,'#2b2f45',2);R(c,-13,-55,26,4,'#2b2f45',2)},
  signpost(){R(c,-3,-70,6,70,'#8a5f3e');P(c,'#c99560',-2,-70,30,-70,38,-62,30,-54,-2,-54);P(c,'#b5804c',2,-48,-26,-48,-34,-41,-26,-34,2,-34)}
 };
 if(F[name])F[name]();c.restore()}
const propNames=s=>KIND[sceneOf(s).kind].props;

/* ===== solid obstacles: they fill their box exactly ===== */
function frame(c,x,y,w,h,f,r){R(c,x,y,w,h,INK,r+1.5);R(c,x+2,y+2,w-4,h-4,f,r)}
function barrelShape(c,x,y,w,h){frame(c,x,y,w,h,'#a5693a',9);for(let k=1;k<4;k++)R(c,x+k*w/4,y+3,1.6,h-6,'#8a5630');for(const q of[.18,.72])R(c,x+2,y+h*q,w-4,5,'#4f5263');R(c,x+5,y+5,4,h-10,'rgba(255,255,255,.22)',2)}
function obstacle(c,s,b){
 const kind=KIND[sceneOf(s).kind].ob,{x,y,w,h}=b;
 O(c,x+w/2,0,w*.62,'rgba(20,14,50,.25)',5);
 if(kind=='case'){const lower=Math.round(h*.56);frame(c,x+w*.14,y+4,w*.72,h-lower,'#2a9d8f',6);S(c,INK,3,x+w*.36,y+4,x+w*.36,y+1.5,x+w*.64,y+1.5,x+w*.64,y+4);
  frame(c,x,y+h-lower,w,lower,'#d1495b',6);for(const q of[.24,.7])R(c,x+w*q,y+h-lower+2,w*.07,lower-4,'#a53247');R(c,x+w*.36,y+h-lower*.68,w*.28,lower*.3,'#f4d35e',3);R(c,x+5,y+h-lower+5,w*.14,3,'rgba(255,255,255,.45)')}
 else if(kind=='crate'){frame(c,x,y,w,h,'#c08a52',3);R(c,x+6,y+6,w-12,h-12,'#a8743e',2);S(c,'#d8a56a',5,x+8,y+h-8,x+w-8,y+8);S(c,'#d8a56a',5,x+8,y+8,x+w-8,y+h-8);R(c,x+2,y+2,w-4,4,'#dcae74');for(const a of[5,w-5])for(const d of[5,h-5])O(c,x+a,y+d,1.8,INK)}
 else if(kind=='barrel')barrelShape(c,x,y,w,h);
 else if(kind=='rock'){const shape=()=>{c.beginPath();c.moveTo(x,y+h);c.lineTo(x,y+h*.5);c.lineTo(x+w*.1,y+h*.2);c.lineTo(x+w*.34,y);c.lineTo(x+w*.6,y+h*.09);c.lineTo(x+w*.78,y+h*.04);c.lineTo(x+w*.94,y+h*.32);c.lineTo(x+w,y+h*.66);c.lineTo(x+w,y+h);c.closePath()};
  shape();c.fillStyle='#9b8d80';c.fill();c.save();c.clip();P(c,'#bcae9e',x,y+h*.5,x+w*.1,y+h*.2,x+w*.34,y,x+w*.6,y+h*.09,x+w*.42,y+h*.46,x+w*.16,y+h*.6);P(c,'#7d7068',x+w*.6,y+h*.09,x+w*.94,y+h*.32,x+w,y+h*.66,x+w,y+h,x+w*.56,y+h,x+w*.68,y+h*.52);
  for(const[a,d,r]of[[.3,.04,.2],[.52,.08,.17],[.74,.08,.14]])O(c,x+w*a,y+h*d,w*r,'#6c9c4f',h*.13);c.restore();shape();c.strokeStyle=INK;c.lineWidth=2.4;c.lineJoin='round';c.stroke();S(c,'#5f544d',1.8,x+w*.42,y+h*.46,x+w*.5,y+h*.68,x+w*.44,y+h*.86)}
 else if(kind=='cooler'){frame(c,x,y+h*.22,w,h*.78,'#2e7fd6',7);frame(c,x,y,w,h*.3,'#f4f7fc',6);R(c,x+w*.34,y+h*.22,w*.32,6,'#c9d2e2',2);R(c,x+6,y+h*.42,w-12,4,'rgba(255,255,255,.5)',2);text(c,'★',x+w/2,y+h*.68,Math.min(18,h*.34),'#ffd23f')}
 else if(kind=='books'){const n=Math.max(3,Math.round(h/14)),bh=h/n,cols=['#d1495b','#2a9d8f','#e8a33d','#5b6ee1','#8d5a9c'];for(let i=0;i<n;i++){const d=i%2?3:0;frame(c,x+d,y+i*bh,w-3,bh+.5,cols[(i+n)%5],2);R(c,x+w-12-d,y+i*bh+3,6,bh-6,'#f7ecd0')}}
 else{frame(c,x,y,w,h,'#eaf5ff',10);for(const q of[.34,.67]){S(c,'#b9d4ee',2,x+4,y+h*q,x+w-4,y+h*q)}S(c,'#b9d4ee',2,x+w*.5,y+4,x+w*.5,y+h*.34);S(c,'#b9d4ee',2,x+w*.3,y+h*.34,x+w*.3,y+h*.67);S(c,'#b9d4ee',2,x+w*.68,y+h*.67,x+w*.68,y+h-4)}
}
/* the barrier that can only be passed crouching: it fills its box and hangs from above */
function barrier(c,b,top){
 const{x,y,w,h}=b;
 for(const px of[x+14,x+w-14]){S(c,INK,6,px,top,px,y+4);S(c,'#aab2c9',2.6,px,top,px,y+4)}
 frame(c,x,y,w,h,'#c43d36',8);R(c,x+6,y+6,w-12,h-32,'#a8302b',5);
 for(const a of[10,w-10])for(const d of[10,h-36])O(c,x+a,y+d,2.4,'#f4d35e');
 c.save();c.beginPath();c.rect(x+2,y+h-22,w-4,20);c.clip();R(c,x,y+h-22,w,22,'#ffd23f');for(let k=-20;k<w+20;k+=22)P(c,INK,x+k,y+h,x+k+11,y+h,x+k+23,y+h-22,x+k+12,y+h-22);c.restore();
 text(c,'AGACHE',x+w/2,y+h-76,18,'#fff',w-12);arrow(c,x+w/2,y+h-46,13,Math.PI/2,'#fff')}

/* ===== signboard, word cards and labels ===== */
function sign(c,s,x,y,maxW,hang){
 const sc=sceneOf(s),board=sc.kind=='terminal'||sc.kind=='metro',font=board?'"Courier New",monospace':FONT;
 const palette={terminal:['#14183a','#ffc83d'],metro:['#1c2f8c','#ffffff'],city:['#1f3a5f','#ffffff'],river:['#0b4f6c','#ffffff'],park:['#2d5a2d','#ffffff'],jungle:['#2d5a2d','#ffffff'],mountain:['#4a3f5c','#ffffff'],beach:['#0e7c86','#ffffff'],market:['#2f6f3e','#ffffff'],desert:['#3b2a5a','#ffe9c7'],snow:['#2b4f8c','#ffffff'],cafe:['#5a3a24','#ffe9c7'],pub:['#3a2418','#ffe9a8'],hotel:['#3b2a4a','#f5d58a'],classroom:['#2f4f2f','#ffffff'],library:['#24140c','#f5d58a'],museum:['#2a1a22','#f5d58a'],tapas:['#7a2f22','#ffe9c7'],tropical:['#2d5a2d','#ffffff'],outback:['#7a3b22','#ffe9c7'],plaza:['#1f3a5f','#ffffff']}[sc.kind];
 let lines=(s.p||s.sign).split(/\s{2,}/);if(lines.length>2){const rest=lines.slice(1);lines=[lines[0]];for(let i=0;i<rest.length;i+=2)lines.push(rest.slice(i,i+2).join('  ·  '))}const px=23;c.font='bold '+px+'px '+font;
 const tw=Math.max(...lines.map(l=>c.measureText(l).width)),w=Math.min(maxW,Math.max(190,tw+44)),h=lines.length*30+22;
 const post=hang!=null?[y,hang]:[y+h,0];
 for(const q of[.18,.82]){S(c,INK,7,x+w*q,post[0]+(hang!=null?2:-2),x+w*q,post[1]);S(c,hang!=null?'#aab2c9':'#8b93ab',3.4,x+w*q,post[0],x+w*q,post[1])}
 R(c,x+5,y+7,w,h,'rgba(20,14,50,.28)',12);R(c,x-3,y-3,w+6,h+6,INK,14);R(c,x,y,w,h,palette[0],11);
 c.strokeStyle=palette[1];c.lineWidth=2.4;c.beginPath();c.roundRect(x+6,y+6,w-12,h-12,7);c.stroke();
 lines.forEach((l,i)=>text(c,l,x+w/2,y+27+i*30,i?px-3:px,palette[1],w-26,font))}
/* a rounded label with an optional little tail pointing down */
function chip(c,label,x,y,px,bg,fg,line,tail){
 c.font='bold '+px+'px '+FONT;const w=Math.max(px*4.4,c.measureText(label).width+px*1.4),h=px+16,l=x-w/2,top=y-h/2;
 R(c,l+2,top+5,w,h,'rgba(20,14,50,.22)',h/2.4);
 if(line)R(c,l-3,top-3,w+6,h+6,line,h/2.2);
 if(tail){P(c,line||bg,x-10,top+h+2,x+10,top+h+2,x,top+h+13)}
 R(c,l,top,w,h,bg,h/2.4);if(tail)P(c,bg,x-6,top+h-1,x+6,top+h-1,x,top+h+7);
 text(c,label,x,y+1,px,fg)}
function word(c,label,x,y,t){
 glow(c,x,y,46,'255,214,90',.55);
 chip(c,label,x,y,19,'#fffdf5','#14183a','#ff9f1c',true);
 if(t)for(let i=0;i<3;i++){const a=t/26+i*2.1,px=x+Math.cos(a)*(34+label.length*4),py=y+Math.sin(a*1.3)*24,r=2.4+Math.sin(a*3)*1.4;P(c,'#fff',px,py-r*2,px+r*.6,py-r*.6,px+r*2,py,px+r*.6,py+r*.6,px,py+r*2,px-r*.6,py+r*.6,px-r*2,py,px-r*.6,py-r*.6)}}

/* ===== small pictures used on the screens ===== */
function postcard(c,s,tint,w,h,k){
 const env={W:w,H:h,gy:h*.9,cam:0,t:0,k,still:true};
 c.save();c.beginPath();c.rect(0,0,w,h);c.clip();backdrop(c,s,env,tint);
 c.translate(0,env.gy);ground(c,s,0,w,h-env.gy,0);c.restore()}

const indoors=s=>!!KIND[sceneOf(s).kind].indoor;
return{person,player,heroes:HEROES,setHero,heroBust,flagImg,npc,bust,backdrop,weather,ground,prop,propNames,indoors,obstacle,barrier,sign,chip,word,postcard,clear:()=>cache.clear(),setLang:l=>{painted=PAINTED[l]||{};cache.clear()}};
})();
