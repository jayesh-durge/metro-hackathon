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

const accessRoot = $('.access');
const wavePath = $('.wave-path');

if (accessRoot && wavePath) {
  const ROWS = 24;
  const W = 1000;
  const H = 560;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let progress = accessRoot.dataset.mode === 'signin' ? 0 : 1;
  let phase = Math.random() * Math.PI * 2;
  let animId = 0;

  function rowOffsets(a) {
    const raw = Array.from({ length: ROWS + 1 }, (_, i) => Math.sin(a + i * 0.13));
    const lo = Math.min(...raw);
    const hi = Math.max(...raw);
    return raw.map(v => (hi === lo ? 0.5 : (v - lo) / (hi - lo)));
  }

  function renderWave(p, offsets, bowAmount) {
    const leftRatio = p <= 0.5 ? 0 : easeInOutCubic((p - 0.5) * 2);
    const rightRatio = p >= 0.5 ? 1 : 0.5 + easeInOutCubic(p * 2) * 0.5;
    const leftPts = [];
    const rightPts = [];

    for (let i = 0; i <= ROWS; i++) {
      const t = i / ROWS;
      const y = t * H;
      const sCurve = Math.sin(t * Math.PI) * 52 + (0.5 - t) * 56;
      const wave = (offsets[i] - 0.5) * bowAmount;

      const lx = leftRatio === 0 ? 0 : leftRatio * 500 - sCurve * (1 - (1 - leftRatio) * 0.3) + wave * (p > 0.5 ? 1 : 0);
      const rx = rightRatio === 1 ? W : rightRatio * 1000 - sCurve * (1 - rightRatio * 0.2) + wave * (p < 0.5 ? 1 : 0);

      leftPts.push([Math.max(0, Math.min(W, lx)), y]);
      rightPts.push([Math.max(0, Math.min(W, rx)), y]);
    }

    const d = [`M ${leftPts[0][0].toFixed(1)} 0`, `L ${rightPts[0][0].toFixed(1)} 0`];
    for (let i = 1; i < rightPts.length; i++) {
      d.push(`L ${rightPts[i][0].toFixed(1)} ${rightPts[i][1].toFixed(1)}`);
    }
    for (let i = leftPts.length - 1; i >= 0; i--) {
      d.push(`L ${leftPts[i][0].toFixed(1)} ${leftPts[i][1].toFixed(1)}`);
    }
    d.push('Z');
    wavePath.setAttribute('d', d.join(' '));
  }

  let offsets = rowOffsets(phase);
  renderWave(progress, offsets, 0);

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function switchMode(nextMode) {
    if (accessRoot.dataset.mode === nextMode) return;
    accessRoot.dataset.mode = nextMode;
    const isSignin = nextMode === 'signin';
    document.title = (isSignin ? 'Sign in' : 'Demo login') + ' · PartsSOS';
    history.replaceState(null, '', isSignin ? '/signin.html' : '/login.html');

    const target = isSignin ? 0 : 1;
    if (reducedMotion) {
      progress = target;
      renderWave(progress, offsets, 0);
      return;
    }

    cancelAnimationFrame(animId);
    const start = progress;
    const startTime = performance.now();
    const duration = 680;
    phase = Math.random() * Math.PI * 2;
    offsets = rowOffsets(phase);

    function frame(now) {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = easeInOutCubic(t);
      progress = start + (target - start) * eased;
      const bow = Math.sin(t * Math.PI) * 140;
      renderWave(progress, offsets, bow);
      if (t < 1) {
        animId = requestAnimationFrame(frame);
      } else {
        progress = target;
        renderWave(progress, offsets, 0);
      }
    }
    animId = requestAnimationFrame(frame);
  }

  document.querySelectorAll('[data-switch]').forEach(el => {
    el.addEventListener('click', event => {
      event.preventDefault();
      switchMode(el.dataset.switch);
    });
  });
}
