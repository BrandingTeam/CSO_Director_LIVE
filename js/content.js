/* ============================================================
   BACKWALL SHOWCASE — 장면 순서 (큐시트)
   sections[].steps[].scene : js/scenes.js 의 장면 이름 (null = 검은 화면)
   label / note 만 바꾸면 관리자 화면 문구가 바뀝니다.
   ============================================================ */
window.SHOWCASE = {
  build: 'bw-1',
  sections: [
    { label: '대기', steps: [
      { label: '블랙아웃 대기', scene: null, note: 'LED가 검은 화면으로 대기합니다.' }
    ]},
    { label: '인트로', steps: [
      { label: '01 인트로', scene: 'Main', note: '달빛 아래 거대 좀비 · 연기 · 번개' }
    ]},
    { label: '2026-2027', steps: [
      { label: '02 2026 사계절', scene: 'Seasons', note: '봄 → 여름 → 가을 → 겨울 · 꽃잎/햇살/낙엽/눈' },
      { label: '02 2027 사계절 (쨍한 버전)', scene: 'Seasons-74fm', note: '채도를 올린 버전' }
    ]},
    { label: '시즌별 방향성', steps: [
      { label: '03 바이오 랩', scene: 'Lab', note: '수조 기포 · 불꽃 · 천장 물방울' }
    ]},
    { label: '좀비재난구역', steps: [
      { label: '04 봉쇄구역', scene: 'Quarantine', note: '10초마다 문 이음매 방전 · 연기' }
    ]},
    { label: '에픽무기', steps: [
      { label: '05 조디악 / 조디아클', scene: 'Zodiac', note: '활 회전 · 캐릭터 포즈 전환 · 빛 화살' }
    ]},
    { label: '붉은 양의 해', steps: [
      { label: '06 블러드문', scene: 'BloodMoon', note: '붉은 달 · 검은 연기 · 타는 잿더미' }
    ]},
    { label: 'LIVE COMING SOON', steps: [
      { label: '07 LIVE COMING SOON', scene: 'LiveSoon', note: '텍스트 15초 루프' }
    ]},
    { label: '엔딩', steps: [
      { label: '엔딩 (인트로 장면)', scene: 'Main', note: '01 장면 재사용' },
      { label: '블랙아웃 종료', scene: null }
    ]}
  ]
};
