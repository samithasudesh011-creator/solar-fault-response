"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Sky } from "@react-three/drei";
import { BufferAttribute, BufferGeometry, Color, Group, MeshBasicMaterial, CanvasTexture, SRGBColorSpace, Vector3 } from "three";
import { PLYLoader } from "three/examples/jsm/loaders/PLYLoader.js";
import PanelDrawer from "@/components/PanelDrawer";
import type { Panel } from "@/lib/mock";
import type { Mode } from "@/lib/simulator";

const TILT = 0.45;
const spot = (p: Panel): [number, number, number] => [(p.col_no - 2.5) * 1.5, 0, (p.row_no - 1.5) * 2.1];

function canvasTexture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const el = document.createElement("canvas");
  el.width = w;
  el.height = h;
  draw(el.getContext("2d")!);
  const t = new CanvasTexture(el);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// monocrystalline cells සහ busbar lines
const cells = () =>
  canvasTexture(600, 440, (c) => {
    c.fillStyle = "#c9d1da";
    c.fillRect(0, 0, 600, 440);
    for (let x = 0; x < 10; x++)
      for (let y = 0; y < 6; y++) {
        const g = c.createLinearGradient(x * 60, y * 73, x * 60 + 60, y * 73 + 73);
        g.addColorStop(0, "#1b2f57");
        g.addColorStop(1, "#0c1833");
        c.fillStyle = g;
        c.fillRect(x * 60 + 2, y * 73 + 2, 56, 70);
        c.fillStyle = "rgba(200,210,225,0.35)";
        for (const b of [15, 30, 45]) c.fillRect(x * 60 + b, y * 73 + 2, 1, 70);
      }
  });

const speckle = () =>
  canvasTexture(512, 376, (c) => {
    c.fillStyle = "rgba(176,142,96,0.55)";
    c.fillRect(0, 0, 512, 376);
    for (let i = 0; i < 5000; i++) {
      c.fillStyle = `rgba(${150 + Math.random() * 60},${120 + Math.random() * 50},80,${Math.random()})`;
      c.beginPath();
      c.arc(Math.random() * 512, Math.random() * 376, Math.random() * 3, 0, 7);
      c.fill();
    }
  });

