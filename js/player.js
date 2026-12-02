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
    return root;
  }
  window.BWPlayer = { mount };
})();
