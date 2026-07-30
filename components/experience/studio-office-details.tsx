"use client";

import { Instance, Instances, RoundedBox } from "@react-three/drei";

type Vec3 = [number, number, number];

type StudioDetailProps = {
  compact?: boolean;
  castShadow?: boolean;
  visible?: boolean;
};

const CHAIR_LAYOUT: ReadonlyArray<{
  position: Vec3;
  rotation: number;
}> = [
  { position: [-3.6, 0, -2.58], rotation: 0 },
  { position: [-3.55, 0, 2.48], rotation: Math.PI },
  { position: [-0.8, 0, -2.58], rotation: 0 },
  { position: [1.75, 0, -2.58], rotation: 0 },
  { position: [4.1, 0, -1.15], rotation: Math.PI / 2 },
  { position: [3.55, 0, 2.48], rotation: Math.PI },
] as const;

const PLANT_STEMS: ReadonlyArray<{
  position: Vec3;
  rotation: Vec3;
  scale: number;
}> = [
  { position: [-0.2, 1.24, 0.03], rotation: [0.04, 0, -0.2], scale: 1.15 },
  { position: [0.18, 1.35, 0.05], rotation: [-0.11, 0, 0.18], scale: 1.34 },
  { position: [-0.04, 1.44, -0.08], rotation: [0.19, 0, -0.04], scale: 1.48 },
  { position: [0.3, 1.19, -0.15], rotation: [0.12, 0, 0.3], scale: 1.08 },
  { position: [-0.34, 1.11, -0.13], rotation: [-0.16, 0, -0.31], scale: 0.98 },
] as const;

const PLANT_LEAVES: ReadonlyArray<{
  position: Vec3;
  rotation: Vec3;
  scale: Vec3;
}> = [
  {
    position: [-0.55, 1.48, 0.02],
    rotation: [0.18, -0.35, -0.58],
    scale: [0.2, 0.035, 0.48],
  },
  {
    position: [-0.35, 1.75, -0.14],
    rotation: [-0.25, 0.25, -0.45],
    scale: [0.24, 0.038, 0.55],
  },
  {
    position: [-0.07, 1.94, 0.08],
    rotation: [0.12, 0.7, -0.08],
    scale: [0.23, 0.04, 0.58],
  },
  {
    position: [0.22, 1.84, -0.08],
    rotation: [-0.22, -0.7, 0.24],
    scale: [0.22, 0.036, 0.52],
  },
  {
    position: [0.49, 1.59, 0.06],
    rotation: [0.16, 0.3, 0.62],
    scale: [0.21, 0.035, 0.48],
  },
  {
    position: [0.56, 1.31, -0.18],
    rotation: [-0.3, -0.48, 0.82],
    scale: [0.19, 0.032, 0.44],
  },
  {
    position: [-0.57, 1.22, -0.2],
    rotation: [0.24, 0.55, -0.86],
    scale: [0.18, 0.03, 0.42],
  },
  {
    position: [-0.35, 1.33, 0.3],
    rotation: [-0.52, -0.15, -0.52],
    scale: [0.2, 0.034, 0.48],
  },
  {
    position: [0.13, 1.47, 0.35],
    rotation: [-0.62, 0.18, 0.15],
    scale: [0.22, 0.035, 0.5],
  },
  {
    position: [0.39, 1.15, 0.28],
    rotation: [-0.48, -0.62, 0.58],
    scale: [0.18, 0.03, 0.42],
  },
  {
    position: [-0.2, 2.18, -0.12],
    rotation: [0.15, -0.22, -0.32],
    scale: [0.2, 0.032, 0.48],
  },
  {
    position: [0.2, 2.13, 0.08],
    rotation: [-0.18, 0.4, 0.34],
    scale: [0.19, 0.032, 0.46],
  },
  {
    position: [-0.51, 1.63, 0.35],
    rotation: [-0.38, 0.35, -0.73],
    scale: [0.18, 0.03, 0.43],
  },
  {
    position: [0.53, 1.76, 0.3],
    rotation: [-0.42, -0.4, 0.68],
    scale: [0.19, 0.032, 0.45],
  },
  {
    position: [-0.1, 1.16, -0.46],
    rotation: [0.56, -0.2, -0.05],
    scale: [0.18, 0.03, 0.43],
  },
  {
    position: [0.23, 1.32, -0.42],
    rotation: [0.48, 0.34, 0.31],
    scale: [0.19, 0.032, 0.46],
  },
] as const;

