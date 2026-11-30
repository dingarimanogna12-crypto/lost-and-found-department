"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { RoundedBox } from "@react-three/drei";

/**
 * Circular storybook window set into the left wall with warm daylight backdrop,
 * cross mullions, beveled wooden windowsill, and a soft volumetric sunbeam.
 */
export function RoundWindow() {
  const skyTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");

    if (ctx) {
      const grad = ctx.createLinearGradient(0, 0, 0, 256);
      grad.addColorStop(0, "#FFE9B8");
      grad.addColorStop(0.55, "#FFF7E2");
      grad.addColorStop(1, "#F7D3A3");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);

      // Soft warm sun glow
      const sunGrad = ctx.createRadialGradient(148, 86, 8, 148, 86, 85);
      sunGrad.addColorStop(0, "rgba(255, 252, 232, 0.95)");
      sunGrad.addColorStop(0.4, "rgba(255, 224, 150, 0.55)");
      sunGrad.addColorStop(1, "rgba(255, 224, 150, 0)");
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, 256, 256);

      // Soft distant hillside / canopy silhouettes
      ctx.fillStyle = "rgba(155, 178, 142, 0.45)";
      ctx.beginPath();
      ctx.moveTo(0, 256);
      ctx.lineTo(0, 204);
      ctx.quadraticCurveTo(68, 174, 136, 198);
      ctx.quadraticCurveTo(200, 178, 256, 196);
      ctx.lineTo(256, 256);
      ctx.closePath();
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      skyTexture.dispose();
    };
  }, [skyTexture]);

  return (
    <group name="round-window">
      {/* Window Frame & Glass Assembly */}
      <group position={[-3.36, 2.12, -0.35]} rotation={[0, Math.PI / 2, 0]}>
        {/* Outer Beveled Oak Ring */}
        <mesh castShadow receiveShadow>
          <torusGeometry args={[0.78, 0.085, 18, 48]} />
          <meshStandardMaterial color="#6D4A38" roughness={0.62} />
        </mesh>

        {/* Inner Cream Sash Trim */}
        <mesh position={[0, 0, 0.02]}>
          <torusGeometry args={[0.7, 0.032, 12, 44]} />
          <meshStandardMaterial color="#FBE7C2" roughness={0.75} />
        </mesh>

        {/* Vertical & Horizontal Mullions */}
        <mesh position={[0, 0, 0.03]} castShadow>
          <boxGeometry args={[0.045, 1.42, 0.045]} />
          <meshStandardMaterial color="#6D4A38" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0, 0.03]} castShadow>
          <boxGeometry args={[1.42, 0.045, 0.045]} />
          <meshStandardMaterial color="#6D4A38" roughness={0.65} />
        </mesh>

        {/* Tiny Brass Center Rosette */}
        <mesh position={[0, 0, 0.058]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.042, 0.042, 0.02, 16]} />
          <meshStandardMaterial
            color="#E7A948"
            metalness={0.75}
            roughness={0.28}
          />
        </mesh>

        {/* Subtle Daylight Glass Pane */}
        <mesh position={[0, 0, -0.01]}>
          <circleGeometry args={[0.73, 40]} />
          <meshPhysicalMaterial
            color="#FFFDF8"
            transparent
            opacity={0.18}
            roughness={0.12}
            metalness={0.05}
            reflectivity={0.6}
          />
        </mesh>

        {/* Exterior Glowing Morning Sky Backdrop */}
        <mesh position={[0, 0, -0.18]}>
          <circleGeometry args={[0.88, 40]} />
          <meshBasicMaterial map={skyTexture} />
        </mesh>
      </group>

      {/* Beveled Wooden Windowsill Shelf */}
      <group position={[-3.18, 1.24, -0.35]}>
        <RoundedBox
          args={[0.38, 0.075, 1.28]}
          radius={0.02}
          smoothness={3}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#6D4A38" roughness={0.64} />
        </RoundedBox>
        {/* Decorative Under-Sill Corbels */}
        {[-0.42, 0.42].map((zOff) => (
          <mesh key={zOff} position={[-0.08, -0.08, zOff]} castShadow>
            <boxGeometry args={[0.18, 0.1, 0.07]} />
            <meshStandardMaterial color="#5C4033" roughness={0.68} />
          </mesh>
        ))}
      </group>

      {/* Soft Translucent Sunbeam Streaming Through Window (non-raycasted) */}
      <mesh
        position={[-1.95, 1.56, -0.22]}
        rotation={[0.06, 0.08, -Math.PI / 2 + 0.38]}
        raycast={() => null}
      >
        <cylinderGeometry args={[0.62, 1.28, 3.1, 24, 1, true]} />
        <meshBasicMaterial
          color="#FFE3A3"
          transparent
          opacity={0.065}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
