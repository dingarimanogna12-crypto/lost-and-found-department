import * as THREE from "three";
import type { PipkinAnimationState } from "@/types/lost-and-found";

export interface PipkinRigRefs {
  root: THREE.Group | null;
  torso: THREE.Group | null;
  head: THREE.Group | null;
  armLeft: THREE.Group | null; // Positioned at x = -0.23 (Pipkin's right / viewer's left)
  armRight: THREE.Group | null; // Positioned at x = +0.23 (Pipkin's left / viewer's right)
  footLeft: THREE.Group | null;
  footRight: THREE.Group | null;
  earLeft: THREE.Group | null;
  earRight: THREE.Group | null;
  browLeft: THREE.Mesh | null;
  browRight: THREE.Mesh | null;
  eyelidLeft: THREE.Mesh | null;
  eyelidRight: THREE.Mesh | null;
  mouthSmile: THREE.Mesh | null;
  mouthJoy: THREE.Mesh | null;
  mouthPuzzled: THREE.Mesh | null;
}

export interface PipkinPoseTargets {
  rootY: number;
  rootRotY: number;
  scaleX: number;
  scaleY: number;
  scaleZ: number;
  torsoScaleY: number;
  torsoRotX: number;
  torsoRotZ: number;
  headY: number;
  headRotX: number;
  headRotY: number;
  headRotZ: number;
  armLeftRotX: number;
  armLeftRotZ: number;
  armRightRotX: number;
  armRightRotZ: number;
  footLeftY: number;
  footRightY: number;
  footLeftRotX: number;
  footRightRotX: number;
  earLeftRotZ: number;
  earRightRotZ: number;
  browLeftY: number;
  browRightY: number;
  browLeftRotZ: number;
  browRightRotZ: number;
  eyelidScaleY: number;
  mouthMode: "smile" | "joy" | "puzzled";
}

function computeNaturalBlink(elapsed: number): number {
  const cycle = elapsed % 3.8;
  if (cycle > 3.64) {
    const blinkProgress = (cycle - 3.64) / 0.16;
    return Math.sin(blinkProgress * Math.PI);
  }
  return 0.04;
}

/**
 * Computes target transforms for Pipkin's 6 animated states cleanly without
 * allocating objects inside the animation loop.
 */
