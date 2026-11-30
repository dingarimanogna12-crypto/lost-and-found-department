"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface HotspotBeaconProps {
  position: [number, number, number];
  visible?: boolean;
  color?: string;
}

/**
 * Subtle floating diamond & ring beacon highlighting an undiscovered clue.
 */
export function HotspotBeacon({
  position,
  visible = true,
  color = "#F5C978",
}: HotspotBeaconProps) {
  const diamondRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!visible) return;
    const t = clock.getElapsedTime();
    if (diamondRef.current) {
      diamondRef.current.position.y = Math.sin(t * 2.8) * 0.035;
      diamondRef.current.rotation.y = t * 1.6;
    }
    if (ringRef.current) {
      const pulse = 1 + Math.sin(t * 3.2) * 0.18;
      ringRef.current.scale.setScalar(pulse);
    }
  });

  if (!visible) return null;

  return (
    <group position={position} raycast={() => null}>
      <mesh ref={diamondRef} raycast={() => null}>
        <octahedronGeometry args={[0.045, 0]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.85}
          roughness={0.2}
        />
      </mesh>
      <mesh
        ref={ringRef}
        position={[0, -0.06, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        raycast={() => null}
      >
        <ringGeometry args={[0.06, 0.085, 20]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.72}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
