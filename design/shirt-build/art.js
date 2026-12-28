/* Titles printed like the club shirt: chunky letters bent between two waves, with worn ink. */
const INK='#f3ecdc',Z=200;
const rnd=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();
const wear=(q,w,h)=>{q.globalCompositeOperation='destination-out';for(let i=0;i<w*h/8500;i++){const x=rnd()*w,y=rnd()*h,k=rnd();q.globalAlpha=.15+rnd()*.3;q.fillRect(x,y,k<.7?1.5:2,k<.7?4+rnd()*12:2)}q.globalAlpha=1;q.globalCompositeOperation='source-over'};
const word=t=>{const c=document.createElement('canvas'),q=c.getContext('2d'),set=()=>{q.font='400 '+Z+'px "Bakbak One"';q.fillStyle=q.strokeStyle=INK;q.lineJoin='round';q.lineWidth=9;try{q.letterSpacing='3px'}catch{}};set();const m=q.measureText(t),h=Math.ceil(q.measureText('H').actualBoundingBoxAscent);c.width=Math.ceil(m.width)+12;c.height=h+14;set();q.fillText(t,6,h+7);q.strokeText(t,6,h+7);wear(q,c.width,c.height);return c};
/* pixel art: dotted shading, thick outlines, light top / mid left / dark right */
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,BY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],hex=(...a)=>a.map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
const [KO,CR,GO,OR]=hex('#0b0b0c','#f3ecdc','#ffc64a','#c4650f'),WT=hex('#fffaf0','#d9c7ff'),DT=hex('#1a1230','#37187a'),GT=hex('#fff3cf','#ffd878'),PL=hex('#a57cf7','#6d3ad6'),PR=hex('#4a1d9a','#2a1160'),GL=hex('#ffc64a','#ef9b35'),GR=hex('#b8641f','#7a3a1a');
const hash=(a,b)=>{const x=Math.sin(a*127.1+b*311.7)*43758.5;return x-Math.floor(x)};
const art=(c,w,h)=>{if(c.width!=w||c.height!=h){c.width=w;c.height=h}const g=c.getContext('2d'),im=g.createImageData(w,h),id=new Int16Array(w*h).fill(-1);
const P={w,h,id,set(X,Y,k,n){if(X<0||Y<0||X>=w||Y>=h)return;const i=Y*w+X;im.data[i*4]=k[0];im.data[i*4+1]=k[1];im.data[i*4+2]=k[2];im.data[i*4+3]=255;if(n!=null)id[i]=n},
pick(R,t,x,y){t=Math.max(0,Math.min(.999,t))*(R.length-1);const i=Math.floor(t);return R[i+((t-i)>(BY[(y&3)*4+(x&3)]+.5)/16?1:0)]},
/* a = half width, S = side height, b = height of one block in the side */
cube(cx,ty,a,S,b,T,L,R,n){for(let x=-a;x<=a;x++){const u=Math.abs(x)/2,t1=a-u;for(let y=Math.ceil(u);y<=t1+S;y++){const X=cx+x,Y=ty+y,v=y-t1,e=y<u+1||Math.abs(x)==a||Math.abs(v)<.7||(x==0&&v>=0)||(v>0&&(v%b)<1)||v>S-1;P.set(X,Y,e?KO:v<0?P.pick(T,y/a,X,Y):P.pick(x<0?L:R,v/S*.9,X,Y),n)}}},
tile(cx,ty,a,z,T){const q=Math.round(a*z);for(let x=-q;x<=q;x++){const u=Math.abs(x)/2;for(let y=Math.ceil(u);y<=q-u;y++){const X=cx+x,Y=ty+Math.round((a-q)/2)+y;P.set(X,Y,P.pick(T,y/q,X,Y))}}},
put(){g.putImageData(im,0,0)}};return P};
/* the logo's three cubes. They drop in and lock together once, then the circuit lines light up. */
const tri=(o,ms)=>{const{a,s,x,y}=o.tr,S=Math.round(a*1.12),w=4*a+7,gh=2*S+a+Math.round(a/2)+6,h=Math.ceil(y/s)+gh,c=o.tc;c.style.cssText=`width:${w*s}px!important;height:${h*s}px!important;left:${x}px!important;top:${y+gh*s-h*s}px!important`;const P=art(c,w,h),top=h-gh+2,cx=2*a+3,C=[[cx-a-1,top,220],[cx+a+1,top,360],[cx,top+S+Math.round(a/2)+2,0]];
const fall=(t0,d)=>{const t=(ms-t0)/400;if(t<=0)return null;if(t<1)return-Math.round(d*(1-t*t));const b=(t-1)/.45;return b<1?-Math.round(3*Math.sin(b*Math.PI)):0};
const at=C.map(([X,Y,t])=>{const f=fall(t,Y+a+S+4);return f==null?null:[X,Y+f]});
for(const q of at)if(q)for(let x=-a-2;x<=a+2;x++){const u=Math.max(0,Math.abs(x)-1)/2;for(let yy=Math.floor(u)-2;yy<=a-u+S+2;yy++)P.set(q[0]+x,q[1]+yy,CR)}
for(const q of at)if(q)P.cube(q[0],q[1],a,S,999,WT,PL,PR);
const lit=(ms-900)/650;if(lit>0){const run=(X,Y,t0,pts)=>{const L=[];pts=pts.map(([p,q])=>[X+p/98*a,Y+a+(q<0?q/113*a:q/113*S)]);for(let i=0;i<2;i++){const[p,q]=pts[i],[e,f]=pts[i+1],n=Math.max(Math.abs(e-p),Math.abs(f-q));for(let k=0;k<=n;k++)L.push([Math.round(p+(e-p)*k/n),Math.round(q+(f-q)*k/n),i])}const N=Math.floor(L.length*Math.max(0,Math.min(1,(lit-t0)*2)));for(const[p,q,i]of L.slice(0,N))P.set(p,q,i?GO:OR);return[L[0],N==L.length?L[L.length-1]:null,N]};
const dot=(p,k)=>{for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)P.set(p[0]+i,p[1]+j,k)};
for(const k of[-1,1]){const A=C[k<0?0:1],B=C[2],u=run(A[0],A[1],0,[[k*24,-66],[-k*47,-27],[-k*47,86]]);if(u[2])dot(u[0],OR);const v=run(B[0],B[1],.5,[[k*49,-85],[-k*47,-27],[-k*47,44]]);if(v[1])dot(v[1],GO)}}
P.put()};
const DONE=1600,snap=o=>{if(calm||o.sn){tri(o,o.sn=='run'?performance.now()-o.t0:DONE);return}o.sn='run';o.t0=performance.now()+250;const go=()=>{if(o.sn!='run')return;const t=performance.now()-o.t0;tri(o,Math.min(t,DONE));if(t<DONE)requestAnimationFrame(go);else o.sn='done'};go();setTimeout(()=>{if(o.sn=='run'){o.sn='done';tri(o,DONE)}},2600)};
/* checkers that become real blocks as they reach the numbers bar. Click one to mine it. */
const lift={},land=o=>{const m=innerWidth<=820,s=m?2:3,a=m?12:16,b=a,W=o.k.parentNode.clientWidth,H=o.k.parentNode.clientHeight,w=Math.ceil(W/s),h=Math.ceil(H/s),c=o.k;if(!W)return;c.style.cssText=`width:${w*s}px!important;height:${h*s}px!important`;
const z=c.parentNode.getBoundingClientRect(),bx=[o.c,...o.sec.querySelectorAll('.tx,.tx .btn')].map(e=>{const q=e.getBoundingClientRect();return[(q.left-z.left)/s-6,(q.right-z.left)/s+6,(q.bottom-z.top)/s+(e==o.c?1:6)]}),lim=X=>Math.max(0,...bx.map(q=>X+a>q[0]&&X-a<q[1]?q[2]:0));
const cells=[],SR=3,FR=3,n0=Math.ceil(w/a/2)+2;for(let n=SR+FR-1;n>=-1;n--)for(let q=-1;q<n0;q++){const cx=q*2*a+(n&1?a:0),ty=Math.round(h-a*.75-n*a/2),X=cx/w,key=n+'_'+q+(m?'m':'');if(n>=SR){const f=n-SR;if(hash(q+3,n)<.12+f*.2||ty+a*.2<lim(cx))continue;cells.push({flat:[.84,.6,.36][f],cx,ty,n});continue}
let up=Math.round(m?.9*Math.sin(X*8+1)+hash(q,n)*1.5-.6:1.1*Math.sin(X*10+.6)+Math.max(0,X-.6)*5+hash(q,n)*1.5-.7-n*.15);up=Math.max(0,Math.min(3,up));const zone=(W-1280)/2/s-8;if(W>=1560){const e=Math.min(cx,w-cx),f=1-e/zone;if(f>0)up=Math.max(up,Math.round((h*.84-a*3)/a*Math.pow(Math.min(1,f+.12),1.15)+hash(q,n)*1.6-.8))}while(up>0&&ty-up*b<lim(cx))up--;cells.push({cx,ty,n,up,key,au:hash(q+9,n+4)>.9,room:ty-up*b-lim(cx)})}
for(let i=cells.length;i--;){const e=cells[i];if(e.flat&&cells.some(q=>!q.flat&&q.up&&Math.abs(q.cx-e.cx)<a*1.5&&q.ty-q.up*b<e.ty+a))cells.splice(i,1)}
o.cells=cells;o.draw=()=>{const P=art(c,w,h);cells.forEach((e,i)=>{if(e.flat)return P.tile(e.cx,e.ty,a,e.flat,e.n&1?[CR,CR]:WT);const L=lift[e.key],v=L?Math.round(L.v*Math.min(b,Math.max(3,e.room))):0,H=e.up*b+v,G=e.au!=!!(L&&L.on);P.cube(e.cx,e.ty-H,a,H+b*2,b,G?GT:e.n&1?DT:WT,G?GL:PL,G?GR:PR,i)});P.put();o.id=P.id};o.draw();o.sc=s;o.aw=w};
/* The Boilermaker Special, pulling blocks. It rolls in once when you reach it, then stays parked. */
const RL=hex('#fff0c2','#ffc64a','#f59a3c','#c4650f'),BO=hex('#d9c7ff','#a57cf7','#6d3ad6','#37187a','#2a1160');
const loco=(turn)=>{const w=226,h=64,m=new Array(w*h).fill(null),pk=(R,t,x,y)=>{t=Math.max(0,Math.min(.999,t))*(R.length-1);const i=Math.floor(t);return R[i+((t-i)>(BY[(y&3)*4+(x&3)]+.5)/16?1:0)]};
const set=(x,y,k)=>{const Y=h-3-y;if(x>=0&&x<w&&Y>=0&&Y<h)m[Y*w+x]=k},box=(x0,x1,y0,y1,f)=>{for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)set(x,y,x==x0||x==x1||y==y0||y==y1?KO:typeof f=='function'?f(x,y):f)};
const wheel=(cx,r)=>{for(let x=-r;x<=r;x++)for(let y=-r;y<=r;y++){const d=Math.hypot(x,y);if(d>r+.3)continue;const an=Math.atan2(y,x)+turn/r,sp=Math.abs(Math.sin(an*(r>5?2:1)))*d<.8;set(cx+x,r+y,d>r-.8?KO:d>r-2.2?CR:d<1.3?GO:sp?CR:BO[4])}};
const E=136;/* engine starts here, cars behind it */
for(let i=0;i<3;i++){const x=6+i*43,cx=x+18,a=13,S=14,top=39+4,g=i==1;
for(let X=-a;X<=a;X++){const u=Math.abs(X)/2,t1=a-u;for(let y=Math.ceil(u);y<=t1+S;y++){const v=y-t1,e=y<u+1||Math.abs(X)==a||Math.abs(v)<.7||(X==0&&v>=0)||v>S-1;set(cx+X,top-y+1,e?KO:v<0?pk(g?GT:WT,y/a,cx+X,y):pk(X<0?(g?GL:PL):(g?GR:PR),v/S*.9,cx+X,y))}}
box(x,x+36,8,19,(X,Y)=>Y>16?CR:pk(BO,.55+(16-Y)/22,X,Y));wheel(x+8,4);wheel(x+28,4);for(let X=x+37;X<x+43;X++){set(X,10,CR);set(X,11,KO)}}
box(E+22,E+68,15,34,(x,y)=>pk(BO,(33-y)/20,x,y));for(const x of[E+36,E+51])for(let y=16;y<34;y++){set(x,y,GO);set(x+1,y,OR)}
box(E+28,E+34,34,39,(x,y)=>pk(RL,(39-y)/6,x,y));box(E+42,E+49,34,38,(x,y)=>pk(BO,(38-y)/7,x,y));
box(E+58,E+65,34,46,(x,y)=>pk(BO,.2+(x-E-58)/9,x,y));box(E+56,E+67,45,49,GO);
box(E+68,E+74,14,35,(x,y)=>pk(BO,.65+(x-E-68)/20,x,y));box(E+74,E+78,25,31,RL[0]);
box(E+2,E+23,12,42,(x,y)=>pk(BO,.25+(42-y)/50,x,y));box(E+7,E+18,25,36,(x,y)=>pk(RL,(36-y)/16,x,y));box(E-1,E+26,42,46,GO);
box(E+1,E+76,11,14,CR);for(let y=1;y<12;y++)for(let x=0;x<=13-y;x++)set(E+73+x,y,x==13-y||y==1||y==11?KO:(x+y)%3?GO:OR);
wheel(E+12,5);for(const x of[E+29,E+45])wheel(x,8);wheel(E+60,5);wheel(E+70,5);
const ry=8+Math.round(3*Math.sin(-turn/8)),rx=Math.round(3*Math.cos(turn/8));for(let x=E+29+rx;x<=E+45+rx;x++){set(x,ry,CR);set(x,ry-1,KO)}
const out=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=m[y*w+x];if(k)out.push(x,y,k);else if((x&&m[y*w+x-1])||(x<w-1&&m[y*w+x+1])||(y&&m[y*w+x-w])||(y<h-1&&m[y*w+x+w]))out.push(x,y,CR)}return{w,h,out,stack:E+61}};
const scenes=[],scene=(el,kind)=>{const o={sec:el,k:el.firstChild,kind,p:0,cells:[]};scenes.push(o);
o.lay=()=>{const m=innerWidth<=820,small=kind=='join',s=m||small?2:3,a=12,W=el.clientWidth;if(!W)return;const w=Math.ceil(W/s),up=small?68:m?78:84,h=up+(small?16:24);o.k.style.cssText=`width:${w*s}px!important;height:${h*s}px!important`;el.style.height=h*s+'px';
const cells=[],R=small?2:3;for(let n=0;n<=R;n++)for(let q=-1;q<w/a/2+1;q++)cells.push({cx:q*2*a+(n&1?a:0),ty:up+3+n*a/2,n,key:kind+n+'_'+q,au:hash(q+5,n+31+(small?9:0))>.88});
Object.assign(o,{cells,sc:s,aw:w,w,h,up,a});o.draw()};
o.draw=()=>{if(!o.w)return;const{w,h,up,a}=o,P=art(o.k,w,h),m=innerWidth<=820,join=location.hash=='#join',train=kind=='join'||!join,end=m?w-10:Math.round(w*(kind=='join'?.5:.5)+113);
if(kind=='foot'){const sr=m?50:66,sx=Math.min(Math.round(w*.84),w-sr-(m?6:16)),sy=up-4;for(let y=0;y<up;y++)for(let x=sx-sr;x<=sx+sr;x++)if(Math.hypot(x-sx,y-sy)<sr)P.set(x,y,P.pick(RL,(y-sy+sr)/sr*.92,x,y))}
if(train&&o.p>0){const x0=Math.round(-6+(end+6)*(1-(1-o.p)**3))-226,L=loco(x0),y0=up-L.h+1;
/* smoke trails behind while it moves and hangs above the stack once parked */
const back=5+26*(1-o.p);for(let i=0;i<4;i++){const cx=x0+L.stack-Math.round(i*back),cy=y0+7-i*3-(i?2:0),r=3+i*1.3;for(let y=-6;y<=6;y++)for(let x=-8;x<=8;x++)if(Math.hypot(x,y*1.25)<r&&(BY[((cy+y)&3)*4+((cx+x)&3)]+.5)/16<.85-i*.17)P.set(cx+x,cy+y,i==0?CR:WT[1])}
for(let i=0;i<L.out.length;i+=3)P.set(x0+L.out[i],y0+L.out[i+1],L.out[i+2])}
for(let x=0;x<w;x++){P.set(x,up-1,CR);P.set(x,up,KO);for(let y=up+1;y<up+9;y++)P.set(x,y,x%8<4&&y<up+3?OR:P.pick(DT,(y-up)/9,x,y))}
o.cells.forEach((e,i)=>{const L=lift[e.key],v=L?Math.round(L.v*4):0,G=e.au!=!!(L&&L.on);P.cube(e.cx,e.ty+2-v,a,a*3,a,G?GT:e.n&1?DT:WT,G?GL:PL,G?GR:PR,i)});P.put();o.id=P.id};
mine(o);let went=false;const go=()=>{if(went)return;went=true;if(calm){o.p=1;return o.draw()}const t0=performance.now(),f=()=>{if(o.p>=1)return;o.p=Math.min(1,Math.max(.001,(performance.now()-t0)/2600));o.draw();if(o.p<1)requestAnimationFrame(f)};f();setTimeout(()=>{if(o.p<1){o.p=1;o.draw()}},3600)};
const see=()=>{if(went)return;const q=el.getBoundingClientRect();if(q.height&&q.top+q.height*.45<innerHeight&&q.bottom>0&&(kind=='join'||location.hash!='#join'))go()};new IntersectionObserver(see,{threshold:.45}).observe(el);addEventListener('scroll',see,{passive:true});o.go=go;return o};
const mine=o=>{const hit=e=>{const q=o.k.getBoundingClientRect(),X=Math.floor((e.clientX-q.left)/o.sc),Y=Math.floor((e.clientY-q.top)/o.sc),i=o.id?.[Y*o.aw+X];return i>=0?o.cells[i]:null};
o.sec.addEventListener('pointermove',e=>{if(e.pointerType=='mouse')o.sec.style.cursor=!e.target.closest('a,p')&&hit(e)?'pointer':''});
o.sec.addEventListener('click',e=>{if(e.target.closest('a'))return;const x=hit(e);if(!x)return;const L=lift[x.key]||={v:0,on:false};L.on=!L.on;const f=L.v,t=L.on?1:0,t0=performance.now(),me=L.t=t0;if(calm){L.v=t;return o.draw()}const go=()=>{if(L.t!=me)return;const p=Math.min(1,(performance.now()-t0)/360),k=1+2.7*(p-1)**3+1.7*(p-1)**2;L.v=f+(t-f)*k;o.draw();if(p<1)requestAnimationFrame(go)};go()})};
/* rows: [{src,x,w,y,h,p}] in canvas pixels */
const bend=(c,rows,amp,t)=>{const g=c.getContext('2d'),W=c.width,st=Math.max(1,Math.round(W/1500));g.clearRect(0,0,W,c.height);for(const o of rows)for(let x=0;x<o.w;x+=st){const u=(o.x+x)/W,a=o.y+amp*Math.sin(u*o.f+o.p+t),b=o.y+o.h+amp*Math.sin(u*o.f*.86+o.p+1.3+t*1.15),sw=o.src.width/o.w;g.drawImage(o.src,x*sw,0,Math.min(st*sw,o.src.width-x*sw),o.src.height,Math.round(o.x)+x,a,st,b-a)}};
/* checkers under the titles */
const D={
/* Development: GitHub contributions, a week per column and a day per square, brighter on busier days. Numbers from contrib.mjs; phones show the latest 26 weeks */
commits(g,w,h){const m=w<=820,A=CONTRIB,all=Math.ceil(A.length/7),n=m?26:all,u=w/n,on=A.filter(Boolean).sort((a,b)=>a-b),q=[.25,.5,.8].map(f=>on[Math.floor(on.length*f)]),p=m?1.5:2.5;A.forEach((v,i)=>{const c=Math.floor(i/7)-(all-n);if(c<0)return;const x=Math.round(c*u+p),y=Math.round(h-(7-i%7)*u+p),z=Math.round(u-2*p);g.fillStyle=v?['#3a2470','#5f3bb5','#9470e6','#d3c0ff'][q.filter(k=>v>k).length]:'#1b1626';g.fillRect(x,y,z,z)})},
/* Operations: three chains of small blocks, joined by thin lines. Every fourth block is filled */
links(g,w,h){const m=w<=820,n=Math.max(6,Math.round(w/(m?60:112))),u=w/n,b=m?2:3,gap=m?24:42;for(let r=0;r<3;r++){const s=(m?8:14)-r*(m?1.5:3),y=Math.round(h-(m?9:15)-r*gap);g.fillStyle=INK;g.fillRect(0,y-1,w,2);for(let i=-1;i<=n;i++){const x=Math.round((i+(r&1?1:.5))*u),z=Math.round(s);g.fillStyle=INK;g.fillRect(x-z,y-z,2*z,2*z);if((i+r+1)%4)g.clearRect(x-z+b,y-z+b,2*(z-b),2*(z-b))}}},
/* checkers that rise out of the bar below, shrink and bend */
checker(g,w,h,o){const m=w<=820,c=m?17:26,R=o.home?(m?5:6):(m?3:4);g.fillStyle=INK;let y0=0;for(let r=0;r<R;r++){const ch=c*Math.pow(.9,r),k=1-r/R*.72;for(let i=-1;i*c<w+c;i++){if((i+r)&1)continue;const x=(i+.5)*c,f=(y0+ch/2)/(c*R),wv=q=>f*f*c*1.5*Math.sin(q/w*8+.6),s=c*k/2+.4,t=ch*k/2+.4,yy=h-y0-ch/2,a=wv(x-s),b=wv(x+s);g.beginPath();g.moveTo(x-s,yy-t-a);g.lineTo(x+s,yy-t-b);g.lineTo(x+s,yy+t-b);g.lineTo(x-s,yy+t-a);g.fill()}y0+=ch}}};
const gfx=o=>{if(!o.k||!o.rows)return;if(o.home){land(o);snap(o);return}const d=Math.min(devicePixelRatio||1,2),w=o.k.clientWidth,h=o.k.clientHeight;if(!w)return;if(o.k.width!=Math.round(w*d)||o.k.height!=Math.round(h*d)){o.k.width=Math.round(w*d);o.k.height=Math.round(h*d)}const g=o.k.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);D[{DEVELOPMENT:'commits',OPERATIONS:'links'}[o.t]||'checker'](g,w,h,o,d)};
document.querySelector('.sec[aria-label="What the club does"]').classList.add('pile');
document.querySelector('#v-development .top').insertAdjacentHTML('afterend','<p class="mapcap">our devs’ github activity</p>');
const T=[];
const add=(h,home)=>{const c=document.createElement('canvas');c.className='wt';c.setAttribute('aria-hidden','true');const sec=h.closest('.top,.bh');if(home)sec.prepend(c);else h.before(c);h.classList.add('wd');let k=null;let tc=null;if(sec){k=document.createElement('canvas');k.className=home?'gnd':'stk';k.setAttribute('aria-hidden','true');sec.prepend(k);if(home){tc=document.createElement('canvas');tc.className='tri';tc.setAttribute('aria-hidden','true');sec.append(tc)}}T.push({c,k,tc,home,sec,t:h.innerText?h.textContent.trim().toUpperCase():h.textContent.trim().toUpperCase(),h,last:0})};
const size=(o,force)=>{const box=o.home?o.c.parentNode:o.h.parentNode,cs=getComputedStyle(box),W=box.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);if(!(W>0)||(W+'_'+innerHeight==o.last&&!force))return;o.last=W+'_'+innerHeight;const d=Math.min(devicePixelRatio||1,2),m=innerWidth<=820;let H,w=W;
if(o.home){const rh=m?W*.235:Math.max(96,Math.min(W*.105,innerHeight*.155,128)),a=rh*.11,gap=rh*.13;w=m?W:Math.min(W*.6,rh*5.5);o.amp=a*d;H=rh*2+gap+a*2;const src=o.s||=[word('BOILER'),word('BLOCKCHAIN')],ps=m?2:3,ca=m?Math.round(rh*.3/ps):Math.min(Math.round(rh*.4/ps),Math.floor(((innerHeight<700?18:28)+rh*1.24)/ps/3.74-1.6)),bw=(4*ca+7)*ps,lw=Math.min(w*.665,w-bw-(m?10:22));o.tr={a:ca,s:ps,rx:w-bw,by:a+rh+gap+(m?0:2)};o.rows=[{src:src[0],x:0,w:lw,y:a,h:rh,f:6.4,p:.4},{src:src[1],x:0,w:w,y:a+rh+gap,h:rh,f:6.4,p:1.5}]}
else{const L=o.h.closest('.jn')?['JOIN BOILER','BLOCKCHAIN']:[o.t],src=o.s||=L.map(word),two=L.length>1;let rh=m?(two?62:66):two?92:Math.max(84,Math.min(118,innerHeight*.13));const nat=Math.max(...src.map(s=>s.width/s.height))*rh*(two?.95:.88);if(nat>W)rh=rh*W/nat;w=Math.min(W,nat);const a=rh*.075;o.amp=a*d;H=rh*L.length+a*2+(two?rh*.14:0);o.rows=src.map((s,i)=>({src:s,x:0,w,y:a+i*rh*1.14,h:rh,f:5.6,p:.5+i+o.t.length*.7}))}
o.rows=o.rows.map(r=>({...r,x:r.x*d,w:Math.round(r.w*d),y:r.y*d,h:r.h*d}));o.c.width=Math.round(w*d);o.c.height=Math.round(H*d);o.c.style.setProperty('width',w+'px','important');bend(o.c,o.rows,o.amp,o.ph||0);if(o.home){const q=o.c.getBoundingClientRect(),z=o.sec.getBoundingClientRect(),{a,s}=o.tr,S=Math.round(a*1.12);o.tr.x=Math.round(q.left-z.left+o.tr.rx);o.tr.y=Math.round(q.top-z.top+o.tr.by-(2*S+a+Math.round(a/2)+6)*s)}gfx(o)};
Promise.all([document.fonts.load('400 200px "Bakbak One"','BOILER'),document.fonts.load('italic 800 118px Archivo','B')]).then(()=>{add(document.querySelector('.bh h1'),true);document.querySelectorAll('.top h1,.jn h1').forEach(h=>add(h));mine(T[0]);const mk=c=>{const d=document.createElement('div');d.className='scn '+c;d.setAttribute('aria-hidden','true');d.append(document.createElement('canvas'));return d};const jd=mk('sj'),fd=mk('sf');document.querySelector('.jn .btn').after(jd);document.querySelector('footer.ft').append(fd);scene(jd,'join');scene(fd,'foot');const all=()=>{T.forEach(o=>size(o));const j=jd.parentNode.getBoundingClientRect(),cs=getComputedStyle(jd.parentNode),vw=document.documentElement.clientWidth;if(j.width){jd.style.width=vw+'px';jd.style.marginLeft=-(j.left+parseFloat(cs.paddingLeft))+'px'}scenes.forEach(o=>o.lay())};all();addEventListener('resize',all);addEventListener('hashchange',()=>requestAnimationFrame(all));document.documentElement.dataset.w=1;
});

/* phones: Join sits in the menu, and joins the top bar once you are past the page's own opening */
{const H=document.querySelector('header'),R=document.documentElement;const up=()=>{const j=location.hash.split('/')[0]=='#join',m=document.querySelector('main:not([hidden])'),e=m&&(m.querySelector('.bh .btn')||m.querySelector('.top')),b=e?e.getBoundingClientRect().bottom:0;R.classList.toggle('onjoin',j);H.classList.toggle('past',!j&&scrollY>40&&b<H.offsetHeight)};
addEventListener('scroll',up,{passive:true});addEventListener('resize',up);addEventListener('hashchange',()=>{up();requestAnimationFrame(up)});up()}
