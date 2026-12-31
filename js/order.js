/* 카메라 오더 화면 (1920×1080)
   관리자 · 태블릿에서 '다음'을 누를 때마다 큐시트 순서대로 카메라 전환/화면 전환이 한 칸씩 넘어가고, 이 화면이 그대로 따라감
   · 왼쪽 = 지금 카메라 · 오른쪽 = 다음에 누르면 나올 카메라 (색 = 큐시트 칸 색)   · F / 더블클릭: 전체 화면 */
(function () {
  const $ = (s) => document.querySelector(s);
  function fit() { const k = Math.min(innerWidth / 1920, innerHeight / 1080), st = $('#stage'); st.style.transform = 'scale(' + k + ')'; st.style.left = (innerWidth - 1920 * k) / 2 + 'px'; st.style.top = (innerHeight - 1080 * k) / 2 + 'px'; }
  addEventListener('resize', fit); fit();
  let shownKey = null;
  function render(state) {
    const Q = window.BWCues, CAMS = Q.CAMS, c = state && state.cue, cue = c ? Q.find(c.id) : null;
    const k = Q.camOf(state), sh = k ? CAMS[k] : { name: '—', sub: '', c: '#2a2422' };
    $('#stage').style.setProperty('--c', sh.c);
    $('#name').textContent = sh.name; $('#name').className = sh.name.length > 3 ? 'm' : '';
    $('#sub').textContent = sh.sub;
    // 다음
    const r = state ? Q.nav(state, 1) : null, nk = r ? Q.camOf(Object.assign({}, state, { cue: r.cue })) : null, ns = nk ? CAMS[nk] : null;
    $('#nx').classList.toggle('none', !ns); $('#nx').style.setProperty('--n', ns ? ns.c : '');
    $('#nName').textContent = ns ? ns.name : '끝'; $('#nName').className = ns && ns.name.length > 3 ? 'm' : '';
    $('#nSub').textContent = ns ? ns.sub : '';
    $('#nWhen').textContent = r && r.kind === 'cue' ? Q.find(r.cue.id).title : (r && r.kind === 'step' ? '카드 공개' : '');
    $('#cue').textContent = cue ? cue.oap + ' · ' + cue.title : '방송 큐 대기 중';
    const key = (c && c.id) + '|' + (c && c.step) + '|' + (c && c.cam) + '|' + k;
    if (shownKey !== null && key !== shownKey) { const e = $('#shot'); e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); }
    shownKey = key;
  }
  addEventListener('keydown', (e) => { if (e.key === 'f' || e.key === 'F') { if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => { }); else document.exitFullscreen(); } });
  addEventListener('dblclick', () => { if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => { }); });
  Sync.connect('order').then((s) => { window.__sync = s; s.onState(render); });
  render(null);
})();