const puff = () =>
  canvasTexture(256, 256, (c) => {
    const g = c.createRadialGradient(128, 128, 10, 128, 128, 128);
    g.addColorStop(0, "rgba(235,238,242,0.95)");
    g.addColorStop(1, "rgba(235,238,242,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });

const rnd = (i: number) => Math.abs(Math.sin(i * 91.7) * 4375.5) % 1;

function Clouds({ count, dark }: { count: number; dark: boolean }) {
  const map = useMemo(() => puff(), []);
  const ring = useRef<Group>(null);
  useFrame((_, dt) => ring.current?.rotateY(dt * 0.015));
  return (
    <group ref={ring}>
      {Array.from({ length: count }, (_, i) => {
        const a = rnd(i) * Math.PI * 2;
        const r = 10 + rnd(i + 1) * 24;
        return (
          <sprite key={i} position={[Math.cos(a) * r, 7 + rnd(i + 2) * 7, Math.sin(a) * r]} scale={[7 + rnd(i + 3) * 7, 2.5 + rnd(i + 4) * 2, 1]} raycast={() => null}>
            <spriteMaterial map={map} color={dark && i % 2 ? "#8f99a8" : "#ffffff"} opacity={0.85} depthWrite={false} fog={false} />
          </sprite>
        );
      })}
    </group>
  );
}

function Tree({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.8, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.18, 1.6, 10]} />
        <meshStandardMaterial color="#5f452d" roughness={1} />
      </mesh>
      {Array.from({ length: 90 }, (_, i) => {
        const a = rnd(i) * Math.PI * 2;
        const h = rnd(i + 7) * 2 - 1;
        const r = Math.sqrt(1 - h * h) * (0.4 + rnd(i + 3) * 0.6);
        return (
          <mesh key={i} position={[Math.cos(a) * r, 2.1 + h * 0.8, Math.sin(a) * r]} castShadow>
            <icosahedronGeometry args={[0.2 + rnd(i + 5) * 0.14, 1]} />
            <meshStandardMaterial color={["#3f6b2f", "#537f38", "#6b9444"][i % 3]} roughness={0.9} />
          </mesh>
        );
      })}
    </group>
  );
}

// ඔයාගේ PC එකේ .las (uncompressed) හෝ .ply file එකක් කියවනවා
async function readScan(file: File): Promise<BufferGeometry> {
  const buf = await file.arrayBuffer();
  let g: BufferGeometry;
  if (/\.ply$/i.test(file.name)) {
    g = new PLYLoader().parse(buf);
    g.rotateX(-Math.PI / 2);
  } else {
    const v = new DataView(buf);
    if (!/\.las$/i.test(file.name) || v.getUint32(0, true) !== 0x4653414c || v.getUint8(104) & 128) throw new Error("Use an uncompressed .las or .ply file");
    const start = v.getUint32(96, true);
    const len = v.getUint16(105, true);
    const total = v.getUint32(107, true) || Number(v.getBigUint64(247, true));
    const step = Math.max(1, Math.ceil(total / 500000));
    const scale = [0, 1, 2].map((i) => v.getFloat64(131 + i * 8, true));
    const pos = new Float32Array(Math.ceil(total / step) * 3);
    for (let n = 0, j = 0; n < total; n += step, j += 3) {
      const o = start + n * len;
      pos[j] = v.getInt32(o, true) * scale[0];
      pos[j + 2] = -v.getInt32(o + 4, true) * scale[1];
      pos[j + 1] = v.getInt32(o + 8, true) * scale[2];
    }
    g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(pos, 3));
  }
  g.center();
  g.computeBoundingBox();
  const box = g.boundingBox!;
  const k = 14 / Math.max(box.max.x - box.min.x, box.max.z - box.min.z);
  g.scale(k, k, k);
  g.translate(0, -box.min.y * k, 0);
  const p = g.getAttribute("position");
  const col = new Float32Array(p.count * 3);
  const c = new Color();
  for (let i = 0; i < p.count; i++) {
    c.setHSL(0.6 - 0.55 * Math.min(1, p.getY(i) / ((box.max.y - box.min.y) * k || 1)), 0.7, 0.6);
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new BufferAttribute(col, 3));
  return g;
}

function Label({ text, fault }: { text: string; fault: boolean }) {
  const texture = useMemo(
    () =>
      canvasTexture(256, 80, (c) => {
        c.fillStyle = fault ? "#b42318" : "rgba(255,255,255,0.92)";
        c.beginPath();
        c.roundRect(fault ? 20 : 78, 8, fault ? 216 : 100, 64, 18);
        c.fill();
        c.fillStyle = fault ? "#ffffff" : "#1f1e1b";
        c.font = "600 40px sans-serif";
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText(text, 128, 42);
      }),
    [text, fault],
  );
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <sprite position={[0, 1.15, 0]} scale={[0.075, 0.023, 1]} raycast={() => null}>
      <spriteMaterial map={texture} depthTest={false} toneMapped={false} sizeAttenuation={false} />
    </sprite>
  );
}

function Rim() {
  const m = useRef<MeshBasicMaterial>(null);
  useFrame(({ clock }) => {
    if (m.current) m.current.opacity = 0.65 + 0.35 * Math.sin(clock.elapsedTime * 4);
  });
  return (
    <mesh raycast={() => null}>
      <boxGeometry args={[1.44, 0.04, 1.1]} />
      <meshBasicMaterial ref={m} color="#ef4444" transparent toneMapped={false} />
    </mesh>
  );
}

