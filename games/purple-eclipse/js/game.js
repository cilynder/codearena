
/**
 * NEON CORE : PURPLE ECLIPSE (HTML5 Web Edition)
 * 원본 Python/Pygame 버전을 기반으로 Canvas 2D와 Web Audio API를 활용해 재구축했습니다.
 */

const canvas = document.getElementById('gc');
const ctx = canvas.getContext('2d');
const uiLayer = document.getElementById('ui-layer');

// 논리 해상도 (16:9 와이드스크린 시네마틱 규격)
const LW = 1280, LH = 720;
let viewScale = 1, offsetX = 0, offsetY = 0;

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  canvas.style.width = window.innerWidth + 'px';
  canvas.style.height = window.innerHeight + 'px';
  const sx = canvas.width / LW;
  const sy = canvas.height / LH;
  viewScale = Math.min(sx, sy);
  offsetX = (canvas.width - LW * viewScale) / 2;
  offsetY = (canvas.height - LH * viewScale) / 2;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// === 상수 및 데이터 ===
const DEV_PASSWORD = "7777";
const MAX_ENDING_PHASE = 50;
const DEATH_CRUISER_INTERVAL = 5.0;
const HELL_AUTO_DUR = 10.0;
const HELL_AUTO_CD = 15.0;
const MAX_ENEMIES = 90;
const UP_BASE = [400, 1000, 600, 450, 400];
const UP_STEP = [350, 900, 500, 350, 300];

const PATCH_NOTES = [
  { ver: "v4.0 HIGH-FIDELITY EDITION", date: "2026.12", tag: "MAJOR", col: "#5ff5ff", items: [
    "• 히트스톱(Hitstop), 총구 섬광, 피격 시차 스파크, 저체력 붉은 비네팅 도입",
    "• 3층 패럴랙스 별빛 배경 & 보스 탄막 텔레그래프(조준 예고선) 추가",
    "• Web Audio API 신스 BGM 및 피치 상승 효과음(SFX) 이식",
    "• HTML5 반응형 캔버스 및 글래스모피즘 UI 적용"
  ]},
  { ver: "v3.0 PURPLE ECLIPSE", date: "2026.12", tag: "UPDATE", col: "#a5e1ff", items: [
    "• 타이틀 홈 화면, 프롤로그 및 마우스 중심 메뉴 인터페이스 구축",
    "• 모드별 최고 기록 통합 (파일럿 이름 · 도달 이클립스 · 획득 포인트)",
    "• 기체형 적 실루엣 리디자인 및 신스 멜로디 BGM 리마스터"
  ]},
  { ver: "v2.2 INFERNO MODE", date: "2026.11", tag: "UPDATE", col: "#ff739b", items: [
    "• 극한 난이도 HELL 프로토콜 추가",
    "• HELL 모드 Space 스킬 개편 (10초 자동조준 오버드라이브)",
    "• 업그레이드 가격 점진 상승 밸런싱 적용"
  ]},
  { ver: "v2.0 NEON CORE", date: "2026.10", tag: "REBRAND", col: "#d291ff", items: [
    "• 타이틀을 '보라색 원 서바이벌'에서 'NEON CORE : PURPLE ECLIPSE'로 확장",
    "• 코어 스킨 4종(CYAN / CRIMSON / SOLAR / PHANTOM) 및 실시간 교체 추가",
    "• 50 이클립스 엔딩, 콤보 피버(FEVER x2) 및 위상 도약(우클릭) 구현"
  ]}
];

const SKINS = [
  { id: "CYAN PULSE",    core: "#41ebff", ring: "#c373ff", sat: "#e1afff", bul: "#7df0ff", shape: "circle" },
  { id: "CRIMSON NOVA",  core: "#ff5f82", ring: "#ffa550", sat: "#ffe182", bul: "#ff7d91", shape: "tri" },
  { id: "SOLAR ECLIPSE", core: "#ffd75a", ring: "#ff8c41", sat: "#fff8b9", bul: "#ffe678", shape: "double" },
  { id: "PHANTOM VOID",  core: "#b973ff", ring: "#46f5dc", sat: "#9bfff0", bul: "#d796ff", shape: "diamond" }
];

const SAVE_KEY = "neon_core_save_v4";
function defaultSave() {
  return {
    player_name: "PLAYER1",
    records: {
      EASY: { pilot: "", phase: 0, score: 0 },
      HARD: { pilot: "", phase: 0, score: 0 },
      HELL: { pilot: "", phase: 0, score: 0 }
    },
    skin: 0,
    settings: { lang: "KO", bgm: true, sfx: true, bgm_vol: 0.7, sfx_vol: 0.8, glow: true, particles: 2, shake: true }
  };
}
let SAVE_DATA = defaultSave();
let CFG = SAVE_DATA.settings;
// 세션 내 최고 기록 관리
function updateRecord(mode, phase, score) {
  if (!SAVE_DATA.records[mode]) return false;
  if (phase <= 1 && score <= 0) return false;
  const r = SAVE_DATA.records[mode];
  if (phase > r.phase || (phase === r.phase && score > r.score)) {
    r.pilot = SAVE_DATA.player_name;
    r.phase = phase;
    r.score = score;
    return true;
  }
  return false;
}

// === Web Audio API 프로시저럴 신스 사운드 엔진 ===
let audioCtx = null;
let bgmTimer = null;
let bgmStep = 0;

function ensureAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}

function playTone(freq, dur, type = 'sine', vol = 0.1, slide = 0) {
  if (!audioCtx || !CFG.sfx || CFG.sfx_vol <= 0) return;
  try {
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slide !== 0) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), now + dur);
    gain.gain.setValueAtTime(vol * CFG.sfx_vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start(now); osc.stop(now + dur);
  } catch (e) {}
}

function playNoise(dur, vol = 0.12) {
  if (!audioCtx || !CFG.sfx || CFG.sfx_vol <= 0) return;
  try {
    const bufSize = Math.floor(audioCtx.sampleRate * dur);
    const buf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, 1.8);
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    const gain = audioCtx.createGain();
    gain.gain.value = vol * CFG.sfx_vol;
    src.connect(gain); gain.connect(audioCtx.destination);
    src.start();
  } catch (e) {}
}

function playSFX(name) {
  ensureAudio();
  if (!CFG.sfx) return;
  switch (name) {
    case 'shoot': playTone(1040, 0.055, 'sine', 0.04, -680); break;
    case 'dash': playTone(320, 0.16, 'triangle', 0.12, 720); break;
    case 'ult': playNoise(0.42, 0.16); playTone(160, 0.45, 'sawtooth', 0.14, -110); break;
    case 'boom': playNoise(0.12, 0.09); playTone(150, 0.13, 'sine', 0.08, -95); break;
    case 'boom_hi': playNoise(0.1, 0.08); playTone(260, 0.11, 'triangle', 0.09, 180); break;
    case 'boss': playNoise(0.4, 0.2); playTone(90, 0.45, 'sawtooth', 0.18, -55); break;
    case 'heal': playTone(523, 0.09, 'sine', 0.1); setTimeout(() => playTone(784, 0.09, 'sine', 0.1), 80); break;
    case 'up': [440, 554, 659, 880].forEach((f, i) => setTimeout(() => playTone(f, 0.08, 'triangle', 0.09), i * 65)); break;
    case 'alert': playTone(220, 0.15, 'square', 0.06); setTimeout(() => playTone(165, 0.18, 'square', 0.06), 160); break;
    case 'win': [523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => playTone(f, 0.2, 'sine', 0.12), i * 110)); break;
    case 'over': playTone(330, 0.6, 'sawtooth', 0.12, -240); break;
    case 'fever': playTone(440, 0.4, 'triangle', 0.12, 680); break;
    case 'warn': playTone(780, 0.18, 'sine', 0.07, 180); break;
  }
}

const BGM_CHORDS = [
  [174.61, 220.00, 261.63, 329.63],
  [146.83, 174.61, 220.00, 261.63],
  [220.00, 261.63, 329.63, 392.00],
  [196.00, 246.94, 293.66, 349.23]
];
const BGM_LEAD = [
  659.25, 0, 587.33, 523.25, 493.88, 0, 523.25, 659.25,
  587.33, 0, 523.25, 440.00, 392.00, 0, 440.00, 523.25,
  659.25, 0, 783.99, 659.25, 587.33, 0, 523.25, 587.33,
  493.88, 0, 392.00, 440.00, 493.88, 523.25, 587.33, 0
];

