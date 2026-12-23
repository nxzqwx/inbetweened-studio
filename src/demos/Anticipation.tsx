import React from "react";
import { DemoCanvas, DemoProps, Phase, drawLabel, drawTimeline, withOnionSkins } from "../lib/Demo";
import {
  COLORS,
  clamp,
  drawGroundFloor,
  drawIconicCube,
  easeInOutCubic,
  easeOutCubic,
  invLerp,
  lerp,
} from "../lib/studioTheme";

export const ANTICIPATION_SECONDS = 3;

const START_X = 420;
const END_X = 1440;

const PHASES: Phase[] = [
  { label: "HOLD", start: 0, end: 0.6, color: COLORS.muted },
  { label: "ANTICIPATION", start: 0.6, end: 1.1, color: COLORS.amber },
  { label: "ACTION", start: 1.1, end: 1.25, color: COLORS.coral },
  { label: "OVERSHOOT + SETTLE", start: 1.25, end: 2.1, color: COLORS.cyan },
  { label: "HOLD", start: 2.1, end: ANTICIPATION_SECONDS, color: COLORS.muted },
];

interface Pose {
  x: number;
  sx: number;
  sy: number;
  skew: number;
}

function animatedPose(t: number): Pose {
  if (t < 0.6) return { x: START_X, sx: 1, sy: 1, skew: 0 };
  if (t < 1.1) {
    // Coil back, away from where it is about to go.
    const k = easeInOutCubic(invLerp(0.6, 0.95, t));
    return { x: START_X - 80 * k, sx: 1 + 0.16 * k, sy: 1 - 0.18 * k, skew: 0.28 * k };
  }
  if (t < 1.25) {
    // Three or four drawings carry the whole move, stretched along the path.
    const k = invLerp(1.1, 1.25, t);
    const stretch = Math.sin(Math.PI * clamp(k * 0.85 + 0.15));
    return {
      x: lerp(START_X - 80, END_X + 70, easeOutCubic(k)),
      sx: 1 + 0.9 * stretch,
      sy: 1 - 0.32 * stretch,
      skew: -0.3 * stretch,
    };
  }
  // A damped wave: past the mark, back, and still.
  const s = t - 1.25;
  const wave = Math.exp(-5.5 * s) * Math.cos(15 * s);
  return { x: END_X + 70 * wave, sx: 1 - 0.1 * wave, sy: 1 + 0.1 * wave, skew: -0.22 * wave };
}

export const Anticipation: React.FC<DemoProps> = (props) => (
  <DemoCanvas
    kicker="ANTICIPATION & OVERSHOOT"
    title="Wind up before, settle after"
    accent={COLORS.amber}
    poseFps={props.poseFps}
    draw={(ctx, t) => {
      drawLabel(ctx, "LINEAR", 68, 330);
      drawGroundFloor(ctx, 68, 1852, 520);
      withOnionSkins(t, props, (pt, alpha) =>
        drawIconicCube(ctx, lerp(START_X, END_X, invLerp(0.6, 2.1, pt)), 520, {
          size: 130,
          color: COLORS.muted,
          deadEyes: true,
          glow: false,
          alpha,
        })
      );

      drawLabel(ctx, "ANIMATED", 68, 640, COLORS.mint);
      drawGroundFloor(ctx, 68, 1852, 830);
      withOnionSkins(t, props, (pt, alpha) =>
        drawIconicCube(ctx, animatedPose(pt).x, 830, { size: 130, ...animatedPose(pt), alpha })
      );

      drawTimeline(ctx, t, ANTICIPATION_SECONDS, PHASES, props.poseFps);
    }}
  />
);
