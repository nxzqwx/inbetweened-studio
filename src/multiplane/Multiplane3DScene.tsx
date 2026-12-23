import React, { useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import { Easing, interpolate } from "remotion";
import { createThreeGlassTextures } from "./paintedGlassTextures";

export type CameraMode =
  | "plunge_intro"     // Breathtaking plunge straight down through the 5 glass panes
  | "orbit_explode"    // Iconic 3D studio orbit as 5 painted glass panes separate vertically
  | "dolly_rails"      // Side-angled 3D rig dolly showing near panes sliding fast & moon fixed
  | "plunge_loop";     // Smooth dive back into the glass stack

interface Multiplane3DProps {
  width: number;
  height: number;
  mode: CameraMode;
  progress: number; // 0..1 deterministic act progress
}

interface RigInnerProps {
  mode: CameraMode;
  progress: number;
  isWide: boolean;
}

const PANE_W = 6.4;
const PANE_H = 4.0;

const MultiplaneRigInner: React.FC<RigInnerProps> = ({ mode, progress, isWide }) => {
  const { camera } = useThree();
  const textures = useMemo(() => createThreeGlassTextures(), []);

  const smooth = Easing.bezier(0.22, 1, 0.36, 1);
  const inOut = Easing.bezier(0.45, 0, 0.55, 1);

  // Layer vertical spacing (glass panes lie along Z axis for plunge or Y axis for vertical tower!)
  // Here we build the REAL vertical tower along Z (camera looks down -Z, and in orbit mode we tilt around the tower!).
  let explode = 1.0;
  let camPos: [number, number, number] = [0, 0, 10];
  let lookAt: [number, number, number] = [0, 0, 0];
  let fgParting = 0; // Foreground branches sliding apart as camera passes!
  let towerGlow = 0.7;

  if (mode === "plunge_intro") {
    const p = inOut(progress);
    explode = 1.0;
    const zCam = interpolate(p, [0, 1], [8.8, 3.8]);
    camPos = [Math.sin(p * Math.PI) * 0.18, Math.sin(p * Math.PI * 0.5) * 0.08, zCam];
    lookAt = [0, -0.08, -6];
    fgParting = interpolate(p, [0, 1], [0, 0.95]);
  } else if (mode === "orbit_explode") {
    const expP = smooth(interpolate(progress, [0.05, 0.52], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
    explode = interpolate(expP, [0, 1], [0.12, 1.38]);
    const orbitAng = interpolate(inOut(progress), [0, 1], [0.28, 0.96]);
    const radius = isWide ? 14.5 : 18.2;
    camPos = [
      Math.sin(orbitAng) * radius,
      interpolate(inOut(progress), [0, 1], [2.4, 3.4]),
      Math.cos(orbitAng) * radius * 0.92,
    ];
    lookAt = [0, -0.1, -0.6];
    towerGlow = 1.0;
  } else if (mode === "dolly_rails") {
    const p = inOut(progress);
    explode = 1.25;
    const angle = interpolate(p, [0, 1], [0.82, 0.48]);
    const dist = isWide ? 14.6 : 18.0;
    camPos = [Math.sin(angle) * dist, 2.5, Math.cos(angle) * dist * 0.88];
    lookAt = [0, -0.25, -0.8];
    fgParting = interpolate(p, [0, 1], [0, 1.25]);
  } else {
    // plunge_loop: seamless camera glide
    const p = inOut(progress);
    explode = 1.0;
    const zCam = interpolate(p, [0, 1], [10.4, 8.8]);
    camPos = [interpolate(p, [0, 1], [1.4, 0]), interpolate(p, [0, 1], [0.7, 0]), zCam];
    lookAt = [0, -0.08, -6];
    fgParting = interpolate(p, [0, 1], [0.15, 0]);
  }

  // Deterministic camera update (NO useFrame — 100% Remotion render safe!)
  camera.position.set(camPos[0], camPos[1], camPos[2]);
  camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
  if (camera instanceof THREE.PerspectiveCamera) {
    camera.fov = isWide ? 36 : 42;
    camera.updateProjectionMatrix();
  }

  // 5 glass layer Z positions along the multiplane rails
  const zSky = -4.2 * explode;
  const zMountains = -2.2 * explode;
  const zVillage = -0.3 * explode;
  const zTrees = 1.5 * explode;
  const zForeground = 3.2 * explode;

  // Parallax lateral slide during dolly_rails (foreground slides fast, moon = 0!)
  const railSlide = mode === "dolly_rails" ? Math.sin(progress * Math.PI) * 1.15 : 0;

  // Overhead 35mm Cinema Camera Carriage sliding along the steel rails in orbit/dolly views
  const showRigHardware = mode === "orbit_explode" || mode === "dolly_rails";
  const carriageZ = mode === "dolly_rails" ? interpolate(progress, [0, 1], [5.8, 3.85]) : 5.6;

  // Deterministic floating tungsten dust motes
  const dustPoints = useMemo(() => {
    const pts: Array<{ x: number; y: number; z: number; phase: number; r: number }> = [];
    for (let i = 0; i < 36; i++) {
      const h = (k: number) => {
        const v = Math.sin(k * 91.7 + 13.3) * 43758.5453;
        return v - Math.floor(v);
      };
      pts.push({
        x: (h(i * 3) - 0.5) * 9,
        y: (h(i * 5) - 0.5) * 6,
        z: (h(i * 7) - 0.5) * 9,
        phase: h(i * 11) * Math.PI * 2,
        r: 0.028 + h(i * 13) * 0.035,
      });
    }
    return pts;
  }, []);

  const glassFrameColor = (hex: string) => (
    <meshStandardMaterial color={hex} metalness={0.65} roughness={0.3} emissive={hex} emissiveIntensity={0.28 * towerGlow} />
  );

  const GlassPane: React.FC<{
    z: number;
    xOffset?: number;
    tex: THREE.CanvasTexture;
    rimHex: string;
    opacity?: number;
    renderOrder: number;
    scaleX?: number;
    scaleY?: number;
  }> = ({ z, xOffset = 0, tex, rimHex, opacity = 1, renderOrder, scaleX = 1, scaleY = 1 }) => (
    <group position={[xOffset, 0, z]}>
      {/* Painted Glass Artwork */}
      <mesh renderOrder={renderOrder} scale={[scaleX, scaleY, 1]}>
        <planeGeometry args={[PANE_W, PANE_H]} />
        <meshBasicMaterial
          map={tex}
          transparent
          opacity={opacity}
          depthWrite={renderOrder === 1}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Subtle Glass Reflection Rim Frame (visible when orbiting/exploding) */}
      {showRigHardware && (
        <group>
          <mesh position={[0, PANE_H / 2 + 0.04, 0]}>
            <boxGeometry args={[PANE_W + 0.16, 0.07, 0.07]} />
            {glassFrameColor(rimHex)}
          </mesh>
          <mesh position={[0, -PANE_H / 2 - 0.04, 0]}>
            <boxGeometry args={[PANE_W + 0.16, 0.07, 0.07]} />
            {glassFrameColor(rimHex)}
          </mesh>
          <mesh position={[-PANE_W / 2 - 0.04, 0, 0]}>
            <boxGeometry args={[0.07, PANE_H + 0.08, 0.07]} />
            {glassFrameColor(rimHex)}
          </mesh>
          <mesh position={[PANE_W / 2 + 0.04, 0, 0]}>
            <boxGeometry args={[0.07, PANE_H + 0.08, 0.07]} />
            {glassFrameColor(rimHex)}
          </mesh>
        </group>
      )}
    </group>
  );

  return (
    <>
      <color attach="background" args={["#080c15"]} />
      <fog attach="fog" args={["#080c15", 16, 32]} />

      {/* Warm tungsten studio lighting + cool moonlit key fill */}
      <ambientLight intensity={0.95} color="#cbd5e1" />
      <directionalLight position={[8, 10, 12]} intensity={1.85} color="#fef3c7" />
      <pointLight position={[-6, 4, 8]} intensity={3.2} color="#38bdf8" distance={26} />
      <pointLight position={[5, -2, 4]} intensity={2.6} color="#f5b841" distance={22} />

      {/* 4 Brushed-Steel Multiplane Rig Rails (visible during 3D orbit & rail dolly!) */}
      {showRigHardware && (
        <group>
          {[
            [-PANE_W / 2 - 0.35, PANE_H / 2 + 0.35],
            [PANE_W / 2 + 0.35, PANE_H / 2 + 0.35],
            [-PANE_W / 2 - 0.35, -PANE_H / 2 - 0.35],
            [PANE_W / 2 + 0.35, -PANE_H / 2 - 0.35],
          ].map(([rx, ry], idx) => (
            <mesh key={idx} position={[rx, ry, 0.4]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.09, 0.09, 13.5, 16]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.82} roughness={0.22} />
            </mesh>
          ))}

          {/* Vintage 35mm Overhead Multiplane Camera Carriage sliding along the rails! */}
          <group position={[0, 0, carriageZ]}>
            {/* Top steel gantry bar (clear of sightline!) */}
            <mesh position={[0, PANE_H / 2 + 0.42, 0]}>
              <boxGeometry args={[PANE_W + 0.9, 0.14, 0.24]} />
              <meshStandardMaterial color="#64748b" metalness={0.75} roughness={0.28} />
            </mesh>
            {/* Camera body + iconic twin 35mm film magazines */}
            <mesh position={[0, 0, 0.45]}>
              <boxGeometry args={[1.15, 0.85, 0.9]} />
              <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.25} />
            </mesh>
            {/* Brass lens cone pointing straight down into the glass stack */}
            <mesh position={[0, 0, -0.18]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.24, 0.38, 0.54, 24]} />
              <meshStandardMaterial color="#f5b841" metalness={0.85} roughness={0.18} emissive="#f5b841" emissiveIntensity={0.18} />
            </mesh>
            {/* Twin 35mm film magazines */}
            {[-0.44, 0.44].map((mx, i) => (
              <mesh key={i} position={[mx, 0.72, 0.48]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.42, 0.42, 0.18, 24]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.22} />
              </mesh>
            ))}
            {/* Warm volumetric camera cone glow */}
            <mesh position={[0, 0, -1.55]} rotation={[Math.PI / 2, 0, 0]}>
              <coneGeometry args={[2.1, 2.8, 24, 1, true]} />
              <meshBasicMaterial
                color="#f5b841"
                transparent
                opacity={0.075}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        </group>
      )}

      {/* THE 5 PAINTED GLASS PLANES (full-bleed scale during camera plunge so zero hard border shows!) */}
      <GlassPane
        z={zSky}
        xOffset={0}
        scaleX={showRigHardware ? 1 : 2.15}
        scaleY={showRigHardware ? 1 : 2.15}
        tex={textures.sky}
        rimHex="#38bdf8"
        renderOrder={1}
      />
      {!showRigHardware && (
        <mesh position={[0, 0, zSky - 0.05]} renderOrder={0}>
          <planeGeometry args={[28, 22]} />
          <meshBasicMaterial color="#0b1326" />
        </mesh>
      )}
      <GlassPane z={zMountains} xOffset={railSlide * 0.14} tex={textures.mountains} rimHex="#60a5fa" renderOrder={2} />
      <GlassPane z={zVillage} xOffset={railSlide * 0.38} tex={textures.village} rimHex="#f5b841" renderOrder={3} />
      <GlassPane z={zTrees} xOffset={railSlide * 0.68} tex={textures.trees} rimHex="#34d399" renderOrder={4} />
      <GlassPane
        z={zForeground}
        xOffset={railSlide * 1.05}
        scaleX={1 + fgParting * 0.12}
        tex={textures.foreground}
        rimHex="#fb7185"
        renderOrder={5}
      />

      {/* Subtle floating light-table studio dust motes */}
      {dustPoints.map((d, i) => (
        <mesh
          key={i}
          position={[
            d.x + Math.sin(progress * Math.PI * 2 + d.phase) * 0.18,
            d.y + progress * 0.55,
            d.z,
          ]}
        >
          <sphereGeometry args={[d.r, 8, 8]} />
          <meshBasicMaterial color={i % 3 === 0 ? "#fde68a" : "#bae6fd"} transparent opacity={0.38} />
        </mesh>
      ))}
    </>
  );
};

export const Multiplane3DScene: React.FC<Multiplane3DProps> = ({
  width,
  height,
  mode,
  progress,
}) => {
  const isWide = width > height;
  return (
    <ThreeCanvas width={width} height={height} style={{ width, height }}>
      <MultiplaneRigInner mode={mode} progress={progress} isWide={isWide} />
    </ThreeCanvas>
  );
};
