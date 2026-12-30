/* ============================================================
   새 쇼케이스 메인 장면 — 라운지 (assets/lounge_main.webp, 6960×1080 = 실제 13920×2160)
   다운라이트 · 트로피 반짝임 · 진열장 조명 · 스탠드 · TV 반사 · 야경(창밖 불빛·항공등·비행기·구름)
   · 벽난로 불꽃/불씨 · 촛불 · 먼지 입자
   하단 데스크 LED / OAP LED 도 이 장면을 잘라서(뷰) 보여준다.
   ============================================================ */
(window.BW_SCENES = window.BW_SCENES || {}).Lounge = `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><title>Lounge</title></head>
<body>
<x-dc>
<helmet>
<style>
.L{position:absolute;pointer-events:none}
.wrap{position:absolute;left:0;top:0;width:6960px;height:1080px;overflow:hidden;background:#050302}
.bg{left:0;top:0;width:6960px;height:1080px;background:url(assets/lounge_main.webp) 50% 50%/cover no-repeat;transform-origin:50% 45%;animation:kb calc(70s / var(--spd)) ease-in-out infinite alternate}
@keyframes kb{from{transform:scale(1)}to{transform:scale(1.012)}}
/* 다운라이트 */
.dlg{width:220px;height:220px;margin:-110px 0 0 -110px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,240,210,.85),rgba(255,214,150,.25) 40%,transparent);mix-blend-mode:screen;animation:pulse calc(6s / var(--spd)) ease-in-out infinite alternate}
.cone{width:420px;height:760px;margin-left:-210px;background:linear-gradient(180deg,rgba(255,222,170,.16),rgba(255,210,150,.05) 60%,transparent);clip-path:polygon(44% 0,56% 0,100% 100%,0 100%);mix-blend-mode:screen;animation:pulse calc(9s / var(--spd)) ease-in-out infinite alternate}
@keyframes pulse{from{opacity:.6}to{opacity:1}}
/* 진열장 · 스탠드 */
.shelf{border-radius:12px;background:radial-gradient(ellipse 60% 55% at 50% 45%,rgba(255,196,120,.22),transparent 70%);mix-blend-mode:screen;animation:pulse calc(5s / var(--spd)) ease-in-out infinite alternate}
.lamp{width:560px;height:560px;margin:-280px 0 0 -280px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,220,150,.55),rgba(255,190,110,.18) 45%,transparent);mix-blend-mode:screen;animation:pulse calc(4s / var(--spd)) ease-in-out infinite alternate}
/* 트로피 반짝임 */
.spk{width:70px;height:70px;margin:-35px 0 0 -35px;opacity:0;mix-blend-mode:screen;animation:spark calc(var(--t) / var(--spd)) ease-in-out infinite}
.spk::before,.spk::after{content:'';position:absolute;left:50%;top:50%;width:70px;height:3px;margin:-1.5px 0 0 -35px;background:linear-gradient(90deg,transparent,#fff8e0,transparent);border-radius:2px}
.spk::after{transform:rotate(90deg)}
@keyframes spark{0%,86%,100%{opacity:0;transform:scale(.3) rotate(0)}91%{opacity:1;transform:scale(1) rotate(20deg)}95%{opacity:.4;transform:scale(.7) rotate(35deg)}}
/* TV 유리 반사 */
.tv{left:2540px;top:184px;width:876px;height:472px;overflow:hidden}
.tv i{position:absolute;top:-200px;left:0;width:260px;height:900px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.07),transparent);transform:translateX(-400px) rotate(18deg);animation:tvs calc(14s / var(--spd)) ease-in-out infinite}
@keyframes tvs{0%,70%{transform:translateX(-400px) rotate(18deg)}100%{transform:translateX(1200px) rotate(18deg)}}
/* 야경 */
.sky{left:4240px;top:170px;width:2070px;height:440px;overflow:hidden;-webkit-mask-image:linear-gradient(180deg,#000 30%,transparent);mask-image:linear-gradient(180deg,#000 30%,transparent)}
.cloud{position:absolute;left:0;top:0;width:100%;height:100%;background:url(assets/8fb11dd4c009fd530819f16dcf1ae1fb.webp) 0 0/2200px 100% repeat-x;opacity:.10;animation:cl calc(140s / var(--spd)) linear infinite}
@keyframes cl{to{background-position:2200px 0}}
.plane{position:absolute;left:0;top:0;width:5px;height:5px;border-radius:50%;background:#fff;box-shadow:0 0 8px #fff;animation:plane calc(48s / var(--spd)) linear infinite,blink calc(1.3s / var(--spd)) steps(1,end) infinite}
@keyframes plane{0%{transform:translate(-40px,150px)}100%{transform:translate(2110px,90px)}}
@keyframes blink{0%{opacity:1}50%{opacity:.15}}
.tw{width:var(--s);height:var(--s);border-radius:50%;background:var(--c);box-shadow:0 0 calc(var(--s) * 2) var(--c);mix-blend-mode:screen;animation:tw calc(var(--t) / var(--spd)) ease-in-out infinite}
@keyframes tw{0%,100%{opacity:.15}50%{opacity:1}}
.avl{width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;background:#ff2a1c;box-shadow:0 0 18px 6px rgba(255,40,20,.7);animation:av calc(2.4s / var(--spd)) ease-in-out infinite}
@keyframes av{0%,100%{opacity:.15}45%,55%{opacity:1}}
.beacon{width:300px;height:300px;margin:-150px 0 0 -150px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,236,190,.55),rgba(255,210,140,.15) 50%,transparent);mix-blend-mode:screen;animation:pulse calc(3.5s / var(--spd)) ease-in-out infinite alternate}
/* 벽난로 · 촛불 */
.fire{width:520px;height:460px;margin:-230px 0 0 -260px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,170,70,.6),rgba(255,110,30,.2) 50%,transparent);mix-blend-mode:screen;animation:flick calc(2.2s / var(--spd)) linear infinite}
.fpool{width:900px;height:170px;margin:-85px 0 0 -450px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,150,60,.32),transparent);mix-blend-mode:screen;animation:flick calc(2.6s / var(--spd)) linear infinite reverse}
.fwall{width:1300px;height:1000px;margin:-500px 0 0 -650px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,130,50,.14),transparent);mix-blend-mode:screen;animation:flick calc(3.1s / var(--spd)) linear infinite}
@keyframes flick{0%{opacity:.75;transform:scale(1)}12%{opacity:1;transform:scale(1.04)}24%{opacity:.8}38%{opacity:.95;transform:scale(.98)}51%{opacity:.7}63%{opacity:1;transform:scale(1.03)}78%{opacity:.82}90%{opacity:.96}100%{opacity:.75;transform:scale(1)}}
.emb{width:var(--s);height:var(--s);border-radius:50%;background:#ffc060;box-shadow:0 0 8px #ff8a20;animation:emb calc(var(--t) / var(--spd)) ease-out infinite}
@keyframes emb{0%{transform:translate(0,0);opacity:0}10%{opacity:1}100%{transform:translate(var(--dx),-240px);opacity:0}}
.cnd{width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,210,130,.8),rgba(255,160,70,.2) 50%,transparent);mix-blend-mode:screen;animation:flick calc(1.7s / var(--spd)) linear infinite}
/* 먼지 */
.mt{width:var(--s);height:var(--s);border-radius:50%;background:#ffe9c0;box-shadow:0 0 6px #ffd28a;mix-blend-mode:screen;animation:mt calc(var(--t) / var(--spd)) ease-in-out infinite}
@keyframes mt{0%,100%{transform:translate(0,0);opacity:0}20%{opacity:.8}50%{transform:translate(var(--dx),-70px);opacity:.5}80%{opacity:.7}}
.vig{left:0;top:0;width:6960px;height:1080px;background:linear-gradient(180deg,rgba(0,0,0,.18),transparent 12%,transparent 88%,rgba(0,0,0,.25))}
</style>
</helmet>
<div class="wrap" style="--spd: {{speed}}">
  <div class="L bg"></div>
  <div class="L fwall" style="left:6720px;top:760px"></div>
  <sc-for list="{{cones}}" as="p"><div class="L cone" style="{{p}}"></div></sc-for>
  <sc-for list="{{shelves}}" as="p"><div class="L shelf" style="{{p}}"></div></sc-for>
  <div class="L lamp" style="left:3572px;top:556px"></div>
  <div class="L tv"><i></i></div>
  <div class="L sky"><div class="cloud"></div><div class="plane"></div></div>
  <sc-for list="{{twinkles}}" as="p"><div class="L tw" style="{{p}}"></div></sc-for>
  <div class="L avl" style="left:4506px;top:576px"></div>
  <div class="L avl" style="left:4700px;top:574px;animation-delay:-1.1s"></div>
  <div class="L avl" style="left:5302px;top:552px;animation-delay:-.5s"></div>
  <div class="L avl" style="left:5600px;top:212px;animation-delay:-1.7s"></div>
  <div class="L beacon" style="left:5600px;top:430px"></div>
  <div class="L beacon" style="left:5182px;top:650px;width:200px;height:200px;margin:-100px 0 0 -100px;animation-delay:-1.2s"></div>
  <div class="L fpool" style="left:6720px;top:1000px"></div>
  <div class="L fire" style="left:6740px;top:850px"></div>
  <sc-for list="{{embers}}" as="p"><div class="L emb" style="{{p}}"></div></sc-for>
  <div class="L cnd" style="left:6478px;top:322px"></div>
  <div class="L cnd" style="left:6458px;top:336px;animation-delay:-.6s;width:90px;height:90px;margin:-45px 0 0 -45px"></div>
  <div class="L cnd" style="left:6872px;top:272px;animation-delay:-1s"></div>
  <div class="L cnd" style="left:6892px;top:290px;animation-delay:-.3s;width:90px;height:90px;margin:-45px 0 0 -45px"></div>
  <sc-for list="{{lights}}" as="p"><div class="L dlg" style="{{p}}"></div></sc-for>
  <sc-for list="{{sparks}}" as="p"><div class="L spk" style="{{p}}"></div></sc-for>
  <sc-for list="{{motes}}" as="p"><div class="L mt" style="{{p}}"></div></sc-for>
  <div class="L vig"></div>
</div>
</x-dc>
<script data-dc-script>
class Component extends DCLogic {
  build(d) {
    let seed = 7781;
    const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const n = (k) => Math.max(1, Math.round(k * d));
    const L = [[1460, 30], [2080, 30], [2656, 30], [3298, 30], [4270, 80], [4676, 80], [5102, 80], [5522, 80], [5942, 80], [6352, 80]];
    const lights = L.map((p, i) => 'left:' + p[0] + 'px;top:' + p[1] + 'px;animation-delay:-' + (i * 0.9).toFixed(1) + 's');
    const cones = L.map((p, i) => 'left:' + p[0] + 'px;top:' + (p[1] + 10) + 'px;animation-delay:-' + (i * 1.3).toFixed(1) + 's');
    const shelves = [[400, 40, 220, 600], [740, 40, 200, 600], [1630, 180, 240, 520], [1910, 180, 240, 520]].map((b, i) => 'left:' + b[0] + 'px;top:' + b[1] + 'px;width:' + b[2] + 'px;height:' + b[3] + 'px;animation-delay:-' + (i * 1.2) + 's');
    const S = [[500, 80], [512, 200], [820, 190], [806, 520], [1750, 270], [2026, 262], [1762, 452], [2030, 430], [1750, 622], [2000, 616], [2086, 618], [470, 470], [3560, 520], [2318, 664]];
    const sparks = S.map((p) => { const t = 5 + r() * 6; return 'left:' + p[0] + 'px;top:' + p[1] + 'px;--t:' + t.toFixed(1) + 's;animation-delay:-' + (r() * t).toFixed(1) + 's'; });
    const cols = ['#fff3d0', '#ffe2a0', '#ffffff', '#ffd27a'];
    const twinkles = [];
    for (let i = 0; i < n(90); i++) { const s = 2 + r() * 4, t = 2 + r() * 5; twinkles.push('left:' + Math.round(4250 + r() * 2050) + 'px;top:' + Math.round(600 + r() * 330) + 'px;--s:' + s.toFixed(1) + 'px;--c:' + cols[(r() * 4) | 0] + ';--t:' + t.toFixed(1) + 's;animation-delay:-' + (r() * t).toFixed(1) + 's'); }
    const embers = [];
    for (let i = 0; i < n(22); i++) { const s = 2 + r() * 4, t = 2 + r() * 2.5; embers.push('left:' + Math.round(6660 + r() * 150) + 'px;top:' + Math.round(880 + r() * 40) + 'px;--s:' + s.toFixed(1) + 'px;--dx:' + Math.round(-40 + r() * 80) + 'px;--t:' + t.toFixed(1) + 's;animation-delay:-' + (r() * t).toFixed(1) + 's'); }
    const motes = [];
    for (let i = 0; i < n(40); i++) { const s = 2 + r() * 3, t = 8 + r() * 8; const x = r() < 0.6 ? 300 + r() * 2000 : 2400 + r() * 1500; motes.push('left:' + Math.round(x) + 'px;top:' + Math.round(150 + r() * 650) + 'px;--s:' + s.toFixed(1) + 'px;--dx:' + Math.round(-60 + r() * 120) + 'px;--t:' + t.toFixed(1) + 's;animation-delay:-' + (r() * t).toFixed(1) + 's'); }
    return { lights, cones, shelves, sparks, twinkles, embers, motes };
  }
  renderVals() {
    const density = this.props.density ?? 1;
    if (!this._p || this._d !== density) { this._p = this.build(density); this._d = density; }
    return Object.assign({ speed: this.props.speed ?? 1 }, this._p);
  }
}
</script>
</body></html>`;
