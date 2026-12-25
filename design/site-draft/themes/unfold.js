/* Boiler Blockchain: UNFOLD. Three cubes, nine faces, every face a place.
   One low-resolution ordered-dither engine draws the cubes and the rooms: a canvas pixel is a
   whole block, scaled up with image-rendering: pixelated, so a full-screen scene stays cheap. */
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const {min,max,abs,round,floor,ceil,sin,cos,hypot,exp,log2}=Math,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
const rnd=(a,b)=>{const x=sin(a*127.1+b*311.7)*43758.5;return x-floor(x)};
const BAYER=Float32Array.from([0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],v=>(v+.5)/16);
const px32=h=>(255<<24|parseInt(h.slice(5),16)<<16|parseInt(h.slice(3,5),16)<<8|parseInt(h.slice(1,3),16))>>>0;
/* two sets of four inks: violet, and the ember that marks the lit face and Join */
const INK=Uint32Array.from(['#000000','#4c1d95','#a855f7','#ffffff','#000000','#7a2408','#ff7a3d','#fff1e6'],px32);
const VOID=-1;/* a level below zero leaves the block transparent */

/* ---------- the dither engine ---------- */
const pointer={x:0,y:0,on:false};
addEventListener('pointermove',e=>{if(e.pointerType!='touch'){pointer.x=e.clientX;pointer.y=e.clientY;pointer.on=true}},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>pointer.on=false);

const live=new Set;let ticking=false,last=0;
const tick=now=>{if(!live.size){ticking=false;return}if(now-last>(pointer.on?32:48)){last=now;for(const f of live)f.draw(now/1000)}requestAnimationFrame(tick)};
const seen=new IntersectionObserver(es=>{for(const e of es){const f=e.target.field;if(e.isIntersecting){f.draw(performance.now()/1000);if(!calm)live.add(f)}else live.delete(f)}if(live.size&&!ticking){ticking=true;requestAnimationFrame(tick)}});

class Field{
 constructor(canvas,make){this.c=canvas;this.g=canvas.getContext('2d');this.make=make;canvas.field=this;this.lx=this.ly=null}
 size(W,H,cell){const w=ceil(W/cell),h=ceil(H/cell);if(!w||!h)return;
  this.cell=cell;this.w=w;this.h=h;this.c.width=w;this.c.height=h;this.c.style.width=w*cell+'px';this.c.style.height=h*cell+'px';
  this.img=this.g.createImageData(w,h);this.px=new Uint32Array(this.img.data.buffer);this.L=new Float32Array(w*h);this.P=new Uint8Array(w*h);
  this.shade=this.make(w,h,this)}
 /* fills its parent, and follows it */
 fill(cell){const box=this.c.parentNode,fit=()=>{const W=box.clientWidth,H=box.clientHeight;if(W&&H&&(W!=this.W||H!=this.H)){this.W=W;this.H=H;this.size(W,H,typeof cell=='function'?cell(W):cell);this.draw(performance.now()/1000)}};new ResizeObserver(fit).observe(box);fit();return this}
 draw(t){if(!this.shade)return;if(calm)t=2;
  /* the light follows the pointer, and drifts by itself without one */
  let x=this.w*(.5+.42*cos(t*.45)),y=this.h*(.32+.26*sin(t*.6));
  if(pointer.on&&!calm){const r=this.c.getBoundingClientRect();x=(pointer.x-r.left)/this.cell;y=(pointer.y-r.top)/this.cell}
  if(this.lx==null){this.lx=x;this.ly=y}this.lx+=(x-this.lx)*.16;this.ly+=(y-this.ly)*.16;
  this.shade(t,this.lx,this.ly,this.L,this.P);
  const{L,P,px,w,h}=this;
  for(let j=0,i=0;j<h;j++){const row=(j&3)*4;for(let k=0;k<w;k++,i++){const l=L[i];if(l<0){px[i]=0;continue}
   const s=l>=1?3:l*3,b=s|0;px[i]=INK[P[i]*4+(b<3&&s-b>BAYER[row+(k&3)]?b+1:b)]}}
  this.g.putImageData(this.img,0,0)}
}

/* ---------- the cubes ---------- */
/* Faces, in order: Development, Projects, DeFi | Education, Operations, Partners | About us, Join, Discord.
   Each cube is top, left, right. Edges run 2 blocks across for 1 down, so they step evenly. */
const NORMAL=[[0,-.82,.57],[-.8,.18,.57],[.8,.18,.57]],JOIN=7;
const cubeScene=lay=>(W,H)=>{
 const{w,h,at}=lay,id=new Uint8Array(W*H),edge=new Uint8Array(W*H),V=new Float32Array(W*H),on=[];
 at.forEach(([cx,ty],n)=>{for(let j=max(0,ty);j<min(H,ty+w+h+1);j++)for(let i=max(0,cx-w);i<min(W,cx+w);i++){
  const a=i+.5-cx,y=j+.5-ty,half=abs(a)/2,top=y-half,p=y+a/2,q=y-a/2,k=j*W+i;
  if(top<0)continue;
  if(p<w&&q<w){id[k]=n*3+1;edge[k]=p<1||q<1||p>=w-1||q>=w-1}
  else{const v=y-(w-half);if(v<0||v>=h)continue;id[k]=n*3+(a<0?2:3);V[k]=v/h;edge[k]=v>=h-1||abs(a)<1||abs(a)>=w-1}
  on.push(k)}});
 /* a few crossed stars in the empty space around the cubes */
 const stars=[];for(let n=0;n<70&&stars.length<18;n++){const x=floor(rnd(n,1)*W),y=floor(rnd(n,2)*min(H,at[0][1]+w+h)),r=rnd(n,3)>.8?4:rnd(n,3)>.45?2:1;let ok=x>r+1&&y>r+1&&x<W-r-1&&y<H-r-1;for(let d=-r-3;ok&&d<=r+3;d++)for(const k of[(y+d)*W+x,y*W+x+d])if(id[k])ok=false;if(ok)stars.push([x,y,r,n])}
 const k=new Float32Array(9);let born=null;
 return(t,lx,ly,L,P)=>{if(born==null){born=t;L.fill(VOID)}
  const power=calm||lay.lit?1:clamp((t-born)/.9),heat=lay.heat;
  for(let n=0;n<3;n++){const[cx,ty]=at[n];let dx=(lx-cx)/(w*1.6),dy=(ly-ty-w)/(w*1.6);const z=.85,m=hypot(dx,dy,z);dx/=m;dy/=m;
   for(let f=0;f<3;f++){const N=NORMAL[f];k[n*3+f]=(f?.12:.24)+.6*max(0,N[0]*dx+N[1]*dy+N[2]*z/m)}}
  for(let f=0;f<9;f++)heat[f].v+=(heat[f].to-heat[f].v)*(calm?1:.22);
  const R=1/(w*w*1.7);
  for(const i of on){const f=id[i]-1,x=i%W,y=(i/W)|0,T=BAYER[(y&3)*4+(x&3)];P[i]=heat[f].v>T?1:0;
   if(edge[i]){L[i]=power>T?1:0;continue}
   const dx=x-lx,dy=y-ly,d=1-(dx*dx+dy*dy)*R;L[i]=(k[f]+(d>0?d*d*.42:0)-V[i]*.2+(P[i]?.16:0)+.05*sin((x+y*2)*.045-t*.9))*power}
  for(const[x,y,r,n]of stars){const s=calm?r:round(r*(.55+.45*sin(t*1.1+n*5)));for(let d=-r;d<=r;d++){const l=abs(d)<=s?(abs(d)>s*.6&&r>1?.66:1):VOID;L[y*W+x+d]=l;if(d)L[(y+d)*W+x]=l}}
 }};
