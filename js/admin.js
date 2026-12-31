/* ============================================================
   BACKWALL SHOWCASE — 관리자(디렉터 리모컨)
   - 즉시 송출: 누르는 즉시 LED 반영
   - 큐 → 송출: 선택만 해두고 LIVE 버튼으로 송출
   - 모든 기기의 버튼 상태는 서버(원격 state)를 기준으로 표시됨
   ============================================================ */
(function () {
  const S = window.SHOWCASE;
  window.addEventListener('error', (e) => { const b = document.getElementById('banner'); if (b) { b.hidden = false; b.className = 'bad'; b.textContent = '화면 오류: ' + (e.message || e); } });
  window.addEventListener('unhandledrejection', (e) => { const b = document.getElementById('banner'); if (b) { b.hidden = false; b.className = 'bad'; b.textContent = '오류: ' + ((e.reason && (e.reason.code || e.reason.message)) || e.reason); } });
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // 평탄화된 진행 순서
  const FLAT = [];
  function rebuildFlat(st) { FLAT.length = 0; BWOrder(st).forEach((si) => S.sections[si].steps.forEach((_, ti) => FLAT.push({ section: si, step: ti }))); }
  rebuildFlat(null);
  const flatIndex = (p) => FLAT.findIndex((f) => f.section === p.section && f.step === p.step);

  let sync = null, state = null;
  let mode = localStorage.getItem('backwall:mode') || 'instant';
  let cue = null;                    // null = 라이브를 따라감
  let locked = false;
  let presence = [];
  let lastSent = 0;

  const live = () => ({ section: state.section | 0, step: state.step | 0 });
  const target = () => cue || live();
  const stepOf = (p) => S.sections[p.section].steps[p.step];
  // 장면 비활성화 (state.disabled = { '섹션-스텝': true }) — 꺼진 장면은 이전/다음에서 건너뜀
  const offKey = (p) => p.section + '-' + p.step;
  const isOff = (p) => !!(state && state.disabled && state.disabled[offKey(p)]);
  const firstOn = (si) => { const i = S.sections[si].steps.findIndex((_, ti) => !isOff({ section: si, step: ti })); return i < 0 ? null : { section: si, step: i }; };
  function stepFrom(idx, d) { let n = idx + d; while (n >= 0 && n < FLAT.length && isOff(FLAT[n])) n += d; return n >= 0 && n < FLAT.length ? n : -1; }

  /* ---------- 미리보기(iframe) ---------- */
  const pv = $('#pv');
  const qs = new URLSearchParams(location.search);
  const isTablet = /iPad|iPhone|iPod|Android/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let pvPref = localStorage.getItem('backwall:pv');                 // 'on' | 'off' | null(처음)
  if (qs.get('pv') === '0') pvPref = 'off'; if (qs.get('pv') === '1') pvPref = 'on';
  // 짧은 시간에 페이지가 계속 다시 시작되면(메모리 부족으로 강제 종료 → 자동 재시도) 미리보기를 자동으로 끈다
  let crashLoop = false;
  try {
    const k = 'backwall:loads', now = Date.now();
    const arr = JSON.parse(sessionStorage.getItem(k) || '[]').filter((t) => now - t < 40000); arr.push(now);
    sessionStorage.setItem(k, JSON.stringify(arr));
    if (arr.length >= 3) { crashLoop = true; pvPref = 'off'; localStorage.setItem('backwall:pv', 'off'); }
  } catch (e) { }
  let pvOn = pvPref ? pvPref !== 'off' : !isTablet;                // 터치 기기는 기본 꺼짐
  let pvT = 0;
  addEventListener('message', (e) => { if (e.data && e.data.t === 'ready') pushPreview(true); });
  pv.addEventListener('load', () => pushPreview(true));
  function pushPreview(now) {          // 연타해도 미리보기에는 마지막 상태만 (80ms 모아서) 전달
    if (!pvOn || !state) return;
    clearTimeout(pvT);
    pvT = setTimeout(() => { try { if (pv.contentWindow) pv.contentWindow.postMessage({ t: 'state', s: state }, '*'); } catch (e) { } }, now ? 0 : 80);
  }
  function setPreview(on) {
    pvOn = on; localStorage.setItem('backwall:pv', on ? 'on' : 'off');
    $('#pvToggle').textContent = on ? '미리보기 끄기' : '미리보기 켜기';
    document.querySelector('.pv-wrap').classList.toggle('off', !on);
    pv.src = on ? 'led.html?preview=1&t=' + Date.now() : 'about:blank';
  }
  $('#pvToggle').onclick = () => setPreview(!pvOn);
  setPreview(pvOn);
  if (crashLoop) setTimeout(() => banner('<b>페이지가 반복해서 다시 시작되어 미리보기를 자동으로 껐어요.</b> (태블릿 메모리 부족) 송출에는 영향 없어요. 필요하면 "미리보기 켜기"를 누르세요.', false), 300);

  /* ---------- 송출 ---------- */
  function send(patch, label) {
    lastSent = Date.now();
    toast(label || '송출');
    const want = (state.rev || 0) + 1;
    patch = Object.assign({ build: S.build }, patch);
    const p = sync.update(patch).catch((e) => { console.error(e); banner('<b>서버에 전송하지 못했어요</b> — ' + esc(e.code || e.message || e) + (String(e.code || e).indexOf('PERMISSION') >= 0 ? ' (Firebase 규칙 탭에서 ".write": true 로 바꾸고 게시하세요)' : ' (네트워크를 확인하세요)'), true); });
    // 2.5초 뒤에도 서버 상태가 따라오지 않으면 화면에 알림 (서버가 거부했거나 끊긴 경우)
    setTimeout(() => { if ((sync.state.rev || 0) < want) banner('<b>눌렀지만 서버에 반영되지 않았어요.</b> 연결/규칙을 확인하세요. (오른쪽 상단 "서버 쓰기" 표시 참고)', true); }, 2500);
    return p;
  }
  // 장면을 넘기면 이전 장면에서 띄운 텍스트는 내리고 화면만 송출
  const clearedText = () => { const t = state.text || {}; return t.msg ? Object.assign({}, t, { n: (+t.n || 0) + 1, msg: '', at: 0 }) : null; };
  function goLive(p) {
    cue = null;
    const patch = { section: p.section, step: p.step, sceneAt: Date.now() };
    const ct = clearedText(); if (ct && (p.section !== live().section || p.step !== live().step)) patch.text = ct;
    return send(patch, '송출 ▶ ' + stepOf(p).label);
  }
  function pick(p) {
    if (isOff(p)) { toast('꺼둔 장면이에요 — "다시 사용"을 누르면 켜져요'); return; }
    if (mode === 'instant') goLive(p);
    else { cue = (p.section === live().section && p.step === live().step) ? null : { section: p.section, step: p.step }; render(); }
  }
  /* 진행 순서(즉시 송출 모드): 장면 → '클릭해서 띄움' 텍스트들 → 다음 장면 (리모컨과 동일) */
  const sameP = (a, b) => a && b && a.section === b.section && a.step === b.step;
  let lastCueA = null;
  function acues() {
    const out = [];
    FLAT.forEach((p) => { if (isOff(p)) return; out.push({ kind: 'scene', p }); textsOf(p.section, p.step).forEach((t) => { if (!t.auto) out.push({ kind: 'text', p, t }); }); });
    return out;
  }
  function acurIdx(cs) {
    const L = live(); let i;
    if (showingNow()) { const t = effTx(); i = cs.findIndex((c) => c.kind === 'text' && sameP(c.p, L) && c.t.t === t.msg && (c.t.style || 'cinematic') === (t.style || 'cinematic')); if (i >= 0) return i; }
    if (lastCueA && sameP(lastCueA.p, L)) { i = cs.findIndex((c) => c.kind === lastCueA.kind && sameP(c.p, L) && (c.kind === 'scene' || c.t.key === lastCueA.key)); if (i >= 0) return i; }
    i = cs.findIndex((c) => c.kind === 'scene' && sameP(c.p, L));
    if (i < 0) { const fi = flatIndex(L); i = cs.findIndex((c) => c.kind === 'scene' && flatIndex(c.p) > fi) - 1; if (i < -1) i = cs.length - 1; }
    return i;
  }
  const cueName = (c) => (c.kind === 'scene' ? stepOf(c.p).label : 'T “' + c.t.t.replace(/\n/g, ' ') + '”');
  function goCue(c) {
    const L = live();
    lastCueA = { kind: c.kind, p: c.p, key: c.t && c.t.key };
    if (c.kind === 'text') {
      loadPreset(Object.assign({ sec: c.p.section, step: c.p.step }, c.t));
      if (sameP(c.p, L)) send({ text: textObj(c.t) }, '텍스트 ▶ ' + c.t.t.replace(/\n/g, ' '));
      else send({ section: c.p.section, step: c.p.step, sceneAt: Date.now() - 1, text: Object.assign(textObj(c.t), { at: Date.now() }) }, '송출 ▶ ' + stepOf(c.p).label + ' + 텍스트');
      return;
    }
    if (sameP(c.p, L)) { if (showingNow()) txClear(); return; }
    goLive(c.p);
  }
  function move(d) {
    if (mode === 'instant') {
      const cs = acues(), n = acurIdx(cs) + d;
      if (n < 0 || n >= cs.length) { toast(d > 0 ? '마지막이에요' : '처음이에요'); return; }
      goCue(cs[n]); return;
    }
    const cur = flatIndex(target());
    const n = stepFrom(cur, d);
    if (n < 0) { toast(d > 0 ? '마지막 장면이에요' : '첫 장면이에요'); return; }
    pick(FLAT[n]);
  }
  function take() {
    if (!cue) return;
    if (cue.text) { const c = cue; cue = null; send({ section: c.section, step: c.step, sceneAt: Date.now() - 1, text: Object.assign(textObj(c.text), { at: Date.now() }) }, '송출 ▶ ' + stepOf(c).label + ' + 텍스트'); return; }
    goLive(cue);
  }

  /* ---------- 렌더 ---------- */
  function render() {
    if (!state) return;
    const L = live(), T = target();
    // 섹션
    $('#secs').innerHTML = BWOrder(state).map((i, pos) => { const sec = S.sections[i]; return '' +
      '<button class="sec' + (i === L.section ? ' live' : '') + (cue && i === cue.section && i !== L.section ? ' cued' : '') + '" data-s="' + i + '"><span class="no">' + pos + '</span><span class="nm">' + esc(sec.label) + '<span class="ct">' + sec.steps.length + '개 장면' + (offCount(i) ? ' · ' + offCount(i) + '개 꺼짐' : '') + '</span></span></button>'; }).join('') + '<button class="sec nmedit" data-names="1" type="button">✎ 장면 이름 · 순서 바꾸기</button>';
    // 스텝 (큐 중이면 큐의 섹션, 아니면 라이브 섹션)
    const viewSec = T.section;
    $('#steps').innerHTML = S.sections[viewSec].steps.map((st, i) => {
      const isLive = viewSec === L.section && i === L.step;
      const isCue = cue && cue.section === viewSec && cue.step === i;
      const done = viewSec === L.section && i < L.step;
      const off = isOff({ section: viewSec, step: i });
      const canOff = !!st.scene && S.sections[viewSec].steps.length > 1;   // 장면이 여러 개인 섹션에서만 (예: 사계절 1/2)
      return trBox(viewSec, i) + '<button class="step' + (isLive ? ' live' : '') + (isCue ? ' cued' : '') + (done ? ' done' : '') + (off ? ' off' : '') + '" data-t="' + i + '"><span class="i">' + (i + 1) + '</span><span class="lb">' + esc(st.label) + (off ? '<small>사용 안 함 · 건너뜀</small>' : '') + '</span>' +
        (canOff ? '<span class="offt" data-off="' + i + '" title="이 장면을 쓰지 않기 / 다시 쓰기">' + (off ? '다시 사용' : '끄기') + '</span>' : '') + '</button>';
    }).join('') + trBoxAfter(viewSec) + stepsHtmlTexts(viewSec);
    // 현재 정보
    const ls = stepOf(L), nextP = FLAT[Math.min(FLAT.length - 1, flatIndex(L) + 1)];
    if (!renaming) $('#now').innerHTML = '<div class="t">지금 송출 중 · <span class="rn" data-rn="s" title="눌러서 섹션 이름 바꾸기">' + esc(S.sections[L.section].label) + ' <i>✎</i></span></div><div class="h"><span class="rn" data-rn="t" title="눌러서 장면 이름 바꾸기">' + esc(ls.label) + ' <i>✎</i></span></div>' +
      (ls.note ? '<div class="n"><b>메모</b>' + esc(ls.note) + '</div>' : '') +
      (cue ? '<div class="n"><b style="color:var(--teal-hi)">큐</b>' + esc(S.sections[cue.section].label + ' · ' + stepOf(cue).label) + '</div>' : '');
    // 하단 버튼
    const ci = flatIndex(T);
    const pi = stepFrom(ci, -1), ni = stepFrom(ci, 1);
    if (mode === 'instant') {
      const cs = acues(), k = acurIdx(cs), cp = cs[k - 1], cn = cs[k + 1];
      const dropTxt = cs[k] && cs[k].kind === 'text' && cp && cp.kind === 'scene' && sameP(cp.p, L);
      $('#lPrev').textContent = cp ? (dropTxt ? '텍스트 내리기' : cueName(cp)) : '—';
      $('#lNext').textContent = cn ? cueName(cn) : '— (마지막)';
      $('#bNext').classList.toggle('tx', !!(cn && cn.kind === 'text'));
    } else {
      $('#lPrev').textContent = pi >= 0 ? stepOf(FLAT[pi]).label : '—';
      $('#lNext').textContent = ni >= 0 ? stepOf(FLAT[ni]).label : '— (마지막)';
      $('#bNext').classList.remove('tx');
    }
    $('#bLive').hidden = true;
    if (window.BWCues) { const pv = BWCues.navPeek(state, -1), nx = BWCues.navPeek(state, 1); $('#lPrev').textContent = pv || '— 처음'; $('#lNext').textContent = nx || '— 마지막'; $('#bNext').classList.remove('tx'); }
    $('#bLive').classList.toggle('armed', !!cue);
    // 효과 영역
    $('#bBlack').classList.toggle('on', !!state.blackout);
    $('#bGuide').classList.toggle('on', !!state.guide);
    $('#bLock').classList.toggle('on', locked);
    document.body.classList.toggle('locked', locked);
    const fog = $('#bright'); if (document.activeElement !== fog) fog.value = state.bright == null ? 100 : state.bright;
    $('#brightv').textContent = fog.value;
    $('#transSeg').querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.tr === (state.trans || 'fade')));
    $('#qSeg').querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.q === (state.quality || 'balanced')));
    $('#pvOff').innerHTML = '<b>' + esc(ls.label) + '</b><small>' + esc(S.sections[L.section].label) + (state.blackout ? ' · 블랙아웃 중' : '') + '</small>';
    // 배지
    $('#pvBadge').textContent = state.blackout ? 'BLACKOUT' : 'ON AIR';
    $('#pvBadge').classList.toggle('black', !!state.blackout);
    document.querySelector('.pv-wrap').classList.toggle('air', !state.blackout);
    $('#modeSeg').querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.m === mode));
    renderStats();
    renderPresets(); renderTextNow(); renderEditing(); renderBgx(); renderLay(); if (!(document.activeElement && document.activeElement.dataset && document.activeElement.dataset.br)) renderOuts(); renderCues();
  }

  function renderStats() {
    const c = $('#pConn');
    c.className = 'pill ' + (sync.connected ? 'ok' : 'bad');
    c.querySelector('span').textContent = sync.connected ? (sync.mode === 'firebase' ? '서버 연결됨' : '로컬 테스트') : '연결 끊김 — 재연결 중';
    const p = $('#pLed');
    if (!presence.length) { p.className = 'pill bad'; p.querySelector('span').textContent = 'LED 연결 없음'; }
    else {
      const behind = presence.filter((x) => (x.rev || 0) < (state.rev || 0)).length;
      const waiting = behind && Date.now() - (state.at || 0) > 1500;
      p.className = 'pill ' + (behind ? (waiting ? 'warn' : 'ok') : 'ok');
      const cnt = (o) => presence.filter((x) => (x.out || 'main') === o).length;
      p.querySelector('span').textContent = '메인 ' + cnt('main') + ' · 하단 ' + cnt('bottom') + ' · OAP ' + cnt('oap') + ' · ' + (behind ? '반영 대기' : '반영 완료');
      const olds = presence.filter((x) => (x.build || '') !== S.build).length;
      if (olds) { p.className = 'pill warn'; p.querySelector('span').textContent += ' · 버전 다름 ' + olds + '대 (LED에서 Ctrl+Shift+R)'; }
    }
    $('#pRoom span').textContent = '방: ' + sync.room;
    $('#pVer span').textContent = '빌드 ' + S.build;
    $('#pAt span').textContent = state.at ? '마지막 송출 ' + new Date(state.at).toTimeString().slice(0, 8) + (state.by && state.by !== sync.clientId ? ' (다른 기기)' : '') : '아직 송출 없음';
  }

  function banner(msg, bad) { const b = $('#banner'); b.hidden = !msg; b.className = bad ? 'bad' : ''; b.innerHTML = msg || ''; }
  function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 1500); }


  /* ---------- 실시간 텍스트 ---------- */
  const SIZE_PX = { S: 120, M: 200, L: 300 };
  const TX = { style: 'cinematic', pos: 'C', color: 'white', fs: 200, ls: 2, op: 100, gk: 100, blend: 'normal', sw: 0, sc: 'black', so: 100, hold: 0, auto: false, delay: 3 };
  const LOOK = ['fs', 'ls', 'op', 'gk', 'color', 'pos', 'blend', 'sw', 'sc', 'so'];
  const pickLook = (o) => LOOK.reduce((r, k) => { r[k] = o[k]; return r; }, {});
  $('#txStyle').innerHTML = S.textStyles.map((s) => '<button data-v="' + s.id + '">' + esc(s.name) + '</button>').join('');
  $('#txColor').innerHTML = S.textColors.map((c) => '<button data-v="' + c.id + '"><i class="sw" style="background:' + c.hex + ';color:' + c.hex + '"></i>' + esc(c.name) + '</button>').join('');
  $('#txSc').innerHTML = S.strokeColors.map((c) => '<button data-v="' + c.id + '"><i class="sw" style="background:' + c.hex + ';color:' + c.hex + '"></i>' + esc(c.name) + '</button>').join('');
  const CHIPS = [['#txStyle', 'style'], ['#txPos', 'pos'], ['#txColor', 'color'], ['#txHold', 'hold'], ['#txBlend', 'blend'], ['#txSc', 'sc'], ['#txAuto', 'auto']];
  function txSyncUi() {
    CHIPS.forEach(([sel, k]) => $(sel).querySelectorAll('button').forEach((b) => b.classList.toggle('on', String(TX[k]) === b.dataset.v)));
    $('#txDelay').value = TX.delay; $('#txDelayV').textContent = TX.delay; $('#txDelayRow').classList.toggle('dis', !TX.auto);
    $('#txFs').value = TX.fs; $('#txFsV').textContent = TX.fs;
    $('#txLs').value = TX.ls; $('#txLsV').textContent = TX.ls;
    $('#txOp').value = TX.op; $('#txOpV').textContent = TX.op;
    $('#txGk').value = TX.gk; $('#txGkV').textContent = TX.gk;
    $('#txSw').value = TX.sw; $('#txSwV').textContent = TX.sw;
    // 직접 고른 색(#hex)이면 '직접 선택'이 켜짐
    const isHex = (v) => /^#[0-9a-f]{6}$/i.test(v || '');
    $('#txColorPick').closest('.pick').classList.toggle('on', isHex(TX.color)); if (isHex(TX.color)) $('#txColorPick').value = TX.color;
    $('#txScPick').closest('.pick').classList.toggle('on', isHex(TX.sc)); if (isHex(TX.sc)) $('#txScPick').value = TX.sc;
    $('#txSo').value = TX.so; $('#txSoV').textContent = TX.so;
  }
  // 화면에 떠 있는 문구가 있으면 그 문구의 모양만 바로 바꾸고, 없으면 편집기 문구를 띄워서 보여준다
  const showingNow = () => { const t = state && effTx(); return !!(t && t.msg && !(t.hold && Date.now() - (t.at || 0) > t.hold * 1000)); };
  let tweakT = 0, tweakLast = 0;
  function liveTweak() {
    if (!state || locked) return;
    clearTimeout(tweakT);
    const run = () => {
      tweakLast = Date.now();
      if (showingNow()) { sync.update({ build: S.build, text: Object.assign({}, effTx(), pickLook(TX), { n: (+(state.text || {}).n || 0) + (state.text && (+state.text.at || 0) > (+state.sceneAt || 0) ? 0 : 1), at: state.text && (+state.text.at || 0) > (+state.sceneAt || 0) ? state.text.at : nowAfterScene() }) }); }
      else if ($('#txMsg').value.trim()) txSend(true);
    };
    if (Date.now() - tweakLast > 120) run(); else tweakT = setTimeout(run, 120);
  }
  // 모션 버튼: 누르면 그 모션으로 화면에서 바로 재생
  function playStyle() {
    if (!state || locked) return;
    const msg = $('#txMsg').value.trim() || (showingNow() ? effTx().msg : '');
    if (!msg) { toast('문구를 입력하면 모션을 화면에서 볼 수 있어요'); return; }
    send({ text: textObj(Object.assign({}, TX, { t: msg })) }, '모션 미리보기 ▶ ' + styleName(TX.style));
  }
  CHIPS.forEach(([sel, k]) => $(sel).addEventListener('click', (e) => {
    const b = e.target.closest('[data-v]'); if (!b) return;
    TX[k] = k === 'hold' ? +b.dataset.v : k === 'auto' ? b.dataset.v === 'true' : b.dataset.v; txSyncUi();
    if (k === 'auto') { if (editing) toast(TX.auto ? '자동으로 바꿨어요 — 수정 저장을 누르면 적용' : '클릭해서 띄우기로 바꿨어요 — 수정 저장을 누르면 적용'); return; }
    if (k === 'style') playStyle(); else if (k !== 'hold') liveTweak();
  }));
  $('#txFs').addEventListener('input', (e) => { TX.fs = +e.target.value; $('#txFsV').textContent = TX.fs; liveTweak(); });
  $('#txLs').addEventListener('input', (e) => { TX.ls = +e.target.value; $('#txLsV').textContent = TX.ls; liveTweak(); });
  $('#txOp').addEventListener('input', (e) => { TX.op = +e.target.value; $('#txOpV').textContent = TX.op; liveTweak(); });
  $('#txGk').addEventListener('input', (e) => { TX.gk = +e.target.value; $('#txGkV').textContent = TX.gk; liveTweak(); });
  $('#txColorPick').addEventListener('input', (e) => { TX.color = e.target.value; txSyncUi(); liveTweak(); });
  $('#txScPick').addEventListener('input', (e) => { TX.sc = e.target.value; txSyncUi(); liveTweak(); });
  $('#txSw').addEventListener('input', (e) => { TX.sw = +e.target.value; $('#txSwV').textContent = TX.sw; liveTweak(); });
  $('#txSo').addEventListener('input', (e) => { TX.so = +e.target.value; $('#txSoV').textContent = TX.so; liveTweak(); });
  $('#txDelay').addEventListener('input', (e) => { TX.delay = +e.target.value; $('#txDelayV').textContent = TX.delay; });
  txSyncUi();
  const styleName = (id) => (S.textStyles.find((s) => s.id === id) || {}).name || id;
  const normFs = (p) => p.fs || SIZE_PX[p.size] || 200;
  // 프리셋 → 편집기에 불러오기
  let editing = null;               // 수정 중인 프리셋 { key, k, id, label }
  function loadPreset(p) {
    editing = p.key ? { key: p.key, k: p.k, id: p.id, label: p.where || '' } : null;
    $('#txMsg').value = p.t;
    ['style', 'pos', 'color'].forEach((k) => { if (p[k]) TX[k] = p[k]; });
    TX.fs = normFs(p); TX.ls = p.ls == null ? 2 : +p.ls;
    TX.op = p.op == null ? 100 : +p.op; TX.gk = p.gk == null ? 100 : +p.gk;
    TX.blend = p.blend || 'normal'; TX.sw = +p.sw || 0; TX.sc = p.sc || 'black'; TX.so = p.so == null ? 100 : +p.so;
    if (p.hold != null) TX.hold = +p.hold;
    TX.auto = !!p.auto; TX.delay = p.delay == null ? 3 : +p.delay;
    txSyncUi(); renderEditing();
  }
  const overrides = () => state.overrides || {};
  const hiddenT = () => state.hiddenTexts || {};
  // 기본 문구(content.js) 삭제 = 숨김 목록에 추가 (방송 설정에서 되돌리기 가능)
  function hideBase(key, t) {
    if (!confirm('"' + String(t).replace(/\n/g, ' ') + '" 기본 문구를 삭제할까요?\n(방송 설정 → "삭제한 기본 문구 되돌리기"로 복구할 수 있어요)')) return;
    if (editing && editing.key === key) editing = null;
    send({ hiddenTexts: Object.assign({}, hiddenT(), { [key]: true }) }, '기본 문구 삭제');
  }
  function allBaseKeys() {
    const ks = (S.commonTexts || []).map((_, i) => 'c' + i);
    S.sections.forEach((sec, si) => sec.steps.forEach((st, ti) => (st.texts || []).forEach((_, i) => ks.push('b' + si + '-' + ti + '-' + i))));
    return ks;
  }
  const withOv = (p) => { const o = overrides()[p.key]; return o ? Object.assign({}, p, o, { edited: true }) : p; };
  const textObj = (p) => ({ n: ((state.text || {}).n || 0) + 1, msg: p.t, style: p.style || 'cinematic', pos: p.pos || 'C', color: p.color || 'white', fs: normFs(p), ls: p.ls == null ? 2 : +p.ls, op: p.op == null ? 100 : +p.op, gk: p.gk == null ? 100 : +p.gk, blend: p.blend || 'normal', sw: +p.sw || 0, sc: p.sc || 'black', so: p.so == null ? 100 : +p.so, hold: +p.hold || 0, at: nowAfterScene() });
  const nowAfterScene = () => Math.max(Date.now(), (+state.sceneAt || 0) + 1);
  // 지금 화면에 떠 있는 텍스트 (자동 텍스트 포함)
  const effTx = () => (window.BWAuto ? BWAuto.effective(state).tx : state.text) || {};
  const saved = () => (Array.isArray(state.presets) ? state.presets : Object.values(state.presets || {})).filter(Boolean);
  // 한 장면(step)에 붙은 텍스트 박스 목록: content.js 기본 + 저장한 것
  function textsOf(sec, step) {
    const where = S.sections[sec].steps[step].label;
    const base = ((S.sections[sec].steps[step] || {}).texts || []).map((p, i) => withOv(Object.assign({ k: 'base', key: 'b' + sec + '-' + step + '-' + i, where }, p))).filter((p) => !hiddenT()[p.key]);
    const mine = saved().filter((p) => p.sec === sec && p.step === step).map((p) => Object.assign({ k: 'saved', key: 's' + p.id, where }, p));
    return base.concat(mine);
  }
  let boxList = [];
  // 장면 박스 그리드(#steps) 아래에 텍스트 박스 추가
  function stepsHtmlTexts(viewSec) {
    boxList = [];
    const cur = state.text || {};
    const steps = S.sections[viewSec].steps;
    let html = '';
    steps.forEach((st, si) => {
      if (isOff({ section: viewSec, step: si })) return;
      const list = textsOf(viewSec, si);
      if (!list.length) return;
      html += '<div class="sub">' + (steps.length > 1 ? esc(st.label) + ' · ' : '') + '텍스트</div>';
      list.forEach((p) => {
        const idx = boxList.push(Object.assign({ sec: viewSec, step: si }, p)) - 1;
        const isOn = isShowing(p);
        const isCue = cue && cue.text && cue.text.key === p.key;
        const isEd = editing && editing.key === p.key;
        html += '<button class="tbox' + (p.k === 'saved' ? ' saved' : '') + (isOn ? ' on' : '') + (isCue ? ' cued' : '') + (isEd ? ' editing' : '') + '" data-x="' + idx + '"><span class="tg">T' + (p.edited ? ' · 수정됨' : '') + '</span><span class="tt">' + esc(p.t) + '</span><span class="ts">' + (p.auto ? '<b class="au">⏱ 자동 ' + (+p.delay || 0) + '초</b> · ' : '') + esc(styleName(p.style)) + ' · ' + ({ L: '좌면', C: '중앙', R: '우면' }[p.pos] || '중앙') + ' · ' + normFs(p) + 'px</span><span class="ed" data-edit="' + idx + '" title="송출하지 않고 편집만">✎</span>' + (p.k === 'saved' ? '<span class="del" data-del="' + esc(p.id) + '" title="삭제">✕</span>' : '<span class="del" data-hide="' + esc(p.key) + '" title="기본 문구 삭제">✕</span>') + '</button>';
      });
    });
    return html;
  }
  // 공통 프리셋 칩
  let commonList = [];
  function renderPresets() {
    const mine = saved().filter((p) => p.sec === -1).map((p) => Object.assign({ k: 'saved', key: 's' + p.id, where: '공통' }, p));
    commonList = (S.commonTexts || []).map((p, i) => withOv(Object.assign({ k: 'base', key: 'c' + i, where: '공통' }, p))).filter((p) => !hiddenT()[p.key]).concat(mine);
    $('#txPresets').innerHTML = '<span class="grp">공통</span>' + commonList.map((p, i) => '<button class="pre' + (p.k === 'saved' ? ' mine' : '') + (isShowing(p) ? ' on' : '') + (editing && editing.key === p.key ? ' editing' : '') + '" data-p="' + i + '" title="' + esc(p.t) + '">' + esc(p.t.replace(/\n/g, ' / ')) + '<small>' + esc(styleName(p.style)) + '</small><span class="x ed" data-cedit="' + i + '" title="송출하지 않고 편집만">✎</span>' + (p.k === 'saved' ? '<span class="x" data-del="' + esc(p.id) + '">✕</span>' : '<span class="x" data-hide="' + esc(p.key) + '" data-ht="' + esc(p.t) + '" title="기본 문구 삭제">✕</span>') + '</button>').join('');
  }
  function delPreset(id) {
    const p = saved().find((x) => String(x.id) === String(id)); if (!p) return;
    if (!confirm('"' + p.t.replace(/\n/g, ' ') + '" 프리셋을 삭제할까요? (모든 관리자 기기에서 사라져요)')) return;
    send({ presets: saved().filter((x) => String(x.id) !== String(id)) }, '프리셋 삭제');
  }
  $('#txPresets').addEventListener('click', (e) => {
    const del = e.target.closest('[data-del]'); if (del) { e.stopPropagation(); delPreset(del.dataset.del); return; }
    const hd = e.target.closest('[data-hide]'); if (hd) { e.stopPropagation(); hideBase(hd.dataset.hide, hd.dataset.ht || ''); return; }
    const ce = e.target.closest('[data-cedit]'); if (ce) { e.stopPropagation(); loadPreset(commonList[+ce.dataset.cedit]); render(); toast('편집기에 불러왔어요 (송출 안 함)'); return; }
    const b = e.target.closest('[data-p]'); if (!b) return;
    const p = commonList[+b.dataset.p];
    if (mode === 'instant' && isShowing(p)) { txClear(); return; }
    loadPreset(p);
    if (mode === 'instant') send({ text: textObj(p) }, '텍스트 송출 ▶ ' + p.t.replace(/\n/g, ' '));
    else toast('문구를 불러왔어요 — 텍스트 송출을 누르세요');
  });
  // 텍스트 박스 클릭: 그 장면 + 텍스트를 함께 송출
  // 지금 화면에 떠 있는 문구인지
  function isShowing(p) {
    const cur = effTx();
    return !!cur.msg && cur.msg === p.t && (cur.style || '') === (p.style || 'cinematic') && !(cur.hold && Date.now() - (cur.at || 0) > cur.hold * 1000);
  }
  function pickText(p) {
    // 이미 떠 있는 박스를 다시 누르면 내림
    if (mode === 'instant' && isShowing(p) && p.sec === live().section && p.step === live().step) { txClear(); return; }
    loadPreset(p);
    const isLive = p.sec === live().section && p.step === live().step;
    if (mode === 'instant') {
      cue = null;
      send(isLive ? { text: textObj(p) } : { section: p.sec, step: p.step, sceneAt: Date.now() - 1, text: Object.assign(textObj(p), { at: Date.now() }) }, '텍스트 송출 ▶ ' + p.t.replace(/\n/g, ' '));
    } else {
      cue = { section: p.sec, step: p.step, text: p }; render(); toast('큐에 담았어요 — LIVE로 장면과 텍스트를 함께 송출');
    }
  }
  function txSend(quiet) {
    const msg = $('#txMsg').value.trim();
    if (!msg) { toast('문구를 입력하세요'); return; }
    if (quiet === true) { sync.update({ build: S.build, text: textObj(Object.assign({ t: msg }, TX)) }); return; }
    send({ text: textObj(Object.assign({ t: msg }, TX)) }, '텍스트 송출 ▶ ' + msg.replace(/\n/g, ' '));
  }
  function txClear() { const cur = state.text || {}; send({ text: Object.assign({}, cur, { n: (+cur.n || 0) + 1, msg: '', at: nowAfterScene() }) }, '텍스트 지움'); }
  $('#txGo').onclick = () => txSend();
  $('#txClear').onclick = txClear;
  // 프리셋 저장 → 장면 선택 팝업
  $('#txSave').onclick = () => {
    const msg = $('#txMsg').value.trim(); if (!msg) { toast('문구를 입력하세요'); return; }
    const T = target();
    let html = '<div class="mg">모든 장면</div><button data-sec="-1" data-step="0">공통 프리셋<small>위쪽 칩 줄에 추가</small></button>';
    BWOrder(state).forEach((si, pos) => { const sec = S.sections[si];
      if (!sec.steps.some((st) => st.scene)) return;
      html += '<div class="mg">' + pos + ' · ' + esc(sec.label) + '</div>';
      sec.steps.forEach((st, ti) => { if (st.scene) html += '<button data-sec="' + si + '" data-step="' + ti + '"' + (si === T.section && ti === T.step ? ' class="cur"' : '') + '>' + esc(st.label) + '<small>' + textsOf(si, ti).length + '개</small></button>'; });
    });
    $('#saveList').innerHTML = html; $('#saveModal').hidden = false;
  };
  $('#saveClose').onclick = () => { $('#saveModal').hidden = true; };
  $('#saveModal').addEventListener('click', (e) => {
    if (e.target.id === 'saveModal') { $('#saveModal').hidden = true; return; }
    const b = e.target.closest('[data-sec]'); if (!b) return;
    const msg = $('#txMsg').value.trim();
    const p = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), sec: +b.dataset.sec, step: +b.dataset.step, t: msg, style: TX.style, pos: TX.pos, color: TX.color, fs: TX.fs, ls: TX.ls, op: TX.op, gk: TX.gk, blend: TX.blend, sw: TX.sw, sc: TX.sc, so: TX.so, hold: TX.hold, auto: p0auto(), delay: TX.delay };
    send({ presets: saved().concat([p]) }, '프리셋 저장 ▶ ' + (p.sec < 0 ? '공통' : S.sections[p.sec].steps[p.step].label));
    $('#saveModal').hidden = true;
    if (p.sec >= 0 && mode === 'instant' && p.sec !== target().section) toast('저장했어요 — 그 장면을 선택하면 박스가 보여요');
  });
  const p0auto = () => !!TX.auto;
  // 선택한 프리셋(기본 문구 포함)을 지금 편집기 내용으로 덮어쓰기
  const curData = () => ({ t: $('#txMsg').value.trim(), style: TX.style, pos: TX.pos, color: TX.color, fs: TX.fs, ls: TX.ls, op: TX.op, gk: TX.gk, blend: TX.blend, sw: TX.sw, sc: TX.sc, so: TX.so, hold: TX.hold, auto: !!TX.auto, delay: TX.delay });
  function renderEditing() {
    const box = $('#txEditing');
    const ok = !!editing;
    $('#txUpdate').disabled = !ok;
    const ov = ok && editing.k === 'base' && overrides()[editing.key];
    $('#txRestore').hidden = !ov;
    box.innerHTML = ok ? '<b>수정 중</b> ' + esc(editing.label) + ' · 아래에서 고친 뒤 <b>수정 저장</b>을 누르세요 <button type="button" id="txEditX">선택 해제</button>' : '박스나 칩을 누르면 그 문구를 아래에서 고쳐 <b>수정 저장</b>할 수 있어요';
    box.classList.toggle('on', ok);
  }
  $('#txEditing').addEventListener('click', (e) => { if (e.target.id === 'txEditX') { editing = null; render(); } });
  $('#txUpdate').onclick = () => {
    if (!editing) return;
    const d = curData(); if (!d.t) { toast('문구를 입력하세요'); return; }
    const old = editing.k === 'saved' ? saved().find((x) => 's' + x.id === editing.key) : (boxList.concat(commonList).find((x) => x.key === editing.key));
    const showing = old && isShowing(old);
    let patch;
    if (editing.k === 'saved') patch = { presets: saved().map((x) => ('s' + x.id === editing.key ? Object.assign({}, x, d) : x)) };
    else patch = { overrides: Object.assign({}, overrides(), { [editing.key]: d }) };
    if (showing) patch.text = textObj(d);          // 화면에 떠 있던 문구면 바로 새 내용으로 교체
    send(patch, '수정 저장 ▶ ' + d.t.replace(/\n/g, ' '));
  };
  $('#txRestore').onclick = () => {
    if (!editing || editing.k !== 'base') return;
    if (!confirm('이 문구를 처음 기본값(content.js)으로 되돌릴까요?')) return;
    const o = Object.assign({}, overrides()); delete o[editing.key];
    send({ overrides: o }, '기본값으로 되돌림');
    setTimeout(() => { const p = boxList.concat(commonList).find((x) => x.key === editing.key); if (p) loadPreset(p); }, 300);
  };
  function renderTextNow() {
    const t = effTx();
    const el = $('#txNow');
    const on = t.msg && !(t.hold && Date.now() - (t.at || 0) > t.hold * 1000);
    el.className = on ? 'on' : '';
    el.textContent = on ? '표시 중: "' + t.msg.replace(/\n/g, ' / ') + '" · ' + styleName(t.style) + (t.hold ? ' · ' + t.hold + '초' : ' · 유지') : '화면에 표시 중인 텍스트 없음';
  }
  let wasOn = null;
  setInterval(() => {
    if (!state) return;
    const t = effTx(); const on = (t.msg && !(t.hold && Date.now() - (t.at || 0) > t.hold * 1000)) ? t.msg + '|' + t.n : '';
    if (wasOn !== null && on !== wasOn) render(); else renderTextNow();   // 유지시간·자동 텍스트가 바뀌면 박스 표시도 갱신
    wasOn = on;
  }, 1000);

  /* ---------- 이벤트 ---------- */
  $('#secs').addEventListener('click', (e) => {
    if (e.target.closest('[data-names]')) { openNames(); return; }
    const b = e.target.closest('[data-s]'); if (!b) return;
    const p = firstOn(+b.dataset.s); if (!p) { toast('이 섹션의 장면이 모두 꺼져 있어요'); return; }
    pick(p);
  });
  /* ---------- 장면 사이 전환 박스 ---------- */
  const TRS = S.transitions || [{ id: 'fade', name: '크로스페이드' }, { id: 'black', name: '블랙 경유' }, { id: 'cut', name: '컷' }];
  const trName = (id) => (TRS.find((t) => t.id === id) || { name: id }).name;
  const trOf = (si, ti) => (state.transMap || {})[si + '-' + ti];
  function prevOn(si, ti) { const n = stepFrom(flatIndex({ section: si, step: ti }), -1); return n >= 0 ? FLAT[n] : null; }
  function trBoxHtml(from, to, extra) {
    const own = trOf(to.section, to.step), eff = own || state.trans || 'fade';
    return '<button class="trbox' + (own ? ' set' : '') + (extra || '') + '" data-tr-sec="' + to.section + '" data-tr-step="' + to.step + '"><span class="ar">' + (from ? esc(stepOf(from).label) : '시작') + ' <i>→</i> ' + esc(stepOf(to).label) + '</span><b>' + esc(trName(eff)) + '</b><small>' + (own ? '이 장면 전용' : '기본 전환') + ' · 눌러서 변경</small></button>';
  }
  function trBox(si, ti) {
    const st = S.sections[si].steps[ti];
    if (!st.scene || isOff({ section: si, step: ti })) return '';
    return trBoxHtml(prevOn(si, ti), { section: si, step: ti });
  }
  function trBoxAfter(si) {
    const steps = S.sections[si].steps; let last = steps.length - 1;
    while (last >= 0 && isOff({ section: si, step: last })) last--;
    if (last < 0) return '';
    const n = stepFrom(flatIndex({ section: si, step: last }), 1); if (n < 0) return '';
    const to = FLAT[n]; if (!stepOf(to).scene) return '';
    return trBoxHtml({ section: si, step: last }, to, ' next');
  }
  let trTarget = null;
  const trModal = document.createElement('div'); trModal.className = 'modal'; trModal.id = 'trModal'; trModal.hidden = true;
  trModal.innerHTML = '<div class="mbox"><div class="mh"><b id="trTitle">전환 선택</b><button type="button" class="mx" data-trx="1">닫기</button></div><div class="trgrid" id="trGrid"></div></div>';
  ($('#app') || document.body).appendChild(trModal);
  function openTrPicker(si, ti) {
    if (locked) return;
    trTarget = { section: si, step: ti };
    const own = trOf(si, ti);
    const from = prevOn(si, ti);
    $('#trTitle').textContent = (from ? stepOf(from).label : '시작') + ' → ' + stepOf(trTarget).label;
    $('#trGrid').innerHTML = '<button data-trv="" class="' + (!own ? 'on' : '') + '"><b>기본 전환 따르기</b><small>지금 기본: ' + esc(trName(state.trans || 'fade')) + '</small></button>' +
      TRS.map((t) => '<button data-trv="' + t.id + '" class="' + (own === t.id ? 'on' : '') + '"><i class="tri tri-' + t.id + '"></i><b>' + esc(t.name) + '</b><small>' + esc(t.desc || '') + (t.d ? ' · ' + (t.d / 1000) + '초' : '') + '</small></button>').join('');
    trModal.hidden = false;
  }
  trModal.querySelector('.mh').insertAdjacentHTML('afterend', '<div class="trall"><label><input type="checkbox" id="trAll"> 고른 전환을 <b>모든 구간</b>에 적용 (따로 정한 구간 초기화)</label></div>');
  trModal.addEventListener('click', (e) => {
    if (e.target === trModal || e.target.closest('[data-trx]')) { trModal.hidden = true; return; }
    const b = e.target.closest('[data-trv]'); if (!b || !trTarget) return;
    const m = Object.assign({}, state.transMap || {}); const k = offKey(trTarget);
    if ($('#trAll').checked) { $('#trAll').checked = false; trModal.hidden = true; if (b.dataset.trv) send({ trans: b.dataset.trv, transMap: {} }, '모든 구간 전환 ▶ ' + trName(b.dataset.trv)); else send({ transMap: {} }, '모든 구간 → 기본 전환'); return; }
    if (b.dataset.trv) m[k] = b.dataset.trv; else delete m[k];
    send({ transMap: m }, '전환 ▶ ' + stepOf(trTarget).label + ' : ' + (b.dataset.trv ? trName(b.dataset.trv) : '기본'));
    trModal.hidden = true;
  });
  $('#transSeg').innerHTML = TRS.map((t) => '<button data-tr="' + t.id + '">' + esc(t.name) + '</button>').join('');

  /* ---------- 화면 배치: 사용 면 · 장면 좌우 이동 ---------- */
  let lyScope = localStorage.getItem('backwall:lyScope') || 'scene';
  const layO = () => { const L = state.layout || {}; return { face: L.face && L.face !== 'both' ? 'one' : 'both', pan: +L.pan || 0, panMap: Object.assign({}, L.panMap || {}) }; };
  const lyKey = () => offKey(target());
  const lySc = () => (lyScope === 'scene' && stepOf(target()).scene ? 'scene' : 'all');
  const panNow = () => { const L = layO(); return lySc() === 'scene' && L.panMap[lyKey()] != null ? +L.panMap[lyKey()] : L.pan; };
  function setPan(v, quiet) {
    if (locked || !state) return;
    v = Math.max(-100, Math.min(100, Math.round(v)));
    const L = layO();
    if (lySc() === 'scene') L.panMap[lyKey()] = v; else L.pan = v;
    const patch = { build: S.build, layout: L };
    if (quiet) sync.update(patch); else send({ layout: L }, '장면 이동 ▶ ' + panLabel(v));
  }
  const panLabel = (v) => (v === 0 ? '가운데' : (v < 0 ? '왼쪽 ' : '오른쪽 ') + Math.abs(v) + '%');
  let lyT = 0, lyLast = 0;
  $('#lyPan').addEventListener('input', (e) => {
    $('#lyPanV').textContent = panLabel(+e.target.value); renderLayMap(+e.target.value);
    clearTimeout(lyT); const run = () => { lyLast = Date.now(); setPan(+e.target.value, true); };
    if (Date.now() - lyLast > 120) run(); else lyT = setTimeout(run, 120);
  });
  $('#lay').addEventListener('click', (e) => {
    const f = e.target.closest('[data-f]');
    if (f) { if (locked) return; const L = layO(); L.face = f.dataset.f; send({ layout: L }, '사용 면 ▶ ' + f.textContent); return; }
    const b = e.target.closest('[data-ly]'); if (b) { setPan(panNow() + +b.dataset.ly); return; }
    if (e.target.closest('#lyZero')) { setPan(0); return; }
    if (e.target.closest('#lyUseAll')) { const L = layO(); delete L.panMap[lyKey()]; send({ layout: L }, '이 장면 → 기본 위치'); return; }
    const sc = e.target.closest('[data-sc]'); if (sc && sc.closest('#lyScope')) { lyScope = sc.dataset.sc; localStorage.setItem('backwall:lyScope', lyScope); render(); }
  });
  function renderLayMap(v) {
    const L = layO();
    const pct = L.face === 'one' ? 50 + (v / 100 * 1800) / 3360 * 100 : 50 + (v / 100 * 1200) / 6960 * 100;   // 메인 오브젝트(장면 가운데)가 보이는 위치
    $('#lyObj').style.left = pct.toFixed(2) + '%';
  }
  function renderLay() {
    if (!$('#lay')) return;
    const L = layO(), sc = lySc(), v = panNow();
    $('#lyFace').querySelectorAll('[data-f]').forEach((b) => b.classList.toggle('on', b.dataset.f === L.face));
    $('#lyScope').querySelectorAll('[data-sc]').forEach((b) => b.classList.toggle('on', b.dataset.sc === sc));
    if (document.activeElement !== $('#lyPan')) { $('#lyPan').value = v; $('#lyPanV').textContent = panLabel(v); }
    const own = L.panMap[lyKey()] != null;
    $('#lyWho').innerHTML = sc === 'scene' ? '<b>' + esc(stepOf(target()).label) + '</b> ' + (own ? '이 장면 전용 위치 <button type="button" class="lnk" id="lyUseAll">기본 위치 따르기</button>' : '기본 위치 사용 중 — 움직이면 이 장면 전용이 돼요') : '전용 위치가 없는 모든 장면에 적용';
    $('#lyMap').classList.toggle('one', L.face === 'one');
    document.querySelector('.pv-wrap').classList.toggle('one', L.face === 'one');
    renderLayMap(+$('#lyPan').value);
  }

  /* ---------- 방송 큐 (메인 LED TV + OAP) ---------- */
  const CQ = window.BWCues;
  const FL = { no: '번호 표시', code: '쿠폰 코드', reward: '보상 내용', note: '하단 안내', kicker: '윗줄 작은 글씨', head: '제목', big: '큰 숫자', unit: '단위', sub: '설명', period: '기간', i1: '순서 1', t1: '시간 1', i2: '순서 2', t2: '시간 2', i3: '순서 3', t3: '시간 3', i4: '순서 4', t4: '시간 4', label: '영상 이름', s1: '시즌 이름', from: '변경 전', to: '변경 후', note1: '안내 1', note2: '안내 2', v1: '숫자 1', u1: '단위 1', v2: '숫자 2', u2: '단위 2', v3: '숫자 3', u3: '단위 3', n1: '1위', n2: '2위', n3: '3위', p1: '1위 수치', p2: '2위 수치', p3: '3위 수치', l1: '왼쪽 제목', l2: '오른쪽 제목', foot: '하단 문구', c1: '분류 1', w1: '무기 1', c2: '분류 2', w2: '무기 2', c3: '분류 3', w3: '무기 3', c4: '분류 4', w4: '무기 4', v: '숫자', u: '단위', m1: '훈장 1 (년)', m2: '훈장 2 (년)', q: '질문', qb: '하단 LED 문구 ( | = 줄바꿈 )', who: '질문 출처', no1: '쿠폰 A 번호표시', code1: '쿠폰 A 코드', no2: '쿠폰 B 번호표시', code2: '쿠폰 B 코드' };
  const cueNow = () => state.cue || null;
  const cueLen = (cue, cs) => (cue.type === 'timer' ? CQ.totalLen(CQ.TIMERS[(cs && cs.mins)] || CQ.TIMERS[10]) : (cue.len || 0));
  const cuePos = (cs) => (!cs ? 0 : cs.play === 'play' ? (+cs.pos || 0) + (Date.now() - (+cs.at || Date.now())) / 1000 : (+cs.pos || 0));
  let cqMins = 10, cqPreview = null;
  function cueGo(id, extra) {
    if (locked) return;
    const cue = CQ.find(id); if (!cue) return;
    const isVid = cue.type === 'video' || cue.type === 'timer';
    const cs = Object.assign(CQ.newCue(cue, cueNow(), state.timerMins || cqMins), extra || {});
    send({ cue: cs }, '큐 ▶ ' + cue.oap + ' ' + cue.title);
  }
  // 클릭 공개(퀴즈 · 카드)가 있는 큐는 "다음 큐"가 먼저 한 장씩 공개
  function cueStep(d) {
    const c = cueNow(); const cue = c && CQ.find(c.id); if (!cue || !cue.steps || locked) return false;
    const st = Math.max(0, Math.min(cue.steps, (+c.step || 0) + d));
    if (st === (+c.step || 0)) return false;
    send({ cue: Object.assign({}, c, { step: st }) }, cue.title + ' ▶ ' + (st ? st + '/' + cue.steps + ' 공개' : '처음으로'));
    return true;
  }
  // 다음/이전: 관리자 방송 큐 버튼 · 아래 큰 버튼 · 태블릿 모두 같은 규칙 (BWCues.nav)
  //  다음 = 카드 한 장 공개 → 다 공개되면 다음 큐 / 이전 = 공개한 카드 한 장만 다시 덮기 → 없으면 이전 큐
  function cueMove(d) {
    if (locked) return;
    const r = CQ.nav(state, d);
    if (!r) { toast(d > 0 ? '마지막 큐예요' : '처음이에요'); return; }
    send({ cue: r.cue }, (d > 0 ? '다음 ▶ ' : '◀ 이전 ') + r.label);
  }
  function cueCtl(action) {
    const cs = cueNow(); if (!cs || locked) return; const cue = CQ.find(cs.id); if (!cue) return;
    const n = Object.assign({}, cs);
    if (action === 'pause') { n.pos = cuePos(cs); n.play = 'pause'; n.at = 0; }
    else if (action === 'resume') { n.play = 'play'; n.at = Date.now(); }
    else if (action === 'restart') { n.pos = 0; n.play = 'play'; n.at = Date.now(); }
    else if (action === 'stop') { n.pos = 0; n.play = 'pause'; n.at = 0; }
    send({ cue: n }, cue.title + ' ▶ ' + ({ pause: '일시정지', resume: '계속', restart: '처음부터', stop: '정지' }[action]));
  }
  function renderCues() {
    if (!$('#cqList') || !CQ) return;
    const cs = cueNow(), curId = cs && cs.id;
    let html = '', sec = '';
    CQ.CUES.forEach((c) => {
      if (c.sec !== sec) { sec = c.sec; html += '<div class="cq-sec">' + esc(sec) + '</div>'; }
      const ed = state.cueEdits && state.cueEdits[c.id];
      const f = CQ.fieldsOf(c, state.cueEdits);
      const sub = c.type === 'coupon' ? f.code : c.type === 'qa' ? f.q : c.type === 'qalist' ? '질문 7개 한 화면에' : c.type === 'coupon2' ? f.code1 + ' · ' + f.code2 : (f.head || f.label || '');
      html += '<button type="button" class="cq-it' + (c.id === curId ? ' on' : '') + (c.type === 'video' || c.type === 'timer' ? ' vid' : '') + '" data-cq="' + c.id + '"><span class="o">' + esc(c.oap) + '</span><span class="t"><b>' + esc(c.title) + (ed ? ' <em>수정됨</em>' : '') + '</b><small>' + esc(sub) + '</small></span>' + (Object.keys(c.f || {}).length ? '<span class="e" data-cqe="' + c.id + '" title="내용 고치기">✎</span>' : '') + '</button>';
    });
    $('#cqList').innerHTML = html;
    $('#cqTv').classList.toggle('on', !(state.tv && state.tv.on === false));
    $('#cqTv').textContent = (state.tv && state.tv.on === false) ? 'TV 표시 꺼짐' : 'TV 표시 켜짐';
    // 지금 송출 중 미리보기
    if (!cqPreview) { cqPreview = CQ.mount($('#cqPvHost'), { role: 'admin' }); /* 미리보기도 실제 영상 재생 (소리 없음) */ const fitPv = () => { $('#cqPvHost').style.transform = 'scale(' + ($('#cqPv').clientWidth / 1920) + ')'; }; fitPv(); if (window.ResizeObserver) new ResizeObserver(fitPv).observe($('#cqPv')); }
    const has = cqPreview.show(state);
    const cue = curId ? CQ.find(curId) : null;
    $('#cqPvTag').textContent = cue ? cue.oap + ' · ' + cue.title : '대기 — 큐 없음';
    $('#cqPv').classList.toggle('live', !!has);
    let ctl = '';
    if (cue && cue.steps) {
      const st = +cs.step || 0;
      ctl += '<div class="cq-step"><b>' + (st >= cue.steps ? '모두 공개됨' : (st + 1) + '번째 공개 대기') + '</b><small>' + st + ' / ' + cue.steps + ' · "다음 큐"도 한 장씩 공개해요</small><div class="vb"><button type="button" class="go" data-cqs="1"' + (st >= cue.steps ? ' disabled' : '') + '>공개 ▶</button><button type="button" data-cqs="-1"' + (st ? '' : ' disabled') + '>◀ 되돌리기</button></div></div>';
    }
    if (cue && (cue.type === 'timer' || cue.type === 'video')) {
      const len = cueLen(cue, cs), p = Math.min(len || 1e9, cuePos(cs));
      ctl += '<div class="oc-vid"><div class="vt"><b id="cqTime">' + (len ? mmss(len - p) : mmss(p)) + '</b><small>' + (len ? '남은 시간' : '재생 시간') + ' · ' + (cs.play === 'play' ? '재생 중' : '일시정지') + '</small></div><div class="vb"><button type="button" data-cqc="restart">▶ 처음부터</button>' + (cs.play === 'play' ? '<button type="button" data-cqc="pause">❚❚ 일시정지</button>' : '<button type="button" data-cqc="resume">▶ 계속</button>') + '<button type="button" data-cqc="stop">■ 정지</button></div></div>';
    }
    ctl += '<div class="cq-mins"><span>카운트다운 길이</span>' + [10, 15, 30].map((m) => '<button type="button" data-cqm="' + m + '" class="' + (((cue && cue.type === 'timer' && cs.mins) || state.timerMins || cqMins) === m ? 'on' : '') + '">' + m + '분</button>').join('') + '</div>';
    if (cue && (cue.type === 'video' || cue.type === 'timer')) {
      const cv0 = (state.cueVol || {})[cue.id], cv = cv0 != null ? cv0 : (cue.vol != null ? cue.vol : 100);
      ctl += '<div class="cq-audio cq-cv"><span>🎚 이 영상 볼륨</span><label><input type="range" min="0" max="100" step="5" value="' + cv + '" data-cuevol="' + cue.id + '"><output>' + cv + '</output></label><small>' + esc(cue.title) + ' 에만 적용 · 저장돼요 (미드나잇 미호 기본 15 · 다른 영상 기본 100)</small></div>';
    }
    const au = Object.assign({ out: 'oap', vol: 100 }, state.audio || {});
    ctl += '<div class="cq-audio"><span>🔊 영상 소리 나오는 곳</span>' + [['oap', 'OAP'], ['main', '메인 LED'], ['admin', '이 관리자 PC'], ['none', '끄기']].map((x) => '<button type="button" data-au="' + x[0] + '" class="' + (au.out === x[0] ? 'on' : '') + '">' + x[1] + '</button>').join('') + '<label>볼륨 <input type="range" min="0" max="100" step="5" value="' + au.vol + '" data-auvol><output>' + au.vol + '</output></label><small>소리가 안 나오면 그 화면을 마우스로 한 번 클릭하세요 (브라우저 자동재생 정책)</small></div>';
    if (!(document.activeElement && document.activeElement.matches && document.activeElement.matches('[data-auvol],[data-cuevol]'))) $('#cqCtl').innerHTML = ctl;
  }
  // ---------- 현장 영상 파일 (각 LED PC 브라우저에 저장) ----------
  const MEDIA_NM = { timer10: '10분', timer15: '15분', timer30: '30분', roadmap: '로드맵 영상', miho: '미드나잇미호' };
  function renderMedia() {
    const box = document.getElementById('cqMedia'); if (!box) return;
    const leds = presence.filter((x) => (x.out || 'main') === 'main' || x.out === 'oap');
    const nm = (x) => (x.out === 'oap' ? 'OAP' : '메인 LED' + (x.half ? (x.half === 'L' ? ' 왼쪽' : ' 오른쪽') : ''));
    const rows = leds.length ? leds.map((x) => '<div class="md-row"><b>' + nm(x) + '</b>' + Object.keys(MEDIA_NM).map((k) => '<span class="' + ((x.media || []).indexOf(k) >= 0 ? 'ok' : '') + '">' + MEDIA_NM[k] + '</span>').join('') + '</div>').join('') : '<div class="md-row"><small>연결된 LED 화면이 없어요</small></div>';
    const me = window.BWMedia ? BWMedia.list() : [];
    box.innerHTML = '<div class="md-h"><b>현장 영상 파일</b><small>사이트에 올리지 않고 현장 폴더의 영상을 바로 틀어요. 영상을 트는 PC마다 따로 저장돼요. 초록색 = 그 화면에 파일 있음 · 영상(타이머 · 미호 · 로드맵)은 모두 여기서 넣어야 재생돼요</small></div>' + rows +
      '<div class="md-act"><button type="button" class="fxb" id="mdOpen">LED 화면에 「영상 넣기」 창 띄우기</button><span>→ 각 LED PC에서 파일을 고르거나 끌어다 놓기 (LED 화면에서 M키로도 열려요)</span></div>' +
      '<div class="md-act"><label class="fxb" style="cursor:pointer">📂 영상 파일 여러 개 한 번에 (이름으로 자동)<input type="file" accept="video/*" multiple data-mdmulti hidden></label></div>' + '<div class="md-act"><span>이 관리자 PC에 넣기 (같은 PC·같은 브라우저에서 LED 화면을 띄울 때)</span>' + Object.keys(MEDIA_NM).map((k) => '<label class="fxb' + (me.indexOf(k) >= 0 ? ' on' : '') + '">' + MEDIA_NM[k] + (me.indexOf(k) >= 0 ? ' ✔' : '') + '<input type="file" accept="video/*" data-md="' + k + '" hidden></label>').join('') + '</div>';
  }
  document.addEventListener('click', (e) => { if (e.target.id === 'mdOpen') { send({ mediaPanel: (state.mediaPanel || 0) + 1 }, 'LED 화면에 영상 넣기 창 띄움'); toast('각 LED 화면에 「영상 넣기」 창이 떴어요'); } });
  document.addEventListener('change', (e) => { if (e.target.dataset && e.target.dataset.mdmulti !== undefined && window.BWMedia) { BWMedia.autoPut(e.target.files); e.target.value = ''; } });
  document.addEventListener('change', (e) => { const k = e.target.dataset && e.target.dataset.md; if (k && e.target.files[0] && window.BWMedia) BWMedia.put(k, e.target.files[0]); });
  window.addEventListener('bwmedia', () => renderMedia());
  setInterval(renderMedia, 3000);
  setInterval(() => { const el = document.getElementById('cqTime'); const cs = state && cueNow(); if (el && cs) { const cue = CQ.find(cs.id); const len = cueLen(cue, cs), p = Math.min(len || 1e9, cuePos(cs)); el.textContent = len ? mmss(len - p) : mmss(p); } }, 500);
  document.addEventListener('change', (e) => { if (e.target.matches && e.target.matches('[data-auvol]')) send({ audio: Object.assign({ out: 'oap', vol: 100 }, state.audio || {}, { vol: +e.target.value }) }, '영상 볼륨 ' + e.target.value); });
  document.addEventListener('input', (e) => { if (e.target.matches && e.target.matches('[data-auvol],[data-cuevol]')) e.target.nextElementSibling.textContent = e.target.value; });
  document.addEventListener('change', (e) => { const id = e.target.dataset && e.target.dataset.cuevol; if (id) send({ cueVol: Object.assign({}, state.cueVol || {}, { [id]: +e.target.value }) }, '영상 볼륨 ' + e.target.value + ' ▶ ' + (CQ.find(id) || {}).title); });
  if ($('#cuep') && CQ) {
    $('#cqList').addEventListener('click', (e) => {
      const ed = e.target.closest('[data-cqe]'); if (ed) { e.stopPropagation(); openCueEdit(ed.dataset.cqe); return; }
      const b = e.target.closest('[data-cq]'); if (!b) return;
      const cs = cueNow();
      if (cs && cs.id === b.dataset.cq) { if (cueStep(1)) return; if (confirm('지금 나가는 큐예요. 내릴까요?')) send({ cue: null }, '큐 내림'); return; }   // 공개 남은 큐는 다시 누르면 한 장씩 공개
      cueGo(b.dataset.cq);
    });
    $('#cqCtl').addEventListener('click', (e) => {
      const c = e.target.closest('[data-cqc]'); if (c) { cueCtl(c.dataset.cqc); return; }
      const st = e.target.closest('[data-cqs]'); if (st) { cueStep(+st.dataset.cqs); return; }
      const au = e.target.closest('[data-au]'); if (au) { send({ audio: Object.assign({ out: 'oap', vol: 100 }, state.audio || {}, { out: au.dataset.au }) }, '영상 소리 ▶ ' + au.textContent); return; }
      const m = e.target.closest('[data-cqm]'); if (m) { cqMins = +m.dataset.cqm; send({ timerMins: cqMins }, '카운트다운 ' + cqMins + '분'); const cs = cueNow(); if (cs && cs.id === 'timer') cueGo('timer', { mins: cqMins, n: (cs.n || 0) + 1 }); else { renderCues(); toast(cqMins + '분 카운트다운 — #1 카운트다운 큐를 누르면 시작'); } }
    });
    $('#cqNext').onclick = () => cueMove(1);
    $('#cqPrev').onclick = () => cueMove(-1);
    $('#cqClear').onclick = () => { if (cueNow()) send({ cue: null }, 'TV · OAP 큐 내림'); };
    $('#cqTv').onclick = () => { const on = !(state.tv && state.tv.on === false); send({ tv: { on: !on } }, on ? 'TV 표시 끔' : 'TV 표시 켬'); };
  }
  let cqEditId = null;
  function openCueEdit(id) {
    if (locked) return;
    const cue = CQ.find(id); if (!cue) return; cqEditId = id;
    const cur = CQ.fieldsOf(cue, state.cueEdits);
    $('#cqMTitle').textContent = cue.oap + ' · ' + cue.title;
    $('#cqFields').innerHTML = Object.keys(cue.f).map((k) => '<label class="nmrow"><span class="no" style="width:120px;font-family:var(--sans);font-size:13px">' + esc(FL[k] || k) + '</span><input data-k="' + k + '" value="' + esc(cur[k]) + '" placeholder="' + esc(cue.f[k]) + '"></label>').join('');
    $('#cqModal').hidden = false;
  }
  if ($('#cqModal')) {
    $('#cqMClose').onclick = () => { $('#cqModal').hidden = true; };
    $('#cqModal').addEventListener('click', (e) => { if (e.target.id === 'cqModal') $('#cqModal').hidden = true; });
    $('#cqMReset').onclick = () => { $('#cqFields').querySelectorAll('input').forEach((i) => { i.value = i.placeholder; }); };
    $('#cqMSave').onclick = () => {
      const cue = CQ.find(cqEditId); if (!cue) return;
      const d = {}; $('#cqFields').querySelectorAll('input').forEach((i) => { const v = i.value.trim(); if (v && v !== cue.f[i.dataset.k]) d[i.dataset.k] = v; });
      const all = Object.assign({}, state.cueEdits || {}); if (Object.keys(d).length) all[cqEditId] = d; else delete all[cqEditId];
      send({ cueEdits: all }, '큐 내용 저장 ▶ ' + cue.title); $('#cqModal').hidden = true;
    };
  }

  /* ---------- LED 출력 3종 (메인 · 하단 · OAP) ---------- */
  const OUTS = S.outputs || {};
  const VIEWS = S.views || [];
  const outO = () => { const o = state.outs || {}; return { main: Object.assign({ on: true }, o.main || {}), bottom: Object.assign({ on: true, view: 'curtain', bright: 100 }, o.bottom || {}), oap: Object.assign({ on: true, view: 'cue', bright: 100 }, o.oap || {}) }; };
  // 뷰 썸네일: 메인 이미지에서 그 사각형만 잘라 보여줌 (가벼운 정지 화면)
  const viewThumb = (v) => { if (v && v.kind === 'cue') return 'background:#1a0b07 url(assets/oap_timer_poster.webp) 50% 50%/cover no-repeat'; if (v && (v.kind === 'image' || v.kind === 'video')) return 'background:#000 url(' + (v.poster || v.src) + ') 50% 50%/cover no-repeat'; if (!v || !v.rect) return 'background:#000'; const [x, y, w, h] = v.rect; const sx = 6960 / w, sy = 1080 / h; return 'background-image:url(assets/lounge_main4.webp);background-size:' + (sx * 100).toFixed(1) + '% ' + (sy * 100).toFixed(1) + '%;background-position:' + (x / (6960 - w) * 100).toFixed(2) + '% ' + (y / (1080 - h) * 100).toFixed(2) + '%'; };
  const outUrl = (k) => { const q = new URLSearchParams(location.search); q.delete('pv'); q.set('out', k); return 'led.html?' + q.toString(); };
  const halfCnt = () => { const m = presence.filter((x) => (x.out || 'main') === 'main'); const L = m.filter((x) => x.half === 'L').length, R = m.filter((x) => x.half === 'R').length, F = m.length - L - R; return '전체 ' + F + ' · 왼쪽 ' + L + ' · 오른쪽 ' + R; };
  // OAP 영상 재생 상태 → 남은 시간 표시
  const VID_LEN = 901;
  const vidPos = (vs) => (vs.state === 'play' ? (+vs.pos || 0) + (Date.now() - (+vs.at || Date.now())) / 1000 : (+vs.pos || 0));
  const mmss = (t) => { t = Math.max(0, Math.round(t)); return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
  function videoCtl(vs) {
    const p = Math.min(VID_LEN, vidPos(vs));
    return '<div class="oc-vid"><div class="vt"><b id="vidTime">' + mmss(VID_LEN - p) + '</b><small>남은 시간 · ' + ({ play: '재생 중', pause: '일시정지', stop: '정지' }[vs.state] || '정지') + '</small></div>' +
      '<div class="vb"><button type="button" data-vid="restart">▶ 처음부터</button>' + (vs.state === 'play' ? '<button type="button" data-vid="pause">❚❚ 일시정지</button>' : '<button type="button" data-vid="resume"' + (vs.state === 'stop' ? ' disabled' : '') + '>▶ 계속</button>') + '<button type="button" data-vid="stop">■ 정지</button></div></div>';
  }
  setInterval(() => { const el = document.getElementById('vidTime'); if (el && state) { const vs = outO().oap.video; el.textContent = mmss(VID_LEN - Math.min(VID_LEN, vidPos(vs))); } }, 500);
  function renderOuts() {
    const g = $('#outsGrid'); if (!g) return;
    const O = outO();
    const cnt = (o) => presence.filter((x) => (x.out || 'main') === o).length;
    g.innerHTML = ['main', 'bottom', 'oap'].map((k) => {
      const c = OUTS[k] || {}, o = O[k];
      const on = k === 'main' ? !state.blackout : o.on !== false;
      const n = cnt(k);
      const v = k === 'main' ? null : VIEWS.find((x) => x.id === o.view);
      const thumb = k === 'main' ? 'background-image:' + (state.wall && state.wall !== 'ny' ? 'url(assets/lounge_alt_' + state.wall + '.webp),' : '') + 'url(assets/lounge_main4.webp);background-size:' + (state.wall && state.wall !== 'ny' ? '49.5% 100%,' : '') + 'cover;background-position:' + (state.wall && state.wall !== 'ny' ? '100% 0,' : '') + '50% 50%;background-repeat:no-repeat' : viewThumb(v);
      return '<div class="oc' + (on ? ' on' : ' off') + '" data-out="' + k + '">' +
        '<div class="oc-top"><div><b>' + esc(c.label || k) + '</b><small>' + esc(c.sub || '') + '</small></div><span class="oc-st ' + (n ? 'ok' : 'bad') + '"><i></i>' + (n ? n + '대 연결' : '연결 없음') + '</span></div>' +
        '<div class="oc-pv' + (k === 'main' ? ' wide' : '') + '" style="' + thumb + '"><span>' + (on ? (k === 'main' ? 'ON AIR' : esc(v ? v.name : '')) : 'OFF') + '</span></div>' +
        '<div class="oc-row"><button class="oc-pw" type="button" data-pw="' + k + '">' + (on ? '● 켜짐 — 눌러서 끄기' : '○ 꺼짐 — 눌러서 켜기') + '</button><a class="oc-link" href="' + outUrl(k) + '" target="_blank" rel="noopener">' + (k === 'main' ? '전체 화면 ↗' : '화면 열기 ↗') + '</a></div>' +
        (k === 'main' ? '<div class="oc-row half"><span>반반 나눠 켜기 (PC 2대)</span><a class="oc-link" href="' + outUrl(k) + '&half=L" target="_blank" rel="noopener">왼쪽 절반 ↗</a><a class="oc-link" href="' + outUrl(k) + '&half=R" target="_blank" rel="noopener">오른쪽 절반 ↗</a><em>' + halfCnt() + '</em></div>' : '') +
        (k === 'main' ? '<div class="oc-wall"><span>오른쪽 창밖 기본 풍경</span>' + [['ny', '뉴욕 야경'], ['seoul', '서울 야경'], ['lotte', '롯데타워 · 한강']].map((w) => '<button type="button" data-wall="' + w[0] + '" class="' + ((state.wall || 'ny') === w[0] ? 'on' : '') + '">' + w[1] + '</button>').join('') + '<small>미드나잇 미호 영상 동안은 네온 거리로 바뀌었다가 다음 큐에서 돌아와요</small></div><div class="oc-note">장면·텍스트·전환은 아래에서 조작 · 끄면 블랙아웃</div>' :
          (k === 'bottom' ? '<div class="oc-row half"><span>LED 1개씩 따로 켜기</span><a class="oc-link" href="' + outUrl(k) + '&u=1" target="_blank" rel="noopener">왼쪽 1번 ↗</a><a class="oc-link" href="' + outUrl(k) + '&u=2" target="_blank" rel="noopener">오른쪽 2번 ↗</a></div>' : '') +
          (v && v.kind === 'video' ? videoCtl(o.video) : '') +
          '<div class="oc-views">' + VIEWS.filter((x) => !x.outs || x.outs.indexOf(k) >= 0).map((x) => '<button type="button" data-view="' + x.id + '" class="' + (x.id === o.view ? 'on' : '') + '">' + esc(x.name) + '</button>').join('') + '</div>' +
          '<label class="oc-br">밝기 <input type="range" min="0" max="100" step="5" value="' + (o.bright == null ? 100 : o.bright) + '" data-br="' + k + '"><output>' + (o.bright == null ? 100 : o.bright) + '</output></label>') +
        '</div>';
    }).join('');
    // 하단 LED 미리보기: 쿠폰 큐가 나가는 중이면 커튼 위에 쿠폰을 같이 보여줌 (LED 화면과 동일)
    const cs = state.cue, cue = cs && window.BWCues && BWCues.find(cs.id);
    const pv = g.querySelector('.oc[data-out="bottom"] .oc-pv');
    if (pv && cue && (cue.type === 'coupon' || cue.type === 'coupon2' || cue.type === 'qa' || cue.bottom === 'names') && O.bottom.on !== false) {
      const host = document.createElement('div');
      host.className = 'noanim';
      host.style.cssText = 'position:absolute;left:0;top:0;width:1920px;height:540px;transform-origin:0 0;pointer-events:none;transform:scale(' + ((pv.clientWidth || 360) / 1920) + ')';
      host.innerHTML = BWCues.renderBottomStatic(cue.id);
      pv.style.position = 'relative'; pv.style.overflow = 'hidden'; pv.appendChild(host);
      const tag = pv.querySelector('span'); if (tag) { tag.textContent = '커튼 + ' + cue.title; tag.style.zIndex = 2; }
    }
  }
  if ($('#outsGrid')) {
    $('#outsGrid').addEventListener('click', (e) => {
      if (locked) return;
      const wl = e.target.closest('[data-wall]'); if (wl) { send({ wall: wl.dataset.wall }, '창밖 풍경 ▶ ' + wl.textContent); return; }
      const pw = e.target.closest('[data-pw]');
      if (pw) { const k = pw.dataset.pw; if (k === 'main') { send({ blackout: !state.blackout }, state.blackout ? '메인 LED 켬' : '메인 LED 끔 (블랙아웃)'); return; } const O = outO(); O[k].on = O[k].on === false; send({ outs: O }, (OUTS[k] || {}).label + (O[k].on ? ' 켬' : ' 끔')); return; }
      const vc = e.target.closest('[data-vid]');
      if (vc) {
        const O = outO(), vs = O.oap.video, now = Date.now();
        if (vc.dataset.vid === 'restart') O.oap.video = { state: 'play', pos: 0, at: now };
        else if (vc.dataset.vid === 'pause') O.oap.video = { state: 'pause', pos: vidPos(vs), at: 0 };
        else if (vc.dataset.vid === 'resume') O.oap.video = { state: 'play', pos: vs.pos || 0, at: now };
        else O.oap.video = { state: 'stop', pos: 0, at: 0 };
        send({ outs: O }, 'OAP 영상 ▶ ' + vc.textContent.trim()); return;
      }
      const vb = e.target.closest('[data-view]');
      if (vb) { const k = vb.closest('[data-out]').dataset.out; const O = outO(); O[k].view = vb.dataset.view; send({ outs: O }, (OUTS[k] || {}).label + ' ▶ ' + vb.textContent); }
    });
    let brT = 0;
    $('#outsGrid').addEventListener('input', (e) => {
      const r = e.target.closest('[data-br]'); if (!r || locked) return;
      r.nextElementSibling.textContent = r.value;
      clearTimeout(brT); brT = setTimeout(() => { const O = outO(); O[r.dataset.br].bright = +r.value; sync.update({ build: S.build, outs: O }); }, 120);
    });
  }

  /* ---------- 배경 효과 ---------- */
  const BGD = { smoke: 100, particles: 100, fx: {}, every: 14, amt: 60, tone: 'warm' };
  // 편집 범위: 'scene' = 지금 장면 전용(state.bgfxMap['섹션-스텝']) · 'all' = 모든 장면 공통(state.bgfx)
  let bxScope = localStorage.getItem('backwall:bxScope') || 'scene';
  const gbg = () => Object.assign({}, BGD, state.bgfx || {}, { fx: Object.assign({}, (state.bgfx || {}).fx || {}) });
  const bxKey = () => offKey(target());
  const ownBg = () => (state.bgfxMap || {})[bxKey()];
  const sceneOk = () => !!stepOf(target()).scene;
  const scopeNow = () => (bxScope === 'scene' && sceneOk() ? 'scene' : 'all');
  const bg = () => { if (scopeNow() === 'all') return gbg(); const o = ownBg(); return o ? Object.assign({}, gbg(), o, { fx: Object.assign({}, o.fx || {}) }) : gbg(); };
  const bgPatch = (nb) => scopeNow() === 'all' ? { bgfx: nb } : { bgfxMap: Object.assign({}, state.bgfxMap || {}, { [bxKey()]: Object.assign({}, nb, { fx: nb.fx || {} }) }) };
  const hasBgx = !!$('#bgx');
  if (hasBgx) {
    $('#bxFx').innerHTML = (S.bgEffects || []).map((f) => '<button data-v="' + f.id + '" title="' + esc(f.desc) + '">' + esc(f.name) + '</button>').join('');
    $('#bxTone').innerHTML = (S.bgTones || []).map((c) => '<button data-v="' + c.id + '"><i class="sw" style="background:' + c.hex + ';color:' + c.hex + '"></i>' + esc(c.name) + '</button>').join('');
    let bxT = 0, bxLast = 0, bxPend = {};
    const bxPush = (patch, now) => {
      if (locked || !state) return;
      Object.assign(bxPend, patch);
      clearTimeout(bxT);
      const run = () => { bxLast = Date.now(); const nb = Object.assign(bg(), bxPend); bxPend = {}; sync.update(Object.assign({ build: S.build }, bgPatch(nb))); };
      if (now || Date.now() - bxLast > 150) run(); else bxT = setTimeout(run, 150);
    };
    [['#bxSmoke', 'smoke'], ['#bxEvery', 'every'], ['#bxAmt', 'amt']].forEach(([sel, k]) => {
      $(sel).addEventListener('input', (e) => { $(sel + 'V').textContent = e.target.value; bxPush({ [k]: +e.target.value }); });
    });
    $('#bxPart').addEventListener('input', (e) => { $('#bxPartV').textContent = e.target.value; });
    $('#bxPart').addEventListener('change', (e) => { bxPush({ particles: +e.target.value }, true); toast('파티클 양 ' + e.target.value + '% — 장면을 다시 그려요'); });
    $('#bxFx').addEventListener('click', (e) => {
      const b = e.target.closest('[data-v]'); if (!b || locked) return;
      const fx = bg().fx; fx[b.dataset.v] = !fx[b.dataset.v]; if (!fx[b.dataset.v]) delete fx[b.dataset.v];
      send(bgPatch(Object.assign(bg(), { fx })), (fx[b.dataset.v] ? '효과 켬 ▶ ' : '효과 끔 ▶ ') + b.textContent);
    });
    $('#bxTone').addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (!b || locked) return; send(bgPatch(Object.assign(bg(), { tone: b.dataset.v })), '빛 색 ▶ ' + b.textContent); });
    $('#bxReset').onclick = () => {
      if (locked) return;
      if (scopeNow() === 'scene') { if (!ownBg()) { toast('이 장면은 이미 공통 설정을 쓰고 있어요'); return; } const m = Object.assign({}, state.bgfxMap || {}); delete m[bxKey()]; send({ bgfxMap: m }, '이 장면 → 공통 설정으로'); }
      else { if (!confirm('공통 배경 효과를 처음 값으로 되돌릴까요? (장면 전용 설정은 그대로)')) return; send({ bgfx: Object.assign({}, BGD) }, '공통 배경 효과 초기화'); }
    };
    $('#bxScope').addEventListener('click', (e) => { const b = e.target.closest('[data-sc]'); if (!b) return; if (b.dataset.sc === 'scene' && !sceneOk()) { toast('검은 화면에는 장면 전용 효과를 줄 수 없어요'); return; } bxScope = b.dataset.sc; localStorage.setItem('backwall:bxScope', bxScope); render(); });
    $('#bxCopyAll').onclick = () => {
      if (locked || !confirm('지금 보이는 설정을 모든 장면에 똑같이 적용할까요?\n(장면 전용 설정은 모두 지워지고 공통 설정 하나로 맞춰져요)')) return;
      send({ bgfx: Object.assign(bg(), { fx: bg().fx || {} }), bgfxMap: {} }, '배경 효과 → 모든 장면 동일');
    };
  }
  function renderBgx() {
    if (!hasBgx) return;
    const b = bg(), sc = scopeNow(), own = ownBg(), cnt = Object.keys(state.bgfxMap || {}).length;
    $('#bxScope').querySelectorAll('[data-sc]').forEach((x) => x.classList.toggle('on', x.dataset.sc === sc));
    $('#bxScope').querySelector('[data-sc="scene"]').disabled = !sceneOk();
    $('#bxWho').innerHTML = sc === 'scene' ? '<b>' + esc(stepOf(target()).label) + '</b> ' + (own ? '<em class="own">이 장면 전용 설정</em>' : '<em>공통 설정 사용 중 — 바꾸면 이 장면 전용이 돼요</em>') : '<b>모든 장면 공통</b> <em>' + (cnt ? '전용 설정이 있는 ' + cnt + '개 장면은 그 설정이 우선' : '전용 설정 없음') + '</em>';
    $('#bxReset').textContent = sc === 'scene' ? '공통으로 되돌리기' : '공통 초기화';
    $('#bxReset').disabled = sc === 'scene' && !own;
    [['#bxSmoke', 'smoke'], ['#bxPart', 'particles'], ['#bxEvery', 'every'], ['#bxAmt', 'amt']].forEach(([sel, k]) => { if (document.activeElement !== $(sel)) { $(sel).value = b[k]; $(sel + 'V').textContent = b[k]; } });
    $('#bxFx').querySelectorAll('button').forEach((x) => x.classList.toggle('on', !!b.fx[x.dataset.v]));
    $('#bxTone').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x.dataset.v === b.tone));
    const hb = $('#bxHidden'); if (hb) { const n = Object.keys(hiddenT()).length; hb.disabled = !n; hb.textContent = '삭제한 기본 문구 되돌리기' + (n ? ' (' + n + ')' : ''); }
  }
  if ($('#bxHidden')) $('#bxHidden').onclick = () => { if (!Object.keys(hiddenT()).length) return; if (confirm('삭제한 기본 문구를 모두 되돌릴까요?')) send({ hiddenTexts: {} }, '기본 문구 복구'); };
  if ($('#bxHideAll')) $('#bxHideAll').onclick = () => { if (!confirm('content.js 기본 문구(장면 텍스트 박스 + 공통 칩)를 모두 삭제할까요?\n직접 저장한 프리셋은 그대로 남아요. 나중에 되돌릴 수 있어요.')) return; const h = {}; allBaseKeys().forEach((k) => { h[k] = true; }); send({ hiddenTexts: h }, '기본 문구 모두 삭제'); };
  /* ---------- 장면 이름 편집 ---------- */
  const nmModal = document.createElement('div'); nmModal.className = 'modal'; nmModal.id = 'nmModal'; nmModal.hidden = true;
  nmModal.innerHTML = '<div class="mbox nmbox"><div class="mh"><b>장면 이름 · 순서 바꾸기</b><button type="button" class="mx" data-nmx="1">닫기</button></div><p class="nmhelp">▲▼로 순서를 바꾸고 이름을 고친 뒤 저장하세요. 비워두면 처음 이름으로 돌아가요. 모든 관리자·리모컨에 바로 반영돼요.</p><div class="nmlist" id="nmList"></div><div class="nmact"><button type="button" class="fxb" id="nmReset">모두 처음 이름으로</button><button type="button" class="txgo" id="nmSave"><b>저장</b></button></div></div>';
  ($('#app') || document.body).appendChild(nmModal);
  function renumber() { [...$('#nmList').children].forEach((n, pos) => { n.querySelector('.hd .no').textContent = pos; n.querySelectorAll('.nmrow:not(.hd) .no').forEach((x, k) => { x.textContent = pos + '-' + (k + 1); }); }); }
  function openNames() {
    if (locked) return;
    const O = BWLabels.orig, L = state.labels || {};
    $('#nmList').innerHTML = BWOrder(state).map((si) => { const sec = S.sections[si]; return '<div class="nmsec" data-si="' + si + '"><div class="mv"><button type="button" data-mv="-1" title="위로">▲</button><button type="button" data-mv="1" title="아래로">▼</button></div><label class="nmrow hd"><span class="no"></span><input data-k="s' + si + '" value="' + esc(L['s' + si] || '') + '" placeholder="' + esc(O[si].label) + '"></label>' +
      sec.steps.map((st, ti) => '<label class="nmrow"><span class="no">' + si + '-' + (ti + 1) + '</span><input data-k="t' + si + '-' + ti + '" value="' + esc(L['t' + si + '-' + ti] || '') + '" placeholder="' + esc(O[si].steps[ti]) + '"></label>').join('') + '</div>'; }).join('');
    renumber();
    // 처음엔 지금 이름을 채워서 보여줌 (바로 고칠 수 있게)
    $('#nmList').querySelectorAll('input').forEach((i) => { if (!i.value) i.value = i.placeholder; });
    nmModal.hidden = false;
  }
  nmModal.addEventListener('click', (e) => {
    if (e.target === nmModal || e.target.closest('[data-nmx]')) { nmModal.hidden = true; return; }
    const mv = e.target.closest('[data-mv]');
    if (mv) { const box = mv.closest('.nmsec'), d = +mv.dataset.mv; const sib = d < 0 ? box.previousElementSibling : box.nextElementSibling; if (sib) { if (d < 0) sib.before(box); else sib.after(box); renumber(); box.classList.remove('moved'); void box.offsetWidth; box.classList.add('moved'); } return; }
    if (e.target.closest('#nmReset')) { $('#nmList').querySelectorAll('input').forEach((i) => { i.value = i.placeholder; }); const L = $('#nmList'); [...L.children].sort((a, b) => a.dataset.si - b.dataset.si).forEach((n) => L.appendChild(n)); renumber(); toast('처음 이름·순서로 채웠어요 — 저장을 누르세요'); return; }
    if (e.target.closest('#nmSave')) {
      const labels = {};
      $('#nmList').querySelectorAll('input').forEach((i) => { const v = i.value.trim(); if (v && v !== i.placeholder) labels[i.dataset.k] = v; });
      const order = [...$('#nmList').children].map((n) => +n.dataset.si);
      send({ labels, order }, '장면 이름 · 순서 저장'); nmModal.hidden = true;
    }
  });
  // "지금 송출 중" 제목을 눌러 바로 이름 바꾸기
  let renaming = false;
  $('#now').addEventListener('click', (e) => {
    const r = e.target.closest('[data-rn]'); if (!r || locked || renaming) return;
    const L = live(), k = r.dataset.rn === 's' ? 's' + L.section : 't' + L.section + '-' + L.step;
    const orig = r.dataset.rn === 's' ? BWLabels.orig[L.section].label : BWLabels.orig[L.section].steps[L.step];
    const cur = r.dataset.rn === 's' ? S.sections[L.section].label : stepOf(L).label;
    renaming = true;
    const inp = document.createElement('input'); inp.className = 'rninp' + (r.dataset.rn === 's' ? ' s' : ''); inp.value = cur; inp.placeholder = orig;
    r.replaceWith(inp); inp.focus(); inp.select();
    let done = false;
    const finish = (save) => {
      if (done) return; done = true; renaming = false;
      const v = inp.value.trim();
      if (save && v !== cur) { const labels = Object.assign({}, state.labels || {}); if (!v || v === orig) delete labels[k]; else labels[k] = v; send({ labels }, '이름 변경 ▶ ' + (v || orig)); }
      render();
    };
    inp.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); finish(true); } else if (ev.key === 'Escape') finish(false); ev.stopPropagation(); });
    inp.addEventListener('blur', () => finish(true));
  });
  function offCount(si) { return S.sections[si].steps.filter((_, ti) => isOff({ section: si, step: ti })).length; }
  function toggleOff(p) {
    if (locked) return;
    const d = Object.assign({}, state.disabled || {}); const k = offKey(p);
    const turnOff = !d[k];
    if (turnOff) {
      const sec = S.sections[p.section];
      if (sec.steps.every((_, ti) => ti === p.step || isOff({ section: p.section, step: ti }))) { toast('섹션에 장면이 하나는 남아 있어야 해요'); return; }
      d[k] = true;
    } else delete d[k];
    if (turnOff && cue && cue.section === p.section && cue.step === p.step) cue = null;
    send({ disabled: d }, (turnOff ? '장면 끔 ▶ ' : '장면 다시 사용 ▶ ') + stepOf(p).label);
    if (turnOff && p.section === live().section && p.step === live().step) setTimeout(() => toast('지금 송출 중인 장면은 그대로 유지돼요 — 다음부터 건너뜀'), 1600);
  }
  $('#steps').addEventListener('click', (e) => {
    const del = e.target.closest('[data-del]'); if (del) { e.stopPropagation(); delPreset(del.dataset.del); return; }
    const hd = e.target.closest('[data-hide]'); if (hd) { e.stopPropagation(); const p = boxList.find((x) => x.key === hd.dataset.hide); hideBase(hd.dataset.hide, p ? p.t : ''); return; }
    const trb = e.target.closest('[data-tr-sec]'); if (trb) { openTrPicker(+trb.dataset.trSec, +trb.dataset.trStep); return; }
    const of = e.target.closest('[data-off]'); if (of) { e.stopPropagation(); toggleOff({ section: target().section, step: +of.dataset.off }); return; }
    const ed = e.target.closest('[data-edit]'); if (ed) { e.stopPropagation(); loadPreset(boxList[+ed.dataset.edit]); render(); toast('편집기에 불러왔어요 (송출 안 함)'); return; }
    const x = e.target.closest('[data-x]'); if (x) { pickText(boxList[+x.dataset.x]); return; }
    const b = e.target.closest('[data-t]'); if (b) pick({ section: target().section, step: +b.dataset.t });
  });
  $('#bNext').onclick = () => cueMove(1);
  $('#bPrev').onclick = () => cueMove(-1);
  $('#bLive').onclick = take;
  $('#modeSeg').addEventListener('click', (e) => { const b = e.target.closest('[data-m]'); if (!b) return; mode = b.dataset.m; localStorage.setItem('backwall:mode', mode); if (mode === 'instant') cue = null; render(); });
  $('#bBlack').onclick = () => send({ blackout: !state.blackout }, state.blackout ? '블랙아웃 해제' : '블랙아웃');
  $('#bGuide').onclick = () => send({ guide: !state.guide }, '정렬 가이드 ' + (state.guide ? '끔' : '켬'));
  $('#bLock').onclick = () => { locked = !locked; render(); toast(locked ? '잠금 — 조작이 비활성화됐어요' : '잠금 해제'); };
  let fogT = 0;
  $('#bright').addEventListener('input', (e) => {
    $('#brightv').textContent = e.target.value;
    const now = Date.now(); if (now - fogT < 200) return; fogT = now;
    sync.update({ bright: +e.target.value });
  });
  $('#bright').addEventListener('change', (e) => sync.update({ bright: +e.target.value }));
  $('#qSeg').addEventListener('click', (e) => { const b = e.target.closest('[data-q]'); if (!b || locked) return; send({ quality: b.dataset.q }, '성능: ' + b.textContent); });
  $('#transSeg').addEventListener('click', (e) => {
    const b = e.target.closest('[data-tr]'); if (!b || locked) return;
    const n = Object.keys(state.transMap || {}).length;
    // 장면 사이 점선 박스에서 따로 정한 전환이 남아 있으면, 기본 전환을 바꿔도 그 구간은 예전 전환(예: 줌 인)으로 나가므로 같이 바꿀지 물어봄
    if (n && confirm('장면 사이 점선 박스에서 따로 정한 전환이 ' + n + '개 있어요.\n그 구간들도 모두 "' + b.textContent + '"(으)로 바꿀까요?\n\n[취소] = 따로 정한 구간은 그대로 두고 기본 전환만 변경')) { send({ trans: b.dataset.tr, transMap: {} }, '전환: ' + b.textContent + ' (모든 구간)'); return; }
    send({ trans: b.dataset.tr }, '전환: ' + b.textContent);
  });
  addEventListener('keydown', (e) => {
    if (e.target.tagName === 'TEXTAREA' && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); txSend(); return; }
    if (locked || e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') { e.preventDefault(); cueMove(1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); cueMove(-1); }
  });

  /* ---------- 시작 ---------- */
  Sync.connect('admin').then((s) => {
    sync = s; window.__sync = s;
    if (s.mode === 'local') banner('<b>로컬 테스트 모드</b> — Firebase 설정(js/config.js)이 비어 있어요. 같은 브라우저의 LED 탭과만 연결됩니다. 원격 송출은 Firebase 설정 후 사용하세요.');
    s.selfTest().then((r) => {
      const w = $('#pWrite'); w.className = 'pill ' + (r.ok ? 'ok' : 'bad');
      w.querySelector('span').textContent = r.ok ? '서버 쓰기 OK' : '서버 쓰기 실패 ' + (r.code || '');
      if (!r.ok) banner('<b>서버에 쓸 수 없어요</b> — ' + esc(r.code || '') + ' (Firebase 규칙 탭 → ".write": true 로 바꾸고 <b>게시</b>)', true);
    });
    $('#bReset').onclick = () => {
      if (!confirm('서버에 저장된 방송 상태를 초기화할까요? (블랙아웃 대기 화면으로 돌아갑니다)')) return;
      cue = null; send(Object.assign({ section: 0, step: 0, sceneAt: Date.now(), blackout: false, guide: false, bright: 100, trans: 'fade' }, clearedText() ? { text: clearedText() } : {}), '상태 초기화');
    };
    let fixedScene = false;
    s.onState((st) => {
      // 메인 LED 는 항상 라운지 장면 · 블랙아웃/텍스트 없이 (방송 큐로 통일)
      if (!fixedScene && s.connected !== false) { fixedScene = true; const t = st.text || {}; if (st.section !== 1 || st.step !== 0 || st.blackout || t.msg) setTimeout(() => s.update({ section: 1, step: 0, blackout: false, text: Object.assign({}, t, { n: (+t.n || 0) + 1, msg: '', at: 0 }) }), 800); }
      const prev = state; state = st;
      if (window.BWLabels) BWLabels.apply(st);
      rebuildFlat(st);
      if (cue && prev && (prev.section !== st.section || prev.step !== st.step)) cue = null;   // 라이브가 바뀌면 큐 초기화
      render(); pushPreview();
    });
    s.onConn(() => { if (state) renderStats(); if (!s.connected && s.mode === 'firebase') banner('서버와 연결이 끊겼어요. 재연결되면 자동으로 이어집니다. 그동안 누른 버튼은 연결 후 반영돼요.', true); else if (s.connected && $('#banner').className === 'bad') banner(''); });
    s.onPresence((l) => { presence = l; if (state) renderStats(); });
    setInterval(() => state && renderStats(), 1500);
  });
})();
