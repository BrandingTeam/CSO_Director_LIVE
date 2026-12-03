/* 한 면 전용 사계절 장면 (왼쪽/오른쪽 면만 쓸 때 02 사계절 대신 재생)
   이미지 한 장(assets/seasons_one.webp)을 한 면(3840×1080 = 실제 7680×2160)에 꽉 채우고
   벚꽃잎 · 햇살 · 단풍잎 · 눈 · 물결 · 등불 효과를 얹는다. */
(window.BW_SCENES = window.BW_SCENES || {}).SeasonsOne = `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><title>Seasons One Face</title></head>
<body>
<x-dc>
<helmet>
<style>
.L{position:absolute;pointer-events:none}
.wrap{position:absolute;left:0;top:0;width:6960px;height:1080px;overflow:hidden;background:#000}
.img{left:1560px;top:-100px;width:3840px;height:1280px;background:url(assets/seasons_one.webp) 50% 50%/cover no-repeat;transform-origin:44% 40%;animation:kb calc(46s / var(--spd)) ease-in-out infinite alternate}
@keyframes kb{from{transform:scale(1)}to{transform:scale(1.045)}}
/* 햇살 */
.ray{left:3240px;top:-80px;width:260px;height:900px;transform-origin:50% 0;background:linear-gradient(180deg,rgba(255,244,200,.55),rgba(255,236,180,.18) 55%,transparent);mix-blend-mode:screen;filter:blur(18px);animation:ray calc(9s / var(--spd)) ease-in-out infinite alternate}
@keyframes ray{0%{opacity:.25;transform:rotate(var(--r)) scaleX(.8)}100%{opacity:.85;transform:rotate(calc(var(--r) + 6deg)) scaleX(1.15)}}
.sun{left:3030px;top:-90px;width:520px;height:420px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,246,210,.55),rgba(255,230,160,.15) 60%,transparent);mix-blend-mode:screen;animation:pulse calc(7s / var(--spd)) ease-in-out infinite alternate}
/* 물결 반짝임 */
.water{left:1790px;top:700px;width:3300px;height:370px;background:repeating-linear-gradient(0deg,rgba(255,240,210,0) 0 9px,rgba(255,236,200,.10) 9px 11px,rgba(255,240,210,0) 11px 22px);mix-blend-mode:screen;-webkit-mask-image:radial-gradient(60% 70% at 45% 40%,#000,transparent 80%);mask-image:radial-gradient(60% 70% at 45% 40%,#000,transparent 80%);animation:wv calc(6s / var(--spd)) linear infinite}
@keyframes wv{to{background-position:0 44px}}
.fog{left:1560px;top:560px;width:3840px;height:440px;background:url(assets/8fb11dd4c009fd530819f16dcf1ae1fb.webp) 0 0/1800px 100% repeat-x;opacity:.22;mix-blend-mode:screen;animation:fg calc(80s / var(--spd)) linear infinite}
@keyframes fg{to{background-position:-1800px 0}}
/* 등불 */
.lamp{width:var(--s);height:var(--s);margin:calc(var(--s) / -2) 0 0 calc(var(--s) / -2);border-radius:50%;background:radial-gradient(closest-side,rgba(255,200,110,.75),rgba(255,160,60,.22) 50%,transparent);mix-blend-mode:screen;animation:pulse calc(3.2s / var(--spd)) ease-in-out infinite alternate}
@keyframes pulse{from{opacity:.55}to{opacity:1}}
/* 입자 */
.pt{border-radius:60% 40% 60% 40%;background:radial-gradient(circle at 35% 35%,#ffe3ee,#f59ac0 70%);animation:fall linear infinite}
.lf{background:linear-gradient(135deg,#ff6a2a,#c8180c);clip-path:polygon(50% 0,62% 30%,95% 22%,74% 50%,100% 70%,62% 66%,50% 100%,38% 66%,0 70%,26% 50%,5% 22%,38% 30%);animation:fall linear infinite}
.sn{border-radius:50%;background:#fff;box-shadow:0 0 8px rgba(255,255,255,.8);animation:fall linear infinite}
.mt{border-radius:50%;background:#fff3c8;box-shadow:0 0 12px #ffd27a;mix-blend-mode:screen;animation:float ease-in-out infinite}
@keyframes fall{0%{transform:translate(0,0) rotate(0);opacity:0}8%{opacity:1}90%{opacity:1}100%{transform:translate(var(--dx),var(--dy)) rotate(var(--rot));opacity:0}}
@keyframes float{0%,100%{transform:translate(0,0);opacity:.2}50%{transform:translate(var(--dx),-60px);opacity:1}}
.vig{left:1560px;top:0;width:3840px;height:1080px;background:radial-gradient(130% 140% at 50% 45%,transparent 55%,rgba(0,0,0,.45))}
</style>
</helmet>
<div class="wrap" style="--spd: {{speed}}">
  <div class="L img"></div>
  <div class="L sun"></div>
  <div class="L ray" style="--r:-18deg;left:3200px"></div>
  <div class="L ray" style="--r:-30deg;left:3290px;width:180px;animation-delay:-3s"></div>
  <div class="L ray" style="--r:-8deg;left:3350px;width:140px;animation-delay:-6s"></div>
  <div class="L fog"></div>
  <div class="L water"></div>
  <sc-for list="{{lamps}}" as="p"><div class="L lamp" style="{{p}}"></div></sc-for>
  <sc-for list="{{motes}}" as="p"><div class="L mt" style="{{p}}"></div></sc-for>
  <sc-for list="{{petals}}" as="p"><div class="L pt" style="{{p}}"></div></sc-for>
  <sc-for list="{{leaves}}" as="p"><div class="L lf" style="{{p}}"></div></sc-for>
  <sc-for list="{{snow}}" as="p"><div class="L sn" style="{{p}}"></div></sc-for>
  <div class="L vig"></div>
</div>
</x-dc>
<script data-dc-script>
class Component extends DCLogic {
  build(d) {
    let seed = 20261;
    const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const X = (u) => Math.round(1560 + u * 3840), Y = (v) => Math.round(-100 + v * 1280);
    const mk = (n, f) => { const a = []; for (let i = 0; i < Math.max(1, Math.round(n * d)); i++) a.push(f()); return a; };
    const fall = (u0, u1, v0, v1, s0, s1, dx0, dx1, dy0, dy1, t0, t1, hw) => {
      const t = t0 + r() * (t1 - t0), s = s0 + r() * (s1 - s0);
      return 'left:' + X(u0 + r() * (u1 - u0)) + 'px;top:' + Y(v0 + r() * (v1 - v0)) + 'px;width:' + s.toFixed(0) + 'px;height:' + (s * hw).toFixed(0) + 'px;--dx:' + Math.round(dx0 + r() * (dx1 - dx0)) + 'px;--dy:' + Math.round(dy0 + r() * (dy1 - dy0)) + 'px;--rot:' + Math.round(180 + r() * 720) + 'deg;animation-duration:' + t.toFixed(1) + 's;animation-delay:-' + (r() * t).toFixed(1) + 's';
    };
    return {
      petals: mk(48, () => fall(-0.02, 0.34, -0.08, 0.35, 10, 22, 160, 520, 520, 980, 9, 16, 0.7)),
      leaves: mk(30, () => fall(0.48, 0.80, -0.05, 0.30, 18, 34, -120, 260, 560, 1000, 10, 17, 1)),
      snow: mk(70, () => fall(0.76, 1.02, -0.08, 0.40, 4, 11, -160, 60, 560, 1000, 8, 15, 1)),
      motes: mk(26, () => { const t = 6 + r() * 6, s = 4 + r() * 6; return 'left:' + X(0.30 + r() * 0.30) + 'px;top:' + Y(0.15 + r() * 0.45) + 'px;width:' + s.toFixed(0) + 'px;height:' + s.toFixed(0) + 'px;--dx:' + Math.round(-60 + r() * 120) + 'px;animation-duration:' + t.toFixed(1) + 's;animation-delay:-' + (r() * t).toFixed(1) + 's'; }),
      lamps: [[0.072, 0.76, 170], [0.945, 0.665, 130], [0.74, 0.635, 90], [0.49, 0.44, 120], [0.37, 0.50, 90], [0.016, 0.41, 90], [0.415, 0.47, 70]].map((l, i) => 'left:' + X(l[0]) + 'px;top:' + Y(l[1]) + 'px;--s:' + l[2] + 'px;animation-delay:-' + (i * 0.7).toFixed(1) + 's')
    };
  }
  renderVals() {
    const density = this.props.density ?? 1;
    if (!this._p || this._d !== density) { this._p = this.build(density); this._d = density; }
    return Object.assign({ speed: this.props.speed ?? 1 }, this._p);
  }
}
</script>
</body></html>`;
