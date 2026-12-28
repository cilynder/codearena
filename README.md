# 웹 게임 사이트 틀

## 실행
`index.html`을 더블클릭하거나, 로컬 서버로 엽니다 (권장).

    python -m http.server 8000     # http://localhost:8000

## 구조
    index.html          게임 목록 (검색, 태그)
    play.html           플레이 화면 (?game=id)
    assets/             사이트 스타일과 스크립트, 게임용 sdk.js
    games/games.js      게임 등록 목록
    games/_template/    새 게임 시작용 템플릿
    games/click-rush/   예제 게임

## 게임 추가
1. `games/_template`을 복사해 `games/내-게임`으로 만듭니다.
2. 그 안에 게임을 만듭니다. 진입 파일은 `index.html`이어야 합니다.
3. `games/games.js`에 항목을 추가합니다. `id`는 폴더 이름과 같아야 합니다.

이미 만든 게임(Unity WebGL, Phaser 등)은 빌드 결과물을 폴더에 넣고 3번만 하면 됩니다.
Unity WebGL의 압축 빌드는 서버 설정이 필요할 수 있습니다.

## 점수
게임에서 `../../assets/sdk.js`를 불러온 뒤 `GameSDK.submitScore(점수)`를 호출합니다.
최고 점수는 플레이어의 브라우저에만 저장됩니다 (높은 점수가 우선).

## 배포
정적 파일이므로 GitHub Pages, Netlify, Cloudflare Pages 등에 폴더 그대로 올리면 됩니다.

## 주의
게임은 사이트와 같은 출처에서 실행됩니다. 직접 만들었거나 믿을 수 있는 게임만 넣으세요.
다른 사람이 업로드하게 하려면 별도 도메인 격리와 서버가 필요합니다.
