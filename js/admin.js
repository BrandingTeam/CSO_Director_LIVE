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
  S.sections.forEach((sec, si) => sec.steps.forEach((st, ti) => FLAT.push({ section: si, step: ti })));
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
    const p = sync.update(patch).catch((e) => { console.error(e); banner('<b>서버에 전송하지 못했어요</b> — ' + esc(e.code || e.message || e) + (String(e.code || e).indexOf('PERMISSION') >= 0 ? ' (Firebase 규칙 탭에서 ".write": true 로 바꾸고 게시하세요)' : ' (네트워크를 확인하세요)'), true); });
    // 2.5초 뒤에도 서버 상태가 따라오지 않으면 화면에 알림 (서버가 거부했거나 끊긴 경우)
    setTimeout(() => { if ((sync.state.rev || 0) < want) banner('<b>눌렀지만 서버에 반영되지 않았어요.</b> 연결/규칙을 확인하세요. (오른쪽 상단 "서버 쓰기" 표시 참고)', true); }, 2500);
    return p;
  }
  function goLive(p) { cue = null; return send({ section: p.section, step: p.step }, '송출 ▶ ' + stepOf(p).label); }
  function pick(p) {
    if (mode === 'instant') goLive(p);
    else { cue = (p.section === live().section && p.step === live().step) ? null : p; render(); }
  }
  function move(d) {
    const cur = flatIndex(target());
    const n = Math.max(0, Math.min(FLAT.length - 1, cur + d));
    if (n === cur) { toast(d > 0 ? '마지막 장면이에요' : '첫 장면이에요'); return; }
    pick(FLAT[n]);
  }
  function take() { if (cue) goLive(cue); }

  /* ---------- 렌더 ---------- */
  function render() {
    if (!state) return;
    const L = live(), T = target();
    // 섹션
    $('#secs').innerHTML = S.sections.map((sec, i) =>
      '<button class="sec' + (i === L.section ? ' live' : '') + (cue && i === cue.section && i !== L.section ? ' cued' : '') + '" data-s="' + i + '"><span class="no">' + i + '</span><span class="nm">' + esc(sec.label) + '<span class="ct">' + sec.steps.length + '개 장면</span></span></button>').join('');
    // 스텝 (큐 중이면 큐의 섹션, 아니면 라이브 섹션)
    const viewSec = T.section;
    $('#steps').innerHTML = S.sections[viewSec].steps.map((st, i) => {
      const isLive = viewSec === L.section && i === L.step;
      const isCue = cue && cue.section === viewSec && cue.step === i;
      const done = viewSec === L.section && i < L.step;
      return '<button class="step' + (isLive ? ' live' : '') + (isCue ? ' cued' : '') + (done ? ' done' : '') + '" data-t="' + i + '"><span class="i">' + (i + 1) + '</span><span>' + esc(st.label) + '</span></button>';
    }).join('');
    // 현재 정보
    const ls = stepOf(L), nextP = FLAT[Math.min(FLAT.length - 1, flatIndex(L) + 1)];
    $('#now').innerHTML = '<div class="t">지금 송출 중 · ' + esc(S.sections[L.section].label) + '</div><div class="h">' + esc(ls.label) + '</div>' +
      (ls.note ? '<div class="n"><b>메모</b>' + esc(ls.note) + '</div>' : '') +
      (cue ? '<div class="n"><b style="color:var(--teal-hi)">큐</b>' + esc(S.sections[cue.section].label + ' · ' + stepOf(cue).label) + '</div>' : '');
    // 하단 버튼
    const ci = flatIndex(T);
    const prevP = FLAT[Math.max(0, ci - 1)], nextT = FLAT[Math.min(FLAT.length - 1, ci + 1)];
    $('#lPrev').textContent = ci > 0 ? stepOf(prevP).label : '—';
    $('#lNext').textContent = ci < FLAT.length - 1 ? stepOf(nextT).label : '— (마지막)';
    $('#bLive').hidden = mode !== 'cue';
    $('#bLive').classList.toggle('armed', !!cue);
    // 효과 영역
    $('#bBlack').classList.toggle('on', !!state.blackout);
    $('#bGuide').classList.toggle('on', !!state.guide);
    $('#bLock').classList.toggle('on', locked);
    document.body.classList.toggle('locked', locked);
    const fog = $('#bright'); if (document.activeElement !== fog) fog.value = state.bright == null ? 100 : state.bright;
    $('#brightv').textContent = fog.value;
    $('#transSeg').querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.tr === (state.trans || 'fade')));
    $('#pvOff').innerHTML = '<b>' + esc(ls.label) + '</b><small>' + esc(S.sections[L.section].label) + (state.blackout ? ' · 블랙아웃 중' : '') + '</small>';
    // 배지
    $('#pvBadge').textContent = state.blackout ? 'BLACKOUT' : 'ON AIR';
    $('#pvBadge').classList.toggle('black', !!state.blackout);
    document.querySelector('.pv-wrap').classList.toggle('air', !state.blackout);
    $('#modeSeg').querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.m === mode));
    renderStats();
    renderPresets(); renderTextNow();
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
      p.querySelector('span').textContent = 'LED ' + presence.length + '대 · ' + (behind ? '반영 대기' : '반영 완료');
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
  const TX = { style: 'cinematic', pos: 'C', color: 'white', size: 'M', hold: 0 };
  const MINE_KEY = 'backwall:mytexts';
  const loadMine = () => { try { return JSON.parse(localStorage.getItem(MINE_KEY) || '[]'); } catch (e) { return []; } };
  const saveMine = (l) => { try { localStorage.setItem(MINE_KEY, JSON.stringify(l)); } catch (e) { } };
  $('#txStyle').innerHTML = S.textStyles.map((s) => '<button data-v="' + s.id + '">' + esc(s.name) + '</button>').join('');
  $('#txColor').innerHTML = S.textColors.map((c) => '<button data-v="' + c.id + '"><i class="sw" style="background:' + c.hex + ';color:' + c.hex + '"></i>' + esc(c.name) + '</button>').join('');
  function txSyncChips() {
    [['#txStyle', 'style'], ['#txPos', 'pos'], ['#txColor', 'color'], ['#txSize', 'size'], ['#txHold', 'hold']].forEach(([sel, k]) =>
      $(sel).querySelectorAll('button').forEach((b) => b.classList.toggle('on', String(TX[k]) === b.dataset.v)));
  }
  [['#txStyle', 'style'], ['#txPos', 'pos'], ['#txColor', 'color'], ['#txSize', 'size'], ['#txHold', 'hold']].forEach(([sel, k]) =>
    $(sel).addEventListener('click', (e) => { const b = e.target.closest('[data-v]'); if (!b) return; TX[k] = k === 'hold' ? +b.dataset.v : b.dataset.v; txSyncChips(); }));
  txSyncChips();
  const styleName = (id) => (S.textStyles.find((s) => s.id === id) || {}).name || id;
  let presetList = [];
  function renderPresets() {
    const st = state ? stepOf(target()) : null;
    const sceneT = (st && st.texts) || [];
    const mine = loadMine();
    presetList = [].concat(sceneT.map((p) => Object.assign({ k: 'scene' }, p)), mine.map((p, i) => Object.assign({ k: 'mine', mi: i }, p)), (S.commonTexts || []).map((p) => Object.assign({ k: 'common' }, p)));
    let html = '', last = '';
    presetList.forEach((p, i) => {
      const g = p.k === 'scene' ? '이 장면' : p.k === 'mine' ? '내 프리셋' : '공통';
      if (g !== last) { html += '<span class="grp">' + g + '</span>'; last = g; }
      html += '<button class="pre ' + p.k + '" data-p="' + i + '" title="' + esc(p.t) + '">' + esc(p.t.replace(/\n/g, ' / ')) + '<small>' + esc(styleName(p.style)) + '</small>' + (p.k === 'mine' ? '<span class="x" data-del="' + p.mi + '">✕</span>' : '') + '</button>';
    });
    $('#txPresets').innerHTML = html || '<span class="grp">프리셋 없음</span>';
  }
  $('#txPresets').addEventListener('click', (e) => {
    const del = e.target.closest('[data-del]');
    if (del) { const l = loadMine(); l.splice(+del.dataset.del, 1); saveMine(l); renderPresets(); return; }
    const b = e.target.closest('[data-p]'); if (!b) return;
    const p = presetList[+b.dataset.p];
    $('#txMsg').value = p.t;
    ['style', 'pos', 'color', 'size'].forEach((k) => { if (p[k]) TX[k] = p[k]; });
    TX.hold = p.hold == null ? TX.hold : +p.hold;
    txSyncChips();
    if (mode === 'instant') txSend();
    else toast('프리셋을 불러왔어요 — 텍스트 송출을 누르세요');
  });
  function txSend() {
    const msg = $('#txMsg').value.trim();
    if (!msg) { toast('문구를 입력하세요'); return; }
    const cur = state.text || {};
    send({ text: { n: (cur.n || 0) + 1, msg, style: TX.style, pos: TX.pos, color: TX.color, size: TX.size, hold: TX.hold, at: Date.now() } }, '텍스트 송출 ▶ ' + msg.replace(/\n/g, ' '));
  }
  function txClear() { const cur = state.text || {}; send({ text: Object.assign({}, cur, { n: (cur.n || 0) + 1, msg: '', at: Date.now() }) }, '텍스트 지움'); }
  $('#txGo').onclick = txSend;
  $('#txClear').onclick = txClear;
  $('#txSave').onclick = () => {
    const msg = $('#txMsg').value.trim(); if (!msg) { toast('문구를 입력하세요'); return; }
    const l = loadMine(); l.unshift({ t: msg, style: TX.style, pos: TX.pos, color: TX.color, size: TX.size, hold: TX.hold }); saveMine(l.slice(0, 30)); renderPresets(); toast('프리셋 저장 (이 기기에만 저장돼요)');
  };
  function renderTextNow() {
    const t = state.text || {};
    const el = $('#txNow');
    const live = t.msg && !(t.hold && Date.now() - (t.at || 0) > t.hold * 1000);
    el.className = live ? 'on' : '';
    el.textContent = live ? '표시 중: "' + t.msg.replace(/\n/g, ' / ') + '" · ' + styleName(t.style) + (t.hold ? ' · ' + t.hold + '초' : ' · 유지') : '화면에 표시 중인 텍스트 없음';
  }
  setInterval(() => state && renderTextNow(), 1000);

  /* ---------- 이벤트 ---------- */
  $('#secs').addEventListener('click', (e) => { const b = e.target.closest('[data-s]'); if (b) pick({ section: +b.dataset.s, step: 0 }); });
  $('#steps').addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (b) pick({ section: target().section, step: +b.dataset.t }); });
  $('#bNext').onclick = () => move(1);
  $('#bPrev').onclick = () => move(-1);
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
  $('#transSeg').addEventListener('click', (e) => { const b = e.target.closest('[data-tr]'); if (!b || locked) return; send({ trans: b.dataset.tr }, '전환: ' + b.textContent); });
  addEventListener('keydown', (e) => {
    if (e.target.tagName === 'TEXTAREA' && e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); txSend(); return; }
    if (locked || e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); move(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1); }
    else if (e.key === 'Enter') take();
    else if (e.key === 'b' || e.key === 'B') $('#bBlack').click();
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
      cue = null; send({ section: 0, step: 0, blackout: false, guide: false, bright: 100, trans: 'fade' }, '상태 초기화');
    };
    s.onState((st) => {
      const prev = state; state = st;
      if (cue && prev && (prev.section !== st.section || prev.step !== st.step)) cue = null;   // 라이브가 바뀌면 큐 초기화
      render(); pushPreview();
    });
    s.onConn(() => { if (state) renderStats(); if (!s.connected && s.mode === 'firebase') banner('서버와 연결이 끊겼어요. 재연결되면 자동으로 이어집니다. 그동안 누른 버튼은 연결 후 반영돼요.', true); else if (s.connected && $('#banner').className === 'bad') banner(''); });
    s.onPresence((l) => { presence = l; if (state) renderStats(); });
    setInterval(() => state && renderStats(), 1500);
  });
})();