function SolarPanel({ panel, map, dirt, shaded, onSelect }: { panel: Panel; map: CanvasTexture; dirt: CanvasTexture | null; shaded: boolean; onSelect: (id: number) => void }) {
  const [hover, setHover] = useState(false);
  const fault = panel.status === "fault";
  return (
    <group position={spot(panel)}>
      {[-0.45, 0.45].flatMap((x) =>
        [[-0.25, 0.8], [0.25, 0.4]].map(([z, h]) => (
          <mesh key={`${x}${z}`} position={[x, h / 2, z]} castShadow>
            <boxGeometry args={[0.05, h, 0.05]} />
            <meshStandardMaterial color="#8b9096" metalness={0.8} roughness={0.4} />
          </mesh>
        )),
      )}
      <group
        position={[0, 0.62, 0]}
        rotation={[TILT, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta < 5) onSelect(panel.id);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHover(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHover(false);
          document.body.style.cursor = "auto";
        }}
      >
        {fault && <Rim />}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.34, 0.06, 1]} />
          <meshStandardMaterial color="#d5d8dc" metalness={0.9} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.032, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.28, 0.94]} />
          <meshPhysicalMaterial
            map={map}
            clearcoat={1}
            clearcoatRoughness={0.08}
            roughness={0.35}
            metalness={0.2}
            emissive="#38bdf8"
            emissiveIntensity={hover ? 0.25 : 0}
          />
        </mesh>
        {(dirt || shaded) && (
          <mesh position={[0, 0.036, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={() => null}>
            <planeGeometry args={[1.28, 0.94]} />
            {dirt ? (
              <meshStandardMaterial map={dirt} transparent roughness={1} />
            ) : (
              <meshBasicMaterial color="#000000" transparent opacity={0.3} />
            )}
          </mesh>
        )}
      </group>
      {(fault || hover) && <Label text={fault ? `${panel.id} Fault` : String(panel.id)} fault={fault} />}
    </group>
  );
}

