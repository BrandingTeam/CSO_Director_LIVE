/* ============================================================
   BACKWALL SHOWCASE — LED 무대
   상태(state) → 장면 전환. 6960×1080 무대를 창 크기에 맞춰 확대(13920×2160 = 2배)
   ============================================================ */
(function () {
  const S = window.SHOWCASE;
  const params = new URLSearchParams(location.search);
  const PREVIEW = params.get('preview') === '1';
  const $ = (s) => document.querySelector(s);
  document.body.classList.toggle('pv', PREVIEW);

  const stage = $('#stage'), scenesEl = $('#scenes');
  function fit() {
    const k = Math.min(innerWidth / 6960, innerHeight / 1080);
    stage.style.transform = 'translate(' + ((innerWidth - 6960 * k) / 2) + 'px,' + ((innerHeight - 1080 * k) / 2) + 'px) scale(' + k + ')';
  }
  addEventListener('resize', fit); fit();

  const DUR = { fade: 1400, black: 1800, cut: 0 };
  let cur = null;            // { key, el }
  let wantKey;               // 마지막 요청 장면
  let busy = false, queued = null;

  function resolveStep(state) {
    const sec = S.sections[state.section | 0] || S.sections[0];
    return sec.steps[state.step | 0] || sec.steps[0];
  }

  function makeLayer(key) {
    const el = document.createElement('div');
    el.className = 'scene';
    const host = document.createElement('div');
    host.className = 'host';
    el.appendChild(host);
    if (key) { try { BWPlayer.mount(key, host); } catch (e) { console.error(e); } }
    return el;
  }

  function show(key, trans) {
    if (busy) { queued = { key, trans }; return; }
    if (cur && cur.key === key) return;
    const old = cur;
    const el = makeLayer(key);
    const mode = PREVIEW || !old ? 'cut' : (trans || 'fade');
    const d = DUR[mode] || 0;
    el.style.setProperty('--d', d + 'ms');
    scenesEl.appendChild(el);
    cur = { key, el };
    const done = () => {
      if (old) old.el.remove();
      busy = false;
      if (queued) { const q = queued; queued = null; show(q.key, q.trans); }
    };
    if (mode === 'cut') { el.classList.add('in'); done(); return; }
    busy = true;
    if (mode === 'black') {
      old.el.style.setProperty('--d', (d / 2) + 'ms'); old.el.classList.add('out');
      el.style.setProperty('--d', (d / 2) + 'ms');
      setTimeout(() => { requestAnimationFrame(() => el.classList.add('in')); }, d / 2);
    } else {
      requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in')));
    }
    setTimeout(done, d + 60);
  }

  function apply(state) {
    if (!state) return;
    const st = resolveStep(state);
    document.body.classList.toggle('guide', !!state.guide);
    $('#blackout').classList.toggle('on', !!state.blackout);
    const b = state.bright == null ? 100 : state.bright;
    $('#dim').style.opacity = String(Math.max(0, Math.min(1, 1 - b / 100)));
    wantKey = st.scene || null;
    show(wantKey, state.trans);
  }

  window.BWStage = { apply, PREVIEW, resolveStep };
})();
