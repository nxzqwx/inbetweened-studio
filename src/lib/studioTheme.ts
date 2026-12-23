/**
 * Shared look for the demos: a dark drafting-table stage plus the cube and ball
 * that act out each principle. Everything is plain Canvas 2D and depends only on
 * its arguments, so any frame can be drawn on its own.
 */

export const S_W = 1920;
export const S_H = 1080;
export const S_FPS = 60;
export const TAU = Math.PI * 2;

export const COLORS = {
  bg0: "#121929",
  bg1: "#0B0F19",
  bg2: "#07090F",
  cardBg: "rgba(17, 24, 39, 0.78)",
  cardFill: "rgba(255, 255, 255, 0.024)",
  text: "#f8fafc",
  muted: "#94a3b8",
  amber: "#fbbf24",
  mint: "#34d399",
  cyan: "#38bdf8",
  coral: "#f87171",
  red: "#ef4444",
  orange: "#fb923c",
};

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const invLerp = (a: number, b: number, v: number) => clamp((v - a) / (b - a), 0, 1);
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const easeOutQuint = (t: number) => 1 - Math.pow(1 - clamp(t), 5);
export const easeInCubic = (t: number) => Math.pow(clamp(t), 3);
export const easeInOutCubic = (t: number) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

/** Deep calibrated darkroom drafting-table background */
export function drawBackground(
  ctx: CanvasRenderingContext2D,
  accentGlow = "rgba(56, 189, 248, 0.07)"
) {
  const bg = ctx.createRadialGradient(S_W * 0.5, S_H * 0.36, 40, S_W * 0.5, S_H * 0.5, S_H * 0.65);
  bg.addColorStop(0, COLORS.bg0);
  bg.addColorStop(0.55, COLORS.bg1);
  bg.addColorStop(1, COLORS.bg2);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, S_W, S_H);

  const pool = ctx.createRadialGradient(S_W * 0.5, 240, 20, S_W * 0.5, 340, 680);
  pool.addColorStop(0, accentGlow);
  pool.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = pool;
  ctx.fillRect(0, 0, S_W, S_H);

  ctx.strokeStyle = "rgba(255, 255, 255, 0.032)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let x = 0; x <= S_W; x += 60) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, S_H);
  }
  for (let y = 0; y <= S_H; y += 60) {
    ctx.moveTo(0, y);
    ctx.lineTo(S_W, y);
  }
  ctx.stroke();
}

/** Subtle dark glass desk floor with luminous baseline */
export function drawGroundFloor(
  ctx: CanvasRenderingContext2D,
  x0: number,
  x1: number,
  gy: number,
  accent = "rgba(255,255,255,0.24)"
) {
  const fg = ctx.createLinearGradient(0, gy, 0, gy + 110);
  fg.addColorStop(0, "rgba(255, 255, 255, 0.04)");
  fg.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = fg;
  ctx.fillRect(x0, gy, x1 - x0, 110);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(x0, gy);
  ctx.lineTo(x1, gy);
  ctx.stroke();
}

/** Crisp darkroom studio card container */
export function drawStudioCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  strokeColor = "rgba(148, 163, 184, 0.28)",
  fillColor = "rgba(15, 21, 34, 0.72)",
  radius = 24
) {
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = fillColor;
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.stroke();
  ctx.restore();
}

