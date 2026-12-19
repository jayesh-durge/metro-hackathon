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
    const THREE = await import('https://esm.sh/three@0.170.0');
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 40);
    camera.position.set(0, 0.3, 6.2);

    scene.add(new THREE.HemisphereLight(0xd9f5e6, 0x051b12, 1.1));
    const key = new THREE.DirectionalLight(0xffffff, 2.3);
    key.position.set(4, 5, 4);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0xc1f776, 1.4);
    rim.position.set(-4, -2, -3);
    scene.add(rim);

    const cluster = new THREE.Group();
    cluster.position.set(1.55, -0.05, 0);
    scene.add(cluster);

    const steel = new THREE.MeshStandardMaterial({ color: 0xd4dce2, metalness: 0.88, roughness: 0.22 });
    const darkRubber = new THREE.MeshStandardMaterial({ color: 0x1e2428, metalness: 0.12, roughness: 0.72 });
    const cyan = new THREE.MeshStandardMaterial({ color: 0x06b6d4, metalness: 0.15, roughness: 0.3 });
    const limeGreen = new THREE.MeshStandardMaterial({ color: 0x136a46, metalness: 0.25, roughness: 0.4 });

    // Bearing (centerpiece)
    const bearing = new THREE.Group();
    bearing.add(new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.2, 20, 48), steel));
    bearing.add(new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.14, 18, 40), steel));
    const ballGeo = new THREE.SphereGeometry(0.11, 16, 16);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const b = new THREE.Mesh(ballGeo, steel);
      b.position.set(Math.cos(a) * 0.74, Math.sin(a) * 0.74, 0);
      bearing.add(b);
    }
    bearing.rotation.set(0.35, -0.45, 0.1);
    cluster.add(bearing);

    // Belt loop (upper-right orbit)
    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.08, 12, 48), darkRubber);
    belt.scale.set(1.35, 0.78, 1);
    belt.position.set(0.7, 1.15, -0.6);
    belt.rotation.set(1.1, 0.2, -0.3);
    cluster.add(belt);

    // Proximity sensor (lower-left)
    const sensor = new THREE.Group();
    const sBody = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.1, 24), steel);
    sBody.rotation.z = Math.PI / 2;
    const sTip = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.18, 24), cyan);
    sTip.rotation.z = Math.PI / 2;
    sTip.position.x = -0.62;
    const sNut = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.1, 6), steel);
    sNut.rotation.z = Math.PI / 2;
    sNut.position.x = -0.2;
    sensor.add(sBody, sTip, sNut);
    sensor.position.set(-1.1, -1.0, 0.35);
    sensor.rotation.set(0.25, 0.4, 0.35);
    cluster.add(sensor);

    // Ball valve (lower-right)
    const valve = new THREE.Group();
    const vBody = new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 20), steel);
    const vEndL = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.75, 6), steel);
    vEndL.rotation.z = Math.PI / 2;
    const vHandle = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.06, 0.12), limeGreen);
    vHandle.position.set(0.22, 0.38, 0);
    valve.add(vBody, vEndL, vHandle);
    valve.position.set(1.15, -0.95, 0.15);
    valve.rotation.set(0.2, -0.5, -0.1);
    cluster.add(valve);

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
      cluster.rotation.y += (pointerX * 0.28 - cluster.rotation.y) * 0.05;
      cluster.rotation.x += (pointerY * 0.16 - cluster.rotation.x) * 0.05;
      bearing.rotation.z = t * 0.4;
      belt.rotation.z = -0.3 + Math.sin(t) * 0.08;
      sensor.position.y = -1.0 + Math.sin(t * 1.4) * 0.06;
      valve.position.y = -0.95 + Math.cos(t * 1.2) * 0.06;
      renderer.render(scene, camera);
    }
    rafId = requestAnimationFrame(tick);

    window.addEventListener('pagehide', () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      heroIo.disconnect();
      renderer.dispose();
    }, { once: true });
  } catch {
    // Graceful fallback to CSS art if WebGL/module fails
  }
}

mountHero3D();
