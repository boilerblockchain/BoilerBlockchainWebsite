// Fills contrib.json for the Development header: one square per day for the last 53 weeks.
// Adds together the public contribution counts of everyone in contrib-devs.json (GitHub usernames).
// plus commits to the club's public repos by anyone else, so nothing counts twice. Run: node design/shirt-build/contrib.mjs, then build.mjs
import fs from 'fs';
import {execFileSync} from 'child_process';
const here=f=>new URL(f,import.meta.url),devs=JSON.parse(fs.readFileSync(here('contrib-devs.json'),'utf8')),day=86400000;
const today=new Date(new Date().toISOString().slice(0,10)),first=new Date(+today-(52*7+today.getUTCDay())*day),sum={};let total=0;
const add=(d,n)=>sum[d]=(sum[d]||0)+n;
for(const u of devs){// signed out, so only what anyone can see on the profile
  const r=await fetch('https://github.com/users/'+encodeURIComponent(u)+'/contributions');if(!r.ok)throw Error(u+': '+r.status);const h=await r.text(),id={};
  for(const[t]of h.matchAll(/<td[^>]*data-date[^>]*>/g))id[t.match(/ id="([^"]+)"/)[1]]=t.match(/data-date="([^"]+)"/)[1];
  if(!Object.keys(id).length)throw Error(u+': no calendar found');let n=0;
  for(const[,k,v]of h.matchAll(/<tool-tip[^>]*for="([^"]+)"[^>]*>\s*(\d[\d,]*) contribution/g))if(id[k]){const c=+v.replace(/,/g,'');add(id[k],c);n+=c}total+=n;console.log(u,n)}
if(devs.length&&!total)throw Error('GitHub changed its page: no counts found, keeping the old map');
const mine=new Set(devs.map(d=>d.toLowerCase()));let club=0;
for(const o of['Boiler-Blockchain','boilerblockchain']){const gh=(p,q)=>execFileSync('gh',['api',p,'--paginate','-q',q],{encoding:'utf8'}).split('\n').filter(Boolean);
  for(const r of gh(`users/${o}/repos?per_page=100`,'.[]|select((.private or .fork)|not)|[.full_name,.pushed_at]|@tsv')){const[n,p]=r.split('\t');if(new Date(p)>=first)gh(`repos/${n}/commits?per_page=100&since=${first.toISOString()}`,'.[]|[.commit.author.date[:10],.author.login//""]|@tsv').forEach(l=>{const[d,u]=l.split('\t');if(!mine.has((u||'').toLowerCase())){add(d,1);club++}})}}console.log('club, everyone else',club);
const out=[];for(let t=+first;t<=+today;t+=day)out.push(sum[new Date(t).toISOString().slice(0,10)]||0);
fs.writeFileSync(here('contrib.json'),JSON.stringify(out));console.log(out.length+' days, '+out.reduce((a,b)=>a+b,0)+' contributions, '+out.filter(Boolean).length+' active days');