function startBGM() {
  if (bgmTimer) return;
  bgmTimer = setInterval(() => {
    if (!audioCtx || !CFG.bgm || CFG.bgm_vol <= 0 || audioCtx.state !== 'running') return;
    const now = audioCtx.currentTime;
    const bar = Math.floor(bgmStep / 8) % 4;
    const ch = BGM_CHORDS[bar];
    const v = CFG.bgm_vol * 0.055;

    // 베이스
    if (bgmStep % 2 === 0) {
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(ch[0] * 0.5, now);
      g.gain.setValueAtTime(v * 1.1, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      o.connect(g); g.connect(audioCtx.destination); o.start(now); o.stop(now + 0.45);
    }
    // 아르페지오
    const af = ch[bgmStep % 4] * 2;
    const ao = audioCtx.createOscillator(), ag = audioCtx.createGain();
    ao.type = 'triangle'; ao.frequency.setValueAtTime(af, now);
    ag.gain.setValueAtTime(v * 0.45, now); ag.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    ao.connect(ag); ag.connect(audioCtx.destination); ao.start(now); ao.stop(now + 0.22);

    // 리드
    const lf = BGM_LEAD[bgmStep % 32];
    if (lf > 0) {
      const lo = audioCtx.createOscillator(), lg = audioCtx.createGain();
      lo.type = 'sine'; lo.frequency.setValueAtTime(lf, now);
      lg.gain.setValueAtTime(v * 0.6, now); lg.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      lo.connect(lg); lg.connect(audioCtx.destination); lo.start(now); lo.stop(now + 0.24);
    }
    bgmStep++;
  }, 250);
}

// === 게임 상태 ===
let scene = "HOME"; // HOME, STORY, MODE_SELECT, PLAYING
let selectedMode = "EASY";
let skinIdx = 0;
let modal = null; // null, PW, NAME, PATCH, SETTINGS

const pStars = Array.from({ length: 140 }, () => ({
  x: Math.random() * LW, y: Math.random() * LH, d: [0.2, 0.45, 0.75, 1.0][Math.floor(Math.random() * 4)]
}));
const bgOrbs = Array.from({ length: 18 }, () => ({
  x: 60 + Math.random() * (LW - 120), y: 60 + Math.random() * (LH - 120),
  vx: (Math.random() - 0.5) * 42, vy: (Math.random() - 0.5) * 42,
  r: 22 + Math.random() * 34,
  col: ["#c36eff", "#55ebff", "#ff78af", "#a582ff"][Math.floor(Math.random() * 4)]
}));

function initGame(mode) {
  const h = mode === "HARD" || mode === "HELL";
  return {
    mode, pos: [LW / 2, LH / 2 + 40], hp: 100, max_hp: 100,
    spd: mode === "HELL" ? 295 : (h ? 285 : 275),
    enemies: [], bullets: [], e_bullets: [], heals: [],
    pts: [], ftxts: [], ais: [], sws: [], mflash: [],
    score: 0, phase: 1, p_tmr: 0, p_dur: 25,
    kills: 0, max_combo: 0,
    up: false, paused: false, dev_up: false, new_rec: false,
    up_lvs: [0, 0, 0, 0, 0],
    dmg: 1, cnt: 1, fr_base: mode === "HELL" ? 0.055 : (h ? 0.04 : 0.06), fr_lv: 1.0,
    spw_base: mode === "HELL" ? 1.15 : 1.0, spw_dev: 0.0, alert_t: 0,
    combo: 0, combo_t: 0, fever: 0, fever_act: false, fever_dur: 0,
    ult_cd: 0, auto_cd: 0, auto_dur: 0, auto_act: false,
    dc_cd: 0, dash_cd: 0, inv: 0, god: false,
    spw_t: 0, boss_t: 0, m_shoot: 0, a_shoot: 0, sfx_cd: 0,
    hitstop: 0, flash: 0, shk_t: 0, shk_i: 0,
    over: false, vic: false, endless: false, elap: 0
  };
}
let S = initGame("EASY");
const getSpw = () => +(S.spw_base + (S.mode === "DEV" ? S.spw_dev : 0)).toFixed(2);
const getTier = () => Math.floor(S.phase / 5);
const getUpCost = (i) => UP_BASE[i] + UP_STEP[i] * S.up_lvs[i];

// === 입력 처리 ===
const keys = {};
let mouse = { x: 400, y: 300, down: false };

window.addEventListener('keydown', e => {
  keys[e.code] = true;
  if (scene === "PLAYING" && !modal) {
    if (e.code === "Escape" && !S.over && !S.vic && !S.up) {
      S.paused = !S.paused; renderUI(); return;
    }
    if (S.paused || S.over || S.vic || S.up) return;
    const isDev = S.mode === "DEV", isGod = isDev && S.god;
    const slow = keys["ShiftLeft"] || keys["ShiftRight"];

    if (isDev) {
      if (e.code === "F1") { e.preventDefault(); S.dmg = slow ? Math.max(1, S.dmg - 1) : S.dmg + 1; }
      else if (e.code === "F2") { e.preventDefault(); S.cnt = slow ? Math.max(1, S.cnt - 1) : S.cnt + 1; }
      else if (e.code === "F3") { e.preventDefault(); S.fr_lv = slow ? S.fr_lv + 0.1 : Math.max(0.05, S.fr_lv - 0.1); }
      else if (e.code === "F4") { e.preventDefault(); S.hp = S.max_hp; addFtxt(S.pos[0], S.pos[1], "CORE RESTORED", "#64ffaf"); playSFX("heal"); }
      else if (e.code === "F5") { e.preventDefault(); S.spd = slow ? Math.max(100, S.spd - 50) : S.spd + 50; }
      else if (e.code === "F6") { e.preventDefault(); S.god = !S.god; if (S.god) S.ult_cd = S.auto_cd = S.dash_cd = 0; }
      else if (e.code === "F7") { e.preventDefault(); S.spw_dev = slow ? Math.max(0, +(S.spw_dev - 0.5).toFixed(1)) : Math.min(10, +(S.spw_dev + 0.5).toFixed(1)); }
      else if (e.code === "F8") { e.preventDefault(); S.dev_up = !S.dev_up; playSFX("heal"); addFtxt(S.pos[0], S.pos[1], `UPGRADE UI: ${S.dev_up ? 'ON' : 'OFF'}`, "#ffe155"); }
    }
    if ((S.mode === "EASY" || S.mode === "HELL" || S.mode === "DEV") && e.code === "KeyE") {
      if ((S.ult_cd <= 0 || isGod) && S.enemies.length > 0) {
        S.ult_cd = isGod ? 0 : 10.0;
        S.hitstop = 0.05; S.flash = 0.14;
        shake(0.28, 11); addSw(S.pos[0], S.pos[1], 340, "#cd69ff"); playSFX("ult");
        S.e_bullets = [];
        const targetCount = Math.max(1, Math.floor(S.enemies.length / 2));
        for (let i = 0; i < targetCount; i++) {
          const en = S.enemies[Math.floor(Math.random() * S.enemies.length)];
          const dd = en.hp - Math.max(1, Math.floor(en.hp / 2));
          en.hp = Math.max(1, Math.floor(en.hp / 2)); en.hit = 0.15;
          addPts(en.x, en.y, "#d78cff", 10);
          if (dd > 0) addFtxt(en.x, en.y, `-${Math.floor(dd)}`, "#dca0ff");
        }
      }
    }
    if (S.mode === "HELL" && e.code === "Space") {
      e.preventDefault();
      if (!S.auto_act && S.auto_cd <= 0) { S.auto_act = true; S.auto_dur = HELL_AUTO_DUR; playSFX("dash"); }
    }
  }
});
window.addEventListener('keyup', e => { keys[e.code] = false; });

function updateMousePos(e) {
  const rect = canvas.getBoundingClientRect();
  const dpr = canvas.width / rect.width;
  const cx = (e.clientX - rect.left) * dpr;
  const cy = (e.clientY - rect.top) * dpr;
  mouse.x = (cx - offsetX) / viewScale;
  mouse.y = (cy - offsetY) / viewScale;
}

canvas.addEventListener('mousemove', updateMousePos);
canvas.addEventListener('mousedown', e => {
  ensureAudio(); startBGM();
  updateMousePos(e);
  if (e.button === 0) mouse.down = true;
  if (e.button === 2 && scene === "PLAYING" && !modal && !S.paused && !S.over && !S.vic && !S.up) {
    const isGod = S.mode === "DEV" && S.god;
    if (S.dash_cd <= 0 || isGod) {
      const [px, py] = S.pos;
      const ang = Math.atan2(mouse.y - py, mouse.x - px);
      for (let st = 1; st <= 4; st++) {
        S.ais.push({ x: clamp(px + Math.cos(ang) * 145 * st / 4, 20, LW - 20), y: clamp(py + Math.sin(ang) * 145 * st / 4, 130, LH - 36), a: 0.85 });
      }
      addPts(px, py, SKINS[skinIdx].core, 16, 200);
      S.pos[0] = clamp(px + Math.cos(ang) * 145, 20, LW - 20);
      S.pos[1] = clamp(py + Math.sin(ang) * 145, 130, LH - 36);
      addPts(S.pos[0], S.pos[1], SKINS[skinIdx].ring, 16, 200);
      addSw(S.pos[0], S.pos[1], 75, SKINS[skinIdx].core);
      S.dash_cd = isGod ? 0 : 2.5; S.inv = 0.35; playSFX("dash");
    }
  }
});
window.addEventListener('mouseup', e => { if (e.button === 0) mouse.down = false; });
canvas.addEventListener('contextmenu', e => e.preventDefault());

// === 유틸리티 ===
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);

function addPts(x, y, col, n = 12, vmax = 210, baseAng = null, spread = Math.PI * 2) {
  const mult = [0.35, 0.75, 1.0][CFG.particles];
  const cnt = Math.max(1, Math.floor(n * mult));
  for (let i = 0; i < cnt; i++) {
    const a = baseAng === null ? Math.random() * Math.PI * 2 : baseAng + (Math.random() - 0.5) * spread;
    const v = 50 + Math.random() * (vmax - 50);
    const lf = 0.22 + Math.random() * 0.33;
    S.pts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, lf, mlf: lf, col, r: 2 + Math.random() * 3 });
  }
}
function addFtxt(x, y, txt, col = "#fff") {
  S.ftxts.push({ x: x + (Math.random() - 0.5) * 16, y: y - 14, txt: String(txt), lf: 0.55, col });
}
function addSw(x, y, rmax, col) {
  S.sws.push({ x, y, r: 10, rmax, lf: 0.35, col });
}
function shake(dur, inten) {
  if (CFG.shake && !S.over) { S.shk_t = Math.max(S.shk_t, dur); S.shk_i = Math.max(S.shk_i, inten); }
}

function shoot(tx, ty) {
  const [px, py] = S.pos;
  const ang = Math.atan2(ty - py, tx - px);
  const cnt = S.cnt;
  const offsets = cnt === 1 ? [0] : (cnt === 2 ? [-0.1, 0.1] : Array.from({ length: cnt }, (_, i) => -0.15 * Math.floor(cnt / 2) + 0.15 * i));
  for (const off of offsets) {
    S.bullets.push({ x: px, y: py, dx: Math.cos(ang + off), dy: Math.sin(ang + off) });
  }
  S.mflash.push({ x: px + Math.cos(ang) * 16, y: py + Math.sin(ang) * 16, lf: 0.06 });
  if (S.sfx_cd <= 0) { playSFX("shoot"); S.sfx_cd = 0.075; }
}