// simulated point scan: ඇත්ත LiDAR data නෙවෙයි
function Scan({ panels }: { panels: Panel[] }) {
  const ref = useRef<BufferGeometry>(null);
  const layout = panels.map((p) => `${p.id}:${p.status}`).join();
  const data = useMemo(() => {
    const pos: number[] = [];
    const col: number[] = [];
    const c = new Color();
    const add = (x: number, y: number, z: number, h: number, s: number, l: number) => {
      pos.push(x + (Math.random() - 0.5) * 0.012, y + (Math.random() - 0.5) * 0.012, z + (Math.random() - 0.5) * 0.012);
      c.setHSL(h, s, l * (0.8 + Math.random() * 0.4));
      col.push(c.r, c.g, c.b);
    };
    const line = (a: number[], b: number[], n: number, h: number, s: number, l: number) => {
      for (let i = 0; i <= n; i++) add(a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n, a[2] + ((b[2] - a[2]) * i) / n, h, s, l);
    };
    const box = (cx: number, cz: number, w: number, hh: number, d: number, n: number) => {
      for (let i = 0; i < n; i++) {
        const u = Math.random() - 0.5;
        const v = Math.random();
        const face = i % 3;
        if (face === 0) add(cx + u * w, hh, cz + (v - 0.5) * d, 0.58, 0.2, 0.75);
        else if (face === 1) add(cx + u * w, v * hh, cz + d / 2, 0.58, 0.2, 0.55);
        else add(cx + w / 2, v * hh, cz + u * d, 0.58, 0.2, 0.45);
      }
    };
    // ground සහ gravel road
    for (let i = 0; i < 120000; i++) {
      const x = (Math.random() - 0.5) * 24;
      const z = (Math.random() - 0.5) * 20;
      const road = Math.abs(z - 5.6) < 0.6 || Math.abs(x - 6) < 0.45;
      add(x, Math.sin(x * 0.7) * Math.cos(z * 0.6) * 0.04, z, road ? 0.1 : 0.27, road ? 0.15 : 0.35, road ? 0.6 : 0.24);
    }
    // panels: cell grid, frame, legs, cables
    for (const p of panels) {
      const [px, , pz] = spot(p);
      const bad = p.status === "fault";
      const at = (u: number, v: number) => [px + u, 0.65 - v * Math.sin(TILT), pz + v * Math.cos(TILT)];
      for (let i = 0; i < 3500; i++) {
        const q = at((Math.random() - 0.5) * 1.3, Math.random() - 0.5);
        add(q[0], q[1], q[2], bad ? 0.01 : 0.6, 0.8, bad ? 0.55 : 0.38);
      }
      for (let i = 0; i <= 10; i++) line(at(-0.65 + i * 0.13, -0.48), at(-0.65 + i * 0.13, 0.48), 70, bad ? 0.04 : 0.54, 0.6, 0.75);
      for (let i = 0; i <= 6; i++) line(at(-0.65, -0.48 + i * 0.16), at(0.65, -0.48 + i * 0.16), 90, bad ? 0.04 : 0.54, 0.6, 0.75);
      for (const x of [-0.45, 0.45]) {
        line([px + x, 0, pz - 0.25], [px + x, 0.76, pz - 0.25], 90, 0.6, 0.1, 0.6);
        line([px + x, 0, pz + 0.25], [px + x, 0.5, pz + 0.25], 60, 0.6, 0.1, 0.6);
      }
      line([px - 0.75, 0.05, pz - 0.3], [px + 0.75, 0.05, pz - 0.3], 120, 0.12, 0.8, 0.5);
    }
    // inverter station සහ fence
    box(-6.4, -3.4, 1.4, 1.1, 0.9, 9000);
    box(-6.4, -1.8, 0.7, 0.7, 0.6, 3500);
    const fx = 8.2;
    const fz = 6.8;
    const corners = [[-fx, -fz], [fx, -fz], [fx, fz], [-fx, fz], [-fx, -fz]];
    for (let k = 0; k < 4; k++) {
      const [x1, z1] = corners[k];
      const [x2, z2] = corners[k + 1];
      for (const y of [0.25, 0.55, 0.85]) line([x1, y, z1], [x2, y, z2], 900, 0.6, 0.05, 0.65);
      for (let i = 0; i < 16; i++) {
        const x = x1 + ((x2 - x1) * i) / 16;
        const z = z1 + ((z2 - z1) * i) / 16;
        line([x, 0, z], [x, 0.95, z], 60, 0.6, 0.05, 0.7);
      }
    }
    // fence එකෙන් පිට ගස්
    for (let t = 0; t < 34; t++) {
      const x = -11 + rnd(t) * 22;
      const z = t % 2 ? -7.6 - rnd(t + 9) * 2 : 7.8 + rnd(t + 9) * 1.6;
      const r = 0.35 + rnd(t + 4) * 0.45;
      line([x, 0, z], [x, r * 2, z], 120, 0.08, 0.4, 0.3);
      for (let i = 0; i < 1800; i++) {
        const th = Math.random() * Math.PI * 2;
        const h = Math.random() * 2 - 1;
        const q = Math.sqrt(1 - h * h) * r * (0.7 + Math.random() * 0.3);
        add(x + Math.cos(th) * q, r * 2 + h * r, z + Math.sin(th) * q, 0.3, 0.5, 0.22 + (h + 1) * 0.14);
      }
    }
    return { pos: new Float32Array(pos), col: new Float32Array(col) };
  }, [layout]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const g = ref.current!;
    g.setAttribute("position", new BufferAttribute(data.pos, 3));
    g.setAttribute("color", new BufferAttribute(data.col, 3));
    g.computeBoundingSphere();
  }, [data]);

  const sweep = useRef(0);
  useFrame((_, dt) => {
    sweep.current = Math.min(1, sweep.current + dt / 2.5);
    ref.current?.setDrawRange(0, Math.floor((data.pos.length / 3) * sweep.current));
  });

  return (
    <points>
      <bufferGeometry ref={ref} />
      <pointsMaterial size={0.028} vertexColors />
    </points>
  );
}

