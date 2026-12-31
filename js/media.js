/* ============================================================
   현장 로컬 영상 — GitHub 에 올리지 않고 이 PC 의 영상 파일을 바로 틀기
   LED 화면(메인 · OAP)에서 키보드 M → "영상 파일 넣기" 창
   파일을 고르거나 끌어다 놓으면 이 PC 브라우저 안(IndexedDB)에 저장되어 새로고침해도 유지.
   저장된 파일이 있으면 사이트에 올린 영상 대신 그 파일을 재생. (PC 마다 각각 넣어야 함)
   ============================================================ */
(function () {
  const SLOTS = [
    { id: 'timer10', name: '10분 타이머', file: '10분.mp4', re: /10\s*분/ },
    { id: 'timer15', name: '15분 타이머', file: '15분.mp4', re: /15\s*분/ },
    { id: 'timer30', name: '30분 타이머', file: '30분.mp4', re: /30\s*분/ },
    { id: 'roadmap', name: '2027 로드맵 영상', file: '로드맵 영상.mp4', re: /로드맵/ },
    { id: 'miho', name: '미드나잇 미호 영상', file: '미드나잇미호.mp4', re: /미호|미드나잇/ }
  ];
  const urls = {}, meta = {};
  let db = null;
  const open = () => new Promise((res, rej) => { const r = indexedDB.open('showcase-media', 1); r.onupgradeneeded = () => r.result.createObjectStore('files'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  const tx = (mode) => db.transaction('files', mode).objectStore('files');
  const req = (r) => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  function setUrl(id, file) {
    if (urls[id]) URL.revokeObjectURL(urls[id]);
    if (file) { urls[id] = URL.createObjectURL(file); meta[id] = { name: file.name, size: file.size }; } else { delete urls[id]; delete meta[id]; }
  }
  const changed = () => { window.dispatchEvent(new Event('bwmedia')); render(); };
  async function load() {
    try {
      db = await open();
      for (const s of SLOTS) { const f = await req(tx('readonly').get(s.id)); if (f) setUrl(s.id, f); }
      if (!urls.timer10) { const old = await req(tx('readonly').get('timer')); if (old) setUrl('timer10', old); }
    } catch (e) { console.warn('로컬 영상 저장소를 열 수 없어요', e); }
    if (Object.keys(urls).length) changed();
  }
  // 같은 PC·같은 브라우저의 다른 창(관리자 ↔ LED 화면)에도 바로 전달
  const bc = window.BroadcastChannel ? new BroadcastChannel('showcase-media') : null;
  if (bc) bc.onmessage = (e) => { const d = e.data || {}; if (!d.id) return; setUrl(d.id, d.file || null); changed(); };
  // 이 브라우저에서 재생 가능한 영상인지 미리 확인 (코덱 문제면 알림)
  function probe(file) {
    return new Promise((res) => { const v = document.createElement('video'); v.muted = true; v.preload = 'metadata'; const u = URL.createObjectURL(file); const done = (ok) => { URL.revokeObjectURL(u); res(ok); }; v.onloadedmetadata = () => done(v.videoWidth > 0 || v.duration > 0); v.onerror = () => done(false); setTimeout(() => done(true), 8000); v.src = u; });
  }
  async function put(id, file) {
    if (!(await probe(file))) { toast('이 영상은 브라우저에서 재생할 수 없는 형식이에요 (MP4 · H.264로 변환해서 넣어 주세요)'); return; }
    setUrl(id, file); changed();
    if (bc) bc.postMessage({ id, file });
    try { if (!db) db = await open(); await req(tx('readwrite').put(file, id)); toast('저장됨 · ' + file.name); }
    catch (e) { toast('브라우저 저장 공간이 부족해서 이번 실행 동안만 사용돼요'); }
  }
  async function del(id) { setUrl(id, null); changed(); if (bc) bc.postMessage({ id, file: null }); try { await req(tx('readwrite').delete(id)); } catch (e) { } }

  // 파일 이름으로 칸 자동 연결: 10분 · 15분 · 30분 · 로드맵 · 미호
  function autoPut(files) { let n = 0; [...files].forEach((f) => { const sl = SLOTS.find((x) => x.re.test(f.name.normalize('NFC'))); if (sl) { put(sl.id, f); n++; } }); toast(n ? n + '개 파일을 이름에 맞춰 넣었어요' : '이름이 맞는 파일이 없어요 (10분 · 15분 · 30분 · 로드맵 영상 · 미드나잇미호)'); }
  /* ---------- 창 ---------- */
  let box = null;
  const mb = (n) => (n / 1048576).toFixed(0) + 'MB';
  function toast(t) { const d = document.createElement('div'); d.className = 'bwm-toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }
  function render() {
    if (!box || box.hidden) return;
    box.querySelector('.bwm-list').innerHTML = SLOTS.map((s) => '<div class="bwm-row" data-id="' + s.id + '"><div class="bwm-t"><b>' + s.name + ' <span style="opacity:.55;font-weight:400">' + s.file + '</span></b><small>' + (meta[s.id] ? '✔ ' + meta[s.id].name + ' · ' + mb(meta[s.id].size) : '아직 없음 — 파일을 넣어 주세요') + '</small></div><label class="bwm-btn">파일 선택<input type="file" accept="video/*" hidden></label>' + (meta[s.id] ? '<button type="button" class="bwm-btn x">지우기</button>' : '') + '</div>').join('');
  }
  function build() {
    const css = document.createElement('style');
    css.textContent = '.bwm{position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;font-family:"Noto Sans KR",sans-serif;color:#f4e6c8}' +
      '.bwm[hidden]{display:none}.bwm-box{width:min(760px,94vw);background:#1a0b07;border:1px solid rgba(217,179,108,.5);border-radius:16px;padding:22px 24px}' +
      '.bwm-h{display:flex;align-items:center;gap:10px;margin-bottom:6px}.bwm-h b{font-size:18px;color:#e9c98a}.bwm-h button{margin-left:auto}' +
      '.bwm p{font-size:13px;opacity:.75;margin:0 0 14px;line-height:1.5}.bwm-row{display:flex;align-items:center;gap:10px;padding:12px;border-radius:10px;border:1px dashed rgba(217,179,108,.35);margin-bottom:8px}' +
      '.bwm-row.drag{background:rgba(217,179,108,.15);border-style:solid}.bwm-t{flex:1;min-width:0}.bwm-t b{display:block;font-size:15px}.bwm-t small{font-size:12px;opacity:.75}' +
      '.bwm-btn{padding:8px 14px;border-radius:8px;border:1px solid rgba(217,179,108,.6);background:transparent;color:#ffe2a6;cursor:pointer;font:inherit;font-size:13px;white-space:nowrap}.bwm-btn.x{border-color:rgba(255,255,255,.25);color:#ddd}' +
      '.bwm-toast{position:fixed;left:50%;bottom:30px;transform:translateX(-50%);z-index:100000;background:#d9b36c;color:#2a1408;padding:10px 18px;border-radius:10px;font:700 14px "Noto Sans KR",sans-serif}';
    document.head.appendChild(css);
    box = document.createElement('div'); box.className = 'bwm'; box.hidden = true;
    box.innerHTML = '<div class="bwm-box"><div class="bwm-h"><b>영상 파일 넣기 · 이 PC에만 저장</b><button type="button" class="bwm-btn x" data-close>닫기 (M)</button></div><p>현장 폴더의 영상 5개를 한꺼번에 끌어다 놓으면 파일 이름(10분 · 15분 · 30분 · 로드맵 영상 · 미드나잇미호)으로 자동으로 들어가요. 한 칸씩 넣어도 돼요. 이 브라우저에 저장되어 새로고침해도 유지돼요.<br>메인 LED · OAP 처럼 영상을 트는 PC마다 각각 넣어야 해요. 넣은 파일이 사이트에 올린 영상보다 먼저 재생돼요.</p><label class="bwm-btn" style="display:inline-block;margin-bottom:12px">📂 파일 여러 개 한 번에 넣기 (이름으로 자동 연결)<input type="file" accept="video/*" multiple hidden data-multi></label><div class="bwm-list"></div></div>';
    document.body.appendChild(box);
    box.addEventListener('click', (e) => { if (e.target === box || e.target.closest('[data-close]')) toggle(false); const x = e.target.closest('.bwm-btn.x:not([data-close])'); if (x) del(x.closest('.bwm-row').dataset.id); });
    box.addEventListener('change', (e) => { const i = e.target; if (!i.files || !i.files[0]) return; if (i.dataset.multi !== undefined) { autoPut(i.files); i.value = ''; return; } put(i.closest('.bwm-row').dataset.id, i.files[0]); });
    box.addEventListener('dragover', (e) => { e.preventDefault(); box.querySelectorAll('.bwm-row').forEach((r) => r.classList.toggle('drag', r.contains(e.target))); });
    box.addEventListener('drop', (e) => { e.preventDefault(); const r = e.target.closest('.bwm-row'); box.querySelectorAll('.drag').forEach((x) => x.classList.remove('drag')); const fs = e.dataTransfer.files; if (!fs.length) return; if (r && fs.length === 1) put(r.dataset.id, fs[0]); else autoPut(fs); });
  }
  function toggle(on) { if (!box) build(); box.hidden = on === undefined ? !box.hidden : !on; document.body.style.cursor = box.hidden ? '' : 'auto'; render(); }
  window.addEventListener('keydown', (e) => { if ((e.key === 'm' || e.key === 'M' || e.key === 'ㅡ') && !e.ctrlKey && !e.metaKey && !/INPUT|TEXTAREA/.test((e.target || {}).tagName || '')) toggle(); });
  // 창이 닫혀 있어도 화면에 영상 파일을 끌어다 놓으면 창이 열림
  window.addEventListener('dragover', (e) => { if (e.dataTransfer && [...e.dataTransfer.types].includes('Files')) { e.preventDefault(); if (!box || box.hidden) toggle(true); } });
  window.addEventListener('drop', (e) => e.preventDefault());
  window.BWMedia = { url: (id) => urls[id] || null, open: () => toggle(true), list: () => Object.keys(urls), meta: () => meta, put, del, autoPut, SLOTS };
  load();
})();
