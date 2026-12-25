"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import type * as THREE from "three";

const VOXEL_PALETTE = [
  "#914CFF",
  "#00D5FF",
  "#FF4FC8",
  "#FFD23F",
  "#2CE59B",
] as const;

function seeded(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

/**
 * Lightweight 3D floating voxel blocks rising continuously inside the sidebar portal depth.
 */
function RisingSidebarVoxels() {
  const groupRef = useRef<THREE.Group>(null);

  const blocks = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        x: (seeded(i + 3) - 0.5) * 4.4,
        startY: seeded(i + 17) * 14 - 7,
        z: -1 - seeded(i + 31) * 4.5,
        size: 0.28 + seeded(i + 47) * 0.34,
        speed: 0.42 + seeded(i + 61) * 0.55,
        rotSpeed: 0.45 + seeded(i + 73) * 0.65,
        phase: seeded(i + 89) * Math.PI * 2,
        color: VOXEL_PALETTE[i % VOXEL_PALETTE.length] ?? "#914CFF",
      })),
    []
  );

  useFrame(({ clock }) => {
    const g = groupRef.current;
    if (!g) return;
    const t = clock.getElapsedTime();

    g.children.forEach((child, i) => {
      const b = blocks[i];
      if (!b) return;
      const y = ((b.startY + t * b.speed + 7) % 14) - 7;
      child.position.y = y;
      child.position.x = b.x + Math.sin(t * 0.55 + b.phase) * 0.18;
      child.rotation.x = t * b.rotSpeed + b.phase;
      child.rotation.y = t * b.rotSpeed * 0.8 + b.phase;
    });
  });

  return (
    <group ref={groupRef}>
      {blocks.map((b, i) => (
        <mesh key={i} position={[b.x, b.startY, b.z]}>
          <boxGeometry args={[b.size, b.size, b.size]} />
          <meshStandardMaterial
            color={b.color}
            emissive={b.color}
            emissiveIntensity={0.42}
            roughness={0.38}
            metalness={0.22}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Tilted slowly scrolling 3D voxel perspective wire-grid in the sidebar depth.
 */
function SidebarDepthGrid() {
  const gridRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (gridRef.current) {
      gridRef.current.rotation.z = Math.sin(clock.getElapsedTime() * 0.2) * 0.08;
    }
  });

  return (
    <mesh ref={gridRef} position={[0, -2.5, -5.2]} rotation={[0.45, 0, 0]}>
      <planeGeometry args={[12, 20, 8, 12]} />
      <meshBasicMaterial color="#914CFF" wireframe transparent opacity={0.14} />
    </mesh>
  );
}

export default function SidebarVoxelScene({
  onContextLost,
}: {
  onContextLost: () => void;
}) {
  return (
    <Canvas
      dpr={[1, 1.25]}
      camera={{ position: [0, 0, 5.2], fov: 50, near: 0.1, far: 30 }}
      gl={{ alpha: true, antialias: false, powerPreference: "low-power" }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener(
          "webglcontextlost",
          (e) => {
            e.preventDefault();
            onContextLost();
          },
          false
        );
      }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.7} color="#e6e0ff" />
      <directionalLight position={[4, 6, 4]} intensity={1.3} color="#ffffff" />
      <pointLight position={[-2, 3, 2]} intensity={14} color="#00D5FF" />
      <pointLight position={[2, -3, 2]} intensity={14} color="#FF4FC8" />

      <SidebarDepthGrid />
      <RisingSidebarVoxels />
    </Canvas>
  );
}
