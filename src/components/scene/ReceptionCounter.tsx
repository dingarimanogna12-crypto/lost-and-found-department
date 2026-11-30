"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Html, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { createWalnutTexture } from "@/components/scene/textures";
import {
  playLampClickSound,
  playReceptionBellSound,
} from "@/components/scene/audio";
import { HotspotBeacon } from "@/components/scene/HotspotBeacon";

interface ReceptionCounterProps {
  lampOn: boolean;
  muted?: boolean;
  ticketDiscovered?: boolean;
  postcardDiscovered?: boolean;
  onToggleLamp: () => void;
  onRingBell: () => void;
  onInspectDesk: () => void;
}

/**
 * Central reception counter with recessed storybook paneling, engraved brass
 * plaque, interactive detective desk & magnifying glass, secret-ink postcard,
 * banker's lamp, and clickable brass bell.
 */
export function ReceptionCounter({
  lampOn,
  muted = false,
  ticketDiscovered = false,
  postcardDiscovered = false,
  onToggleLamp,
  onRingBell,
  onInspectDesk,
}: ReceptionCounterProps) {
  const walnutTex = useMemo(() => createWalnutTexture(), []);
  const [bellHovered, setBellHovered] = useState(false);
  const [lampHovered, setLampHovered] = useState(false);
  const [deskHovered, setDeskHovered] = useState(false);

  const bellDomeRef = useRef<THREE.Group>(null);
  const bellPlungerRef = useRef<THREE.Mesh>(null);
  const bellRingPulseRef = useRef(0);
  const lampGroupRef = useRef<THREE.Group>(null);
  const magnifierRef = useRef<THREE.Group>(null);
  const magnifierInspectRef = useRef(0);

  const plaqueTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");

    if (ctx) {
      ctx.fillStyle = "#A34063";
      ctx.fillRect(0, 0, 512, 128);

      ctx.strokeStyle = "#FBE7C2";
      ctx.lineWidth = 6;
      ctx.strokeRect(10, 10, 492, 108);

      ctx.strokeStyle = "#E7A948";
      ctx.lineWidth = 2;
      ctx.strokeRect(18, 18, 476, 92);

      ctx.fillStyle = "#FFF8F1";
      ctx.font = "bold 40px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("LOST & FOUND", 256, 56);

      ctx.fillStyle = "#FBE7C2";
      ctx.font = "600 17px sans-serif";
      ctx.fillText("PARCELS • INQUIRIES • RECOVERY", 256, 94);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, []);

  const ledgerPageTex = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#FFF7EA";
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = "rgba(163, 64, 99, 0.25)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(28, 16);
      ctx.lineTo(28, 240);
      ctx.stroke();

      ctx.strokeStyle = "rgba(92, 64, 51, 0.24)";
      ctx.lineWidth = 2;
      for (let y = 36; y < 224; y += 22) {
        ctx.beginPath();
        ctx.moveTo(40, y);
        ctx.lineTo(222 - (y % 3) * 14, y);
        ctx.stroke();
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      walnutTex.dispose();
      plaqueTexture.dispose();
      ledgerPageTex.dispose();
      if (typeof document !== "undefined") {
        document.body.style.cursor = "auto";
      }
    };
  }, [walnutTex, plaqueTexture, ledgerPageTex]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();

    if (bellRingPulseRef.current > 0) {
      bellRingPulseRef.current = Math.max(
        0,
        bellRingPulseRef.current - delta * 2.2,
      );
      const pulse = bellRingPulseRef.current;

      if (bellDomeRef.current) {
        bellDomeRef.current.rotation.z = Math.sin(pulse * 28) * pulse * 0.09;
      }
      if (bellPlungerRef.current) {
        bellPlungerRef.current.position.y =
          0.115 - Math.sin(Math.min(1, pulse * 2) * Math.PI) * 0.025;
      }
    }

    if (lampGroupRef.current) {
      const targetScale = lampHovered ? 1.04 : 1;
      lampGroupRef.current.scale.setScalar(
        THREE.MathUtils.lerp(
          lampGroupRef.current.scale.x,
          targetScale,
          Math.min(1, delta * 10),
        ),
      );
    }

    if (magnifierRef.current) {
      if (magnifierInspectRef.current > 0) {
        magnifierInspectRef.current = Math.max(
          0,
          magnifierInspectRef.current - delta * 0.85,
        );
        const k = magnifierInspectRef.current;
        magnifierRef.current.position.set(
          -0.06 + Math.sin(k * Math.PI * 3) * 0.11,
          0.16 + Math.sin(k * Math.PI) * 0.06,
          0.02 + Math.cos(k * Math.PI * 2) * 0.06,
        );
        magnifierRef.current.rotation.set(-0.35, 0.25, Math.sin(k * 8) * 0.16);
      } else {
        const hoverLift = deskHovered ? 0.09 : 0.055;
        magnifierRef.current.position.x = THREE.MathUtils.lerp(
          magnifierRef.current.position.x,
          0.16,
          Math.min(1, delta * 8),
        );
        magnifierRef.current.position.y = THREE.MathUtils.lerp(
          magnifierRef.current.position.y,
          hoverLift + Math.sin(t * 2) * 0.008,
          Math.min(1, delta * 8),
        );
        magnifierRef.current.position.z = THREE.MathUtils.lerp(
          magnifierRef.current.position.z,
          0.12,
          Math.min(1, delta * 8),
        );
        magnifierRef.current.rotation.set(-0.1, 0.45, 0.08);
      }
    }
  });

  function handleBellClick(e: ThreeEvent<MouseEvent>) {
    e.stopPropagation();
    bellRingPulseRef.current = 1;
    playReceptionBellSound(muted);
    onRingBell();
  }

  function handleLampClick(e: ThreeEvent<MouseEvent>) {
    e.stopPropagation();
    playLampClickSound(muted, !lampOn);
    onToggleLamp();
  }

  function handleDeskClick(e: ThreeEvent<MouseEvent>) {
    e.stopPropagation();
    magnifierInspectRef.current = 1;
    onInspectDesk();
  }

  return (
    <group name="reception-counter" position={[0, 0, -0.32]}>
      {/* Base Plinth */}
      <RoundedBox
        args={[2.72, 0.12, 0.88]}
        radius={0.025}
        smoothness={3}
        position={[0, 0.06, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color="#4D3226" roughness={0.72} />
      </RoundedBox>

      {/* Main Counter Cabinet Body */}
      <RoundedBox
        args={[2.62, 0.84, 0.8]}
        radius={0.025}
        smoothness={3}
        position={[0, 0.54, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial map={walnutTex} roughness={0.62} />
      </RoundedBox>

      {/* Recessed Cream Front Panels */}
      {[-0.82, 0, 0.82].map((panelX) => (
        <group key={panelX} position={[panelX, 0.52, 0.405]}>
          <RoundedBox
            args={[0.68, 0.62, 0.028]}
            radius={0.015}
            smoothness={3}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial color="#FFF4E6" roughness={0.8} />
          </RoundedBox>
          <mesh position={[0, 0, 0.015]}>
            <boxGeometry args={[0.56, 0.5, 0.012]} />
            <meshStandardMaterial color="#F3DFC7" roughness={0.82} />
          </mesh>
        </group>
      ))}

      {/* Front Carved "LOST & FOUND" Plaque */}
      <group position={[0, 0.54, 0.432]}>
        <RoundedBox
          args={[1.08, 0.3, 0.032]}
          radius={0.014}
          smoothness={3}
          castShadow
        >
          <meshStandardMaterial color="#5C4033" roughness={0.55} />
        </RoundedBox>
        <mesh position={[0, 0, 0.018]}>
          <planeGeometry args={[1.0, 0.25]} />
          <meshStandardMaterial map={plaqueTexture} roughness={0.45} />
        </mesh>
      </group>

      {/* Overhanging Rounded Walnut Countertop */}
      <RoundedBox
        args={[2.84, 0.1, 1.02]}
        radius={0.032}
        smoothness={4}
        position={[0, 0.99, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial map={walnutTex} roughness={0.5} />
      </RoundedBox>

      {/* Subtle Brass Counter Edge Trim */}
      <mesh position={[0, 0.945, 0.485]}>
        <boxGeometry args={[2.76, 0.018, 0.02]} />
        <meshStandardMaterial
          color="#D8A24A"
          metalness={0.78}
          roughness={0.28}
        />
      </mesh>

      {/* --- COUNTERTOP PROPS (Countertop surface is y = 1.04) --- */}

      {/* 1. Interactive Banker's Lamp + Secret-Ink Postcard (Left) */}
      <group
        ref={lampGroupRef}
        position={[-0.92, 1.04, -0.08]}
        rotation={[0, 0.28, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setLampHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setLampHovered(false);
          document.body.style.cursor = "auto";
        }}
        onClick={handleLampClick}
      >
        <HotspotBeacon
          position={[0.04, 0.58, 0.04]}
          visible={!postcardDiscovered}
          color="#F5C978"
        />

        {/* Secret-Ink Postcard Tucked Under the Lamp Glow */}
        <group position={[0.16, 0.01, 0.16]} rotation={[0, -0.35, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.18, 0.01, 0.12]} />
            <meshStandardMaterial
              color="#FFF8F1"
              emissive={lampOn && postcardDiscovered ? "#F5C978" : "#000000"}
              emissiveIntensity={lampOn && postcardDiscovered ? 0.55 : 0}
              roughness={0.8}
            />
          </mesh>
          <mesh position={[0, 0.007, 0]}>
            <boxGeometry args={[0.14, 0.004, 0.075]} />
            <meshStandardMaterial
              color={lampOn ? "#E7A948" : "#DEC7AE"}
              emissive={lampOn ? "#F5C978" : "#000000"}
              emissiveIntensity={lampOn ? 0.65 : 0}
            />
          </mesh>
        </group>

        <mesh position={[0, 0.02, 0]} castShadow>
          <cylinderGeometry args={[0.13, 0.15, 0.04, 24]} />
          <meshStandardMaterial
            color="#D8A24A"
            metalness={0.8}
            roughness={0.26}
          />
        </mesh>
        <mesh position={[0, 0.055, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.11, 0.035, 20]} />
          <meshStandardMaterial
            color="#C99038"
            metalness={0.8}
            roughness={0.28}
          />
        </mesh>
        <mesh position={[-0.02, 0.24, 0]} rotation={[0, 0, 0.1]} castShadow>
          <cylinderGeometry args={[0.018, 0.022, 0.36, 14]} />
          <meshStandardMaterial
            color="#D8A24A"
            metalness={0.8}
            roughness={0.26}
          />
        </mesh>
        <mesh position={[0.04, 0.4, 0]} rotation={[0, 0, -0.75]} castShadow>
          <cylinderGeometry args={[0.016, 0.016, 0.16, 12]} />
          <meshStandardMaterial
            color="#D8A24A"
            metalness={0.8}
            roughness={0.26}
          />
        </mesh>

        <group position={[0.09, 0.39, 0]} rotation={[0, 0, -0.18]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.08, 0.17, 0.15, 20]} />
            <meshStandardMaterial
              color={lampOn ? "#F0AE4A" : "#9E7843"}
              emissive={lampOn ? "#FFBA52" : "#000000"}
              emissiveIntensity={lampOn ? 0.6 : 0}
              roughness={0.32}
            />
          </mesh>
          <mesh position={[0, -0.04, 0]}>
            <sphereGeometry args={[0.045, 14, 14]} />
            <meshStandardMaterial
              color="#FFF6D6"
              emissive={lampOn ? "#FFD580" : "#3A2B1C"}
              emissiveIntensity={lampOn ? 1.85 : 0}
            />
          </mesh>
          {lampOn && (
            <pointLight
              position={[0, -0.08, 0.04]}
              intensity={1.7}
              distance={3.8}
              decay={1.8}
              color="#FFD185"
            />
          )}
        </group>

        {lampHovered && (
          <Html
            position={[0.06, 0.64, 0]}
            center
            distanceFactor={5.5}
            zIndexRange={[30, 0]}
            className="pointer-events-none select-none"
          >
            <div className="rounded-xl border border-brown/20 bg-cream/95 px-2.5 py-1.5 text-center shadow-md whitespace-nowrap">
              <p className="font-display text-xs font-semibold text-brown">
                Brass Banker&apos;s Lamp
              </p>
              <p className="text-[10px] text-berry">
                {postcardDiscovered
                  ? lampOn
                    ? "Click to dim lamp"
                    : "Click to switch on"
                  : "Click to check hidden ink!"}
              </p>
            </div>
          </Html>
        )}
      </group>

      {/* 2. Interactive Detective Desk: Open Ledger, Delivery Ticket & Magnifying Glass */}
      <group
        position={[-0.04, 1.04, 0.06]}
        rotation={[0, -0.06, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setDeskHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setDeskHovered(false);
          document.body.style.cursor = "auto";
        }}
        onClick={handleDeskClick}
      >
        <HotspotBeacon
          position={[0, 0.25, 0.02]}
          visible={!ticketDiscovered}
          color="#A34063"
        />

        {/* Leather Cover */}
        <RoundedBox
          args={[0.56, 0.025, 0.38]}
          radius={0.008}
          smoothness={2}
          position={[0, 0.012, 0]}
          castShadow
        >
          <meshStandardMaterial color="#5C4033" roughness={0.74} />
        </RoundedBox>
        {/* Left & Right Open Pages */}
        <mesh
          position={[-0.13, 0.032, 0]}
          rotation={[0, 0, 0.05]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.24, 0.018, 0.34]} />
          <meshStandardMaterial map={ledgerPageTex} roughness={0.86} />
        </mesh>
        <mesh
          position={[0.13, 0.032, 0]}
          rotation={[0, 0, -0.05]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.24, 0.018, 0.34]} />
          <meshStandardMaterial map={ledgerPageTex} roughness={0.86} />
        </mesh>

        {/* Mysterious Berry Delivery Ticket Sitting on Ledger */}
        <group position={[-0.1, 0.048, 0.04]} rotation={[0, 0.14, 0.04]}>
          <mesh castShadow>
            <boxGeometry args={[0.16, 0.008, 0.11]} />
            <meshStandardMaterial
              color="#FBE7C2"
              emissive={deskHovered ? "#F5C978" : "#000000"}
              emissiveIntensity={deskHovered ? 0.35 : 0}
              roughness={0.8}
            />
          </mesh>
          <mesh position={[-0.04, 0.006, 0]}>
            <boxGeometry args={[0.045, 0.004, 0.075]} />
            <meshStandardMaterial color="#A34063" roughness={0.5} />
          </mesh>
        </group>

        {/* Animated Golden Detective Magnifying Glass */}
        <group ref={magnifierRef} position={[0.16, 0.055, 0.12]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.068, 0.012, 10, 24]} />
            <meshStandardMaterial
              color="#E7A948"
              metalness={0.82}
              roughness={0.22}
            />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.06, 20]} />
            <meshPhysicalMaterial
              color="#FFFDF8"
              transparent
              opacity={0.35}
              roughness={0.1}
            />
          </mesh>
          <mesh position={[0.09, 0, 0.06]} rotation={[0, -0.95, Math.PI / 2]}>
            <cylinderGeometry args={[0.012, 0.015, 0.14, 10]} />
            <meshStandardMaterial color="#5C4033" roughness={0.62} />
          </mesh>
        </group>

        {/* Brass Inkwell & Feather Quill */}
        <group position={[0.38, 0, -0.06]}>
          <mesh position={[0, 0.03, 0]} castShadow>
            <cylinderGeometry args={[0.038, 0.045, 0.06, 16]} />
            <meshStandardMaterial
              color="#D8A24A"
              metalness={0.78}
              roughness={0.28}
            />
          </mesh>
          <mesh position={[0.03, 0.14, -0.02]} rotation={[0.2, 0.1, -0.35]}>
            <coneGeometry args={[0.018, 0.22, 8]} />
            <meshStandardMaterial color="#FFF8F1" roughness={0.65} />
          </mesh>
        </group>

        {deskHovered && (
          <Html
            position={[0, 0.28, 0]}
            center
            distanceFactor={5.5}
            zIndexRange={[30, 0]}
            className="pointer-events-none select-none"
          >
            <div className="rounded-xl border border-brown/20 bg-cream/95 px-2.5 py-1.5 text-center shadow-md whitespace-nowrap">
              <p className="font-display text-xs font-semibold text-brown">
                Detective Desk &amp; Ticket
              </p>
              <p className="text-[10px] text-berry">
                {ticketDiscovered
                  ? "Click to re-inspect ticket"
                  : "Click to inspect with magnifier!"}
              </p>
            </div>
          </Html>
        )}
      </group>

      {/* 3. Interactive Brass Service Bell (Right) */}
      <group
        position={[0.84, 1.04, 0.14]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setBellHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setBellHovered(false);
          document.body.style.cursor = "auto";
        }}
        onClick={handleBellClick}
      >
        <mesh position={[0, 0.015, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.125, 0.135, 0.03, 24]} />
          <meshStandardMaterial color="#4D3226" roughness={0.64} />
        </mesh>
        <group ref={bellDomeRef}>
          <mesh position={[0, 0.03, 0]} castShadow>
            <sphereGeometry
              args={[0.105, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]}
            />
            <meshStandardMaterial
              color="#E7A948"
              metalness={0.85}
              roughness={0.2}
              emissive="#E7A948"
              emissiveIntensity={bellHovered ? 0.16 : 0}
            />
          </mesh>
          <mesh ref={bellPlungerRef} position={[0, 0.115, 0]} castShadow>
            <cylinderGeometry args={[0.02, 0.014, 0.038, 14]} />
            <meshStandardMaterial
              color="#FFF3D6"
              metalness={0.75}
              roughness={0.22}
            />
          </mesh>
        </group>

        {bellHovered && (
          <Html
            position={[0, 0.28, 0]}
            center
            distanceFactor={5.5}
            zIndexRange={[30, 0]}
            className="pointer-events-none select-none"
          >
            <div className="rounded-xl border border-brown/20 bg-cream/95 px-2.5 py-1.5 text-center shadow-md whitespace-nowrap">
              <p className="font-display text-xs font-semibold text-brown">
                Brass Service Bell
              </p>
              <p className="text-[10px] text-berry">Click to summon Pipkin</p>
            </div>
          </Html>
        )}
      </group>

      {/* 4. Small Wooden Letter Tray (Back Right) */}
      <group position={[1.02, 1.04, -0.22]} rotation={[0, -0.18, 0]}>
        <RoundedBox
          args={[0.32, 0.045, 0.24]}
          radius={0.01}
          smoothness={2}
          position={[0, 0.022, 0]}
          castShadow
        >
          <meshStandardMaterial color="#6D4A38" roughness={0.68} />
        </RoundedBox>
        <mesh position={[0, 0.052, 0]} rotation={[0, 0.06, 0]} castShadow>
          <boxGeometry args={[0.25, 0.018, 0.17]} />
          <meshStandardMaterial color="#FFF8F1" roughness={0.86} />
        </mesh>
        <mesh position={[-0.01, 0.068, 0]} rotation={[0, -0.09, 0]} castShadow>
          <boxGeometry args={[0.24, 0.016, 0.16]} />
          <meshStandardMaterial color="#FBE7C2" roughness={0.86} />
        </mesh>
      </group>
    </group>
  );
}
