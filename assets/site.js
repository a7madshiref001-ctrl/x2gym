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
  mapUrl: ''                  // Google Maps link once the exact address is final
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
['top', 'floors', 'training', 'membership', 'app', 'join', 'visit'].forEach(id => {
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

  /* the doors open: a narrow frame widens to the whole floor */
  mm.add({ small: '(max-width: 700px)', big: '(min-width: 701px)' }, ctx => {
    const side = ctx.conditions.small ? 30 : 41;
    G.timeline({ scrollTrigger: { trigger: '.doors', start: 'top top', end: ctx.conditions.small ? '+=110%' : '+=150%', pin: '.doors-pin', scrub: 1, anticipatePin: 1 } })
      .fromTo('.doors-img', { clipPath: `inset(14% ${side}% 14% ${side}%)` }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', duration: 1 })
      .fromTo('.doors-img img', { scale: 1.35 }, { scale: 1, ease: 'none', duration: 1 }, 0)
      .fromTo('.doors-shade', { autoAlpha: 0 }, { autoAlpha: 1, ease: 'none', duration: .35 }, .55)
      .fromTo('.doors-txt > *', { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, stagger: .07, ease: 'power2.out', duration: .3 }, .68)
      .to({}, { duration: .25 });
  });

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

  /* floor captions follow their photo */
  $$('.floor').forEach(f => {
    const kids = $$('.floor-cap > *, .floor-cap > div > *', f).filter(k => k.tagName !== 'DIV');
    G.set(kids, { autoAlpha: 0, y: 24 });
    ST.create({ trigger: f, start: 'top 70%', once: true,
      onEnter: () => G.to(kids, { autoAlpha: 1, y: 0, duration: 1.2, ease: 'expo.out', stagger: .07, delay: .5 }) });
  });

  /* phones rise */
  G.from('[data-phone]', { y: 140, autoAlpha: 0, duration: 1.8, ease: 'expo.out', stagger: .12,
    scrollTrigger: { trigger: '.phones', start: 'top 85%', once: true } });

  /* depth on desktop only */
  mm.add('(min-width: 961px) and (pointer: fine)', () => {
    $$('[data-par]').forEach(img => {
      if (!img.closest('[data-img]')) G.set(img, { scale: 1.2 });
      G.fromTo(img, { yPercent: -7 }, { yPercent: 7, ease: 'none',
        scrollTrigger: { trigger: img.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    G.to('.phone.p1', { yPercent: -9, ease: 'none', scrollTrigger: { trigger: '.phones', start: 'top bottom', end: 'bottom top', scrub: true } });
    G.to('.phone.p3', { yPercent: -16, ease: 'none', scrollTrigger: { trigger: '.phones', start: 'top bottom', end: 'bottom top', scrub: true } });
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
