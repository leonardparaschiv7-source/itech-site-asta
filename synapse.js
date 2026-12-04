/* iTECH — "synapse" sections: the story that follows the hero (at-a-glance numbers) and a film footer.
   All copy, numbers and video URLs live in config.js → synapseConfig. Every film loads only when its section is near the screen
   and plays only while it is visible. Fonts and colours come from the site. */
(function () {
'use strict';
const EXT = window.ITECH_EXT = window.ITECH_EXT || {};
const T = s => (window.ITECH_T ? window.ITECH_T(s) : s);
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let H = null, cleanup = null;

/* phones get a light portrait/landscape encode (about 0.3-0.5 MB instead of 6-7 MB) and a poster, so the section is never an empty black box */
const phone = () => matchMedia('(max-width:760px)').matches;
const vid = (key, S) => {
  const m = phone() && S.videosMobile && S.videosMobile[key], src = m || S.videos[key], poster = phone() ? (S.postersMobile || {})[key] : (S.posters || {})[key];
  return `<video class="syx-vid" muted loop playsinline webkit-playsinline preload="none" data-src="${H.esc(src)}"${poster ? ` poster="${H.esc(poster)}"` : ''} aria-hidden="true"></video>`;
};

/* contact icons: only the confirmed channels of config.finalContact; a channel without an address is skipped */
const GMAIL = to => `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}`;
const ICO = {
  whatsapp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.4a8.6 8.6 0 0 0-7.4 13l-1.2 4.2 4.3-1.1A8.6 8.6 0 1 0 12 3.4z"/><path transform="translate(6.9 6.9) scale(.43)" d="M6.6 3.8h2.6l1.4 4-1.9 1.3a11 11 0 0 0 6.2 6.2l1.3-1.9 4 1.4v2.6c0 1.2-1 2.2-2.2 2.1C10.9 19 5 13.1 4.5 6c-.1-1.2.9-2.2 2.1-2.2z" fill="currentColor" stroke="none"/></svg>',
  instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.9" cy="7.1" r=".6" fill="currentColor"/></svg>',
  email: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4 7l8 6 8-6"/></svg>',
  facebook: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 8.5h2V5.2h-2.4c-2.3 0-3.6 1.4-3.6 3.7v2H8.5v3.2h2V20h3.3v-5.9h2.4l.4-3.2h-2.8V9.4c0-.6.3-.9.7-.9z"/></svg>',
  phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true"><path d="M6.6 3.8h2.6l1.4 4-1.9 1.3a11 11 0 0 0 6.2 6.2l1.3-1.9 4 1.4v2.6c0 1.2-1 2.2-2.2 2.1C10.9 19 5 13.1 4.5 6c-.1-1.2.9-2.2 2.1-2.2z"/></svg>',
  tiktok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" aria-hidden="true"><path d="M13.6 4h2.6c.2 1.9 1.6 3.4 3.5 3.6v2.6c-1.3 0-2.5-.4-3.5-1.1v5.7a5.1 5.1 0 1 1-5.1-5.1h.4v2.7h-.4a2.4 2.4 0 1 0 2.5 2.4z"/></svg>'
};
function contactLinks(K) {
  const out = [];
  // order (owner, 2026-12-03): Facebook, Instagram, TikTok, phone, WhatsApp, Gmail; a network without a valid address is left out, nothing is invented
  if (/^https:\/\/(www\.|m\.)?facebook\.com\/[^#]+/.test(K.facebook || '')) out.push(['facebook', 'Facebook', K.facebook]);
  if (/^https:\/\/(www\.)?instagram\.com\/[^/?#]+/.test(K.instagram || '')) out.push(['instagram', 'Instagram', K.instagram]);
  if (/^https:\/\/(www\.)?tiktok\.com\/@[^/?#]+/.test(K.tiktok || '')) out.push(['tiktok', 'TikTok', K.tiktok]);
  if (/^\+?\d{6,}$/.test(String(K.phone || '').replace(/\s/g, ''))) out.push(['phone', T('Phone'), 'tel:' + String(K.phone).replace(/\s/g, '')]);
  if (K.whatsappNumber) out.push(['whatsapp', 'WhatsApp', `https://wa.me/${String(K.whatsappNumber).replace(/\D/g, '')}?text=${encodeURIComponent(K.whatsappMessage || '')}`]);
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(K.email || '')) out.push(['email', 'Gmail', GMAIL(K.email)]);
  return out;
}
/* the still picture with living light on it: twinkling stars exactly on the picture's own stars, and a glow on the two headphone cups.
   Positions are % of the picture; on phones the picture is a centred crop (0.62 x its height), so x is remapped. */
const STARS = [[79.47,24.48],[83.1,25.59],[18.97,21.61],[33.83,17.45],[30.96,19.79],[27.51,18.75],[36.88,23.83],[27.29,25.59],[22.57,39.32],[24.13,13.74],[21.95,25.2],[71.4,23.31],[24.09,32.49],[32.34,27.8],[24.49,19.86],[79.43,37.89],[44.59,19.21],[19.55,38.87],[26.27,36.59],[46.8,15.1],[86.01,34.44],[83.43,18.29],[42.26,16.15],[64.68,27.8],[16.53,40.1],[75.87,35.94],[58.32,16.02],[43.68,10.16],[78.85,16.93],[67.19,15.62],[37.68,11.59],[76.24,29.95],[74.93,21.61],[66.64,22.2],[70.02,17.38],[19.22,12.63],[72.78,15.62],[48.73,9.18],[9.16,34.18],[83.14,33.14],[51.82,17.58],[89.5,31.64],[17.7,30.99],[14.43,33.98],[63.74,22.72],[73.0,36.2]];
const CUPS = [[49.13, 28.1], [50.94, 28.1]];
const RATIO = { wide: 2752 / 1536, tall: .62 };
function still(B, e) {
  const tall = phone() && B.imageMobile, x = v => tall ? (v / 100 * RATIO.wide - (RATIO.wide - RATIO.tall) / 2) / RATIO.tall * 100 : v;
  const at = (p, extra) => `left:${x(p[0]).toFixed(2)}%;top:${p[1]}%;${extra || ''}`;
  return `<div class="syx-vid syx-still" data-ratio="${tall ? RATIO.tall : RATIO.wide}" aria-hidden="true"><img src="${e(tall ? B.imageMobile : B.image)}" alt="" loading="lazy" decoding="async">`
    + STARS.filter(p => x(p[0]) > 1 && x(p[0]) < 99).map((p, i) => `<i class="syx-star${i % 4 === 1 ? ' pink' : ''}${i % 7 === 0 ? ' big' : ''}" style="${at(p, `--t:${(2.2 + (i * 37 % 29) / 10).toFixed(1)}s;--w:-${(i * 53 % 47) / 10}s`)}"></i>`).join('')
    + CUPS.map(p => `<b class="syx-cup" style="${at(p)}"></b>`).join('') + '</div>';
}
/* the row of round contact icons (brand block and footer) */
function ctList(links, e) {
  return `<ul class="syx-ct" role="list">${links.map((l, i) => { const web = /^https?:/.test(l[2]); return `<li class="syx-r" style="--d:${.18 + i * .08}s"><a class="syx-ico syx-ico-${l[0]}" href="${e(l[2])}"${web ? ' target="_blank" rel="noopener noreferrer"' : ''} aria-label="${e(l[1])}${web ? ' ' + e(T('(opens in a new tab)')) : ''}">${ICO[l[0]]}</a></li>`; }).join('')}</ul>`;
}
/* synapseConfig.brandBlock: the big logo + contact icons that replace the numbers over the first film (the numbers stay in config) */
function renderBrand(C, h) {
  const S = C.synapseConfig, e = h.esc, b = C.brandConfig, links = contactLinks(C.finalContact || {});
  return `<div data-ext="synapse" class="syx">
  <section class="syx-sec syx-brand${S.brandBlock.logo === false ? ' syx-only-ct' : ''}" aria-label="${e(b.name)}">
    ${S.brandBlock.black ? '' : S.brandBlock.image ? still(S.brandBlock, e) : vid('metrics', S)}
    <div class="syx-inner">
      ${S.brandBlock.logo === false ? '' : `<p class="syx-logo syx-r" role="img" aria-label="${e(b.name)}">${b.logoPrefix ? '<span class="syx-us" aria-hidden="true"></span>' : ''}${h.logoName ? h.logoName(b.name) : e(b.name)}</p>`}
      ${ctList(links, e)}
    </div>
  </section>
</div>`;
}

function render(C, h) {
  H = h; const S = C.synapseConfig, e = h.esc;
  if (S.brandBlock && S.brandBlock.enabled) return renderBrand(C, h);
  return `<div data-ext="synapse" class="syx">
  <section class="syx-sec syx-metrics" aria-label="${e(T(S.metrics.subtitle))}">
    ${vid('metrics', S)}
    <div class="syx-inner">
      <p class="syx-k syx-r">${e(T(S.metrics.subtitle))}</p>
      <div class="syx-grid3">${S.metrics.items.map((m, i) => `<div class="syx-r syx-m" style="--d:${i * .15}s"><b>${e(m[0])}</b><span>${e(T(m[1]))}</span></div>`).join('')}</div>
    </div>
  </section>
</div>`;
}

function renderFoot(C, h) {
  H = h; const S = C.synapseConfig, e = h.esc;
  return `<section data-ext="synapseFoot" class="syx-foot" aria-label="${e(C.brandConfig.name)}">
  ${S.foot.contacts === 'welcome' ? '' : S.foot.contacts ? `<div class="syx-fct">${ctList(contactLinks(C.finalContact || {}), e)}</div>` : `<div class="syx-fvid">${vid('foot', S)}</div>`}
  <div class="syx-fcol">
    <div>
      <p class="syx-fbrand">${h.logoName ? h.logoName(C.brandConfig.name) : e(C.brandConfig.name)}</p>
      ${S.foot.text ? `<p class="syx-ftext">${e(T(S.foot.text))}</p>` : ''}
    </div>
    <p class="syx-fcopy">${e(T(S.foot.copy))}</p>
  </div>
</section>`;
}

/* films: one controller for all of them. Loading starts about two screens ahead on phones (one on desktop); playing only while
   at least 15% of the film is on screen, the tab is visible and no window/menu is open over the page. The poster stays until the film
   really plays. Reduced motion, data saver and 2G keep the poster. A blocked autoplay (iOS Low Power Mode) waits for one tap. */
function wireVideos(root, offs) {
  const nc = navigator.connection || {};
  const vids = [].slice.call(root.querySelectorAll('video[data-src]'));
  if (!vids.length || !('IntersectionObserver' in window) || reducedMotion() || nc.saveData || /(^|-)2g$/.test(nc.effectiveType || '')) return;
  const seen = new Set(), html = document.documentElement;
  const canPlay = v => seen.has(v) && !document.hidden && !html.classList.contains('lock');
  let waiting = false;
  const wake = () => { waiting = false; vids.forEach(v => { if (canPlay(v)) v.play().catch(() => { }); }); };
  const sync = v => {
    if (!canPlay(v)) { v.pause(); return; }
    const p = v.play();
    if (p && p.catch) p.catch(() => { if (!waiting) { waiting = true; addEventListener('touchend', wake, { once: true, passive: true }); addEventListener('click', wake, { once: true }); } });
  };
  const load = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting && !en.target.getAttribute('src')) { en.target.preload = 'auto'; en.target.src = en.target.dataset.src; load.unobserve(en.target); } }),
    { rootMargin: phone() ? '1600px 0px' : '800px 0px' });
  const show = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) seen.add(en.target); else seen.delete(en.target); sync(en.target); }), { threshold: .15 });
  vids.forEach(v => { load.observe(v); show.observe(v); });
  const all = () => vids.forEach(sync);
  const mo = new MutationObserver(all); mo.observe(html, { attributes: true, attributeFilter: ['class'] });   // modal / menu open → pause, closed → resume
  document.addEventListener('visibilitychange', all);
  offs.push(() => { load.disconnect(); show.disconnect(); mo.disconnect(); document.removeEventListener('visibilitychange', all); removeEventListener('touchend', wake); removeEventListener('click', wake); vids.forEach(v => v.pause()); });
}

