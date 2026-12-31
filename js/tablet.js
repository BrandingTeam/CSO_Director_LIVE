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

  /* ---------- 방송 큐 리모컨: 관리자 '방송 큐'와 같은 큐 · 같은 다음/이전 규칙 ---------- */
  const CQ = window.BWCues;
  let sync = null, state = null, presence = [], lastTap = 0, msgT = 0, sending = false;
  function say(t, bad) { const m = $('#msg'); m.textContent = t; m.className = bad ? 'bad' : ''; m.hidden = false; clearTimeout(msgT); msgT = setTimeout(() => { m.hidden = true; }, bad ? 4000 : 1300); }
  function send(patch) {
    const now = Date.now(); if (now - lastTap < 450) return; lastTap = now;     // 연타 방지
    sending = true; render();
    const want = (state.rev || 0) + 1;
    sync.update(Object.assign({ build: S.build }, patch)).catch(() => say('전송 실패 — 네트워크를 확인하세요', true));
    setTimeout(() => { if ((sync.state.rev || 0) < want) { sending = false; render(); say('LED에 반영되지 않았어요 — 연결을 확인하세요', true); } }, 3000);
  }
  function move(d) { if (!state) return; const r = CQ.nav(state, d); if (!r) { say(d > 0 ? '마지막 큐예요' : '처음이에요'); return; } send({ cue: r.cue }); }
  function goCue(id) { const cue = CQ.find(id); if (!cue || !state) return; const c = state.cue; if (c && c.id === id) { move(1); return; } send({ cue: CQ.newCue(cue, c, state.timerMins || 10) }); }

  function render() {
    if (!state) return;
    const c = state.cue, curId = c && c.id, cue = curId ? CQ.find(curId) : null;
    const g = $('#grid'); g.style.setProperty('--cols', 4);
    let sec = '', h = '';
    CQ.CUES.forEach((q, k) => {
      if (q.sec !== sec) { sec = q.sec; h += '<div class="csec">' + esc(sec) + '</div>'; }
      const live = q.id === curId;
      const st = live && q.steps ? ' <em>' + (+c.step || 0) + '/' + q.steps + '</em>' : '';
      h += '<div class="card cq-t' + (live ? ' live' : '') + '" data-q="' + q.id + '"><span class="no">' + esc(q.oap) + '</span><span class="nm"><b>' + esc(q.title) + st + '</b></span>' + (live ? '<span class="tag">LIVE</span>' : '') + '</div>';
    });
    g.innerHTML = h;
    const lv = g.querySelector('.live'); if (lv && !render._scrolled) { lv.scrollIntoView({ block: 'center' }); }
    $('#curName').innerHTML = cue ? esc(cue.oap + ' · ' + cue.title) + (cue.steps ? ' <span class="ct">' + (+c.step || 0) + '/' + cue.steps + ' 공개</span>' : '') + (CQ.camOf(state) ? ' <span class="cam" style="background:' + CQ.CAMS[CQ.camOf(state)].c + '">' + esc(CQ.camLabel(CQ.camOf(state))) + '</span>' : '') : '— 대기';
    $('#curBlack').hidden = true;
    const pv = CQ.navPeek(state, -1), nx = CQ.navPeek(state, 1);
    $('#kPrev').textContent = ''; $('#kNext').textContent = '';
    $('#lPrev').textContent = pv || '— 처음'; $('#lNext').textContent = nx || '— 마지막';
    $('#bPrev').disabled = !pv; $('#bNext').disabled = !nx;
    sending = false;
    renderConn();
  }
  function renderConn() {
    const c = $('#conn'), sp = c.querySelector('span');
    if (!sync || !sync.connected) { c.className = 'conn bad'; sp.textContent = '연결 끊김 — 재연결 중'; return; }
    if (sync.mode === 'local') { c.className = 'conn warn'; sp.textContent = '로컬 테스트'; }
    else if (!presence.length) { c.className = 'conn bad'; sp.textContent = 'LED 연결 없음'; }
    else { c.className = 'conn ok'; sp.textContent = 'LED ' + presence.length + '대 연결'; }
  }

  $('#grid').addEventListener('click', (e) => { const b = e.target.closest('[data-q]'); if (b) goCue(b.dataset.q); });
  $('#bNext').onclick = () => move(1);
  $('#bPrev').onclick = () => move(-1);
  // 처음으로: 실수 방지 — 3초 안에 한 번 더 누르면 첫 큐(카운트다운)로
  let homeArm = 0;
  $('#bHome').onclick = () => {
    if (!state) return; const b = $('#bHome');
    if (Date.now() - homeArm > 3000) { homeArm = Date.now(); b.classList.add('arm'); $('#lHome').textContent = '한 번 더 누르기'; setTimeout(() => { if (Date.now() - homeArm >= 2900) { b.classList.remove('arm'); $('#lHome').textContent = '카운트다운'; } }, 3000); return; }
    homeArm = 0; b.classList.remove('arm'); $('#lHome').textContent = '카운트다운';
    send({ cue: CQ.newCue(CQ.CUES[0], state.cue, state.timerMins || 10) });
  };
  addEventListener('keydown', (e) => {   // 블루투스 프레젠터(→ ← PageDown PageUp)
    if (['ArrowRight', 'PageDown', ' '].indexOf(e.key) >= 0) { e.preventDefault(); move(1); }
    else if (['ArrowLeft', 'PageUp'].indexOf(e.key) >= 0) { e.preventDefault(); move(-1); }
  });

  Sync.connect('admin').then((s) => {
    sync = s; window.__sync = s;
    s.onState((st) => { state = st; render(); });
    s.onConn(renderConn);
    s.onPresence((l) => { presence = l; renderConn(); });
    setInterval(renderConn, 2000);
  });
})();
