import * as THREE from "three";

export interface PaintedGlassSet {
  sky: HTMLCanvasElement;
  mountains: HTMLCanvasElement;
  village: HTMLCanvasElement;
  trees: HTMLCanvasElement;
  foreground: HTMLCanvasElement;
  flatComposite: HTMLCanvasElement;
}

export interface ThreeGlassTextures {
  sky: THREE.CanvasTexture;
  mountains: THREE.CanvasTexture;
  village: THREE.CanvasTexture;
  trees: THREE.CanvasTexture;
  foreground: THREE.CanvasTexture;
  flatComposite: THREE.CanvasTexture;
}

const TEX_W = 1024;
const TEX_H = 640;

function makeCanvas(): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = TEX_W;
  c.height = TEX_H;
  const ctx = c.getContext("2d")!;
  return [c, ctx];
}

function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Generates 5 lush Pinocchio/Bambi-inspired nocturnal gouache painted-glass plates
 * plus a single flattened composite plate for the 2D flat-zoom contrast.
 */
export function buildPaintedGlassCanvases(): PaintedGlassSet {
  // ---------- LAYER 5 (DEEPEST): MIDNIGHT INDIGO SKY & GLOWING CRESCENT MOON ----------
  const [sky, sCtx] = makeCanvas();
  {
    const g = sCtx.createLinearGradient(0, 0, 0, TEX_H);
    g.addColorStop(0, "#070b18");
    g.addColorStop(0.55, "#101b36");
    g.addColorStop(1, "#1e2e52");
    sCtx.fillStyle = g;
    sCtx.fillRect(0, 0, TEX_W, TEX_H);

    // Subtle painterly night cloud wisps
    for (let i = 0; i < 8; i++) {
      const cx = hash(i * 13) * TEX_W;
      const cy = 90 + hash(i * 7) * 260;
      const rx = 140 + hash(i * 19) * 180;
      const ry = 22 + hash(i * 23) * 26;
      const cg = sCtx.createRadialGradient(cx, cy, 8, cx, cy, rx);
      cg.addColorStop(0, "rgba(125, 175, 235, 0.14)");
      cg.addColorStop(1, "rgba(125, 175, 235, 0)");
      sCtx.fillStyle = cg;
      sCtx.beginPath();
      sCtx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      sCtx.fill();
    }

    // Starfield
    for (let i = 0; i < 95; i++) {
      const x = hash(i * 31) * TEX_W;
      const y = hash(i * 17) * (TEX_H * 0.65);
      const r = 0.8 + hash(i * 5) * 2.1;
      sCtx.fillStyle = i % 7 === 0 ? "#fde68a" : "rgba(226, 238, 255, 0.82)";
      sCtx.beginPath();
      sCtx.arc(x, y, r, 0, Math.PI * 2);
      sCtx.fill();
    }

    // Iconic Storybook Full/Glowing Moon (upper-center right so scaling errors are super obvious!)
    const mx = TEX_W * 0.56;
    const my = TEX_H * 0.27;
    const halo = sCtx.createRadialGradient(mx, my, 24, mx, my, 175);
    halo.addColorStop(0, "rgba(254, 243, 199, 0.55)");
    halo.addColorStop(0.35, "rgba(125, 211, 252, 0.18)");
    halo.addColorStop(1, "rgba(125, 211, 252, 0)");
    sCtx.fillStyle = halo;
    sCtx.beginPath();
    sCtx.arc(mx, my, 175, 0, Math.PI * 2);
    sCtx.fill();

    sCtx.fillStyle = "#fef6d8";
    sCtx.beginPath();
    sCtx.arc(mx, my, 46, 0, Math.PI * 2);
    sCtx.fill();

    // Subtle painterly craters
    sCtx.fillStyle = "rgba(180, 165, 130, 0.22)";
    sCtx.beginPath();
    sCtx.arc(mx - 12, my - 8, 10, 0, Math.PI * 2);
    sCtx.arc(mx + 14, my + 12, 13, 0, Math.PI * 2);
    sCtx.arc(mx + 8, my - 16, 6, 0, Math.PI * 2);
    sCtx.fill();
  }

  // ---------- LAYER 4 (FAR): MISTY COBALT ALPINE PEAKS ----------
  const [mountains, mCtx] = makeCanvas();
  {
    // Distant mountain range with rim moonlight
    const mg = mCtx.createLinearGradient(0, 220, 0, TEX_H);
    mg.addColorStop(0, "#243b66");
    mg.addColorStop(0.65, "#172645");
    mg.addColorStop(1, "#101b33");
    mCtx.fillStyle = mg;
    mCtx.beginPath();
    mCtx.moveTo(0, TEX_H);
    mCtx.lineTo(0, 395);
    mCtx.lineTo(115, 295);
    mCtx.lineTo(240, 355);
    mCtx.lineTo(390, 238);
    mCtx.lineTo(520, 325);
    mCtx.lineTo(675, 225);
    mCtx.lineTo(830, 328);
    mCtx.lineTo(945, 270);
    mCtx.lineTo(TEX_W, 345);
    mCtx.lineTo(TEX_W, TEX_H);
    mCtx.closePath();
    mCtx.fill();

    // Soft silver-blue moonlight ridge edges
    mCtx.strokeStyle = "rgba(147, 197, 253, 0.34)";
    mCtx.lineWidth = 4;
    mCtx.beginPath();
    mCtx.moveTo(115, 295);
    mCtx.lineTo(240, 355);
    mCtx.moveTo(390, 238);
    mCtx.lineTo(520, 325);
    mCtx.moveTo(675, 225);
    mCtx.lineTo(830, 328);
    mCtx.stroke();

    // Low valley mist band
    const mist = mCtx.createLinearGradient(0, 385, 0, 560);
    mist.addColorStop(0, "rgba(147, 197, 253, 0)");
    mist.addColorStop(0.5, "rgba(147, 197, 253, 0.16)");
    mist.addColorStop(1, "rgba(15, 23, 42, 0.25)");
    mCtx.fillStyle = mist;
    mCtx.fillRect(0, 385, TEX_W, 180);
  }

  // ---------- LAYER 3 (MID): SLEEPING FAIRY-TALE VILLAGE WITH WARM GLOWING WINDOWS ----------
  const [village, vCtx] = makeCanvas();
  {
    // Rolling moonlit hillside base
    const hg = vCtx.createLinearGradient(0, 415, 0, TEX_H);
    hg.addColorStop(0, "#1c334a");
    hg.addColorStop(1, "#0d1a29");
    vCtx.fillStyle = hg;
    vCtx.beginPath();
    vCtx.moveTo(0, TEX_H);
    vCtx.lineTo(0, 480);
    vCtx.quadraticCurveTo(260, 422, 512, 448);
    vCtx.quadraticCurveTo(790, 474, TEX_W, 430);
    vCtx.lineTo(TEX_W, TEX_H);
    vCtx.closePath();
    vCtx.fill();

    // Winding moonlit river / cobblestone road leading straight into center village
    vCtx.fillStyle = "rgba(125, 211, 252, 0.22)";
    vCtx.beginPath();
    vCtx.moveTo(478, 452);
    vCtx.quadraticCurveTo(430, 520, 390, TEX_H);
    vCtx.lineTo(548, TEX_H);
    vCtx.quadraticCurveTo(525, 520, 515, 452);
    vCtx.closePath();
    vCtx.fill();

    // Helper: Fairy-tale timber cottage with warm flickering window light!
    const drawCottage = (
      x: number,
      y: number,
      w: number,
      h: number,
      roofH: number,
      steeple = false
    ) => {
      // Warm tungsten glow halo behind cottage
      const wg = vCtx.createRadialGradient(x + w / 2, y - h * 0.45, 4, x + w / 2, y - h * 0.45, w * 1.15);
      wg.addColorStop(0, "rgba(251, 191, 36, 0.28)");
      wg.addColorStop(1, "rgba(251, 191, 36, 0)");
      vCtx.fillStyle = wg;
      vCtx.beginPath();
      vCtx.arc(x + w / 2, y - h * 0.45, w * 1.15, 0, Math.PI * 2);
      vCtx.fill();

      // Wall
      vCtx.fillStyle = "#222e46";
      vCtx.strokeStyle = "#090d16";
      vCtx.lineWidth = 3;
      vCtx.fillRect(x, y - h, w, h);
      vCtx.strokeRect(x, y - h, w, h);

      // Pitched storybook roof
      vCtx.fillStyle = "#332238";
      vCtx.beginPath();
      vCtx.moveTo(x - 12, y - h + 4);
      vCtx.lineTo(x + w / 2, y - h - roofH);
      vCtx.lineTo(x + w + 12, y - h + 4);
      vCtx.closePath();
      vCtx.fill();
      vCtx.stroke();

      if (steeple) {
        vCtx.fillStyle = "#283652";
        vCtx.fillRect(x + w * 0.34, y - h - roofH - 36, w * 0.32, 42);
        vCtx.fillStyle = "#3d2744";
        vCtx.beginPath();
        vCtx.moveTo(x + w * 0.26, y - h - roofH - 34);
        vCtx.lineTo(x + w * 0.5, y - h - roofH - 96);
        vCtx.lineTo(x + w * 0.74, y - h - roofH - 34);
        vCtx.closePath();
        vCtx.fill();
      }

      // Glowing amber cottage windows
      vCtx.fillStyle = "#fbbf24";
      const cols = Math.max(1, Math.floor(w / 30));
      for (let i = 0; i < cols; i++) {
        const wx = x + 12 + i * ((w - 24) / cols);
        const wy = y - h * 0.62;
        vCtx.beginPath();
        vCtx.roundRect(wx, wy, 14, 18, [6, 6, 1, 1]);
        vCtx.fill();
      }
    };

    drawCottage(240, 474, 72, 54, 42);
    drawCottage(328, 466, 86, 66, 50);
    drawCottage(465, 456, 78, 72, 44, true); // Center hero steeple (Geppetto's village!)
    drawCottage(572, 468, 92, 62, 48);
    drawCottage(695, 478, 76, 56, 40);
  }

  // ---------- LAYER 2 (NEAR): SILHOUETTED STORYBOOK PINE & OAK TREES ----------
  const [trees, tCtx] = makeCanvas();
  {
    const drawPine = (cx: number, baseY: number, w: number, h: number) => {
      tCtx.fillStyle = "#0e1d2b";
      tCtx.fillRect(cx - w * 0.1, baseY - h * 0.22, w * 0.2, h * 0.24);
      for (let tier = 0; tier < 4; tier++) {
        const ty = baseY - h * (0.2 + tier * 0.19);
        const tw = w * (1 - tier * 0.18);
        tCtx.fillStyle = tier % 2 === 0 ? "#0e2230" : "#132c3d";
        tCtx.beginPath();
        tCtx.moveTo(cx, ty - h * 0.34);
        tCtx.lineTo(cx - tw * 0.55, ty + 14);
        tCtx.lineTo(cx + tw * 0.55, ty + 14);
        tCtx.closePath();
        tCtx.fill();
      }
    };

    // Frame left and right sides so center village shines cleanly through!
    drawPine(95, TEX_H + 10, 170, 390);
    drawPine(205, TEX_H + 15, 130, 300);
    drawPine(815, TEX_H + 15, 145, 320);
    drawPine(930, TEX_H + 10, 180, 410);

    // Low dark hillside foliage framing bottom corners
    tCtx.fillStyle = "#0a1622";
    tCtx.beginPath();
    tCtx.moveTo(0, TEX_H);
    tCtx.lineTo(0, 520);
    tCtx.quadraticCurveTo(180, 500, 325, TEX_H);
    tCtx.closePath();
    tCtx.fill();

    tCtx.beginPath();
    tCtx.moveTo(TEX_W, TEX_H);
    tCtx.lineTo(TEX_W, 515);
    tCtx.quadraticCurveTo(840, 495, 695, TEX_H);
    tCtx.closePath();
    tCtx.fill();
  }

  // ---------- LAYER 1 (CLOSEST FOREGROUND): OVERHANGING OAK ARCH & LEAFY BRANCHES ----------
  const [foreground, fCtx] = makeCanvas();
  {
    fCtx.fillStyle = "#060c14";
    fCtx.strokeStyle = "#060c14";
    fCtx.lineCap = "round";

    // Left gnarled storybook tree trunk & overhanging branch
    fCtx.beginPath();
    fCtx.moveTo(0, 0);
    fCtx.lineTo(135, 0);
    fCtx.quadraticCurveTo(105, 185, 86, 360);
    fCtx.quadraticCurveTo(108, 520, 165, TEX_H);
    fCtx.lineTo(0, TEX_H);
    fCtx.closePath();
    fCtx.fill();

    // Right gnarled storybook tree trunk
    fCtx.beginPath();
    fCtx.moveTo(TEX_W, 0);
    fCtx.lineTo(TEX_W - 135, 0);
    fCtx.quadraticCurveTo(TEX_W - 102, 200, TEX_W - 88, 370);
    fCtx.quadraticCurveTo(TEX_W - 110, 520, TEX_W - 165, TEX_H);
    fCtx.lineTo(TEX_W, TEX_H);
    fCtx.closePath();
    fCtx.fill();

    // Overhanging leafy canopy framing top edge like a theater proscenium
    const leafClusters = [
      [110, 42, 115, 58],
      [230, 26, 105, 52],
      [340, 10, 88, 42],
      [685, 12, 92, 44],
      [795, 28, 108, 52],
      [915, 44, 115, 58],
    ];
    leafClusters.forEach(([lx, ly, rx, ry], idx) => {
      fCtx.fillStyle = idx % 2 === 0 ? "#08121c" : "#0b1824";
      fCtx.beginPath();
      fCtx.ellipse(lx, ly, rx, ry, (idx - 2.5) * 0.08, 0, Math.PI * 2);
      fCtx.fill();
      // Rim moonlit highlight on inner leaf edges
      fCtx.strokeStyle = "rgba(125, 211, 252, 0.20)";
      fCtx.lineWidth = 3;
      fCtx.beginPath();
      fCtx.arc(lx, ly + ry * 0.2, rx * 0.55, 0.2, Math.PI - 0.2);
      fCtx.stroke();
    });
  }

  // ---------- FLATTENED SINGLE-SHEET COMPOSITE (FOR FLAT 2D ZOOM DEMO!) ----------
  const [flatComposite, cCtx] = makeCanvas();
  cCtx.drawImage(sky, 0, 0);
  cCtx.drawImage(mountains, 0, 0);
  cCtx.drawImage(village, 0, 0);
  cCtx.drawImage(trees, 0, 0);
  cCtx.drawImage(foreground, 0, 0);

  return { sky, mountains, village, trees, foreground, flatComposite };
}

export function createThreeGlassTextures(): ThreeGlassTextures {
  const canvases = buildPaintedGlassCanvases();
  const wrap = (can: HTMLCanvasElement) => {
    const tex = new THREE.CanvasTexture(can);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  };
  return {
    sky: wrap(canvases.sky),
    mountains: wrap(canvases.mountains),
    village: wrap(canvases.village),
    trees: wrap(canvases.trees),
    foreground: wrap(canvases.foreground),
    flatComposite: wrap(canvases.flatComposite),
  };
}