function mount(el, C) {
  if (cleanup) { cleanup(); cleanup = null; }
  const offs = [];
  const roots = [].slice.call(document.querySelectorAll('[data-ext="synapse"],[data-ext="synapseFoot"]'));
  roots.forEach(r => wireVideos(r, offs));

  /* the film drifts slower than the page: scroll-linked parallax (transform only, one write per frame, only while the section is on screen) */
  const brand = document.querySelector('.syx-brand'), pv = brand && brand.querySelector('.syx-vid');
  if (pv && !reducedMotion() && 'IntersectionObserver' in window) {
    let on = false, queued = false;
    const upd = () => { queued = false; const r = brand.getBoundingClientRect(), vh = innerHeight, prog = (vh - r.top) / (vh + r.height); pv.style.transform = 'translate3d(0,' + ((prog - .5) * 90).toFixed(1) + 'px,0) scale(1.14)'; };
    const onScroll = () => { if (on && !queued) { queued = true; requestAnimationFrame(upd); } };
    const pio = new IntersectionObserver(es => { on = es[es.length - 1].isIntersecting; if (on) onScroll(); }, { rootMargin: '10% 0px' });
    pio.observe(brand); addEventListener('scroll', onScroll, { passive: true });
    offs.push(() => { pio.disconnect(); removeEventListener('scroll', onScroll); });
  }

  /* the hologram stand turns a little towards the mouse, which gives the film depth (transform only) */
  const stage = document.querySelector('.syx-fvid'), sv = stage && stage.querySelector('.syx-vid');
  if (sv && !reducedMotion() && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const move = ev => { const r = stage.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width - .5, y = (ev.clientY - r.top) / r.height - .5; sv.style.transform = 'rotateX(' + (-y * 14).toFixed(2) + 'deg) rotateY(' + (x * 26).toFixed(2) + 'deg)'; };
    const leave = () => { sv.style.transform = ''; };
    stage.addEventListener('pointermove', move, { passive: true }); stage.addEventListener('pointerleave', leave);
    offs.push(() => { stage.removeEventListener('pointermove', move); stage.removeEventListener('pointerleave', leave); });
  }

  /* size the picture like object-fit:cover (top 20%) so the overlays stay on their stars; pause them off screen */
  const pic = brand && brand.querySelector('.syx-still');
  if (pic) {
    const fit = () => { const W = brand.clientWidth, H = brand.clientHeight, r = +pic.dataset.ratio, w = Math.max(W, H * r), h = w / r; Object.assign(pic.style, { width: w + 'px', height: h + 'px', left: (W - w) / 2 + 'px', top: (H - h) * .2 + 'px' }); };
    if ('ResizeObserver' in window) { const ro = new ResizeObserver(fit); ro.observe(brand); offs.push(() => ro.disconnect()); } else fit();
    if ('IntersectionObserver' in window) { const vo = new IntersectionObserver(es => brand.classList.toggle('syx-off', !es[es.length - 1].isIntersecting)); vo.observe(brand); offs.push(() => vo.disconnect()); }
  }

  /* reveal on scroll */
  const rv = [].slice.call(document.querySelectorAll('.syx-r'));
  if ('IntersectionObserver' in window && !reducedMotion()) {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: .25 });
    rv.forEach(x => io.observe(x)); offs.push(() => io.disconnect());
  } else rv.forEach(x => x.classList.add('in'));

  cleanup = () => offs.forEach(f => f());
}

EXT.synapse = { render, mount };
EXT.synapseContacts = (C, e) => ctList(contactLinks(C.finalContact || {}), e);   // the coloured contact circles, for other sections (welcome picture)
EXT.synapseFoot = { render: renderFoot, mount: (el, C) => { if (!document.querySelector('[data-ext="synapse"]')) mount(el, C); } };   // the brand section is off: the footer wires its own films and reveals
})();
