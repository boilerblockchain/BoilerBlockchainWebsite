// Makes design/site-draft/site-mockup-5.html (the shirt design) from site-draft/index.html,
// so the content stays the same. Run: node design/shirt-build/build.mjs
import fs from 'fs';
const here=f=>new URL(f,import.meta.url),site=f=>new URL('../site-draft/'+f,import.meta.url);
let s=fs.readFileSync(site('index.html'),'utf8');
const rep=(a,b)=>{const n=s.split(a).length-1;if(n!=1)throw Error(n+' matches: '+a);s=s.replace(a,()=>b)};
s=s.replace(/<link id="theme-fonts"[^>]*>/,'<link id="theme-fonts" rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:ital,wdth,wght@0,100..125,400..800;1,100,800&display=swap"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bakbak+One&display=block"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Silkscreen&display=swap"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bai+Jamjuree:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&display=swap">');
rep('<link id="theme-css" rel="stylesheet" href="themes/protocol.css?v=3">','');rep('<header>','<link id="theme-css" rel="stylesheet" href="themes/shirt.css?v=32"><link rel="stylesheet" href="themes/servers.css?v=2"><link rel="stylesheet" href="themes/about.css?v=6"><header>');
rep('>About us</a></nav><button','>About us</a><a class="mj" href="#join">Join</a></nav><button');rep('Boiler Blockchain website draft</title>','Boiler Blockchain, shirt mockup</title>');
rep('</script></html>','</script><script>{'+fs.readFileSync(here('art.js'),'utf8').replace('CONTRIB',()=>fs.readFileSync(here('contrib.json'),'utf8'))+fs.readFileSync(here('servers.js'),'utf8')+fs.readFileSync(here('about.js'),'utf8')+fs.readFileSync(here('train.js'),'utf8')+fs.readFileSync(here('tetris.js'),'utf8')+'}</script></html>');{const[o,n]=JSON.parse(fs.readFileSync(here('partners.json'),'utf8'));rep(o,n)}s=s.replaceAll('About us','About Us');fs.writeFileSync(site('site-mockup-5.html'),s);
