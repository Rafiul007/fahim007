import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { featured, print, three, all } from './data.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;
const pad = (n) => String(n).padStart(2, '0');
const BN = '০১২৩৪৫৬৭৮৯';
const toBn = (n) => String(n).replace(/\d/g, (d) => BN[d]);

/* ---------------------------------------------------------------- render */

function tile(p, i, cls = 'tile') {
  return `
    <a class="${cls} tile" href="${p.url}" target="_blank" rel="noopener" data-cursor="View">
      <div class="tile__media"><img src="${p.img}" alt="${p.title} — ${p.sub}" loading="lazy" decoding="async" /></div>
      <div class="tile__cap"><b><span class="tile__n">${pad(i + 1)}</span>${p.title}</b><span>${p.sub}</span></div>
    </a>`;
}

// Hand-placed editorial grid: [grid-column, margin-top]
const layout = [
  ['1 / 8', '0'], ['9 / 13', '22vh'], ['3 / 7', '0'],
  ['8 / 13', '-6vh'], ['1 / 6', '4vh'], ['7 / 12', '18vh'],
  ['2 / 9', '0'], ['10 / 13', '26vh'], ['5 / 11', '0'],
];
const printEl = $('.js-print');
printEl.innerHTML = print.map((p, i) => tile(p, i)).join('');
$$('.tile', printEl).forEach((el, i) => {
  const [col, mt] = layout[i % layout.length];
  el.style.gridColumn = col;
  el.style.marginTop = mt;
});

$('.js-three').innerHTML = three.map((p, i) => tile(p, i, 'card')).join('');
$('.js-three-total').textContent = pad(three.length);

$('.js-index').innerHTML = all.map((p, i) => `
  <li class="row">
    <a href="${p.url}" target="_blank" rel="noopener" data-img="${p.img}">
      <span class="row__n">${pad(i + 1)}</span>
      <span class="row__t">${p.title}</span>
      <span class="row__s">${p.sub}</span>
      <span class="row__a">→</span>
    </a>
  </li>`).join('');
$('.js-index-total').textContent = `${all.length} projects on Behance`;

const fl = $('.js-feature');
fl.href = featured.url;
$('.js-feature-img').src = featured.img;
$('.js-feature-img').alt = `${featured.title} — ${featured.sub}`;
$('.js-feature-title').textContent = featured.title;
$('.js-feature-sub').textContent = featured.sub;
$('.js-feature-tags').innerHTML = featured.tags.map((t) => `<li>${t}</li>`).join('');

/* ---------------------------------------------------------------- clock */

const timeEl = $('.js-time');
const fmt = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dhaka' });
const tick = () => (timeEl.textContent = fmt.format(new Date()));
tick();
setInterval(tick, 15000);

/* ---------------------------------------------------------------- hero fit */

const word = $('.js-hero-word');
function fitHero() {
  const avail = word.parentElement.clientWidth;
  word.style.fontSize = '100px';
  const w = word.getBoundingClientRect().width;
  word.style.fontSize = `${(100 * avail) / w * 0.995}px`;
}
fitHero();

/* ---------------------------------------------------------------- smooth scroll */

let lenis;
if (!reduce) {
  lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
}

$$('a[href^="#"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    const target = a.getAttribute('href');
    const el = target === '#top' ? 0 : $(target);
    if (el === null) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(el, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
    else window.scrollTo({ top: el === 0 ? 0 : el.offsetTop });
  }),
);

/* ---------------------------------------------------------------- theme flip */

// Created after the 3D pin so its positions include the pin spacer.
// The pin lives inside .three, so .three's own height includes the spacer.
const themeFlip = () => {
  let zones = [];
  zones = $$('[data-theme="ink"]').map((el) =>
    ScrollTrigger.create({ trigger: el, start: 'top 55%', end: 'bottom 45%', onToggle: sync }),
  );
  function sync() {
    document.body.classList.toggle('is-ink', zones.some((z) => z.isActive));
  }
};

/* ---------------------------------------------------------------- reduced motion exit */

if (reduce) {
  document.body.classList.remove('is-loading');
  $('.loader').remove();
  themeFlip();
} else {
  document.fonts.ready.then(start);
}

