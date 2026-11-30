"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const CONFETTI_COUNT = 54;
const CONFETTI_COLORS = ["#A34063", "#F5C978", "#A9CDBA", "#FFF8F1", "#E7A948"];

interface ConfettiBurstProps {
  active: boolean;
  origin?: [number, number, number];
}

interface ChipSeed {
  vx: number;
  vy: number;
  vz: number;
  spinX: number;
  spinZ: number;
  color: string;
}

/**
 * Lightweight 3D confetti burst celebrating case completion.
 */
export function ConfettiBurst({
  active,
  origin = [-0.55, 1.38, -0.02],
}: ConfettiBurstProps) {
  const groupRef = useRef<THREE.Group>(null);
  const elapsedRef = useRef(0);

  const seeds = useMemo<ChipSeed[]>(() => {
    return Array.from({ length: CONFETTI_COUNT }, (_, i) => {
      const a = (i / CONFETTI_COUNT) * Math.PI * 2 + (i % 3) * 0.4;
      const speed = 0.75 + (i % 5) * 0.28;
      return {
        vx: Math.cos(a) * speed,
        vy: 1.8 + (i % 7) * 0.25,
        vz: Math.sin(a) * speed,
        spinX: 4 + (i % 4) * 2.5,
        spinZ: 3 + (i % 5) * 2.1,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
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
      const loopT = t % 4.2;
      mesh.position.set(
        s.vx * loopT,
        s.vy * loopT - 0.5 * 3.1 * loopT * loopT,
        s.vz * loopT,
      );
      mesh.rotation.x = loopT * s.spinX;
      mesh.rotation.z = loopT * s.spinZ;
      mesh.visible = mesh.position.y > -0.45;
    }
  });

  if (!active) return null;

  return (
    <group ref={groupRef} position={origin} raycast={() => null}>
      {seeds.map((s, idx) => (
        <mesh key={idx} raycast={() => null}>
          <planeGeometry args={[0.055, 0.032]} />
          <meshBasicMaterial color={s.color} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}
