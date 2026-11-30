"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const SHIMMER_COUNT = 28;
const SHIMMER_COLORS = ["#CFA15A", "#F5BA63", "#DFD1B4", "#963452"];

interface ConfettiBurstProps {
  active: boolean;
  origin?: [number, number, number];
}

interface ShimmerSeed {
  vx: number;
  vy: number;
  vz: number;
  spin: number;
  color: string;
}

/**
 * Restrained golden-leaf shimmer burst when the final parcel is unsealed.
 */
export function ConfettiBurst({
  active,
  origin = [-0.55, 1.32, -0.02],
}: ConfettiBurstProps) {
  const groupRef = useRef<THREE.Group>(null);
  const elapsedRef = useRef(0);

  const seeds = useMemo<ShimmerSeed[]>(() => {
    return Array.from({ length: SHIMMER_COUNT }, (_, i) => {
      const a = (i / SHIMMER_COUNT) * Math.PI * 2 + (i % 3) * 0.35;
      const speed = 0.45 + (i % 4) * 0.18;
      return {
        vx: Math.cos(a) * speed,
        vy: 1.15 + (i % 5) * 0.22,
        vz: Math.sin(a) * speed,
        spin: 2.2 + (i % 4) * 1.4,
        color: SHIMMER_COLORS[i % SHIMMER_COLORS.length],
      };
    });
  }, []);

  useEffect(() => {
    if (active) {
      elapsedRef.current = 0;
    }
  }, [active]);

  useFrame((_, delta) => {
    if (!active || !groupRef.current) return;
    elapsedRef.current += delta;
    const t = elapsedRef.current;
    const children = groupRef.current.children;

    for (let i = 0; i < children.length; i++) {
      const mesh = children[i] as THREE.Mesh;
      const s = seeds[i];
      const loopT = t % 4.6;
      mesh.position.set(
        s.vx * loopT,
        s.vy * loopT - 0.5 * 1.65 * loopT * loopT,
        s.vz * loopT,
      );
      mesh.rotation.x = loopT * s.spin;
      mesh.rotation.y = loopT * s.spin * 0.7;
      mesh.visible = mesh.position.y > -0.35;
    }
  });

  if (!active) return null;

  return (
    <group ref={groupRef} position={origin} raycast={() => null}>
      {seeds.map((s, idx) => (
        <mesh key={idx} raycast={() => null}>
          <planeGeometry args={[0.04, 0.024]} />
          <meshBasicMaterial
            color={s.color}
            transparent
            opacity={0.85}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}
