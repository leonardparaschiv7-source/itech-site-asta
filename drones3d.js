/* The sphere drones of the llama section: a real 3D model (img/drone-orb-3d.glb, made with Meshy) that turns to the "wall"
   and laser-writes welcomeConfig.write on both sides of the llama (3D letters, glowing beam, sparks), then the text fades and
   the cycle starts again. Loaded only when the section comes near. Phones, upright screens, data saver, reduced motion or no WebGL keep the
   photo drones and the plain text (.wlc-say). */
(function () {
'use strict';
let stop = null;
window.itechDrones3d = function (sec) {
  if (stop) { stop(); stop = null; }
  const nc = navigator.connection || {};
  const orbs = [].slice.call(sec.querySelectorAll('.drone.orb'));
  if (orbs.length < 2 || !('IntersectionObserver' in window) || nc.saveData || matchMedia('(max-width:760px), (max-aspect-ratio:1/1)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let dead = false, raf = 0, renderer = null, canvas = null, ro = null, vis = null;
  const near = new IntersectionObserver(es => { if (es[es.length - 1].isIntersecting) { near.disconnect(); start().catch(err => console.warn('3D drones:', err)); } }, { rootMargin: '700px 0px' });
  near.observe(sec);
  stop = () => { dead = true; near.disconnect(); if (vis) vis.disconnect(); if (ro) ro.disconnect(); cancelAnimationFrame(raf); if (renderer) renderer.dispose(); if (canvas) canvas.remove(); orbs.forEach(o => o.classList.remove('is3d')); sec.classList.remove('writing'); };

  async function start() {
    const [THREE, { GLTFLoader }, { RoomEnvironment }] = await Promise.all([import('three'), import('three/addons/loaders/GLTFLoader.js'), import('three/addons/environments/RoomEnvironment.js')]);
    const [gltf, glow] = await Promise.all([new GLTFLoader().loadAsync('img/drone-orb-3d.glb?v=1'), new THREE.TextureLoader().loadAsync('img/drone-orb-glow.jpg?v=1'),
      document.fonts.load('700 100px Outfit').catch(() => { }), document.fonts.load('300 100px "Geist"').catch(() => { })]);
    if (dead || !sec.isConnected) return;
    const cfg = (window.ITECH_CONFIG.welcomeConfig || {}).write || ['iTECH', 'We build', 'your website.'];

    canvas = document.createElement('canvas'); canvas.className = 'wlc-3d'; canvas.setAttribute('aria-hidden', 'true');
    sec.querySelector('.wlc-drones').appendChild(canvas);
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(20, 1, 10, 20000);
    scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
    const light = (colour, power, x, y, z) => { const l = new THREE.DirectionalLight(colour, power); l.position.set(x, y, z); scene.add(l); };
    light(0xffffff, 1.2, -.4, .8, 1); light(0x5ebe97, 2.4, -1, -.1, -.2); light(0x2e7d5b, 2.4, 1, .3, -.3);   // pink and violet rim, like the site
    light(0x71d0a8, 1.4, 0, 0, -1);                                                                          // lights the back when it faces the wall

    /* the drone model */
    glow.flipY = false; glow.colorSpace = THREE.SRGBColorSpace;
    const model = gltf.scene;
    model.traverse(m => { if (m.isMesh) { m.material.emissive = new THREE.Color(0xffffff); m.material.emissiveMap = glow; m.material.emissiveIntensity = 1.35; m.material.envMapIntensity = .9; } });
    const box = new THREE.Box3().setFromObject(model), size = box.getSize(new THREE.Vector3());
    model.position.sub(box.getCenter(new THREE.Vector3()));
    const wide = Math.max(size.x, size.y);

    /* light effects: a soft dot texture, a laser made of a hot core and a halo, sparks */
    const dot = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 64;
      const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, '#fff'); g.addColorStop(.25, 'rgba(165,159,150,.9)'); g.addColorStop(1, 'rgba(149,142,131,0)');
      x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
    })();
    const additive = o => Object.assign({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }, o);
    const rod = (radius, colour, opacity) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(radius * .45, radius, 1, 12, 1, true), new THREE.MeshBasicMaterial(additive({ color: colour, opacity }))); m.renderOrder = 5; scene.add(m); return m; };
    const makeLaser = () => {
      const parts = [rod(1.2, 0xffffff, .95), rod(3.2, 0x5ebe97, .38), rod(9, 0x2e7d5b, .1)];
      const hit = new THREE.Sprite(new THREE.SpriteMaterial(additive({ map: dot }))), muzzle = new THREE.Sprite(new THREE.SpriteMaterial(additive({ map: dot })));
      hit.renderOrder = muzzle.renderOrder = 6; scene.add(hit, muzzle);
      return { parts, hit, muzzle, power: 0 };
    };
    const UP = new THREE.Vector3(0, 1, 0), tmp = new THREE.Vector3();
    function aim(laser, from, to, t) {
      const p = laser.power * (.85 + .15 * Math.sin(t * 90));
      tmp.subVectors(to, from);
      const len = tmp.length() || 1;
      laser.parts.forEach((m, i) => { m.visible = p > .02; m.position.addVectors(from, to).multiplyScalar(.5); m.scale.set(1, len, 1); m.quaternion.setFromUnitVectors(UP, tmp.clone().divideScalar(len)); m.material.opacity = p * [.95, .38, .1][i]; });
      laser.hit.visible = laser.muzzle.visible = p > .02;
      laser.hit.position.copy(to); laser.hit.scale.setScalar(52 * p * (.9 + .25 * Math.random()));
      laser.muzzle.position.copy(from); laser.muzzle.scale.setScalar(34 * p);
    }
    const N = 140, sparkPos = new Float32Array(N * 3).fill(1e5), sparks = Array.from({ length: N }, () => ({ v: new THREE.Vector3(), life: 0 }));
    const sparkGeo = new THREE.BufferGeometry(); sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
    const sparkCloud = new THREE.Points(sparkGeo, new THREE.PointsMaterial(additive({ map: dot, size: 9, sizeAttenuation: false })));
    sparkCloud.frustumCulled = false; sparkCloud.renderOrder = 7; scene.add(sparkCloud);
    let nextSpark = 0;
    function emit(at) {
      const s = sparks[nextSpark], i = nextSpark; nextSpark = (nextSpark + 1) % N;
      sparkPos.set([at.x, at.y, at.z], i * 3);
      s.v.set((Math.random() - .5) * 190, Math.random() * 150 - 20, Math.random() * 110); s.life = .35 + Math.random() * .5;
    }

    /* 3D letters: the same picture stacked in depth; a shader reveals it left to right with a white-hot edge */
    const textShader = () => new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { map: { value: null }, p: { value: 0 }, from: { value: 0 }, dir: { value: 0 }, op: { value: 1 }, shade: { value: 1 }, time: { value: 0 } },
      vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'uniform sampler2D map; uniform float p,from,dir,op,shade,time; varying vec2 v; void main(){ float k=mix(v.x,1.-v.y,dir); if(k>p||k<from) discard; vec4 c=texture2D(map,v); if(c.a<.01) discard;\n' +
        'float hot=(1.-smoothstep(0.,.06,p-k))*step(p,.999); float sheen=smoothstep(.07,0.,abs(v.x+v.y*.25-fract(time*.16)*1.8+.3));\n' +
        'vec3 col=shade<.99 ? c.rgb*shade*vec3(.75,.6,1.) : mix(c.rgb+sheen*.45, vec3(1.), hot); gl_FragColor=vec4(col, c.a*op); }'
    });
    const lines = cfg.map((text, i) => {
      const group = new THREE.Group(); scene.add(group);
      const mats = [];
      for (let k = 7; k >= 0; k--) {
        const mat = textShader(); mat.uniforms.shade.value = k ? .5 - k * .045 : 1; mats.push(mat);
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); mesh.position.set(k * .9, -k * .9, -k * 2.4); mesh.renderOrder = 8 - k > 7 ? 2 : 1; group.add(mesh);
      }
      return { text, i, group, mats, w: 1, h: 1, columns: [], x: 0, y: 0 };
    });
    /* the logo line is drawn like the menu wordmark: pink mark, gradient i, white TECH, fonts read from the page */
    function wordmark(fontPx) {
      const el = sec.querySelector('.wlc-say .logo'), css = n => n && getComputedStyle(n);
      const base = css(el), mark = css(el.querySelector('.logo-mark')), i = css(el.querySelector('.logo-i'));
      const font = (s, px) => `${s.fontWeight} ${px}px ${s.fontFamily}`;
      return [...el.childNodes].map(n => {
        if (n.nodeType === 3) return { text: n.textContent, font: font(base, fontPx), fill: '#fff' };
        if (n.classList.contains('logo-i')) return { text: n.textContent, font: font(i, fontPx * parseFloat(i.fontSize) / parseFloat(base.fontSize)), fill: null };
        return { text: n.textContent, font: font(base, fontPx), fill: mark.color };
      });
    }
    function paint(line, fontPx) {
      const logo = line.i === 0, serif = `300 ${fontPx}px "Geist", Helvetica, sans-serif`;
      const runs = logo ? wordmark(fontPx) : [{ text: line.text, font: serif, fill: null }];
      const dpr = 2, c = document.createElement('canvas'), x = c.getContext('2d');
      const spacing = logo ? `${-fontPx * .04}px` : '0px';
      const measure = () => runs.map(r => { x.font = r.font; x.letterSpacing = spacing; return x.measureText(r.text).width; });
      const widths = measure(), w = Math.ceil(widths.reduce((a, b) => a + b, 0) + fontPx * .5), h = Math.ceil(fontPx * 1.45);
      c.width = w * dpr; c.height = h * dpr; x.scale(dpr, dpr); x.textBaseline = 'alphabetic';
      const g = x.createLinearGradient(0, 0, logo ? w * .4 : w, h);
      g.addColorStop(0, '#F1F0EE'); g.addColorStop(.5, logo ? '#A7A198' : '#F1F0EE'); g.addColorStop(1, '#958E83');
      x.shadowColor = logo ? 'rgba(241,240,238,.6)' : 'rgba(241,240,238,.85)'; x.shadowBlur = fontPx * (logo ? .16 : .22);
      let at = fontPx * .25;
      runs.forEach((r, k) => { x.font = r.font; x.letterSpacing = spacing; x.fillStyle = r.fill || g; x.fillText(r.text, at, h * .72); at += widths[k]; });
      x.shadowBlur = 0;
      if (!logo) { x.lineWidth = Math.max(1, fontPx * .012); x.strokeStyle = 'rgba(255,255,255,.75)'; x.strokeText(line.text, fontPx * .25, h * .72); }
      const data = x.getImageData(0, 0, c.width, c.height).data;   // where the ink is, per column: the laser tip follows it
      line.columns = Array.from({ length: 120 }, (_, n) => {
        const px = Math.min(c.width - 1, Math.round((n + .5) / 120 * c.width)), ys = [];
        for (let py = 0; py < c.height; py += 3) if (data[(py * c.width + px) * 4 + 3] > 200) ys.push(.5 - py / c.height);
        return ys;
      });
      const tex = new THREE.CanvasTexture(c); tex.anisotropy = 8; tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
      line.mats.forEach(m => { if (m.uniforms.map.value) m.uniforms.map.value.dispose(); m.uniforms.map.value = tex; });
      line.w = w; line.h = h;
      line.group.children.forEach(mesh => mesh.scale.set(w, h, 1));
    }

    /* second act: each drone prints a screen (desktop left, phone right): glowing sketch first, then the colours */
    const pages = [-1, 1].map(side => {
      const group = new THREE.Group(); scene.add(group); group.visible = false;
      const [wire, full] = [1, 2].map(order => { const mat = textShader(); mat.uniforms.dir.value = 1; const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); m.renderOrder = order; group.add(m); return m; });
      return { side, phone: side > 0, group, wire, full, w: 1, h: 1, x: 0, y: 0 };
    });
    function paintPage(page, w, h) {
      const pad = 16, dpr = 2;
      [page.wire, page.full].forEach((mesh, solid) => {
        const c = document.createElement('canvas'), x = c.getContext('2d');
        c.width = (w + pad * 2) * dpr; c.height = (h + pad * 2) * dpr; x.scale(dpr, dpr); x.translate(pad, pad);
        const grad = x.createLinearGradient(0, 0, w, h); grad.addColorStop(0, '#F1F0EE'); grad.addColorStop(1, '#958E83');
        const fills = { frame: 'rgba(16,24,21,.94)', card: 'rgba(255,255,255,.07)', soft: 'rgba(255,255,255,.32)', white: '#fff', accent: grad };
        const box = (bx, by, bw, bh, kind, r) => {
          x.beginPath(); x.roundRect(bx * w, by * h, bw * w, bh * h, r === undefined ? Math.min(bw * w, bh * h) * .22 : r * w);
          if (solid) { x.fillStyle = fills[kind]; x.fill(); }
          if (!solid || kind === 'frame') { x.strokeStyle = grad; x.lineWidth = kind === 'frame' ? 2 : 1.2; x.shadowColor = '#F1F0EE'; x.shadowBlur = 8; x.stroke(); x.shadowBlur = 0; }
        };
        const mark = (bx, by, size) => {
          if (!solid) return box(bx, by - .02, page.phone ? .3 : .13, .04, 'card');
          x.font = `700 ${size}px Geist, sans-serif`; x.textBaseline = 'middle';
          x.fillStyle = '#F1F0EE'; x.fillText('_i', bx * w, by * h);
          x.fillStyle = '#fff'; x.fillText('TECH', bx * w + x.measureText('_i').width, by * h);
        };
        if (page.phone) {
          box(0, 0, 1, 1, 'frame', .14); box(.33, .02, .34, .028, 'card');
          mark(.1, .1, w * .11);
          box(.1, .16, .8, .05, 'white'); box(.1, .225, .56, .05, 'accent');
          box(.1, .31, .8, .25, 'accent', .06);
          box(.1, .6, .8, .018, 'soft'); box(.1, .64, .62, .018, 'soft');
          box(.1, .69, .8, .07, 'accent', .08);
          box(.1, .8, .38, .15, 'card', .05); box(.52, .8, .38, .15, 'card', .05);
        } else {
          box(0, 0, 1, 1, 'frame', .035);
          [.035, .065, .095].forEach(cx => box(cx, .045, .018, .028, 'accent'));
          box(.27, .035, .46, .05, 'card');
          mark(.05, .165, w * .045);
          [.64, .75, .86].forEach(nx => box(nx, .155, .08, .022, 'soft'));
          box(.05, .25, .5, .085, 'white'); box(.05, .36, .38, .085, 'accent');
          box(.05, .49, .44, .022, 'soft'); box(.05, .535, .34, .022, 'soft');
          box(.05, .6, .2, .08, 'accent');
          box(.6, .24, .35, .44, 'accent', .03);
          [.05, .36, .67].forEach(cx => { box(cx, .73, .28, .21, 'card', .02); box(cx + .025, .77, .06, .06, 'accent'); box(cx + .025, .87, .2, .022, 'soft'); });
        }
        const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.NoColorSpace; tex.anisotropy = 8; tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
        if (mesh.material.uniforms.map.value) mesh.material.uniforms.map.value.dispose();
        mesh.material.uniforms.map.value = tex; mesh.scale.set(w + pad * 2, h + pad * 2, 1);
      });
      page.w = w; page.h = h;
    }

    /* a third drone prints a decorated Christmas tree under the logo (owner, 2026-12-03): star first, then the branches, top to bottom */
    const tree = (() => {
      const group = new THREE.Group(); scene.add(group); const mats = [];
      for (let k = 3; k >= 0; k--) {
        const mat = textShader(); mat.uniforms.dir.value = 1; mat.uniforms.shade.value = k ? .55 - k * .08 : 1; mats.push(mat);
        const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); mesh.position.set(k * .9, -k * .9, -k * 2.4); mesh.renderOrder = k ? 1 : 2; group.add(mesh);
      }
      return { group, mats, w: 1, h: 1, x: 0, y: 0, rows: [], ok: false };
    })();
    function paintTree(w, h) {
      const dpr = 2, c = document.createElement('canvas'), x = c.getContext('2d');
      c.width = Math.ceil(w * dpr); c.height = Math.ceil(h * dpr); x.scale(dpr, dpr);
      const cx = w / 2, glow = (col, blur) => { x.shadowColor = col; x.shadowBlur = blur; };
      // presents and trunk
      glow('rgba(0,0,0,0)', 0);
      x.fillStyle = '#6B4428'; x.fillRect(cx - w * .055, h * .84, w * .11, h * .09);
      [[-.3, '#C8323F', .17, .1], [.17, '#2F2B25', .15, .085], [-.12, '#F1F0EE', .1, .06]].forEach(([dx, col, bw, bh]) => {
        const bx = cx + dx * w, by = h * .97 - bh * h; x.fillStyle = col; x.fillRect(bx, by, bw * w, bh * h);
        x.fillStyle = col === '#F1F0EE' ? '#C8323F' : '#F1F0EE'; x.fillRect(bx + bw * w * .44, by, bw * w * .12, bh * h); x.fillRect(bx, by + bh * h * .4, bw * w, bh * h * .16);
      });
      // four tiers, the lowest first so the upper ones overlap it
      const tiers = [[.56, .88, .48], [.4, .73, .4], [.25, .56, .31], [.11, .38, .21]];
      tiers.forEach(([y0, y1, hw]) => {
        const g = x.createLinearGradient(0, y0 * h, 0, y1 * h); g.addColorStop(0, '#F1F0EE'); g.addColorStop(.55, '#958E83'); g.addColorStop(1, '#2F2B25');
        x.beginPath(); x.moveTo(cx, y0 * h); x.lineTo(cx + hw * w, y1 * h); x.quadraticCurveTo(cx, (y1 + .05) * h, cx - hw * w, y1 * h); x.closePath();
        glow('rgba(241,240,238,.7)', 14); x.fillStyle = g; x.fill();
        glow('rgba(0,0,0,0)', 0); x.lineWidth = 1.2; x.strokeStyle = 'rgba(242,241,239,.55)'; x.stroke();
        // gold garland across the tier
        glow('rgba(241,240,238,.9)', 8); x.lineWidth = Math.max(1.4, w * .012); x.strokeStyle = '#F1F0EE';
        x.beginPath(); x.moveTo(cx - hw * w * .78, (y0 + (y1 - y0) * .62) * h); x.quadraticCurveTo(cx, (y1 - .02) * h, cx + hw * w * .78, (y0 + (y1 - y0) * .62) * h); x.stroke();
      });
      // baubles (red, gold, mint) with a small shine, and warm lights
      const balls = [[-.12, .33], [.1, .3], [-.2, .5], [.05, .47], [.22, .52], [-.3, .67], [-.08, .65], [.14, .68], [.33, .7], [-.38, .84], [-.16, .82], [.08, .84], [.3, .85]];
      balls.forEach(([dx, dy], n) => {
        const r = w * (.032 + (n % 3) * .006), bx = cx + dx * w, by = dy * h, col = ['#D93A48', '#F1F0EE', '#F9F9F8'][n % 3];
        glow(col, 10); x.fillStyle = col; x.beginPath(); x.arc(bx, by, r, 0, Math.PI * 2); x.fill();
        glow('rgba(0,0,0,0)', 0); x.fillStyle = 'rgba(255,255,255,.75)'; x.beginPath(); x.arc(bx - r * .35, by - r * .35, r * .3, 0, Math.PI * 2); x.fill();
      });
      for (let n = 0; n < 26; n++) {
        const yy = .16 + (n * .029) % .7, hw = .07 + (yy - .11) * .55, dx = ((n * 37) % 100 / 100 - .5) * 2 * hw * .85;
        glow('#FFF1C9', 9); x.fillStyle = '#FFF6DE'; x.beginPath(); x.arc(cx + dx * w, yy * h, w * .011, 0, Math.PI * 2); x.fill();
      }
      // the star on top
      glow('rgba(241,240,238,1)', 22); x.fillStyle = '#F1F0EE'; x.beginPath();
      for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = (k % 2 ? .034 : .085) * w; x.lineTo(cx + Math.cos(a) * r, h * .085 + Math.sin(a) * r); }
      x.closePath(); x.fill(); glow('rgba(0,0,0,0)', 0);
      const data = x.getImageData(0, 0, c.width, c.height).data;   // where the paint is, per row: the laser follows it
      tree.rows = Array.from({ length: 120 }, (_, n) => {
        const py = Math.min(c.height - 1, Math.round((n + .5) / 120 * c.height)), xs = [];
        for (let px = 0; px < c.width; px += 3) if (data[(py * c.width + px) * 4 + 3] > 200) xs.push(px / c.width - .5);
        return xs;
      });
      const tex = new THREE.CanvasTexture(c); tex.anisotropy = 8; tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
      tree.mats.forEach(m => { if (m.uniforms.map.value) m.uniforms.map.value.dispose(); m.uniforms.map.value = tex; });
      tree.w = w; tree.h = h; tree.group.children.forEach(mesh => mesh.scale.set(w, h, 1));
    }

    const drones = orbs.slice(0, 2).map((el, i) => {
      const holder = new THREE.Group(); holder.add(model.clone()); scene.add(holder);
      el.classList.add('is3d');
      return { holder, i, pos: new THREE.Vector3(), quat: new THREE.Quaternion(), laser: makeLaser(), tip: new THREE.Vector3(), size: i ? 74 : 92, placed: false };
    });
    orbs.slice(2).forEach(el => el.classList.add('is3d'));
    const treeOn = ((window.ITECH_CONFIG || {}).welcomeConfig || {}).tree !== false;
    if (treeOn) { const holder = new THREE.Group(); holder.add(model.clone()); scene.add(holder);
      drones.push({ holder, i: 2, pos: new THREE.Vector3(), quat: new THREE.Quaternion(), laser: makeLaser(), tip: new THREE.Vector3(), size: 66, placed: false }); }   // the tree drone
    sec.classList.add('writing');

    let W = 0, H = 0;
    const centred = sec.classList.contains('wlc-nofilm');   // no llama: the tree takes its place
    const resize = () => {
      W = sec.clientWidth; H = sec.clientHeight; if (!W || !H) return;
      renderer.setSize(W, H, false);
      const D = H / 2 / Math.tan(camera.fov * Math.PI / 360);   // one unit = one CSS pixel on the wall (z = 0)
      camera.aspect = W / H; camera.position.set(0, 0, D); camera.far = D * 3; camera.updateProjectionMatrix();
      const side = Math.max(170, W / 2 - H * .24 - 40);            // free width beside the llama
      const big = Math.min(150, side * .3, H * .18), small = Math.min(82, side * .135, H * .1);
      lines.forEach(l => paint(l, l.i ? small : big));
      const centre = Math.min(W * .3, H * .24 + 20 + side / 2);
      lines[0].x = -centre; lines[0].y = H * .06;
      lines.slice(1).forEach((l, n) => { l.x = centre; l.y = H * .1 - n * l.h * .72; });
      lines.forEach(l => l.group.position.set(l.x, l.y, 0));
      const deskW = Math.min(side * .98, H * .72, 460), phoneH = Math.min(H * .6, side * 1.5, 440);
      pages.forEach(pg => { if (pg.phone) paintPage(pg, phoneH * .5, phoneH); else paintPage(pg, deskW, deskW * .68); pg.x = pg.side * centre; pg.y = H * .03; });
      // the tree: in the middle when the llama film is off (welcomeConfig.film: false), otherwise under the logo
      const foot = -H / 2 + H * .05;
      const th = centred ? Math.min(H * .86, 620, (W / 2 - 40) * .9) : Math.min(lines[0].y - lines[0].h * .5 - 18 - foot, side * 1.15, 460);
      tree.ok = treeOn && th >= 130;
      if (tree.ok) { paintTree(th * .78, th); tree.x = centred ? 0 : lines[0].x; tree.y = foot + th / 2; }
    };
    ro = new ResizeObserver(resize); ro.observe(sec); resize();

    /* timeline (seconds): drone 0 writes the logo, drone 1 the two lines; fade; both build a page; fade; repeat */
    const JOBS = [{ d: 0, l: 0, from: 1.0, to: 4.2 }, { d: 1, l: 1, from: 4.6, to: 6.9 }, { d: 1, l: 2, from: 7.3, to: 10.2 }], HOLD = 13.5, BUILD = 15.2, BUILT = 20.4, PAGEHOLD = 23.6, LOOP = 25;   // same length as the llama film, whose clock they follow
    const TREE = { from: 4.6, to: 11.2 };   // the tree drone works while drone 1 writes the lines on the right
    const film = sec.querySelector('video');
    const wall = new THREE.Matrix4(), want = new THREE.Vector3(), target = new THREE.Quaternion(), look = new THREE.Vector3(), lens = new THREE.Vector3();
    let clock = 0, last = 0;
    const frame = now => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; clock += dt;
      const t = (film && !film.paused ? film.currentTime : clock) % LOOP, fade = t > HOLD ? Math.max(0, 1 - (t - HOLD) / 1.4) : 1;
      lines.forEach((line, n) => {
        const job = JOBS[n], p = Math.max(0, Math.min(1, (t - job.from) / (job.to - job.from)));
        line.mats.forEach(m => { m.uniforms.p.value = p; m.uniforms.op.value = fade; m.uniforms.time.value = clock; });
        line.group.position.set(line.x, line.y + Math.sin(clock * 1.1 + n) * 3 + (1 - fade) * 26, 0);
        line.group.rotation.y = Math.sin(clock * .5) * .09 + (line.i ? -.07 : .07);
      });
      const tp = Math.max(0, Math.min(1, (t - TREE.from) / (TREE.to - TREE.from)));
      tree.group.visible = tree.ok;
      const act2 = t >= BUILD - .8, made = Math.max(0, Math.min(1, (t - BUILD) / (BUILT - BUILD))), gone = t > PAGEHOLD ? Math.max(0, 1 - (t - PAGEHOLD) / 1.4) : 1;
      const treeOp = centred ? gone : fade;   // in the middle the tree stays through the second act and leaves with the pages
      tree.mats.forEach(m => { m.uniforms.p.value = tp; m.uniforms.op.value = treeOp; m.uniforms.time.value = clock; });
      tree.group.position.set(tree.x, tree.y + Math.sin(clock * 1.1 + 4) * 3 + (1 - treeOp) * 26, 0);
      tree.group.rotation.y = Math.sin(clock * .5 + 1) * (centred ? .12 : .08) + (centred ? 0 : .07);
      const sketch = Math.min(1, made / .55), colour = Math.max(0, (made - .5) / .5);
      pages.forEach(pg => {
        pg.group.visible = made > 0 && gone > 0;
        pg.group.position.set(pg.x, pg.y + Math.sin(clock * 1.1 + pg.side) * 4 + (1 - gone) * 30, 0);
        pg.group.rotation.y = -pg.side * .16 + Math.sin(clock * .6) * .05;
        const w = pg.wire.material.uniforms, f = pg.full.material.uniforms;
        w.p.value = sketch; w.from.value = colour; f.p.value = colour; w.op.value = f.op.value = gone; w.time.value = f.time.value = clock;
      });
      drones.forEach(d => {
        const side = d.i ? 1 : -1;
        const job = JOBS.find(j => j.d === d.i && t >= j.from - .6 && t <= j.to);
        let writing = false;
        if (d.i === 2) {
          const bob = Math.sin(clock * 1.2 + 5);
          if (tree.ok && !act2 && t >= TREE.from - .6 && t <= TREE.to) {
            const row = tree.rows[Math.min(119, Math.floor(tp * 120))] || [];
            const xx = row.length ? row[Math.floor(clock * 47 + tp * 997) % row.length] : 0;
            d.tip.set(tree.x + xx * tree.w, tree.group.position.y + (.5 - tp) * tree.h, 1);
            want.set(Math.max(-W / 2 + 60, tree.x - tree.w * .5 - 64), d.tip.y - 36, 140);   // beside the tree, level with the row being printed
            writing = t >= TREE.from && row.length > 0;
            look.copy(d.tip);
          } else {   // idle: low beside the tree; in the second act down in the corner, out of the page's way
            if (act2 || !tree.ok) want.set(-W / 2 + 90 + bob * 16, -H * .36, 120);
            else want.set(Math.max(-W / 2 + 60, tree.x - tree.w * .5 - 56) + bob * 18, tree.y - tree.h * .22 + bob * 12, 120);
            look.set(want.x + 140 + Math.sin(clock * .4) * 120, want.y + 20, 600);
          }
        } else if (act2) {
          const pg = pages[d.i], k = colour > 0 ? colour : sketch, building = made > 0 && made < 1;
          d.tip.set(pg.x + (building ? Math.sin(clock * 11 + d.i * 2) * pg.w * .47 : 0), pg.group.position.y + pg.h * (.5 - k), 2);
          want.set(pg.x + side * pg.w * .3 + Math.sin(clock * 1.5 + d.i) * 28, pg.y - pg.h / 2 - 58, 150);
          writing = building;
          if (made < 1) look.copy(d.tip); else look.set(want.x - side * 140, want.y + 20, 600);
        } else if (job) {
          const line = lines[job.l], p = Math.max(0, Math.min(1, (t - job.from) / (job.to - job.from)));
          const col = line.columns[Math.min(119, Math.floor(p * 120))] || [];
          const y = col.length ? col[Math.floor(clock * 47 + p * 997) % col.length] : 0;
          d.tip.set(line.x + (p - .5) * line.w, line.group.position.y + y * line.h, 1);
          // hover below and beside the point being written, a bit in front of the wall
          want.set(d.tip.x + side * 70 - side * p * 30, line.y - line.h * .5 - 72, 130);
          writing = t >= job.from && col.length > 0;
          look.copy(d.tip);
        } else {
          // idle: patrol beside its text and glance at the visitor / the llama
          const home = lines[d.i], low = d.i ? lines[lines.length - 1] : lines[0];   // wait under the lowest line, never over the words
          if (d.i === 0 && tree.ok && !centred) want.set(Math.max(-W / 2 + 70, home.x - home.w * .5 - 60) + Math.sin(clock * .7) * 20, home.y - home.h * .15 + Math.sin(clock * 1.3) * 14, 120);   // the tree is under the logo: wait beside it instead
          else want.set(home.x + side * home.w * .42 + Math.sin(clock * .7 + d.i * 2) * 34, low.y - low.h * .5 - 66 + Math.sin(clock * 1.3 + d.i) * 14, 120);
          look.set(want.x - side * 140 + Math.sin(clock * .4) * 120, want.y + 20, 600);
        }
        if (!d.placed) { d.pos.copy(want); d.placed = true; }
        d.pos.lerp(want, 1 - Math.exp(-dt * (job && !act2 ? 5 : 2.6)));
        d.holder.position.copy(d.pos);
        d.holder.scale.setScalar(d.size / wide);
        wall.lookAt(look, d.pos, UP);                    // +Z of the model (its eye) points at "look"
        target.setFromRotationMatrix(wall);
        d.quat.slerp(target, 1 - Math.exp(-dt * 4.5));
        d.holder.quaternion.copy(d.quat);
        d.laser.power += ((writing ? 1 : 0) - d.laser.power) * (1 - Math.exp(-dt * 18));
        lens.set(0, 0, 1).applyQuaternion(d.quat).multiplyScalar(d.size * .46).add(d.pos);
        aim(d.laser, lens, d.tip, clock + d.i);
        if (writing) for (let k = 0; k < 3; k++) emit(d.tip);
      });
      sparks.forEach((s, i) => {
        if (s.life <= 0) return;
        s.life -= dt; s.v.y -= 320 * dt;
        if (s.life <= 0) { sparkPos[i * 3] = 1e5; return; }
        sparkPos[i * 3] += s.v.x * dt; sparkPos[i * 3 + 1] += s.v.y * dt; sparkPos[i * 3 + 2] += s.v.z * dt;
      });
      sparkGeo.attributes.position.needsUpdate = true;
      renderer.render(scene, camera);
    };
    vis = new IntersectionObserver(es => { const on = es[es.length - 1].isIntersecting; cancelAnimationFrame(raf); last = 0; if (on) raf = requestAnimationFrame(frame); });
    vis.observe(sec);
  }
};
})();
