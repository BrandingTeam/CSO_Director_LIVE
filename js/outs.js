/* ============================================================
   하단 LED(데스크 앞면 960×540) · OAP LED(1920×1080) 출력
   led.html?out=bottom  /  led.html?out=oap
   메인 라운지 장면을 그 출력 크기로 잘라(뷰) 보여줌. 켜기/끄기 · 뷰 선택은 관리자 "LED 출력" 패널에서.
   ============================================================ */
(function () {
  const S = window.SHOWCASE;
  const params = new URLSearchParams(location.search);
  const OUT = params.get('out') || 'main';
  const PREVIEW = params.get('preview') === '1';
  if (OUT === 'main') { window.BWOut = null; return; }
  const cfg = (S.outputs || {})[OUT] || { w: 1920, h: 1080 };
  const W = cfg.w, H = cfg.h;
  const DEF_VIEW = OUT === 'bottom' ? 'wood' : 'city';
  const $ = (s) => document.querySelector(s);
  document.body.classList.add('out-' + OUT); if (PREVIEW) document.body.classList.add('pv');
  const stage = $('#stage');
  stage.style.width = W + 'px'; stage.style.height = H + 'px';
  stage.querySelectorAll(':scope > *').forEach((n) => { n.style.width = W + 'px'; n.style.height = H + 'px'; });
  const guide = $('#guide'); if (guide) guide.remove();
  function fit() {
    const k = Math.min(innerWidth / W, innerHeight / H);
    stage.style.transform = 'translate(' + ((innerWidth - W * k) / 2) + 'px,' + ((innerHeight - H * k) / 2) + 'px) scale(' + k + ')';
  }
  addEventListener('resize', fit); fit();

  // 라운지 장면을 6960×1080 그대로 붙이고, 뷰 사각형만큼 확대·이동해서 보여줌
  const box = document.createElement('div'); box.className = 'ovbox';
  box.style.cssText = 'position:absolute;left:0;top:0;width:' + W + 'px;height:' + H + 'px;overflow:hidden;opacity:0;transition:opacity 1s ease';
  const host = document.createElement('div'); host.className = 'ovhost';
  host.style.cssText = 'position:absolute;left:0;top:0;width:6960px;height:1080px;transform-origin:0 0;transition:transform 1.6s cubic-bezier(.45,0,.2,1)';
  box.appendChild(host);
  $('#scenes').appendChild(box);
  const QUAL = { high: 1, balanced: 0.7, light: 0.45 };
  let mounted = false, quality = null;
  function mount(q) {
    quality = q;
    try { BWPlayer.mount('Lounge', host, { density: PREVIEW ? 0.3 : (QUAL[q] || 0.7), bgRate: PREVIEW ? 12 : 24 }); mounted = true; } catch (e) { console.error(e); }
  }
  let curView = null;
  function setView(id, instant) {
    const v = (S.views || []).find((x) => x.id === id) || (S.views || []).find((x) => x.id === DEF_VIEW);
    curView = v.id;
    if (!v.rect) { box.style.opacity = '0'; return; }
    const [x, y, w, h] = v.rect;
    const k = Math.max(W / w, H / h);
    if (instant) host.style.transition = 'none';
    host.style.transform = 'scale(' + k.toFixed(5) + ') translate(' + (-x) + 'px,' + (-y) + 'px)';
    if (instant) { void host.offsetWidth; host.style.transition = ''; }
    box.style.opacity = '1';
  }
  function apply(state) {
    if (!state) return;
    const o = (state.outs || {})[OUT] || {};
    const q = QUAL[state.quality] ? state.quality : 'balanced';
    if (!mounted || q !== quality) mount(q);
    const view = o.view || DEF_VIEW;
    if (view !== curView) setView(view, curView === null);
    $('#blackout').classList.toggle('on', o.on === false);
    const b = o.bright == null ? 100 : o.bright;
    $('#dim').style.opacity = String(Math.max(0, Math.min(1, 1 - b / 100)));
  }
  window.BWOut = { apply, OUT, PREVIEW };
})();
