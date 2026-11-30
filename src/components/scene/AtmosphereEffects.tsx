"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  Sparkles,
} from "@react-three/drei";
import * as THREE from "three";

const DUST_COUNT = 64;

/**
 * Warm storybook lighting rig, soft shadows, local procedural environment
 * reflections, drifting sunlit dust motes, and subtle magical sparkles.
 */
export function AtmosphereEffects() {
  const dustRef = useRef<THREE.Points>(null);

  const { positions, phases } = useMemo(() => {
    const pos = new Float32Array(DUST_COUNT * 3);
    const ph = new Float32Array(DUST_COUNT);

    // Deterministic pseudo-random distribution inside the room sunbeam & center
    for (let i = 0; i < DUST_COUNT; i++) {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 29431.1234;
      const s3 = Math.sin(i * 39.425) * 18427.6789;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);

      pos[i * 3] = -2.8 + r1 * 5.2;
      pos[i * 3 + 1] = 0.55 + r2 * 2.7;
      pos[i * 3 + 2] = -2.0 + r3 * 3.4;
      ph[i] = r1 * Math.PI * 2;
    }

    return { positions: pos, phases: ph };
  }, []);

  const dustTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
      grad.addColorStop(0, "rgba(255, 246, 214, 1)");
      grad.addColorStop(0.45, "rgba(255, 224, 152, 0.55)");
      grad.addColorStop(1, "rgba(255, 224, 152, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      dustTexture.dispose();
    };
  }, [dustTexture]);

  useFrame(({ clock }) => {
    const points = dustRef.current;
    if (!points) return;

    const attr = points.geometry.getAttribute(
      "position",
    ) as THREE.BufferAttribute;
    const t = clock.getElapsedTime();

    for (let i = 0; i < DUST_COUNT; i++) {
      const phase = phases[i];
      const baseY = positions[i * 3 + 1];
      const baseX = positions[i * 3];
      attr.setY(i, baseY + Math.sin(t * 0.45 + phase) * 0.08);
      attr.setX(i, baseX + Math.cos(t * 0.3 + phase) * 0.05);
    }
    attr.needsUpdate = true;
  });

  return (
    <>
      <color attach="background" args={["#F5E5D2"]} />
      <fog attach="fog" args={["#F5E5D2", 10, 18]} />

      {/* Warm Ambient & Bounce Fill */}
      <ambientLight intensity={0.48} color="#FFF4E0" />
      <hemisphereLight args={["#FFEBD2", "#8B5E47", 0.55]} />

      {/* Primary Sunlight Through the Round Left Window */}
      <directionalLight
        position={[-5.4, 4.3, -0.25]}
        intensity={1.9}
        color="#FFE2AE"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={0.5}
        shadow-camera-far={16}
        shadow-camera-left={-4.5}
        shadow-camera-right={4.5}
        shadow-camera-top={4.5}
        shadow-camera-bottom={-3.5}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />

      {/* Soft Warm Front-Right Interior Fill */}
      <directionalLight
        position={[3.6, 3.8, 4.2]}
        intensity={0.55}
        color="#FFF5E6"
      />

      {/* Subtle Golden Rim on the Shelves */}
      <pointLight
        position={[0, 2.85, -1.35]}
        intensity={0.75}
        distance={4.8}
        decay={2}
        color="#FFD89A"
      />

      {/* Procedural Warm Storybook Environment Reflections (Zero External HDR) */}
      <Environment resolution={128}>
        <Lightformer
          form="circle"
          intensity={2.2}
          color="#FFE3AD"
          scale={3.5}
          position={[-5, 2.5, 0]}
          target={[0, 1.4, -0.5]}
        />
        <Lightformer
          form="rect"
          intensity={1.1}
          color="#FFF8F1"
          scale={[6, 4, 1]}
          position={[0, 4.5, 2]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={0.85}
          color="#E8C6A8"
          scale={[5, 3, 1]}
          position={[4.5, 1.8, 2]}
          rotation={[0, -Math.PI / 2, 0]}
        />
      </Environment>

      {/* Soft Contact Grounding Shadows */}
      <ContactShadows
        position={[0, 0.004, -0.25]}
        opacity={0.32}
        scale={7.2}
        blur={2.1}
        far={2.6}
        color="#4B3124"
        resolution={256}
      />

      {/* Floating Sunlit Dust Motes */}
      <points ref={dustRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          map={dustTexture}
          size={0.085}
          transparent
          opacity={0.72}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          color="#FFE8B5"
        />
      </points>

      {/* Subtle Magical Sparkles Around Shelves & Counter */}
      <Sparkles
        count={28}
        scale={[4.8, 2.6, 3.2]}
        position={[0, 1.65, -0.95]}
        size={1.8}
        speed={0.28}
        opacity={0.55}
        color="#FBE7C2"
      />
    </>
  );
}
