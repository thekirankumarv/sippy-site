import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";

const HEIGHT = 2.25;
const CYAN = new THREE.Color("#36d1ff");
const SWAP = 0.55;
/** Box the camera keeps fully in view: platform base to above the head. */
const FRAME = { w: 4.3, h: 3.7, y: 0.85 };

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const cache = new Map<string, Promise<GLTF>>();
export const preload = (url: string) => {
  if (!cache.has(url)) {
    const p = loader.loadAsync(url);
    p.catch(() => cache.delete(url));
    cache.set(url, p);
  }
  return cache.get(url)!;
};

/** Two sines at unrelated speeds, so the idle never pauses everywhere at once. */
const sway = (t: number, a: number, fa: number, b: number, fb: number, phase: number) =>
  a * Math.sin(t * fa + phase) + b * Math.sin(t * fb + phase * 2.3);

const LAYERS: { bone: string; motion: (t: number) => [number, number, number] }[] = [
  { bone: "chest", motion: (t) => [sway(t, 0.012, 1.05, 0.004, 2.3, 0), 0, sway(t, 0.014, 0.47, 0.005, 1.31, 1)] },
  { bone: "head", motion: (t) => [sway(t, 0.03, 0.83, 0.012, 1.71, 0), sway(t, 0.022, 0.61, 0.008, 1.37, 1.3), sway(t, 0.035, 0.73, 0.012, 1.93, 2.1)] },
];

const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);

function texture(size: number, paint: (g: CanvasRenderingContext2D, s: number) => void) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  paint(c.getContext("2d")!, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const additive = (map: THREE.Texture, opacity = 1) =>
  new THREE.MeshBasicMaterial({ map, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });

function buildStage() {
  const stage = new THREE.Group();
  const metal = (color: string, roughness = 0.38) => new THREE.MeshStandardMaterial({ color, metalness: 0.85, roughness });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.78, 1.98, 0.42, 128), metal("#1b2a3c"));
  base.position.y = -0.25;
  const lip = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.56, 0.08, 128), metal("#26384e", 0.3));
  lip.position.y = -0.04;
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.08, 0.02, 128), metal("#0c1726", 0.18));
  pad.position.y = 0.005;
  stage.add(base, lip, pad);

  const vents = new THREE.MeshBasicMaterial({ color: CYAN, toneMapped: false });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.31;
    const v = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.035, 0.02), vents);
    v.position.set(Math.sin(a) * 1.885, -0.25, Math.cos(a) * 1.885);
    v.rotation.y = a;
    stage.add(v);
  }

  const ringMat = new THREE.MeshBasicMaterial({ color: CYAN.clone(), toneMapped: false });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.26, 0.022, 16, 200), ringMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.015;
  const inner = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.008, 8, 160), new THREE.MeshBasicMaterial({ color: "#7fe3ff", transparent: true, opacity: 0.55, toneMapped: false }));
  inner.rotation.x = Math.PI / 2;
  inner.position.y = 0.02;
  stage.add(ring, inner);

  const halo = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 4.4),
    additive(
      texture(512, (g, s) => {
        const r = g.createRadialGradient(s / 2, s / 2, s * 0.18, s / 2, s / 2, s / 2);
        r.addColorStop(0, "rgba(54,209,255,0.0)");
        r.addColorStop(0.42, "rgba(54,209,255,0.18)");
        r.addColorStop(0.56, "rgba(120,230,255,0.75)");
        r.addColorStop(0.64, "rgba(54,209,255,0.22)");
        r.addColorStop(1, "rgba(54,209,255,0)");
        g.fillStyle = r;
        g.fillRect(0, 0, s, s);
      }),
    ),
  );
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.025;

  const beamMat = additive(
    texture(256, (g, s) => {
      const r = g.createLinearGradient(0, 0, 0, s);
      r.addColorStop(0, "rgba(54,209,255,0)");
      r.addColorStop(0.55, "rgba(54,209,255,0.05)");
      r.addColorStop(1, "rgba(90,220,255,0.42)");
      g.fillStyle = r;
      g.fillRect(0, 0, s, s);
    }),
    0.7,
  );
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.26, 1.26, 2.8, 128, 1, true), beamMat);
  beam.position.y = 1.4;
  stage.add(halo, beam);

  const count = 90;
  const pos = new Float32Array(count * 3);
  const speed = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 0.35 + Math.random() * 0.9;
    pos.set([Math.sin(a) * r, Math.random() * 2.6, Math.cos(a) * r], i * 3);
    speed[i] = 0.12 + Math.random() * 0.3;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const dot = texture(64, (g, s) => {
    const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    r.addColorStop(0, "rgba(220,248,255,1)");
    r.addColorStop(0.35, "rgba(90,220,255,0.6)");
    r.addColorStop(1, "rgba(54,209,255,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, s, s);
  });
  const motes = new THREE.Points(geo, new THREE.PointsMaterial({ map: dot, size: 0.06, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: CYAN, toneMapped: false }));
  stage.add(motes);

  const tick = (dt: number, glow: number) => {
    for (let i = 0; i < count; i++) {
      const y = pos[i * 3 + 1] + speed[i] * dt;
      pos[i * 3 + 1] = y > 2.6 ? 0 : y;
    }
    geo.attributes.position.needsUpdate = true;
    ringMat.color.copy(CYAN).multiplyScalar(1 + glow * 2.5);
    beamMat.opacity = 0.7 + glow * 0.8;
  };
  return { stage, tick };
}

