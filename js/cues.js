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
    { id: 'timer', oap: '#1', sec: '대기 · 오프닝', type: 'timer', title: '방송 카운트다운 (10 · 15 · 30분)', f: {} },
    { id: 'wait0', oap: '대기', sec: '대기 · 오프닝', type: 'standby', title: '대기 화면 (카운트다운 끝난 뒤)', img: 'standby_seoul', bottom: 'names', f: {} },
    { id: 'c1', oap: '#2', sec: '대기 · 오프닝', type: 'coupon', title: '쿠폰 #1', items: [['exp50', '무기 강화 경험치 50', 30], ['exp100', '무기 강화 경험치 100', 20], ['exp200', '무기 강화 경험치 200', 10]], f: { no: 'COUPON #1', code: '1월3일디렉터라이브시작', reward: '', note: COUPON_END } },
    { id: 'badge', oap: '#3', sec: '대기 · 오프닝', type: 'notice', title: '시즌 배지 50개', img: 'badge', f: { kicker: '지금 접속하면 바로!', head: '시즌 배지 50개 지급', big: '50', unit: '시즌 배지', sub: '인게임 접속 시 수령 가능', period: '기간: 2027년 1월 3일 23:59까지' } },
    { id: 'agenda', oap: '#4', sec: '대기 · 오프닝', type: 'agenda', title: '방송 순서 안내', f: { head: '오늘의 방송 순서', i1: '2026년 회고', t1: '20:25', i2: '2027년 로드맵', t2: '20:35', i3: '사전 접수 Q&A', t3: '20:55', i4: '실시간 유저 소통', t4: '21:10' } },
    // ---------- 2026년 회고 ----------
    { id: 'miho', oap: '영상', sec: '2026년 회고', type: 'video', vol: 15, title: '시즌 27 미드나잇 미호 영상', src: 'assets/미드나잇미호.mp4', poster: 'assets/miho_poster.webp', len: 298.2, f: { label: '시즌 27 · 미드나잇 시티' } },
    { id: 'season', oap: '#5', sec: '2026년 회고', type: 'schedule', title: '시즌 27·28 일정 조정', f: { head: '시즌 일정 조정 안내', s1: '시즌 27 미드나잇 시티', from: '2월 18일', to: '3월 18일', note1: '시즌 콘텐츠 · 시즌 상점 보상 교환 기간도 함께 연장', note2: '시즌 28은 평소보다 짧은 기간으로 운영됩니다' } },
    { id: 'c2', oap: '#7', sec: '2026년 회고', type: 'coupon', title: '쿠폰 #2', items: [['anti', '안티 강화재료 상자', 3]], f: { no: 'COUPON #2', code: '카서여러분환영합니다', reward: '', note: COUPON_END } },
    { id: 'play', oap: '#8', sec: '2026년 회고', type: 'clock', title: '총 플레이 시간 (시계)', f: { head: '2026년 카스온라인 총 플레이 시간', v1: '63,147,337', u1: '시간', v2: '2,631,139', u2: '일', v3: '7,209', u3: '년', sub: '' } },
    { id: 'modes', oap: '#9', sec: '2026년 회고', type: 'rank', steps: 3, title: '한국 인기 모드 TOP 3 · 퀴즈 (3위부터 공개)', f: { head: '2026년 한국 인기 모드 TOP 3', quiz: '1위는 과연 어떤 모드일까요?', n1: '좀비 클래식', n2: '좀비 시나리오', n3: '좀비 히어로', p1: '', p2: '', p3: '' } },
    { id: 'zk', oap: '#10', sec: '2026년 회고', type: 'versus', steps: 1, imgs: ['human', 'heavy'], title: '좀비 처치 vs 인간 감염 · 퀴즈', f: { head: '2026년 좀비 처치 vs 인간 감염', quiz: '어느 쪽이 더 많았을까요?', l1: '좀비 처치', s1: '인간이 좀비를 물리친 횟수', v1: '464,342,008', l2: '인간 감염', s2: '좀비가 인간을 감염시킨 횟수', v2: '376,346,585', win: '인간 승리!' } },
    { id: 'classes', oap: '#11', sec: '2026년 회고', type: 'duo', steps: 2, title: '좀비 · 초월 클래스 1위 (카드 공개)', imgs: ['zombie', 'eric'], f: { head: '2026년 가장 많이 선택된 클래스', l1: '좀비 클래스 1위', n1: '노멀 좀비', l2: '초월 클래스 1위', n2: '불사신 에릭' } },
    { id: 'favs', oap: '#11', sec: '2026년 회고', type: 'duo', steps: 2, title: '디렉터 · 해달 최애 클래스 맞추기 (카드 공개)', imgs: ['anemone', 'litshuka'], f: { kick: 'QUIZ', head: '디렉터와 해달의 최애 클래스를 맞춰보세요!', l1: '디렉터 최애', n1: '알파카 아네모네', l2: '해달 최애', n2: '길잡이 리트슈카' } },
    { id: 'weapons', oap: '#12', sec: '2026년 회고', type: 'grid4', steps: 4, title: '많이 사용된 무기 (카드 공개)', imgs: ['frostviper', 'musket', 'brionac', 'lycaon'], f: { head: '2026년 가장 많이 사용된 무기', c1: '주무기', w1: '프로스트 바이퍼', c2: '보조무기', w2: '화승총', c3: '근접무기', w3: '브류나크', c4: '투척무기', w4: '리카온', sub: '' } },
    { id: 'maps', oap: '#13', sec: '2026년 회고', type: 'maps', title: '스튜디오 맵 제작 수 (망치)', f: { head: '2026년 스튜디오 맵 제작 수', v: '57,143', u: '맵', sub: '창의적인 맵을 만들어주신 제작자 여러분 감사합니다' } },
    { id: 'medals', oap: '#14', sec: '2026년 회고', type: 'medals', title: '5년 / 10년 특별 훈장', imgs: ['medal5', 'medal10'], f: { head: '오랜 시간 함께해주신 카서 여러분께', m1: '5', m2: '10', sub: '1월 7일 점검 이후 플레이 기간에 따라 자동 지급' } },
    // ---------- 2027년 로드맵 ----------
    { id: 'c3', oap: '#15', sec: '2027년 로드맵', type: 'coupon', title: '쿠폰 #3', items: [['gear', '각성 기어', 10], ['modlo', '일반 개조 재료', 5], ['modhi', '고급 개조 재료', 5]], f: { no: 'COUPON #3', code: '올해도카스온라인과', reward: '', note: COUPON_END } },
    { id: 'roadmap', oap: '영상', sec: '2027년 로드맵', type: 'video', title: '2027 로드맵 사전 녹화 영상', src: 'assets/로드맵 영상.mp4', poster: '', f: { label: '2027 로드맵' } },
    { id: 'wait1', oap: '대기', sec: '2027년 로드맵', type: 'standby', title: '대기 화면 (로드맵 끝난 뒤)', img: 'standby_seoul', f: {} },
    // ---------- 사전 접수 Q&A ----------
    { id: 'c4', oap: '#16', sec: '사전 접수 Q&A', type: 'coupon', title: '쿠폰 #4', items: [['decoder', '이벤트 해독기', 10]], f: { no: 'COUPON #4', code: '행복한한해되세요', reward: '', note: COUPON_END } },
    { id: 'qlist', oap: '#17', sec: '사전 접수 Q&A', type: 'qatitle', title: 'Q&A 타이틀', f: { kick: 'DIRECTOR LIVE', head: '사전 접수 Q&A', sub: '여러분이 보내주신 질문에 디렉터가 직접 답합니다' } },
    { id: 'q1', oap: '#17', sec: '사전 접수 Q&A', type: 'qa', title: 'Q&A 질문 1', f: { no: 'Q1', q: '대기방에서 방장 자동 강퇴 조건을 완화해주실 수 있나요?', qb: '대기방에서 방장 자동 강퇴 조건을|완화해주실 수 있나요?' } },
    { id: 'q2', oap: '#17', sec: '사전 접수 Q&A', type: 'qa', title: 'Q&A 질문 2', f: { no: 'Q2', q: '펫과 날개 코스튬이 겹쳐 보이는 현상을 개선해 주셨으면 합니다.', qb: '펫과 날개 코스튬이 겹쳐 보이는 현상을|개선해 주셨으면 합니다.' } },
    { id: 'q3', oap: '#17', sec: '사전 접수 Q&A', type: 'qa', title: 'Q&A 질문 3', f: { no: 'Q3', q: '3D 스프레이를 끌 수 있는 옵션을 추가해 주세요.', qb: '3D 스프레이를 끌 수 있는|옵션을 추가해 주세요.' } },
    { id: 'q4', oap: '#17', sec: '사전 접수 Q&A', type: 'qa', title: 'Q&A 질문 4', f: { no: 'Q4', q: '친구 목록과 밴 리스트 한도를 늘릴 계획이 있나요?', qb: '친구 목록과 밴 리스트 한도를|늘릴 계획이 있나요?' } },
    { id: 'q5', oap: '#17', sec: '사전 접수 Q&A', type: 'qa', title: 'Q&A 질문 5', f: { no: 'Q5', q: '좀비 시나리오 디코이 맵 요소를 스튜디오에 추가 가능한가요?', qb: '좀비 시나리오 디코이 맵 요소를|스튜디오에 추가 가능한가요?' } },
    { id: 'q6', oap: '#17', sec: '사전 접수 Q&A', type: 'qa', title: 'Q&A 질문 6', f: { no: 'Q6', q: '윈터 무기 배포와 경매장 추가는 언제쯤인가요?', qb: '윈터 무기 배포와 경매장 추가는|언제쯤인가요?' } },
    { id: 'q7', oap: '#17', sec: '사전 접수 Q&A', type: 'qa', title: 'Q&A 질문 7', f: { no: 'Q7', q: 'AN94와 좀비 클래식 인간·좀비 밸런스 조정 계획이 궁금합니다.', qb: 'AN94와 좀비 클래식 인간·좀비|밸런스 조정 계획이 궁금합니다.' } },
    // ---------- 실시간 소통 ----------
    { id: 'live', oap: '-', sec: '실시간 유저 소통', type: 'title', title: '실시간 유저 소통', f: { kicker: 'LIVE TALK', head: '실시간 유저 소통', sub: '채팅으로 디렉터님께 전하고 싶은 이야기를 남겨주세요' } },
    // ---------- 클로징 ----------
    { id: 'c56', oap: '#18', sec: '클로징', type: 'coupon2', title: '쿠폰 #5 · #6', imgs: ['xm1014_winter', 'nata_winter'], f: { no1: 'COUPON #5', code1: '1월3일해달의특별선물', r1: 'XM1014 자동 샷건 WINTER', no2: 'COUPON #6', code2: '1월3일디렉터의특별선물', r2: '나타 나이프 WINTER', note: COUPON_END } },
    { id: 'wait2', oap: '대기', sec: '클로징', type: 'standby', title: '대기 화면 (마지막 쿠폰 뒤)', img: 'standby_seoul', f: {} },
    { id: 'summary', oap: '#19', sec: '클로징', type: 'summary', title: '전체 쿠폰 요약 (BGM 시작)', bgm: 'assets/bgm_ending.mp3', f: { head: '오늘 공개된 쿠폰 6종', note: COUPON_END } },
    { id: 'ending', oap: '#20', sec: '클로징', type: 'title', title: '엔딩 화면 (BGM)', bgm: 'assets/bgm_ending.mp3', f: { kicker: 'THANK YOU', head: '시청해주셔서 감사합니다', sub: '2027년도 카스온라인과 함께 행복한 한 해 되세요' } }
  ];
  // 카운트다운 타이머: 15분 영상 + 30분 영상 앞부분(30:00→15:00)을 이어 붙여 10 / 15 / 30분을 만든다
  // 영상은 모두 현장에서 넣음 (LED 화면 M키 · 관리자 '현장 영상 파일'). 넣기 전에는 '영상 준비 중' 화면
  // 사이트 assets 폴더에 같은 이름(timer.mp4 · miho.mp4 · roadmap.mp4)으로 두면 그 파일을 재생
  // 파일 이름: 10분.mp4 · 15분.mp4 · 30분.mp4 · 로드맵 영상.mp4 · 미드나잇미호.mp4  (assets 폴더에 두거나, 현장에서 넣기)
  const TIMERS = { 10: [{ src: 'assets/10분.mp4', from: 0, len: 631 }], 15: [{ src: 'assets/15분.mp4', from: 0, len: 901 }], 30: [{ src: 'assets/30분.mp4', from: 0, len: 1801 }] };
  const POSTER_TIMER = 'assets/oap_timer_poster.webp';

  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fieldsOf = (cue, edits) => Object.assign({}, cue.f || {}, (edits || {})[cue.id] || {});
  const find = (id) => CUES.find((c) => c.id === id);
  // 현장 PC에 넣은 영상(BWMedia, LED 화면에서 M키)이 있으면 그걸 먼저 재생
  const LOC = (id) => (window.BWMedia && BWMedia.url(id)) || null;
  const segsOf = (cue, cs) => {
    if (cue.type === 'timer') {
      const m = TIMERS[(cs && cs.mins)] ? cs.mins : 10;
      const loc = LOC('timer' + m) || (m === 10 && LOC('timer'));
      if (loc) return [{ src: loc, from: 0, len: 0 }];
      return TIMERS[m];
    }
    if (LOC(cue.id)) return [{ src: LOC(cue.id), from: 0, len: 0 }];
    return cue.segs || [{ src: cue.src, from: 0, len: 0 }];
  };
  const totalLen = (segs) => segs.reduce((a, s) => a + (s.len || 0), 0);

  /* ---------- 스타일 (1920×1080 카드) ---------- */
  const CSS = `
@font-face{font-family:'GmarketSans';font-weight:300;font-display:block;src:url(assets/fonts/GmarketSansLight.woff2) format('woff2')}
@font-face{font-family:'GmarketSans';font-weight:500;font-display:block;src:url(assets/fonts/GmarketSansMedium.woff2) format('woff2')}
@font-face{font-family:'GmarketSans';font-weight:700;font-display:block;src:url(assets/fonts/GmarketSansBold.woff2) format('woff2')}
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
.cq .ticket .l{flex:none;width:330px;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#7a1020;color:#ffe2a6;gap:10px}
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
.cq .tickets .ticket{width:1500px}.cq .tickets .ticket .r{min-width:0;padding:24px 40px}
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
.cq .badgeRow img{height:380px;filter:drop-shadow(0 0 40px rgba(255,200,90,.5))}
.cq .spin{animation:cqSpin 5s ease-in-out infinite}
@keyframes cqSpin{0%,100%{transform:rotateY(0)}50%{transform:rotateY(180deg)}}
.cq .stat.wide{max-width:none;width:1400px;flex-direction:row;justify-content:center;align-items:baseline;gap:24px;padding:30px 40px}
.cq .stat.wide .u{font-size:70px}
.cq .stat .lab{margin:0}
.cq .vsb{width:720px;max-width:none;flex:none}
.cq .body.duo{gap:22px;top:70px;bottom:60px}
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
.cqb{position:absolute;left:0;top:0;width:1920px;height:540px;overflow:hidden;color:#f4e6c8;font-family:'Noto Sans KR','Malgun Gothic',sans-serif;background:transparent}
.cqb .row{position:absolute;left:24px;right:24px;top:12px;height:290px;display:flex;align-items:center;gap:30px;border-radius:22px;background:linear-gradient(135deg,#f6e7c4,#e2c48a);color:#3b1a0c;box-shadow:0 20px 50px rgba(0,0,0,.5);overflow:hidden}
.cqb .row .l{flex:none;width:250px;align-self:stretch;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#7a1020;color:#ffe2a6}
.cqb .row .l small{font-family:'Bebas Neue',sans-serif;font-size:30px;letter-spacing:.3em}
.cqb .row .l b{font-family:'Bebas Neue',sans-serif;font-size:120px;line-height:.9}
.cqb .row .c{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}
.cqb .row .c .lab{font-family:'GmarketSans',sans-serif;font-weight:500;font-size:26px;letter-spacing:.2em;color:#7a1020;font-weight:700}
.cqb .row .c .code{font-weight:900;line-height:1.05;white-space:nowrap}
.cqb .row .c .rew{font-size:30px;color:#5a2a14;font-weight:700}
.cqb .row .its{display:flex;gap:14px;padding-right:30px}
.cqb .row .it{display:flex;flex-direction:column;align-items:center;gap:2px}
.cqb .row .it img{height:108px;width:auto;max-width:200px;object-fit:contain}
.cqb .row .it span{font-family:'Bebas Neue',sans-serif;font-size:48px;color:#7a1020;line-height:1}
.cqb .note{position:absolute;left:50%;top:316px;transform:translateX(-50%);white-space:nowrap;padding:6px 22px;border-radius:999px;background:rgba(20,6,4,.55);text-align:center;font-size:30px;color:#f4e6c8;font-weight:500;text-shadow:0 2px 8px #000}
.cqb .row{animation:cqbIn 1s cubic-bezier(.2,.9,.3,1.2) both}@keyframes cqbIn{from{opacity:0;transform:translateY(-80px) scale(.9)}to{opacity:1;transform:none}}
.cqb .row::before{content:'';position:absolute;inset:0;border-radius:22px;box-shadow:inset 0 0 0 4px #ffe2a6;animation:cqbGlow 2s ease-in-out infinite alternate;pointer-events:none}@keyframes cqbGlow{from{opacity:.2}to{opacity:1}}
.cqb .row.two{height:150px;top:10px}.cqb .row.two+.row.two{top:172px}
.cqb .bn{margin-top:8px;display:inline-block;align-self:flex-start;padding:6px 16px;border-radius:8px;background:rgba(122,16,32,.12);border:1px solid rgba(122,16,32,.35);font-family:'GmarketSans',sans-serif;font-weight:500;font-size:24px;color:#7a1020;white-space:nowrap}
.cqb .row.two .bn{align-self:flex-end;margin-top:6px;font-size:20px;padding:4px 12px}
.cqb .row.two .l b{font-size:70px}.cqb .row.two .l small{font-size:22px}
.cqb.two .note{top:322px}
.cqb.two::before{content:'';position:absolute;left:500px;right:500px;top:148px;height:38px;background:linear-gradient(90deg,rgba(22,4,4,0),#160404 18%,#160404 82%,rgba(22,4,4,0))}
.cqb .shine{position:absolute;inset:0;background:linear-gradient(100deg,transparent 40%,rgba(255,255,255,.5) 50%,transparent 60%);transform:translateX(-100%);animation:cqShine 4.5s ease-in-out 1s infinite;pointer-events:none}
.cqb .in{animation:cqIn .9s cubic-bezier(.2,.7,.2,1) both}
/* ===== 지마켓 산스 ===== */
.cq,.cqb{font-family:'GmarketSans','Noto Sans KR',sans-serif}
.cq h2,.cq .nm,.cq .code,.cq .qt,.cq .t,.cq .mn,.cq .sl b,.cq .wn,.cqb .code{font-family:'GmarketSans','Noto Sans KR',sans-serif;font-weight:700;letter-spacing:-.01em}
.cq .kick,.cq .top{font-family:'GmarketSans',sans-serif;font-weight:500}
.cq .kick{font-size:34px;letter-spacing:.32em}
.cq .sub,.cq .lab,.cq .note,.cq .rew,.cq .item b,.cq .qw,.cq .tm,.cq .ql span,.cq .fav b,.cq .fav small,.cq .sl small{font-family:'GmarketSans',sans-serif;font-weight:500}
.cq .note{font-weight:300}
/* ===== 카드 뒤집기 ===== */
.cq .flip{perspective:1800px}
.cq .flip .fl{position:relative;width:100%;height:100%;transform-style:preserve-3d;transition:transform 1.1s cubic-bezier(.25,.8,.25,1)}
.cq .flip.rv .fl{transform:rotateY(180deg)}
.cq .flip.rv{animation:cqPop 1.1s ease both}
@keyframes cqPop{0%{transform:scale(1)}40%{transform:scale(1.08)}100%{transform:scale(1)}}
.cq .face{position:absolute;inset:0;border-radius:26px;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px}
.cq .face.back{background:radial-gradient(80% 60% at 50% 40%,#8a1426,#4a0812 70%,#2a0408);border:3px solid #d9b36c;box-shadow:inset 0 0 0 10px #2a0408,inset 0 0 0 12px rgba(217,179,108,.6),0 24px 60px rgba(0,0,0,.6)}
.cq .face.back .lat{position:absolute;inset:22px;border-radius:16px;background:repeating-linear-gradient(45deg,rgba(217,179,108,.10) 0 2px,transparent 2px 26px),repeating-linear-gradient(-45deg,rgba(217,179,108,.10) 0 2px,transparent 2px 26px);-webkit-mask:radial-gradient(70% 55% at 50% 50%,transparent 40%,#000 75%);mask:radial-gradient(70% 55% at 50% 50%,transparent 40%,#000 75%)}
.cq .face.back::after{content:'';position:absolute;inset:0;background:linear-gradient(115deg,transparent 35%,rgba(255,235,190,.25) 50%,transparent 65%);transform:translateX(-120%);animation:cqShine 5s ease-in-out infinite}
.cq .clogo{position:relative;width:78%;max-width:440px;filter:drop-shadow(0 4px 10px rgba(0,0,0,.6))}
.cq .face.back .qm{position:relative;font-family:'Bebas Neue',sans-serif;font-size:170px;line-height:.85;color:#ffe2a6;text-shadow:0 0 40px rgba(255,190,90,.6);animation:cqQ 2.2s ease-in-out infinite}
@keyframes cqQ{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}
.cq .face.back .bl{position:relative;font-family:'GmarketSans',sans-serif;font-weight:500;font-size:30px;color:#e9c98a;letter-spacing:.1em}
.cq .face.back .rk.b{position:relative;font-family:'Bebas Neue',sans-serif;font-size:64px;color:#e9c98a}
.cq .face.front{transform:rotateY(180deg);background:linear-gradient(170deg,#3d1d10,#1c0c07);border:3px solid #d9b36c;box-shadow:0 0 60px rgba(255,190,90,.35),0 24px 60px rgba(0,0,0,.6)}
/* 모드 TOP3 (포디움) */
.cq .quizq{color:#ffe2a6}
.cq.done .quizq{opacity:.0;transition:opacity .6s}
.cq .podium{display:flex;align-items:flex-end;gap:44px;margin-top:6px}
.cq .flip.mode{width:440px}
.cq .flip.mode.r1{height:560px}.cq .flip.mode.r2{height:490px}.cq .flip.mode.r3{height:440px}
.cq .mode .rk{font-family:'Bebas Neue',sans-serif;font-size:150px;line-height:.85;color:#ffe2a6;text-shadow:0 0 40px rgba(255,190,90,.5)}
.cq .mode .rk small{font-family:'GmarketSans',sans-serif;font-weight:700;font-size:44px;margin-left:6px}
.cq .mode .mn{font-size:54px;text-align:center;line-height:1.2;padding:0 20px}
.cq .mode.r1 .face.front{background:linear-gradient(170deg,#7a5418,#2a1606);box-shadow:0 0 90px rgba(255,200,90,.6)}
/* 클래스 · 무기 카드 */
.cq .flip.cls{width:600px;height:640px}
.cq .flip.cls .cimg{height:320px;display:flex;align-items:flex-end;justify-content:center}
.cq .flip.cls .cimg img{max-height:320px;max-width:480px;object-fit:contain;filter:drop-shadow(0 16px 30px rgba(0,0,0,.6))}
.cq .flip.cls .nm{font-size:56px}
.cq .flip.wpn{width:390px;height:520px}
.cq .flip.wpn .wimg{height:250px}.cq .flip.wpn .wimg img{max-height:250px;max-width:340px}
.cq .flip.wpn .nm{font-size:46px;white-space:nowrap}
.cq .flip.wpn .lab{font-family:'GmarketSans',sans-serif;font-weight:700;font-size:36px;color:#ffd98a;letter-spacing:.04em;margin-top:6px}
.cq .flip.wpn .clogo{width:86%}
.cq .flip.wpn .face.back .qm{font-size:130px}
.cq .favs{opacity:0;transform:translateY(20px);transition:opacity .8s .9s,transform .8s .9s}.cq .favs.rv{opacity:1;transform:none}
/* 시계 (총 플레이 시간) */
.cq .clockb{gap:22px}
.cq .clock{width:330px;height:330px;animation:cqClock 4.2s cubic-bezier(.5,0,.3,1) both;filter:drop-shadow(0 0 40px rgba(255,190,90,.35))}
@keyframes cqClock{0%{transform:scale(1.6) translateY(120px);opacity:0}12%{opacity:1}70%{transform:scale(1.6) translateY(120px)}100%{transform:scale(1) translateY(0)}}
.cq .clock .cf{fill:#1e0d07;stroke:#d9b36c;stroke-width:5}.cq .clock .cr{fill:none;stroke:rgba(217,179,108,.35);stroke-width:1.5}
.cq .clock .tk{stroke:rgba(217,179,108,.55);stroke-width:1.5}.cq .clock .tk5{stroke:#ffe2a6;stroke-width:4;stroke-linecap:round}
.cq .clock .hh{stroke:#f4e6c8;stroke-width:7;stroke-linecap:round}.cq .clock .mh{stroke:#f4e6c8;stroke-width:5;stroke-linecap:round}
.cq .clock .sh line{stroke:#e0524f;stroke-width:2.5;stroke-linecap:round}.cq .clock .sh circle{fill:#e0524f}.cq .clock .cc{fill:#ffe2a6}
.cq .clock .sh{animation:cqSec 3s cubic-bezier(.45,0,.55,1) .2s both}
.cq .clock .mh{transform-origin:0 0;animation:cqMin 3s cubic-bezier(.45,0,.55,1) .2s both}
@keyframes cqSec{from{transform:rotate(0)}to{transform:rotate(360deg)}}
@keyframes cqMin{from{transform:rotate(0)}to{transform:rotate(6deg)}}
.cq .ptime{display:flex;align-items:baseline;gap:22px}
.cq .ptime .num{color:#ffe2a6}
.cq .ptime .u{font-family:'GmarketSans',sans-serif;font-weight:700;font-size:72px;color:#e8d3a8}
.cq .psub{display:flex;gap:26px;align-items:baseline;font-family:'GmarketSans',sans-serif;font-weight:500;font-size:40px;color:#c9a46a}
.cq .psub b{font-family:'Bebas Neue',sans-serif;font-weight:400;font-size:70px;color:#f4e6c8;margin-right:8px}
.cq .psub i{font-style:normal;opacity:.5}
/* 좀비 처치 vs 인간 감염 */
.cq .vsbody{gap:0;top:52px;bottom:10px;justify-content:flex-start}
.cq .arena{position:relative;display:flex;align-items:flex-end;justify-content:center;gap:40px;width:1700px;height:700px}
.cq .side{position:relative;width:700px;height:700px;display:flex;align-items:flex-end;justify-content:center}
.cq .who{position:relative;z-index:2;max-height:560px;max-width:520px;object-fit:contain;transform-origin:50% 100%;transition:transform 1.4s cubic-bezier(.2,.8,.2,1) .2s,filter 1.2s;filter:drop-shadow(0 20px 40px rgba(0,0,0,.7))}
.cq .sd1 .who{margin-left:120px}.cq .sd2 .who{margin-right:120px}
.cq.done .win .who{transform:scale(1.02);filter:drop-shadow(0 0 60px rgba(255,200,100,.65)) drop-shadow(0 20px 40px rgba(0,0,0,.7))}
.cq.done .lose .who{transform:scale(.92);filter:grayscale(.5) brightness(.65)}
.cq .stack{position:absolute;bottom:90px;width:120px;display:flex;flex-direction:column-reverse;gap:4px;z-index:1}
.cq .sd1 .stack{left:10px}.cq .sd2 .stack{right:10px}
.cq .stack i{display:block;height:12px;border-radius:3px;opacity:0;transform:scaleX(.2)}
.cq .s1 i{background:linear-gradient(90deg,#d9b36c,#ffe9b8);box-shadow:0 0 10px rgba(255,210,120,.5)}
.cq .s2 i{background:linear-gradient(90deg,#5e9b3f,#a6e07a);box-shadow:0 0 10px rgba(140,220,100,.5)}
.cq.done .stack i{animation:cqStack .35s cubic-bezier(.3,1.6,.5,1) both;animation-delay:calc(var(--k) * 70ms + .3s)}
@keyframes cqStack{from{opacity:0;transform:scaleX(.2) translateY(-30px)}to{opacity:1;transform:none}}
.cq .sl{position:absolute;bottom:0;left:0;right:0;z-index:3;display:flex;flex-direction:column;align-items:center;gap:2px;text-align:center}
.cq .sl b{font-size:48px;color:#fbf0d8;text-shadow:0 3px 12px #000}
.cq .sl small{font-size:24px;color:#c9a46a}
.cq .sv{font-family:'Bebas Neue',sans-serif;font-size:66px;color:#ffe2a6;max-height:0;opacity:0;transition:all .8s 2.2s}
.cq .sv.rv{max-height:80px;opacity:1}
.cq .vmid{position:absolute;left:50%;top:22%;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:20px;z-index:4;width:380px;text-align:center}
.cq .vmid .vsx{font-family:'Bebas Neue',sans-serif;font-size:150px;line-height:.8;color:#e0524f;text-shadow:0 0 40px rgba(224,82,79,.6)}
.cq .vmid .qz{font-family:'GmarketSans',sans-serif;font-weight:700;font-size:40px;color:#ffe2a6;line-height:1.3;opacity:0;transition:opacity .5s}
.cq .vmid .qz.rv{opacity:1;animation:cqQ 2.2s ease-in-out infinite}
.cq .vmid .wn{font-size:60px;color:#ffe2a6;text-shadow:0 0 30px rgba(255,190,90,.7);opacity:0;transform:scale(.5);transition:all .7s cubic-bezier(.3,1.6,.5,1) 2.4s}
.cq .vmid .wn.rv{opacity:1;transform:none}
/* 망치 (스튜디오 맵) */
.cq .mapsb{gap:18px}
.cq .forge{position:relative;width:520px;height:250px;margin-top:40px}
.cq .hammer{position:absolute;left:170px;top:-10px;width:200px;height:200px;transform-origin:62% 92%;animation:cqHam .62s cubic-bezier(.6,0,.4,1) infinite}
@keyframes cqHam{0%{transform:rotate(-38deg)}55%{transform:rotate(14deg)}62%{transform:rotate(10deg)}100%{transform:rotate(-38deg)}}
.cq .anvil{position:absolute;left:120px;top:176px;width:280px;height:50px;border-radius:10px 10px 4px 4px;background:linear-gradient(#5b5f66,#2a2d33);box-shadow:0 10px 30px rgba(0,0,0,.6)}
.cq .anvil::after{content:'';position:absolute;left:100px;top:50px;width:80px;height:40px;background:#2a2d33}
.cq .sparks{position:absolute;left:250px;top:170px}
.cq .sparks i{position:absolute;width:8px;height:8px;border-radius:50%;background:#ffd27a;box-shadow:0 0 12px #ffb340;opacity:0;animation:cqSpark .62s ease-out infinite;animation-delay:.32s}
@keyframes cqSpark{0%{opacity:1;transform:rotate(var(--a)) translateY(0) scale(1)}100%{opacity:0;transform:rotate(var(--a)) translateY(calc(var(--d) * -1)) scale(.3)}}
.cq .blocks{position:absolute;bottom:4px;width:216px;display:flex;flex-wrap:wrap-reverse;gap:8px;pointer-events:none}.cq .blocks.p0{left:-250px;flex-direction:row-reverse}.cq .blocks.p1{right:-250px}
.cq .blocks i{width:46px;height:46px;border-radius:6px;background:linear-gradient(135deg,#d9b36c,#8a5a22);box-shadow:inset 0 -6px 0 rgba(0,0,0,.25);opacity:0;animation:cqBlock .45s cubic-bezier(.3,1.6,.5,1) both}
.cq .blocks i:nth-child(3n){background:linear-gradient(135deg,#7a1020,#4a0812)}.cq .blocks i:nth-child(4n){background:linear-gradient(135deg,#3f6f8f,#1f3a4f)}
@keyframes cqBlock{from{opacity:0;transform:translateY(-120px) scale(.6)}to{opacity:.9;transform:none}}
.cqwide .cq{width:100%}.cqwide .cq video{object-fit:contain}
/* 클래스 카드: 상반신까지 크게 + 하단 검정 그라데이션 위 텍스트 */
.cq .flip.cls .face.front{justify-content:flex-end;padding:0}
.cq .flip.cls .bust{position:absolute;left:50%;top:20px;width:140%;height:100%;transform:translateX(-50%);object-fit:cover;object-position:50% 0}
.cq .flip.cls .cap{position:absolute;left:0;right:0;bottom:0;padding:120px 20px 30px;text-align:center;background:linear-gradient(180deg,transparent,rgba(0,0,0,.82) 45%,#000)}
.cq .flip.cls .cap .lab{font-size:30px;color:#d9b36c}
.cq .flip.cls .cap .nm{font-size:60px;color:#fff;text-shadow:0 3px 12px #000}
/* 방송 순서 (세로로 차르륵) */
.cq .agv{display:flex;flex-direction:column;gap:18px;width:1300px}
.cq .agv .it{display:flex;align-items:center;gap:40px;padding:22px 46px;border-radius:18px;background:linear-gradient(90deg,rgba(217,179,108,.22),rgba(255,226,166,.04));border:1px solid rgba(217,179,108,.4);text-align:left;animation:cqRoll .7s cubic-bezier(.2,.9,.3,1.2) both}
.cq .agv .no{font-family:'Bebas Neue',sans-serif;font-size:96px;line-height:.9;color:#ffe2a6;width:110px}
.cq .agv .t{flex:1;font-family:'GmarketSans',sans-serif;font-weight:700;font-size:60px}
.cq .agv .tm{font-family:'Bebas Neue',sans-serif;font-size:60px;color:#d9b36c}
@keyframes cqRoll{from{opacity:0;transform:translateY(-60px) rotateX(70deg)}to{opacity:1;transform:none}}
/* 처치 vs 감염: 캐릭터 크게, 승리 텍스트는 다 쌓인 뒤 두둥 */
.cq .arena{height:850px;margin-top:6px}
.cq .side{height:850px;width:760px}
.cq .who{max-height:850px;max-width:800px}
.cq .vsbody .kick,.cq .vsbody h2{position:relative;z-index:6;text-shadow:0 4px 18px #000,0 0 30px #000}
.cq .sl{bottom:10px;padding:60px 0 6px;background:linear-gradient(180deg,transparent,rgba(0,0,0,.7) 50%)}
.cq .vmid{top:34%}
.cq .vmid .qz{font-size:34px}
.cq .vmid .wn{transition:none;transform:scale(3);opacity:0}
.cq .vmid .wn.rv{animation:cqSlam .55s cubic-bezier(.3,1.5,.5,1) 3.1s both}
@keyframes cqSlam{0%{opacity:0;transform:scale(3.2)}60%{opacity:1;transform:scale(.92)}100%{opacity:1;transform:scale(1)}}
.cq.done .arena{animation:cqShake .45s ease 3.25s both}
@keyframes cqShake{0%,100%{transform:none}20%{transform:translate(-14px,6px)}40%{transform:translate(12px,-8px)}60%{transform:translate(-8px,4px)}80%{transform:translate(6px,-2px)}}
.cq .sv{transition:all .8s 3.6s}
.cq.done .win .who{transition-delay:3.1s}
.cq.done .lose .who{transition-delay:3.1s}
/* 금빛 파티클 */
.cq .gp{position:absolute;inset:0;pointer-events:none;z-index:0;overflow:hidden}
.cq .gp i{position:absolute;bottom:-20px;width:var(--s);height:var(--s);border-radius:50%;background:radial-gradient(circle,#fff3c4 0%,#ffd27a 40%,rgba(255,190,90,0) 72%);opacity:0;animation:cqGold var(--t) linear infinite}
@keyframes cqGold{0%{transform:translate(0,0) scale(.6);opacity:0}10%{opacity:.85}50%{opacity:.45}85%{opacity:.8}100%{transform:translate(var(--dx),-1150px) scale(1.1);opacity:0}}
.cq .body{z-index:1}
/* 큐 전환 커튼 */
.cqcurtain{position:absolute;inset:0;z-index:50;pointer-events:none;overflow:hidden}
.cqcurtain i{position:absolute;top:0;bottom:0;width:50.5%;background-image:url(assets/oap/curtain_tr.webp);background-size:200% 100%;box-shadow:0 0 60px rgba(0,0,0,.8);transition:transform .9s cubic-bezier(.55,0,.25,1)}
.cqcurtain .l{left:0;background-position:0 50%;transform:translateX(-102%)}
.cqcurtain .r{right:0;background-position:100% 50%;transform:translateX(102%)}
.cqcurtain.close i{transform:translateX(0)}
.cqcurtain.open i{transition:transform 1s cubic-bezier(.45,0,.2,1)}
.cqcurtain.open .l{transform:translateX(-102%)}.cqcurtain.open .r{transform:translateX(102%)}
/* 퀴즈 문구 잘 보이게 */
.cq .vmid .qz{padding:16px 26px;border-radius:16px;background:rgba(15,5,3,.88);border:2px solid #d9b36c;box-shadow:0 10px 40px rgba(0,0,0,.7);color:#ffe2a6;font-size:40px;width:auto;white-space:nowrap}
/* Q&A 타이틀 */
.cq .qat{gap:20px}
.cq .qbig{display:flex;align-items:baseline;gap:20px;font-family:'Bebas Neue',sans-serif;line-height:.8;color:#ffe2a6;text-shadow:0 0 60px rgba(255,190,90,.55)}
.cq .qbig .q1,.cq .qbig .q2{font-size:380px;animation:cqQin .9s cubic-bezier(.2,.9,.3,1.2) both}
.cq .qbig .q1{--x:-500px}.cq .qbig .q2{--x:500px;animation-delay:.12s}
.cq .qbig .amp{font-size:200px;color:#d9b36c;animation:cqAmp .7s cubic-bezier(.3,1.6,.5,1) .55s both}
@keyframes cqQin{from{opacity:0;transform:translateX(var(--x)) skewX(-12deg)}to{opacity:1;transform:none}}
@keyframes cqAmp{from{opacity:0;transform:scale(0) rotate(-90deg)}to{opacity:1;transform:none}}
/* #18 무기 이미지 */
.cq .ticket .wpi{align-self:center;flex:none;width:300px;height:140px;object-fit:contain;margin:0 34px 0 0;filter:drop-shadow(0 8px 16px rgba(0,0,0,.45))}
.cqb .row.two .wpi{flex:none;height:110px;max-width:280px;margin-right:10px;object-fit:contain;filter:drop-shadow(0 6px 12px rgba(0,0,0,.4))}
/* 카드 앞면: 빛나는 이펙트 */
.cq .cfx .halo{opacity:.45!important;animation-name:cfxPulseSoft!important}.cq .cfx .core{opacity:.25!important;animation:none!important}
.cq .flip.rv .face.front{box-shadow:0 0 30px rgba(255,200,100,.28),0 0 0 2px rgba(255,226,166,.7) inset,0 24px 60px rgba(0,0,0,.6)!important}
.cq .face.front .wimg img,.cq .face.front .bust{filter:drop-shadow(0 0 8px rgba(255,214,130,.35)) drop-shadow(0 10px 20px rgba(0,0,0,.6))!important}
.cq .flip.rv .cfx .flash{animation-name:cfxFlashSoft!important}
@keyframes cfxPulseSoft{from{transform:translate(-50%,-50%) scale(.92)}to{transform:translate(-50%,-50%) scale(1.04)}}
@keyframes cfxFlashSoft{0%{opacity:0}20%{opacity:.45}100%{opacity:0}}
.cq .face.front{background:radial-gradient(70% 55% at 50% 42%,rgba(60,28,12,0) 30%,rgba(10,4,2,.55) 100%),repeating-linear-gradient(45deg,rgba(217,179,108,.09) 0 1.5px,transparent 1.5px 28px),repeating-linear-gradient(-45deg,rgba(217,179,108,.09) 0 1.5px,transparent 1.5px 28px),radial-gradient(circle at 50% 50%,rgba(217,179,108,.06) 0 2px,transparent 2.5px) 0 0/28px 28px,linear-gradient(170deg,#3d1d10,#1c0c07)}
.cq .face.front::before{content:'';position:absolute;inset:12px;border-radius:18px;border:1px solid rgba(217,179,108,.35);pointer-events:none;z-index:1}
.cq .cfx .ray{display:none!important}
.cq .face.front>*{position:relative;z-index:2}
.cq .face.front>.cfx{position:absolute;inset:0;z-index:0;overflow:hidden;pointer-events:none}
.cq .flip.cls .face.front>.bust{position:absolute;z-index:1}.cq .flip.cls .face.front>.cap{position:absolute;z-index:3}
.cq .cfx .ray{position:absolute;left:50%;top:44%;width:260%;aspect-ratio:1;transform:translate(-50%,-50%);background:repeating-conic-gradient(from 0deg,rgba(255,220,140,0) 0deg 8deg,rgba(255,225,150,.42) 11deg 14deg,rgba(255,220,140,0) 17deg 22deg);-webkit-mask:radial-gradient(closest-side,#000 10%,transparent 70%);mask:radial-gradient(closest-side,#000 10%,transparent 70%);mix-blend-mode:screen;animation:cfxRot 18s linear infinite}
.cq .cfx .halo{position:absolute;left:50%;top:44%;width:110%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(closest-side,rgba(255,236,180,.85),rgba(255,190,90,.35) 45%,transparent 75%);mix-blend-mode:screen;animation:cfxPulse 2.4s ease-in-out infinite alternate}
.cq .cfx .core{position:absolute;left:50%;top:44%;width:40%;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(closest-side,rgba(255,255,245,.95),rgba(255,230,170,.4) 60%,transparent);mix-blend-mode:screen;animation:cfxPulse 1.8s ease-in-out infinite alternate-reverse}
.cq .cfx .flash{position:absolute;inset:0;background:radial-gradient(circle at 50% 44%,#fffdf2,rgba(255,225,160,.6) 35%,transparent 70%);opacity:0}
.cq .flip.rv .cfx .flash{animation:cfxFlash 1.3s ease-out .4s both}
.cq .cfx i{position:absolute;width:var(--s);height:var(--s);background:radial-gradient(circle,#fff 0,#ffe2a6 30%,transparent 70%);opacity:0;mix-blend-mode:screen;animation:ngS2 var(--t) ease-in-out infinite;animation-delay:var(--d)}
.cq .cfx i::before,.cq .cfx i::after{content:'';position:absolute;left:50%;top:50%;width:340%;height:2px;margin:-1px 0 0 -170%;background:linear-gradient(90deg,transparent,#fff,transparent)}.cq .cfx i::after{transform:rotate(90deg)}
.cq .face.front .cshine{position:absolute;inset:0;z-index:4;pointer-events:none;background:linear-gradient(115deg,transparent 38%,rgba(255,250,230,.45) 50%,transparent 62%);transform:translateX(-130%);animation:cfxSweep 4.5s ease-in-out 1.2s infinite;mix-blend-mode:screen}
.cq .face.front .wimg img,.cq .face.front .bust{filter:drop-shadow(0 0 18px rgba(255,214,130,.75)) drop-shadow(0 10px 20px rgba(0,0,0,.6))}
.cq .flip.rv .face.front{box-shadow:0 0 70px rgba(255,200,100,.6),0 0 0 3px #ffe2a6 inset,0 24px 60px rgba(0,0,0,.6)}
.cq .mode.r1 .cfx .halo{background:radial-gradient(closest-side,rgba(255,240,190,.95),rgba(255,200,90,.45) 45%,transparent 75%)}
.cq .mode .cfx .core{display:none}.cq .mode .cfx .halo{top:30%;width:80%}
.cq .mode .mn,.cq .mode .rk,.cq .face.front .nm,.cq .face.front .lab{text-shadow:0 2px 10px rgba(0,0,0,.95),0 0 24px rgba(0,0,0,.8)}
@keyframes cfxRot{to{transform:translate(-50%,-50%) rotate(360deg)}}
@keyframes cfxPulse{from{opacity:.6;transform:translate(-50%,-50%) scale(.88)}to{opacity:1;transform:translate(-50%,-50%) scale(1.1)}}
@keyframes cfxFlash{0%{opacity:0}18%{opacity:1}100%{opacity:0}}
@keyframes cfxSweep{0%{transform:translateX(-130%)}35%,100%{transform:translateX(130%)}}
@keyframes ngS2{0%,100%{opacity:0;transform:scale(.3) rotate(0)}50%{opacity:1;transform:scale(1) rotate(45deg)}}
/* ===== 카드 앞면: 트레이딩 카드 스타일 ===== */
.cq .face.front{border:0!important;padding:0}
.cq .face.front::before{content:'';position:absolute;inset:0;border-radius:26px;padding:6px;background:linear-gradient(135deg,#fff1c9,#c9963f 22%,#fff4d2 45%,#a8742a 62%,#ffe7ad 80%,#b98535);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;z-index:5;pointer-events:none;border:0!important;inset:0!important}
.cq .face.front::after{content:'';position:absolute;inset:16px;border-radius:16px;border:1.5px solid rgba(233,201,138,.55);box-shadow:inset 0 0 0 4px rgba(20,8,4,.35),inset 0 0 40px rgba(0,0,0,.45);background:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2080%2080%22%3E%3Cg%20transform%3D%22rotate%280%2040%2040%29%22%20fill%3D%22none%22%20stroke%3D%22%23e9c98a%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%3E%3Cpath%20d%3D%22M6%2046V6h40%22/%3E%3Cpath%20d%3D%22M14%2038V14h24%22%20stroke-width%3D%221.2%22%20opacity%3D%22.7%22/%3E%3Cpath%20d%3D%22M6%206c10%202%2016%208%2018%2018%22%20stroke-width%3D%221.4%22/%3E%3Ccircle%20cx%3D%2224%22%20cy%3D%2224%22%20r%3D%223.2%22%20fill%3D%22%23ffe2a6%22%20stroke%3D%22none%22/%3E%3Cpath%20d%3D%22M46%206c6%200%209%203%209%207s-3%206-6%206%22%20stroke-width%3D%221.4%22/%3E%3Cpath%20d%3D%22M6%2046c0%206%203%209%207%209s6-3%206-6%22%20stroke-width%3D%221.4%22/%3E%3C/g%3E%3C/svg%3E") 0 0/64px no-repeat,url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2080%2080%22%3E%3Cg%20transform%3D%22rotate%2890%2040%2040%29%22%20fill%3D%22none%22%20stroke%3D%22%23e9c98a%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%3E%3Cpath%20d%3D%22M6%2046V6h40%22/%3E%3Cpath%20d%3D%22M14%2038V14h24%22%20stroke-width%3D%221.2%22%20opacity%3D%22.7%22/%3E%3Cpath%20d%3D%22M6%206c10%202%2016%208%2018%2018%22%20stroke-width%3D%221.4%22/%3E%3Ccircle%20cx%3D%2224%22%20cy%3D%2224%22%20r%3D%223.2%22%20fill%3D%22%23ffe2a6%22%20stroke%3D%22none%22/%3E%3Cpath%20d%3D%22M46%206c6%200%209%203%209%207s-3%206-6%206%22%20stroke-width%3D%221.4%22/%3E%3Cpath%20d%3D%22M6%2046c0%206%203%209%207%209s6-3%206-6%22%20stroke-width%3D%221.4%22/%3E%3C/g%3E%3C/svg%3E") 100% 0/64px no-repeat,url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2080%2080%22%3E%3Cg%20transform%3D%22rotate%28180%2040%2040%29%22%20fill%3D%22none%22%20stroke%3D%22%23e9c98a%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%3E%3Cpath%20d%3D%22M6%2046V6h40%22/%3E%3Cpath%20d%3D%22M14%2038V14h24%22%20stroke-width%3D%221.2%22%20opacity%3D%22.7%22/%3E%3Cpath%20d%3D%22M6%206c10%202%2016%208%2018%2018%22%20stroke-width%3D%221.4%22/%3E%3Ccircle%20cx%3D%2224%22%20cy%3D%2224%22%20r%3D%223.2%22%20fill%3D%22%23ffe2a6%22%20stroke%3D%22none%22/%3E%3Cpath%20d%3D%22M46%206c6%200%209%203%209%207s-3%206-6%206%22%20stroke-width%3D%221.4%22/%3E%3Cpath%20d%3D%22M6%2046c0%206%203%209%207%209s6-3%206-6%22%20stroke-width%3D%221.4%22/%3E%3C/g%3E%3C/svg%3E") 100% 100%/64px no-repeat,url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2080%2080%22%3E%3Cg%20transform%3D%22rotate%28270%2040%2040%29%22%20fill%3D%22none%22%20stroke%3D%22%23e9c98a%22%20stroke-width%3D%222.2%22%20stroke-linecap%3D%22round%22%3E%3Cpath%20d%3D%22M6%2046V6h40%22/%3E%3Cpath%20d%3D%22M14%2038V14h24%22%20stroke-width%3D%221.2%22%20opacity%3D%22.7%22/%3E%3Cpath%20d%3D%22M6%206c10%202%2016%208%2018%2018%22%20stroke-width%3D%221.4%22/%3E%3Ccircle%20cx%3D%2224%22%20cy%3D%2224%22%20r%3D%223.2%22%20fill%3D%22%23ffe2a6%22%20stroke%3D%22none%22/%3E%3Cpath%20d%3D%22M46%206c6%200%209%203%209%207s-3%206-6%206%22%20stroke-width%3D%221.4%22/%3E%3Cpath%20d%3D%22M6%2046c0%206%203%209%207%209s6-3%206-6%22%20stroke-width%3D%221.4%22/%3E%3C/g%3E%3C/svg%3E") 0 100%/64px no-repeat;z-index:5;pointer-events:none}
.cq .face.front .cshine{background:linear-gradient(115deg,transparent 35%,rgba(255,240,200,.18) 44%,rgba(190,230,255,.16) 50%,rgba(255,200,240,.14) 56%,transparent 65%)!important}
/* 분류 태그 (상단 리본) */
.cq .flip.wpn .face.front .lab,.cq .flip.cls .cap .lab{position:absolute;top:34px;left:50%;transform:translateX(-50%);z-index:6;margin:0;padding:8px 26px 9px;border-radius:999px;background:linear-gradient(180deg,#8a1426,#5a0a16);border:2px solid #e9c98a;box-shadow:0 6px 16px rgba(0,0,0,.5);color:#ffe2a6!important;font-family:'GmarketSans',sans-serif;font-weight:700;font-size:32px!important;white-space:nowrap;letter-spacing:.06em;text-shadow:none!important}
/* 이름 명패 (하단) */
.cq .flip.wpn .face.front .nm,.cq .flip.cls .cap .nm,.cq .mode .face.front .mn{position:absolute;left:26px;right:26px;bottom:30px;z-index:6;padding:16px 10px 14px;border-radius:12px;background:linear-gradient(180deg,rgba(40,16,8,.92),rgba(18,6,3,.95));border:2px solid rgba(233,201,138,.8);box-shadow:0 0 0 4px rgba(20,8,4,.6),0 10px 24px rgba(0,0,0,.55);text-align:center;color:#fff3d6!important;text-shadow:0 2px 8px #000!important}
.cq .flip.wpn .face.front .nm{font-size:40px!important}
.cq .flip.wpn .face.front .wimg{position:absolute;left:30px;right:30px;top:110px;bottom:130px;height:auto;display:flex;align-items:center;justify-content:center}
.cq .flip.wpn .face.front .wimg img{max-height:100%;max-width:100%}
.cq .flip.cls .cap{position:absolute;inset:0;padding:0;background:linear-gradient(180deg,transparent 55%,rgba(0,0,0,.75) 85%)!important}
.cq .flip.cls .cap .nm{font-size:50px!important}
.cq .flip.cls .bust{top:70px!important}
.cq .mode .face.front .rk{position:relative;z-index:6;margin-bottom:90px}
.cq .mode .face.front .mn{font-size:44px!important}
.cq .face.back .bl{font-family:'GmarketSans',sans-serif!important;font-weight:700!important;font-size:36px!important;color:#ffe2a6!important;letter-spacing:.06em!important;padding:8px 26px 10px;border-radius:999px;background:rgba(20,4,8,.6);border:2px solid rgba(233,201,138,.85);box-shadow:0 6px 16px rgba(0,0,0,.45);white-space:nowrap;text-shadow:0 2px 8px #000}
.cq .flip.wpn .face.back .bl{font-size:34px!important;padding:7px 20px 9px}
.cqb .row.name{right:auto;width:540px;top:34px;height:210px;flex-direction:column;justify-content:center;gap:8px;text-align:center;border-radius:20px}
.cqb .row.name{border:4px solid #a8782f;box-shadow:0 20px 50px rgba(0,0,0,.5),0 0 0 2px rgba(255,226,166,.55)}
.cqb .row.name::after{content:'';position:absolute;inset:10px;border:2px solid rgba(122,16,32,.6);border-radius:12px;pointer-events:none}
.cqb .row.name .rl{font-family:'GmarketSans',sans-serif;font-weight:700;font-size:26px;color:#7a1020;letter-spacing:.02em;margin-top:0;white-space:nowrap}
.cqb .row.name .nmk{font-family:'GmarketSans',sans-serif;font-weight:700;font-size:104px;line-height:1;letter-spacing:-.02em;color:#3b1a0c;white-space:nowrap}
.cqb .row.name.d2{animation-delay:.25s}
.cqb .row.qrow .l b{font-size:110px}
.cqb .row.qrow .c{padding-right:50px}
.cqb .row.qrow .qtx{font-family:'GmarketSans',sans-serif;font-weight:700;line-height:1.1;color:#3b1a0c;white-space:nowrap;letter-spacing:-.02em}
/* 대기 화면: OAP는 TV 스탠드 장면 속 TV에 사진, 메인 LED TV는 사진만 */
.cq.standby::before,.cq.standby::after{display:none}
.cq .sb{position:absolute;inset:0;overflow:hidden;background:#000}
.cq .sb-room{position:absolute;inset:0;background:url(assets/lounge_main4.webp) -1514px -40px/7861px 1220px no-repeat}
.cq .sb-tv{position:absolute;left:49px;top:103px;width:1823px;height:874px;overflow:hidden;background:#000}
.cq .sb-ph{position:absolute;inset:-4%;background-size:cover;background-position:50% 60%;animation:sbKen 40s ease-in-out infinite alternate}
.cq .sb-gl{position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.08),transparent 30%,transparent 70%,rgba(255,255,255,.04));box-shadow:inset 0 0 40px rgba(0,0,0,.7)}
@keyframes sbKen{from{transform:scale(1) translate(0,0)}to{transform:scale(1.08) translate(-1.5%,-1%)}}
.cq .sb-lt{position:absolute;inset:0;overflow:hidden;pointer-events:none}.cq .sb-lt b{position:absolute;border-radius:50%;transform:translate(-50%,-50%);animation:sbBk 6s ease-in-out infinite alternate;opacity:0}@keyframes sbBk{0%{opacity:0;transform:translate(-50%,-50%) scale(.7)}50%{opacity:.9}100%{opacity:.25;transform:translate(-50%,-56%) scale(1.15)}}.cq .sb-lt i{position:absolute;top:-20%;bottom:-20%;width:22%;left:-30%;transform:skewX(-14deg);background:linear-gradient(90deg,rgba(255,240,210,0) 0%,rgba(255,240,210,.12) 40%,rgba(255,255,255,.22) 50%,rgba(255,240,210,.12) 60%,rgba(255,240,210,0) 100%);animation:sbSw 9s ease-in-out infinite}@keyframes sbSw{0%,55%{left:-30%}100%{left:120%}}.cq .sb-lt u{position:absolute;inset:0;background:radial-gradient(60% 45% at 50% 100%,rgba(255,180,110,.22),transparent 70%);animation:sbGl 5s ease-in-out infinite alternate}@keyframes sbGl{from{opacity:.4}to{opacity:1}}
.cq .sb-sn{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.cq .sb-sn i:nth-child(1){position:absolute;left:-60px;right:-60px;top:-260px;bottom:0;background-image:radial-gradient(circle at 43% 21%,rgba(255,255,255,1) 0 1.4px,transparent 2.6px),radial-gradient(circle at 85% 8%,rgba(255,255,255,0.55) 0 1.4px,transparent 2.6px),radial-gradient(circle at 70% 14%,rgba(255,255,255,0.85) 0 1.4px,transparent 2.6px),radial-gradient(circle at 76% 9%,rgba(255,255,255,0.7) 0 1.4px,transparent 2.6px),radial-gradient(circle at 6% 13%,rgba(255,255,255,1) 0 1.4px,transparent 2.6px),radial-gradient(circle at 55% 10%,rgba(255,255,255,0.7) 0 1.4px,transparent 2.6px),radial-gradient(circle at 13% 72%,rgba(255,255,255,1) 0 1.4px,transparent 2.6px),radial-gradient(circle at 9% 74%,rgba(255,255,255,0.55) 0 1.4px,transparent 2.6px),radial-gradient(circle at 30% 82%,rgba(255,255,255,0.55) 0 1.4px,transparent 2.6px),radial-gradient(circle at 75% 76%,rgba(255,255,255,1) 0 1.4px,transparent 2.6px),radial-gradient(circle at 8% 30%,rgba(255,255,255,0.55) 0 1.4px,transparent 2.6px),radial-gradient(circle at 73% 19%,rgba(255,255,255,0.85) 0 1.4px,transparent 2.6px),radial-gradient(circle at 55% 20%,rgba(255,255,255,0.55) 0 1.4px,transparent 2.6px),radial-gradient(circle at 75% 41%,rgba(255,255,255,0.7) 0 1.4px,transparent 2.6px);background-size:260px 260px;animation:sbSn0 9s linear infinite;opacity:0.7}
@keyframes sbSn0{0%{transform:translate(0,0)}25%{transform:translate(14px,65px)}50%{transform:translate(0,130px)}75%{transform:translate(-14px,195px)}100%{transform:translate(0,260px)}}
.cq .sb-sn i:nth-child(2){position:absolute;left:-60px;right:-60px;top:-420px;bottom:0;background-image:radial-gradient(circle at 15% 76%,rgba(255,255,255,0.7) 0 2.4px,transparent 3.6px),radial-gradient(circle at 49% 14%,rgba(255,255,255,0.55) 0 2.4px,transparent 3.6px),radial-gradient(circle at 74% 9%,rgba(255,255,255,0.7) 0 2.4px,transparent 3.6px),radial-gradient(circle at 65% 89%,rgba(255,255,255,1) 0 2.4px,transparent 3.6px),radial-gradient(circle at 42% 61%,rgba(255,255,255,1) 0 2.4px,transparent 3.6px),radial-gradient(circle at 48% 40%,rgba(255,255,255,0.7) 0 2.4px,transparent 3.6px),radial-gradient(circle at 25% 91%,rgba(255,255,255,0.7) 0 2.4px,transparent 3.6px),radial-gradient(circle at 12% 75%,rgba(255,255,255,0.85) 0 2.4px,transparent 3.6px),radial-gradient(circle at 69% 65%,rgba(255,255,255,0.85) 0 2.4px,transparent 3.6px),radial-gradient(circle at 95% 59%,rgba(255,255,255,0.85) 0 2.4px,transparent 3.6px);background-size:420px 420px;animation:sbSn1 14s linear infinite;opacity:0.85}
@keyframes sbSn1{0%{transform:translate(0,0)}25%{transform:translate(-20px,105px)}50%{transform:translate(0,210px)}75%{transform:translate(20px,315px)}100%{transform:translate(0,420px)}}
.cq .sb-sn i:nth-child(3){position:absolute;left:-60px;right:-60px;top:-640px;bottom:0;background-image:radial-gradient(circle at 79% 11%,rgba(255,255,255,0.55) 0 3.8px,transparent 5.0px),radial-gradient(circle at 67% 55%,rgba(255,255,255,0.7) 0 3.8px,transparent 5.0px),radial-gradient(circle at 98% 45%,rgba(255,255,255,0.7) 0 3.8px,transparent 5.0px),radial-gradient(circle at 64% 55%,rgba(255,255,255,0.55) 0 3.8px,transparent 5.0px),radial-gradient(circle at 87% 11%,rgba(255,255,255,0.85) 0 3.8px,transparent 5.0px),radial-gradient(circle at 45% 90%,rgba(255,255,255,0.85) 0 3.8px,transparent 5.0px),radial-gradient(circle at 78% 65%,rgba(255,255,255,1) 0 3.8px,transparent 5.0px);background-size:640px 640px;animation:sbSn2 22s linear infinite;opacity:0.9;filter:blur(1.2px)}
@keyframes sbSn2{0%{transform:translate(0,0)}25%{transform:translate(26px,160px)}50%{transform:translate(0,320px)}75%{transform:translate(-26px,480px)}100%{transform:translate(0,640px)}}
.cqwide .cq .sb-room{display:none}.cqwide .cq .sb-tv{inset:0;left:0;top:0;width:100%;height:100%}.cqwide .cq .sb-gl{display:none}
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
  const top = () => '';   // 상단 'COUNTER-STRIKE ONLINE · DIRECTOR LIVE / 구간명' 줄은 표시하지 않음
  // 금빛 파티클 (천천히 떠오르며 반짝)
  const GOLD = '<div class="gp">' + Array.from({ length: 34 }, (_, i) => { const r = (n) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1; const sz = 3 + r(1) * 7, t = 9 + r(2) * 10; return '<i style="left:' + (r(3) * 100).toFixed(1) + '%;--s:' + sz.toFixed(1) + 'px;--t:' + t.toFixed(1) + 's;--dx:' + Math.round(-80 + r(4) * 160) + 'px;animation-delay:-' + (r(5) * t).toFixed(1) + 's"></i>'; }).join('') + '</div>';
  const LOGO = '<img class="clogo" src="' + IMG('cso_logo') + '" alt="">';
  // 카드: 뒷면(카스온라인 로고) → 클릭(공개) 하면 뒤집혀서 앞면
  // 카드 앞면 이펙트: 무기·캐릭터 뒤에서 빛나는 후광 · 회전 빛살 · 반짝이 + 공개 순간 번쩍 + 위로 훑는 빛
  const CFX = '<div class="cfx"><b class="ray"></b><b class="halo"></b><b class="core"></b><b class="flash"></b>' + Array.from({ length: 14 }, (_, i) => { const r = (n) => ((Math.sin(i * 33.7 + n * 7.1) * 9999) % 1 + 1) % 1; return '<i style="left:' + (8 + r(1) * 84).toFixed(0) + '%;top:' + (6 + r(2) * 70).toFixed(0) + '%;--s:' + (10 + r(3) * 16).toFixed(0) + 'px;--t:' + (1.4 + r(4) * 2).toFixed(2) + 's;--d:-' + (r(5) * 3).toFixed(2) + 's"></i>'; }).join('') + '</div>';
  const flip = (k, front, back, cls) => '<div class="flip ' + (cls || '') + '" data-s="' + k + '"><div class="fl"><div class="face back">' + (back || '') + '<div class="lat"></div>' + LOGO + '<b class="qm">?</b></div><div class="face front">' + CFX + front + '<b class="cshine"></b></div></div></div>';
  // 시계 (초침 한 바퀴)
  const CLOCK = '<svg class="clock" viewBox="-100 -100 200 200"><circle r="92" class="cf"/><circle r="84" class="cr"/>' + Array.from({ length: 60 }, (_, i) => '<line class="' + (i % 5 ? 'tk' : 'tk5') + '" x1="0" y1="' + (i % 5 ? -78 : -72) + '" x2="0" y2="-84" transform="rotate(' + i * 6 + ')"/>').join('') + '<line class="hh" x1="0" y1="8" x2="0" y2="-40" transform="rotate(300)"/><line class="mh" x1="0" y1="10" x2="0" y2="-62"/><g class="sh"><line x1="0" y1="16" x2="0" y2="-76"/><circle r="5"/></g><circle r="3" class="cc"/></svg>';
  // 망치 + 블록
  const HAMMER = '<div class="forge"><svg class="hammer" viewBox="0 0 200 200"><rect x="92" y="60" width="16" height="130" rx="6" fill="#7a4a24"/><rect x="92" y="60" width="16" height="130" rx="6" fill="url(#hw)" opacity=".5"/><rect x="40" y="22" width="120" height="50" rx="8" fill="#9aa3ad"/><rect x="40" y="22" width="120" height="14" rx="6" fill="#c9d0d7"/><rect x="150" y="26" width="18" height="42" rx="4" fill="#6c757e"/><defs><linearGradient id="hw"><stop offset="0" stop-color="#000"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient></defs></svg><div class="anvil"></div><div class="sparks">' + Array.from({ length: 10 }, (_, i) => '<i style="--a:' + (i * 36 - 90) + 'deg;--d:' + (60 + (i % 3) * 30) + 'px"></i>').join('') + '</div>' + [0, 1].map((p) => '<div class="blocks p' + p + '">' + Array.from({ length: 14 }, (_, i) => '<i style="animation-delay:' + (0.8 + i * 0.32 + p * 0.16).toFixed(2) + 's"></i>').join('') + '</div>').join('') + '</div>';
  const ALL_COUPONS = () => CUES.filter((c) => c.type === 'coupon' || c.type === 'coupon2');

  function html(cue, f, edits) {
    const T = top(cue);
    switch (cue.type) {
      case 'coupon': return T + '<div class="body"><div class="kick in">COUPON OPEN</div><div class="ticket in d1"><div class="l"><small>COUPON</small><b>' + esc((f.no || '').replace(/^\D*/, '#')) + '</b></div><div class="r"><div class="lab">쿠폰 코드</div><div class="code" style="font-size:' + codeFs(f.code, 1000, 92) + 'px">' + esc(f.code) + '</div>' + (f.reward ? '<div class="rew">' + esc(f.reward) + '</div>' : '') + '</div><div class="shine"></div></div>' + (cue.items ? '<div class="items">' + items(cue) + '</div>' : '') + '<div class="note in d5">' + esc(f.note) + '</div></div>';
      case 'coupon2': return T + '<div class="body"><div class="kick in">SPECIAL GIFT</div><div class="tickets">' + [1, 2].map((i) => '<div class="ticket in d' + i + '"><div class="l"><small>COUPON</small><b>' + esc((f['no' + i] || '').replace(/^\D*/, '#')) + '</b></div><div class="r"><div class="lab">쿠폰 코드</div><div class="code" style="font-size:' + codeFs(f['code' + i], cue.imgs ? 700 : 980, 74) + 'px">' + esc(f['code' + i]) + '</div><div class="rew">보상 · ' + esc(f['r' + i] || '') + '</div></div>' + (cue.imgs ? '<img class="wpi" src="' + IMG(cue.imgs[i - 1]) + '" alt="" onerror="this.remove()">' : '') + '<div class="shine"></div></div>').join('') + '</div><div class="note in d3">' + esc(f.note) + '</div></div>';
      case 'notice': return T + '<div class="body"><div class="kick in">' + esc(f.kicker) + '</div><h2 class="in d1">' + esc(f.head) + '</h2><div class="badgeRow in d2">' + (cue.img ? '<img class="spin" src="' + IMG(cue.img) + '" alt="">' : '<div class="stat big1">' + numSpan(f.big) + '<span class="u">' + esc(f.unit) + '</span></div>') + '</div><div class="sub in d3">' + esc(f.sub) + '</div><div class="note in d4">' + esc(f.period) + '</div></div>';
      case 'agenda': return T + '<div class="body"><div class="kick in">TODAY\'S PROGRAM</div><h2 class="in d1">' + esc(f.head) + '</h2><div class="agv">' + [1, 2, 3, 4].map((i) => '<div class="it" style="animation-delay:' + (0.5 + i * 0.28).toFixed(2) + 's"><span class="no">0' + i + '</span><span class="t">' + esc(f['i' + i]) + '</span></div>').join('') + '</div></div>';
      case 'schedule': return T + '<div class="body"><div class="kick in">NOTICE</div><h2 class="in d1">' + esc(f.head) + '</h2><div class="sub in d2">' + esc(f.s1) + ' 종료일 변경</div><div class="sched in d3"><span class="old">' + esc(f.from) + '</span><span class="arr">→</span><span class="new">' + esc(f.to) + '</span></div><div class="rule in d4"></div><div class="sub in d4">' + esc(f.note1) + '</div><div class="note in d5">' + esc(f.note2) + '</div></div>';
      case 'clock': return T + '<div class="body clockb">' + CLOCK + '<div class="kick in" style="animation-delay:3.1s">2026 RECAP</div><h2 class="in" style="animation-delay:3.2s">' + esc(f.head) + '</h2><div class="ptime in" style="animation-delay:3.6s">' + numFit(f.v1, 1150, 250).replace('<span class="num"', '<span class="num" data-delay="3600"') + '<span class="u">' + esc(f.u1) + '</span></div><div class="psub in" style="animation-delay:4.4s">' + [2, 3].map((i) => '<span><b>' + esc(f['v' + i]) + '</b>' + esc(f['u' + i]) + '</span>').join('<i>·</i>') + '</div></div>';
      case 'maps': return T + '<div class="body mapsb">' + HAMMER + '<div class="kick in">2026 RECAP</div><h2 class="in d1">' + esc(f.head) + '</h2><div class="ptime in" style="animation-delay:1.2s">' + numFit(f.v, 900, 250).replace('<span class="num"', '<span class="num" data-delay="1200"') + '<span class="u">' + esc(f.u) + '</span></div><div class="sub in" style="animation-delay:1.8s">' + esc(f.sub) + '</div></div>';
      case 'stat1': return T + '<div class="body"><div class="kick in">2026 RECAP</div><h2 class="in d1">' + esc(f.head) + '</h2><div class="stats in d2"><div class="stat big1">' + numFit(f.v, 1100, 330) + '<span class="u">' + esc(f.u) + '</span></div></div><div class="sub in d3">' + esc(f.sub) + '</div></div>';
      case 'rank': { const ord = [2, 1, 3]; return T + '<div class="body"><div class="kick in">2026 RECAP · QUIZ</div><h2 class="in d1">' + esc(f.head) + '</h2><div class="sub in d2 quizq">' + esc(f.quiz || '') + '</div><div class="podium">' + ord.map((r) => flip(4 - r, '<span class="rk">' + r + '<small>위</small></span><span class="mn">' + esc(f['n' + r]) + '</span>' + (f['p' + r] ? '<span class="mp">' + esc(f['p' + r]) + '</span>' : ''), '<span class="rk b">' + r + '<small>위</small></span>', 'mode r' + r + ' in d' + (r + 2))).join('') + '</div></div>'; }
      case 'versus': {
        const a = +String(f.v1).replace(/\D/g, '') || 0, b = +String(f.v2).replace(/\D/g, '') || 0, mx = Math.max(a, b, 1), N = 34;
        const col = (v, i) => { const n = Math.max(1, Math.round(v / mx * N)); return '<div class="stack s' + i + '">' + Array.from({ length: n }, (_, k) => '<i style="--k:' + k + '"></i>').join('') + '</div>'; };
        const side = (i, v) => '<div class="side sd' + i + ((i === 1 ? a >= b : b > a) ? ' win' : ' lose') + '">' + col(v, i) + (cue.imgs ? '<img class="who" src="' + IMG(cue.imgs[i - 1]) + '" alt="">' : '') + '<div class="sl"><b>' + esc(f['l' + i]) + '</b><small>' + esc(f['s' + i]) + '</small><span class="sv" data-s="1">' + esc(f['v' + i]) + '</span></div></div>';
        return T + '<div class="body vsbody"><div class="kick in">2026 RECAP · QUIZ</div><h2 class="in d1">' + esc(f.head) + '</h2><div class="arena in d2">' + side(1, a) + '<div class="vmid"><span class="vsx">VS</span><span class="qz" data-s="-1">' + esc(f.quiz || '') + '</span><span class="wn" data-s="1">' + esc(f.win || '') + '</span></div>' + side(2, b) + '</div></div>';
      }
      case 'duo': return T + '<div class="body duo"><div class="kick in">' + esc(f.kick || '2026 RECAP') + '</div><h2 class="in d1">' + esc(f.head) + '</h2><div class="cards">' + [1, 2].map((i) => flip(i, (cue.imgs ? '<img class="bust" src="' + IMG(cue.imgs[i - 1]) + '" alt="">' : '') + '<div class="cap"><div class="lab">' + esc(f['l' + i]) + '</div><div class="nm">' + esc(f['n' + i]) + '</div></div>', '<span class="bl">' + esc(f['l' + i]) + '</span>', 'cls in d' + (i + 1))).join('') + '</div></div>';
      case 'grid4': return T + '<div class="body"><div class="kick in">2026 RECAP</div><h2 class="in d1">' + esc(f.head) + '</h2><div class="cards g4">' + [1, 2, 3, 4].map((i) => flip(5 - i, (cue.imgs ? '<div class="wimg"><img src="' + IMG(cue.imgs[i - 1]) + '" alt=""></div>' : '') + '<div class="lab">' + esc(f['c' + i]) + '</div><div class="nm">' + esc(f['w' + i]) + '</div>', '<span class="bl">' + esc(f['c' + i]) + '</span>', 'wpn in d' + (i + 1))).join('') + '</div>' + (f.sub ? '<div class="note in d5">' + esc(f.sub) + '</div>' : '') + '</div>';
      case 'medals': return T + '<div class="body"><div class="kick in">SPECIAL MEDAL</div><h2 class="in d1">' + esc(f.head) + '</h2><div class="cards" style="gap:200px">' + [1, 2].map((i) => '<div class="mimg in d' + (i + 1) + '">' + (cue.imgs ? '<img src="' + IMG(cue.imgs[i - 1]) + '" alt="">' : '') + '<b>' + esc(f['m' + i]) + '<small>주년 훈장</small></b></div>').join('') + '</div><div class="sub in d4">' + esc(f.sub) + '</div></div>';
      case 'qa': {
        const qs = CUES.filter((c) => c.type === 'qa'), k = qs.indexOf(cue);
        return T + '<div class="qbg">Q</div><div class="body"><div class="kick in">DIRECTOR Q&amp;A</div><div class="qa in d1"><div class="qn">' + esc(f.no) + '</div><div class="qbox"><div class="qt">' + esc(f.q) + '</div>' + (f.who ? '<div class="qw">' + esc(f.who) + '</div>' : '') + '</div></div></div>';
      }
      case 'standby': return '<div class="sb"><div class="sb-room"></div><div class="sb-tv"><div class="sb-ph" style="background-image:url(' + IMG(cue.img) + ')"></div><div class="sb-lt"><u></u><b style="left:60%;top:83%;width:149px;height:149px;background:radial-gradient(circle,rgba(150,190,255,.55),rgba(150,190,255,0) 70%);animation-duration:6.3s;animation-delay:-5.1s"></b><b style="left:27%;top:59%;width:142px;height:142px;background:radial-gradient(circle,rgba(200,160,255,.55),rgba(200,160,255,0) 70%);animation-duration:6.4s;animation-delay:-3.7s"></b><b style="left:26%;top:54%;width:97px;height:97px;background:radial-gradient(circle,rgba(255,140,190,.55),rgba(255,140,190,0) 70%);animation-duration:4.7s;animation-delay:-3.2s"></b><b style="left:91%;top:88%;width:45px;height:45px;background:radial-gradient(circle,rgba(200,160,255,.55),rgba(200,160,255,0) 70%);animation-duration:8.9s;animation-delay:-5.8s"></b><b style="left:86%;top:87%;width:123px;height:123px;background:radial-gradient(circle,rgba(255,170,90,.55),rgba(255,170,90,0) 70%);animation-duration:7.1s;animation-delay:-5.0s"></b><b style="left:11%;top:51%;width:44px;height:44px;background:radial-gradient(circle,rgba(255,170,90,.55),rgba(255,170,90,0) 70%);animation-duration:8.4s;animation-delay:-3.6s"></b><b style="left:62%;top:68%;width:96px;height:96px;background:radial-gradient(circle,rgba(200,160,255,.55),rgba(200,160,255,0) 70%);animation-duration:8.2s;animation-delay:-3.1s"></b><b style="left:84%;top:66%;width:103px;height:103px;background:radial-gradient(circle,rgba(255,205,120,.55),rgba(255,205,120,0) 70%);animation-duration:7.3s;animation-delay:-2.7s"></b><b style="left:38%;top:74%;width:110px;height:110px;background:radial-gradient(circle,rgba(255,205,120,.55),rgba(255,205,120,0) 70%);animation-duration:7.5s;animation-delay:-1.9s"></b><b style="left:32%;top:80%;width:76px;height:76px;background:radial-gradient(circle,rgba(255,205,120,.55),rgba(255,205,120,0) 70%);animation-duration:4.4s;animation-delay:-4.6s"></b><b style="left:54%;top:54%;width:148px;height:148px;background:radial-gradient(circle,rgba(255,140,190,.55),rgba(255,140,190,0) 70%);animation-duration:5.9s;animation-delay:-5.7s"></b><b style="left:90%;top:48%;width:67px;height:67px;background:radial-gradient(circle,rgba(255,170,90,.55),rgba(255,170,90,0) 70%);animation-duration:8.6s;animation-delay:-0.3s"></b><b style="left:51%;top:73%;width:93px;height:93px;background:radial-gradient(circle,rgba(255,205,120,.55),rgba(255,205,120,0) 70%);animation-duration:6.8s;animation-delay:-1.2s"></b><b style="left:89%;top:65%;width:83px;height:83px;background:radial-gradient(circle,rgba(255,205,120,.55),rgba(255,205,120,0) 70%);animation-duration:5.6s;animation-delay:-0.1s"></b><b style="left:55%;top:55%;width:57px;height:57px;background:radial-gradient(circle,rgba(255,170,90,.55),rgba(255,170,90,0) 70%);animation-duration:7.5s;animation-delay:-0.1s"></b><b style="left:62%;top:79%;width:62px;height:62px;background:radial-gradient(circle,rgba(255,230,170,.55),rgba(255,230,170,0) 70%);animation-duration:6.8s;animation-delay:-2.7s"></b><i></i></div><div class="sb-sn"><i></i><i></i><i></i></div><i class="sb-gl"></i></div></div>';
      case 'qatitle': return T + '<div class="body qat"><div class="qbig"><span class="q1">Q</span><span class="amp">&amp;</span><span class="q2">A</span></div><div class="kick in" style="animation-delay:1.1s">' + esc(f.kick) + '</div><h2 class="in" style="animation-delay:1.25s;font-size:110px">' + esc(f.head) + '</h2><div class="rule in" style="animation-delay:1.5s;width:620px"></div><div class="sub in" style="animation-delay:1.7s">' + esc(f.sub) + '</div></div>';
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
      const dec = (el.dataset.count.split('.')[1] || '').length, t0 = performance.now() + (+el.dataset.delay || 0), D = 1800;
      const fmt = (v) => v.toLocaleString('ko-KR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
      const step = (t) => { const p = Math.max(0, Math.min(1, (t - t0) / D)), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(target * e); if (p < 1 && el.isConnected) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  }

  /* ---------- 영상 재생 ----------
     cs = { id, n, play: 'play'|'pause', pos, at, mins }
     시계 맞추기 없음: 명령을 받으면 그 자리에서 바로 처리
       시작 / 처음부터 → 영상 맨 처음부터 재생 · 일시정지 → 그 자리에서 멈춤
       계속 → 멈춘 자리부터 이어서 · 정지 → 맨 처음으로 돌리고 멈춤
     타이머 30분처럼 파일이 2개면 첫 파일이 끝나는 순간 다음 파일로 이어서 재생 */
  // 브라우저가 소리 자동재생을 막았을 때 화면 구석에 안내 (클릭 한 번이면 소리 켜짐)
  function hint(on) {
    let h = document.getElementById('bwSoundHint');
    if (!on) { if (h) h.remove(); return; }
    if (h) return;
    h = document.createElement('div'); h.id = 'bwSoundHint';
    h.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99998;padding:14px 26px;border-radius:12px;background:rgba(0,0,0,.85);color:#ffe2a6;font:700 22px "Noto Sans KR",sans-serif;border:2px solid #d9b36c;cursor:pointer;white-space:nowrap';
    h.textContent = '🔇 화면을 한 번 클릭하면 영상 소리가 켜져요';
    document.body.appendChild(h);
  }
  function Player(box, opts) {
    // 소리: 관리자 "영상 소리" 에서 고른 화면(OAP · 메인 LED · 관리자 PC) 한 곳에서만 나옴
    const ROLE = (opts && opts.role) || ((/[?&]out=(\w+)/.exec(location.search) || [])[1] || 'main');
    let audioOn = false, vol = 1;
    // 영상 2개를 번갈아 써서, 파일이 나뉜 영상(타이머 등)도 끊김 없이 다음 파일로 이어짐
    const mk = () => { const v = document.createElement('video'); v.muted = true; v.setAttribute('muted', ''); v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.style.transition = 'opacity .15s'; box.appendChild(v); return v; };
    const vs = [mk(), mk()]; let a = 0; vs[1].style.opacity = '0';
    const cur = () => vs[a], nxt = () => vs[1 - a];
    let key = null, segs = [], idx = 0, wantPlay = false, prepped = -1, dead = false, fo = null;
    const missing = () => { if (box.querySelector('.vmiss')) return; if (opts && opts.poster) { box.style.background = '#000 url(' + opts.poster + ') 50% 50%/cover no-repeat'; vs.forEach((v) => { v.style.display = 'none'; }); return; } const m = document.createElement('div'); m.className = 'vmiss'; m.innerHTML = '<span style="font-family:Bebas Neue,sans-serif;font-size:120px;letter-spacing:.1em;color:#ffe2a6">' + esc((opts && opts.label) || '') + '</span><small>영상 준비 중</small>'; box.appendChild(m); };
    vs.forEach((v) => v.addEventListener('error', () => { if (v === cur()) missing(); }));
    function applyAudio() { if (dead) return; vs.forEach((v) => { v.volume = vol; v.muted = v === cur() ? !audioOn : true; }); }
    // 다음 큐로 넘어갈 때: 소리를 서서히 줄이고 완전히 멈춤 (떼어낸 영상이 다시 재생되며 소리가 겹치는 것도 막음)
    function fadeOut(ms) {
      if (dead) return; dead = true; const v0 = vol, t0 = Date.now(); clearInterval(fo);
      fo = setInterval(() => { const p = Math.min(1, (Date.now() - t0) / ms); vs.forEach((v) => { v.volume = Math.max(0, v0 * (1 - p)); }); if (p >= 1) { clearInterval(fo); clearInterval(wd); wantPlay = false; vs.forEach((v) => { v.pause(); v.muted = true; v.removeAttribute('src'); try { v.load(); } catch (e) { } }); } }, 40);
    }
    const go = () => {
      if (!wantPlay || dead) return; const v = cur(); if (!v.isConnected) return; applyAudio();
      v.play().then(() => { if (audioOn) hint(false); }).catch(() => {
        if (!v.muted) { v.muted = true; hint(true); v.play().catch(() => { }); }          // 소리 허용 전이면 음소거로라도 재생 + 안내
        else setTimeout(() => { if (wantPlay && v.paused) v.play().catch(() => { }); }, 800);
      });
    };
    const unlock = () => { if (audioOn && cur().muted) { hint(false); go(); } };
    window.addEventListener('pointerdown', unlock); window.addEventListener('keydown', unlock);
    function setSrc(v, s, cb) {
      const abs = new URL(s.src, location.href).href;
      if (v.src !== abs) { v.src = s.src; v.addEventListener('loadedmetadata', function once() { v.removeEventListener('loadedmetadata', once); try { v.currentTime = s.from || 0; } catch (e) { } if (cb) cb(); }); }
      else { try { v.currentTime = s.from || 0; } catch (e) { } if (cb) cb(); }
    }
    function load(i) { idx = i; prepped = -1; const s = segs[i]; if (!s) return; nxt().pause(); nxt().style.opacity = '0'; cur().style.opacity = '1'; setSrc(cur(), s, go); }
    // 끝나기 몇 초 전에 다음 파일을 미리 불러두었다가, 끝나는 순간 바로 바꿈
    vs.forEach((v) => v.addEventListener('timeupdate', () => {
      if (v !== cur() || !wantPlay || idx >= segs.length - 1 || prepped === idx + 1) return;
      if (isFinite(v.duration) && v.duration - v.currentTime < 5) { prepped = idx + 1; setSrc(nxt(), segs[idx + 1]); }
    }));
    vs.forEach((v) => v.addEventListener('ended', () => {
      if (v !== cur() || !wantPlay || idx >= segs.length - 1) return;
      if (prepped === idx + 1) { a = 1 - a; idx++; prepped = -1; cur().style.opacity = '1'; v.style.opacity = '0'; go(); v.pause(); }
      else load(idx + 1);
    }));
    // 끊김 방지: 재생 중인데 멈춰 있거나(일시정지/버퍼 멈춤) 6초 넘게 시간이 안 가면 그 자리에서 다시 불러와 이어서 재생
    let wdT = -1, wdN = 0;
    const wd = setInterval(() => {
      const v = cur(); if (!v.isConnected) { clearInterval(wd); return; }
      if (!wantPlay || v.ended || !v.src) { wdN = 0; return; }
      if (v.paused) { go(); return; }
      if (Math.abs(v.currentTime - wdT) < 0.05) wdN++; else { wdN = 0; wdT = v.currentTime; }
      if (wdN >= 3) { wdN = 0; const t = v.currentTime, src = v.src; v.removeAttribute('src'); v.load(); v.src = src; v.addEventListener('loadedmetadata', function once() { v.removeEventListener('loadedmetadata', once); try { v.currentTime = t; } catch (e) { } go(); }); }
    }, 2000);
    vs.forEach((v) => v.addEventListener('pause', () => { if (wantPlay && !dead && v.isConnected && !v.ended && v === cur()) setTimeout(() => { if (wantPlay && v.paused && !v.ended && v === cur()) go(); }, 300); }));
    function set(cue, cs, audio) {
      cs = cs || {}; if (dead) return;
      const on = audio ? audio.out === ROLE : false, nv = Math.max(0, Math.min(1, (audio && audio.vol != null ? audio.vol / 100 : 1) * (audio && audio.cueVol != null ? audio.cueVol / 100 : 1)));   // 전체 볼륨 × 영상별 볼륨
      if (on !== audioOn || nv !== vol) { audioOn = on; vol = nv; applyAudio(); if (!on) hint(false); else if (wantPlay) go(); }
      const k = cs.n + '|' + cs.play + '|' + cs.pos + '|' + cs.at + '|' + (cs.mins || '');
      if (k === key) return;
      const first = key === null; key = k;
      segs = segsOf(cue, cs);
      if (cs.play === 'play') {
        wantPlay = true;
        if (!first && (+cs.pos || 0) > 0 && cur().src) go();   // 계속: 멈춘 자리부터
        else load(0);                                           // 시작 / 처음부터 (중간에 연 화면도 처음부터)
      } else {
        wantPlay = false; vs.forEach((v) => v.pause());
        if (!(+cs.pos > 0)) load(0);                            // 정지: 처음으로 돌려놓고 멈춤
        else if (first) load(0);
      }
    }
    return { set, fadeOut, el: vs[0] };
  }

  const NAMES = [{ en: 'DIRECTOR', ico: 'D', role: '카스온라인 디렉터', name: '최진혁' }, { en: 'CHANNEL', ico: 'H', role: '카스온라인 채널지기', name: '해달' }];
  // 하단 LED용 쿠폰 (위쪽 290px 안에 배치)
  function htmlBottom(cue, f) {
    const no = (v) => esc((v || '').replace(/^\D*/, '#'));
    if (cue.bottom === 'names') {
      // 출연자 네임태그: 하단 LED 왼쪽 = 디렉터 · 오른쪽 = 해달 (가운데 로고는 비워 둠)
      return NAMES.map((p, i) => '<div class="row name in d' + (i + 1) + '" style="left:' + (i ? 1230 : 150) + 'px"><div class="rl">' + esc(p.role) + '</div><div class="nmk">' + esc(p.name) + '</div><div class="shine"></div></div>').join('');
    }
    if (cue.type === 'qa') {
      // 하단 LED 문구: qb ( | = 줄바꿈 ) · 가장 긴 줄에 맞춰 글자를 최대한 크게
      const lines = String(f.qb || f.q || '').split('|').map((x) => x.trim()).filter(Boolean);
      const longest = Math.max(1, ...lines.map((x) => x.length));
      const fs = 94;   // 모든 질문 같은 크기 (가장 긴 Q2 기준)
      return '<div class="row qrow in"><div class="l"><small>Q&amp;A</small><b>' + esc(f.no) + '</b></div><div class="c"><div class="qtx" style="font-size:' + fs + 'px">' + lines.map(esc).join('<br>') + '</div></div><div class="shine"></div></div>';
    }
    if (cue.type === 'coupon') {
      const its = (cue.items || []).map((it) => '<div class="it"><img src="' + IMG(it[0]) + '" alt=""><span>× ' + it[2] + '</span></div>').join('');
      const iw = (cue.items || []).reduce((a, it) => a + (/^exp/.test(it[0]) ? 240 : 150), 0);
      const w = 1872 - 250 - 70 - iw;
      return '<div class="row in"><div class="l"><small>COUPON</small><b>' + no(f.no) + '</b></div><div class="c"><div class="lab">쿠폰 코드</div><div class="code" style="font-size:' + codeFs(f.code, w, 130) + 'px">' + esc(f.code) + '</div>' + (f.reward ? '<div class="rew">' + esc(f.reward) + '</div>' : '') + '<div class="bn">' + esc(f.note) + '</div></div>' + (its ? '<div class="its">' + its + '</div>' : '') + '<div class="shine"></div></div>';
    }
    return [1, 2].map((i) => '<div class="row two in"><div class="l"><small>COUPON</small><b>' + no(f['no' + i]) + '</b></div><div class="c"><div class="code" style="font-size:' + codeFs(f['code' + i], cue.imgs ? 820 : 1100, 96) + 'px">' + esc(f['code' + i]) + '</div></div>' + (cue.imgs ? '<img class="wpi" src="' + IMG(cue.imgs[i - 1]) + '" alt="" onerror="this.remove()">' : '') + '<div class="c" style="flex:none;padding-right:40px;align-items:flex-end;text-align:right"><div class="rew">' + esc(f['r' + i] || '') + '</div><div class="bn">' + esc(f.note) + '</div></div><div class="shine"></div></div>').join('');
  }
  function mountBottom(host) {
    ensureCss();
    let curKey = null, cur = null;
    function show(state) {
      const cs = state && state.cue, cue = cs && cs.id ? find(cs.id) : null;
      const ok = cue && (cue.type === 'coupon' || cue.type === 'coupon2' || cue.type === 'qa' || cue.bottom === 'names');   // 오프닝 대기 화면: 출연자 이름 카드   // 쿠폰 · Q&A 질문은 하단 LED에도
      if (!ok) { if (cur) { const old = cur; old.style.opacity = '0'; setTimeout(() => old.remove(), 700); cur = null; curKey = null; } return false; }
      const f = fieldsOf(cue, state.cueEdits), key = cue.id + '|' + cs.n + '|' + JSON.stringify(f);
      if (key === curKey) return true;
      curKey = key;
      const el = document.createElement('div'); el.className = 'cqb' + (cue.type === 'coupon2' ? ' two' : '');
      el.style.cssText = 'opacity:0;transition:opacity .6s'; el.innerHTML = htmlBottom(cue, f);
      host.appendChild(el); requestAnimationFrame(() => { el.style.opacity = '1'; });
      // 질문 글자: 칸에 꽉 차도록 실제 폭을 재서 최대한 크게
      const qt = el.querySelector('.qtx');
      if (qt) {
        const fit = () => { const box = qt.parentElement; let fs = 150; qt.style.fontSize = fs + 'px'; while (fs > 40 && (qt.scrollWidth > box.clientWidth - 40 || qt.offsetHeight > 266)) { fs -= 2; qt.style.fontSize = fs + 'px'; } };
        // 글자 크기는 모든 질문 94px로 통일 (넘칠 때만 줄임)
        const shrink = () => { const box = qt.parentElement; let fs = 94; qt.style.fontSize = fs + 'px'; while (fs > 40 && qt.scrollWidth > box.clientWidth - 30) { fs -= 2; qt.style.fontSize = fs + 'px'; } };
        shrink(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(shrink); setTimeout(shrink, 600);
      }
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
    // 배경음악 (엔딩 등): '영상 소리 나오는 곳'으로 고른 화면에서만 · 반복 재생 · 큐가 바뀌면 서서히 꺼짐
    const ROLE = opts.role || ((/[?&]out=(\w+)/.exec(location.search) || [])[1] || 'main');
    let bgm = null, bgmSrc = '', bgmFade = null;
    function fadeTo(a, to, ms, done) { clearInterval(a._f); const from = a.volume, t0 = Date.now(); a._f = setInterval(() => { const p = Math.min(1, (Date.now() - t0) / ms); a.volume = Math.max(0, Math.min(1, from + (to - from) * p)); if (p >= 1) { clearInterval(a._f); if (done) done(); } }, 50); }
    window.__bgmState = () => (bgm ? { src: bgmSrc, paused: bgm.paused, vol: +bgm.volume.toFixed(2), t: +bgm.currentTime.toFixed(1) } : null);   // 점검용
    let bgmLastId = null, bgmBlock = false;
    function bgmSet(cue, state) {
      const id = cue ? cue.id : null;
      if (id !== bgmLastId) { bgmBlock = !!(cue && bgmLastId && CUES.indexOf(cue) < CUES.indexOf(find(bgmLastId))); bgmLastId = id; }   // 이전으로 돌아오면 BGM 멈춤
      if (bgmBlock) cue = null;
      const au = Object.assign({ out: 'oap', vol: 100 }, (state && state.audio) || {});
      const want = cue && cue.bgm && au.out === ROLE && !opts.posterOnly ? cue.bgm : '';
      const vol = Math.max(0, Math.min(1, au.vol / 100));
      if (want && want === bgmSrc && bgm) { if (!bgm.paused) fadeTo(bgm, vol, 400); return; }
      if (bgm) { const old = bgm; fadeTo(old, 0, 1500, () => { old.pause(); old.removeAttribute('src'); }); bgm = null; bgmSrc = ''; }
      if (!want) return;
      bgm = new Audio(want); bgm.loop = true; bgm.volume = 0; bgmSrc = want;
      const a = bgm, go = () => a.play().then(() => { hint(false); fadeTo(a, vol, 1500); }).catch(() => { hint(true); });
      go();
      const unlock = () => { if (a === bgm && a.paused) go(); };
      window.addEventListener('pointerdown', unlock); window.addEventListener('keydown', unlock);
    }
    // 이 PC에 영상 파일을 넣거나 지우면 지금 나오는 영상을 새 파일로 다시 시작
    window.addEventListener('bwmedia', () => { if (cur && cur.classList.contains('vid') && lastSt) { const old = cur; if (old._player) old._player.fadeOut(1); old.remove(); cur = null; player = null; curKey = null; show(lastSt); } });
    function show(state) {
      lastSt = state;
      const cs = state && state.cue;
      const cue = cs && cs.id ? find(cs.id) : null;
      bgmSet(cue, state);
      if (!cue) { if (cur) { const old = cur; if (old._player) old._player.fadeOut(650); old.style.transition = 'opacity .6s'; old.style.opacity = '0'; setTimeout(() => old.remove(), 700); cur = null; player = null; curKey = null; } return false; }
      const f = fieldsOf(cue, state.cueEdits);
      const isVid = cue.type === 'video' || cue.type === 'timer';
      const key = cue.id + '|' + cs.n + (isVid ? '' : '|' + JSON.stringify(f));
      const stepNow = Math.max(0, Math.min(cue.steps || 0, +cs.step || 0));
      if (key !== curKey) {
        const keepPlayer = isVid && cur && cur.dataset.id === cue.id && player;   // 같은 영상의 재생/정지만 바뀐 경우 화면은 그대로
        if (!keepPlayer) {
          const el = document.createElement('div'); el.className = 'cq' + (isVid ? ' vid' : '') + (cue.type === 'standby' ? ' standby' : ''); el.dataset.id = cue.id; el.dataset.type = cue.type;
          el.style.opacity = '0'; el.style.transition = 'opacity .6s';
          if (isVid) {
            if (opts.posterOnly) { el.style.background = '#000 url(' + (cue.type === 'timer' ? POSTER_TIMER : (cue.poster || '')) + ') 50% 50%/cover no-repeat'; player = null; }
            else player = Player(el, Object.assign({}, opts, { label: f.label || cue.title, poster: cue.type === 'timer' ? POSTER_TIMER : '' }));
          } else { el.innerHTML = '<div class="glow"></div>' + GOLD + html(cue, f, state.cueEdits); player = null; }
          el._player = player;
          const dissolve = cue.type === 'standby' || (cur && cur.dataset.type === 'standby');   // 대기 화면 들어가고 나올 때는 디졸브
          if (cur && cur._player) cur._player.fadeOut(dissolve ? 1400 : 950);                 // 영상 소리는 페이드 아웃으로 끊김
          if (dissolve) el.style.transition = 'opacity 1.4s ease';
          if (cur && !opts.noCurtain && !dissolve) {
            // 큐 사이 전환: 벨벳 커튼이 가운데로 닫혔다가 열리면서 새 화면
            const old = cur; el.style.transition = 'none'; el.style.opacity = '0'; host.appendChild(el);
            const ct = document.createElement('div'); ct.className = 'cqcurtain'; ct.innerHTML = '<i class="l"></i><i class="r"></i>'; host.appendChild(ct);
            void ct.offsetWidth;                                   // 열린 상태를 먼저 그려야 닫히는 모션이 보임
            requestAnimationFrame(() => requestAnimationFrame(() => ct.classList.add('close')));   // ① 닫힘 0.9초
            setTimeout(() => { old.remove(); el.style.opacity = '1'; }, 1000);                    // 닫힌 동안 화면 교체
            setTimeout(() => { ct.classList.remove('close'); ct.classList.add('open'); }, 1800);  // ② 0.8초 기다렸다 ③ 열림 1초
            setTimeout(() => ct.remove(), 3000);
          } else {
            host.appendChild(el);
            requestAnimationFrame(() => { el.style.opacity = '1'; });
            if (cur) { const old = cur; if (dissolve) old.style.transition = 'opacity 1.4s ease'; old.style.opacity = '0'; setTimeout(() => old.remove(), dissolve ? 1500 : 700); }
          }
          cur = el;
          if (!isVid) countUp(el);
        }
        curKey = key;
      }
      if (player) { const cv = (state.cueVol || {})[cue.id]; player.set(cue, cs, Object.assign({ out: 'oap', vol: 100 }, state.audio || {}, { cueVol: cv != null ? cv : (cue.vol != null ? cue.vol : 100) })); }
      if (cur && !isVid) applyStep(cur, stepNow);
      return true;
    }
    return { show };
  }
  // 클릭 공개 단계: data-s="k" 는 단계 k 부터 보임(.rv), data-s="-1" 은 공개 전에만 보임
  function applyStep(el, step) {
    if (el._step === step) return; el._step = step;
    el.dataset.step = step;
    el.querySelectorAll('[data-s]').forEach((e) => { const k = +e.dataset.s; e.classList.toggle('rv', k < 0 ? step === 0 : step >= k); });
    el.classList.toggle('done', step > 0);
  }

  // 정적 HTML (디자인 아트보드 미리보기용)
  const markRv = (h, step) => h.replace(/class="([^"]*)" data-s="(-?\d+)"/g, (m, c, k) => 'class="' + c + (((+k < 0) ? step === 0 : step >= +k) ? ' rv' : '') + '" data-s="' + k + '"');
  function renderStatic(id, step) { const cue = find(id); step = step || 0; return markRv('<div class="cq' + (step > 0 ? ' done' : '') + '" data-step="' + step + '"><div class="glow"></div>' + GOLD + html(cue, fieldsOf(cue, {}), {}) + '</div>', step); }
  function renderBottomStatic(id) { const cue = find(id); return '<div class="cqb' + (cue.type === 'coupon2' ? ' two' : '') + '">' + htmlBottom(cue, fieldsOf(cue, {})) + '</div>'; }
  /* ---------- 다음 · 이전 (관리자 방송 큐 · 관리자 아래 큰 버튼 · 태블릿이 모두 같은 규칙) ----------
     다음: 카드 공개가 남았으면 한 장 공개 → 다 공개되면 다음 큐
     이전: 공개한 카드가 있으면 마지막 한 장만 다시 덮기 → 없으면 이전 큐 */
  /* 카메라 — CSO_라이브_방송_화면_큐시트.xlsx 기준
     O=OAP  F=메인 정면  W=메인 풀샷  D=클로즈업(디렉터)  H=클로즈업(해달)
     배열 = 그 큐가 나가는 동안의 카메라 순서 · steps = 카드 공개 단계별 카메라 */
  const CAMMAP = {
    timer: ['O'], wait0: ['D', 'H', 'F'], c1: ['O'], badge: ['O'], agenda: ['W', 'F'],
    miho: ['W'], season: ['O', 'F'], c2: ['O', 'F'], play: ['O'], modes: ['O'], zk: ['O'], classes: ['O'],
    favs: { steps: [['O', 'D', 'O'], ['O', 'H', 'O'], ['O', 'F']] },
    weapons: ['O'], maps: ['O', 'F'], medals: ['O', 'F', 'W'],
    c3: ['O', 'F'], roadmap: ['O'], wait1: ['F'],
    c4: ['O', 'F'], qlist: ['F'], q1: ['O', 'F'], q2: ['O', 'F'], q3: ['O', 'F'], q4: ['O', 'F'], q5: ['O', 'F'], q6: ['O', 'F'], q7: ['O', 'F'],
    live: ['W', 'F'], c56: ['O'], wait2: ['F', 'W'], summary: ['O'], ending: ['O']
  };
  const CAMS = {   // 색 = 큐시트 '추천 화면' 칸 색
    O: { name: 'OAP', sub: '', c: '#FFF2B3' }, F: { name: '메인 정면', sub: '', c: '#BDD7EE' }, W: { name: '메인 풀샷', sub: '', c: '#F4B6C2' },
    D: { name: '클로즈업', sub: '디렉터', c: '#C6E0B4' }, H: { name: '클로즈업', sub: '해달', c: '#D9C3E9' }
  };
  const camLabel = (k) => (CAMS[k] ? CAMS[k].name + (CAMS[k].sub ? ' ' + CAMS[k].sub : '') : '');
  // 한 큐 안의 진행 칸: 카드 공개 단계 × 카메라 전환
  function beats(cue) {
    const m = CAMMAP[cue.id] || ['O'], steps = cue.steps || 0, out = [];
    if (m.steps) m.steps.forEach((l, st) => l.forEach((k, i) => out.push({ step: st, cam: i, k })));
    else for (let st = 0; st <= steps; st++) (st < steps ? [m[0]] : m).forEach((k, i) => out.push({ step: st, cam: i, k }));
    return out;
  }
  function beatIdx(cue, c) {
    const b = beats(cue), st = +c.step || 0, cm = +c.cam || 0;
    let i = b.findIndex((x) => x.step === st && x.cam === cm); if (i < 0) i = b.findIndex((x) => x.step === st);
    return Math.max(0, i);
  }
  function camOf(state) { const c = state && state.cue, cue = c && find(c.id); if (!cue) return null; return beats(cue)[beatIdx(cue, c)].k; }
  function newCue(cue, prev, mins) { const isVid = cue.type === 'video' || cue.type === 'timer'; return Object.assign({ id: cue.id, n: ((prev || {}).n || 0) + 1, play: isVid ? 'play' : 'show', pos: 0, at: Date.now(), step: 0, cam: 0 }, cue.type === 'timer' ? { mins: mins || 10 } : {}); }
  /* 다음: 같은 큐 안의 다음 칸(카메라 전환 / 카드 한 장 공개) → 없으면 다음 큐
     이전: 같은 큐 안의 이전 칸(카메라 되돌림 / 카드 한 장 다시 덮기) → 없으면 이전 큐의 마지막 칸 */
  function nav(state, d) {
    const c = state && state.cue, cue = c && find(c.id), mins = (state && state.timerMins) || 10;
    if (cue) {
      const b = beats(cue), i = beatIdx(cue, c), j = i + d;
      if (j >= 0 && j < b.length) {
        const nb = b[j], stNow = +c.step || 0;
        const label = nb.step !== stNow ? (d > 0 ? cue.title + ' · ' + nb.step + '/' + cue.steps + ' 공개' : cue.title + ' · 한 장 다시 덮기') : '카메라 → ' + camLabel(nb.k);
        return { cue: Object.assign({}, c, { step: nb.step, cam: nb.cam }), label, kind: nb.step !== stNow ? 'step' : 'cam' };
      }
    }
    let i = cue ? CUES.indexOf(cue) : -1; i += d;
    if (i < 0 || i >= CUES.length) return null;
    const nc = newCue(CUES[i], c, mins);
    if (d < 0) { const lb = beats(CUES[i]).pop(); nc.step = lb.step; nc.cam = lb.cam; }
    return { cue: nc, label: CUES[i].title, kind: 'cue' };
  }
  // 다음/이전 버튼에 보여줄 설명
  function navPeek(state, d) { const r = nav(state, d); return r ? r.label : ''; }
  window.BWCues = { CUES, TIMERS, find, fieldsOf, mount, nav, navPeek, newCue, CAMMAP, CAMS, camOf, camLabel, beats, mountBottom, segsOf, totalLen, POSTER_TIMER, renderStatic, renderBottomStatic, CSS };
})();
