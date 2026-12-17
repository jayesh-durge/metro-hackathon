const $ = (selector) => document.querySelector(selector);
const form = $('#request-form');
const messageField = $('#part-message');
const review = $('#request-review');
const actionButtons = new Set();

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

async function api(path, options = {}) {
  let response;
  try {
    response = await fetch('/api' + path, {
      ...options,
      headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers }
    });
  } catch {
    throw new Error('Cannot reach the PartsSOS demo server. Check that it is running and try again.');
  }
  let data;
  try { data = await response.json(); }
  catch { throw new Error('The server returned an unreadable response. Please try again.'); }
  if (!response.ok) throw new Error(data.error || 'The request could not be completed. Please try again.');
  return data;
}

function setActivity(message = '', kind = 'success') {
  const region = $('#activity-message');
  region.textContent = message;
  region.className = 'activity-message ' + kind;
  region.hidden = !message;
}

function setNetwork(connected, text) {
  const node = $('#network-status');
  node.innerHTML = connected
    ? '<i aria-hidden="true"></i> ' + escapeHtml(text || 'Ready')
    : '<i class="offline" aria-hidden="true"></i> ' + escapeHtml(text || 'Unavailable');
  node.classList.toggle('offline-text', !connected);
}

async function refresh() {
  const [requests, businesses] = await Promise.all([api('/requests'), api('/businesses')]);
  const suppliers = businesses.filter((business) => business.type !== 'factory');
  const affirmativeReplies = requests.reduce((sum, item) => sum + item.responses.filter((response) => response.hasPart).length, 0);
  $('#metric-open').textContent = requests.filter((item) => item.status !== 'confirmed').length;
  $('#metric-matches').textContent = affirmativeReplies;
  $('#metric-suppliers').textContent = suppliers.length;
  $('#coverage-count').textContent = suppliers.length + ' listed';
  $('#supplier-list').innerHTML = suppliers.length
    ? suppliers.map((supplier) => '<span class="supplier-chip">' + escapeHtml(supplier.name) + (supplier.verified ? ' <b aria-label="Verified">✓</b>' : ' <span class="unverified-label">sample</span>') + '</span>').join('')
    : '<span class="muted">No suppliers are available in this demo.</span>';
  renderRequests(requests);
  setNetwork(true, 'Ready');
}

function renderRequests(requests) {
  const root = $('#requests-list');
  root.setAttribute('aria-busy', 'false');
  if (!requests.length) {
    root.innerHTML = '<div class="empty-state"><span aria-hidden="true">⌁</span><strong>Nothing in motion yet</strong><p>Start with a part description. Nearby sample suppliers will appear here.</p></div>';
    return;
  }
  root.innerHTML = requests.map((item) => {
    const suppliers = Array.isArray(item.suppliers) ? item.suppliers : [];
    const responses = Array.isArray(item.responses) ? item.responses : [];
    const rows = suppliers.map((supplier) => {
      const response = responses.find((entry) => entry.supplierId === supplier.id);
      let replyControl;
      if (response) {
        const quote = response.hasPart
          ? '<span class="reply-value">YES · ' + (response.price == null ? 'price pending' : '₹' + escapeHtml(response.price)) + (response.etaMinutes == null ? '' : ' · ' + escapeHtml(response.etaMinutes) + ' min') + '</span>'
          : '<span class="reply-value no-stock">NO STOCK</span>';
        const confirm = response.hasPart && item.status !== 'confirmed'
          ? '<button class="confirm-button" data-action="confirm" data-id="' + escapeHtml(item.id) + '" data-supplier="' + escapeHtml(supplier.id) + '">Choose this supplier</button>'
          : '';
        const selected = item.status === 'confirmed' && item.confirmedSupplierId === supplier.id
          ? '<span class="selected-match">Confirmed supplier</span>' : '';
        replyControl = '<span class="reply-result">' + quote + confirm + selected + '</span>';
      } else if (item.status === 'confirmed') {
        replyControl = '<span class="muted">No reply</span>';
      } else {
        replyControl = '<span class="response-actions"><button class="yes" data-action="reply" data-id="' + escapeHtml(item.id) + '" data-supplier="' + escapeHtml(supplier.id) + '" data-has="true" aria-label="Simulate a yes reply from ' + escapeHtml(supplier.name) + '">Yes</button><button data-action="reply" data-id="' + escapeHtml(item.id) + '" data-supplier="' + escapeHtml(supplier.id) + '" data-has="false" aria-label="Simulate a no reply from ' + escapeHtml(supplier.name) + '">No</button></span>';
      }
      return '<div class="supplier-row"><span class="supplier-identity">' + escapeHtml(supplier.name) + '<small>' + formatDistance(supplier.distanceKm) + ' away · ' + (supplier.verified ? 'verified' : 'unverified sample') + '</small></span>' + replyControl + '</div>';
    }).join('');
    const statusLabel = item.status === 'matched' ? 'Match found' : item.status;
    const opened = responses.length ? ' open' : '';
    const replyLabel = responses.length + ' of ' + suppliers.length + ' replied';
    const confirmedSupplier = item.status === 'confirmed'
      ? suppliers.find((supplier) => supplier.id === item.confirmedSupplierId) : null;
    const confirmation = confirmedSupplier
      ? '<div class="confirmed-banner"><span class="confirmed-check" aria-hidden="true">✓</span><div><strong>Supplier selected</strong><span>' + escapeHtml(confirmedSupplier.name) + ' · ' + formatDistance(confirmedSupplier.distanceKm) + ' away</span></div></div>' : '';
    return '<article class="request-card"><div class="card-top"><div class="request-main"><div class="part-title">' + escapeHtml(formatPartTitle(item.partText || item.message)) + '</div><div class="request-meta">' + escapeHtml(item.id) + ' · ' + escapeHtml(item.urgency || 'normal') + ' priority · ' + escapeHtml(formatTime(item.createdAt)) + '</div></div><span class="status ' + escapeHtml(item.status) + '">' + escapeHtml(statusLabel) + '</span></div>' + confirmation + '<details class="supplier-replies"' + opened + '><summary>Nearby suppliers <span>' + escapeHtml(replyLabel) + '</span></summary><p class="simulation-note">Demo controls simulate supplier replies. No messages are sent.</p>' + (rows || '<p class="muted">No suppliers are in range for this request.</p>') + '</details></article>';
  }).join('');
}