export function computePipkinPose(
  state: PipkinAnimationState,
  elapsed: number,
  baseRotY: number,
  out: PipkinPoseTargets,
): void {
  const blink = computeNaturalBlink(elapsed);
  const breathe = Math.sin(elapsed * 2.1);

  // Neutral baseline
  out.rootY = 0;
  out.rootRotY = baseRotY;
  out.scaleX = 1;
  out.scaleY = 1;
  out.scaleZ = 1;
  out.torsoScaleY = 1 + breathe * 0.018;
  out.torsoRotX = 0;
  out.torsoRotZ = 0;
  out.headY = 0.56 + breathe * 0.008;
  out.headRotX = 0;
  out.headRotY = 0;
  out.headRotZ = 0;
  out.armLeftRotX = 0.06;
  out.armLeftRotZ = -0.22;
  out.armRightRotX = 0.06;
  out.armRightRotZ = 0.22;
  out.footLeftY = 0;
  out.footRightY = 0;
  out.footLeftRotX = 0;
  out.footRightRotX = 0;
  out.earLeftRotZ = 0.22;
  out.earRightRotZ = -0.22;
  out.browLeftY = 0.125;
  out.browRightY = 0.125;
  out.browLeftRotZ = Math.PI / 2 + 0.06;
  out.browRightRotZ = Math.PI / 2 - 0.06;
  out.eyelidScaleY = blink;
  out.mouthMode = "smile";

  switch (state) {
    case "idle": {
      out.headRotY = Math.sin(elapsed * 0.72) * 0.14;
      out.headRotX = Math.sin(elapsed * 1.1) * 0.04;
      out.headRotZ = Math.cos(elapsed * 0.65) * 0.05;
      out.armLeftRotZ = -0.22 - breathe * 0.04;
      out.armRightRotZ = 0.22 + breathe * 0.04;
      out.earLeftRotZ = 0.22 + Math.sin(elapsed * 1.8) * 0.04;
      out.earRightRotZ = -0.22 - Math.sin(elapsed * 1.8 + 0.6) * 0.04;
      break;
    }

    case "welcome": {
      const wave = Math.sin(elapsed * 7.6);
      const bounce = Math.abs(Math.sin(elapsed * 3.8));
      out.rootY = bounce * 0.032;
      out.torsoRotX = 0.06;
      out.torsoRotZ = -0.04;
      out.headRotZ = 0.08 + wave * 0.04;
      out.headRotX = -0.06;
      // Raise viewer-right (+X) arm high to wave warmly
      out.armRightRotX = -0.45;
      out.armRightRotZ = 2.25 + wave * 0.36;
      out.armLeftRotX = -0.15;
      out.armLeftRotZ = -0.38;
      out.earLeftRotZ = 0.32;
      out.earRightRotZ = -0.32;
      out.browLeftY = 0.135;
      out.browRightY = 0.135;
      out.eyelidScaleY = Math.max(blink, 0.22);
      out.mouthMode = "joy";
      break;
    }

    case "thinking": {
      const sway = Math.sin(elapsed * 1.4);
      // Turn slightly back-left toward the parcel shelves
      out.rootRotY = baseRotY - 0.52;
      out.torsoRotX = -0.04;
      out.torsoRotZ = 0.06;
      out.headRotY = -0.18 + sway * 0.06;
      out.headRotX = -0.16; // Tilt gaze upward toward shelf cubbies
      out.headRotZ = 0.2 + sway * 0.04;
      // Bring hand near chin thoughtfully
      out.armRightRotX = -0.92;
      out.armRightRotZ = 1.15;
      out.armLeftRotX = 0.12;
      out.armLeftRotZ = -0.32;
      out.browLeftY = 0.138;
      out.browRightY = 0.12;
      out.browLeftRotZ = Math.PI / 2 + 0.22;
      out.browRightRotZ = Math.PI / 2 - 0.04;
      out.mouthMode = "puzzled";
      break;
    }

    case "excited": {
      const hopPhase = Math.sin(elapsed * 6.8);
      const jump = Math.max(0, hopPhase);
      const squash = jump < 0.12 ? 1 - (0.12 - jump) * 0.65 : 1 + jump * 0.07;
      out.rootY = jump * 0.22;
      out.scaleY = squash;
      out.scaleX = 1 / Math.sqrt(squash);
      out.scaleZ = 1 / Math.sqrt(squash);
      out.torsoRotX = -0.06 + jump * 0.08;
      out.headRotX = -0.1;
      out.headRotZ = Math.sin(elapsed * 6.8) * 0.08;
      // Both arms raised cheerfully
      out.armLeftRotX = -0.35;
      out.armLeftRotZ = -2.05 - jump * 0.25;
      out.armRightRotX = -0.35;
      out.armRightRotZ = 2.05 + jump * 0.25;
      out.footLeftY = jump * 0.03;
      out.footRightY = jump * 0.03;
      out.earLeftRotZ = 0.36;
      out.earRightRotZ = -0.36;
      out.browLeftY = 0.145;
      out.browRightY = 0.145;
      out.eyelidScaleY = 0.02;
      out.mouthMode = "joy";
      break;
    }

    case "confused": {
      const wobble = Math.sin(elapsed * 2.4);
      out.torsoRotZ = -0.07 + wobble * 0.03;
      out.headRotZ = -0.3 + wobble * 0.06;
      out.headRotY = wobble * 0.14;
      out.headRotX = 0.06;
      // Cute shrug with both arms out
      out.armLeftRotX = -0.38;
      out.armLeftRotZ = -0.96 - wobble * 0.08;
      out.armRightRotX = -0.38;
      out.armRightRotZ = 0.96 + wobble * 0.08;
      // Droopy ears & asymmetric puzzled brows
      out.earLeftRotZ = 0.04;
      out.earRightRotZ = -0.04;
      out.browLeftY = 0.14;
      out.browRightY = 0.116;
      out.browLeftRotZ = Math.PI / 2 + 0.28;
      out.browRightRotZ = Math.PI / 2 + 0.22;
      out.mouthMode = "puzzled";
      break;
    }

    case "success": {
      const dance = Math.sin(elapsed * 8.2);
      const bounce = Math.abs(Math.sin(elapsed * 6.2));
      out.rootY = bounce * 0.15;
      out.rootRotY = baseRotY + Math.sin(elapsed * 4.1) * 0.24;
      out.torsoRotZ = Math.sin(elapsed * 4.1) * 0.1;
      out.headRotZ = -Math.sin(elapsed * 4.1) * 0.1;
      out.headRotX = -0.08;
      // Alternating celebratory cheer arms & happy foot taps
      out.armLeftRotX = -0.32;
      out.armLeftRotZ = -2.18 + dance * 0.28;
      out.armRightRotX = -0.32;
      out.armRightRotZ = 2.18 + dance * 0.28;
      out.footLeftY = Math.max(0, dance) * 0.05;
      out.footRightY = Math.max(0, -dance) * 0.05;
      out.footLeftRotX = Math.max(0, dance) * 0.22;
      out.footRightRotX = Math.max(0, -dance) * 0.22;
      out.earLeftRotZ = 0.36;
      out.earRightRotZ = -0.36;
      out.browLeftY = 0.142;
      out.browRightY = 0.142;
      out.eyelidScaleY = Math.max(blink, 0.32);
      out.mouthMode = "joy";
      break;
    }
  }
}

/**
 * Smoothly interpolates Pipkin's bone hierarchy toward the target pose.
 */
