// =================================
// 1. 기본 설정
// =================================

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const WIDTH = 800;
const HEIGHT = 600;

const MAX_BALLS = 15;
const CLEAR_SCORE = 25;

const COLORS = [
    "#00f0ff",
    "#ff3296",
    "#a050ff",
    "#32ff96",
    "#ffdc46",
    "#ff4b5a"
];

let balls = [];
let particles = [];

let score = 0;
let gameState = "start";

let backgroundColor = "#0a0d23";

let startTime = 0;
let lastBallTime = 0;
let elapsedTime = 0;
let lastFrameTime = 0;

let animationId = null;

const stars = [];

for (let i = 0; i < 100; i++) {
    stars.push({
        x: Math.random() * WIDTH,
        y: Math.random() * HEIGHT,
        size: Math.random() * 2 + 1,
        speed: Math.random() * 0.8 + 0.2
    });
}

// =================================
// 2. 화면 관리
// =================================

function hidePanels() {
    ["startPanel", "gamePanel", "resultPanel", "rankingPanel"]
        .forEach(id => document.getElementById(id).classList.add("hidden"));
}

function backToMenu() {
    gameState = "start";

    if (animationId !== null) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }

    hidePanels();
    document.getElementById("startPanel").classList.remove("hidden");
}

function setTheme(mode) {
    if (gameState !== "start") return;

    if (mode === "dark") {
        backgroundColor = "#0a0d23";
        document.body.style.background = "#0a0d23";
    } else {
        backgroundColor = "#e6ebfa";
        document.body.style.background = "#e6ebfa";
    }
}

// =================================
// 3. 공 생성
// =================================

function createBall() {
    const radius = Math.floor(Math.random() * 13) + 16;

    return {
        x: Math.random() * (WIDTH - radius * 2) + radius,
        y: Math.random() * (HEIGHT - radius * 2) + radius,
        radius,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        speedX: (Math.random() < 0.5 ? -1 : 1) * (5 + Math.random() * 2),
        speedY: (Math.random() < 0.5 ? -1 : 1) * (5 + Math.random() * 2)
    };
}

// =================================
// 4. 게임 시작
// =================================

function startGame() {
    score = 0;
    balls = [createBall()];
    particles = [];

    startTime = performance.now();
    lastBallTime = startTime;
    elapsedTime = 0;
    lastFrameTime = 0;

    gameState = "playing";

    hidePanels();
    document.getElementById("gamePanel").classList.remove("hidden");

    if (animationId !== null) {
        cancelAnimationFrame(animationId);
    }

    animationId = requestAnimationFrame(gameLoop);
}

// =================================
// 5. 배경
// =================================

function drawBackground() {
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    stars.forEach(star => {
        star.y += star.speed;

        if (star.y > HEIGHT) {
            star.y = 0;
            star.x = Math.random() * WIDTH;
        }

        ctx.fillStyle = backgroundColor === "#0a0d23"
            ? "rgba(160,180,255,0.7)"
            : "rgba(100,110,150,0.35)";

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
    });
}

// =================================
// 6. 공 이동
// =================================

function moveBalls(delta) {
    balls.forEach(ball => {
        ball.x += ball.speedX * delta;
        ball.y += ball.speedY * delta;

        if (ball.x - ball.radius <= 0) {
            ball.speedX = Math.abs(ball.speedX);
        }

        if (ball.x + ball.radius >= WIDTH) {
            ball.speedX = -Math.abs(ball.speedX);
        }

        if (ball.y - ball.radius <= 0) {
            ball.speedY = Math.abs(ball.speedY);
        }

        if (ball.y + ball.radius >= HEIGHT) {
            ball.speedY = -Math.abs(ball.speedY);
        }
    });
}

// =================================
// 7. 공 그리기
// =================================

