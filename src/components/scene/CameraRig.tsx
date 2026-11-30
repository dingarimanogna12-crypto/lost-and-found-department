"use client";

import { type ComponentRef, useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { CameraFocusPreset } from "@/types/lost-and-found";

export const DEFAULT_CAMERA_POSITION = new THREE.Vector3(1.65, 2.15, 4.65);
export const DEFAULT_CAMERA_TARGET = new THREE.Vector3(0, 1.28, -0.58);

const CAMERA_PRESETS: Record<
  CameraFocusPreset,
  { position: THREE.Vector3; target: THREE.Vector3; lerpSpeed: number }
> = {
  overview: {
    position: DEFAULT_CAMERA_POSITION,
    target: DEFAULT_CAMERA_TARGET,
    lerpSpeed: 4.5,
  },
  "intro-closeup": {
    position: new THREE.Vector3(0.55, 1.54, 1.98),
    target: new THREE.Vector3(-0.35, 1.12, -0.05),
    lerpSpeed: 5.0,
  },
  "intro-push": {
    position: new THREE.Vector3(0.22, 1.44, 1.56),
    target: new THREE.Vector3(-0.46, 1.14, -0.04),
    lerpSpeed: 1.4,
  },
  "intro-pipkin": {
    position: new THREE.Vector3(2.05, 1.62, 2.85),
    target: new THREE.Vector3(1.15, 0.85, 0.04),
    lerpSpeed: 4.2,
  },
  "intro-label": {
    position: new THREE.Vector3(-0.08, 1.55, 1.48),
    target: new THREE.Vector3(-0.55, 1.19, -0.02),
    lerpSpeed: 4.5,
  },
  "final-closeup": {
    position: new THREE.Vector3(0.22, 1.68, 1.85),
    target: new THREE.Vector3(-0.55, 1.28, -0.02),
    lerpSpeed: 3.8,
  },
  "counter-parcel": {
    position: new THREE.Vector3(0.45, 2.0, 3.15),
    target: new THREE.Vector3(-0.35, 1.24, -0.1),
    lerpSpeed: 5.0,
  },
  desk: {
    position: new THREE.Vector3(0.62, 2.18, 3.1),
    target: new THREE.Vector3(0.0, 1.15, -0.22),
    lerpSpeed: 5.0,
  },
  lamp: {
    position: new THREE.Vector3(0.25, 2.02, 3.2),
    target: new THREE.Vector3(-0.92, 1.25, -0.4),
    lerpSpeed: 5.0,
  },
  window: {
    position: new THREE.Vector3(0.15, 2.22, 3.25),
    target: new THREE.Vector3(-2.25, 1.95, -0.35),
    lerpSpeed: 4.8,
  },
  shelves: {
    position: new THREE.Vector3(0.65, 2.22, 3.85),
    target: new THREE.Vector3(0, 1.85, -2.1),
    lerpSpeed: 4.8,
  },
  pipkin: {
    position: new THREE.Vector3(1.85, 1.72, 3.35),
    target: new THREE.Vector3(1.42, 0.78, 0.05),
    lerpSpeed: 4.8,
  },
};

interface CameraRigProps {
  resetSignal: number;
  focusPreset: CameraFocusPreset;
  focusNonce: number;
  introActive?: boolean;
  snapImmediate?: boolean;
}

/**
 * Constrained OrbitControls with smooth scripted cinematic transitions and
 * interactive hotspot focusing.
 */
export function CameraRig({
  resetSignal,
  focusPreset,
  focusNonce,
  introActive = false,
  snapImmediate = false,
}: CameraRigProps) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const { camera } = useThree();
  const isTransitioningRef = useRef(true);
  const targetPosRef = useRef(CAMERA_PRESETS["intro-closeup"].position.clone());
  const targetLookRef = useRef(CAMERA_PRESETS["intro-closeup"].target.clone());
  const lerpSpeedRef = useRef(4.5);
  const lastResetRef = useRef(resetSignal);
  const lastFocusNonceRef = useRef(focusNonce);

  useEffect(() => {
    const preset = CAMERA_PRESETS[focusPreset];
    targetPosRef.current.copy(preset.position);
    targetLookRef.current.copy(preset.target);
    lerpSpeedRef.current = preset.lerpSpeed;

    if (snapImmediate && controlsRef.current) {
      camera.position.copy(preset.position);
      controlsRef.current.target.copy(preset.target);
      controlsRef.current.update();
      isTransitioningRef.current = false;
      return;
    }

    if (focusNonce !== lastFocusNonceRef.current) {
      lastFocusNonceRef.current = focusNonce;
      isTransitioningRef.current = true;
    }
  }, [camera, focusNonce, focusPreset, snapImmediate]);

  useEffect(() => {
    if (resetSignal !== lastResetRef.current) {
      lastResetRef.current = resetSignal;
      targetPosRef.current.copy(DEFAULT_CAMERA_POSITION);
      targetLookRef.current.copy(DEFAULT_CAMERA_TARGET);
      lerpSpeedRef.current = 5.0;
      isTransitioningRef.current = true;
    }
  }, [resetSignal]);

  useFrame((_, delta) => {
    if (!isTransitioningRef.current || !controlsRef.current) return;

    const factor = Math.min(1, delta * lerpSpeedRef.current);
    camera.position.lerp(targetPosRef.current, factor);
    controlsRef.current.target.lerp(targetLookRef.current, factor);
    controlsRef.current.update();

    const posDone = camera.position.distanceTo(targetPosRef.current) < 0.015;
    const targetDone =
      controlsRef.current.target.distanceTo(targetLookRef.current) < 0.015;

    if (posDone && targetDone) {
      camera.position.copy(targetPosRef.current);
      controlsRef.current.target.copy(targetLookRef.current);
      controlsRef.current.update();
      isTransitioningRef.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      target={[
        DEFAULT_CAMERA_TARGET.x,
        DEFAULT_CAMERA_TARGET.y,
        DEFAULT_CAMERA_TARGET.z,
      ]}
      enabled={!introActive}
      enablePan={false}
      enableDamping
      dampingFactor={0.06}
      rotateSpeed={0.55}
      zoomSpeed={0.65}
      minDistance={1.35}
      maxDistance={7.0}
      minAzimuthAngle={-0.68}
      maxAzimuthAngle={0.68}
      minPolarAngle={0.58}
      maxPolarAngle={1.38}
      onStart={() => {
        isTransitioningRef.current = false;
      }}
    />
  );
}
