/* LED 화면 부트스트랩 — 상태 수신 → 렌더, 반영 확인(ack) 전송 */
(function () {
  const OUT = BWStage.OUT || 'main';
  const draw = (s) => (OUT === 'main' ? BWStage.apply(s) : BWOut.apply(s));   // 메인 / 하단 / OAP
  if (!BWStage.PREVIEW) document.documentElement.style.cursor = 'none';
  if (BWStage.PREVIEW) {
    // 관리자 화면 안의 미리보기: 부모 창이 보내주는 상태만 그린다 (별도 연결 없음)
    addEventListener('message', (e) => { if (e.data && e.data.t === 'state') draw(e.data.s); });
    parent.postMessage({ t: 'ready' }, '*');
    return;
  }
  Sync.connect(OUT === 'main' ? 'led' : 'led').then((sync) => {
    let lastRev = -1;
    sync.onState((s) => {
      // 관리자가 새 버전(build)으로 조작하면 LED도 한 번 새로고침해서 새 이펙트를 받아온다
      if (s.build && s.build !== SHOWCASE.build) {
        const k = 'backwall:reloaded:' + OUT + ':' + s.build;
        if (!sessionStorage.getItem(k)) { sessionStorage.setItem(k, '1'); location.reload(); return; }
      }
      draw(s);
      // 관리자에서 '영상 넣기 창 열기'를 누르면 이 LED 화면에 창을 띄움
      if (s.mediaPanel && window.BWMedia) { if (window.__mp === undefined) window.__mp = s.mediaPanel; else if (s.mediaPanel !== window.__mp) { window.__mp = s.mediaPanel; BWMedia.open(); } }
      if (s.rev !== lastRev) { lastRev = s.rev; sync.ack({ rev: s.rev, section: s.section, step: s.step, build: SHOWCASE.build, out: OUT, half: BWStage.HALF || '', u: (window.BWOut && BWOut.U) || 0, media: (window.BWMedia && BWMedia.list()) || [] }); }
    });
    setInterval(() => sync.ack({ rev: sync.state.rev, section: sync.state.section, step: sync.state.step, build: SHOWCASE.build, out: OUT, half: BWStage.HALF || '', u: (window.BWOut && BWOut.U) || 0, media: (window.BWMedia && BWMedia.list()) || [] }), 2500);
    window.__sync = sync;
  });
})();
