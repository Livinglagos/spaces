var CFG = window.SPACES_CONFIG || {};
function waLink(t){ return 'https://wa.me/' + (CFG.whatsapp || '2349139400007') + '?text=' + encodeURIComponent(t); }
function postForm(ep, data){
  data.page = location.href.split('#')[0]; data.time = new Date().toISOString();
  /* Google Sheets (Apps Script web app): it can't answer cross-site requests, so send it as plain text and treat delivery as success */
  if (/script\.google\.com/.test(ep)) return fetch(ep, {method:'POST', mode:'no-cors', headers:{'Content-Type':'text/plain;charset=utf-8'}, body: JSON.stringify(data)});
  /* Formspree and similar services: JSON in, JSON out */
  return fetch(ep, {method:'POST', headers:{'Content-Type':'application/json', Accept:'application/json'}, body: JSON.stringify(data)})
    .then(function(r){ if (!r.ok) throw new Error('bad'); return r; });
}
function wl(f){
  if (f.classList.contains('busy')) return false;
  var input = f.querySelector('input[type=email]'), hp = f.querySelector('.hp'), email = (input.value || '').trim();
  f.classList.remove('err');
  if (hp && hp.value) { f.classList.add('done'); return false; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { f.classList.add('err'); f.querySelector('.ferr').textContent = 'Please enter a valid email address.'; input.focus(); return false; }
  var ep = CFG.waitlistEndpoint;
  if (!ep) { if (window.console) console.warn('Spaces: waitlist endpoint not set in config.js. Nothing was sent.'); f.classList.add('done'); return false; }
  f.classList.add('busy');
  postForm(ep, {email: email, source: location.pathname.split('/').pop() || 'index.html', form: 'waitlist'})
    .then(function(){ f.classList.remove('busy'); f.classList.add('done'); input.blur(); })
    .catch(function(){ f.classList.remove('busy'); f.classList.add('err'); f.querySelector('.ferr').textContent = 'Something went wrong. Please try again, or message us on WhatsApp.'; });
  return false;
}
document.addEventListener('input', function(e){ var f = e.target.closest && e.target.closest('form.wl'); if (f && f.classList.contains('err')) f.classList.remove('err'); });
function enq(f){
  if (f.classList.contains('busy')) return false;
  var d = {}; [].forEach.call(f.elements, function(el){ if (el.name) d[el.name] = (el.value || '').trim(); });
  if (d.company) return false;
  f.classList.remove('err');
  if (!d.name || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email) || !d.message) { f.classList.add('err'); f.querySelector('.ferr').textContent = 'Please add your name, a valid email and a short message.'; return false; }
  var ep = CFG.enquiryEndpoint;
  if (!ep) {
    /* no form service yet: hand the enquiry to WhatsApp so it still reaches the team */
    var t = 'Hi Spaces, my name is ' + d.name + '.\n' + (d.topic ? 'Enquiry: ' + d.topic + '\n' : '') + (d.city ? 'City: ' + d.city + '\n' : '') + (d.dates ? 'Dates: ' + d.dates + '\n' : '') + '\n' + d.message + '\n\nEmail: ' + d.email + (d.phone ? '\nPhone: ' + d.phone : '');
    window.open(waLink(t), '_blank', 'noopener'); f.classList.add('done'); return false;
  }
  f.classList.add('busy'); d.form = 'enquiry';
  postForm(ep, d).then(function(){ f.classList.remove('busy'); f.classList.add('done'); })
    .catch(function(){ f.classList.remove('busy'); f.classList.add('err'); f.querySelector('.ferr').textContent = 'Something went wrong. Please try again, or message us on WhatsApp.'; });
  return false;
}
{
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer:fine)').matches;

/* clocks */
const clocks = () => {
  const d = new Date();
  $$('[data-tz]').forEach(b => { b.textContent = new Intl.DateTimeFormat('en-GB', {hour:'2-digit', minute:'2-digit', timeZone:b.dataset.tz}).format(d); });
  $$('[data-tzt]').forEach(b => { b.textContent = new Intl.DateTimeFormat('en-US', {hour:'numeric', minute:'2-digit', timeZone:b.dataset.tzt}).format(d).toLowerCase().replace(' ', ''); });
};
clocks(); setInterval(clocks, 15000);
/* fit giant wordmarks to the viewport width */
const fitMarks = () => document.querySelectorAll('.h3 .giant, .foot .mark').forEach(el => {
  el.style.fontSize = '100px';
  const w = [...el.children].reduce((a, c) => a + c.getBoundingClientRect().width, 0) || el.scrollWidth;
  const target = (el.classList.contains('mark') ? 0.96 : (innerWidth > 900 ? 0.9 : 0.96)) * innerWidth;
  el.style.fontSize = (100 * target / w) + 'px';
});
fitMarks(); addEventListener('resize', fitMarks); if (document.fonts) document.fonts.ready.then(fitMarks);
$$('.menu a').forEach(a => a.addEventListener('click', () => document.body.classList.remove('menu-open')));

const split = el => {
  if (!el) return [];
  if (el._w) return el._w;
  el.innerHTML = el.innerHTML.split(/(<br\s*\/?>)/i).map(p => /^<br/i.test(p) ? p :
    p.split(/(\s+)/).map(t => t.trim() ? `<span class="w"><span>${t}</span></span>` : t).join('')).join('');
  el._w = $$('.w>span', el);
  return el._w;
};
const wordsWrap = el => {
  [...el.childNodes].forEach(n => {
    if (n.nodeType !== 3) return;
    const f = document.createDocumentFragment();
    n.textContent.split(/(\s+)/).forEach(t => {
      if (!t) return;
      if (t.trim()) { const s = document.createElement('span'); s.className = 'wd'; s.textContent = t; f.appendChild(s); }
      else f.appendChild(document.createTextNode(t));
    });
    n.replaceWith(f);
  });
  return $$('.wd', el);
};
const imgReady = img => new Promise(r => { if (!img || img.complete) return r(); img.addEventListener('load', r, {once:true}); img.addEventListener('error', r, {once:true}); });

