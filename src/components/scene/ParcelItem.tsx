"use client";

import { useEffect, useRef, useState } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Html, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import {
  type InspectableParcel,
  isGeneratedParcel,
} from "@/types/lost-and-found";

interface ParcelItemProps {
  parcel: InspectableParcel;
  isSelected: boolean;
  isFeatured?: boolean;
  crashNonce?: number;
  wobbleNonce?: number;
  isAnticipating?: boolean;
  isOpened?: boolean;
  onSelect: (parcel: InspectableParcel) => void;
}

/**
 * Interactive stylized parcel with physical drop-and-slide settling, close-up
 * inspection pull, wobble reactions, and staged final unwrap reveal.
 */
export function ParcelItem({
  parcel,
  isSelected,
  isFeatured = false,
  crashNonce = 0,
  wobbleNonce = 0,
  isAnticipating = false,
  isOpened = false,
  onSelect,
}: ParcelItemProps) {
  const groupRef = useRef<THREE.Group>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const revealRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const crashDropRef = useRef(isFeatured ? 1 : 0);
  const lastCrashRef = useRef(crashNonce);
  const wobbleTimerRef = useRef(0);
  const lastWobbleRef = useRef(wobbleNonce);

  useEffect(() => {
    if (crashNonce !== lastCrashRef.current) {
      lastCrashRef.current = crashNonce;
      crashDropRef.current = 1;
    }
  }, [crashNonce]);

  useEffect(() => {
    if (wobbleNonce !== lastWobbleRef.current) {
      lastWobbleRef.current = wobbleNonce;
      wobbleTimerRef.current = 1;
    }
  }, [wobbleNonce]);

  useEffect(() => {
    return () => {
      if (typeof document !== "undefined") {
        document.body.style.cursor = "auto";
      }
    };
  }, []);

  useFrame(({ clock }, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const t = clock.getElapsedTime();

    if (crashDropRef.current > 0) {
      crashDropRef.current = Math.max(0, crashDropRef.current - delta * 1.65);
    }
    if (wobbleTimerRef.current > 0) {
      wobbleTimerRef.current = Math.max(0, wobbleTimerRef.current - delta * 1.4);
    }

    const crashProgress = 1 - crashDropRef.current;
    // Dramatic drop + slide across desk onto velvet cushion
    const crashOffsetY =
      crashDropRef.current > 0
        ? Math.max(
            0,
            Math.pow(crashDropRef.current, 1.65) * 1.35 +
              Math.abs(Math.sin(crashProgress * Math.PI * 2.2)) *
                crashDropRef.current *
                0.1,
          )
        : 0;
    const crashSlideX =
      crashDropRef.current > 0 ? -crashDropRef.current * 0.24 : 0;
    const crashSlideZ =
      crashDropRef.current > 0 ? -crashDropRef.current * 0.14 : 0;

    const anticipationShake = isAnticipating
      ? Math.sin(t * 28) * 0.12
      : 0;

    const wobbleZ =
      wobbleTimerRef.current > 0
        ? Math.sin(wobbleTimerRef.current * 28) * wobbleTimerRef.current * 0.24
        : 0;

    const idleFloat =
      isFeatured && !isOpened && !isAnticipating
        ? Math.sin(t * 1.9) * 0.012
        : 0;
    const targetY =
      (isOpened
        ? parcel.position[1] + 0.18 + Math.sin(t * 2.3) * 0.025
        : isAnticipating
          ? parcel.position[1] + 0.08
          : isSelected
            ? parcel.position[1] + 0.16 + Math.sin(t * 2.2) * 0.024
            : hovered
              ? parcel.position[1] + 0.055
              : parcel.position[1] + idleFloat) + crashOffsetY;

    const targetX = parcel.position[0] + crashSlideX;
    const targetZ =
      (isSelected
        ? parcel.position[2] + (isFeatured ? 0.16 : 0.34)
        : hovered
          ? parcel.position[2] + (isFeatured ? 0.04 : 0.08)
          : parcel.position[2]) + crashSlideZ;

    const targetScale = isOpened
      ? 1.16
      : isAnticipating
        ? 1.08 + Math.sin(t * 20) * 0.03
        : isSelected
          ? 1.18
          : hovered
            ? 1.06
            : 1;

    group.position.x =
      crashDropRef.current > 0
        ? targetX
        : THREE.MathUtils.lerp(group.position.x, targetX, Math.min(1, delta * 8));
    group.position.y =
      crashDropRef.current > 0
        ? targetY
        : THREE.MathUtils.lerp(group.position.y, targetY, Math.min(1, delta * 9));
    group.position.z =
      crashDropRef.current > 0
        ? targetZ
        : THREE.MathUtils.lerp(group.position.z, targetZ, Math.min(1, delta * 8));

    const nextScale = THREE.MathUtils.lerp(
      group.scale.x,
      targetScale,
      Math.min(1, delta * 10),
    );
    group.scale.setScalar(nextScale);

    const targetRotY = isOpened
      ? parcel.rotation[1] + t * 0.75
      : isSelected
        ? parcel.rotation[1] + Math.sin(t * 1.4) * 0.25
        : hovered
          ? parcel.rotation[1] + 0.14
          : parcel.rotation[1];
    group.rotation.y = THREE.MathUtils.lerp(
      group.rotation.y,
      targetRotY,
      Math.min(1, delta * 7),
    );
    group.rotation.z = THREE.MathUtils.lerp(
      group.rotation.z,
      parcel.rotation[2] + wobbleZ + anticipationShake,
      Math.min(1, delta * 14),
    );

    if (haloRef.current) {
      haloRef.current.rotation.z = t * 0.8;
    }

    if (revealRef.current) {
      revealRef.current.position.y = 0.28 + Math.sin(t * 3.4) * 0.035;
      revealRef.current.rotation.y = t * 1.8;
    }
  });

  function handlePointerOver(e: ThreeEvent<PointerEvent>) {
    e.stopPropagation();
    setHovered(true);
    document.body.style.cursor = "pointer";
  }

  function handlePointerOut(e: ThreeEvent<PointerEvent>) {
    e.stopPropagation();
    setHovered(false);
    document.body.style.cursor = "auto";
  }

  function handleClick(e: ThreeEvent<MouseEvent>) {
    e.stopPropagation();
    onSelect(parcel);
  }

  const emissiveGlow = isSelected
    ? 0.24
    : hovered
      ? 0.14
      : isFeatured
        ? 0.08
        : 0;
  const generated = isGeneratedParcel(parcel);

  return (
    <group
      ref={groupRef}
      position={parcel.position}
      rotation={parcel.rotation}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    >
      {/* Subtle Selection / Featured Glow Ring */}
      {(isSelected || hovered || isFeatured) && (
        <mesh
          ref={haloRef}
          position={[0, -0.11, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[0.18, 0.235, 28]} />
          <meshBasicMaterial
            color={isSelected || isFeatured ? "#E7A948" : "#FBE7C2"}
            transparent
            opacity={isSelected ? 0.78 : hovered ? 0.52 : 0.36}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {parcel.variant === "ribbon-box" && (
        <group>
          <RoundedBox
            args={[0.34, 0.28, 0.28]}
            radius={0.03}
            smoothness={4}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              color={parcel.primaryColor}
              roughness={0.55}
              emissive={parcel.primaryColor}
              emissiveIntensity={emissiveGlow}
            />
          </RoundedBox>
          {/* Satin Ribbon Bands */}
          <mesh castShadow>
            <boxGeometry args={[0.352, 0.055, 0.292]} />
            <meshStandardMaterial color={parcel.accentColor} roughness={0.35} />
          </mesh>
          <mesh castShadow>
            <boxGeometry args={[0.055, 0.292, 0.292]} />
            <meshStandardMaterial color={parcel.accentColor} roughness={0.35} />
          </mesh>
          {/* Top Ribbon Bow Loops */}
          <mesh
            position={[-0.04, 0.165, 0]}
            rotation={[0, 0, 0.35]}
            castShadow
          >
            <torusGeometry args={[0.042, 0.015, 8, 18]} />
            <meshStandardMaterial color={parcel.accentColor} roughness={0.35} />
          </mesh>
          <mesh
            position={[0.04, 0.165, 0]}
            rotation={[0, 0, -0.35]}
            castShadow
          >
            <torusGeometry args={[0.042, 0.015, 8, 18]} />
            <meshStandardMaterial color={parcel.accentColor} roughness={0.35} />
          </mesh>
          {/* Front Wax Seal */}
          <mesh position={[0, 0, 0.148]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.036, 0.036, 0.015, 16]} />
            <meshStandardMaterial
              color={parcel.sealColor}
              roughness={0.32}
              metalness={0.3}
            />
          </mesh>
        </group>
      )}

      {parcel.variant === "scroll-tube" && (
        <group>
          {/* Main Cylindrical Tube */}
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.105, 0.105, 0.44, 24]} />
            <meshStandardMaterial
              color={parcel.primaryColor}
              roughness={0.52}
              emissive={parcel.primaryColor}
              emissiveIntensity={emissiveGlow}
            />
          </mesh>
          {/* Brass End Caps */}
          <mesh position={[0, 0.21, 0]} castShadow>
            <cylinderGeometry args={[0.116, 0.116, 0.05, 24]} />
            <meshStandardMaterial
              color={parcel.accentColor}
              metalness={0.72}
              roughness={0.28}
            />
          </mesh>
          <mesh position={[0, -0.21, 0]} castShadow>
            <cylinderGeometry args={[0.116, 0.116, 0.05, 24]} />
            <meshStandardMaterial
              color={parcel.accentColor}
              metalness={0.72}
              roughness={0.28}
            />
          </mesh>
          {/* Linen Cord Ties */}
          <mesh position={[0, 0.07, 0]}>
            <cylinderGeometry args={[0.111, 0.111, 0.025, 20]} />
            <meshStandardMaterial color="#FFF8F1" roughness={0.75} />
          </mesh>
          <mesh position={[0, -0.07, 0]}>
            <cylinderGeometry args={[0.111, 0.111, 0.025, 20]} />
            <meshStandardMaterial color="#FFF8F1" roughness={0.75} />
          </mesh>
          {/* Wax Crest */}
          <mesh position={[0, 0, 0.108]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.032, 0.032, 0.014, 14]} />
            <meshStandardMaterial color={parcel.sealColor} roughness={0.4} />
          </mesh>
        </group>
      )}

      {parcel.variant === "hatbox" && (
        <group>
          {/* Round Box Body */}
          <mesh position={[0, -0.015, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.17, 0.17, 0.24, 28]} />
            <meshStandardMaterial
              color={parcel.primaryColor}
              roughness={0.58}
              emissive={parcel.primaryColor}
              emissiveIntensity={emissiveGlow}
            />
          </mesh>
          {/* Overhanging Lid */}
          <mesh position={[0, 0.095, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.185, 0.185, 0.065, 28]} />
            <meshStandardMaterial
              color={parcel.primaryColor}
              roughness={0.52}
              emissive={parcel.primaryColor}
              emissiveIntensity={emissiveGlow}
            />
          </mesh>
          {/* Berry Ribbon Belly Band */}
          <mesh position={[0, -0.02, 0]}>
            <cylinderGeometry args={[0.175, 0.175, 0.055, 28]} />
            <meshStandardMaterial color={parcel.accentColor} roughness={0.42} />
          </mesh>
          {/* Brass Top Medallion */}
          <mesh position={[0, 0.132, 0]}>
            <cylinderGeometry args={[0.045, 0.045, 0.012, 18]} />
            <meshStandardMaterial
              color="#E7A948"
              metalness={0.72}
              roughness={0.28}
            />
          </mesh>
        </group>
      )}

      {parcel.variant === "twine-satchel" && (
        <group>
          <RoundedBox
            args={[0.38, 0.25, 0.26]}
            radius={0.035}
            smoothness={4}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              color={parcel.primaryColor}
              roughness={0.72}
              emissive={parcel.primaryColor}
              emissiveIntensity={emissiveGlow}
            />
          </RoundedBox>
          {/* Twine Cross Straps */}
          <mesh>
            <boxGeometry args={[0.392, 0.024, 0.272]} />
            <meshStandardMaterial color="#5C4033" roughness={0.85} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.024, 0.262, 0.272]} />
            <meshStandardMaterial color="#5C4033" roughness={0.85} />
          </mesh>
          {/* Cream Address Label */}
          <mesh position={[0.07, 0.03, 0.133]}>
            <boxGeometry args={[0.14, 0.09, 0.008]} />
            <meshStandardMaterial color={parcel.accentColor} roughness={0.82} />
          </mesh>
          {/* Wax Seal */}
          <mesh position={[-0.08, -0.02, 0.136]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.032, 0.032, 0.012, 16]} />
            <meshStandardMaterial color={parcel.sealColor} roughness={0.35} />
          </mesh>
        </group>
      )}

      {parcel.variant === "keepsake-tin" && (
        <group>
          <RoundedBox
            args={[0.32, 0.22, 0.24]}
            radius={0.028}
            smoothness={4}
            position={[0, -0.02, 0]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              color={parcel.primaryColor}
              roughness={0.42}
              metalness={0.18}
              emissive={parcel.primaryColor}
              emissiveIntensity={emissiveGlow}
            />
          </RoundedBox>
          {/* Domed Tin Lid */}
          <RoundedBox
            args={[0.338, 0.08, 0.258]}
            radius={0.025}
            smoothness={4}
            position={[0, 0.1, 0]}
            castShadow
          >
            <meshStandardMaterial
              color={parcel.primaryColor}
              roughness={0.38}
              metalness={0.22}
              emissive={parcel.primaryColor}
              emissiveIntensity={emissiveGlow}
            />
          </RoundedBox>
          {/* Brass Trim Band & Keyhole Clasp */}
          <mesh position={[0, 0.06, 0]}>
            <boxGeometry args={[0.344, 0.022, 0.264]} />
            <meshStandardMaterial
              color={parcel.accentColor}
              metalness={0.78}
              roughness={0.26}
            />
          </mesh>
          <mesh position={[0, 0.045, 0.134]}>
            <boxGeometry args={[0.055, 0.075, 0.016]} />
            <meshStandardMaterial
              color={parcel.accentColor}
              metalness={0.82}
              roughness={0.24}
            />
          </mesh>
        </group>
      )}

      {parcel.variant === "striped-post" && (
        <group>
          <RoundedBox
            args={[0.32, 0.25, 0.26]}
            radius={0.03}
            smoothness={4}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              color={parcel.primaryColor}
              roughness={0.62}
              emissive={parcel.primaryColor}
              emissiveIntensity={emissiveGlow}
            />
          </RoundedBox>
          {/* Berry Post Stripes */}
          {[-0.08, 0.08].map((xOff) => (
            <mesh key={xOff} position={[xOff, 0, 0]}>
              <boxGeometry args={[0.042, 0.256, 0.266]} />
              <meshStandardMaterial
                color={parcel.accentColor}
                roughness={0.5}
              />
            </mesh>
          ))}
          {/* Gold Cord Tie */}
          <mesh>
            <boxGeometry args={[0.33, 0.022, 0.27]} />
            <meshStandardMaterial
              color={parcel.sealColor}
              metalness={0.55}
              roughness={0.35}
            />
          </mesh>
          {/* Hanging Paper Tag */}
          <mesh position={[0.11, -0.04, 0.138]} rotation={[0, 0, -0.22]}>
            <boxGeometry args={[0.075, 0.11, 0.008]} />
            <meshStandardMaterial color="#FFF8F1" roughness={0.85} />
          </mesh>
        </group>
      )}

      {/* Ridiculous Celebratory Contents Floating Out When Case Is Solved */}
      {isOpened && (
        <group ref={revealRef} position={[0, 0.28, 0]} raycast={() => null}>
          {/* Miniature Golden Duck of Eternal Focus */}
          <mesh position={[0, 0, 0]} castShadow>
            <sphereGeometry args={[0.075, 16, 14]} />
            <meshStandardMaterial
              color="#F5C978"
              emissive="#E7A948"
              emissiveIntensity={0.4}
              roughness={0.28}
            />
          </mesh>
          <mesh position={[0, 0.085, 0.035]} castShadow>
            <sphereGeometry args={[0.048, 14, 12]} />
            <meshStandardMaterial
              color="#F5C978"
              emissive="#E7A948"
              emissiveIntensity={0.4}
              roughness={0.28}
            />
          </mesh>
          <mesh position={[0, 0.08, 0.085]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.02, 0.036, 10]} />
            <meshStandardMaterial color="#D96B43" roughness={0.4} />
          </mesh>
          {/* Orbiting Tiny Star */}
          <mesh position={[0.14, 0.06, 0]}>
            <octahedronGeometry args={[0.035, 0]} />
            <meshStandardMaterial
              color="#A34063"
              emissive="#A34063"
              emissiveIntensity={0.65}
            />
          </mesh>
        </group>
      )}

      {/* Hover Tooltip (hidden once selected so it never overlaps inspection card) */}
      {hovered && !isSelected && (
        <Html
          position={[0, 0.34, 0]}
          center
          distanceFactor={5.5}
          zIndexRange={[30, 0]}
          className="pointer-events-none select-none"
        >
          <div className="min-w-[176px] rounded-lg border border-gold/40 bg-cream/92 px-3 py-1.5 text-center shadow-lg backdrop-blur-md">
            <p className="text-[10px] font-medium tracking-wider text-gold uppercase">
              {generated
                ? `${parcel.catalogCode} · ${parcel.originalPath}`
                : `${parcel.catalogCode} · ${parcel.cubbyLabel}`}
            </p>
            <p className="font-display text-xs font-semibold text-brown whitespace-nowrap">
              {parcel.title}
            </p>
            <p className="mt-0.5 text-[10px] text-brown-muted">
              {generated ? "Inspect impossible parcel" : "Inspect shelf curio"}
            </p>
          </div>
        </Html>
      )}
    </group>
  );
}