const heatSet=()=>Array.from({length:9},(_,f)=>({v:f==JOIN?1:0,to:f==JOIN?1:0}));
/* a face as an origin and two edge vectors, in CSS pixels */
const faceGeom=(lay,f)=>{const c=lay.cell,[cx,ty]=lay.at[floor(f/3)].map(v=>v*c),w=lay.w*c,h=lay.h*c;
 return[{o:[cx-w,ty+w/2],u:[w,-w/2],v:[w,w/2],w,h:w},{o:[cx-w,ty+w/2],u:[w,w/2],v:[0,h],w,h},{o:[cx,ty+w],u:[w,-w/2],v:[0,h],w,h}][f%3]};
const trio=(cx,ty,w,h)=>[[cx-round(w*1.04),ty],[cx+round(w*1.04),ty],[cx,ty+round(w*.56)+h]];

const mono=$('.mono'),inner=$('.mono-in'),hero=$('.hero'),faces=$$('.face'),stats=$$('.nums>div');
const main3={heat:heatSet()},cubes=new Field($('#cubes'),(w,h)=>cubeScene(main3)(w,h));
const wide=matchMedia('(min-width:1100px)');
let heroW=0,heroH=0;
function layHero(){
 const W=hero.clientWidth,vh=innerHeight;if(!W||W==heroW&&(vh==heroH||!wide.matches&&abs(vh-heroH)<140))return;heroW=W;heroH=vh;
 const C=wide.matches?4:3,snap=v=>round(v/C/2)*2,L=main3;L.cell=C;
 if(wide.matches){
  const w=snap(min(W*.19,vh*.285)),h=snap(w*C*1.12),cx=snap(W*.585),ty=round(80/C);L.w=w;L.h=h;L.at=trio(cx,ty,w,h);
  const lw=w*C,low=(ty+w+h)*C,H=(L.at[2][1]+w+h)*C+C;
  hero.style.setProperty('--fs',min((cx*C-lw-76)/6.2,(vh-low-44)/1.72)+'px');hero.style.setProperty('--tx',cx*C+lw*1.02+36+'px');
  inner.style.width=W+'px';inner.style.height=H+'px';cubes.size(W,H,C);
 }else{
  const w=snap(min(W*.41,vh*.21)),h=snap(w*C*1.12),step=round(min(W*.86,w*C*2.12)/C),x0=round(W/2/C);L.w=w;L.h=h;L.at=[0,1,2].map(n=>[x0+n*step,2]);
  const TW=W+step*C*2,H=(w+h+4)*C;const n=L.step?round(mono.scrollLeft/L.step):0;inner.style.width=TW+'px';inner.style.height=H+'px';cubes.size(TW,H,C);L.step=step*C;requestAnimationFrame(()=>{mono.scrollTo({left:n*L.step,behavior:'instant'});turned()})}
 const put=(el,g,y,h)=>{el.style.width=g.w+'px';if(h)el.style.height=h+'px';el.style.transform=`matrix(${g.u[0]/g.w},${g.u[1]/g.w},${g.v[0]/g.h},${g.v[1]/g.h},${g.o[0]},${g.o[1]+y})`};
 faces.forEach((el,f)=>{const g=faceGeom(L,f);put(el,g,0,g.h);el.style.setProperty('--u',g.w+'px')});
 stats.forEach(el=>{const g=faceGeom(L,+el.dataset.f);el.style.setProperty('--u',g.w+'px');put(el,g,0,g.h)});
 cubes.draw(performance.now()/1000)}
const dots=$$('.turn i'),turned=()=>{if(main3.step){const n=round(mono.scrollLeft/main3.step);dots.forEach((d,i)=>d.classList.toggle('on',i==n))}};
mono.addEventListener('scroll',turned,{passive:true});
for(const el of faces){const h=main3.heat[el.dataset.f],on=v=>{if(+el.dataset.f!=JOIN)h.to=v;if(calm)cubes.draw(0)};
 el.addEventListener('pointerenter',()=>on(1));el.addEventListener('pointerleave',()=>on(0));el.addEventListener('focus',()=>on(1));el.addEventListener('blur',()=>on(0))}

/* ---------- the rooms ---------- */
const ROOMS={
/* Development: a wall of tiles hung on pegs. The lamp rakes across it and throws their shadows. */
workshop:(W,H)=>{const S=max(14,round(H/5)),t0=new Uint8Array(W*H),tone=new Float32Array(W*H);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=floor(x/S),j=floor(y/S),a=x-i*S,b=y-j*S,r=rnd(i+3,j+7),big=r>.8?0:2,k=y*W+x;
  if(r>.24&&a>=big&&b>=big&&a<S-3&&b<S-3){t0[k]=a==big||b==big||a==S-4||b==S-4?2:1;tone[k]=.12+r*.42+(rnd(i,j+1)>.6&&(a+b)%6<2?.25:0)}else tone[k]=x%4==1&&y%4==1?.62:0}
 return(t,lx,ly,L)=>{const R=1/(W*W*.1);for(let y=0,k=0;y<H;y++)for(let x=0;x<W;x++,k++){const dx=x-lx,dy=y-ly,f=clamp(1-(dx*dx+dy*dy)*R);
  if(t0[k]==2)L[k]=.42+f*.6;else if(t0[k])L[k]=tone[k]*(.5+f*.7)+f*f*.42;
  else{const sx=x+round(clamp(-dx/W*14,-4,4)),sy=y+round(clamp(-dy/H*8,-4,4)),q=sy*W+sx;L[k]=sx>=0&&sx<W&&sy>=0&&sy<H&&t0[q]?0:tone[k]*(.3+f)}}}},
