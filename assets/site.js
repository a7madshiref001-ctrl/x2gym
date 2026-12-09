/* X2 GYM · public site. No libraries: IntersectionObserver + one rAF scroll loop. */
(() => {
'use strict';

/* Fill these in when the gym confirms them. */
const CONFIG = {
  whatsapp: '',               // owner's WhatsApp in international form without +, e.g. '2010XXXXXXXX'
  leadEndpoint: '',           // later: the system's lead API (POST JSON)
  messenger: 'x2gym.benisuef',
  mapUrl: ''                  // Google Maps link once the exact address is final
};

const html = document.documentElement;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const desk = matchMedia('(min-width: 961px) and (pointer: fine)');

/* ---------- intro ---------- */
const hero = $('.hero');
const start = () => { if (html.classList.contains('ready')) return; html.classList.add('ready'); requestAnimationFrame(() => hero.classList.add('in')); };
(document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 900))]) : Promise.resolve()).then(start);

/* ---------- reveal on scroll ---------- */
$$('[data-rv]').forEach(el => {
  const sib = [...el.parentElement.children].filter(c => c.hasAttribute('data-rv') && !c.classList.contains('ln'));
  if (sib.length > 2 && !el.classList.contains('ln')) el.style.setProperty('--d', sib.indexOf(el) * 90);
});
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px', threshold: .12 });
$$('[data-rv]').forEach(el => io.observe(el));

/* ---------- statement: words fill as you scroll ---------- */
const say = $('[data-words]');
let words = [];
if (say) {
  const ws = say.textContent.trim().split(/\s+/);
  say.innerHTML = ws.map((w, i) => `<span class="w">${w}</span>` + (/\.$/.test(w) && i < ws.length - 1 ? '<br>' : ' ')).join('');
  words = $$('.w', say);
}

/* ---------- floors lift ---------- */
const floors = $('.floors');
const fio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) floors.dataset.on = e.target.dataset.floor; }), { rootMargin: '-45% 0px -45% 0px' });
$$('.floor').forEach(f => fio.observe(f));

/* ---------- nav: current section + red bar ---------- */
const bar = $('.nav-bar');
const links = $$('.nav a[data-nav]');
const moveBar = a => {
  if (!a) { bar.style.opacity = 0; return; }
  bar.style.opacity = 1; bar.style.width = a.offsetWidth + 'px'; bar.style.transform = `translateX(${a.offsetLeft}px)`;
};
const sio = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const id = e.target.id === 'join' ? 'membership' : e.target.id;
  let cur = null;
  links.forEach(a => { const on = a.dataset.nav === id; a.toggleAttribute('aria-current', on); if (on) cur = a; });
  moveBar(cur);
}), { rootMargin: '-48% 0px -48% 0px' });
['top', 'floors', 'training', 'membership', 'app', 'join', 'visit'].forEach(id => { const s = document.getElementById(id); if (s) sio.observe(s); });

/* ---------- menu ---------- */
const menuBtn = $('.menu-btn'), menu = $('#menu');
const setMenu = open => {
  html.classList.toggle('menu-open', open);
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.querySelector('span').textContent = open ? 'Close' : 'Menu';
  menu.setAttribute('aria-hidden', !open);
  document.body.style.overflow = open ? 'hidden' : '';
};
menuBtn.addEventListener('click', () => setMenu(!html.classList.contains('menu-open')));
$$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
desk.addEventListener('change', () => setMenu(false));

/* ---------- scroll loop ---------- */
const prog = $('.progress i'), hd = $('#hd'), dock = $('.dock'), join = $('#join');
const pxs = $$('[data-px]').map(el => ({ el, f: +el.dataset.px, clip: !!el.closest('.rimg,.hero-media,.join-bg') }));
let lastY = scrollY, ticking = false, joinIn = false;
new IntersectionObserver(es => { joinIn = es[0].isIntersecting; tick(); }, { threshold: .05 }).observe(join);