type Slot = { root: THREE.Group; layers: { node: THREE.Object3D; motion: (t: number) => [number, number, number]; rest: THREE.Quaternion }[] };

function mount(gltf: GLTF): Slot {
  const model = clone(gltf.scene);
  model.traverse((o) => (o.frustumCulled = false));
  const box = new THREE.Box3().setFromObject(model);
  const s = HEIGHT / (box.max.y - box.min.y);
  const c = box.getCenter(new THREE.Vector3());
  model.position.set(-c.x * s, -box.min.y * s, -c.z * s);
  model.scale.setScalar(s);
  const root = new THREE.Group();
  root.add(model);
  const layers = LAYERS.flatMap(({ bone, motion }) => {
    const node = model.getObjectByName(bone);
    return node ? [{ node, motion, rest: node.quaternion.clone() }] : [];
  });
  return { root, layers };
}

export function createStage(host: HTMLElement, onReady: () => void) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const canvas = renderer.domElement;
  canvas.style.cssText = "width:100%;height:100%;display:block;touch-action:pan-y";
  host.appendChild(canvas);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.55;
  scene.add(new THREE.HemisphereLight(0xcfe4ff, 0x0a1420, 0.7));
  const key = new THREE.DirectionalLight(0xffffff, 1.7);
  key.position.set(2, 4, 5);
  const rim = new THREE.DirectionalLight(0x6fdcff, 2.6);
  rim.position.set(-3, 3, -4);
  const up = new THREE.PointLight(CYAN, 9, 4.5, 1.6);
  up.position.set(0, 0.12, 1.1);
  scene.add(key, rim, up);

  const { stage, tick } = buildStage();
  scene.add(stage);
  const holder = new THREE.Group();
  scene.add(holder);

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  const resize = () => {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const d = Math.max(FRAME.h / 2 / half, FRAME.w / 2 / (half * camera.aspect)) * 1.06;
    const spare = Math.max(0, d * half - (FRAME.h / 2) * 1.06);
    const aim = FRAME.y + spare * 0.5;
    camera.position.set(0, aim + d * 0.13, d);
    camera.lookAt(0, aim, 0);
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);
  resize();

  let current: Slot | null = null;
  let incoming: Slot | null = null;
  let phase: "idle" | "out" | "in" = "idle";
  let p = 0;
  let want = "";
  let glow = 0;
  let yaw = 0;
  let drag = 0;
  let dragging = false;
  let lastX = 0;

  const setScale = (slot: Slot, k: number) => {
    const e = ease(k);
    slot.root.scale.set(Math.max(e, 0.001), 1 + (1 - e) * 0.6, Math.max(e, 0.001));
  };

  const show = (url: string) => {
    want = url;
    incoming = null;
    if (current) {
      if (phase === "in") p = 1 - p;
      else if (phase === "idle") p = 0;
      phase = "out";
    }
    preload(url).then((gltf) => {
      if (want !== url) return;
      incoming = mount(gltf);
      if (!current) {
        onReady();
        phase = "in";
        p = 0;
      }
    }, () => {});
  };

  const down = (e: PointerEvent) => {
    dragging = true;
    lastX = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (!dragging) return;
    drag += (e.clientX - lastX) * 0.012;
    lastX = e.clientX;
  };
  const up_ = () => (dragging = false);
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up_);
  canvas.addEventListener("pointercancel", up_);

  const timer = new THREE.Timer();
  const offset = new THREE.Quaternion();
  const world = new THREE.Quaternion();
  const inverse = new THREE.Quaternion();
  const euler = new THREE.Euler();
  let t = 0;

  renderer.setAnimationLoop(() => {
    timer.update();
    const dt = Math.min(timer.getDelta(), 0.1);
    t += dt;

    if (phase === "out" && current) {
      p = Math.min(p + dt / SWAP, 1);
      setScale(current, 1 - p);
      if (p === 1 && incoming) {
        holder.remove(current.root);
        current = null;
        phase = "in";
        p = 0;
      }
    }
    if (phase === "in" && incoming) {
      if (p === 0) {
        current = incoming;
        incoming = null;
        holder.add(current.root);
      }
    }
    if (phase === "in" && current) {
      p = Math.min(p + dt / SWAP, 1);
      setScale(current, p);
      if (p === 1) phase = "idle";
    }
    const target = phase === "idle" ? 0 : 1;
    glow += (target - glow) * Math.min(dt * 6, 1);

    if (!dragging) drag *= Math.exp(-dt * 1.4);
    yaw = drag + Math.sin(t * 0.27) * 0.16;
    holder.rotation.y = yaw;

    if (current) {
      for (const l of current.layers) l.node.quaternion.copy(l.rest);
      for (const l of current.layers) {
        l.node.getWorldQuaternion(world);
        offset.setFromEuler(euler.set(...l.motion(t)));
        l.node.quaternion.multiply(inverse.copy(world).invert().multiply(offset).multiply(world));
      }
    }
    up.intensity = 9 + Math.sin(t * 1.3) * 1.2 + glow * 14;
    tick(dt, glow);
    renderer.render(scene, camera);
  });

  return {
    show,
    dispose() {
      renderer.setAnimationLoop(null);
      ro.disconnect();
      pmrem.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
