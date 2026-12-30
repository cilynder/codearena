"use strict";

// ===== 게임 설정값 =====
const WIDTH = 960;
const HEIGHT = 520;
const GROUND_Y = 430;
const GRAVITY = 0.42;
const FIXED_POWER = 75.0;
const SLAM_COOLDOWN = 3.0;
const LOG_LAUNCH_DELAY = 1.0;
const LOG_SIZE = 40.0;
const LOG_SCALE = LOG_SIZE / 24.0;
const CLOUD_HOVER_DURATION = 0.2;
const CLOUD_BOUNCER_BASE_WIDTH = 68.0;
const MAX_ALTITUDE_PX = 950.0;
const FRAME_MS = 1000 / 60;

// 노움 단일 설정 (블루 요정 1종)
const GNOME_INFO = {
  name: "블루 요정",
  silhouette: "classic",
  size_scale: 1.00,
  body_fill: "#1E88E5",
  body_outline: "#0D47A1",
  hat_fill: "#E53935",
  hat_outline: "#B71C1C",
  skin_fill: "#FFCCBC",
  beard_fill: "#FFFFFF",
  speed_mult: 1.0,
  gravity_mult: 1.0,
  hover_bonus: 0.0,
  bonus_flowers: 0,
};

const MUSHROOM_TYPES = {
  red: {
    cap_color: "#EF5350",
    rim_color: "#C62828",
    spot_color: "#FFFFFF",
    vy_mult: 0.92,
    vx_mult: 1.08,
    vx_bonus: 1.5,
    flowers: 5,
  },
  yellow: {
    cap_color: "#FFEE58",
    rim_color: "#F9A825",
    spot_color: "#FFFDE7",
    vy_mult: 0.85,
    vx_mult: 1.24,
    vx_bonus: 4.2,
    flowers: 6,
  },
  purple: {
    cap_color: "#AB47BC",
    rim_color: "#6A1B9A",
    spot_color: "#F3E5F5",
    vy_mult: 1.25,
    vx_mult: 1.12,
    vx_bonus: 2.0,
    flowers: 8,
  },
};

// ===== 파이썬 기능을 대신하는 도우미 =====
const monotonic = () => performance.now() / 1000;
const radians = (deg) => (deg * Math.PI) / 180;
const mod = (a, n) => ((a % n) + n) % n;
const uniform = (a, b) => a + (b - a) * Math.random();
const randint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const choice = (list) => list[Math.floor(Math.random() * list.length)];

function weighted_choice(items, weights) {
  let total = 0;
  for (const w of weights) total += w;
  const pick = Math.random() * total;
  let sum = 0;
  for (let i = 0; i < items.length; i++) {
    sum += weights[i];
    if (pick < sum) return items[i];
  }
  return items[items.length - 1];
}

// 파이썬 random.Random(seed)와 같은 숫자를 내는 난수 (별 위치, 잔디 질감을 원본과 똑같이 하려고 사용)
class PyRandom {
  constructor(seed) {
    const mt = new Uint32Array(624);
    const init = (s) => {
      mt[0] = s;
      for (let i = 1; i < 624; i++) {
        mt[i] = Math.imul(1812433253, mt[i - 1] ^ (mt[i - 1] >>> 30)) + i;
      }
    };
    init(19650218);
    let i = 1;
    for (let k = 0; k < 624; k++) {
      mt[i] = (mt[i] ^ Math.imul(mt[i - 1] ^ (mt[i - 1] >>> 30), 1664525)) + seed;
      i++;
      if (i >= 624) { mt[0] = mt[623]; i = 1; }
    }
    for (let k = 0; k < 623; k++) {
      mt[i] = (mt[i] ^ Math.imul(mt[i - 1] ^ (mt[i - 1] >>> 30), 1566083941)) - i;
      i++;
      if (i >= 624) { mt[0] = mt[623]; i = 1; }
    }
    mt[0] = 0x80000000;
    this.mt = mt;
    this.index = 624;
  }

  next32() {
    const mt = this.mt;
    if (this.index >= 624) {
      for (let k = 0; k < 624; k++) {
        const y = (mt[k] & 0x80000000) | (mt[(k + 1) % 624] & 0x7fffffff);
        mt[k] = mt[(k + 397) % 624] ^ (y >>> 1) ^ (y & 1 ? 0x9908b0df : 0);
      }
      this.index = 0;
    }
    let y = mt[this.index++];
    y ^= y >>> 11;
    y ^= (y << 7) & 0x9d2c5680;
    y ^= (y << 15) & 0xefc60000;
    y ^= y >>> 18;
    return y >>> 0;
  }

  random() {
    const a = this.next32() >>> 5;
    const b = this.next32() >>> 6;
    return (a * 67108864 + b) / 9007199254740992;
  }

  uniform(a, b) {
    return a + (b - a) * this.random();
  }
}

// tkinter Canvas와 같은 이름의 그리기 함수들
class TkCanvas {
  constructor(element) {
    this.element = element;
    this.ctx = element.getContext("2d");
    this.layer = document.createElement("canvas");
    this.layer.width = WIDTH;
    this.layer.height = HEIGHT;
    this.layer_ctx = this.layer.getContext("2d");
    this.stipples = {
      gray50: this._make_stipple([0x5, 0xa]),
      gray75: this._make_stipple([0x7, 0xd]),
    };
  }

  _make_stipple(rows) {
    const tile = document.createElement("canvas");
    tile.width = 4;
    tile.height = rows.length;
    const c = tile.getContext("2d");
    rows.forEach((bits, y) => {
      for (let x = 0; x < 4; x++) {
        if (bits & (1 << x)) c.fillRect(x, y, 1, 1);
      }
    });
    return this.layer_ctx.createPattern(tile, "repeat");
  }

  _paint({ fill = "", outline = "", width = 1 }, join) {
    const c = this.ctx;
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (outline) {
      c.strokeStyle = outline;
      c.lineWidth = width;
      c.lineJoin = join;
      c.stroke();
    }
  }

  delete_all() {
    this.ctx.clearRect(0, 0, WIDTH, HEIGHT);
  }

  create_image(x, y, image) {
    this.ctx.drawImage(image, Math.round(x), Math.round(y));
  }

  create_oval(x0, y0, x1, y1, opt) {
    const c = this.ctx;
    c.beginPath();
    c.ellipse((x0 + x1) / 2, (y0 + y1) / 2, Math.abs(x1 - x0) / 2, Math.abs(y1 - y0) / 2, 0, 0, Math.PI * 2);
    this._paint(opt, "round");
  }

