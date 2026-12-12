/* X2 GYM · public site · v2
   Motion: GSAP 3 + ScrollTrigger + SplitText, smooth scroll by Lenis (assets/vendor).
   Everything is visible without JS; GSAP hides things only right before it animates them. */
(() => {
'use strict';

/* Fill these in when the gym confirms them. */
const CONFIG = {
  whatsapp: '',               // owner's WhatsApp in international form without +, e.g. '2010XXXXXXXX'
  leadEndpoint: '',           // later: the system's lead API (POST JSON)
  messenger: 'x2gym.benisuef',
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=29.0656507%2C31.106672'   // Nile Corniche, above Abu Dhabi Islamic Bank
};
/* X2's own server (assets/config.js). When it is set, the form lands straight in the system's Leads. */
const CLOUD = window.X2_SITE_CLOUD && window.X2_SITE_CLOUD.url && window.X2_SITE_CLOUD.key ? window.X2_SITE_CLOUD : null;

const html = document.documentElement;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const G = window.gsap, ST = window.ScrollTrigger, Split = window.SplitText;
const motionOK = !!(G && ST && Split) && !reduce;
const hd = $('#hd'), form = $('#joinForm');
let lenis = null;

/* ---------- the app in four steps: the screen follows the step ---------- */
const steps = $('.steps');
let stepsST = null, stepNow = 0;
const showStep = i => {
  if (!steps) return;
  stepNow = i;
  $$('.scr', steps).forEach((x, k) => x.classList.toggle('on', k === i));
  $$('.step', steps).forEach((x, k) => x.classList.toggle('on', k === i));
  $$('.step-bar i', steps).forEach((x, k) => x.classList.toggle('on', k === i));
};
if (steps) $$('.step button', steps).forEach((b, k) => b.addEventListener('click', () => {
  if (!stepsST) return showStep(k);
  const n = $$('.step', steps).length, y = stepsST.start + (stepsST.end - stepsST.start) * (k + .5) / n;
  if (lenis) lenis.scrollTo(y, { duration: 1.2 }); else scrollTo({ top: y, behavior: 'smooth' });
}));

/* ---------- menu ---------- */
const menuBtn = $('.menu-btn'), menu = $('#menu');
const menuOpen = () => html.classList.contains('menu-open');
const setMenu = open => {
  html.classList.toggle('menu-open', open);
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.querySelector('span').textContent = open ? 'Close' : 'Menu';
  menu.setAttribute('aria-hidden', !open);
  if (lenis) open ? lenis.stop() : lenis.start();
  else document.body.style.overflow = open ? 'hidden' : '';
  if (open) hd.classList.remove('away');
};
menuBtn.addEventListener('click', () => setMenu(!menuOpen()));
addEventListener('keydown', e => { if (e.key === 'Escape' && menuOpen()) setMenu(false); });
matchMedia('(min-width: 961px)').addEventListener('change', () => setMenu(false));

/* ---------- in-page links ---------- */
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute('href');
  if (id.length < 2) return;
  const target = id === '#top' ? 0 : document.querySelector(id);
  if (target === null) return;
  e.preventDefault();
  if (a.dataset.pick) { const r = form.querySelector(`input[name="floor"][value="${a.dataset.pick}"]`); if (r) r.checked = true; }
  if (menuOpen()) setMenu(false);
  if (lenis) lenis.scrollTo(target, { duration: 1.5 }); // Lenis reads scroll-margin-top (= header height)
  else if (target === 0) scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
});

/* ---------- header, dock, current section ---------- */
const dock = $('.dock');
let lastY = scrollY, joinIn = false, ticking = false;
new IntersectionObserver(es => { joinIn = es[0].isIntersecting; frame(); }, { threshold: .05 }).observe($('#join'));
function frame() {
  ticking = false;
  const y = scrollY, vh = innerHeight;
  hd.classList.toggle('solid', y > 12);
  hd.classList.toggle('past', y > vh * .55);
  if (Math.abs(y - lastY) > 6) {
    if (y > lastY && y > vh && !menuOpen()) hd.classList.add('away');
    else if (y < lastY) hd.classList.remove('away');
    lastY = y;
  }
  if (y < 80) hd.classList.remove('away');
  if (dock) dock.classList.toggle('show', y > vh * .8 && !joinIn && !menuOpen());
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
frame();

const navLinks = $$('.nav a');
const navIO = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const id = '#' + (e.target.id === 'join' ? 'membership' : e.target.id);
  navLinks.forEach(a => a.toggleAttribute('aria-current', a.getAttribute('href') === id));
}), { rootMargin: '-48% 0px -48% 0px' });
['top', 'floors', 'visit', 'app', 'training', 'membership', 'join'].forEach(id => {
  const s = document.getElementById(id);
  if (s) navIO.observe(s);
});

