import { useEffect, useRef, type RefObject } from "react";

/**
 * Androide holográfica em 3D de verdade.
 *
 * A figura é um modelo 3D (funções de distância com sombreamento) renderizado
 * por raymarching numa grade de colunas. Cada ponto da superfície vira um
 * caractere de código numa linha vertical de luz, e o código escorre pelas
 * colunas como camadas. A cabeça e os olhos seguem o cursor dentro de `trackRef`.
 */

const CHARS = "01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモ{}<>/=;";
const COL_W = 4;
const ROW_H = 6;
const FRAME_MS = 33;

// ---------- utilitários de SDF ----------
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const len3 = (x: number, y: number, z: number) => Math.sqrt(x * x + y * y + z * z);

const ellipsoid = (x: number, y: number, z: number, rx: number, ry: number, rz: number) => {
  const k0 = len3(x / rx, y / ry, z / rz);
  const k1 = len3(x / (rx * rx), y / (ry * ry), z / (rz * rz));
  return (k0 * (k0 - 1)) / (k1 || 1e-6);
};

const capsule = (
  x: number, y: number, z: number,
  ax: number, ay: number, az: number,
  bx: number, by: number, bz: number,
  r: number,
) => {
  const pax = x - ax, pay = y - ay, paz = z - az;
  const bax = bx - ax, bay = by - ay, baz = bz - az;
  const h = clamp((pax * bax + pay * bay + paz * baz) / (bax * bax + bay * bay + baz * baz), 0, 1);
  return len3(pax - bax * h, pay - bay * h, paz - baz * h) - r;
};

const smin = (a: number, b: number, k: number) => {
  const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1);
  return b * (1 - h) + a * h - k * h * (1 - h);
};
const smax = (a: number, b: number, k: number) => -smin(-a, -b, k);

// ---------- cena ----------
const MAT_SKIN = 0, MAT_HAIR = 1, MAT_EYE = 2, MAT_BODY = 3;
const NECK_PIVOT = -0.32;

type Pose = { yaw: number; pitch: number; gx: number; gy: number };

let material = MAT_SKIN;
// ponto no espaço da cabeça (para olhos e detalhes)
let hpX = 0, hpY = 0, hpZ = 0;

const scene = (x: number, y: number, z: number, pose: Pose) => {
  // Corpo gira pouco
  const by = pose.yaw * 0.3;
  const cb = Math.cos(by), sb = Math.sin(by);
  const bx = x * cb - z * sb;
  const bz = x * sb + z * cb;

  // Cabeça: inversa de Ry(yaw)·Rx(pitch) em torno do pescoço
  const cy = Math.cos(pose.yaw), sy = Math.sin(pose.yaw);
  const cp = Math.cos(pose.pitch), sp = Math.sin(pose.pitch);
  const ry = y - NECK_PIVOT;
  const x1 = x * cy - z * sy;
  const z1 = x * sy + z * cy;
  const hx = x1;
  const hy = ry * cp - z1 * sp + NECK_PIVOT;
  const hz = ry * sp + z1 * cp;
  hpX = hx; hpY = hy; hpZ = hz;

  // Ombros / busto
  let dBody = ellipsoid(bx, y + 0.94, bz, 0.76, 0.32, 0.34);
  dBody = smin(dBody, ellipsoid(bx, y + 0.8, bz - 0.04, 0.42, 0.2, 0.26), 0.12);
  dBody = Math.max(dBody, -(y + 1.2));

  // Pescoço
  const dNeck = capsule(bx, y, bz, 0, -0.72, 0, 0, -0.28, 0, 0.095);
  const dTorso = smin(dBody, dNeck, 0.08);

  // Rosto
  let dHead = ellipsoid(hx, hy - 0.12, hz, 0.31, 0.41, 0.36);
  dHead = smin(dHead, ellipsoid(hx, hy + 0.12, hz - 0.08, 0.2, 0.22, 0.27), 0.12);
  // maçãs do rosto
  dHead = smin(dHead, ellipsoid(Math.abs(hx) - 0.13, hy + 0.0, hz - 0.22, 0.09, 0.07, 0.09), 0.08);
  // nariz
  dHead = smin(dHead, capsule(hx, hy, hz, 0, 0.05, 0.33, 0, -0.07, 0.385, 0.022), 0.05);
  // órbitas dos olhos
  dHead = smax(dHead, -(len3(Math.abs(hx) - 0.115, hy - 0.07, hz - 0.36) - 0.068), 0.04);
  // lábios
  dHead = smin(dHead, ellipsoid(hx, hy + 0.165, hz - 0.325, 0.075, 0.022, 0.035), 0.025);
  dHead = smin(dHead, ellipsoid(hx, hy + 0.205, hz - 0.315, 0.06, 0.02, 0.03), 0.02);

  // Olhos
  const dEye = len3(Math.abs(hx) - 0.115, hy - 0.07, hz - 0.3) - 0.058;

  // Cabelo chanel: casca maior, aberta na frente do rosto
  let dHair = ellipsoid(hx, hy - 0.15, hz + 0.03, 0.37, 0.47, 0.43);
  // pontas do chanel abrindo na altura do queixo
  dHair = smin(dHair, ellipsoid(hx, hy + 0.2, hz + 0.02, 0.4, 0.14, 0.38), 0.1);
  const opening = Math.max(-(hz - 0.04), hy - (0.24 - 0.12 * hx));
  dHair = smax(dHair, -opening, 0.03);
  dHair = smax(dHair, -(hy + 0.3 - 0.06 * hz), 0.03);

  let d = dTorso;
  material = MAT_BODY;
  if (dHead < d) { d = dHead; material = MAT_SKIN; }
  if (dHair < d) { d = dHair; material = MAT_HAIR; }
  if (dEye < d) { d = dEye; material = MAT_EYE; }
  return d;
};

