const $ = selector => document.querySelector(selector);
const categories = ['bearing','belt','sensor','valve'];
const icons = {
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  box: 'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M7 5l9 5',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l4 2',
  menu: 'M3 6h18M3 12h18M3 18h18',
  pin: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0 M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  arrow: 'M4 12h16m-7-7 7 7-7 7',
  request: 'M9 5H5v16h14V5h-4M9 3h6v4H9zM9 12h6m-6 4h4',
  quote: 'M4 4h16v13H9l-5 4zM8 9h8m-8 4h5',
  supplier: 'M3 21V10l6 3V9l6 4 1-10h4l1 18zM7 17h1m3 0h1m3 0h1',
  check: 'M21 12a9 9 0 1 1-9-9 9 9 0 0 1 9 9M8 12l3 3 5-6',
  plus: 'M5 12h14M12 5v14',
  user: 'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0',
  tool: 'M21 7a6 6 0 0 1-8 6l-8 8-3-3 8-8a6 6 0 0 1 7-8l-4 4 4 4z'
};
function icon(name) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + icons[name] + '"/></svg>';
}

function escapeHtml(value) {
  const span = document.createElement('span');
  span.textContent = value ?? '';
  return span.innerHTML.replaceAll('"', '&quot;');
}

async function api(path, body) {
  const base = (window.PARTS_API_URL || '').replace(/\/$/, '');
  const response = await fetch(base + '/api/' + path, body === undefined ? {} : {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Request failed. Please try again.');
  return data;
}

function header() {
  const workspace = {
    '/dashboard.html': ['Dashboard','grid'], '/new.html': ['New request','plus'],
    '/requests.html': ['Requests','request'], '/catalog.html': ['Catalogue','box'],
    '/suppliers.html': ['Suppliers','supplier']
  };
  const current = location.pathname;
  const inside = !!workspace[current];
  document.body.classList.toggle('workspace', inside);
  document.body.classList.toggle('landing', ['/', '/index.html'].includes(current));
  const pages = inside ? workspace : {
    '/catalog.html':['Catalogue'], '/suppliers.html':['Suppliers'], '/#how':['How it works'], '/dashboard.html':['Dashboard'], '/simulation.html':['3D Metro Simulation']
  };
  const links = Object.entries(pages).map(([href,[label,symbol]]) =>
    '<a href="' + href + '" ' + (current === href ? 'aria-current="page"' : '') + '>' +
    (symbol ? icon(symbol) : '') + label + '</a>').join('');
  const account = sessionStorage.getItem('parts-demo')
    ? '<span class="inline">' + icon('user') + ' Demo user</span><button id="logout">Sign out</button>'
    : '<a href="/signin.html">Sign in</a><a class="btn" href="/login.html">Demo login ' + icon('arrow') + '</a>';
  $('header').innerHTML = `<div class="wrap top">
    <a class="brand" href="/" aria-label="PartsSOS home"><svg aria-hidden="true" viewBox="0 0 40 40">
      <circle cx="20" cy="20" r="18" stroke-width="3"/><circle cx="20" cy="20" r="12" stroke-width="6" stroke-dasharray="4 5.425" stroke-linecap="butt"/>
      <circle cx="20" cy="20" r="7" stroke-width="3"/></svg>Parts<span>SOS</span></a>
    <button id="menu" aria-label="Menu" aria-controls="navigation" aria-expanded="false">${icon("menu")}</button>
    <nav id="navigation" aria-label="Main">${links}</nav><div class="account">${account}</div></div>`;
  $('#menu').onclick = () => {
    const expanded = $('header').classList.toggle('expanded');
    $('#menu').setAttribute('aria-expanded', String(expanded));
  };
  $('nav').onclick = () => { if ($('header').classList.contains('expanded')) $('#menu').click(); };
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && $('header').classList.contains('expanded')) {
      $('#menu').click();
      $('#menu').focus();
    }
  });
  if (!inside) $('footer .row').insertAdjacentHTML('beforeend',
    '<div class="inline"><a href="/catalog.html">Parts</a><a href="/suppliers.html">Suppliers</a><a href="/dashboard.html">Dashboard</a></div>');
  $('#logout')?.addEventListener('click', () => {
    sessionStorage.removeItem('parts-demo');
    location.assign('/');
  });
}
header();
window.addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
document.querySelectorAll('[data-icon]').forEach(el => el.outerHTML = icon(el.dataset.icon));

function statusLabel(status) {
  const labels = { searching: 'Searching', matched: 'Match found', confirmed: 'Confirmed' };
  return '<span class="badge ' + status + '">' + labels[status] + '</span>';
}

function requestTitle(item) {
  return escapeHtml((item.quantity ? item.quantity + ' × ' : '') + (item.partText || item.message));
}

function loadError(container, error) {
  container.innerHTML = '<div class="empty" role="alert">' + escapeHtml(error.message) +
    ' <button type="button">Try again</button></div>';
  container.querySelector('button').onclick = () => location.reload();
}
