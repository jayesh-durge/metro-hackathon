const directory = $('#directory');
let selected = new URLSearchParams(location.search).get('id');
api('catalog').then(({ origin, parts }) => {
  const suppliers = [...new Map(parts.map(p => [p.supplier.id, p.supplier])).values()]
    .sort((a,b) => a.distanceKm - b.distanceKm);

  function render() {
    const query = $('input').value.trim().toLowerCase();
    const type = $('select').value;
    const shown = suppliers.filter(s => (!type || s.type === type) && s.name.toLowerCase().includes(query));
    const active = shown.find(s => s.id === selected) || shown[0];
    $('[role=status]').textContent = shown.length + ' of ' + suppliers.length + ' suppliers · Nearest first';
    $('.locator').hidden = !active;
    directory.innerHTML = shown.map(s => `<button class="supplier-link" aria-pressed="${active === s}" data-id="${escapeHtml(s.id)}">
      <span class="tile">${icon(s.type === 'dealer' ? 'supplier' : 'tool')}</span>
      <span>${escapeHtml(s.name)}<small>${s.type === 'dealer' ? 'Dealer' : 'Repair shop'} · ${s.verified ? 'Verified' : 'Unverified'}</small></span>
      <span>${s.distanceKm} km</span></button>`).join('') || '<p>No suppliers match these filters.</p>';
    if (!active) return;
    $('#map').innerHTML = '<span class="origin" title="Demo factory"></span>' + shown.map(s => {
      // Compress long distances so nearby pins stay individually selectable.
      const dx = (s.location.lng - origin.lng) * Math.cos(origin.lat * Math.PI / 180);
      const dy = origin.lat - s.location.lat;
      const scale = 42 * Math.sqrt(s.distanceKm / 24) / (Math.hypot(dx, dy) || 1);
      const x = 50 + dx * scale;
      const y = 50 + dy * scale;
      return `<button aria-label="${escapeHtml(s.name)}" title="${escapeHtml(s.name)}" data-id="${escapeHtml(s.id)}"
        class="point" aria-pressed="${active === s}" style="left:${x}%;top:${y}%">${icon('pin')}</button>`;
    }).join('');
    $('#profile').innerHTML = `<h3>${escapeHtml(active.name)}</h3>
      <small>${active.distanceKm} km from factory · ${active.verified ? 'Verified' : 'Unverified'} demo supplier</small>` +
      parts.filter(p => p.supplier.id === active.id).map(p =>
        `<p>${escapeHtml(p.partName)} · ${p.quantity} in stock</p>
        <a class="btn" href="/new.html?part=${encodeURIComponent(p.id)}">Request part ${icon('arrow')}</a>`).join('');
  }
  $('.supplier-grid').onclick = event => {
    const button = event.target.closest('button[data-id]');
    if (!button) return;
    const parent = button.parentElement;
    selected = button.dataset.id;
    history.replaceState(null, '', '?id=' + encodeURIComponent(selected));
    render();
    parent.querySelector('[aria-pressed=true]').focus({preventScroll:true});
    if (matchMedia('(max-width: 900px)').matches) $('#profile').scrollIntoView({block:'nearest'});
  };
  $('input').oninput = $('select').onchange = render;
  render();
}).catch(error => loadError(directory, error));
