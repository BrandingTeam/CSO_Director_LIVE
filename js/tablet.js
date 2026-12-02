/* ============================================================
   BACKWALL 발표자 리모컨 — 장면만 넘긴다 (텍스트·전환·효과 설정은 관리자 화면에서)
   - 관리자에서 '끄기'한 장면은 보이지 않음
   - 장면을 넘기면 이전 장면에 띄운 텍스트는 내려감 (관리자와 동일)
   - 전환 방식은 관리자에서 정한 장면별 전환을 LED가 그대로 사용
   ============================================================ */
(function () {
  const S = window.SHOWCASE;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* 화면 맞춤: 1180×800 기준 레이아웃을 기기 화면에 꽉 차게 */
  const W = 1180, H = 800, app = $('#app');
  function fit() {
    const vw = (window.visualViewport && visualViewport.width) || innerWidth;
    const vh = (window.visualViewport && visualViewport.height) || innerHeight;
    const s = Math.min(vw / W, vh / H);
    app.style.width = (vw / s) + 'px'; app.style.height = (vh / s) + 'px'; app.style.transform = 'scale(' + s + ')';
    document.body.classList.toggle('portrait', vh > vw * 1.05);
  }
  fit(); addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 250));
  if (window.visualViewport) visualViewport.addEventListener('resize', fit);
  let lastTouch = 0;   // 두 번 탭 확대 방지
  document.addEventListener('touchend', (e) => { const n = Date.now(); if (n - lastTouch < 300) e.preventDefault(); lastTouch = n; }, { passive: false });

  /* 전체 화면 버튼 (+ 켜져 있는 동안 화면 꺼짐 방지) */
  const de = document.documentElement;
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  const canFs = !!(de.requestFullscreen || de.webkitRequestFullscreen);
  const standalone = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone;
  let wake = null;
  async function keepAwake(on) { try { if (on && 'wakeLock' in navigator && !wake) { wake = await navigator.wakeLock.request('screen'); wake.addEventListener('release', () => { wake = null; }); } else if (!on && wake) { await wake.release(); wake = null; } } catch (e) { } }
  function fsUi() {
    const on = !!fsEl();
    $('#fsTxt').textContent = on ? '전체 화면 끄기' : '전체 화면';
    $('#fsIco').setAttribute('d', on ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5' : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5');
    $('#fsBtn').classList.toggle('on', on);
    setTimeout(fit, 150);
  }
  if (standalone) $('#fsBtn').hidden = true;
  $('#fsBtn').onclick = async () => {
    if (!canFs) { say('이 브라우저는 전체 화면 버튼을 지원하지 않아요 — 공유 → "홈 화면에 추가"로 열면 전체 화면이에요', true); return; }
    try {
      if (fsEl()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); keepAwake(false); }
      else { await (de.requestFullscreen ? de.requestFullscreen({ navigationUI: 'hide' }) : de.webkitRequestFullscreen()); try { screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => { }); } catch (e) { } keepAwake(true); }
    } catch (e) { say('전체 화면으로 바꾸지 못했어요', true); }
  };
  document.addEventListener('fullscreenchange', fsUi); document.addEventListener('webkitfullscreenchange', fsUi);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && fsEl()) keepAwake(true); });

  const FLAT = [];
  function rebuildFlat(st) { FLAT.length = 0; BWOrder(st).forEach((si) => S.sections[si].steps.forEach((_, ti) => FLAT.push({ section: si, step: ti }))); }
  rebuildFlat(null);
  let sync = null, state = null, presence = [], sending = null, lastTap = 0, msgT = 0, lastCue = null;
  const stepOf = (p) => S.sections[p.section].steps[p.step];
  const isOff = (p) => !!(state && state.disabled && state.disabled[p.section + '-' + p.step]);
  const same = (a, b) => a && b && a.section === b.section && a.step === b.step;
  const live = () => ({ section: state.section | 0, step: state.step | 0 });
  const name = (p) => stepOf(p).label;
  const sub = (p) => (stepOf(p).scene ? S.sections[p.section].label : '검은 화면');

  /* 장면에 붙은 텍스트 (관리자와 같은 규칙: 기본 문구 + 수정본 + 저장 프리셋, 삭제한 기본 문구 제외) */
  const SIZE_PX = { S: 120, M: 200, L: 300 };
  const normFs = (p) => p.fs || SIZE_PX[p.size] || 200;
  const textsOf = (p) => BWAuto.textsOf(state, p.section, p.step);
  const textObj = (t) => ({ n: ((state.text || {}).n || 0) + 1, msg: t.t, style: t.style || 'cinematic', pos: t.pos || 'C', color: t.color || 'white', fs: normFs(t), ls: t.ls == null ? 2 : +t.ls, op: t.op == null ? 100 : +t.op, gk: t.gk == null ? 100 : +t.gk, blend: t.blend || 'normal', sw: +t.sw || 0, sc: t.sc || 'black', so: t.so == null ? 100 : +t.so, hold: +t.hold || 0, at: Math.max(Date.now(), (+state.sceneAt || 0) + 1) });
  const eff = () => BWAuto.effective(state);
  const showing = () => { const t = eff().tx || {}; return !!t.msg && !(t.hold && Date.now() - (t.at || 0) > t.hold * 1000); };

  /* 진행 순서(큐): 장면 → 그 장면의 텍스트 1 → 텍스트 2 … → 다음 장면 */
  function cues() {
    const out = [];
    FLAT.forEach((p) => {
      if (isOff(p)) return;
      out.push({ kind: 'scene', p });
      textsOf(p).forEach((t, i) => { if (!t.auto) out.push({ kind: 'text', p, t, i }); });   // 자동 텍스트는 다음 버튼 순서에서 빠짐
    });
    return out;
  }
  function curIdx(cs) {
    const L = live();
    const t = eff().tx || {};
    if (showing()) { const i = cs.findIndex((c) => c.kind === 'text' && same(c.p, L) && c.t.t === t.msg && (c.t.style || 'cinematic') === (t.style || 'cinematic')); if (i >= 0) return i; }
    // 유지시간이 끝나 사라진 텍스트: 마지막으로 보낸 위치에 머묾
    if (lastCue && same(lastCue.p, L)) { const i = cs.findIndex((c) => c.kind === lastCue.kind && same(c.p, L) && (c.kind === 'scene' || c.t.key === lastCue.key)); if (i >= 0) return i; }
    let i = cs.findIndex((c) => c.kind === 'scene' && same(c.p, L));
    if (i < 0) { const fi = FLAT.findIndex((p) => same(p, L)); i = cs.findIndex((c) => c.kind === 'scene' && FLAT.findIndex((q) => same(q, c.p)) > fi) - 1; if (i < -1) i = cs.length - 1; }
    return i;
  }
  const cueLabel = (c) => (c.kind === 'scene' ? name(c.p) : '“' + c.t.t.replace(/\n/g, ' ') + '”');

  function say(t, bad) { const m = $('#msg'); m.textContent = t; m.className = bad ? 'bad' : ''; m.hidden = false; clearTimeout(msgT); msgT = setTimeout(() => { m.hidden = true; }, bad ? 4000 : 1300); }

  function go(c) {
    if (!state || !c) return;
    const now = Date.now(); if (now - lastTap < 450) return; lastTap = now;     // 연타 방지
    const L = live();
    const patch = { build: S.build };
    if (!same(c.p, L)) { patch.section = c.p.section; patch.step = c.p.step; patch.sceneAt = Date.now() - (c.kind === 'text' ? 1 : 0); }
    if (c.kind === 'text') patch.text = Object.assign(textObj(c.t), patch.sceneAt ? { at: Date.now() } : {});
    else if (!same(c.p, L)) { const t = state.text || {}; if (t.msg) patch.text = Object.assign({}, t, { n: (+t.n || 0) + 1, msg: '', at: 0 }); }
    else if (showing()) { const t = state.text || {}; patch.text = Object.assign({}, t, { n: (+t.n || 0) + 1, msg: '', at: Math.max(Date.now(), (+state.sceneAt || 0) + 1) }); }
    else { say('이미 LED에 나가는 장면이에요'); return; }
    lastCue = { kind: c.kind, p: c.p, key: c.t && c.t.key };
    sending = c; render();
    const want = (state.rev || 0) + 1;
    sync.update(patch).catch(() => say('전송 실패 — 네트워크를 확인하세요', true));
    setTimeout(() => { if ((sync.state.rev || 0) < want) { sending = null; render(); say('LED에 반영되지 않았어요 — 연결을 확인하세요', true); } }, 3000);
  }
  function move(d) {
    const cs = cues(); const n = curIdx(cs) + d;
    if (n < 0 || n >= cs.length) { say(d > 0 ? '마지막이에요' : '처음이에요'); return; }
    if (d < 0 && cs[n].kind === 'scene' && cs[curIdx(cs)].kind === 'text' && same(cs[n].p, live())) { go(cs[n]); return; }   // 텍스트에서 이전 = 텍스트 내리기
    go(cs[n]);
  }

  function render() {
    if (!state) return;
    const cs = cues(), ci = curIdx(cs), cur = cs[ci], next = cs[ci + 1], prev = ci > 0 ? cs[ci - 1] : null;
    const scenes = cs.filter((c) => c.kind === 'scene');
    const L = live();
    const g = $('#grid'); g.style.setProperty('--cols', scenes.length > 12 ? 3 : 2);
    g.innerHTML = scenes.map((c, k) => {
      const p = c.p, st = stepOf(p);
      const isLive = same(p, L);
      const isNext = next && next.kind === 'scene' && same(next.p, p);
      const isSend = sending && sending.kind === 'scene' && same(sending.p, p) && !isLive;
      const ts = textsOf(p);
      const bg = st.scene ? ' style="background-image:url(assets/thumbs/' + encodeURIComponent(st.scene) + '.webp)"' : '';
      const e = isLive ? eff() : null;
      const pills = ts.length ? '<span class="txs">' + ts.map((t, ti) => {
        const xi = cs.findIndex((x) => x.kind === 'text' && same(x.p, p) && x.t.key === t.key);
        const on = isLive && showing() && (e.kind === 'auto' ? e.key === t.key : (e.tx.msg === t.t && (e.tx.style || 'cinematic') === (t.style || 'cinematic')));
        const done = isLive && xi >= 0 && xi < ci;
        const nx = xi >= 0 && xi === ci + 1;
        const snd = xi >= 0 && sending && sending.kind === 'text' && sending.t.key === t.key && !on;
        return '<span class="tp' + (t.auto ? ' au' : '') + (on ? ' on' : '') + (done ? ' done' : '') + (nx ? ' nx' : '') + (snd ? ' snd' : '') + '" data-c="' + xi + '"' + (xi < 0 ? ' data-auto="' + ti + '"' : '') + '><em>' + (t.auto ? '⏱' + (+t.delay || 0) + '초' : 'T' + (ti + 1)) + '</em>' + esc(t.t.replace(/\n/g, ' ')) + (t.hold ? '<small>' + t.hold + '초 유지</small>' : '') + '</span>';
      }).join('<i class="ar">›</i>') + '</span>' : '';
      return '<div class="card' + (st.scene ? '' : ' black') + (isLive ? ' live' : '') + (isNext ? ' next' : '') + (isSend ? ' sending' : '') + (ts.length ? ' hast' : '') + '" data-c="' + cs.indexOf(c) + '"' + bg + '>' +
        '<span class="no">' + (k + 1) + '</span><span class="nm"><b>' + esc(name(p)) + '</b><small>' + esc(sub(p)) + (ts.length ? ' · 텍스트 ' + ts.length + '개' + (ts.some((t) => t.auto) ? ' (자동 ' + ts.filter((t) => t.auto).length + ')' : '') : '') + '</small></span>' +
        '<span class="tag">' + (isSend ? 'SEND' : isLive ? 'LIVE' : 'NEXT') + '</span>' + pills + '</div>';
    }).join('');
    const tNow = showing() ? (eff().tx.msg || '').replace(/\n/g, ' ') : '';
    $('#curName').innerHTML = esc(name(L)) + (tNow ? ' <span class="ct">T “' + esc(tNow) + '”</span>' : '');
    $('#curBlack').hidden = !state.blackout;
    const kind = (c) => (c.kind === 'text' ? '텍스트' : '장면');
    $('#kPrev').textContent = prev ? (cur && cur.kind === 'text' && prev.kind === 'scene' && same(prev.p, L) ? '텍스트 내리기' : kind(prev)) : '';
    $('#kNext').textContent = next ? kind(next) : '';
    $('#lPrev').textContent = prev ? (cur && cur.kind === 'text' && prev.kind === 'scene' && same(prev.p, L) ? '“' + (eff().tx.msg || '').replace(/\n/g, ' ') + '” 내림' : cueLabel(prev)) : '— 처음';
    $('#lNext').textContent = next ? cueLabel(next) : '— 마지막';
    $('#bNext').classList.toggle('tx', !!(next && next.kind === 'text'));
    $('#bPrev').disabled = !prev; $('#bNext').disabled = !next;
    renderConn();
  }
  function renderConn() {
    const c = $('#conn'), sp = c.querySelector('span');
    if (!sync || !sync.connected) { c.className = 'conn bad'; sp.textContent = '연결 끊김 — 재연결 중'; return; }
    if (sync.mode === 'local') { c.className = 'conn warn'; sp.textContent = '로컬 테스트'; }
    else if (!presence.length) { c.className = 'conn bad'; sp.textContent = 'LED 연결 없음'; }
    else { c.className = 'conn ok'; sp.textContent = 'LED ' + presence.length + '대 연결'; }
  }

  $('#grid').addEventListener('click', (e) => {
    const b = e.target.closest('[data-c]'); if (!b) return;
    const cs = cues();
    let c = b.dataset.auto != null ? null : cs[+b.dataset.c];
    if (b.dataset.auto != null) { const card = b.closest('.card'); const sc = cs[+card.dataset.c]; const t = textsOf(sc.p)[+b.dataset.auto]; c = { kind: 'text', p: sc.p, t, i: +b.dataset.auto }; }
    if (!c) return;
    // 떠 있는 텍스트를 다시 누르면 내림
    if (c.kind === 'text' && b.classList.contains('on')) { const sc = cs.find((x) => x.kind === 'scene' && same(x.p, c.p)); go(sc); return; }
    go(c);
  });
  let lastSig = '';
  setInterval(() => { if (!state) return; const t = eff().tx || {}; const sig = (showing() ? t.msg + '|' + t.n : '') + '|' + (t.hold || ''); if (sig !== lastSig || t.hold) { lastSig = sig; render(); } }, 500);
  $('#bNext').onclick = () => move(1);
  $('#bPrev').onclick = () => move(-1);
  addEventListener('keydown', (e) => {   // 블루투스 프레젠터(→ ← PageDown PageUp)
    if (['ArrowRight', 'PageDown', ' '].indexOf(e.key) >= 0) { e.preventDefault(); move(1); }
    else if (['ArrowLeft', 'PageUp'].indexOf(e.key) >= 0) { e.preventDefault(); move(-1); }
  });

  Sync.connect('admin').then((s) => {
    sync = s; window.__sync = s;
    s.onState((st) => { state = st; BWLabels.apply(st); rebuildFlat(st); sending = null; render(); });
    s.onConn(renderConn);
    s.onPresence((l) => { presence = l; renderConn(); });
    setInterval(renderConn, 2000);
  });
})();
