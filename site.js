"use strict";
/* Loralei site v2: menu, scroll reveal, count-up numbers. No tracking, no dependencies. */
(()=>{
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const btn=document.querySelector('.menu-btn'),nav=document.getElementById('site-nav');
if(btn&&nav){
  const set=o=>{nav.classList.toggle('open',o);btn.setAttribute('aria-expanded',String(o));btn.textContent=o?'Close':'Menu'};
  btn.addEventListener('click',()=>set(!nav.classList.contains('open')));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){set(false);btn.focus()}});
  nav.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});
}
const els=document.querySelectorAll('.reveal');
if(reduce||!('IntersectionObserver'in window)){els.forEach(e=>e.classList.add('in'))}
else{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});els.forEach(e=>io.observe(e))}
/* count-up: the real number is already in the HTML; this only animates it */
const nums=document.querySelectorAll('[data-count]');
if(!reduce&&'IntersectionObserver'in window){
  const fmt=n=>n.toLocaleString('en-US');
  const io2=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io2.unobserve(e.target);
    const el=e.target,end=Number(el.dataset.count),final=el.textContent,t0=performance.now(),dur=1400;
    const step=t=>{const p=Math.min(1,(t-t0)/dur),v=Math.round(end*(1-Math.pow(1-p,3)));el.textContent=p<1?fmt(v)+(el.dataset.suffix||''):final;if(p<1)requestAnimationFrame(step)};
    requestAnimationFrame(step)}),{threshold:.6});
  nums.forEach(n=>io2.observe(n));
}
})();
