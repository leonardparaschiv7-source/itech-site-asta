/* Film intro with a "code" progress line (modele.html, cos.html). Once per visit per page (key); a click or key press skips it;
   it leaves when the film ends, after 6 s at the latest. Not shown with reduced motion. done() runs when the page is free. */
window.filmIntro = ({ key, name, steps, ready, done = () => { } }) => {
  try { if (sessionStorage.getItem(key)) return setTimeout(done); sessionStorage.setItem(key, '1'); } catch (e) { }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setTimeout(done);
  const n = matchMedia('(max-width:700px)').matches ? name + '-m' : name;
  document.head.insertAdjacentHTML('beforeend', `<style>
.f-intro{position:fixed;inset:0;z-index:400;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;cursor:pointer;transition:opacity .35s,visibility .35s}
.f-intro.done{opacity:0;visibility:hidden}
.f-intro video{width:min(880px,92%,112vh);aspect-ratio:16/9;object-fit:contain;-webkit-mask-image:radial-gradient(closest-side,#000 78%,transparent 108%);mask-image:radial-gradient(closest-side,#000 78%,transparent 108%)}
.f-intro .f-bar{width:min(320px,70vw);height:2px;background:rgba(255,255,255,.1);overflow:hidden}
.f-intro .f-bar i{display:block;height:100%;background:linear-gradient(100deg,#FF6FB1,#C58BFF);transform:scaleX(0);transform-origin:left;transition:transform .2s linear}
.f-intro p{margin:0;font:12px 'Geist Mono',monospace;letter-spacing:.06em;color:#A5A9B2;white-space:pre}
@media (max-width:700px){.f-intro video{width:100%;aspect-ratio:13/9;-webkit-mask-image:linear-gradient(transparent,#000 16%,#000 84%,transparent);mask-image:linear-gradient(transparent,#000 16%,#000 84%,transparent)}}
</style>`);
  const el = document.createElement('div'); el.className = 'f-intro'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<video muted autoplay playsinline preload="auto" poster="img/${n}.webp" src="media/${n}.mp4"></video><div class="f-bar"><i></i></div><p></p>`;
  document.body.appendChild(el);
  document.documentElement.style.overflow = 'hidden';
  const v = el.querySelector('video'), bar = el.querySelector('i'), code = el.querySelector('p'), t0 = performance.now();
  let over = false;
  const close = () => {
    if (over) return; over = true; clearInterval(timer); removeEventListener('keydown', close);
    bar.style.transform = 'scaleX(1)'; code.textContent = `> ${ready}  100%`;
    el.classList.add('done'); document.documentElement.style.overflow = '';
    setTimeout(() => { el.remove(); done(); }, 400);
  };
  const timer = setInterval(() => {
    const t = performance.now() - t0, pct = Math.min(99, Math.round((v.duration ? v.currentTime / v.duration : t / 4000) * 100));
    bar.style.transform = `scaleX(${pct / 100})`; code.textContent = `> ${steps[Math.min(steps.length - 1, pct / 100 * steps.length | 0)]}  ${pct}%`;
    if (t > 6000) close();
  }, 80);
  v.addEventListener('ended', close); v.addEventListener('error', close);
  v.play().catch(() => { });
  el.addEventListener('click', close); addEventListener('keydown', close);
};
