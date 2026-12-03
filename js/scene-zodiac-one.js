/* 한 면 전용 에픽무기 장면 — 원래 Zodiac 장면에서 배경은 그대로(잘려도 OK) 두고,
   왼쪽(파랑) 활+캐릭터, 오른쪽(빨강) 활+캐릭터 묶음을 0.85배로 줄여 가운데로 모은다. 화살도 두 캐릭터 사이에 맞춤. */
(function () {
  const S = window.BW_SCENES || {}; const src = S.Zodiac; if (!src) return;
  const lines = src.split('\n');
  const find = (t) => lines.findIndex((l) => l.indexOf(t) >= 0);
  const iRingL = find('ringWrap" style="left: 1355px'), iRingR = find('ringWrap" style="left: 5030px');
  const iBlue = find('<!-- BLUE bow'), iRed = find('<!-- RED bow'), iArrow = find('<!-- arrow shots'), iParts = find('<!-- particles');
  if ([iRingL, iRingR, iBlue, iRed, iArrow, iParts].some((i) => i < 0)) { console.warn('ZodiacOne: 원본 구조가 달라 만들지 못함'); return; }
  const wrap = (tf, origin, body) => ['<div class="L" style="left: 0px; top: 0px; width: 6960px; height: 1080px; transform-origin: ' + origin + '; transform: ' + tf + '">'].concat(body, ['</div>']);
  const ringL = lines[iRingL], ringR = lines[iRingR];
  const head = lines.slice(0, iBlue).filter((_, i) => i !== iRingL && i !== iRingR);
  const out = head
    .concat(wrap('translateX(420px) scale(.85)', '2219px 1080px', [ringL].concat(lines.slice(iBlue, iRed))))
    .concat(wrap('translateX(-433px) scale(.85)', '4881px 1080px', [ringR].concat(lines.slice(iRed, iArrow))))
    .concat(wrap('translateX(1516px) scale(.561, .85)', '0px 1080px', lines.slice(iArrow, iParts)))
    .concat(lines.slice(iParts));
  S.ZodiacOne = out.join('\n');
})();
