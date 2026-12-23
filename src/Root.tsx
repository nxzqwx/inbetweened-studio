import React from "react";
import { Composition, Folder } from "remotion";
import { demoSchema } from "./lib/Demo";
import { S_FPS, S_H, S_W } from "./lib/studioTheme";
import { ANTICIPATION_SECONDS, Anticipation } from "./demos/Anticipation";
import { ARCS_SECONDS, Arcs } from "./demos/Arcs";
import { FOLLOW_SECONDS, FollowThrough, followSchema } from "./demos/FollowThrough";
import { FRAME_RATES_SECONDS, FrameRates, frameRatesSchema } from "./demos/FrameRates";
import {
  FlatVsMultiplane,
  MULTIPLANE_SECONDS,
  MultiplaneRig,
  multiplaneSchema,
} from "./demos/Multiplane";
import { SQUASH_SECONDS, SquashStretch, squashSchema } from "./demos/SquashStretch";

const stage = { width: S_W, height: S_H, fps: S_FPS };
const frames = (seconds: number) => Math.round(seconds * S_FPS);

export const Root: React.FC = () => (
  <>
    <Folder name="Principles">
      <Composition
        id="Anticipation"
        component={Anticipation}
        schema={demoSchema}
        defaultProps={{ poseFps: 24, onionSkins: 5 }}
        durationInFrames={frames(ANTICIPATION_SECONDS)}
        {...stage}
      />
      <Composition
        id="Squash-Stretch"
        component={SquashStretch}
        schema={squashSchema}
        defaultProps={{ poseFps: 24, onionSkins: 4, squash: 0.4 }}
        durationInFrames={frames(SQUASH_SECONDS)}
        {...stage}
      />
      <Composition
        id="Arcs"
        component={Arcs}
        schema={demoSchema.omit({ onionSkins: true })}
        defaultProps={{ poseFps: 24 }}
        durationInFrames={frames(ARCS_SECONDS)}
        {...stage}
      />
      <Composition
        id="Follow-Through"
        component={FollowThrough}
        schema={followSchema}
        defaultProps={{ poseFps: 24, drag: 0.03 }}
        durationInFrames={frames(FOLLOW_SECONDS)}
        {...stage}
      />
      <Composition
        id="Frame-Rates"
        component={FrameRates}
        schema={frameRatesSchema}
        defaultProps={{ onionSkins: 0 }}
        durationInFrames={frames(FRAME_RATES_SECONDS)}
        {...stage}
      />
    </Folder>
    <Folder name="Multiplane-Camera">
      <Composition
        id="Multiplane-Rig"
        component={MultiplaneRig}
        schema={multiplaneSchema}
        defaultProps={{ camera: "orbit_explode" as const }}
        durationInFrames={frames(MULTIPLANE_SECONDS)}
        {...stage}
      />
      <Composition
        id="Flat-vs-Multiplane"
        component={FlatVsMultiplane}
        durationInFrames={frames(MULTIPLANE_SECONDS)}
        {...stage}
      />
    </Folder>
  </>
);
