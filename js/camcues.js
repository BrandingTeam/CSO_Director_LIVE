/* 방송 큐별 카메라 — CSO_라이브_방송_화면_큐시트.xlsx 기준
   O=OAP  F=메인 정면  W=메인 풀샷  D=클로즈업(디렉터)  H=클로즈업(해달)
   배열 = 그 큐가 나가는 동안의 카메라 순서 (첫 번째가 큐가 열릴 때 카메라)
   steps = 카드 공개 큐는 공개 단계별 */
window.CAMMAP = {
  timer: ['O'], wait0: ['D', 'H', 'F'], c1: ['O'], badge: ['O'], agenda: ['W', 'F'],
  miho: ['W'], season: ['O', 'F'], c2: ['O', 'F'], play: ['O'], modes: ['O'], zk: ['O'], classes: ['O'],
  favs: { steps: [['O', 'D', 'O'], ['O', 'H', 'O'], ['O', 'F']] },
  weapons: ['O'], maps: ['O', 'F'], medals: ['O', 'F', 'W'],
  c3: ['O', 'F'], roadmap: ['O'], wait1: ['F'],
  c4: ['O', 'F'], qlist: ['F'], q1: ['O', 'F'], q2: ['O', 'F'], q3: ['O', 'F'], q4: ['O', 'F'], q5: ['O', 'F'], q6: ['O', 'F'], q7: ['O', 'F'],
  live: ['W', 'F'], c56: ['O'], wait2: ['F', 'W'], summary: ['O'], ending: ['O']
};