function chairOffset(
  chair: (typeof CHAIR_LAYOUT)[number],
  localX: number,
  localY: number,
  localZ: number,
): Vec3 {
  const cosine = Math.cos(chair.rotation);
  const sine = Math.sin(chair.rotation);

  return [
    chair.position[0] + localX * cosine + localZ * sine,
    localY,
    chair.position[2] - localX * sine + localZ * cosine,
  ];
}

/**
 * Six detailed task chairs aligned with the existing Insight meeting-table layout.
 * This component is intended to replace the simple seat/back instances.
 */
export function DetailedMeetingChairs({
  compact = false,
  castShadow = true,
  visible = true,
}: StudioDetailProps) {
  const shadows = castShadow && !compact;

  return (
    <group visible={visible}>
      <Instances limit={CHAIR_LAYOUT.length} castShadow={shadows}>
        <sphereGeometry args={[1, compact ? 12 : 18, compact ? 8 : 12]} />
        <meshPhysicalMaterial
          color="#333735"
          roughness={0.72}
          sheen={0.38}
          sheenColor="#787b76"
          sheenRoughness={0.88}
        />
        {CHAIR_LAYOUT.map((chair, index) => (
          <Instance
            key={`seat-${index}`}
            position={chairOffset(chair, 0, 0.72, 0)}
            rotation={[0, chair.rotation, 0]}
            scale={[0.39, 0.075, 0.42]}
          />
        ))}
      </Instances>

      <Instances limit={CHAIR_LAYOUT.length} castShadow={shadows}>
        <sphereGeometry args={[1, compact ? 12 : 18, compact ? 8 : 12]} />
        <meshPhysicalMaterial
          color="#3e4340"
          roughness={0.8}
          sheen={0.52}
          sheenColor="#92978f"
          sheenRoughness={0.9}
        />
        {CHAIR_LAYOUT.map((chair, index) => (
          <Instance
            key={`back-${index}`}
            position={chairOffset(chair, 0, 1.23, 0.37)}
            rotation={[0.02, chair.rotation, 0]}
            scale={[0.385, 0.47, 0.064]}
          />
        ))}
      </Instances>

      <Instances limit={CHAIR_LAYOUT.length * 2} castShadow={shadows}>
        <capsuleGeometry args={[0.04, 0.29, 4, 8]} />
        <meshStandardMaterial
          color="#202321"
          roughness={0.34}
          metalness={0.72}
        />
        {CHAIR_LAYOUT.flatMap((chair, chairIndex) =>
          [-1, 1].map((side) => (
            <Instance
              key={`arm-support-${chairIndex}-${side}`}
              position={chairOffset(chair, side * 0.43, 0.94, -0.02)}
              rotation={[0.11, chair.rotation, 0]}
            />
          )),
        )}
      </Instances>

      <Instances limit={CHAIR_LAYOUT.length * 2} castShadow={shadows}>
        <sphereGeometry args={[1, 12, 8]} />
        <meshStandardMaterial color="#252826" roughness={0.68} />
        {CHAIR_LAYOUT.flatMap((chair, chairIndex) =>
          [-1, 1].map((side) => (
            <Instance
              key={`arm-pad-${chairIndex}-${side}`}
              position={chairOffset(chair, side * 0.43, 1.12, -0.09)}
              rotation={[0, chair.rotation, 0]}
              scale={[0.075, 0.045, 0.25]}
            />
          )),
        )}
      </Instances>

      <Instances limit={CHAIR_LAYOUT.length} castShadow={shadows}>
        <cylinderGeometry args={[0.055, 0.07, 0.49, 12]} />
        <meshStandardMaterial
          color="#252927"
          roughness={0.3}
          metalness={0.78}
        />
        {CHAIR_LAYOUT.map((chair, index) => (
          <Instance
            key={`column-${index}`}
            position={chairOffset(chair, 0, 0.4, 0)}
          />
        ))}
      </Instances>

      <Instances limit={CHAIR_LAYOUT.length * 5} castShadow={shadows}>
        <cylinderGeometry args={[0.025, 0.04, 0.38, 8]} />
        <meshStandardMaterial
          color="#292d2b"
          roughness={0.38}
          metalness={0.66}
        />
        {CHAIR_LAYOUT.flatMap((chair, chairIndex) =>
          Array.from({ length: 5 }, (_, spokeIndex) => {
            const angle = chair.rotation + (spokeIndex * Math.PI * 2) / 5;
            const radius = 0.22;
            return (
              <Instance
                key={`spoke-${chairIndex}-${spokeIndex}`}
                position={[
                  chair.position[0] + Math.cos(angle) * radius,
                  0.17,
                  chair.position[2] - Math.sin(angle) * radius,
                ]}
                rotation={[0, angle, Math.PI / 2]}
              />
            );
          }),
        )}
      </Instances>

      {!compact && (
        <Instances limit={CHAIR_LAYOUT.length * 5} castShadow={shadows}>
          <sphereGeometry args={[1, 10, 7]} />
          <meshStandardMaterial
            color="#151817"
            roughness={0.58}
            metalness={0.34}
          />
          {CHAIR_LAYOUT.flatMap((chair, chairIndex) =>
            Array.from({ length: 5 }, (_, casterIndex) => {
              const angle =
                chair.rotation + (casterIndex * Math.PI * 2) / 5;
              return (
                <Instance
                  key={`caster-${chairIndex}-${casterIndex}`}
                  position={[
                    chair.position[0] + Math.cos(angle) * 0.43,
                    0.075,
                    chair.position[2] - Math.sin(angle) * 0.43,
                  ]}
                  rotation={[0, angle, 0]}
                  scale={[0.055, 0.055, 0.075]}
                />
              );
            }),
          )}
        </Instances>
      )}
    </group>
  );
}

