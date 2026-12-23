const root=document.documentElement;
function setLang(l){root.dataset.lang=l;root.lang=l;try{localStorage.setItem('lang',l)}catch(e){}}
try{if(localStorage.getItem('lang')==='bn')setLang('bn')}catch(e){}
document.querySelectorAll('[data-set]').forEach(b=>b.addEventListener('click',()=>setTimeout(()=>setLang(b.dataset.set))));
// ব্লগ
const posts=Array.isArray(window.POSTS)?window.POSTS:[];
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
// বাংলা ও ইংরেজি দুটোই থাকলে ভাষার বোতাম অনুযায়ী দেখাবে
const bi=(tag,bn,en,cls)=>{
  if(!en)return el(tag,bn,cls);
  const e=el(tag,null,cls);
  [['bn',bn],['en',en]].forEach(([l,x])=>{const sp=el('span',x);sp.lang=l;e.append(sp)});
  return e;
};
const short=x=>{if(!x)return x;x=x.replace(/^## .*$/gm,'').trim();return x.slice(0,140)+(x.length>140?'…':'')};
posts.forEach(p=>{
  const id='org-b-'+p.id;
  const c=el('a',null,'card post');c.href='#'+id;
  c.append(el('small',p.date),bi('h3',p.title,p.titleEn),bi('p',short(p.body),short(p.bodyEn)));
  document.getElementById('posts').append(c);
  const page=el('article',null,'org');page.id=id;page.hidden=true;
  const head=el('header'),hw=el('div',null,'wrap'),back=el('a','←','back');back.href='#blog';
  hw.append(back,bi('h1',p.title,p.titleEn,'ct'),el('small',p.date));head.append(hw);
  const body=el('div',null,'wrap body post-body');
  const fill=(text,lang)=>{
    const d=el('div');if(lang)d.lang=lang;
    text.split(/\n\s*\n/).forEach(x=>d.append(x.startsWith('## ')?el('h2',x.slice(3)):el('p',x,'pre')));
    body.append(d);
  };
  if(p.bodyEn){fill(p.body,'bn');fill(p.bodyEn,'en')}else fill(p.body);
  page.append(head,body);document.getElementById('postpages').append(page);
});
document.getElementById('noposts').hidden=posts.length>0;
document.getElementById('writer').addEventListener('submit',e=>{
  e.preventDefault();
  const title=document.getElementById('ptitle').value.trim(),body=document.getElementById('pbody').value.trim();
  if(!title||!body)return;
  const d=new Date(),date=[d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
  const text='window.POSTS = '+JSON.stringify([{id:Date.now().toString(36),date,title,body},...posts],null,2)+';\n';
  document.getElementById('pout').value=text;
  document.getElementById('pdown').href=URL.createObjectURL(new Blob([text],{type:'text/javascript'}));
  document.getElementById('result').hidden=false;
});
document.getElementById('pcopy').addEventListener('click',async()=>{
  const o=document.getElementById('pout');
  try{await navigator.clipboard.writeText(o.value)}catch(e){o.select()}
});
// ডার্ক ও লাইট মোড
const modeBtn=document.getElementById('mode');
function setMode(m){document.documentElement.dataset.mode=m;modeBtn.setAttribute('aria-pressed',m==='dark');try{localStorage.setItem('mode',m)}catch(e){}}
try{if(localStorage.getItem('mode')==='dark')setMode('dark')}catch(e){}
modeBtn.addEventListener('click',()=>setMode(document.documentElement.dataset.mode==='dark'?'light':'dark'));
const topBtn=document.getElementById('totop');
addEventListener('scroll',()=>topBtn.hidden=scrollY<700,{passive:true});
topBtn.addEventListener('click',()=>scrollTo({top:0,behavior:'smooth'}));
const box=document.getElementById('box'),big=box.querySelector('img');
const cap=box.querySelector('figcaption');
document.querySelectorAll('button.shot').forEach(b=>b.addEventListener('click',()=>{
  big.src=b.dataset.full;big.alt=b.getAttribute('aria-label');
  cap.textContent=b.dataset[root.dataset.lang]||'';cap.hidden=!cap.textContent;box.showModal();
}));
box.addEventListener('click',e=>{if(e.target!==big&&e.target!==cap)box.close()});
// সংগঠনের আলাদা পেজ (#org-...)
let lastY=0,goBack=false;
document.querySelectorAll('.back').forEach(a=>a.addEventListener('click',()=>goBack=true));
document.addEventListener('click',e=>{if(e.target.closest('a[href^="#org-"]'))lastY=scrollY},true);
function route(){
  const id=location.hash.slice(1),page=id.startsWith('org-')?document.getElementById(id):null;
  const was=document.body.classList.contains('orgview');
  document.body.classList.toggle('orgview',!!page);
  document.querySelectorAll('.org').forEach(o=>o.hidden=o!==page);
  if(page)scrollTo({top:0,behavior:'instant'});
  else if(was&&goBack&&lastY)scrollTo({top:lastY,behavior:'instant'});
  else if(was&&id)document.getElementById(id)?.scrollIntoView({behavior:'instant'});
  goBack=false;
}
addEventListener('hashchange',route);route();
document.getElementById('copy').addEventListener('click',async e=>{
  const b=e.currentTarget,old=b.innerHTML;
  try{await navigator.clipboard.writeText('jkmasud44@gmail.com');b.textContent='✓'}catch(err){return}
  setTimeout(()=>b.innerHTML=old,1500);
});

// স্ক্রল করলে লেখা টাইপ হবে আর কার্ড নিচ থেকে ভেসে উঠবে
if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&'IntersectionObserver' in window){
  const running=new Set();
  const split=s=>window.Intl&&Intl.Segmenter?Array.from(new Intl.Segmenter('bn').segment(s),x=>x.segment):Array.from(s);
  function type(el){
    const other=root.dataset.lang==='en'?'bn':'en';
    const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),parts=[];
    while(walker.nextNode()){const n=walker.currentNode;if(!n.parentElement.closest('span[lang="'+other+'"]'))parts.push({n,full:n.data,g:split(n.data)})}
    const total=parts.reduce((a,p)=>a+p.g.length,0);
    if(!total)return;
    el.style.minHeight=el.offsetHeight+'px';
    const time=Math.min(2200,Math.max(700,total*35)),start=performance.now();
    const done=()=>{parts.forEach(p=>p.n.data=p.full);el.classList.remove('typing');el.style.minHeight='';running.delete(done)};
    running.add(done);el.classList.add('typing');parts.forEach(p=>p.n.data='');
    (function step(now){
      if(!running.has(done))return;
      let left=Math.floor(total*Math.max(0,now-start)/time);
      if(left>=total)return done();
      parts.forEach(p=>{p.n.data=p.g.slice(0,Math.max(0,left)).join('');left-=p.g.length});
      requestAnimationFrame(step);
    })(start);
  }
  let batch=0;
  const io=new IntersectionObserver(list=>(batch=0,list.forEach(x=>{
    if(!x.isIntersecting)return;
    io.unobserve(x.target);
    if(x.target.classList.contains('reveal')){
      const el=x.target;
      if(el.classList.contains('cert')){ // সার্টিফিকেট একটার পর একটা উঠবে
        const delay=(batch++)*180;el.style.transitionDelay=delay+'ms';
        setTimeout(()=>el.style.transitionDelay='',delay+1000);
      }
      el.classList.add('in');
    }
    if(x.target.matches(TEXT))type(x.target);
  })),{rootMargin:'0px 0px -30px 0px'});
  const TEXT='main h1,main h2,main h3,main p:not(.cta):not(.mail),main li,main .card>small,main .card>b,main .stats>div';
  document.querySelectorAll('.card,.photos,.stats,.scroller,.lg').forEach(e=>e.classList.add('reveal'));
  document.querySelectorAll(TEXT+',.reveal').forEach(e=>io.observe(e));
  document.querySelectorAll('[data-set]').forEach(b=>b.addEventListener('click',()=>[...running].forEach(f=>f()),true));
}
