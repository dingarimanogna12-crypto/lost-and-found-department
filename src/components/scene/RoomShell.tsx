"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { RoundedBox } from "@react-three/drei";
import {
  createWalnutTexture,
  createWoodPlankTexture,
  createWovenRugTexture,
} from "@/components/scene/textures";

/**
 * Enclosed cozy miniature diorama room with cream plaster walls, wainscoting,
 * oak plank flooring, woven berry-and-cream rug, ceiling beams, and wall props.
 */
export function RoomShell() {
  const floorTex = useMemo(() => createWoodPlankTexture(), []);
  const walnutTex = useMemo(() => createWalnutTexture(), []);
  const rugTex = useMemo(() => createWovenRugTexture(), []);

  // Left wall with a real circular cutout for the round window at (z = -0.35, y = 2.12)
  const leftWallGeometry = useMemo(() => {
    const wallWidth = 5.2; // z from -2.65 to +2.55
    const wallHeight = 3.8;
    const shape = new THREE.Shape();
    shape.moveTo(-wallWidth / 2, 0);
    shape.lineTo(wallWidth / 2, 0);
    shape.lineTo(wallWidth / 2, wallHeight);
    shape.lineTo(-wallWidth / 2, wallHeight);
    shape.closePath();

    // Window center in local wall coords: after rotation.y = +PI/2, local +x maps to -z.
    // Wall centered at z = -0.05 -> window z = -0.35 => local x = +0.30
    const hole = new THREE.Path();
    hole.absarc(0.3, 2.12, 0.76, 0, Math.PI * 2, true);
    shape.holes.push(hole);

    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: 0.16,
      bevelEnabled: false,
      curveSegments: 48,
    });
    return geom;
  }, []);

  // Brass & cream wall sign texture for the noticeboard header
  const noticeHeaderTex = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#5C4033";
      ctx.fillRect(0, 0, 256, 64);
      ctx.strokeStyle = "#E7A948";
      ctx.lineWidth = 4;
      ctx.strokeRect(4, 4, 248, 56);
      ctx.fillStyle = "#FFF8F1";
      ctx.font = "bold 24px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("LOST LEDGER", 128, 33);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  useEffect(() => {
    return () => {
      floorTex.dispose();
      walnutTex.dispose();
      rugTex.dispose();
      leftWallGeometry.dispose();
      noticeHeaderTex.dispose();
    };
  }, [floorTex, walnutTex, rugTex, leftWallGeometry, noticeHeaderTex]);

  const backSlats = [-2.8, -2.1, -1.4, -0.7, 0, 0.7, 1.4, 2.1, 2.8];
  const sideSlats = [-2.0, -1.3, -0.6, 0.1, 0.8, 1.5, 2.2];
  const rugTassels = Array.from({ length: 13 }, (_, i) => -0.84 + i * 0.14);

  return (
    <group name="room-shell">
      {/* Diorama Wooden Base Plinth */}
      <RoundedBox
        args={[7.05, 0.24, 5.45]}
        radius={0.04}
        smoothness={4}
        position={[0, -0.14, -0.05]}
        receiveShadow
      >
        <meshStandardMaterial color="#4B3328" roughness={0.82} />
      </RoundedBox>

      {/* Hardwood Plank Floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, -0.05]}
        receiveShadow
      >
        <planeGeometry args={[6.8, 5.2]} />
        <meshStandardMaterial
          map={floorTex}
          roughness={0.62}
          metalness={0.04}
        />
      </mesh>

      {/* Cozy Woven Rug in Front of Counter */}
      <group position={[0, 0.012, 0.88]}>
        <RoundedBox
          args={[3.05, 0.022, 1.95]}
          radius={0.01}
          smoothness={3}
          receiveShadow
        >
          <meshStandardMaterial color="#8A3452" roughness={0.94} />
        </RoundedBox>
        <mesh
          position={[0, 0.012, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[3.02, 1.92]} />
          <meshStandardMaterial map={rugTex} roughness={0.94} />
        </mesh>
        {/* Cream Fringe Tassels on Left and Right Edges */}
        {rugTassels.map((zOffset, idx) => (
          <group key={idx}>
            <mesh position={[-1.56, 0, zOffset]} receiveShadow>
              <boxGeometry args={[0.09, 0.012, 0.04]} />
              <meshStandardMaterial color="#FBE7C2" roughness={0.95} />
            </mesh>
            <mesh position={[1.56, 0, zOffset]} receiveShadow>
              <boxGeometry args={[0.09, 0.012, 0.04]} />
              <meshStandardMaterial color="#FBE7C2" roughness={0.95} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Back Wall — Warm Cream Plaster */}
      <mesh position={[0, 1.9, -2.65]} receiveShadow>
        <boxGeometry args={[6.88, 3.8, 0.16]} />
        <meshStandardMaterial color="#FFF4E6" roughness={0.88} />
      </mesh>

      {/* Back Wall Wainscoting & Chair Rail */}
      <group position={[0, 0, -2.56]}>
        <mesh position={[0, 0.48, 0]} receiveShadow>
          <boxGeometry args={[6.72, 0.96, 0.04]} />
          <meshStandardMaterial color="#EBDAC6" roughness={0.78} />
        </mesh>
        {backSlats.map((xPos) => (
          <mesh key={xPos} position={[xPos, 0.48, 0.025]} receiveShadow>
            <boxGeometry args={[0.05, 0.88, 0.02]} />
            <meshStandardMaterial color="#DEC7AE" roughness={0.75} />
          </mesh>
        ))}
        {/* Chair Rail */}
        <RoundedBox
          args={[6.76, 0.08, 0.08]}
          radius={0.02}
          smoothness={3}
          position={[0, 0.98, 0.02]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial map={walnutTex} roughness={0.62} />
        </RoundedBox>
        {/* Baseboard Skirting */}
        <mesh position={[0, 0.08, 0.03]} receiveShadow>
          <boxGeometry args={[6.74, 0.16, 0.06]} />
          <meshStandardMaterial color="#5C4033" roughness={0.7} />
        </mesh>
      </group>

      {/* Left Wall with Circular Window Opening (inner face at x = -3.36) */}
      <group position={[-3.52, 0, -0.05]} rotation={[0, Math.PI / 2, 0]}>
        <mesh geometry={leftWallGeometry} receiveShadow castShadow>
          <meshStandardMaterial color="#FFF2E2" roughness={0.88} />
        </mesh>
      </group>

      {/* Left Wall Wainscoting */}
      <group position={[-3.34, 0, -0.05]}>
        <mesh position={[0, 0.48, 0]} receiveShadow>
          <boxGeometry args={[0.04, 0.96, 5.18]} />
          <meshStandardMaterial color="#EBDAC6" roughness={0.78} />
        </mesh>
        {sideSlats.map((zPos) => (
          <mesh key={zPos} position={[0.025, 0.48, zPos]} receiveShadow>
            <boxGeometry args={[0.02, 0.88, 0.05]} />
            <meshStandardMaterial color="#DEC7AE" roughness={0.75} />
          </mesh>
        ))}
        <RoundedBox
          args={[0.08, 0.08, 5.22]}
          radius={0.02}
          smoothness={3}
          position={[0.02, 0.98, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial map={walnutTex} roughness={0.62} />
        </RoundedBox>
        <mesh position={[0.03, 0.08, 0]} receiveShadow>
          <boxGeometry args={[0.06, 0.16, 5.2]} />
          <meshStandardMaterial color="#5C4033" roughness={0.7} />
        </mesh>
      </group>

      {/* Right Wall — Warm Cream Enclosed Nook Wall */}
      <mesh position={[3.44, 1.9, -0.05]} receiveShadow>
        <boxGeometry args={[0.16, 3.8, 5.2]} />
        <meshStandardMaterial color="#FFF4E6" roughness={0.88} />
      </mesh>
      <group position={[3.34, 0, -0.05]}>
        <mesh position={[0, 0.48, 0]} receiveShadow>
          <boxGeometry args={[0.04, 0.96, 5.18]} />
          <meshStandardMaterial color="#EBDAC6" roughness={0.78} />
        </mesh>
        {sideSlats.map((zPos) => (
          <mesh key={zPos} position={[-0.025, 0.48, zPos]} receiveShadow>
            <boxGeometry args={[0.02, 0.88, 0.05]} />
            <meshStandardMaterial color="#DEC7AE" roughness={0.75} />
          </mesh>
        ))}
        <RoundedBox
          args={[0.08, 0.08, 5.22]}
          radius={0.02}
          smoothness={3}
          position={[-0.02, 0.98, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial map={walnutTex} roughness={0.62} />
        </RoundedBox>
        <mesh position={[-0.03, 0.08, 0]} receiveShadow>
          <boxGeometry args={[0.06, 0.16, 5.2]} />
          <meshStandardMaterial color="#5C4033" roughness={0.7} />
        </mesh>
      </group>

      {/* Overhead Storybook Timber Beams & Crown Trim */}
      <group position={[0, 3.74, 0]}>
        <mesh position={[0, 0, -2.56]} castShadow>
          <boxGeometry args={[6.9, 0.16, 0.18]} />
          <meshStandardMaterial color="#5C4033" roughness={0.72} />
        </mesh>
        <mesh position={[-3.36, 0, -0.05]} castShadow>
          <boxGeometry args={[0.18, 0.16, 5.2]} />
          <meshStandardMaterial color="#5C4033" roughness={0.72} />
        </mesh>
        <mesh position={[3.36, 0, -0.05]} castShadow>
          <boxGeometry args={[0.18, 0.16, 5.2]} />
          <meshStandardMaterial color="#5C4033" roughness={0.72} />
        </mesh>
        {/* Cross Ceiling Rafters for Snug Overhead Framing */}
        <mesh position={[0, -0.02, -1.25]} castShadow>
          <boxGeometry args={[6.68, 0.12, 0.14]} />
          <meshStandardMaterial map={walnutTex} roughness={0.7} />
        </mesh>
        <mesh position={[0, -0.02, 0.85]} castShadow>
          <boxGeometry args={[6.68, 0.12, 0.14]} />
          <meshStandardMaterial map={walnutTex} roughness={0.7} />
        </mesh>
      </group>

      {/* Right Wall Cork Notice Board & Brass Key Rack */}
      <group position={[3.32, 2.05, -0.35]} rotation={[0, -Math.PI / 2, 0]}>
        {/* Wooden Frame */}
        <RoundedBox
          args={[1.42, 1.02, 0.06]}
          radius={0.02}
          smoothness={3}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial map={walnutTex} roughness={0.62} />
        </RoundedBox>
        {/* Cork Backing */}
        <mesh position={[0, -0.04, 0.022]}>
          <boxGeometry args={[1.26, 0.8, 0.03]} />
          <meshStandardMaterial color="#C89B6E" roughness={0.92} />
        </mesh>
        {/* Header Plaque */}
        <mesh position={[0, 0.44, 0.045]}>
          <boxGeometry args={[0.74, 0.18, 0.02]} />
          <meshStandardMaterial map={noticeHeaderTex} roughness={0.5} />
        </mesh>
        {/* Pinned Lost Notes */}
        <group position={[-0.32, 0.12, 0.045]} rotation={[0, 0, 0.08]}>
          <mesh castShadow>
            <boxGeometry args={[0.3, 0.34, 0.01]} />
            <meshStandardMaterial color="#FFF8F1" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.12, 0.012]}>
            <sphereGeometry args={[0.022, 12, 12]} />
            <meshStandardMaterial color="#A34063" roughness={0.4} />
          </mesh>
        </group>
        <group position={[0.08, 0.06, 0.045]} rotation={[0, 0, -0.07]}>
          <mesh castShadow>
            <boxGeometry args={[0.34, 0.28, 0.01]} />
            <meshStandardMaterial color="#FBE7C2" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.1, 0.012]}>
            <sphereGeometry args={[0.022, 12, 12]} />
            <meshStandardMaterial color="#4E7A76" roughness={0.4} />
          </mesh>
        </group>
        <group position={[0.38, -0.18, 0.045]} rotation={[0, 0, 0.11]}>
          <mesh castShadow>
            <boxGeometry args={[0.26, 0.26, 0.01]} />
            <meshStandardMaterial color="#F2C6CE" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.09, 0.012]}>
            <sphereGeometry args={[0.022, 12, 12]} />
            <meshStandardMaterial color="#E7A948" roughness={0.35} />
          </mesh>
        </group>

        {/* Key Hook Rail Below Noticeboard */}
        <group position={[0, -0.7, 0.02]}>
          <RoundedBox
            args={[1.1, 0.14, 0.05]}
            radius={0.015}
            smoothness={3}
            castShadow
          >
            <meshStandardMaterial color="#5C4033" roughness={0.68} />
          </RoundedBox>
          {[-0.36, -0.12, 0.12, 0.36].map((kx, idx) => (
            <group key={kx} position={[kx, 0, 0.04]}>
              <mesh>
                <sphereGeometry args={[0.022, 10, 10]} />
                <meshStandardMaterial
                  color="#D8A24A"
                  metalness={0.78}
                  roughness={0.28}
                />
              </mesh>
              {idx !== 2 && (
                <group position={[0, -0.09, 0.01]} rotation={[0, 0, idx * 0.08]}>
                  <mesh position={[0, 0.04, 0]}>
                    <torusGeometry args={[0.026, 0.007, 8, 16]} />
                    <meshStandardMaterial
                      color="#D8A24A"
                      metalness={0.8}
                      roughness={0.25}
                    />
                  </mesh>
                  <mesh position={[0, -0.02, 0]}>
                    <cylinderGeometry args={[0.007, 0.007, 0.09, 8]} />
                    <meshStandardMaterial
                      color="#D8A24A"
                      metalness={0.8}
                      roughness={0.25}
                    />
                  </mesh>
                </group>
              )}
            </group>
          ))}
        </group>
      </group>
    </group>
  );
}