function OpenLaptop({
  position,
  rotation,
  compact,
  scale = 1,
}: {
  position: Vec3;
  rotation: number;
  compact: boolean;
  scale?: number;
}) {
  return (
    <group
      position={position}
      rotation={[0, rotation, 0]}
      scale={scale}
    >
      <RoundedBox
        args={[1.03, 0.035, 0.68]}
        radius={0.025}
        smoothness={3}
        castShadow={!compact}
      >
        <meshStandardMaterial
          color="#a9aaa7"
          roughness={0.28}
          metalness={0.72}
        />
      </RoundedBox>
      <RoundedBox
        args={[0.94, 0.008, 0.48]}
        radius={0.018}
        smoothness={3}
        position={[0, 0.023, -0.045]}
      >
        <meshStandardMaterial color="#252826" roughness={0.63} />
      </RoundedBox>
      <RoundedBox
        args={[0.25, 0.009, 0.16]}
        radius={0.018}
        smoothness={3}
        position={[0, 0.03, 0.215]}
      >
        <meshStandardMaterial color="#959792" roughness={0.4} metalness={0.42} />
      </RoundedBox>
      <group position={[0, 0.34, 0.31]} rotation={[-0.16, 0, 0]}>
        <RoundedBox
          args={[1.03, 0.66, 0.035]}
          radius={0.035}
          smoothness={4}
          castShadow={!compact}
        >
          <meshStandardMaterial
            color="#848783"
            roughness={0.28}
            metalness={0.68}
          />
        </RoundedBox>
        <mesh position={[0, 0, -0.022]}>
          <planeGeometry args={[0.92, 0.55]} />
          <meshStandardMaterial
            color="#182022"
            roughness={0.22}
            metalness={0.08}
            emissive="#20383b"
            emissiveIntensity={0.16}
          />
        </mesh>
      </group>
    </group>
  );
}

function CoffeeCup({
  position,
  rotation,
  compact,
}: {
  position: Vec3;
  rotation: number;
  compact: boolean;
}) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh castShadow={!compact}>
        <cylinderGeometry args={[0.1, 0.085, 0.22, compact ? 12 : 20]} />
        <meshPhysicalMaterial
          color="#e0ddd5"
          roughness={0.2}
          clearcoat={0.54}
          clearcoatRoughness={0.14}
        />
      </mesh>
      <mesh position={[0.108, 0.012, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.06, 0.018, 8, compact ? 12 : 18]} />
        <meshPhysicalMaterial
          color="#e0ddd5"
          roughness={0.2}
          clearcoat={0.54}
        />
      </mesh>
      <mesh position={[0, 0.112, 0]}>
        <circleGeometry args={[0.078, 18]} />
        <meshStandardMaterial color="#3d271d" roughness={0.76} />
      </mesh>
    </group>
  );
}

