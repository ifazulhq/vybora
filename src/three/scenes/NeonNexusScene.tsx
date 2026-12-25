"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

const VIVID_COLORS = ["#FFD23F", "#00D5FF", "#FF4FC8", "#2CE59B", "#914CFF", "#FF4B5C"] as const;

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

/**
 * Instanced crisp 3D square dot-matrix floor across the entire voxel world
 * (single draw call for 1,444 dots).
 */
function DotMatrixFloor() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const gridSize = 38;
  const count = gridSize * gridSize;

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    let idx = 0;

    for (let x = 0; x < gridSize; x++) {
      for (let z = 0; z < gridSize; z++) {
        const px = (x - gridSize / 2) * 1.45;
        const pz = (z - gridSize / 2) * 1.45 + 6;
        dummy.position.set(px, -0.02, pz);
        dummy.scale.set(0.24, 0.04, 0.24);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx, dummy.matrix);
        idx += 1;
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [count]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial color="#2a293c" />
    </instancedMesh>
  );
}

/**
 * Giant chunky VYBORA 3D voxel portal monument at the world origin.
 * On the Entry screen, colored pixel blocks continuously ripple & shimmer;
 * hovering "Enter" smoothly extrudes the emblem blocks upward into 3D!
 */
function VyboraHeroEmblem({
  isHoveringEnter,
  entered,
}: {
  isHoveringEnter: boolean;
  entered: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const tileRefs = useRef<Array<THREE.Mesh | null>>([]);
  const wallRef = useRef<THREE.Group>(null);

  const emblemBlocks = useMemo<ReadonlyArray<{ x: number; z: number; accent: boolean; idx: number }>>(
    () => [
      // Left stepped arm of V
      { x: -3.2, z: -1.45, accent: true, idx: 0 },
      { x: -2.4, z: -0.65, accent: false, idx: 1 },
      { x: -1.6, z: 0.15, accent: true, idx: 2 },
      { x: -0.8, z: 0.95, accent: true, idx: 3 },
      // Center keystone
      { x: 0.0, z: 1.55, accent: false, idx: 4 },
      // Right stepped arm of V
      { x: 0.8, z: 0.95, accent: false, idx: 5 },
      { x: 1.6, z: 0.15, accent: true, idx: 6 },
      { x: 2.4, z: -0.65, accent: false, idx: 7 },
      { x: 3.2, z: -1.45, accent: true, idx: 8 },
      // Divider bar
      { x: 4.5, z: -0.65, accent: false, idx: 9 },
      { x: 4.5, z: 0.15, accent: true, idx: 10 },
      { x: 4.5, z: 0.95, accent: false, idx: 11 },
      // Secondary glyph bar (stylized "01")
      { x: -4.5, z: -0.65, accent: true, idx: 12 },
      { x: -4.5, z: 0.15, accent: false, idx: 13 },
      { x: -4.5, z: 0.95, accent: true, idx: 14 },
    ],
    []
  );

  const frameColor = useMemo(() => new THREE.Color(), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const targetWallScaleY = isHoveringEnter || entered ? 2.4 : 0.72;

    if (wallRef.current) {
      wallRef.current.scale.y = THREE.MathUtils.lerp(
        wallRef.current.scale.y,
        targetWallScaleY,
        0.08
      );
    }

    // Ripple & shuffle bright voxel accent colors like the reference splash
    emblemBlocks.forEach((b, i) => {
      const mesh = tileRefs.current[i];
      if (!mesh) return;
      const wave = Math.sin(t * 2.2 + i * 0.75);
      const baseH = isHoveringEnter || entered ? 1.85 : 0.68;
      mesh.scale.y = THREE.MathUtils.lerp(
        mesh.scale.y,
        baseH + (b.accent ? Math.max(0, wave) * 0.48 : 0),
        0.09
      );
      mesh.position.y = mesh.scale.y / 2;

      const mat = mesh.material as THREE.MeshStandardMaterial;
      const cycle = Math.floor(t * 0.9 + i * 0.85) % 8;
      if (cycle < VIVID_COLORS.length && (b.accent || cycle === 0)) {
        frameColor.set(VIVID_COLORS[cycle] ?? "#914CFF");
        mat.color.lerp(frameColor, 0.1);
        mat.emissive.lerp(frameColor, 0.08);
        mat.emissiveIntensity = 0.25;
      } else {
        frameColor.set(i === 4 ? "#F5F3FF" : "#444454");
        mat.color.lerp(frameColor, 0.08);
        mat.emissiveIntensity = 0.04;
      }
    });

    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(t * 0.9) * 0.05;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, -2]}>
      {/* Chunky extruded outer frame */}
      <group ref={wallRef} scale={[1, 0.72, 1]}>
        <mesh position={[0, 0.5, -2.65]}>
          <boxGeometry args={[11.4, 1, 0.68]} />
          <meshStandardMaterial color="#484858" roughness={0.6} metalness={0.18} />
        </mesh>
        <mesh position={[0, 0.5, 2.65]}>
          <boxGeometry args={[11.4, 1, 0.68]} />
          <meshStandardMaterial color="#484858" roughness={0.6} metalness={0.18} />
        </mesh>
        <mesh position={[-5.36, 0.5, 0]}>
          <boxGeometry args={[0.68, 1, 4.7]} />
          <meshStandardMaterial color="#484858" roughness={0.6} metalness={0.18} />
        </mesh>
        <mesh position={[5.36, 0.5, 0]}>
          <boxGeometry args={[0.68, 1, 4.7]} />
          <meshStandardMaterial color="#484858" roughness={0.6} metalness={0.18} />
        </mesh>
      </group>

      {/* Living voxel letters / emblem */}
      {emblemBlocks.map((b, i) => (
        <mesh
          key={b.idx}
          ref={(el) => {
            tileRefs.current[i] = el;
          }}
          position={[b.x, 0.34, b.z]}
          scale={[0.76, 0.68, 0.76]}
        >
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial color="#444454" roughness={0.48} metalness={0.22} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Flowing diagonal cyan voxel river with animated shimmering ripples,
 * 2 curved voxel bridges, and swimming pixel ducks!
 */
function AnimatedRiver() {
  const rippleRef = useRef<THREE.InstancedMesh>(null);
  const boat1Ref = useRef<THREE.Group>(null);
  const boat2Ref = useRef<THREE.Group>(null);
  const count = 48;

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const rippleData = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        u: seededRandom(i + 13),
        lane: (seededRandom(i + 29) - 0.5) * 1.4,
        speed: 0.08 + seededRandom(i + 41) * 0.06,
      })),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const mesh = rippleRef.current;
    if (mesh) {
      rippleData.forEach((r, i) => {
        const progress = (r.u + t * r.speed) % 1;
        const x = -18 + progress * 36;
        const z = 5.4 + r.lane;
        dummy.position.set(x, 0.14 + Math.sin(t * 4 + i) * 0.03, z);
        dummy.scale.set(0.55, 0.08, 0.16);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }

    if (boat1Ref.current) {
      const p1 = (t * 0.065) % 1;
      boat1Ref.current.position.set(-16 + p1 * 32, 0.24 + Math.sin(t * 3.5) * 0.04, 5.15);
    }
    if (boat2Ref.current) {
      const p2 = (t * 0.05 + 0.5) % 1;
      boat2Ref.current.position.set(-16 + p2 * 32, 0.24 + Math.cos(t * 3.1) * 0.04, 5.75);
    }
  });

  return (
    <group>
      {/* River channel */}
      <mesh position={[0, 0.05, 5.4]}>
        <boxGeometry args={[38, 0.12, 2.2]} />
        <meshStandardMaterial
          color="#1e90ff"
          emissive="#00D5FF"
          emissiveIntensity={0.42}
          roughness={0.25}
        />
      </mesh>

      {/* Shimmering cyan/white water ripples */}
      <instancedMesh ref={rippleRef} args={[undefined, undefined, count]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#9ef0ff" />
      </instancedMesh>

      {/* Two voxel river ducks / boats */}
      <group ref={boat1Ref}>
        <mesh position={[0, 0.12, 0]}>
          <boxGeometry args={[0.52, 0.22, 0.34]} />
          <meshStandardMaterial color="#F5F3FF" roughness={0.5} />
        </mesh>
        <mesh position={[0.2, 0.28, 0]}>
          <boxGeometry args={[0.22, 0.2, 0.22]} />
          <meshStandardMaterial color="#F5F3FF" roughness={0.5} />
        </mesh>
        <mesh position={[0.35, 0.24, 0]}>
          <boxGeometry args={[0.14, 0.08, 0.14]} />
          <meshStandardMaterial color="#FFD23F" />
        </mesh>
      </group>
      <group ref={boat2Ref}>
        <mesh position={[0, 0.12, 0]}>
          <boxGeometry args={[0.52, 0.22, 0.34]} />
          <meshStandardMaterial color="#F5F3FF" roughness={0.5} />
        </mesh>
        <mesh position={[0.2, 0.28, 0]}>
          <boxGeometry args={[0.22, 0.2, 0.22]} />
          <meshStandardMaterial color="#F5F3FF" roughness={0.5} />
        </mesh>
        <mesh position={[0.35, 0.24, 0]}>
          <boxGeometry args={[0.14, 0.08, 0.14]} />
          <meshStandardMaterial color="#FFD23F" />
        </mesh>
      </group>

      {/* Curved voxel bridges crossing the river */}
      {([-5.5, 6.2] as const).map((bx, i) => (
        <group key={i} position={[bx, 0, 5.4]}>
          <mesh position={[0, 0.32, 0]}>
            <boxGeometry args={[1.9, 0.2, 3.0]} />
            <meshStandardMaterial color="#707082" roughness={0.65} />
          </mesh>
          <mesh position={[-0.85, 0.56, 0]}>
            <boxGeometry args={[0.16, 0.36, 3.0]} />
            <meshStandardMaterial color="#914CFF" roughness={0.5} />
          </mesh>
          <mesh position={[0.85, 0.56, 0]}>
            <boxGeometry args={[0.16, 0.36, 3.0]} />
            <meshStandardMaterial color="#00D5FF" roughness={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Animated octagonal voxel plaza fountain with jumping pixel water droplets!
 */
function AnimatedFountain({ position }: { position: [number, number, number] }) {
  const dropRefs = useRef<Array<THREE.Mesh | null>>([]);
  const drops = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => ({
        angle: (i / 10) * Math.PI * 2,
        phase: i * 0.45,
      })),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    drops.forEach((d, i) => {
      const mesh = dropRefs.current[i];
      if (!mesh) return;
      const p = (t * 1.4 + d.phase) % 1;
      const radius = 0.25 + p * 1.35;
      const height = 1.15 + Math.sin(p * Math.PI) * 1.05;
      mesh.position.set(Math.cos(d.angle) * radius, height, Math.sin(d.angle) * radius);
    });
  });

  return (
    <group position={position}>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[2.2, 2.35, 0.4, 8]} />
        <meshStandardMaterial color="#606072" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.34, 0]}>
        <cylinderGeometry args={[1.88, 1.88, 0.22, 8]} />
        <meshStandardMaterial
          color="#00B8FF"
          emissive="#00D5FF"
          emissiveIntensity={0.48}
          roughness={0.2}
        />
      </mesh>
      <mesh position={[0, 0.85, 0]}>
        <boxGeometry args={[0.72, 0.9, 0.72]} />
        <meshStandardMaterial color="#d9d6ec" roughness={0.45} />
      </mesh>
      <mesh position={[0, 1.32, 0]}>
        <boxGeometry args={[1.15, 0.18, 1.15]} />
        <meshStandardMaterial color="#F5F3FF" roughness={0.4} />
      </mesh>

      {drops.map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            dropRefs.current[i] = el;
          }}
        >
          <boxGeometry args={[0.16, 0.16, 0.16]} />
          <meshBasicMaterial color="#9ef0ff" />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Driving vivid neon-red/purple voxel shuttle bus cruising back & forth!
 */
function DrivingVoxelBus() {
  const busRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const mesh = busRef.current;
    if (!mesh) return;
    const x = Math.sin(t * 0.32) * 11;
    const dir = Math.cos(t * 0.32) >= 0 ? 0 : Math.PI;
    mesh.position.set(x, 0.52, 8.9);
    mesh.rotation.y = dir;
  });

  return (
    <group>
      {/* Track line */}
      <mesh position={[0, 0.03, 8.9]}>
        <boxGeometry args={[28, 0.04, 1.25]} />
        <meshStandardMaterial color="#1f1e2e" roughness={0.85} />
      </mesh>
      <group ref={busRef}>
        <mesh>
          <boxGeometry args={[2.3, 0.92, 1.05]} />
          <meshStandardMaterial color="#ff3b5c" roughness={0.42} />
        </mesh>
        {/* Windows */}
        {([-0.68, -0.15, 0.38] as const).map((wx, i) => (
          <mesh key={i} position={[wx, 0.16, 0.54]}>
            <boxGeometry args={[0.38, 0.34, 0.05]} />
            <meshBasicMaterial color="#00D5FF" />
          </mesh>
        ))}
        {/* Wheels */}
        {([-0.72, 0.72] as const).map((wx, i) => (
          <mesh key={i} position={[wx, -0.44, 0]}>
            <boxGeometry args={[0.34, 0.32, 1.16]} />
            <meshStandardMaterial color="#15151f" />
          </mesh>
        ))}
        {/* Headlights */}
        <mesh position={[1.17, -0.14, 0]}>
          <boxGeometry args={[0.06, 0.2, 0.72]} />
          <meshBasicMaterial color="#FFD23F" />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Multi-car voxel express train gliding smoothly along the outer track!
 */
function AnimatedVoxelTrain() {
  const trainRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (trainRef.current) {
      const p = (t * 0.08) % 1;
      trainRef.current.position.set(-18 + p * 36, 0.44, 14.5);
    }
  });

  return (
    <group>
      <mesh position={[0, 0.04, 14.5]}>
        <boxGeometry args={[38, 0.06, 0.9]} />
        <meshStandardMaterial color="#2b2a3e" />
      </mesh>
      <group ref={trainRef}>
        {[0, -1.65, -3.3, -4.95].map((cx, i) => (
          <group key={i} position={[cx, 0, 0]}>
            <mesh>
              <boxGeometry args={[1.38, 0.72, 0.85]} />
              <meshStandardMaterial
                color={i === 0 ? "#FFD23F" : i === 1 ? "#00D5FF" : i === 2 ? "#914CFF" : "#2CE59B"}
                roughness={0.42}
              />
            </mesh>
            <mesh position={[0, 0.46, 0]}>
              <boxGeometry args={[1.12, 0.2, 0.74]} />
              <meshStandardMaterial color="#F5F3FF" />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

/**
 * Walking voxel explorer character with swinging arms & legs!
 */
function WalkingExplorer({
  baseX,
  baseZ,
  radius,
  speed,
  phase,
  shirtColor,
  hatColor,
}: {
  baseX: number;
  baseZ: number;
  radius: number;
  speed: number;
  phase: number;
  shirtColor: string;
  hatColor: string;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const legLRef = useRef<THREE.Mesh>(null);
  const legRRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const angle = t * speed + phase;
    if (rootRef.current) {
      rootRef.current.position.set(
        baseX + Math.cos(angle) * radius,
        0,
        baseZ + Math.sin(angle) * (radius * 0.55)
      );
      rootRef.current.rotation.y = -angle + Math.PI / 2;
    }
    const swing = Math.sin(t * 7 + phase) * 0.45;
    if (legLRef.current) legLRef.current.rotation.x = swing;
    if (legRRef.current) legRRef.current.rotation.x = -swing;
  });

  return (
    <group ref={rootRef}>
      <mesh ref={legLRef} position={[-0.12, 0.28, 0]}>
        <boxGeometry args={[0.18, 0.48, 0.18]} />
        <meshStandardMaterial color="#2c2c3c" />
      </mesh>
      <mesh ref={legRRef} position={[0.12, 0.28, 0]}>
        <boxGeometry args={[0.18, 0.48, 0.18]} />
        <meshStandardMaterial color="#2c2c3c" />
      </mesh>
      <mesh position={[0, 0.78, 0]}>
        <boxGeometry args={[0.48, 0.54, 0.32]} />
        <meshStandardMaterial color={shirtColor} />
      </mesh>
      <mesh position={[0, 1.24, 0]}>
        <boxGeometry args={[0.4, 0.4, 0.4]} />
        <meshStandardMaterial color="#F5F3FF" />
      </mesh>
      <mesh position={[0, 1.5, 0]}>
        <boxGeometry args={[0.46, 0.16, 0.46]} />
        <meshStandardMaterial color={hatColor} />
      </mesh>
    </group>
  );
}

/**
 * Cruising voxel airship / drone flying in a sweeping loop overhead with voxel clouds!
 */
function CruisingAirshipAndClouds() {
  const shipRef = useRef<THREE.Group>(null);
  const cloudRefs = useRef<Array<THREE.Group | null>>([]);

  const clouds = useMemo(
    () => [
      { x: -10, y: 5.2, z: -4, speed: 0.45 },
      { x: 4, y: 5.9, z: 3, speed: 0.38 },
      { x: 11, y: 4.8, z: 11, speed: 0.5 },
    ],
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (shipRef.current) {
      const a = t * 0.28;
      shipRef.current.position.set(
        Math.cos(a) * 10.5,
        4.6 + Math.sin(t * 2) * 0.28,
        5.5 + Math.sin(a) * 7.5
      );
      shipRef.current.rotation.y = -a + Math.PI;
    }

    clouds.forEach((c, i) => {
      const g = cloudRefs.current[i];
      if (!g) return;
      g.position.x = (((c.x + t * c.speed + 18) % 36) - 18);
      g.position.y = c.y + Math.sin(t * 0.9 + i) * 0.14;
      g.position.z = c.z;
    });
  });

  return (
    <group>
      <group ref={shipRef}>
        <mesh>
          <boxGeometry args={[1.6, 0.52, 0.85]} />
          <meshStandardMaterial color="#d8d6ea" roughness={0.35} />
        </mesh>
        <mesh position={[-0.1, 0, 0]}>
          <boxGeometry args={[0.42, 0.14, 2.4]} />
          <meshStandardMaterial color="#914CFF" />
        </mesh>
        <mesh position={[-0.9, 0.04, 0]}>
          <boxGeometry args={[0.26, 0.26, 0.48]} />
          <meshBasicMaterial color="#00D5FF" />
        </mesh>
      </group>

      {clouds.map((c, i) => (
        <group
          key={i}
          ref={(el) => {
            cloudRefs.current[i] = el;
          }}
          position={[c.x, c.y, c.z]}
        >
          <mesh>
            <boxGeometry args={[2.4, 0.48, 1.3]} />
            <meshStandardMaterial color="#e4e2f2" roughness={0.85} />
          </mesh>
          <mesh position={[-0.3, 0.34, 0]}>
            <boxGeometry args={[1.25, 0.36, 0.95]} />
            <meshStandardMaterial color="#F5F3FF" roughness={0.85} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Broadcast tower with pulsing neon soundwave rings (Voice & Share zone).
 */
function AnimatedBroadcastTower({ position }: { position: [number, number, number] }) {
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    [ring1Ref.current, ring2Ref.current].forEach((ring, i) => {
      if (!ring) return;
      const p = (t * 0.7 + i * 0.5) % 1;
      const s = 0.6 + p * 2.2;
      ring.scale.set(s, s, 1);
      const mat = ring.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - p) * 0.75;
    });
  });

  return (
    <group position={position}>
      <mesh position={[0, 1.8, 0]}>
        <boxGeometry args={[0.52, 3.6, 0.52]} />
        <meshStandardMaterial color="#3c3c4f" roughness={0.5} />
      </mesh>
      <mesh position={[0, 3.8, 0]}>
        <boxGeometry args={[0.5, 0.5, 0.5]} />
        <meshStandardMaterial color="#2CE59B" emissive="#2CE59B" emissiveIntensity={1} />
      </mesh>
      <mesh ref={ring1Ref} position={[0, 3.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.45, 0.58, 4]} />
        <meshBasicMaterial color="#00D5FF" transparent opacity={0.6} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={ring2Ref} position={[0, 3.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.45, 0.58, 4]} />
        <meshBasicMaterial color="#2CE59B" transparent opacity={0.6} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/**
 * Architectural voxel keeps, community houses, swaying trees, and pixel flowers.
 */
function WorldArchitecture() {
  const treeRefs = useRef<Array<THREE.Group | null>>([]);
  const treeCoords = useMemo<ReadonlyArray<[number, number]>>(
    () => [
      [-10.2, 1.2],
      [-8.5, 11.4],
      [-2.2, 11.8],
      [10.2, 1.4],
      [11.6, 11.2],
      [1.2, 17.8],
      [-11.4, 16.5],
      [9.5, 17.4],
    ],
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    treeRefs.current.forEach((g, i) => {
      if (!g) return;
      g.rotation.z = Math.sin(t * 1.4 + i) * 0.05;
    });
  });

  return (
    <group>
      {/* Golden-cyan voxel keep (left-mid, Watch zone) */}
      <group position={[-8.8, 0, 2.2]}>
        <mesh position={[0, 0.9, 0]}>
          <boxGeometry args={[3.1, 1.8, 3.1]} />
          <meshStandardMaterial color="#FFD23F" roughness={0.52} />
        </mesh>
        <mesh position={[0, 2.1, 0]}>
          <boxGeometry args={[1.65, 0.9, 1.65]} />
          <meshStandardMaterial color="#ff3b5c" roughness={0.48} />
        </mesh>
        <mesh position={[0, 2.85, 0]}>
          <boxGeometry args={[0.85, 0.65, 0.85]} />
          <meshStandardMaterial color="#2CE59B" emissive="#2CE59B" emissiveIntensity={0.4} />
        </mesh>
      </group>

      {/* Purple voxel cinema pavilion (right-mid) */}
      <group position={[9.2, 0, 11.2]}>
        <mesh position={[0, 1.0, 0]}>
          <boxGeometry args={[3.4, 2.0, 2.4]} />
          <meshStandardMaterial color="#2c2648" roughness={0.55} />
        </mesh>
        <mesh position={[0, 1.0, 1.22]}>
          <boxGeometry args={[2.6, 1.3, 0.08]} />
          <meshBasicMaterial color="#914CFF" />
        </mesh>
        <mesh position={[0, 2.2, 0]}>
          <boxGeometry args={[3.6, 0.35, 2.6]} />
          <meshStandardMaterial color="#00D5FF" roughness={0.4} />
        </mesh>
      </group>

      {/* Community voxel houses */}
      {(
        [
          { x: -6.8, z: 12.2, roof: "#FF4FC8" },
          { x: -3.9, z: 12.5, roof: "#914CFF" },
          { x: 3.4, z: 11.8, roof: "#FFD23F" },
        ] as const
      ).map((h, i) => (
        <group key={i} position={[h.x, 0, h.z]}>
          <mesh position={[0, 0.65, 0]}>
            <boxGeometry args={[1.65, 1.3, 1.65]} />
            <meshStandardMaterial color="#dad8ec" roughness={0.6} />
          </mesh>
          <mesh position={[0, 1.62, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[1.42, 0.9, 4]} />
            <meshStandardMaterial color={h.roof} roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.52, 0.84]}>
            <boxGeometry args={[0.38, 0.38, 0.06]} />
            <meshBasicMaterial color="#00D5FF" />
          </mesh>
        </group>
      ))}

      {/* Swaying voxel trees */}
      {treeCoords.map(([x, z], i) => (
        <group
          key={i}
          ref={(el) => {
            treeRefs.current[i] = el;
          }}
          position={[x, 0, z]}
        >
          <mesh position={[0, 0.42, 0]}>
            <boxGeometry args={[0.32, 0.84, 0.32]} />
            <meshStandardMaterial color="#59413b" />
          </mesh>
          <mesh position={[0, 1.18, 0]}>
            <boxGeometry args={[0.98, 0.98, 0.98]} />
            <meshStandardMaterial color={i % 2 === 0 ? "#2CE59B" : "#1eb377"} roughness={0.72} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * 42 floating vivid pixel cubes gently rising & rotating across the whole world.
 */
function FloatingPixelCubes() {
  const groupRef = useRef<THREE.Group>(null);
  const cubes = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        x: (seededRandom(i + 7) - 0.5) * 32,
        y: 0.7 + seededRandom(i + 23) * 4.5,
        z: -4 + seededRandom(i + 37) * 26,
        size: 0.24 + seededRandom(i + 53) * 0.24,
        speed: 0.5 + seededRandom(i + 67) * 0.7,
        phase: seededRandom(i + 89) * Math.PI * 2,
        color: VIVID_COLORS[i % VIVID_COLORS.length] ?? "#00D5FF",
      })),
    []
  );

  useFrame(({ clock }) => {
    const g = groupRef.current;
    if (!g) return;
    const t = clock.getElapsedTime();
    g.children.forEach((child, i) => {
      const c = cubes[i];
      if (!c) return;
      child.position.y = c.y + Math.sin(t * c.speed + c.phase) * 0.32;
      child.rotation.y = t * 0.48 + c.phase;
      child.rotation.x = t * 0.22 + c.phase;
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
            emissiveIntensity={0.34}
            roughness={0.35}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Choreographed camera:
 * - On Entry screen (`!entered`): overhead framing of the giant 3D VYBORA emblem
 * - On clicking Enter: dramatic swoop dive into the living isometric diorama
 * - On scrolling inside main content: glides seamlessly across all 5 world zones
 * - Toggling View: smoothly lerps between Isometric 3D and Flat Overhead!
 */
function ChoreographedCamera({
  entered,
  isHoveringEnter,
  viewMode,
}: {
  entered: boolean;
  isHoveringEnter: boolean;
  viewMode: "isometric" | "flat";
}) {
  const posTarget = useRef(new THREE.Vector3(0, 14.5, 1.2));
  const lookTarget = useRef(new THREE.Vector3(0, 0, -2));

  useFrame(({ camera, pointer }) => {
    if (!entered) {
      // Entry splash camera — swoops slightly closer/tilted when hovering "Enter →"
      if (isHoveringEnter) {
        posTarget.current.set(pointer.x * 1.4, 11.4, 3.8);
      } else {
        posTarget.current.set(pointer.x * 0.9, 14.8, 0.3);
      }
      lookTarget.current.set(0, 0.2, -2);
    } else {
      const maxScroll = Math.max(
        1,
        typeof document !== "undefined"
          ? document.documentElement.scrollHeight - window.innerHeight
          : 2400
      );
      const scroll =
        typeof window !== "undefined"
          ? Math.min(1, Math.max(0, window.scrollY / maxScroll))
          : 0;

      // Travel diagonally across the living voxel world as the user scrolls
      const zoneZ = 1.5 + scroll * 14.5;
      const zoneX = Math.sin(scroll * Math.PI * 1.5) * 3.8;

      if (viewMode === "flat") {
        posTarget.current.set(zoneX + pointer.x * 1.1, 21.0, zoneZ + 0.8);
        lookTarget.current.set(zoneX, 0, zoneZ);
      } else {
        posTarget.current.set(
          zoneX + 10.5 + pointer.x * 1.6,
          10.2 + pointer.y * 0.8,
          zoneZ + 10.8
        );
        lookTarget.current.set(zoneX, 0.4, zoneZ);
      }
    }

    camera.position.lerp(posTarget.current, entered ? 0.048 : 0.065);
    camera.lookAt(lookTarget.current);
  });

  return null;
}

interface NeonNexusSceneProps {
  entered: boolean;
  isHoveringEnter: boolean;
  viewMode: "isometric" | "flat";
  onContextLost: () => void;
}

export default function NeonNexusScene({
  entered,
  isHoveringEnter,
  viewMode,
  onContextLost,
}: NeonNexusSceneProps) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 14.8, 0.3], fov: 40, near: 0.1, far: 110 }}
      gl={{
        antialias: true,
        powerPreference: "high-performance",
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
      <fog attach="fog" args={["#050508", 22, 56]} />

      {/* Crisp bright 3-tone matte-voxel lighting */}
      <ambientLight intensity={0.92} color="#f5f3ff" />
      <directionalLight position={[14, 24, 16]} intensity={1.7} color="#ffffff" />
      <pointLight position={[-10, 9, 4]} intensity={28} color="#914CFF" distance={34} />
      <pointLight position={[10, 8, 8]} intensity={26} color="#00D5FF" distance={34} />
      <pointLight position={[0, 7, 16]} intensity={22} color="#FF4FC8" distance={32} />

      <DotMatrixFloor />
      <VyboraHeroEmblem isHoveringEnter={isHoveringEnter} entered={entered} />
      <AnimatedRiver />
      <AnimatedFountain position={[6.8, 0, 1.8]} />
      <DrivingVoxelBus />
      <AnimatedVoxelTrain />
      <WorldArchitecture />
      <AnimatedBroadcastTower position={[-1.5, 0, 16.5]} />
      <WalkingExplorer
        baseX={2.5}
        baseZ={2.2}
        radius={2.2}
        speed={0.55}
        phase={0}
        shirtColor="#00D5FF"
        hatColor="#FFD23F"
      />
      <WalkingExplorer
        baseX={-2.5}
        baseZ={11.2}
        radius={2.6}
        speed={0.48}
        phase={2.1}
        shirtColor="#FF4FC8"
        hatColor="#2CE59B"
      />
      <WalkingExplorer
        baseX={6.0}
        baseZ={12.0}
        radius={2.0}
        speed={0.62}
        phase={4.2}
        shirtColor="#914CFF"
        hatColor="#FFD23F"
      />
      <CruisingAirshipAndClouds />
      <FloatingPixelCubes />

      <ChoreographedCamera
        entered={entered}
        isHoveringEnter={isHoveringEnter}
        viewMode={viewMode}
      />
    </Canvas>
  );
}
