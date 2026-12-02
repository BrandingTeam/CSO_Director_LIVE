/* ============================================================
   BACKWALL — 자동 텍스트 (LED · 관리자 · 리모컨 공통 계산)
   텍스트 프리셋에 auto: true, delay: 초 가 있으면
   그 장면이 송출된 뒤(state.sceneAt) delay 초가 지나면 자동으로 뜬다.
   - 장면 송출 뒤 누군가 직접 텍스트를 보내거나 지우면(text.at > sceneAt) 그때부터는 수동이 우선
   - 자동 텍스트가 여러 개면 지연 시간 순서대로 이어서 바뀜
   ============================================================ */
window.BWAuto = (function () {
  const S = window.SHOWCASE;
  const SIZE = { S: 120, M: 200, L: 300 };
  const normFs = (p) => p.fs || SIZE[p.size] || 200;
  function textsOf(state, sec, step) {
    const st = ((S.sections[sec] || {}).steps || [])[step]; if (!st) return [];
    const ov = state.overrides || {}, hid = state.hiddenTexts || {};
    const base = (st.texts || []).map((t, i) => { const key = 'b' + sec + '-' + step + '-' + i; return Object.assign({}, t, ov[key] || {}, { key }); }).filter((t) => !hid[t.key]);
    const saved = (Array.isArray(state.presets) ? state.presets : Object.values(state.presets || {})).filter((x) => x && x.sec === sec && x.step === step).map((x) => Object.assign({}, x, { key: 's' + x.id }));
    return base.concat(saved);
  }
  function txOf(p, n, at) {
    return { n, msg: p.t, style: p.style || 'cinematic', pos: p.pos || 'C', color: p.color || 'white', fs: normFs(p), ls: p.ls == null ? 2 : +p.ls, op: p.op == null ? 100 : +p.op, gk: p.gk == null ? 100 : +p.gk, blend: p.blend || 'normal', sw: +p.sw || 0, sc: p.sc || 'black', so: p.so == null ? 100 : +p.so, hold: +p.hold || 0, at };
  }
  const autosOf = (state, sec, step) => textsOf(state, sec, step).filter((p) => p.auto).sort((a, b) => (+a.delay || 0) - (+b.delay || 0));
  // 장면이 바뀐 걸 이 기기가 받은 시각 (기기마다 시계가 달라도 타이밍이 맞도록)
  let seenSa = 0, seenLocal = 0;
  function base(state) {
    const sa = +state.sceneAt || 0;
    if (sa !== seenSa) { seenSa = sa; seenLocal = (seenSa && Math.abs(Date.now() - sa) < 5000) ? Date.now() : sa; }
    return seenLocal;
  }
  /** 지금 화면에 떠야 하는 텍스트 { kind: 'manual'|'auto', tx, key, next(ms 시각) } */
  function effective(state, now) {
    now = now || Date.now();
    const t = state.text || {}, sa = +state.sceneAt || 0;
    if (!sa || (+t.at || 0) > sa) return { kind: 'manual', tx: t };
    const b = base(state);
    const list = autosOf(state, state.section | 0, state.step | 0);
    let cur = null, next = 0;
    for (const p of list) { const at = b + Math.max(0, +p.delay || 0) * 1000; if (at <= now) cur = { p, at }; else { next = at; break; } }
    if (!cur) return { kind: 'auto', tx: t, next };
    return { kind: 'auto', tx: txOf(cur.p, 'auto:' + sa + ':' + cur.p.key, cur.at), key: cur.p.key, next };
  }
  return { textsOf, txOf, effective, autosOf, normFs };
})();

/* 장면 이름: state.labels = { s섹션: '섹션 이름', t섹션-스텝: '장면 이름' } 를 SHOWCASE 에 덮어씀 */
window.BWLabels = (function () {
  const S = window.SHOWCASE;
  const orig = S.sections.map((sec) => ({ label: sec.label, steps: sec.steps.map((st) => st.label) }));
  function apply(state) {
    const L = (state && state.labels) || {};
    S.sections.forEach((sec, si) => {
      sec.label = (L['s' + si] || '').trim() || orig[si].label;
      sec.steps.forEach((st, ti) => { st.label = (L['t' + si + '-' + ti] || '').trim() || orig[si].steps[ti]; });
    });
  }
  return { apply, orig };
})();

/* 섹션 순서: state.order = [섹션 번호…] (번호 자체는 그대로, 진행·표시 순서만 바뀜) */
window.BWOrder = function (state) {
  const n = window.SHOWCASE.sections.length;
  const raw = (state && state.order) ? (Array.isArray(state.order) ? state.order : Object.values(state.order)) : [];
  const out = [];
  raw.forEach((v) => { v = +v; if (v >= 0 && v < n && out.indexOf(v) < 0) out.push(v); });
  for (let i = 0; i < n; i++) if (out.indexOf(i) < 0) out.push(i);
  return out;
};
