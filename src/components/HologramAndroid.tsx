import { useEffect, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Android } from "@/components/Android";

/**
 * Androide holográfica com rosto humano real (modelo 3D em /public/models).
 *
 * O modelo é desenhado por um shader que transforma a superfície em
 * caracteres de código sobre linhas verticais de luz cinza-claro.
 * A cabeça e os olhos seguem o cursor dentro de `trackRef`.
 * Se o modelo não existir, cai para a androide procedural.
 */

const MODEL_URL = "/models/cabeca.glb";
const GLYPHS = "01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモ{}<>/=;:+*#$%&ABCDEFX";
const CELL_PX = 7; // altura de cada caractere, em px CSS

// Cabelo chanel, medido no modelo normalizado (altura total = 1, topo da cabeça em y = 0.5)
const HAIR = {
  center: [0, 0.17, -0.02] as const, // centro do crânio
  radius: [0.3, 0.35, 0.335] as const, // x, y, z
  capTheta: 0.415 * Math.PI, // tampo até a franja (logo acima das sobrancelhas)
  chinY: -0.2, // onde o chanel termina
  bottomFlare: 0.94, // pontas levemente para dentro
  faceOpening: 0.95, // meia abertura do rosto, em radianos
};

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

const makeGlyphTexture = () => {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const cell = size / 8;
  ctx.fillStyle = "#fff";
  ctx.font = `bold ${cell * 0.78}px monospace`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let i = 0; i < 64; i++) {
    const ch = GLYPHS[i % GLYPHS.length];
    ctx.fillText(ch, (i % 8) * cell + cell / 2, Math.floor(i / 8) * cell + cell / 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.minFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  return tex;
};

const vertexShader = /* glsl */ `
  varying vec3 vN;
  varying vec3 vV;
  varying float vY;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vY = wp.y;
    vN = normalize(mat3(modelMatrix) * normal);
    vV = normalize(cameraPosition - wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uGlyphs;
  uniform float uTime;
  uniform float uCell;
  uniform float uHair;
  uniform float uEye;
  uniform float uFadeTop;
  uniform float uFadeBottom;
  varying vec3 vN;
  varying vec3 vV;
  varying float vY;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

  void main() {
    vec3 N = normalize(vN);
    if (!gl_FrontFacing) N = -N;
    vec3 V = normalize(vV);
    vec3 L = normalize(vec3(-0.45, 0.55, 0.75));

    float diff = max(dot(N, L), 0.0);
    float rim = pow(1.0 - max(dot(N, V), 0.0), 2.2);
    float b = 0.06 + 0.9 * pow(diff, 1.25) + 0.7 * rim;
    if (uHair > 0.5) {
      // cabelo mais escuro, com mechas
      b *= 0.32 + 0.2 * sin(vY * 140.0 + N.x * 5.0);
    } else {
      // pele/rosto em destaque
      b = 0.1 + 1.15 * pow(diff, 1.1) + 0.55 * rim;
    }

    // grade de caracteres em espaço de tela, escorrendo para baixo
    vec2 cell = vec2(uCell * 0.62, uCell);
    float col = floor(gl_FragCoord.x / cell.x);
    float speed = 2.0 + hash(vec2(col, 7.0)) * 7.0;
    float y = gl_FragCoord.y + uTime * speed * cell.y;
    float row = floor(y / cell.y);
    vec2 inCell = vec2(fract(gl_FragCoord.x / cell.x), fract(y / cell.y));
    float g = floor(hash(vec2(col, row)) * 64.0);
    vec2 uv = (vec2(mod(g, 8.0), floor(g / 8.0)) + inCell) / 8.0;
    float glyph = texture2D(uGlyphs, uv).a;

    // fio de luz vertical no meio de cada coluna
    float line = 1.0 - smoothstep(0.0, 1.1, abs(gl_FragCoord.x - (col + 0.5) * cell.x));
    // brilho que desce pela coluna de tempos em tempos
    float glint = step(0.93, hash(vec2(col, floor(row / 9.0)))) * step(mod(row, 9.0), 0.5);

    float intensity = 1.3 * b * (glyph * (0.9 + glint) + line * 0.32);
    intensity *= smoothstep(uFadeBottom, uFadeTop, vY);

    vec3 gray = vec3(0.9, 0.9, 0.92);
    vec3 brown = vec3(0.78, 0.6, 0.45);
    vec3 color = mix(gray, brown, uEye);
    gl_FragColor = vec4(color * intensity, intensity);
  }
`;

export const HologramAndroid = ({
  trackRef,
  className = "",
}: {
  trackRef: RefObject<HTMLElement>;
  className?: string;
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const mount = mountRef.current;
    const area = trackRef.current;
    if (!mount || !area || failed) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.classList.add("hologram-glow");
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 20);
    camera.position.set(0, 0.02, 2.55);
    camera.lookAt(0, 0.02, 0);

    const glyphs = makeGlyphTexture();
    const uniforms = {
      uGlyphs: { value: glyphs },
      uTime: { value: 0 },
      uCell: { value: CELL_PX },
      uFadeTop: { value: -0.26 },
      uFadeBottom: { value: -0.52 },
    };
    const makeMaterial = (hair = 0, eye = 0) =>
      new THREE.ShaderMaterial({
        uniforms: { ...uniforms, uHair: { value: hair }, uEye: { value: eye } },
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        depthFunc: THREE.LessEqualDepth,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      });
    const depthMaterial = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });

    const materials: THREE.Material[] = [depthMaterial];
    // cada malha ganha uma cópia só de profundidade, para o holograma não mostrar a nuca através do rosto
    const holo = (mesh: THREE.Mesh, material: THREE.ShaderMaterial) => {
      materials.push(material);
      mesh.material = material;
      mesh.renderOrder = 1;
      const depth = new THREE.Mesh(mesh.geometry, depthMaterial);
      depth.renderOrder = 0;
      mesh.add(depth);
    };

    // pivô no pescoço: a cabeça gira em torno dele
    const pivot = new THREE.Group();
    pivot.position.y = -0.3;
    scene.add(pivot);
    const head = new THREE.Group();
    head.position.y = 0.3;
    pivot.add(head);

    const eyes: { mesh: THREE.Object3D; base: THREE.Quaternion }[] = [];
    const geometries: THREE.BufferGeometry[] = [];

    const target = { yaw: 0, pitch: 0, gx: 0, gy: 0 };
    const pose = { yaw: 0, pitch: 0, gx: 0, gy: 0 };

    const onMove = (e: PointerEvent) => {
      const r = mount.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height * 0.42);
      target.yaw = clamp(dx / (r.width * 1.5), -0.6, 0.6);
      target.pitch = clamp(-dy / (r.height * 1.7), -0.3, 0.28);
      target.gx = clamp(dx / 700, -0.3, 0.3);
      target.gy = clamp(-dy / 900, -0.2, 0.2);
    };
    const onLeave = () => {
      target.yaw = target.pitch = target.gx = target.gy = 0;
    };
    area.addEventListener("pointermove", onMove);
    area.addEventListener("pointerleave", onLeave);

    let disposed = false;
    new GLTFLoader().load(
      MODEL_URL,
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;

        // normaliza: altura 1, centralizado
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const s = 1 / size.y;
        model.scale.setScalar(s);
        model.position.set(-center.x * s, -center.y * s, -center.z * s);
        head.add(model);
        model.updateMatrixWorld(true);

        // junta as malhas antes de mexer na árvore (holo() adiciona filhos)
        const meshes: THREE.Mesh[] = [];
        model.traverse((obj) => (obj as THREE.Mesh).isMesh && meshes.push(obj as THREE.Mesh));
        meshes.forEach((mesh) => {
          const names = `${mesh.name} ${(mesh.material as THREE.Material)?.name ?? ""}`.toLowerCase();
          if (/teeth|tooth|tongue|gum|drip/.test(names)) {
            mesh.visible = false;
            return;
          }
          const isEye = /eyeball|sclera/.test(names);
          const isIris = /eyeball/.test(names);
          if (isEye) {
            // recentraliza a malha do olho para girá-la em torno do próprio centro
            mesh.updateMatrix();
            mesh.geometry.computeBoundingBox();
            const c = mesh.geometry.boundingBox!.getCenter(new THREE.Vector3());
            const cParent = c.clone().applyMatrix4(mesh.matrix);
            mesh.geometry.translate(-c.x, -c.y, -c.z);
            mesh.position.copy(cParent);
            eyes.push({ mesh, base: mesh.quaternion.clone() });
          }
          holo(mesh, makeMaterial(0, isIris ? 0.85 : 0));
        });

        // cabelo chanel: tampo com franja + laterais abertas na frente do rosto
        const hairGroup = new THREE.Group();
        hairGroup.position.set(...HAIR.center);
        hairGroup.scale.set(...HAIR.radius);
        const open = HAIR.faceOpening;
        // tampo com franja (esfera inteira até a testa)
        const cap = new THREE.SphereGeometry(1, 96, 32, 0, Math.PI * 2, 0, HAIR.capTheta);
        // laterais do tampo até a linha das têmporas, abertas na frente (+z = phi π/2)
        const temples = new THREE.SphereGeometry(
          1, 96, 16,
          Math.PI / 2 + open, Math.PI * 2 - open * 2,
          HAIR.capTheta, Math.PI / 2 - HAIR.capTheta,
        );
        // "saia" reta do chanel, da linha das têmporas até o queixo (+z = theta 0)
        const skirtH = (HAIR.center[1] - HAIR.chinY) / HAIR.radius[1];
        const skirt = new THREE.CylinderGeometry(
          1, HAIR.bottomFlare, skirtH, 96, 12, true,
          open, Math.PI * 2 - open * 2,
        );
        skirt.translate(0, -skirtH / 2, 0);
        geometries.push(cap, temples, skirt);
        for (const geo of [cap, temples, skirt]) {
          const m = new THREE.Mesh(geo);
          holo(m, makeMaterial(1, 0));
          hairGroup.add(m);
        }
        head.add(hairGroup);
      },
      undefined,
      () => !disposed && setFailed(true),
    );

    const resize = () => {
      const w = mount.clientWidth;
      const h = mount.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      uniforms.uCell.value = CELL_PX * dpr;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    let visible = true;
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    io.observe(mount);

    const qGaze = new THREE.Quaternion();
    const eGaze = new THREE.Euler();
    let frame = 0;
    let last = performance.now();
    const loop = (time: number) => {
      frame = requestAnimationFrame(loop);
      if (!visible) return;
      const dt = Math.min(0.1, (time - last) / 1000);
      last = time;

      const k = 1 - Math.exp(-dt * 7);
      pose.yaw += (target.yaw - pose.yaw) * k;
      pose.pitch += (target.pitch - pose.pitch) * k;
      pose.gx += (target.gx - pose.gx) * Math.min(1, k * 1.6);
      pose.gy += (target.gy - pose.gy) * Math.min(1, k * 1.6);

      pivot.rotation.set(-pose.pitch, pose.yaw, 0);
      eGaze.set(-pose.gy, pose.gx, 0);
      qGaze.setFromEuler(eGaze);
      for (const eye of eyes) eye.mesh.quaternion.copy(eye.base).multiply(qGaze);

      if (!reduceMotion) {
        uniforms.uTime.value = time / 1000;
        head.position.y = 0.3 + Math.sin(time / 1000) * 0.008;
      }
      renderer.render(scene, camera);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      ro.disconnect();
      io.disconnect();
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerleave", onLeave);
      scene.traverse((obj) => (obj as THREE.Mesh).geometry?.dispose());
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      glyphs.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [trackRef, failed]);

  if (failed) return <Android trackRef={trackRef} className={className} />;

  return (
    <div className={`relative aspect-[100/122] select-none ${className}`} aria-hidden="true">
      <div className="absolute inset-x-[18%] top-[5%] bottom-0 bg-gradient-to-t from-foreground/10 via-foreground/5 to-transparent blur-2xl" />
      <div ref={mountRef} className="relative w-full h-full" />
    </div>
  );
};
