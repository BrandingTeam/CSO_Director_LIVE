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
.dlg{width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,240,210,.55),rgba(255,214,150,.12) 45%,transparent);mix-blend-mode:screen;animation:pulse calc(6s / var(--spd)) ease-in-out infinite alternate}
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
.sky{left:4240px;top:175px;width:2080px;height:440px;overflow:hidden;clip-path:path('M65 0 L288 0 L288 765 L8 765 L20 400 Z M320 0 L678 0 L678 765 L320 765 Z M705 0 L1075 0 L1075 765 L705 765 Z M1100 0 L1498 0 L1498 765 L1100 765 Z M1525 0 L1882 0 L1882 765 L1525 765 Z M1912 0 L1930 0 L2000 180 L2060 325 L2070 765 L1912 765 Z');-webkit-mask-image:linear-gradient(180deg,#000 30%,transparent);mask-image:linear-gradient(180deg,#000 30%,transparent)}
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
/* 창문 유리 마스크 (창틀·커튼 제외) — 눈·건물 불빛은 이 안에서만 */
.win{left:4240px;top:175px;width:2080px;height:765px;overflow:hidden;clip-path:path('M65 0 L288 0 L288 765 L8 765 L20 400 Z M320 0 L678 0 L678 765 L320 765 Z M705 0 L1075 0 L1075 765 L705 765 Z M1100 0 L1498 0 L1498 765 L1100 765 Z M1525 0 L1882 0 L1882 765 L1525 765 Z M1912 0 L1930 0 L2000 180 L2060 325 L2070 765 L1912 765 Z')}
.win .tw{position:absolute}
.flake{position:absolute;top:-30px;width:var(--s);height:var(--s);border-radius:50%;background:radial-gradient(circle,#fff 30%,rgba(255,255,255,.4) 60%,transparent 72%);opacity:var(--o);animation:snow calc(var(--t) / var(--spd)) linear infinite}
@keyframes snow{0%{transform:translate(0,0)}25%{transform:translate(calc(var(--dx) * .35),200px)}50%{transform:translate(calc(var(--dx) * -.1),400px)}75%{transform:translate(calc(var(--dx) * .6),600px)}100%{transform:translate(var(--dx),820px)}}
.bw{width:var(--s);height:var(--s);margin:calc(var(--s) / -2) 0 0 calc(var(--s) / -2);border-radius:2px;background:#fff1c8;box-shadow:0 0 calc(var(--s) * 1.6) 1px rgba(255,226,160,.9);mix-blend-mode:screen;opacity:0;animation:bw calc(var(--t) / var(--spd)) ease-in-out infinite}
.bw.a{animation-name:bwA}.bw.b{animation-name:bwB}.bw.c{animation-name:bwC}
@keyframes bwA{0%,60%,100%{opacity:0}70%{opacity:1}80%{opacity:.25}88%{opacity:.9}}
@keyframes bwB{0%,100%{opacity:.1}50%{opacity:.95}}
@keyframes bwC{0%,40%,100%{opacity:0}45%{opacity:1}52%{opacity:0}58%{opacity:.8}64%{opacity:0}}
.bx{width:34px;height:34px;margin:-17px 0 0 -17px;opacity:0;mix-blend-mode:screen;animation:spark calc(var(--t) / var(--spd)) ease-in-out infinite}
.bx::before,.bx::after{content:'';position:absolute;left:50%;top:50%;width:34px;height:2px;margin:-1px 0 0 -17px;background:linear-gradient(90deg,transparent,#fff6dc,transparent)}
.bx::after{transform:rotate(90deg)}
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
  <sc-for list="{{shelves}}" as="p"><div class="L shelf" style="{{p}}"></div></sc-for>
  <div class="L lamp" style="left:3572px;top:556px"></div>
  <div class="L tv"><i></i></div>
  <div class="L sky"><div class="cloud"></div><div class="plane"></div></div>
  <div class="L win">
    <sc-for list="{{twinkles}}" as="p"><div class="tw" style="{{p}}"></div></sc-for>
    <sc-for list="{{bwins}}" as="p"><div class="L bw {{p.k}}" style="{{p.s}}"></div></sc-for>
    <sc-for list="{{bstars}}" as="p"><div class="L bx" style="{{p}}"></div></sc-for>
    <sc-for list="{{flakes}}" as="p"><div class="flake" style="{{p}}"></div></sc-for>
  </div>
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
    // 창 안쪽 좌표(.win 기준 = 무대 x-4240, y-175)
    for (let i = 0; i < n(70); i++) { const s = 2 + r() * 4, t = 2 + r() * 5; twinkles.push('left:' + Math.round(10 + r() * 2050) + 'px;top:' + Math.round(425 + r() * 330) + 'px;--s:' + s.toFixed(1) + 'px;--c:' + cols[(r() * 4) | 0] + ';--t:' + t.toFixed(1) + 's;animation-delay:-' + (r() * t).toFixed(1) + 's'); }
    // 건물 창 불빛 반짝임: 이미지에서 실제로 불 켜진 창 위치를 뽑아둔 목록
    const BW = [[4490,931],[4498,627],[4479,742],[4514,629],[4515,905],[4498,837],[4510,741],[4472,641],[4506,801],[4511,646],[4501,757],[4337,666],[4513,720],[4496,687],[4481,721],[4487,803],[4449,924],[4499,786],[4496,721],[4271,583],[4325,930],[4303,884],[4277,614],[4402,781],[4351,926],[4277,670],[4479,706],[4398,735],[4495,706],[4392,797],[4397,758],[4337,704],[4354,883],[4511,573],[4353,710],[4361,901],[4320,907],[4490,646],[4481,768],[4408,929],[4488,908],[4393,828],[4321,884],[4276,877],[4345,904],[4328,794],[4263,933],[4470,626],[4355,667],[4381,779],[4517,686],[4491,857],[4495,876],[4389,844],[4517,779],[4322,822],[4265,638],[4268,599],[4297,744],[4444,793],[4667,819],[4734,656],[4698,928],[4756,674],[4657,892],[4688,741],[4757,640],[4730,628],[4696,883],[4741,712],[4675,862],[4882,792],[4732,780],[4757,719],[4655,773],[4749,815],[4700,703],[4715,907],[4671,790],[4574,632],[4702,685],[4735,904],[4717,771],[4808,930],[4750,934],[4694,629],[4700,654],[4744,797],[4758,694],[4719,720],[4656,697],[4681,881],[4660,657],[4747,834],[4747,876],[4857,874],[4760,771],[4667,910],[4643,732],[4706,809],[4714,880],[4719,575],[4756,914],[4705,740],[4702,861],[4654,800],[4709,629],[4725,863],[4695,827],[4780,749],[4662,714],[4763,795],[4870,811],[4879,731],[4718,826],[4726,798],[4754,898],[4736,694],[4674,629],[4764,873],[5032,921],[5249,866],[5197,659],[5013,924],[5159,673],[5300,594],[5015,792],[5107,705],[5010,712],[5062,879],[5040,704],[5085,924],[5295,914],[4987,792],[5306,557],[5090,825],[5268,918],[5051,722],[5077,898],[4999,764],[5181,605],[5014,751],[5243,851],[4962,713],[5043,780],[5042,756],[5052,813],[4986,843],[5198,674],[4972,729],[5171,643],[5092,778],[4998,887],[5113,776],[5302,615],[5066,721],[4992,741],[5184,875],[5174,675],[4996,862],[4960,808],[4994,713],[5187,925],[5031,889],[5068,930],[5100,794],[5077,881],[4988,926],[5058,768],[5303,542],[5047,671],[5299,808],[5198,789],[5015,777],[5011,842],[5296,851],[4961,856],[5225,923],[5062,671],[5201,857],[5612,586],[5475,761],[5720,781],[5497,757],[5378,910],[5720,741],[5714,799],[5639,933],[5646,586],[5705,713],[5550,778],[5719,872],[5534,757],[5599,624],[5704,739],[5460,761],[5347,918],[5615,826],[5480,744],[5407,698],[5513,751],[5714,845],[5425,760],[5496,835],[5504,695],[5473,723],[5527,787],[5626,717],[5549,719],[5560,600],[5700,883],[5669,912],[5708,928],[5372,869],[5696,852],[5584,693],[5619,605],[5699,761],[5362,925],[5705,818],[5604,646],[5575,612],[5411,741],[5589,926],[5521,929],[5496,820],[5450,635],[5720,718],[5642,853],[5449,779],[5712,682],[5604,933],[5722,829],[5388,718],[5729,797],[5390,742],[5648,682],[5390,824],[5403,759],[5574,572],[5795,853],[6023,776],[5962,654],[6094,622],[5775,685],[5875,630],[5827,681],[5958,689],[5980,650],[5816,845],[5959,889],[5973,927],[6096,643],[5828,725],[5814,811],[5780,757],[5814,704],[6112,901],[5875,901],[6101,713],[6022,932],[5792,868],[6114,641],[6112,808],[5949,838],[5882,879],[6048,714],[6092,821],[5955,787],[5990,914],[5957,924],[6102,692],[5851,800],[5841,755],[5962,713],[5794,794],[5992,705],[5829,705],[6113,624],[5852,928],[5976,680],[6110,782],[5834,866],[5963,767],[6114,882],[5951,853],[6109,672],[5940,878],[5941,921],[5822,827],[5993,689],[5867,861],[6024,695],[5925,920],[5969,837],[6095,766],[5975,891],[6029,652],[5890,919],[6110,766],[6202,918],[6206,879],[6159,903],[6159,924],[6178,849],[6217,911],[6181,779],[6178,875],[6211,705],[6186,925],[6190,759],[6195,902],[6158,645],[6216,895],[6204,825],[6196,778],[6202,686],[6201,734],[6213,863],[6185,703],[6176,907],[6178,890],[6165,819],[6217,926],[6158,618]];
    const bwins = [], bstars = [];
    BW.forEach((p, i) => {
      if (r() > d) return;
      const k = ['a', 'b', 'c'][(r() * 3) | 0], t = 3 + r() * 7, s = 4 + r() * 6;
      bwins.push({ k, s: 'left:' + (p[0] - 4240) + 'px;top:' + (p[1] - 175) + 'px;--s:' + s.toFixed(1) + 'px;--t:' + t.toFixed(1) + 's;animation-delay:-' + (r() * t).toFixed(1) + 's' });
      if (i % 9 === 0) { const t2 = 5 + r() * 7; bstars.push('left:' + (p[0] - 4240) + 'px;top:' + (p[1] - 175) + 'px;--t:' + t2.toFixed(1) + 's;animation-delay:-' + (r() * t2).toFixed(1) + 's'); }
    });
    // 창밖 눈
    const flakes = [];
    for (let i = 0; i < n(260); i++) { const s = 4 + r() * 8, t = 7 + r() * 9; flakes.push('left:' + Math.round(r() * 2080) + 'px;--s:' + s.toFixed(1) + 'px;--o:' + (0.45 + r() * 0.5).toFixed(2) + ';--dx:' + Math.round(-90 + r() * 180) + 'px;--t:' + t.toFixed(1) + 's;animation-delay:-' + (r() * t).toFixed(1) + 's'); }
    const embers = [];
    for (let i = 0; i < n(22); i++) { const s = 2 + r() * 4, t = 2 + r() * 2.5; embers.push('left:' + Math.round(6660 + r() * 150) + 'px;top:' + Math.round(880 + r() * 40) + 'px;--s:' + s.toFixed(1) + 'px;--dx:' + Math.round(-40 + r() * 80) + 'px;--t:' + t.toFixed(1) + 's;animation-delay:-' + (r() * t).toFixed(1) + 's'); }
    const motes = [];
    for (let i = 0; i < n(40); i++) { const s = 2 + r() * 3, t = 8 + r() * 8; const x = r() < 0.6 ? 300 + r() * 2000 : 2400 + r() * 1500; motes.push('left:' + Math.round(x) + 'px;top:' + Math.round(150 + r() * 650) + 'px;--s:' + s.toFixed(1) + 'px;--dx:' + Math.round(-60 + r() * 120) + 'px;--t:' + t.toFixed(1) + 's;animation-delay:-' + (r() * t).toFixed(1) + 's'); }
    return { lights, shelves, sparks, twinkles, bwins, bstars, flakes, embers, motes };
  }
  renderVals() {
    const density = this.props.density ?? 1;
    if (!this._p || this._d !== density) { this._p = this.build(density); this._d = density; }
    return Object.assign({ speed: this.props.speed ?? 1 }, this._p);
  }
}
</script>
</body></html>`;
