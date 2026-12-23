import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
// WebGL is needed for the Three.js multiplane scene.
Config.setChromiumOpenGlRenderer("angle");