  create_rectangle(x0, y0, x1, y1, opt) {
    x0 = Math.round(x0);
    y0 = Math.round(y0);
    x1 = Math.round(x1);
    y1 = Math.round(y1);
    if (opt.stipple) {
      const l = this.layer_ctx;
      l.globalCompositeOperation = "copy";
      l.fillStyle = this.stipples[opt.stipple];
      l.save();
      l.beginPath();
      l.rect(x0, y0, x1 - x0, y1 - y0);
      l.clip();
      l.fillRect(x0, y0, x1 - x0, y1 - y0);
      l.globalCompositeOperation = "source-in";
      l.fillStyle = opt.fill;
      l.fillRect(x0, y0, x1 - x0, y1 - y0);
      l.restore();
      const h = Math.min(y1, HEIGHT) - y0;
      this.ctx.drawImage(this.layer, x0, y0, x1 - x0, h, x0, y0, x1 - x0, h);
      return;
    }
    const half = opt.outline && (opt.width || 1) % 2 === 1 ? 0.5 : 0;
    this.ctx.beginPath();
    this.ctx.rect(x0 + half, y0 + half, x1 - x0, y1 - y0);
    this._paint(opt, "miter");
  }

  create_polygon(pts, opt) {
    const c = this.ctx;
    const n = pts.length / 2;
    c.beginPath();
    if (opt.smooth) {
      c.moveTo((pts[2 * n - 2] + pts[0]) / 2, (pts[2 * n - 1] + pts[1]) / 2);
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        c.quadraticCurveTo(
          pts[2 * i], pts[2 * i + 1],
          (pts[2 * i] + pts[2 * j]) / 2, (pts[2 * i + 1] + pts[2 * j + 1]) / 2
        );
      }
    } else {
      c.moveTo(pts[0], pts[1]);
      for (let i = 1; i < n; i++) c.lineTo(pts[2 * i], pts[2 * i + 1]);
    }
    c.closePath();
    this._paint(opt, "round");
  }

  create_line(x0, y0, x1, y1, { fill, width = 1, dash = [], capstyle = "butt" }) {
    const c = this.ctx;
    c.beginPath();
    c.moveTo(x0, y0);
    c.lineTo(x1, y1);
    c.strokeStyle = fill;
    c.lineWidth = width;
    c.lineCap = capstyle;
    c.setLineDash(dash);
    c.stroke();
    c.setLineDash([]);
    c.lineCap = "butt";
  }

  create_arc(x0, y0, x1, y1, { start, extent, style = "pieslice", ...opt }) {
    const c = this.ctx;
    const cx = (x0 + x1) / 2;
    const cy = (y0 + y1) / 2;
    c.beginPath();
    if (style === "pieslice") c.moveTo(cx, cy);
    c.ellipse(cx, cy, (x1 - x0) / 2, (y1 - y0) / 2, 0, -radians(start), -radians(start + extent), extent > 0);
    if (style !== "arc") c.closePath();
    this._paint(opt, "round");
  }

  create_text(x, y, { text, size, bold = false, fill, anchor = "center" }) {
    const c = this.ctx;
    c.font = `${bold ? "bold " : ""}${size}pt "맑은 고딕", "Malgun Gothic", "Apple SD Gothic Neo", sans-serif`;
    c.fillStyle = fill;
    c.textAlign = anchor === "nw" ? "left" : "center";
    c.textBaseline = "alphabetic";
    const m = c.measureText(text);
    const up = m.fontBoundingBoxAscent;
    const down = m.fontBoundingBoxDescent;
    c.fillText(text, x, Math.round(anchor === "nw" ? y + up : y + (up - down) / 2));
  }
}

