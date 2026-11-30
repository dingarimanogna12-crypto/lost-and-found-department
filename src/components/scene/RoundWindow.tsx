"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Html, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { HotspotBeacon } from "@/components/scene/HotspotBeacon";

interface RoundWindowProps {
  clueDiscovered?: boolean;
  onInspectWindow?: () => void;
}

/**
 * Circular storybook window with warm daylight backdrop, cross mullions,
 * clickable hotspot, and an unexpected flying-envelope event when inspected.
 */
export function RoundWindow({
  clueDiscovered = false,
  onInspectWindow,
}: RoundWindowProps) {
  const [hovered, setHovered] = useState(false);
  const envelopeRef = useRef<THREE.Group>(null);
  const wingLeftRef = useRef<THREE.Mesh>(null);
  const wingRightRef = useRef<THREE.Mesh>(null);
  const flyProgressRef = useRef(-1);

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

      const sunGrad = ctx.createRadialGradient(148, 86, 8, 148, 86, 85);
      sunGrad.addColorStop(0, "rgba(255, 252, 232, 0.95)");
      sunGrad.addColorStop(0.4, "rgba(255, 224, 150, 0.55)");
      sunGrad.addColorStop(1, "rgba(255, 224, 150, 0)");
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, 256, 256);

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
      if (typeof document !== "undefined") {
        document.body.style.cursor = "auto";
      }
    };
  }, [skyTexture]);

  useFrame((_, delta) => {
    const env = envelopeRef.current;
    if (!env) return;

    if (flyProgressRef.current >= 0) {
      flyProgressRef.current += delta * 0.72;
      const p = flyProgressRef.current;

      if (p < 0.45) {
        // Swoop toward the glass from outside left
        const k = p / 0.45;
        env.visible = true;
        env.position.set(
          THREE.MathUtils.lerp(-3.55, -3.41, k),
          2.1 + Math.sin(k * Math.PI) * 0.35,
          THREE.MathUtils.lerp(-1.15, -0.35, k),
        );
        env.rotation.set(0, Math.PI / 2, Math.sin(p * 14) * 0.15);
      } else if (p < 0.78) {
        // Bonk gently against glass and flutter down
        const k = (p - 0.45) / 0.33;
        env.visible = true;
        env.position.set(
          -3.42,
          THREE.MathUtils.lerp(2.1, 1.55, k),
          -0.35 + Math.sin(k * 9) * 0.05,
        );
        env.rotation.set(0.15, Math.PI / 2, k * 0.6);
      } else if (p < 1.35) {
        // Glide away into the sunny sky
        const k = (p - 0.78) / 0.57;
        env.visible = true;
        env.position.set(-3.52, THREE.MathUtils.lerp(1.55, 2.85, k), THREE.MathUtils.lerp(-0.35, 0.7, k));
        env.rotation.set(-0.2, Math.PI / 2, -0.35);
      } else {
        env.visible = false;
        flyProgressRef.current = -1;
      }

      const flap = Math.sin(p * 32) * 0.65;
      if (wingLeftRef.current) wingLeftRef.current.rotation.x = flap;
      if (wingRightRef.current) wingRightRef.current.rotation.x = -flap;
    } else {
      env.visible = false;
    }
  });

  function handleWindowClick(e: ThreeEvent<MouseEvent>) {
    e.stopPropagation();
    flyProgressRef.current = 0;
    onInspectWindow?.();
  }

  return (
    <group name="round-window">
      <HotspotBeacon
        position={[-2.96, 2.2, -0.35]}
        visible={!clueDiscovered}
        color="#F5C978"
      />

      {/* Window Frame & Glass Assembly (Clickable Hotspot) */}
      <group
        position={[-3.36, 2.12, -0.35]}
        rotation={[0, Math.PI / 2, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHovered(false);
          document.body.style.cursor = "auto";
        }}
        onClick={handleWindowClick}
      >
        <mesh castShadow receiveShadow>
          <torusGeometry args={[0.78, 0.085, 18, 48]} />
          <meshStandardMaterial
            color="#6D4A38"
            roughness={0.62}
            emissive="#F5C978"
            emissiveIntensity={hovered ? 0.14 : 0}
          />
        </mesh>

        <mesh position={[0, 0, 0.02]}>
          <torusGeometry args={[0.7, 0.032, 12, 44]} />
          <meshStandardMaterial color="#FBE7C2" roughness={0.75} />
        </mesh>

        <mesh position={[0, 0, 0.03]} castShadow>
          <boxGeometry args={[0.045, 1.42, 0.045]} />
          <meshStandardMaterial color="#6D4A38" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0, 0.03]} castShadow>
          <boxGeometry args={[1.42, 0.045, 0.045]} />
          <meshStandardMaterial color="#6D4A38" roughness={0.65} />
        </mesh>

        <mesh position={[0, 0, 0.058]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.042, 0.042, 0.02, 16]} />
          <meshStandardMaterial
            color="#E7A948"
            metalness={0.75}
            roughness={0.28}
          />
        </mesh>

        <mesh position={[0, 0, 0.01]}>
          <circleGeometry args={[0.78, 40]} />
          <meshPhysicalMaterial
            color="#FFFDF8"
            transparent
            opacity={0.18}
            roughness={0.12}
            metalness={0.05}
            reflectivity={0.6}
          />
        </mesh>

        <mesh position={[0, 0, -0.18]}>
          <circleGeometry args={[0.88, 40]} />
          <meshBasicMaterial map={skyTexture} />
        </mesh>

        {hovered && (
          <Html
            position={[0, 0.72, 0.12]}
            center
            distanceFactor={5.5}
            zIndexRange={[30, 0]}
            className="pointer-events-none select-none"
          >
            <div className="rounded-lg border border-gold/40 bg-cream/92 px-3 py-1.5 text-center shadow-lg backdrop-blur-md whitespace-nowrap">
              <p className="font-display text-xs font-semibold text-brown">
                Archival Window
              </p>
              <p className="text-[10px] tracking-wide text-gold">
                {clueDiscovered
                  ? "Inspect exterior again"
                  : "Look outside the glass"}
              </p>
            </div>
          </Html>
        )}
      </group>

      {/* Unexpected Winged Envelope (appears only when inspecting the window) */}
      <group ref={envelopeRef} visible={false} raycast={() => null}>
        <mesh castShadow>
          <boxGeometry args={[0.24, 0.16, 0.024]} />
          <meshStandardMaterial color="#FFF8F1" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0, 0.016]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.032, 0.032, 0.01, 14]} />
          <meshStandardMaterial color="#A34063" roughness={0.4} />
        </mesh>
        <mesh ref={wingLeftRef} position={[-0.14, 0.05, 0]}>
          <boxGeometry args={[0.14, 0.08, 0.01]} />
          <meshStandardMaterial color="#FBE7C2" roughness={0.8} />
        </mesh>
        <mesh ref={wingRightRef} position={[0.14, 0.05, 0]}>
          <boxGeometry args={[0.14, 0.08, 0.01]} />
          <meshStandardMaterial color="#FBE7C2" roughness={0.8} />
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
        {[-0.42, 0.42].map((zOff) => (
          <mesh key={zOff} position={[-0.08, -0.08, zOff]} castShadow>
            <boxGeometry args={[0.18, 0.1, 0.07]} />
            <meshStandardMaterial color="#5C4033" roughness={0.68} />
          </mesh>
        ))}

        {/* Dropped Parcel Stamp Slip Appears After Window Event */}
        {clueDiscovered && (
          <group position={[0.08, 0.044, 0.34]} rotation={[0, 0.25, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.14, 0.012, 0.19]} />
              <meshStandardMaterial color="#FFF8F1" roughness={0.82} />
            </mesh>
            <mesh position={[0.02, 0.009, 0.02]}>
              <cylinderGeometry args={[0.026, 0.026, 0.008, 14]} />
              <meshStandardMaterial color="#A34063" roughness={0.4} />
            </mesh>
          </group>
        )}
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
