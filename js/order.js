/* 카메라 오더 화면 (1920×1080) — 큐시트에서 화면이 바뀌는 지점을 순서대로 안내
   · → / Space / PageDown: 다음   · ← / PageUp: 이전   · 아래 진행 바 칸 클릭: 그 단계로
   · 여러 PC·태블릿에서 열어도 같은 단계가 보임 (state.cam) */
(function () {
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const S = window.CAMCUES || [];
  const SHOTS = {
    '1. 메인 정면(2인)': { code: '1', name: '메인 정면', sub: '2인', c: '#f2c14e' },
    '2-1. 클로즈업(디렉터)': { code: '2-1', name: '클로즈업', sub: '디렉터', c: '#ff6a5c' },
    '2-2. 클로즈업(해달)': { code: '2-2', name: '클로즈업', sub: '해달', c: '#c38bff' },
    '3. 메인 풀샷': { code: '3', name: '메인 풀샷', sub: '좌우 화면 전체', c: '#5aa9ff' },
    '4. OAP': { code: '4', name: 'OAP', sub: '화면 송출', c: '#3fe0c5' }
  };
  const shot = (s) => SHOTS[s && s.shot] || { code: '?', name: (s && s.shot) || '—', sub: '', c: '#999' };
  const codeFs = (code) => (code.length > 1 ? 0.62 : 1);

  // 1920×1080 화면을 창 크기에 맞춤
  function fit() { const k = Math.min(innerWidth / 1920, innerHeight / 1080); const st = $('#stage'); st.style.transform = 'scale(' + k + ')'; st.style.left = (innerWidth - 1920 * k) / 2 + 'px'; st.style.top = (innerHeight - 1080 * k) / 2 + 'px'; }
  addEventListener('resize', fit); fit();
  setInterval(() => { const d = new Date(), p = (n) => String(n).padStart(2, '0'); $('#clock').textContent = p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds()); }, 250);

  // 진행 바
  $('#strip').innerHTML = S.map((s, i) => '<i data-i="' + i + '" title="' + esc((i + 1) + '. ' + shot(s).name + ' ' + (s.dirs || []).join(' · ')) + '" style="background:' + shot(s).c + ';color:' + shot(s).c + '" class="' + (i > 0 && S[i - 1].sec !== s.sec ? 'sx' : '') + '"></i>').join('');

  let sync = null, state = null, shown = -1, presence = [];
  const idx = () => Math.max(0, Math.min(S.length - 1, +((state && state.cam && state.cam.i) || 0)));
  function setCode(el, sh) { el.textContent = sh.code; el.style.fontSize = ''; if (sh.code.length > 1) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * codeFs(sh.code)) + 'px'; }
  function nameEl(el, sh) { el.textContent = sh.name; el.classList.toggle('sm', sh.name.length > 4); }
  function trig(s, prev) {
    if (!s) return '';
    if (s.cueSp === '화면') return '<b>OAP</b>' + esc(s.cue);
    if (!s.cue) return '<i>바로 시작</i>';
    const t = s.cue.length > 46 ? '…' + s.cue.slice(-46) : s.cue;
    return (s.cueSp ? '<b>' + esc(s.cueSp) + '</b>' : '') + '“' + esc(t) + '” <i>끝나면</i>';
  }

  function render() {
    const i = idx(), s = S[i], n = S[i + 1], sh = shot(s), nx = shot(n);
    const st = $('#stage'); st.style.setProperty('--c', sh.c); st.style.setProperty('--x', n ? nx.c : '#555');
    $('#sec').textContent = s ? s.sec : '—';
    $('#cnt').textContent = (i + 1) + ' / ' + S.length;
    $('#rowNo').textContent = s ? '큐시트 No.' + s.no : '';
    setCode($('#nCode'), sh); nameEl($('#nName'), sh); $('#nSub').textContent = sh.sub;
    $('#nDirs').innerHTML = (s.dirs || []).map((d) => '<span>' + esc(d) + '</span>').join(s.dirs && s.dirs.length > 1 ? '<span style="background:none;border:0;padding:10px 0;color:#8d7f74">→</span>' : '');
    $('#nLine').innerHTML = s.line ? (s.sp ? '<b>' + esc(s.sp) + '</b>' : '') + esc(s.line) : '';
    const note = (s.notes || []).join(' · '); $('#nNote').hidden = !note; $('#nNote').textContent = note ? '⚠ ' + note : '';
    // 다음
    $('#next').style.visibility = n ? '' : 'hidden';
    if (n) {
      setCode($('#xCode'), nx); nameEl($('#xName'), nx); $('#xSub').textContent = nx.sub; $('#xRow').textContent = '큐시트 No.' + n.no;
      $('#xDirs').innerHTML = (n.dirs || []).map((d) => '<span>' + esc(d) + '</span>').join('');
      $('#xCue').innerHTML = trig(n);
    }
    $('#later').innerHTML = S.slice(i + 2, i + 5).map((s2) => { const k = shot(s2); return '<li><i class="code" style="background:' + k.c + (k.code.length > 1 ? ';font-size:20px' : '') + '">' + k.code + '</i>' + esc(k.name + (k.name === '클로즈업' ? ' ' + k.sub : '')) + '<span>' + esc((s2.dirs || []).join(' · ') || s2.sp || '') + '</span></li>'; }).join('') || '<li><span>— 끝</span></li>';
    // 진행 바
    [...$('#strip').children].forEach((el, k) => { el.classList.toggle('on', k === i); el.classList.toggle('done', k < i); });
    // 버튼
    $('#lNext').textContent = n ? nx.name + (nx.name === '클로즈업' ? ' · ' + nx.sub : '') : '— 마지막';
    $('#lPrev').textContent = i > 0 ? shot(S[i - 1]).name + (shot(S[i - 1]).name === '클로즈업' ? ' · ' + shot(S[i - 1]).sub : '') : '— 처음';
    $('#bNext').disabled = !n; $('#bPrev').disabled = i === 0;
    // LED 큐
    const c = state && state.cue, cq = c && window.BWCues ? window.BWCues.find(c.id) : null;
    $('#led').textContent = cq ? cq.oap + ' · ' + cq.title : '—';
    // 바뀐 순간 번쩍
    if (shown !== -1 && shown !== i) { const f = $('#flash'), nw = $('#now'); f.classList.remove('go'); nw.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); nw.classList.add('go'); }
    shown = i;
    renderConn();
  }
  function renderConn() {
    const c = $('#conn'), sp = c.querySelector('span');
    if (!sync || !sync.connected) { c.className = 'conn bad'; sp.textContent = '연결 끊김 — 재연결 중'; return; }
    if (sync.mode === 'local') { c.className = 'conn warn'; sp.textContent = '로컬 테스트'; }
    else { c.className = 'conn ok'; sp.textContent = '실시간 연결됨'; }
  }

  let lastTap = 0;
  function go(i) {
    if (!sync) return; const now = Date.now(); if (now - lastTap < 250) return; lastTap = now;
    i = Math.max(0, Math.min(S.length - 1, i)); if (i === idx()) return;
    state = Object.assign({}, state, { cam: { i, at: now } }); render();   // 내 화면은 바로 반영
    sync.update({ cam: { i, at: now } });
  }
  $('#bNext').onclick = () => go(idx() + 1);
  $('#bPrev').onclick = () => go(idx() - 1);
  $('#strip').addEventListener('click', (e) => { const t = e.target.closest('[data-i]'); if (t) go(+t.dataset.i); });
  let homeArm = 0;
  $('#bHome').onclick = () => {
    const b = $('#bHome');
    if (Date.now() - homeArm > 3000) { homeArm = Date.now(); b.classList.add('arm'); $('#lHome').textContent = '한 번 더 누르기'; setTimeout(() => { if (Date.now() - homeArm >= 2900) { b.classList.remove('arm'); $('#lHome').textContent = '두 번 누르기'; } }, 3000); return; }
    homeArm = 0; b.classList.remove('arm'); $('#lHome').textContent = '두 번 누르기'; lastTap = 0; go(0);
  };
  addEventListener('keydown', (e) => {
    if (['ArrowRight', 'PageDown', ' ', 'Enter'].indexOf(e.key) >= 0) { e.preventDefault(); go(idx() + 1); }
    else if (['ArrowLeft', 'PageUp', 'Backspace'].indexOf(e.key) >= 0) { e.preventDefault(); go(idx() - 1); }
    else if (e.key === 'f' || e.key === 'F') { if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => { }); else document.exitFullscreen(); }
  });

  Sync.connect('order').then((s) => {
    sync = s; window.__sync = s;
    s.onState((st) => { state = st; render(); });
    s.onConn(renderConn);
    setInterval(renderConn, 2000);
  });
  render();
})();
