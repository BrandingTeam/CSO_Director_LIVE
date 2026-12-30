/* ============================================================
   BACKWALL SHOWCASE — 장면 순서 (큐시트)
   sections[].steps[].scene : js/scenes.js 의 장면 이름 (null = 검은 화면)
   label / note 만 바꾸면 관리자 화면 문구가 바뀝니다.
   ============================================================ */
window.SHOWCASE = {
  build: 'sc-13',

  /* ---------- 장면 전환 ----------
     관리자 '방송 설정'의 기본 전환 + 장면 사이 점선 박스에서 장면별로 지정 */
  transitions: [
    { id: 'fade', name: '크로스페이드', d: 1400, desc: '부드럽게 겹치며' },
    { id: 'black', name: '블랙 경유', d: 1800, desc: '검게 내려갔다 올라옴' },
    { id: 'cut', name: '컷', d: 0, desc: '즉시' },
    { id: 'white', name: '화이트 플래시', d: 1300, desc: '번쩍이며 바뀜' },
    { id: 'fold', name: '꺾임에서 펼치기', d: 1600, desc: 'ㄱ자 모서리에서 양쪽으로' },
    { id: 'close', name: '꺾임으로 접기', d: 1600, desc: '양 끝에서 모서리로 모임' },
    { id: 'wipeR', name: '좌 → 우 와이프', d: 1500, desc: '빛 테두리가 쓸고 지나감' },
    { id: 'wipeL', name: '우 → 좌 와이프', d: 1500, desc: '반대 방향' },
    { id: 'push', name: '밀어내기', d: 1400, desc: '새 장면이 옆에서 밀고 들어옴' },
    { id: 'zoom', name: '줌 인', d: 1500, desc: '앞으로 다가오며' },
    { id: 'blur', name: '블러 디졸브', d: 1600, desc: '초점이 풀렸다 맺힘' },
    { id: 'iris', name: '아이리스', d: 1600, desc: '모서리 중심 원형으로 열림' },
    { id: 'blinds', name: '사선 와이프', d: 1500, desc: '비스듬한 빛 경계가 쓸고 지나감' },
    { id: 'glitch', name: '글리치', d: 1100, desc: '지직거리며 바뀜' },
    { id: 'glow', name: '프리즘 잔상', d: 2600, desc: '빛 잔상·무지갯빛이 은은하게 겹치며' },
    { id: 'siren', name: '비상등', d: 2600, desc: '어두워진 뒤 좌·우 경광등이 번갈아 번쩍' },
    { id: 'smoke', name: '구름', d: 2600, desc: '구름 속을 지나가듯 덮었다 걷힘' },
    { id: 'streak', name: '라이트 스트릭', d: 1600, desc: '가로 빛줄기가 빠르게 스치며' },
    { id: 'scan', name: '스캔 라인', d: 1800, desc: '빛나는 선이 위에서 아래로 훑으며' },
    { id: 'static', name: '옛날 필름', d: 1800, desc: '세피아·깜빡임·스크래치' }
  ],

  /* ---------- 배경 추가 효과 (모든 장면 위에 덧씌움) ---------- */
  bgEffects: [
    { id: 'sun', name: '햇빛 스윕', desc: '주기마다 빛이 전체 화면을 쓸고 지나감' },
    { id: 'rays', name: '빛줄기', desc: '위에서 내려오는 빛기둥이 천천히 흔들림' },
    { id: 'fold', name: '모서리 글로우', desc: 'ㄱ자 꺾인 부분에서 빛이 숨쉬듯' },
    { id: 'flash', name: '번개 플래시', desc: '주기마다 번쩍' },
    { id: 'pulse', name: '밝기 펄스', desc: '전체가 주기적으로 밝아졌다 어두워짐' },
    { id: 'dust', name: '빛 먼지', desc: '반짝이는 먼지가 떠다님' },
    { id: 'vig', name: '비네트', desc: '가장자리를 어둡게' }
  ],
  bgTones: [
    { id: 'warm', name: '햇살', hex: '#ffd08a' },
    { id: 'white', name: '화이트', hex: '#ffffff' },
    { id: 'cool', name: '푸른빛', hex: '#9cc8ff' },
    { id: 'mint', name: '민트', hex: '#8ff7dc' },
    { id: 'red', name: '붉은빛', hex: '#ff6a4a' }
  ],

  /* ---------- 실시간 텍스트 ----------
     styles : 모션 스타일 (이름만 바꿔도 됨, id는 그대로)
     common : 모든 장면에서 보이는 공통 프리셋
     각 장면 step 의 texts : 그 장면에서만 보이는 프리셋
       { t: '문구 (줄바꿈은 \n)', style, pos: L(좌면)/C(중앙)/R(우면), color(이름 또는 #hex), fs: 글자 크기 px (또는 size: S/M/L), ls: 자간 %, op: 불투명도 %, gk: 글로우 %, blend: normal/overlay/screen/multiply, sw: 테두리 px, sc: 테두리 색(이름 또는 #hex), so: 테두리 투명 %, hold: 초(0 = 지울 때까지 유지) }
     관리자에서 '＋ 프리셋 저장'으로 만든 문구는 서버에 저장되어, 고른 장면의 박스 목록에 모든 관리자 기기에서 함께 보입니다.
     ※ 아래 문구는 샘플입니다. 실제 문구로 바꿔 쓰세요. */
  textStyles: [
    { id: 'cinematic', name: '시네마틱' },
    { id: 'glitch', name: '글리치' },
    { id: 'impact', name: '임팩트' },
    { id: 'neon', name: '네온' },
    { id: 'type', name: '타이핑' },
    { id: 'wipe', name: '라이트 와이프' },
    { id: 'zoom', name: '줌' },
    { id: 'focus', name: '포커스' },
    { id: 'drop', name: '낙하' },
    { id: 'split', name: '스플릿' },
    { id: 'scramble', name: '디코딩' },
    { id: 'wave', name: '웨이브' },
    { id: 'flare', name: '플레어' }
  ],
  textColors: [
    { id: 'white', name: '화이트', hex: '#ffffff' },
    { id: 'mint', name: '민트', hex: '#7ff5d6' },
    { id: 'red', name: '레드', hex: '#ff5a4a' },
    { id: 'gold', name: '골드', hex: '#ffcf6b' },
    { id: 'blue', name: '블루', hex: '#7fb2ff' },
    { id: 'black', name: '블랙', hex: '#101010' }
  ],
  strokeColors: [
    { id: 'white', name: '화이트', hex: '#ffffff' },
    { id: 'black', name: '블랙', hex: '#000000' },
    { id: 'mint', name: '민트', hex: '#4fe3c1' },
    { id: 'red', name: '레드', hex: '#ff3b2e' },
    { id: 'gold', name: '골드', hex: '#ffb13b' },
    { id: 'blue', name: '블루', hex: '#4f8cff' }
  ],
  commonTexts: [
    { t: 'WELCOME', style: 'cinematic', pos: 'C', color: 'white', size: 'L' },
    { t: 'LIVE', style: 'glitch', pos: 'C', color: 'red', size: 'L' },
    { t: '잠시 후 시작합니다', style: 'cinematic', pos: 'C', color: 'white', size: 'M' },
    { t: 'THANK YOU', style: 'wipe', pos: 'C', color: 'white', size: 'L' }
  ],
  /* ---------- LED 출력 3종 ----------
     main   : 메인 LED (벽 전체) 13,920 × 2,160 px (17.4m × 2.7m) — 무대 6960×1080 을 2배로 출력
     bottom : 하단 LED (데스크 앞면) 1개당 960 × 540 px
     oap    : OAP 용 LED 1,920 × 1,080 px
     하단·OAP 는 메인 라운지 장면의 일부(뷰)를 잘라 보여줌 — rect 는 메인 무대(6960×1080) 좌표 [x, y, 폭, 높이] (16:9) */
  outputs: {
    main: { label: '메인 LED', sub: '벽 전체 · 13,920 × 2,160', w: 13920, h: 2160 },
    bottom: { label: '하단 LED', sub: '데스크 앞면 · 960 × 540 × 2개 (전체 1,920 × 540)', w: 1920, h: 540, unitW: 960 },
    oap: { label: 'OAP LED', sub: '1,920 × 1,080', w: 1920, h: 1080 }
  },
  /* 하단·OAP 에 띄울 수 있는 화면
     kind 'image' : 이미지 한 장 (+ 은은한 빛 효과) · kind 'video' : 영상 (관리자에서 재생/정지) · rect : 메인 라운지 장면의 일부 [x, y, 폭, 높이]
     outs : 이 화면을 고를 수 있는 출력 (없으면 둘 다) */
  views: [
    { id: 'curtain', name: '커튼 로고', kind: 'image', src: 'assets/bottom_curtain.webp', outs: ['bottom'], shine: [708, 132, 506, 66] },
    { id: 'cue', name: '방송 큐 (TV와 같이)', kind: 'cue', outs: ['oap'] },
    { id: 'city', name: '창밖 야경', rect: [4904, 160, 1392, 783], outs: ['bottom'] },
    { id: 'fire', name: '벽난로', rect: [5920, 404, 1040, 585], outs: ['bottom'] },
    { id: 'tv', name: 'TV 스탠드', rect: [1341, 35, 1700, 956], outs: ['oap', 'bottom'] },
    { id: 'trophy', name: '트로피 진열장', rect: [560, 140, 1000, 563], outs: ['bottom'] },
    { id: 'wood', name: '우드 수납장', rect: [2300, 730, 560, 315], outs: ['bottom'] },
    { id: 'black', name: '검은 화면', rect: null, outs: ['bottom'] }
  ],

  sections: [
    { label: '대기', steps: [
      { label: '블랙아웃 대기', scene: null, note: '메인 LED가 검은 화면으로 대기합니다.' }
    ]},
    { label: '메인', steps: [
      { label: '01 라운지 메인', scene: 'Lounge', texts: [
        { t: 'WELCOME', style: 'cinematic', pos: 'C', color: 'gold', fs: 260, ls: 12, gk: 80 },
        { t: 'SHOWCASE', style: 'wipe', pos: 'C', color: 'white', fs: 300, ls: 10, gk: 70 }
      ], note: '다운라이트 · 트로피 반짝임 · 야경 · 벽난로 · 촛불' }
    ]},
    { label: '엔딩', steps: [
      { label: '블랙아웃 종료', scene: null }
    ]}
  ]
};
