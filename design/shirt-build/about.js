
/* About Us: put the board, X and Instagram sections in old-computer windows (styles in themes/about.css) */
{const A=document.querySelector('#v-about'),mk=(t,c)=>{const e=document.createElement(t);if(c)e.className=c;return e};
const wrap=(sec,...top)=>{const w=mk('div','win'),b=mk('div','bar'),i=mk('i');i.setAttribute('aria-hidden','true');b.append(i,...top);w.append(b);for(const c of[...sec.children])if(!c.classList.contains('pjh'))w.append(c);sec.replaceChildren(w)};
const board=A.querySelector('.tm').closest('section');board.classList.add('desk');board.removeAttribute('style');wrap(board,board.querySelector('h2'));
board.querySelectorAll('.pp>a:first-child').forEach(a=>a.classList.add('face'));
A.querySelectorAll('.car').forEach(s=>{if(/Instagram/.test(s.getAttribute('aria-label')))s.classList.add('on-insta');wrap(s,s.querySelector('h2'),s.querySelector('.pjh .all'))})}