export function applyPipkinPoseLerp(
  refs: PipkinRigRefs,
  target: PipkinPoseTargets,
  delta: number,
): void {
  const speed = Math.min(1, delta * 9.5);

  if (refs.root) {
    refs.root.position.y = THREE.MathUtils.lerp(
      refs.root.position.y,
      target.rootY,
      speed,
    );
    refs.root.rotation.y = THREE.MathUtils.lerp(
      refs.root.rotation.y,
      target.rootRotY,
      speed * 0.75,
    );
    refs.root.scale.x = THREE.MathUtils.lerp(
      refs.root.scale.x,
      target.scaleX,
      speed,
    );
    refs.root.scale.y = THREE.MathUtils.lerp(
      refs.root.scale.y,
      target.scaleY,
      speed,
    );
    refs.root.scale.z = THREE.MathUtils.lerp(
      refs.root.scale.z,
      target.scaleZ,
      speed,
    );
  }

  if (refs.torso) {
    refs.torso.scale.y = THREE.MathUtils.lerp(
      refs.torso.scale.y,
      target.torsoScaleY,
      speed,
    );
    refs.torso.rotation.x = THREE.MathUtils.lerp(
      refs.torso.rotation.x,
      target.torsoRotX,
      speed,
    );
    refs.torso.rotation.z = THREE.MathUtils.lerp(
      refs.torso.rotation.z,
      target.torsoRotZ,
      speed,
    );
  }

  if (refs.head) {
    refs.head.position.y = THREE.MathUtils.lerp(
      refs.head.position.y,
      target.headY,
      speed,
    );
    refs.head.rotation.x = THREE.MathUtils.lerp(
      refs.head.rotation.x,
      target.headRotX,
      speed,
    );
    refs.head.rotation.y = THREE.MathUtils.lerp(
      refs.head.rotation.y,
      target.headRotY,
      speed,
    );
    refs.head.rotation.z = THREE.MathUtils.lerp(
      refs.head.rotation.z,
      target.headRotZ,
      speed,
    );
  }

  if (refs.armLeft) {
    refs.armLeft.rotation.x = THREE.MathUtils.lerp(
      refs.armLeft.rotation.x,
      target.armLeftRotX,
      speed,
    );
    refs.armLeft.rotation.z = THREE.MathUtils.lerp(
      refs.armLeft.rotation.z,
      target.armLeftRotZ,
      speed,
    );
  }

  if (refs.armRight) {
    refs.armRight.rotation.x = THREE.MathUtils.lerp(
      refs.armRight.rotation.x,
      target.armRightRotX,
      speed,
    );
    refs.armRight.rotation.z = THREE.MathUtils.lerp(
      refs.armRight.rotation.z,
      target.armRightRotZ,
      speed,
    );
  }

  if (refs.footLeft) {
    refs.footLeft.position.y = THREE.MathUtils.lerp(
      refs.footLeft.position.y,
      target.footLeftY,
      speed,
    );
    refs.footLeft.rotation.x = THREE.MathUtils.lerp(
      refs.footLeft.rotation.x,
      target.footLeftRotX,
      speed,
    );
  }

  if (refs.footRight) {
    refs.footRight.position.y = THREE.MathUtils.lerp(
      refs.footRight.position.y,
      target.footRightY,
      speed,
    );
    refs.footRight.rotation.x = THREE.MathUtils.lerp(
      refs.footRight.rotation.x,
      target.footRightRotX,
      speed,
    );
  }

  if (refs.earLeft) {
    refs.earLeft.rotation.z = THREE.MathUtils.lerp(
      refs.earLeft.rotation.z,
      target.earLeftRotZ,
      speed,
    );
  }

  if (refs.earRight) {
    refs.earRight.rotation.z = THREE.MathUtils.lerp(
      refs.earRight.rotation.z,
      target.earRightRotZ,
      speed,
    );
  }

  if (refs.browLeft) {
    refs.browLeft.position.y = THREE.MathUtils.lerp(
      refs.browLeft.position.y,
      target.browLeftY,
      speed,
    );
    refs.browLeft.rotation.z = THREE.MathUtils.lerp(
      refs.browLeft.rotation.z,
      target.browLeftRotZ,
      speed,
    );
  }

  if (refs.browRight) {
    refs.browRight.position.y = THREE.MathUtils.lerp(
      refs.browRight.position.y,
      target.browRightY,
      speed,
    );
    refs.browRight.rotation.z = THREE.MathUtils.lerp(
      refs.browRight.rotation.z,
      target.browRightRotZ,
      speed,
    );
  }

  if (refs.eyelidLeft) {
    const nextY = THREE.MathUtils.lerp(
      refs.eyelidLeft.scale.y,
      target.eyelidScaleY,
      Math.min(1, delta * 24),
    );
    refs.eyelidLeft.scale.y = nextY;
    refs.eyelidLeft.visible = nextY > 0.09;
  }

  if (refs.eyelidRight) {
    const nextY = THREE.MathUtils.lerp(
      refs.eyelidRight.scale.y,
      target.eyelidScaleY,
      Math.min(1, delta * 24),
    );
    refs.eyelidRight.scale.y = nextY;
    refs.eyelidRight.visible = nextY > 0.09;
  }

  if (refs.mouthSmile) {
    refs.mouthSmile.visible = target.mouthMode === "smile";
  }
  if (refs.mouthJoy) {
    refs.mouthJoy.visible = target.mouthMode === "joy";
  }
  if (refs.mouthPuzzled) {
    refs.mouthPuzzled.visible = target.mouthMode === "puzzled";
  }
}