if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
  const L = $('#loader'); if (L) L.remove();
  document.documentElement.classList.replace('js', 'no-js');
} else {
  gsap.registerPlugin(ScrollTrigger);
  const heroEl = $('.hero');
  const heroN = heroEl ? heroEl.dataset.hero : '0';
  const nav = $('#nav');
  if (nav) nav.classList.add('top');

  /* stable viewport height (only updates when the width changes, not when the mobile toolbar moves) */
  let vw0 = 0;
  const setVh = () => { if (innerWidth === vw0) return; vw0 = innerWidth; document.documentElement.style.setProperty('--vh', (innerHeight / 100) + 'px'); };
  setVh(); addEventListener('resize', setVh);
  ScrollTrigger.config({ignoreMobileResize: true});

  /* smooth scroll */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({lerp: 0.085, smoothWheel: true});
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    const t = id.length > 1 ? $(id) : null;
    if (!t) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(t, {duration: 1.6}); else t.scrollIntoView({behavior: 'smooth'});
  }));

  /* hero prep */
  const heroWords = heroN === '5' ? [] : split($('.hero h1'));
  if (heroWords.length) gsap.set(heroWords, {yPercent: 115, rotate: 3, filter: 'blur(6px)'});
  if ($('.hero .rv')) gsap.set('.hero .rv', {autoAlpha: 0, y: 26});
  if ($('#loader')) gsap.set(nav, {yPercent: -100, autoAlpha: 0}); else gsap.set(nav, {clearProps: 'all'});
  if (heroN === '3') gsap.set('.h3 .giant span', {yPercent: 105});
  if (heroN === '2') gsap.set('.h2 .arch', {clipPath: 'inset(100% 0% 0% 0%)'});
  if (heroN === '5') { frFit(); gsap.set('.frword span', {yPercent: 110, autoAlpha: 0}); }
  if (heroN === '4') { gsap.set('.ffstage', {clipPath: 'inset(100% 0% 0% 0%)'}); gsap.set('.fft', {autoAlpha: 0, y: 30}); }

  const heroIn = () => {
    const tl = gsap.timeline();
    if (heroN === '1') tl.fromTo('.h1 .slide img', {scale: 1.4}, {scale: 1.08, duration: 2.4, ease: 'expo.out'}, 0);
    if (heroN === '2') {
      tl.to('.h2 .arch', {clipPath: 'inset(0% 0% 0% 0%)', duration: 1.7, ease: 'expo.inOut'}, 0)
        .fromTo('.h2 .arch img.on', {scale: 1.45}, {scale: 1.08, duration: 2.4, ease: 'expo.out'}, 0.2)
        .from('.h2 .inset', {clipPath: 'inset(100% 0% 0% 0%)', y: 40, duration: 1.4, ease: 'expo.out'}, 0.9)
        .from('.h2 .badge', {scale: 0, rotate: -120, duration: 1.3, ease: 'back.out(1.5)'}, 1.1);
    }
    if (heroN === '3') {
      tl.fromTo('.h3 .bg img', {scale: 1.3}, {scale: 1.02, duration: 2.6, ease: 'expo.out'}, 0)
        .to('.h3 .giant span', {yPercent: 0, duration: 1.6, stagger: 0.075, ease: 'expo.out'}, 0.35);
    }
    if (heroN === '4') {
      tl.to('.ffstage', {clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut'}, 0.15)
        .fromTo('.ffimg.on img', {scale: 1.35}, {scale: 1.05, duration: 2.4, ease: 'expo.out'}, 0.3)
        .to('.fft', {autoAlpha: 1, y: 0, stagger: 0.08, duration: 1, ease: 'power3.out', clearProps: 'opacity,visibility'}, 1.1);
    }
    if (heroN === '5') {
      frFit(true);
      tl.fromTo('.hfr .bg img', {scale: 1.22}, {scale: 1, duration: 2.8, ease: 'expo.out'}, 0)
        .to('.frword span', {yPercent: 0, autoAlpha: 1, duration: 1.5, stagger: 0.07, ease: 'expo.out'}, 0.45);
    }
    if (heroWords.length) tl.to(heroWords, {yPercent: 0, rotate: 0, filter: 'blur(0px)', duration: 1.6, stagger: 0.06, ease: 'expo.out', clearProps: 'filter'}, 0.3);
    if ($('.hero .rv')) tl.to('.hero .rv', {autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.09, ease: 'power3.out'}, 0.7);
    tl.to(nav, {yPercent: 0, autoAlpha: 1, duration: $('#loader') ? 1.1 : 0.01, ease: 'power3.out', clearProps: 'transform,opacity,visibility'}, $('#loader') ? 0.6 : 0)
      .add(() => { if (lenis) lenis.start(); if (heroN === '1') startSlides(); if (heroN === '2') startArch(); if (heroN === '4') startFF(); }, 1)
      .add(() => { if (heroN === '5') startFR(); }, 1.6);
  };

  /* loader */
  const L = $('#loader');
  if (!L) { heroIn(); } else {
  gsap.set(L, {clipPath: 'inset(0% 0% 0% 0%)'});
  gsap.timeline()
    .to('.loader .lw span', {y: 0, duration: 1, stagger: 0.06, ease: 'expo.out'})
    .to('.loader .lbar i', {scaleX: 1, duration: 1.2, ease: 'power2.inOut'}, 0.1);
  const cap = new Promise(r => setTimeout(r, 3800));
  Promise.race([Promise.all([document.fonts.ready, imgReady($('.hero img')), new Promise(r => setTimeout(r, 1400))]), cap]).then(() => {
    gsap.timeline()
      .to('.loader .lw span', {yPercent: -115, duration: 0.5, stagger: 0.02, ease: 'power3.in'})
      .to('.loader .lsub, .loader .lbar', {autoAlpha: 0, duration: 0.3}, 0)
      .to(L, {clipPath: 'inset(0% 0% 100% 0%)', duration: 1.05, ease: 'expo.inOut'}, 0.35)
      .add(heroIn, 0.75)
      .add(() => L.remove());
  });
  }

  /* hero 1 slideshow */
  function startSlides() {
    const slides = $$('.h1 .slide'), kicks = $$('.h1 .kick span'), cur = $('#cur');
    const barSets = [$$('.h1 .bars i b'), $$('.h1 .mbars i b')];
    const D = 6;
    let i = 0, timer = null, busy = false;
    gsap.set(kicks, {yPercent: 115}); gsap.set(kicks[0], {yPercent: 0});
    slides.forEach((s, k) => gsap.set(s, {clipPath: k ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 0% 0%)', zIndex: k ? 0 : 1}));
    const bar = k => barSets.forEach(B => { B.forEach((b, j) => { gsap.killTweensOf(b); gsap.set(b, {scaleX: j < k ? 1 : 0}); }); if (B[k]) gsap.to(B[k], {scaleX: 1, duration: D, ease: 'none'}); });
    gsap.to(slides[0].querySelector('img'), {scale: 1, duration: D + 1.5, ease: 'none'});
    const restart = () => { clearInterval(timer); timer = setInterval(() => go((i + 1) % slides.length, 1), D * 1000); };
    const go = (n, dir = 1) => {
      if (busy || n === i) return;
      busy = true; setTimeout(() => { busy = false; }, 900);
      const s = slides[n], prev = slides[i];
      slides.forEach((x, k) => gsap.set(x, {zIndex: k === n ? 2 : k === i ? 1 : 0}));
      gsap.fromTo(s, {clipPath: dir > 0 ? 'inset(100% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)'}, {clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut'});
      gsap.fromTo(s.querySelector('img'), {scale: 1.35, yPercent: 0}, {scale: 1, duration: D + 1.6, ease: 'power2.out'});
      gsap.to(prev.querySelector('img'), {yPercent: dir > 0 ? -8 : 8, duration: 1.5, ease: 'expo.inOut'});
      if (kicks[i]) gsap.to(kicks[i], {yPercent: dir > 0 ? -115 : 115, duration: 0.7, ease: 'power3.in'});
      if (kicks[n]) gsap.fromTo(kicks[n], {yPercent: dir > 0 ? 115 : -115}, {yPercent: 0, duration: 1, ease: 'power3.out', delay: 0.5});
      if (cur) cur.textContent = String(n + 1).padStart(2, '0');
      i = n; bar(n); restart();
    };
    $$('.h1 .hb').forEach(b => b.addEventListener('click', () => { const d = +b.dataset.d; go((i + d + slides.length) % slides.length, d); }));
    $$('.h1 .bars i, .h1 .mbars i').forEach(b => b.addEventListener('click', () => { const n = +b.dataset.s; go(n, n > i ? 1 : -1); }));
    let tx = null;
    const hero = $('.h1');
    hero.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, {passive: true});
    hero.addEventListener('touchend', e => { if (tx === null) return; const dx = e.changedTouches[0].clientX - tx; tx = null; if (Math.abs(dx) > 50) { const d = dx < 0 ? 1 : -1; go((i + d + slides.length) % slides.length, d); } });
    bar(0); restart();
    /* typing in the hero waitlist: hold the photo still until they're done */
    hero.addEventListener('focusin', e => { if (e.target.matches('input')) clearInterval(timer); });
    hero.addEventListener('focusout', e => { if (e.target.matches('input')) restart(); });
  }

  /* hero 5: giant wordmark that docks into the nav */
  var frW = 0;
  function frFit(force) {
    const w = $('.frword'); if (!w) return;
    const cw = document.documentElement.clientWidth;
    if (!force && cw === frW) return;
    frW = cw;
    w.style.fontSize = '';
    const left = parseFloat(getComputedStyle(w).left) || 20;
    const target = document.documentElement.clientWidth - 2 * left;
    w.style.fontSize = (parseFloat(getComputedStyle(w).fontSize) * target / w.offsetWidth) + 'px';
  }
  function startFR() {
    const w = $('.frword'), logo = $('.nav .logo b');
    if (!w || !logo) return;
    const m = {};
    const measure = () => {
      frFit();
      const cs = getComputedStyle(w);
      m.l = parseFloat(cs.left); m.W = w.offsetWidth; m.H = w.offsetHeight;
      m.t = innerHeight - parseFloat(cs.bottom) - m.H;
      const lr = logo.getBoundingClientRect(), nr = nav.getBoundingClientRect();
      m.s = lr.width / m.W;
      m.cx = lr.left - nr.left + lr.width / 2; m.cy = lr.top - nr.top + lr.height / 2;
    };
    measure();
    const tl = gsap.timeline({scrollTrigger: {start: 0, end: () => innerHeight * 0.62, scrub: true, invalidateOnRefresh: true,
      onRefreshInit: measure,
      onUpdate: s => document.body.classList.toggle('fr-docked', s.progress > 0.9)}});
    tl.to(w, {x: () => m.cx - m.W * m.s / 2 - m.l, y: () => m.cy - m.H * m.s / 2 - m.t, scale: () => m.s, ease: 'power1.inOut', duration: 1}, 0)
      .to(w, {autoAlpha: 0, duration: 0.1, ease: 'none'}, 0.9);
  }

  /* hero 4 editorial index */
  function startFF() {
    const figs = $$('.ffimg'), tabs = $$('.fft'), n = $('#ffn'), l = $('#ffl');
    const D = 5.5; let i = 0, timer = null, busy = false;
    const bar = k => tabs.forEach((t, j) => { const b = t.querySelector('b'); gsap.killTweensOf(b); gsap.set(b, {scaleX: 0}); if (j === k) gsap.to(b, {scaleX: 1, duration: D, ease: 'none'}); });
    const go = k => {
      if (busy || k === i) return;
      busy = true; setTimeout(() => { busy = false; }, 900);
      figs.forEach((f, j) => gsap.set(f, {zIndex: j === k ? 3 : j === i ? 2 : 1}));
      gsap.fromTo(figs[k], {clipPath: 'inset(0% 0% 0% 100%)'}, {clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut'});
      gsap.fromTo(figs[k].querySelector('img'), {scale: 1.3, xPercent: 6}, {scale: 1.05, xPercent: 0, duration: 2.2, ease: 'expo.out'});
      tabs.forEach((t, j) => t.classList.toggle('on', j === k));
      gsap.to('.ffcap', {autoAlpha: 0, y: 10, duration: 0.3, onComplete: () => { if (n) n.textContent = String(k + 1).padStart(2, '0'); if (l) l.textContent = tabs[k].dataset.l; gsap.to('.ffcap', {autoAlpha: 1, y: 0, duration: 0.5}); }});
      const ix = $('.ffindex'); if (ix && ix.scrollWidth > ix.clientWidth + 4) ix.scrollTo({left: tabs[k].offsetLeft - ix.offsetLeft - parseFloat(getComputedStyle(ix).paddingLeft), behavior: 'smooth'});
      i = k; bar(k); restart();
    };
    const restart = () => { clearInterval(timer); timer = setInterval(() => go((i + 1) % figs.length), D * 1000); };
    tabs.forEach((t, j) => t.addEventListener('click', () => go(j)));
    bar(0); restart();
  }

  /* hero 2 arch cycle */
  function startArch() {
    const im = $$('.h2 .arch img');
    let i = 0;
    setInterval(() => {
      const n = (i + 1) % im.length, p = im[i];
      im.forEach((x, k) => gsap.set(x, {zIndex: k === n ? 2 : k === i ? 1 : 0}));
      gsap.set(im[n], {opacity: 1});
      gsap.fromTo(im[n], {clipPath: 'inset(100% 0% 0% 0%)', scale: 1.3}, {clipPath: 'inset(0% 0% 0% 0%)', scale: 1.08, duration: 1.7, ease: 'expo.inOut'});
      i = n;
    }, 4400);
  }

  /* explore stays: area and size filters, sort, show more, details */
  (function () {
    const list = $('.slist'); if (!list || !$('.home2')) return;
    const homes = $$('.slist .stay'), st = {city: 'all', a: 'all', b: 'all', sort: 'rec', n: 12};
    const bedOk = (b, v) => v === 'all' || (b !== '' && (v === '1-2' ? +b <= 2 : v === '3' ? +b === 3 : +b >= 4));
    const apply = () => {
      const vis = homes.filter(el => {
        if (st.city !== 'all' && el.dataset.city !== st.city) return false;
        if (el.classList.contains('home2')) return (st.a === 'all' || el.dataset.area === st.a) && bedOk(el.dataset.beds, st.b);
        return st.a === 'all' && st.b === 'all';
      });
      const key = st.sort === 'lo' ? e => +e.dataset.price : st.sort === 'hi' ? e => -e.dataset.price : e => +e.dataset.order;
      const hm = vis.filter(e => e.classList.contains('home2')).sort((x, y) => key(x) - key(y)), other = vis.filter(e => !e.classList.contains('home2'));
      const all = hm.concat(other);
      all.forEach(e => list.appendChild(e));
      homes.forEach(e => e.classList.add('hide'));
      all.slice(0, st.n).forEach(e => e.classList.remove('hide'));
      $('.scount').textContent = hm.length ? 'Showing ' + Math.min(st.n, hm.length) + ' of ' + hm.length + ' home' + (hm.length === 1 ? '' : 's') : (other.length ? '' : 'No homes match. Try another area or size.');
      $('.smore').style.display = all.length > st.n ? '' : 'none';
      $('.sfacets').style.display = (st.city === 'abuja' || st.city === 'london') ? 'none' : '';
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    };
    $$('.sfrow').forEach(row => row.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      row.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      st[row.dataset.k] = b.dataset[row.dataset.k]; st.n = 12; apply();
    }));
    $('#ssort').addEventListener('change', e => { st.sort = e.target.value; apply(); });
    $('#smore').addEventListener('click', () => { st.n += 12; apply(); });
    document.addEventListener('cityfilter', e => { st.city = e.detail; st.n = 12; apply(); });
    list.addEventListener('click', e => {
      const b = e.target.closest('.sdetb'); if (!b) return;
      const d = b.closest('.sbody').querySelector('.sdet'), open = d.hidden;
      d.hidden = !open; b.setAttribute('aria-expanded', open); b.textContent = open ? 'Hide details' : 'Details';
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    });
    apply();
  })();
  /* currency: one switch in the nav sets every price on the page (naira and pound listings convert both ways; rates in config.js) */
  (function () {
    const R = (window.SPACES_CONFIG || {}).rates || {}, SW = $$('.ncur, .cursw');
    if (!SW.length) return;
    if (!R.USD || !R.GBP) { SW.forEach(s => s.remove()); return; }
    const SYM = {NGN: '₦', USD: '$', GBP: '£'}, FROM = {'₦': 'NGN', '£': 'GBP', '$': 'USD'};
    const items = $$('.price b, b.cv').filter(b => /^[₦£$][\d,]+$/.test(b.textContent.trim())).map(b => {
      const tx = b.textContent.trim(), t = b.nextSibling && b.nextSibling.nodeType === 3 ? b.nextSibling : null;
      return {b, t, base: FROM[tx[0]], n: +tx.replace(/\D/g, ''), lab: t ? t.textContent : ''};
    });
    const conv = (x, c) => {
      if (c === x.base) return SYM[c] + x.n.toLocaleString('en-US');
      const ngn = x.base === 'NGN' ? x.n : x.n * R[x.base];
      const v = c === 'NGN' ? ngn : ngn / R[c];
      const r = c === 'NGN' ? Math.round(v / 5000) * 5000 : (v >= 50 ? Math.round(v / 5) * 5 : Math.round(v));
      return SYM[c] + r.toLocaleString('en-US');
    };
    const set = c => {
      if (!SYM[c]) c = 'NGN';
      items.forEach(x => { x.b.textContent = conv(x, c); if (x.t && x.b.closest('.price')) x.t.textContent = x.lab + (c === x.base ? '' : ' (approx.)'); });
      SW.forEach(s => s.querySelectorAll('button').forEach(b => { const on = b.dataset.c === c; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }));
      try { localStorage.setItem('spaces-cur', c); } catch (e) {}
    };
    SW.forEach(s => s.querySelectorAll('button').forEach(b => b.addEventListener('click', e => {
      if (s.classList.contains('m')) { e.stopPropagation(); if (!s.classList.contains('open')) { s.classList.add('open'); return; } s.classList.remove('open'); }
      set(b.dataset.c);
    })));
    document.addEventListener('click', () => $$('.ncur.m.open').forEach(s => s.classList.remove('open')));
    let saved = 'NGN'; try { saved = localStorage.getItem('spaces-cur') || 'NGN'; } catch (e) {}
    set(saved);
  })();

  /* hero waitlist: while the field is in use, keep the hero text and form solid (the phone keyboard scrolls the page, which used to fade them) */
  if (heroEl) {
    heroEl.addEventListener('focusin', e => { if (e.target.matches('input')) document.body.classList.add('hero-typing'); });
    /* after the keyboard closes, hand control back to the scroll only when they next scroll themselves, so nothing jumps */
    const release = () => { if (!heroEl.contains(document.activeElement)) document.body.classList.remove('hero-typing'); };
    heroEl.addEventListener('focusout', e => { if (e.target.matches('input')) setTimeout(() => { if (heroEl.contains(document.activeElement)) return; addEventListener('touchmove', release, {once: true, passive: true}); addEventListener('wheel', release, {once: true, passive: true}); }, 150); });
  }

  /* hero scroll-out */
  const hs = {trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true};
  if (heroN === '1') {
    gsap.to('.h1 .slides', {yPercent: 22, ease: 'none', scrollTrigger: hs});
    gsap.to('.h1 .content', {y: -90, opacity: 0, ease: 'none', scrollTrigger: {...hs, end: '65% top'}});
  }
  if (heroN === '2' && innerWidth > 900) {
    gsap.to('.h2 .archwrap', {yPercent: -8, scale: 1.05, ease: 'none', scrollTrigger: hs});
    gsap.to('.h2 .txt', {y: -60, opacity: 0.2, ease: 'none', scrollTrigger: hs});
  }
  if (heroN === '5') gsap.to('.hfr .bg img', {yPercent: 14, ease: 'none', scrollTrigger: hs});
  if (heroN === '4') gsap.to('.ffstage img', {yPercent: 8, ease: 'none', scrollTrigger: hs});
  if (heroN === '3') {
    gsap.to('.h3 .bg', {yPercent: 18, ease: 'none', scrollTrigger: hs});
    gsap.to('.h3 .giant', {yPercent: -55, ease: 'none', scrollTrigger: hs});
    gsap.to('.h3 .content, .h3 .tag', {y: -80, opacity: 0, ease: 'none', scrollTrigger: {...hs, end: '60% top'}});
  }

  /* lock page scroll while the mobile menu is open */
  new MutationObserver(() => {
    const open = document.body.classList.contains('menu-open');
    if (lenis) { open ? lenis.stop() : lenis.start(); }
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (open) nav.classList.remove('hide');
  }).observe(document.body, {attributes: true, attributeFilter: ['class']});

  /* nav + mobile bar */
  const mbar = $('#mbar');
  const navState = y => {
    const h = heroEl ? heroEl.offsetHeight : innerHeight;
    const open = document.body.classList.contains('menu-open');
    nav.classList.remove('hide');
    nav.classList.toggle('solid', !open && y > ((heroN === '4' || document.body.classList.contains('light-hero')) ? 60 : h - 90));
    nav.classList.toggle('top', y < 40);
    const ft = $('.foot'); const footIn = ft && ft.getBoundingClientRect().top < innerHeight * 0.85;
    if (mbar) mbar.classList.toggle('show', y > h * 0.6 && !footIn);
  };
  ScrollTrigger.create({start: 0, end: 'max', onUpdate: s => navState(s.scroll())});
  /* a refresh (e.g. after tapping a city filter) briefly measures from the top; put the nav back to match where the page really is */
  ScrollTrigger.addEventListener('refresh', () => requestAnimationFrame(() => navState(scrollY)));

  /* generic reveals */
  /* page openers stay put: only the headline lines rise, everything else simply fades in place */
  const INTRO = '.phead, .chero .chtx, .arthead, .nf, .wptx, .ahtx';
  const runSplit = () => {
    $$('.split').forEach(el => {
      if (el.closest('.hero')) return;
      const lines = split(el); el.style.visibility = 'visible';
      if (el.closest(INTRO)) gsap.from(lines, {yPercent: 110, duration: 1.2, stagger: 0.07, ease: 'expo.out', delay: 0.1});
      else gsap.from(lines, {yPercent: 115, duration: 1.3, stagger: 0.06, ease: 'expo.out', scrollTrigger: {trigger: el, start: 'top 86%'}});
    });
    ScrollTrigger.refresh();
  };
  /* split only once the real font is in, so line breaks never jump */
  if (document.fonts && document.fonts.status !== 'loaded') { let done = false; const go = () => { if (!done) { done = true; runSplit(); } }; document.fonts.ready.then(go); setTimeout(go, 1500); } else runSplit();
  $$('.rv').forEach(el => {
    if (el.closest('.hero')) return;
    if (el.closest(INTRO)) gsap.fromTo(el, {autoAlpha: 0}, {autoAlpha: 1, duration: 0.9, delay: 0.3, ease: 'power2.out'});
    else gsap.from(el, {y: 44, autoAlpha: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: {trigger: el, start: 'top 90%'}});
  });

  /* manifesto */
  const big = $('.mani .words');
  if (big) {
    const wds = wordsWrap(big);
    gsap.to(wds, {opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: {trigger: big, start: 'top 78%', end: 'bottom 42%', scrub: true}});
    $$('.pill', big).forEach(p => gsap.from(p, {width: 0, marginLeft: 0, marginRight: 0, ease: 'power2.out', scrollTrigger: {trigger: p, start: 'top 82%', end: 'top 52%', scrub: true}}));
  }

  /* about B */
  if ($('.s2img')) {
    gsap.from('.s2img', {clipPath: 'inset(100% 0% 0% 0%)', duration: 1.6, ease: 'expo.out', scrollTrigger: {trigger: '.s2img', start: 'top 85%'}});
    gsap.fromTo('.s2img img', {scale: 1.25, yPercent: -6}, {scale: 1, yPercent: 6, ease: 'none', scrollTrigger: {trigger: '.split2', start: 'top bottom', end: 'bottom top', scrub: true}});
  }

  /* about B ribbon */
  const rtrack = $('.rtrack');
  if (rtrack) {
    const rt = gsap.to(rtrack, {xPercent: -50, duration: 70, ease: 'none', repeat: -1});
    ScrollTrigger.create({trigger: '.ribbon', start: 'top bottom', end: 'bottom top', onUpdate: s => {
      const v = Math.abs(s.getVelocity());
      gsap.to(rt, {timeScale: 1 + Math.min(v / 200, 6), duration: 0.2, overwrite: true, onComplete: () => gsap.to(rt, {timeScale: 1, duration: 1.4})});
    }});
    gsap.from('.rb', {y: 80, autoAlpha: 0, duration: 1.3, stagger: 0.05, ease: 'expo.out', scrollTrigger: {trigger: '.ribbon', start: 'top 85%'}});
  }
  /* about C panels */
  const pns = $$('.pn');
  if (pns.length) {
    const setP = el => pns.forEach(x => x.classList.toggle('on', x === el));
    pns.forEach(el => { el.addEventListener('click', () => setP(el)); if (fine) el.addEventListener('mouseenter', () => setP(el)); });
    gsap.from(pns, {y: 80, autoAlpha: 0, duration: 1.3, stagger: 0.1, ease: 'expo.out', scrollTrigger: {trigger: '.panels', start: 'top 85%'}});
  }
  /* pillars B */
  const pws = $$('.pw');
  if (pws.length) {
    const pimgs = $$('.pbimg img'), ptx = $$('.pbtext p'), pbar = $('.pbbar i');
    let cur = 0, timer = null, tw = null;
    const D = 4.5;
    const setW = k => {
      if (k !== cur) {
        pimgs.forEach((im, j) => { im.classList.toggle('was', j === cur); im.classList.toggle('on', j === k); if (j !== cur && j !== k) im.classList.remove('was'); });
      }
      pws.forEach((w, j) => w.classList.toggle('on', j === k));
      ptx.forEach((p, j) => p.classList.toggle('on', j === k));
      cur = k;
      if (tw) tw.kill();
      tw = gsap.fromTo(pbar, {scaleX: 0}, {scaleX: 1, duration: D, ease: 'none'});
    };
    const run = () => { clearInterval(timer); timer = setInterval(() => setW((cur + 1) % pws.length), D * 1000); };
    pws.forEach((w, j) => { w.addEventListener('click', () => { setW(j); run(); }); if (fine) w.addEventListener('mouseenter', () => { setW(j); run(); }); });
    ScrollTrigger.create({trigger: '.pillb', start: 'top 70%', end: 'bottom top', onToggle: s => { if (s.isActive) { setW(cur); run(); } else { clearInterval(timer); if (tw) tw.pause(); } }});
    gsap.from('.pw', {x: -40, autoAlpha: 0, duration: 1.1, stagger: 0.08, ease: 'power3.out', scrollTrigger: {trigger: '.pbwords', start: 'top 85%'}});
    gsap.from('.pbimg', {clipPath: 'inset(100% 0% 0% 0%)', duration: 1.6, ease: 'expo.out', scrollTrigger: {trigger: '.pbimg', start: 'top 85%'}});
  }

  /* pillars bento */
  if ($('.bento')) {
    $$('.bc').forEach((c, k) => {
      gsap.from(c, {clipPath: 'inset(100% 0% 0% 0% round 12px)', duration: 1.5, ease: 'expo.out', delay: (k % 3) * 0.08, scrollTrigger: {trigger: c, start: 'top 90%'}});
      gsap.fromTo(c.querySelector('img'), {scale: 1.25}, {scale: 1, ease: 'none', scrollTrigger: {trigger: c, start: 'top bottom', end: 'bottom 40%', scrub: true}});
    });
  }
  /* land: window parallax + city ticker */
  if ($('.land3')) {
    gsap.fromTo('.l3bg', {yPercent: -8}, {yPercent: 8, ease: 'none', scrollTrigger: {trigger: '.land3', start: 'top bottom', end: 'bottom top', scrub: true}});
    gsap.fromTo('.l3bg img', {scale: 1.2}, {scale: 1, ease: 'none', scrollTrigger: {trigger: '.land3', start: 'top bottom', end: 'center center', scrub: true}});
    const lt = gsap.to('.l3track', {xPercent: -50, duration: 45, ease: 'none', repeat: -1});
    ScrollTrigger.create({trigger: '.land3', start: 'top bottom', end: 'bottom top', onUpdate: s => {
      const v = Math.abs(s.getVelocity());
      gsap.to(lt, {timeScale: 1 + Math.min(v / 250, 5), duration: 0.2, overwrite: true, onComplete: () => gsap.to(lt, {timeScale: 1, duration: 1.4})});
    }});
  }

  /* marquee */
  const track = $('.marq .track');
  if (track) {
    const mt = gsap.to(track, {xPercent: -50, duration: 38, ease: 'none', repeat: -1});
    let boost = 0;
    const mst = ScrollTrigger.create({trigger: '.marq', start: 'top bottom', end: 'bottom top', onUpdate: s => { boost = Math.max(boost, Math.min(Math.abs(s.getVelocity()) / 900, 1.6)); }});
    gsap.ticker.add(() => { if (!mst.isActive && boost < 0.01) return; boost *= 0.93; mt.timeScale(1 + boost); });
  }

  const mm = gsap.matchMedia();

  /* the three values: sticky photo on desktop, rising arches on mobile */
  if ($('.vals3')) {
    const vs = $$('.vals3 .v'), vi = $$('.vals3 .vi'), vc = $('.vals3 .vcount b');
    const setV = k => { vs.forEach((v, i) => v.classList.toggle('on', i === k)); vi.forEach((im, i) => im.classList.toggle('on', i === k)); if (vc) vc.textContent = '0' + (k + 1); };
    gsap.matchMedia().add({d: '(min-width: 901px)', m: '(max-width: 900px)'}, ctx => {
      if (ctx.conditions.d) {
        vs.forEach((v, k) => ScrollTrigger.create({trigger: v, start: 'top 55%', end: 'bottom 55%', onToggle: self => { if (self.isActive) setV(k); }}));
      } else {
        vs.forEach(v => {
          const img = v.querySelector('.vimg');
          gsap.fromTo(img, {clipPath: 'inset(100% 0% 0% 0% round 999px 999px 0 0)'}, {clipPath: 'inset(0% 0% 0% 0% round 999px 999px 0 0)', duration: 1.3, ease: 'expo.out', scrollTrigger: {trigger: v, start: 'top 85%'}});
          gsap.fromTo(img.querySelector('img'), {scale: 1.25}, {scale: 1, duration: 1.6, ease: 'expo.out', scrollTrigger: {trigger: v, start: 'top 85%'}});
          gsap.fromTo(v.querySelectorAll('.vn, h3, .vfloor, p'), {autoAlpha: 0, y: 26}, {autoAlpha: 1, y: 0, duration: 1, stagger: 0.08, ease: 'power3.out', scrollTrigger: {trigger: v, start: 'top 70%'}});
        });
      }
    });
  }

  /* values concept A: the sentence fills in, the photos open inside the words */
  if ($('.vsA')) {
    gsap.fromTo('.vsent .sw', {opacity: 0.14}, {opacity: 1, stagger: 0.12, ease: 'none', scrollTrigger: {trigger: '.vsent', start: 'top 82%', end: 'bottom 50%', scrub: 0.6}});
    $$('.vsent .pill').forEach((p, i) => {
      gsap.fromTo(p, {clipPath: 'inset(100% 0% 0% 0% round 1em 1em .12em .12em)'}, {clipPath: 'inset(0% 0% 0% 0% round 1em 1em .12em .12em)', duration: 1.1, ease: 'expo.out', scrollTrigger: {trigger: p, start: 'top 86%'}});
      gsap.fromTo(p.querySelector('img'), {scale: 1.35}, {scale: 1, duration: 1.6, ease: 'expo.out', scrollTrigger: {trigger: p, start: 'top 86%'}});
    });
    gsap.fromTo('.vcol', {autoAlpha: 0, y: 30}, {autoAlpha: 1, y: 0, stagger: 0.12, duration: 1, ease: 'power3.out', scrollTrigger: {trigger: '.vcols', start: 'top 85%'}});
  }
  /* values concept B: the words are windows onto the homes */
  if ($('.vsB')) {
    const bigs = $$('.vbig');
    $$('.vb').forEach(b => { const s = b.querySelector('.vbsrc'), w = b.querySelector('.vbig'); const set = () => { w.style.backgroundImage = 'url(' + (s.currentSrc || s.src) + ')'; }; if (s.complete) set(); else s.addEventListener('load', set); });
    const fit = () => { const box = $('.vsB').clientWidth - parseFloat(getComputedStyle(bigs[0]).paddingLeft) * 2; const r = document.createRange(); let w = 0; bigs.forEach(b => { b.style.setProperty('--vbfs', '100px'); r.selectNodeContents(b); w = Math.max(w, r.getBoundingClientRect().width); }); const fs = Math.max(56, Math.min(360, 100 * box * 0.98 / w)); bigs.forEach(b => b.style.setProperty('--vbfs', fs + 'px')); };
    fit(); document.fonts.ready.then(fit); let fw = innerWidth; addEventListener('resize', () => { if (innerWidth !== fw) { fw = innerWidth; fit(); } });
    bigs.forEach(w => gsap.fromTo(w, {backgroundPosition: '50% 0%'}, {backgroundPosition: '50% 100%', ease: 'none', scrollTrigger: {trigger: w, start: 'top bottom', end: 'bottom top', scrub: true}}));
    bigs.forEach(w => gsap.fromTo(w, {yPercent: 40, autoAlpha: 0}, {yPercent: 0, autoAlpha: 1, duration: 1.2, ease: 'expo.out', scrollTrigger: {trigger: w, start: 'top 92%'}}));
  }
  /* values concept C: a horizontal spread, pinned */
  if ($('.vsC')) {
    const tr = $('.vtrack'), pin = $('.vpin');
    const dist = () => Math.max(0, tr.scrollWidth - innerWidth);
    const tl = gsap.timeline({scrollTrigger: {trigger: pin, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1}});
    tl.to(tr, {x: () => -dist(), ease: 'none'}, 0).to('.vprog i', {scaleX: 1, ease: 'none'}, 0);
    $$('.vcimg img').forEach(im => gsap.to(im, {scale: 1, ease: 'none', scrollTrigger: {trigger: pin, start: 'top top', end: () => '+=' + dist(), scrub: true}}));
  }

  /* arch reveal */
  if ($('.reveal')) {
    mm.add({d: '(min-width: 901px)', m: '(max-width: 900px)'}, ctx => {
      const start = ctx.conditions.d ? 'inset(20% 37% 12% 37% round 999px 999px 0px 0px)' : 'inset(30% 22% 22% 22% round 999px 999px 0px 0px)';
      gsap.set('.reveal .t2', {autoAlpha: 0, y: 50});
      const tl = gsap.timeline({scrollTrigger: {trigger: '.reveal', start: 'top top', end: 'bottom bottom', scrub: 1}});
      tl.fromTo('.reveal .media', {clipPath: start}, {clipPath: 'inset(0% 0% 0% 0% round 0px 0px 0px 0px)', ease: 'power2.inOut', duration: 1}, 0)
        .fromTo('.reveal .media img', {scale: 1.35}, {scale: 1, ease: 'power2.inOut', duration: 1}, 0)
        .to('.reveal .side.l', {xPercent: ctx.conditions.d ? -40 : 0, yPercent: ctx.conditions.d ? 0 : -60, autoAlpha: 0, duration: 0.5, ease: 'power2.in'}, 0.08)
        .to('.reveal .side.r', {xPercent: ctx.conditions.d ? 40 : 0, yPercent: ctx.conditions.d ? 0 : 60, autoAlpha: 0, duration: 0.5, ease: 'power2.in'}, 0.08)
        .to('.reveal .media', {'--o': 1, duration: 0.3}, 0.62)
        .to('.reveal .t2', {autoAlpha: 1, y: 0, duration: 0.3}, 0.7)
        .to({}, {duration: 0.25});
    });
  }

  /* homes A: free carousel (no scroll trap) */
  const hz = $('#hz');
  if (hz) {
    const bar = $('.hctl .hbar i');
    const upd = () => { const m = hz.scrollWidth - hz.clientWidth; if (bar) gsap.set(bar, {scaleX: m > 0 ? Math.max(0.08, hz.scrollLeft / m) : 1}); };
    hz.addEventListener('scroll', upd, {passive: true}); upd();
    $$('.arrows .ar').forEach(b => b.addEventListener('click', () => {
      const card = hz.children[0]; const step = card ? card.getBoundingClientRect().width + 28 : 600;
      hz.scrollBy({left: step * (+b.dataset.dir), behavior: 'smooth'});
    }));
    if (fine) {
      let down = false, sx = 0, sl = 0, moved = 0;
      hz.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = 0; sx = e.clientX; sl = hz.scrollLeft; hz.classList.add('drag'); });
      addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; moved = Math.max(moved, Math.abs(dx)); hz.scrollLeft = sl - dx; });
      addEventListener('pointerup', () => { if (!down) return; down = false; hz.classList.remove('drag'); });
      hz.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true);
    }
    hz.scrollLeft = 0;
    gsap.from(hz, {y: 70, autoAlpha: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: {trigger: hz, start: 'top 88%'}});
  }
  /* homes B grid reveal */
  $$('.vb .grid > *').forEach(el => gsap.from(el, {y: 60, autoAlpha: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: {trigger: el, start: 'top 90%'}}));
  /* homes C stacked cards */
  const scs = $$('.vc .sc');
  scs.forEach((sc, i) => {
    const next = scs[i + 1]; if (!next) return;
    gsap.to(sc.firstElementChild, {scale: 0.92, autoAlpha: 0.35, ease: 'none', scrollTrigger: {trigger: next, start: 'top bottom', end: 'top 120px', scrub: true}});
  });
  /* home image zoom on enter */
  $$('.home .img img').forEach(im => gsap.fromTo(im, {scale: 1.18}, {scale: 1, ease: 'none', scrollTrigger: {trigger: im, start: 'top bottom', end: 'bottom 30%', scrub: true}}));

  /* pillars */
  const pls = $$('.pl'), stackImgs = $$('.stack img');
  if (pls.length) {
    pls[0].classList.add('on');
    pls.forEach((p, i) => ScrollTrigger.create({trigger: p, start: 'top 58%', end: 'bottom 58%', onToggle: s => {
      if (!s.isActive) return;
      pls.forEach(x => x.classList.toggle('on', x === p));
      stackImgs.forEach((im, k) => im.classList.toggle('on', k <= i));
      const pc = $('#pc'); if (pc) pc.textContent = String(i + 1).padStart(2, '0');
    }}));
    mm.add('(max-width: 900px)', () => { $$('.pl .mimg').forEach(m => gsap.from(m, {clipPath: 'inset(100% 0% 0% 0%)', duration: 1.4, ease: 'expo.out', scrollTrigger: {trigger: m, start: 'top 88%'}})); });
  }

  /* whatsapp chat: plays once when it comes into view, no scroll lock */
  const msgs = $$('.chat > *'), steps = $$('.steps li');
  if (msgs.length) {
    gsap.set(msgs, {autoAlpha: 0, y: 24, scale: 0.94, transformOrigin: '50% 100%'});
    gsap.to(msgs, {autoAlpha: 1, y: 0, scale: 1, duration: 0.7, stagger: 0.6, ease: 'back.out(1.4)', scrollTrigger: {trigger: '.phone', start: 'top 72%'}});
  }
  if (steps.length) {
    let si = 0, st = null;
    const setStep = k => steps.forEach((x, j) => x.classList.toggle('on', j === k));
    setStep(0);
    ScrollTrigger.create({trigger: '.book', start: 'top 70%', end: 'bottom top', onToggle: s => {
      clearInterval(st);
      if (s.isActive) st = setInterval(() => { si = (si + 1) % steps.length; setStep(si); }, 2600);
    }});
    steps.forEach((x, j) => x.addEventListener('mouseenter', () => { si = j; setStep(j); }));
  }

  /* gallery parallax */
  mm.add({d: '(min-width: 901px)', m: '(max-width: 900px)'}, ctx => {
    if (ctx.conditions.m) {
      /* mobile: a swipeable strip, no vertical parallax */
      const gal = $('.gal'), bar = $('.gprog i');
      if (gal && bar) { const upd = () => { const m = gal.scrollWidth - gal.clientWidth; bar.style.transform = 'scaleX(' + (m > 0 ? 0.12 + 0.88 * gal.scrollLeft / m : 1) + ')'; }; gal.addEventListener('scroll', upd, {passive: true}); upd(); }
      gsap.fromTo('.gi', {x: 60, autoAlpha: 0}, {x: 0, autoAlpha: 1, duration: 1.2, stagger: 0.08, ease: 'expo.out', scrollTrigger: {trigger: '.gal', start: 'top 85%'}});
      return;
    }
    $$('.gi').forEach(g => {
      const sp = +g.dataset.speed || 1;
      gsap.fromTo(g, {y: ctx.conditions.d ? sp * 120 : sp * 24}, {y: ctx.conditions.d ? -sp * 220 : -sp * 30, ease: 'none', scrollTrigger: {trigger: ctx.conditions.d ? '.life' : g, start: 'top bottom', end: 'bottom top', scrub: true}});
      gsap.fromTo(g.querySelector('img'), {scale: 1.3}, {scale: 1, ease: 'none', scrollTrigger: {trigger: g, start: 'top bottom', end: 'bottom 40%', scrub: true}});
      gsap.from(g, {clipPath: 'inset(100% 0% 0% 0%)', duration: 1.5, ease: 'expo.out', scrollTrigger: {trigger: g, start: 'top 95%'}});
    });
  });

  /* land parallax */
  const net = $('.net');
  if (net) {
    const paths = $$('.net .rt');
    paths.forEach(p => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; p._L = L; });
    const nodes = $$('.net .node');
    gsap.set(nodes, {autoAlpha: 0, scale: 0.4});
    const tl = gsap.timeline({scrollTrigger: {trigger: net, start: 'top 80%', end: 'bottom 45%', scrub: 1}});
    tl.to(nodes, {autoAlpha: 1, scale: 1, stagger: 0.06, duration: 0.3, ease: 'back.out(2)'}, 0);
    paths.forEach((p, k) => tl.to(p, {strokeDashoffset: 0, duration: 0.6, ease: 'none'}, 0.15 + k * 0.08));
    const glints = [0, 2, 4, 5, 7].filter(k => paths[k]).map((k, j) => { const g = document.createElement('i'); g.className = 'glint'; net.appendChild(g); return {g: g, p: paths[k], t: j * 0.23}; });
    let live = false;
    ScrollTrigger.create({trigger: net, start: 'top bottom', end: 'bottom top', onToggle: s => { live = s.isActive; }});
    gsap.ticker.add((time, dt) => {
      if (!live) return;
      glints.forEach(o => {
        o.t = (o.t + dt / 4200) % 1;
        const pt = o.p.getPointAtLength(o.p._L * o.t);
        o.g.style.left = (pt.x / 10) + '%'; o.g.style.top = (pt.y / (net.classList.contains('map') ? 5.56 : 3)) + '%';
        o.g.style.opacity = (Math.sin(o.t * Math.PI) * tl.progress()).toFixed(2);
      });
    });
  }
  const chips = $$('.fchip');
  if ($('.bphoto')) gsap.fromTo('.bphoto img', {scale: 1.2, yPercent: -5}, {scale: 1, yPercent: 5, ease: 'none', scrollTrigger: {trigger: '.book', start: 'top bottom', end: 'bottom top', scrub: true}});
  if (chips.length) {
    gsap.from(chips, {scale: 0.7, autoAlpha: 0, y: 30, duration: 1, stagger: 0.25, ease: 'back.out(1.6)', scrollTrigger: {trigger: '.book .stage', start: 'top 65%'}});
    chips.forEach((c, i) => gsap.to(c, {yPercent: i % 2 ? 22 : -22, duration: 2.6 + i * 0.4, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: i * 0.3}));
    if ($('.book .ring')) gsap.fromTo('.book .ring', {scale: 0.85, rotate: -4}, {scale: 1.05, rotate: 3, ease: 'none', scrollTrigger: {trigger: '.book', start: 'top bottom', end: 'bottom top', scrub: true}});
  }

  /* journal floating image */
  const jf = $('.jfloat');
  if (jf && fine) {
    const ims = $$('img', jf);
    gsap.set(jf, {xPercent: -50, yPercent: -50, scale: 0.6, autoAlpha: 0});
    const xTo = gsap.quickTo(jf, 'x', {duration: 0.7, ease: 'power3'}), yTo = gsap.quickTo(jf, 'y', {duration: 0.7, ease: 'power3'});
    const list = $('.jlist');
    list.addEventListener('mousemove', e => { xTo(e.clientX); yTo(e.clientY); });
    $$('.jr').forEach(r => r.addEventListener('mouseenter', () => {
      ims.forEach((im, k) => im.classList.toggle('on', String(k) === r.dataset.img));
      gsap.to(jf, {autoAlpha: 1, scale: 1, duration: 0.6, ease: 'power3.out'});
    }));
    list.addEventListener('mouseleave', () => gsap.to(jf, {autoAlpha: 0, scale: 0.6, duration: 0.4}));
  }

  /* footer wordmark filled with a photo */
  const msrc = $('.mark-src'), mk = $('.mark2 .mk');
  if (msrc && mk) { const setBg = () => { mk.style.backgroundImage = 'url(' + (msrc.currentSrc || msrc.src) + ')'; }; if (msrc.complete) setBg(); else msrc.addEventListener('load', setBg); }
  /* footer wordmark */
  gsap.from('.foot .mark span', {yPercent: 100, duration: 1.5, stagger: 0.07, ease: 'expo.out', scrollTrigger: {trigger: '.foot .mark', start: 'top 98%'}});

  /* cursor */
  const c = $('#cursor');
  if (c && fine) {
    gsap.set(c, {xPercent: -50, yPercent: -50, autoAlpha: 0});
    const cx = gsap.quickTo(c, 'x', {duration: 0.3, ease: 'power3'}), cy = gsap.quickTo(c, 'y', {duration: 0.3, ease: 'power3'});
    addEventListener('mousemove', e => { gsap.set(c, {autoAlpha: 1}); cx(e.clientX); cy(e.clientY); }, {passive: true});
    $$('[data-cursor]').forEach(el => {
      el.addEventListener('mouseenter', () => { c.querySelector('span').textContent = el.dataset.cursor; c.classList.add('big'); });
      el.addEventListener('mouseleave', () => c.classList.remove('big'));
    });
  } else if (c) c.remove();

  /* values manifesto: words fill in as each line scrolls up */
  $$('.mrow').forEach(r => {
    const ws = r.querySelectorAll('.mw'), p = r.querySelector('p');
    gsap.fromTo(ws, {opacity: 0.14, y: 24}, {opacity: 1, y: 0, stagger: 0.18, ease: 'none', scrollTrigger: {trigger: r, start: 'top 88%', end: 'top 52%', scrub: 0.6}});
    if (p) gsap.from(p, {autoAlpha: 0, y: 14, duration: 1, ease: 'power3.out', scrollTrigger: {trigger: r, start: 'top 72%'}});
  });

  /* video tour: muted preview plays only while visible; tap opens the full tour with sound */
  const tv = $('.tvid'), tm = $('#tmodal'), tf = tm ? tm.querySelector('.tfull') : null;
  /* Safari will not play long data: URI videos; turn inlined videos into blob URLs so they play offline everywhere */
  $$('video').forEach(v => { const s = v.getAttribute('src') || ''; if (s.indexOf('data:') === 0) fetch(s).then(r => r.blob()).then(b => { const was = !v.paused; v.src = URL.createObjectURL(b); v.load(); if (was || v === tv) { const p = v.play(); if (p) p.catch(() => {}); } }).catch(() => {}); });
  if (tv) {
    const bg = tv.parentNode.querySelector('.tbg');
    if (bg) tv.poster = bg.currentSrc || bg.src;
    tv.addEventListener('playing', () => tv.parentNode.classList.add('vplaying'));
    tv.preload = 'auto';
    new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const p = tv.play(); if (p) p.catch(() => {}); } else tv.pause(); }), {threshold: 0.25}).observe(tv);
  }
  if (tm && tf) {
    const openT = () => { tm.hidden = false; document.body.style.overflow = 'hidden'; if (lenis) lenis.stop(); if (tv) tv.pause(); tf.currentTime = 0; const p = tf.play(); if (p) p.catch(() => {}); };
    const closeT = () => { tf.pause(); tm.hidden = true; document.body.style.overflow = ''; if (lenis) lenis.start(); if (tv) { const p = tv.play(); if (p) p.catch(() => {}); } };
    $$('.tplay').forEach(b => b.addEventListener('click', openT));
    tm.querySelector('.tclose').addEventListener('click', closeT);
    tm.addEventListener('click', e => { if (e.target === tm) closeT(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !tm.hidden) closeT(); });
  }

  /* stays page: city filter, photo dots */
  $$('.sfilter button').forEach(b => b.addEventListener('click', () => {
    b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    const f = b.dataset.f;
    if ($('.home2')) document.dispatchEvent(new CustomEvent('cityfilter', {detail: f}));
    else $$('.stay').forEach(st => st.classList.toggle('hide', f !== 'all' && st.dataset.city !== f));
    $$('.jgrid .jcard, .jlead .jcard').forEach(c => c.classList.toggle('hide', f !== 'all' && c.dataset.cat !== f));
    ScrollTrigger.refresh();
  }));
  $$('.sarr').forEach(a => a.addEventListener('click', e => { e.preventDefault(); const gl = a.parentNode.querySelector('.sgal'); gl.scrollBy({left: (a.classList.contains('r') ? 1 : -1) * gl.clientWidth, behavior: 'smooth'}); }));
  /* stays.html#lagos opens with that city selected */
  const hashFilter = () => { if (!$('.sfilter') || !location.hash) return; const fb = $('.sfilter button[data-f="' + location.hash.slice(1) + '"]'); if (fb) setTimeout(() => fb.click(), 50); };
  hashFilter(); window.addEventListener('hashchange', hashFilter);
  $$('.sgal-w').forEach(w => { const gl = w.querySelector('.sgal'), ds = w.querySelectorAll('.sdots i'); if (!gl || !ds.length) return; gl.addEventListener('scroll', () => { const k = Math.round(gl.scrollLeft / gl.clientWidth); ds.forEach((d, i) => d.classList.toggle('on', i === k)); }, {passive: true}); });
  /* stays: tap a card's photos to see them all, full screen */
  if ($('.sgal-w[data-photos]')) {
    const lb = document.createElement('div');
    lb.className = 'lbx'; lb.hidden = true; lb.setAttribute('data-lenis-prevent', ''); lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Photos');
    lb.innerHTML = '<div class="lbx-top"><div class="lbx-t"><b></b><span class="lbx-n"></span></div><button class="lbx-x" type="button" aria-label="Close photos"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'
      + '<div class="lbx-track"></div>'
      + '<button class="lbx-a l" type="button" aria-label="Previous photo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button><button class="lbx-a r" type="button" aria-label="Next photo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>'
      + '<div class="lbx-bot"><div class="lbx-p"></div><a class="btn teal lbx-book" target="_blank" rel="noopener"></a></div>';
    document.body.appendChild(lb);
    const tr = $('.lbx-track', lb), cnt = $('.lbx-n', lb), ttl = $('.lbx-t b', lb), pr = $('.lbx-p', lb), bk = $('.lbx-book', lb);
    let list = [], cur = 0, pushed = false, lastFocus = null;
    const load = i => { for (let k = i - 1; k <= i + 2; k++) { const im = tr.children[k] && tr.children[k].firstChild; if (im && !im.src) im.src = im.dataset.src; } };
    const show = i => { cur = Math.max(0, Math.min(list.length - 1, i)); cnt.textContent = (cur + 1) + ' / ' + list.length; load(cur); lb.classList.toggle('first', cur === 0); lb.classList.toggle('last', cur === list.length - 1); };
    const go = (i, smooth) => { i = Math.max(0, Math.min(list.length - 1, i)); tr.scrollTo({left: i * tr.clientWidth, behavior: smooth ? 'smooth' : 'auto'}); show(i); };
    let raf = 0;
    tr.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { const i = Math.round(tr.scrollLeft / tr.clientWidth); if (i !== cur) show(i); }); }, {passive: true});
    const close = fromPop => {
      if (lb.hidden) return;
      lb.hidden = true; document.documentElement.classList.remove('lbx-open'); document.body.style.overflow = ''; if (lenis) lenis.start();
      tr.innerHTML = '';
      if (pushed && !fromPop) { pushed = false; history.back(); } else pushed = false;
      if (lastFocus) lastFocus.focus({preventScroll: true});
    };
    const open = (w, i) => {
      const card = w.closest('.stay');
      try { list = JSON.parse(w.dataset.photos); } catch (e) { return; }
      if (!list.length) return;
      const name = card ? $('h3', card).textContent : '';
      ttl.textContent = name;
      const p = card && $('.price', card); pr.innerHTML = p ? p.innerHTML : '';
      const b = card && $('.sbtns .btn.teal', card);
      if (b) { bk.href = b.href; bk.innerHTML = b.innerHTML; bk.style.display = ''; } else bk.style.display = 'none';
      tr.innerHTML = list.map((src, k) => '<figure><img data-src="' + src + '" alt="' + name.replace(/"/g, '&quot;') + ', photo ' + (k + 1) + ' of ' + list.length + '" decoding="async"></figure>').join('');
      lastFocus = document.activeElement;
      lb.hidden = false; document.documentElement.classList.add('lbx-open'); document.body.style.overflow = 'hidden'; if (lenis) lenis.stop();
      try { history.pushState({lbx: 1}, ''); pushed = true; } catch (e) {}
      requestAnimationFrame(() => { go(i || 0, false); $('.lbx-x', lb).focus({preventScroll: true}); });
    };
    addEventListener('popstate', () => { if (!lb.hidden) close(true); });
    $('.lbx-x', lb).addEventListener('click', () => close());
    $('.lbx-a.l', lb).addEventListener('click', () => go(cur - 1, true));
    $('.lbx-a.r', lb).addEventListener('click', () => go(cur + 1, true));
    tr.addEventListener('click', e => { if (e.target === tr || e.target.tagName === 'FIGURE') close(); });
    addEventListener('keydown', e => {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1, true); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1, true); }
    });
    addEventListener('resize', () => { if (!lb.hidden) go(cur, false); });
    $$('.sgal-w[data-photos]').forEach(w => {
      const gl = $('.sgal', w);
      gl.addEventListener('click', e => { const im = e.target.closest('img'); if (!im) return; open(w, +im.dataset.i || 0); });
      const c = $('.sphotos', w); if (c) c.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); open(w, Math.round(gl.scrollLeft / gl.clientWidth)); });
    });
  }
  /* about: manifesto words fill in */
  $$('.amtext').forEach(t => { t.innerHTML = t.textContent.split(' ').map(w => '<span class="aw">' + w + '</span>').join(' '); gsap.to(t.querySelectorAll('.aw'), {opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: {trigger: t, start: 'top 80%', end: 'bottom 45%', scrub: 0.6}}); });
  $$('.ahbg img, .ami1 img, .ami2 img, .chimg img').forEach(im => gsap.fromTo(im, {yPercent: -8}, {yPercent: 0, ease: 'none', scrollTrigger: {trigger: im.parentNode, start: 'top bottom', end: 'bottom top', scrub: true}}));
  $$('.ami1, .chimg, .tlimg, .alimg, .xcimg').forEach(f => gsap.from(f, {clipPath: 'inset(100% 0% 0% 0%)', duration: 1.4, ease: 'expo.out', scrollTrigger: {trigger: f, start: 'top 92%'}}));
  /* about approach: swap the sticky picture as each value reaches the middle */
  $$('.st3').forEach(st => {
    const imgs = $$('.st3fr img', st), items = $$('.st3i', st), num = $('.st3n', st), tot = items.length;
    const set = i => { imgs.forEach((m, k) => m.classList.toggle('on', k === i)); items.forEach((m, k) => m.classList.toggle('on', k === i)); if (num) num.textContent = '0' + (i + 1) + ' / 0' + tot; };
    items.forEach((it, i) => ScrollTrigger.create({trigger: it, start: () => innerWidth < 761 ? 'top 80%' : 'top 55%', end: () => innerWidth < 761 ? 'bottom 80%' : 'bottom 55%', onToggle: self => { if (self.isActive) set(i); }}));
  });
  $$('.xband img').forEach(im => gsap.fromTo(im, {yPercent: -5}, {yPercent: 5, ease: 'none', scrollTrigger: {trigger: im.parentNode, start: 'top bottom', end: 'bottom top', scrub: true}}));
  /* privacy page: highlight the section you're reading in the side list */
  $$('.lgsec').forEach(sec => ScrollTrigger.create({trigger: sec, start: 'top 40%', end: 'bottom 40%', onToggle: self => { if (self.isActive) $$('.lgtoc a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + sec.id)); }}));
  if ($('.ahtx')) gsap.fromTo('.ahtx > *', {autoAlpha: 0}, {autoAlpha: 1, duration: 1.1, stagger: 0.12, ease: 'power2.out', delay: 0.1});
  /* swipe tracks: progress line + arrows */
  $$('.altrack').forEach(st => { const bar = st.parentNode.querySelector('.alprog i'); if (!bar) return; const upd = () => { const m = st.scrollWidth - st.clientWidth; bar.style.transform = 'scaleX(' + (m > 0 ? 0.12 + 0.88 * st.scrollLeft / m : 1) + ')'; }; st.addEventListener('scroll', upd, {passive: true}); upd(); });
  $$('.xa').forEach(a => a.addEventListener('click', () => { const tr = a.closest('.xtrack-w').querySelector('.xtrack'), c = tr.querySelector('.xcard'); tr.scrollBy({left: (a.classList.contains('r') ? 1 : -1) * (c.offsetWidth + 20), behavior: 'smooth'}); }));
  /* drag to scroll on desktop */
  $$('.altrack, .xtrack').forEach(tr => { let d = false, sx = 0, sl = 0; tr.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; d = true; sx = e.clientX; sl = tr.scrollLeft; tr.style.scrollSnapType = 'none'; }); addEventListener('pointerup', () => { if (d) { d = false; tr.style.scrollSnapType = ''; } }); tr.addEventListener('pointermove', e => { if (d) tr.scrollLeft = sl - (e.clientX - sx); }); });
  $$('.xpan').forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault(); const y = t.getBoundingClientRect().top + scrollY - 100; if (lenis) lenis.scrollTo(y); else scrollTo({top: y, behavior: 'smooth'}); }));

  /* article: share on WhatsApp to a friend, with the page link once the site is live */
  if (/^https?:$/.test(location.protocol)) $$('.sharewa').forEach(a => { a.href = 'https://wa.me/?text=' + encodeURIComponent(a.dataset.msg + ' ' + location.href.split('#')[0]); });
  /* article: copy link */
  $$('.copylink').forEach(b => b.addEventListener('click', () => { const done = () => { b.classList.add('ok'); b.textContent = 'Link copied'; }; if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(done, done); else done(); }));
  /* menu: tapping any link closes it */
  $$('.menu a').forEach(a => a.addEventListener('click', () => document.body.classList.remove('menu-open')));

  /* experiences: city jump bar follows the scroll */
  if ($('.xjump')) {
    const js = $$('.xjump a');
    $$('.xcity, .xcity2').forEach(sec => ScrollTrigger.create({trigger: sec, start: 'top 45%', end: 'bottom 45%', onToggle: self => { if (self.isActive) js.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + sec.id)); }}));
    js.forEach(a => a.addEventListener('click', e => { const t = $(a.getAttribute('href')); if (!t) return; e.preventDefault(); const y = t.getBoundingClientRect().top + scrollY - 100; if (lenis) lenis.scrollTo(y); else scrollTo({top: y, behavior: 'smooth'}); }));
  }
  $$('.xhero > img, .xdbg img, .arthero img').forEach(im => gsap.fromTo(im, {yPercent: -8}, {yPercent: 0, ease: 'none', scrollTrigger: {trigger: im.parentNode, start: 'top bottom', end: 'bottom top', scrub: true}}));
  $$('.xname').forEach(n => gsap.from(n, {yPercent: 40, autoAlpha: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: {trigger: n, start: 'top 92%'}}));
  $$('.xp1, .artfig').forEach(f => gsap.from(f, {clipPath: 'inset(100% 0% 0% 0% round 999px 999px 6px 6px)', duration: 1.5, ease: 'expo.out', scrollTrigger: {trigger: f, start: 'top 90%'}}));

  /* about page: standard strip progress, image parallax */
  $$('.astrip').forEach(st => { const bar = st.parentNode.querySelector('.sprog i'); if (!bar) return; const upd = () => { const m = st.scrollWidth - st.clientWidth; bar.style.transform = 'scaleX(' + (m > 0 ? 0.15 + 0.85 * st.scrollLeft / m : 1) + ')'; }; st.addEventListener('scroll', upd, {passive: true}); upd(); });
  $$('.phimg img, .aqbg img, .arimg img').forEach(im => gsap.fromTo(im, {yPercent: -8}, {yPercent: 0, ease: 'none', scrollTrigger: {trigger: im.parentNode, start: 'top bottom', end: 'bottom top', scrub: true}}));
  $$('.phimg, .arimg').forEach(f => gsap.from(f, {clipPath: 'inset(100% 0% 0% 0% round 999px 999px 6px 6px)', duration: 1.5, ease: 'expo.out', scrollTrigger: {trigger: f, start: 'top 90%'}}));

  addEventListener('load', () => ScrollTrigger.refresh());
}
}

/* visitor stats: Vercel Web Analytics (cookie-free). Only runs on the live site, never in local previews. */
(() => {
  const C = window.SPACES_CONFIG || {};
  if (!C.analytics || !/^https?:$/.test(location.protocol) || /^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.hostname)) return;
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  const s = document.createElement('script'); s.defer = true; s.src = '/_vercel/insights/script.js'; document.head.appendChild(s);
})();
