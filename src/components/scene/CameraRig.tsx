"use client";

import { type ComponentRef, useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { CameraFocusPreset } from "@/types/lost-and-found";

export const DEFAULT_CAMERA_POSITION = new THREE.Vector3(1.65, 2.2, 4.75);
export const DEFAULT_CAMERA_TARGET = new THREE.Vector3(0, 1.32, -0.65);

const CAMERA_PRESETS: Record<
  CameraFocusPreset,
  { position: THREE.Vector3; target: THREE.Vector3 }
> = {
  overview: {
    position: DEFAULT_CAMERA_POSITION,
    target: DEFAULT_CAMERA_TARGET,
  },
  "counter-parcel": {
    position: new THREE.Vector3(0.45, 2.05, 3.25),
    target: new THREE.Vector3(-0.35, 1.24, -0.1),
  },
  desk: {
    position: new THREE.Vector3(0.65, 2.22, 3.2),
    target: new THREE.Vector3(0.0, 1.15, -0.22),
  },
  lamp: {
    position: new THREE.Vector3(0.25, 2.05, 3.25),
    target: new THREE.Vector3(-0.92, 1.25, -0.4),
  },
  window: {
    position: new THREE.Vector3(0.15, 2.22, 3.25),
    target: new THREE.Vector3(-2.25, 1.95, -0.35),
  },
  shelves: {
    position: new THREE.Vector3(0.65, 2.25, 3.9),
    target: new THREE.Vector3(0, 1.85, -2.1),
  },
  pipkin: {
    position: new THREE.Vector3(1.85, 1.75, 3.35),
    target: new THREE.Vector3(1.42, 0.78, 0.05),
  },
};

interface CameraRigProps {
  resetSignal: number;
  focusPreset: CameraFocusPreset;
  focusNonce: number;
}

/**
 * Constrained OrbitControls allowing gentle rotation, limited zoom, and
 * smooth camera focus transitions when inspecting office hotspots.
 */
export function CameraRig({
  resetSignal,
  focusPreset,
  focusNonce,
}: CameraRigProps) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const { camera } = useThree();
  const isTransitioningRef = useRef(false);
  const targetPosRef = useRef(DEFAULT_CAMERA_POSITION.clone());
  const targetLookRef = useRef(DEFAULT_CAMERA_TARGET.clone());
  const lastResetRef = useRef(resetSignal);
  const lastFocusNonceRef = useRef(focusNonce);

  useEffect(() => {
    if (resetSignal !== lastResetRef.current) {
      lastResetRef.current = resetSignal;
      targetPosRef.current.copy(DEFAULT_CAMERA_POSITION);
      targetLookRef.current.copy(DEFAULT_CAMERA_TARGET);
      isTransitioningRef.current = true;
    }
  }, [resetSignal]);

  useEffect(() => {
    if (focusNonce !== lastFocusNonceRef.current) {
      lastFocusNonceRef.current = focusNonce;
      const preset = CAMERA_PRESETS[focusPreset];
      targetPosRef.current.copy(preset.position);
      targetLookRef.current.copy(preset.target);
      isTransitioningRef.current = true;
    }
  }, [focusNonce, focusPreset]);

  useFrame((_, delta) => {
    if (!isTransitioningRef.current || !controlsRef.current) return;

    const factor = Math.min(1, delta * 5.2);
    camera.position.lerp(targetPosRef.current, factor);
    controlsRef.current.target.lerp(targetLookRef.current, factor);
    controlsRef.current.update();

    const posDone = camera.position.distanceTo(targetPosRef.current) < 0.02;
    const targetDone =
      controlsRef.current.target.distanceTo(targetLookRef.current) < 0.02;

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
      enablePan={false}
      enableDamping
      dampingFactor={0.06}
      rotateSpeed={0.55}
      zoomSpeed={0.65}
      minDistance={2.8}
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
