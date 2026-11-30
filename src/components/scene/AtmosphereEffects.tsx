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

const DUST_COUNT = 82;
const IMPACT_PUFF_COUNT = 26;

interface AtmosphereEffectsProps {
  impactBurstNonce?: number;
  caseSolved?: boolean;
}

/**
 * Dramatic warm-amber & dark-walnut lighting rig, swaying brass pendant lamps,
 * drifting dust motes, slowly floating archival papers, and parcel-impact dust.
 */
export function AtmosphereEffects({
  impactBurstNonce = 0,
  caseSolved = false,
}: AtmosphereEffectsProps) {
  const dustRef = useRef<THREE.Points>(null);
  const lampLeftRef = useRef<THREE.Group>(null);
  const lampRightRef = useRef<THREE.Group>(null);
  const shelfLightRef = useRef<THREE.PointLight>(null);
  const windowLightRef = useRef<THREE.DirectionalLight>(null);
  const paper1Ref = useRef<THREE.Mesh>(null);
  const paper2Ref = useRef<THREE.Mesh>(null);

  const impactGroupRef = useRef<THREE.Group>(null);
  const impactProgressRef = useRef(-1);
  const lastImpactNonceRef = useRef(impactBurstNonce);

  useEffect(() => {
    if (impactBurstNonce !== lastImpactNonceRef.current) {
      lastImpactNonceRef.current = impactBurstNonce;
      impactProgressRef.current = 0;
    }
  }, [impactBurstNonce]);

  const { positions, phases } = useMemo(() => {
    const pos = new Float32Array(DUST_COUNT * 3);
    const ph = new Float32Array(DUST_COUNT);

    for (let i = 0; i < DUST_COUNT; i++) {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233) * 29431.1234;
      const s3 = Math.sin(i * 39.425) * 18427.6789;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);

      pos[i * 3] = -2.9 + r1 * 5.6;
      pos[i * 3 + 1] = 0.45 + r2 * 2.85;
      pos[i * 3 + 2] = -2.1 + r3 * 3.6;
      ph[i] = r1 * Math.PI * 2;
    }

    return { positions: pos, phases: ph };
  }, []);

  const impactSeeds = useMemo(() => {
    return Array.from({ length: IMPACT_PUFF_COUNT }, (_, i) => {
      const angle = (i / IMPACT_PUFF_COUNT) * Math.PI * 2;
      const speed = 0.45 + (i % 4) * 0.18;
      return {
        vx: Math.cos(angle) * speed,
        vy: 0.3 + (i % 3) * 0.22,
        vz: Math.sin(angle) * speed,
      };
    });
  }, []);

  const dustTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
      grad.addColorStop(0, "rgba(255, 232, 178, 1)");
      grad.addColorStop(0.45, "rgba(245, 186, 99, 0.5)");
      grad.addColorStop(1, "rgba(245, 186, 99, 0)");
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

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();

    // Drifting sunlit dust motes
    const points = dustRef.current;
    if (points) {
      const attr = points.geometry.getAttribute(
        "position",
      ) as THREE.BufferAttribute;
      for (let i = 0; i < DUST_COUNT; i++) {
        const phase = phases[i];
        const baseY = positions[i * 3 + 1];
        const baseX = positions[i * 3];
        attr.setY(i, baseY + Math.sin(t * 0.42 + phase) * 0.1);
        attr.setX(i, baseX + Math.cos(t * 0.28 + phase) * 0.06);
      }
      attr.needsUpdate = true;
    }

    // Gentle pendulum sway on hanging brass lamps
    if (lampLeftRef.current) {
      lampLeftRef.current.rotation.z = Math.sin(t * 0.9) * 0.035;
      lampLeftRef.current.rotation.x = Math.cos(t * 0.7) * 0.02;
    }
    if (lampRightRef.current) {
      lampRightRef.current.rotation.z = Math.sin(t * 0.85 + 1.4) * 0.032;
      lampRightRef.current.rotation.x = Math.cos(t * 0.72 + 1.1) * 0.02;
    }

    // Subtle warm filament & window sunlight breathing
    if (shelfLightRef.current) {
      shelfLightRef.current.intensity =
        0.9 + Math.sin(t * 3.1) * 0.08 + Math.sin(t * 7.3) * 0.03;
    }
    if (windowLightRef.current) {
      windowLightRef.current.intensity =
        (caseSolved ? 2.65 : 2.35) + Math.sin(t * 0.55) * 0.16;
    }

    // Occasional lazy drifting papers in the warm air
    if (paper1Ref.current) {
      paper1Ref.current.position.y = 2.05 + Math.sin(t * 0.55) * 0.14;
      paper1Ref.current.position.x = -1.65 + Math.cos(t * 0.35) * 0.18;
      paper1Ref.current.rotation.set(
        0.3 + Math.sin(t * 0.7) * 0.2,
        t * 0.25,
        Math.cos(t * 0.6) * 0.25,
      );
    }
    if (paper2Ref.current) {
      paper2Ref.current.position.y = 1.68 + Math.cos(t * 0.48 + 2) * 0.12;
      paper2Ref.current.position.x = 2.05 + Math.sin(t * 0.32 + 1) * 0.14;
      paper2Ref.current.rotation.set(
        -0.25 + Math.cos(t * 0.65) * 0.18,
        -t * 0.2,
        Math.sin(t * 0.5) * 0.22,
      );
    }

    // Impact dust puff when parcel hits the reception counter
    if (impactGroupRef.current && impactProgressRef.current >= 0) {
      impactProgressRef.current += delta * 1.15;
      const p = impactProgressRef.current;
      const children = impactGroupRef.current.children;
      if (p < 1.2) {
        impactGroupRef.current.visible = true;
        for (let i = 0; i < children.length; i++) {
          const m = children[i] as THREE.Mesh;
          const s = impactSeeds[i];
          m.position.set(s.vx * p, s.vy * p - 0.15 * p * p, s.vz * p);
          const fade = Math.max(0.01, 1 - p / 1.2);
          m.scale.setScalar(fade * (0.8 + p * 0.6));
        }
      } else {
        impactGroupRef.current.visible = false;
        impactProgressRef.current = -1;
      }
    }
  });

  return (
    <>
      <color attach="background" args={["#18100D"]} />
      <fog attach="fog" args={["#18100D", 8.5, 17.5]} />

      {/* Moody Warm Ambient & Cool Exterior Twilight Fill */}
      <ambientLight intensity={0.32} color="#FFE5BE" />
      <hemisphereLight args={["#FFD699", "#2D1C15", 0.48]} />
      <directionalLight
        position={[4.2, 3.6, 3.8]}
        intensity={0.42}
        color="#A6B7D4"
      />

      {/* Dramatic Amber Sunlight Through the Round Window */}
      <directionalLight
        ref={windowLightRef}
        position={[-5.4, 4.2, -0.25]}
        intensity={2.35}
        color="#FFCA7A"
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

      {/* Warm Brass Shelf Accent Light */}
      <pointLight
        ref={shelfLightRef}
        position={[0, 2.85, -1.35]}
        intensity={0.9}
        distance={5.2}
        decay={2}
        color="#FFBE6B"
      />

      {/* Dramatic Spotlight Over Counter & Pipkin on Case Solved */}
      {caseSolved && (
        <pointLight
          position={[-0.35, 2.45, 0.35]}
          intensity={2.1}
          distance={4.5}
          decay={1.7}
          color="#FFD88C"
        />
      )}

      {/* Two Gently Swaying Hanging Brass Pendant Lamps */}
      <group ref={lampLeftRef} position={[-1.45, 3.72, 0.15]}>
        <mesh position={[0, -0.28, 0]}>
          <cylinderGeometry args={[0.01, 0.01, 0.56, 8]} />
          <meshStandardMaterial color="#3A251B" metalness={0.5} roughness={0.5} />
        </mesh>
        <mesh position={[0, -0.58, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.16, 0.13, 18]} />
          <meshStandardMaterial color="#B98B48" metalness={0.78} roughness={0.28} />
        </mesh>
        <mesh position={[0, -0.64, 0]}>
          <sphereGeometry args={[0.042, 12, 12]} />
          <meshStandardMaterial
            color="#FFF2CC"
            emissive="#FFB954"
            emissiveIntensity={1.6}
          />
        </mesh>
        <pointLight
          position={[0, -0.72, 0]}
          intensity={0.55}
          distance={3.5}
          decay={2}
          color="#FFCB7D"
        />
      </group>

      <group ref={lampRightRef} position={[1.45, 3.72, 0.15]}>
        <mesh position={[0, -0.26, 0]}>
          <cylinderGeometry args={[0.01, 0.01, 0.52, 8]} />
          <meshStandardMaterial color="#3A251B" metalness={0.5} roughness={0.5} />
        </mesh>
        <mesh position={[0, -0.54, 0]} castShadow>
          <cylinderGeometry args={[0.06, 0.16, 0.13, 18]} />
          <meshStandardMaterial color="#B98B48" metalness={0.78} roughness={0.28} />
        </mesh>
        <mesh position={[0, -0.6, 0]}>
          <sphereGeometry args={[0.042, 12, 12]} />
          <meshStandardMaterial
            color="#FFF2CC"
            emissive="#FFB954"
            emissiveIntensity={1.6}
          />
        </mesh>
        <pointLight
          position={[0, -0.68, 0]}
          intensity={0.55}
          distance={3.5}
          decay={2}
          color="#FFCB7D"
        />
      </group>

      {/* Procedural Warm Reflections (Zero External HDR) */}
      <Environment resolution={128}>
        <Lightformer
          form="circle"
          intensity={2.0}
          color="#FFCB7D"
          scale={3.5}
          position={[-5, 2.5, 0]}
          target={[0, 1.4, -0.5]}
        />
        <Lightformer
          form="rect"
          intensity={0.85}
          color="#E7D4B6"
          scale={[6, 4, 1]}
          position={[0, 4.5, 2]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <Lightformer
          form="rect"
          intensity={0.55}
          color="#8BA0BE"
          scale={[5, 3, 1]}
          position={[4.5, 1.8, 2]}
          rotation={[0, -Math.PI / 2, 0]}
        />
      </Environment>

      {/* Deep Grounding Contact Shadows */}
      <ContactShadows
        position={[0, 0.004, -0.25]}
        opacity={0.48}
        scale={7.2}
        blur={2.2}
        far={2.6}
        color="#1A0E09"
        resolution={256}
      />

      {/* Slowly Drifting Loose Archival Papers */}
      <mesh ref={paper1Ref} position={[-1.65, 2.05, -0.8]} raycast={() => null}>
        <planeGeometry args={[0.14, 0.19]} />
        <meshStandardMaterial
          color="#E7D9BE"
          roughness={0.85}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh ref={paper2Ref} position={[2.05, 1.68, -0.95]} raycast={() => null}>
        <planeGeometry args={[0.12, 0.16]} />
        <meshStandardMaterial
          color="#DFCEAF"
          roughness={0.85}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Floating Sunlit Dust Motes */}
      <points ref={dustRef} raycast={() => null}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          map={dustTexture}
          size={0.08}
          transparent
          opacity={0.78}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          color="#FFD892"
        />
      </points>

      {/* Counter Impact Dust Puff */}
      <group
        ref={impactGroupRef}
        position={[-0.55, 1.09, -0.02]}
        visible={false}
        raycast={() => null}
      >
        {impactSeeds.map((_, idx) => (
          <mesh key={idx} raycast={() => null}>
            <sphereGeometry args={[0.032, 8, 8]} />
            <meshBasicMaterial color="#E7D2AE" transparent opacity={0.55} />
          </mesh>
        ))}
      </group>

      {/* Subtle Warm Amber Air Motes */}
      <Sparkles
        count={24}
        scale={[4.8, 2.6, 3.2]}
        position={[0, 1.65, -0.95]}
        size={1.6}
        speed={0.22}
        opacity={0.42}
        color="#F5C978"
      />
    </>
  );
}