function frame() {
  ticking = false;
  const y = scrollY, vh = innerHeight, max = document.documentElement.scrollHeight - vh;
  prog.style.transform = `scaleX(${max > 0 ? y / max : 0})`;

  hd.classList.toggle('solid', y > 12);
  if (Math.abs(y - lastY) > 6) {
    if (y > lastY && y > 480 && !html.classList.contains('menu-open')) hd.classList.add('away');
    else if (y < lastY) hd.classList.remove('away');
    lastY = y;
  }
  if (y < 80) hd.classList.remove('away');

  if (dock) dock.classList.toggle('show', y > hero.offsetHeight * .7 && !joinIn && !html.classList.contains('menu-open'));

  if (words.length) {
    const r = say.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (vh * .82 - r.top) / (r.height + vh * .3)));
    const n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle('on', i < n));
  }

  if (!reduce && desk.matches) {
    pxs.forEach(({ el, f, clip }) => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const d = (r.top + r.height / 2 - vh / 2) * f;
      el.style.transform = `translate3d(0,${d.toFixed(1)}px,0)${clip ? ' scale(1.14)' : ''}`;
    });
  } else if (pxs.length && pxs[0].el.style.transform) {
    pxs.forEach(({ el }) => { el.style.transform = ''; });
  }
}
function tick() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
addEventListener('scroll', tick, { passive: true });
addEventListener('resize', () => { tick(); moveBar($('.nav a[aria-current]')); });
frame();

/* ---------- early access form ---------- */
const form = $('#joinForm'), note = $('.form-note', form);
const toLatin = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
const normPhone = v => { let p = toLatin(v).replace(/[^\d+]/g, ''); if (p.startsWith('+20')) p = '0' + p.slice(3); else if (p.startsWith('0020')) p = '0' + p.slice(4); else if (p.startsWith('20') && p.length === 12) p = '0' + p.slice(2); return p; };
const say2 = (t, bad) => { note.textContent = t; note.classList.toggle('bad', !!bad); };

form.addEventListener('submit', async e => {
  e.preventDefault();
  const F = form.elements, nameEl = F.namedItem('name'), phoneEl = F.namedItem('phone');
  const name = nameEl.value.trim(), phone = normPhone(phoneEl.value), floor = F.namedItem('floor').value;
  $$('.fld', form).forEach(f => f.classList.remove('err'));
  if (name.length < 2) { nameEl.closest('.fld').classList.add('err'); nameEl.focus(); return say2('Your name, please.', true); }
  if (!/^01[0125]\d{8}$/.test(phone)) { phoneEl.closest('.fld').classList.add('err'); phoneEl.focus(); return say2('Use an Egyptian mobile number, 11 digits.', true); }
  const msg = `X2 GYM · Early access\nالاسم: ${name}\nالموبايل: ${phone}\nالدور: ${floor === 'Ladies' ? 'سيدات' : 'رجالة'}`;
  const btn = form.querySelector('button'); btn.disabled = true;
  try {
    if (CONFIG.leadEndpoint) {
      const r = await fetch(CONFIG.leadEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, phone, floor, src: 'site', at: new Date().toISOString() }) });
      if (!r.ok) throw new Error(r.status);
      form.reset(); say2("You're on the list. We call you before opening.");
    } else if (CONFIG.whatsapp) {
      open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
      say2('WhatsApp is open. Hit send and you are on the list.');
    } else {
      try { await navigator.clipboard.writeText(msg); } catch (_) {}
      open(`https://m.me/${CONFIG.messenger}`, '_blank', 'noopener');
      say2('Messenger is open. Paste the message and send it.');
    }
  } catch (_) {
    say2('Something went wrong. Try again in a moment.', true);
  } finally { btn.disabled = false; }
});

/* ---------- misc ---------- */
if (CONFIG.mapUrl) { const m = $('[data-map]'); m.href = CONFIG.mapUrl; m.hidden = false; }
const yr = $('[data-year]'); if (yr) yr.textContent = new Date().getFullYear();
})();