/**
 * Drafting objects designed for a 7.25 × 2.55 meeting table whose top is at y=1.36.
 * The center is already offset to z=-0.25 to match StudioOfficeWorld.
 */
export function StudioTabletopDetails({
  compact = false,
  castShadow = true,
  visible = true,
}: StudioDetailProps) {
  const shadows = castShadow && !compact;

  return (
    <group visible={visible} position={[0, 0, -0.25]}>
      <Instances limit={4} castShadow={shadows} receiveShadow>
        <boxGeometry args={[1, 0.014, 0.7]} />
        <meshPhysicalMaterial
          color="#eeeae0"
          roughness={0.72}
          clearcoat={0.05}
        />
        <Instance
          position={[-2.53, 1.38, 0.56]}
          rotation={[0, 0.16, 0]}
          scale={[1.08, 1, 0.92]}
        />
        <Instance
          position={[-2.25, 1.387, 0.43]}
          rotation={[0, 0.03, 0]}
          scale={[1.04, 1, 0.9]}
        />
        <Instance
          position={[2.45, 1.38, -0.52]}
          rotation={[0, -0.2, 0]}
          scale={[0.92, 1, 0.84]}
        />
        <Instance
          position={[2.68, 1.387, -0.37]}
          rotation={[0, -0.08, 0]}
          scale={[0.86, 1, 0.8]}
        />
      </Instances>

      {!compact && (
        <>
          <Instances limit={18}>
            <boxGeometry args={[0.012, 0.005, 0.5]} />
            <meshStandardMaterial color="#80959a" roughness={0.64} />
            {Array.from({ length: 9 }, (_, index) => (
              <Instance
                key={`plan-a-${index}`}
                position={[-2.62 + index * 0.11, 1.397, 0.5]}
                rotation={[0, 0.16, 0]}
                scale={[1, 1, index % 3 === 0 ? 1 : 0.72]}
              />
            ))}
            {Array.from({ length: 9 }, (_, index) => (
              <Instance
                key={`plan-b-${index}`}
                position={[2.27 + index * 0.09, 1.398, -0.44]}
                rotation={[0, -0.2, 0]}
                scale={[1, 1, index % 4 === 0 ? 0.94 : 0.6]}
              />
            ))}
          </Instances>
          <Instances limit={12}>
            <boxGeometry args={[0.44, 0.005, 0.012]} />
            <meshStandardMaterial color="#9b8171" roughness={0.72} />
            {Array.from({ length: 6 }, (_, index) => (
              <Instance
                key={`section-a-${index}`}
                position={[-2.52, 1.398, 0.23 + index * 0.1]}
                rotation={[0, 0.16, 0]}
                scale={[index % 2 === 0 ? 1 : 0.7, 1, 1]}
              />
            ))}
            {Array.from({ length: 6 }, (_, index) => (
              <Instance
                key={`section-b-${index}`}
                position={[2.57, 1.399, -0.65 + index * 0.09]}
                rotation={[0, -0.2, 0]}
                scale={[index % 2 === 0 ? 0.92 : 0.6, 1, 1]}
              />
            ))}
          </Instances>
        </>
      )}

      <group position={[2.65, 1.49, 0.28]} rotation={[0, 0, Math.PI / 2]}>
        <mesh castShadow={shadows}>
          <cylinderGeometry args={[0.105, 0.105, 1.2, compact ? 12 : 22]} />
          <meshPhysicalMaterial
            color="#ece8df"
            roughness={0.76}
            clearcoat={0.04}
          />
        </mesh>
        <mesh position={[0, 0.603, 0]}>
          <torusGeometry args={[0.09, 0.012, 6, 18]} />
          <meshStandardMaterial color="#cbc5b8" roughness={0.78} />
        </mesh>
      </group>

      <Instances limit={4} castShadow={shadows}>
        <cylinderGeometry args={[0.018, 0.018, 0.62, 10]} />
        <meshStandardMaterial
          color="#313b3d"
          roughness={0.36}
          metalness={0.5}
        />
        <Instance
          position={[-1.22, 1.417, 0.74]}
          rotation={[Math.PI / 2, 0.2, 0.08]}
          color="#253c42"
        />
        <Instance
          position={[-1.06, 1.417, 0.68]}
          rotation={[Math.PI / 2, -0.15, -0.1]}
          color="#805a42"
        />
        <Instance
          position={[1.36, 1.417, -0.72]}
          rotation={[Math.PI / 2, 0.12, -0.12]}
          color="#27383c"
        />
        <Instance
          position={[1.55, 1.417, -0.68]}
          rotation={[Math.PI / 2, -0.2, 0.08]}
          color="#9f803e"
        />
      </Instances>

      <mesh
        position={[1.32, 1.435, 0.73]}
        rotation={[0, 0.28, Math.PI / 2]}
        castShadow={shadows}
      >
        <cylinderGeometry args={[0.07, 0.07, 1.05, 3]} />
        <meshStandardMaterial
          color="#c7b27d"
          roughness={0.45}
          metalness={0.28}
        />
      </mesh>

      <OpenLaptop
        position={[-1.72, 1.415, -0.61]}
        rotation={0.08}
        compact={compact}
      />
      {!compact && (
        <OpenLaptop
          position={[2.92, 1.415, 0.68]}
          rotation={Math.PI + 0.12}
          compact={compact}
          scale={0.72}
        />
      )}

      <CoffeeCup
        position={[-3.13, 1.5, -0.52]}
        rotation={0.24}
        compact={compact}
      />
      <CoffeeCup
        position={[3.12, 1.5, 0.55]}
        rotation={-0.4}
        compact={compact}
      />

      <Instances limit={6} castShadow={shadows}>
        <boxGeometry args={[0.34, 0.035, 0.28]} />
        <meshStandardMaterial roughness={0.66} metalness={0.08} />
        {["#b7aa94", "#75614f", "#9c9b92", "#4f5855", "#d0c4aa", "#74716b"].map(
          (color, index) => (
            <Instance
              key={color}
              position={[
                -0.84 + (index % 3) * 0.42,
                1.405 + index * 0.005,
                0.84 - Math.floor(index / 3) * 0.34,
              ]}
              rotation={[0, -0.18 + index * 0.06, 0]}
              color={color}
            />
          ),
        )}
      </Instances>
    </group>
  );
}

