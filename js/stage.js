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
  // 성능 모드: 입자 수(density) · 배경 흐름 갱신 횟수(bgRate)
  const QUALITY = { high: { density: 1, bgRate: 30 }, balanced: { density: 0.7, bgRate: 24 }, light: { density: 0.45, bgRate: 15 } };
  let quality = new URLSearchParams(location.search).get('q') || 'balanced';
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
    scenesEl.appendChild(el);                       // 붙인 뒤 재생해야 최적화(크기·스타일 계산)가 가능
    // 관리자 미리보기는 입자 수를 줄여 가볍게
    if (key) { try { BWPlayer.mount(key, host, PREVIEW ? { density: 0.35, bgRate: 12 } : QUALITY[quality]); } catch (e) { console.error(e); } }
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
  const COLORS = { white: ['#ffffff', 'rgba(255,255,255,.55)'], mint: ['#c9fff0', 'rgba(70,240,200,.8)'], red: ['#ffe1dc', 'rgba(255,60,40,.85)'], gold: ['#fff0c8', 'rgba(255,175,50,.8)'], blue: ['#e0ecff', 'rgba(90,150,255,.85)'], black: ['#101010', 'rgba(0,0,0,.65)'] };
  const SIZES = { S: 120, M: 200, L: 300 };
  const STROKES = { white: '#ffffff', black: '#000000', mint: '#4fe3c1', red: '#ff3b2e', gold: '#ffb13b', blue: '#4f8cff' };
  (window.SHOWCASE.strokeColors || []).forEach((c) => { STROKES[c.id] = c.hex; });
  function rgba(hex, a) { const n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + Math.max(0, Math.min(1, a)) + ')'; }
  function txOut(node) {
    if (!node) return;
    node.classList.add('out');
    setTimeout(() => node.remove(), 900);
  }
  // 크기·자간·투명·글로우·색·위치 — 문구를 다시 그리지 않고 바로 바꿀 수 있는 값
  function setLook(box, tx) {
    const hexC = /^#[0-9a-f]{6}$/i.test(tx.color || '');
    const c = hexC ? [tx.color, rgba(tx.color, .75)] : (COLORS[tx.color] || COLORS.white);
    box.style.setProperty('--c', c[0]); box.style.setProperty('--g', c[1]);
    box.style.setProperty('--fs', (+tx.fs || SIZES[tx.size] || SIZES.M) + 'px');
    box.style.setProperty('--ls', ((+tx.ls || 0) / 100) + 'em');
    box.style.setProperty('--op', String(tx.op == null ? 1 : Math.max(0, Math.min(1, tx.op / 100))));
    const gk = tx.gk == null ? 1 : Math.max(0, tx.gk / 100);
    box.style.setProperty('--gk', String(gk));
    box.classList.toggle('gk0', gk === 0);
    ['L', 'C', 'R'].forEach((p) => box.classList.toggle('pos-' + p, (tx.pos || 'C') === p));
    box.style.mixBlendMode = ['overlay', 'screen', 'multiply'].indexOf(tx.blend) >= 0 ? tx.blend : 'normal';
    const sw = Math.max(0, +tx.sw || 0);
    box.style.setProperty('--sw', sw + 'px');
    box.style.setProperty('--sc', rgba((/^#[0-9a-f]{6}$/i.test(tx.sc || '') ? tx.sc : (STROKES[tx.sc] || STROKES.black)), tx.so == null ? 1 : tx.so / 100));
    box.classList.toggle('stroked', sw > 0);
  }
  function txBuild(tx) {
    const box = document.createElement('div');
    box.className = 'tx st-' + (tx.style || 'cinematic');
    setLook(box, tx);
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
    if (tx.style === 'wipe') { const e = document.createElement('i'); e.className = 'edge'; inner.appendChild(e); }
    if (tx.style === 'type') { const cur = document.createElement('i'); cur.className = 'cursor'; inner.querySelector('.tx-main .ln:last-child').appendChild(cur); }
    if (tx.style === 'impact') { const f = document.createElement('i'); f.className = 'boom'; inner.appendChild(f); }
    box.appendChild(inner);
    if (tx.style === 'scramble') scramble(inner.querySelector('.tx-main'));
    return box;
  }
  const POOL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&@$*+';
  const HANGUL = '가나다라마바사아자차카타파하거너더러머버서어저처커터퍼허';
  function scramble(root) {
    const chs = Array.from(root.querySelectorAll('.ch')).filter((c) => c.textContent.trim() && c.textContent !== '\u00a0');
    const fin = chs.map((c) => c.textContent);
    const t0 = performance.now();
    const pick = (ch) => (/[\uac00-\ud7a3]/.test(ch) ? HANGUL : POOL);
    const tick = () => {
      if (!root.isConnected) return;
      const el = performance.now() - t0; let left = 0;
      chs.forEach((c, i) => {
        if (el > 400 + i * 70) { if (c.classList.contains('sc')) { c.textContent = fin[i]; c.classList.remove('sc'); } }
        else { left++; const p = pick(fin[i]); c.textContent = p[(Math.random() * p.length) | 0]; c.classList.add('sc'); }
      });
      if (left) setTimeout(tick, 55);
    };
    tick();
  }
  function applyText(tx) {
    if (!tx) return;
    if (tx.n === txN) { if (txCur && tx.msg) setLook(txCur, tx); return; }   // 같은 문구: 모양만 실시간 반영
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
    const qv = QUALITY[state.quality] ? state.quality : quality;
    if (qv !== quality) {                        // 성능 모드가 바뀌면 지금 장면을 새 설정으로 다시 그림
      quality = qv;
      if (cur && !busy) { const k = cur.key; cur.el.remove(); cur = null; show(k, 'cut'); }
    }
    show(wantKey, state.trans);
    applyText(state.text);
  }

  window.BWStage = { apply, PREVIEW, resolveStep };
})();
