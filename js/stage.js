/* ============================================================
   BACKWALL SHOWCASE — LED 무대
   상태(state) → 장면 전환. 6960×1080 무대를 창 크기에 맞춰 확대(13920×2160 = 2배)
   ============================================================ */
(function () {
  const S = window.SHOWCASE;
  const params = new URLSearchParams(location.search);
  const PREVIEW = params.get('preview') === '1';
  const OUT = params.get('out') || 'main';
  if (OUT !== 'main') { window.BWStage = { PREVIEW, OUT, apply: null }; return; }   // 하단·OAP 출력은 js/outs.js 가 그림
  const $ = (s) => document.querySelector(s);
  document.body.classList.toggle('pv', PREVIEW);

  const stage = $('#stage'), scenesEl = $('#scenes');
  /* ---------- 화면 배치: 양면(6960×1080 = 13920×2160) / 한 면(3360×1080 = 6720×2160) · 장면 좌우 이동 ---------- */
  const ONE_W = 3360;                                   // 한 면 출력 폭 (실제 6720px)
  let LAY = { face: 'both', shift: 0 };
  const stageW = () => (LAY.face === 'one' ? ONE_W : 6960);
  // 메인 LED 반반 나누기: led.html?out=main&half=L (왼쪽 6960×2160) / half=R (오른쪽 6960×2160) — PC 두 대로 나눠 송출해 부하 분산
  const HALF = (params.get('half') || '').toUpperCase() === 'L' ? 'L' : (params.get('half') || '').toUpperCase() === 'R' ? 'R' : '';
  if (HALF) document.body.classList.add('half', 'half-' + HALF);
  function fit() {
    const W = innerWidth, H = innerHeight;
    if (HALF && LAY.face !== 'one') {
      const k = Math.min(W / 3480, H / 1080);
      stage.style.transform = 'translate(' + ((W - 3480 * k) / 2 - (HALF === 'R' ? 3480 * k : 0)) + 'px,' + ((H - 1080 * k) / 2) + 'px) scale(' + k + ')';
      stage.style.clipPath = HALF === 'L' ? 'inset(0 3480px 0 0)' : 'inset(0 0 0 3480px)';
      return;
    }
    stage.style.clipPath = '';
    const SW = stageW();
    const k = Math.min(W / SW, H / 1080);
    stage.style.transform = 'translate(' + ((W - SW * k) / 2) + 'px,' + ((H - 1080 * k) / 2) + 'px) scale(' + k + ')';
  }
  // 반반 모드: 내 쪽 화면에 안 보이는 장면 요소는 아예 꺼서(display:none) 부하를 줄임
  function cullHalf(el, lay) {
    if (!HALF || !el) return;
    const host = el.querySelector(':scope > .host'); const root = host && host.shadowRoot; if (!root) return;
    const wrap = [...root.children].find((n) => n.tagName === 'DIV'); if (!wrap) return;
    const one = lay.face === 'one';
    const margin = 500 + Math.abs(lay.shift) * 1.4;
    const lo = one ? -1e9 : (HALF === 'L' ? -margin : 3480 - margin), hi = one ? 1e9 : (HALF === 'L' ? 3480 + margin : 6960 + margin);
    [...wrap.children].forEach((n) => {
      if (n.dataset.bwcull === '1') { n.style.display = ''; delete n.dataset.bwcull; }
      const x0 = n.offsetLeft, x1 = x0 + n.offsetWidth;
      if (n.offsetWidth >= 6000 || n.offsetWidth === 0 && n.offsetHeight === 0) return;     // 전체 배경 · 크기 없는 묶음은 그대로
      if (x1 < lo || x0 > hi) { n.style.display = 'none'; n.dataset.bwcull = '1'; }
    });
  }
  addEventListener('resize', fit); fit();
  function layoutOf(state) {
    const L = state.layout || {};
    const face = L.face && L.face !== 'both' ? 'one' : 'both';     // 예전 값(L/R)도 한 면으로
    const tk = (state.section | 0) + '-' + (state.step | 0);
    const pm = L.panMap || {};
    let p = pm[tk] != null ? +pm[tk] : (+L.pan || 0);
    p = Math.max(-100, Math.min(100, p || 0));
    return { face, shift: p / 100 * (face === 'both' ? 1200 : (6960 - ONE_W) / 2) };
  }
  // 장면 레이어 위치: 한 면은 장면 가운데를 화면 가운데에 두고 좌우 이동(잘린 버전), 양면은 이동한 만큼 살짝 확대해 빈 곳 방지
  function posLayer(el, lay, instant) {
    if (!el) return;
    const base = lay.face === 'one' ? (ONE_W - 6960) / 2 : 0;
    const sc = lay.face === 'both' ? 1 + Math.abs(lay.shift) / 3480 : el._narrow ? 1 + Math.abs(lay.shift) / (ONE_W / 2) : 1;
    const tf = 'translateX(' + (base + lay.shift).toFixed(1) + 'px) scale(' + sc.toFixed(4) + ')';
    el._lay = lay.face + ':' + lay.shift;
    cullHalf(el, lay);
    el.querySelectorAll(':scope > .host, :scope > .fxl').forEach((n) => { if (instant) n.style.transition = 'none'; n.style.transform = tf; if (instant) { void n.offsetWidth; n.style.transition = ''; } });
  }

  const DUR = { fade: 1400, black: 1800, cut: 0 };
  (S.transitions || []).forEach((t) => { DUR[t.id] = t.d; });
  // 새 장면이 CSS 애니메이션으로 들어오는 전환 (옛 장면은 아래에 그대로 있다가 끝나면 제거)
  const ANIM_IN = { white: 1, fold: 1, wipeR: 1, wipeL: 1, push: 1, zoom: 1, blur: 1, iris: 1, blinds: 1, glitch: 1, glow: 1, siren: 1, smoke: 1, static: 1, streak: 1, scan: 1 };
  const OVERLAY = { white: 1, glitch: 1, glow: 1, siren: 1, smoke: 1, static: 1, streak: 1, scan: 1, blinds: 1 };
  const OLD_OUT = { close: 1, push: 1, blur: 1, zoom: 1, glow: 1, siren: 1 };
  // 성능 모드: 입자 수(density) · 배경 흐름 갱신 횟수(bgRate)
  const QUALITY = { high: { density: 1, bgRate: 30 }, balanced: { density: 0.7, bgRate: 24 }, light: { density: 0.45, bgRate: 15 } };
  let quality = new URLSearchParams(location.search).get('q') || 'balanced';
  let cur = null;            // { key, el }
  let wantKey;               // 마지막 요청 장면
  let busy = false, queued = null;

  function resolveStep(state) {
    const sec = S.sections[state.section | 0] || S.sections[0];
    return sec.steps[state.step | 0] || sec.steps[0];
  }

  const BGD = { smoke: 100, particles: 100, fx: {}, every: 14, amt: 60, tone: 'warm' };
  // 장면(step)별 배경 효과: 공통(state.bgfx) 위에 그 장면 전용(state.bgfxMap['섹션-스텝'])을 덮어씀
  function resolveBg(state) {
    const g = Object.assign({}, BGD, state.bgfx || {}); g.fx = (state.bgfx && state.bgfx.fx) || {};
    const own = state.bgfxMap && state.bgfxMap[(state.section | 0) + '-' + (state.step | 0)];
    if (!own) return g;
    return Object.assign({}, g, own, { fx: own.fx || {} });
  }
  const kOf = (v, d) => Math.max(0, Math.min(2, (v == null ? d : +v) / 100));
  function makeLayer(key, bg) {
    bg = bg || BGD;
    const el = document.createElement('div');
    el.className = 'scene';
    const host = document.createElement('div');
    host.className = 'host';
    el.appendChild(host);
    scenesEl.appendChild(el);                       // 붙인 뒤 재생해야 최적화(크기·스타일 계산)가 가능
    // 관리자 미리보기는 입자 수를 줄여 가볍게
    const base = PREVIEW ? { density: 0.35, bgRate: 12 } : QUALITY[quality];
    el._pk = kOf(bg.particles, 100);
    const props = Object.assign({}, base, { density: base.density * el._pk });
    if (key) { try { const r = BWPlayer.mount(key, host, props); r.querySelectorAll('[style*="--dens"]').forEach((n) => n.style.setProperty('--dens', String(base.density))); } catch (e) { console.error(e); } }
    // 배경 덧씌움 효과는 장면 레이어 안에 → 전환할 때 장면과 함께 가려지고 함께 나타남
    const fxl = document.createElement('div'); fxl.className = 'fxl'; el.appendChild(fxl);
    el._narrow = key === 'SeasonsOne';
    posLayer(el, LAY, true);
    if (key) layerBg(el, bg, true);
    return el;
  }

  let lastBg = BGD;
  function show(key, trans, bg) {
    bg = bg || lastBg; lastBg = bg;
    if (busy) { queued = { key, trans, bg }; if (cur && cur.key === key) layerBg(cur.el, bg); return; }
    if (cur && cur.key === key) { layerBg(cur.el, bg); return; }
    const old = cur;
    const el = makeLayer(key, bg);
    const mode = PREVIEW || !old ? 'cut' : (DUR[trans] != null ? trans : 'fade');
    const d = DUR[mode] || 0;
    el.style.setProperty('--d', d + 'ms');
    cur = { key, el };
    const done = () => {
      if (old) old.el.remove();
      el.classList.remove('tr', 'tr-' + mode); el.style.transition = ''; el.style.visibility = '';
      busy = false;
      if (queued) { const q = queued; queued = null; show(q.key, q.trans, q.bg); }
      else if (cur && cur.key) layerBg(cur.el, lastBg);
    };
    if (mode === 'cut') { el.classList.add('in'); done(); return; }
    busy = true;
    if (ANIM_IN[mode] || OLD_OUT[mode]) {
      // 새 장면을 붙이는 무거운 첫 프레임이 지난 뒤에 전환을 시작 (첫 부분이 끊겨 보이지 않게)
      el.style.transition = 'none'; el.style.visibility = 'hidden'; el.classList.add('in');
      if (!ANIM_IN[mode]) scenesEl.insertBefore(el, old.el);   // 접기: 새 장면이 아래, 옛 장면이 접히며 사라짐
      requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => {
        if (ANIM_IN[mode]) el.classList.add('tr', 'tr-' + mode);
        el.style.visibility = '';
        if (OLD_OUT[mode]) { old.el.style.setProperty('--d', d + 'ms'); old.el.style.transition = 'none'; old.el.classList.add('tro-' + mode); }
        if (OVERLAY[mode]) flashFx(mode, d);
        setTimeout(done, d + 60);
      }, 60)));
      return;
    } else if (mode === 'black') {
      old.el.style.setProperty('--d', (d / 2) + 'ms'); old.el.classList.add('out');
      el.style.setProperty('--d', (d / 2) + 'ms');
      setTimeout(() => { requestAnimationFrame(() => el.classList.add('in')); }, d / 2);
    } else {
      requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in')));
    }
    setTimeout(done, d + 60);
  }

  /* ---------- 배경 효과: 연기 양 · 파티클 양 · 덧씌우는 빛 효과 ---------- */
  const SMOKE = ['cloud', 'fogA', 'fogB', 'fogM', 'fogF', 'plume', 'steam', 'mist', 'spindrift', 'haze', 'fog', 'fA', 'fB', 'ground', 'ground2'];
  const SMOKE_SEL = SMOKE.map((c) => '.' + c).join(',');
  // 연기 레이어의 진하기: 100% 이하는 filter opacity, 100% 초과는 같은 연기를 다른 박자로 한 겹 더
  function setSmoke(layer, k) {
    const host = layer && layer.querySelector('.host'); const root = host && host.shadowRoot; if (!root) return;
    root.querySelectorAll('[data-bwclone]').forEach((n) => n.remove());
    const els = [...root.querySelectorAll(SMOKE_SEL)].filter((n) => !(n.parentElement && n.parentElement.closest(SMOKE_SEL)));
    els.forEach((n) => {
      if (n.dataset.bwf == null) n.dataset.bwf = n.style.filter || '';
      const animF = n.getAnimations && n.getAnimations().some((a) => a.effect && a.effect.getKeyframes && a.effect.getKeyframes().some((f) => 'filter' in f));
      const base = getComputedStyle(n).filter;
      n.style.display = k <= 0 ? 'none' : '';
      if (animF) return;
      const keep = n.dataset.bwf ? n.dataset.bwf : (base && base !== 'none' ? base.replace(/opacity\([^)]*\)/g, '').trim() : '');
      n.style.filter = (keep + (k < 1 ? ' opacity(' + k.toFixed(2) + ')' : '')).trim() || '';
      if (k > 1) {
        const c = n.cloneNode(true); c.dataset.bwclone = '1';
        c.style.filter = (keep + ' opacity(' + Math.min(1, k - 1).toFixed(2) + ')').trim();
        const cs = getComputedStyle(n);
        const durs = cs.animationDuration.split(','), dels = cs.animationDelay.split(',');
        if (cs.animationName !== 'none') c.style.animationDelay = durs.map((du, i) => (parseFloat(dels[i] || dels[0]) - parseFloat(du) * 0.47) + 's').join(',');
        c.style.transform = (cs.transform !== 'none' ? '' : 'scaleX(-1)');
        n.after(c);
      }
    });
  }
  // 한 장면 레이어에 배경 효과 적용 (연기는 바로, 파티클 양이 바뀌면 그 장면을 다시 그림)
  function layerBg(el, bg, first) {
    if (!el || !bg) return;
    const pk = kOf(bg.particles, 100);
    if (!first && pk !== el._pk && cur && cur.el === el && !busy) { const k = cur.key; el.remove(); cur = null; show(k, 'cut', bg); return; }
    const sk = kOf(bg.smoke, 100);
    if (el._sk !== sk) { el._sk = sk; setSmoke(el, sk); }
    const fxl = el.querySelector('.fxl'); if (!fxl) return;
    const tone = ((S.bgTones || []).find((t) => t.id === bg.tone) || { hex: '#ffd08a' }).hex;
    fxl.style.setProperty('--fxc', tone);
    fxl.style.setProperty('--ev', Math.max(3, +bg.every || 14) + 's');
    fxl.style.setProperty('--amt', String(Math.max(0, Math.min(1, (bg.amt == null ? 60 : +bg.amt) / 100))));
    const on = Object.keys(bg.fx || {}).filter((k) => bg.fx[k]).sort();
    const sig = on.join(',');
    if (sig === fxl._sig) return;
    fxl._sig = sig;
    const have = new Set([...fxl.children].map((n) => n.dataset.fx));
    [...fxl.children].forEach((n) => { if (on.indexOf(n.dataset.fx) < 0) { n.classList.add('bye'); setTimeout(() => n.remove(), 900); } });
    on.forEach((k) => { if (!have.has(k)) fxl.appendChild(makeFx(k)); });
  }
  function makeFx(k) {
    const el = document.createElement('div'); el.className = 'bfx bfx-' + k; el.dataset.fx = k;
    if (k === 'rays') for (let i = 0; i < 7; i++) { const r = document.createElement('i'); r.style.setProperty('--x', (300 + i * 1000 + ((i * 397) % 300)) + 'px'); r.style.setProperty('--w', (220 + (i * 131) % 260) + 'px'); r.style.setProperty('--dl', (-i * 2.3) + 's'); el.appendChild(r); }
    if (k === 'dust') { const n = PREVIEW ? 30 : 110; for (let i = 0; i < n; i++) { const r = document.createElement('i'); const rnd = (a) => ((Math.sin(i * 12.9898 + a * 78.233) * 43758.5453) % 1 + 1) % 1; r.style.cssText = 'left:' + (rnd(1) * 6960).toFixed(0) + 'px;top:' + (rnd(2) * 1080).toFixed(0) + 'px;--s:' + (3 + rnd(3) * 9).toFixed(1) + 'px;--t:' + (10 + rnd(4) * 16).toFixed(1) + 's;--dl:' + (-rnd(5) * 26).toFixed(1) + 's;--dx:' + ((rnd(6) - .5) * 400).toFixed(0) + 'px'; el.appendChild(r); } }
    if (k === 'sun') { const b = document.createElement('i'); el.appendChild(b); }
    return el;
  }
  function flashFx(mode, d) {
    const f = document.createElement('div'); f.className = 'trflash trflash-' + mode; f.style.setProperty('--d', d + 'ms');
    const rnd = (i, k) => ((Math.sin(i * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
    if (mode === 'glitch') { const cols = ['rgba(90,200,255,.9)', 'rgba(160,235,255,.8)', 'rgba(255,255,255,.7)', 'rgba(60,140,255,.85)']; for (let i = 0; i < 14; i++) { const x = document.createElement('i'); x.style.cssText = '--y:' + (rnd(i, 1) * 1040).toFixed(0) + 'px;--h:' + (6 + rnd(i, 2) * 70).toFixed(0) + 'px;--x:' + ((rnd(i, 3) - .5) * 600).toFixed(0) + 'px;--c:' + cols[i % 4] + ';--dl:' + (rnd(i, 4) * 0.25 * d).toFixed(0) + 'ms'; f.appendChild(x); } }
    if (mode === 'smoke') [[-200, 1480, 5200, .95, 'a', 0, -15000], [-400, 1100, 3800, .9, 'b', 0.05, -12000], [300, 1100, 3400, .85, 'a', 0.1, -13500], [-300, 900, 2800, .7, 'b', 0.16, -9000]].forEach((c) => { const x = document.createElement('i'); x.className = c[4]; x.style.cssText = '--t:' + c[0] + 'px;--h:' + c[1] + 'px;--bw:' + c[2] + 'px;--o:' + c[3] + ';--dl:' + (c[5] * d).toFixed(0) + 'ms;--to:' + c[6] + 'px'; f.appendChild(x); });
    if (mode === 'blinds') f.appendChild(document.createElement('i'));
    if (mode === 'static') { ['sep', 'gr', 'fl'].forEach((k) => { const x = document.createElement('div'); x.className = k; f.appendChild(x); }); for (let i = 0; i < 9; i++) { const x = document.createElement('i'); x.className = 'sc'; x.style.cssText = '--x:' + (rnd(i, 1) * 6960).toFixed(0) + 'px;--w:' + (2 + rnd(i, 2) * 4).toFixed(1) + 'px;--dl:' + (-rnd(i, 3) * 0.3 * d).toFixed(0) + 'ms'; f.appendChild(x); } for (let i = 0; i < 26; i++) { const x = document.createElement('i'); x.className = 'dt'; x.style.cssText = '--x:' + (rnd(i, 4) * 6960).toFixed(0) + 'px;--y:' + (rnd(i, 5) * 1080).toFixed(0) + 'px;--s:' + (4 + rnd(i, 6) * 16).toFixed(0) + 'px;--dl:' + (-rnd(i, 7) * 0.5 * d).toFixed(0) + 'ms'; f.appendChild(x); } }
    if (mode === 'siren') ['dk', 'eL', 'eR', 'bm'].forEach((c) => { const x = document.createElement('i'); x.className = c; f.appendChild(x); });
    if (mode === 'glow') for (let i = 0; i < 5; i++) { const x = document.createElement('i'); x.style.cssText = 'left:' + (i * 1500 - 800 + rnd(i, 1) * 500).toFixed(0) + 'px;--dl:' + (i * 0.06 * d).toFixed(0) + 'ms;--h:' + (rnd(i, 2) * 60 - 30).toFixed(0) + 'deg'; f.appendChild(x); }
    if (mode === 'streak') for (let i = 0; i < 22; i++) { const x = document.createElement('i'); x.style.cssText = 'top:' + (60 + rnd(i, 1) * 960).toFixed(0) + 'px;--w:' + (1200 + rnd(i, 2) * 2600).toFixed(0) + 'px;--t:' + (2 + rnd(i, 3) * 10).toFixed(1) + 'px;--dl:' + (rnd(i, 4) * 0.45 * d).toFixed(0) + 'ms;--sp:' + (0.35 + rnd(i, 5) * 0.35).toFixed(2); f.appendChild(x); }
    if (mode === 'scan') { const x = document.createElement('i'); f.appendChild(x); }
    (tvLayer || scenesEl).after(f); setTimeout(() => f.remove(), Math.round(d * 1.3) + 200);   // 늦게 시작한 층까지 끝까지 옅어진 뒤 제거
  }

  /* ---------- 실시간 텍스트 ---------- */
  const textEl = $('#textLayer');
  let txN = -1, txCur = null, txHoldT = 0;
  const COLORS = { white: ['#ffffff', 'rgba(255,255,255,.55)'], mint: ['#c9fff0', 'rgba(70,240,200,.8)'], red: ['#ffe1dc', 'rgba(255,60,40,.85)'], gold: ['#fff0c8', 'rgba(255,175,50,.8)'], blue: ['#e0ecff', 'rgba(90,150,255,.85)'], black: ['#101010', 'rgba(0,0,0,.65)'] };
  const SIZES = { S: 120, M: 200, L: 300 };
  const STROKES = { white: '#ffffff', black: '#000000', mint: '#4fe3c1', red: '#ff3b2e', gold: '#ffb13b', blue: '#4f8cff' };
  (window.SHOWCASE.strokeColors || []).forEach((c) => { STROKES[c.id] = c.hex; });
  function rgba(hex, a) { const n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + Math.max(0, Math.min(1, a)) + ')'; }
  function txOut(node) {
    if (!node) return;
    node.classList.add('out');
    setTimeout(() => node.remove(), 900);
  }
  // 크기·자간·투명·글로우·색·위치 — 문구를 다시 그리지 않고 바로 바꿀 수 있는 값
  function setLook(box, tx) {
    const hexC = /^#[0-9a-f]{6}$/i.test(tx.color || '');
    const c = hexC ? [tx.color, rgba(tx.color, .75)] : (COLORS[tx.color] || COLORS.white);
    // 글자 투명도는 글자 색(채우기)·글로우에만 적용 → 테두리(선) 투명도와 따로 움직임
    const fo = tx.op == null ? 1 : Math.max(0, Math.min(1, tx.op / 100));
    const ga = (str) => str.replace(/rgba\(([^,]+),([^,]+),([^,]+),\s*([\d.]+)\)/, (m, r, g, b, al) => 'rgba(' + r + ',' + g + ',' + b + ',' + (+al * fo).toFixed(3) + ')');
    box.style.setProperty('--c', /^#[0-9a-f]{6}$/i.test(c[0]) ? rgba(c[0], fo) : c[0]); box.style.setProperty('--g', ga(c[1]));
    box.style.setProperty('--fs', (+tx.fs || SIZES[tx.size] || SIZES.M) + 'px');
    box.style.setProperty('--ls', ((+tx.ls || 0) / 100) + 'em');
    box.style.setProperty('--op', '1');
    const gk = tx.gk == null ? 1 : Math.max(0, tx.gk / 100);
    box.style.setProperty('--gk', String(gk));
    box.classList.toggle('gk0', gk === 0);
    ['L', 'C', 'R'].forEach((p) => box.classList.toggle('pos-' + p, (tx.pos || 'C') === p));
    box.style.mixBlendMode = ['overlay', 'screen', 'multiply'].indexOf(tx.blend) >= 0 ? tx.blend : 'normal';
    const sw = Math.max(0, +tx.sw || 0);
    box.style.setProperty('--sw', sw + 'px');
    box.style.setProperty('--sc', rgba((/^#[0-9a-f]{6}$/i.test(tx.sc || '') ? tx.sc : (STROKES[tx.sc] || STROKES.black)), tx.so == null ? 1 : tx.so / 100));
    box.classList.toggle('stroked', sw > 0);
  }
  function txBuild(tx) {
    const box = document.createElement('div');
    box.className = 'tx st-' + (tx.style || 'cinematic');
    setLook(box, tx);
    const lines = String(tx.msg).split('\n');
    let i = 0;
    const mk = (cls) => {
      const w = document.createElement('div'); w.className = cls;
      lines.forEach((ln, li) => {
        const line = document.createElement('div'); line.className = 'ln';
        Array.from(ln).forEach((ch) => {
          const sp = document.createElement('span'); sp.className = 'ch';
          sp.textContent = ch === ' ' ? '\u00a0' : ch;
          sp.style.setProperty('--i', i++);
          sp.style.setProperty('--r', (((i * 7919) % 100) / 100).toFixed(2));
          line.appendChild(sp);
        });
        w.appendChild(line);
      });
      return w;
    };
    const inner = document.createElement('div'); inner.className = 'tx-in';
    inner.style.setProperty('--n', Math.max(1, Array.from(String(tx.msg)).length));
    inner.appendChild(mk('tx-main'));
    if (tx.style === 'glitch') { const a = mk('tx-ghost a'), b = mk('tx-ghost b'); inner.appendChild(a); inner.appendChild(b); }
    if (tx.style === 'wipe') { const e = document.createElement('i'); e.className = 'edge'; inner.appendChild(e); }
    if (tx.style === 'type') { const cur = document.createElement('i'); cur.className = 'cursor'; inner.querySelector('.tx-main .ln:last-child').appendChild(cur); }
    if (tx.style === 'impact') { const f = document.createElement('i'); f.className = 'boom'; inner.appendChild(f); }
    box.appendChild(inner);
    if (tx.style === 'scramble') scramble(inner.querySelector('.tx-main'));
    return box;
  }
  const POOL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&@$*+';
  const HANGUL = '가나다라마바사아자차카타파하거너더러머버서어저처커터퍼허';
  function scramble(root) {
    const chs = Array.from(root.querySelectorAll('.ch')).filter((c) => c.textContent.trim() && c.textContent !== '\u00a0');
    const fin = chs.map((c) => c.textContent);
    const t0 = performance.now();
    const pick = (ch) => (/[\uac00-\ud7a3]/.test(ch) ? HANGUL : POOL);
    const tick = () => {
      if (!root.isConnected) return;
      const el = performance.now() - t0; let left = 0;
      chs.forEach((c, i) => {
        if (el > 400 + i * 70) { if (c.classList.contains('sc')) { c.textContent = fin[i]; c.classList.remove('sc'); } }
        else { left++; const p = pick(fin[i]); c.textContent = p[(Math.random() * p.length) | 0]; c.classList.add('sc'); }
      });
      if (left) setTimeout(tick, 55);
    };
    tick();
  }
  function applyText(tx) {
    if (!tx) return;
    if (tx.n === txN) { if (txCur && tx.msg) setLook(txCur, tx); return; }   // 같은 문구: 모양만 실시간 반영
    txN = tx.n;
    clearTimeout(txHoldT);
    txOut(txCur); txCur = null;
    if (!tx.msg) return;
    const hold = (+tx.hold || 0) * 1000;
    const age = tx.at ? Date.now() - tx.at : 0;
    if (hold && age > hold) return;                     // 이미 사라질 시간이 지난 문구(LED를 늦게 켠 경우)
    txCur = txBuild(tx);
    textEl.appendChild(txCur);
    if (hold) { const node = txCur; txHoldT = setTimeout(() => { txOut(node); if (txCur === node) txCur = null; }, hold - Math.min(age, hold)); }
  }

  /* ---------- 메인 LED 왼쪽 TV 화면: 방송 큐(인포그래픽·쿠폰·영상)를 OAP 와 똑같이 ---------- */
  const TV = { x: 1384, y: 126, w: 1614, h: 774 };            // 라운지 이미지의 TV 화면 (무대 좌표)
  const tvLayer = document.createElement('div'); tvLayer.id = 'tvLayer';
  tvLayer.style.cssText = 'transform-origin:3480px 540px;transition:transform 1s cubic-bezier(.3,0,.2,1),opacity .8s ease;opacity:0';
  scenesEl.after(tvLayer);

  /* ---------- 오른쪽 백월 창밖 풍경 바꾸기 ----------
     기본 풍경(관리자 메인 LED 카드에서 선택): 뉴욕(원래 장면) · 서울 야경 · 롯데타워·한강
     미드나잇 미호 영상 큐가 나가는 동안은 네온 거리 → 다음 큐로 넘기면 기본 풍경으로 돌아옴 */
  const WIN = { x: 4245, y: 168, w: 2070, h: 780 };                 // 창틀 안쪽 (무대 좌표)
  const WALLS = {
    miho: { img: 'assets/lounge_alt_miho.webp', x: 3485, w: 3475 },
    seoul: { img: 'assets/lounge_alt_seoul.webp', x: 3512, w: 3448 },
    lotte: { img: 'assets/lounge_alt_lotte.webp', x: 3520, w: 3440 }
  };
  const altLayer = document.createElement('div'); altLayer.id = 'altLayer';
  altLayer.style.cssText = 'transform-origin:3480px 540px;transition:transform 1s cubic-bezier(.3,0,.2,1)';
  scenesEl.after(altLayer);
  (function buildAlt() {
    const rnd = (i, k) => ((Math.sin(i * 91.7 + k * 13.3) * 43758.5) % 1 + 1) % 1;
    const css = document.createElement('style');
    css.textContent = '#altLayer .av{position:absolute;inset:0;opacity:0;transition:opacity 1.6s ease}#altLayer .av.on{opacity:1}' +
      '#altLayer .ab{position:absolute;top:0;height:1080px;background-size:100% 100%;background-repeat:no-repeat;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 90px,#000 calc(100% - 640px),transparent calc(100% - 560px));mask-image:linear-gradient(90deg,transparent 0,#000 90px,#000 calc(100% - 640px),transparent calc(100% - 560px))}' +
      '#altLayer .win{position:absolute;left:' + WIN.x + 'px;top:' + WIN.y + 'px;width:' + WIN.w + 'px;height:' + WIN.h + 'px;overflow:hidden;pointer-events:none}' +
      '#altLayer .ng{position:absolute;border-radius:50%;mix-blend-mode:screen;transform:translate(-50%,-50%);animation:ngP var(--t) ease-in-out infinite alternate;animation-delay:var(--d)}' +
      '@keyframes ngP{0%{opacity:.25;transform:translate(-50%,-50%) scale(.85)}45%{opacity:1}52%{opacity:.55}58%{opacity:1}100%{opacity:.7;transform:translate(-50%,-50%) scale(1.08)}}' +
      '#altLayer .sp{position:absolute;width:var(--s);height:var(--s);mix-blend-mode:screen;background:radial-gradient(circle,#fff 0,var(--c) 35%,transparent 70%);opacity:0;animation:ngS var(--t) ease-in-out infinite;animation-delay:var(--d)}' +
      '#altLayer .sp.x::before,#altLayer .sp.x::after{content:"";position:absolute;left:50%;top:50%;width:300%;height:2px;margin:-1px 0 0 -150%;background:linear-gradient(90deg,transparent,#fff,transparent)}#altLayer .sp.x::after{transform:rotate(90deg)}' +
      '@keyframes ngS{0%,100%{opacity:0;transform:scale(.3)}50%{opacity:1;transform:scale(1)}}' +
      '#altLayer .bl{position:absolute;width:10px;height:10px;margin:-5px;border-radius:50%;background:#ff2a2a;box-shadow:0 0 14px 6px rgba(255,40,40,.7);animation:ngB 1.6s steps(1) infinite;animation-delay:var(--d)}@keyframes ngB{0%{opacity:1}50%{opacity:.08}}' +
      '#altLayer .fl{position:absolute;top:-20px;width:var(--s);height:var(--s);border-radius:50%;background:radial-gradient(circle,#fff,rgba(255,255,255,0) 70%);animation:ngF var(--t) linear infinite;animation-delay:var(--d)}@keyframes ngF{from{transform:translate(0,0)}to{transform:translate(var(--dx),' + (WIN.h + 40) + 'px)}}' +
      '#altLayer .car{position:absolute;height:3px;border-radius:2px;transform-origin:0 50%;background:linear-gradient(90deg,transparent,var(--c),transparent);background-size:30% 100%;background-repeat:no-repeat;animation:ngC var(--t) linear infinite;animation-delay:var(--d);mix-blend-mode:screen}@keyframes ngC{from{background-position:-40% 0}to{background-position:140% 0}}' +
      '#altLayer .tw{position:absolute;mix-blend-mode:screen;border-radius:50%;transform:translate(-50%,-50%);animation:ngP 3.2s ease-in-out infinite alternate}' +
      '#altLayer .rv{position:absolute;mix-blend-mode:screen;background:repeating-linear-gradient(0deg,rgba(255,255,255,.0) 0 6px,rgba(255,220,180,.18) 6px 8px);animation:ngR 3s ease-in-out infinite alternate}@keyframes ngR{from{transform:translateX(-6px);opacity:.5}to{transform:translateX(6px);opacity:1}}' +
      '#altLayer .dl{position:absolute;width:130px;height:130px;margin:-65px 0 0 -65px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,240,210,.5),rgba(255,214,150,.1) 45%,transparent);mix-blend-mode:screen;animation:ngP 6s ease-in-out infinite alternate}';
    document.head.appendChild(css);
    const lights = () => [4270, 4676, 5102, 5522, 5942, 6352].map((x) => '<i class="dl" style="left:' + x + 'px;top:80px"></i>').join('');
    const sparks = (n, seed, x0, y0, w, h, cols, cross) => { let o = ''; for (let i = 0; i < n; i++) { const r = (k) => rnd(i + seed, k); o += '<i class="sp' + (cross && r(7) < 0.35 ? ' x' : '') + '" style="left:' + Math.round(x0 + r(1) * w) + 'px;top:' + Math.round(y0 + r(2) * h) + 'px;--s:' + (5 + r(3) * 12).toFixed(0) + 'px;--c:' + cols[Math.floor(r(4) * cols.length)] + ';--t:' + (1.6 + r(5) * 2.8).toFixed(2) + 's;--d:-' + (r(6) * 4).toFixed(2) + 's"></i>'; } return o; };
    const snow = (n, seed) => { let o = '<div class="win">'; for (let i = 0; i < n; i++) { const r = (k) => rnd(i + seed, k), t = 9 + r(2) * 9; o += '<i class="fl" style="left:' + Math.round(r(1) * WIN.w) + 'px;--s:' + (3 + r(3) * 7).toFixed(1) + 'px;--dx:' + Math.round(-90 + r(4) * 180) + 'px;--t:' + t.toFixed(1) + 's;--d:-' + (r(5) * t).toFixed(1) + 's;opacity:' + (0.35 + r(6) * 0.5).toFixed(2) + '"></i>'; } return o + '</div>'; };
    const FX = {
      // 미호: 네온 간판 · 하트 풍선 깜빡임 + 분홍 반짝이 (원본 2172px 기준 좌표 → 1.6배)
      miho: () => { const P = (x, y) => [Math.round(3485 + x * 1.6), Math.round(y * 1.6 - 41)]; let o = '';
        [[580, 240, '#ff4fd8', 260], [718, 250, '#ff5ce1', 120], [760, 285, '#ff3ea5', 150], [722, 330, '#ff3ea5', 110], [828, 340, '#ff3ea5', 110], [778, 335, '#5ff3ff', 90], [783, 355, '#ffd7a0', 70], [1050, 345, '#c86bff', 240], [1218, 350, '#ffb3f0', 90], [1320, 255, '#8fd8ff', 110], [533, 465, '#5ff3ff', 130], [1140, 425, '#5ff3ff', 90], [1500, 290, '#ff8bf0', 200], [1640, 480, '#ff5ccf', 140], [1705, 480, '#ff5ccf', 140], [1338, 460, '#ff6fc8', 150], [1382, 355, '#ffd7a0', 70], [935, 385, '#ff6fd0', 80]]
          .forEach((n, i) => { const [x, y] = P(n[0], n[1]); o += '<i class="ng" style="left:' + x + 'px;top:' + y + 'px;width:' + n[3] + 'px;height:' + n[3] + 'px;background:radial-gradient(closest-side,' + n[2] + 'cc,' + n[2] + '33 55%,transparent);--t:' + (1.6 + (i % 5) * 0.55).toFixed(2) + 's;--d:-' + (i * 0.37 % 2).toFixed(2) + 's"></i>'; });
        return o + sparks(46, 0, 4250, 190, 2060, 740, ['#ff6fe0', '#ff6fe0', '#7fe9ff', '#ffe2a6'], true); },
      // 서울 야경: 빌딩 불빛 반짝임 · 옥상 항공등 깜빡임 · 은은한 눈
      seoul: () => { let o = sparks(80, 100, 4250, 470, 2060, 470, ['#fff2c8', '#ffd27a', '#ffffff', '#ffb35a'], true);
        [[4449, 393], [5205, 456], [5419, 420], [5517, 397], [4720, 430], [5880, 470]].forEach((p, i) => { o += '<i class="bl" style="left:' + p[0] + 'px;top:' + p[1] + 'px;--d:-' + (i * 0.3).toFixed(1) + 's"></i>'; });
        return o + snow(110, 300); },
      // 롯데타워 · 한강: 타워 불빛 숨쉬기 · 도로 차량 불빛 흐름 · 강물 반짝임 · 눈
      lotte: () => { let o = '<i class="tw" style="left:5124px;top:238px;width:90px;height:90px;background:radial-gradient(closest-side,rgba(255,214,140,.75),rgba(255,190,90,.15) 55%,transparent)"></i><i class="tw" style="left:5124px;top:520px;width:150px;height:520px;border-radius:40%;background:radial-gradient(closest-side,rgba(200,220,255,.22),transparent);animation-duration:4.5s"></i>';
        [[5176, 798, 5924, 932, '#ff5050'], [5176, 808, 5924, 942, '#fff0c0'], [5150, 830, 5700, 940, '#ff6a40'], [5300, 790, 6300, 860, '#fff6d0']].forEach((c, i) => { const dx = c[2] - c[0], dy = c[3] - c[1], len = Math.hypot(dx, dy), ang = Math.atan2(dy, dx) * 180 / Math.PI; o += '<i class="car" style="left:' + c[0] + 'px;top:' + c[1] + 'px;width:' + Math.round(len) + 'px;transform:rotate(' + ang.toFixed(1) + 'deg);--c:' + c[4] + ';--t:' + (2.2 + i * 0.6).toFixed(1) + 's;--d:-' + (i * 0.8).toFixed(1) + 's"></i>'; });
        o += '<i class="rv" style="left:4255px;top:775px;width:290px;height:170px"></i>';
        return o + sparks(60, 200, 4250, 560, 2060, 220, ['#fff2c8', '#bcd8ff', '#ffffff'], false) + snow(110, 500); }
    };
    altLayer.innerHTML = Object.keys(WALLS).map((k) => { const W = WALLS[k]; return '<div class="av" data-v="' + k + '"><div class="ab" style="left:' + W.x + 'px;width:' + W.w + 'px;background-image:url(' + W.img + ')"></div>' + lights() + FX[k]() + '</div>'; }).join('');
  })();
  let altCur = null;
  function applyAlt(state, lay) {
    const wall = WALLS[state.wall] ? state.wall : 'ny';
    const want = wantKey !== 'Lounge' ? 'ny' : (state.cue && state.cue.id === 'miho') ? 'miho' : wall;
    if (want !== altCur) { altCur = want; altLayer.querySelectorAll('.av').forEach((v) => v.classList.toggle('on', v.dataset.v === want)); }
    const base = lay.face === 'one' ? (ONE_W - 6960) / 2 : 0, sc = lay.face === 'both' ? 1 + Math.abs(lay.shift) / 3480 : 1;
    altLayer.style.transform = 'translateX(' + (base + lay.shift).toFixed(1) + 'px) scale(' + sc.toFixed(4) + ')';
  }
  let tvView = null;
  if (HALF !== 'R' && window.BWCues) {                       // 오른쪽 절반 화면에는 TV 가 없으니 그리지 않음
    const k = TV.h / 1080, HW = Math.round(TV.w / k);   // TV가 16:9보다 넓어서, 화면을 TV 비율(가로로 넓게)로 그림
    const box = document.createElement('div');
    box.style.cssText = 'position:absolute;left:' + TV.x + 'px;top:' + TV.y + 'px;width:' + TV.w + 'px;height:' + TV.h + 'px;overflow:hidden;background:#000';
    const host = document.createElement('div');
    host.className = 'cqwide';
    host.style.cssText = 'position:absolute;left:0;top:0;width:' + HW + 'px;height:1080px;transform-origin:0 0;transform:scale(' + k.toFixed(5) + ')';
    const glare = document.createElement('div');
    glare.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:linear-gradient(115deg,rgba(255,255,255,.07) 0%,transparent 30%,transparent 70%,rgba(255,255,255,.04) 100%);box-shadow:inset 0 0 30px rgba(0,0,0,.6)';
    // TV 유리 반짝임: TV 크기에 맞춰 대각선 빛이 가끔 한 번 훑고 지나감
    const sw = document.createElement('i');
    sw.style.cssText = 'position:absolute;top:' + (-TV.h * 0.4) + 'px;left:0;width:' + Math.round(TV.w * 0.22) + 'px;height:' + Math.round(TV.h * 1.8) + 'px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.07) 45%,rgba(255,255,255,.13) 50%,rgba(255,255,255,.07) 55%,transparent);animation:tvSweep 14s ease-in-out infinite;mix-blend-mode:screen';
    const kf = document.createElement('style');
    kf.textContent = '@keyframes tvSweep{0%,70%{transform:translateX(' + (-TV.w * 0.4) + 'px) rotate(18deg)}100%{transform:translateX(' + (TV.w * 1.3) + 'px) rotate(18deg)}}';
    document.head.appendChild(kf); glare.style.overflow = 'hidden'; glare.appendChild(sw);
    box.appendChild(host); box.appendChild(glare); tvLayer.appendChild(box);
    tvView = BWCues.mount(host, { posterOnly: PREVIEW, role: 'main' });
  }
  function applyTv(state, lay) {
    if (!tvView) return;
    const on = !(state.tv && state.tv.on === false) && wantKey === 'Lounge';
    const has = on ? tvView.show(state) : tvView.show({});
    tvLayer.style.opacity = on && has ? '1' : '0';
    const base = lay.face === 'one' ? (ONE_W - 6960) / 2 : 0;
    const sc = lay.face === 'both' ? 1 + Math.abs(lay.shift) / 3480 : 1;
    tvLayer.style.transform = 'translateX(' + (base + lay.shift).toFixed(1) + 'px) scale(' + sc.toFixed(4) + ')';
  }

  function apply(state) {
    if (!state) return;
    const st = resolveStep(state);
    document.body.classList.toggle('guide', !!state.guide);
    $('#blackout').classList.toggle('on', !!state.blackout);
    const b = state.bright == null ? 100 : state.bright;
    $('#dim').style.opacity = String(Math.max(0, Math.min(1, 1 - b / 100)));
    const lay = layoutOf(state);
    wantKey = (lay.face !== 'both' && st.oneFace) ? st.oneFace : (st.scene || null);   // 한 면만 쓸 때 전용 장면이 있으면 그걸로
    const qv = QUALITY[state.quality] ? state.quality : quality;
    if (qv !== quality) {                        // 성능 모드가 바뀌면 지금 장면을 새 설정으로 다시 그림
      quality = qv;
      if (cur && !busy) { const k = cur.key; cur.el.remove(); cur = null; show(k, 'cut'); }
    }
    const faceChanged = lay.face !== LAY.face;
    LAY = lay;
    document.body.classList.toggle('face1', lay.face === 'one');
    if (faceChanged) fit();
    const tk = (state.section | 0) + '-' + (state.step | 0);
    show(wantKey, (state.transMap && state.transMap[tk]) || state.trans, resolveBg(state));
    if (cur && cur.el._lay !== lay.face + ':' + lay.shift) posLayer(cur.el, lay, faceChanged);
    applyTv(state, lay); applyAlt(state, lay);
    applyAuto(state);
  }
  // 자동 텍스트 포함: 지금 떠야 할 텍스트를 계산하고, 다음 자동 텍스트 시각에 다시 계산
  let autoT = 0, lastState = null;
  function applyAuto(state) {
    lastState = state; clearTimeout(autoT);
    const e = window.BWAuto ? BWAuto.effective(state) : { tx: state.text };
    applyText(e.tx);
    if (e.next) autoT = setTimeout(() => applyAuto(lastState), Math.max(30, e.next - Date.now() + 30));
  }

  window.BWStage = { apply, PREVIEW, OUT, HALF, resolveStep };
})();
