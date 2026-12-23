import React from "react";
import { z } from "zod";
import { DemoCanvas, demoSchema, drawLabel, withOnionSkins } from "../lib/Demo";
import { COLORS, TAU, drawGroundFloor, drawIconicCube } from "../lib/studioTheme";

export const frameRatesSchema = demoSchema.omit({ poseFps: true });

export const FRAME_RATES_SECONDS = 4;

const RATES = [
  { poseFps: 60, name: "60  every frame", color: COLORS.cyan },
  { poseFps: 24, name: "24  on ones", color: COLORS.mint },
  { poseFps: 12, name: "12  on twos", color: COLORS.amber },
  { poseFps: 8, name: " 8  on threes", color: COLORS.coral },
];

export const FrameRates: React.FC<z.infer<typeof frameRatesSchema>> = ({ onionSkins }) => (
  <DemoCanvas
    kicker="FRAME RATES"
    title="Same move, fewer drawings"
    accent={COLORS.amber}
    poseFps={60}
    draw={(ctx, t) => {
      RATES.forEach(({ poseFps, name, color }, i) => {
        const y = 430 + i * 180;
        drawLabel(ctx, name, 68, y - 40, color);
        drawGroundFloor(ctx, 380, 1852, y);
        withOnionSkins(t, { poseFps, onionSkins }, (pt, alpha) => {
          const phase = (pt / FRAME_RATES_SECONDS) * 2 * TAU;
          drawIconicCube(ctx, 1116 - 600 * Math.cos(phase), y, {
            size: 100,
            color,
            alpha,
            look: Math.sin(phase) >= 0 ? 1 : -1,
          });
        });
      });
    }}
  />
);
