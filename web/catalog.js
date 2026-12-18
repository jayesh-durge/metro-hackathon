const catalog = $('#catalog');
const category = $('select');
category.value = new URLSearchParams(location.search).get('category') || '';
api('catalog').then(({ parts }) => {
  function render() {
    const term = $('input').value.trim().toLowerCase();
    const shown = parts.filter(p => (!category.value || p.category === category.value) &&
      (p.partName + ' ' + p.supplier.name).toLowerCase().includes(term));
    $('[role=status]').textContent = shown.length + ' of ' + parts.length + ' parts';
    catalog.innerHTML = shown.map(p => `<article class="panel">
      <div class="photo p${categories.indexOf(p.category)}"></div>
      <h2>${escapeHtml(p.partName)}</h2>
      <a href="/suppliers.html?id=${encodeURIComponent(p.supplier.id)}">${escapeHtml(p.supplier.name)}</a>
      <small>${p.supplier.distanceKm} km away · ${p.quantity} in stock</small>
      <a class="btn secondary" href="/new.html?part=${encodeURIComponent(p.id)}">Request part ${icon('arrow')}</a>
    </article>`).join('') || '<p>No parts match these filters.</p>';
  }
  category.onchange = $('input').oninput = render;
  render();
}).catch(error => loadError(catalog, error));
