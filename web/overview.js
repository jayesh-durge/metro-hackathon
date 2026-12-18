async function overview() {
  const [requests, businesses] = await Promise.all([api('requests'), api('businesses')]);
  const suppliers = businesses.filter(b => b.type !== 'factory');
  const stats = [
    ['request', 'Open requests', requests.filter(r => r.status !== 'confirmed').length, 'requests.html?filter=open'],
    ['quote', 'Supplier quotes', requests.reduce((n,r) => n + r.responses.filter(q => q.hasPart).length, 0), 'requests.html?filter=quotes'],
    ['check', 'Confirmed', requests.filter(r => r.status === 'confirmed').length, 'requests.html?filter=confirmed'],
    ['supplier', 'Local suppliers', suppliers.length, 'suppliers.html']
  ];
  $('#metrics').innerHTML = stats.map(([symbol,label,value,href]) =>
    `<a href="/${href}"><span class="tile">${icon(symbol)}</span><span>${label}<strong>${value}</strong></span></a>`).join('');
  const total = requests.length;
  const counts = ['searching','matched','confirmed'].map(key => requests.filter(r => r.status === key).length);
  const percent = count => total ? count / total * 100 : 0;
  $('#breakdown').innerHTML = '<div class="donut" style="--a:' + percent(counts[0]) + '%;--b:' + percent(counts[0]+counts[1]) + '%"><b>' + total + '<small>Total</small></b></div>' +
    counts.map((count,i) => '<div class="row legend"><span>' + ['Searching','Match found','Confirmed'][i] + '</span><b>' + count + '</b></div>').join('');
  if (!total) $('.donut').style.background = 'var(--line)';
  $('#shortcuts').innerHTML = categories.map((c,i) => '<a href="/catalog.html?category=' + c + '"><span>' + c + 's</span><div class="photo p' + i + '"></div></a>').join('');
  $('.connection').textContent = 'Network online';
  $('.connection').classList.add('online');
  $('#recent').innerHTML = requests.slice(0,4).map(item =>
    `<a class="line" href="/requests.html?id=${encodeURIComponent(item.id)}">
      <span class="mono">${escapeHtml(item.id)}</span><strong>${requestTitle(item)}</strong>
      ${statusLabel(item.status)}${icon('arrow')}</a>`).join('') ||
    '<div class="empty">No requests yet. <a href="/new.html">Request your first part</a></div>';
}
overview().catch(error => {
  $('.connection').textContent = 'Network offline';
  loadError($('#recent'), error);
});
