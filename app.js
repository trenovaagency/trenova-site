(() => {
  const FLAT = new URLSearchParams(location.search).has('flat');
  const root = document.documentElement;
  /* motion runs for everyone; 'flat' is only an explicit opt-out via ?flat */
  if (FLAT) root.classList.add('flat');
  /* nothing is hidden unless this script is actually running, and a throw puts it all back */
  root.classList.add('js');
  addEventListener('error', () => root.classList.remove('js'));

  /* ---------- intro ---------- */
  const intro = document.querySelector('.intro');
  const heroH = document.querySelector('.hero__h');
  const start = () => {
    if (intro) intro.classList.add('done');
    if (heroH) heroH.classList.add('go');
  };
  if (FLAT) { if (intro) intro.remove(); if (heroH) heroH.classList.add('go'); }
  else window.addEventListener('load', () => setTimeout(start, 620), { once: true });

  /* ---------- nav ---------- */
  const nav = document.querySelector('.nav');
  const onScrollNav = () => nav && nav.classList.toggle('is-scrolled', scrollY > 24);
  onScrollNav();
  addEventListener('scroll', onScrollNav, { passive: true });

  /* ---------- burger ---------- */
  const burger = document.querySelector('.burger');
  const menu = document.getElementById('menu');
  if (burger && menu) {
    const setMenu = (open) => {
      burger.setAttribute('aria-expanded', String(open));
      menu.hidden = !open;
      document.body.style.overflow = open ? 'hidden' : '';
    };
    burger.addEventListener('click', () => setMenu(menu.hidden));
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  }

  /* ---------- reveals ----------
     position-based, not IntersectionObserver: an element that starts clipped or transparent
     reports a zero intersection ratio and would never be revealed. Anything in or above the
     viewport is shown, so no section can stay blank. */
  const pending = Array.prototype.slice.call(document.querySelectorAll('.rv, .rv-img'));
  const reveal = () => {
    const h = window.innerHeight;
    for (let i = pending.length - 1; i >= 0; i--) {
      const el = pending[i], r = el.getBoundingClientRect();
      if (r.top < h * 0.94 && r.bottom > -h * 0.6) { el.classList.add('in'); pending.splice(i, 1); }
    }
  };
  let tick = false;
  const queue = () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; reveal(); }); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  addEventListener('load', reveal);
  reveal();
  setTimeout(reveal, 900);

  /* ---------- counters ---------- */
  const counters = document.querySelectorAll('.num[data-count]');
  const runCount = (el) => {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const dec = target % 1 !== 0;
    const dur = 1500;
    const t0 = performance.now();
    const fmt = (v) => dec ? v.toFixed(1) : Math.round(v).toLocaleString('en-US');
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(target * e) + suffix;
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = fmt(target) + suffix;
    };
    requestAnimationFrame(step);
  };
  if (FLAT || !('IntersectionObserver' in window)) {
    counters.forEach(el => { el.textContent = (el.dataset.count % 1 !== 0 ? parseFloat(el.dataset.count).toFixed(1) : Number(el.dataset.count).toLocaleString('en-US')) + (el.dataset.suffix || ''); });
  } else {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) { runCount(e.target); cio.unobserve(e.target); } });
    }, { threshold: 0.6 });
    counters.forEach(el => cio.observe(el));
  }

  /* hero field: the six thumbnails drift on a CSS keyframe (max 8px, fixed +/-3deg),
     so no JS transform is needed here; reduced motion is handled in styles.css. */
})();