/* Education: one nearly empty room. A window, and the light it lets fall on the floor. */
lit:(W,H)=>{const tall=W<H,wx=tall?0:.44,wy=tall?.14:-.02,ww=tall?.17:.27,vx=W*(tall?.6:.64),vy=H*.4,hw=.62*min(1.5,W/H),up=.52,dn=.5,far=2.5,side=new Uint8Array(W*H),A=new Float32Array(W*H),Z=new Float32Array(W*H);
 for(let y=0,k=0;y<H;y++)for(let x=0;x<W;x++,k++){const X=(x+.5-vx)/H,Y=(y+.5-vy)/H,tx=hw/abs(X),ty=(Y>0?dn:up)/abs(Y),z=min(tx,ty);
  if(z>far){side[k]=0;A[k]=X*far;Z[k]=Y*far}else if(tx<ty){side[k]=X<0?1:2;A[k]=Y*z;Z[k]=z}else{side[k]=Y<0?3:4;A[k]=X*z;Z[k]=z}}
 const edge=new Uint8Array(W*H);for(let y=0;y<H-1;y++)for(let x=0;x<W-1;x++){const k=y*W+x;edge[k]=side[k]!=side[k+1]||side[k]!=side[k+W]}
 return(t,lx,ly,L)=>{const sway=calm?0:clamp((lx/W-.5)*.5,-.3,.3);
  for(let k=0;k<L.length;k++){const s=side[k],a=A[k],z=Z[k];let l;
   if(edge[k])l=.7;
   else if(!s){const u=(a-wx)/ww,v=(z-wy)/(ww*.93);l=abs(u)<1&&abs(v)<1?(abs(u)<.06||abs(v)<.06?0:1):.3+.12*z}
   else if(s==4){const c=wx*.9+(far-z)*(sway-(tall?.06:.42)),half=ww*1.1*(1+(far-z)*.28),u=(a-c)/half,v=(z-1.62)/.62;l=abs(u)<1&&abs(v)<1?(abs(u)<.05||abs(v)<.05?.2:1):.16+.12*z-.12*min(1,abs(a-c))}
   else l=s==3?.03+.06*z:s==1?.08+.1*z:.02+.09*z;
   L[k]=l}}},
/* Operations: a shaft seen from inside. Scrolling carries you down it. */
shaft:(W,H)=>{const D=new Float32Array(W*H),M=new Float32Array(W*H),S=new Uint8Array(W*H),asp=min(1.5,W/H);
 for(let y=0,k=0;y<H;y++)for(let x=0;x<W;x++,k++){const X=(x+.5-W*(W>H?.66:.5))/(H/2)/asp,Y=(y+.5-H*.34)/(H/2),m=max(abs(X),abs(Y),.004);M[k]=m;D[k]=-log2(m)*3.4;S[k]=abs(X)>abs(Y)?(X<0?0:1):(Y<0?2:3)}
 const tone=[.42,.14,.06,.6];
 return(t,lx,ly,L)=>{const run=scrollY*.0032+(calm?0:t*.12),px=(lx/W-.5)*.25,py=(ly/H-.5)*.25;
  for(let k=0;k<L.length;k++){const m=M[k];if(m<.05){L[k]=1;continue}
   const d=D[k]+run,n=floor(d),f=d-n,s=S[k];
   if(f<.1&&m>.07)L[k]=.4+.6*exp(-m*2);
   else L[k]=(tone[s]+(s==0?-px:s==1?px:s==2?-py:py)+(rnd(n,s)>.62&&f>.3?.2:0))*(.3+.45*min(1,m))+.95*exp(-m*6)}}},
/* Join: the firebox door of a boiler, lit from inside. */
fire:(W,H,F)=>{const cx=W>H*1.2?W*.7:W*.5,cy=H*.47,R=min(H*.4,W*.44),r0=R*.8,flame=[];
 /* the ring and its glow never change, so only the flames are redrawn */
 for(let y=0,k=0;y<H;y++)for(let x=0;x<W;x++,k++){const dx=x+.5-cx,dy=y+.5-cy,r=hypot(dx,dy);
  if(r<r0){F.P[k]=1;if(dy>R*.42&&floor(dx/(R*.09))%2==0)F.L[k]=0;else flame.push(k)}
  else if(r<R){const b=((Math.atan2(dy,dx)/(Math.PI/8))%1+1)%1,rivet=hypot((b-.5)*Math.PI/8*r,r-R*.9)<R*.035;F.L[k]=r<r0+1.2||r>R-1.2||rivet?1:.3-.256*(dx+dy)/R}
  else{F.P[k]=1;F.L[k]=exp(-(r-R)/(R*.32))*.42}}
 return(t,lx,ly,L)=>{const pull=clamp((lx-cx)/W,-.5,.5)*1.4;
  for(const k of flame){const v=(r0-((k/W|0)+.5-cy))/(R*1.6),q=(k%W+.5-cx)/R-pull*v;
   L[k]=1.22-v*1.35+(sin(q*9+sin(v*8-t*3.1)*1.2)+.6*sin(q*17-t*2.3+v*9)+.5*sin(q*4.3+t*1.3))*.17}}}
};
/* About us: the crowd in violet blocks. Wherever the light is, the blocks fall away and it is a photo. */
const lum=(img,W,H,posX=.5,posY=.5)=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true}),iw=img.naturalWidth,ih=img.naturalHeight,s=max(W/iw,H/ih);
 g.drawImage(img,(W-iw*s)*posX,(H-ih*s)*posY,iw*s,ih*s);const d=g.getImageData(0,0,W,H).data,o=new Float32Array(W*H);let lo=1,hi=0;
 for(let i=0;i<o.length;i++){const v=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255;o[i]=v;if(v<lo)lo=v;if(v>hi)hi=v}
 const k=1/max(.2,hi-lo);for(let i=0;i<o.length;i++)o[i]=clamp((o[i]-lo)*k)**1.25;return o};
const crowd=(img,canvas)=>{const go=()=>{try{new Field(canvas,(W,H)=>{const A=lum(img,W,H,.5,.78);return(t,lx,ly,L)=>{const R=1/(min(W,H)*.42)**2;for(let y=0,k=0;y<H;y++)for(let x=0;x<W;x++,k++){const dx=x-lx,dy=y-ly,f=1.35-(dx*dx+dy*dy)*R*1.35;L[k]=f>BAYER[(y&3)*4+(x&3)]?VOID:A[k]*.86}}}).fill(W=>W<700?3:4);seen.observe(canvas)}
 catch{canvas.remove()/* opened from disk, photos cannot be read: show the plain photo */}};img.complete&&img.naturalWidth?go():img.addEventListener('load',go,{once:true})};

/* ---------- the quarter turn: one cube, a vertical on each side ---------- */
/* Drawn square-on, with the depth running off at 2:1, so the photo facing you is never distorted.
   Half way through a turn the view tips up into the same isometric as the cubes above it. */