function spawnEnemy(mode) {
  if (S.enemies.length >= MAX_ENEMIES) return;
  const x = Math.random() * LW, y = 135 + Math.random() * (LH - 175);
  if (dist(x, y, S.pos[0], S.pos[1]) <= 185) return;
  const tr = getTier(), p = S.phase, rv = Math.random();
  if (mode === "HELL") {
    const hm = 1.15 + tr * 0.55, sb = tr * 24;
    if (rv < 0.28) S.enemies.push({ x, y, hp: (34 + p * 24) * hm, mhp: (34 + p * 24) * hm, boss: true, r: 34, spd: 58 + p * 9 + sb, col: "#ff4155", hit: 0, scd: 1.5, type: "boss" });
    else if (rv < 0.50) S.enemies.push({ x, y, hp: (7 + p * 4) * hm, mhp: (7 + p * 4) * hm, boss: false, r: 12, spd: 225 + p * 16 + sb, col: "#ff8c37", hit: 0, scd: 99, type: "tri" });
    else S.enemies.push({ x, y, hp: (14 + p * 9.5) * hm, mhp: (14 + p * 9.5) * hm, boss: false, r: 20, spd: 92 + p * 13 + sb, col: "#e14bf0", hit: 0, scd: 99, type: "hex" });
  } else if (mode === "HARD") {
    const hm = 1.0 + tr * 0.5, sb = tr * 20;
    if (rv < 0.25) S.enemies.push({ x, y, hp: (30 + p * 22) * hm, mhp: (30 + p * 22) * hm, boss: true, r: 34, spd: 50 + p * 8 + sb, col: "#ff4b69", hit: 0, scd: 1.8, type: "boss" });
    else if (rv < 0.45) S.enemies.push({ x, y, hp: (6 + p * 3.5) * hm, mhp: (6 + p * 3.5) * hm, boss: false, r: 12, spd: 210 + p * 15 + sb, col: "#ffaa3c", hit: 0, scd: 99, type: "tri" });
    else S.enemies.push({ x, y, hp: (12 + p * 8.5) * hm, mhp: (12 + p * 8.5) * hm, boss: false, r: 20, spd: 80 + p * 12 + sb, col: "#d755f5", hit: 0, scd: 99, type: "hex" });
  } else {
    const hm = 1.0 + tr * 0.45, sb = tr * 18;
    if (rv < 0.25) S.enemies.push({ x, y, hp: (1.5 + p * 0.6) * hm, mhp: (1.5 + p * 0.6) * hm, boss: false, r: 10, spd: 190 + p * 12 + sb, col: "#ffb432", hit: 0, scd: 99, type: "tri" });
    else S.enemies.push({ x, y, hp: (3 + p * 1.6) * hm, mhp: (3 + p * 1.6) * hm, boss: false, r: 13, spd: 90 + p * 9 + sb, col: "#c355ff", hit: 0, scd: 99, type: "hex" });
  }
}

function spawnBoss() {
  if (S.enemies.length >= MAX_ENEMIES) return;
  const x = 80 + Math.random() * (LW - 160), y = 150 + Math.random() * (LH - 220);
  if (dist(x, y, S.pos[0], S.pos[1]) > 240) {
    const tr = getTier(), p = S.phase;
    const hp = (40 + p * 22) * (1 + tr * 0.55);
    S.enemies.push({ x, y, hp, mhp: hp, boss: true, r: 34, spd: 46 + p * 3 + tr * 8, col: "#ff4b6e", hit: 0, scd: 2.0, type: "boss" });
    playSFX("warn");
  }
}

function triggerDeathCruiser() {
  S.flash = 0.16; S.hitstop = Math.max(S.hitstop, 0.045);
  addSw(LW / 2, LH / 2, 760, "#e155eb"); playSFX("ult");
  S.e_bullets = [];
  if (S.enemies.length > 0) {
    shake(0.24, 10);
    for (const e of S.enemies) {
      const dd = e.hp - Math.max(1, Math.floor(e.hp / 2));
      e.hp = Math.max(1, Math.floor(e.hp / 2)); e.hit = 0.15;
      addPts(e.x, e.y, "#eb82ff", 7, 150);
      if (dd > 0) addFtxt(e.x, e.y, `-${Math.floor(dd)}`, "#eb96ff");
    }
  }
}

