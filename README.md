# PlayHub

여러 HTML5 웹게임을 한곳에서 소개하고 실행하는 정적 게임 포털이야.

## 폴더 구조

```text
codearena/
├── index.html
├── assets/
│   ├── style.css
│   └── app.js
├── games/
│   ├── games.js
│   ├── reaction/
│   │   └── index.html
│   └── template/
│       └── index.html
└── README.md
```

## 로컬에서 실행

`index.html`을 바로 열어도 대부분 동작해. 로컬 서버를 권장한다면 프로젝트 폴더에서:

```bash
python -m http.server 8000
```

그다음 `http://localhost:8000`으로 접속하면 돼.

## 새 게임 추가하기

1. `games/` 안에 새 폴더를 만들어. 예: `games/my-game/`
2. 그 안에 게임의 시작 파일인 `index.html`을 넣어.
3. `games/games.js`의 `window.PLAYHUB_GAMES` 배열에 아래 객체를 추가해.

```js
{
  id: "my-game",
  title: "내 게임",
  description: "게임에 대한 짧은 설명",
  category: "퍼즐",
  players: "1인",
  badge: "NEW",
  icon: "🧩",
  color: "#384b42",
  coverLabel: "MY GAME",
  gameUrl: "games/my-game/index.html"
}
```

4. 저장하면 메인 페이지에 자동으로 카드가 나타나.

## 게임 제작 시 참고

- 게임마다 별도의 폴더를 사용해. 이미지, 사운드, CSS, JS도 그 폴더 안에 두면 관리하기 쉬워.
- 각 게임의 시작 파일 이름은 `index.html`로 통일하는 걸 권장해.
- 게임에서 메인 사이트의 CSS를 사용하려면 `../../assets/style.css`처럼 상대 경로를 지정해.
- 외부 서버가 필요한 로그인, 랭킹, 멀티플레이 기능은 별도 백엔드가 필요해.

## GitHub Pages 배포

1. 저장소에 프로젝트 파일과 폴더를 업로드해.
2. GitHub 저장소의 **Settings → Pages**로 이동해.
3. **Deploy from a branch**를 선택해.
4. Branch는 `main`, 폴더는 `/ (root)`로 선택하고 저장해.
5. 배포가 완료되면 표시되는 Pages 주소로 접속하면 돼.

로그인·회원가입 UI는 기본 버전에 넣지 않았어. 실제 계정 기능을 만들려면 인증 서버와 데이터베이스를 연결해야 해.
