import React from "react";
import { z } from "zod";
import { DemoCanvas, demoSchema, drawLabel, drawTimeline, holdPose } from "../lib/Demo";
import {
  COLORS,
  drawGroundFloor,
  drawIconicCube,
  easeInOutCubic,
  invLerp,
  lerp,
} from "../lib/studioTheme";

export const followSchema = demoSchema.omit({ onionSkins: true }).extend({
  /** How many seconds each ribbon joint lags behind the one before it. */
  drag: z.number().min(0).max(0.08).step(0.005),
});

export const FOLLOW_SECONDS = 3;

const JOINTS = 12;
const SEGMENT = 14;
const SIZE = 130;

const cubeX = (t: number) => lerp(500, 1400, easeInOutCubic(invLerp(0.5, 1.3, t)));

/**
 * A chain hanging off the back of the cube. Each joint copies the angle the first one had a
 * moment earlier, so a change in speed travels down the ribbon as a wave.
 */
function ribbon(t: number, drag: number, groundY: number) {
  const points = [{ x: cubeX(t) - SIZE * 0.46, y: groundY - SIZE * 0.82 }];
  for (let i = 0; i < JOINTS; i++) {
    const late = t - i * drag;
    const speed = (cubeX(late + 0.01) - cubeX(late - 0.01)) / 0.02;
    const since = Math.max(0, late - 1.3); // time since the cube stopped, as this joint sees it
    const sway = drag > 0 ? 0.5 * Math.exp(-3.5 * since) * Math.sin(10 * since) : 0;
    const angle = 0.12 + 1.35 * Math.min(1, speed / 1400) - sway; // 0 = straight down
    const prev = points[i];
    points.push({
      x: Math.min(prev.x - SEGMENT * Math.sin(angle), points[0].x),
      y: Math.min(prev.y + SEGMENT * Math.cos(angle), groundY - 4), // rest on the floor
    });
  }
  return points;
}

export const FollowThrough: React.FC<z.infer<typeof followSchema>> = ({ poseFps, drag }) => (
  <DemoCanvas
    kicker="FOLLOW-THROUGH"
    title="Not everything stops at once"
    accent={COLORS.coral}
    poseFps={poseFps}
    draw={(ctx, t) => {
      const now = holdPose(t, poseFps);

      const lane = (groundY: number, lag: number, color: string, name: string) => {
        drawLabel(ctx, name, 68, groundY - 190, color);
        drawGroundFloor(ctx, 68, 1852, groundY);
        const pts = ribbon(now, lag, groundY);
        ctx.save();
        ctx.strokeStyle = COLORS.coral;
        ctx.lineCap = "round";
        for (let i = 1; i < pts.length; i++) {
          ctx.lineWidth = lerp(26, 6, i / JOINTS);
          ctx.beginPath();
          ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
          ctx.lineTo(pts[i].x, pts[i].y);
          ctx.stroke();
        }
        ctx.restore();
        drawIconicCube(ctx, cubeX(now), groundY, { size: SIZE, color, deadEyes: lag === 0 });
      };

      lane(520, 0, COLORS.muted, "NO DRAG");
      lane(830, drag, COLORS.mint, "DRAG");
      drawTimeline(
        ctx,
        t,
        FOLLOW_SECONDS,
        [
          { label: "HOLD", start: 0, end: 0.5, color: COLORS.muted },
          { label: "CUBE MOVES", start: 0.5, end: 1.3, color: COLORS.mint },
          { label: "RIBBON CATCHES UP", start: 1.3, end: 2.4, color: COLORS.coral },
          { label: "HOLD", start: 2.4, end: FOLLOW_SECONDS, color: COLORS.muted },
        ],
        poseFps
      );
    }}
  />
);