function formatPartTitle(value) {
  return String(value || 'Part request')
    .replace(/(?:,\s*){2,}/g, ', ')
    .replace(/[,;]\s*(?:need|needed|require|required|asap|urgent|within)\b.*$/i, '')
    .replace(/[\s,;]+$/, '') || 'Part details need clarification';
}

function formatDistance(value) {
  const distance = Number(value);
  return Number.isFinite(distance) ? distance + ' km' : 'Distance unavailable';
}

function formatTime(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'just now' : date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function startReview() {
  const message = messageField.value.trim();
  $('#form-error').textContent = '';
  if (!message) {
    $('#form-error').textContent = 'Add a part name or description before continuing.';
    messageField.focus();
    return false;
  }
  const preview = previewIntake(message);
  $('#preview-part').textContent = formatPartTitle(preview.partText);
  $('#preview-urgency').textContent = preview.urgency === 'urgent' ? 'Urgent · detected from your message' : 'Standard · no urgent wording detected';
  $('#preview-urgency').className = preview.urgency === 'urgent' ? 'urgent-text' : '';
  $('#review-message').textContent = message;
  review.hidden = false;
  messageField.disabled = true;
  $('#review-button').disabled = true;
  $('#send-request').focus();
  return true;
}

// Mirrors the deterministic offline adapter in ai/intake.js for pre-send readback.
function previewIntake(message) {
  const urgency = /urgent|line down|stopped|shutdown|asap|2 hours/i.test(message) ? 'urgent' : 'normal';
  const partText = message.replace(/(?:line|machine)\s*\d+\s*(?:is\s*)?(?:down|stopped)?/ig, '').trim();
  return { partText: partText || message, urgency };
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  startReview();
});

$('#edit-request').addEventListener('click', () => {
  review.hidden = true;
  messageField.disabled = false;
  $('#review-button').disabled = false;
  messageField.focus();
});

$('#send-request').addEventListener('click', async (event) => {
  const button = event.currentTarget;
  button.disabled = true;
  $('#form-error').textContent = '';
  try {
    await api('/requests', { method: 'POST', body: JSON.stringify({ message: messageField.value.trim() }) });
    form.reset();
    messageField.disabled = false;
    $('#review-button').disabled = false;
    review.hidden = true;
    setActivity('Request sent to nearby demo suppliers. Record their sample replies below.', 'success');
    await refresh();
    $('#activity-heading').scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (error) {
    $('#form-error').textContent = error.message;
    review.hidden = false;
    setNetwork(false, 'Unavailable');
  } finally {
    button.disabled = false;
  }
});

$('#requests-list').addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button || actionButtons.has(button)) return;
  actionButtons.add(button);
  button.disabled = true;
  setActivity('Saving supplier update…', 'loading');
  try {
    if (button.dataset.action === 'reply') {
      const hasPart = button.dataset.has === 'true';
      await api('/requests/' + encodeURIComponent(button.dataset.id) + '/responses', {
        method: 'POST',
        body: JSON.stringify({ supplierId: button.dataset.supplier, hasPart, price: hasPart ? 450 : null, etaMinutes: hasPart ? 30 : null })
      });
      setActivity(hasPart ? 'Sample Yes reply recorded: ₹450 · 30 min ETA.' : 'Sample No reply recorded.', 'success');
    } else if (button.dataset.action === 'confirm') {
      await api('/requests/' + encodeURIComponent(button.dataset.id) + '/confirm', {
        method: 'POST', body: JSON.stringify({ supplierId: button.dataset.supplier })
      });
      setActivity('Supplier confirmed. The request now has a selected match.', 'success');
    }
    await refresh();
  } catch (error) {
    setActivity(error.message, 'error');
    button.disabled = false;
  } finally {
    actionButtons.delete(button);
  }
});

async function initialize() {
  setNetwork(false, 'Connecting');
  $('#requests-list').setAttribute('aria-busy', 'true');
  try {
    await refresh();
  } catch (error) {
    setNetwork(false, 'Unavailable');
    $('#coverage-count').textContent = 'Unavailable';
    $('#supplier-list').innerHTML = '<span class="muted">Could not load demo suppliers.</span>';
    $('#requests-list').setAttribute('aria-busy', 'false');
    $('#requests-list').innerHTML = '<div class="empty-state error-state"><strong>Could not connect to PartsSOS</strong><p>' + escapeHtml(error.message) + '</p><button type="button" class="secondary-button" id="retry-load">Try again</button></div>';
  }
}

$('#requests-list').addEventListener('click', (event) => {
  if (event.target.closest('#retry-load')) initialize();
});

initialize();
