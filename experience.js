"use strict";
/* Film page: language (English / Italiano) switches the video file, captions and chapter titles. */
(()=>{
const $=id=>document.getElementById(id),player=$('film-player'),catalog=window.LORALEI_FILMS;
if(!player||!catalog)return;
const msg={en:{loading:'Loading the film…',error:'The video could not be loaded. Please try again.'},it:{loading:'Caricamento del filmato…',error:'Impossibile caricare il video. Riprova.'}};
let language=new URLSearchParams(location.search).get('lang')==='it'?'it':'en',generation=0;
const time=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
function activeChapter(){const rows=catalog[language].chapters;let a=0;for(let i=0;i<rows.length;i++)if(player.currentTime>=rows[i].time)a=i;return a}
function update(){const i=activeChapter(),film=catalog[language];$('film-now').textContent=String(i+1).padStart(2,'0')+' / '+film.chapters[i].title;$('film-duration').textContent=time(player.currentTime||0)+' / '+time(Number.isFinite(player.duration)?player.duration:film.duration);document.querySelectorAll('[data-film-chapter]').forEach((b,k)=>b.setAttribute('aria-current',String(i===k)))}
async function playAt(index){const film=catalog[language],version=generation,requested=film.chapters[index].time;
  try{if(player.readyState<1){$('film-status').textContent=msg[language].loading;await new Promise((res,rej)=>{player.addEventListener('loadedmetadata',res,{once:true});player.addEventListener('error',rej,{once:true});player.load()})}
    if(version!==generation)return;player.currentTime=requested;await player.play();if(version===generation){$('film-cover').hidden=true;$('film-status').textContent=''}}
  catch{if(version===generation)$('film-status').textContent=msg[language].error}}
function setLanguage(value){generation++;player.pause();language=value==='it'?'it':'en';const film=catalog[language];
  document.querySelectorAll('.film-lang button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===language)));
  $('film-cover').hidden=false;$('film-status').textContent='';
  const track=$('film-captions');track.srclang=language;track.label=language==='it'?'Italiano':'English';
  player.src='/'+film.src;track.src='/'+film.captions;
  $('film-chapters').lang=language;
  $('film-chapters').replaceChildren(...film.chapters.map((c,i)=>{const li=document.createElement('li'),b=document.createElement('button');b.type='button';b.dataset.filmChapter=String(i);
    const n=document.createElement('span');n.className='chapter-number';n.textContent=String(i+1).padStart(2,'0');const t=document.createElement('span');t.textContent=c.title;const s=document.createElement('time');s.textContent=time(c.time);
    b.append(n,t,s);b.addEventListener('click',()=>{playAt(i);$('film').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'})});li.append(b);return li}));
  update();
  try{const url=new URL(location.href);language==='it'?url.searchParams.set('lang','it'):url.searchParams.delete('lang');history.replaceState(null,'',url)}catch{}}
$('film-start').addEventListener('click',()=>playAt(0));
document.querySelectorAll('.film-lang button').forEach(b=>b.addEventListener('click',()=>setLanguage(b.dataset.lang)));
player.addEventListener('timeupdate',update);player.addEventListener('loadedmetadata',update);
player.addEventListener('play',()=>{$('film-cover').hidden=true});
player.addEventListener('error',()=>{$('film-cover').hidden=false;$('film-status').textContent=msg[language].error});
setLanguage(language);
})();