// camera එක target එකට හිමින් පියාසර කරනවා; user drag කළොත් නවතිනවා
function Rig({ focus, sky, spin }: { focus: Panel | undefined; sky: boolean; spin: boolean }) {
  const { camera, size } = useThree();
  const controls = useRef<React.ComponentRef<typeof OrbitControls>>(null);
  const flying = useRef(true);
  const k = Math.max(1, 1.7 / (size.width / size.height));
  const key = `${focus?.id ?? 0}-${k}-${sky}`;
  const goal = useMemo(() => {
    const t = focus ? new Vector3(...spot(focus)).setY(0.6) : new Vector3(0, 0, 0);
    const offset = focus ? new Vector3(1.2, 1.8, 2.8) : new Vector3(0, 6.4 * k, 7.2 * k);
    return sky ? { t: new Vector3(0, 4.5, 0), p: new Vector3(0, 0.9, 13 * k) } : { t, p: t.clone().add(offset) };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    flying.current = true;
  }, [goal]);

  useFrame((_, dt) => {
    camera.position.y = Math.max(0.35, camera.position.y); // බිම යටට යන්න දෙන්නෙ නෑ
    const c = controls.current;
    if (!c || !flying.current) return;
    const a = 1 - Math.exp(-3 * dt);
    camera.position.lerp(goal.p, a);
    c.target.lerp(goal.t, a);
    c.update();
    if (camera.position.distanceTo(goal.p) < 0.02) flying.current = false;
  });

  return (
    <OrbitControls ref={controls} enablePan={false} minDistance={2.5} maxDistance={30} maxPolarAngle={sky ? 2.2 : 1.15} autoRotate={spin} autoRotateSpeed={1.2}
      onStart={() => (flying.current = false)} />
  );
}