function RefinedShelving({
  compact,
  castShadow,
}: {
  compact: boolean;
  castShadow: boolean;
}) {
  return (
    <group position={[5.22, 0.18, -4.34]}>
      <Instances limit={4} castShadow={castShadow}>
        <boxGeometry args={[0.07, 3.2, 0.58]} />
        <meshStandardMaterial
          color="#2c302e"
          roughness={0.3}
          metalness={0.72}
        />
        <Instance position={[-1.13, 1.62, 0]} />
        <Instance position={[1.13, 1.62, 0]} />
        <Instance position={[-0.38, 1.62, 0]} />
        <Instance position={[0.38, 1.62, 0]} />
      </Instances>
      <Instances limit={4} castShadow={castShadow} receiveShadow>
        <boxGeometry args={[2.36, 0.07, 0.65]} />
        <meshPhysicalMaterial
          color="#785e45"
          roughness={0.48}
          clearcoat={0.12}
          clearcoatRoughness={0.42}
        />
        <Instance position={[0, 0.22, 0]} />
        <Instance position={[0, 1.1, 0]} />
        <Instance position={[0, 2, 0]} />
        <Instance position={[0, 2.9, 0]} />
      </Instances>

      <Instances limit={12} castShadow={castShadow}>
        <boxGeometry args={[0.15, 0.46, 0.37]} />
        <meshStandardMaterial roughness={0.72} />
        {Array.from({ length: compact ? 7 : 12 }, (_, index) => (
          <Instance
            key={`book-${index}`}
            position={[
              -0.96 + (index % 6) * 0.19,
              index < 6 ? 1.37 : 2.27,
              -0.01,
            ]}
            rotation={[0, index % 4 === 3 ? 0.08 : 0, (index % 3 - 1) * 0.018]}
            scale={[0.8 + (index % 3) * 0.1, 0.82 + (index % 4) * 0.05, 1]}
            color={
              ["#b5aa98", "#656c68", "#8d735e", "#d2cec2"][index % 4]
            }
          />
        ))}
      </Instances>

      {!compact && (
        <>
          <Instances limit={5} castShadow={castShadow}>
            <cylinderGeometry args={[0.07, 0.07, 0.48, 12]} />
            <meshStandardMaterial color="#e0dbce" roughness={0.78} />
            {Array.from({ length: 5 }, (_, index) => (
              <Instance
                key={`drawing-roll-${index}`}
                position={[0.2 + index * 0.18, 1.36, 0]}
                rotation={[0, 0, Math.PI / 2]}
              />
            ))}
          </Instances>
          <mesh position={[0.68, 2.25, 0]} castShadow={castShadow}>
            <torusKnotGeometry args={[0.2, 0.055, 72, 10, 2, 3]} />
            <meshStandardMaterial
              color="#9e8a6e"
              roughness={0.42}
              metalness={0.46}
            />
          </mesh>
          <group position={[0.72, 0.67, 0]}>
            <mesh castShadow={castShadow}>
              <cylinderGeometry args={[0.15, 0.18, 0.36, 18]} />
              <meshPhysicalMaterial
                color="#a9a59a"
                roughness={0.22}
                clearcoat={0.6}
              />
            </mesh>
            <mesh position={[0, 0.25, 0]} scale={[0.26, 0.31, 0.26]}>
              <icosahedronGeometry args={[1, 2]} />
              <meshStandardMaterial color="#637062" roughness={0.88} />
            </mesh>
          </group>
        </>
      )}
    </group>
  );
}

