
/* Development: a little round train parked on top of the GitHub map. It blinks, and its steam comes out as tiny cubes. Tap it and it hops and says what the map is; styles in themes/shirt.css */
{const T=document.querySelector('#v-development .top'),c=document.createElement('canvas'),g=c.getContext('2d'),S=4,W=40,H=50,O=17,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const b=document.createElement('button'),say=document.createElement('span');b.type='button';b.className='choo';b.setAttribute('aria-label','What is this map?');say.className='chat';say.setAttribute('role','status');c.width=W*S;c.height=H*S;c.setAttribute('aria-hidden','true');b.append(c);T.append(say,b);
let hush=0;b.onclick=()=>{clearTimeout(hush);say.textContent='our devs’ github activity';hush=setTimeout(()=>say.textContent='',5000);if(!calm)c.animate([{transform:'none'},{transform:'translateY(-14px)'},{transform:'none'},{transform:'translateY(-5px)'},{transform:'none'}],{duration:520,easing:'steps(8)'})};
const K='#130d20',A='#5f3bb5',B='#9470e6',L='#d3c0ff',G='#f6bf55',D='#c47f2a',Y='#ffe3a3',X='#ffffff',P='#f09ab0';
const r=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x*S,y*S,w*S,h*S)},disc=(x,y,d,k)=>{const R=d/2;for(let j=0;j<d;j++){const v=j+.5-R,w=Math.round(Math.sqrt(R*R-v*v));r(x+R-w,y+j,2*w,1,k)}};
const cube=(x,y,a,b,d)=>{r(x+2,y,2,1,a);r(x,y+1,6,1,a);r(x+2,y+2,2,1,a);r(x,y+2,2,1,b);r(x,y+3,3,2,b);r(x+1,y+5,2,1,b);r(x+4,y+2,2,1,d);r(x+3,y+3,3,2,d);r(x+3,y+5,2,1,d)};
const draw=t=>{g.clearRect(0,0,c.width,c.height);
/* two cubes on their way up, half a loop apart */
for(const i of[0,1]){const u=(t/5200+i*.5)%1;g.globalAlpha=Math.min(1,(1-u)*3);cube(13+Math.round(u*17),Math.round(O+1-u*18),...(i?[Y,G,D]:[L,B,A]))}g.globalAlpha=1;
const o=O;r(13,o+4,6,1,G);r(12,o+5,8,1,G);r(14,o+6,4,3,D);disc(4,o+7,24,A);disc(6,o+9,20,L);r(9,o+12,1,2,X);r(10,o+11,2,1,X);
for(const x of[8,20])if(t%4100>3950)r(x,o+20,4,1,K);else{r(x+1,o+17,2,5,K);r(x,o+18,4,3,K);r(x,o+18,2,2,X);r(x+2,o+20,1,1,B)}
r(14,o+20,1,1,K);r(17,o+20,1,1,K);r(15,o+21,2,1,K);r(7,o+23,3,1,P);r(22,o+23,3,1,P);
r(4,o+27,24,1,G);r(3,o+28,26,1,G);r(4,o+29,24,1,D);r(6,o+28,2,1,Y);r(24,o+28,2,1,Y);for(const x of[6,20]){r(x,o+30,6,2,B);r(x+1,o+32,4,1,B)}};
let last=0;const go=t=>{requestAnimationFrame(go);if(t-last<80||!c.offsetParent)return;last=t;draw(t)};draw(1900);if(!calm)requestAnimationFrame(go)}
