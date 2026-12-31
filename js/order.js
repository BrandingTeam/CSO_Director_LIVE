/* 카메라 오더 화면 (1920×1080) — 지금 카메라 하나만 크게
   · → / Space / PageDown / 화면 오른쪽 클릭: 다음   · ← / PageUp / 화면 왼쪽 클릭: 이전   · Home: 처음   · F: 전체 화면
   · 여러 화면에서 열어도 같은 단계 (state.cam) */
(function () {
  const $ = (s) => document.querySelector(s);
  const S = window.CAMCUES || [];
  const SHOTS = {
    '1. 메인 정면(2인)': { name: '메인 정면', sub: '', c: '#f2c14e' },
    '2-1. 클로즈업(디렉터)': { name: '클로즈업', sub: '디렉터', c: '#ff6a5c' },
    '2-2. 클로즈업(해달)': { name: '클로즈업', sub: '해달', c: '#c38bff' },
    '3. 메인 풀샷': { name: '메인 풀샷', sub: '', c: '#5aa9ff' },
    '4. OAP': { name: 'OAP', sub: '', c: '#3fe0c5' }
  };
  function fit() { const k = Math.min(innerWidth / 1920, innerHeight / 1080), st = $('#stage'); st.style.transform = 'scale(' + k + ')'; st.style.left = (innerWidth - 1920 * k) / 2 + 'px'; st.style.top = (innerHeight - 1080 * k) / 2 + 'px'; }
  addEventListener('resize', fit); fit();
  let sync = null, state = null, shown = -1;
  const idx = () => Math.max(0, Math.min(S.length - 1, +((state && state.cam && state.cam.i) || 0)));
  function render() {
    const i = idx(), sh = SHOTS[S[i] && S[i].shot] || { name: '—', sub: '', c: '#888' };
    $('#stage').style.setProperty('--c', sh.c);
    $('#name').textContent = sh.name; $('#name').className = sh.name.length > 3 ? 'm' : '';
    $('#sub').textContent = sh.sub;
    $('#cnt').textContent = (i + 1) + ' / ' + S.length;
    if (shown !== -1 && shown !== i) { const e = $('#shot'); e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); }
    shown = i;
  }
  let lastTap = 0;
  function go(i) {
    if (!sync) return; const now = Date.now(); if (now - lastTap < 250) return; lastTap = now;
    i = Math.max(0, Math.min(S.length - 1, i)); if (i === idx()) return;
    state = Object.assign({}, state, { cam: { i, at: now } }); render();
    sync.update({ cam: { i, at: now } });
  }
  addEventListener('keydown', (e) => {
    if (['ArrowRight', 'PageDown', ' ', 'Enter'].indexOf(e.key) >= 0) { e.preventDefault(); go(idx() + 1); }
    else if (['ArrowLeft', 'PageUp', 'Backspace'].indexOf(e.key) >= 0) { e.preventDefault(); go(idx() - 1); }
    else if (e.key === 'Home') { e.preventDefault(); go(0); }
    else if (e.key === 'f' || e.key === 'F') { if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => { }); else document.exitFullscreen(); }
  });
  addEventListener('click', (e) => go(idx() + (e.clientX > innerWidth / 2 ? 1 : -1)));
  Sync.connect('order').then((s) => { sync = s; window.__sync = s; s.onState((st) => { state = st; render(); }); });
  render();
})();