// === UI 오버레이 렌더링 (DOM 기반 글래스모피즘) ===
function renderUI() {
  uiLayer.innerHTML = "";
  const showOverlay = scene !== "PLAYING" || S.paused || S.up || S.vic || S.over || modal;
  uiLayer.style.pointerEvents = showOverlay ? "auto" : "none";

  if (modal === "PW") {
    uiLayer.innerHTML = `
      <div class="glass-panel p-6 w-full max-w-sm text-center border-amber-400/70">
        <h3 class="font-orb text-xl font-bold text-amber-300 mb-1">DEV ACCESS</h3>
        <p class="text-xs text-slate-300 mb-4">개발자 보안 코드를 입력하세요 (7777)</p>
        <input id="pw-input" type="password" maxlength="12" class="w-full px-4 py-2.5 rounded-lg bg-slate-900/90 border border-cyan-400 text-center text-white text-lg tracking-widest outline-none mb-3" placeholder="••••" autofocus>
        <p id="pw-err" class="text-xs text-rose-400 h-4 mb-2"></p>
        <div class="flex gap-2">
          <button id="pw-ok" class="flex-1 glass-btn py-2 text-sm font-bold text-cyan-200">확인</button>
          <button id="pw-cancel" class="flex-1 glass-btn py-2 text-sm font-bold text-slate-300 border-slate-500">취소</button>
        </div>
      </div>`;
    const inp = document.getElementById('pw-input');
    const err = document.getElementById('pw-err');
    const check = () => {
      if (inp.value === DEV_PASSWORD) {
        modal = null; selectedMode = "DEV"; S = initGame("DEV"); scene = "PLAYING"; playSFX("up"); renderUI();
      } else { err.textContent = "보안 코드가 일치하지 않습니다."; inp.value = ""; playSFX("alert"); }
    };
    inp.onkeydown = e => { if (e.key === 'Enter') check(); if (e.key === 'Escape') { modal = null; renderUI(); } };
    document.getElementById('pw-ok').onclick = check;
    document.getElementById('pw-cancel').onclick = () => { modal = null; renderUI(); };
    setTimeout(() => inp.focus(), 50);
    return;
  }

  if (modal === "NAME") {
    uiLayer.innerHTML = `
      <div class="glass-panel p-6 w-full max-w-sm text-center">
        <h3 class="text-lg font-bold text-cyan-300 mb-1">파일럿 이름 변경</h3>
        <p class="text-xs text-slate-300 mb-4">최고 기록에 등록할 이름을 입력하세요 (최대 12자)</p>
        <input id="nm-input" type="text" maxlength="12" value="${SAVE_DATA.player_name}" class="w-full px-4 py-2.5 rounded-lg bg-slate-900/90 border border-purple-400 text-center text-white text-lg outline-none mb-4">
        <div class="flex gap-2">
          <button id="nm-ok" class="flex-1 glass-btn py-2 text-sm font-bold text-cyan-200">저장</button>
          <button id="nm-cancel" class="flex-1 glass-btn py-2 text-sm font-bold text-slate-300 border-slate-500">취소</button>
        </div>
      </div>`;
    const inp = document.getElementById('nm-input');
    const save = () => {
      if (inp.value.trim()) SAVE_DATA.player_name = inp.value.trim().slice(0, 12);
      modal = null; playSFX("up"); renderUI();
    };
    inp.onkeydown = e => { if (e.key === 'Enter') save(); if (e.key === 'Escape') { modal = null; renderUI(); } };
    document.getElementById('nm-ok').onclick = save;
    document.getElementById('nm-cancel').onclick = () => { modal = null; renderUI(); };
    setTimeout(() => inp.focus(), 50);
    return;
  }

  if (modal === "PATCH") {
    const cards = PATCH_NOTES.map(p => `
      <div class="p-3.5 rounded-xl bg-slate-900/70 border border-slate-700/80 mb-3 text-left" style="border-left: 3px solid ${p.col}">
        <div class="flex items-center justify-between mb-1.5">
          <span class="font-orb text-xs font-bold" style="color:${p.col}">${p.ver} (${p.date})</span>
          <span class="text-[10px] px-2 py-0.5 rounded bg-white/10 font-bold">${p.tag}</span>
        </div>
        <div class="text-xs text-slate-200 space-y-1">${p.items.map(it => `<div>${it}</div>`).join('')}</div>
      </div>`).join('');
    uiLayer.innerHTML = `
      <div class="glass-panel p-6 w-full max-w-xl max-h-[85vh] flex flex-col">
        <h3 class="text-xl font-bold text-purple-300 text-center mb-1">업데이트 연대기</h3>
        <p class="text-xs text-slate-400 text-center mb-4">BETA 1 · 보라색 원 서바이벌 · v3.0 · v4.0 HTML5</p>
        <div class="overflow-y-auto pr-2 flex-1">${cards}</div>
        <button id="pt-close" class="mt-4 glass-btn py-2.5 text-sm font-bold text-cyan-200 w-full">닫기</button>
      </div>`;
    document.getElementById('pt-close').onclick = () => { modal = null; playSFX("dash"); renderUI(); };
    return;
  }

  if (modal === "SETTINGS") {
    uiLayer.innerHTML = `
      <div class="glass-panel p-6 w-full max-w-md">
        <h3 class="text-xl font-bold text-cyan-300 text-center mb-1">환경 설정</h3>
        <p class="text-xs text-slate-400 text-center mb-4">클릭하여 즉시 변경할 수 있습니다</p>
        <div class="space-y-2 text-sm mb-5">
          <button id="st-bgm" class="w-full flex justify-between px-4 py-2.5 rounded-lg bg-slate-800/70 hover:bg-slate-700/80 border border-slate-600/60">
            <span>배경 음악 (BGM)</span><span class="text-cyan-300 font-bold">${CFG.bgm ? 'ON' : 'OFF'}</span>
          </button>
          <button id="st-sfx" class="w-full flex justify-between px-4 py-2.5 rounded-lg bg-slate-800/70 hover:bg-slate-700/80 border border-slate-600/60">
            <span>효과음 (SFX)</span><span class="text-cyan-300 font-bold">${CFG.sfx ? 'ON' : 'OFF'}</span>
          </button>
          <button id="st-glow" class="w-full flex justify-between px-4 py-2.5 rounded-lg bg-slate-800/70 hover:bg-slate-700/80 border border-slate-600/60">
            <span>네온 글로우 효과</span><span class="text-cyan-300 font-bold">${CFG.glow ? 'ON' : 'OFF'}</span>
          </button>
          <button id="st-pt" class="w-full flex justify-between px-4 py-2.5 rounded-lg bg-slate-800/70 hover:bg-slate-700/80 border border-slate-600/60">
            <span>파티클 품질</span><span class="text-cyan-300 font-bold">${['낮음','보통','높음'][CFG.particles]}</span>
          </button>
          <button id="st-shk" class="w-full flex justify-between px-4 py-2.5 rounded-lg bg-slate-800/70 hover:bg-slate-700/80 border border-slate-600/60">
            <span>화면 흔들림</span><span class="text-cyan-300 font-bold">${CFG.shake ? 'ON' : 'OFF'}</span>
          </button>
        </div>
        <button id="st-close" class="glass-btn py-2.5 text-sm font-bold text-cyan-200 w-full">완료</button>
      </div>`;
    document.getElementById('st-bgm').onclick = () => { CFG.bgm = !CFG.bgm; playSFX("heal"); renderUI(); };
    document.getElementById('st-sfx').onclick = () => { CFG.sfx = !CFG.sfx; playSFX("heal"); renderUI(); };
    document.getElementById('st-glow').onclick = () => { CFG.glow = !CFG.glow; playSFX("heal"); renderUI(); };
    document.getElementById('st-pt').onclick = () => { CFG.particles = (CFG.particles + 1) % 3; playSFX("heal"); renderUI(); };
    document.getElementById('st-shk').onclick = () => { CFG.shake = !CFG.shake; playSFX("heal"); renderUI(); };
    document.getElementById('st-close').onclick = () => { modal = null; playSFX("dash"); renderUI(); };
    return;
  }

  if (scene === "HOME") {
    uiLayer.innerHTML = `
      <div class="w-full h-full max-w-[1280px] max-h-[720px] flex flex-col justify-between px-10 py-7">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <span class="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse"></span>
            <button id="btn-name" class="glass-btn px-5 py-2 text-sm font-bold text-cyan-200 tracking-wide">PILOT // ${SAVE_DATA.player_name}</button>
          </div>
          <div class="flex gap-3">
            <button id="btn-patch" class="glass-btn px-5 py-2 text-xs font-bold text-purple-200 border-purple-400/70 tracking-wider">PATCH NOTES</button>
            <button id="btn-set" class="glass-btn px-5 py-2 text-xs font-bold text-amber-200 border-amber-400/70 tracking-wider">SETTINGS</button>
          </div>
        </div>
        <div class="flex items-center justify-between my-auto px-2">
          <div class="text-left max-w-xl">
            <div class="inline-block px-3 py-1 mb-3 text-[11px] font-orb font-bold tracking-[0.25em] text-cyan-300 bg-cyan-500/10 border border-cyan-400/40 rounded">
              REMASTERED EDITION v4.0
            </div>
            <h1 class="font-orb text-6xl lg:text-7xl font-black tracking-tight text-white neon-text-cyan leading-none mb-2">NEON CORE</h1>
            <p class="font-orb text-2xl lg:text-3xl font-bold tracking-[0.28em] text-purple-300 neon-text-purple mb-5">PURPLE ECLIPSE</p>
            <p class="text-sm text-slate-300/90 mb-9 leading-relaxed">
              보랏빛 개기일식이 드리운 궤도 방어선.<br>
              구 <span class="text-purple-300 font-semibold">'보라색 원 서바이벌'</span>이 16:9 와이드스크린 대작으로 돌아왔습니다.
            </p>
            <button id="btn-start" class="sci-btn px-14 py-4 font-orb text-xl font-black text-white tracking-[0.18em] cursor-pointer">
              ▶ &nbsp; START MISSION
            </button>
          </div>
        </div>
        <div class="flex items-center justify-between text-xs text-slate-400 border-t border-white/10 pt-3">
          <span>16:9 WIDESCREEN • HTML5 CANVAS ENGINE</span>
          <span class="font-orb tracking-wider text-slate-300/80">Made with <span class="text-cyan-300">Google Gemini Intelligence</span></span>
        </div>
      </div>`;
    document.getElementById('btn-name').onclick = () => { ensureAudio(); startBGM(); modal = "NAME"; playSFX("heal"); renderUI(); };
    document.getElementById('btn-patch').onclick = () => { ensureAudio(); startBGM(); modal = "PATCH"; playSFX("heal"); renderUI(); };
    document.getElementById('btn-set').onclick = () => { ensureAudio(); startBGM(); modal = "SETTINGS"; playSFX("heal"); renderUI(); };
    document.getElementById('btn-start').onclick = () => { ensureAudio(); startBGM(); scene = "STORY"; playSFX("up"); renderUI(); };
    return;
  }

  if (scene === "STORY") {
    uiLayer.innerHTML = `
      <div class="glass-panel p-8 max-w-xl w-full text-center">
        <span class="font-orb text-xs tracking-widest text-cyan-300 font-bold">PROLOGUE</span>
        <hr class="border-purple-500/30 my-4">
        <div class="space-y-3 text-sm sm:text-base text-slate-200 leading-relaxed mb-8">
          <p>보랏빛 개기일식이 드리운 궤도 방어선, '네온 코어'가 어둠의 군단에 포위되었습니다.</p>
          <p>사방에서 몰려드는 그림자 기체들을 격추하고 코어의 에너지를 증폭시키세요.</p>
          <p class="text-cyan-200 font-bold">파일럿 ${SAVE_DATA.player_name}, 50번째 개기일식의 끝까지 버텨내야 합니다!</p>
        </div>
        <button id="btn-to-mode" class="glass-btn px-8 py-3 font-bold text-purple-200 border-purple-400">모드 선택으로 이동 ▶</button>
      </div>`;
    document.getElementById('btn-to-mode').onclick = () => { scene = "MODE_SELECT"; playSFX("up"); renderUI(); };
    return;
  }

  if (scene === "MODE_SELECT") {
    const sk = SKINS[skinIdx];
    const modes = [
      { id: "EASY", badge: "STANDARD", t: "EASY • 표준 방어전", d: "이클립스 펄스(E) & 5초 오버드라이브(Space) | 기본 밸런스", c: "border-cyan-400/80 text-cyan-300 hover:bg-cyan-950/50" },
      { id: "HARD", badge: "OVERLOAD", t: "HARD • 총력 방어전", d: "상시 자동 사격 & 5초마다 데스크루저 파동 | 중장갑 군단", c: "border-fuchsia-400/80 text-fuchsia-300 hover:bg-fuchsia-950/50" },
      { id: "HELL", badge: "PURGATORY", t: "HELL • 극한 생존전", d: "수동 사격 + E 궁극기 & Space 10초 자동공격 | 고밀도 웨이브", c: "border-rose-400/80 text-rose-300 hover:bg-rose-950/50" },
      { id: "DEV",  badge: "SANDBOX", t: "DEV • 개발자 콘솔", d: "보안 코드 필요 | F1~F8 디버그 제어 (기록 저장 제외)", c: "border-amber-400/80 text-amber-300 hover:bg-amber-950/50" }
    ];
    uiLayer.innerHTML = `
      <div class="w-full h-full max-w-[1160px] max-h-[680px] flex flex-col justify-between px-6 py-4">
        <div class="flex items-center justify-between">
          <button id="ms-back" class="glass-btn px-5 py-2.5 text-xs font-bold text-purple-200 border-purple-400/70">← TITLE</button>
          <div class="text-center">
            <h2 class="font-orb text-3xl font-black text-cyan-300 neon-text-cyan tracking-wider">SELECT OPERATION</h2>
            <p class="text-xs text-slate-300 mt-1">목표: 50 이클립스 돌파 • 파일럿: <span class="text-cyan-200 font-bold">${SAVE_DATA.player_name}</span></p>
          </div>
          <button id="ms-skin" class="glass-btn px-5 py-2.5 text-xs font-bold text-white" style="border-color:${sk.core}">SKIN: ${sk.id}</button>
        </div>
        <div class="grid grid-cols-2 gap-5 my-auto">
          ${modes.map(m => {
            const rec = SAVE_DATA.records[m.id];
            const recTxt = m.id === "DEV" ? "SANDBOX MODE • F8 키로 상점 토글" :
              (rec && (rec.phase > 0 || rec.score > 0) ? `BEST: [${rec.pilot}] • ECLIPSE ${rec.phase} / ${rec.score.toLocaleString()} PTS` : "BEST: 기록 없음");
            return `
            <button data-mode="${m.id}" class="mode-card glass-panel p-7 text-left hover:scale-[1.02] transition cursor-pointer flex flex-col justify-between min-h-[175px] ${m.c}">
              <div>
                <div class="flex items-center justify-between mb-3">
                  <span class="font-orb text-[11px] px-2.5 py-0.5 rounded bg-white/10 tracking-widest font-bold">${m.badge}</span>
                  <span class="text-xs opacity-60">▶</span>
                </div>
                <div class="font-bold text-xl mb-2">${m.t}</div>
                <div class="text-xs text-slate-300 leading-relaxed">${m.d}</div>
              </div>
              <div class="text-xs text-amber-300 font-bold pt-4 mt-3 border-t border-white/10">${recTxt}</div>
            </button>`;
          }).join('')}
        </div>
        <div class="text-center text-xs text-slate-400">원하는 작전 카드를 클릭하여 즉시 출격하세요</div>
      </div>`;
    document.getElementById('ms-back').onclick = () => { scene = "HOME"; playSFX("dash"); renderUI(); };
    document.getElementById('ms-skin').onclick = () => { skinIdx = (skinIdx + 1) % SKINS.length; playSFX("heal"); renderUI(); };
    document.querySelectorAll('.mode-card').forEach(btn => {
      btn.onclick = () => {
        const m = btn.dataset.mode;
        if (m === "DEV") { modal = "PW"; renderUI(); }
        else { selectedMode = m; S = initGame(m); scene = "PLAYING"; playSFX("up"); renderUI(); }
      };
    });
    return;
  }

  if (scene === "PLAYING" && S.paused) {
    uiLayer.innerHTML = `
      <div class="glass-panel p-7 w-full max-w-xs text-center">
        <h2 class="font-orb text-3xl font-black text-cyan-300 mb-2">PAUSED</h2>
        <p class="text-xs text-slate-300 mb-5">격추 ${S.kills}기 • 최대 콤보 ${S.max_combo} • ECLIPSE ${S.phase}</p>
        <div class="flex flex-col gap-2.5">
          <button id="pz-res" class="glass-btn py-2.5 font-bold text-cyan-200">▶ 계속하기</button>
          <button id="pz-set" class="glass-btn py-2.5 font-bold text-amber-200 border-amber-400/70">⚙ 환경 설정</button>
          <button id="pz-rst" class="glass-btn py-2.5 font-bold text-blue-200 border-blue-400/70">↻ 다시 시작</button>
          <button id="pz-mod" class="glass-btn py-2.5 font-bold text-purple-200 border-purple-400/70">☰ 모드 선택으로</button>
        </div>
      </div>`;
    document.getElementById('pz-res').onclick = () => { S.paused = false; playSFX("dash"); renderUI(); };
    document.getElementById('pz-set').onclick = () => { modal = "SETTINGS"; playSFX("heal"); renderUI(); };
    document.getElementById('pz-rst').onclick = () => { updateRecord(S.mode, S.phase, S.score); S = initGame(selectedMode); playSFX("up"); renderUI(); };
    document.getElementById('pz-mod').onclick = () => { updateRecord(S.mode, S.phase, S.score); scene = "MODE_SELECT"; playSFX("dash"); renderUI(); };
    return;
  }

  if (scene === "PLAYING" && S.up) {
    const ups = [
      ["코어 출력 증폭", "기본 플라즈마 데미지 +1", "#ff7396"],
      ["다중 궤도 분열", "동시 발사 탄환 +1발", "#ffd25f"],
      ["광자 가속기", "연사 속도 대폭 증가", "#55f0ff"],
      ["이온 추진기", "이동 속도 +35 영구 증가", "#73ffb9"],
      ["이클립스 실드", "최대 체력 +25 & 체력 +40 회복", "#d782ff"]
    ];
    uiLayer.innerHTML = `
      <div class="glass-panel p-8 w-full max-w-4xl text-center">
        <div class="flex items-center justify-between mb-6 border-b border-white/10 pb-4">
          <div class="text-left">
            <h2 class="font-orb text-3xl font-black text-purple-300">CORE UPGRADE</h2>
            <p class="text-xs text-slate-300 mt-1">포인트를 사용해 코어의 전투 성능을 강화하세요</p>
          </div>
          <div class="text-right">
            <div class="text-[11px] text-slate-400 font-orb">AVAILABLE</div>
            <div class="text-2xl font-orb font-bold text-amber-300">${S.score.toLocaleString()} PTS</div>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-4 mb-6">
          ${ups.map(([t, d, c], i) => {
            const cost = getUpCost(i);
            const can = S.score >= cost;
            return `
            <button data-up="${i}" class="up-btn flex items-center justify-between px-5 py-4 rounded-xl border transition text-left ${i === 4 ? 'col-span-2' : ''} ${can ? 'bg-slate-800/80 hover:bg-slate-700/90 cursor-pointer' : 'bg-slate-900/60 opacity-50 cursor-not-allowed'}" style="border-color:${can ? c : '#555'}">
              <div>
                <div class="font-bold text-base" style="color:${can ? c : '#999'}">${t} <span class="text-xs opacity-80">LV.${S.up_lvs[i]}</span></div>
                <div class="text-xs text-slate-300 mt-0.5">${d}</div>
              </div>
              <div class="font-orb font-bold text-base ${can ? 'text-amber-300' : 'text-rose-400'}">${cost.toLocaleString()} PTS</div>
            </button>`;
          }).join('')}
        </div>
        <button id="up-done" class="sci-btn px-16 py-3.5 font-bold text-white tracking-wider">강화 완료 / 전투 복귀</button>
      </div>`;
    document.querySelectorAll('.up-btn').forEach(btn => {
      btn.onclick = () => {
        const i = +btn.dataset.up, cost = getUpCost(i);
        if (S.score < cost) { playSFX("alert"); return; }
        S.score -= cost; S.up_lvs[i]++;
        if (i === 0) S.dmg++;
        else if (i === 1) S.cnt++;
        else if (i === 2) S.fr_lv = Math.max(0.15, +(S.fr_lv * 0.84).toFixed(3));
        else if (i === 3) S.spd += 35;
        else if (i === 4) { S.max_hp += 25; S.hp = Math.min(S.max_hp, S.hp + 40); }
        playSFX("up"); renderUI();
      };
    });
    document.getElementById('up-done').onclick = () => { S.up = false; playSFX("dash"); renderUI(); };
    return;
  }

  if (scene === "PLAYING" && S.vic) {
    uiLayer.innerHTML = `
      <div class="glass-panel p-8 max-w-md w-full text-center border-amber-400">
        <h2 class="font-orb text-3xl font-black text-amber-300 neon-text-gold mb-2">ECLIPSE CLEARED</h2>
        <p class="text-sm text-slate-200 mb-3">50번째 개기일식을 돌파하고 코어를 지켜냈습니다!</p>
        <p class="text-xs text-purple-200 mb-4">파일럿: ${SAVE_DATA.player_name} • ${S.score.toLocaleString()} PTS • 격추 ${S.kills}기 • 최대 콤보 ${S.max_combo}</p>
        ${S.new_rec ? `<p class="text-sm font-bold text-amber-300 mb-4">★ NEW RECORD ACHIEVED ★</p>` : ''}
        <div class="flex gap-2">
          <button id="vc-end" class="flex-1 glass-btn py-2.5 text-xs font-bold text-cyan-200">엔드리스</button>
          <button id="vc-rst" class="flex-1 glass-btn py-2.5 text-xs font-bold text-amber-200">다시 플레이</button>
          <button id="vc-mod" class="flex-1 glass-btn py-2.5 text-xs font-bold text-purple-200">모드 선택</button>
        </div>
      </div>`;
    document.getElementById('vc-end').onclick = () => { S.vic = false; S.endless = true; S.phase = 51; S.spw_base += 0.5; S.alert_t = 3.5; playSFX("alert"); renderUI(); };
    document.getElementById('vc-rst').onclick = () => { S = initGame(selectedMode); playSFX("up"); renderUI(); };
    document.getElementById('vc-mod').onclick = () => { scene = "MODE_SELECT"; playSFX("dash"); renderUI(); };
    return;
  }

  if (scene === "PLAYING" && S.over) {
    uiLayer.innerHTML = `
      <div class="glass-panel p-8 max-w-md w-full text-center border-rose-400">
        <h2 class="font-orb text-3xl font-black text-rose-400 mb-2">CORE SHATTERED</h2>
        <p class="text-sm text-slate-200 mb-3">ECLIPSE ${S.phase}/50 • ${S.score.toLocaleString()} PTS • 격추 ${S.kills}기</p>
        ${S.new_rec ? `<p class="text-sm font-bold text-amber-300 mb-4">★ NEW RECORD ACHIEVED ★</p>` : ''}
        <div class="flex gap-3 mt-5">
          <button id="go-rst" class="flex-1 glass-btn py-3 font-bold text-cyan-200">다시 도전</button>
          <button id="go-mod" class="flex-1 glass-btn py-3 font-bold text-purple-200">모드 선택으로</button>
        </div>
      </div>`;
    document.getElementById('go-rst').onclick = () => { S = initGame(selectedMode); playSFX("up"); renderUI(); };
    document.getElementById('go-mod').onclick = () => { scene = "MODE_SELECT"; playSFX("dash"); renderUI(); };
    return;
  }
}

