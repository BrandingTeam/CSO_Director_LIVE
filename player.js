/* 장면 플레이어 — 캔버스 아트보드(.dc.html) 원본을 Shadow DOM 안에 그대로 재생 */
(function () {
  const HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  const ONE = /\{\{\s*(.+?)\s*\}\}/;
  function get(scope, path) {
    path = path.trim();
    if (path === 'true') return true; if (path === 'false') return false;
    if (/^-?\d+(\.\d+)?$/.test(path)) return +path;
    let v = scope; for (const k of path.split('.')) { if (v == null) return undefined; v = v[k]; } return v;
  }
  const interp = (s, scope) => s.replace(HOLE, (_, p) => { const v = get(scope, p); return v == null ? '' : String(v); });
  function proc(node, scope, out) {
    if (node.nodeType === 3) { out.appendChild(document.createTextNode(interp(node.nodeValue, scope))); return; }
    if (node.nodeType !== 1) return;
    const tag = node.tagName.toUpperCase();
    if (tag === 'SC-IF') { const m = ONE.exec(node.getAttribute('value') || ''); if (m && get(scope, m[1])) for (const c of node.childNodes) proc(c, scope, out); return; }
    if (tag === 'SC-FOR') {
      const m = ONE.exec(node.getAttribute('list') || ''); const as = node.getAttribute('as');
      ((m && get(scope, m[1])) || []).forEach((it, i) => { const s2 = Object.assign({}, scope, { [as]: it, $index: i }); for (const c of node.childNodes) proc(c, s2, out); });
      return;
    }
    const el = node.namespaceURI === 'http://www.w3.org/2000/svg' ? document.createElementNS(node.namespaceURI, node.localName) : document.createElement(node.localName);
    for (const a of node.attributes) el.setAttribute(a.name, interp(a.value, scope));
    for (const c of node.childNodes) proc(c, scope, el);
    out.appendChild(el);
  }

  /* ---------- 성능 최적화 ----------
     안개·연기·물결처럼 background-position 을 움직이는 넓은 레이어는 매 프레임 다시 그려야 해서 가장 무겁다(측정상 프레임 저하의 주원인).
     이 레이어들은 아주 천천히 흐르기 때문에, 초당 RATE 번만 위치를 갱신하도록 바꿔도 눈으로는 거의 차이가 없고 부하는 크게 준다.
     입자·글자처럼 transform/opacity 로 움직이는 요소는 GPU 합성으로 처리되므로 그대로 둔다. */
  const splitList = (s) => s.split(/,(?![^(]*\))/).map((x) => x.trim());
  const toSec = (v) => (/ms$/.test(v) ? parseFloat(v) / 1000 : parseFloat(v));
  function optimize(root, rate) {
    const bgKf = new Set();
    for (const sh of root.styleSheets || []) {
      let rules; try { rules = sh.cssRules; } catch (e) { continue; }
      for (const r of rules) {
        if (r.type !== 7) continue;
        const fr = [...r.cssRules];
        if (fr.length && fr.every((f) => { const ps = [...f.style].filter((x) => x !== 'animation-timing-function'); return ps.length && ps.every((x) => x.indexOf('background-position') === 0); })) bgKf.add(r.name);
      }
    }
    if (!bgKf.size) return 0;
    let count = 0;
    root.querySelectorAll('*').forEach((el) => {
      if (el.tagName === 'STYLE') return;
      const cs = getComputedStyle(el);
      if (!cs.animationName || cs.animationName === 'none') return;
      const names = splitList(cs.animationName);
      if (!names.some((n) => bgKf.has(n))) return;
      const durs = splitList(cs.animationDuration), tfs = splitList(cs.animationTimingFunction);
      el.style.animationTimingFunction = names.map((n, i) => (bgKf.has(n) ? 'steps(' + Math.max(1, Math.round(toSec(durs[i] || durs[0]) * rate)) + ', end)' : (tfs[i] || 'ease'))).join(', ');
      count++;
    });
    return count;
  }

  class DCLogic { constructor(p) { this.props = p || {}; this.state = {}; } setState() { } forceUpdate() { } }
  /** host(6960×1080 div)에 장면을 붙인다. props 로 Tweaks 값(speed, density 등)을 넘길 수 있다. */
  function mount(name, host, props) {
    const src = (window.BW_SCENES || {})[name];
    if (!src) throw new Error('장면 없음: ' + name);
    const doc = new DOMParser().parseFromString(src, 'text/html');
    const xdc = doc.querySelector('x-dc');
    const root = host.shadowRoot || host.attachShadow({ mode: 'open' });
    root.innerHTML = '';
    const helmet = xdc.querySelector('helmet');
    if (helmet) { for (const n of [...helmet.children]) if (n.tagName !== 'LINK') root.appendChild(document.importNode(n, true)); helmet.remove(); }
    const sc = doc.querySelector('script[data-dc-script]');
    const Comp = new Function('DCLogic', sc.textContent + '\nreturn Component;')(DCLogic);
    const vals = new Comp(Object.assign({}, props || {})).renderVals();
    for (const c of xdc.childNodes) proc(c, vals, root);
    const q = new URLSearchParams(location.search);
    const rate = +(props && props.bgRate) || +q.get('bgfps') || 24;
    if (host.isConnected && q.get('opt') !== '0') { try { root.__opt = optimize(root, rate); } catch (e) { console.warn('optimize', e); } }
    return root;
  }
  window.BWPlayer = { mount };
})();
