
/* About Us: a falling-blocks game that plays itself; tap the bricks to take over. On computers it is the ground under the title, edge to edge, and pieces fall in front of the words. On phones it closes the page. Styles in themes/about.css */
{const A=document.querySelector('#v-about'),T=A.querySelector('.top'),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e};
const box=el('div','fall'),cv=document.createElement('canvas'),bar=el('div','fsay'),go=el('button','fgo','Tap the blocks to play'),say=el('span','fsc'),pad=el('div','fpad'),g=cv.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
go.type='button';say.setAttribute('role','status');cv.setAttribute('aria-hidden','true');bar.append(say,go,el('span','fhow','Arrows move and turn, space drops'));box.append(cv);const end=el('section','fend');end.setAttribute('aria-label','Brick game');[...A.querySelectorAll(':scope>section')].pop().after(end);T.append(bar,box,pad);
/* each piece: its cells in a square of side n */
const P=[[4,[[0,1],[1,1],[2,1],[3,1]]],[2,[[0,0],[1,0],[0,1],[1,1]]],[3,[[1,0],[0,1],[1,1],[2,1]]],[3,[[1,0],[2,0],[0,1],[1,1]]],[3,[[0,0],[1,0],[1,1],[2,1]]],[3,[[0,0],[0,1],[1,1],[2,1]]],[3,[[2,0],[0,1],[1,1],[2,1]]]];
const turn=p=>({...p,c:p.c.map(([x,y])=>[p.n-1-y,x])});
let C=0,R=0,s=0,wide=false,B=[],p=null,aim=null,mode='idle',lines=0,score=0,bag=[],flash=null,next=0,seen=false,over=0;
const deal=()=>{if(!bag.length)bag=[0,1,2,3,4,5,6].sort(()=>Math.random()-.5);const k=bag.pop(),[n,c]=P[k];return{k,n,c,x:(C-n)>>1,y:k?0:-1}};
const fits=(q,x=q.x,y=q.y)=>q.c.every(([a,b])=>a+x>=0&&a+x<C&&b+y<R&&(b+y<0||B[b+y][a+x]<0));
const rows=()=>B.map((r,i)=>r.every(v=>v>=0)?i:-1).filter(i=>i>=0);
const put=q=>q.c.forEach(([a,b])=>{if(b+q.y>=0)B[b+q.y][a+q.x]=q.k});
const drop=ls=>{B=B.filter((_,i)=>!ls.includes(i));while(B.length<R)B.unshift(Array(C).fill(-1))};
/* the self-playing side builds a tidy pile, leaves the last column open, then clears it once the pile is tall */
const think=q0=>{const hi=B.findIndex(r=>r.some(v=>v>=0)),tall=hi>=0&&R-hi>=(wide?4:6);let best=null,q=q0;for(let t=0;t<4;t++,q=turn(q))for(let x=-2;x<C;x++){let y=-2;if(!fits(q,x,y))continue;while(fits(q,x,y+1))y++;
const on=new Set(q.c.map(([a,b])=>(b+y)*C+a+x)),is=(X,Y)=>B[Y][X]>=0||on.has(Y*C+X);let holes=0,bump=0,sum=0,ln=0,pv=null,last=0;
for(let X=0;X<C;X++){let h=0;for(let Y=0;Y<R;Y++){if(is(X,Y)){if(!h)h=R-Y}else if(h)holes++}if(X<C-1){if(pv!=null)bump+=Math.abs(h-pv);pv=h}else last=h;sum+=h*h}
for(let Y=0;Y<R;Y++){let f=true;for(let X=0;X<C&&f;X++)f=is(X,Y);ln+=f}
const v=-holes*9-bump*.6-sum*(tall?.09:.04)+(tall?ln*9:ln>2?20:-ln*2)-(tall?0:last*3)-(q.c.some(([,b])=>b+y<0)?99:0);if(!best||v>best.v)best={v,c:q.c,x,y,t}}return best};
const fresh=()=>{B=Array.from({length:R},()=>Array(C).fill(-1));bag=[];flash=null};
const seed=()=>{fresh();for(let i=0;i<Math.round(C*(wide?3.2:R*.33)/4);i++){const q=deal(),b=think(q);if(!b)break;put({...q,...b});drop(rows())}p=null};
/* bricks: a cream block, with a pixel pattern for each shape */
const css=getComputedStyle(document.documentElement),ink=()=>css.getPropertyValue('--ink').trim()||'#f3ecdc',bg=()=>css.getPropertyValue('--bg').trim()||'#0b0b0c';
const brick=(x,y,k)=>{const X=Math.round(x*s),Y=Math.round(y*s),w=Math.round((x+1)*s)-X-2,h=Math.round((y+1)*s)-Y-2,u=w/8,I=ink(),K=bg(),r=(a,b,c,d,f)=>{g.fillStyle=f;const l=Math.round(a*u),t=Math.round(b*u);g.fillRect(X+l,Y+t,Math.round((a+c)*u)-l,Math.round((b+d)*u)-t)};
g.fillStyle=K;g.fillRect(X-2,Y-2,w+4,h+4);g.fillStyle=I;g.fillRect(X,Y,w,h);
if(k==0){r(1,1,6,6,K);r(2,2,4,4,I)}else if(k==1){r(1,1,6,6,K)}else if(k==2){r(3,3,2,2,K)}else if(k==3){for(let i=0;i<9;i++)r(1+i%3*2+(i/3|0)%2,1+(i/3|0)*2,1,1,K)}else if(k==5){r(1,1,6,6,K);r(3,3,2,2,I)}else if(k==6){r(1,1,6,1,K);r(1,1,1,6,K)}};
const draw=()=>{if(!s)return;g.clearRect(0,0,C*s,R*s);B.forEach((r,y)=>{if(flash?.ls.includes(y)&&flash.n%2)return;r.forEach((k,x)=>{if(k>=0)brick(x,y,k)})});
if(p){if(mode=='play'){let y=p.y;while(fits(p,p.x,y+1))y++;g.strokeStyle=ink();g.globalAlpha=.45;g.lineWidth=2;p.c.forEach(([a,b])=>b+y>=0&&g.strokeRect((a+p.x)*s+2,(b+y)*s+2,s-6,s-6));g.globalAlpha=1}p.c.forEach(([a,b])=>brick(a+p.x,b+p.y,p.k))}};
const tell=()=>{box.classList.toggle('on',mode=='play');A.classList.toggle('playing',mode=='play');go.textContent=mode=='play'?'Stop':mode=='over'?'Play again':'Tap the blocks to play';say.textContent=mode=='idle'?'':(mode=='over'?'Game over. ':'')+'Lines '+lines+'  Score '+score};
const spawn=()=>{p=deal();if(!fits(p)){if(mode=='play'){p=null;mode='over';over=performance.now();tell()}else seed()}else if(mode=='idle')aim=think(p)};
const land=()=>{put(p);const top=p.c.some(([,b])=>b+p.y<0),ls=rows();p=null;if(ls.length){flash={ls,n:0};if(mode=='play'){lines+=ls.length;score+=[0,100,300,500,800][ls.length];tell()}}else if(top&&mode=='play'){mode='over';over=performance.now();tell()}else if(top)seed()};
const pace=()=>mode=='play'?Math.max(110,620-lines*22):85;
const step=()=>{if(flash){if(++flash.n>5){drop(flash.ls);flash=null}return 60}if(mode=='over')return 200;if(!p){spawn();return pace()}
if(mode=='idle'&&aim&&p.y>=1){if(aim.t){const q=turn(p);aim.t--;p=q}else for(let i=wide?4:1;i--&&p.x!=aim.x;){const x=p.x+Math.sign(aim.x-p.x);if(!fits(p,x))break;p.x=x}}
if(fits(p,p.x,p.y+1))p.y++;else land();return pace()};
const tick=t=>{requestAnimationFrame(tick);if(!seen||!s||document.hidden)return;if(mode=='over'&&t-over>15000){mode='idle';lines=score=0;seed();tell();draw()}if(calm&&mode=='idle')return;if(t<next)return;next=t+step();draw()};
const start=()=>{if(mode=='over')wide?seed():fresh();lines=score=0;mode='play';aim=null;if(!p&&!flash)spawn();next=performance.now()+500;tell();draw()};
const stop=()=>{mode='idle';if(p)aim=think(p);tell();draw()};
const act=a=>{if(mode!='play'||!p)return;if(a=='l'||a=='r'){const x=p.x+(a=='l'?-1:1);if(fits(p,x))p.x=x}
else if(a=='t'){const q=turn(p);for(const[dx,dy]of[[0,0],[-1,0],[1,0],[-2,0],[2,0],[0,-1]])if(fits(q,p.x+dx,p.y+dy)){p={...q,x:p.x+dx,y:p.y+dy};break}}
else if(a=='d'){if(fits(p,p.x,p.y+1)){p.y++;score++;next=performance.now()+pace()}}
else{while(fits(p,p.x,p.y+1)){p.y++;score+=2}land();next=performance.now()+90}tell();draw()};
go.onclick=()=>{mode=='play'?stop():start();if(mode=='play')go.blur()};
addEventListener('keydown',e=>{if(mode!='play'||!seen||e.metaKey||e.ctrlKey||e.altKey)return;if(e.key=='Escape')return stop();if(e.target.closest?.('a,button,input')&&e.key==' ')return;const a={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'t',ArrowDown:'d',' ':'h'}[e.key];if(a){e.preventDefault();if(e.repeat&&(a=='t'||a=='h'))return;act(a)}});
/* on the bricks: tap starts, then tap turns, drag moves, a quick flick down drops */
let f=null,late=0;cv.addEventListener('click',()=>{if(mode!='play'){if(mode=='over'&&performance.now()-over<600)return;start();late=performance.now()}else if(performance.now()-late>80)act('t')});
cv.addEventListener('pointerdown',e=>{if(mode!='play')return;f={x:e.clientX,y:e.clientY,y0:e.clientY,t:e.timeStamp,m:false,k:p};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!f||f.k!=p&&!f.m&&!p)return;while(Math.abs(e.clientX-f.x)>=s*.8){const d=Math.sign(e.clientX-f.x);f.x+=d*s*.8;f.m=true;act(d<0?'l':'r')}while(e.clientY-f.y>=s&&e.timeStamp-f.t>220){f.y+=s;f.m=true;act('d')}});
cv.addEventListener('pointerup',e=>{if(!f)return;if(e.timeStamp-f.t<=260&&e.clientY-f.y0>s*1.4&&!f.m){f.m=true;act('h')}if(f.m)late=performance.now();f=null});cv.addEventListener('pointercancel',()=>f=null);
[['l','Move left','M15 4 7 12l8 8'],['t','Turn','M19 12a7 7 0 1 1-2-5M17 2v5h-5'],['d','Move down','M4 9l8 8 8-8'],['r','Move right','M9 4l8 8-8 8']].forEach(([a,n,d])=>{const b=el('button');b.type='button';b.setAttribute('aria-label',n);b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3" d="'+d+'"/></svg>';let h=0;const end=()=>clearInterval(h);b.onpointerdown=e=>{e.preventDefault();act(a);end();if(a!='t')h=setInterval(()=>act(a),110)};b.onpointerup=b.onpointerleave=b.onpointercancel=end;b.onclick=e=>{if(!e.detail)act(a)};pad.append(b)});
const lay=()=>{const m=innerWidth<=820,home=m?end:T;if(bar.parentNode!=home)home.append(bar,box,pad);const w=box.clientWidth,H=box.clientHeight;if(!w)return;const c=m?12:Math.max(20,Math.min(40,Math.round(w/46))),z=w/c,r=m?12:Math.ceil(H/z),d=Math.min(devicePixelRatio||1,2);wide=!m;
s=z;if(C!=c){C=c;R=r;mode='idle';seed();tell()}else if(R!=r){/* same width, new height: add or cut empty rows at the top */const n=r-R;R=r;if(n>0)B.unshift(...Array.from({length:n},()=>Array(C).fill(-1)));else B.splice(0,-n);if(p)p.y+=n;if(flash)flash.ls=flash.ls.map(i=>i+n)}cv.width=Math.round(w*d);cv.height=Math.round(z*r*d);cv.style.setProperty('height',z*r+'px','important');g.setTransform(d,0,0,d,0,0);
draw()};
new ResizeObserver(lay).observe(box);addEventListener('resize',lay);new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;if(!seen&&mode=='play')stop()}).observe(box);lay();requestAnimationFrame(tick)}
