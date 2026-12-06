import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { featured, print, three, all, embedUrl } from './data.js';

gsap.registerPlugin(ScrollTrigger, SplitText);

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;
const pad = (n) => String(n).padStart(2, '0');
const BN = '০১২৩৪৫৬৭৮৯';
const toBn = (n) => String(n).replace(/\d/g, (d) => BN[d]);
const esc = (s) => s.replace(/"/g, '&quot;');

/* ---------------------------------------------------------------- render */

// Full image at its own aspect ratio; width/height attrs reserve space before load.
function media(p, { eager = false } = {}) {
  const v = p.video;
  return `
    <div class="media tile__media">
      <img class="media__img" src="${p.img}" width="${p.w}" height="${p.h}" alt="${esc(p.title)} — ${esc(p.sub)}"
        ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" />
      ${v ? `<span class="media__badge"><i></i>Video</span><span class="media__play" aria-hidden="true"></span>` : ''}
    </div>`;
}

const videoAttrs = (p) =>
  p.video ? `data-video="${p.video.type}:${p.video.id}" data-cursor="Play" aria-label="Play video: ${esc(p.title)}"` : 'data-cursor="View"';

function tile(p, i, cls = 'tile') {
  return `
    <a class="${cls} tile" href="${p.url}" target="_blank" rel="noopener" data-title="${esc(p.title)}" ${videoAttrs(p)}>
      ${media(p)}
      <div class="tile__cap"><b><span class="tile__n">${pad(i + 1)}</span>${p.title}</b><span>${p.video ? 'Video · ' : ''}${p.sub}</span></div>
    </a>`;
}

// Hand-placed editorial grid, sized to each piece's orientation: [grid-column, margin-top]
const layout = [
  ['1 / 6', '0'],      // AI poster (portrait)
  ['7 / 12', '18vh'],  // can (square)
  ['2 / 6', '0'],      // burger (portrait)
  ['8 / 13', '-4vh'],  // bangla (square)
  ['1 / 5', '6vh'],    // black friday (portrait)
  ['6 / 11', '20vh'],  // coffee (square)
  ['3 / 12', '0'],     // can ads (landscape)
  ['1 / 6', '0'],      // fast food (portrait)
  ['7 / 12', '22vh'],  // independence (square)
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
    <a href="${p.url}" target="_blank" rel="noopener" data-img="${p.img}" data-title="${esc(p.title)}" ${p.video ? `data-video="${p.video.type}:${p.video.id}"` : ''}>
      <span class="row__n">${pad(i + 1)}</span>
      <span class="row__t">${p.title}</span>
      <span class="row__s">${p.video ? '<span class="row__v">▶ Video</span>' : ''}${p.sub}</span>
      <span class="row__a">→</span>
    </a>
  </li>`).join('');
const vidCount = all.filter((p) => p.video).length;
$('.js-index-total').textContent = `${all.length} projects · ${vidCount} films`;

const fl = $('.js-feature');
fl.href = featured.url;
fl.dataset.title = featured.title;
fl.dataset.video = `${featured.video.type}:${featured.video.id}`;
fl.dataset.cursor = 'Play';
fl.setAttribute('aria-label', `Play video: ${featured.title}`);
fl.innerHTML = media(featured, { eager: true }).replace('</div>', '<span class="feature__watch">Watch the TVC</span></div>');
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
// Desktop: the name takes ~58% of the width (left), leaving the right side for Fahim.
const deskMQ = matchMedia('(min-width: 1024px) and (min-aspect-ratio: 1/1)');
function fitHero() {
  const avail = word.parentElement.clientWidth * (deskMQ.matches ? 0.58 : 1);
  word.style.fontSize = '100px';
  const w = word.getBoundingClientRect().width;
  word.style.fontSize = `${((100 * avail) / w) * 0.995}px`;
  placeHero();
}

/* ---------------------------------------------------------------- hero photo placement */

// Face box in each source image's own pixels (hair top → chin) and its horizontal centre.
// `at` = where that centre should land across the screen.
const FACE = {
  wide: { iw: 2000, ih: 1116, y0: 50, y1: 610, cx: 1535, at: 0.72 },
  tall: { iw: 1116, ih: 2000, y0: 720, y1: 1330, cx: 580, at: 0.5 },
};
const tallMQ = matchMedia('(max-aspect-ratio: 4/5)');

// Size and place the photo from the real layout so the type never covers the face.
// Landscape: beside the name when there's room (desktop), otherwise above it.
// Portrait: between the name and the intro.
const FACE_HALF_W = { wide: 200, tall: 230 }; // half face width incl. hair/ears, in image px

function solveHero(f, W, H, top, bottom, tall) {
  const cover = Math.max(W / f.iw, H / f.ih);
  const fit = Math.max(0, bottom - top) / (f.y1 - f.y0);
  const s = Math.max(Math.min(cover, fit), (W * 0.45) / f.iw);
  const w = f.iw * s;
  const h = f.ih * s;

  // vertical: centre the face in the clear band
  let y = (top + bottom) / 2 - ((f.y0 + f.y1) / 2) * s;
  y = tall
    ? Math.min(Math.max(y, Math.min(0, H - h)), Math.max(0, H - h))
    : Math.min(0, y); // wide: may crop the top (hair under the nav), never leaves a gap above

  // horizontal: fill the width when it can, otherwise hug the right edge (left side fades out)
  let x;
  if (w >= W) x = Math.min(0, Math.max(W - w, W * f.at - f.cx * s));
  else x = tall ? (W - w) / 2 : W - w;
  return { s, w, h, x, y };
}

function placeHero() {
  const hero = $('.hero');
  const img = $('.hero__bg img');
  if (!hero || !img) return;
  const tall = tallMQ.matches;
  const f = tall ? FACE.tall : FACE.wide;
  const W = hero.clientWidth;
  const H = hero.clientHeight;
  const name = $('.hero__name');
  const foot = $('.hero__foot');
  const pad = Math.max(12, H * 0.02);
  let r;

  if (tall) {
    r = solveHero(f, W, H, name.offsetTop + name.offsetHeight + pad, foot.offsetTop - pad, true);
  } else {
    // try the face beside the name (down to the intro row) …
    const hr = hero.getBoundingClientRect();
    const typeRight = Math.max(word.getBoundingClientRect().right, $('.js-hero-role').getBoundingClientRect().right) - hr.left;
    r = solveHero(f, W, H, 0, foot.offsetTop - pad, false);
    const faceLeft = r.x + (f.cx - FACE_HALF_W.wide) * r.s;
    // … and if it would touch the type, keep it above the name instead
    if (faceLeft < typeRight + pad) r = solveHero(f, W, H, 0, name.offsetTop - pad, false);
  }

  Object.assign(img.style, { width: `${r.w}px`, height: `${r.h}px`, left: `${r.x}px`, top: `${r.y}px`, right: 'auto' });
}
fitHero();
tallMQ.addEventListener('change', fitHero);
deskMQ.addEventListener('change', fitHero);

/* ---------------------------------------------------------------- smooth scroll */

let lenis;
if (!reduce) {
  lenis = new Lenis({ lerp: 0.09 });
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

/* ---------------------------------------------------------------- video player */

const player = $('.player');
const frame = $('.js-player-frame');
let lastFocus = null;

function openVideo(trigger) {
  const [type, id] = trigger.dataset.video.split(':');
  lastFocus = trigger;
  $('.js-player-title').textContent = trigger.dataset.title;
  $('.js-player-link').href = trigger.href;
  frame.src = embedUrl({ type, id });
  player.hidden = false;
  lenis?.stop();
  document.documentElement.style.overflow = 'hidden';
  gsap.fromTo('.player__bg', { opacity: 0 }, { opacity: 1, duration: 0.4 });
  gsap.fromTo('.player__box', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'expo.out' });
  $('.player__close').focus();
}

function closeVideo() {
  if (player.hidden) return;
  gsap.to('.player__box', { y: 24, opacity: 0, duration: 0.3, ease: 'power2.in' });
  gsap.to('.player__bg', {
    opacity: 0, duration: 0.35, delay: 0.05,
    onComplete: () => {
      player.hidden = true;
      frame.src = 'about:blank';
      document.documentElement.style.overflow = '';
      lenis?.start();
      lastFocus?.focus({ preventScroll: true });
    },
  });
}

document.addEventListener('click', (e) => {
  const v = e.target.closest('[data-video]');
  if (v) { e.preventDefault(); openVideo(v); return; }
  if (e.target.closest('.js-player-close')) closeVideo();
});
addEventListener('keydown', (e) => { if (e.key === 'Escape') closeVideo(); });

/* ---------------------------------------------------------------- theme flip */

// Sections marked data-theme="acid" flip the page to the lime palette.
const themeFlip = () => {
  let zones = [];
  zones = $$('[data-theme="acid"]').map((el) =>
    ScrollTrigger.create({ trigger: el, start: 'top 55%', end: 'bottom 45%', onToggle: sync }),
  );
  function sync() {
    document.body.classList.toggle('is-acid', zones.some((z) => z.isActive));
  }
};

// Images are sized by attributes, but refresh once everything has loaded to be exact.
let refreshQueued;
const queueRefresh = () => { clearTimeout(refreshQueued); refreshQueued = setTimeout(() => ScrollTrigger.refresh(), 200); };
$$('img').forEach((img) => { if (!img.complete) img.addEventListener('load', queueRefresh, { once: true }); });
addEventListener('load', queueRefresh);

/* ---------------------------------------------------------------- start */

if (reduce) {
  document.body.classList.remove('is-loading');
  $('.loader').remove();
  themeFlip();
} else {
  document.fonts.ready.then(start);
}

function start() {
  fitHero();

  /* 3D: horizontal pinned track on desktop — created first so later triggers include its spacer */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 761px)', () => {
    const track = $('.js-three');
    const idx = $('.js-three-idx');
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: '.three__pin', start: 'top top', end: () => `+=${dist()}`,
        pin: true, scrub: 1, invalidateOnRefresh: true,
        onUpdate: (st) => (idx.textContent = pad(Math.min(three.length, 1 + Math.floor(st.progress * three.length)))),
      },
    });
  });
  themeFlip();

  const chars = SplitText.create(word, { type: 'chars', charsClass: 'char' }).chars;
  const intro = SplitText.create('.js-lines', { type: 'lines', mask: 'lines', autoSplit: true }).lines;

  gsap.set(chars, { yPercent: 115, rotate: 4 });
  gsap.set('.js-hero-role', { autoAlpha: 0, y: 24 });
  gsap.set(intro, { yPercent: 110 });
  gsap.set(['.hero__meta', '.hero__list li', '.hero__scroll', '.nav'], { autoAlpha: 0, y: 12 });
  gsap.set('.loader', { clipPath: 'inset(0% 0% 0% 0%)' });
  gsap.set('.js-hero-pic', { autoAlpha: 0, y: 40 });

  /* loader → hero intro */
  const count = $('.js-count');
  const c = { v: 0 };
  gsap.timeline({ defaults: { ease: 'expo.inOut' } })
    .to(c, { v: 100, duration: 1.9, ease: 'power3.inOut', onUpdate: () => (count.textContent = toBn(pad(Math.round(c.v)))) })
    .to('.loader__bar i', { scaleX: 1, duration: 1.9, ease: 'power3.inOut' }, 0)
    .to('.loader', { clipPath: 'inset(0% 0% 100% 0%)', duration: 1.1 }, '+=0.15')
    .add(() => {
      document.body.classList.remove('is-loading');
      $('.loader').remove();
      lenis.start();
    })
    .to('.js-hero-pic', { autoAlpha: 1, y: 0, duration: 2, ease: 'power2.out' }, '-=0.9')
    .to(chars, { yPercent: 0, rotate: 0, duration: 1.3, stagger: 0.06, ease: 'expo.out' }, '-=1.5')
    .to('.js-hero-role', { autoAlpha: 1, y: 0, duration: 1, ease: 'expo.out' }, '-=0.8')
    .to(intro, { yPercent: 0, duration: 1, stagger: 0.08, ease: 'expo.out' }, '-=0.9')
    .to(['.nav', '.hero__meta', '.hero__list li', '.hero__scroll'], { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.05, ease: 'power3.out' }, '-=0.9');

  /* hero scroll-out. Uses `y`/`x` — separate from the intro's yPercent/rotate —
     so the scrubbed tween never captures half-finished intro values. */
  const drift = [-0.9, 0.35, -1.4, 0.6, -0.5];
  const heroST = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 };
  gsap.fromTo(chars, { y: 0 }, { y: (i) => drift[i % drift.length] * word.offsetHeight * 0.4, ease: 'none', scrollTrigger: heroST });
  // photo sinks slower than the page (on the <img>, so it never fights the intro on <picture>)
  gsap.fromTo('.hero__bg img', { yPercent: 0 }, { yPercent: 22, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  /* featured: whole frame scales up to full width — the image is never cropped */
  gsap.fromTo('.js-feature', { scale: 0.62 }, {
    scale: 1, ease: 'none',
    scrollTrigger: { trigger: '.feature', start: 'top 90%', end: 'top 15%', scrub: 0.8 },
  });

  /* statement: words light up as you read (re-split on resize) */
  SplitText.create('.js-reveal-words', {
    type: 'words', wordsClass: 'word', autoSplit: true,
    onSplit: (self) => gsap.fromTo(self.words, { opacity: 0.14 }, {
      opacity: 1, stagger: 0.1, ease: 'none',
      scrollTrigger: { trigger: '.statement', start: 'top 70%', end: 'bottom 75%', scrub: true },
    }),
  });

  /* section heads (re-split on resize so masks match new line breaks) */
  $$('.js-split-head').forEach((h) => {
    SplitText.create(h, {
      type: 'lines', mask: 'lines', autoSplit: true,
      onSplit: (self) => gsap.from(self.lines, {
        yPercent: 105, duration: 1.2, stagger: 0.1, ease: 'expo.out',
        scrollTrigger: { trigger: h, start: 'top 85%', once: true },
      }),
    });
  });

  /* print tiles: wipe in (ends fully uncropped), gentle drift of the whole tile */
  $$('.print .tile').forEach((t, i) => {
    gsap.from($('.tile__media', t), {
      clipPath: 'inset(100% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut', clearProps: 'clipPath',
      scrollTrigger: { trigger: t, start: 'top 88%', once: true },
    });
    gsap.fromTo(t, { y: 0 }, {
      y: i % 2 ? -60 : -20, ease: 'none',
      scrollTrigger: { trigger: t, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });

  /* about: portrait wipes up (ends fully uncropped), copy follows */
  gsap.from('.js-portrait img', {
    clipPath: 'inset(100% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut', clearProps: 'clipPath',
    scrollTrigger: { trigger: '.about', start: 'top 75%', once: true },
  });
  SplitText.create('.js-lines-about', {
    type: 'lines', mask: 'lines', autoSplit: true,
    onSplit: (self) => gsap.from(self.lines, {
      yPercent: 110, duration: 1, stagger: 0.07, ease: 'expo.out',
      scrollTrigger: { trigger: '.about__lead', start: 'top 85%', once: true },
    }),
  });
  gsap.from('.about__facts > div', {
    y: 20, autoAlpha: 0, duration: 0.8, stagger: 0.06, ease: 'power3.out',
    scrollTrigger: { trigger: '.about__facts', start: 'top 88%', once: true },
  });

  /* index rows */
  gsap.from('.row', {
    yPercent: 60, autoAlpha: 0, duration: 0.9, stagger: 0.04, ease: 'power3.out',
    scrollTrigger: { trigger: '.index__list', start: 'top 80%', once: true },
  });

  /* capabilities */
  gsap.from($$('.cap').map((c) => [...c.children]).flat(), {
    y: 30, autoAlpha: 0, duration: 1, stagger: 0.03, ease: 'power3.out',
    scrollTrigger: { trigger: '.caps__cols', start: 'top 80%', once: true },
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
    scrollTrigger: { trigger: '.contact__mail', start: 'top 90%', once: true },
  });

  if (fine) pointerFX();
  ScrollTrigger.refresh();
}

/* ---------------------------------------------------------------- pointer */

function pointerFX() {
  const cur = $('.cursor');
  const label = $('.cursor__label');
  const cx = gsap.quickTo(cur, 'x', { duration: 0.25, ease: 'power3' });
  const cy = gsap.quickTo(cur, 'y', { duration: 0.25, ease: 'power3' });

  const prev = $('.preview');
  const pimg = $('img', prev);
  gsap.set(prev, { xPercent: -50, yPercent: -50 });
  const px = gsap.quickTo(prev, 'x', { duration: 0.7, ease: 'power3' });
  const py = gsap.quickTo(prev, 'y', { duration: 0.7, ease: 'power3' });
  const pr = gsap.quickTo(prev, 'rotate', { duration: 0.7, ease: 'power3' });
  let lastX = 0;

  addEventListener('pointermove', (e) => {
    gsap.set(cur, { opacity: 1 });
    cx(e.clientX); cy(e.clientY);
    px(e.clientX); py(e.clientY);
    pr(gsap.utils.clamp(-10, 10, (e.clientX - lastX) * 0.5));
    lastX = e.clientX;
  });

  // Cursor grows via scale (transform only) rather than animating layout.
  $$('[data-cursor]').forEach((el) => {
    el.addEventListener('mouseenter', () => {
      label.textContent = el.dataset.cursor;
      gsap.to(cur, { scale: 1, duration: 0.5, ease: 'expo.out', overwrite: 'auto' });
      gsap.to(label, { opacity: 1, duration: 0.3, delay: 0.1 });
    });
    el.addEventListener('mouseleave', () => {
      gsap.to(cur, { scale: 0.12, duration: 0.5, ease: 'expo.out', overwrite: 'auto' });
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
      if (pimg.getAttribute('src') !== a.dataset.img) pimg.src = a.dataset.img;
      gsap.fromTo(pimg, { opacity: 0.4 }, { opacity: 1, duration: 0.5 });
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
let lastW = innerWidth;
addEventListener('resize', () => {
  if (!fine && innerWidth === lastW) return; // touch: ignore URL-bar height changes
  lastW = innerWidth;
  clearTimeout(rz);
  rz = setTimeout(() => { fitHero(); ScrollTrigger.refresh(); }, 150);
});
