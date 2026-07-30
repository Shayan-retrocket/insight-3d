"use client";

import { Billboard, useTexture } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import {
  DoubleSide,
  LinearFilter,
  LinearMipmapLinearFilter,
  SRGBColorSpace,
} from "three";

type Vec3 = [number, number, number];

type TeamCutout = Readonly<{
  name: string;
  image: string;
  position: Vec3;
  height: number;
  aspect: number;
  shadowScale: [number, number];
}>;

const TEAM_CUTOUTS: readonly TeamCutout[] = [
  {
    name: "Shayan A.",
    image: "/people/shayan-a.webp",
    position: [-3.72, 0.22, -1.34],
    height: 1.92,
    aspect: 460 / 882,
    shadowScale: [0.54, 0.22],
  },
  {
    name: "Maya Haddad",
    image: "/people/maya-haddad.webp",
    position: [-3.92, 0.22, 0.54],
    height: 1.82,
    aspect: 517 / 873,
    shadowScale: [0.5, 0.2],
  },
  {
    name: "Nadia Demetriou",
    image: "/people/niko-demetriou.webp",
    position: [-1.34, 0.22, -2.28],
    height: 1.82,
    aspect: 320 / 824,
    shadowScale: [0.48, 0.2],
  },
  {
    name: "Eleni Marinos",
    image: "/people/eleni-marinos.webp",
    position: [0.72, 0.22, -2.4],
    height: 1.86,
    aspect: 373 / 849,
    shadowScale: [0.48, 0.2],
  },
  {
    name: "Theo Constantinou",
    image: "/people/theo-constantinou.webp",
    position: [2.35, 0.22, -2.08],
    height: 1.9,
    aspect: 314 / 867,
    shadowScale: [0.5, 0.2],
  },
  {
    name: "Visiting client",
    image: "/people/visiting-client.webp",
    position: [3.74, 0.22, -0.52],
    height: 1.94,
    aspect: 333 / 879,
    shadowScale: [0.54, 0.22],
  },
] as const;

function PhotographicPerson({
  person,
  compact,
}: {
  person: TeamCutout;
  compact: boolean;
}) {
  const sourceTexture = useTexture(person.image);
  const textureSet = useMemo(
    () => [sourceTexture.clone()],
    [sourceTexture],
  );
  const texture = textureSet[0];
  const gl = useThree((state) => state.gl);
  const height = compact ? person.height * 0.96 : person.height;
  const width = height * person.aspect;

  useEffect(() => {
    textureSet.forEach((cutoutTexture) => {
      cutoutTexture.colorSpace = SRGBColorSpace;
      cutoutTexture.anisotropy = Math.min(
        8,
        gl.capabilities.getMaxAnisotropy(),
      );
      cutoutTexture.minFilter = LinearMipmapLinearFilter;
      cutoutTexture.magFilter = LinearFilter;
      cutoutTexture.needsUpdate = true;
    });

    return () => {
      textureSet.forEach((cutoutTexture) => cutoutTexture.dispose());
    };
  }, [gl, textureSet]);

  return (
    <group position={person.position} name={person.name}>
      <mesh
        position={[0, 0.012, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[person.shadowScale[0], person.shadowScale[1], 1]}
        renderOrder={-1}
      >
        <circleGeometry args={[1, 32]} />
        <meshBasicMaterial
          color="#050706"
          transparent
          opacity={compact ? 0.2 : 0.3}
          depthWrite={false}
        />
      </mesh>

      <Billboard
        follow
        lockX
        lockZ
        position={[0, height / 2, 0]}
      >
        <mesh>
          <planeGeometry args={[width, height]} />
          <meshBasicMaterial
            map={texture}
            transparent
            alphaTest={0.035}
            depthWrite
            side={DoubleSide}
            toneMapped
          />
        </mesh>
      </Billboard>
    </group>
  );
}

export function StudioTeamCutouts({
  compact,
  visible,
}: {
  compact: boolean;
  visible: boolean;
}) {
  return (
    <group visible={visible}>
      {TEAM_CUTOUTS.map((person) => (
        <PhotographicPerson
          key={person.name}
          person={person}
          compact={compact}
        />
      ))}
    </group>
  );
}
