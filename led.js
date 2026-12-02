/* LED 화면 부트스트랩 — 상태 수신 → 렌더, 반영 확인(ack) 전송 */
(function () {
  if (!BWStage.PREVIEW) document.documentElement.style.cursor = 'none';
  if (BWStage.PREVIEW) {
    // 관리자 화면 안의 미리보기: 부모 창이 보내주는 상태만 그린다 (별도 연결 없음)
    addEventListener('message', (e) => { if (e.data && e.data.t === 'state') BWStage.apply(e.data.s); });
    parent.postMessage({ t: 'ready' }, '*');
    return;
  }
  Sync.connect('led').then((sync) => {
    let lastRev = -1;
    sync.onState((s) => {
      // 관리자가 새 버전(build)으로 조작하면 LED도 한 번 새로고침해서 새 이펙트를 받아온다
      if (s.build && s.build !== SHOWCASE.build) {
        const k = 'backwall:reloaded:' + s.build;
        if (!sessionStorage.getItem(k)) { sessionStorage.setItem(k, '1'); location.reload(); return; }
      }
      BWStage.apply(s);
      if (s.rev !== lastRev) { lastRev = s.rev; sync.ack({ rev: s.rev, section: s.section, step: s.step, build: SHOWCASE.build }); }
    });
    setInterval(() => sync.ack({ rev: sync.state.rev, section: sync.state.section, step: sync.state.step, build: SHOWCASE.build }), 2500);
    window.__sync = sync;
  });
})();
