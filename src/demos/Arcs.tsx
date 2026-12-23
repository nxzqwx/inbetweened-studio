import React from "react";
import { DemoCanvas, DemoProps, drawLabel, holdPose } from "../lib/Demo";
import { COLORS, TAU, clamp, drawStudioBall, easeInOutCubic, lerp } from "../lib/studioTheme";

export const ARCS_SECONDS = 3;

const LEFT = 420;
const RIGHT = 1500;
const FLOOR = 2000; // off screen, so the balls cast no floor shadow

type PathFn = (k: number) => { x: number; y: number };

const straight: PathFn = (k) => ({ x: lerp(LEFT, RIGHT, k), y: 400 });
const arc: PathFn = (k) => {
  const e = easeInOutCubic(k);
  return { x: lerp(LEFT, RIGHT, e), y: 860 - 280 * Math.sin(Math.PI * e) };
};

/** There and back again, so the clip loops. */
const pingPong = (t: number) => {
  const k = (t / ARCS_SECONDS) * 2;
  return clamp(k <= 1 ? k : 2 - k);
};

export const Arcs: React.FC<Pick<DemoProps, "poseFps">> = (props) => (
  <DemoCanvas
    kicker="ARCS & SPACING"
    title="Living things move in curves"
    accent={COLORS.cyan}
    poseFps={props.poseFps}
    draw={(ctx, t) => {
      const drawings = Math.round((ARCS_SECONDS / 2) * props.poseFps);

      const lane = (path: PathFn, color: string, name: string, y: number) => {
        drawLabel(ctx, name, 68, y, color);

        ctx.save();
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.35;
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i <= 80; i++) {
          const p = path(i / 80);
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();

        // One dot per drawing. Dots close together read as slow, far apart as fast.
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = color;
        for (let i = 0; i <= drawings; i++) {
          const p = path(i / drawings);
          ctx.beginPath();
          ctx.arc(p.x, p.y, 5, 0, TAU);
          ctx.fill();
        }
        ctx.restore();

        const p = path(pingPong(holdPose(t, props.poseFps)));
        drawStudioBall(ctx, p.x, p.y, FLOOR, { radius: 52, color, reflect: false });
      };

      lane(straight, COLORS.coral, "STRAIGHT, EVEN SPACING", 320);
      lane(arc, COLORS.mint, "ARC, EASED SPACING", 560);
      drawLabel(ctx, "Each dot is one drawing. Close dots = slow, far dots = fast.", 68, 990);
    }}
  />
);
