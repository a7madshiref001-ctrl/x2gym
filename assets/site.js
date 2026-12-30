/* X2 GYM · public site · v4 (light). Motion is time and touch based only, never tied to scrolling.
   GSAP (self-hosted) runs the opening; the rest is CSS. */
(() => {
'use strict';
const WHATSAPP = '201558340004';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const html = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* language: Arabic is in the page, English sits in data-en */
const tr = $$('[data-en]'); tr.forEach(e => e.dataset.ar = e.innerHTML);
const setLang = l => {
  html.lang = l; html.dir = l === 'ar' ? 'rtl' : 'ltr';
  tr.forEach(e => e.innerHTML = e.dataset[l]);
  $('#lang').textContent = l === 'ar' ? 'EN' : 'ع';
  note.textContent = '';
  try { localStorage.setItem('x2-lang', l); } catch (_) {}
};

/* menu */
const nav = $('#nav'), burger = $('#burger');
const menu = o => { nav.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); };
burger.addEventListener('click', () => menu(!nav.classList.contains('open')));
nav.addEventListener('click', () => menu(false));
addEventListener('keydown', e => e.key === 'Escape' && menu(false));

/* auto-playing sets: hero slides, recovery tabs, app screens. A tap picks one and restarts the clock. */
function cycle(buttons, panels, ms, onPick) {
  let i = 0, timer;
  const show = n => {
    i = n;
    buttons.forEach((b, k) => { b.classList.remove('on'); void b.offsetWidth; b.classList.toggle('on', k === n); });
    panels.forEach((p, k) => p.classList.toggle('on', k === n));
    if (onPick) onPick(n);
    clearTimeout(timer);
    if (!reduce) timer = setTimeout(() => show((n + 1) % panels.length), ms);
  };
  buttons.forEach((b, k) => b.addEventListener('click', () => show(k)));
  show(0);
}
cycle($$('.dots button'), $$('.slide'), 5500);
const tabs = $$('.tab');
cycle(tabs, $$('.shot'), 5500, n => tabs.forEach((t, k) => t.setAttribute('aria-selected', k === n)));
cycle($$('.app-list button'), $$('.scr'), 3600);

/* opening */
if (window.gsap && !reduce) {
  gsap.timeline({ defaults: { ease: 'power4.out' } })
    .from('.hd', { yPercent: -100, duration: .8 })
    .from('h1 .ln>span', { yPercent: 110, duration: 1.1, stagger: .14 }, .15)
    .from('.hero-txt .in', { y: 24, opacity: 0, duration: .8, stagger: .1 }, .5)
    .from('.hero-media', { clipPath: 'inset(12% 12% 12% 12% round 40px)', opacity: 0, duration: 1.3 }, .2)
    .set('.hero-media', { clearProps: 'clipPath' })
    .from('.fab', { scale: 0, duration: .5, ease: 'back.out(2)' }, 1.2);
}

/* sign-up: opens WhatsApp with the message ready (or the gym's own server when assets/config.js is loaded) */
const form = $('#form'), note = $('.note', form);
/* (radio pills are styled in CSS) */
const latin = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
const say = (ar, en, bad) => { note.textContent = html.lang === 'ar' ? ar : en; note.classList.toggle('bad', !!bad); };
form.addEventListener('submit', e => {
  e.preventDefault();
  const F = form.elements, n = F.namedItem('name'), p = F.namedItem('phone');
  const name = n.value.trim();
  let phone = latin(p.value).replace(/[^\d+]/g, '').replace(/^(\+|00)?20(?=1)/, '0');
  $$('label', form).forEach(l => l.classList.remove('err'));
  if (name.length < 2) { n.closest('label').classList.add('err'); n.focus(); return say('اكتب اسمك.', 'Your name, please.', true); }
  if (!/^01[0125]\d{8}$/.test(phone)) { p.closest('label').classList.add('err'); p.focus(); return say('اكتب رقم موبايل مصري صحيح (11 رقم).', 'Enter a valid Egyptian mobile number (11 digits).', true); }
  const floor = F.namedItem('floor').value === 'Ladies' ? 'سيدات' : 'رجالة';
  const msg = `X2 GYM · تسجيل بدري\nالاسم: ${name}\nالموبايل: ${phone}\nالدور: ${floor}`;
  open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  say('واتساب اتفتح. ابعت الرسالة عشان تتسجل.', 'WhatsApp is open. Send the message to sign up.');
});

try { if (localStorage.getItem('x2-lang') === 'en') setLang('en'); } catch (_) {}
$('#lang').addEventListener('click', () => setLang(html.lang === 'ar' ? 'en' : 'ar'));
})();
