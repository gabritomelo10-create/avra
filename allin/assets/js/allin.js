/* =========================================================
   ALL IN EDUCAÇÃO — interações da apresentação de marca
   ========================================================= */
(function () {
  'use strict';
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(hover: none), (pointer: coarse)').matches;
  const safe = (n, fn) => { try { return fn(); } catch (e) { console.error('[ALL IN] ' + n, e); return null; } };
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- rolagem suave ---------- */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ duration: 1.2 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  }
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const el = $(a.getAttribute('href')); if (!el) return;
    e.preventDefault(); lenis ? lenis.scrollTo(el, { duration: 1.6 }) : el.scrollIntoView({ behavior: 'smooth' });
  }));

  /* ---------- barra, progresso, capítulo ---------- */
  let lastY = 0;
  addEventListener('scroll', () => {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    $('#progress').style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    $('#bar').classList.toggle('is-solid', y > innerHeight * 0.5);
    $('#bar').classList.toggle('is-hidden', y > lastY && y > 500);
    lastY = y;
  }, { passive: true });
  $$('[data-chapter]').forEach((sec) => ScrollTrigger.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%', onToggle: (s) => { if (s.isActive) $('#chapter').textContent = sec.dataset.chapter; } }));

  /* ---------- títulos em linhas ---------- */
  $$('.split-lines').forEach((el) => { el.innerHTML = el.innerHTML.split(/<br\s*\/?>/i).map((p) => `<span class="line"><span>${p.trim()}</span></span>`).join(''); });
  function reveals() {
    $$('.split-lines').forEach((el) => gsap.from($$('.line > span', el), { yPercent: 110, duration: 1.2, ease: 'power4.out', stagger: 0.1, scrollTrigger: { trigger: el, start: 'top 86%' } }));
    $$('.reveal').forEach((el) => gsap.from(el, { y: 28, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));
    gsap.from('.swatch', { yPercent: 25, opacity: 0, stagger: 0.06, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '#swatches', start: 'top 82%' } });
    gsap.from('.app', { y: 50, opacity: 0, stagger: 0.08, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.apps__grid', start: 'top 85%' } });
    gsap.fromTo('#seal', { rotate: -40, scale: 0.85 }, { rotate: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: '.final', start: 'top bottom', end: 'center center', scrub: true } });
  }

  /* ---------- abertura: brasão 3D ---------- */
  function hero() {
    const hero = $('#topo'), canvas = $('#heroGL');
    const m = { x: 0.5, y: 0.45 }, c = { x: 0.5, y: 0.45 }; let moved = false;
    hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); m.x = (e.clientX - r.left) / r.width; m.y = (e.clientY - r.top) / r.height; moved = true; });
    hero.addEventListener('pointerleave', () => { moved = false; });
    const t0 = performance.now();
    gsap.ticker.add(() => {
      const t = (performance.now() - t0) / 1000;
      const tx = moved ? m.x : 0.55 + Math.sin(t * 0.16) * 0.25, ty = moved ? m.y : 0.4 + Math.cos(t * 0.12) * 0.15;
      c.x += (tx - c.x) * 0.04; c.y += (ty - c.y) * 0.04;
      hero.style.setProperty('--lx', (c.x * 100).toFixed(1) + '%'); hero.style.setProperty('--ly', (c.y * 100).toFixed(1) + '%');
    });
    gsap.to('.hero__content', { y: -60, opacity: 0, ease: 'none', scrollTrigger: { trigger: hero, start: '25% top', end: '75% top', scrub: true } });

    const T = window.THREE;
    if (!T) { document.documentElement.classList.add('no-webgl'); return () => {}; }
    let renderer;
    try { renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }); }
    catch (e) { document.documentElement.classList.add('no-webgl'); return () => {}; }
    if (T.ColorManagement) T.ColorManagement.legacyMode = false;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(30, 1, 0.1, 100);

    // estúdio para reflexos do metal
    const env = new T.Scene();
    const box = (col, k, p, s) => { const b = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(k) })); b.position.set(...p); b.scale.set(...s); env.add(b); };
    env.background = new T.Color(0x0a1c2a);
    box(0xfff0d8, 8, [0, 8, 2], [10, 0.1, 5]); box(0x56c2de, 3, [-8, 1, 2], [0.1, 6, 8]); box(0xffd9a0, 5, [8, 2, 0], [0.1, 5, 7]); box(0x2883c6, 2, [0, 0, -8], [12, 5, 0.1]);
    const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(env, 0.04).texture; pm.dispose();

    // brasão extrudado a partir do vetor oficial
    const B = window.AIE_BRASAO, [vx, vy, vw, vh] = B.viewBox, S = 4.2 / vh;
    const sp = new T.ShapePath();
    const tok = B.d.match(/[MLCZ]|-?\d*\.?\d+/gi); let i = 0, cmd = null;
    const X = (v) => (v - vx - vw / 2) * S, Y = (v) => -(v - vy - vh / 2) * S, n = () => parseFloat(tok[i++]);
    while (i < tok.length) {
      const k = tok[i];
      if (/[MLCZ]/i.test(k)) { cmd = k.toUpperCase(); i++; continue; }
      if (cmd === 'M') { sp.moveTo(X(n()), Y(n())); cmd = 'L'; }
      else if (cmd === 'L') sp.lineTo(X(n()), Y(n()));
      else if (cmd === 'C') sp.bezierCurveTo(X(n()), Y(n()), X(n()), Y(n()), X(n()), Y(n()));
      else i++;
    }
    // regra par/ímpar: profundidade de aninhamento decide se o contorno é forma ou furo
    const paths = sp.subPaths.map((sub) => { const pts = sub.getPoints(6); let ar = 0; for (let q = 0, w = pts.length - 1; q < pts.length; w = q++) ar += pts[w].x * pts[q].y - pts[q].x * pts[w].y; return { sub, pts, area: Math.abs(ar / 2) }; }).filter((o) => o.area > 1e-6);
    const inside = (pt, poly) => { let c = false; for (let q = 0, w = poly.length - 1; q < poly.length; w = q++) { const a2 = poly[q], b2 = poly[w]; if ((a2.y > pt.y) !== (b2.y > pt.y) && pt.x < (b2.x - a2.x) * (pt.y - a2.y) / (b2.y - a2.y) + a2.x) c = !c; } return c; };
    paths.forEach((o) => { o.parents = paths.filter((p2) => p2 !== o && p2.area > o.area && inside(o.pts[0], p2.pts)); o.depth = o.parents.length; });
    const shapes = [];
    paths.filter((o) => o.depth % 2 === 0).forEach((o) => { const sh = new T.Shape(o.pts); o.shape = sh; shapes.push(sh); });
    paths.filter((o) => o.depth % 2 === 1).forEach((o) => { const par = o.parents.reduce((m2, p2) => (p2.depth === o.depth - 1 ? p2 : m2), null); if (par && par.shape) par.shape.holes.push(new T.Path(o.pts)); });
    const geo = new T.ExtrudeGeometry(shapes, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.016, bevelSegments: 3, curveSegments: 6 });
    geo.translate(0, 0, -0.11);
    const gold = new T.MeshPhysicalMaterial({ color: 0xd8b56a, metalness: 1, roughness: 0.24, clearcoat: 0.5, clearcoatRoughness: 0.25, envMapIntensity: 1.25 });
    const side = new T.MeshPhysicalMaterial({ color: 0xb07a3e, metalness: 1, roughness: 0.32, envMapIntensity: 1.1 });
    const mesh = new T.Mesh(geo, [gold, side]);
    const group = new T.Group(); group.add(mesh); scene.add(group);
    scene.add(new T.AmbientLight(0x1b3550, 0.6));
    const key = new T.DirectionalLight(0xfff1dc, 1.6); key.position.set(-3, 5, 6); scene.add(key);
    const pt = new T.PointLight(0xdabf6d, 18, 20, 2); pt.position.set(2, 1, 4); scene.add(pt);
    const rim = new T.PointLight(0x56c2de, 14, 20, 2); rim.position.set(-3, -1, -3); scene.add(rim);

    // poeira dourada fora de foco
    const N = 160, pos = new Float32Array(N * 3);
    for (let k = 0; k < N; k++) { pos[k * 3] = (Math.random() - 0.5) * 16; pos[k * 3 + 1] = (Math.random() - 0.5) * 9; pos[k * 3 + 2] = (Math.random() - 0.5) * 8 - 2; }
    const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pos, 3));
    const dust = new T.Points(pg, new T.PointsMaterial({ color: 0xdabf6d, size: 0.05, transparent: true, opacity: 0.55, depthWrite: false, blending: T.AdditiveBlending }));
    scene.add(dust);

    const spin = { y: 0, v: 0, drag: false, x: 0 };
    canvas.addEventListener('pointerdown', (e) => { spin.drag = true; spin.x = e.clientX; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', (e) => { if (!spin.drag) return; spin.v = (e.clientX - spin.x) * 0.008; spin.y += spin.v; spin.x = e.clientX; });
    const up = () => { spin.drag = false; }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);

    const st = { reveal: 0, scroll: 0 };
    function resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.position.z = camera.aspect < 0.8 ? 21 : 11; camera.updateProjectionMatrix();
      group.position.x = camera.aspect < 0.8 ? 0 : 1.9;
    }
    addEventListener('resize', resize); resize();
    ScrollTrigger.create({ trigger: hero, start: 'top top', end: 'bottom top', scrub: true, onUpdate: (s) => { st.scroll = s.progress; } });
    let visible = true; new IntersectionObserver((en) => { visible = en[0].isIntersecting; }).observe(canvas);
    const clock = new T.Clock();
    (function frame() {
      requestAnimationFrame(frame); if (!visible) return;
      const t = clock.getElapsedTime();
      if (!spin.drag) { spin.v *= 0.95; spin.y += spin.v; spin.y *= 0.99; }
      const narrow = camera.aspect < 0.8;
      group.rotation.y = (c.x - 0.5) * 0.7 + spin.y + Math.sin(t * 0.3) * 0.08 + st.scroll * 1.2 - (1 - st.reveal) * 1.6;
      group.rotation.x = (c.y - 0.5) * 0.4 + Math.sin(t * 0.4) * 0.03;
      group.position.y = (narrow ? 2.1 : 0.35) + Math.sin(t * 0.6) * 0.06 + st.scroll * 1.5;
      const s = 0.6 + st.reveal * 0.4; group.scale.setScalar(s);
      pt.position.set((c.x - 0.5) * 8, -(c.y - 0.5) * 5, 4);
      dust.rotation.y = t * 0.01; dust.position.y = Math.sin(t * 0.2) * 0.2;
      renderer.render(scene, camera);
    })();
    return () => gsap.to(st, { reveal: 1, duration: 2.2, ease: 'power3.out' });
  }

  /* ---------- símbolo: partes em destaque com a rolagem ---------- */
  function symbol() {
    $('#symBase').setAttribute('d', AIE_BRASAO.d);
    $$('.sym-hi path').forEach((p) => p.setAttribute('d', AIE_BRASAO.d));
    const steps = $$('.sstep');
    const set = (k) => {
      steps.forEach((s, i) => s.classList.toggle('is-on', i === k));
      const part = steps[k].dataset.part;
      $$('.sym-hi path').forEach((p) => p.classList.toggle('is-on', p.dataset.hi === part));
    };
    set(0);
    ScrollTrigger.create({ trigger: '#simbolo', start: 'top top', end: 'bottom bottom', onUpdate: (s) => set(Math.min(steps.length - 1, Math.floor(s.progress * steps.length * 0.999))) });
    gsap.fromTo('#symArt svg', { rotateY: -18, scale: 0.92 }, { rotateY: 10, scale: 1, ease: 'none', transformPerspective: 1200, scrollTrigger: { trigger: '#simbolo', start: 'top top', end: 'bottom bottom', scrub: true } });
  }

  /* ---------- versões ---------- */
  function versions() {
    const V = {
      horizontal: ['logo-horizontal-dourado.png', 'A versão principal. Use sempre que houver espaço horizontal: site, apresentações, assinaturas e materiais institucionais.'],
      vertical: ['logo-vertical-dourado.png', 'Para formatos altos ou quadrados: capas, posts, totens e peças centralizadas.'],
      alternativa: ['logo-alt-horizontal-dourado.png', 'Brasão preenchido, mais pesado. Funciona bem em tamanhos menores e em fundos com textura.'],
      circular: ['logo-circular-dourado.png', 'O selo. Certificados, apostilas, vestuário e carimbos: onde a marca precisa soar institucional.'],
      icone: ['icone-dourado.png', 'O ícone sozinho, para avatar, favicon, aplicativo e marca d’água. Não usar no lugar da assinatura completa.']
    };
    const img = $('#vImg'), stage = $('#vStage');
    $$('#verTabs .chip').forEach((b) => b.addEventListener('click', () => {
      $$('#verTabs .chip').forEach((x) => x.classList.toggle('is-on', x === b));
      img.classList.add('is-swap');
      setTimeout(() => { img.src = 'assets/logo/' + V[b.dataset.v][0]; img.alt = b.textContent + ' ALL IN EDUCAÇÃO'; img.classList.remove('is-swap'); }, 250);
      $('#vText').textContent = V[b.dataset.v][1];
    }));
    $$('.sw').forEach((b) => b.addEventListener('click', () => { $$('.sw').forEach((x) => x.classList.toggle('is-on', x === b)); stage.style.setProperty('--bg', b.dataset.bg); }));
    stage.addEventListener('pointermove', (e) => { const r = stage.getBoundingClientRect(); stage.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%'); stage.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%'); });
  }

  /* ---------- cores ---------- */
  function colors() {
    const toast = $('#toast'); let id;
    $$('.swatch').forEach((s) => s.addEventListener('click', () => {
      const done = (ok) => { toast.textContent = ok ? s.dataset.hex + ' copiado' : s.dataset.hex; toast.classList.add('is-on'); clearTimeout(id); id = setTimeout(() => toast.classList.remove('is-on'), 1600); };
      if (navigator.clipboard) navigator.clipboard.writeText(s.dataset.hex).then(() => done(true), () => done(false)); else done(false);
    }));
  }

  /* ---------- tipografia ---------- */
  function type() {
    const names = { 300: 'Light', 400: 'Regular', 500: 'Regular', 600: 'Semibold', 700: 'Bold', 800: 'Extrabold' };
    const r = $('#weight'), out = $('#weightOut'), aa = $('#typeAa');
    const upd = () => { aa.style.fontWeight = r.value; $('#typeLive').style.fontWeight = r.value; out.textContent = names[r.value] + ' ' + r.value; };
    r.addEventListener('input', upd); upd();
  }

  /* ---------- grafismo: a faixa acelera sob o cursor ---------- */
  function bands() {
    $$('.band').forEach((b) => {
      const tr = $('.band__track', b);
      b.addEventListener('pointerenter', () => tr.getAnimations().forEach((a) => { a.playbackRate = 4; }));
      b.addEventListener('pointerleave', () => tr.getAnimations().forEach((a) => { a.playbackRate = 1; }));
    });
  }

  /* ---------- aplicações: inclinação e ampliar ---------- */
  function apps() {
    const lb = $('#lightbox'), li = $('img', lb);
    const close = () => { lb.classList.remove('is-open'); lb.setAttribute('aria-hidden', 'true'); if (lenis) lenis.start(); };
    $$('.app').forEach((el) => {
      el.addEventListener('click', () => { li.src = el.dataset.full; lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false'); if (lenis) lenis.stop(); });
      if (touch) return;
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        gsap.to(el, { rotateY: (x - 0.5) * 8, rotateX: (0.5 - y) * 8, duration: 0.6, ease: 'power3.out' });
        el.style.setProperty('--mx', x * 100 + '%'); el.style.setProperty('--my', y * 100 + '%');
      });
      el.addEventListener('pointerleave', () => gsap.to(el, { rotateY: 0, rotateX: 0, duration: 1, ease: 'elastic.out(1,.6)' }));
    });
    lb.addEventListener('click', close); addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  }

  /* ---------- início ---------- */
  function start() {
    const intro = safe('hero', hero);
    ['reveals', 'symbol', 'versions', 'colors', 'type', 'bands', 'apps'].forEach((n) => safe(n, { reveals, symbol, versions, colors, type, bands, apps }[n]));
    ScrollTrigger.refresh();
    gsap.to('#loaderBar', { scaleX: 1, duration: reduce ? 0.1 : 1.2, ease: 'power2.inOut', onComplete: () => {
      $('#loader').classList.add('is-done'); document.body.classList.remove('is-loading');
      if (intro) safe('intro', intro);
      gsap.from('.hero__content > *', { y: 24, opacity: 0, duration: 1.2, stagger: 0.12, ease: 'power3.out' });
    } });
  }
  const fonts = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.race([fonts, new Promise((r) => setTimeout(r, 2500))]).then(start, start);
})();
