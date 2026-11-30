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
  impactNonce?: number;
  ticketDiscovered?: boolean;
  postcardDiscovered?: boolean;
  onToggleLamp: () => void;
  onRingBell: () => void;
  onInspectDesk: () => void;
}

/**
 * Central dark-walnut reception counter with impact recoil, sliding delivery
 * ticket, sweeping magnifier, smooth-fading banker's lamp & secret-ink
 * postcard, and swinging brass bell.
 */
export function ReceptionCounter({
  lampOn,
  muted = false,
  impactNonce = 0,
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

  const counterRootRef = useRef<THREE.Group>(null);
  const impactTimerRef = useRef(0);
  const lastImpactRef = useRef(impactNonce);

  const bellAssemblyRef = useRef<THREE.Group>(null);
  const bellDomeRef = useRef<THREE.Group>(null);
  const bellPlungerRef = useRef<THREE.Mesh>(null);
  const bellRingPulseRef = useRef(0);

  const lampGroupRef = useRef<THREE.Group>(null);
  const lampSwitchRef = useRef<THREE.Mesh>(null);
  const lampLightRef = useRef<THREE.PointLight>(null);

  const magnifierRef = useRef<THREE.Group>(null);
  const magnifierInspectRef = useRef(0);
  const ticketRef = useRef<THREE.Group>(null);
  const deskLightRef = useRef<THREE.PointLight>(null);
  const letterTrayRef = useRef<THREE.Group>(null);

  useEffect(() => {
    if (impactNonce !== lastImpactRef.current) {
      lastImpactRef.current = impactNonce;
      impactTimerRef.current = 1;
    }
  }, [impactNonce]);

  const plaqueTexture = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");

    if (ctx) {
      ctx.fillStyle = "#5B1E30";
      ctx.fillRect(0, 0, 512, 128);

      ctx.strokeStyle = "#CFA15A";
      ctx.lineWidth = 5;
      ctx.strokeRect(10, 10, 492, 108);

      ctx.strokeStyle = "#DFD1B4";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(18, 18, 476, 92);

      ctx.fillStyle = "#F2E6D0";
      ctx.font = "bold 38px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("LOST & FOUND", 256, 54);

      ctx.fillStyle = "#CFA15A";
      ctx.font = "600 15px sans-serif";
      ctx.fillText("ARCHIVAL PARCELS • INQUIRIES", 256, 92);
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
      ctx.fillStyle = "#EAE0C8";
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = "rgba(125, 41, 67, 0.32)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(28, 16);
      ctx.lineTo(28, 240);
      ctx.stroke();

      ctx.strokeStyle = "rgba(58, 38, 28, 0.34)";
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

    // Physical counter & scattered papers recoil when Impossible Parcel crashes
    if (impactTimerRef.current > 0) {
      impactTimerRef.current = Math.max(0, impactTimerRef.current - delta * 2.1);
      const imp = impactTimerRef.current;
      if (counterRootRef.current) {
        counterRootRef.current.position.y =
          -Math.sin(imp * Math.PI * 2.5) * imp * 0.024;
        counterRootRef.current.rotation.z = Math.sin(imp * 18) * imp * 0.008;
      }
      if (letterTrayRef.current) {
        letterTrayRef.current.position.y =
          1.04 + Math.abs(Math.sin(imp * 10)) * imp * 0.05;
        letterTrayRef.current.rotation.z = Math.sin(imp * 16) * imp * 0.08;
      }
    } else {
      if (counterRootRef.current) {
        counterRootRef.current.position.y = THREE.MathUtils.lerp(
          counterRootRef.current.position.y,
          0,
          Math.min(1, delta * 12),
        );
        counterRootRef.current.rotation.z = THREE.MathUtils.lerp(
          counterRootRef.current.rotation.z,
          0,
          Math.min(1, delta * 12),
        );
      }
      if (letterTrayRef.current) {
        letterTrayRef.current.position.y = THREE.MathUtils.lerp(
          letterTrayRef.current.position.y,
          1.04,
          Math.min(1, delta * 10),
        );
        letterTrayRef.current.rotation.z = THREE.MathUtils.lerp(
          letterTrayRef.current.rotation.z,
          0,
          Math.min(1, delta * 10),
        );
      }
    }

    // Service bell swing & recoil
    if (bellRingPulseRef.current > 0) {
      bellRingPulseRef.current = Math.max(
        0,
        bellRingPulseRef.current - delta * 2.0,
      );
      const pulse = bellRingPulseRef.current;

      if (bellAssemblyRef.current) {
        bellAssemblyRef.current.rotation.z = Math.sin(pulse * 22) * pulse * 0.08;
        bellAssemblyRef.current.position.y =
          1.04 + Math.abs(Math.sin(pulse * 12)) * pulse * 0.015;
      }
      if (bellDomeRef.current) {
        bellDomeRef.current.rotation.z = Math.sin(pulse * 32) * pulse * 0.14;
      }
      if (bellPlungerRef.current) {
        bellPlungerRef.current.position.y =
          0.115 - Math.sin(Math.min(1, pulse * 2.2) * Math.PI) * 0.028;
      }
    }

    // Smooth lamp fade & physical switch throw
    if (lampLightRef.current) {
      const targetIntensity = lampOn
        ? 1.9 + Math.sin(t * 4.5) * 0.06
        : 0;
      lampLightRef.current.intensity = THREE.MathUtils.lerp(
        lampLightRef.current.intensity,
        targetIntensity,
        Math.min(1, delta * 7),
      );
    }
    if (lampSwitchRef.current) {
      lampSwitchRef.current.rotation.z = THREE.MathUtils.lerp(
        lampSwitchRef.current.rotation.z,
        lampOn ? 0.35 : -0.35,
        Math.min(1, delta * 14),
      );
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

    // Delivery ticket slide-out & focused magnifier light
    if (ticketRef.current) {
      const targetTicketZ = ticketDiscovered ? 0.14 : 0.04;
      const targetTicketY = ticketDiscovered ? 0.056 : 0.048;
      ticketRef.current.position.z = THREE.MathUtils.lerp(
        ticketRef.current.position.z,
        targetTicketZ,
        Math.min(1, delta * 7),
      );
      ticketRef.current.position.y = THREE.MathUtils.lerp(
        ticketRef.current.position.y,
        targetTicketY,
        Math.min(1, delta * 7),
      );
    }

    if (deskLightRef.current) {
      const targetDeskLight =
        magnifierInspectRef.current > 0 ? 1.65 : deskHovered ? 0.55 : 0;
      deskLightRef.current.intensity = THREE.MathUtils.lerp(
        deskLightRef.current.intensity,
        targetDeskLight,
        Math.min(1, delta * 8),
      );
    }

    if (magnifierRef.current) {
      if (magnifierInspectRef.current > 0) {
        magnifierInspectRef.current = Math.max(
          0,
          magnifierInspectRef.current - delta * 0.72,
        );
        const k = magnifierInspectRef.current;
        magnifierRef.current.position.set(
          -0.1 + Math.sin(k * Math.PI * 3) * 0.12,
          0.16 + Math.sin(k * Math.PI) * 0.05,
          0.08 + Math.cos(k * Math.PI * 2) * 0.06,
        );
        magnifierRef.current.rotation.set(-0.35, 0.25, Math.sin(k * 8) * 0.16);
      } else {
        const hoverLift = deskHovered ? 0.095 : 0.055;
        magnifierRef.current.position.x = THREE.MathUtils.lerp(
          magnifierRef.current.position.x,
          0.16,
          Math.min(1, delta * 8),
        );
        magnifierRef.current.position.y = THREE.MathUtils.lerp(
          magnifierRef.current.position.y,
          hoverLift + Math.sin(t * 1.9) * 0.008,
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
    <group
      ref={counterRootRef}
      name="reception-counter"
      position={[0, 0, -0.32]}
    >
      {/* Base Plinth */}
      <RoundedBox
        args={[2.72, 0.12, 0.88]}
        radius={0.025}
        smoothness={3}
        position={[0, 0.06, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color="#2C1A13" roughness={0.68} />
      </RoundedBox>

      {/* Main Dark Walnut Counter Cabinet */}
      <RoundedBox
        args={[2.62, 0.84, 0.8]}
        radius={0.025}
        smoothness={3}
        position={[0, 0.54, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial map={walnutTex} roughness={0.54} />
      </RoundedBox>

      {/* Recessed Antique-Parchment & Dark Trim Front Panels */}
      {[-0.82, 0, 0.82].map((panelX) => (
        <group key={panelX} position={[panelX, 0.52, 0.405]}>
          <RoundedBox
            args={[0.68, 0.62, 0.028]}
            radius={0.015}
            smoothness={3}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial color="#CBB99B" roughness={0.78} />
          </RoundedBox>
          <mesh position={[0, 0, 0.015]}>
            <boxGeometry args={[0.56, 0.5, 0.012]} />
            <meshStandardMaterial color="#B5A182" roughness={0.82} />
          </mesh>
        </group>
      ))}

      {/* Front Carved Burgundy & Brass Plaque */}
      <group position={[0, 0.54, 0.432]}>
        <RoundedBox
          args={[1.08, 0.3, 0.032]}
          radius={0.014}
          smoothness={3}
          castShadow
        >
          <meshStandardMaterial color="#2E1B14" roughness={0.5} />
        </RoundedBox>
        <mesh position={[0, 0, 0.018]}>
          <planeGeometry args={[1.0, 0.25]} />
          <meshStandardMaterial map={plaqueTexture} roughness={0.45} />
        </mesh>
      </group>

      {/* Overhanging Polished Walnut Countertop */}
      <RoundedBox
        args={[2.84, 0.1, 1.02]}
        radius={0.032}
        smoothness={4}
        position={[0, 0.99, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          map={walnutTex}
          roughness={0.42}
          metalness={0.06}
        />
      </RoundedBox>

      {/* Aged Brass Counter Edge Trim */}
      <mesh position={[0, 0.945, 0.485]}>
        <boxGeometry args={[2.76, 0.018, 0.02]} />
        <meshStandardMaterial
          color="#CFA15A"
          metalness={0.82}
          roughness={0.26}
        />
      </mesh>

      {/* 1. Interactive Banker's Lamp + Switch + Secret-Ink Postcard */}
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
          color="#F5BA63"
        />

        {/* Secret-Ink Postcard */}
        <group position={[0.16, 0.01, 0.16]} rotation={[0, -0.35, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.18, 0.01, 0.12]} />
            <meshStandardMaterial
              color="#E7DAC1"
              emissive={postcardDiscovered ? "#F5BA63" : "#000000"}
              emissiveIntensity={postcardDiscovered ? 0.55 : 0}
              roughness={0.8}
            />
          </mesh>
          <mesh position={[0, 0.007, 0]}>
            <boxGeometry args={[0.14, 0.004, 0.075]} />
            <meshStandardMaterial
              color={postcardDiscovered ? "#F5BA63" : "#B8A586"}
              emissive={postcardDiscovered ? "#F5BA63" : "#000000"}
              emissiveIntensity={postcardDiscovered ? 0.85 : 0}
            />
          </mesh>
        </group>

        <mesh position={[0, 0.02, 0]} castShadow>
          <cylinderGeometry args={[0.13, 0.15, 0.04, 24]} />
          <meshStandardMaterial
            color="#CFA15A"
            metalness={0.82}
            roughness={0.26}
          />
        </mesh>
        {/* Physical Toggle Switch Lever on Lamp Base */}
        <mesh
          ref={lampSwitchRef}
          position={[0.09, 0.048, 0.06]}
          rotation={[0, 0, 0.35]}
        >
          <cylinderGeometry args={[0.008, 0.01, 0.04, 10]} />
          <meshStandardMaterial
            color="#F2E6D0"
            metalness={0.7}
            roughness={0.25}
          />
        </mesh>
        <mesh position={[0, 0.055, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.11, 0.035, 20]} />
          <meshStandardMaterial
            color="#B88940"
            metalness={0.82}
            roughness={0.28}
          />
        </mesh>
        <mesh position={[-0.02, 0.24, 0]} rotation={[0, 0, 0.1]} castShadow>
          <cylinderGeometry args={[0.018, 0.022, 0.36, 14]} />
          <meshStandardMaterial
            color="#CFA15A"
            metalness={0.82}
            roughness={0.26}
          />
        </mesh>
        <mesh position={[0.04, 0.4, 0]} rotation={[0, 0, -0.75]} castShadow>
          <cylinderGeometry args={[0.016, 0.016, 0.16, 12]} />
          <meshStandardMaterial
            color="#CFA15A"
            metalness={0.82}
            roughness={0.26}
          />
        </mesh>

        <group position={[0.09, 0.39, 0]} rotation={[0, 0, -0.18]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.08, 0.17, 0.15, 20]} />
            <meshStandardMaterial
              color={lampOn ? "#D99A43" : "#6D5234"}
              emissive={lampOn ? "#FFBA52" : "#000000"}
              emissiveIntensity={lampOn ? 0.65 : 0}
              roughness={0.32}
            />
          </mesh>
          <mesh position={[0, -0.04, 0]}>
            <sphereGeometry args={[0.045, 14, 14]} />
            <meshStandardMaterial
              color="#FFF6D6"
              emissive={lampOn ? "#FFD580" : "#2D2116"}
              emissiveIntensity={lampOn ? 1.9 : 0}
            />
          </mesh>
          <pointLight
            ref={lampLightRef}
            position={[0, -0.08, 0.04]}
            intensity={1.9}
            distance={4.0}
            decay={1.8}
            color="#FFCA75"
          />
        </group>

        {lampHovered && (
          <Html
            position={[0.06, 0.64, 0]}
            center
            distanceFactor={5.5}
            zIndexRange={[30, 0]}
            className="pointer-events-none select-none"
          >
            <div className="rounded-lg border border-gold/40 bg-cream/92 px-3 py-1.5 text-center shadow-lg backdrop-blur-md whitespace-nowrap">
              <p className="font-display text-xs font-semibold text-brown">
                Brass Banker&apos;s Lamp
              </p>
              <p className="text-[10px] tracking-wide text-gold">
                {postcardDiscovered
                  ? lampOn
                    ? "Switch lamp off"
                    : "Switch lamp on"
                  : "Toggle switch for secret ink"}
              </p>
            </div>
          </Html>
        )}
      </group>

      {/* 2. Interactive Detective Desk: Open Ledger, Sliding Ticket & Magnifier */}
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
          color="#CFA15A"
        />

        <pointLight
          ref={deskLightRef}
          position={[0, 0.35, 0.08]}
          intensity={0}
          distance={1.6}
          decay={2}
          color="#FFD68A"
        />

        <RoundedBox
          args={[0.56, 0.025, 0.38]}
          radius={0.008}
          smoothness={2}
          position={[0, 0.012, 0]}
          castShadow
        >
          <meshStandardMaterial color="#3B2318" roughness={0.72} />
        </RoundedBox>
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

        {/* Sliding Burgundy Delivery Ticket */}
        <group
          ref={ticketRef}
          position={[-0.1, 0.048, 0.04]}
          rotation={[0, 0.14, 0.04]}
        >
          <mesh castShadow>
            <boxGeometry args={[0.16, 0.008, 0.11]} />
            <meshStandardMaterial
              color="#E7D8BE"
              emissive={deskHovered || ticketDiscovered ? "#F5BA63" : "#000000"}
              emissiveIntensity={deskHovered ? 0.32 : ticketDiscovered ? 0.12 : 0}
              roughness={0.8}
            />
          </mesh>
          <mesh position={[-0.04, 0.006, 0]}>
            <boxGeometry args={[0.045, 0.004, 0.075]} />
            <meshStandardMaterial color="#7D2943" roughness={0.5} />
          </mesh>
        </group>

        {/* Animated Brass Magnifying Glass */}
        <group ref={magnifierRef} position={[0.16, 0.055, 0.12]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.068, 0.012, 10, 24]} />
            <meshStandardMaterial
              color="#CFA15A"
              metalness={0.84}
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
            <meshStandardMaterial color="#3B2318" roughness={0.62} />
          </mesh>
        </group>

        {/* Brass Inkwell & Quill */}
        <group position={[0.38, 0, -0.06]}>
          <mesh position={[0, 0.03, 0]} castShadow>
            <cylinderGeometry args={[0.038, 0.045, 0.06, 16]} />
            <meshStandardMaterial
              color="#CFA15A"
              metalness={0.8}
              roughness={0.28}
            />
          </mesh>
          <mesh position={[0.03, 0.14, -0.02]} rotation={[0.2, 0.1, -0.35]}>
            <coneGeometry args={[0.018, 0.22, 8]} />
            <meshStandardMaterial color="#E7DAC1" roughness={0.65} />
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
            <div className="rounded-lg border border-gold/40 bg-cream/92 px-3 py-1.5 text-center shadow-lg backdrop-blur-md whitespace-nowrap">
              <p className="font-display text-xs font-semibold text-brown">
                Detective Desk Ledger
              </p>
              <p className="text-[10px] tracking-wide text-gold">
                {ticketDiscovered
                  ? "Re-examine delivery ticket"
                  : "Sweep magnifier over ticket"}
              </p>
            </div>
          </Html>
        )}
      </group>

      {/* 3. Interactive Brass Service Bell (Right) */}
      <group
        ref={bellAssemblyRef}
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
          <meshStandardMaterial color="#2E1B13" roughness={0.6} />
        </mesh>
        <group ref={bellDomeRef}>
          <mesh position={[0, 0.03, 0]} castShadow>
            <sphereGeometry
              args={[0.105, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]}
            />
            <meshStandardMaterial
              color="#CFA15A"
              metalness={0.88}
              roughness={0.18}
              emissive="#CFA15A"
              emissiveIntensity={bellHovered ? 0.18 : 0}
            />
          </mesh>
          <mesh ref={bellPlungerRef} position={[0, 0.115, 0]} castShadow>
            <cylinderGeometry args={[0.02, 0.014, 0.038, 14]} />
            <meshStandardMaterial
              color="#EFE4CE"
              metalness={0.78}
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
            <div className="rounded-lg border border-gold/40 bg-cream/92 px-3 py-1.5 text-center shadow-lg backdrop-blur-md whitespace-nowrap">
              <p className="font-display text-xs font-semibold text-brown">
                Brass Service Bell
              </p>
              <p className="text-[10px] tracking-wide text-gold">
                Ring for Inspector Pipkin
              </p>
            </div>
          </Html>
        )}
      </group>

      {/* 4. Wooden Letter Tray & Scattered Archival Papers (Reacts to Impact) */}
      <group
        ref={letterTrayRef}
        position={[1.02, 1.04, -0.22]}
        rotation={[0, -0.18, 0]}
      >
        <RoundedBox
          args={[0.32, 0.045, 0.24]}
          radius={0.01}
          smoothness={2}
          position={[0, 0.022, 0]}
          castShadow
        >
          <meshStandardMaterial color="#482B1E" roughness={0.62} />
        </RoundedBox>
        <mesh position={[0, 0.052, 0]} rotation={[0, 0.06, 0]} castShadow>
          <boxGeometry args={[0.25, 0.018, 0.17]} />
          <meshStandardMaterial color="#E7DAC1" roughness={0.86} />
        </mesh>
        <mesh position={[-0.01, 0.068, 0]} rotation={[0, -0.09, 0]} castShadow>
          <boxGeometry args={[0.24, 0.016, 0.16]} />
          <meshStandardMaterial color="#D5C1A0" roughness={0.86} />
        </mesh>
      </group>
    </group>
  );
}