/** Glowing studio cube with specular floor reflection & crisp bevel gleam */
export function drawIconicCube(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  opts: {
    size?: number;
    sx?: number;
    sy?: number;
    skew?: number;
    color?: string;
    alpha?: number;
    look?: number;
    deadEyes?: boolean;
    glow?: boolean;
    reflect?: boolean;
    extraEyes?: number; // eye echoes for a smear frame
  } = {}
) {
  const {
    size = 112,
    sx = 1,
    sy = 1,
    skew = 0,
    color = COLORS.mint,
    alpha = 1,
    look = 1,
    deadEyes = false,
    glow = true,
    reflect = true,
    extraEyes = 0,
  } = opts;

  if (reflect && alpha > 0.7) {
    ctx.save();
    ctx.globalAlpha *= 0.14 * alpha;
    ctx.translate(x, groundY + 4);
    ctx.scale(sx, -sy * 0.42);
    ctx.transform(1, 0, -skew, 1, 0, 0);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(-size / 2, -size, size, size, 20);
    ctx.fill();
    ctx.restore();
  }

  if (alpha > 0.7) {
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.fillStyle = "rgba(0, 0, 0, 0.52)";
    ctx.beginPath();
    ctx.ellipse(x, groundY + 2, size * 0.52 * sx, 7, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, groundY);
  ctx.transform(1, 0, skew, 1, 0, 0);
  ctx.scale(sx, sy);

  if (glow) {
    ctx.shadowColor = color;
    ctx.shadowBlur = 26;
  }
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(-size / 2, -size, size, size, 20);
  ctx.fill();
  ctx.shadowBlur = 0;

  if (alpha > 0.7) {
    const hi = ctx.createLinearGradient(0, -size, 0, -size * 0.45);
    hi.addColorStop(0, "rgba(255, 255, 255, 0.34)");
    hi.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = hi;
    ctx.beginPath();
    ctx.roundRect(-size / 2 + 4, -size + 4, size - 8, size * 0.46, 16);
    ctx.fill();
  }

  // Dot eyes, plus echoes on a smear frame
  ctx.fillStyle = "#090c12";
  ctx.strokeStyle = "#090c12";
  ctx.lineWidth = 4.8;
  ctx.lineCap = "round";
  const ex1 = look * 10 - 13;
  const ex2 = look * 10 + 17;
  const ey = -size * 0.55;
  if (deadEyes) {
    ctx.beginPath();
    ctx.moveTo(ex1 - 8, ey);
    ctx.lineTo(ex1 + 8, ey);
    ctx.moveTo(ex2 - 8, ey);
    ctx.lineTo(ex2 + 8, ey);
    ctx.stroke();
  } else {
    const count = 1 + extraEyes;
    for (let k = 0; k < count; k++) {
      const dx = -k * 20;
      ctx.globalAlpha = k === 0 ? 1 : Math.max(0.28, 0.72 - k * 0.22);
      ctx.beginPath();
      ctx.arc(ex1 + dx, ey, 7.2, 0, TAU);
      ctx.arc(ex2 + dx, ey, 7.2, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** Glowing studio ball, or a bowling ball for a rigid one */
export function drawStudioBall(
  ctx: CanvasRenderingContext2D,
  x: number,
  cy: number,
  groundY: number,
  opts: {
    radius?: number;
    sx?: number;
    sy?: number;
    rot?: number;
    color?: string;
    rimColor?: string;
    alpha?: number;
    glow?: boolean;
    bowling?: boolean;
    reflect?: boolean;
  } = {}
) {
  const {
    radius = 62,
    sx = 1,
    sy = 1,
    rot = 0,
    color = COLORS.mint,
    rimColor = "rgba(255,255,255,0.45)",
    alpha = 1,
    glow = true,
    bowling = false,
    reflect = true,
  } = opts;

  const distAbove = Math.max(0, groundY - (cy + radius * sy));
  const shadowScale = clamp(1 - distAbove / 540, 0.22, 1);

  // Soft floor reflection when near floor
  if (reflect && alpha > 0.6 && distAbove < 220) {
    const rAlpha = (1 - distAbove / 220) * 0.16 * alpha;
    ctx.save();
    ctx.globalAlpha *= rAlpha;
    ctx.translate(x, groundY + 6 + distAbove * 0.25);
    ctx.scale(sx, -sy * 0.35);
    ctx.fillStyle = bowling ? "#475569" : color;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // Contact shadow directly on floor
  if (alpha > 0.6) {
    ctx.save();
    ctx.globalAlpha *= alpha * shadowScale * 0.65;
    ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
    ctx.beginPath();
    ctx.ellipse(x, groundY + 2, radius * sx * shadowScale * 1.05, 8 * shadowScale, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, cy);
  ctx.rotate(rot);
  ctx.scale(sx, sy);

  if (glow && !bowling) {
    ctx.shadowColor = color;
    ctx.shadowBlur = 28;
  }

  // Rich spherical darkroom gradient
  const grad = ctx.createRadialGradient(
    -radius * 0.34,
    -radius * 0.36,
    radius * 0.08,
    0,
    0,
    radius * 1.08
  );
  if (bowling) {
    grad.addColorStop(0, "#475569");
    grad.addColorStop(0.35, "#1e293b");
    grad.addColorStop(0.85, "#0f172a");
    grad.addColorStop(1, "#020617");
  } else {
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.18, color);
    grad.addColorStop(0.82, color);
    grad.addColorStop(1, "#064e3b");
  }
  ctx.fillStyle = bowling ? grad : color;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, TAU);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Glossy specular bevel highlight (identical craft DNA to cube gleam!)
  if (alpha > 0.6) {
    const hi = ctx.createRadialGradient(
      -radius * 0.35,
      -radius * 0.38,
      2,
      -radius * 0.25,
      -radius * 0.25,
      radius * 0.72
    );
    hi.addColorStop(0, bowling ? "rgba(255,255,255,0.42)" : "rgba(255,255,255,0.45)");
    hi.addColorStop(0.45, bowling ? "rgba(148,163,184,0.12)" : "rgba(255,255,255,0.10)");
    hi.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = hi;
    ctx.beginPath();
    ctx.arc(0, 0, radius - 2, 0, TAU);
    ctx.fill();

    // Subtle crisp studio rim stroke
    ctx.strokeStyle = bowling ? "rgba(148, 163, 184, 0.45)" : rimColor;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, radius - 1.5, 0, TAU);
    ctx.stroke();
  }

  // Bowling ball 3 finger holes!
  if (bowling) {
    ctx.fillStyle = "#020617";
    ctx.strokeStyle = "rgba(148,163,184,0.28)";
    ctx.lineWidth = 2;
    const holes = [
      { hx: -13, hy: -18, r: 7.5 },
      { hx: 11, hy: -20, r: 7.5 },
      { hx: 0, hy: 6, r: 9 },
    ];
    for (const h of holes) {
      ctx.beginPath();
      ctx.arc(h.hx, h.hy, h.r, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }
  }

  ctx.restore();
}

/** Pill telemetry badge */
export function drawPill(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  text: string,
  accent: string,
  bg = "rgba(10, 14, 24, 0.88)",
  fg = "#f8fafc",
  fontSize = 21
) {
  ctx.save();
  ctx.font = `800 ${fontSize}px "Consolas", monospace`;
  const tw = ctx.measureText(text).width + 40;
  const h = fontSize + 24;
  ctx.fillStyle = bg;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(cx - tw / 2, cy - h / 2, tw, h, h / 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = fg;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, cx, cy + 1);
  ctx.restore();
}

/** Title block in the top-left corner */
export function drawHeader(
  ctx: CanvasRenderingContext2D,
  kicker: string,
  title: string,
  accent: string,
  pop: number
) {
  const p = easeOutQuint(clamp(pop));
  ctx.save();
  ctx.globalAlpha *= p;
  ctx.translate(0, (1 - p) * 20);

  // Kicker bar + monospace tag
  ctx.fillStyle = accent;
  ctx.fillRect(68, 142, 42 * p, 4);
  ctx.font = '800 20px "Consolas", monospace';
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(kicker, 124, 144);

  // Crisp bold title
  ctx.fillStyle = "#f8fafc";
  ctx.font = '900 48px "Inter", "Segoe UI", system-ui, sans-serif';
  ctx.fillText(title, 68, 202);
  ctx.restore();
}

/** Top-right exposure / FPS chip */
export function drawFpsChip(
  ctx: CanvasRenderingContext2D,
  label: string,
  accent: string,
  y = 122
) {
  ctx.save();
  ctx.font = '800 18px "Consolas", monospace';
  const tw = ctx.measureText(label).width + 40;
  const x = S_W - 68 - tw;
  ctx.fillStyle = "rgba(15, 21, 34, 0.90)";
  ctx.strokeStyle = "rgba(148, 163, 184, 0.28)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, tw, 40, 20);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(x + 18, y + 20, 5, 0, TAU);
  ctx.fill();
  ctx.fillStyle = "#e2e8f0";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(label, x + 32, y + 21);
  ctx.restore();
}
