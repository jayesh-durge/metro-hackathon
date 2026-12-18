function enterDemo() {
  sessionStorage.setItem('parts-demo', 'active');
  location.replace('/dashboard.html');
}

$('#enter')?.addEventListener('click', enterDemo);
$('form')?.addEventListener('submit', event => {
  event.preventDefault();
  if ($('#email').value.trim().toLowerCase() !== 'demo@partssos.example' || $('#pin').value !== '6205') {
    $('[role=alert]').textContent = 'Use the sample email and PIN shown above.';
    return;
  }
  enterDemo();
});
