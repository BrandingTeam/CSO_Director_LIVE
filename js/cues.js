/* ============================================================
   방송 큐 (TV · OAP) — CSO 디렉터 라이브 큐시트 기준
   같은 큐가 메인 LED 왼쪽 TV 화면과 OAP LED 에 동시에 나옴.
   관리자 "방송 큐" 패널에서 순서대로 송출 · 숫자/문구는 ✎ 로 고치면 서버에 저장 (cueEdits).
   ※ "데이터 확인 필요" 항목의 XX / OO / △△ 는 자리표시입니다. 확정 수치로 바꿔 주세요.
   ============================================================ */
(function () {
  const COUPON_END = '2027년 2월 17일 23:59까지 · 계정당 1회 사용 가능';
  const IMG = (n) => 'assets/oap/' + n + '.webp';
  const CUES = [
    // ---------- 대기 · 오프닝 ----------
    { id: 'timer', oap: '#1', sec: '대기 · 오프닝', type: 'timer', title: '방송 카운트다운', f: {} },
    { id: 'c1', oap: '#2', sec: '대기 · 오프닝', type: 'coupon', title: '쿠폰 #1', items: [['exp50', '무기 강화 경험치 50', 30], ['exp100', '무기 강화 경험치 100', 20], ['exp200', '무기 강화 경험치 200', 10]], f: { no: 'COUPON #1', code: '1월3일디렉터라이브시작', reward: '', note: COUPON_END } },
    { id: 'badge', oap: '#3', sec: '대기 · 오프닝', type: 'notice', title: '시즌 배지 50개', img: 'badge', f: { kicker: '지금 접속하면 바로!', head: '시즌 배지 50개 지급', big: '50', unit: '시즌 배지', sub: '인게임 접속 시 수령 가능', period: '기간: 2027년 1월 3일 23:59까지' } },
    { id: 'agenda', oap: '#4', sec: '대기 · 오프닝', type: 'agenda', title: '방송 순서 안내', f: { head: '오늘의 방송 순서', i1: '2026년 회고', t1: '20:25', i2: '2027년 로드맵', t2: '20:35', i3: '사전 접수 Q&A', t3: '20:55', i4: '실시간 유저 소통', t4: '21:10' } },
    // ---------- 2026년 회고 ----------
    { id: 'miho', oap: '영상', sec: '2026년 회고', type: 'video', title: '시즌 27 미드나잇 미호 영상', src: 'assets/miho_1.mp4', segs: [{ src: 'assets/miho_1.mp4', from: 0, len: 149.1 }, { src: 'assets/miho_2.mp4', from: 0, len: 149.1 }], poster: 'assets/miho_poster.webp', len: 298.2, f: { label: '시즌 27 · 미드나잇 시티' } },
    { id: 'season', oap: '#5', sec: '2026년 회고', type: 'schedule', title: '시즌 27·28 일정 조정', f: { head: '시즌 일정 조정 안내', s1: '시즌 27 미드나잇 시티', from: '2월 18일', to: '3월 18일', note1: '시즌 콘텐츠 · 시즌 상점 보상 교환 기간도 함께 연장', note2: '시즌 28은 평소보다 짧은 기간으로 운영됩니다' } },
    { id: 'c2', oap: '#7', sec: '2026년 회고', type: 'coupon', title: '쿠폰 #2', items: [['anti', '안티 강화재료 상자', 3]], f: { no: 'COUPON #2', code: '카서여러분환영합니다', reward: '', note: COUPON_END } },
    { id: 'play', oap: '#8', sec: '2026년 회고', type: 'stat3', title: '총 플레이 시간', f: { head: '2026년 카스온라인 총 플레이 시간', v1: '63,147,337', u1: '시간', v2: '2,631,139', u2: '일', v3: '7,209', u3: '년', sub: '' } },
    { id: 'modes', oap: '#9', sec: '2026년 회고', type: 'rank', title: '한국 인기 모드 TOP 3', f: { head: '2026년 한국 인기 모드 TOP 3', n1: '좀비 클래식', n2: '좀비 시나리오', n3: '좀비 히어로', p1: '', p2: '', p3: '' } },
    { id: 'zk', oap: '#10', sec: '2026년 회고', type: 'versus', title: '좀비 킬 · 감염 횟수', f: { head: '2026년 좀비 킬 & 감염 횟수', l1: '좀비 처치', v1: '464,342,008', l2: '인간 감염', v2: '376,346,585', sub: '' } },
    { id: 'classes', oap: '#11', sec: '2026년 회고', type: 'duo', title: '좀비 · 초월 클래스 1위', imgs: ['zombie', 'eric'], favs: ['anemone', 'litshuka'], f: { head: '2026년 가장 많이 선택된 클래스', l1: '좀비 클래스 1위', n1: '노멀 좀비', l2: '초월 클래스 1위', n2: '불사신 에릭', fl1: '디렉터 최애', fn1: '알파카 아네모네', fl2: '해달 최애', fn2: '길잡이 리트슈카' } },
    { id: 'weapons', oap: '#12', sec: '2026년 회고', type: 'grid4', title: '많이 사용된 무기', imgs: ['frostviper', 'musket', 'brionac', 'lycaon'], f: { head: '2026년 가장 많이 사용된 무기', c1: '주무기', w1: '프로스트 바이퍼', c2: '보조무기', w2: '화승총', c3: '근접무기', w3: '브류나크', c4: '투척무기', w4: '리카온', sub: '' } },
    { id: 'maps', oap: '#13', sec: '2026년 회고', type: 'stat1', title: '스튜디오 맵 제작 수', f: { head: '2026년 스튜디오 맵 제작 수', v: '57,143', u: '맵', sub: '창의적인 맵을 만들어주신 제작자 여러분 감사합니다' } },
    { id: 'medals', oap: '#14', sec: '2026년 회고', type: 'medals', title: '5년 / 10년 특별 훈장', imgs: ['medal5', 'medal10'], f: { head: '오랜 시간 함께해주신 카서 여러분께', m1: '5', m2: '10', sub: '1월 7일 점검 이후 플레이 기간에 따라 자동 지급' } },
    // ---------- 2027년 로드맵 ----------
    { id: 'c3', oap: '#15', sec: '2027년 로드맵', type: 'coupon', title: '쿠폰 #3', items: [['gear', '각성 기어', 10], ['modlo', '일반 개조 재료', 5], ['modhi', '고급 개조 재료', 5]], f: { no: 'COUPON #3', code: '올해도카스온라인과', reward: '', note: COUPON_END } },
    { id: 'roadmap', oap: '영상', sec: '2027년 로드맵', type: 'video', title: '2027 로드맵 사전 녹화 영상', src: 'assets/roadmap.mp4', poster: '', f: { label: '2027 로드맵' } },
    // ---------- 사전 접수 Q&A ----------
    { id: 'c4', oap: '#16', sec: '사전 접수 Q&A', type: 'coupon', title: '쿠폰 #4', items: [['decoder', '이벤트 해독기', 10]], f: { no: 'COUPON #4', code: '행복한한해되세요', reward: '', note: COUPON_END } },
    { id: 'qlist', oap: '#17', sec: '사전 접수 Q&A', type: 'qalist', title: 'Q&A 질문 목록 (전체)', f: { head: '여러분이 보내주신 질문' } },
    { id: 'q1', oap: '#17', sec: '사전 접수 Q&A', type: 'qa', title: 'Q&A 질문 1', f: { no: 'Q1', q: '대기방에서 방장 자동 강퇴 조건을 완화해주실 수 있나요?', who: '미드나잇 행아웃 사전 접수 질문' } },
    { id: 'q2', oap: '#17', sec: '사전 접수 Q&A', type: 'qa', title: 'Q&A 질문 2', f: { no: 'Q2', q: '펫과 날개 코스튬이 겹쳐 보이는 현상을 개선해 주셨으면 합니다.', who: '미드나잇 행아웃 사전 접수 질문' } },
    { id: 'q3', oap: '#17', sec: '사전 접수 Q&A', type: 'qa', title: 'Q&A 질문 3', f: { no: 'Q3', q: '3D 스프레이를 끌 수 있는 옵션을 추가해 주세요.', who: '미드나잇 행아웃 사전 접수 질문' } },
    { id: 'q4', oap: '#17', sec: '사전 접수 Q&A', type: 'qa', title: 'Q&A 질문 4', f: { no: 'Q4', q: '친구 목록과 밴 리스트 한도를 늘릴 계획이 있나요?', who: '미드나잇 행아웃 사전 접수 질문' } },
    { id: 'q5', oap: '#17', sec: '사전 접수 Q&A', type: 'qa', title: 'Q&A 질문 5', f: { no: 'Q5', q: '좀비 시나리오 디코이 맵 요소를 스튜디오에 추가 가능한가요?', who: '미드나잇 행아웃 사전 접수 질문' } },
    { id: 'q6', oap: '#17', sec: '사전 접수 Q&A', type: 'qa', title: 'Q&A 질문 6', f: { no: 'Q6', q: '윈터 무기 배포와 경매장 추가는 언제쯤인가요?', who: '미드나잇 행아웃 사전 접수 질문' } },
    { id: 'q7', oap: '#17', sec: '사전 접수 Q&A', type: 'qa', title: 'Q&A 질문 7', f: { no: 'Q7', q: 'AN94와 좀비 클래식 인간·좀비 밸런스 조정 계획이 궁금합니다.', who: '미드나잇 행아웃 사전 접수 질문' } },
    // ---------- 실시간 소통 ----------
    { id: 'live', oap: '-', sec: '실시간 유저 소통', type: 'title', title: '실시간 유저 소통', f: { kicker: 'LIVE TALK', head: '실시간 유저 소통', sub: '채팅으로 디렉터님께 전하고 싶은 이야기를 남겨주세요' } },
    // ---------- 클로징 ----------
    { id: 'c56', oap: '#18', sec: '클로징', type: 'coupon2', title: '쿠폰 #5 · #6', f: { no1: 'COUPON #5', code1: '1월3일해달의특별선물', r1: 'XM1014 자동 샷건 WINTER', no2: 'COUPON #6', code2: '1월3일디렉터의특별선물', r2: '나타 나이프 WINTER', note: COUPON_END } },
    { id: 'summary', oap: '#19', sec: '클로징', type: 'summary', title: '전체 쿠폰 요약', f: { head: '오늘 공개된 쿠폰 6종', note: COUPON_END } },
    { id: 'ending', oap: '#20', sec: '클로징', type: 'title', title: '엔딩 화면', f: { kicker: 'THANK YOU', head: '시청해주셔서 감사합니다', sub: '2027년도 카스온라인과 함께 행복한 한 해 되세요' } }
  ];
  // 카운트다운 타이머: 15분 영상 + 30분 영상 앞부분(30:00→15:00)을 이어 붙여 10 / 15 / 30분을 만든다
  const TIMERS = {
    10: [{ src: 'assets/oap_timer.mp4', from: 300, len: 601 }],
    15: [{ src: 'assets/oap_timer.mp4', from: 0, len: 901 }],
    30: [{ src: 'assets/timer30a.mp4', from: 0, len: 900 }, { src: 'assets/oap_timer.mp4', from: 0, len: 901 }]
  };
  const POSTER_TIMER = 'assets/oap_timer_poster.webp';

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fieldsOf = (cue, edits) => Object.assign({}, cue.f || {}, (edits || {})[cue.id] || {});
  const find = (id) => CUES.find((c) => c.id === id);
  // 현장 PC에 넣은 영상(BWMedia, LED 화면에서 M키)이 있으면 그걸 먼저 재생
  const LOC = (id) => (window.BWMedia && BWMedia.url(id)) || null;
  const segsOf = (cue, cs) => {
    if (cue.type === 'timer') {
      const m = (cs && cs.mins) || 15;
      if (m === 30 && LOC('timer30')) return [{ src: LOC('timer30'), from: 0, len: 0 }];
      if (m !== 30 && LOC('timer15')) return [{ src: LOC('timer15'), from: m === 10 ? 300 : 0, len: 0 }];
      return TIMERS[m] || TIMERS[15];
    }
    if (LOC(cue.id)) return [{ src: LOC(cue.id), from: 0, len: 0 }];
    return cue.segs || [{ src: cue.src, from: 0, len: 0 }];
  };
  const totalLen = (segs) => segs.reduce((a, s) => a + (s.len || 0), 0);

  /* ---------- 스타일 (1920×1080 카드) ---------- */
  const CSS = `
.cq{position:absolute;left:0;top:0;width:1920px;height:1080px;overflow:hidden;color:#f4e6c8;font-family:'Noto Sans KR','Malgun Gothic',sans-serif;
 background:radial-gradient(90% 80% at 50% 38%,#3a1a10 0%,#1a0b07 55%,#0b0504 100%)}
.cq::before{content:'';position:absolute;inset:34px;border:2px solid rgba(217,179,108,.55);border-radius:10px;pointer-events:none}
.cq::after{content:'';position:absolute;inset:46px;border:1px solid rgba(217,179,108,.22);border-radius:6px;pointer-events:none}
.cq .glow{position:absolute;left:50%;top:-260px;width:1500px;height:900px;margin-left:-750px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,196,120,.20),transparent);animation:cqBreath 6s ease-in-out infinite alternate}
@keyframes cqBreath{from{opacity:.6}to{opacity:1}}
.cq .top{position:absolute;left:90px;right:90px;top:78px;display:flex;justify-content:space-between;align-items:center;font-size:24px;letter-spacing:.32em;color:#d9b36c;font-family:'Bebas Neue','Noto Sans KR',sans-serif}
.cq .top i{font-style:normal;letter-spacing:.12em;color:rgba(217,179,108,.7)}
.cq .body{position:absolute;left:110px;right:110px;top:150px;bottom:110px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:34px}
.cq .kick{font-family:'Bebas Neue','Noto Sans KR',sans-serif;font-size:44px;letter-spacing:.28em;color:#d9b36c}
.cq h2{margin:0;font-size:84px;font-weight:900;line-height:1.15;letter-spacing:-.01em;color:#fbf0d8;text-shadow:0 4px 30px rgba(0,0,0,.6)}
.cq .sub{font-size:38px;color:#e8d3a8;line-height:1.4}
.cq .note{font-size:32px;color:#c9a46a}
.cq .rule{width:420px;height:2px;background:linear-gradient(90deg,transparent,#d9b36c,transparent)}
.cq .num{font-family:'Bebas Neue','Noto Sans KR',sans-serif;line-height:.9;color:#ffe2a6;text-shadow:0 0 40px rgba(255,190,90,.45)}
.cq .in{animation:cqIn .9s cubic-bezier(.2,.7,.2,1) both}
.cq .in.d1{animation-delay:.15s}.cq .in.d2{animation-delay:.3s}.cq .in.d3{animation-delay:.45s}.cq .in.d4{animation-delay:.6s}.cq .in.d5{animation-delay:.75s}
@keyframes cqIn{from{opacity:0;transform:translateY(40px)}to{opacity:1;transform:none}}
/* 쿠폰 티켓 */
.cq .ticket{position:relative;display:flex;align-items:stretch;width:1420px;min-height:330px;border-radius:26px;background:linear-gradient(135deg,#f6e7c4,#e2c48a);color:#3b1a0c;box-shadow:0 30px 80px rgba(0,0,0,.55);overflow:hidden}
.cq .ticket .l{width:330px;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#7a1020;color:#ffe2a6;gap:10px}
.cq .ticket .l b{font-family:'Bebas Neue',sans-serif;font-size:96px;line-height:.9;letter-spacing:.04em}
.cq .ticket .l small{font-family:'Bebas Neue',sans-serif;font-size:34px;letter-spacing:.3em}
.cq .ticket .r{flex:1;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;padding:30px 60px;gap:14px;text-align:left;border-left:6px dashed rgba(122,16,32,.55)}
.cq .ticket .r .lab{font-size:28px;letter-spacing:.2em;color:#7a1020;font-weight:700}
.cq .ticket .r .code{font-size:86px;font-weight:900;letter-spacing:.02em;line-height:1.05;word-break:keep-all}
.cq .ticket .r .rew{font-size:34px;color:#5a2a14}
.cq .ticket::before,.cq .ticket::after{content:'';position:absolute;left:312px;width:36px;height:36px;border-radius:50%;background:#1a0b07}
.cq .ticket::before{top:-18px}.cq .ticket::after{bottom:-18px}
.cq .shine{position:absolute;inset:0;background:linear-gradient(100deg,transparent 40%,rgba(255,255,255,.55) 50%,transparent 60%);transform:translateX(-100%);animation:cqShine 4.5s ease-in-out 1s infinite}
@keyframes cqShine{0%{transform:translateX(-100%)}40%,100%{transform:translateX(100%)}}
.cq .tickets{display:flex;flex-direction:column;gap:34px}
.cq .tickets .ticket{min-height:250px}.cq .tickets .ticket .r .code{font-size:70px}
/* 통계 */
.cq .stats{display:flex;gap:40px;justify-content:center;width:100%}
.cq .stat{flex:1;max-width:520px;padding:46px 30px;border-radius:22px;background:rgba(255,226,166,.06);border:1px solid rgba(217,179,108,.35);display:flex;flex-direction:column;align-items:center;gap:6px}
.cq .stat .num{font-size:200px}.cq .stat .u{font-size:46px;font-weight:700;color:#e8d3a8}
.cq .stat .lab{font-size:36px;color:#d9b36c;font-weight:700;margin-bottom:6px}
.cq .big1 .num{font-size:330px}
/* 순위 */
.cq .rank{display:flex;flex-direction:column;gap:26px;width:1300px}
.cq .rank .row{display:flex;align-items:center;gap:36px;padding:26px 40px;border-radius:18px;background:rgba(255,226,166,.06);border:1px solid rgba(217,179,108,.3)}
.cq .rank .row.first{background:linear-gradient(90deg,rgba(217,179,108,.35),rgba(217,179,108,.08));border-color:#d9b36c}
.cq .rank .pos{font-family:'Bebas Neue',sans-serif;font-size:110px;line-height:.9;color:#ffe2a6;width:120px}
.cq .rank .nm{flex:1;text-align:left;font-size:64px;font-weight:900}
.cq .rank .pc{font-family:'Bebas Neue',sans-serif;font-size:64px;color:#d9b36c}
/* VS */
.cq .vs{display:flex;align-items:center;gap:50px}
.cq .vs .vsx{font-family:'Bebas Neue',sans-serif;font-size:120px;color:#a8303f}
/* 카드 2/4 */
.cq .cards{display:flex;gap:40px;justify-content:center}
.cq .card{width:620px;padding:40px;border-radius:22px;background:rgba(255,226,166,.06);border:1px solid rgba(217,179,108,.35);display:flex;flex-direction:column;align-items:center;gap:18px}
.cq .card .slot{width:300px;height:300px;border-radius:50%;border:2px dashed rgba(217,179,108,.5);display:flex;align-items:center;justify-content:center;font-size:26px;color:rgba(217,179,108,.8);background:radial-gradient(closest-side,rgba(217,179,108,.12),transparent)}
.cq .card .lab{font-size:34px;color:#d9b36c;font-weight:700}
.cq .card .nm{font-size:66px;font-weight:900}
.cq .g4 .card{width:370px;padding:34px 24px}.cq .g4 .card .nm{font-size:48px;white-space:nowrap}
.cq .g4 .ic{font-family:'Bebas Neue',sans-serif;font-size:90px;color:#ffe2a6;line-height:1}
/* 훈장 */
.cq .medal{position:relative;width:360px;height:360px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff2c8,#e0b964 40%,#9b6b25 75%,#5e3c10);box-shadow:0 0 60px rgba(255,200,100,.45),inset 0 0 0 14px rgba(255,236,190,.35);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#4a2a08}
.cq .medal b{font-family:'Bebas Neue',sans-serif;font-size:190px;line-height:.85}
.cq .medal small{font-family:'Bebas Neue',sans-serif;font-size:42px;letter-spacing:.3em}
.cq .medal::after{content:'';position:absolute;left:50%;top:-70px;width:110px;height:90px;margin-left:-55px;background:linear-gradient(90deg,#7a1020 0 40%,#d9b36c 40% 60%,#7a1020 60%);clip-path:polygon(0 0,100% 0,100% 100%,50% 80%,0 100%);z-index:-1}
.cq .medal.ten{background:radial-gradient(circle at 35% 30%,#ffffff,#d8dde6 40%,#8c97a8 75%,#4f5868)}
/* 일정 */
.cq .sched{display:flex;align-items:center;gap:40px;font-size:64px;font-weight:900}
.cq .sched .old{color:#a88c64;text-decoration:line-through;text-decoration-thickness:6px}
.cq .sched .arr{font-family:'Bebas Neue',sans-serif;color:#d9b36c;font-size:110px}
.cq .sched .new{color:#ffe2a6;font-size:96px;text-shadow:0 0 40px rgba(255,190,90,.5)}
/* 목차 */
.cq .agenda{display:grid;grid-template-columns:1fr 1fr;gap:30px 40px;width:1500px}
.cq .agenda .it{display:flex;align-items:center;gap:30px;padding:30px 40px;border-radius:18px;background:rgba(255,226,166,.06);border:1px solid rgba(217,179,108,.3);text-align:left}
.cq .agenda .no{font-family:'Bebas Neue',sans-serif;font-size:100px;color:#ffe2a6;line-height:.9}
.cq .agenda .t{font-size:54px;font-weight:900}.cq .agenda .tm{font-size:32px;color:#d9b36c}
/* Q&A */
.cq .qa{display:flex;gap:46px;align-items:flex-start;width:1500px;text-align:left}
.cq .qa .qn{font-family:'Bebas Neue',sans-serif;font-size:220px;line-height:.8;color:#d9b36c}
.cq .qa .qt{font-size:76px;font-weight:900;line-height:1.3;word-break:keep-all}
.cq .qa .qw{font-size:34px;color:#c9a46a;margin-top:24px}
/* 요약 */
.cq .sum{display:grid;grid-template-columns:1fr 1fr;gap:24px 36px;width:1560px}
.cq .sum .s{display:flex;align-items:center;gap:26px;padding:22px 32px;border-radius:16px;background:linear-gradient(135deg,rgba(246,231,196,.95),rgba(226,196,138,.9));color:#3b1a0c;text-align:left}
.cq .sum .s b{font-family:'Bebas Neue',sans-serif;font-size:60px;color:#7a1020;width:70px}
.cq .sum .s span{font-size:46px;font-weight:900;word-break:keep-all}
/* 영상 · 타이머 */
.cq.vid{background:#000}.cq.vid::before,.cq.vid::after{display:none}
.cq video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#000}
.cq .vmiss{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;font-size:44px;color:#d9b36c}
.cq .vmiss small{font-size:30px;color:#a88c64}
/* Q&A */
.cq .qbg{position:absolute;right:60px;top:40px;font-family:'Bebas Neue',sans-serif;font-size:1100px;line-height:.8;color:rgba(217,179,108,.05);pointer-events:none}
.cq .qa{align-items:center;gap:56px;width:1600px}
.cq .qa .qn{font-size:240px;min-width:300px;text-align:right}
.cq .qbox{flex:1;padding:50px 60px;border-left:4px solid #d9b36c;background:linear-gradient(90deg,rgba(255,226,166,.08),transparent)}
.cq .qa .qt{font-size:80px;line-height:1.32}
.cq .pips{display:flex;gap:16px}
.cq .pips i{width:54px;height:8px;border-radius:4px;background:rgba(217,179,108,.22)}
.cq .pips i.done{background:rgba(217,179,108,.6)}.cq .pips i.on{background:#ffe2a6;box-shadow:0 0 16px rgba(255,200,100,.7)}
.cq .qlist{display:flex;flex-direction:column;gap:10px;width:1560px;margin-top:10px}
.cq .ql{display:flex;align-items:center;gap:30px;padding:11px 30px;border-radius:14px;background:rgba(255,226,166,.06);border:1px solid rgba(217,179,108,.28);text-align:left}
.cq .ql b{font-family:'Bebas Neue',sans-serif;font-size:56px;color:#d9b36c;width:70px;line-height:1}
.cq .ql span{font-size:38px;font-weight:700}
/* 보상 아이템 */
.cq .items{display:flex;gap:26px;justify-content:center}
.cq .item{display:flex;flex-direction:column;align-items:center;gap:8px;min-width:300px;padding:22px 26px 18px;border-radius:16px;background:rgba(255,226,166,.07);border:1px solid rgba(217,179,108,.4)}
.cq .item img{height:130px;width:auto;max-width:220px;object-fit:contain;filter:drop-shadow(0 6px 14px rgba(0,0,0,.5))}
.cq .item b{font-size:30px;font-weight:700;color:#f4e6c8;white-space:nowrap}
.cq .item span{font-family:'Bebas Neue',sans-serif;font-size:64px;color:#ffe2a6;line-height:1}
.cq .badgeRow{display:flex;align-items:center;gap:60px}
.cq .badgeRow img{height:300px;filter:drop-shadow(0 0 40px rgba(255,200,90,.5))}
.cq .spin{animation:cqSpin 5s ease-in-out infinite}
@keyframes cqSpin{0%,100%{transform:rotateY(0)}50%{transform:rotateY(180deg)}}
.cq .stat.wide{max-width:none;width:1400px;flex-direction:row;justify-content:center;align-items:baseline;gap:24px;padding:30px 40px}
.cq .stat.wide .u{font-size:70px}
.cq .stat .lab{margin:0}
.cq .vsb{width:720px;max-width:none;flex:none}
.cq .body.duo{gap:22px}
.cq .card.ch{width:600px;padding:26px 30px}
.cq .card.ch img{height:420px;width:auto;max-width:100%;object-fit:contain;filter:drop-shadow(0 16px 30px rgba(0,0,0,.6))}
.cq .favs{display:flex;gap:40px}
.cq .fav{display:flex;align-items:center;gap:16px;padding:10px 26px 10px 12px;border-radius:14px;background:rgba(255,226,166,.06);border:1px solid rgba(217,179,108,.3);text-align:left}
.cq .fav img{height:110px;width:auto}
.cq .fav small{display:block;font-size:24px;color:#d9b36c}.cq .fav b{font-size:36px}
.cq .wimg{height:230px;width:100%;display:flex;align-items:center;justify-content:center}
.cq .wimg img{max-height:230px;max-width:330px;object-fit:contain;filter:drop-shadow(0 10px 20px rgba(0,0,0,.6))}
.cq .mimg{display:flex;flex-direction:column;align-items:center;gap:20px}
.cq .mimg img{width:380px;height:380px;image-rendering:auto;filter:drop-shadow(0 0 50px rgba(255,200,100,.35))}
.cq .mimg b{font-family:'Bebas Neue','Noto Sans KR',sans-serif;font-size:110px;color:#ffe2a6;line-height:1}
.cq .mimg b small{font-family:'Noto Sans KR',sans-serif;font-size:40px;margin-left:10px;color:#e8d3a8}
/* 하단 LED 쿠폰 (1920×540, 아래쪽은 가려지므로 위쪽에) */
.cqb{position:absolute;left:0;top:0;width:1920px;height:540px;overflow:hidden;color:#f4e6c8;font-family:'Noto Sans KR','Malgun Gothic',sans-serif;background:linear-gradient(180deg,rgba(26,11,7,.96) 0%,rgba(26,11,7,.92) 64%,rgba(26,11,7,.55) 100%)}
.cqb .row{position:absolute;left:40px;right:40px;top:26px;height:250px;display:flex;align-items:center;gap:30px;border-radius:22px;background:linear-gradient(135deg,#f6e7c4,#e2c48a);color:#3b1a0c;box-shadow:0 20px 50px rgba(0,0,0,.5);overflow:hidden}
.cqb .row .l{width:230px;align-self:stretch;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#7a1020;color:#ffe2a6}
.cqb .row .l small{font-family:'Bebas Neue',sans-serif;font-size:30px;letter-spacing:.3em}
.cqb .row .l b{font-family:'Bebas Neue',sans-serif;font-size:100px;line-height:.9}
.cqb .row .c{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}
.cqb .row .c .lab{font-size:24px;letter-spacing:.2em;color:#7a1020;font-weight:700}
.cqb .row .c .code{font-weight:900;line-height:1.05;white-space:nowrap}
.cqb .row .c .rew{font-size:30px;color:#5a2a14;font-weight:700}
.cqb .row .its{display:flex;gap:14px;padding-right:30px}
.cqb .row .it{display:flex;flex-direction:column;align-items:center;gap:2px}
.cqb .row .it img{height:110px;width:auto;max-width:200px;object-fit:contain}
.cqb .row .it span{font-family:'Bebas Neue',sans-serif;font-size:40px;color:#7a1020;line-height:1}
.cqb .note{position:absolute;left:0;right:0;top:292px;text-align:center;font-size:30px;color:#e2c48a}
.cqb .row.two{height:140px;top:20px}.cqb .row.two+.row.two{top:176px}
.cqb .row.two .l b{font-size:70px}.cqb .row.two .l small{font-size:22px}
.cqb.two .note{top:330px}
.cqb .shine{position:absolute;inset:0;background:linear-gradient(100deg,transparent 40%,rgba(255,255,255,.5) 50%,transparent 60%);transform:translateX(-100%);animation:cqShine 4.5s ease-in-out 1s infinite;pointer-events:none}
.cqb .in{animation:cqIn .9s cubic-bezier(.2,.7,.2,1) both}
@media (prefers-reduced-motion: reduce){.cq *{animation:none!important}}
`;
  let cssDone = false;
  function ensureCss() { if (cssDone) return; cssDone = true; const s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }

  const isNum = (v) => /^[\d,.]+$/.test(String(v).trim());
  // 숫자 길이에 맞춰 글자 크기 자동 (Bebas 숫자 폭 ≈ 0.42em)
  const fitFs = (v, w, max) => Math.round(Math.min(max, w / (Math.max(1, String(v).length) * 0.42)));
  const numFit = (v, w, max) => '<span class="num"' + (isNum(v) ? ' data-count="' + esc(String(v).replace(/,/g, '')) + '"' : '') + ' style="font-size:' + fitFs(v, w, max) + 'px">' + esc(v) + '</span>';
  const codeFs = (v, w, max) => Math.round(Math.min(max, w / Math.max(1, String(v).length)));
  const items = (cue, size) => (cue.items || []).map((it, i) => '<div class="item in d' + Math.min(5, i + 2) + '"><img src="' + IMG(it[0]) + '" alt=""><b>' + esc(it[1]) + '</b><span>× ' + it[2] + '</span></div>').join('');
  const numSpan = (v, cls) => '<span class="num' + (cls ? ' ' + cls : '') + '"' + (isNum(v) ? ' data-count="' + esc(String(v).replace(/,/g, '')) + '"' : '') + '>' + esc(v) + '</span>';
  const top = (cue) => '<div class="top"><span>COUNTER-STRIKE ONLINE · DIRECTOR LIVE</span><i>' + esc(cue.sec) + '</i></div>';
  const ALL_COUPONS = () => CUES.filter((c) => c.type === 'coupon' || c.type === 'coupon2');

  function html(cue, f, edits) {
    const T = top(cue);
    switch (cue.type) {
      case 'coupon': return T + '<div class="body"><div class="kick in">COUPON OPEN</div><div class="ticket in d1"><div class="l"><small>COUPON</small><b>' + esc((f.no || '').replace(/^\D*/, '#')) + '</b></div><div class="r"><div class="lab">쿠폰 번호</div><div class="code" style="font-size:' + codeFs(f.code, 1000, 92) + 'px">' + esc(f.code) + '</div>' + (f.reward ? '<div class="rew">' + esc(f.reward) + '</div>' : '') + '</div><div class="shine"></div></div>' + (cue.items ? '<div class="items">' + items(cue) + '</div>' : '') + '<div class="note in d5">' + esc(f.note) + '</div></div>';
      case 'coupon2': return T + '<div class="body"><div class="kick in">SPECIAL GIFT</div><div class="tickets">' + [1, 2].map((i) => '<div class="ticket in d' + i + '"><div class="l"><small>COUPON</small><b>' + esc((f['no' + i] || '').replace(/^\D*/, '#')) + '</b></div><div class="r"><div class="lab">쿠폰 번호</div><div class="code" style="font-size:' + codeFs(f['code' + i], 980, 74) + 'px">' + esc(f['code' + i]) + '</div><div class="rew">보상 · ' + esc(f['r' + i] || '') + '</div></div><div class="shine"></div></div>').join('') + '</div><div class="note in d3">' + esc(f.note) + '</div></div>';
      case 'notice': return T + '<div class="body"><div class="kick in">' + esc(f.kicker) + '</div><h2 class="in d1">' + esc(f.head) + '</h2><div class="badgeRow in d2">' + (cue.img ? '<img class="spin" src="' + IMG(cue.img) + '" alt="">' : '') + '<div class="stat big1">' + numSpan(f.big) + '<span class="u">' + esc(f.unit) + '</span></div></div><div class="sub in d3">' + esc(f.sub) + '</div><div class="note in d4">' + esc(f.period) + '</div></div>';
      case 'agenda': return T + '<div class="body"><div class="kick in">TODAY\'S PROGRAM</div><h2 class="in d1">' + esc(f.head) + '</h2><div class="agenda">' + [1, 2, 3, 4].map((i) => '<div class="it in d' + (i + 1) + '"><span class="no">0' + i + '</span><div><div class="t">' + esc(f['i' + i]) + '</div><div class="tm">' + esc(f['t' + i]) + '</div></div></div>').join('') + '</div></div>';
      case 'schedule': return T + '<div class="body"><div class="kick in">NOTICE</div><h2 class="in d1">' + esc(f.head) + '</h2><div class="sub in d2">' + esc(f.s1) + ' 종료일 변경</div><div class="sched in d3"><span class="old">' + esc(f.from) + '</span><span class="arr">→</span><span class="new">' + esc(f.to) + '</span></div><div class="rule in d4"></div><div class="sub in d4">' + esc(f.note1) + '</div><div class="note in d5">' + esc(f.note2) + '</div></div>';
      case 'stat3': return T + '<div class="body"><div class="kick in">2026 RECAP</div><h2 class="in d1">' + esc(f.head) + '</h2><div class="stat wide in d2">' + numFit(f.v1, 1300, 260) + '<span class="u">' + esc(f.u1) + '</span></div><div class="stats">' + [2, 3].map((i) => '<div class="stat in d' + (i + 1) + '"><span class="lab">= 약</span>' + numFit(f['v' + i], 560, 150) + '<span class="u">' + esc(f['u' + i]) + '</span></div>').join('') + '</div>' + (f.sub ? '<div class="note in d5">' + esc(f.sub) + '</div>' : '') + '</div>';
      case 'stat1': return T + '<div class="body"><div class="kick in">2026 RECAP</div><h2 class="in d1">' + esc(f.head) + '</h2><div class="stats in d2"><div class="stat big1">' + numFit(f.v, 1100, 330) + '<span class="u">' + esc(f.u) + '</span></div></div><div class="sub in d3">' + esc(f.sub) + '</div></div>';
      case 'rank': return T + '<div class="body"><div class="kick in">2026 RECAP · TOP 3</div><h2 class="in d1">' + esc(f.head) + '</h2><div class="rank">' + [1, 2, 3].map((i) => '<div class="row in d' + (i + 1) + (i === 1 ? ' first' : '') + '"><span class="pos">' + i + '</span><span class="nm">' + esc(f['n' + i]) + '</span><span class="pc">' + esc(f['p' + i] || '') + '</span></div>').join('') + '</div></div>';
      case 'versus': return T + '<div class="body"><div class="kick in">2026 RECAP</div><h2 class="in d1">' + esc(f.head) + '</h2><div class="vs"><div class="stat vsb in d2"><span class="lab">' + esc(f.l1) + '</span>' + numFit(f.v1, 640, 170) + '</div><span class="vsx in d3">VS</span><div class="stat vsb in d4"><span class="lab">' + esc(f.l2) + '</span>' + numFit(f.v2, 640, 170) + '</div></div>' + (f.sub ? '<div class="note in d5">' + esc(f.sub) + '</div>' : '') + '</div>';
      case 'duo': return T + '<div class="body duo"><div class="kick in">2026 RECAP</div><h2 class="in d1">' + esc(f.head) + '</h2><div class="cards">' + [1, 2].map((i) => '<div class="card ch in d' + (i + 1) + '">' + (cue.imgs ? '<img src="' + IMG(cue.imgs[i - 1]) + '" alt="">' : '<div class="slot">클래스 이미지</div>') + '<div class="lab">' + esc(f['l' + i]) + '</div><div class="nm">' + esc(f['n' + i]) + '</div></div>').join('') + '</div>' + (cue.favs ? '<div class="favs in d4">' + [1, 2].map((i) => '<div class="fav"><img src="' + IMG(cue.favs[i - 1]) + '" alt=""><div><small>' + esc(f['fl' + i]) + '</small><b>' + esc(f['fn' + i]) + '</b></div></div>').join('') + '</div>' : '') + '</div>';
      case 'grid4': return T + '<div class="body"><div class="kick in">2026 RECAP</div><h2 class="in d1">' + esc(f.head) + '</h2><div class="cards g4">' + [1, 2, 3, 4].map((i) => '<div class="card in d' + (i + 1) + '">' + (cue.imgs ? '<div class="wimg"><img src="' + IMG(cue.imgs[i - 1]) + '" alt=""></div>' : '<div class="ic">0' + i + '</div>') + '<div class="lab">' + esc(f['c' + i]) + '</div><div class="nm">' + esc(f['w' + i]) + '</div></div>').join('') + '</div>' + (f.sub ? '<div class="note in d5">' + esc(f.sub) + '</div>' : '') + '</div>';
      case 'medals': return T + '<div class="body"><div class="kick in">SPECIAL MEDAL</div><h2 class="in d1">' + esc(f.head) + '</h2><div class="cards" style="gap:200px">' + [1, 2].map((i) => '<div class="mimg in d' + (i + 1) + '">' + (cue.imgs ? '<img src="' + IMG(cue.imgs[i - 1]) + '" alt="">' : '') + '<b>' + esc(f['m' + i]) + '<small>주년 훈장</small></b></div>').join('') + '</div><div class="sub in d4">' + esc(f.sub) + '</div></div>';
      case 'qa': {
        const qs = CUES.filter((c) => c.type === 'qa'), k = qs.indexOf(cue);
        return T + '<div class="qbg">Q</div><div class="body"><div class="kick in">DIRECTOR Q&amp;A · QUESTION ' + (k + 1) + ' / ' + qs.length + '</div><div class="qa in d1"><div class="qn">' + esc(f.no) + '</div><div class="qbox"><div class="qt">' + esc(f.q) + '</div><div class="qw">' + esc(f.who) + '</div></div></div><div class="pips in d3">' + qs.map((c, i) => '<i class="' + (i < k ? 'done' : i === k ? 'on' : '') + '"></i>').join('') + '</div></div>';
      }
      case 'qalist': {
        const qs = CUES.filter((c) => c.type === 'qa');
        return T + '<div class="body" style="top:110px;bottom:70px;gap:18px"><div class="kick in">DIRECTOR Q&amp;A</div><h2 class="in d1" style="font-size:64px">' + esc(f.head) + '</h2><div class="qlist">' + qs.map((c, i) => { const ff = fieldsOf(c, edits); return '<div class="ql in d' + Math.min(5, i + 1) + '"><b>' + esc(ff.no) + '</b><span>' + esc(ff.q) + '</span></div>'; }).join('') + '</div></div>';
      }
      case 'summary': {
        const list = []; ALL_COUPONS().forEach((c) => { const ff = fieldsOf(c, edits); if (c.type === 'coupon') list.push(ff.code); else { list.push(ff.code1); list.push(ff.code2); } });
        return T + '<div class="body"><div class="kick in">COUPON SUMMARY</div><h2 class="in d1">' + esc(f.head) + '</h2><div class="sum">' + list.map((c, i) => '<div class="s in d' + Math.min(5, i + 1) + '"><b>#' + (i + 1) + '</b><span>' + esc(c) + '</span></div>').join('') + '</div><div class="note in d5">' + esc(f.note) + '</div></div>';
      }
      case 'title': return T + '<div class="body"><div class="kick in">' + esc(f.kicker) + '</div><h2 class="in d1" style="font-size:120px">' + esc(f.head) + '</h2><div class="rule in d2"></div><div class="sub in d3">' + esc(f.sub) + '</div></div>';
      default: return T;
    }
  }
  // 숫자 카운트업
  function countUp(root) {
    root.querySelectorAll('[data-count]').forEach((el) => {
      const target = +el.dataset.count; if (!isFinite(target)) return;
      const dec = (el.dataset.count.split('.')[1] || '').length, t0 = performance.now(), D = 1600;
      const fmt = (v) => v.toLocaleString('ko-KR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
      const step = (t) => { const p = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(target * e); if (p < 1 && el.isConnected) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  }

  /* ---------- 영상 재생 ----------
     cs = { id, n, play: 'play'|'pause', pos, at, mins }
     시계 맞추기 없음: 명령을 받으면 그 자리에서 바로 처리
       시작 / 처음부터 → 영상 맨 처음부터 재생 · 일시정지 → 그 자리에서 멈춤
       계속 → 멈춘 자리부터 이어서 · 정지 → 맨 처음으로 돌리고 멈춤
     타이머 30분처럼 파일이 2개면 첫 파일이 끝나는 순간 다음 파일로 이어서 재생 */
  function Player(box, opts) {
    const v = document.createElement('video');
    // 소리: 기본은 음소거(자동재생 정책). 소리를 낼 PC 한 대만 주소 끝에 &audio=1 → 화면을 한 번 클릭하면 소리 켜짐
    const AUDIO = /[?&]audio=1/.test(location.search) && !(opts && opts.mute);
    v.muted = !AUDIO; v.playsInline = true; v.preload = 'auto'; if (!AUDIO) v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
    box.appendChild(v);
    v.addEventListener('error', () => { if (box.querySelector('.vmiss')) return; const m = document.createElement('div'); m.className = 'vmiss'; m.innerHTML = '<span style="font-family:Bebas Neue,sans-serif;font-size:120px;letter-spacing:.1em;color:#ffe2a6">' + esc((opts && opts.label) || '') + '</span><small>영상 준비 중</small>'; box.appendChild(m); });
    let key = null, segs = [], idx = 0, wantPlay = false;
    const go = () => { if (!wantPlay) return; v.play().catch(() => { if (!v.muted) { v.muted = true; v.play().catch(() => { }); } }); };   // 소리 허용 전이면 음소거로라도 재생
    if (AUDIO) { const un = () => { v.muted = false; go(); }; window.addEventListener('pointerdown', un); window.addEventListener('keydown', un); }
    function load(i) {
      idx = i; const s = segs[i]; if (!s) return;
      const abs = new URL(s.src, location.href).href;
      if (v.src !== abs) {
        v.src = s.src;
        v.addEventListener('loadedmetadata', function once() { v.removeEventListener('loadedmetadata', once); if (s.from) { try { v.currentTime = s.from; } catch (e) { } } go(); });
      } else { try { v.currentTime = s.from || 0; } catch (e) { } go(); }
    }
    // 한 파일이 끝나면 다음 파일로
    v.addEventListener('ended', () => { if (wantPlay && idx < segs.length - 1) load(idx + 1); });
    function set(cue, cs) {
      cs = cs || {};
      const k = cs.n + '|' + cs.play + '|' + cs.pos + '|' + cs.at + '|' + (cs.mins || '');
      if (k === key) return;
      const first = key === null; key = k;
      segs = segsOf(cue, cs);
      if (cs.play === 'play') {
        wantPlay = true;
        if (!first && (+cs.pos || 0) > 0 && v.src) go();   // 계속: 멈춘 자리부터
        else load(0);                                       // 시작 / 처음부터 (중간에 연 화면도 처음부터)
      } else {
        wantPlay = false; v.pause();
        if (!(+cs.pos > 0)) load(0);                        // 정지: 처음으로 돌려놓고 멈춤
        else if (first) load(0);
      }
    }
    return { set, el: v };
  }

  // 하단 LED용 쿠폰 (위쪽 290px 안에 배치)
  function htmlBottom(cue, f) {
    const no = (v) => esc((v || '').replace(/^\D*/, '#'));
    if (cue.type === 'coupon') {
      const its = (cue.items || []).map((it) => '<div class="it"><img src="' + IMG(it[0]) + '" alt=""><span>× ' + it[2] + '</span></div>').join('');
      const iw = (cue.items || []).reduce((a, it) => a + (/^exp/.test(it[0]) ? 250 : 140), 0);
      const w = 1840 - 230 - 60 - iw;
      return '<div class="row in"><div class="l"><small>COUPON</small><b>' + no(f.no) + '</b></div><div class="c"><div class="lab">쿠폰 번호</div><div class="code" style="font-size:' + codeFs(f.code, w, 96) + 'px">' + esc(f.code) + '</div>' + (f.reward ? '<div class="rew">' + esc(f.reward) + '</div>' : '') + '</div>' + (its ? '<div class="its">' + its + '</div>' : '') + '<div class="shine"></div></div><div class="note in">' + esc(f.note) + '</div>';
    }
    return [1, 2].map((i) => '<div class="row two in"><div class="l"><small>COUPON</small><b>' + no(f['no' + i]) + '</b></div><div class="c"><div class="code" style="font-size:' + codeFs(f['code' + i], 1000, 72) + 'px">' + esc(f['code' + i]) + '</div></div><div class="c" style="flex:none;padding-right:40px"><div class="rew">' + esc(f['r' + i] || '') + '</div></div><div class="shine"></div></div>').join('') + '<div class="note in">' + esc(f.note) + '</div>';
  }
  function mountBottom(host) {
    ensureCss();
    let curKey = null, cur = null;
    function show(state) {
      const cs = state && state.cue, cue = cs && cs.id ? find(cs.id) : null;
      const ok = cue && (cue.type === 'coupon' || cue.type === 'coupon2');
      if (!ok) { if (cur) { const old = cur; old.style.opacity = '0'; setTimeout(() => old.remove(), 700); cur = null; curKey = null; } return false; }
      const f = fieldsOf(cue, state.cueEdits), key = cue.id + '|' + cs.n + '|' + JSON.stringify(f);
      if (key === curKey) return true;
      curKey = key;
      const el = document.createElement('div'); el.className = 'cqb' + (cue.type === 'coupon2' ? ' two' : '');
      el.style.cssText = 'opacity:0;transition:opacity .6s'; el.innerHTML = htmlBottom(cue, f);
      host.appendChild(el); requestAnimationFrame(() => { el.style.opacity = '1'; });
      if (cur) { const old = cur; old.style.opacity = '0'; setTimeout(() => old.remove(), 700); }
      cur = el; return true;
    }
    return { show };
  }

  /* ---------- 화면에 그리기 ----------
     mount(host) → { show(state) }  host: 1920×1080 상자 (크기는 바깥에서 scale) */
  function mount(host, opts) {
    ensureCss(); opts = opts || {};
    let curKey = null, cur = null, player = null, lastSt = null;
    // 이 PC에 영상 파일을 넣거나 지우면 지금 나오는 영상을 새 파일로 다시 시작
    window.addEventListener('bwmedia', () => { if (cur && cur.classList.contains('vid') && lastSt) { const old = cur; old.remove(); cur = null; player = null; curKey = null; show(lastSt); } });
    function show(state) {
      lastSt = state;
      const cs = state && state.cue;
      const cue = cs && cs.id ? find(cs.id) : null;
      if (!cue) { if (cur) { const old = cur; old.style.transition = 'opacity .6s'; old.style.opacity = '0'; setTimeout(() => old.remove(), 700); cur = null; player = null; curKey = null; } return false; }
      const f = fieldsOf(cue, state.cueEdits);
      const isVid = cue.type === 'video' || cue.type === 'timer';
      const key = cue.id + '|' + cs.n + (isVid ? '' : '|' + JSON.stringify(f));
      if (key !== curKey) {
        const keepPlayer = isVid && cur && cur.dataset.id === cue.id && player;   // 같은 영상의 재생/정지만 바뀐 경우 화면은 그대로
        if (!keepPlayer) {
          const el = document.createElement('div'); el.className = 'cq' + (isVid ? ' vid' : ''); el.dataset.id = cue.id;
          el.style.opacity = '0'; el.style.transition = 'opacity .6s';
          if (isVid) {
            if (opts.posterOnly) { el.style.background = '#000 url(' + (cue.type === 'timer' ? POSTER_TIMER : (cue.poster || '')) + ') 50% 50%/cover no-repeat'; player = null; }
            else player = Player(el, Object.assign({}, opts, { label: f.label || cue.title }));
          } else { el.innerHTML = '<div class="glow"></div>' + html(cue, f, state.cueEdits); player = null; }
          host.appendChild(el);
          requestAnimationFrame(() => { el.style.opacity = '1'; });
          if (cur) { const old = cur; old.style.opacity = '0'; setTimeout(() => old.remove(), 700); }
          cur = el;
          if (!isVid) countUp(el);
        }
        curKey = key;
      }
      if (player) player.set(cue, cs);
      return true;
    }
    return { show };
  }

  window.BWCues = { CUES, TIMERS, find, fieldsOf, mount, mountBottom, segsOf, totalLen, POSTER_TIMER };
})();