// ---------- componente ----------
export const Android = ({
  trackRef,
  className = "",
}: {
  trackRef: RefObject<HTMLElement>;
  className?: string;
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const area = trackRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !area || !ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const target: Pose = { yaw: 0, pitch: 0, gx: 0, gy: 0 };
    const pose: Pose = { yaw: 0, pitch: 0, gx: 0, gy: 0 };
    const rendered: Pose = { yaw: 99, pitch: 99, gx: 99, gy: 99 };

    let cols = 0, rows = 0, width = 0, height = 0;
    let bright = new Float32Array(0);
    let mats = new Uint8Array(0);
    let speeds = new Float32Array(0);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.floor(width / COL_W);
      rows = Math.floor(height / ROW_H);
      bright = new Float32Array(cols * rows);
      mats = new Uint8Array(cols * rows);
      speeds = Float32Array.from({ length: cols }, () => 4 + Math.random() * 10);
      rendered.yaw = 99; // força re-render
    };

    // Câmera
    const CAM_Z = 4;
    const CAM_Y = -0.26;
    const HALF_H = 1.02; // meia altura visível no plano z = 0

    const raymarch = () => {
      const aspect = width / height;
      const tanH = HALF_H / CAM_Z;
      const e = 0.003;
      for (let i = 0; i < cols; i++) {
        const u = ((i + 0.5) / cols) * 2 - 1;
        for (let j = 0; j < rows; j++) {
          const v = 1 - ((j + 0.5) / rows) * 2;
          let dx = u * tanH * aspect, dy = v * tanH, dz = -1;
          const inv = 1 / len3(dx, dy, dz);
          dx *= inv; dy *= inv; dz *= inv;

          const idx = i * rows + j;
          let t = 2.9;
          let hit = false;
          for (let k = 0; k < 56; k++) {
            const px = dx * t, py = CAM_Y + dy * t, pz = CAM_Z + dz * t;
            const d = scene(px, py, pz, pose);
            if (d < 0.0025) { hit = true; break; }
            t += d * 0.9;
            if (t > 5.2) break;
          }
          if (!hit) { bright[idx] = 0; continue; }

          const px = dx * t, py = CAM_Y + dy * t, pz = CAM_Z + dz * t;
          scene(px, py, pz, pose);
          const mat = material;
          const ex = hpX, ey = hpY, ez = hpZ;

          // normal (tetraedro)
          const a = scene(px + e, py - e, pz - e, pose);
          const b = scene(px - e, py - e, pz + e, pose);
          const c = scene(px - e, py + e, pz - e, pose);
          const f = scene(px + e, py + e, pz + e, pose);
          let nx = a - b - c + f, ny = -a - b + c + f, nz = -a + b - c + f;
          const nl = 1 / (len3(nx, ny, nz) || 1);
          nx *= nl; ny *= nl; nz *= nl;

          // luz principal (frente/esquerda/cima) + contorno
          const diff = Math.max(0, nx * -0.45 + ny * 0.55 + nz * 0.7);
          const facing = Math.max(0, -(nx * dx + ny * dy + nz * dz));
          const rim = Math.pow(1 - facing, 2.2);
          let br = 0.04 + 0.85 * Math.pow(diff, 1.3) + 0.6 * rim;

          if (mat === MAT_HAIR) {
            br *= 0.5 + 0.3 * Math.sin(ey * 70 + ex * 18 + ez * 8);
          } else if (mat === MAT_BODY) {
            br *= 0.85 + 0.15 * Math.sign(Math.sin(py * 38));
          } else if (mat === MAT_EYE) {
            // direção do olhar no espaço da cabeça
            const side = ex > 0 ? 0.115 : -0.115;
            const lx = (ex - side) / 0.058, ly = (ey - 0.07) / 0.058, lz = (ez - 0.3) / 0.058;
            const gl = 1 / len3(pose.gx, pose.gy, 1);
            const g = lx * pose.gx * gl + ly * pose.gy * gl + lz * gl;
            br = g > 0.93 ? 0.15 : g > 0.72 ? 0.85 : 0.55 + 0.4 * diff;
            mats[idx] = g > 0.72 && g <= 0.93 ? 4 : MAT_EYE; // 4 = íris
            bright[idx] = br;
            continue;
          }
          mats[idx] = mat;
          bright[idx] = clamp(br, 0, 1.2);
        }
      }
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      ctx.font = `${ROW_H + 1}px monospace`;
      ctx.textBaseline = "top";
      const fadeStart = rows * 0.78;

      for (let i = 0; i < cols; i++) {
        const x = i * COL_W;
        const offset = Math.floor((time / 1000) * speeds[i]);
        for (let j = 0; j < rows; j++) {
          const idx = i * rows + j;
          let br = bright[idx];
          if (br <= 0.02) continue;
          if (j > fadeStart) br *= 1 - (j - fadeStart) / (rows - fadeStart);

          const n = j - offset;
          const h = ((i * 73856093) ^ (n * 19349663)) >>> 0;
          const glint = ((n % 19) + 19) % 19 === 0 ? 0.45 : 0;
          const a = clamp(Math.pow(br, 1.4) + glint * br, 0, 1);

          const iris = mats[idx] === 4;
          // fio de luz vertical
          ctx.fillStyle = iris ? `hsla(25, 40%, 62%, ${a * 0.35})` : `hsla(0, 0%, 90%, ${a * 0.28})`;
          ctx.fillRect(x + 1.5, j * ROW_H, 1, ROW_H);
          // caractere de código
          ctx.fillStyle = iris ? `hsla(25, 45%, 68%, ${a})` : `hsla(0, 0%, ${78 + 20 * Math.min(1, br)}%, ${a})`;
          ctx.fillText(CHARS[h % CHARS.length], x, j * ROW_H);
        }
      }
    };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height * 0.3);
      target.yaw = clamp(dx / (r.width * 1.6), -0.65, 0.65);
      target.pitch = clamp(-dy / (r.height * 1.8), -0.35, 0.3);
      target.gx = clamp(dx / 500, -0.45, 0.45);
      target.gy = clamp(-dy / 600, -0.3, 0.3);
    };
    const onLeave = () => {
      target.yaw = target.pitch = target.gx = target.gy = 0;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    area.addEventListener("pointermove", onMove);
    area.addEventListener("pointerleave", onLeave);

    let frame = 0;
    let last = 0;
    let visible = true;
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    io.observe(canvas);

    const loop = (time: number) => {
      frame = requestAnimationFrame(loop);
      if (!visible || time - last < FRAME_MS) return;
      const dt = Math.min(0.1, (time - last) / 1000);
      last = time;

      const s = 1 - Math.exp(-dt * 7);
      pose.yaw += (target.yaw - pose.yaw) * s;
      pose.pitch += (target.pitch - pose.pitch) * s;
      pose.gx += (target.gx - pose.gx) * (s * 1.6);
      pose.gy += (target.gy - pose.gy) * (s * 1.6);

      const moved =
        Math.abs(pose.yaw - rendered.yaw) > 0.002 ||
        Math.abs(pose.pitch - rendered.pitch) > 0.002 ||
        Math.abs(pose.gx - rendered.gx) > 0.004 ||
        Math.abs(pose.gy - rendered.gy) > 0.004;
      if (moved) {
        raymarch();
        Object.assign(rendered, pose);
      }
      draw(reduceMotion ? 0 : time);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerleave", onLeave);
    };
  }, [trackRef]);

  return (
    <div className={`relative aspect-[100/122] select-none ${className}`} aria-hidden="true">
      {/* Feixe de luz que "projeta" o holograma */}
      <div className="absolute inset-x-[18%] top-[5%] bottom-0 bg-gradient-to-t from-foreground/10 via-foreground/5 to-transparent blur-2xl" />
      <canvas ref={canvasRef} className="relative w-full h-full hologram-glow" />
    </div>
  );
};