const smooth3=v=>(v=clamp(v),v*v*(3-2*v)),QU=16,QV=12;/* loose blocks per side */
const turnScene=st=>(W,H,F)=>{
 const c=F.cell,small=W*c<600,A0=small?.07:.25,B0=A0/2,gap=round((small?15:40)/c),pad=round((small?8:26)/c);
 const x0=small?gap:round(36/c),fitW=W-gap-x0,fitH=H-pad*2,w=floor(min(fitW/(1+A0),fitH/(.75+B0))/2)*2,h=round(w*.75),r=w/2,cx=x0+fitW/2,cy=H/2;
 st.els.forEach((el,k)=>{if(el){el.style.width=w*c+'px';el.style.height=h*c+'px'}});
 const tex=st.imgs.map(()=>null),texture=k=>{const i=st.imgs[k];if(!tex[k]&&i.complete&&i.naturalWidth)try{tex[k]=lum(i,w,h)}catch{tex[k]=new Float32Array(w*h).fill(.4)}return tex[k]};
 const spin=[null,null,null,null],cs=[0,0,0,0],sn=[0,0,0,0];
 return(t,lx,ly,L,P)=>{
  L.fill(VOID);P.fill(0);
  const pos=st.pos,near=round(pos),d=abs(pos-near),k=sin(Math.PI*d)**2,a=A0*(1-k),b=B0+(.5-B0)*k,burst=smooth3((d-.05)/.3);
  let x1=1e9,x2=-1e9,y1=1e9,y2=-1e9;const CX=[],CY=[];
  for(let n=0;n<4;n++){const f=(n-pos)*Math.PI/2;cs[n]=cos(f);sn[n]=sin(f);
   /* the left end of side n */
   const X=r*(sn[n]-cs[n]),Z=-r*(cs[n]+sn[n]);CX[n]=X+a*Z;CY[n]=-b*Z;x1=min(x1,CX[n]);x2=max(x2,CX[n]);y1=min(y1,CY[n]);y2=max(y2,CY[n])}
  const s=min(1,fitW/(x2-x1),fitH/(y2-y1+h))*st.grow;
  let ox=cx-s*(x1+x2)/2,oy=cy-s*(y1+y2+h)/2;
  if(d<1e-4&&s==1){ox+=round(ox+x1)-(ox+x1);oy+=round(oy+y2)-(oy+y2)}
  const R=1/(w*w*.5),glow=(i,j)=>{const x=i-lx,y=j-ly,g=1-(x*x+y*y)*R;return g>0?g*g:0};
  /* the lid */
  for(let j=max(0,floor(oy+s*y1));j<min(H,oy+s*y2);j++)for(let i=max(0,floor(ox+s*x1));i<min(W,ox+s*x2);i++){
   const Z=-(j+.5-oy)/s/b,X=(i+.5-ox)/s-a*Z,p=X*cs[0]+Z*sn[0],q=X*sn[0]-Z*cs[0];
   if(abs(p)<r&&abs(q)<r)L[j*W+i]=.3+.12*(1-q/w)+glow(i,j)*.5+.04*sin((i+j*2)*.09-t*.9)}
  for(let n=0;n<4;n++){const m=(n+1)&3,ax=ox+s*CX[n],ay=oy+s*CY[n],dx=s*(CX[m]-CX[n]),dy=s*(CY[m]-CY[n]),N=ceil(max(abs(dx),abs(dy)));
   for(let q=0;q<=N;q++){const i=floor(ax+dx*q/N+.001),j=floor(ay+dy*q/N+.001);if(i>=0&&i<W&&j>=0&&j<H)L[j*W+i]=1}}
  /* the sides you can see */
  const hh=s*h,front=((near%4)+4)&3;
  for(let n=0;n<4;n++){const el=st.els[n],du=cs[n]+a*sn[n];
   if(du<.02){if(el&&spin[n]!=0){spin[n]=0;el.geom=null;el.style.visibility=el.firstChild.style.visibility='hidden'}continue}
   const X0=ox+s*CX[n],Y0=oy+s*CY[n],xw=s*w*du,yw=-s*b*w*sn[n],T=texture(n),cut=n==front&&T?clamp(1.1-d/.13):0,hot=st.hot==n?1:0,face=.5+.5*max(0,cs[n]),line=hot?2:1;
   if(el){const key=[xw,yw,s,X0,Y0,cut>0].join();if(key!=spin[n]){spin[n]=key;el.style.visibility='visible';el.style.transform=`matrix(${xw/w},${yw/w},0,${s},${X0*c},${Y0*c})`;el.firstChild.style.visibility=cut>0?'visible':'hidden';el.style.zIndex=n==front?1:0;
     el.geom={o:[X0*c,Y0*c],u:[xw*c,yw*c],v:[0,hh*c],w:w*c,h:h*c}}}
   for(let i=max(0,ceil(X0-.5));i<min(W,X0+xw-.5);i++){const u=(i+.5-X0)/xw,top=Y0+yw*u,side=i+.5-X0<line||X0+xw-i-.5<=line,tu=min(w-1,u*w|0);
    for(let j=max(0,ceil(top-.5));j<min(H,top+hh-.5);j++){const y=j+.5-top,o=j*W+i;
     if(side||y<line||hh-y<=line){L[o]=hot?.67:1;P[o]=hot;continue}
     if(cut>BAYER[(j&3)*4+(i&3)]){L[o]=VOID;continue}
     const v=y/hh;if(burst>0&&rnd(n*41+floor(u*QU),floor(v*QV))<.24){L[o]=.06;continue}
     L[o]=((T?T[min(h-1,v*h|0)*w+tu]:.3)*.86+.07)*face+glow(i,j)*.2}}}
  /* blocks that work loose while it turns, and are back in place when it stops */
  if(burst>0)for(let n=0;n<4;n++){const du=cs[n]+a*sn[n];if(du<.12)continue;const T=tex[n],xw=s*w*du/QU,yw=-s*b*w*sn[n]/QU,vh=hh/QV,ux=s*(sn[n]-a*cs[n]),uy=s*b*cs[n];
   for(let q=0;q<QV;q++)for(let p=0;p<QU;p++){if(rnd(n*41+p,q)>=.24)continue;
    const e=burst*w*(.03+.2*rnd(p+7,q*3+n)),X=ox+s*CX[n]+xw*p+ux*e,Y=oy+s*CY[n]+yw*p+vh*q+uy*e+(rnd(q,p+n)-.5)*e*s*.5;
    for(let i=max(0,ceil(X-.5));i<min(W,X+xw-.5);i++){const f=(i+.5-X)/xw,top=Y+yw*f,tu=min(w-1,(p+f)/QU*w|0);
     for(let j=max(0,ceil(top-.5));j<min(H,top+vh-.5);j++){const g=(j+.5-top)/vh;L[j*W+i]=(T?T[min(h-1,(q+g)/QV*h|0)*w+tu]:.3)*.7+.3}}}}
 }};
{const sec=$('.turns'),stage=$('.stage',sec),says=$$('.say',sec),fcs=$$('.fc',sec),imgs=fcs.map(a=>a.firstChild),all=[];
 const make=(box,els,pos)=>{const st={els,imgs,pos,grow:1,hot:-1},f=new Field($('canvas',box),turnScene(st));st.f=f;all.push(st);f.fill(W=>W<600?3:4);seen.observe(f.c);return st};
 const paint=()=>{for(const st of all)st.f.draw(performance.now()/1000)};
 fcs.forEach((a,n)=>{const say=says[n];say.fc=a;
  const on=v=>{for(const st of all)if(st.els[n])st.hot=v?n:st.hot==n?-1:st.hot;say.classList.toggle('hot',v);if(calm)paint()};
  for(const el of[a,say]){el.addEventListener('pointerenter',e=>{if(e.pointerType!='touch')on(true)});el.addEventListener('pointerleave',()=>on(false))}
  say.addEventListener('focus',()=>on(say.matches(':focus-visible')));say.addEventListener('blur',()=>on(false))});
 if(calm){sec.classList.add('still');
  stage.remove();fcs.forEach((a,n)=>{const row=document.createElement('div'),box=document.createElement('div'),txt=document.createElement('div');row.className='stage';box.className='cube';txt.className='says';says[n].classList.add('on');
   box.append(document.createElement('canvas'),a);box.firstChild.setAttribute('aria-hidden','true');txt.append(says[n]);row.append(box,txt);sec.append(row);make(box,fcs.map((x,k)=>k==n?x:null),n)});
  imgs.forEach(i=>i.complete&&i.naturalWidth||i.addEventListener('load',paint,{once:true}))}
 else{const st=make($('.cube',sec),fcs,-.5);let to=-.5,grow=.6,going=false,was=0,fresh=true;
  const aim=()=>{const b=sec.getBoundingClientRect();if(!b.height)return false;
   if(b.top>0){const e=1-b.top/innerHeight;to=-.5*(1-smooth3((e-.35)/.65));grow=.6+.4*smooth3(e)}
   else{const x=clamp(-b.top/(b.height-stage.offsetHeight)*3.5-.25,0,3),n=min(2,floor(x));to=n+smooth3((x-n-.2)/.6);grow=1}
   return b.top<innerHeight&&b.bottom>0};
  const run=now=>{const q=1-exp(-min(50,now-was)/70);was=now;st.pos+=(to-st.pos)*q;st.grow+=(grow-st.grow)*q;
   if(abs(to-st.pos)<.0008&&abs(grow-st.grow)<.0008){st.pos=to;st.grow=grow;going=false}
   const n=clamp(round(st.pos),0,3);says.forEach((s,k)=>s.classList.toggle('on',k==n));st.f.draw(now/1000);if(going)requestAnimationFrame(run)};
  const move=()=>{const seenNow=aim();if(!seenNow||fresh){st.pos=to;st.grow=grow;fresh=!seenNow}if(!going&&(seenNow||to!=st.pos)){going=true;was=performance.now()-16;requestAnimationFrame(run)}};
  addEventListener('scroll',move,{passive:true});addEventListener('resize',move)}}

