const $ = (selector) => document.querySelector(selector);
const form = $('#request-form');
const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
async function api(path, options = {}) {
  const response = await fetch('/api' + path, { headers: { 'Content-Type': 'application/json' }, ...options });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Request failed');
  return data;
}
async function refresh() {
  const [requests, businesses] = await Promise.all([api('/requests'), api('/businesses')]);
  const suppliers = businesses.filter((business) => business.type !== 'factory');
  $('#metric-open').textContent = requests.filter((item) => item.status !== 'confirmed').length;
  $('#metric-matches').textContent = requests.reduce((sum, item) => sum + item.responses.filter((response) => response.hasPart).length, 0);
  $('#metric-suppliers').textContent = suppliers.length;
  $('#coverage-count').textContent = suppliers.length + ' listed';
  $('#supplier-list').innerHTML = suppliers.map((supplier) => '<span class="supplier-chip">' + escapeHtml(supplier.name) + (supplier.verified ? ' <b>✓</b>' : '') + '</span>').join('');
  renderRequests(requests);
}
function renderRequests(requests) {
  const root = $('#requests-list');
  if (!requests.length) {
    root.innerHTML = '<div class="empty-state"><span>⌁</span><strong>Nothing in motion yet</strong><p>Create a request to start the local supplier search.</p></div>';
    return;
  }
  root.innerHTML = requests.map((item) => {
    const replies = item.suppliers.map((supplier) => {
      const response = item.responses.find((entry) => entry.supplierId === supplier.id);
      const controls = response
        ? '<span class="reply-value">' + (response.hasPart ? 'YES · ₹' + escapeHtml(response.price || '—') + ' · ' + escapeHtml(response.etaMinutes || '—') + 'm' : 'NO STOCK') + '</span>'
        : '<span class="response-actions"><button class="yes" data-action="reply" data-id="' + escapeHtml(item.id) + '" data-supplier="' + escapeHtml(supplier.id) + '" data-has="true">Yes</button><button data-action="reply" data-id="' + escapeHtml(item.id) + '" data-supplier="' + escapeHtml(supplier.id) + '" data-has="false">No</button></span>';
      return '<div class="supplier-row"><span>' + escapeHtml(supplier.name) + '<small>' + escapeHtml(supplier.distanceKm) + ' km away' + (supplier.verified ? ' · verified' : '') + '</small></span>' + controls + '</div>';
    }).join('');
    const canConfirm = item.responses.some((entry) => entry.hasPart);
    const confirm = canConfirm && item.status !== 'confirmed' ? '<button class="confirm-button" data-action="confirm" data-id="' + escapeHtml(item.id) + '">Confirm nearest Yes</button>' : '';
    return '<article class="request-card"><div class="card-top"><div><div class="part-title">' + escapeHtml(item.partText) + '</div><div class="request-meta">' + escapeHtml(item.id) + ' · ' + escapeHtml(item.urgency) + ' · ' + escapeHtml(new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })) + '</div></div><span class="status ' + escapeHtml(item.status) + '">' + escapeHtml(item.status) + '</span></div><details class="supplier-replies"><summary>Pinged ' + item.suppliers.length + ' nearby suppliers · ' + item.responses.length + ' replied</summary>' + replies + '</details>' + confirm + '</article>';
  }).join('');
}
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true; $('#form-error').textContent = '';
  try {
    await api('/requests', { method: 'POST', body: JSON.stringify({ message: $('#part-message').value }) });
    form.reset(); await refresh();
  } catch (error) { $('#form-error').textContent = error.message; }
  finally { button.disabled = false; }
});
$('#requests-list').addEventListener('click', async (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  button.disabled = true;
  try {
    if (button.dataset.action === 'reply') {
      const hasPart = button.dataset.has === 'true';
      await api('/requests/' + encodeURIComponent(button.dataset.id) + '/responses', { method: 'POST', body: JSON.stringify({ supplierId: button.dataset.supplier, hasPart, price: hasPart ? 450 : null, etaMinutes: hasPart ? 30 : null }) });
    } else {
      const requests = await api('/requests');
      const item = requests.find((request) => request.id === button.dataset.id);
      const yes = item.responses.find((response) => response.hasPart);
      await api('/requests/' + encodeURIComponent(item.id) + '/confirm', { method: 'POST', body: JSON.stringify({ supplierId: yes.supplierId }) });
    }
    await refresh();
  } catch (error) { window.alert(error.message); button.disabled = false; }
});
refresh().catch((error) => { $('#requests-list').innerHTML = '<div class="empty-state"><strong>Could not reach the demo server</strong><p>' + escapeHtml(error.message) + '</p></div>'; });