// ===== 게임 본체 =====
class GardenGnomesActionGame {
  constructor(element) {
    this.canvas = new TkCanvas(element);

    this.bg_sky_img = this._build_hd_sky_image();
    this.bg_ground_img = this._build_hd_ground_image();
    this.stars = this._build_stars();

    this.best_distance_m = 0;
    this.reset_game();

    window.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return; // Ctrl+R 새로고침 등은 브라우저에 맡김
      if (e.code === "Space" || e.key === "Enter") {
        e.preventDefault();
        this.on_action_key();
      } else if (e.code === "KeyR" || e.key === "r" || e.key === "R") {
        this.on_restart_key();
      }
    });
    element.addEventListener("pointerdown", (e) => {
      if (e.button === 0) this.on_canvas_click();
    });
    this.start_loop();
  }

  _lerp(a, b, t) {
    return a + (b - a) * t;
  }

  _rgb_to_hex(r, g, b) {
    const h = (v) => Math.max(0, Math.min(255, Math.trunc(v))).toString(16).padStart(2, "0");
    return `#${h(r)}${h(g)}${h(b)}`;
  }

  _build_stars() {
    const rng = new PyRandom(108);
    const star_list = [];
    for (let i = 0; i < 42; i++) {
      star_list.push({
        x: rng.uniform(20.0, WIDTH - 20.0),
        y: rng.uniform(14.0, HEIGHT * 0.68),
        r: rng.uniform(1.2, 2.6),
        phase: rng.uniform(0.0, Math.PI * 2.0),
      });
    }
    return star_list;
  }

  _make_image(height, pixel_rows) {
    const img = document.createElement("canvas");
    img.width = WIDTH;
    img.height = height;
    const c = img.getContext("2d");
    const data = c.createImageData(WIDTH, height);
    let i = 0;
    const put = (r, g, b) => {
      data.data[i++] = Math.trunc(r);
      data.data[i++] = Math.trunc(g);
      data.data[i++] = Math.trunc(b);
      data.data[i++] = 255;
    };
    for (let y = 0; y < height; y++) pixel_rows(y, put);
    c.putImageData(data, 0, 0);
    return img;
  }

  // 부드러운 하늘 그라데이션과 태양 글로우가 들어간 고해상도 배경 이미지를 생성합니다.
  _build_hd_sky_image() {
    const sun_x = 770.0;
    const sun_y = 92.0;
    return this._make_image(HEIGHT, (y, put) => {
      const t = Math.min(1.0, y / GROUND_Y);
      const base_r = this._lerp(72.0, 224.0, t ** 1.15);
      const base_g = this._lerp(168.0, 244.0, t ** 1.05);
      const base_b = this._lerp(232.0, 238.0, t ** 0.95);

      for (let x = 0; x < WIDTH; x++) {
        const dist = Math.hypot(x - sun_x, y - sun_y);
        const glow = Math.max(0.0, 1.0 - dist / 240.0) ** 2.2;
        put(base_r + glow * 32.0, base_g + glow * 26.0, base_b - glow * 10.0);
      }
    });
  }

  // 그라데이션과 잔디 질감이 살아 있는 고해상도 지면 이미지를 생성합니다.
  _build_hd_ground_image() {
    const ground_h = HEIGHT - GROUND_Y + 260;
    const rng = new PyRandom(42);
    return this._make_image(ground_h, (y, put) => {
      const t = Math.min(1.0, y / ground_h);
      const base_r = this._lerp(118.0, 46.0, t);
      const base_g = this._lerp(204.0, 125.0, t);
      const base_b = this._lerp(88.0, 50.0, t);

      for (let x = 0; x < WIDTH; x++) {
        const wave = Math.sin(x * 0.045 + y * 0.25) * 4.5 + Math.cos(x * 0.13 - y * 0.4) * 3.0;
        const grain = rng.uniform(-7.0, 7.0);
        put(base_r + wave * 0.5 + grain, base_g + wave + grain, base_b + wave * 0.4 + grain * 0.6);
      }
    });
  }

  _get_current_gnome_info() {
    return GNOME_INFO;
  }

  get_distance_m() {
    return Math.max(0, Math.trunc((this.gnome_x - 120.0) / 10.0));
  }

  // 노움이 지면(GROUND_Y)에서 높이 올라갈수록 0.0 ~ 0.82 사이의 어두움 비율을 반환합니다.
  _get_altitude_darkness() {
    const height_above_ground = Math.max(0.0, GROUND_Y - 16 - this.gnome_y);
    const ratio = Math.min(1.0, height_above_ground / MAX_ALTITUDE_PX);
    return ratio ** 1.15 * 0.82;
  }

  reset_game() {
    this.state = "aim_angle";
    this.angle_deg = 42.0;
    this.angle_dir = 1.4;
    this.power = FIXED_POWER;
    this.lever_snap = 0.0;

    this.gnome_x = 120.0;
    this.gnome_y = GROUND_Y - 24;
    this.vx = 0.0;
    this.vy = 0.0;
    this.spin = 0.0;
    this.slam_used = false;
    this.last_slam_time = -999.0;
    this.hover_until = 0.0;

    this.active_log = null;
    this.log_enter_time = 0.0;
    this.log_blast_effect = null;

    this.camera_x = 0.0;
    this.camera_y_offset = 0.0;
    this.flowers = [];
    this.bouncers = [];
    this.cloud_bouncers = [];

    this.clouds = [];
    let cur_cx = 120.0;
    for (let idx = 0; idx < 14; idx++) {
      const w = randint(124, 298);
      let cx, cy;
      if (idx === 0) {
        cx = cur_cx;
        cy = randint(8, 78);
      } else if (idx % 3 === 0) {
        const prev = this.clouds[this.clouds.length - 1];
        cx = prev.x + randint(25, 85);
        cy = Math.max(6.0, Math.min(84.0, prev.y + uniform(-12.0, 12.0)));
      } else {
        cur_cx += randint(220, 360);
        cx = cur_cx;
        cy = randint(8, 78);
      }
      this.clouds.push({ x: cx, y: cy, w: w, h_scale: uniform(0.28, 0.44) });
    }

    this.last_generated_x = 420.0;
    this.last_cloud_x = 320.0;
    this._generate_world_ahead(2500);

    const [tip_x, tip_y] = this._get_catapult_tip_world();
    this.gnome_x = tip_x;
    this.gnome_y = tip_y - 6.0;
    this.spin = -(90.0 - this.angle_deg) * 0.35;
  }

  _get_slam_cooldown_remaining() {
    const elapsed = monotonic() - this.last_slam_time;
    return Math.max(0.0, SLAM_COOLDOWN - elapsed);
  }

  _get_log_remaining_sec() {
    const elapsed = monotonic() - this.log_enter_time;
    return Math.max(0.0, LOG_LAUNCH_DELAY - elapsed);
  }

  _generate_world_ahead(target_x) {
    while (this.last_generated_x < target_x) {
      const step = randint(420, 560);
      this.last_generated_x += step;
      const b_type = weighted_choice(["mushroom", "log", null], [32, 33, 35]);
      if (b_type === null) continue;
      const m_color = b_type === "mushroom" ? choice(["red", "yellow", "purple"]) : null;
      const radius = b_type === "mushroom" ? 24 : Math.round(LOG_SIZE);
      this.bouncers.push({
        x: this.last_generated_x,
        type: b_type,
        mushroom_color: m_color,
        radius: radius,
        used_log: false,
      });
    }

    while (this.last_cloud_x < target_x) {
      const c_step = randint(360, 620);
      this.last_cloud_x += c_step;
      if (Math.random() < 0.75) {
        const c_size = uniform(96.0, 128.0);
        const c_scale = c_size / CLOUD_BOUNCER_BASE_WIDTH;
        this.cloud_bouncers.push({
          x: this.last_cloud_x,
          y: randint(GROUND_Y - 470, GROUND_Y - 280),
          rx: c_size * 0.5,
          ry: 18.0 * c_scale,
          scale: c_scale,
          bounce_anim: 0.0,
          triggered: false,
        });
      }
    }
  }

  _update_gnome_camera() {
    const target_cam_x = Math.max(0.0, this.gnome_x - WIDTH * 0.5);
    this.camera_x += (target_cam_x - this.camera_x) * 0.25;

    const anchor_y = GROUND_Y - 120.0;
    const target_y_off = Math.min(0.0, Math.max(-220.0, (this.gnome_y - anchor_y) * 0.55));
    this.camera_y_offset += (target_y_off - this.camera_y_offset) * 0.20;
  }

  _get_lever_angles() {
    const front_deg = Math.min(82.0, this.angle_deg + this.lever_snap * 22.0);
    return [front_deg, front_deg];
  }

  _get_catapult_tip_world() {
    const pivot_x = 120.0;
    const pivot_y = GROUND_Y - 28;
    const [front_deg] = this._get_lever_angles();
    const rad = radians(front_deg);
    const arm_len = 58.0;
    const tip_x = pivot_x + Math.cos(rad) * arm_len;
    const tip_y = pivot_y - Math.sin(rad) * arm_len;
    return [tip_x, tip_y];
  }

  on_restart_key() {
    this.reset_game();
  }

  on_action_key() {
    const g_info = this._get_current_gnome_info();
    if (this.state === "aim_angle") {
      this.lever_snap = 1.0;
      const [tip_x, tip_y] = this._get_catapult_tip_world();
      const rad = radians(this.angle_deg);
      const speed = (11.0 + (FIXED_POWER / 100.0) * 14.5) * g_info.speed_mult;
      this.gnome_x = tip_x;
      this.gnome_y = tip_y - 6.0;
      this.vx = Math.cos(rad) * speed;
      this.vy = -Math.sin(rad) * speed;
      this.state = "flying";
    } else if (this.state === "flying") {
      if (this._get_slam_cooldown_remaining() <= 0.0 && this.vy < 14.0) {
        this.hover_until = 0.0;
        this.vy = 16.5;
        this.slam_used = true;
        this.last_slam_time = monotonic();
      }
    }
  }

  on_canvas_click() {
    if (this.state === "gameover") {
      this.reset_game();
    } else {
      this.on_action_key();
    }
  }

  _spawn_flowers(center_x, count = 3) {
    const g_info = this._get_current_gnome_info();
    const total_count = Math.max(1, count + g_info.bonus_flowers);
    const colors = ["#FF5252", "#FFD54F", "#BA68C8", "#FF8A65", "#FFFFFF"];
    for (let i = 0; i < total_count; i++) {
      const fx = center_x + uniform(-28, 28);
      if (fx > 160) {
        this.flowers.push({ x: fx, color: choice(colors), size: randint(6, 10) });
      }
    }
  }

  _launch_from_log() {
    if (this.active_log === null) {
      this.state = "flying";
      return;
    }

    const bx = this.active_log.x;
    this.gnome_x = bx + LOG_SIZE;
    this.gnome_y = GROUND_Y - 20;
    this.vx = Math.min(42.0, Math.max(24.0, this.vx * 1.45 + 8.0));
    this.vy = -Math.min(20.0, 12.5 + Math.abs(this.vx) * 0.24);
    this.spin += 90.0;
    this.log_blast_effect = {
      x: bx + LOG_SIZE,
      y: GROUND_Y - 14,
      until: monotonic() + 0.35,
    };
    this._spawn_flowers(bx + LOG_SIZE, 8);

    this.active_log.used_log = true;
    this.active_log = null;
    this.slam_used = false;
    this.state = "flying";
  }

  update() {
    const now = monotonic();
    const g_info = this._get_current_gnome_info();

    if (this.log_blast_effect !== null && now >= this.log_blast_effect.until) {
      this.log_blast_effect = null;
    }

    if (this.lever_snap > 0.0) {
      this.lever_snap = Math.max(0.0, this.lever_snap - 0.12);
    }

    for (const cb of this.cloud_bouncers) {
      if (cb.bounce_anim > 0.0) {
        cb.bounce_anim = Math.max(0.0, cb.bounce_anim - 0.08);
      }
    }

    if (this.state === "aim_angle") {
      this.angle_deg += this.angle_dir;
      if (this.angle_deg >= 75.0) {
        this.angle_deg = 75.0;
        this.angle_dir = -Math.abs(this.angle_dir);
      } else if (this.angle_deg <= 15.0) {
        this.angle_deg = 15.0;
        this.angle_dir = Math.abs(this.angle_dir);
      }

      const [tip_x, tip_y] = this._get_catapult_tip_world();
      this.gnome_x = tip_x;
      this.gnome_y = tip_y - 6.0;
      this.spin = -(90.0 - this.angle_deg) * 0.35;
    } else if (this.state === "in_log") {
      if (this.active_log !== null) {
        this.gnome_x = this.active_log.x - 4.0;
        this.gnome_y = GROUND_Y - 12 * LOG_SCALE;
      }
      this._generate_world_ahead(this.gnome_x + 1500);
      this._update_gnome_camera();

      if (now - this.log_enter_time >= LOG_LAUNCH_DELAY) {
        this._launch_from_log();
      }
    } else if (this.state === "flying") {
      const prev_y = this.gnome_y;
      this.gnome_x += this.vx;

      if (now < this.hover_until) {
        this.vy = 0.0;
      } else {
        this.gnome_y += this.vy;
        this.vy += GRAVITY * g_info.gravity_mult;
      }

      const spin_mult = this.slam_used ? 2.2 : 1.0;
      this.spin += (this.vx * 1.1 + this.vy * 0.25) * spin_mult;

      this._generate_world_ahead(this.gnome_x + 1500);

      // 떨어지는 중(vy > 0) 구름 윗면에 닿을 때만 채공 발동; 아랫면에서 올라올 때는 통과
      if (this.vy > 0.0) {
        const gnome_half_h = 12.0 * g_info.size_scale;
        const prev_bottom = prev_y + gnome_half_h;
        const cur_bottom = this.gnome_y + gnome_half_h;

        for (const cb of this.cloud_bouncers) {
          if (cb.triggered) continue;
          const top_y = cb.y - cb.ry;
          const dx = Math.abs(this.gnome_x - cb.x);
          if (dx <= cb.rx + 12.0 && prev_bottom <= top_y + 6.0 && cur_bottom >= top_y - 2.0) {
            cb.triggered = true;
            cb.bounce_anim = 1.0;
            this.gnome_y = top_y - gnome_half_h;
            this.vy = 0.0;
            this.slam_used = false;
            const hover_time = CLOUD_HOVER_DURATION + g_info.hover_bonus;
            this.hover_until = now + hover_time;
            this._spawn_flowers(cb.x, 3);
            break;
          }
        }
      }

      for (const b of this.bouncers) {
        const bx = b.x;
        const by = GROUND_Y - 14 * (b.type === "log" ? LOG_SCALE : 1.0);
        const dist = Math.hypot(this.gnome_x - bx, this.gnome_y - by);
        if (dist < b.radius + 16 && this.vy > 0) {
          if (b.type === "mushroom") {
            const boost = this.slam_used ? 1.32 : 1.12;
            const m_info = MUSHROOM_TYPES[b.mushroom_color];
            this.vy = -Math.max(12.0, Math.abs(this.vy) * m_info.vy_mult) * boost;
            this.vx = Math.min(32.0, this.vx * m_info.vx_mult + m_info.vx_bonus);
            this.slam_used = false;
            this._spawn_flowers(bx, m_info.flowers);
            break;
          } else if (!b.used_log) {
            this.active_log = b;
            this.log_enter_time = now;
            this.slam_used = false;
            this.hover_until = 0.0;
            this.gnome_x = bx - 4.0;
            this.gnome_y = GROUND_Y - 12 * LOG_SCALE;
            this.state = "in_log";
            this._spawn_flowers(bx, 5);
            break;
          }
        }
      }

      if (this.state === "flying" && this.gnome_y >= GROUND_Y - 16) {
        this.gnome_y = GROUND_Y - 16;
        this._spawn_flowers(this.gnome_x, this.slam_used ? 3 : 1);

        if (this.slam_used) {
          this.vy = -11.5;
          this.vx *= 0.92;
          this.spin += 90.0;
          this.slam_used = false;
        } else {
          this.vy = -this.vy * 0.52;
          this.vx *= 0.80;
          this.spin += 35.0;
        }

        if (Math.abs(this.vy) < 1.8 && this.vx < 1.2) {
          this.vx = 0.0;
          this.vy = 0.0;
          this.spin = 0.0;
          this.state = "gameover";
          const dist_m = this.get_distance_m();
          if (dist_m > this.best_distance_m) {
            this.best_distance_m = dist_m;
          }
        }
      }

      this._update_gnome_camera();
      const cur_dist_m = this.get_distance_m();
      if (cur_dist_m > this.best_distance_m) {
        this.best_distance_m = cur_dist_m;
      }
    }
  }

  _rotate_point(lx, ly, cx, cy, cos_a, sin_a) {
    const rx = lx * cos_a - ly * sin_a;
    const ry = lx * sin_a + ly * cos_a;
    return [cx + rx, cy + ry];
  }

  _draw_rotated_oval(cx, cy, lx, ly, rx_rad, ry_rad, cos_a, sin_a, { fill, outline = "", width = 1 }) {
    const pts = [];
    for (let i = 0; i < 16; i++) {
      const theta = (2.0 * Math.PI * i) / 16;
      const px = lx + Math.cos(theta) * rx_rad;
      const py = ly + Math.sin(theta) * ry_rad;
      pts.push(...this._rotate_point(px, py, cx, cy, cos_a, sin_a));
    }
    this.canvas.create_polygon(pts, { fill, outline, width, smooth: true });
  }

  _draw_gnome(gx, gy, angle_deg) {
    const g_info = this._get_current_gnome_info();
    const s = g_info.size_scale;
    const rad = radians(angle_deg);
    const cos_a = Math.cos(rad);
    const sin_a = Math.sin(rad);

    if (monotonic() < this.hover_until) {
      const aura_r = 24.0 * s;
      this.canvas.create_oval(gx - aura_r, gy - aura_r, gx + aura_r, gy + aura_r, { outline: "#FFFFFF", width: 2 });
    }

    if (this.slam_used) {
      const slam_r = 26.0 * s;
      this.canvas.create_oval(gx - slam_r, gy - slam_r, gx + slam_r, gy + slam_r, { outline: "#FF6F00", width: 3 });
    }

    this._draw_rotated_oval(gx, gy, 0.0, 6.0 * s, 12.0 * s, 12.0 * s, cos_a, sin_a,
      { fill: g_info.body_fill, outline: g_info.body_outline, width: 2 });
    this._draw_rotated_oval(gx, gy, 0.0, 2.0 * s, 9.5 * s, 7.5 * s, cos_a, sin_a,
      { fill: g_info.beard_fill, outline: "#CFD8DC", width: 1 });
    this._draw_rotated_oval(gx, gy, 0.0, -8.5 * s, 8.8 * s, 7.5 * s, cos_a, sin_a,
      { fill: g_info.skin_fill, outline: "" });
    this._draw_rotated_oval(gx, gy, 4.5 * s, -7.2 * s, 4.2 * s, 3.6 * s, cos_a, sin_a,
      { fill: g_info.skin_fill, outline: "#D7CCC8", width: 1 });

    const hat_local = [[-10.5 * s, -12.5 * s], [10.5 * s, -12.5 * s], [0.0, -33.0 * s]];
    const hat_pts = [];
    for (const [lx, ly] of hat_local) {
      hat_pts.push(...this._rotate_point(lx, ly, gx, gy, cos_a, sin_a));
    }
    this.canvas.create_polygon(hat_pts, { fill: g_info.hat_fill, outline: g_info.hat_outline, width: 1 });
  }

  // 고도에 따라 어두워지는 하늘 밴드와 고공 별빛, 태양을 그립니다.
  _draw_altitude_sky(y_off, darkness) {
    this.canvas.create_image(0, Math.trunc(-y_off * 0.35), this.bg_sky_img);

    if (darkness > 0.01) {
      const top_r = this._lerp(72.0, 10.0, darkness);
      const top_g = this._lerp(168.0, 16.0, darkness);
      const top_b = this._lerp(232.0, 44.0, darkness);

      const bot_r = this._lerp(224.0, 26.0, darkness * 0.85);
      const bot_g = this._lerp(244.0, 46.0, darkness * 0.85);
      const bot_b = this._lerp(238.0, 92.0, darkness * 0.85);

      const bands = 16;
      const band_h = HEIGHT / bands;
      for (let idx = 0; idx < bands; idx++) {
        const t = idx / (bands - 1);
        const strength = darkness * (1.0 - t * 0.45);
        const r = this._lerp(top_r, bot_r, t) * (1.0 - strength * 0.45);
        const g = this._lerp(top_g, bot_g, t) * (1.0 - strength * 0.45);
        const b = this._lerp(top_b, bot_b, t) * (1.0 - strength * 0.35);
        const y0 = idx * band_h;
        const y1 = y0 + band_h + 1.0;
        this.canvas.create_rectangle(0, y0, WIDTH, y1, {
          fill: this._rgb_to_hex(r, g, b), outline: "", stipple: darkness < 0.45 ? "gray50" : "gray75",
        });
      }

      if (darkness > 0.22) {
        const star_alpha = Math.min(1.0, (darkness - 0.22) / 0.55);
        const now_t = monotonic() * 3.0;
        for (const st of this.stars) {
          const twinkle = 0.65 + 0.35 * Math.sin(now_t + st.phase);
          if (star_alpha * twinkle < 0.25) continue;
          const sr = st.r * twinkle;
          const sy = st.y - y_off * 0.15;
          if (0 <= sy && sy <= HEIGHT) {
            this.canvas.create_oval(st.x - sr, sy - sr, st.x + sr, sy + sr, { fill: "#FFFDE7", outline: "" });
          }
        }
      }
    }

    const sun_r = this._lerp(255.0, 190.0, darkness);
    const sun_g = this._lerp(249.0, 180.0, darkness);
    const sun_b = this._lerp(196.0, 150.0, darkness);
    const sun_col = this._rgb_to_hex(sun_r, sun_g, sun_b);
    this.canvas.create_oval(742, 64 - y_off * 0.25, 798, 120 - y_off * 0.25,
      { fill: sun_col, outline: "#FFEE58", width: 3 });
  }

  _draw_distant_hills(ground_y, cam) {
    const far_pts = [0.0, ground_y];
    for (let x = 0; x < WIDTH + 40; x += 40) {
      const wx = x + cam * 0.14;
      const hy = ground_y - 68 - 22 * Math.sin(wx * 0.0042) - 10 * Math.cos(wx * 0.0095);
      far_pts.push(x, hy);
    }
    far_pts.push(WIDTH, ground_y);
    this.canvas.create_polygon(far_pts, { fill: "#81C784", outline: "", smooth: true });

    const bush_spacing = 110;
    const b_start = Math.floor((cam * 0.14) / bush_spacing) - 1;
    const b_end = b_start + Math.floor(WIDTH / bush_spacing) + 3;
    for (let idx = b_start; idx < b_end; idx++) {
      const bx = idx * bush_spacing - mod(cam * 0.14, bush_spacing);
      const wx = bx + cam * 0.14;
      const hy = ground_y - 68 - 22 * Math.sin(wx * 0.0042) - 10 * Math.cos(wx * 0.0095);
      this.canvas.create_oval(bx - 16, hy - 8, bx + 16, hy + 8, { fill: "#66BB6A", outline: "" });
    }

    const near_pts = [0.0, ground_y];
    for (let x = 0; x < WIDTH + 32; x += 32) {
      const wx = x + cam * 0.28;
      const hy = ground_y - 38 - 14 * Math.cos(wx * 0.0065 + 1.1) - 7 * Math.sin(wx * 0.013);
      near_pts.push(x, hy);
    }
    near_pts.push(WIDTH, ground_y);
    this.canvas.create_polygon(near_pts, { fill: "#66BB6A", outline: "", smooth: true });
  }

  // 지면 아래 흙 지층, 뿌리, 자갈 장식을 그려 빈 공간을 채웁니다.
  _draw_underground_details(ground_y, cam) {
    if (ground_y >= HEIGHT) return;

    const strata_1 = ground_y + 26;
    const strata_2 = ground_y + 62;
    if (strata_1 < HEIGHT) {
      this.canvas.create_line(0, strata_1, WIDTH, strata_1, { fill: "#388E3C", width: 2, dash: [8, 6] });
    }
    if (strata_2 < HEIGHT) {
      this.canvas.create_line(0, strata_2, WIDTH, strata_2, { fill: "#2E7D32", width: 2, dash: [12, 8] });
    }

    const stone_spacing = 95;
    const s_start = Math.floor(cam / stone_spacing) - 1;
    const s_end = s_start + Math.floor(WIDTH / stone_spacing) + 3;
    for (let idx = s_start; idx < s_end; idx++) {
      const sx = idx * stone_spacing - mod(cam, stone_spacing);
      if (-30 <= sx && sx <= WIDTH + 30) {
        const sy1 = ground_y + 16 + ((Math.abs(idx) * 19) % 24);
        if (sy1 < HEIGHT - 6) {
          this.canvas.create_oval(sx - 5, sy1 - 3, sx + 5, sy1 + 3, { fill: "#4E342E", outline: "" });
        }
        const sy2 = ground_y + 44 + ((Math.abs(idx) * 29) % 28);
        if (sy2 < HEIGHT - 6) {
          this.canvas.create_oval(sx + 18 - 4, sy2 - 2.5, sx + 18 + 4, sy2 + 2.5, { fill: "#3E2723", outline: "" });
        }
      }
    }
  }

  _draw_garden_fence(ground_y, cam) {
    const fence_top = ground_y - 54;
    const rail_y1 = ground_y - 38;
    const rail_y2 = ground_y - 18;
    const spacing = 36;
    const start_idx = Math.floor((cam * 0.65) / spacing) - 1;
    const end_idx = start_idx + Math.floor(WIDTH / spacing) + 4;

    this.canvas.create_line(0, rail_y1, WIDTH, rail_y1, { fill: "#ECEFF1", width: 5 });
    this.canvas.create_line(0, rail_y2, WIDTH, rail_y2, { fill: "#ECEFF1", width: 5 });

    for (let idx = start_idx; idx < end_idx; idx++) {
      const px = idx * spacing - mod(cam * 0.65, spacing);
      this.canvas.create_rectangle(px - 6, fence_top + 10, px + 6, ground_y,
        { fill: "#FFFFFF", outline: "#CFD8DC", width: 1 });
      this.canvas.create_polygon([px - 6, fence_top + 10, px + 6, fence_top + 10, px, fence_top],
        { fill: "#FFFFFF", outline: "#CFD8DC", width: 1 });
    }
  }

  _draw_catapult(cat_x, ground_y) {
    const base_top = ground_y - 8;
    this.canvas.create_rectangle(cat_x - 46, base_top, cat_x + 46, ground_y,
      { fill: "#5D4037", outline: "#3E2723", width: 2 });

    const pivot_x = cat_x;
    const pivot_y = ground_y - 28;
    this.canvas.create_polygon([pivot_x - 22, base_top, pivot_x + 22, base_top, pivot_x, pivot_y],
      { fill: "#8D6E63", outline: "#3E2723", width: 2 });

    const [front_deg] = this._get_lever_angles();
    const rad = radians(front_deg);
    const cos_a = Math.cos(rad);
    const sin_a = Math.sin(rad);
    const arm_len = 58.0;
    const tail_len = 36.0;

    const tip_x = pivot_x + cos_a * arm_len;
    const tip_y = pivot_y - sin_a * arm_len;
    const tail_x = pivot_x - cos_a * tail_len;
    const tail_y = pivot_y + sin_a * tail_len;

    this.canvas.create_line(tail_x, tail_y, tip_x, tip_y, { fill: "#D7CCC8", width: 9, capstyle: "round" });
    this.canvas.create_line(tail_x, tail_y, tip_x, tip_y, { fill: "#4E342E", width: 3, capstyle: "round" });
    this.canvas.create_oval(tail_x - 9, tail_y - 9, tail_x + 9, tail_y + 9,
      { fill: "#FF7043", outline: "#3E2723", width: 2 });

    const cup_w = 14.0;
    const cup_h = 8.0;
    const perp_x = sin_a * cup_h;
    const perp_y = cos_a * cup_h;
    const dir_x = cos_a * cup_w;
    const dir_y = -sin_a * cup_w;

    const p1 = [tip_x - dir_x, tip_y - dir_y];
    const p2 = [tip_x + dir_x, tip_y + dir_y];
    const p3 = [tip_x + dir_x + perp_x, tip_y + dir_y + perp_y];
    const p4 = [tip_x - dir_x + perp_x, tip_y - dir_y + perp_y];
    this.canvas.create_polygon([...p1, ...p2, ...p3, ...p4], { fill: "#8D6E63", outline: "#3E2723", width: 2 });

    if (this.lever_snap > 0.15) {
      const snap_r = 16.0 + (1.0 - this.lever_snap) * 18.0;
      this.canvas.create_arc(tip_x - snap_r, tip_y - snap_r, tip_x + snap_r, tip_y + snap_r, {
        start: Math.max(0.0, front_deg - 28.0), extent: 56.0, style: "arc", outline: "#FFF59D", width: 3,
      });
    }

    this.canvas.create_oval(pivot_x - 6, pivot_y - 6, pivot_x + 6, pivot_y + 6,
      { fill: "#FFB300", outline: "#3E2723", width: 2 });
  }

  _draw_sky_cloud(sx, sy, w, h_scale = 0.34, darkness = 0.0) {
    const h = w * h_scale;
    const c_val = this._lerp(255.0, 125.0, darkness);
    const opt = { fill: this._rgb_to_hex(c_val, c_val * 0.98, c_val * 1.05), outline: "" };
    this.canvas.create_oval(sx, sy + h * 0.25, sx + w, sy + h, opt);
    this.canvas.create_oval(sx + w * 0.15, sy, sx + w * 0.55, sy + h * 0.85, opt);
    this.canvas.create_oval(sx + w * 0.45, sy + h * 0.1, sx + w * 0.85, sy + h * 0.9, opt);
  }

  _draw_cloud_bouncer(cx, cy, bounce_anim, scale = 1.0) {
    const squash = bounce_anim * 5.0 * scale;
    const y_off = bounce_anim * 4.0 * scale;
    const s = scale;
    this.canvas.create_oval(cx - 34 * s, cy - 8 * s + y_off + squash, cx - 8 * s, cy + 14 * s + y_off,
      { fill: "#F5F5F5", outline: "#B3E5FC", width: 2 });
    this.canvas.create_oval(cx + 8 * s, cy - 8 * s + y_off + squash, cx + 34 * s, cy + 14 * s + y_off,
      { fill: "#F5F5F5", outline: "#B3E5FC", width: 2 });
    this.canvas.create_oval(cx - 22 * s, cy - 16 * s + y_off + squash, cx + 22 * s, cy + 16 * s + y_off,
      { fill: "#FFFFFF", outline: "#B3E5FC", width: 2 });
  }

  _draw_mushroom(bx, ground_y, m_color) {
    const m_info = MUSHROOM_TYPES[m_color];
    this.canvas.create_oval(bx - 22, ground_y - 4, bx + 22, ground_y + 4, { fill: "#43A047", outline: "" });
    this.canvas.create_rectangle(bx - 7, ground_y - 18, bx + 7, ground_y,
      { fill: "#FFF8E1", outline: "#BCAAA4", width: 1 });
    this.canvas.create_arc(bx - 24, ground_y - 34, bx + 24, ground_y - 6, {
      start: 0, extent: 180, style: "chord", fill: m_info.cap_color, outline: m_info.rim_color, width: 2,
    });
    for (const [dx, dy, r] of [[-10, -21, 3.2], [0, -25, 3.6], [10, -21, 3.2]]) {
      this.canvas.create_oval(bx + dx - r, ground_y + dy - r, bx + dx + r, ground_y + dy + r,
        { fill: m_info.spot_color, outline: "" });
    }
  }

  _draw_log(bx, y_off, is_occupied = false) {
    const scale = LOG_SCALE;
    const jitter_x = is_occupied ? choice([-2, 0, 2]) : 0;
    const lift = is_occupied ? -3 : 0;
    const draw_bx = bx + jitter_x;
    const ground_y = GROUND_Y + y_off;

    this.canvas.create_oval(bx - 30 * scale, ground_y - 4, bx + 28 * scale, ground_y + 4,
      { fill: "#43A047", outline: "" });

    const top_y = ground_y - 24 * scale + lift;
    const bot_y = ground_y + 1 + lift;
    const left_x = draw_bx - LOG_SIZE;
    const right_x = draw_bx + LOG_SIZE;
    const mid_y = (top_y + bot_y) / 2;
    const grain_offset = 4 * scale;

    this.canvas.create_rectangle(left_x, top_y, right_x, bot_y, { fill: "#8D6E63", outline: "#4E342E", width: 2 });
    this.canvas.create_line(left_x + 4 * scale, mid_y - grain_offset, right_x - 4 * scale, mid_y - grain_offset,
      { fill: "#6D4C41", width: 2 });
    this.canvas.create_line(left_x + 4 * scale, mid_y + grain_offset, right_x - 4 * scale, mid_y + grain_offset,
      { fill: "#6D4C41", width: 2 });
    this.canvas.create_oval(left_x - 6 * scale, top_y, left_x + 6 * scale, bot_y,
      { fill: "#D7CCC8", outline: "#4E342E", width: 2 });
    this.canvas.create_oval(right_x - 6 * scale, top_y, right_x + 6 * scale, bot_y,
      { fill: "#A1887F", outline: "#4E342E", width: 2 });

    if (is_occupied) {
      const rem_sec = this._get_log_remaining_sec();
      const badge_y = top_y - 18;
      this.canvas.create_rectangle(bx - 22, badge_y - 10, bx + 22, badge_y + 10,
        { fill: "#3E2723", outline: "#FFF59D", width: 2 });
      this.canvas.create_text(bx, badge_y, { text: `${rem_sec.toFixed(1)}s`, size: 9, bold: true, fill: "#FFF59D" });
    }
  }

  _draw_slam_indicator() {
    const cx = WIDTH - 46;
    const cy = HEIGHT - 46;
    const r = 26;
    const cd = this._get_slam_cooldown_remaining();
    const ready = cd <= 0.0;

    const bg_fill = ready ? "#FF6F00" : "#455A64";
    const outline_col = this.slam_used ? "#FFF59D" : "#FFFFFF";
    const outline_w = this.slam_used ? 3 : 2;

    this.canvas.create_oval(cx - r, cy - r, cx + r, cy + r, { fill: bg_fill, outline: outline_col, width: outline_w });

    if (!ready && SLAM_COOLDOWN > 0) {
      const progress = Math.max(0.0, Math.min(1.0, 1.0 - cd / SLAM_COOLDOWN));
      const extent = progress * 360.0;
      this.canvas.create_arc(cx - r + 3, cy - r + 3, cx + r - 3, cy + r - 3,
        { start: 90, extent: -extent, fill: "#FF8F00", outline: "" });
      this.canvas.create_oval(cx - r, cy - r, cx + r, cy + r, { fill: "", outline: outline_col, width: 2 });
    }

    const label = ready ? "SLAM" : `${cd.toFixed(1)}s`;
    this.canvas.create_text(cx, cy, { text: label, size: 9, bold: true, fill: "#FFFFFF" });
    this.canvas.create_text(cx, cy + r + 11, { text: "내려찍기", size: 8, bold: true, fill: "#E8F5E9" });
  }

  draw() {
    this.canvas.delete_all();
    const cam = this.camera_x;
    const y_off = this.camera_y_offset;
    const ground_y = GROUND_Y - y_off;
    const darkness = this._get_altitude_darkness();

    this._draw_altitude_sky(y_off, darkness);

    const span_w = 3200.0;
    for (const cl of this.clouds) {
      const sx = mod(cl.x - cam * 0.25, span_w) - 320.0;
      const sy = cl.y - y_off * 0.45;
      this._draw_sky_cloud(sx, sy, cl.w, cl.h_scale, darkness);
    }

    this._draw_distant_hills(ground_y, cam);
    this._draw_garden_fence(ground_y, cam);

    this.canvas.create_image(0, ground_y, this.bg_ground_img);
    this._draw_underground_details(ground_y, cam);
    this.canvas.create_line(0, ground_y, WIDTH, ground_y, { fill: "#2E7D32", width: 3 });

    for (const fl of this.flowers) {
      const fx = fl.x - cam;
      if (-30 <= fx && fx <= WIDTH + 30) {
        const r = fl.size;
        this.canvas.create_line(fx, ground_y, fx, ground_y - r * 1.6, { fill: "#2E7D32", width: 2 });
        this.canvas.create_oval(fx - r * 0.6, ground_y - r * 2.2, fx + r * 0.6, ground_y - r,
          { fill: fl.color, outline: "" });
      }
    }

    for (const cb of this.cloud_bouncers) {
      const cx = cb.x - cam;
      const cy = cb.y - y_off;
      if (-80 <= cx && cx <= WIDTH + 80) {
        this._draw_cloud_bouncer(cx, cy, cb.bounce_anim, cb.scale);
      }
    }

    for (const b of this.bouncers) {
      const bx = b.x - cam;
      if (-100 <= bx && bx <= WIDTH + 100) {
        if (b.type === "mushroom") {
          this._draw_mushroom(bx, ground_y, b.mushroom_color);
        } else {
          const is_occ = this.state === "in_log" && this.active_log === b;
          this._draw_log(bx, -y_off, is_occ);
        }
      }
    }

    const cat_x = 120.0 - cam;
    if (-120 <= cat_x && cat_x <= WIDTH + 120) {
      this._draw_catapult(cat_x, ground_y);
    }

    if (this.state === "aim_angle") {
      const [tip_x, tip_y] = this._get_catapult_tip_world();
      const rad = radians(this.angle_deg);
      for (let step = 1; step < 7; step++) {
        const px = tip_x - cam + Math.cos(rad) * (step * 22);
        const py = tip_y - y_off - Math.sin(rad) * (step * 22);
        this.canvas.create_oval(px - 3, py - 3, px + 3, py + 3, { fill: "#FFF59D", outline: "" });
      }
    }

    if (this.state !== "in_log") {
      const gx = this.gnome_x - cam;
      const gy = this.gnome_y - y_off;
      this._draw_gnome(gx, gy, this.spin);
    }

    if (this.log_blast_effect !== null) {
      const ex = this.log_blast_effect.x - cam;
      const ey = this.log_blast_effect.y - y_off;
      this.canvas.create_oval(ex - 26, ey - 26, ex + 26, ey + 26, { outline: "#FFF59D", width: 3 });
    }

    const dist_m = this.get_distance_m();
    const hud_col = darkness > 0.45 ? "#FFFFFF" : "#1B5E20";
    this.canvas.create_text(18, 18, {
      anchor: "nw", text: `거리: ${dist_m}m   최고 거리: ${this.best_distance_m}m`,
      size: 11, bold: true, fill: hud_col,
    });

    this._draw_slam_indicator();

    if (this.state === "aim_angle") {
      this.canvas.create_text(Math.floor(WIDTH / 2), 52, {
        text: `발사 각도: ${this.angle_deg.toFixed(0)}°  —  Space / 클릭으로 발사`,
        size: 12, bold: true, fill: hud_col,
      });
    } else if (this.state === "gameover") {
      const mx = Math.floor(WIDTH / 2);
      const my = Math.floor(HEIGHT / 2);
      this.canvas.create_rectangle(mx - 190, my - 75, mx + 190, my + 75,
        { fill: "#1B5E20", outline: "#FFF59D", width: 3 });
      this.canvas.create_text(mx, my - 35, { text: "착지 완료!", size: 16, bold: true, fill: "#FFF59D" });
      this.canvas.create_text(mx, my, {
        text: `최종 거리: ${dist_m}m  |  최고 거리: ${this.best_distance_m}m`,
        size: 12, bold: true, fill: "#FFFFFF",
      });
      this.canvas.create_text(mx, my + 36, { text: "클릭 또는 R 키로 다시 시작하기", size: 10, fill: "#C8E6C9" });
    }
  }

  // 모니터 주사율(60Hz, 144Hz 등)과 상관없이 항상 초당 60번 진행합니다.
  start_loop() {
    let last = performance.now();
    let acc = FRAME_MS;
    const loop = (now) => {
      acc = Math.min(acc + Math.max(0, now - last), FRAME_MS * 4);
      last = now;
      let updated = false;
      while (acc >= FRAME_MS - 2) {
        this.update();
        acc -= FRAME_MS;
        updated = true;
      }
      if (updated) this.draw();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
}

const app = new GardenGnomesActionGame(document.getElementById("game"));
