"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import {
  applyPipkinPoseLerp,
  computePipkinPose,
  type PipkinPoseTargets,
  type PipkinRigRefs,
} from "@/components/scene/pipkinAnimation";
import type {
  CameraFocusPreset,
  PipkinAnimationState,
} from "@/types/lost-and-found";

interface Pipkin3DProps {
  animationState: PipkinAnimationState;
  focusPreset?: CameraFocusPreset;
  isSpeaking?: boolean;
  position?: [number, number, number];
  rotationY?: number;
  onInteract?: () => void;
}

const INITIAL_POSE: PipkinPoseTargets = {
  rootX: 0,
  rootY: 0,
  rootZ: 0,
  rootRotY: -0.34,
  scaleX: 1,
  scaleY: 1,
  scaleZ: 1,
  torsoScaleY: 1,
  torsoRotX: 0,
  torsoRotZ: 0,
  headY: 0.56,
  headRotX: 0,
  headRotY: 0,
  headRotZ: 0,
  capRotX: -0.14,
  capRotZ: -0.1,
  armLeftRotX: 0.06,
  armLeftRotZ: -0.22,
  armRightRotX: 0.06,
  armRightRotZ: 0.22,
  footLeftY: 0,
  footRightY: 0,
  footLeftRotX: 0,
  footRightRotX: 0,
  earLeftRotZ: 0.22,
  earRightRotZ: -0.22,
  eyeTrackX: 0,
  eyeTrackY: 0,
  browLeftY: 0.125,
  browRightY: 0.125,
  browLeftRotZ: Math.PI / 2 + 0.06,
  browRightRotZ: Math.PI / 2 - 0.06,
  eyelidScaleY: 0.04,
  mouthMode: "smile",
};

/**
 * Original stylized 3D mascot Pipkin, the miniature Lost & Found postal investigator.
 */
