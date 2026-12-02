/* BACKWALL 태블릿 콘솔 — 가로 1180×800(약 195 × 133mm 화면 비율) 기준 레이아웃을 화면에 꽉 맞춤 */
(function () {
  const W = 1180, H = 800;
  const app = document.getElementById('app');
  function fit() {
    const vw = (window.visualViewport && visualViewport.width) || innerWidth;
    const vh = (window.visualViewport && visualViewport.height) || innerHeight;
    const s = Math.min(vw / W, vh / H);
    app.style.width = (vw / s) + 'px';
    app.style.height = (vh / s) + 'px';
    app.style.transform = 'scale(' + s + ')';
    document.body.classList.toggle('portrait', vh > vw * 1.05);
  }
  fit();
  addEventListener('resize', fit);
  addEventListener('orientationchange', () => setTimeout(fit, 250));
  if (window.visualViewport) visualViewport.addEventListener('resize', fit);

  // 오른쪽 탭 (실시간 텍스트 / 방송 설정)
  const tabs = document.getElementById('ttabs');
  const panes = { text: document.getElementById('txp'), bg: document.getElementById('bgx'), fx: document.querySelector('.tright .fx') };
  function show(k) {
    tabs.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.tab === k));
    Object.keys(panes).forEach((n) => { panes[n].hidden = n !== k; });
    try { localStorage.setItem('backwall:ttab', k); } catch (e) { }
  }
  tabs.addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) show(b.dataset.tab); });
  let k0 = 'text'; try { k0 = localStorage.getItem('backwall:ttab') || 'text'; } catch (e) { }
  show(panes[k0] ? k0 : 'text');

  // 텍스트 입력 중 화면 키보드가 올라오면 입력칸이 보이게
  const msg = document.getElementById('txMsg');
  msg.addEventListener('focus', () => setTimeout(() => msg.scrollIntoView({ block: 'nearest' }), 300));
  // 두 번 탭 확대 방지
  let lastT = 0;
  document.addEventListener('touchend', (e) => { const n = Date.now(); if (n - lastT < 300 && !e.target.closest('textarea,input')) e.preventDefault(); lastT = n; }, { passive: false });
})();