function TailoredSofa({
  compact,
  castShadow,
}: {
  compact: boolean;
  castShadow: boolean;
}) {
  return (
    <group position={[-5.12, 0, -3.72]}>
      <RoundedBox
        args={[2.42, 0.42, 1.08]}
        radius={0.13}
        smoothness={5}
        position={[0, 0.45, 0]}
        castShadow={castShadow}
      >
        <meshPhysicalMaterial
          color="#74736d"
          roughness={0.82}
          sheen={0.46}
          sheenColor="#b1ada2"
          sheenRoughness={0.9}
        />
      </RoundedBox>

      <Instances limit={2} castShadow={castShadow}>
        <sphereGeometry args={[1, compact ? 12 : 18, compact ? 8 : 12]} />
        <meshPhysicalMaterial
          color="#85827a"
          roughness={0.86}
          sheen={0.52}
          sheenColor="#bbb6a9"
          sheenRoughness={0.92}
        />
        <Instance position={[-0.58, 0.72, 0.03]} scale={[0.56, 0.12, 0.43]} />
        <Instance position={[0.58, 0.72, 0.03]} scale={[0.56, 0.12, 0.43]} />
      </Instances>

      <Instances limit={2} castShadow={castShadow}>
        <sphereGeometry args={[1, compact ? 12 : 18, compact ? 8 : 12]} />
        <meshPhysicalMaterial
          color="#7e7c75"
          roughness={0.87}
          sheen={0.48}
          sheenColor="#b0aca2"
          sheenRoughness={0.92}
        />
        <Instance
          position={[-0.58, 1.12, -0.39]}
          rotation={[-0.06, 0, 0]}
          scale={[0.56, 0.43, 0.13]}
        />
        <Instance
          position={[0.58, 1.12, -0.39]}
          rotation={[-0.06, 0, 0]}
          scale={[0.56, 0.43, 0.13]}
        />
      </Instances>

      <Instances limit={2} castShadow={castShadow}>
        <sphereGeometry args={[1, 14, 9]} />
        <meshPhysicalMaterial
          color="#706e68"
          roughness={0.86}
          sheen={0.4}
        />
        <Instance position={[-1.12, 0.81, 0]} scale={[0.13, 0.32, 0.5]} />
        <Instance position={[1.12, 0.81, 0]} scale={[0.13, 0.32, 0.5]} />
      </Instances>

      <Instances limit={4} castShadow={castShadow}>
        <cylinderGeometry args={[0.035, 0.045, 0.28, 10]} />
        <meshStandardMaterial
          color="#272a28"
          roughness={0.3}
          metalness={0.78}
        />
        <Instance position={[-0.96, 0.16, -0.38]} rotation={[0, 0, -0.08]} />
        <Instance position={[0.96, 0.16, -0.38]} rotation={[0, 0, 0.08]} />
        <Instance position={[-0.96, 0.16, 0.38]} rotation={[0, 0, -0.08]} />
        <Instance position={[0.96, 0.16, 0.38]} rotation={[0, 0, 0.08]} />
      </Instances>

      {!compact && (
        <>
          <RoundedBox
            args={[0.56, 0.12, 0.56]}
            radius={0.06}
            smoothness={4}
            position={[-0.65, 0.93, 0.13]}
            rotation={[0.06, 0.2, -0.1]}
          >
            <meshPhysicalMaterial
              color="#aa8b69"
              roughness={0.78}
              sheen={0.48}
            />
          </RoundedBox>
          <mesh
            position={[0.62, 0.83, 0.23]}
            rotation={[-0.04, -0.15, 0.03]}
          >
            <boxGeometry args={[0.72, 0.025, 0.62]} />
            <meshPhysicalMaterial
              color="#585f5b"
              roughness={0.9}
              sheen={0.62}
            />
          </mesh>
        </>
      )}
    </group>
  );
}

