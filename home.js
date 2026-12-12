"use strict";
/* Home page: "a day in her life" chart and mood voice players. Data is real and inlined as JSON in the page. */
(()=>{
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS='http://www.w3.org/2000/svg';
const el=(n,a={},t)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);if(t!=null)e.textContent=t;return e};

/* ---------- day chart ---------- */
const root=document.getElementById('day-chart'),src=document.getElementById('day-data');
if(root&&src){
  const D=JSON.parse(src.textContent),S=D.series,T=D.times; // T: minutes since midnight
  let W,H,m,pw,ph,x,y,svg,paths={},ends={},cross,dots=[],narrow=null;
  function draw(){
    narrow=root.clientWidth<560;
    W=narrow?Math.max(300,root.clientWidth):920;H=narrow?300:380;m=narrow?{l:30,r:10,t:12,b:30}:{l:44,r:92,t:16,b:34};pw=W-m.l-m.r;ph=H-m.t-m.b;
    x=t=>m.l+(t/1440)*pw;y=v=>m.t+(1-v)*ph;paths={};ends={};
    svg=el('svg',{viewBox:`0 0 ${W} ${H}`,class:'chart-svg',role:'img','aria-label':D.alt});
    (D.sleep||[]).forEach(([a,b])=>svg.append(el('rect',{x:x(a),y:m.t,width:x(b)-x(a),height:ph,fill:'rgba(120,150,255,.09)'})));
    for(let g=0;g<=4;g++){const v=g/4;svg.append(el('line',{x1:m.l,x2:m.l+pw,y1:y(v),y2:y(v),stroke:'rgba(169,220,255,.12)','stroke-width':1}));svg.append(el('text',{x:m.l-8,y:y(v)+4,'text-anchor':'end'},Math.round(v*100)))}
    for(let h=0;h<=24;h+=narrow?6:3){svg.append(el('text',{x:x(h*60),y:H-10,'text-anchor':h===0&&narrow?'start':h===24&&narrow?'end':'middle'},(h%24===0?'12 AM':h<12?h+' AM':h===12?'12 PM':(h-12)+' PM')))}
    (D.sleep||[]).forEach(([a,b])=>{if(b-a>90)svg.append(el('text',{x:x((a+b)/2),y:m.t+ph-8,'text-anchor':'middle'},'asleep'))});
    S.forEach(s=>{
      let d='';s.values.forEach((v,i)=>{if(v==null)return;d+=(d&&s.values[i-1]!=null?'L':'M')+x(T[i]).toFixed(1)+' '+y(v).toFixed(1)});
      const p=el('path',{d,fill:'none',stroke:s.color,'stroke-width':2,'stroke-linejoin':'round','stroke-linecap':'round'});
      if(s.dash)p.setAttribute('stroke-dasharray',s.dash);if(hidden.has(s.key))p.style.display='none';
      paths[s.key]=p;svg.append(p);
    });
    if(!narrow){ // direct labels at line ends, nudged apart (the legend carries identity on small screens)
      const last=s=>{for(let i=s.values.length-1;i>=0;i--)if(s.values[i]!=null)return s.values[i];return 0};
      const lab=S.map(s=>({s,yy:y(last(s))})).sort((a,b)=>a.yy-b.yy);
      for(let i=1;i<lab.length;i++)if(lab[i].yy-lab[i-1].yy<15)lab[i].yy=lab[i-1].yy+15;
      lab.forEach(({s,yy})=>{const g=el('g');g.append(el('line',{x1:m.l+pw+6,x2:m.l+pw+18,y1:yy,y2:yy,stroke:s.color,'stroke-width':2,'stroke-dasharray':s.dash||''}));const t=el('text',{x:m.l+pw+22,y:yy+4},s.short||s.label);t.style.fill='#C7D3E6';g.append(t);if(hidden.has(s.key))g.style.display='none';ends[s.key]=g;svg.append(g)});
    }
    cross=el('line',{y1:m.t,y2:m.t+ph,stroke:'#E8F0FF','stroke-width':1,opacity:.7});
    dots=S.map(s=>el('circle',{r:5,fill:s.color,stroke:'#0A1230','stroke-width':2}));
    svg.append(cross,...dots);root.replaceChildren(svg);
    }
  const hidden=new Set();

  const range=document.getElementById('day-range'),read=document.getElementById('day-readout'),clock=document.getElementById('day-clock'),
        pt=document.getElementById('day-phase-title'),pp=document.getElementById('day-phase-text'),imgs=[...document.querySelectorAll('.day-banner img')];
  const tm=t=>{const h=Math.floor(t/60)%24,mm=String(Math.round(t%60)).padStart(2,'0');return (h%12||12)+':'+mm+(h<12?' AM':' PM')};
  let phase=-1;
  function show(i){
    i=Math.max(0,Math.min(T.length-1,i));const t=T[i];
    cross.setAttribute('x1',x(t));cross.setAttribute('x2',x(t));
    S.forEach((s,k)=>{const v=s.values[i],on=v!=null&&!hidden.has(s.key);dots[k].style.display=on?'':'none';if(on){dots[k].setAttribute('cx',x(t));dots[k].setAttribute('cy',y(v))}});
    const x0=(D.extra||[])[i]||{};
    read.innerHTML=S.filter(s=>!hidden.has(s.key)).map(s=>`<div><span><i style="--c:${s.color}"></i>${s.label}</span><b>${s.values[i]==null?'–':Math.round(s.values[i]*100)}</b></div>`).join('')
      +(x0.bpm!=null?`<div><span>Simulated heart</span><b>${Math.round(x0.bpm)} <small>bpm</small></b></div>`:'')
      +(x0.phase?`<div><span>Recorded state</span><b class="st">${String(x0.phase).replace(/_/g,' ')}${x0.mood&&x0.phase==='awake'?' · '+x0.mood:''}</b></div>`:'');
    clock.textContent=tm(t);range.value=i;range.setAttribute('aria-valuetext',tm(t));
    const p=D.phases.findIndex(q=>t>=q.from&&t<q.to);
    if(p!==phase&&p>=0){phase=p;pt.textContent=D.phases[p].title;pp.textContent=D.phases[p].text;imgs.forEach(im=>{const on=im.dataset.phase===D.phases[p].banner;if(on&&!im.getAttribute('src'))im.src=im.dataset.src;im.classList.toggle('on',on)})}
  }
  range.max=T.length-1;range.addEventListener('input',()=>{stop();show(+range.value)});
  const pick=e=>{const r=svg.getBoundingClientRect(),t=((e.clientX-r.left)/r.width*W-m.l)/pw*1440;let b=0,bd=1e9;T.forEach((v,i)=>{const d=Math.abs(v-t);if(d<bd){bd=d;b=i}});stop();show(b)};
  document.querySelectorAll('#day-legend button').forEach(b=>b.addEventListener('click',()=>{
    const k=b.dataset.key,off=b.getAttribute('aria-pressed')==='true';b.setAttribute('aria-pressed',String(!off));
    off?hidden.add(k):hidden.delete(k);paths[k].style.display=off?'none':'';if(ends[k])ends[k].style.display=off?'none':'';show(+range.value)}));
  // gentle autoplay through the day until the visitor takes over
  let timer=null;const play=document.getElementById('day-play');
  function stop(){if(timer){clearInterval(timer);timer=null}if(play){play.textContent='Play the day';play.setAttribute('aria-pressed','false')}}
  function start(){stop();play.textContent='Pause';play.setAttribute('aria-pressed','true');timer=setInterval(()=>{let i=+range.value+1;if(i>=T.length)i=0;show(i)},Math.max(60,9000/T.length))}
  if(play)play.addEventListener('click',()=>timer?stop():start());
  draw();show(D.start||0);
  addEventListener('resize',()=>{if((root.clientWidth<560)!==narrow){draw();show(+range.value)}});
}

