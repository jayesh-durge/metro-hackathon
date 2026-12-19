const form = $('#request-form');
const message = $('#message');
const alertBox = $('[role=alert]');
const review = $('#review');
const partId = new URLSearchParams(location.search).get('part');
const radius = $('#radius');
if (partId) {
  api('catalog').then(({ parts }) => {
    const part = parts.find(p => p.id === partId);
    if (!part || message.value) return;
    message.value = part.partName;
    radius.value = String([15,30,60].find(km => km >= part.supplier.distanceKm));
    $('#range').textContent = 'Listed by ' + part.supplier.name + ' · ' + part.supplier.distanceKm + ' km away';
  }).catch(error => { alertBox.textContent = error.message; });
}
message.oninput = () => { $('#range').textContent = ''; };
document.querySelectorAll('aside button').forEach(button => {
  button.onclick = () => {
    message.value = button.textContent;
    message.oninput();
    message.focus();
  };
});
function showReview(show) {
  $('.progress [aria-current]').removeAttribute('aria-current');
  $('.progress').children[show ? 1 : 0].setAttribute('aria-current', 'step');
  review.hidden = !show;
  form.hidden = show;
  $('aside').hidden = show;
  alertBox.textContent = '';
  (show ? $('#send') : message).focus();
}
$('#edit').onclick = () => showReview(false);
form.onsubmit = async event => {
  event.preventDefault();
  const text = message.value.trim();
  if (!text) {
    alertBox.textContent = 'Enter a part description.';
    return;
  }
  form.querySelector('button').disabled = true;
  try {
    const part = await api('requests/preview', { message: text });
    if (message.value.trim() !== text) return;
    $('#original').textContent = text;
    const fields = {
      Part: part.partText, Quantity: part.quantity ?? 1, Priority: part.urgency,
      Deadline: part.requestedDeadline, Model: part.partNumber, Brand: part.brand, Radius: radius.value + ' km'
    };
    $('dl').innerHTML = Object.entries(fields).filter(([,v]) => v != null)
      .map(([key,v]) => '<dt>' + key + '</dt><dd>' + escapeHtml(v) + '</dd>').join('');
    $('#clarify').textContent = part.clarificationQuestion || '';
    showReview(true);
  } catch (error) { alertBox.textContent = error.message; }
  finally { form.querySelector('button').disabled = false; }
};
$('#send').onclick = async () => {
  $('#send').disabled = $('#edit').disabled = true;
  try {
    const result = await api('requests', { message: message.value.trim(), radiusKm: Number(radius.value), simulateReplies: true });
    location.assign('/requests.html?id=' + encodeURIComponent(result.id));
  } catch (error) {
    alertBox.textContent = error.message;
    $('#send').disabled = $('#edit').disabled = false;
  }
};
