"use client";

import { useEffect, useMemo, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { CanvasTexture } from "three";
import PanelDrawer from "@/components/PanelDrawer";
import type { Panel } from "@/lib/mock";

// පටු screen එකකදී array එක සම්පූර්ණයෙන් පේන්න camera එක පස්සට
function FitCamera() {
  const { camera, size } = useThree();
  useEffect(() => {
    const k = Math.max(1, 1.7 / (size.width / size.height));
    camera.position.set(0, 7 * k, 7.5 * k);
    camera.lookAt(0, 0, 0);
  }, [camera, size.width, size.height]);
  return null;
}

// DOM elements නැතුව canvas texture එකකින් label එක අඳිනවා
function Label({ text, fault }: { text: string; fault: boolean }) {
  const texture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 80;
    const ctx = canvas.getContext("2d")!;
    ctx.font = "bold 44px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 8;
    ctx.strokeStyle = "#020617";
    ctx.strokeText(text, 128, 40);
    ctx.fillStyle = fault ? "#fecdd3" : "#e2e8f0";
    ctx.fillText(text, 128, 40);
    return new CanvasTexture(canvas);
  }, [text, fault]);

  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <sprite position={[0, 0.9, 0]} scale={[1.28, 0.4, 1]} raycast={() => null}>
      <spriteMaterial map={texture} depthTest={false} toneMapped={false} />
    </sprite>
  );
}

function SolarPanel({ panel, onSelect }: { panel: Panel; onSelect: (id: number) => void }) {
  const [hover, setHover] = useState(false);
  const fault = panel.status === "fault";

  return (
    <group position={[(panel.col_no - 2.5) * 1.5, 0, (panel.row_no - 1.5) * 1.5]}>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.4]} />
        <meshStandardMaterial color="#475569" />
      </mesh>
      <mesh
        position={[0, 0.45, 0]}
        rotation={[0.35, 0, 0]}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta < 5) onSelect(panel.id); // drag කරද්දී click වෙන්න එපා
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
        <boxGeometry args={[1.25, 0.08, 0.95]} />
        <meshStandardMaterial
          color={fault ? "#e11d48" : "#1e3a5f"}
          emissive={fault ? "#f43f5e" : hover ? "#fbbf24" : "#10b981"}
          emissiveIntensity={fault ? 0.35 : hover ? 0.4 : 0.12}
          metalness={0.3}
          roughness={0.4}
        />
      </mesh>
      {fault && <pointLight position={[0, 1, 0]} color="#f43f5e" intensity={0.6} distance={1.5} />}
      <Label text={fault ? `${panel.id} Fault` : String(panel.id)} fault={fault} />
    </group>
  );
}

export default function Panel3D({ panels }: { panels: Panel[] }) {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const selected = panels.find((p) => p.id === selectedId);

  return (
    <>
      <div className="h-80 overflow-hidden rounded-lg border border-slate-800 bg-slate-950 md:h-[28rem]">
        <Canvas camera={{ fov: 45 }} dpr={[1, 1.5]}>
          <FitCamera />
          <ambientLight intensity={0.8} />
          <directionalLight position={[5, 8, 4]} intensity={1.5} />
          {panels.map((p) => (
            <SolarPanel key={p.id} panel={p} onSelect={setSelectedId} />
          ))}
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[11, 8]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <OrbitControls enablePan={false} minDistance={6} maxDistance={30} maxPolarAngle={1.4} />
        </Canvas>
      </div>
      {selected && <PanelDrawer panel={selected} onClose={() => setSelectedId(null)} />}
    </>
  );
}
