const scenes = window.SIM_SCENES || [];
const components = window.SIM_COMPONENTS || {};
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let currentSceneIdx = 0;
let sim3D = null;
let catalogMap = {};

// Load live catalogue stock/supplier data
api('catalog').then(({ parts }) => {
  parts.forEach(p => { catalogMap[p.id] = p; });
}).catch(() => {});

const sceneTabsEl = $('#sim-scene-tabs');
sceneTabsEl.innerHTML = scenes.map((s, i) =>
  `<button type="button" class="sim-scene-btn ${i === 0 ? 'active' : ''}" data-idx="${i}"><span>${s.num}</span> ${s.id}</button>`
).join('');

function renderScene(idx) {
  currentSceneIdx = Math.max(0, Math.min(scenes.length - 1, idx));
  const s = scenes[currentSceneIdx];

  sceneTabsEl.querySelectorAll('.sim-scene-btn').forEach((b, i) => b.classList.toggle('active', i === currentSceneIdx));
  $('#story-tag').textContent = s.tag;
  $('#story-title').textContent = s.title;
  $('#story-text').textContent = s.text;

  const chipsEl = $('#story-chips');
  chipsEl.innerHTML = s.components.map(id => {
    const c = components[id];
    return c ? `<button type="button" class="sim-chip" data-comp="${id}">${escapeHtml(c.name)}</button>` : '';
  }).join('');

  $('#prev-scene').disabled = currentSceneIdx === 0;
  $('#next-scene').hidden = !!s.isFinal;
  $('#final-catalog-cta').hidden = !s.isFinal;

  sim3D?.focusScene(s);
}

function openDrawer(id) {
  const comp = components[id];
  if (!comp) return;
  sim3D?.setActiveComponent(id);

  $('#drawer-cat').textContent = comp.category;
  $('#drawer-name').textContent = comp.name;
  $('#eng-func').textContent = comp.functionSummary;
  $('#eng-works').textContent = comp.howItWorks;
  $('#eng-metro').textContent = comp.metroApplication;
  $('#eng-matters').textContent = comp.whyItMatters;
  $('#eng-failure').textContent = comp.failureNote;

  const live = catalogMap[id];
  $('#cat-meta').innerHTML = live
    ? `<div><span>Supplier</span><a href="/suppliers.html?id=${encodeURIComponent(live.supplier.id)}">${escapeHtml(live.supplier.name)}</a></div>
       <div><span>Distance</span><strong>${live.supplier.distanceKm} km away</strong></div>
       <div><span>Stock</span><strong>${live.quantity} in stock</strong></div>
       <div><span>Part ID</span><strong class="mono">${escapeHtml(id)}</strong></div>`
    : `<div><span>Part ID</span><strong class="mono">${escapeHtml(id)}</strong></div>
       <div><span>Status</span><strong>Sample inventory</strong></div>`;

  $('#cat-specs').innerHTML = comp.specs.map(([k, v]) =>
    `<div><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd></div>`
  ).join('');

  $('#cat-request-btn').href = '/new.html?part=' + encodeURIComponent(id);
  $('#cat-link-btn').href = '/catalog.html?category=' + encodeURIComponent(comp.category.toLowerCase());
  $('#sim-drawer').hidden = false;
}

function closeDrawer() {
  $('#sim-drawer').hidden = true;
  sim3D?.setActiveComponent(null);
}

$('#drawer-close').onclick = closeDrawer;
document.querySelectorAll('.sim-drawer-tabs .sim-tab').forEach(tab => {
  tab.onclick = () => {
    document.querySelectorAll('.sim-drawer-tabs .sim-tab').forEach(t => t.classList.toggle('active', t === tab));
    const isEng = tab.dataset.tab === 'engineering';
    $('#tab-engineering').hidden = !isEng;
    $('#tab-catalogue').hidden = isEng;
  };
});

$('#story-chips').addEventListener('click', e => {
  const btn = e.target.closest('[data-comp]');
  if (btn) openDrawer(btn.dataset.comp);
});

sceneTabsEl.addEventListener('click', e => {
  const btn = e.target.closest('[data-idx]');
  if (btn) renderScene(Number(btn.dataset.idx));
});

$('#prev-scene').onclick = () => renderScene(currentSceneIdx - 1);
$('#next-scene').onclick = () => renderScene(currentSceneIdx + 1);

$('#mode-guided').onclick = () => {
  $('#mode-guided').classList.add('active');
  $('#mode-free').classList.remove('active');
  $('#sim-story-card').hidden = false;
};
$('#mode-free').onclick = () => {
  $('#mode-free').classList.add('active');
  $('#mode-guided').classList.remove('active');
  $('#sim-story-card').hidden = true;
};

renderScene(0);

(async () => {
  try {
    const { mountMetroSimulation } = await import('/simulation-3d.js');
    sim3D = mountMetroSimulation({
      canvas: $('#sim-canvas'),
      hotspotLayer: $('#sim-hotspots'),
      scenes,
      components,
      onSelectComponent: openDrawer,
      onLoadProgress(pct) {
        const bar = $('#sim-progress-bar');
        if (bar) bar.style.width = pct + '%';
        if (pct >= 100) {
          setTimeout(() => { $('#sim-loading').hidden = true; }, 180);
        }
      }
    });

    if (reducedMotion) {
      sim3D.setPaused(true);
      $('#ctrl-pause').textContent = 'Resume';
      $('#ctrl-pause').classList.add('active');
    }

    let paused = reducedMotion;
    $('#ctrl-pause').onclick = () => {
      paused = !paused;
      sim3D.setPaused(paused);
      $('#ctrl-pause').textContent = paused ? 'Resume' : 'Pause';
      $('#ctrl-pause').classList.toggle('active', paused);
    };

    let slow = false;
    $('#ctrl-slow').onclick = () => {
      slow = !slow;
      sim3D.setSlowMo(slow);
      $('#ctrl-slow').classList.toggle('active', slow);
    };

    let exploded = false;
    $('#ctrl-explode').onclick = () => {
      exploded = !exploded;
      sim3D.setExploded(exploded);
      $('#ctrl-explode').classList.toggle('active', exploded);
    };

    let fail = false;
    $('#ctrl-fail').onclick = () => {
      fail = !fail;
      sim3D.setFailMode(fail);
      $('#ctrl-fail').classList.toggle('active', fail);
    };

    let autoRot = false;
    $('#ctrl-rotate').onclick = () => {
      autoRot = !autoRot;
      sim3D.setAutoRotate(autoRot);
      $('#ctrl-rotate').classList.toggle('active', autoRot);
    };

    $('#ctrl-reset').onclick = () => sim3D.resetCamera(scenes[currentSceneIdx]);
    $('#ctrl-fs').onclick = () => {
      const vp = $('#sim-viewport');
      if (!document.fullscreenElement) vp.requestFullscreen?.().catch(() => {});
      else document.exitFullscreen?.().catch(() => {});
    };

    window.addEventListener('pagehide', () => sim3D?.dispose(), { once: true });
  } catch {
    $('#sim-loading').hidden = true;
    $('#sim-canvas').hidden = true;
    $('#sim-fallback').hidden = false;
  }
})();

document.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') renderScene(currentSceneIdx + 1);
  if (e.key === 'ArrowLeft') renderScene(currentSceneIdx - 1);
  if (e.key === 'Escape') closeDrawer();
});