function drawBalls() {
    balls.forEach(ball => {
        const { x, y, radius, color } = ball;
        const lightMode = backgroundColor !== "#0a0d23";

        // 어두운 링 효과를 밝은 배경에서는 사용하지 않음
        if (!lightMode) {
            for (let i = 0; i < 3; i++) {
                ctx.beginPath();
                ctx.arc(x, y, radius + 8 - i * 2, 0, Math.PI * 2);
                ctx.strokeStyle = color + "55";
                ctx.lineWidth = 2;
                ctx.stroke();
            }
        } else {
            ctx.beginPath();
            ctx.arc(x, y, radius + 2, 0, Math.PI * 2);
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(x - radius / 3, y - radius / 3, radius / 5, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
    });
}

// =================================
// 8. 파티클
// =================================

function createParticles(x, y, color) {
    for (let i = 0; i < 15; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 4 + 2;

        particles.push({
            x, y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 30,
            color
        });
    }
}

function updateParticles(delta) {
    particles.forEach(p => {
        p.x += p.vx * delta;
        p.y += p.vy * delta;
        p.life -= delta;
    });

    particles = particles.filter(p => p.life > 0);
}

function drawParticles() {
    particles.forEach(p => {
        ctx.globalAlpha = p.life / 30;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(1, p.life / 5), 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
    });

    ctx.globalAlpha = 1;
}

// =================================
// 9. 점수판
// =================================

function updateHUD() {
    document.getElementById("scoreText").textContent =
        `점수: ${score} / ${CLEAR_SCORE}`;

    document.getElementById("ballText").textContent =
        `공 개수: ${balls.length} / ${MAX_BALLS}`;

    document.getElementById("timeText").textContent =
        `게임 시간: ${Math.floor(elapsedTime)}초`;
}

// =================================
// 10. 게임 종료
// =================================

function endGame(clear) {
    gameState = clear ? "clear" : "gameover";

    if (animationId !== null) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }

    hidePanels();
    document.getElementById("resultPanel").classList.remove("hidden");

    const title = document.getElementById("resultTitle");
    title.textContent = clear ? "🎉 게임 클리어!" : "게임 오버!";
    title.style.color = clear ? "#32ff96" : "#ff4b5a";

    document.getElementById("finalScore").textContent =
        `최종 점수: ${score}점`;

    document.getElementById("playerName").value = "";
}

// =================================
// 11. 게임 루프
// =================================

function gameLoop(timestamp) {
    if (gameState !== "playing") return;

    const delta = lastFrameTime === 0
        ? 1
        : Math.min((timestamp - lastFrameTime) / (1000 / 60), 2);

    lastFrameTime = timestamp;
    elapsedTime = (timestamp - startTime) / 1000;

    const spawnInterval = Math.max(0.1, 3 - elapsedTime * 0.05);

    if (timestamp - lastBallTime >= spawnInterval * 1000) {
        if (balls.length < MAX_BALLS) {
            balls.push(createBall());
        }
        lastBallTime = timestamp;
    }

    if (score >= CLEAR_SCORE) {
        updateHUD();
        endGame(true);
        return;
    }

    if (balls.length >= MAX_BALLS) {
        updateHUD();
        endGame(false);
        return;
    }

    drawBackground();
    moveBalls(delta);
    drawBalls();

    updateParticles(delta);
    drawParticles();

    updateHUD();

    animationId = requestAnimationFrame(gameLoop);
}

// =================================
// 12. 마우스 및 터치
// =================================

function handleCanvasClick(event) {
    if (gameState !== "playing") return;

    const rect = canvas.getBoundingClientRect();

    const mouseX = (event.clientX - rect.left) * WIDTH / rect.width;
    const mouseY = (event.clientY - rect.top) * HEIGHT / rect.height;

    for (let i = balls.length - 1; i >= 0; i--) {
        const ball = balls[i];

        const dx = mouseX - ball.x;
        const dy = mouseY - ball.y;

        if (Math.sqrt(dx * dx + dy * dy) <= ball.radius) {
            createParticles(ball.x, ball.y, ball.color);
            balls.splice(i, 1);
            score++;

            updateHUD();

            if (score >= CLEAR_SCORE) {
                endGame(true);
            }

            return;
        }
    }
}

canvas.addEventListener("pointerdown", handleCanvasClick);

// =================================
// 13. 랭킹 저장
// =================================

function getRanking() {
    try {
        const data = JSON.parse(localStorage.getItem("ballGameRanking"));
        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
}

function saveRanking() {
    const name = document.getElementById("playerName").value.trim();

    if (!name) {
        alert("이름을 입력해주세요!");
        return;
    }

    if (gameState !== "clear" && gameState !== "gameover") return;

    const ranking = getRanking();

    ranking.push({
        name,
        score,
        date: new Date().toLocaleDateString("ko-KR")
    });

    ranking.sort((a, b) => b.score - a.score);

    try {
        localStorage.setItem(
            "ballGameRanking",
            JSON.stringify(ranking.slice(0, 10))
        );
    } catch {
        alert("랭킹 저장에 실패했습니다.");
        return;
    }

    showRanking();
}

// =================================
// 14. 랭킹 표시
// =================================

function showRanking() {
    hidePanels();

    document.getElementById("rankingPanel").classList.remove("hidden");

    const list = document.getElementById("rankingList");
    list.replaceChildren();

    const ranking = getRanking();

    if (ranking.length === 0) {
        const li = document.createElement("li");
        li.textContent = "아직 등록된 기록이 없습니다.";
        list.appendChild(li);
        return;
    }

    ranking.forEach((item, index) => {
        const li = document.createElement("li");

        const name = document.createElement("span");
        const points = document.createElement("strong");

        name.textContent = `${index + 1}위. ${item.name}`;
        points.textContent = `${item.score}점`;

        li.append(name, points);
        list.appendChild(li);
    });
}
