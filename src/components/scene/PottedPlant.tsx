"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export type PlantStyle = "broadleaf" | "fern" | "succulent";

interface PottedPlantProps {
  position: [number, number, number];
  scale?: number;
  style?: PlantStyle;
  potColor?: string;
  rotationY?: number;
}

/**
 * Stylized sculpted potted plant with tapered ceramic/terracotta pot,
 * rimmed collar, rich soil, and organic curved foliage that sways gently.
 */
export function PottedPlant({
  position,
  scale = 1,
  style = "broadleaf",
  potColor = "#C96D53",
  rotationY = 0,
}: PottedPlantProps) {
  const foliageRef = useRef<THREE.Group>(null);

  const leafGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.bezierCurveTo(0.11, 0.08, 0.13, 0.25, 0, 0.36);
    shape.bezierCurveTo(-0.13, 0.25, -0.11, 0.08, 0, 0);

    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: 0.015,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.006,
      bevelSegments: 2,
      curveSegments: 12,
    });
    geom.center();
    return geom;
  }, []);

  useEffect(() => {
    return () => {
      leafGeometry.dispose();
    };
  }, [leafGeometry]);

  useFrame(({ clock }) => {
    if (!foliageRef.current) return;
    const t = clock.getElapsedTime();
    foliageRef.current.rotation.z = Math.sin(t * 1.1 + position[0]) * 0.025;
  });

  const leafConfig = useMemo(() => {
    if (style === "fern") {
      return Array.from({ length: 9 }, (_, i) => {
        const angle = (i / 9) * Math.PI * 2;
        const tier = i % 2 === 0 ? 0.55 : 0.9;
        return {
          angle,
          tilt: tier,
          scale: i % 2 === 0 ? 0.85 : 0.65,
          y: 0.34 + (i % 2) * 0.07,
          color: i % 2 === 0 ? "#5C8A67" : "#73A378",
        };
      });
    }
    if (style === "succulent") {
      return Array.from({ length: 8 }, (_, i) => {
        const angle = (i / 8) * Math.PI * 2;
        return {
          angle,
          tilt: 0.95 - (i % 2) * 0.25,
          scale: 0.45,
          y: 0.28,
          color: i % 2 === 0 ? "#779F82" : "#8FB597",
        };
      });
    }
    // broadleaf
    return [
      { angle: 0.2, tilt: 0.45, scale: 1.05, y: 0.44, color: "#527F5D" },
      { angle: 1.4, tilt: 0.58, scale: 0.95, y: 0.42, color: "#64936E" },
      { angle: 2.7, tilt: 0.52, scale: 1.0, y: 0.45, color: "#4B7555" },
      { angle: 3.9, tilt: 0.62, scale: 0.9, y: 0.4, color: "#6E9E76" },
      { angle: 5.1, tilt: 0.48, scale: 0.92, y: 0.43, color: "#588762" },
    ];
  }, [style]);

  return (
    <group position={position} scale={scale} rotation={[0, rotationY, 0]}>
      {/* Tapered Pot Body */}
      <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.17, 0.125, 0.28, 24]} />
        <meshStandardMaterial color={potColor} roughness={0.68} />
      </mesh>

      {/* Pot Collar Rim */}
      <mesh position={[0, 0.275, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.188, 0.178, 0.05, 24]} />
        <meshStandardMaterial color={potColor} roughness={0.62} />
      </mesh>

      {/* Rich Potting Soil */}
      <mesh position={[0, 0.265, 0]} receiveShadow>
        <cylinderGeometry args={[0.155, 0.155, 0.02, 20]} />
        <meshStandardMaterial color="#4A3228" roughness={0.95} />
      </mesh>

      {/* Foliage Cluster */}
      <group ref={foliageRef}>
        {leafConfig.map((leaf, idx) => (
          <group
            key={idx}
            position={[0, 0.26, 0]}
            rotation={[0, leaf.angle, 0]}
          >
            {/* Stem */}
            <mesh
              position={[0.04, (leaf.y - 0.26) * 0.6, 0]}
              rotation={[0, 0, -0.35]}
              castShadow
            >
              <cylinderGeometry args={[0.01, 0.014, 0.22, 8]} />
              <meshStandardMaterial color="#4B6E4F" roughness={0.8} />
            </mesh>
            {/* Sculpted Leaf */}
            <mesh
              geometry={leafGeometry}
              position={[0.11, leaf.y - 0.12, 0]}
              rotation={[0, Math.PI / 2, -leaf.tilt]}
              scale={leaf.scale}
              castShadow
              receiveShadow
            >
              <meshStandardMaterial
                color={leaf.color}
                roughness={0.58}
                metalness={0.04}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
