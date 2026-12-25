"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

type VoxelCube = {
  pos: [number, number, number];
  scale: [number, number, number];
  color: string;
  emissive?: string;
  emissiveIntensity?: number;
};

function seededRandom(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

/**
 * Framed VYBORA voxel monument — inspired by crisp architectural voxel splash frames,
 * built completely from original geometry.
 */
function VyboraVoxelFrame() {
  const blocks = useMemo<VoxelCube[]>(() => {
    const slate = "#43434f";
    const dark = "#252432";
    const list: VoxelCube[] = [];

    // Outer frame rails (top, bottom, left, right)
    list.push({ pos: [0, 0.35, -2.65], scale: [9.2, 0.7, 0.65], color: slate });
    list.push({ pos: [0, 0.35, 2.65], scale: [9.2, 0.7, 0.65], color: slate });
    list.push({ pos: [-4.25, 0.35, 0], scale: [0.7, 0.7, 4.7], color: slate });
    list.push({ pos: [4.25, 0.35, 0], scale: [0.7, 0.7, 4.7], color: slate });

    // Original stepped V-portal inside the frame
    const leftArm: Array<[number, number, string]> = [
      [-2.4, -1.35, "#FFD23F"],
      [-1.8, -0.65, slate],
      [-1.2, 0.05, "#00D5FF"],
      [-0.6, 0.75, "#914CFF"],
    ];
    const rightArm: Array<[number, number, string]> = [
      [2.4, -1.35, "#FF4FC8"],
      [1.8, -0.65, slate],
      [1.2, 0.05, "#2CE59B"],
      [0.6, 0.75, slate],
    ];

    [...leftArm, ...rightArm].forEach(([x, z, accent]) => {
      list.push({ pos: [x, 0.45, z], scale: [0.78, 0.9, 0.78], color: dark });
      list.push({
        pos: [x, 0.98, z],
        scale: [0.64, 0.18, 0.64],
        color: accent,
        emissive: accent,
        emissiveIntensity: accent === slate ? 0 : 0.32,
      });
    });

    // Center keystone block
    list.push({
      pos: [0, 0.62, 1.4],
      scale: [0.85, 1.24, 0.85],
      color: "#F5F3FF",
      emissive: "#914CFF",
      emissiveIntensity: 0.25,
    });

    return list;
  }, []);

  return (
    <group position={[0, 0, 0]}>
      {blocks.map((b, i) => (
        <mesh key={i} position={b.pos} scale={b.scale} castShadow receiveShadow>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial
            color={b.color}
            emissive={b.emissive ?? "#000000"}
            emissiveIntensity={b.emissiveIntensity ?? 0}
            roughness={0.58}
            metalness={0.18}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Surrounding original Neon Nexus voxel dioramas: plaza fountain, voxel houses,
 * broadcast tower, and cinema monolith.
 */
function VoxelDioramas() {
  return (
    <group>
      {/* Plaza fountain (right-back) */}
      <group position={[7.4, 0, -2.5]}>
        <mesh position={[0, 0.15, 0]}>
          <cylinderGeometry args={[1.65, 1.75, 0.3, 8]} />
          <meshStandardMaterial color="#3b3b49" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.24, 0]}>
          <cylinderGeometry args={[1.38, 1.38, 0.18, 8]} />
          <meshStandardMaterial
            color="#00D5FF"
            emissive="#00D5FF"
            emissiveIntensity={0.45}
            roughness={0.25}
          />
        </mesh>
        <mesh position={[0, 0.72, 0]}>
          <boxGeometry args={[0.55, 0.9, 0.55]} />
          <meshStandardMaterial color="#F5F3FF" roughness={0.4} />
        </mesh>
      </group>

      {/* Community voxel houses (left-front) */}
      {[
        { x: -7.2, z: 2.2, roof: "#914CFF" },
        { x: -5.4, z: 4.1, roof: "#FF4FC8" },
      ].map((h, i) => (
        <group key={i} position={[h.x, 0, h.z]}>
          <mesh position={[0, 0.55, 0]}>
            <boxGeometry args={[1.25, 1.1, 1.25]} />
            <meshStandardMaterial color="#2a293b" roughness={0.7} />
          </mesh>
          <mesh position={[0, 1.35, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[1.1, 0.75, 4]} />
            <meshStandardMaterial color={h.roof} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.45, 0.64]}>
            <boxGeometry args={[0.28, 0.28, 0.06]} />
            <meshBasicMaterial color="#FFD23F" />
          </mesh>
        </group>
      ))}

      {/* Broadcast tower (right-front) */}
      <group position={[6.8, 0, 3.8]}>
        <mesh position={[0, 1.4, 0]}>
          <boxGeometry args={[0.42, 2.8, 0.42]} />
          <meshStandardMaterial color="#3b3b49" roughness={0.55} />
        </mesh>
        <mesh position={[0, 2.95, 0]}>
          <boxGeometry args={[0.34, 0.34, 0.34]} />
          <meshStandardMaterial
            color="#2CE59B"
            emissive="#2CE59B"
            emissiveIntensity={0.85}
          />
        </mesh>
      </group>

      {/* Voxel trees */}
      {(
        [
          [-8.4, -2.1],
          [-6.6, -3.5],
          [4.8, -5.2],
          [8.6, 0.8],
        ] as const
      ).map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.32, 0]}>
            <boxGeometry args={[0.24, 0.64, 0.24]} />
            <meshStandardMaterial color="#4b3a3a" />
          </mesh>
          <mesh position={[0, 0.92, 0]}>
            <boxGeometry args={[0.76, 0.76, 0.76]} />
            <meshStandardMaterial color="#2CE59B" roughness={0.75} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Floating vivid accent pixel cubes — gentle sinusoidal drift.
 */
function FloatingAccentCubes() {
  const groupRef = useRef<THREE.Group>(null);
  const cubes = useMemo(() => {
    const palette = ["#FFD23F", "#00D5FF", "#FF4FC8", "#914CFF", "#2CE59B"];
    return Array.from({ length: 28 }, (_, i) => ({
      x: (seededRandom(i + 5) - 0.5) * 20,
      y: 0.9 + seededRandom(i + 19) * 3.8,
      z: (seededRandom(i + 31) - 0.5) * 14,
      size: 0.22 + seededRandom(i + 47) * 0.22,
      speed: 0.45 + seededRandom(i + 71) * 0.55,
      phase: seededRandom(i + 83) * Math.PI * 2,
      color: palette[i % palette.length] ?? "#00D5FF",
    }));
  }, []);

  useFrame(({ clock }) => {
    const g = groupRef.current;
    if (!g) return;
    const t = clock.getElapsedTime();
    g.children.forEach((child, i) => {
      const spec = cubes[i];
      if (!spec) return;
      child.position.y = spec.y + Math.sin(t * spec.speed + spec.phase) * 0.22;
      child.rotation.y = t * 0.35 + spec.phase;
    });
  });

  return (
    <group ref={groupRef}>
      {cubes.map((c, i) => (
        <mesh key={i} position={[c.x, c.y, c.z]}>
          <boxGeometry args={[c.size, c.size, c.size]} />
          <meshStandardMaterial
            color={c.color}
            emissive={c.color}
            emissiveIntensity={0.28}
            roughness={0.4}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Smooth camera controller:
 * - lerps between Isometric diorama angle and Flat overhead view
 * - responds gently to page scroll & pointer parallax
 */
function DioramaCameraRig({ viewMode }: { viewMode: "isometric" | "flat" }) {
  const posTarget = useRef(new THREE.Vector3(9.5, 10.2, 11.2));
  const lookTarget = useRef(new THREE.Vector3(0, 0.2, 0));

  useFrame(({ camera, pointer }) => {
    const scrollProgress =
      typeof window !== "undefined" ? Math.min(window.scrollY / 2400, 1) : 0;

    if (viewMode === "flat") {
      posTarget.current.set(pointer.x * 0.9, 17.5, 0.6 + scrollProgress * 2.2);
      lookTarget.current.set(0, 0, scrollProgress * 1.4);
    } else {
      posTarget.current.set(
        8.6 + pointer.x * 1.4 - scrollProgress * 3.8,
        9.4 + pointer.y * 0.6,
        10.8 - scrollProgress * 1.6
      );
      lookTarget.current.set(0, 0.2, scrollProgress * 0.9 - 0.3);
    }

    camera.position.lerp(posTarget.current, 0.055);
    camera.lookAt(lookTarget.current);
  });

  return null;
}

interface NeonNexusSceneProps {
  viewMode?: "isometric" | "flat";
  onContextLost: () => void;
}

export default function NeonNexusScene({
  viewMode = "isometric",
  onContextLost,
}: NeonNexusSceneProps) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [9.5, 10.2, 11.2], fov: 38, near: 0.1, far: 90 }}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
        alpha: true,
      }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener(
          "webglcontextlost",
          (event) => {
            event.preventDefault();
            onContextLost();
          },
          false
        );
      }}
      aria-hidden="true"
    >
      <color attach="background" args={["#050508"]} />
      <fog attach="fog" args={["#050508", 16, 42]} />

      <ambientLight intensity={0.78} color="#f5f3ff" />
      <directionalLight position={[10, 18, 12]} intensity={1.45} color="#ffffff" />
      <pointLight position={[-8, 7, 5]} intensity={32} color="#914CFF" distance={26} />
      <pointLight position={[8, 6, -4]} intensity={28} color="#00D5FF" distance={24} />

      <gridHelper args={[48, 48, "#222133", "#151420"]} position={[0, -0.02, 0]} />

      <VyboraVoxelFrame />
      <VoxelDioramas />
      <FloatingAccentCubes />

      <DioramaCameraRig viewMode={viewMode} />
    </Canvas>
  );
}