/* ---------- photos: violet blocks, then the picture ---------- */
const shots=new WeakMap;
const develop=img=>{/* paints the block version over the photo */
 const box=img.parentNode,W=box.clientWidth,H=box.clientHeight;if(!W||!H||box.dev)return;box.dev=true;
 const cell=W<240?3:W<620?5:7,w=ceil(W/cell),h=ceil(H/cell),pos=getComputedStyle(img).objectPosition.split(' ').map(v=>parseFloat(v)/100);
 let A;try{A=lum(img,w,h,pos[0],pos[1])}catch{return}
 const c=document.createElement('canvas');c.width=w;c.height=h;c.style.width=w*cell+'px';c.style.height=h*cell+'px';c.setAttribute('aria-hidden','true');
 const g=c.getContext('2d'),im=g.createImageData(w,h),px=new Uint32Array(im.data.buffer);
 const paint=(cut,step)=>{for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const T=BAYER[(y&3)*4+(x&3)];if(T<cut){px[i]=0;continue}const j=step>1?min(h-1,y-y%step)*w+x-x%step:i,s=A[j]*3,b=min(2,s|0),q=step>1?BAYER[(floor(y/step)&3)*4+(floor(x/step)&3)]:T;px[i]=INK[s-b>q?b+1:b]}g.putImageData(im,0,0)};
 paint(0,3);box.append(c);shots.set(img,{c,paint})};
const resolve=img=>{const s=shots.get(img);if(!s)return;shots.delete(img);const t0=performance.now();let was=-1;
 const run=now=>{const p=(now-t0)/620,n=p<.2?0:p<.38?1:2+floor((p-.38)/.62*16);if(p>=1){s.c.remove();return}if(n!=was){was=n;s.paint(n<2?0:(n-1)/16,n==0?3:1)}requestAnimationFrame(run)};requestAnimationFrame(run)};
if(!calm){const ready=img=>img.complete&&img.naturalWidth;
 const near=new IntersectionObserver(es=>{for(const{target:i,isIntersecting:v}of es)if(v){near.unobserve(i);const go=()=>{develop(i);see.observe(i)};ready(i)?go():i.addEventListener('load',go,{once:true})}},{rootMargin:'260px'});
 const see=new IntersectionObserver(es=>{for(const{target:i,isIntersecting:v}of es)if(v){see.unobserve(i);resolve(i)}},{threshold:.3});
 $$('.px>img').forEach(i=>near.observe(i));
 document.addEventListener('focusin',e=>{const a=e.target.closest('article,a');if(a)$$('.px>img',a).forEach(resolve)})}

/* ---------- moving between faces ---------- */
const VIEWS=['home','education','defi','development','operations','projects','join','about'];
const FACE={development:0,projects:1,defi:2,education:3,operations:4,partners:5,about:6,join:7},view=n=>$('#v-'+n);
const mark=$$('.mark polygon'),head=$('header'),links=$$('header nav a,header .btn'),cards=Object.fromEntries($$('.pcard[id]').map(c=>[c.id.slice(2),c]));
const parse=()=>{const[h,sub]=location.hash.slice(1).split('/');return VIEWS.includes(h)?{name:h,sub}:{name:'home'}};
const faceOf=r=>r.name=='operations'&&r.sub=='partners'?5:FACE[r.name];
const openCard=id=>{for(const k in cards){const o=k==id,c=cards[k],b=c.firstElementChild;c.classList.toggle('on',o);c.lastElementChild.hidden=!o;b.setAttribute('aria-expanded',o)}};
const place=r=>{/* how far down the page this address points */
 const el=r.name=='operations'&&r.sub=='partners'?$('#partners2').closest('section'):r.name=='projects'&&cards[r.sub];if(!el)return 0;
 const m=view(r.name);return max(0,el.getBoundingClientRect().top-m.getBoundingClientRect().top+m.scrollTop-head.offsetHeight-16)};
const label=r=>{const f=faceOf(r),key='#'+(r.name=='projects'?'development':r.name);
 mark.forEach(p=>p.classList.toggle('on',+p.dataset.f===f));links.forEach(a=>a.getAttribute('href')==key?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))};

