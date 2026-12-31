/* 색: 큐시트 '추천 화면' 칸 색 그대로 (OAP 노랑 · 메인 정면 하늘 · 메인 풀샷 분홍 · 클로즈업 디렉터 연두 · 해달 연보라) */
/* 카메라 오더 화면 (1920×1080) — 관리자/태블릿에서 방송 큐를 넘기면, 큐시트 기준 그 장면의 카메라를 크게 표시
   · 카드 공개 큐는 공개 단계에 따라 바뀜   · 한 장면 안에서 카메라가 이어서 바뀌면 아래에 '이후 →' 로 작게   · F: 전체 화면 */
(function () {
  const $ = (s) => document.querySelector(s);
  const SH = {
    O: { name: 'OAP', sub: '', c: '#FFF2B3' },
    F: { name: '메인 정면', sub: '', c: '#BDD7EE' },
    W: { name: '메인 풀샷', sub: '', c: '#F4B6C2' },
    D: { name: '클로즈업', sub: '디렉터', c: '#C6E0B4' },
    H: { name: '클로즈업', sub: '해달', c: '#D9C3E9' }
  };
  const label = (k) => SH[k].name + (SH[k].sub ? ' ' + SH[k].sub : '');
  function fit() { const k = Math.min(innerWidth / 1920, innerHeight / 1080), st = $('#stage'); st.style.transform = 'scale(' + k + ')'; st.style.left = (innerWidth - 1920 * k) / 2 + 'px'; st.style.top = (innerHeight - 1080 * k) / 2 + 'px'; }
  addEventListener('resize', fit); fit();
  let shownKey = null;
  function shotsOf(state) {
    const c = state && state.cue; if (!c || !c.id) return null;
    const m = (window.CAMMAP || {})[c.id]; if (!m) return null;
    if (m.steps) { const st = Math.max(0, Math.min(m.steps.length - 1, +c.step || 0)); return m.steps[st]; }
    return m;
  }
  function render(state) {
    const list = shotsOf(state), c = state && state.cue, cue = c && window.BWCues ? window.BWCues.find(c.id) : null;
    const k = list ? list[0] : null, sh = k ? SH[k] : { name: '—', sub: '', c: '#2a2422' };
    $('#stage').style.setProperty('--c', sh.c);
    $('#name').textContent = sh.name; $('#name').className = sh.name.length > 3 ? 'm' : '';
    $('#sub').textContent = sh.sub;
    // 다음 카메라: 같은 장면 안에서 이어지는 카메라가 있으면 그것, 없으면 다음 큐(카드 공개 단계 포함)의 첫 카메라
    let nk = null, when = '';
    if (list && list.length > 1) { nk = list[1]; when = ''; }
    else if (state && window.BWCues && window.BWCues.nav) {
      const r = window.BWCues.nav(state, 1);
      if (r) { const nl = shotsOf(Object.assign({}, state, { cue: r.cue })); if (nl) { nk = nl[0]; const q = window.BWCues.find(r.cue.id); when = r.cue.id === (c && c.id) ? '다음 카드 공개' : (q ? q.title : ''); } }
    }
    const ns = nk ? SH[nk] : null;
    $('#nx').classList.toggle('none', !ns); $('#nx').style.setProperty('--n', ns ? ns.c : '');
    $('#nName').textContent = ns ? ns.name : '끝'; $('#nName').className = ns && ns.name.length > 3 ? 'm' : '';
    $('#nSub').textContent = ns ? ns.sub : ''; $('#nWhen').textContent = when;
    $('#cue').textContent = cue ? cue.oap + ' · ' + cue.title + (cue.steps ? ' (' + (+c.step || 0) + '/' + cue.steps + ')' : '') : '방송 큐 대기 중';
    const key = (c && c.id) + '|' + k;
    if (shownKey !== null && key !== shownKey) { const e = $('#shot'); e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); }
    shownKey = key;
  }
  addEventListener('keydown', (e) => { if (e.key === 'f' || e.key === 'F') { if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => { }); else document.exitFullscreen(); } });
  addEventListener('dblclick', () => { if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => { }); });
  Sync.connect('order').then((s) => { window.__sync = s; s.onState(render); });
  render(null);
})();
