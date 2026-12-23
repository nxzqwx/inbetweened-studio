import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { COLORS } from "../lib/studioTheme";
import { Multiplane3DScene } from "../multiplane/Multiplane3DScene";
import { ParallaxViewport } from "../multiplane/SplitParallax2D";

export const MULTIPLANE_SECONDS = 6;

export const multiplaneSchema = z.object({
  /** Which way the camera travels around the five painted panes. */
  camera: z.enum(["orbit_explode", "dolly_rails", "plunge_intro", "plunge_loop"]),
});

const useProgress = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return frame / Math.max(1, durationInFrames - 1);
};

/** The 3D rig: five painted glass panes with a camera moving past them. */
export const MultiplaneRig: React.FC<z.infer<typeof multiplaneSchema>> = ({ camera }) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bg2 }}>
      <Multiplane3DScene width={width} height={height} mode={camera} progress={useProgress()} />
    </AbsoluteFill>
  );
};

/** The same zoom on one flat painting and on five separate layers. */
export const FlatVsMultiplane: React.FC = () => {
  const progress = useProgress();
  const view = { progress, width: 880, height: 760 };
  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 40,
      }}
    >
      <ParallaxViewport mode="flat" badgeText="FLAT ZOOM" accent={COLORS.coral} {...view} />
      <ParallaxViewport mode="multiplane" badgeText="5 LAYERS" accent={COLORS.mint} {...view} />
    </AbsoluteFill>
  );
};