/* the structure seen whole, drawn behind a page that folds away and another that opens */
const atlas=document.createElement('div');atlas.className='atlas';atlas.hidden=true;atlas.setAttribute('aria-hidden','true');atlas.append(document.createElement('canvas'));document.body.append(atlas);
const far={lit:true},farField=new Field(atlas.firstChild,(w,h)=>cubeScene(far)(w,h));
const showAtlas=(a,b)=>{const W=document.documentElement.clientWidth,H=innerHeight;far.cell=W<820?3:4;const s=v=>round(v/far.cell/2)*2;
 far.w=s(min(W/4.5,H/4.4));far.h=s(far.w*far.cell*1.12);far.at=trio(s(W/2),round((H/far.cell-(far.w*1.56+far.h*2))/2)+4,far.w,far.h);
 far.heat=heatSet();far.heat.forEach((h,f)=>h.v=h.to=f==b?1:0);farField.size(W,H,far.cell);atlas.hidden=false;
 const g=faceGeom(far,b);farField.lx=(g.o[0]+g.u[0]/2)/far.cell;farField.ly=g.o[1]/far.cell;farField.draw(1);return[faceGeom(far,a),g]};
const flat='matrix(1,0,0,1,0,0)',onto=(g,W,H)=>`matrix(${g.u[0]/W},${g.u[1]/W},${g.v[0]/H},${g.v[1]/H},${g.o[0]},${g.o[1]})`;
const flare=document.createElement('div');flare.className='flare';flare.setAttribute('aria-hidden','true');document.body.append(flare);
const fireStar=m=>{const h=$('h1',m);if(!h||calm)return;const r=document.createRange();r.selectNodeContents(h);const b=[...r.getClientRects()].pop();if(!b||b.bottom<0)return;
 flare.style.left=min(b.right,document.documentElement.clientWidth-28)+'px';flare.style.top=b.top+b.height*.12+'px';flare.getAnimations().forEach(a=>a.cancel());
 flare.animate([{opacity:1,transform:'translate(-50%,-50%) scale(0)'},{opacity:1,transform:'translate(-50%,-50%) scale(1)',offset:.35},{opacity:1,transform:'translate(-50%,-50%) scale(.45)',offset:.7},{opacity:0,transform:'translate(-50%,-50%) scale(0)'}],{duration:560,easing:'steps(9)'})};

let now=null,running=null,pressed=null;
/* the face someone pressed, if they can see it */
const pressedGeom=()=>{const el=pressed;pressed=null;if(!el||!el.isConnected)return;const b=el.getBoundingClientRect();if(b.bottom<0||b.top>innerHeight)return;
 if(el.matches('.face')){const o=inner.getBoundingClientRect(),g=faceGeom(main3,+el.dataset.f);return{...g,o:[g.o[0]+o.left,g.o[1]+o.top]}}
 /* a side of the turning cube, if it faces the visitor squarely enough to open */
 const side=el.fc||el,g=side.geom;if(!g||g.u[0]<g.w*.4)return;const o=side.parentNode.getBoundingClientRect();return{...g,o:[g.o[0]+o.left,g.o[1]+o.top]}};
addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;pressed=a.matches('.face,.fc,.say')?a:null;
 if(a.getAttribute('href')==location.hash&&now){e.preventDefault();running?.();scrollTo({top:place(now),behavior:calm?'auto':'smooth'})}});

function travel(first){
 running?.();
 const to=parse(),from=now;now=to;label(to);menu(false);if(dlg.open)shut(true);
 if(to.name=='projects')openCard(cards[to.sub]?to.sub:null);
 const A=from&&view(from.name),B=view(to.name);
 const settle=()=>{VIEWS.forEach(n=>{const m=view(n);m.hidden=n!=to.name;m.classList.remove('sheet','over')});atlas.hidden=true;document.body.classList.remove('moving');layHero();dispatchEvent(new Event('resize'));scrollTo(0,place(to));dispatchEvent(new Event('scroll'));
  if(!first){const h=$('h1',B);h.tabIndex=-1;h.focus({preventScroll:true});if(to.name!='home'&&!place(to))fireStar(B)}};
 if(first||calm||A==B){pressed=null;return settle()}
 const W=document.documentElement.clientWidth,H=innerHeight,anims=[];
 const lift=(m,y)=>{m.hidden=false;m.classList.add('sheet');m.scrollTop=y},ease='cubic-bezier(.62,0,.12,1)';
 const y0=scrollY,seenAt=from.name=='home'?pressedGeom():null;document.body.classList.add('moving');
 const unfold=(g,o)=>{lift(B,0);B.scrollTop=place(to);B.classList.add('over');anims.push(B.animate([{transform:onto(g,W,H)},{transform:flat}],{easing:ease,fill:'both',...o}))};
 const fold=(g,o)=>{lift(A,y0);anims.push(A.animate([{transform:flat},{transform:onto(g,W,H)}],{easing:'cubic-bezier(.7,0,.6,1)',fill:'both',...o}))};
 if(seenAt)unfold(seenAt,{duration:500});
 else if(to.name=='home'){/* the page closes back onto its own face */
  const f=faceOf(from);B.hidden=false;A.classList.add('over');lift(A,y0);layHero();scrollTo(0,0);
  if(!wide.matches)mono.scrollTo({left:floor(f/3)*main3.step,behavior:'instant'});
  const g=faceGeom(main3,f),o=inner.getBoundingClientRect();cubes.draw(performance.now()/1000);
  anims.push(A.animate([{transform:flat},{transform:onto({...g,o:[g.o[0]+o.left,g.o[1]+o.top]},W,H)}],{duration:440,easing:ease,fill:'both'}))}
 else if(from.name=='home'){const[,g]=showAtlas(0,faceOf(to));A.hidden=true;unfold(g,{duration:420,delay:50})}
 else{const[a,b]=showAtlas(faceOf(from),faceOf(to));fold(a,{duration:220});unfold(b,{duration:330,delay:170});B.style.visibility='hidden';setTimeout(()=>B.style.visibility='',170)}
 let done=false;const end=()=>{if(done)return;done=true;running=null;anims.forEach(a=>a.cancel());B.style.visibility='';settle()};running=end;
 Promise.all(anims.map(a=>a.finished)).then(end,()=>{})}
/* any input finishes the move at once */
for(const e of['wheel','touchstart','pointerdown','keydown'])addEventListener(e,()=>running?.(),{passive:true,capture:true});

/* ---------- menu ---------- */
const mb=$('.mb'),menu=o=>{head.classList.toggle('op',o);mb.setAttribute('aria-expanded',o)};
mb.onclick=()=>menu(!head.classList.contains('op'));
addEventListener('click',e=>{if(!head.contains(e.target))menu(false)});
addEventListener('keydown',e=>{if(e.key=='Escape'&&head.classList.contains('op')){menu(false);mb.focus()}});

