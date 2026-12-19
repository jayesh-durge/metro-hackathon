const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// 1. Scroll-triggered reveals
const revealEls = document.querySelectorAll('.reveal');
if (reducedMotion || !('IntersectionObserver' in window)) {
  revealEls.forEach(el => el.classList.add('in-view'));
} else {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' });
  revealEls.forEach(el => io.observe(el));
}

// 2. Hero parallax (watermark + 3D tilt)
const hero = $('#hero');
const watermark = $('.hero-watermark');
let pointerX = 0;
let pointerY = 0;
if (!reducedMotion && hero) {
  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    pointerX = ((e.clientX - r.left) / r.width - 0.5) * 2;
    pointerY = ((e.clientY - r.top) / r.height - 0.5) * 2;
    if (watermark) {
      watermark.style.transform = `translate3d(${(-pointerX * 18).toFixed(1)}px, ${(window.scrollY * 0.12 - pointerY * 10).toFixed(1)}px, 0)`;
    }
  });
  window.addEventListener('scroll', () => {
    if (watermark && window.scrollY < 900) {
      watermark.style.transform = `translate3d(${(-pointerX * 18).toFixed(1)}px, ${(window.scrollY * 0.15).toFixed(1)}px, 0)`;
    }
  }, { passive: true });
}

// 3. Interactive Storytelling Tabs (Scene 01)
const storyTabs = document.querySelectorAll('.story-tab');
const storyPhoto = $('#story-photo');
const storyBadge = $('#story-badge');
const storyTitle = $('#story-item-title');
const storyDesc = $('#story-item-desc');
const storyLink = $('#story-item-link');

storyTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    storyTabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    if (storyPhoto) {
      storyPhoto.className = 'bento-photo p' + tab.dataset.idx;
    }
    if (storyBadge) storyBadge.textContent = tab.dataset.badge;
    if (storyTitle) storyTitle.textContent = tab.dataset.title;
    if (storyDesc) storyDesc.textContent = tab.dataset.desc;
    if (storyLink) storyLink.href = '/catalog.html?category=' + encodeURIComponent(tab.dataset.cat);
  });
});

// 4. Load real Nagpur suppliers from API
const supplierContainer = $('#home-suppliers');
if (supplierContainer) {
  api('businesses').then((list) => {
    const suppliers = list.filter(b => b.type !== 'factory').slice(0, 6);
    supplierContainer.innerHTML = suppliers.map(s =>
      `<a class="sup-pill" href="/suppliers.html?id=${encodeURIComponent(s.id)}">
        <span>${escapeHtml(s.name)}</span>
        <small>${escapeHtml(s.type.replace('_', ' '))}</small>
      </a>`
    ).join('');
  }).catch(() => {
    supplierContainer.innerHTML = [
      ['supplier-1', 'Nagpur Bearing House', 'dealer'],
      ['supplier-2', 'MIDC Industrial Spares', 'dealer'],
      ['supplier-4', 'Hingna Belt & Drive Demo', 'dealer'],
      ['supplier-5', 'Wadi Instrumentation Works', 'dealer'],
      ['supplier-6', 'Kamptee Valve & Pump Repair', 'repair shop'],
      ['supplier-8', 'Sadar Mechanical Service Demo', 'repair shop']
    ].map(([id, name, type]) =>
      `<a class="sup-pill" href="/suppliers.html?id=${encodeURIComponent(id)}">
        <span>${escapeHtml(name)}</span>
        <small>${escapeHtml(type)}</small>
      </a>`
    ).join('');
  });
}

