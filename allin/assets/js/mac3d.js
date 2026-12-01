/* =========================================================
   ALL IN EDUCAÇÃO — MacBook em 3D com as telas da marca.
   A tampa abre com a rolagem; arrastar gira o notebook;
   as abas trocam a tela (plataforma × certificado).
   ========================================================= */
(function () {
  'use strict';

  function roundedRect(T, w, d, r) {
    const s = new T.Shape(), x = -w / 2, y = -d / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
    s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }
  // placa arredondada deitada (espessura no eixo y)
  function slab(T, w, d, h, r, mat, bevel) {
    const g = new T.ExtrudeGeometry(roundedRect(T, w, d, r), { depth: h, bevelEnabled: !!bevel, bevelThickness: bevel || 0, bevelSize: bevel || 0, bevelSegments: 3, curveSegments: 12 });
    g.rotateX(-Math.PI / 2); g.translate(0, 0, 0);
    return new T.Mesh(g, mat);
  }

  function init(opts) {
    const T = window.THREE, canvas = opts.canvas, host = opts.host;
    if (!T) return null;
    let renderer;
    try { renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch (e) { return null; }
    if (T.ColorManagement) T.ColorManagement.legacyMode = false;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(28, 1, 0.1, 100);

    // estúdio: reflexos suaves no alumínio
    const env = new T.Scene(); env.background = new T.Color(0x0b1d29);
    const box = (c, k, p, s) => { const b = new T.Mesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k) })); b.position.set(...p); b.scale.set(...s); env.add(b); };
    box(0xffffff, 6, [0, 7, 0], [12, 0.1, 6]); box(0xdabf6d, 3, [8, 2, 2], [0.1, 6, 8]); box(0x56c2de, 2.2, [-8, 2, 2], [0.1, 6, 8]); box(0xffffff, 2, [0, 2, 9], [10, 4, 0.1]);
    const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(env, 0.03).texture; pm.dispose();

    const alu = new T.MeshPhysicalMaterial({ color: 0xc9cdd2, metalness: 1, roughness: 0.32, clearcoat: 0.3, envMapIntensity: 1 });
    const aluDark = new T.MeshPhysicalMaterial({ color: 0x8e949a, metalness: 1, roughness: 0.45 });
    const black = new T.MeshStandardMaterial({ color: 0x0b0b0d, roughness: 0.35, metalness: 0.2 });
    const keyMat = new T.MeshStandardMaterial({ color: 0x111214, roughness: 0.6 });

    const W = 3.04, D = 2.12, H = 0.075;
    const mac = new T.Group(); scene.add(mac);

    // base
    const base = slab(T, W, D, H, 0.12, alu, 0.012); base.castShadow = true; base.receiveShadow = true; mac.add(base);
    const well = slab(T, W * 0.9, D * 0.42, 0.006, 0.03, aluDark); well.position.set(0, H + 0.006, -D * 0.17); mac.add(well);
    // teclas
    const kg = new T.BoxGeometry(0.17, 0.012, 0.15), keys = new T.InstancedMesh(kg, keyMat, 6 * 14);
    const m4 = new T.Matrix4(); let n = 0;
    for (let r = 0; r < 6; r++) for (let c = 0; c < 14; c++) {
      m4.makeTranslation(-W * 0.43 + 0.095 + c * 0.191, H + 0.016, -D * 0.36 + 0.09 + r * 0.163 * (r === 0 ? 1 : 1));
      if (r === 0) m4.scale(new T.Vector3(1, 1, 0.6));
      keys.setMatrixAt(n++, m4);
    }
    mac.add(keys);
    const pad = slab(T, 1.15, 0.68, 0.003, 0.05, new T.MeshPhysicalMaterial({ color: 0xbfc3c8, metalness: 1, roughness: 0.2 })); pad.position.set(0, H + 0.003, D * 0.24); mac.add(pad);

    // tampa (gira na dobradiça, borda traseira da base)
    const hinge = new T.Group(); hinge.position.set(0, H, -D / 2 + 0.03); mac.add(hinge);
    const lid = new T.Group(); hinge.add(lid);
    const LH = 1.98, LT = 0.045;
    const backG = new T.ExtrudeGeometry(roundedRect(T, W, LH, 0.12), { depth: LT, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 3, curveSegments: 12 });
    backG.translate(0, LH / 2, -LT - 0.012);
    const back = new T.Mesh(backG, alu); back.castShadow = true; lid.add(back);
    const bezel = new T.Mesh(new T.PlaneGeometry(W - 0.04, LH - 0.04), black); bezel.position.set(0, LH / 2, 0.002); lid.add(bezel);
    // brasão na tampa (logo prateado)
    const loader = new T.TextureLoader();
    const tex = (src) => { const t = loader.load(src); t.encoding = T.sRGBEncoding; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t; };
    const logoT = tex(opts.logo);
    const logo = new T.Mesh(new T.PlaneGeometry(0.42, 0.42 * 1151 / 1001), new T.MeshPhysicalMaterial({ map: logoT, transparent: true, metalness: 1, roughness: 0.25, color: 0xffffff }));
    logo.position.set(0, LH / 2, -LT - 0.024); logo.rotation.y = Math.PI; lid.add(logo);
    // tela (com troca suave entre duas texturas)
    const screens = opts.screens.map(tex);
    const SW = W - 0.2, SH = SW / 1.6;
    const screenMat = new T.ShaderMaterial({
      uniforms: { a: { value: screens[0] }, b: { value: screens[0] }, mixv: { value: 0 }, glow: { value: 1 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `uniform sampler2D a; uniform sampler2D b; uniform float mixv; uniform float glow; varying vec2 vUv;
        void main(){ vec4 c = mix(texture2D(a, vUv), texture2D(b, vUv), mixv); gl_FragColor = vec4(c.rgb * glow, 1.0);
          #include <encodings_fragment>
        }`
    });
    const screen = new T.Mesh(new T.PlaneGeometry(SW, SH), screenMat); screen.position.set(0, LH / 2 + 0.04, 0.004); lid.add(screen);
    const glass = new T.Mesh(new T.PlaneGeometry(W - 0.04, LH - 0.04), new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.08, roughness: 0.02, metalness: 0, clearcoat: 1, envMapIntensity: 1.4 }));
    glass.position.set(0, LH / 2, 0.006); lid.add(glass);
    const notch = new T.Mesh(new T.PlaneGeometry(0.34, 0.06), black); notch.position.set(0, LH - 0.05, 0.007); lid.add(notch);

    // chão e luz
    const floor = new T.Mesh(new T.PlaneGeometry(30, 30), new T.ShadowMaterial({ opacity: 0.35 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -0.012; floor.receiveShadow = true; scene.add(floor);
    scene.add(new T.HemisphereLight(0xdfe8f0, 0x0a212e, 0.6));
    const key = new T.DirectionalLight(0xffffff, 1.4); key.position.set(-3, 6, 4); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 6;
    Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 }); scene.add(key);
    const goldL = new T.PointLight(0xdabf6d, 10, 12, 2); goldL.position.set(3, 2, -2); scene.add(goldL);

    // interação
    const st = { open: 0, th: -0.35, tth: -0.35, ph: 0.12, tph: 0.12 };
    let drag = null;
    canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, th: st.tth, ph: st.tph }; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', (e) => { if (!drag) return; st.tth = drag.th + (e.clientX - drag.x) * 0.006; st.tph = Math.max(-0.1, Math.min(0.6, drag.ph + (e.clientY - drag.y) * 0.003)); });
    const up = () => { drag = null; }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);

    let cur = 0;
    function show(i) {
      if (i === cur) return;
      screenMat.uniforms.a.value = screens[cur]; screenMat.uniforms.b.value = screens[i]; screenMat.uniforms.mixv.value = 0;
      cur = i; gsap.to(screenMat.uniforms.mixv, { value: 1, duration: 0.7, ease: 'power2.inOut' });
    }

    function resize() {
      const r = host.getBoundingClientRect(); renderer.setSize(r.width, r.height, false);
      camera.aspect = r.width / r.height; camera.updateProjectionMatrix();
    }
    addEventListener('resize', resize); resize();
    let visible = false; new IntersectionObserver((en) => { visible = en[0].isIntersecting; }, { rootMargin: '200px' }).observe(host);
    const clock = new T.Clock();
    (function frame() {
      requestAnimationFrame(frame); if (!visible) return;
      const t = clock.getElapsedTime();
      if (!drag) st.tth += (Math.sin(t * 0.3) * 0.25 - 0.3 - st.tth) * 0.002;
      st.th += (st.tth - st.th) * 0.08; st.ph += (st.tph - st.ph) * 0.08;
      // tampa: fechada (0) → aberta ~110°
      hinge.rotation.x = Math.PI / 2 * (1 - st.open) - 0.33 * st.open;
      screenMat.uniforms.glow.value = 0.15 + 0.85 * Math.min(1, st.open * 1.4);
      mac.rotation.y = st.th; mac.position.y = Math.sin(t * 0.8) * 0.02;
      const portrait = camera.aspect < 1;
      const dist = portrait ? 9.6 : 7.4;
      camera.position.set(0, 1.4 + st.ph * 6, dist); camera.lookAt(0, 0.85 * st.open + 0.15, 0);
      renderer.render(scene, camera);
    })();
    return { st, show, resize };
  }

  window.AIEMac = { init };
})();