/* ---------- rails ---------- */
const smooth=calm?'auto':'smooth';
for(const sec of $$('.show')){const el=$('.slides',sec),f=[...el.children],pv=$('.prev',sec),nx=$('.next',sec),ct=$('.count',sec);let i=0;
 const off=k=>min(f[k].offsetLeft-f[0].offsetLeft,el.scrollWidth-el.clientWidth),note=()=>{let m=1e9;f.forEach((_,k)=>{const d=abs(off(k)-el.scrollLeft);if(d<m-1){m=d;i=k}});pv.disabled=i==0;nx.disabled=i==f.length-1;ct.textContent=(i+1)+' of '+f.length};
 const go=k=>el.scrollTo({left:off(clamp(k,0,f.length-1)),behavior:smooth});pv.onclick=()=>go(i-1);nx.onclick=()=>go(i+1);
 el.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();go(i+d)}});el.addEventListener('scroll',note,{passive:true});addEventListener('resize',note);note()}
/* sideways rails that wrap around at both ends */
const loop=(r,a,b)=>{const go=d=>{const w=r.children[1].offsetLeft-r.children[0].offsetLeft,m=r.scrollWidth-r.clientWidth;let x=r.scrollLeft+d*w;if(d>0&&r.scrollLeft>=m-2)x=0;else if(d<0&&r.scrollLeft<=2)x=m;r.scrollTo({left:x,behavior:smooth})};a.onclick=()=>go(-1);b.onclick=()=>go(1)};
loop($('#hcards'),$('#hprev'),$('#hnext'));for(const c of $$('.car'))loop($('.rail',c),$('.cp',c),$('.cn',c));
for(const b of $$('.mo'))b.onclick=()=>{const o=b.getAttribute('aria-expanded')!='true';b.setAttribute('aria-expanded',o);b.textContent=o?'less':'more';b.parentNode.classList.toggle('op',o)};

/* partners: one list, shown as two passing rows, a full wall, and again on Operations */
{const src=$('#partners'),b=$('#pall');for(const k of['partners2','partners3'])$('#'+k).innerHTML=src.innerHTML;
 b.onclick=()=>{const all=b.getAttribute('aria-expanded')!='true';b.setAttribute('aria-expanded',all);b.textContent=all?'Show less':'See all';src.hidden=all;$('#partners3').hidden=!all;move()};
 const all=$$('img',src),half=ceil(all.length/2),rows=[all.slice(0,half),all.slice(half)].map(l=>{const r=document.createElement('div');r.className='pr';l.forEach(i=>{const d=document.createElement('div');d.className='pc';d.append(i);r.append(d)});return r});src.replaceChildren(...rows);
 const move=()=>{if(calm||!src.clientWidth)return;const r=src.getBoundingClientRect();if(r.bottom<-200||r.top>innerHeight+200)return;const p=clamp((innerHeight-r.top)/(innerHeight+r.height));rows.forEach((w,n)=>w.style.transform=`translate3d(${-max(0,w.offsetWidth-src.clientWidth)*(n?1-p:p)}px,0,0)`)};
 addEventListener('scroll',move,{passive:true});addEventListener('resize',move)}

/* ---------- projects ---------- */
/* card art: a 32 x 18 grid of squares, like the blocks of the cubes */
const D=['111','101','101','101','111'],F={'4':['101','101','111','001','001'],'0':D,'2':['111','001','111','100','111']},hy=Math.hypot,
A={passmark:(x,y)=>{if(x<5||x>26||y<4||y>13)return 0;if((x==19||x==20)&&(y==4||y==13))return 0;if(x==19)return y%2?0:2;if(x>7&&x<17&&y>5&&y<12)return[1,2,1,1,2,1,2,1,1][x-8];return x>19?3:2},
stablepay:(x,y)=>{const a=hy(x-11.5,y-8.5),b=hy(x-20.5,y-8.5);return a<6?(a>4.6?1:3):b<6?(b>4.6?1:2):0},
boilermarket:(x,y)=>{const v=9+4.5*Math.sin(x/4.6)-x*.12;return x<3||x>28?0:Math.abs(y-v)<.9?1:y>v&&y<15?3:y<v&&y>2&&x%2&&y%2?2:0},
'creator-payments':(x,y)=>{const w=(x-10)*.62;if(x>=10&&x<=22&&Math.abs(y-8.5)<=7.4-w)return x<13?1:2;return hy(x-25,y-13)<2.2?1:0},
x402:(x,y)=>{const i=Math.floor((x-4)/8),c='402'[i];if(!c||y<4||y>13)return 0;const u=Math.floor(((x-4)%8)/2),v=Math.floor((y-4)/2);return u<3&&F[c][v][u]=='1'?(i==1?2:1):0},
monitor:(x,y)=>{const q=[9,9,9,9,9,9,8,9,9,10,6,3,7,13,15,11,9,9,8,8,9,9,9,7,5,9,12,10,9,9,9,9][x],r=[9,9,9,9,9,9,9,9,9,9,9,9,3,8,13,14,10,9,9,8,8,9,9,9,7,6,9,11,9,9,9,9][x];return y>=Math.min(q,r)&&y<=Math.max(q,r)?1:(y%4==1&&x%2)?3:0},
attendance:(x,y)=>{const a=Math.abs((x-9)-(y-8))<1.6&&x>=8&&x<=14&&y<15,b=Math.abs((x-13)+(y-13))<1.6&&x>=13&&x<=24;return a||b?1:(x>5&&x<27&&y>1&&y<16&&(x+y)%2)?3:0},
'club-llm':(x,y)=>{if(x>=6&&x<=25&&y>=3&&y<=12)return(y==6&&x>8&&x<23)||(y==9&&x>8&&x<18)?1:2;return y>12&&y<16&&x>8&&x<8+(17-y)?2:0},
'nft-collection':(x,y)=>{const i=Math.floor((x-4)/8),j=Math.floor((y-1)/8),u=(x-4)%8,v=(y-1)%8;if(x<4||i>2||y<1||j>1||u>6||v>6)return 0;const m=Math.min(u,6-u),s=(m*7+v*5+i*11+j*17+m*v)%5;return s<2?0:s==2?1:s==3?2:3},
investments:(x,y)=>{const i=Math.floor((x-2)/5),u=(x-2)%5,h=[3,5,4,8,10,14][i];if(x<2||!h||u>2||y>16)return 0;const t=17-h;return y<t?0:y==t?1:i==5?2:3},
research:(x,y)=>{const r=hy(x-20.5,y-9);if(r<5.4)return r>4?1:(y%2==1&&x>17&&x<24)?2:0;if(x>23&&x<28&&y>11&&Math.abs((x-24)-(y-12.500))<1.300)return 1;if(x>5&&x<19&&y>0&&y<17)return y>2&&y<15&&y%3==0&&x>7&&x<(y%2?17:14)?2:3;return 0},
consulting:(x,y)=>{const a=x>3&&x<18&&y>1&&y<9||(y>8&&y<12&&x>5&&x<14-y+3&&x<9),b=x>13&&x<29&&y>6&&y<14||(y>13&&y<17&&x<27&&x>y+8);if(b)return y==10&&(x==17||x==21||x==25)?3:2;if(a&&x<13||a&&y<6)return y==4&&x>5&&x<16||y==6&&x>5&&x<11?3:1;return 0},
governance:(x,y)=>{if(x>6&&x<26&&y>9&&y<17)return y==10?(x>9&&x<23?1:2):3;if(x>10&&x<22&&y>0&&y<10){const k=(x>12&&x<16&&Math.abs(y-x+8)<1)||(x>14&&x<20&&Math.abs(y+x-22)<1);return k?3:1}return 0}};
const TINT=['#2a1550','#ffffff','#a855f7','#5b21b6'];
$$('canvas[data-a]').forEach(c=>{const k=20,g=c.getContext('2d');c.width=32*k;c.height=18*k;for(let y=0;y<18;y++)for(let x=0;x<32;x++){const v=A[c.dataset.a](x,y)||0,z=v?k*.9:k*.2;g.fillStyle=TINT[v];g.fillRect(x*k+(k-z)/2,y*k+(k-z)/2,z,z)}});
for(const id in cards){const b=cards[id].firstElementChild;b.onclick=()=>{const on=cards[id].classList.contains('on')?null:id;openCard(on);history.replaceState(null,'','#projects'+(on?'/'+on:''));now=parse();if(on)scrollTo({top:place(now),behavior:smooth})}}
/* development: the cards move along by themselves. The set is repeated once so it can loop. */
{const reel=$('#reel'),stop=$('#rstop'),n=reel.children.length,box=reel.parentNode;let run=!calm,busy=false,hold=0;
 [...reel.children].forEach(a=>{const c=a.cloneNode(true);$('canvas',c).getContext('2d').drawImage($('canvas',a),0,0);c.setAttribute('aria-hidden','true');c.tabIndex=-1;reel.append(c)});
 const step=()=>reel.children[1].offsetLeft-reel.children[0].offsetLeft;
 const go=d=>{const s=step();if(!s)return;const all=s*n;if(d>0&&reel.scrollLeft>=all-2)reel.scrollLeft-=all;if(d<0&&reel.scrollLeft<s-2)reel.scrollLeft+=all;reel.scrollTo({left:(round(reel.scrollLeft/s)+d)*s,behavior:smooth})};
 const lab=()=>{stop.innerHTML='<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path fill="currentColor" d="'+(run?'M3 2h4v14H3zM11 2h4v14h-4z':'M4 1.5v15L16 9z')+'"/></svg>';stop.setAttribute('aria-label',run?'Pause slideshow':'Play slideshow')};lab();stop.onclick=()=>{run=!run;lab()};
 $('#rprev').onclick=()=>go(-1);$('#rnext').onclick=()=>go(1);
 reel.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();go(d)}});
 reel.addEventListener('pointerenter',e=>busy=e.pointerType=='mouse');reel.addEventListener('pointerleave',()=>{busy=false;hold=performance.now()});reel.addEventListener('touchstart',()=>hold=performance.now()+6000,{passive:true});
 setInterval(()=>{if(run&&!busy&&!running&&!box.querySelector(':focus-visible')&&!document.hidden&&performance.now()>hold)go(1)},3500)}

