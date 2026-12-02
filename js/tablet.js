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

  const FLAT = [];
  S.sections.forEach((sec, si) => sec.steps.forEach((st, ti) => FLAT.push({ section: si, step: ti })));
  let sync = null, state = null, presence = [], sending = null, lastTap = 0, msgT = 0;
  const stepOf = (p) => S.sections[p.section].steps[p.step];
  const isOff = (p) => !!(state && state.disabled && state.disabled[p.section + '-' + p.step]);
  const list = () => FLAT.filter((p) => !isOff(p));
  const same = (a, b) => a && b && a.section === b.section && a.step === b.step;
  const live = () => ({ section: state.section | 0, step: state.step | 0 });
  function liveIdx() { const L = live(), l = list(); let i = l.findIndex((p) => same(p, L)); if (i < 0) { const fi = FLAT.findIndex((p) => same(p, L)); i = l.findIndex((p) => FLAT.findIndex((q) => same(q, p)) > fi) - 1; if (i < -1) i = l.length - 1; } return i; }
  const name = (p) => { const st = stepOf(p); return st.label; };
  const sub = (p) => { const sec = S.sections[p.section]; const st = stepOf(p); return st.scene ? sec.label : '검은 화면'; };

  function say(t, bad) { const m = $('#msg'); m.textContent = t; m.className = bad ? 'bad' : ''; m.hidden = false; clearTimeout(msgT); msgT = setTimeout(() => { m.hidden = true; }, bad ? 4000 : 1300); }

  function go(p) {
    if (!state || !p) return;
    const now = Date.now(); if (now - lastTap < 450) return; lastTap = now;     // 연타 방지
    if (same(p, live())) { say('이미 LED에 나가는 장면이에요'); return; }
    const patch = { build: S.build, section: p.section, step: p.step };
    const t = state.text || {}; if (t.msg) patch.text = Object.assign({}, t, { n: (t.n || 0) + 1, msg: '', at: Date.now() });
    sending = p; render();
    const want = (state.rev || 0) + 1;
    sync.update(patch).catch((e) => say('전송 실패 — 네트워크를 확인하세요', true));
    setTimeout(() => { if ((sync.state.rev || 0) < want) { sending = null; render(); say('LED에 반영되지 않았어요 — 연결을 확인하세요', true); } }, 3000);
  }
  function move(d) {
    const l = list(); const i = liveIdx(); const n = i + d;
    if (n < 0 || n >= l.length) { say(d > 0 ? '마지막 장면이에요' : '첫 장면이에요'); return; }
    go(l[n]);
  }

  function render() {
    if (!state) return;
    const l = list(), L = live(), i = liveIdx();
    const next = l[i + 1], prev = i > 0 ? l[i - 1] : null;
    const cols = l.length > 12 ? 3 : 2;
    const g = $('#grid'); g.style.setProperty('--cols', cols);
    g.innerHTML = l.map((p, k) => {
      const st = stepOf(p);
      const isLive = same(p, L), isNext = same(p, next), isSend = sending && same(p, sending) && !isLive;
      const bg = st.scene ? ' style="background-image:url(assets/thumbs/' + encodeURIComponent(st.scene) + '.webp)"' : '';
      return '<button class="card' + (st.scene ? '' : ' black') + (isLive ? ' live' : '') + (isNext && !isLive ? ' next' : '') + (isSend ? ' sending' : '') + '" data-k="' + k + '"' + bg + '>' +
        '<span class="no">' + (k + 1) + '</span><span class="nm"><b>' + esc(name(p)) + '</b><small>' + esc(sub(p)) + '</small></span>' +
        '<span class="tag">' + (isSend ? 'SEND' : isLive ? 'LIVE' : 'NEXT') + '</span></button>';
    }).join('');
    $('#curName').textContent = name(L);
    $('#curBlack').hidden = !state.blackout;
    $('#lPrev').textContent = prev ? name(prev) : '— 처음';
    $('#lNext').textContent = next ? name(next) : '— 마지막 장면';
    $('#bPrev').disabled = !prev; $('#bNext').disabled = !next;
    renderConn();
  }
  function renderConn() {
    const c = $('#conn'), sp = c.querySelector('span');
    if (!sync || !sync.connected) { c.className = 'conn bad'; sp.textContent = '연결 끊김 — 재연결 중'; return; }
    if (sync.mode === 'local') { c.className = 'conn warn'; sp.textContent = '로컬 테스트'; }
    else if (!presence.length) { c.className = 'conn bad'; sp.textContent = 'LED 연결 없음'; return; }
    else { c.className = 'conn ok'; sp.textContent = 'LED ' + presence.length + '대 연결'; }
  }

  $('#grid').addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (b) go(list()[+b.dataset.k]); });
  $('#bNext').onclick = () => move(1);
  $('#bPrev').onclick = () => move(-1);
  addEventListener('keydown', (e) => {   // 블루투스 프레젠터(→ ← PageDown PageUp)
    if (['ArrowRight', 'PageDown', ' '].indexOf(e.key) >= 0) { e.preventDefault(); move(1); }
    else if (['ArrowLeft', 'PageUp'].indexOf(e.key) >= 0) { e.preventDefault(); move(-1); }
  });

  Sync.connect('admin').then((s) => {
    sync = s; window.__sync = s;
    s.onState((st) => { state = st; if (sending && same(sending, live())) sending = null; render(); });
    s.onConn(renderConn);
    s.onPresence((l) => { presence = l; renderConn(); });
    setInterval(renderConn, 2000);
  });
})();
