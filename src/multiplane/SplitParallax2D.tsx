import React, { useMemo } from "react";
import { Easing, interpolate } from "remotion";
import { buildPaintedGlassCanvases } from "./paintedGlassTextures";

interface ViewportProps {
  mode: "flat" | "multiplane";
  progress: number; // 0..1 smooth zoom push
  width: number;
  height: number;
  badgeText: string;
  accent: string;
}

/**
 * Crisp deterministic HTML/Canvas2D-backed comparison viewport that puts
 * Flat 2D Zoom (1 single sheet, moon blows up +240%) right next to
 * 5-Layer Multiplane Parallax (moon stays fixed at 100%, trees & branches glide past!).
 */
export const ParallaxViewport: React.FC<ViewportProps> = ({
  mode,
  progress,
  width,
  height,
  badgeText,
  accent,
}) => {
  const urls = useMemo(() => {
    const c = buildPaintedGlassCanvases();
    return {
      sky: c.sky.toDataURL("image/png"),
      mountains: c.mountains.toDataURL("image/png"),
      village: c.village.toDataURL("image/png"),
      trees: c.trees.toDataURL("image/png"),
      foreground: c.foreground.toDataURL("image/png"),
      flatComposite: c.flatComposite.toDataURL("image/png"),
    };
  }, []);

  const ease = Easing.bezier(0.35, 0, 0.25, 1);
  // Smooth continuous in-and-back breathing zoom so viewers see the difference effortlessly!
  const zoomP = ease(progress < 0.82 ? progress / 0.82 : 1 - (progress - 0.82) / 0.18 * 0.12);

  const flatScale = interpolate(zoomP, [0, 1], [1.0, 2.25]);
  const moonPct = Math.round(flatScale * 100);

  const imgStyle: React.CSSProperties = {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    objectFit: "cover",
    transformOrigin: "52% 58%",
  };

  return (
    <div
      style={{
        position: "relative",
        width,
        height,
        borderRadius: 22,
        overflow: "hidden",
        border: `3px solid ${accent}`,
        background: "#070b15",
        boxShadow: "0 20px 50px rgba(0,0,0,0.65)",
      }}
    >
      {mode === "flat" ? (
        <img
          src={urls.flatComposite}
          style={{
            ...imgStyle,
            transformOrigin: "54% 36%",
            transform: `scale(${flatScale.toFixed(4)})`,
          }}
        />
      ) : (
        <>
          {/* Layer 5: Sky & Moon (barely budges — 1.00 → 1.04!) */}
          <img
            src={urls.sky}
            style={{
              ...imgStyle,
              transform: `scale(${interpolate(zoomP, [0, 1], [1.0, 1.04]).toFixed(4)})`,
            }}
          />
          {/* Layer 4: Distant Mountains (1.00 → 1.18) */}
          <img
            src={urls.mountains}
            style={{
              ...imgStyle,
              transform: `scale(${interpolate(zoomP, [0, 1], [1.0, 1.18]).toFixed(4)}) translateY(${interpolate(zoomP, [0, 1], [0, 8]).toFixed(1)}px)`,
            }}
          />
          {/* Layer 3: Glowing Sleeping Village (1.00 → 1.48) */}
          <img
            src={urls.village}
            style={{
              ...imgStyle,
              transform: `scale(${interpolate(zoomP, [0, 1], [1.0, 1.48]).toFixed(4)}) translateY(${interpolate(zoomP, [0, 1], [0, 18]).toFixed(1)}px)`,
            }}
          />
          {/* Layer 2: Silhouetted Forest Trees (1.00 → 1.92) */}
          <img
            src={urls.trees}
            style={{
              ...imgStyle,
              transform: `scale(${interpolate(zoomP, [0, 1], [1.0, 1.92]).toFixed(4)}) translateY(${interpolate(zoomP, [0, 1], [0, 26]).toFixed(1)}px)`,
            }}
          />
          {/* Layer 1: Foreground Arch & Leaves (parting wide at 2.65×!) */}
          <img
            src={urls.foreground}
            style={{
              ...imgStyle,
              transform: `scale(${interpolate(zoomP, [0, 1], [1.0, 2.65]).toFixed(4)})`,
            }}
          />
        </>
      )}

      {/* Top-Left Crisp Telemetry Badge */}
      <div
        style={{
          position: "absolute",
          top: 16,
          left: 16,
          background: "rgba(9, 12, 20, 0.88)",
          border: `2px solid ${accent}`,
          borderRadius: 12,
          padding: "8px 16px",
          fontFamily: "monospace",
          fontWeight: 900,
          fontSize: 20,
          color: accent,
          letterSpacing: "0.04em",
        }}
      >
        {badgeText}
      </div>

      {/* Moon Scale Telemetry Readout */}
      <div
        style={{
          position: "absolute",
          bottom: 16,
          right: 16,
          background: "rgba(9, 12, 20, 0.88)",
          border: `2px solid ${mode === "flat" ? "#f87171" : "#34d399"}`,
          borderRadius: 12,
          padding: "7px 14px",
          fontFamily: "monospace",
          fontWeight: 900,
          fontSize: 19,
          color: mode === "flat" ? "#fca5a5" : "#6ee7b7",
        }}
      >
        {mode === "flat" ? `MOON SCALE: ${moonPct}% (FAKE!)` : `MOON SCALE: 104% (LOCKED ✓)`}
      </div>
    </div>
  );
};
