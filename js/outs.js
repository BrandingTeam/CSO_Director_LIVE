/* ============================================================
   하단 LED(데스크 앞면 960×540 × 2개 = 1920×540) · OAP LED(1920×1080) 출력
   led.html?out=bottom        하단 2개를 한 화면(1920×540)으로
   led.html?out=bottom&u=1    하단 왼쪽 1개(960×540)만   /  &u=2  오른쪽 1개만
   led.html?out=oap           OAP (1920×1080)
   보여줄 화면(이미지 · 영상 · 라운지 장면 일부)과 켜기/끄기 · 영상 재생은 관리자 "LED 출력" 패널에서.
   ============================================================ */
(function () {
  const S = window.SHOWCASE;
  const params = new URLSearchParams(location.search);
  const OUT = params.get('out') || 'main';
  const PREVIEW = params.get('preview') === '1';
  if (OUT === 'main') { window.BWOut = null; return; }
  const cfg = (S.outputs || {})[OUT] || { w: 1920, h: 1080 };
  const CW = cfg.w, CH = cfg.h;                                  // 콘텐츠 전체 크기
  const U = OUT === 'bottom' && cfg.unitW ? (+params.get('u') || 0) : 0;   // 하단 몇 번째 LED만 (0 = 전체)
  const W = U ? cfg.unitW : CW, H = CH;                          // 이 화면이 실제로 그리는 크기
  const DEF_VIEW = OUT === 'bottom' ? 'curtain' : 'cue';
  const $ = (s) => document.querySelector(s);
  document.body.classList.add('out-' + OUT); if (PREVIEW) document.body.classList.add('pv');
  const stage = $('#stage');
  stage.style.width = W + 'px'; stage.style.height = H + 'px';
  stage.querySelectorAll(':scope > *').forEach((n) => { n.style.width = W + 'px'; n.style.height = H + 'px'; });
  const guide = $('#guide'); if (guide) guide.remove();
  function fit() {
    const k = Math.min(innerWidth / W, innerHeight / H);
    stage.style.transform = 'translate(' + ((innerWidth - W * k) / 2) + 'px,' + ((innerHeight - H * k) / 2) + 'px) scale(' + k + ')';
  }
  addEventListener('resize', fit); fit();

  // 콘텐츠 전체(CW×CH)를 한 판에 그리고, 하단 1개 모드면 그 칸만 보이게 옮김
  const root = document.createElement('div');
  root.style.cssText = 'position:absolute;left:0;top:0;width:' + CW + 'px;height:' + CH + 'px;transform:translateX(' + (U ? -(U - 1) * cfg.unitW : 0) + 'px)';
  $('#scenes').appendChild(root);
  const LTR = 'opacity 1.1s ease,transform 1.4s cubic-bezier(.2,.7,.2,1),filter 1.1s ease';
  const layer = (z) => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;inset:0;overflow:hidden;opacity:0;transform:scale(1.08);filter:blur(10px);transition:opacity 1.1s ease,transform 1.4s cubic-bezier(.2,.7,.2,1),filter 1.1s ease;will-change:opacity,transform;z-index:' + z; root.appendChild(d); return d; };
  const css = document.createElement('style');
  css.textContent = '.oshine{position:absolute;overflow:hidden;mix-blend-mode:screen;pointer-events:none}' +
    '.oshine i{position:absolute;top:-50%;left:0;width:30%;height:200%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);transform:translateX(-120%) skewX(-20deg);animation:oshine 9s ease-in-out infinite}' +
    '@keyframes oshine{0%,72%{transform:translateX(-120%) skewX(-20deg)}100%{transform:translateX(420%) skewX(-20deg)}}' +
    '.osweep{position:absolute;inset:0;background:radial-gradient(40% 90% at 50% 40%,rgba(255,120,120,.16),transparent 70%);mix-blend-mode:screen;animation:osweep 16s ease-in-out infinite alternate;pointer-events:none}' +
    '@keyframes osweep{from{transform:translateX(-30%)}to{transform:translateX(30%)}}' +
    '.obreath{animation:obreath 7s ease-in-out infinite alternate}@keyframes obreath{from{filter:brightness(.94)}to{filter:brightness(1.05)}}';
  document.head.appendChild(css);

  // ① 라운지 장면 일부 (필요할 때만 붙임)
  const viewBox = layer(1);
  const host = document.createElement('div');
  host.style.cssText = 'position:absolute;left:0;top:0;width:6960px;height:1080px;transform-origin:0 0;transition:transform 1.6s cubic-bezier(.45,0,.2,1)';
  viewBox.appendChild(host);
  const QUAL = { high: 1, balanced: 0.7, light: 0.45 };
  let mounted = false, quality = null;
  function mountLounge(q) {
    quality = q;
    try { BWPlayer.mount('Lounge', host, { density: PREVIEW ? 0.3 : (QUAL[q] || 0.7), bgRate: PREVIEW ? 12 : 24 }); mounted = true; } catch (e) { console.error(e); }
  }
  // ② 이미지
  const imgBox = layer(2);
  const img = document.createElement('div'); img.className = 'obreath';
  img.style.cssText = 'position:absolute;inset:0;background:#000 50% 50%/cover no-repeat';
  const sweep = document.createElement('div'); sweep.className = 'osweep';
  const shine = document.createElement('div'); shine.className = 'oshine'; shine.appendChild(document.createElement('i'));
  imgBox.appendChild(img); imgBox.appendChild(sweep); imgBox.appendChild(shine);
  // ③ 영상
  const vidBox = layer(3);
  const vid = document.createElement('video');
  vid.muted = true; vid.playsInline = true; vid.preload = 'auto'; vid.setAttribute('muted', ''); vid.setAttribute('playsinline', '');
  vid.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#000';
  vidBox.appendChild(vid);

  // ④ 방송 큐 (메인 LED TV 와 같은 화면)
  const cueBox = layer(4);
  const cueHost = document.createElement('div');
  cueHost.style.cssText = 'position:absolute;left:0;top:0;width:1920px;height:1080px;transform-origin:0 0;transform:scale(' + Math.max(CW / 1920, CH / 1080) + ')';
  cueBox.appendChild(cueHost);
  const cueView = window.BWCues ? BWCues.mount(cueHost, { posterOnly: PREVIEW, role: OUT }) : null;
  // ⑤ 하단 LED: 쿠폰 큐가 나가면 커튼 위에 쿠폰을 덮어서 보여줌
  let bottomCue = null;
  if (OUT === 'bottom' && window.BWCues) {
    const bBox = document.createElement('div'); bBox.style.cssText = 'position:absolute;left:0;top:0;width:1920px;height:540px;z-index:6;transform-origin:0 0;transform:scale(' + (CW / 1920) + ')';
    root.appendChild(bBox); bottomCue = BWCues.mountBottom(bBox);
  }
  const IDLE = OUT === 'oap' ? 'tv' : 'city';      // 큐가 없을 때 보여줄 라운지 화면 (OAP 는 TV 스탠드)
  // 화면 전환: 새 화면은 살짝 크게·흐리게 → 제자리로, 이전 화면은 작아지며 흐려져 사라짐
  const show = (box) => [viewBox, imgBox, vidBox, cueBox].forEach((b) => {
    const on = b === box, was = b.style.opacity === '1';
    if (on) { if (!was) { b.style.transition = 'none'; b.style.transform = 'scale(1.08)'; b.style.filter = 'blur(10px)'; void b.offsetWidth; b.style.transition = LTR; } b.style.opacity = '1'; b.style.transform = 'scale(1)'; b.style.filter = 'none'; }
    else { b.style.opacity = '0'; if (was) { b.style.transform = 'scale(.94)'; b.style.filter = 'blur(8px)'; } }
  });
  let curView = null, vidState = null;
  function setView(v, state) {
    curView = v.id;
    if (v.kind === 'image') {
      img.style.backgroundImage = 'url(' + v.src + ')';
      if (v.shine) { const [x, y, w, h] = v.shine; shine.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px'; shine.hidden = false; } else shine.hidden = true;
      show(imgBox); stopVideo(); return;
    }
    if (v.kind === 'video') {
      if (vid.getAttribute('src') !== v.src) { vid.src = v.src; vidState = null; }
      show(vidBox); return;
    }
    stopVideo();
    if (!v.rect) { show(null); return; }
    if (!mounted) mountLounge(QUAL[state.quality] ? state.quality : 'balanced');
    const [x, y, w, h] = v.rect;
    const k = Math.max(CW / w, CH / h);
    const ox = x + (w - CW / k) / 2, oy = y + (h - CH / k) / 2;           // 사각형 가운데 맞춤
    host.style.transform = 'scale(' + k.toFixed(5) + ') translate(' + (-ox).toFixed(1) + 'px,' + (-oy).toFixed(1) + 'px)';
    show(viewBox);
  }
  function stopVideo() { if (!vid.paused) vid.pause(); }

  // 영상 재생 상태: { state: 'play'|'pause'|'stop', pos: 초, at: 재생 시작 시각(ms) } — 모든 OAP 화면이 같은 위치를 재생
  function syncVideo(vs) {
    vs = vs || { state: 'stop', pos: 0, at: 0 };
    const dur = isFinite(vid.duration) ? vid.duration : 0;
    let t = vs.state === 'play' ? (+vs.pos || 0) + (Date.now() - (+vs.at || Date.now())) / 1000 : (+vs.pos || 0);
    if (dur) t = Math.min(t, Math.max(0, dur - 0.05));
    if (vs.state === 'play') {
      if (Math.abs(vid.currentTime - t) > 0.6) { try { vid.currentTime = t; } catch (e) { } }
      if (vid.paused && (!dur || t < dur - 0.1)) vid.play().catch(() => { });
    } else {
      if (!vid.paused) vid.pause();
      if (Math.abs(vid.currentTime - t) > 0.1) { try { vid.currentTime = t; } catch (e) { } }
    }
    vidState = vs;
  }
  vid.addEventListener('loadedmetadata', () => { if (lastState) apply(lastState); });
  setInterval(() => { if (curView && lastState) { const v = (S.views || []).find((x) => x.id === curView); if (v && v.kind === 'video') syncVideo(((lastState.outs || {})[OUT] || {}).video); } }, 2000);

  let lastState = null;
  function apply(state) {
    if (!state) return;
    lastState = state;
    const o = (state.outs || {})[OUT] || {};
    const q = QUAL[state.quality] ? state.quality : 'balanced';
    if (mounted && q !== quality) mountLounge(q);
    const views = S.views || [];
    let v = views.find((x) => x.id === (o.view || DEF_VIEW) && (!x.outs || x.outs.indexOf(OUT) >= 0)) || views.find((x) => x.id === DEF_VIEW);
    if (v.kind === 'cue') {
      const has = cueView && cueView.show(state);
      if (has) { if (curView !== 'cue') { stopVideo(); show(cueBox); curView = 'cue'; } }
      else { v = views.find((x) => x.id === IDLE); if (curView !== v.id) setView(v, state); }
    } else {
      if (cueView) cueView.show({});
      if (v.id !== curView) setView(v, state);
    }
    if (v.kind === 'video') syncVideo(o.video);
    if (bottomCue) bottomCue.show(state);
    $('#blackout').classList.toggle('on', o.on === false);
    const b = o.bright == null ? 100 : o.bright;
    $('#dim').style.opacity = String(Math.max(0, Math.min(1, 1 - b / 100)));
  }
  window.BWOut = { apply, OUT, PREVIEW, U };
})();