function ArchitecturalPlant({
  compact,
  castShadow,
}: {
  compact: boolean;
  castShadow: boolean;
}) {
  const visibleLeaves = compact ? PLANT_LEAVES.slice(0, 10) : PLANT_LEAVES;

  return (
    <group position={[-5.35, 0, 2.8]}>
      <mesh position={[0, 0.52, 0]} castShadow={castShadow} receiveShadow>
        <cylinderGeometry args={[0.5, 0.4, 0.9, compact ? 18 : 32]} />
        <meshPhysicalMaterial
          color="#777167"
          roughness={0.28}
          clearcoat={0.68}
          clearcoatRoughness={0.23}
        />
      </mesh>
      <mesh position={[0, 0.97, 0]}>
        <cylinderGeometry args={[0.43, 0.43, 0.035, compact ? 18 : 32]} />
        <meshStandardMaterial color="#322b24" roughness={1} />
      </mesh>

      <Instances limit={PLANT_STEMS.length} castShadow={castShadow}>
        <cylinderGeometry args={[0.018, 0.028, 1, 8]} />
        <meshStandardMaterial color="#435044" roughness={0.86} />
        {PLANT_STEMS.map((stem, index) => (
          <Instance
            key={`stem-${index}`}
            position={stem.position}
            rotation={stem.rotation}
            scale={[1, stem.scale, 1]}
          />
        ))}
      </Instances>

      <Instances limit={visibleLeaves.length} castShadow={castShadow}>
        <sphereGeometry args={[1, compact ? 10 : 14, compact ? 6 : 8]} />
        <meshPhysicalMaterial
          color="#40564a"
          roughness={0.78}
          sheen={0.3}
          sheenColor="#718579"
          sheenRoughness={0.8}
        />
        {visibleLeaves.map((leaf, index) => (
          <Instance
            key={`leaf-${index}`}
            position={leaf.position}
            rotation={leaf.rotation}
            scale={leaf.scale}
            color={
              index % 4 === 0
                ? "#506453"
                : index % 3 === 0
                  ? "#344a3e"
                  : "#40564a"
            }
          />
        ))}
      </Instances>
    </group>
  );
}

/**
 * Refined architectural-studio dressing aligned to the current office shell.
 * It includes a restrained shelving system, tailored sofa and a large indoor plant.
 */
export function StudioRoomDetails({
  compact = false,
  castShadow = true,
  visible = true,
}: StudioDetailProps) {
  const shadows = castShadow && !compact;

  return (
    <group visible={visible}>
      <RefinedShelving compact={compact} castShadow={shadows} />
      <TailoredSofa compact={compact} castShadow={shadows} />
      <ArchitecturalPlant compact={compact} castShadow={shadows} />

      {!compact && (
        <group position={[-3.72, 0, -4.28]}>
          <mesh position={[0, 1.45, 0]} castShadow={shadows}>
            <cylinderGeometry args={[0.018, 0.028, 2.7, 10]} />
            <meshStandardMaterial
              color="#292d2b"
              roughness={0.28}
              metalness={0.78}
            />
          </mesh>
          <mesh
            position={[0, 2.77, 0]}
            rotation={[Math.PI, 0, 0]}
            castShadow={shadows}
          >
            <coneGeometry args={[0.32, 0.42, 24, 1, true]} />
            <meshPhysicalMaterial
              color="#514b42"
              roughness={0.36}
              metalness={0.44}
              clearcoat={0.2}
            />
          </mesh>
          <mesh position={[0, 0.09, 0]}>
            <cylinderGeometry args={[0.32, 0.36, 0.08, 24]} />
            <meshStandardMaterial
              color="#272b29"
              roughness={0.36}
              metalness={0.7}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}
