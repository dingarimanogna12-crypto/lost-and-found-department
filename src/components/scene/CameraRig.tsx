"use client";

import { type ComponentRef, useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";

export const DEFAULT_CAMERA_POSITION = new THREE.Vector3(1.65, 2.2, 4.75);
export const DEFAULT_CAMERA_TARGET = new THREE.Vector3(0, 1.32, -0.65);

interface CameraRigProps {
  resetSignal: number;
}

/**
 * Constrained OrbitControls allowing gentle rotation and limited zoom
 * within the miniature room, plus smooth camera-reset interpolation.
 */
export function CameraRig({ resetSignal }: CameraRigProps) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const { camera } = useThree();
  const isResettingRef = useRef(false);
  const lastSignalRef = useRef(resetSignal);

  useEffect(() => {
    if (resetSignal !== lastSignalRef.current) {
      lastSignalRef.current = resetSignal;
      isResettingRef.current = true;
    }
  }, [resetSignal]);

  useFrame((_, delta) => {
    if (!isResettingRef.current || !controlsRef.current) return;

    const factor = Math.min(1, delta * 5.5);
    camera.position.lerp(DEFAULT_CAMERA_POSITION, factor);
    controlsRef.current.target.lerp(DEFAULT_CAMERA_TARGET, factor);
    controlsRef.current.update();

    const posDone =
      camera.position.distanceTo(DEFAULT_CAMERA_POSITION) < 0.015;
    const targetDone =
      controlsRef.current.target.distanceTo(DEFAULT_CAMERA_TARGET) < 0.015;

    if (posDone && targetDone) {
      camera.position.copy(DEFAULT_CAMERA_POSITION);
      controlsRef.current.target.copy(DEFAULT_CAMERA_TARGET);
      controlsRef.current.update();
      isResettingRef.current = false;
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
      minDistance={3.6}
      maxDistance={7.0}
      minAzimuthAngle={-0.62}
      maxAzimuthAngle={0.62}
      minPolarAngle={0.65}
      maxPolarAngle={1.38}
      onStart={() => {
        isResettingRef.current = false;
      }}
    />
  );
}
