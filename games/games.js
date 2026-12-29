/*
  게임 등록 파일
  새 게임을 추가할 때 아래 배열에 객체를 하나 더 넣으면 메인 페이지에 자동으로 표시돼.

  필수에 가까운 항목:
  - id: 게임을 구분하는 고유 이름
  - title: 게임 이름
  - description: 짧은 설명
  - category: 장르
  - icon: 카드에 표시할 이모지
  - color: 카드 배경색
  - gameUrl: 실제 게임 HTML 파일 경로
*/
window.PLAYHUB_GAMES = [
  {
    id: "reaction",
    title: "반응속도 테스트",
    description: "화면이 바뀌는 순간을 포착해 반응속도를 측정해 봐.",
    category: "기록",
    players: "1인 · 기록 측정",
    badge: "추천",
    icon: "⚡",
    color: "#334c3e",
    coverLabel: "REACTION TEST",
    gameUrl: "games/reaction/index.html"
  }
];
