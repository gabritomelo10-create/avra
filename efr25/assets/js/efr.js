/* =========================================================
   25º Encontro da Fé Reformada — interações
   ========================================================= */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const touch = matchMedia('(hover: none)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const safe = (fn) => { try { fn(); } catch (e) { console.warn(e); } };
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  /* rolagem suave */
  let lenis = null;
  function smooth() {
    if (!window.Lenis || reduce || !hasGsap) return;
    lenis = new Lenis({ lerp: 0.1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const el = $(a.getAttribute('href')); if (!el) return;
      e.preventDefault(); lenis.scrollTo(el, { offset: 0 });
    }));
  }

  /* barra, progresso */
  function bar() {
    const b = $('#bar'), p = $('#progress'); let last = 0;
    const on = () => {
      const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
      b.classList.toggle('is-solid', y > 40);
      b.classList.toggle('is-hidden', y > 400 && y > last);
      last = y; p.style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';
    };
    addEventListener('scroll', on, { passive: true }); on();
  }

  /* entradas */
  function reveals() {
    const io = new IntersectionObserver((en) => en.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
    $$('.reveal, .tl').forEach((el) => io.observe(el));
    const ioC = new IntersectionObserver((en) => en.forEach((e) => {
      if (!e.isIntersecting) return; ioC.unobserve(e.target);
      const el = e.target, to = +el.dataset.count, t0 = performance.now(), d = 1400;
      const step = (t) => { const k = Math.min(1, (t - t0) / d); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }), { threshold: 0.6 });
    $$('[data-count]').forEach((el) => ioC.observe(el));
  }

  /* símbolo no cabeçalho */
  function mark() {
    const S = window.EFR_SIMBOLO; if (!S) return;
    $('#efrSymPath').setAttribute('d', S.gray + ' ' + S.dark + ' ' + S.red);
    $('#efrSymPath').setAttribute('fill-rule', 'evenodd');
  }

  /* abertura: luz, poeira, manuscrito */
  function hero() {
    const hero = $('.hero'), light = $('#heroLight'), kv = $('#heroKV');
    $('#heroScript').textContent = ('Revelação de Jesus Cristo, que Deus lhe deu para mostrar aos seus servos as coisas que em breve devem acontecer e que ele, enviando por intermédio do seu anjo, notificou ao seu servo João, o qual atestou a palavra de Deus e o testemunho de Jesus Cristo, quanto a tudo o que viu. ').repeat(3);
    let mx = innerWidth / 2, my = innerHeight / 2, lx = mx, ly = my;
    hero.addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; });
    (function loop() {
      lx += (mx - lx) * 0.08; ly += (my - ly) * 0.08;
      light.style.transform = 'translate(' + lx + 'px,' + ly + 'px)';
      if (!touch) kv.style.transform = 'translate3d(' + ((lx / innerWidth - 0.5) * -14) + 'px,' + ((ly / innerHeight - 0.5) * -10) + 'px,0)';
      requestAnimationFrame(loop);
    })();
    if (hasGsap) {
      gsap.to('.hero__bg img', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.hero__inner', { yPercent: -18, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
    }
    // partículas de cobre
    const c = $('#dust'), x = c.getContext('2d'); let W, H, dpr, P = [];
    const size = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = c.clientWidth; H = c.clientHeight; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); addEventListener('resize', size);
    const N = innerWidth < 700 ? 40 : 90;
    for (let i = 0; i < N; i++) P.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.6 + 0.3, v: Math.random() * 0.25 + 0.05, a: Math.random() * Math.PI * 2 });
    let vis = true; new IntersectionObserver((e) => { vis = e[0].isIntersecting; }).observe(hero);
    (function tick() {
      requestAnimationFrame(tick); if (!vis || reduce) return;
      x.clearRect(0, 0, W, H);
      for (const p of P) {
        p.y -= p.v; p.a += 0.01; p.x += Math.sin(p.a) * 0.2;
        const dx = p.x - lx, dy = p.y - ly, d = Math.hypot(dx, dy);
        if (d < 120) { p.x += dx / d * 0.8; p.y += dy / d * 0.8; }
        if (p.y < -10) { p.y = H + 10; p.x = Math.random() * W; }
        x.globalAlpha = 0.35 + Math.sin(p.a * 3) * 0.25;
        x.fillStyle = '#F6C3AB'; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill();
      }
    })();
  }

  /* versículo escrito pela pena */
  function verse() {
    const el = $('#verseText'), q = $('.verse__quill'), box = $('#verse');
    const txt = el.textContent; el.textContent = '';
    const chs = Array.from(txt).map((ch) => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = ch; el.appendChild(s); return s; });
    let shown = 0;
    const set = (n) => {
      n = Math.max(0, Math.min(chs.length, Math.round(n)));
      for (let i = 0; i < chs.length; i++) chs[i].classList.toggle('on', i < n);
      shown = n;
      const last = chs[Math.max(0, n - 1)], b = box.getBoundingClientRect(), r = last.getBoundingClientRect();
      if (n > 0 && n < chs.length) q.style.transform = 'translate(' + (r.right - b.right + 40) + 'px,' + (r.top - b.bottom + 6) + 'px)';
      else q.style.transform = 'none';
    };
    if (!hasGsap || reduce) { set(chs.length); return; }
    const o = { n: 0 };
    gsap.to(o, { n: chs.length, ease: 'none', onUpdate: () => set(o.n), scrollTrigger: { trigger: box, start: 'top 80%', end: 'bottom 35%', scrub: 0.6 } });
  }

  /* linha do tempo: a pena escreve o fio */
  function timeline() {
    const tl = $('#timeline'), svg = $('#tlSvg'), ink = $('#tlInk'), ghost = $('#tlGhost'), pen = $('#tlPen');
    let len = 0;
    function build() {
      const w = svg.getBoundingClientRect().width, h = tl.offsetHeight;
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      const cx = w / 2, amp = w * 0.36, seg = 260; let d = 'M ' + cx + ' 0';
      for (let y = 0, i = 0; y < h; y += seg, i++) {
        const s = i % 2 ? -1 : 1, y2 = Math.min(h, y + seg);
        d += ' C ' + (cx + amp * s) + ' ' + (y + seg * 0.33) + ', ' + (cx + amp * s) + ' ' + (y + seg * 0.66) + ', ' + cx + ' ' + y2;
      }
      ink.setAttribute('d', d); ghost.setAttribute('d', d);
      len = ink.getTotalLength();
      ink.style.strokeDasharray = len; draw(cur);
    }
    let cur = 0;
    function draw(p) {
      cur = p; if (!len) return;
      ink.style.strokeDashoffset = len * (1 - p);
      const pt = ink.getPointAtLength(len * p), sr = svg.getBoundingClientRect(), tr = tl.getBoundingClientRect();
      const sx = sr.width / (svg.viewBox.baseVal.width || 1);
      pen.style.transform = 'translate(' + (sr.left - tr.left + pt.x * sx) + 'px,' + (pt.y) + 'px)';
    }
    build(); addEventListener('resize', () => { build(); });
    if (!hasGsap) { draw(1); return; }
    ScrollTrigger.create({ trigger: tl, start: 'top 60%', end: 'bottom 60%', scrub: 0.4, onUpdate: (s) => draw(s.progress) });
    new ResizeObserver(() => { build(); ScrollTrigger.refresh(); }).observe(tl);
  }

  /* mapa EFR Missões */
  function map() {
    const B = window.EFR_BRASIL; if (!B) return;
    const svg = $('#mapSvg'), tip = $('#mapTip'), wrap = $('#map');
    svg.setAttribute('viewBox', '-20 -20 653 679');
    const proj = (lat, lon) => [(lon + 73.99) / 41.58 * 612, (5.27 - lat) / 39.02 * 638.5];
    const g = document.createElementNS(NS, 'g'); svg.appendChild(g);
    const ufs = {};
    B.states.forEach((s) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', s.d); p.setAttribute('class', 'uf'); g.appendChild(p); ufs[s.id] = p; });
    const home = proj(-3.119, -60.022);
    const C = [
      ['Porto Velho', 'RO', -8.761, -63.904, 'ro'], ['Ji-Paraná', 'RO', -10.877, -61.947, 'ro'], ['João Pessoa', 'PB', -7.115, -34.861, 'pb'],
      ['Recife', 'PE', -8.054, -34.881, 'pe'], ['Goiânia', 'GO', -16.686, -49.264, 'go'], ['São José do Rio Preto', 'SP', -20.811, -49.376, 'sp'],
      ['Porto Alegre', 'RS', -30.035, -51.218, 'rs'], ['São Bernardo do Campo', 'SP', -23.694, -46.565, 'sp'], ['Aracaju', 'SE', -10.947, -37.073, 'se'],
      ['Codajás', 'AM', -3.837, -62.057, 'am']
    ];
    const arcs = [], dots = [];
    const ga = document.createElementNS(NS, 'g'); svg.appendChild(ga);
    C.forEach((c, i) => {
      const [x, y] = proj(c[2], c[3]);
      const mx = (home[0] + x) / 2, my = (home[1] + y) / 2, dx = x - home[0], dy = y - home[1], dist = Math.hypot(dx, dy) || 1;
      const k = Math.min(90, dist * 0.28), nx = -dy / dist * k, ny = dx / dist * k;
      const a = document.createElementNS(NS, 'path');
      a.setAttribute('d', 'M' + home[0] + ' ' + home[1] + ' Q ' + (mx + nx) + ' ' + (my + ny) + ' ' + x + ' ' + y);
      a.setAttribute('class', 'arc'); ga.appendChild(a); arcs.push(a);
      const pu = document.createElementNS(NS, 'circle'); pu.setAttribute('cx', x); pu.setAttribute('cy', y); pu.setAttribute('r', 6); pu.setAttribute('class', 'pulse'); pu.style.animationDelay = (i * 0.24) + 's'; ga.appendChild(pu);
      const d = document.createElementNS(NS, 'circle'); d.setAttribute('cx', x); d.setAttribute('cy', y); d.setAttribute('r', 5); d.setAttribute('class', 'dot'); d.dataset.c = i; ga.appendChild(d); dots.push(d);
    });
    const h = document.createElementNS(NS, 'circle'); h.setAttribute('cx', home[0]); h.setAttribute('cy', home[1]); h.setAttribute('r', 9); h.setAttribute('class', 'home'); ga.appendChild(h);
    const t = document.createElementNS(NS, 'text'); t.setAttribute('x', home[0] - 14); t.setAttribute('y', home[1] + 5); t.setAttribute('text-anchor', 'end'); t.setAttribute('class', 'lbl'); t.textContent = 'Manaus · IPCN'; ga.appendChild(t);
    arcs.forEach((a) => { const L = a.getTotalLength(); a.style.strokeDasharray = L; a.style.strokeDashoffset = L; a.dataset.len = L; });
    const go = () => arcs.forEach((a, i) => { a.style.transition = 'stroke-dashoffset 1.4s cubic-bezier(.2,.7,.1,1) ' + (i * 0.12) + 's'; a.style.strokeDashoffset = 0; });
    new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { go(); o.disconnect(); } }, { threshold: 0.3 }).observe(svg);
    const items = $$('#cities li');
    function hl(i) {
      items.forEach((li, j) => li.classList.toggle('is-on', j === i));
      arcs.forEach((a, j) => a.classList.toggle('is-on', j === i));
      dots.forEach((d, j) => d.classList.toggle('is-on', j === i));
      Object.values(ufs).forEach((u) => u.classList.remove('is-on'));
      if (i == null) { tip.classList.remove('is-on'); return; }
      ufs[C[i][4]] && ufs[C[i][4]].classList.add('is-on');
      const r = dots[i].getBoundingClientRect(), wr = wrap.getBoundingClientRect();
      tip.textContent = C[i][0] + ' · ' + C[i][1]; tip.style.left = (r.left - wr.left + r.width / 2) + 'px'; tip.style.top = (r.top - wr.top) + 'px'; tip.classList.add('is-on');
    }
    items.forEach((li, i) => { li.addEventListener('pointerenter', () => hl(i)); li.addEventListener('click', () => hl(i)); });
    dots.forEach((d, i) => { d.style.cursor = 'pointer'; d.addEventListener('pointerenter', () => hl(i)); d.addEventListener('click', () => hl(i)); });
    $('#cities').addEventListener('pointerleave', () => hl(null));
    svg.addEventListener('pointerleave', () => hl(null));
  }

  /* símbolo desenhado com a rolagem */
  function symbol() {
    const S = window.EFR_SIMBOLO; if (!S) return;
    const parts = [['#symGray', S.gray], ['#symDark', S.dark], ['#symRed', S.red]].map(([id, d]) => { const p = $(id); p.setAttribute('d', d); return p; });
    const steps = $$('#symSteps li'), barEl = $('#symBar');
    parts.forEach((p) => { const L = p.getTotalLength(); p.dataset.len = L; p.style.strokeDasharray = L; p.style.strokeDashoffset = L; p.style.fillOpacity = 0; });
    const set = (pr) => {
      parts.forEach((p, i) => {
        const a = Math.min(1, Math.max(0, (pr - i * 0.28) / 0.18)), f = Math.min(1, Math.max(0, (pr - i * 0.28 - 0.12) / 0.12));
        p.style.strokeDashoffset = p.dataset.len * (1 - a); p.style.fillOpacity = f;
        steps[i].classList.toggle('is-on', pr >= i * 0.28 - 0.02);
      });
      barEl.style.transform = 'scaleX(' + pr + ')';
    };
    if (!hasGsap || reduce) { set(1); return; }
    set(0);
    ScrollTrigger.create({ trigger: '.symbol', start: 'top top', end: 'bottom bottom', scrub: 0.5, onUpdate: (s) => set(Math.min(1, s.progress * 1.12)) });
  }

  /* paleta */
  function palette() {
    const toast = $('#toast'); let tm;
    $$('#palette .chip').forEach((b) => b.addEventListener('click', () => {
      const hex = b.dataset.hex;
      (navigator.clipboard ? navigator.clipboard.writeText(hex) : Promise.reject()).catch(() => {}).finally(() => {
        toast.textContent = hex + ' copiado'; toast.classList.add('is-on'); clearTimeout(tm); tm = setTimeout(() => toast.classList.remove('is-on'), 1600);
      });
    }));
  }

  /* assinatura: letras manuscritas invadem a palavra */
  function writer() {
    const inp = $('#writerInput'), out = $('#writerOut');
    const render = () => {
      const v = inp.value.trim() || 'Faz história';
      const words = v.split(/\s+/);
      out.innerHTML = '';
      words.forEach((w, wi) => {
        const letters = Array.from(w);
        const idx = letters.length > 2 ? 1 + ((w.length * 7 + wi * 3) % (letters.length - 1)) : -1;
        letters.forEach((ch, i) => {
          if (i === idx && /\p{L}/u.test(ch)) { const e = document.createElement('em'); e.textContent = ch.toUpperCase(); out.appendChild(e); }
          else out.appendChild(document.createTextNode(ch));
        });
        if (wi < words.length - 1) out.appendChild(document.createTextNode(' '));
      });
    };
    inp.addEventListener('input', render); render();
  }

  /* camisa */
  function shirt() {
    const s = $('#shirt');
    $$('[data-shirt]').forEach((b) => b.addEventListener('click', () => {
      $$('[data-shirt]').forEach((x) => x.classList.toggle('is-on', x === b));
      s.style.background = b.dataset.shirt; s.classList.toggle('is-light', b.dataset.shirt === '#F3E7DA');
    }));
  }

  /* lightbox + inclinação */
  function gallery() {
    const lb = $('#lightbox'), img = $('img', lb);
    $$('[data-full]').forEach((el) => el.addEventListener('click', () => { img.src = el.dataset.full; img.alt = ($('img', el) || {}).alt || ''; lb.hidden = false; lenis && lenis.stop(); }));
    const close = () => { lb.hidden = true; lenis && lenis.start(); };
    lb.addEventListener('click', close); addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    if (touch || !hasGsap) return;
    $$('.tilt').forEach((el) => {
      el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); gsap.to(el, { rotateY: ((e.clientX - r.left) / r.width - 0.5) * 10, rotateX: (0.5 - (e.clientY - r.top) / r.height) * 8, duration: 0.6 }); });
      el.addEventListener('pointerleave', () => gsap.to(el, { rotateY: 0, rotateX: 0, duration: 1, ease: 'elastic.out(1,.6)' }));
    });
  }


  /* anatomia do KV */
  function anatomy() {
    const hots = $$('#anatomy .hot'), items = $$('#anatomyList li');
    const on = (i) => { hots.forEach((h, j) => h.classList.toggle('is-on', j === i)); items.forEach((l, j) => l.classList.toggle('is-on', j === i)); };
    hots.forEach((h, i) => { h.addEventListener('click', () => on(i)); h.addEventListener('pointerenter', () => on(i)); });
    items.forEach((l, i) => { l.addEventListener('pointerenter', () => on(i)); l.addEventListener('click', () => on(i)); });
    on(0);
  }

  /* memória: reels do Instagram */
  function reels() {
    const box = $('#reels'), list = (window.EFR_REELS || []).filter(Boolean);
    if (!list.length) {
      box.insertAdjacentHTML('afterend', '<div class="reel-empty"><a class="reel-phone" href="https://www.instagram.com/fereformadamanaus/" target="_blank" rel="noopener" aria-label="Assistir aos vídeos no Instagram @fereformadamanaus"><div><span class="play"></span></div></a><p class="lead">Os vídeos do 25º Encontro estão no perfil oficial <a href="https://www.instagram.com/fereformadamanaus/" target="_blank" rel="noopener">@fereformadamanaus</a>.</p></div>');
      return;
    }
    list.forEach((u) => box.insertAdjacentHTML('beforeend', '<blockquote class="instagram-media" data-instgrm-permalink="' + u + '" data-instgrm-version="14"><a href="' + u + '" target="_blank" rel="noopener">Ver no Instagram</a></blockquote>'));
    const sc = document.createElement('script'); sc.async = true; sc.src = 'https://www.instagram.com/embed.js';
    sc.onload = () => { if (window.instgrm) instgrm.Embeds.process(); setTimeout(() => { if (hasGsap) ScrollTrigger.refresh(); }, 1500); };
    document.body.appendChild(sc);
  }

  function start() {
    [smooth, bar, reveals, mark, hero, verse, anatomy, timeline, map, symbol, palette, writer, shirt, gallery, reels].forEach(safe);
    requestAnimationFrame(() => document.documentElement.classList.add('is-ready'));
    if (hasGsap) setTimeout(() => ScrollTrigger.refresh(), 600);
  }
  if (document.readyState === 'complete') start(); else addEventListener('load', start);
})();
