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

  /* ---------- 실시간 텍스트 ---------- */
  const textEl = $('#textLayer');
  let txN = -1, txCur = null, txHoldT = 0;
  const COLORS = { white: ['#ffffff', 'rgba(255,255,255,.55)'], mint: ['#c9fff0', 'rgba(70,240,200,.8)'], red: ['#ffe1dc', 'rgba(255,60,40,.85)'], gold: ['#fff0c8', 'rgba(255,175,50,.8)'], blue: ['#e0ecff', 'rgba(90,150,255,.85)'] };
  const SIZES = { S: 120, M: 200, L: 300 };
  function txOut(node) {
    if (!node) return;
    node.classList.add('out');
    setTimeout(() => node.remove(), 900);
  }
  function txBuild(tx) {
    const box = document.createElement('div');
    box.className = 'tx pos-' + (tx.pos || 'C') + ' st-' + (tx.style || 'cinematic');
    const c = COLORS[tx.color] || COLORS.white;
    box.style.setProperty('--c', c[0]); box.style.setProperty('--g', c[1]);
    box.style.setProperty('--fs', (SIZES[tx.size] || SIZES.M) + 'px');
    const lines = String(tx.msg).split('\n');
    let i = 0;
    const mk = (cls) => {
      const w = document.createElement('div'); w.className = cls;
      lines.forEach((ln, li) => {
        const line = document.createElement('div'); line.className = 'ln';
        Array.from(ln).forEach((ch) => {
          const sp = document.createElement('span'); sp.className = 'ch';
          sp.textContent = ch === ' ' ? '\u00a0' : ch;
          sp.style.setProperty('--i', i++);
          sp.style.setProperty('--r', (((i * 7919) % 100) / 100).toFixed(2));
          line.appendChild(sp);
        });
        w.appendChild(line);
      });
      return w;
    };
    const inner = document.createElement('div'); inner.className = 'tx-in';
    inner.style.setProperty('--n', Math.max(1, Array.from(String(tx.msg)).length));
    inner.appendChild(mk('tx-main'));
    if (tx.style === 'glitch') { const a = mk('tx-ghost a'), b = mk('tx-ghost b'); inner.appendChild(a); inner.appendChild(b); }
    if (tx.style === 'cinematic') { const l1 = document.createElement('i'); l1.className = 'bar t'; const l2 = document.createElement('i'); l2.className = 'bar b'; inner.appendChild(l1); inner.appendChild(l2); }
    if (tx.style === 'wipe') { const e = document.createElement('i'); e.className = 'edge'; inner.appendChild(e); }
    if (tx.style === 'type') { const cur = document.createElement('i'); cur.className = 'cursor'; inner.querySelector('.tx-main .ln:last-child').appendChild(cur); }
    if (tx.style === 'impact') { const f = document.createElement('i'); f.className = 'boom'; box.appendChild(f); }
    box.appendChild(inner);
    return box;
  }
  function applyText(tx) {
    if (!tx || tx.n === txN) return;
    txN = tx.n;
    clearTimeout(txHoldT);
    txOut(txCur); txCur = null;
    if (!tx.msg) return;
    const hold = (+tx.hold || 0) * 1000;
    const age = tx.at ? Date.now() - tx.at : 0;
    if (hold && age > hold) return;                     // 이미 사라질 시간이 지난 문구(LED를 늦게 켠 경우)
    txCur = txBuild(tx);
    textEl.appendChild(txCur);
    if (hold) { const node = txCur; txHoldT = setTimeout(() => { txOut(node); if (txCur === node) txCur = null; }, hold - Math.min(age, hold)); }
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
    applyText(state.text);
  }

  window.BWStage = { apply, PREVIEW, resolveStep };
})();