// === 메인 루프 & 물리 갱신 ===
let lastTime = performance.now();
function loop(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  const slow = keys["ShiftLeft"] || keys["ShiftRight"];
  const gdt = slow ? dt * 0.3 : dt;

  // 배경 오브 이동
  for (const o of bgOrbs) {
    o.x += o.vx * dt; o.y += o.vy * dt;
    if (o.x < 40 || o.x > LW - 40) o.vx *= -1;
    if (o.y < 40 || o.y > LH - 40) o.vy *= -1;
  }

  if (scene === "PLAYING") updateGame(dt, gdt, slow);
  drawScene(now / 1000);
  requestAnimationFrame(loop);
}

function updateGame(dt, gdt, slow) {
  const isHard = S.mode === "HARD", isHell = S.mode === "HELL", isDev = S.mode === "DEV";
  const isGod = isDev && S.god;
  S.elap += dt;
  S.alert_t = Math.max(0, S.alert_t - dt);
  S.sfx_cd = Math.max(0, S.sfx_cd - dt);

  if (S.hitstop > 0) { S.hitstop -= dt; return; }
  if (S.over || S.vic || S.up || S.paused || modal) return;

  if (S.combo_t > 0) { S.combo_t -= gdt; if (S.combo_t <= 0) S.combo = 0; }
  if (S.fever_act) { S.fever_dur -= gdt; if (S.fever_dur <= 0) { S.fever_act = false; S.fever = 0; } }

  S.p_tmr += gdt;
  if (S.p_tmr >= S.p_dur) {
    S.p_tmr = 0;
    if (updateRecord(S.mode, S.phase, S.score)) S.new_rec = true;
    if (S.phase === MAX_ENDING_PHASE && !S.endless) {
      S.vic = true; S.shk_t = 0; playSFX("win");
      addSw(S.pos[0], S.pos[1], 550, "#ffe169");
      S.enemies = []; S.bullets = []; S.e_bullets = [];
      renderUI(); return;
    } else {
      S.phase++;
      if (updateRecord(S.mode, S.phase, S.score)) S.new_rec = true;
      if (S.phase % 5 === 0) {
        S.spw_base = +(S.spw_base + 0.5).toFixed(2);
        S.alert_t = 3.5; shake(0.28, 8); addSw(400, 320, 480, "#ff69e1"); playSFX("alert");
      }
      if (!isDev || S.dev_up) { S.up = true; renderUI(); return; }
    }
  }

  if (isGod) S.ult_cd = S.auto_cd = S.dash_cd = 0;
  else S.dash_cd = Math.max(0, S.dash_cd - gdt);
  S.inv = Math.max(0, S.inv - gdt);
  S.shk_t = Math.max(0, S.shk_t - dt);
  S.flash = Math.max(0, S.flash - gdt);
  const fr = (S.fr_base * S.fr_lv) * (S.fever_act ? 0.65 : 1.0);

  if (isHard) {
    S.dc_cd += gdt;
    if (S.dc_cd >= DEATH_CRUISER_INTERVAL) { S.dc_cd = 0; triggerDeathCruiser(); }
    S.a_shoot += gdt;
    if (S.a_shoot >= fr) {
      S.a_shoot = 0;
      if (S.enemies.length > 0) {
        const cl = S.enemies.reduce((a, b) => dist(a.x, a.y, S.pos[0], S.pos[1]) < dist(b.x, b.y, S.pos[0], S.pos[1]) ? a : b);
        shoot(cl.x, cl.y);
      }
    }
  } else if (isHell) {
    S.ult_cd = Math.max(0, S.ult_cd - gdt);
    S.auto_cd = Math.max(0, S.auto_cd - gdt);
    if (S.auto_act) {
      S.auto_dur -= gdt; S.a_shoot += gdt;
      if (S.a_shoot >= fr) {
        S.a_shoot = 0;
        if (S.enemies.length > 0) {
          const cl = S.enemies.reduce((a, b) => dist(a.x, a.y, S.pos[0], S.pos[1]) < dist(b.x, b.y, S.pos[0], S.pos[1]) ? a : b);
          shoot(cl.x, cl.y);
        }
      }
      if (S.auto_dur <= 0) { S.auto_act = false; S.auto_cd = HELL_AUTO_CD; }
    }
  } else {
    if (!isGod) { S.ult_cd = Math.max(0, S.ult_cd - gdt); S.auto_cd = Math.max(0, S.auto_cd - gdt); }
    if (keys["Space"] && !S.auto_act && (S.auto_cd <= 0 || isGod)) { S.auto_act = true; S.auto_dur = 5.0; playSFX("dash"); }
    if (S.auto_act) {
      if (!isGod) S.auto_dur -= gdt;
      S.a_shoot += gdt;
      if (S.a_shoot >= fr) {
        S.a_shoot = 0;
        if (S.enemies.length > 0) {
          const cl = S.enemies.reduce((a, b) => dist(a.x, a.y, S.pos[0], S.pos[1]) < dist(b.x, b.y, S.pos[0], S.pos[1]) ? a : b);
          shoot(cl.x, cl.y);
        }
      }
      if (!isGod && S.auto_dur <= 0) { S.auto_act = false; S.auto_cd = 10.0; }
    }
  }

  S.m_shoot += gdt;
  if (mouse.down && S.m_shoot >= fr) { S.m_shoot = 0; shoot(mouse.x, mouse.y); }

  const mv = S.spd * gdt;
  const dx = (keys["KeyD"] || keys["ArrowRight"] ? 1 : 0) - (keys["KeyA"] || keys["ArrowLeft"] ? 1 : 0);
  const dy = (keys["KeyS"] || keys["ArrowDown"] ? 1 : 0) - (keys["KeyW"] || keys["ArrowUp"] ? 1 : 0);
  S.pos[0] = clamp(S.pos[0] + dx * mv, 20, LW - 20);
  S.pos[1] = clamp(S.pos[1] + dy * mv, 130, LH - 36);

  const mult = getSpw();
  const baseSp = isHell ? 0.72 : (isHard ? 0.8 : 1.2);
  const minSp = isHell ? 0.22 : ((isHard || isDev) ? 0.25 : 0.3);
  const spInt = Math.max(minSp, baseSp - S.phase * 0.05) / mult;
  S.spw_t += gdt;
  let guard = 0;
  while (S.spw_t >= spInt && guard++ < 3) { spawnEnemy(S.mode); S.spw_t -= spInt; }

  if (!isHard && !isHell) {
    const bsInt = Math.max(5.0, 15.0 - S.phase * 0.4) / mult;
    S.boss_t += gdt;
    if (S.boss_t >= bsInt) { spawnBoss(); S.boss_t -= bsInt; }
  }

  // 회복 오브 자석 흡수
  const hamt = (isHard || isHell) ? 25 : 20;
  for (let i = S.heals.length - 1; i >= 0; i--) {
    const h = S.heals[i]; h.lf -= gdt;
    const d = dist(S.pos[0], S.pos[1], h.x, h.y);
    if (d > 0 && d < 135) {
      const pull = (135 - d) * 3.8 * gdt;
      h.x += (S.pos[0] - h.x) / d * pull; h.y += (S.pos[1] - h.y) / d * pull;
    }
    if (h.lf <= 0) S.heals.splice(i, 1);
    else if (d < 26) {
      S.hp = Math.min(S.max_hp, S.hp + hamt); playSFX("heal");
      addPts(h.x, h.y, "#50ffa0", 10, 110); addFtxt(h.x, h.y, `+${hamt} HP`, "#6effaf");
      S.heals.splice(i, 1);
    }
  }

  // 적 업데이트 & 충돌
  const drate = (isHell ? 18 + S.phase * 2.8 : (isHard ? 15 + S.phase * 2.5 : 10 + S.phase * 1.2)) + getTier() * 5;
  for (let i = S.enemies.length - 1; i >= 0; i--) {
    const e = S.enemies[i];
    e.hit = Math.max(0, e.hit - gdt);
    const a = Math.atan2(S.pos[1] - e.y, S.pos[0] - e.x);
    e.x += Math.cos(a) * e.spd * gdt; e.y += Math.sin(a) * e.spd * gdt;

    if (e.boss) {
      e.scd -= gdt;
      if (e.scd <= 0) {
        e.scd = Math.max(1.15, (isHell ? 1.9 : 2.4) - getTier() * 0.15);
        const sn = isHell ? 5 : ((isHard || getTier() >= 2) ? 3 : 1);
        for (let k = 0; k < sn; k++) {
          const ba = a + (k - Math.floor(sn / 2)) * (isHell ? 0.2 : 0.24);
          S.e_bullets.push({ x: e.x, y: e.y, dx: Math.cos(ba), dy: Math.sin(ba) });
        }
      }
    }

    if (dist(S.pos[0], S.pos[1], e.x, e.y) < 15 + e.r && S.inv <= 0 && !isGod) {
      S.hp -= drate * gdt;
      if (S.hp <= 0) {
        S.hp = 0; S.over = true; playSFX("over");
        if (updateRecord(S.mode, S.phase, S.score)) S.new_rec = true;
        addPts(S.pos[0], S.pos[1], SKINS[skinIdx].core, 40); addSw(S.pos[0], S.pos[1], 200, SKINS[skinIdx].ring);
        renderUI(); return;
      }
    }

    for (let j = S.bullets.length - 1; j >= 0; j--) {
      const b = S.bullets[j];
      if (dist(b.x, b.y, e.x, e.y) < e.r + 4) {
        const dv = S.dmg * (S.fever_act ? 2 : 1);
        e.hp -= dv; e.hit = 0.05;
        addPts(b.x, b.y, S.fever_act ? "#ffe669" : SKINS[skinIdx].bul, 4, 150, Math.atan2(-b.dy, -b.dx), 1.3);
        addFtxt(e.x, e.y, dv, S.fever_act ? "#ffe669" : "#fff5a0");
        S.bullets.splice(j, 1);
        if (e.hp <= 0) {
          S.kills++; S.combo = Math.min(10, S.combo + 1); S.combo_t = 2.4;
          S.max_combo = Math.max(S.max_combo, S.combo);
          if (!S.fever_act) {
            S.fever = Math.min(100, S.fever + (e.boss ? 18 : 5));
            if (S.fever >= 100) { S.fever_act = true; S.fever_dur = 6.0; playSFX("fever"); addSw(S.pos[0], S.pos[1], 230, "#ffdc5a"); }
          }
          const dc = isHell ? (e.boss ? 0.75 : 0.35) : (isHard ? (e.boss ? 0.8 : 0.4) : (e.boss ? 1.0 : 0.2));
          if (Math.random() < dc) S.heals.push({ x: e.x, y: e.y, lf: 8.0 });
          addPts(e.x, e.y, e.col, e.boss ? 32 : 14, e.boss ? 280 : 170);
          addSw(e.x, e.y, e.boss ? 125 : 46, e.col);
          if (e.boss) { S.hitstop = 0.045; shake(0.24, 10); playSFX("boss"); }
          else playSFX(S.combo >= 5 ? "boom_hi" : "boom");
          const bp = (e.boss && isHell) ? 650 : (e.boss ? 500 : (isHell ? 380 : (isHard ? 300 : 100)));
          S.score += Math.floor(bp * (1 + S.combo * 0.1) * (S.fever_act ? 2 : 1));
          S.enemies.splice(i, 1); break;
        }
      }
    }
  }

  // 탄환 및 이펙트 갱신
  const ebSpd = isHell ? 265 : 240;
  for (let i = S.e_bullets.length - 1; i >= 0; i--) {
    const eb = S.e_bullets[i]; eb.x += eb.dx * ebSpd * gdt; eb.y += eb.dy * ebSpd * gdt;
    if (eb.x < 0 || eb.x > LW || eb.y < 120 || eb.y > LH) S.e_bullets.splice(i, 1);
    else if (dist(eb.x, eb.y, S.pos[0], S.pos[1]) < 18) {
      S.e_bullets.splice(i, 1);
      if (S.inv <= 0 && !isGod) {
        S.hp -= (isHell ? 17 : 14) + getTier() * 3; shake(0.16, 7); addPts(S.pos[0], S.pos[1], "#e15fff", 10, 140);
        if (S.hp <= 0) {
          S.hp = 0; S.over = true; playSFX("over");
          if (updateRecord(S.mode, S.phase, S.score)) S.new_rec = true;
          renderUI(); return;
        }
      }
    }
  }
  const bSpd = (isHard || isHell) ? 720 : 620;
  for (let i = S.bullets.length - 1; i >= 0; i--) {
    const b = S.bullets[i]; b.x += b.dx * bSpd * gdt; b.y += b.dy * bSpd * gdt;
    if (b.x < 0 || b.x > LW || b.y < 0 || b.y > LH) S.bullets.splice(i, 1);
  }
  for (let i = S.pts.length - 1; i >= 0; i--) {
    const p = S.pts[i]; p.x += p.vx * gdt; p.y += p.vy * gdt; p.vx *= 0.96; p.vy *= 0.96; p.lf -= gdt;
    if (p.lf <= 0) S.pts.splice(i, 1);
  }
  for (let i = S.ftxts.length - 1; i >= 0; i--) {
    const ft = S.ftxts[i]; ft.y -= 38 * gdt; ft.lf -= gdt;
    if (ft.lf <= 0) S.ftxts.splice(i, 1);
  }
  for (let i = S.ais.length - 1; i >= 0; i--) {
    const ai = S.ais[i]; ai.a -= 2.4 * dt;
    if (ai.a <= 0) S.ais.splice(i, 1);
  }
  for (let i = S.sws.length - 1; i >= 0; i--) {
    const w = S.sws[i]; w.r += (w.rmax - w.r) * 10 * dt; w.lf -= dt;
    if (w.lf <= 0) S.sws.splice(i, 1);
  }
  for (let i = S.mflash.length - 1; i >= 0; i--) {
    const mf = S.mflash[i]; mf.lf -= dt;
    if (mf.lf <= 0) S.mflash.splice(i, 1);
  }
}