/* opens the visitor's own mail app with their answers filled in. Nothing is sent or stored by this page. */
{const v=i=>$('#'+i).value.trim();$('#cf-s').onclick=()=>{const n=v('cf-n'),c=v('cf-c'),m=v('cf-m'),a=document.createElement('a');
 a.href='mailto:boilerblockchain@gmail.com?subject='+encodeURIComponent('External project'+(c?': '+c:''))+'&body='+encodeURIComponent([m,[n,c].filter(Boolean).join(', ')].filter(Boolean).join('\n\n'));document.body.append(a);a.click();a.remove()}}

/* ---------- Proof of Work: a block slides out of the shaft wall ---------- */
const dlg=$('#evd'),q=s=>$(s,dlg),xtra=$('#xtra').content;
const slide=()=>innerWidth<821?'translateY(100%)':dlg.classList.contains('l')?'translateX(-100%)':'translateX(100%)';
let closing=null;
const shut=at=>{if(closing){if(at===true){closing.cancel();closing=null;dlg.close()}return}if(calm||at===true)return dlg.close();closing=dlg.animate([{transform:'none'},{transform:slide()}],{duration:220,easing:'cubic-bezier(.6,0,.9,.4)'});closing.onfinish=()=>{closing=null;dlg.close()}};
const find=k=>$('#v-about .rail '+k)||xtra.querySelector(k);
$$('.pw2 article').forEach((a,n)=>{$('button',a).onclick=()=>{const box=$('.shots',a),link=$('.all',box),imgs=$$('img',box).map(i=>i.cloneNode());
 q('h2').textContent=$('h3',a).textContent;q('.tg').textContent=$('.tg',a).textContent;q('.ds').textContent=$('.bd>p:last-child',a).textContent;if(link)q('.ds').append(' ',link.cloneNode(true));
 q('.gal').className='gal n'+min(imgs.length,3);q('.gal').replaceChildren(...imgs);
 const ids=k=>a.dataset[k].split(' ').filter(Boolean),posts=[...ids('x').map(k=>find('a.tw[href$="'+k+'"]')),...ids('i').map(k=>find('a[href*="/p/'+k+'/"]')?.closest('.ip'))].filter(Boolean).map(p=>p.cloneNode(true));
 posts.forEach(p=>{const b=$('.mo',p);if(b){p.classList.remove('op');b.textContent='more';b.setAttribute('aria-expanded','false');b.onclick=()=>{const o=p.classList.toggle('op');b.setAttribute('aria-expanded',o);b.textContent=o?'less':'more'}}});q('.pst').replaceChildren(...posts);
 dlg.classList.toggle('l',n%2==0);dlg.showModal();dlg.scrollTop=0;document.documentElement.classList.add('held');if(!calm)dlg.animate([{transform:slide()},{transform:'none'}],{duration:420,easing:'cubic-bezier(.16,1,.3,1)'})}});
q('.cl2').onclick=shut;dlg.addEventListener('click',e=>{if(e.target==dlg)shut()});dlg.addEventListener('cancel',e=>{e.preventDefault();shut()});dlg.addEventListener('close',()=>document.documentElement.classList.remove('held'));

/* ---------- start ---------- */
history.scrollRestoration='manual';
layHero();seen.observe(cubes.c);
$$('.room').forEach(c=>{new Field(c,ROOMS[c.dataset.room]).fill(W=>W<700?3:4);seen.observe(c)});
crowd($('.crowd img'),$('.crowd canvas'));
addEventListener('resize',layHero);addEventListener('hashchange',()=>travel());travel(true);
})();
