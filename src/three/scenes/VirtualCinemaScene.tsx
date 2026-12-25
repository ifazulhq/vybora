"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import type * as THREE from "three";

interface CinemaSeatingProps {
  participantCount: number;
}

function CinemaSeating({ participantCount }: CinemaSeatingProps) {
  const occupiedCount = Math.min(participantCount, 18);

  const seats = useMemo(() => {
    const list: Array<{ pos: [number, number, number]; occupied: boolean }> = [];
    let index = 0;
    for (let row = 0; row < 2; row++) {
      const cols = row === 0 ? 8 : 10;
      const z = 1.8 + row * 1.45;
      const y = -0.65 + row * 0.42;
      for (let col = 0; col < cols; col++) {
        const x = (col - (cols - 1) / 2) * 1.05;
        list.push({
          pos: [x, y, z],
          occupied: index < occupiedCount,
        });
        index += 1;
      }
    }
    return list;
  }, [occupiedCount]);

  return (
    <group>
      {/* Stepped obsidian floor tiers */}
      <mesh position={[0, -1.15, 1.8]}>
        <boxGeometry args={[12, 0.3, 1.5]} />
        <meshStandardMaterial color="#11111D" roughness={0.85} metalness={0.18} />
      </mesh>
      <mesh position={[0, -0.75, 3.25]}>
        <boxGeometry args={[14, 0.45, 1.6]} />
        <meshStandardMaterial color="#151424" roughness={0.85} metalness={0.2} />
      </mesh>

      {/* Voxel seats with subtle neon beacons for active participants */}
      {seats.map((seat, i) => (
        <group key={i} position={seat.pos}>
          <mesh>
            <boxGeometry args={[0.62, 0.56, 0.48]} />
            <meshStandardMaterial
              color={seat.occupied ? "#221a40" : "#1A1929"}
              emissive={seat.occupied ? "#914CFF" : "#000000"}
              emissiveIntensity={seat.occupied ? 0.38 : 0}
              roughness={0.6}
              metalness={0.3}
            />
          </mesh>
          {seat.occupied ? (
            <mesh position={[0, 0.42, 0]}>
              <boxGeometry args={[0.26, 0.12, 0.26]} />
              <meshBasicMaterial color="#00D5FF" />
            </mesh>
          ) : null}
        </group>
      ))}
    </group>
  );
}

function AmbientLightRig() {
  const lightRef = useRef<THREE.PointLight>(null);

  useFrame(({ clock }) => {
    if (lightRef.current) {
      lightRef.current.intensity = 22 + Math.sin(clock.getElapsedTime() * 0.8) * 3;
    }
  });

  return (
    <>
      <ambientLight intensity={0.4} color="#a79dff" />
      <pointLight
        ref={lightRef}
        position={[0, 2.2, -1]}
        intensity={22}
        color="#914CFF"
        distance={18}
      />
      <pointLight position={[-5, 1.4, 2]} intensity={12} color="#00D5FF" distance={14} />
      <pointLight position={[5, 1.4, 2]} intensity={10} color="#FF4FC8" distance={14} />
    </>
  );
}

export default function VirtualCinemaScene({
  participantCount,
  onContextLost,
}: {
  participantCount: number;
  onContextLost: () => void;
}) {
  return (
    <div className="h-32 w-full overflow-hidden rounded-b-2xl border-t border-purple/30 bg-void">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 1.5, 6.2], fov: 36, near: 0.1, far: 40 }}
        gl={{ antialias: true, powerPreference: "low-power" }}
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
        <color attach="background" args={["#080810"]} />
        <fog attach="fog" args={["#080810", 5, 16]} />
        <AmbientLightRig />
        <CinemaSeating participantCount={participantCount} />
      </Canvas>
    </div>
  );
}
