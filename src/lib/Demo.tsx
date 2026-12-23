import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { COLORS, S_H, S_W, clamp, drawBackground, drawFpsChip, drawHeader } from "./studioTheme";

/** Controls every canvas demo shares. They show up under "Default Props" in the studio. */
export const demoSchema = z.object({
  /** New drawings per second. 24 = "on ones", 12 = "on twos". */
  poseFps: z.number().min(1).max(60),
  /** How many previous drawings stay visible behind the current one. */
  onionSkins: z.number().int().min(0).max(16),
});
export type DemoProps = z.infer<typeof demoSchema>;

/** Freeze time to the last drawing, the way film holds a pose between exposures. */
export const holdPose = (t: number, poseFps: number) => Math.floor(t * poseFps + 1e-6) / poseFps;

/** Draw the previous poses faded out, then the current one on top. */
export function withOnionSkins(
  t: number,
  { poseFps, onionSkins }: DemoProps,
  paint: (poseTime: number, alpha: number) => void
) {
  const now = holdPose(t, poseFps);
  for (let i = onionSkins; i >= 1; i--) {
    const past = now - i / poseFps;
    if (past >= 0) paint(past, 0.06 + 0.24 * (1 - i / (onionSkins + 1)));
  }
  paint(now, 1);
}

export interface Phase {
  label: string;
  start: number;
  end: number;
  color: string;
}

/** Timing chart along the bottom: one block per phase, one tick per drawing, and a playhead. */
export function drawTimeline(
  ctx: CanvasRenderingContext2D,
  t: number,
  duration: number,
  phases: Phase[],
  poseFps: number
) {
  const x0 = 68;
  const w = S_W - 136;
  const y = 968;
  const h = 44;
  const px = (sec: number) => x0 + clamp(sec / duration) * w;

  ctx.save();
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.font = '700 20px "Consolas", monospace';
  for (const p of phases) {
    const active = t >= p.start && t < p.end;
    ctx.globalAlpha = active ? 1 : 0.32;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.roundRect(px(p.start) + 2, y, px(p.end) - px(p.start) - 4, h, 8);
    ctx.fill();
    ctx.globalAlpha = active ? 1 : 0.6;
    ctx.fillText(p.label, px(p.start) + 4, y - 20);
  }

  ctx.globalAlpha = 0.5;
  ctx.strokeStyle = COLORS.muted;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i <= duration * poseFps; i++) {
    const x = px(i / poseFps);
    ctx.moveTo(x, y + h + 8);
    ctx.lineTo(x, y + h + 18);
  }
  ctx.stroke();

  ctx.globalAlpha = 1;
  ctx.fillStyle = COLORS.text;
  ctx.fillRect(px(t) - 2, y - 6, 4, h + 28);
  ctx.restore();
}

export function drawLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string = COLORS.muted,
  align: CanvasTextAlign = "left"
) {
  ctx.save();
  ctx.font = '700 24px "Consolas", monospace';
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

/** Clears the stage, draws the header, then hands the canvas and the time in seconds to `draw`. */
export const DemoCanvas: React.FC<{
  kicker: string;
  title: string;
  accent: string;
  poseFps: number;
  draw: (ctx: CanvasRenderingContext2D, t: number) => void;
}> = ({ kicker, title, accent, poseFps, draw }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Layout effect, not effect: the pixels must be there before Remotion captures the frame.
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    const t = frame / fps;
    ctx.clearRect(0, 0, S_W, S_H);
    drawBackground(ctx);
    drawHeader(ctx, kicker, title, accent, 1);
    drawFpsChip(ctx, `${poseFps} drawings/s  #${Math.floor(t * poseFps + 1e-6) + 1}`, accent);
    draw(ctx, t);
  });

  return (
    <AbsoluteFill>
      <canvas ref={ref} width={S_W} height={S_H} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