/* ---------- voice players ---------- */
const players=[...document.querySelectorAll('.voice')];let current=null;
players.forEach(card=>{
  const audio=card.querySelector('audio'),btn=card.querySelector('button'),bars=[...card.querySelectorAll('.wave i')],name=card.dataset.mood;
  const paint=()=>{const p=audio.duration?audio.currentTime/audio.duration:0;bars.forEach((b,i)=>b.classList.toggle('done',i/bars.length<p))};
  const off=()=>{card.classList.remove('playing');btn.setAttribute('aria-label','Play the '+name+' clip')};
  btn.addEventListener('click',()=>{
    if(audio.paused){if(current&&current!==audio)current.pause();current=audio;audio.play().catch(()=>{})}else audio.pause()});
  audio.addEventListener('play',()=>{card.classList.add('playing');btn.setAttribute('aria-label','Pause the '+name+' clip')});
  audio.addEventListener('pause',off);audio.addEventListener('ended',()=>{off();audio.currentTime=0;paint()});
  audio.addEventListener('timeupdate',paint);
  card.querySelector('.wave').addEventListener('click',e=>{const r=e.currentTarget.getBoundingClientRect();if(audio.duration){audio.currentTime=(e.clientX-r.left)/r.width*audio.duration;paint()}});
});
})();
