// The same overhead drawing is used for aiming in 3D and for playing without WebGL.
import { DIM, CHUTE, HEAD, GANTRY } from './sim.js';
import { PALETTES } from './plush.js';

const width = DIM.xMax - DIM.xMin;
const depth = DIM.zMax - DIM.zMin;

export function createOverhead(canvas, sim, fullSize = false) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  let w, h, pixelRatio;
  const centre = new sim.claw.headPos.constructor();
  const view = { yaw: 0 };

  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * pixelRatio);
    canvas.height = Math.round(h * pixelRatio);
  }

  function frame() {
    if (canvas.hidden || !w || !h) return;
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    ctx.fillStyle = '#101b33';
    ctx.fillRect(0, 0, w, h);
    const padding = fullSize ? 22 : 6;
    const scale = Math.min((w - padding * 2) / width, (h - padding * 2) / depth);
    if (scale <= 0) return;
    ctx.translate((w - width * scale) / 2, (h - depth * scale) / 2);
    ctx.scale(scale, scale);
    ctx.translate(-DIM.xMin, -DIM.zMin);

    ctx.fillStyle = '#24395d';
    ctx.fillRect(DIM.xMin, DIM.zMin, width, depth);
    ctx.save();
    ctx.beginPath();
    ctx.rect(DIM.xMin, DIM.zMin, width, depth);
    ctx.clip();
    ctx.strokeStyle = '#354b70';
    ctx.lineWidth = 0.025;
    ctx.beginPath();
    for (let x = -3; x <= 3; x++) { ctx.moveTo(x, DIM.zMin); ctx.lineTo(x, DIM.zMax); }
    for (let z = -2; z <= 2; z++) { ctx.moveTo(DIM.xMin, z); ctx.lineTo(DIM.xMax, z); }
    ctx.stroke();

    ctx.fillStyle = '#0a1427';
    ctx.fillRect(CHUTE.x0, CHUTE.z0, CHUTE.x1 - CHUTE.x0, CHUTE.z1 - CHUTE.z0);
    ctx.strokeStyle = '#69d3c4';
    ctx.strokeRect(CHUTE.x0, CHUTE.z0, CHUTE.x1 - CHUTE.x0, CHUTE.z1 - CHUTE.z0);
    ctx.setLineDash([0.10, 0.10]);
    ctx.strokeStyle = '#8193b1';
    ctx.strokeRect(GANTRY.xMin, GANTRY.zMin, GANTRY.xMax - GANTRY.xMin, GANTRY.zMax - GANTRY.zMin);
    ctx.setLineDash([]);

    const spheres = [];
    for (const p of sim.prizes) {
      if (p.collected) continue;
      const palette = PALETTES[p.species][p.variant];
      p.body.shapes.forEach((sphere, i) => {
        p.body.pointToWorldFrame(p.body.shapeOffsets[i], centre);
        spheres.push({
          x: centre.x, y: centre.y, z: centre.z, r: sphere.radius,
          color: p.golden ? '#ffcb64' : i < 2 ? palette.main : palette.accent,
        });
      });
    }
    spheres.sort((a, b) => a.y - b.y);
    ctx.lineWidth = 0.035;
    ctx.strokeStyle = '#16213a';
    for (const { x, z, r, color } of spheres) {
      ctx.beginPath();
      ctx.arc(x, z, r, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.stroke();
    }

    const c = sim.claw;
    const { x, y, z } = c.headPos;
    const height = Math.max(0, Math.min(1, (y - HEAD.minY) / (HEAD.top - HEAD.minY)));
    const size = 0.27 + height * 0.13;
    ctx.translate(x, z);
    ctx.beginPath();
    ctx.arc(0, 0, size, 0, Math.PI * 2);
    for (let i = 0; i < 3; i++) {
      const angle = c.yaw + i * Math.PI * 2 / 3;
      const outer = size + 0.14 + c.phi * 0.50;
      ctx.moveTo(Math.cos(angle) * size, Math.sin(angle) * size);
      ctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
    }
    ctx.lineWidth = 0.14;
    ctx.strokeStyle = '#101b33';
    ctx.stroke();
    ctx.lineWidth = 0.065;
    ctx.strokeStyle = '#fff3a0';
    ctx.stroke();
    ctx.restore();
  }

  return { view, frame, resize };
}