// 5. Lightweight Lazy-Loaded 3D Hero Industrial Composition
async function mountHero3D() {
  const canvas = $('#hero-3d-canvas');
  if (!canvas || reducedMotion || window.innerWidth < 760) return;

  try {
    const [THREE, { RoomEnvironment }] = await Promise.all([
      import('https://esm.sh/three@0.170.0'),
      import('https://esm.sh/three@0.170.0/examples/jsm/environments/RoomEnvironment.js')
    ]);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.85;

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
    camera.position.set(0, 0.15, 7.0);

    scene.add(new THREE.HemisphereLight(0xeef8f2, 0x061b12, 0.65));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(4, 5, 5);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xc1f776, 0.9);
    rim.position.set(-5, -2, -3);
    scene.add(rim);

    // Subtle procedural brushed-metal roughness texture
    const texCanvas = document.createElement('canvas');
    texCanvas.width = 128;
    texCanvas.height = 128;
    const tctx = texCanvas.getContext('2d');
    tctx.fillStyle = '#808080';
    tctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y++) {
      const v = 112 + Math.floor(Math.random() * 32);
      tctx.fillStyle = `rgb(${v},${v},${v})`;
      tctx.fillRect(0, y, 128, 1);
    }
    const brushTex = new THREE.CanvasTexture(texCanvas);
    brushTex.wrapS = brushTex.wrapT = THREE.RepeatWrapping;
    brushTex.repeat.set(2, 2);

    const cluster = new THREE.Group();
    cluster.position.set(1.65, 0.02, 0);
    scene.add(cluster);

    const machinedSteel = new THREE.MeshPhysicalMaterial({
      color: 0xdce2e8,
      metalness: 0.92,
      roughness: 0.24,
      roughnessMap: brushTex,
      clearcoat: 0.15,
      clearcoatRoughness: 0.25
    });
    const chromeBall = new THREE.MeshPhysicalMaterial({
      color: 0xf1f5f9,
      metalness: 0.98,
      roughness: 0.08,
      clearcoat: 0.4
    });
    const cageMetal = new THREE.MeshStandardMaterial({ color: 0x9aa4ae, metalness: 0.85, roughness: 0.34 });
    const darkRubber = new THREE.MeshStandardMaterial({ color: 0x1c2024, metalness: 0.08, roughness: 0.78 });
    const cyanTip = new THREE.MeshPhysicalMaterial({ color: 0x06b6d4, metalness: 0.1, roughness: 0.28, clearcoat: 0.3 });
    const greenHandle = new THREE.MeshPhysicalMaterial({ color: 0x116245, metalness: 0.15, roughness: 0.38, clearcoat: 0.25 });

    // 1. Precision machined bearing (LatheGeometry with chamfers & raceway)
    const bearing = new THREE.Group();
    const outerProf = [
      new THREE.Vector2(0.78, -0.22), new THREE.Vector2(1.02, -0.22),
      new THREE.Vector2(1.05, -0.19), new THREE.Vector2(1.05, 0.19),
      new THREE.Vector2(1.02, 0.22), new THREE.Vector2(0.78, 0.22),
      new THREE.Vector2(0.78, 0.11), new THREE.Vector2(0.84, 0),
      new THREE.Vector2(0.78, -0.11), new THREE.Vector2(0.78, -0.22)
    ];
    const outerRing = new THREE.Mesh(new THREE.LatheGeometry(outerProf, 64), machinedSteel);
    outerRing.rotation.x = Math.PI / 2;

    const innerProf = [
      new THREE.Vector2(0.42, -0.20), new THREE.Vector2(0.45, -0.22),
      new THREE.Vector2(0.62, -0.22), new THREE.Vector2(0.62, -0.11),
      new THREE.Vector2(0.56, 0), new THREE.Vector2(0.62, 0.11),
      new THREE.Vector2(0.62, 0.22), new THREE.Vector2(0.45, 0.22),
      new THREE.Vector2(0.42, 0.20), new THREE.Vector2(0.42, -0.20)
    ];
    const innerRing = new THREE.Mesh(new THREE.LatheGeometry(innerProf, 64), machinedSteel);
    innerRing.rotation.x = Math.PI / 2;

    const ballsGroup = new THREE.Group();
    const ballGeo = new THREE.SphereGeometry(0.13, 28, 28);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const b = new THREE.Mesh(ballGeo, chromeBall);
      b.position.set(Math.cos(a) * 0.70, Math.sin(a) * 0.70, 0);
      ballsGroup.add(b);
    }
    const cage = new THREE.Mesh(new THREE.TorusGeometry(0.70, 0.045, 12, 48), cageMetal);
    ballsGroup.add(cage);

    bearing.add(outerRing, innerRing, ballsGroup);
    bearing.rotation.set(0.32, -0.38, 0.08);
    cluster.add(bearing);

    // 2. Trapezoidal V-belt loop (separated cleanly upper-right)
    const beltPts = [];
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      beltPts.push(new THREE.Vector3(Math.cos(a) * 0.85, 0, Math.sin(a) * 0.44));
    }
    const beltCurve = new THREE.CatmullRomCurve3(beltPts, true);
    const belt = new THREE.Mesh(new THREE.TubeGeometry(beltCurve, 64, 0.07, 6, true), darkRubber);
    belt.position.set(0.65, 1.32, -0.55);
    belt.rotation.set(0.45, -0.25, -0.18);
    cluster.add(belt);

    // 3. M12 threaded proximity sensor (separated cleanly lower-left)
    const sensor = new THREE.Group();
    const sBody = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.05, 32), machinedSteel);
    sBody.rotation.z = Math.PI / 2;
    const sTip = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.132, 0.18, 32), cyanTip);
    sTip.rotation.z = Math.PI / 2;
    sTip.position.x = -0.60;
    const nutGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.09, 6);
    const sNut1 = new THREE.Mesh(nutGeo, machinedSteel);
    sNut1.rotation.z = Math.PI / 2;
    sNut1.position.x = -0.24;
    const sNut2 = new THREE.Mesh(nutGeo, machinedSteel);
    sNut2.rotation.z = Math.PI / 2;
    sNut2.position.x = 0.08;
    const sBoot = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.10, 0.28, 24), darkRubber);
    sBoot.rotation.z = Math.PI / 2;
    sBoot.position.x = 0.65;
    for (let i = 0; i < 16; i++) {
      const tr = new THREE.Mesh(new THREE.TorusGeometry(0.143, 0.009, 6, 24), machinedSteel);
      tr.rotation.y = Math.PI / 2;
      tr.position.x = -0.46 + (i / 15) * 0.90;
      sensor.add(tr);
    }
    sensor.add(sBody, sTip, sNut1, sNut2, sBoot);
    sensor.position.set(-1.18, -1.12, 0.35);
    sensor.rotation.set(0.2, 0.35, 0.28);
    cluster.add(sensor);

    // 4. Stainless-steel ball valve (separated cleanly lower-right)
    const valve = new THREE.Group();
    const vBody = new THREE.Mesh(new THREE.SphereGeometry(0.28, 32, 24), machinedSteel);
    vBody.scale.set(1.12, 0.95, 0.95);
    const vEndGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.22, 6);
    const vEndL = new THREE.Mesh(vEndGeo, machinedSteel);
    vEndL.rotation.z = Math.PI / 2;
    vEndL.position.x = -0.40;
    const vEndR = new THREE.Mesh(vEndGeo, machinedSteel);
    vEndR.rotation.z = Math.PI / 2;
    vEndR.position.x = 0.40;
    const vNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.22, 20), machinedSteel);
    vNeck.position.y = 0.27;
    const vHandle = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.055, 0.11), greenHandle);
    vHandle.position.set(0.28, 0.42, 0);
    valve.add(vBody, vEndL, vEndR, vNeck, vHandle);
    valve.position.set(1.12, -1.08, 0.2);
    valve.rotation.set(0.22, -0.45, -0.06);
    cluster.add(valve);

    // Hide CSS fallback image once 3D is live
    const fallback = $('.hero-fallback-art');
    if (fallback) fallback.style.opacity = '0';

    function resize() {
      const r = hero.getBoundingClientRect();
      renderer.setSize(r.width, r.height, false);
      camera.aspect = r.width / r.height;
      camera.updateProjectionMatrix();
    }
    const ro = new ResizeObserver(resize);
    ro.observe(hero);
    resize();

    let rafId = 0;
    let visible = true;
    const heroIo = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    heroIo.observe(hero);

    function tick(now) {
      rafId = requestAnimationFrame(tick);
      if (!visible) return;
      const t = now * 0.0005;
      cluster.rotation.y += (pointerX * 0.24 - cluster.rotation.y) * 0.05;
      cluster.rotation.x += (pointerY * 0.14 - cluster.rotation.x) * 0.05;
      innerRing.rotation.z = t * 0.55;
      ballsGroup.rotation.z = t * 0.28;
      belt.rotation.z = -0.18 + Math.sin(t) * 0.06;
      sensor.position.y = -1.12 + Math.sin(t * 1.4) * 0.045;
      valve.position.y = -1.08 + Math.cos(t * 1.2) * 0.045;
      renderer.render(scene, camera);
    }
    rafId = requestAnimationFrame(tick);

    window.addEventListener('pagehide', () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      heroIo.disconnect();
      envTex.dispose();
      pmrem.dispose();
      brushTex.dispose();
      renderer.dispose();
    }, { once: true });
  } catch {
    // Graceful fallback to CSS art if WebGL/module fails
  }
}

mountHero3D();
