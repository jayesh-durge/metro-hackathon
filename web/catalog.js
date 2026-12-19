const catalog = $('#catalog');
const category = $('select');
const modal = $('#explorer-modal');
let activeViewer = null;
let lastFocused = null;

category.value = new URLSearchParams(location.search).get('category') || '';

function closeExplorer() {
  if (activeViewer) {
    activeViewer.dispose();
    activeViewer = null;
  }
  modal.hidden = true;
  document.body.style.overflow = '';
  lastFocused?.focus();
}

async function openExplorer(item) {
  const meta = (window.CATALOG_3D_DATA || {})[item.id];
  if (!meta) return;
  lastFocused = document.activeElement;

  if (activeViewer) {
    activeViewer.dispose();
    activeViewer = null;
  }

  $('#explorer-title').textContent = item.partName;
  $('#explorer-category').textContent = item.category;
  $('#explorer-request').href = '/new.html?part=' + encodeURIComponent(item.id);
  $('#info-id').textContent = item.id;
  $('#info-supplier').textContent = item.supplier.name;
  $('#info-supplier').href = '/suppliers.html?id=' + encodeURIComponent(item.supplier.id);
  $('#info-distance').textContent = item.supplier.distanceKm + ' km away';
  $('#info-stock').textContent = item.quantity + ' in stock';
  $('#info-summary').textContent = meta.summary;
  $('#info-principle').textContent = meta.workingPrinciple;

  $('#info-specs').innerHTML = meta.specs
    .map(([k, v]) => `<div><dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd></div>`)
    .join('');

  const detailBox = $('#info-hotspot-detail');
  detailBox.hidden = true;
  detailBox.innerHTML = '';

  const chipsEl = $('#info-components');
  chipsEl.innerHTML = meta.hotspots
    .map((hs, idx) => `<button type="button" class="chip" data-key="${escapeHtml(hs.key)}"><span>${idx + 1}</span> ${escapeHtml(hs.label)}</button>`)
    .join('');

  const modeBtns = document.querySelectorAll('#explorer-modes [data-mode]');
  modeBtns.forEach(btn => {
    const m = btn.dataset.mode;
    btn.classList.toggle('active', m === 'normal');
    if (m === 'exploded') btn.hidden = !meta.supportsExploded;
    if (m === 'cutaway') btn.hidden = !meta.supportsCutaway;
  });

  const demoBtn = $('#explorer-demo-btn');
  demoBtn.textContent = meta.actionLabel || 'Animate';
  demoBtn.classList.remove('active');
  const rotateBtn = $('#explorer-rotate-btn');
  rotateBtn.classList.remove('active');

  const loading = $('#explorer-loading');
  const fallback = $('#explorer-fallback');
  const canvas = $('#explorer-canvas');
  loading.hidden = false;
  fallback.hidden = true;
  canvas.hidden = false;

  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  $('#explorer-close').focus();

  function showHotspotDetail(selectedKey) {
    chipsEl.querySelectorAll('.chip').forEach(c => c.classList.toggle('active', c.dataset.key === selectedKey));
    if (!selectedKey) {
      detailBox.hidden = true;
      return;
    }
    const hs = meta.hotspots.find(h => h.key === selectedKey);
    if (!hs) return;
    detailBox.hidden = false;
    detailBox.innerHTML = `<strong>${escapeHtml(hs.label)}</strong><p>${escapeHtml(hs.role)}</p><small class="muted">Spec: ${escapeHtml(hs.spec)}</small>`;
  }

  try {
    const { mountExplorer3D } = await import('/explorer-3d.js');
    if (modal.hidden) return;
    activeViewer = mountExplorer3D({
      canvas,
      hotspotLayer: $('#explorer-hotspots'),
      item,
      meta,
      onSelectHotspot(key) {
        const selected = activeViewer.selectHotspot(key);
        showHotspotDetail(selected);
      }
    });
    loading.hidden = true;

    chipsEl.onclick = e => {
      const chip = e.target.closest('.chip');
      if (!chip || !activeViewer) return;
      const selected = activeViewer.selectHotspot(chip.dataset.key);
      showHotspotDetail(selected);
    };

    modeBtns.forEach(btn => {
      btn.onclick = () => {
        if (!activeViewer) return;
        modeBtns.forEach(b => b.classList.toggle('active', b === btn));
        activeViewer.setMode(btn.dataset.mode);
      };
    });

    let demoOn = false;
    demoBtn.onclick = () => {
      if (!activeViewer) return;
      demoOn = !demoOn;
      demoBtn.classList.toggle('active', demoOn);
      activeViewer.setDemo(demoOn);
    };

    let autoRot = false;
    rotateBtn.onclick = () => {
      if (!activeViewer) return;
      autoRot = !autoRot;
      rotateBtn.classList.toggle('active', autoRot);
      activeViewer.setAutoRotate(autoRot);
    };

    $('#explorer-reset-btn').onclick = () => {
      if (!activeViewer) return;
      activeViewer.resetView();
      demoOn = false;
      demoBtn.classList.remove('active');
      modeBtns.forEach(b => b.classList.toggle('active', b.dataset.mode === 'normal'));
      showHotspotDetail(null);
    };
  } catch (err) {
    loading.hidden = true;
    canvas.hidden = true;
    fallback.hidden = false;
    const catIdx = categories.indexOf(item.category);
    fallback.innerHTML = `<div class="photo p${catIdx}"></div><p class="muted">3D WebGL preview unavailable in this browser. Showing reference image.</p>`;
  }
}

$('#explorer-close')?.addEventListener('click', closeExplorer);
$('#explorer-fs-btn')?.addEventListener('click', () => {
  const stage = $('#explorer-stage');
  if (!document.fullscreenElement) {
    stage.requestFullscreen?.().catch(() => {});
  } else {
    document.exitFullscreen?.().catch(() => {});
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !modal.hidden) closeExplorer();
});

api('catalog').then(({ parts }) => {
  function render() {
    const term = $('input').value.trim().toLowerCase();
    const shown = parts.filter(p => (!category.value || p.category === category.value) &&
      (p.partName + ' ' + p.supplier.name).toLowerCase().includes(term));
    $('[role=status]').textContent = shown.length + ' of ' + parts.length + ' parts';
    catalog.innerHTML = shown.map(p => `<article class="panel catalog-card">
      <button type="button" class="thumb-3d" data-explore="${escapeHtml(p.id)}" aria-label="Explore ${escapeHtml(p.partName)} in 3D">
        <span class="badge-3d">3D</span>
        <div class="photo p${categories.indexOf(p.category)}"></div>
      </button>
      <h2>${escapeHtml(p.partName)}</h2>
      <a href="/suppliers.html?id=${encodeURIComponent(p.supplier.id)}">${escapeHtml(p.supplier.name)}</a>
      <small>${p.supplier.distanceKm} km away · ${p.quantity} in stock</small>
      <div class="card-actions">
        <button type="button" class="btn explore-btn" data-explore="${escapeHtml(p.id)}">Explore 3D</button>
        <a class="btn secondary" href="/new.html?part=${encodeURIComponent(p.id)}">Request part ${icon('arrow')}</a>
      </div>
    </article>`).join('') || '<p>No parts match these filters.</p>';

    catalog.querySelectorAll('[data-explore]').forEach(el => {
      el.addEventListener('click', () => {
        const found = parts.find(p => p.id === el.dataset.explore);
        if (found) openExplorer(found);
      });
    });
  }
  category.onchange = $('input').oninput = render;
  render();
}).catch(error => loadError(catalog, error));