export function Pipkin3D({
  animationState,
  focusPreset = "overview",
  isSpeaking = false,
  position = [1.74, 0, 0.16],
  rotationY = -0.34,
  onInteract,
}: Pipkin3DProps) {
  const [hovered, setHovered] = useState(false);

  const rootRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const capRef = useRef<THREE.Group>(null);
  const armLeftRef = useRef<THREE.Group>(null);
  const armRightRef = useRef<THREE.Group>(null);
  const footLeftRef = useRef<THREE.Group>(null);
  const footRightRef = useRef<THREE.Group>(null);
  const earLeftRef = useRef<THREE.Group>(null);
  const earRightRef = useRef<THREE.Group>(null);
  const eyeLeftRef = useRef<THREE.Group>(null);
  const eyeRightRef = useRef<THREE.Group>(null);
  const browLeftRef = useRef<THREE.Mesh>(null);
  const browRightRef = useRef<THREE.Mesh>(null);
  const eyelidLeftRef = useRef<THREE.Mesh>(null);
  const eyelidRightRef = useRef<THREE.Mesh>(null);
  const mouthSmileRef = useRef<THREE.Mesh>(null);
  const mouthJoyRef = useRef<THREE.Mesh>(null);
  const mouthPuzzledRef = useRef<THREE.Mesh>(null);

  const poseTargetRef = useRef<PipkinPoseTargets>({ ...INITIAL_POSE });

  // Sculpted organic geometries via LatheGeometry (lightweight & smooth)
  const { headGeo, coatGeo, earGeo } = useMemo(() => {
    // Chubby-cheeked rounded storybook head profile
    const headPoints = [
      new THREE.Vector2(0.0, -0.21),
      new THREE.Vector2(0.11, -0.2),
      new THREE.Vector2(0.21, -0.15),
      new THREE.Vector2(0.255, -0.06),
      new THREE.Vector2(0.258, 0.04),
      new THREE.Vector2(0.23, 0.14),
      new THREE.Vector2(0.165, 0.215),
      new THREE.Vector2(0.08, 0.248),
      new THREE.Vector2(0.0, 0.256),
    ];
    const hGeo = new THREE.LatheGeometry(headPoints, 28);

    // Flared berry-pink miniature postal clerk coat
    const coatPoints = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.215, 0.0),
      new THREE.Vector2(0.228, 0.06),
      new THREE.Vector2(0.218, 0.17),
      new THREE.Vector2(0.19, 0.28),
      new THREE.Vector2(0.15, 0.36),
      new THREE.Vector2(0.105, 0.4),
      new THREE.Vector2(0.0, 0.405),
    ];
    const cGeo = new THREE.LatheGeometry(coatPoints, 26);

    // Soft rounded ear silhouette
    const earPoints = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.048, 0.01),
      new THREE.Vector2(0.072, 0.05),
      new THREE.Vector2(0.068, 0.105),
      new THREE.Vector2(0.042, 0.14),
      new THREE.Vector2(0.0, 0.15),
    ];
    const eGeo = new THREE.LatheGeometry(earPoints, 18);

    return { headGeo: hGeo, coatGeo: cGeo, earGeo: eGeo };
  }, []);

  // Readable enamel PIPKIN chest badge texture
  const nameBadgeTex = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 112;
    const ctx = canvas.getContext("2d");

    if (ctx) {
      ctx.fillStyle = "#FFF8F1";
      ctx.fillRect(0, 0, 256, 112);

      ctx.strokeStyle = "#E7A948";
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, 246, 102);

      ctx.strokeStyle = "#A34063";
      ctx.lineWidth = 4;
      ctx.strokeRect(14, 14, 228, 84);

      ctx.fillStyle = "#5C4033";
      ctx.font = "bold 52px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("PIPKIN", 128, 58);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      headGeo.dispose();
      coatGeo.dispose();
      earGeo.dispose();
      nameBadgeTex.dispose();
      if (typeof document !== "undefined") {
        document.body.style.cursor = "auto";
      }
    };
  }, [headGeo, coatGeo, earGeo, nameBadgeTex]);

  useFrame(({ clock }, delta) => {
    const refs: PipkinRigRefs = {
      root: rootRef.current,
      torso: torsoRef.current,
      head: headRef.current,
      cap: capRef.current,
      armLeft: armLeftRef.current,
      armRight: armRightRef.current,
      footLeft: footLeftRef.current,
      footRight: footRightRef.current,
      earLeft: earLeftRef.current,
      earRight: earRightRef.current,
      eyeLeft: eyeLeftRef.current,
      eyeRight: eyeRightRef.current,
      browLeft: browLeftRef.current,
      browRight: browRightRef.current,
      eyelidLeft: eyelidLeftRef.current,
      eyelidRight: eyelidRightRef.current,
      mouthSmile: mouthSmileRef.current,
      mouthJoy: mouthJoyRef.current,
      mouthPuzzled: mouthPuzzledRef.current,
    };

    computePipkinPose(
      animationState,
      clock.getElapsedTime(),
      rotationY,
      focusPreset,
      isSpeaking,
      poseTargetRef.current,
    );
    applyPipkinPoseLerp(refs, poseTargetRef.current, delta);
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
    onInteract?.();
  }

  return (
    <group position={position} name="pipkin-station">
      {/* Grounded Miniature Clerk Mat */}
      <mesh position={[0, 0.008, 0]} receiveShadow>
        <cylinderGeometry args={[0.36, 0.37, 0.016, 28]} />
        <meshStandardMaterial color="#DFD1B4" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.011, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.29, 0.33, 28]} />
        <meshBasicMaterial color="#7D2943" />
      </mesh>

      {/* Animated Character Root */}
      <group
        ref={rootRef}
        rotation={[0, rotationY, 0]}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
      >
        {/* Tiny Boots / Feet */}
        <group ref={footLeftRef} position={[-0.095, 0, 0.03]}>
          <mesh position={[0, 0.045, 0]} castShadow receiveShadow>
            <capsuleGeometry args={[0.052, 0.035, 8, 14]} />
            <meshStandardMaterial color="#5C4033" roughness={0.62} />
          </mesh>
          <mesh position={[0, 0.038, 0.045]} castShadow>
            <sphereGeometry args={[0.052, 14, 12]} />
            <meshStandardMaterial color="#5C4033" roughness={0.58} />
          </mesh>
        </group>

        <group ref={footRightRef} position={[0.095, 0, 0.03]}>
          <mesh position={[0, 0.045, 0]} castShadow receiveShadow>
            <capsuleGeometry args={[0.052, 0.035, 8, 14]} />
            <meshStandardMaterial color="#5C4033" roughness={0.62} />
          </mesh>
          <mesh position={[0, 0.038, 0.045]} castShadow>
            <sphereGeometry args={[0.052, 14, 12]} />
            <meshStandardMaterial color="#5C4033" roughness={0.58} />
          </mesh>
        </group>

        {/* Torso & Berry-Pink Postal Clerk Coat */}
        <group ref={torsoRef} position={[0, 0.075, 0]}>
          {/* Cream Rounded Belly Core */}
          <mesh position={[0, 0.21, 0]} castShadow receiveShadow>
            <sphereGeometry args={[0.175, 22, 18]} />
            <meshStandardMaterial color="#FFF6E8" roughness={0.64} />
          </mesh>

          {/* Berry-Pink Miniature Postal Clerk Coat */}
          <mesh geometry={coatGeo} castShadow receiveShadow>
            <meshStandardMaterial color="#A34063" roughness={0.68} />
          </mesh>

          {/* Cream Coat Hem Trim */}
          <mesh position={[0, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.212, 0.016, 10, 28]} />
            <meshStandardMaterial color="#FBE7C2" roughness={0.78} />
          </mesh>

          {/* Cream Rounded Collar */}
          <mesh position={[0, 0.385, 0.02]} rotation={[Math.PI / 2 + 0.14, 0, 0]}>
            <torusGeometry args={[0.118, 0.022, 10, 24]} />
            <meshStandardMaterial color="#FFF8F1" roughness={0.72} />
          </mesh>

          {/* Tiny Berry Bowtie */}
          <group position={[0, 0.355, 0.155]}>
            <mesh position={[-0.026, 0, 0]} rotation={[0, 0, 0.25]}>
              <coneGeometry args={[0.022, 0.048, 8]} />
              <meshStandardMaterial color="#832B4A" roughness={0.5} />
            </mesh>
            <mesh position={[0.026, 0, 0]} rotation={[0, 0, -0.25]}>
              <coneGeometry args={[0.022, 0.048, 8]} />
              <meshStandardMaterial color="#832B4A" roughness={0.5} />
            </mesh>
            <mesh>
              <sphereGeometry args={[0.016, 10, 10]} />
              <meshStandardMaterial color="#E7A948" metalness={0.7} roughness={0.28} />
            </mesh>
          </group>

          {/* Two Gleaming Brass Coat Buttons */}
          {[0.24, 0.14].map((btnY) => (
            <mesh key={btnY} position={[0, btnY, 0.205]}>
              <sphereGeometry args={[0.017, 12, 12]} />
              <meshStandardMaterial
                color="#E7A948"
                metalness={0.8}
                roughness={0.24}
              />
            </mesh>
          ))}

          {/* Crossbody Leather Satchel Strap & Mini Mail Pouch */}
          <mesh
            position={[0, 0.22, 0.01]}
            rotation={[0.28, 0, 0.62]}
            castShadow
          >
            <torusGeometry args={[0.195, 0.015, 8, 28]} />
            <meshStandardMaterial color="#5C4033" roughness={0.72} />
          </mesh>
          <group position={[-0.21, 0.1, 0.05]} rotation={[0, -0.3, 0.12]}>
            <mesh castShadow>
              <boxGeometry args={[0.075, 0.11, 0.1]} />
              <meshStandardMaterial color="#6D4A38" roughness={0.7} />
            </mesh>
            <mesh position={[-0.038, 0.015, 0]}>
              <boxGeometry args={[0.01, 0.04, 0.04]} />
              <meshStandardMaterial
                color="#E7A948"
                metalness={0.75}
                roughness={0.28}
              />
            </mesh>
          </group>

          {/* Readable PIPKIN Chest Name Badge */}
          <group position={[0.098, 0.295, 0.182]} rotation={[-0.22, 0.34, 0.06]}>
            <mesh castShadow>
              <boxGeometry args={[0.145, 0.064, 0.014]} />
              <meshStandardMaterial
                color="#E7A948"
                metalness={0.72}
                roughness={0.28}
              />
            </mesh>
            <mesh position={[0, 0, 0.008]}>
              <planeGeometry args={[0.134, 0.054]} />
              <meshStandardMaterial map={nameBadgeTex} roughness={0.45} />
            </mesh>
          </group>

          {/* Left Arm (Viewer's Left, x = -0.22) */}
          <group ref={armLeftRef} position={[-0.205, 0.325, 0.01]}>
            <mesh position={[0, -0.085, 0]} castShadow>
              <capsuleGeometry args={[0.044, 0.11, 8, 14]} />
              <meshStandardMaterial color="#A34063" roughness={0.68} />
            </mesh>
            {/* Cream Cuff */}
            <mesh position={[0, -0.15, 0]}>
              <cylinderGeometry args={[0.048, 0.048, 0.028, 14]} />
              <meshStandardMaterial color="#FFF8F1" roughness={0.74} />
            </mesh>
            {/* Cream Paw/Mitten */}
            <mesh position={[0, -0.19, 0.01]} castShadow>
              <sphereGeometry args={[0.046, 14, 14]} />
              <meshStandardMaterial color="#FFF6E8" roughness={0.62} />
            </mesh>
          </group>

          {/* Right Arm (Viewer's Right, x = +0.22) */}
          <group ref={armRightRef} position={[0.205, 0.325, 0.01]}>
            <mesh position={[0, -0.085, 0]} castShadow>
              <capsuleGeometry args={[0.044, 0.11, 8, 14]} />
              <meshStandardMaterial color="#A34063" roughness={0.68} />
            </mesh>
            {/* Cream Cuff */}
            <mesh position={[0, -0.15, 0]}>
              <cylinderGeometry args={[0.048, 0.048, 0.028, 14]} />
              <meshStandardMaterial color="#FFF8F1" roughness={0.74} />
            </mesh>
            {/* Cream Paw/Mitten */}
            <mesh position={[0, -0.19, 0.01]} castShadow>
              <sphereGeometry args={[0.046, 14, 14]} />
              <meshStandardMaterial color="#FFF6E8" roughness={0.62} />
            </mesh>
          </group>
        </group>

        {/* Sculpted Head & Expressive Face */}
        <group ref={headRef} position={[0, 0.56, 0.02]}>
          <mesh geometry={headGeo} castShadow receiveShadow>
            <meshStandardMaterial color="#FFF6E8" roughness={0.6} />
          </mesh>

          {/* Small Rounded Ears */}
          <group ref={earLeftRef} position={[-0.195, 0.165, -0.01]}>
            <mesh geometry={earGeo} castShadow>
              <meshStandardMaterial color="#FFF6E8" roughness={0.62} />
            </mesh>
            <mesh position={[0, 0.068, 0.032]} scale={[0.62, 0.65, 0.4]}>
              <sphereGeometry args={[0.056, 12, 12]} />
              <meshStandardMaterial color="#E58B9F" roughness={0.75} />
            </mesh>
          </group>

          <group ref={earRightRef} position={[0.195, 0.165, -0.01]}>
            <mesh geometry={earGeo} castShadow>
              <meshStandardMaterial color="#FFF6E8" roughness={0.62} />
            </mesh>
            <mesh position={[0, 0.068, 0.032]} scale={[0.62, 0.65, 0.4]}>
              <sphereGeometry args={[0.056, 12, 12]} />
              <meshStandardMaterial color="#E58B9F" roughness={0.75} />
            </mesh>
          </group>

          {/* Miniature Burgundy Postal Clerk Cap */}
          <group
            ref={capRef}
            position={[0.015, 0.215, -0.01]}
            rotation={[-0.14, 0.06, -0.1]}
          >
            {/* Cap Crown */}
            <mesh position={[0, 0.03, 0]} castShadow>
              <cylinderGeometry args={[0.145, 0.125, 0.09, 24]} />
              <meshStandardMaterial color="#A34063" roughness={0.64} />
            </mesh>
            {/* Cap Top */}
            <mesh position={[0, 0.075, 0]} scale={[1, 0.35, 1]} castShadow>
              <sphereGeometry args={[0.145, 22, 12]} />
              <meshStandardMaterial color="#A34063" roughness={0.64} />
            </mesh>
            {/* Cream Hatband */}
            <mesh position={[0, -0.004, 0]}>
              <cylinderGeometry args={[0.129, 0.127, 0.025, 24]} />
              <meshStandardMaterial color="#FBE7C2" roughness={0.72} />
            </mesh>
            {/* Visor Brim */}
            <mesh
              position={[0, -0.015, 0.115]}
              rotation={[0.25, 0, 0]}
              scale={[1.15, 0.2, 0.8]}
              castShadow
            >
              <cylinderGeometry args={[0.115, 0.115, 0.03, 20]} />
              <meshStandardMaterial color="#5C4033" roughness={0.5} />
            </mesh>
            {/* Brass Postal Emblem Pin */}
            <mesh position={[0, 0.038, 0.132]}>
              <sphereGeometry args={[0.022, 12, 12]} />
              <meshStandardMaterial
                color="#E7A948"
                metalness={0.82}
                roughness={0.22}
              />
            </mesh>
          </group>

          {/* Large Expressive Glossy Eyes with Catchlights & Eye Tracking */}
          {[-0.088, 0.088].map((eyeX, idx) => (
            <group
              key={eyeX}
              ref={idx === 0 ? eyeLeftRef : eyeRightRef}
              position={[eyeX, 0.03, 0.225]}
            >
              {/* Glossy Dark Iris/Pupil */}
              <mesh scale={[0.92, 1.12, 0.72]}>
                <sphereGeometry args={[0.048, 20, 18]} />
                <meshStandardMaterial
                  color="#261815"
                  roughness={0.07}
                  metalness={0.08}
                />
              </mesh>
              {/* Primary Specular Catchlight */}
              <mesh position={[-0.015, 0.019, 0.031]}>
                <sphereGeometry args={[0.013, 10, 10]} />
                <meshBasicMaterial color="#FFFFFF" />
              </mesh>
              {/* Secondary Tiny Catchlight */}
              <mesh position={[0.014, -0.014, 0.032]}>
                <sphereGeometry args={[0.006, 8, 8]} />
                <meshBasicMaterial color="#FFFFFF" />
              </mesh>
              {/* Blinking Upper Eyelid */}
              <mesh
                ref={idx === 0 ? eyelidLeftRef : eyelidRightRef}
                position={[0, 0.028, 0.004]}
                scale={[1.05, 0.04, 0.85]}
              >
                <sphereGeometry args={[0.05, 16, 12]} />
                <meshStandardMaterial color="#FFF6E8" roughness={0.62} />
              </mesh>
            </group>
          ))}

          {/* Expressive Eyebrows */}
          <mesh
            ref={browLeftRef}
            position={[-0.088, 0.125, 0.222]}
            rotation={[0, 0, Math.PI / 2 + 0.06]}
          >
            <capsuleGeometry args={[0.009, 0.042, 6, 10]} />
            <meshStandardMaterial color="#5C4033" roughness={0.68} />
          </mesh>
          <mesh
            ref={browRightRef}
            position={[0.088, 0.125, 0.222]}
            rotation={[0, 0, Math.PI / 2 - 0.06]}
          >
            <capsuleGeometry args={[0.009, 0.042, 6, 10]} />
            <meshStandardMaterial color="#5C4033" roughness={0.68} />
          </mesh>

          {/* Soft Rosy Cheek Blush */}
          {[-0.145, 0.145].map((cheekX) => (
            <mesh
              key={cheekX}
              position={[cheekX, -0.035, 0.205]}
              rotation={[0, cheekX < 0 ? -0.45 : 0.45, 0]}
              scale={[1.3, 0.8, 0.3]}
            >
              <sphereGeometry args={[0.036, 14, 12]} />
              <meshStandardMaterial
                color="#E57F97"
                transparent
                opacity={0.58}
                roughness={0.85}
              />
            </mesh>
          ))}

          {/* Cute Little Button Nose */}
          <mesh position={[0, -0.012, 0.258]} scale={[1.2, 0.9, 0.85]}>
            <sphereGeometry args={[0.02, 12, 12]} />
            <meshStandardMaterial color="#A34063" roughness={0.45} />
          </mesh>

          {/* Expressive Mouth States */}
          {/* Gentle Smile */}
          <mesh
            ref={mouthSmileRef}
            position={[0, -0.056, 0.242]}
            rotation={[0, 0, Math.PI]}
          >
            <torusGeometry args={[0.026, 0.006, 8, 16, Math.PI]} />
            <meshStandardMaterial color="#5C4033" roughness={0.5} />
          </mesh>
          {/* Joyful Open Smile */}
          <mesh
            ref={mouthJoyRef}
            visible={false}
            position={[0, -0.062, 0.242]}
            scale={[1.15, 0.85, 0.5]}
          >
            <sphereGeometry args={[0.026, 14, 12]} />
            <meshStandardMaterial color="#832B4A" roughness={0.45} />
          </mesh>
          {/* Puzzled Little "o" Mouth */}
          <mesh
            ref={mouthPuzzledRef}
            visible={false}
            position={[0.012, -0.062, 0.244]}
          >
            <torusGeometry args={[0.014, 0.0055, 8, 16]} />
            <meshStandardMaterial color="#5C4033" roughness={0.5} />
          </mesh>
        </group>

        {/* Subtle Hover Tooltip */}
        {hovered && (
          <Html
            position={[0, 1.05, 0]}
            center
            distanceFactor={5.5}
            zIndexRange={[30, 0]}
            className="pointer-events-none select-none"
          >
            <div className="rounded-lg border border-gold/40 bg-cream/92 px-3 py-1.5 text-center shadow-lg backdrop-blur-md whitespace-nowrap">
              <p className="font-display text-xs font-semibold text-brown">
                Inspector Pipkin
              </p>
              <p className="text-[10px] tracking-wide text-gold">
                Click to converse
              </p>
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}