// === 캔버스 렌더링 (16:9 AAA SF 비주얼) ===
function drawGrid(bg, gc) {
  ctx.fillStyle = bg; ctx.fillRect(0, 0, LW, LH);
  // 중앙 성운(Nebula) 그라데이션
  const neb = ctx.createRadialGradient(LW / 2, LH / 2, 40, LW / 2, LH / 2, LW * 0.6);
  neb.addColorStop(0, "rgba(135, 55, 225, 0.16)");
  neb.addColorStop(0.5, "rgba(45, 165, 235, 0.06)");
  neb.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = neb; ctx.fillRect(0, 0, LW, LH);

  ctx.strokeStyle = gc; ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x <= LW; x += 64) { ctx.moveTo(x, 0); ctx.lineTo(x, LH); }
  for (let y = 0; y <= LH; y += 64) { ctx.moveTo(0, y); ctx.lineTo(LW, y); }
  ctx.stroke();
}

function drawEclipse(cx, cy, r, tv, am = 1) {
  ctx.save(); ctx.translate(cx, cy); ctx.globalAlpha = am;
  if (CFG.glow) {
    const g = ctx.createRadialGradient(0, 0, r * 0.45, 0, 0, r * 2.4);
    g.addColorStop(0, "rgba(215,95,255,0.55)");
    g.addColorStop(0.45, "rgba(80,235,255,0.22)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 2.4, 0, Math.PI * 2); ctx.fill();
  }
  [[18, "#cd73ff", 1.7], [36, "#55f0ff", -1.2], [54, "#ffdc78", 0.85]].forEach(([dr, col, spd], idx) => {
    ctx.strokeStyle = col; ctx.lineWidth = idx === 0 ? 2.5 : 1.2;
    ctx.beginPath(); ctx.arc(0, 0, r + dr, 0, Math.PI * 2); ctx.stroke();
    const ang = tv * spd + idx * 2.1;
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(Math.cos(ang) * (r + dr), Math.sin(ang) * (r + dr), idx === 0 ? 5 : 4, 0, Math.PI * 2); ctx.fill();
  });
  ctx.fillStyle = "#120e24"; ctx.strokeStyle = "#dc8cff"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function drawNeonDot(x, y, r, col) {
  if (CFG.glow) {
    ctx.shadowColor = col; ctx.shadowBlur = 16;
  }
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(x, y, Math.max(2, r * 0.45), 0, Math.PI * 2); ctx.fill();
}

function drawScene(t) {
  ctx.save();
  ctx.fillStyle = "#0b0916"; ctx.fillRect(0, 0, canvas.width, canvas.height);
  const sx = (S.shk_t > 0 && !S.over && !S.paused && !modal) ? (Math.random() - 0.5) * S.shk_i * 2 : 0;
  const sy = (S.shk_t > 0 && !S.over && !S.paused && !modal) ? (Math.random() - 0.5) * S.shk_i * 2 : 0;
  ctx.translate(offsetX + sx * viewScale, offsetY + sy * viewScale);
  ctx.scale(viewScale, viewScale);
  ctx.beginPath(); ctx.rect(0, 0, LW, LH); ctx.clip();

  if (scene !== "PLAYING") {
    drawGrid("#141129", "#221e3f");
    for (const o of bgOrbs) {
      ctx.fillStyle = o.col + "22"; ctx.strokeStyle = o.col + "55"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    const ex = scene === "HOME" ? LW * 0.76 : LW / 2;
    const ey = scene === "HOME" ? LH * 0.48 : LH / 2;
    const er = scene === "HOME" ? 155 : 140;
    drawEclipse(ex, ey, er, t * 1.1, scene === "HOME" ? 0.92 : 0.72);
    ctx.restore(); return;
  }

  const isHard = S.mode === "HARD", isHell = S.mode === "HELL", isDev = S.mode === "DEV", isGod = isDev && S.god;
  const bg = S.flash > 0 ? ["#4b1858", "#7d2a8c"] : (isHell ? ["#1d0b15", "#351426"] : (isHard ? ["#180f28", "#2d1a46"] : ["#0f1224", "#1d223f"]));
  drawGrid(bg[0], bg[1]);

  // 패럴랙스 별빛
  const ox = (S.pos[0] - LW / 2) * 0.08, oy = (S.pos[1] - LH / 2) * 0.08;
  for (const st of pStars) {
    const rx = ((st.x - ox * st.d) % LW + LW) % LW;
    const ry = ((st.y - oy * st.d) % LH + LH) % LH;
    ctx.fillStyle = `rgba(215,230,255,${0.35 + st.d * 0.55})`;
    ctx.fillRect(rx, ry, st.d > 0.7 ? 2.8 : 1.6, st.d > 0.7 ? 2.8 : 1.6);
  }
  drawEclipse(LW / 2, LH / 2 + 30, 128, S.elap * 0.7, 0.24);

  // 충격파
  for (const w of S.sws) {
    ctx.strokeStyle = w.col; ctx.globalAlpha = Math.max(0, w.lf / 0.35); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // 잔상
  const sk = SKINS[skinIdx];
  for (const a of S.ais) {
    ctx.fillStyle = sk.core; ctx.globalAlpha = Math.max(0, a.a * 0.5);
    ctx.beginPath(); ctx.arc(a.x, a.y, 14, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 파티클
  for (const p of S.pts) {
    ctx.fillStyle = p.col; ctx.globalAlpha = Math.max(0, p.lf / p.mlf);
    ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(1, p.r * (p.lf / p.mlf)), 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  // 회복 오브
  const pls = Math.sin(S.elap * 6) * 2;
  for (const h of S.heals) {
    drawNeonDot(h.x, h.y, 10 + pls, "#4bf596");
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(h.x - 5, h.y); ctx.lineTo(h.x + 5, h.y); ctx.moveTo(h.x, h.y - 5); ctx.lineTo(h.x, h.y + 5); ctx.stroke();
  }

  // 플레이어 코어
  if (!S.over) {
    const [px, py] = S.pos;
    const pcol = (S.vic || S.fever_act) ? "#ffe664" : (S.inv > 0 ? "#e1ffff" : sk.core);
    drawNeonDot(px, py, 14, pcol);
    const oa = S.elap * (S.fever_act ? 6.8 : 3.8);
    ctx.strokeStyle = S.fever_act ? "#ffdc5f" : sk.ring; ctx.lineWidth = 2;
    if (sk.shape === "circle") {
      ctx.beginPath(); ctx.arc(px, py, 22, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = sk.sat; ctx.beginPath(); ctx.arc(px + Math.cos(oa) * 22, py + Math.sin(oa) * 22, 3, 0, Math.PI * 2); ctx.fill();
    } else if (sk.shape === "tri") {
      ctx.beginPath();
      for (let i = 0; i < 3; i++) { const a = oa + i * Math.PI * 2 / 3; ctx.lineTo(px + Math.cos(a) * 24, py + Math.sin(a) * 24); }
      ctx.closePath(); ctx.stroke();
    } else if (sk.shape === "double") {
      ctx.beginPath(); ctx.arc(px, py, 21, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(px, py, 26, 0, Math.PI * 2); ctx.stroke();
    } else {
      ctx.beginPath();
      for (let i = 0; i < 4; i++) { const a = oa + i * Math.PI / 2; ctx.lineTo(px + Math.cos(a) * 25, py + Math.sin(a) * 25); }
      ctx.closePath(); ctx.stroke();
    }
    if (S.fever_act || S.auto_act || isHard) {
      for (let k = 0; k < 2; k++) {
        const da = S.elap * 5.2 + k * Math.PI;
        drawNeonDot(px + Math.cos(da) * 33, py + Math.sin(da) * 33, 4, S.fever_act ? "#ffe15f" : "#69ffc3");
      }
    }
  }

  // 총구 섬광
  for (const mf of S.mflash) {
    ctx.fillStyle = "#ffffeb"; ctx.beginPath(); ctx.arc(mf.x, mf.y, 9 * (mf.lf / 0.06), 0, Math.PI * 2); ctx.fill();
  }

  // 적 렌더링
  for (const e of S.enemies) {
    const col = e.hit > 0 ? "#ffffff" : e.col;
    const ang = Math.atan2(S.pos[1] - e.y, S.pos[0] - e.x);
    if (e.boss && e.scd > 0 && e.scd <= 0.45) {
      ctx.strokeStyle = `rgba(255,85,130,${0.75 * (1 - e.scd / 0.45)})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x + Math.cos(ang) * 220, e.y + Math.sin(ang) * 220); ctx.stroke();
    }
    ctx.save(); ctx.translate(e.x, e.y);
    if (CFG.glow) { ctx.shadowColor = col; ctx.shadowBlur = 12; }
    if (e.type === "tri") {
      ctx.rotate(ang); ctx.fillStyle = col; ctx.strokeStyle = "#fff8e1"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(e.r + 5, 0); ctx.lineTo(-e.r * 0.7, e.r * 0.85); ctx.lineTo(-e.r * 0.3, 0); ctx.lineTo(-e.r * 0.7, -e.r * 0.85); ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else if (e.type === "boss") {
      ctx.rotate(S.elap * 0.9); ctx.fillStyle = "#2a1224"; ctx.strokeStyle = col; ctx.lineWidth = 3;
      ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.lineTo(Math.cos(a) * e.r, Math.sin(a) * e.r); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, e.r * 0.38, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.rotate(S.elap * 2.2); ctx.fillStyle = "#201634"; ctx.strokeStyle = col; ctx.lineWidth = 2;
      ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; ctx.lineTo(Math.cos(a) * e.r, Math.sin(a) * e.r); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, Math.max(3, e.r * 0.38), 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    // 적 체력바
    const bw = e.r * 2, bx = e.x - e.r, by = e.y - e.r - 10;
    ctx.fillStyle = "rgba(45, 28, 48, 0.85)"; ctx.fillRect(bx, by, bw, 4);
    ctx.fillStyle = e.boss ? "#ff5f8c" : "#73ffaf";
    ctx.fillRect(bx, by, bw * Math.max(0, e.hp / e.mhp), 4);
  }

  // 탄환 (에너지 궤적 강화)
  for (const eb of S.e_bullets) drawNeonDot(eb.x, eb.y, 6.5, isHell ? "#ff5a82" : "#e65fff");
  for (const b of S.bullets) {
    const bcol = S.fever_act ? "#ffe669" : sk.bul;
    if (CFG.glow) { ctx.shadowColor = bcol; ctx.shadowBlur = 10; }
    ctx.strokeStyle = bcol; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(b.x - b.dx * 18, b.y - b.dy * 18); ctx.lineTo(b.x, b.y); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(b.x, b.y, 3.2, 0, Math.PI * 2); ctx.fill();
  }

  // 데미지 텍스트
  ctx.font = "bold 15px 'Noto Sans KR'"; ctx.textAlign = "center";
  for (const ft of S.ftxts) { ctx.fillStyle = ft.col; ctx.fillText(ft.txt, ft.x, ft.y); }

  // 시네마틱 스캔라인 & 외곽 비네팅
  ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
  for (let y = 0; y < LH; y += 4) ctx.fillRect(0, y, LW, 1);

  // 저체력 비네팅
  // 상단 HUD (16:9 와이드 코너 분리형 레이아웃 - 시야 확보 극대화)
  ctx.fillStyle = "#2a2448"; ctx.fillRect(0, 0, LW, 5);
  ctx.fillStyle = S.phase >= 45 ? "#ffe15f" : (isHell ? "#ff5f73" : "#cd69ff");
  ctx.fillRect(0, 0, LW * Math.min(1, S.p_tmr / S.p_dur), 5);

  // 좌상단: 체력 & 피버 패널
  ctx.fillStyle = "rgba(18,18,38,0.82)"; ctx.strokeStyle = isHell ? "#ff5a6e" : (isDev ? "#ffdc55" : "#41ebff"); ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(20, 16, 360, 74, 12); ctx.fill(); ctx.stroke();

  ctx.fillStyle = "#2c1e3e"; ctx.beginPath(); ctx.roundRect(34, 28, 332, 22, 6); ctx.fill();
  const hrat = clamp(S.hp / S.max_hp, 0, 1);
  if (hrat > 0) {
    ctx.fillStyle = isGod ? "#ffe141" : (hrat > 0.35 ? "#41f0c3" : "#ff5a82");
    ctx.beginPath(); ctx.roundRect(34, 28, 332 * hrat, 22, 6); ctx.fill();
  }
  ctx.fillStyle = "#fff"; ctx.font = "bold 12px 'Orbitron'"; ctx.textAlign = "center";
  ctx.fillText(`CORE INTEGRITY  ${Math.ceil(S.hp)}/${Math.ceil(S.max_hp)}`, 200, 43);

  ctx.fillStyle = "#2e261c"; ctx.beginPath(); ctx.roundRect(34, 58, 220, 18, 5); ctx.fill();
  const frat = S.fever_act ? S.fever_dur / 6 : S.fever / 100;
  if (frat > 0) {
    ctx.fillStyle = "#ffe155"; ctx.beginPath(); ctx.roundRect(34, 58, 220 * frat, 18, 5); ctx.fill();
  }
  ctx.fillStyle = "#fff"; ctx.font = "bold 11px 'Orbitron'";
  ctx.fillText(S.fever_act ? "FEVER x2!" : (S.combo > 1 ? `COMBO x${S.combo}` : "FEVER"), 144, 71);
  ctx.textAlign = "right"; ctx.fillStyle = "#94a3b8"; ctx.font = "12px 'Noto Sans KR'";
  ctx.fillText(`ATK ${S.dmg} • ${S.cnt}발`, 366, 72);

  // 우상단: 페이즈 & 점수 패널
  ctx.fillStyle = "rgba(18,18,38,0.82)"; ctx.strokeStyle = "#af6eff"; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(LW - 340, 16, 320, 74, 12); ctx.fill(); ctx.stroke();
  ctx.textAlign = "right"; ctx.font = "bold 24px 'Orbitron'"; ctx.fillStyle = isDev ? "#fff091" : "#e1b4ff";
  ctx.fillText(`${S.score.toLocaleString()} PTS`, LW - 36, 48);
  ctx.font = "bold 12px 'Orbitron'"; ctx.fillStyle = "#5ff5ff";
  ctx.fillText(`ECLIPSE ${S.endless ? S.phase : `${S.phase}/${MAX_ENDING_PHASE}`}  •  ${S.mode}  •  KILLS ${S.kills}`, LW - 36, 73);

  // 하단 중앙: 콤팩트 스킬 도크
  const dw = 680, dx = (LW - dw) / 2, dy = LH - 58;
  ctx.fillStyle = "rgba(14,13,28,0.82)"; ctx.strokeStyle = "rgba(175,110,255,0.45)"; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.roundRect(dx, dy, dw, 42, 12); ctx.fill(); ctx.stroke();

  const bw = (dw - 40) / 3;
  const drawB = (idx, label, st, col, rdy) => {
    const x = dx + 10 + idx * (bw + 10);
    ctx.fillStyle = rdy ? "rgba(60,40,95,0.68)" : "rgba(30,28,50,0.85)";
    ctx.strokeStyle = rdy ? col : "#58567a"; ctx.lineWidth = rdy ? 2 : 1;
    ctx.beginPath(); ctx.roundRect(x, dy + 6, bw, 30, 8); ctx.fill(); ctx.stroke();
    ctx.textAlign = "left"; ctx.fillStyle = "#f2f5ff"; ctx.font = "bold 12px 'Noto Sans KR'"; ctx.fillText(label, x + 10, dy + 25);
    ctx.textAlign = "right"; ctx.fillStyle = rdy ? col : "#b4b9d2"; ctx.fillText(st, x + bw - 10, dy + 25);
  };
  drawB(0, isHard ? "데스크루저 파동" : "[E] 이클립스 펄스", isHard ? `${(DEATH_CRUISER_INTERVAL - S.dc_cd).toFixed(1)}초` : (isGod ? "무한" : (S.ult_cd <= 0 ? "READY" : `${S.ult_cd.toFixed(1)}초`)), "#d27dff", isHard ? S.dc_cd > 4.2 : (isGod || S.ult_cd <= 0));
  drawB(1, isHard ? "상시 오버드라이브" : "[Space] 오버드라이브", isHard ? "ACTIVE" : (S.auto_act ? `${S.auto_dur.toFixed(1)}초` : (S.auto_cd <= 0 ? "READY" : `${S.auto_cd.toFixed(1)}초`)), "#64ffc3", isHard || S.auto_act || S.auto_cd <= 0);
  drawB(2, "[우클릭] 위상 도약", isGod ? "무한" : (S.dash_cd <= 0 ? "READY" : `${S.dash_cd.toFixed(1)}초`), sk.core, isGod || S.dash_cd <= 0);

  if (S.alert_t > 0) {
    ctx.fillStyle = "rgba(85,28,98,0.9)"; ctx.strokeStyle = "#ff87f0"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(LW / 2 - 280, 108, 560, 36, 9); ctx.fill(); ctx.stroke();
    ctx.textAlign = "center"; ctx.fillStyle = "#ffeeff"; ctx.font = "bold 14px 'Noto Sans KR'";
    ctx.fillText(`⚠ ECLIPSE ${S.phase} 돌파! 적 강화 및 스폰 배율 +0.5 상승!`, LW / 2, 131);
  }

  // 하단 우측 미니 조작 가이드
  ctx.textAlign = "right"; ctx.fillStyle = isDev ? "#ffe15f" : "rgba(190,185,220,0.75)"; ctx.font = "11px 'Noto Sans KR'";
  ctx.fillText(isDev ? "F1~F8: 디버그" : "WASD:이동 | 좌클릭:사격 | 우클릭:도약 | Shift:감속 | ESC:일시정지", LW - 20, LH - 14);

  ctx.restore();
}

renderUI();
requestAnimationFrame(loop);