/* ---------- motion ---------- */
function motion() {
  G.registerPlugin(ST, Split);
  ST.config({ ignoreMobileResize: true });

  if (window.Lenis) {
    lenis = new Lenis({ lerp: .1, wheelMultiplier: 1, smoothWheel: true });
    lenis.on('scroll', ST.update);
    G.ticker.add(t => lenis.raf(t * 1000));
    G.ticker.lagSmoothing(0);
  }

  /* hero intro: the sign switches on */
  const mark = $('.lk-mark'), gym = $('.lk-gym'), tagI = $$('.hero .lk-tag i'), tagB = $('.hero .lk-tag b');
  const floor = $('.hero .hero-floor'), cue = $('.cue');
  G.set([mark, gym, tagB, floor, cue, hd], { autoAlpha: 0 });
  G.set(tagI, { scaleX: 0 });
  html.classList.add('ready');

  const neon = (el, d = 1.6) => G.timeline()
    .set(el, { autoAlpha: 1, scaleX: 0 })
    .to(el, { scaleX: 1, duration: d, ease: 'expo.inOut' })
    .to(el, { opacity: .3, duration: .05, repeat: 3, yoyo: true, ease: 'none' }, d * .6)
    .to(el, { opacity: 1, duration: .25 });

  G.timeline({ defaults: { ease: 'expo.out' }, delay: .2 })
    .fromTo(mark, { autoAlpha: 0, clipPath: 'inset(0% 50% 0% 50%)', scale: 1.06, filter: 'blur(12px)' },
                  { autoAlpha: 1, clipPath: 'inset(0% 0% 0% 0%)', scale: 1, filter: 'blur(0px)', duration: 2 })
    .fromTo(gym, { autoAlpha: 0, '--ls': '1.35em' }, { autoAlpha: 1, '--ls': '.62em', duration: 2 }, .6)
    .to(tagI[0], { scaleX: 1, duration: 1.4, transformOrigin: '100% 50%' }, 1.05)
    .to(tagI[1], { scaleX: 1, duration: 1.4, transformOrigin: '0% 50%' }, 1.05)
    .fromTo(tagB, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 1.3 }, 1.1)
    .add(neon(floor), 1.15)
    .fromTo(hd, { autoAlpha: 0, y: -12 }, { autoAlpha: 1, y: 0, duration: 1.2, clearProps: 'transform' }, 1.7)
    .fromTo(cue, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, 2);

  /* hero leaves quietly */
  G.to('.hero-in', { autoAlpha: 0, yPercent: -10, scale: .93, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  const mm = G.matchMedia();

  /* two floors: two lights come in from the Corniche together, one stops at the ladies floor, one goes on up */
  mm.add({ small: '(max-width: 760px)', big: '(min-width: 761px)' }, ctx => {
    const him = '.dot-him', her = '.dot-her';
    G.set(['.lvl-m img', '.lvl-f img'], { opacity: .1 });
    G.set(['.lvl-m .lvl-cap', '.lvl-f .lvl-cap'], { autoAlpha: .2 });
    G.set('.duo .lvl-line', { scaleX: 0 });
    G.set([him, her], { autoAlpha: 0, top: '88%' });
    G.set(her, { left: '-3%' }); G.set(him, { left: '-11%' });
    G.from('.duo-hd > *', { autoAlpha: 0, y: 30, duration: 1.2, ease: 'expo.out', stagger: .08, scrollTrigger: { trigger: '.duo', start: 'top 75%', once: true } });
    G.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.duo', start: 'top top', end: ctx.conditions.small ? '+=170%' : '+=190%', pin: '.duo-pin', scrub: .8, anticipatePin: 1, onToggle: self => html.classList.toggle('pinning', self.isActive) } })
      .to([him, her], { autoAlpha: 1, duration: .04 }, .06)
      .to(her, { left: '96%', duration: .24 }, .06)
      .to(him, { left: '92%', duration: .24 }, .06)
      .to([him, her], { top: '50%', duration: .2, ease: 'power1.inOut' }, .32)
      .to(her, { left: '70%', duration: .12, ease: 'power1.out' }, .54)
      .to('.lvl-f img', { opacity: .8, duration: .12 }, .56)
      .to('.lvl-f .lvl-cap', { autoAlpha: 1, duration: .08 }, .58)
      .to('.lvl-f .lvl-line', { scaleX: 1, duration: .12, ease: 'expo.out' }, .56)
      .to(him, { top: '17%', duration: .14, ease: 'power1.inOut' }, .56)
      .to(him, { left: '70%', duration: .12, ease: 'power1.out' }, .72)
      .to('.lvl-m img', { opacity: .8, duration: .12 }, .74)
      .to('.lvl-m .lvl-cap', { autoAlpha: 1, duration: .08 }, .76)
      .to('.lvl-m .lvl-line', { scaleX: 1, duration: .12, ease: 'expo.out' }, .74)
      .to({}, { duration: .14 });
  });

  /* the map: the Nile, the Corniche, B.Laban, then the pin drops right above the bank */
  if ($('.map')) {
    const edges = $$('.m-edge, .m-road-fill');
    edges.forEach(pth => { const L = pth.getTotalLength(); G.set(pth, { strokeDasharray: L, strokeDashoffset: L }); });
    G.set('.m-nile', { autoAlpha: 0 });
    G.set('.m-streets path', { autoAlpha: 0 });
    G.set('.m-walk circle', { autoAlpha: 0, scale: 0, transformOrigin: '50% 50%' });
    G.set(['.m-bl', '.m-card', '.m-road-t', '.m-nile-t'], { autoAlpha: 0 });
    G.set('.m-pin', { autoAlpha: 0, y: -60 });
    G.timeline({ defaults: { ease: 'expo.out' }, scrollTrigger: { trigger: '.map', start: 'top 70%', once: true } })
      .to('.m-nile', { autoAlpha: 1, duration: 1.4 }, 0)
      .to(edges, { strokeDashoffset: 0, duration: 1.6, ease: 'expo.inOut' }, .1)
      .to('.m-streets path', { autoAlpha: 1, duration: .8, stagger: .06 }, .6)
      .to(['.m-road-t', '.m-nile-t'], { autoAlpha: 1, duration: 1 }, 1)
      .to('.m-bl', { autoAlpha: 1, duration: .8 }, 1.3)
      .to('.m-walk circle', { autoAlpha: 1, scale: 1, duration: .3, stagger: { each: .14, from: 'end' } }, 1.7)
      .to('.m-pin', { autoAlpha: 1, y: 0, duration: 1, ease: 'bounce.out' }, 2.25)
      .fromTo('.m-card', { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, duration: 1 }, 2.75);
  }

  /* the app: the section holds while the four steps go by */
  if (steps) {
    steps.classList.add('pinned');
    stepsST = ST.create({ trigger: steps, start: 'top top', end: () => '+=' + Math.round(innerHeight * 2.6), pin: true, anticipatePin: 1, onToggle: self => html.classList.toggle('pinning', self.isActive),
      onUpdate: self => { const n = $$('.scr', steps).length, i = Math.min(n - 1, Math.floor(self.progress * n)); if (i !== stepNow) showStep(i); } });
    G.from('.phone', { y: 120, autoAlpha: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: steps, start: 'top 85%', once: true } });
  }

  /* headings: lines rise out of a mask */
  $$('[data-split]').forEach(el => {
    Split.create(el, {
      type: 'lines', mask: 'lines', linesClass: 'split-line', autoSplit: true,
      onSplit: self => G.from(self.lines, { yPercent: 115, duration: 1.4, ease: 'expo.out', stagger: .09,
        scrollTrigger: { trigger: el, start: 'top 88%', once: true } })
    });
  });

  /* light lines switch on */
  $$('[data-line]').forEach(el => {
    G.set(el, { autoAlpha: 0 });
    ST.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => neon(el, 1.4) });
  });
  ST.create({ trigger: '.ft', start: 'top 92%', once: true, onEnter: () => neon($('.ft-line'), 1.8) });
  G.set('.ft-line', { autoAlpha: 0 });

  /* text and blocks */
  G.set('[data-rv]', { autoAlpha: 0, y: 28 });
  ST.batch('[data-rv]', { start: 'top 90%', once: true,
    onEnter: b => G.to(b, { autoAlpha: 1, y: 0, duration: 1.2, ease: 'expo.out', stagger: .09, overwrite: true }) });

  /* photos: wipe up, settle */
  $$('[data-img]').forEach(fig => {
    const img = $('img', fig), par = img.hasAttribute('data-par');
    G.timeline({ scrollTrigger: { trigger: fig, start: 'top 88%', once: true } })
      .fromTo(fig, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut' })
      .fromTo(img, { scale: par ? 1.45 : 1.25 }, { scale: par ? 1.2 : 1, duration: 2, ease: 'expo.out', clearProps: par ? '' : 'transform' }, .1);
  });

  /* depth on desktop only */
  mm.add('(min-width: 961px) and (pointer: fine)', () => {
    $$('[data-par]').forEach(img => {
      if (!img.closest('[data-img]')) G.set(img, { scale: 1.2 });
      G.fromTo(img, { yPercent: -7 }, { yPercent: 7, ease: 'none',
        scrollTrigger: { trigger: img.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  });

  addEventListener('load', () => ST.refresh());
}

if (motionOK) {
  const fontsReady = document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 900))]) : Promise.resolve();
  fontsReady.then(() => { try { motion(); } catch (err) { console.error(err); html.classList.add('ready', 'static'); } });
} else {
  html.classList.add('ready', 'static');
}

/* ---------- early access form ---------- */
const note = $('.form-note', form);
const toLatin = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
const normPhone = v => { let p = toLatin(v).replace(/[^\d+]/g, ''); if (p.startsWith('+20')) p = '0' + p.slice(3); else if (p.startsWith('0020')) p = '0' + p.slice(4); else if (p.startsWith('20') && p.length === 12) p = '0' + p.slice(2); return p; };
const tell = (t, bad) => { note.textContent = t; note.classList.toggle('bad', !!bad); };

form.addEventListener('submit', async e => {
  e.preventDefault();
  const F = form.elements, nameEl = F.namedItem('name'), phoneEl = F.namedItem('phone');
  const name = nameEl.value.trim(), phone = normPhone(phoneEl.value), floor = F.namedItem('floor').value;
  $$('.fld', form).forEach(f => f.classList.remove('err'));
  if (name.length < 2) { nameEl.closest('.fld').classList.add('err'); nameEl.focus(); return tell('Your name, please.', true); }
  if (!/^01[0125]\d{8}$/.test(phone)) { phoneEl.closest('.fld').classList.add('err'); phoneEl.focus(); return tell('Use an Egyptian mobile number, 11 digits.', true); }
  const msg = `X2 GYM · Early access\nالاسم: ${name}\nالموبايل: ${phone}\nالدور: ${floor === 'Ladies' ? 'سيدات' : 'رجالة'}`;
  const btn = form.querySelector('button'); btn.disabled = true;
  if (CLOUD) {
    try {
      const r = await fetch(CLOUD.url.replace(/\/$/, '') + '/rest/v1/rpc/x2_web_lead', { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json', apikey: CLOUD.key }, /^eyJ/.test(CLOUD.key) ? { Authorization: 'Bearer ' + CLOUD.key } : {}), body: JSON.stringify({ p: { n: name, ph: phone, fl: floor === 'Ladies' ? 'f' : 'm' } }) });
      if (!r.ok) throw new Error(r.status);
      form.reset(); tell("You're on the list. We call you before opening.");
      btn.disabled = false; return;
    } catch (_) { /* server unreachable: fall back to chat below so the name is not lost */ }
  }
  try {
    if (CONFIG.leadEndpoint) {
      const r = await fetch(CONFIG.leadEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, phone, floor, src: 'site', at: new Date().toISOString() }) });
      if (!r.ok) throw new Error(r.status);
      form.reset(); tell("You're on the list. We call you before opening.");
    } else if (CONFIG.whatsapp) {
      open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
      tell('WhatsApp is open. Hit send and you are on the list.');
    } else {
      try { await navigator.clipboard.writeText(msg); } catch (_) {}
      open(`https://m.me/${CONFIG.messenger}`, '_blank', 'noopener');
      tell('Messenger is open. Paste the message and send it.');
    }
  } catch (_) {
    tell('Something went wrong. Try again in a moment.', true);
  } finally { btn.disabled = false; }
});

/* ---------- misc ---------- */
if (CONFIG.mapUrl) { const m = $('[data-map]'); m.href = CONFIG.mapUrl; m.hidden = false; }
const yr = $('[data-year]'); if (yr) yr.textContent = new Date().getFullYear();
})();

/* the app buttons: on an iPhone the iPhone one comes first */
(() => {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const a = document.querySelector('[data-apk]'), i = document.querySelector('[data-ios]');
  if (!ios || !a || !i) return;
  a.classList.remove('go'); i.classList.add('go'); i.parentNode.insertBefore(i, a);
})();
