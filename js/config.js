/* ============================================================
   BACKWALL SHOWCASE — 설정 파일
   낙원 쇼케이스와 같은 Firebase 프로젝트를 쓰되, 방(room)을 "backwall"로 분리해 서로 섞이지 않습니다.
   리허설/본방송 분리: 주소 뒤에 ?room=이름  (예: ?room=backwall-rehearsal)
   ============================================================ */
window.BACKWALL_CONFIG = {
  firebase: {
    apiKey: "AIzaSyBaV7eIwWXuHr6K4W2-Yy3KQvrwyBz0pTE",
    authDomain: "nakwonbrandingteam.firebaseapp.com",
    databaseURL: "https://nakwonbrandingteam-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "nakwonbrandingteam",
    appId: "1:413758001250:web:fbff9225cae065fd4f013b"
  },
  defaultRoom: "backwall"
};
