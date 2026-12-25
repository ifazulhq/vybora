"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";

interface TowerSpec {
  x: number;
  z: number;
  width: number;
  height: number;
  depth: number;
  stripColor: string;
}

const VOXEL_PORTAL_BLOCKS: ReadonlyArray<{
  pos: [number, number, number];
  scale: [number, number, number];
  color: string;
  emissive: string;
}> = [
  // Left arm of original V-shaped voxel portal
  { pos: [-2.15, 2.05, 0], scale: [0.85, 0.85, 0.72], color: "#914CFF", emissive: "#6d28d9" },
  { pos: [-1.45, 1.15, 0], scale: [0.85, 0.85, 0.72], color: "#7f3bf2", emissive: "#5b21b6" },
  { pos: [-0.8, 0.25, 0], scale: [0.82, 0.82, 0.72], color: "#6d28d9", emissive: "#4c1d95" },
  // Right arm
  { pos: [2.15, 2.05, 0], scale: [0.85, 0.85, 0.72], color: "#00D5FF", emissive: "#0284c7" },
  { pos: [1.45, 1.15, 0], scale: [0.85, 0.85, 0.72], color: "#2cc6f8", emissive: "#0ea5e9" },
  { pos: [0.8, 0.25, 0], scale: [0.82, 0.82, 0.72], color: "#914CFF", emissive: "#6d28d9" },
  // Keystone
  { pos: [0, -0.58, 0], scale: [0.96, 0.72, 0.82], color: "#F5F3FF", emissive: "#914CFF" },
];

function seededRandom(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

function generateCityTowers(): TowerSpec[] {
  const towers: TowerSpec[] = [];
  const accentPalette = ["#914CFF", "#00D5FF", "#FF4FC8"];

  for (let i = 0; i < 42; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const band = Math.floor(i / 2);
    const x = side * (4.2 + seededRandom(i + 11) * 14.5);
    const z = -2.5 - (band / 21) * 22 - seededRandom(i + 37) * 3;
    const width = 1.0 + seededRandom(i + 53) * 1.9;
    const depth = 1.0 + seededRandom(i + 71) * 1.8;
    const height = 2.4 + seededRandom(i + 97) * 9.5;
    const stripColor = accentPalette[i % accentPalette.length] ?? "#914CFF";
    towers.push({ x, z, width, height, depth, stripColor });
  }

  return towers;
}

function InstancedVoxelCity() {
  const towers = useMemo(() => generateCityTowers(), []);
  const bodyRef = useRef<THREE.InstancedMesh>(null);
  const stripRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const body = bodyRef.current;
    const strip = stripRef.current;
    if (!body || !strip) return;

    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    towers.forEach((tower, i) => {
      // Matte obsidian monolith body
      dummy.position.set(tower.x, tower.height / 2 - 4.2, tower.z);
      dummy.scale.set(tower.width, tower.height, tower.depth);
      dummy.updateMatrix();
      body.setMatrixAt(i, dummy.matrix);

      // Subtle vertical emissive beacon strip on front face
      dummy.position.set(
        tower.x + (i % 2 === 0 ? 0.22 : -0.22) * tower.width,
        tower.height * 0.56 - 4.2,
        tower.z + tower.depth / 2 + 0.04
      );
      dummy.scale.set(0.11, tower.height * 0.45, 0.06);
      dummy.updateMatrix();
      strip.setMatrixAt(i, dummy.matrix);

      color.set(tower.stripColor);
      strip.setColorAt(i, color);
    });

    body.instanceMatrix.needsUpdate = true;
    strip.instanceMatrix.needsUpdate = true;
    if (strip.instanceColor) {
      strip.instanceColor.needsUpdate = true;
    }
  }, [towers]);

  return (
    <group>
      <instancedMesh ref={bodyRef} args={[undefined, undefined, towers.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#141322" roughness={0.72} metalness={0.28} />
      </instancedMesh>
      <instancedMesh ref={stripRef} args={[undefined, undefined, towers.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

function PortalSculpture() {
  const coreRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (coreRef.current) {
      coreRef.current.rotation.y = t * 0.65;
      coreRef.current.rotation.x = Math.sin(t * 0.45) * 0.25;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = -t * 0.22;
    }
  });

  return (
    <Float speed={1.6} rotationIntensity={0.08} floatIntensity={0.35}>
      <group position={[0, 1.35, -2.5]}>
        {VOXEL_PORTAL_BLOCKS.map((block, index) => (
          <mesh key={index} position={block.pos} scale={block.scale}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial
              color={block.color}
              emissive={block.emissive}
              emissiveIntensity={0.65}
              roughness={0.28}
              metalness={0.45}
            />
          </mesh>
        ))}

        {/* Floating inner diamond voxel */}
        <mesh ref={coreRef} position={[0, 1.65, 0.05]}>
          <octahedronGeometry args={[0.48, 0]} />
          <meshStandardMaterial
            color="#FF4FC8"
            emissive="#FF4FC8"
            emissiveIntensity={1.15}
            roughness={0.18}
            metalness={0.6}
          />
        </mesh>

        {/* Subtle geometric halo */}
        <mesh ref={ringRef} position={[0, 0.9, -0.35]}>
          <torusGeometry args={[2.85, 0.035, 8, 4]} />
          <meshBasicMaterial color="#00D5FF" transparent opacity={0.42} />
        </mesh>
      </group>
    </Float>
  );
}

function SubtleCameraRig() {
  const targetRef = useRef({ x: 0, y: 1.2 });

  useFrame(({ camera, pointer }) => {
    const scrollFactor =
      typeof window !== "undefined" ? Math.min(window.scrollY / 900, 1) : 0;

    targetRef.current.x = THREE.MathUtils.lerp(
      targetRef.current.x,
      pointer.x * 1.1,
      0.04
    );
    targetRef.current.y = THREE.MathUtils.lerp(
      targetRef.current.y,
      1.35 + pointer.y * 0.45 - scrollFactor * 0.7,
      0.04
    );

    camera.position.x = targetRef.current.x;
    camera.position.y = targetRef.current.y;
    camera.position.z = 9.2 - scrollFactor * 1.8;
    camera.lookAt(0, 1.15, -3.5);
  });

  return null;
}

interface NeonNexusSceneProps {
  onContextLost: () => void;
}

export default function NeonNexusScene({ onContextLost }: NeonNexusSceneProps) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 1.35, 9.2], fov: 44, near: 0.1, far: 80 }}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
        alpha: true,
      }}
      onCreated={({ gl }) => {
        const canvas = gl.domElement;
        const handleLost = (event: Event) => {
          event.preventDefault();
          onContextLost();
        };
        canvas.addEventListener("webglcontextlost", handleLost, false);
      }}
      aria-hidden="true"
    >
      <color attach="background" args={["#080810"]} />
      <fog attach="fog" args={["#080810", 10, 34]} />

      <ambientLight intensity={0.45} color="#b7a8ff" />
      <pointLight position={[-6, 6, 4]} intensity={42} color="#914CFF" distance={26} />
      <pointLight position={[6, 5, 3]} intensity={36} color="#00D5FF" distance={24} />
      <pointLight position={[0, 2.5, 1.5]} intensity={14} color="#FF4FC8" distance={14} />

      <InstancedVoxelCity />
      <PortalSculpture />

      {/* Ground grid plane */}
      <gridHelper args={[64, 36, "#914CFF", "#1f1b38"]} position={[0, -4.18, -8]} />

      <SubtleCameraRig />
    </Canvas>
  );
}
