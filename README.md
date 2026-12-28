# CodeArena 2.0

브라우저에서 실행되는 정적 웹 게임 모음입니다.

## 실행
프로젝트 폴더에서 다음 명령을 실행한 뒤 `http://localhost:8000`을 엽니다.

```bash
python -m http.server 8000
```

## 구성
- `index.html`: 게임 목록, 검색, 카테고리 필터
- `play.html`: 게임 실행, 다시 시작, 전체 화면, 최고 점수
- `assets/style.css`: 공통 디자인
- `assets/home.js`: 게임 목록 동작
- `assets/play.js`: 게임 실행 및 점수 처리
- `games/games.js`: 게임 등록 목록
- `games/reaction/`: 순간 반응속도 게임
- `games/number-memory/`: 숫자 기억력 게임

## 게임 추가
1. `games/새게임이름/` 폴더를 만듭니다.
2. 해당 폴더에 `index.html`을 만듭니다.
3. `games/games.js`의 `window.GAMES` 배열에 다음과 같은 항목을 추가합니다.

```js
{
  id: '새게임이름',
  title: '게임 제목',
  description: '게임 설명',
  category: '퍼즐',
  difficulty: '보통',
  icon: '🎯',
  path: 'games/새게임이름/index.html',
  tags: ['태그']
}
```

## 점수 제출
게임 내부에서 아래 메시지를 부모 창에 보내면 플레이 페이지가 최고 점수를 저장합니다.

```js
parent.postMessage({ type: 'CODEARENA_SCORE', score: 123 }, '*');
```

점수는 브라우저의 `localStorage`에 저장됩니다. 서버 기반 계정/랭킹 기능은 포함되어 있지 않습니다.
