const params = new URLSearchParams(location.search);
const list = $('#list');
const search = $('input');
const filter = $('select');
filter.value = params.get('filter') || '';
let selected = params.get('id');
let items = [];

function supplierRow(item, supplier) {
  const reply = item.responses.find(r => r.supplierId === supplier.id);
  const chosen = item.confirmedSupplierId === supplier.id;
  const quote = reply?.hasPart
    ? [reply.price == null ? 'Price pending' : '₹' + Number(reply.price), reply.etaMinutes && Number(reply.etaMinutes) + ' min'].filter(Boolean).join(' · ')
    : reply ? 'No stock' : 'Waiting';
  const control = chosen ? '<strong>Confirmed supplier</strong>' : reply?.hasPart && item.status !== 'confirmed'
    ? '<button data-supplier="' + escapeHtml(supplier.id) + '">Choose this supplier</button>' : '';
  return `<div class="supplier-row ${reply?.hasPart ? 'positive' : ''}">
    <div><a href="/suppliers.html?id=${encodeURIComponent(supplier.id)}">${escapeHtml(supplier.name)}</a><small>${Number(supplier.distanceKm)} km away · ${supplier.verified ? 'Verified' : 'Unverified'}</small></div>
    <span>${quote}</span>${control}</div>`;
}

function card(item) {
  const yes = item.responses.filter(r => r.hasPart).map(r => r.supplierId);
  const chosen = item.suppliers.find(s => s.id === item.confirmedSupplierId);
  const rank = s => s === chosen ? 2 : Number(yes.includes(s.id));
  const ordered = [...item.suppliers].sort((a,b) => rank(b) - rank(a));
  const date = new Date(item.createdAt).toLocaleString('en-IN', { dateStyle:'medium', timeStyle:'short' });
  const label = chosen?.name || (yes.length ? yes.length + (yes.length === 1 ? ' quote' : ' quotes') : 'No quotes yet');
  return `<details class="panel" data-id="${escapeHtml(item.id)}" ${selected === item.id ? 'open' : ''}>
    <summary><span><strong>${requestTitle(item)}</strong>
      <small>${escapeHtml(item.id)} · ${escapeHtml(item.urgency)} priority · ${date}</small></span>
      <span class="source">${escapeHtml(label)}</span>${statusLabel(item.status)}</summary>
    <div class="details">
      <ol class="progress">${['Sent','Quotes','Confirmed'].map((text,i) =>
        '<li ' + (i === (chosen ? 2 : yes.length ? 1 : 0) ? 'aria-current="step"' : '') + '>' + text + '</li>').join('')}</ol>
      <p>${escapeHtml(item.message)}</p>
      <p class="muted">${item.responses.length} of ${ordered.length} replied · ${Number(item.radiusKm)} km radius · ${item.simulateReplies ? 'Simulated' : 'Manual'} replies</p>
      ${!yes.length && item.status === 'searching' ? '<p>No matching quote yet. Refresh to check for more suppliers as the search expands.</p>' : ''}
      ${ordered.map(s => supplierRow(item, s)).join('')}
    </div></details>`;
}
function render() {
  const shown = items.filter(item => {
    const matches = !filter.value || filter.value === item.status ||
      (filter.value === 'open' && item.status !== 'confirmed') ||
      (filter.value === 'quotes' && item.responses.some(r => r.hasPart));
    return matches && (item.id + ' ' + item.message).toLowerCase().includes(search.value.trim().toLowerCase());
  });
  list.innerHTML = shown.map(card).join('') || '<div class="panel empty">' +
    (items.length ? 'No requests match these filters.' : 'No requests yet. <a href="/new.html">Request a part</a>') + '</div>';
  if (selected) list.querySelector('[open]')?.scrollIntoView({block:'nearest'});
}
async function refresh() {
  $('#refresh').disabled = true;
  try {
    items = await api('requests');
    render();
  } catch (error) { loadError(list, error); }
  finally { $('#refresh').disabled = false; }
}
search.oninput = filter.onchange = () => { selected = null; render(); };
$('#refresh').onclick = () => {
  selected = list.querySelector('[open]')?.dataset.id;
  refresh();
};
list.onclick = async event => {
  const button = event.target.closest('[data-supplier]');
  if (!button) return;
  button.disabled = true;
  selected = button.closest('details').dataset.id;
  try {
    await api('requests/' + encodeURIComponent(selected) + '/confirm', { supplierId: button.dataset.supplier });
    $('[role=status]').textContent = 'Supplier confirmed for ' + selected + '.';
    await refresh();
  } catch (error) {
    $('[role=status]').textContent = error.message;
    button.disabled = false;
  }
};
refresh();

// Keep open searches current without closing expanded rows or moving focus.
setInterval(async () => {
  if (document.hidden || !items.some(r => r.status !== 'confirmed') || list.querySelector('button:disabled')) return;
  const previous = items;
  try {
    const updated = await api('requests');
    if (items !== previous || JSON.stringify(updated) === JSON.stringify(items)) return;
    if (list.contains(document.activeElement)) {
      $('[role=status]').textContent = 'New activity available. Refresh to view updates.';
      return;
    }
    const opened = new Set([...list.querySelectorAll('[open]')].map(el => el.dataset.id));
    items = updated;
    selected = null;
    render();
    list.querySelectorAll('details').forEach(el => { el.open = opened.has(el.dataset.id); });
    $('[role=status]').textContent = 'Request activity updated.';
  } catch {
    $('[role=status]').textContent = 'Updates paused. Refresh to reconnect.';
  }
}, 30000);
