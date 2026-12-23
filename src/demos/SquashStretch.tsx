import React from "react";
import { z } from "zod";
import { DemoCanvas, demoSchema, drawLabel, drawTimeline, withOnionSkins } from "../lib/Demo";
import { COLORS, drawGroundFloor, drawStudioBall } from "../lib/studioTheme";

export const squashSchema = demoSchema.extend({
  /** 0 = rigid, 0.4 = rubber, 0.7 = jelly. */
  squash: z.number().min(0).max(0.7).step(0.05),
});

const GROUND = 850;
const RADIUS = 80;
const HEIGHT = 440;
const CONTACT = 0.12; // seconds spent touching the floor
const AIR = 0.88; // seconds between contacts
const CYCLE = CONTACT + AIR;

export const SQUASH_SECONDS = CYCLE * 3;

/** Height of the ball's lowest point, and how stretched it is (1 = round). */
function bounce(t: number, squash: number) {
  const c = t % CYCLE;
  if (c < CONTACT) {
    return { lift: 0, sy: 1 - squash * Math.sin((Math.PI * c) / CONTACT) };
  }
  const a = (c - CONTACT) / AIR;
  const speed = Math.abs(1 - 2 * a); // 1 at the floor, 0 at the top
  const nearFloor = Math.min(1, Math.min(a, 1 - a) / 0.08); // round again by the time it lands
  return { lift: HEIGHT * 4 * a * (1 - a), sy: 1 + squash * 0.55 * speed * speed * nearFloor };
}

export const SquashStretch: React.FC<z.infer<typeof squashSchema>> = (props) => (
  <DemoCanvas
    kicker="SQUASH & STRETCH"
    title="Change the shape, keep the volume"
    accent={COLORS.mint}
    poseFps={props.poseFps}
    draw={(ctx, t) => {
      drawGroundFloor(ctx, 68, 1852, GROUND);

      const ball = (x: number, squash: number, rigid: boolean) =>
        withOnionSkins(t, props, (pt, alpha) => {
          const { lift, sy } = bounce(pt, squash);
          drawStudioBall(ctx, x, GROUND - lift - RADIUS * sy, GROUND, {
            radius: RADIUS,
            sx: 1 / sy, // width makes up for height, so the area never changes
            sy,
            bowling: rigid,
            alpha,
          });
        });
      ball(620, 0, true);
      ball(1300, props.squash, false);

      const { sy } = bounce(t, props.squash);
      drawLabel(ctx, "RIGID", 620, 300, COLORS.muted, "center");
      drawLabel(ctx, "SQUASH & STRETCH", 1300, 300, COLORS.mint, "center");
      drawLabel(
        ctx,
        `width ${(1 / sy).toFixed(2)} x height ${sy.toFixed(2)} = 1.00`,
        1852,
        900,
        COLORS.muted,
        "right"
      );

      drawTimeline(
        ctx,
        t,
        SQUASH_SECONDS,
        [0, 1, 2].flatMap((i) => [
          { label: "HIT", start: i * CYCLE, end: i * CYCLE + CONTACT, color: COLORS.coral },
          { label: "AIR", start: i * CYCLE + CONTACT, end: (i + 1) * CYCLE, color: COLORS.cyan },
        ]),
        props.poseFps
      );
    }}
  />
);
