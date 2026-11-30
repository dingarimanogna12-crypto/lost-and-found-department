"use client";

import { useEffect, useMemo } from "react";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { createWalnutTexture } from "@/components/scene/textures";
import { ParcelItem } from "@/components/scene/ParcelItem";
import type { LostParcel } from "@/types/lost-and-found";

interface ParcelShelvesProps {
  parcels: LostParcel[];
  selectedParcelId: string | null;
  shelfSurpriseNonce?: number;
  onSelectParcel: (parcel: LostParcel) => void;
}

/**
 * Arched wooden parcel shelving unit behind the reception counter.
 * Houses the six clickable mysterious parcels alongside decorative books and mail.
 */
export function ParcelShelves({
  parcels,
  selectedParcelId,
  shelfSurpriseNonce = 0,
  onSelectParcel,
}: ParcelShelvesProps) {
  const walnutTex = useMemo(() => createWalnutTexture(), []);

  const archGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.56, 0);
    shape.absarc(0, 0, 0.56, Math.PI, 0, true);
    shape.closePath();

    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: 0.44,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
      curveSegments: 28,
    });
    geom.translate(0, 0, -0.22);
    return geom;
  }, []);

  useEffect(() => {
    return () => {
      walnutTex.dispose();
      archGeometry.dispose();
    };
  }, [walnutTex, archGeometry]);

  const shelfHeights = [0.74, 1.4, 2.1, 2.8];
  const dividerX = [-1.76, -0.58, 0.58, 1.76];
  const cubbyPlates = [-1.17, 0, 1.17];

  return (
    <group name="parcel-shelves">
      {/* Recessed Bookcase Backing Panel */}
      <mesh position={[0, 1.42, -2.44]} receiveShadow>
        <boxGeometry args={[3.56, 2.78, 0.06]} />
        <meshStandardMaterial color="#603F30" roughness={0.78} />
      </mesh>

      {/* Base Plinth */}
      <RoundedBox
        args={[3.72, 0.16, 0.56]}
        radius={0.025}
        smoothness={3}
        position={[0, 0.08, -2.2]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color="#4D3226" roughness={0.72} />
      </RoundedBox>

      {/* Horizontal Beveled Shelf Boards */}
      {shelfHeights.map((y) => (
        <RoundedBox
          key={y}
          args={[3.68, 0.065, 0.54]}
          radius={0.015}
          smoothness={3}
          position={[0, y, -2.2]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial map={walnutTex} roughness={0.58} />
        </RoundedBox>
      ))}

      {/* Vertical Cubby Dividers */}
      {dividerX.map((x) => (
        <RoundedBox
          key={x}
          args={[0.075, 2.74, 0.52]}
          radius={0.015}
          smoothness={3}
          position={[x, 1.45, -2.2]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial map={walnutTex} roughness={0.6} />
        </RoundedBox>
      ))}

      {/* Brass Cubby Plates Along Middle & Top Shelves */}
      {[1.4, 2.1].map((shelfY) =>
        cubbyPlates.map((plateX) => (
          <mesh
            key={`${shelfY}-${plateX}`}
            position={[plateX, shelfY, -1.925]}
          >
            <boxGeometry args={[0.16, 0.036, 0.012]} />
            <meshStandardMaterial
              color="#D8A24A"
              metalness={0.75}
              roughness={0.28}
            />
          </mesh>
        )),
      )}

      {/* Decorative Arched Crown Pediment */}
      <group position={[0, 2.86, -2.2]}>
        <RoundedBox
          args={[3.78, 0.09, 0.58]}
          radius={0.02}
          smoothness={3}
          castShadow
        >
          <meshStandardMaterial color="#5C4033" roughness={0.64} />
        </RoundedBox>
        <mesh position={[0, 0.04, 0]} geometry={archGeometry} castShadow>
          <meshStandardMaterial color="#5C4033" roughness={0.64} />
        </mesh>
        {/* Brass Crest Disc */}
        <mesh position={[0, 0.24, 0.23]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.11, 0.11, 0.025, 20]} />
          <meshStandardMaterial
            color="#E7A948"
            metalness={0.76}
            roughness={0.28}
          />
        </mesh>
      </group>

      {/* Scenic Clutter on Lower Shelf (y = 0.77) — Ledgers, Envelopes, Wooden Chest */}
      <group position={[-1.18, 0.77, -2.16]}>
        <RoundedBox
          args={[0.38, 0.075, 0.28]}
          radius={0.012}
          smoothness={3}
          position={[0, 0.038, 0]}
          castShadow
        >
          <meshStandardMaterial color="#7C3C54" roughness={0.72} />
        </RoundedBox>
        <RoundedBox
          args={[0.34, 0.068, 0.25]}
          radius={0.012}
          smoothness={3}
          position={[0.02, 0.11, 0]}
          rotation={[0, 0.12, 0]}
          castShadow
        >
          <meshStandardMaterial color="#4B6E58" roughness={0.72} />
        </RoundedBox>
        <RoundedBox
          args={[0.32, 0.06, 0.24]}
          radius={0.012}
          smoothness={3}
          position={[-0.01, 0.175, 0]}
          rotation={[0, -0.09, 0]}
          castShadow
        >
          <meshStandardMaterial color="#C89B6E" roughness={0.74} />
        </RoundedBox>
      </group>

      {/* Stacked Envelopes in Lower Center Cubby */}
      <group position={[0.04, 0.77, -2.14]}>
        {[0, 0.03, 0.06, 0.09].map((stackY, idx) => (
          <mesh
            key={stackY}
            position={[idx * 0.01 - 0.01, stackY + 0.015, 0]}
            rotation={[0, (idx - 1.5) * 0.08, 0]}
            castShadow
          >
            <boxGeometry args={[0.3, 0.024, 0.21]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? "#FFF8F1" : "#FBE7C2"}
              roughness={0.85}
            />
          </mesh>
        ))}
        {/* Tiny Berry Ribbon Band Around Envelope Stack */}
        <mesh position={[0, 0.06, 0]}>
          <boxGeometry args={[0.04, 0.125, 0.22]} />
          <meshStandardMaterial color="#A34063" roughness={0.45} />
        </mesh>
      </group>

      {/* Upright Storybook Folios in Lower Right Cubby */}
      <group position={[1.15, 0.77, -2.16]}>
        {[
          { x: -0.14, h: 0.42, c: "#A34063" },
          { x: -0.06, h: 0.38, c: "#E7A948" },
          { x: 0.02, h: 0.44, c: "#4E7A76" },
          { x: 0.11, h: 0.36, c: "#7B533D" },
        ].map((book) => (
          <RoundedBox
            key={book.x}
            args={[0.068, book.h, 0.26]}
            radius={0.01}
            smoothness={2}
            position={[book.x, book.h / 2, 0]}
            castShadow
          >
            <meshStandardMaterial color={book.c} roughness={0.68} />
          </RoundedBox>
        ))}
      </group>

      {/* Interactive Clickable Mysterious Parcels */}
      {parcels.map((parcel) => (
        <ParcelItem
          key={parcel.id}
          parcel={parcel}
          isSelected={selectedParcelId === parcel.id}
          wobbleNonce={selectedParcelId === parcel.id ? shelfSurpriseNonce : 0}
          onSelect={onSelectParcel}
        />
      ))}
    </group>
  );
}