export default function Panel3D({ panels, mode }: { panels: Panel[]; mode: Mode | null }) {
  const [dark, setDark] = useState(true);
  useEffect(() => {
    const root = document.documentElement;
    const sync = () => setDark(root.classList.contains("dark"));
    sync();
    const watch = new MutationObserver(sync);
    watch.observe(root, { attributeFilter: ["class"] });
    return () => watch.disconnect();
  }, []);
  const haze = mode === "cloud" ? (dark ? "#343b49" : "#8d97a3") : mode === "dust" ? (dark ? "#4a3d2c" : "#d8c6a4") : dark ? "#1c2741" : "#dfe9f2";
  const cloudy = mode === "cloud";
  const dusty = mode === "dust";
  const dirt = useMemo(() => speckle(), []);
  const [view, setView] = useState(0);
  const [sky, setSky] = useState(false);
  const [spin, setSpin] = useState(false);
  const [file, setFile] = useState<BufferGeometry | null>(null);
  const [fileError, setFileError] = useState("");
  const load = async (f?: File) => {
    if (!f) return;
    try {
      setFile(await readScan(f));
      setScan(true);
      setFileError("");
    } catch (e) {
      setFileError(e instanceof Error ? e.message : "Could not read the file");
    }
  };
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [scan, setScan] = useState(false);
  const [focus, setFocus] = useState(false);
  const selected = panels.find((p) => p.id === selectedId);
  const fault = panels.find((p) => p.status === "fault");
  const map = useMemo(() => cells(), []);
  const button = "cursor-pointer cursor-pointer rounded-xl px-3 py-1.5 text-xs font-medium text-white hover:bg-white/15 disabled:opacity-40";

  return (
    <>
      <div className="relative h-[70vh] min-h-96 overflow-hidden rounded-lg border border-slate-800" style={{ background: scan ? "#07111a" : haze }}>
        <Canvas shadows camera={{ fov: 42, position: [0, 14, 20] }} dpr={[1, 2]}>
          <Rig key={view} focus={focus ? fault : undefined} sky={sky} spin={spin} />
          {scan ? (
            file ? (
              <points geometry={file}>
                <pointsMaterial size={0.03} vertexColors />
              </points>
            ) : (
              <Scan panels={panels} />
            )
          ) : (
            <>
              {!cloudy && !dark && <Sky sunPosition={mode === "shade" ? [-9, 6, 4] : [6, 4, 5]} turbidity={dusty ? 18 : 4} />}
              <Clouds count={cloudy ? 90 : dark ? 0 : 14} dark={cloudy} />
              {!cloudy && !dark && (
                <mesh position={mode === "shade" ? [-27, 18, 12] : [21, 14, 17]}>
                  <sphereGeometry args={[1.3, 24, 24]} />
                  <meshBasicMaterial color="#fff3c4" toneMapped={false} fog={false} />
                </mesh>
              )}
              <color attach="background" args={[haze]} />
              <fog attach="fog" args={[haze, 20, 60]} />
              {mode === "shade" && [[-5.6, 2.2], [-5.9, 0.6], [-4.4, 3.3]].map(([x, z]) => <Tree key={x} x={x} z={z} />)}
              <hemisphereLight args={[cloudy ? "#aeb7c2" : "#dbeafe", "#8a7f6a", cloudy ? 1.4 : dark ? 0.6 : 0.9]} />
              <directionalLight position={mode === "shade" ? [-9, 6, 4] : [6, 9, 5]} intensity={cloudy ? 0.5 : dusty ? 1.3 : dark ? 1.4 : 2} color={dusty ? "#ffd9a0" : dark ? "#ffc08a" : "#ffffff"} castShadow shadow-mapSize={[2048, 2048]}
                shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9} shadow-camera-bottom={-9} />
              {panels.map((p) => (
                <SolarPanel key={p.id} panel={p} map={map} dirt={dusty && p.id === 20 ? dirt : null} shaded={mode === "shade" && [13, 14, 15].includes(p.id)} onSelect={setSelectedId} />
              ))}
              <gridHelper args={[60, 60, dark ? "#4b5568" : "#6b7280", dark ? "#384052" : "#8a909a"]} position={[0, 0.006, 0]} />
              <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <circleGeometry args={[40, 64]} />
                <meshStandardMaterial color={dark ? (dusty ? "#4d4231" : "#2b3140") : cloudy ? "#94968c" : dusty ? "#b89c72" : "#9a9da1"} roughness={1} />
              </mesh>
            </>
          )}
        </Canvas>
        <div className="toolbar absolute bottom-3 left-1/2 flex w-max max-w-[calc(100%-1.5rem)] -translate-x-1/2 flex-wrap justify-center gap-1 rounded-2xl p-1.5">
          <button type="button" className={button} onClick={() => setScan(!scan)}>
            {scan ? "Real view" : file ? "Scan view (your file)" : "Scan view (simulated)"}
          </button>
          <button type="button" className={button} disabled={!fault} onClick={() => setFocus(!focus)}>
            {focus && fault ? "Show all panels" : "Go to fault"}
          </button>
          <button type="button" className={button} onClick={() => { setFocus(false); setView(view + 1); }}>
            Reset view
          </button>
          <button type="button" className={button} aria-pressed={sky} onClick={() => { setFocus(false); setSky(!sky); setView(view + 1); }}>
            {sky ? "Ground view" : "Sky view"}
          </button>
          <button type="button" className={button} aria-pressed={spin} onClick={() => setSpin(!spin)}>
            {spin ? "Stop rotating" : "Rotate 360°"}
          </button>
          <label className={button}>
            Load scan file
            <input type="file" accept=".las,.ply" className="sr-only" onChange={(e) => load(e.target.files?.[0])} />
          </label>
          {fileError && <span role="alert" className={button}>{fileError}</span>}
        </div>
      </div>
      {selected && <PanelDrawer panel={selected} onClose={() => setSelectedId(null)} />}
    </>
  );
}