/* ---------- project brief builder (start-project page) ---------- */
(function(){
  var send=document.getElementById('sp-send'); if(!send) return;
  var mail=document.getElementById('sp-mail'), bub=document.getElementById('sp-bubble');
  function one(id){ var b=document.querySelector('#'+id+' [aria-pressed="true"]'); return b?{v:b.dataset.v||'',a:b.dataset.va||''}:{v:'',a:''}; }
  function many(id){ return [].slice.call(document.querySelectorAll('#'+id+' [aria-pressed="true"]')).map(function(b){ return {v:b.dataset.v||'',a:b.dataset.va||''}; }); }
  function joinAr(a){ return a.length<2?a.join(''):a.slice(0,-1).join('، ')+' و'+a[a.length-1]; }
  function build(){
    var n=(document.getElementById('sp-name')||{}).value||'', br=(document.getElementById('sp-brand')||{}).value||'',
        c=(document.getElementById('sp-city')||{}).value||'', note=(document.getElementById('sp-note')||{}).value||'';
    n=n.trim(); br=br.trim(); c=c.trim(); note=note.trim();
    var need=one('sp-need'), pl=many('sp-plat'), bud=one('sp-budget'), whn=one('sp-when'), lines=[];
    var t='أهلاً ترينوفا'+(n?'، معك '+n:'')+(br?' من '+br:'')+'.';
    if(need.a) lines.push('الخدمة: '+need.a);
    if(pl.length) lines.push('المنصات: '+joinAr(pl.map(function(x){return x.a;})));
    if(bud.a) lines.push('الميزانية التقريبية: '+bud.a);
    if(whn.a) lines.push('الإطلاق: '+whn.a);
    if(c) lines.push('المدينة: '+c);
    if(note) lines.push(note);
    lines.push('ممكن نتكلم؟');
    t+='\n'+lines.join('\n');
    if(bub) bub.textContent=t;
    send.href='https://wa.me/966511460554?text='+encodeURIComponent(t);
    if(mail) mail.href='mailto:trenovaagency@gmail.com?subject='+encodeURIComponent('بريف مشروع'+(br?' — '+br:''))+'&body='+encodeURIComponent(t);
  }
  function single(id){ var root=document.getElementById(id); if(!root) return;
    root.querySelectorAll('[aria-pressed]').forEach(function(b){ b.addEventListener('click',function(){
      root.querySelectorAll('[aria-pressed]').forEach(function(x){ x.setAttribute('aria-pressed',String(x===b)); }); build(); }); }); }
  build();
  single('sp-need'); single('sp-budget'); single('sp-when');
  var pl=document.getElementById('sp-plat');
  if(pl) pl.querySelectorAll('.opt').forEach(function(b){ b.addEventListener('click',function(){ b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true')); build(); }); });
  ['sp-name','sp-brand','sp-city','sp-note'].forEach(function(id){ var el=document.getElementById(id); if(el) el.addEventListener('input',build); });

  /* direct submit: same FormSubmit endpoint and field names as the live site */
  var sub=document.getElementById('sp-submit'), st=document.getElementById('sp-status'), honey=document.getElementById('sp-honey');
  if(sub) sub.addEventListener('click',function(){
    var n=(document.getElementById('sp-name')||{}).value||'', br=(document.getElementById('sp-brand')||{}).value||'',
        c=(document.getElementById('sp-city')||{}).value||'', note=(document.getElementById('sp-note')||{}).value||'';
    n=n.trim(); br=br.trim(); c=c.trim(); note=note.trim();
    function say(msg,ok){ if(!st) return; st.textContent=msg; st.style.color=ok?'#86EFAC':'#FCA5A5'; }
    if(honey && honey.value){ return; }
    if(!n||!br){ say('فضلاً اكتب اسمك واسم البراند أول.',false); return; }
    var need=one('sp-need'), plats=many('sp-plat'), bud=one('sp-budget'), whn=one('sp-when');
    var fd=new FormData();
    fd.append('_subject','New project brief: '+br+' ('+n+')');
    fd.append('_template','table'); fd.append('_captcha','false');
    fd.append('Name',n); fd.append('Brand',br); fd.append('City',c);
    fd.append('Service',need.v); fd.append('Platforms',plats.map(function(x){return x.v;}).join(', '));
    fd.append('Budget',bud.v); fd.append('Launch',whn.v); fd.append('Notes',note);
    fd.append('Full message', bub?bub.textContent:'');
    fd.append('Page language','ar');
    sub.disabled=true; say('جاري الإرسال...',true);
    var ac=new AbortController(), to=setTimeout(function(){ ac.abort(); },15000);
    fetch('https://formsubmit.co/ajax/trenovaagency@gmail.com',{method:'POST',body:fd,headers:{'Accept':'application/json'},signal:ac.signal})
      .then(function(r){ return r.json(); })
      .then(function(d){ clearTimeout(to);
        if(d&&(d.success===true||d.success==='true')){ say('وصل البريف لفريقنا، بنرجع لك قريب.',true); sub.style.display='none'; }
        else { throw new Error('fail'); } })
      .catch(function(){ clearTimeout(to); sub.disabled=false; say('ما قدرنا نرسل. فضلاً استخدم الواتساب أو الإيميل تحت.',false); });
  });
})();

/* hover preview: a gallery video plays on hover (still shows until then) */
(function(){
  document.querySelectorAll('.vfig').forEach(function(f){
    var v=f.querySelector('video'); if(!v) return;
    var play=function(){ var r=v.play(); if(r&&r.catch) r.catch(function(){}); f.classList.add('is-playing'); };
    var stop=function(){ v.pause(); f.classList.remove('is-playing'); };
    f.addEventListener('pointerenter', play);
    f.addEventListener('pointerleave', stop);
    f.addEventListener('click', function(){ if(v.paused){ play(); } else { stop(); } });
  });
})();

/* hover preview: a card with a video behind it plays on hover */
(function(){
  document.querySelectorAll('.ccard').forEach(function(c){
    var v = c.querySelector('.ccard__v');
    if(!v) return;
    c.addEventListener('pointerenter', function(){ var r=v.play(); if(r&&r.catch) r.catch(function(){}); });
    c.addEventListener('pointerleave', function(){ v.pause(); try{ v.currentTime=0; }catch(e){} });
  });
})();

/* scroll-linked page tone: the body background shifts between near-black violet tones as sections pass */
(function(){
  var tones=['#0A0714','#120C24','#191034','#211545'];
  var secs=[].slice.call(document.querySelectorAll('main section'));
  if(!secs.length) return;
  var body=document.body, cur=-1, raf=0;
  body.style.transition='background-color .38s linear';
  function upd(){
    raf=0;
    var mid=window.innerHeight*0.45, idx=secs.length-1;
    for(var i=0;i<secs.length;i++){
      var r=secs[i].getBoundingClientRect();
      if(r.top<=mid && r.bottom>mid){ idx=i; break; }
    }
    var t=idx%tones.length;
    if(t!==cur){ cur=t; body.style.backgroundColor=tones[t]; }
  }
  window.addEventListener('scroll',function(){ if(!raf) raf=requestAnimationFrame(upd); },{passive:true});
  window.addEventListener('resize',upd);
  upd();
})();

/* invert the fixed nav while a light section sits under it */
(function(){
  var navEl=document.querySelector('.nav');
  var lights=[].slice.call(document.querySelectorAll('.sec--light'));
  if(!navEl||!lights.length) return;
  var raf=0;
  function upd(){
    raf=0;
    var y=navEl.offsetHeight*0.6, on=false;
    for(var i=0;i<lights.length;i++){
      var r=lights[i].getBoundingClientRect();
      if(r.top<=y && r.bottom>y){ on=true; break; }
    }
    navEl.classList.toggle('is-inverted',on);
  }
  window.addEventListener('scroll',function(){ if(!raf) raf=requestAnimationFrame(upd); },{passive:true});
  window.addEventListener('resize',upd);
  upd();
})();