function start() {
  fitHero();

  const chars = SplitText.create(word, { type: 'chars', charsClass: 'char' }).chars;
  const intro = SplitText.create('.js-lines', { type: 'lines', mask: 'lines' }).lines;

  gsap.set(chars, { yPercent: 115, rotate: 4 });
  gsap.set('.js-hero-bn', { scale: 0.4, rotate: -30, autoAlpha: 0 });
  gsap.set(intro, { yPercent: 110 });
  gsap.set(['.hero__meta', '.hero__list li', '.hero__scroll', '.nav'], { autoAlpha: 0, y: 12 });

  /* 3D: horizontal pinned track on desktop — created first so later triggers account for its spacer */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 761px)', () => {
    const track = $('.js-three');
    const idx = $('.js-three-idx');
    const dist = () => track.scrollWidth - innerWidth;
    const move = gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: '.three__pin', start: 'top top', end: () => `+=${dist()}`,
        pin: true, scrub: 1, invalidateOnRefresh: true,
        onUpdate: (st) => (idx.textContent = pad(Math.min(three.length, 1 + Math.floor(st.progress * three.length)))),
      },
    });
    $$('.card').forEach((card) => {
      gsap.fromTo($('img', card), { xPercent: -6 }, {
        xPercent: 6, ease: 'none',
        scrollTrigger: { trigger: card, containerAnimation: move, start: 'left right', end: 'right left', scrub: true },
      });
    });
  });
  themeFlip();

  /* loader */
  const count = $('.js-count');
  const c = { v: 0 };
  const tl = gsap.timeline({ defaults: { ease: 'expo.inOut' } });
  tl.to(c, {
    v: 100, duration: 1.9, ease: 'power3.inOut',
    onUpdate: () => (count.textContent = toBn(pad(Math.round(c.v)))),
  })
    .to('.loader__bar i', { scaleX: 1, duration: 1.9, ease: 'power3.inOut' }, 0)
    .to('.loader', { clipPath: 'inset(0 0 100% 0)', duration: 1.1 }, '+=0.15')
    .add(() => {
      document.body.classList.remove('is-loading');
      $('.loader').remove();
      lenis.start();
    })
    .to(chars, { yPercent: 0, rotate: 0, duration: 1.3, stagger: 0.06, ease: 'expo.out' }, '-=0.55')
    .to('.js-hero-bn', { scale: 1, rotate: -6, autoAlpha: 1, duration: 1.1, ease: 'back.out(1.6)' }, '-=0.8')
    .to(intro, { yPercent: 0, duration: 1, stagger: 0.08, ease: 'expo.out' }, '-=0.9')
    .to(['.nav', '.hero__meta', '.hero__list li', '.hero__scroll'], { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.05, ease: 'power3.out' }, '-=0.9');
  gsap.set('.loader', { clipPath: 'inset(0 0 0% 0)' });

  /* hero scroll-out: letters drift apart at different rates */
  const drift = [-0.9, 0.35, -1.4, 0.6, -0.5];
  gsap.to(chars, {
    yPercent: (i) => drift[i % drift.length] * 40,
    ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 },
  });
  gsap.to('.js-hero-bn', {
    rotate: 8, xPercent: -40, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 },
  });

  /* featured: frame opens to full bleed */
  gsap.to('.js-feature', {
    clipPath: 'inset(0% 0% 0% 0%)', ease: 'none',
    scrollTrigger: { trigger: '.feature', start: 'top 85%', end: 'top 10%', scrub: 0.8 },
  });
  gsap.fromTo('.js-feature-img', { scale: 1.35, yPercent: -12 }, {
    scale: 1, yPercent: 0, ease: 'none',
    scrollTrigger: { trigger: '.feature', start: 'top bottom', end: 'bottom top', scrub: 0.8 },
  });

  /* statement: words light up as you read */
  const words = SplitText.create('.js-reveal-words', { type: 'words', wordsClass: 'word' }).words;
  gsap.fromTo(words, { opacity: 0.14 }, {
    opacity: 1, stagger: 0.1, ease: 'none',
    scrollTrigger: { trigger: '.statement', start: 'top 70%', end: 'bottom 75%', scrub: true },
  });

  /* section heads */
  $$('.js-split-head').forEach((h) => {
    const lines = SplitText.create(h, { type: 'lines', mask: 'lines' }).lines;
    gsap.from(lines, {
      yPercent: 105, duration: 1.2, stagger: 0.1, ease: 'expo.out',
      scrollTrigger: { trigger: h, start: 'top 85%' },
    });
  });

  /* print tiles: wipe in + inner parallax */
  $$('.print .tile').forEach((t) => {
    const media = $('.tile__media', t);
    const img = $('img', t);
    gsap.from(media, {
      clipPath: 'inset(100% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut',
      scrollTrigger: { trigger: t, start: 'top 88%' },
    });
    gsap.fromTo(img, { yPercent: -15 }, {
      yPercent: 0, ease: 'none',
      scrollTrigger: { trigger: t, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });

  /* index rows */
  gsap.from('.row', {
    yPercent: 60, autoAlpha: 0, duration: 0.9, stagger: 0.04, ease: 'power3.out',
    scrollTrigger: { trigger: '.index__list', start: 'top 80%' },
  });

  /* capabilities */
  $$('.cap').forEach((cap, i) => {
    gsap.from(cap.children, {
      y: 30, autoAlpha: 0, duration: 1, stagger: 0.06, delay: i * 0.08, ease: 'power3.out',
      scrollTrigger: { trigger: '.caps__cols', start: 'top 80%' },
    });
  });

  /* marquee: loops, speed follows scroll velocity */
  const row = $('.js-marquee');
  row.innerHTML += row.innerHTML;
  const loop = gsap.to(row, { xPercent: -50, duration: 28, ease: 'none', repeat: -1 });
  lenis.on('scroll', ({ velocity }) => {
    const v = gsap.utils.clamp(-6, 6, velocity / 6);
    gsap.to(loop, { timeScale: v < 0 ? -1 + v : 1 + v, duration: 0.4, overwrite: true });
  });

  /* contact */
  gsap.from('.contact__mail span', {
    yPercent: 100, autoAlpha: 0, duration: 1.1, stagger: 0.08, ease: 'expo.out',
    scrollTrigger: { trigger: '.contact__mail', start: 'top 90%' },
  });

  if (fine) pointerFX();

  addEventListener('load', () => ScrollTrigger.refresh());
}

/* ---------------------------------------------------------------- pointer */

function pointerFX() {
  const cur = $('.cursor');
  const label = $('.cursor__label');
  const cx = gsap.quickTo(cur, 'x', { duration: 0.25, ease: 'power3' });
  const cy = gsap.quickTo(cur, 'y', { duration: 0.25, ease: 'power3' });

  const prev = $('.preview');
  const pimg = $('img', prev);
  const px = gsap.quickTo(prev, 'x', { duration: 0.7, ease: 'power3' });
  const py = gsap.quickTo(prev, 'y', { duration: 0.7, ease: 'power3' });
  const pr = gsap.quickTo(prev, 'rotate', { duration: 0.7, ease: 'power3' });
  let lastX = 0;

  addEventListener('pointermove', (e) => {
    gsap.set(cur, { opacity: 1 });
    cx(e.clientX); cy(e.clientY);
    px(e.clientX); py(e.clientY);
    pr(gsap.utils.clamp(-12, 12, (e.clientX - lastX) * 0.6));
    lastX = e.clientX;
  });

  $$('[data-cursor]').forEach((el) => {
    el.addEventListener('mouseenter', () => {
      label.textContent = el.dataset.cursor;
      gsap.to(cur, { width: 84, height: 84, margin: '-42px 0 0 -42px', duration: 0.5, ease: 'expo.out' });
      gsap.to(label, { opacity: 1, duration: 0.3, delay: 0.1 });
    });
    el.addEventListener('mouseleave', () => {
      gsap.to(cur, { width: 10, height: 10, margin: '-5px 0 0 -5px', duration: 0.5, ease: 'expo.out' });
      gsap.to(label, { opacity: 0, duration: 0.15 });
    });
  });

  const list = $('.js-index');
  list.addEventListener('mouseenter', () => {
    list.classList.add('is-hovering');
    gsap.to(prev, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, ease: 'expo.out' });
  });
  list.addEventListener('mouseleave', () => {
    list.classList.remove('is-hovering');
    gsap.to(prev, { clipPath: 'inset(50% 50% 50% 50%)', duration: 0.5, ease: 'expo.inOut' });
  });
  $$('.row a', list).forEach((a) =>
    a.addEventListener('mouseenter', () => {
      if (!pimg.src.endsWith(a.dataset.img)) pimg.src = a.dataset.img;
      gsap.fromTo(pimg, { scale: 1.2 }, { scale: 1, duration: 0.8, ease: 'expo.out' });
    }),
  );

  // magnetic email
  const mag = $('.js-magnet');
  mag.addEventListener('pointermove', (e) => {
    const r = mag.getBoundingClientRect();
    gsap.to(mag, { x: (e.clientX - r.left - r.width / 2) * 0.12, y: (e.clientY - r.top - r.height / 2) * 0.3, duration: 0.6, ease: 'power3' });
  });
  mag.addEventListener('pointerleave', () => gsap.to(mag, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, .4)' }));
}

/* ---------------------------------------------------------------- resize */

let rz;
addEventListener('resize', () => {
  clearTimeout(rz);
  rz = setTimeout(() => { fitHero(); ScrollTrigger.refresh(); }, 150);
});
