/* ============================================================
   BACKWALL SHOWCASE — 장면 순서 (큐시트)
   sections[].steps[].scene : js/scenes.js 의 장면 이름 (null = 검은 화면)
   label / note 만 바꾸면 관리자 화면 문구가 바뀝니다.
   ============================================================ */
window.SHOWCASE = {
  build: 'bw-11',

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
  sections: [
    { label: '대기', steps: [
      { label: '블랙아웃 대기', scene: null, note: 'LED가 검은 화면으로 대기합니다.' }
    ]},
    { label: '인트로', steps: [
      { label: '01 인트로', scene: 'Main', texts: [{ t: 'THE NIGHT BEGINS', style: 'cinematic', pos: 'L', color: 'mint', size: 'L' }, { t: '깨어난 거인', style: 'impact', pos: 'L', color: 'white', size: 'L' }], note: '달빛 아래 거대 좀비 · 연기 · 번개' }
    ]},
    { label: '2026-2027', steps: [
      { label: '02 2026 사계절', scene: 'Seasons', texts: [{ t: '2026', style: 'wipe', pos: 'C', color: 'white', size: 'L' }, { t: 'ONE YEAR JOURNEY', style: 'cinematic', pos: 'C', color: 'gold', size: 'M' }], note: '봄 → 여름 → 가을 → 겨울 · 꽃잎/햇살/낙엽/눈' },
      { label: '02 2027 사계절 (쨍한 버전)', scene: 'Seasons-74fm', texts: [{ t: '2027', style: 'wipe', pos: 'C', color: 'white', size: 'L' }, { t: 'NEW SEASON', style: 'cinematic', pos: 'C', color: 'gold', size: 'M' }], note: '채도를 올린 버전' }
    ]},
    { label: '시즌별 방향성', steps: [
      { label: '03 바이오 랩', scene: 'Lab', texts: [{ t: '시즌별 방향성', style: 'type', pos: 'L', color: 'mint', size: 'M' }, { t: 'PROJECT EVOLVE', style: 'neon', pos: 'L', color: 'mint', size: 'L' }], note: '수조 기포 · 불꽃 · 천장 물방울' }
    ]},
    { label: '좀비재난구역', steps: [
      { label: '04 봉쇄구역', scene: 'Quarantine', texts: [{ t: 'QUARANTINE ZONE', style: 'glitch', pos: 'C', color: 'mint', size: 'L' }, { t: '접근 금지', style: 'impact', pos: 'L', color: 'red', size: 'L' }], note: '10초마다 문 이음매 방전 · 연기' }
    ]},
    { label: '에픽무기', steps: [
      { label: '05 조디악 / 조디아클', scene: 'Zodiac', texts: [{ t: 'ZODIAC', style: 'wipe', pos: 'L', color: 'blue', size: 'L' }, { t: 'ZODIACLE', style: 'wipe', pos: 'R', color: 'red', size: 'L' }, { t: '에픽 무기 공개', style: 'cinematic', pos: 'C', color: 'gold', size: 'M' }], note: '활 회전 · 캐릭터 포즈 전환 · 빛 화살' }
    ]},
    { label: '붉은 양의 해', steps: [
      { label: '06 블러드문', scene: 'BloodMoon', texts: [{ t: '붉은 양의 해', style: 'cinematic', pos: 'L', color: 'red', size: 'L' }, { t: 'BLOOD MOON', style: 'impact', pos: 'R', color: 'red', size: 'L' }], note: '붉은 달 · 검은 연기 · 타는 잿더미' }
    ]},
    { label: 'LIVE COMING SOON', steps: [
      { label: '07 좀비 거리 배경', scene: 'LiveSoon', note: '글자 없는 배경 루프 — LIVE / COMING SOON 은 아래 텍스트 박스로 띄웁니다', texts: [
        { t: 'COMING SOON', style: 'glitch', pos: 'C', color: 'mint', fs: 460, ls: 0, op: 100, gk: 70, hold: 0 },
        { t: 'LIVE\nCOMING SOON', style: 'glitch', pos: 'C', color: 'mint', fs: 400, ls: 0, op: 100, gk: 70, hold: 0 },
        { t: 'LIVE', style: 'neon', pos: 'C', color: 'red', fs: 300, ls: 15, op: 100, gk: 100, hold: 0 },
        { t: '곧 시작합니다', style: 'type', pos: 'C', color: 'mint', fs: 200, ls: 0, op: 100, gk: 80, hold: 8 }
      ]}
    ]},
    { label: '엔딩', steps: [
      { label: '엔딩 (인트로 장면)', scene: 'Main', note: '01 장면 재사용' },
      { label: '블랙아웃 종료', scene: null }
    ]}
  ]
};
