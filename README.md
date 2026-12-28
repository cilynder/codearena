# PlayHub

여러 게임을 한곳에서 찾아 실행하는 게임 포털의 기본 웹사이트입니다. Roblox와 같은 **게임 모음 플랫폼의 구조**를 참고하되, 독자적인 이름과 디자인으로 구성했습니다.

## 실행
- `index.html`을 브라우저에서 열거나
- 폴더에서 터미널을 열고 `python -m http.server 8000` 실행
- 브라우저에서 `http://localhost:8000` 접속

## 게임 추가하기
`games/games.js`의 `window.PLAYHUB_GAMES` 배열에 아래 형식으로 항목을 추가하세요.

```js
{
  id: "my-game",
  title: "내 게임",
  description: "게임 설명",
  category: "액션",
  players: "1인",
  rating: "NEW",
  icon: "🚀",
  colors: ["#5946a8", "#272b62"],
  gameUrl: "games/my-game/index.html"
}
```

그 다음 실제 게임 파일을 `games/my-game/` 폴더에 넣으면 됩니다. 게임은 별도의 HTML/CSS/JavaScript로 만들 수 있고, `gameUrl`에 해당 페이지 경로를 지정하면 카드 클릭 시 그 게임으로 이동합니다.

## 현재 포함된 기능
- 게임 카드 그리드 및 카테고리 필터
- 검색
- 게임별 소개, 장르, 플레이 방식 표시
- 반응형 레이아웃
- 실제 게임을 나중에 연결할 수 있는 데이터 구조

로그인/회원가입은 화면 자리만 마련되어 있으며, 실제 계정 기능은 서버와 데이터베이스를 연결해야 합니다.
