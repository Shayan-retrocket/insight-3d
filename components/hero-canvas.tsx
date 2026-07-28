"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import type { MutableRefObject } from "react";
import { useMemo, useRef } from "react";
import {
  ACESFilmicToneMapping,
  Color,
  DirectionalLight,
  Group,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  SRGBColorSpace,
  Vector3,
} from "three";

type HeroCanvasProps = {
  progress: MutableRefObject<number>;
  paused: boolean;
  active: boolean;
};

type Vec3 = [number, number, number];

const cameraStops = [
  new Vector3(11, 7, 15),
  new Vector3(6.4, 4.5, 10.2),
  new Vector3(1.1, 2.9, 6.3),
  new Vector3(0.15, 1.62, 1.25),
];

const targetStops = [
  new Vector3(0, 1.8, 0),
  new Vector3(0, 1.9, 0),
  new Vector3(0, 1.9, -0.4),
  new Vector3(0.2, 0.78, -2.8),
];

const limestoneTones = ["#d3c8b6", "#cabda9", "#ddd4c4", "#c5b7a1"];

const grasses: Array<{ position: Vec3; rotation: number; height: number }> = [
  { position: [-4.66, 0.2, 2.02], rotation: -0.16, height: 0.72 },
  { position: [-4.44, 0.18, 2.18], rotation: 0.12, height: 0.63 },
  { position: [-4.22, 0.21, 2.02], rotation: -0.08, height: 0.76 },
  { position: [4.62, 0.2, 1.7], rotation: 0.18, height: 0.7 },
  { position: [4.84, 0.17, 1.92], rotation: -0.14, height: 0.58 },
  { position: [5.02, 0.2, 1.68], rotation: 0.08, height: 0.73 },
];

function segmentValue(progress: number, start: number, end: number) {
  return MathUtils.smoothstep(progress, start, end);
}

function interpolateStops(progress: number, stops: Vector3[], output: Vector3) {
  const scaled = Math.min(progress, 0.9999) * (stops.length - 1);
  const index = Math.floor(scaled);
  const local = scaled - index;
  output.lerpVectors(
    stops[index],
    stops[Math.min(index + 1, stops.length - 1)],
    local,
  );
}

function LimestoneWall({
  position,
  width,
  height,
  depth,
}: {
  position: Vec3;
  width: number;
  height: number;
  depth: number;
}) {
  const courseHeight = 0.29;
  const courses = Math.max(1, Math.round(height / courseHeight));

  return (
    <group position={position}>
      {Array.from({ length: courses }, (_, index) => {
        const actualHeight = height / courses;
        const stagger = index % 2 === 0 ? 0 : 0.012;
        return (
          <mesh
            key={index}
            position={[
              stagger,
              -height / 2 + actualHeight / 2 + index * actualHeight,
              0,
            ]}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[width - 0.018, actualHeight - 0.012, depth]} />
            <meshPhysicalMaterial
              color={limestoneTones[index % limestoneTones.length]}
              roughness={0.86 + (index % 3) * 0.025}
              metalness={0}
              clearcoat={0.025}
              clearcoatRoughness={0.9}
            />
          </mesh>
        );
      })}
    </group>
  );
}

function BlackenedFrame({
  position,
  width,
  height,
  mullions = 2,
}: {
  position: Vec3;
  width: number;
  height: number;
  mullions?: number;
}) {
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]} castShadow>
        <boxGeometry args={[width, 0.045, 0.075]} />
        <meshStandardMaterial
          color="#171b1a"
          metalness={0.8}
          roughness={0.27}
        />
      </mesh>
      <mesh position={[0, -height / 2, 0]} castShadow>
        <boxGeometry args={[width, 0.045, 0.075]} />
        <meshStandardMaterial
          color="#171b1a"
          metalness={0.8}
          roughness={0.27}
        />
      </mesh>
      {Array.from({ length: mullions + 1 }, (_, index) => (
        <mesh
          key={index}
          position={[-width / 2 + (width / mullions) * index, 0, 0.005]}
          castShadow
        >
          <boxGeometry args={[0.045, height, 0.075]} />
          <meshStandardMaterial
            color="#171b1a"
            metalness={0.8}
            roughness={0.27}
          />
        </mesh>
      ))}
    </group>
  );
}

function GlazedFacade({
  position,
  width,
  height,
  mullions = 2,
}: {
  position: Vec3;
  width: number;
  height: number;
  mullions?: number;
}) {
  return (
    <group position={position}>
      <mesh receiveShadow>
        <boxGeometry args={[width, height, 0.045]} />
        <meshPhysicalMaterial
          color="#8ba4a0"
          roughness={0.08}
          metalness={0.08}
          transmission={0.34}
          thickness={0.18}
          ior={1.47}
          transparent
          opacity={0.68}
          clearcoat={1}
          clearcoatRoughness={0.08}
        />
      </mesh>
      <BlackenedFrame
        position={[0, 0, 0.045]}
        width={width}
        height={height}
        mullions={mullions}
      />
    </group>
  );
}

function OrnamentalGrass({
  position,
  rotation,
  height,
}: {
  position: Vec3;
  rotation: number;
  height: number;
}) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {[-0.1, -0.05, 0, 0.05, 0.1].map((offset, index) => (
        <mesh
          key={offset}
          position={[offset, height / 2, Math.sin(index) * 0.035]}
          rotation={[0, 0, offset * 1.7]}
          castShadow
        >
          <boxGeometry args={[0.018, height * (0.88 + index * 0.025), 0.01]} />
          <meshStandardMaterial
            color={index % 2 ? "#8a8b6d" : "#74785e"}
            roughness={1}
          />
        </mesh>
      ))}
    </group>
  );
}

function Pool({ water }: { water: MutableRefObject<Mesh | null> }) {
  return (
    <group position={[0, 0, 4.05]}>
      <mesh position={[0, -0.21, 0]} receiveShadow>
        <boxGeometry args={[8.18, 0.26, 3.55]} />
        <meshStandardMaterial color="#657b78" roughness={0.36} />
      </mesh>
      <mesh position={[0, -0.05, -1.82]} receiveShadow castShadow>
        <boxGeometry args={[8.55, 0.18, 0.2]} />
        <meshPhysicalMaterial
          color="#d7cdbc"
          roughness={0.74}
          clearcoat={0.08}
          clearcoatRoughness={0.8}
        />
      </mesh>
      <mesh position={[0, -0.05, 1.82]} receiveShadow castShadow>
        <boxGeometry args={[8.55, 0.18, 0.2]} />
        <meshPhysicalMaterial
          color="#d7cdbc"
          roughness={0.74}
          clearcoat={0.08}
          clearcoatRoughness={0.8}
        />
      </mesh>
      <mesh position={[-4.18, -0.05, 0]} receiveShadow castShadow>
        <boxGeometry args={[0.2, 0.18, 3.45]} />
        <meshPhysicalMaterial color="#cec2ae" roughness={0.76} />
      </mesh>
      <mesh position={[4.18, -0.05, 0]} receiveShadow castShadow>
        <boxGeometry args={[0.2, 0.18, 3.45]} />
        <meshPhysicalMaterial color="#cec2ae" roughness={0.76} />
      </mesh>
      <mesh
        ref={water}
        position={[0, 0.055, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[8.02, 3.34, 24, 10]} />
        <meshPhysicalMaterial
          color="#5f9b98"
          roughness={0.075}
          metalness={0.04}
          transmission={0.22}
          thickness={0.32}
          ior={1.333}
          transparent
          opacity={0.88}
          clearcoat={1}
          clearcoatRoughness={0.04}
        />
      </mesh>
      {[0, 1, 2].map((step) => (
        <mesh
          key={step}
          position={[-3.28 + step * 0.14, -0.02 - step * 0.055, 1.23]}
          receiveShadow
        >
          <boxGeometry args={[1.15 - step * 0.13, 0.08, 0.46]} />
          <meshStandardMaterial color="#aac0b9" roughness={0.42} />
        </mesh>
      ))}
    </group>
  );
}

function Interior({
  livingLight,
}: {
  livingLight: MutableRefObject<MeshStandardMaterial | null>;
}) {
  return (
    <group position={[0.3, 0.1, -0.75]}>
      <mesh position={[0, 0.1, -0.38]} receiveShadow>
        <boxGeometry args={[5.65, 0.08, 3.18]} />
        <meshStandardMaterial color="#8a6c4d" roughness={0.72} />
      </mesh>

      <group position={[-0.86, 0.48, 0.12]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.55, 0.32, 0.86]} />
          <meshPhysicalMaterial
            color="#aa9d8c"
            roughness={0.96}
            sheen={0.25}
            sheenColor="#d7cfc2"
          />
        </mesh>
        <mesh position={[0, 0.37, -0.36]} castShadow>
          <boxGeometry args={[1.55, 0.54, 0.15]} />
          <meshPhysicalMaterial color="#a69a8a" roughness={0.98} sheen={0.28} />
        </mesh>
        {[-0.52, 0.52].map((x) => (
          <mesh key={x} position={[x, 0.15, 0.44]} castShadow>
            <boxGeometry args={[0.08, 0.38, 0.08]} />
            <meshStandardMaterial
              color="#1a1d1b"
              metalness={0.78}
              roughness={0.3}
            />
          </mesh>
        ))}
      </group>

      <group position={[0.72, 0.33, 0.88]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.72, 0.72, 0.09, 48]} />
          <meshPhysicalMaterial
            color="#76583f"
            roughness={0.62}
            clearcoat={0.1}
            clearcoatRoughness={0.72}
          />
        </mesh>
        <mesh position={[0, -0.18, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.15, 0.34, 20]} />
          <meshStandardMaterial
            color="#191c1a"
            metalness={0.76}
            roughness={0.28}
          />
        </mesh>
      </group>

      <LimestoneWall
        position={[-1.34, 1.42, -1.55]}
        width={0.84}
        height={1.74}
        depth={0.08}
      />
      <mesh position={[1.34, 1.42, -1.51]}>
        <boxGeometry args={[0.78, 1.68, 0.045]} />
        <meshStandardMaterial
          ref={livingLight}
          color="#7e5c3d"
          emissive="#efae63"
          emissiveIntensity={0.22}
          roughness={0.54}
        />
      </mesh>
      <mesh position={[0, 1.36, -1.53]}>
        <boxGeometry args={[1.62, 1.2, 0.04]} />
        <meshPhysicalMaterial
          color="#6c8986"
          transparent
          opacity={0.48}
          roughness={0.09}
          metalness={0.08}
          clearcoat={1}
        />
      </mesh>

      {[-0.62, 0.62].map((x) => (
        <group key={x} position={[x, 1.76, -0.12]}>
          <mesh position={[0, 0.32, 0]} castShadow>
            <cylinderGeometry args={[0.008, 0.008, 0.64, 8]} />
            <meshStandardMaterial color="#242723" metalness={0.8} />
          </mesh>
          <mesh position={[0, -0.01, 0]} castShadow>
            <cylinderGeometry args={[0.1, 0.2, 0.18, 24]} />
            <meshStandardMaterial
              color="#2c2d28"
              metalness={0.72}
              roughness={0.32}
              emissive="#ffc987"
              emissiveIntensity={0.22}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Villa({
  progress,
  paused,
}: {
  progress: MutableRefObject<number>;
  paused: boolean;
}) {
  const root = useRef<Group>(null);
  const upper = useRef<Group>(null);
  const leftFacade = useRef<Group>(null);
  const rightFacade = useRef<Group>(null);
  const livingLight = useRef<MeshStandardMaterial>(null);
  const water = useRef<Mesh>(null);
  const current = useRef(0);

  useFrame((state, delta) => {
    current.current = MathUtils.damp(
      current.current,
      progress.current,
      6.5,
      Math.min(delta, 0.05),
    );
    const p = current.current;
    const reveal = segmentValue(p, 0.42, 0.68);
    const settle = segmentValue(p, 0.72, 0.96);

    if (root.current) {
      root.current.rotation.y = MathUtils.lerp(
        -0.16,
        0,
        segmentValue(p, 0, 0.45),
      );
      root.current.position.y = MathUtils.lerp(
        -0.28,
        0,
        segmentValue(p, 0, 0.22),
      );
    }
    if (upper.current) {
      upper.current.position.y = Math.sin(reveal * Math.PI) * 0.48;
      upper.current.position.x = Math.sin(reveal * Math.PI) * -0.1;
    }
    if (leftFacade.current) {
      leftFacade.current.position.x = MathUtils.lerp(0, -2.4, reveal);
      leftFacade.current.rotation.y = MathUtils.lerp(0, -0.16, reveal);
    }
    if (rightFacade.current) {
      rightFacade.current.position.x = MathUtils.lerp(0, 2.4, reveal);
      rightFacade.current.rotation.y = MathUtils.lerp(0, 0.16, reveal);
    }
    if (livingLight.current) {
      livingLight.current.emissiveIntensity = MathUtils.lerp(
        0.22,
        1.85,
        settle,
      );
    }
    if (water.current && !paused) {
      water.current.position.y =
        0.055 + Math.sin(state.clock.elapsedTime * 0.62) * 0.008;
      water.current.rotation.z =
        Math.sin(state.clock.elapsedTime * 0.18) * 0.002;
    }
  });

  return (
    <group ref={root}>
      <mesh position={[0, -0.23, 0]} receiveShadow>
        <boxGeometry args={[9.72, 0.4, 6.9]} />
        <meshPhysicalMaterial
          color="#aea594"
          roughness={0.9}
          clearcoat={0.025}
        />
      </mesh>

      <mesh position={[0, 0.02, 1.2]} receiveShadow>
        <boxGeometry args={[9.28, 0.14, 3.96]} />
        <meshPhysicalMaterial color="#d9d0c1" roughness={0.82} />
      </mesh>

      {[-3.56, -1.78, 0, 1.78, 3.56].map((x) => (
        <mesh key={x} position={[x, 0.105, 2.98]} receiveShadow>
          <boxGeometry args={[0.025, 0.018, 3.38]} />
          <meshStandardMaterial color="#b8ad9b" roughness={1} />
        </mesh>
      ))}

      <group ref={upper}>
        <mesh position={[0.15, 2.25, -0.45]} castShadow receiveShadow>
          <boxGeometry args={[8.72, 0.24, 5.1]} />
          <meshPhysicalMaterial
            color="#d5ccbd"
            roughness={0.8}
            clearcoat={0.025}
          />
        </mesh>
        <mesh position={[0.15, 2.12, 1.86]} castShadow>
          <boxGeometry args={[8.65, 0.095, 0.14]} />
          <meshStandardMaterial
            color="#171b1a"
            metalness={0.78}
            roughness={0.3}
          />
        </mesh>

        <LimestoneWall
          position={[-3.35, 1.17, -0.55]}
          width={1.05}
          height={2.04}
          depth={4.58}
        />
        <LimestoneWall
          position={[3.38, 1.17, -0.55]}
          width={0.74}
          height={2.04}
          depth={4.58}
        />

        <mesh position={[0.05, 4.2, -0.72]} castShadow receiveShadow>
          <boxGeometry args={[7.5, 0.23, 4.5]} />
          <meshPhysicalMaterial
            color="#cdc2b1"
            roughness={0.78}
            clearcoat={0.03}
          />
        </mesh>
        <mesh position={[0.05, 4.37, -0.72]} castShadow receiveShadow>
          <boxGeometry args={[7.34, 0.12, 4.34]} />
          <meshStandardMaterial color="#a8a08f" roughness={0.95} />
        </mesh>
        <LimestoneWall
          position={[-2.88, 3.18, -0.72]}
          width={0.54}
          height={1.86}
          depth={4.05}
        />
        <LimestoneWall
          position={[2.88, 3.18, -0.72]}
          width={0.54}
          height={1.86}
          depth={4.05}
        />
        <GlazedFacade
          position={[0, 3.2, -2.7]}
          width={5.4}
          height={1.72}
          mullions={4}
        />

        <group position={[0, 2.68, 1.38]}>
          <mesh>
            <boxGeometry args={[5.54, 0.95, 0.035]} />
            <meshPhysicalMaterial
              color="#95aaa6"
              transmission={0.3}
              transparent
              opacity={0.62}
              roughness={0.08}
              thickness={0.12}
              clearcoat={1}
            />
          </mesh>
          <BlackenedFrame
            position={[0, 0, 0.035]}
            width={5.56}
            height={0.98}
            mullions={5}
          />
        </group>

        <group position={[0.05, 4.48, 1.22]}>
          {[-3.24, -2.16, -1.08, 0, 1.08, 2.16, 3.24].map((x) => (
            <mesh key={x} position={[x, 0, 0]} castShadow>
              <boxGeometry args={[0.055, 0.08, 2.85]} />
              <meshStandardMaterial
                color="#202321"
                metalness={0.76}
                roughness={0.34}
              />
            </mesh>
          ))}
          <mesh position={[0, 0, 1.4]} castShadow>
            <boxGeometry args={[7.1, 0.1, 0.08]} />
            <meshStandardMaterial
              color="#202321"
              metalness={0.76}
              roughness={0.34}
            />
          </mesh>
        </group>
      </group>

      <group ref={leftFacade}>
        <GlazedFacade
          position={[-1.62, 1.17, 1.74]}
          width={3.05}
          height={1.9}
          mullions={3}
        />
      </group>
      <group ref={rightFacade}>
        <GlazedFacade
          position={[1.62, 1.17, 1.74]}
          width={3.05}
          height={1.9}
          mullions={3}
        />
      </group>

      <Interior livingLight={livingLight} />
      <Pool water={water} />

      <group position={[3.26, 0.17, 2.55]} rotation={[0, -0.14, 0]}>
        {[-0.62, 0.62].map((x) => (
          <group key={x} position={[x, 0, 0]}>
            <mesh rotation={[-0.16, 0, 0]} castShadow>
              <boxGeometry args={[0.82, 0.09, 1.58]} />
              <meshPhysicalMaterial
                color="#c2b8a8"
                roughness={0.96}
                sheen={0.18}
              />
            </mesh>
            <mesh position={[0, -0.17, -0.5]} castShadow>
              <boxGeometry args={[0.72, 0.28, 0.08]} />
              <meshStandardMaterial
                color="#20231f"
                metalness={0.7}
                roughness={0.32}
              />
            </mesh>
          </group>
        ))}
      </group>

      {grasses.map((grass, index) => (
        <OrnamentalGrass key={index} {...grass} />
      ))}
    </group>
  );
}

function Scene({
  progress,
  paused,
}: {
  progress: MutableRefObject<number>;
  paused: boolean;
}) {
  const cameraPosition = useMemo(() => new Vector3(), []);
  const cameraTarget = useMemo(() => new Vector3(), []);
  const currentPosition = useRef(cameraStops[0].clone());
  const currentTarget = useRef(targetStops[0].clone());
  const sun = useRef<DirectionalLight>(null);
  const skyMorning = useMemo(() => new Color("#aebeb9"), []);
  const skyDusk = useMemo(() => new Color("#92766a"), []);
  const lightMorning = useMemo(() => new Color("#fff1d4"), []);
  const lightDusk = useMemo(() => new Color("#ffc080"), []);
  const colorScratch = useMemo(() => new Color(), []);

  useFrame((state, delta) => {
    const p = progress.current;
    interpolateStops(p, cameraStops, cameraPosition);
    interpolateStops(p, targetStops, cameraTarget);
    currentPosition.current.lerp(
      cameraPosition,
      1 - Math.exp(-5.5 * Math.min(delta, 0.05)),
    );
    currentTarget.current.lerp(
      cameraTarget,
      1 - Math.exp(-6.5 * Math.min(delta, 0.05)),
    );
    state.camera.position.copy(currentPosition.current);
    state.camera.lookAt(currentTarget.current);
    colorScratch.lerpColors(
      skyMorning,
      skyDusk,
      MathUtils.smoothstep(p, 0.56, 1),
    );
    if (state.scene.background instanceof Color) {
      state.scene.background.copy(colorScratch);
    }
    state.scene.fog?.color.copy(colorScratch);
    if (sun.current) {
      sun.current.color.lerpColors(
        lightMorning,
        lightDusk,
        MathUtils.smoothstep(p, 0.48, 1),
      );
      sun.current.position.x = MathUtils.lerp(-6, 5, p);
      sun.current.position.y = MathUtils.lerp(11, 5, p);
      sun.current.intensity = MathUtils.lerp(4.1, 3.25, p);
    }
  });

  return (
    <>
      <color attach="background" args={["#aebeb9"]} />
      <fog attach="fog" args={["#aebeb9", 20, 54]} />
      <hemisphereLight args={["#e7efec", "#423b32", 1.55]} />
      <ambientLight color="#d6ddd9" intensity={0.3} />
      <directionalLight
        ref={sun}
        position={[-6, 11, 7]}
        intensity={4.1}
        castShadow
        shadow-bias={-0.00015}
        shadow-normalBias={0.035}
        shadow-mapSize={[1536, 1536]}
        shadow-camera-near={0.5}
        shadow-camera-far={38}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
      />
      <pointLight
        position={[-1.25, 1.62, -1.15]}
        color="#ffbf78"
        intensity={16}
        distance={5}
        decay={2}
      />
      <pointLight
        position={[1.35, 1.7, -1.1]}
        color="#ffd09a"
        intensity={12}
        distance={4.5}
        decay={2}
      />
      <Villa progress={progress} paused={paused} />

      <mesh
        position={[0, -0.46, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color="#66705d" roughness={1} />
      </mesh>

      <mesh
        position={[0, -0.43, 12]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[7.4, 19]} />
        <meshStandardMaterial color="#aaa397" roughness={0.95} />
      </mesh>
      {[-3.12, 3.12].map((x) => (
        <mesh
          key={x}
          position={[x, -0.415, 12]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[0.035, 19]} />
          <meshStandardMaterial color="#868075" roughness={1} />
        </mesh>
      ))}
    </>
  );
}

export default function HeroCanvas({
  progress,
  paused,
  active,
}: HeroCanvasProps) {
  return (
    <Canvas
      className="hero-canvas"
      aria-hidden="true"
      camera={{
        position: cameraStops[0].toArray(),
        fov: 38,
        near: 0.1,
        far: 100,
      }}
      dpr={[1, 1.55]}
      frameloop={active ? "always" : "demand"}
      shadows="basic"
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
        toneMapping: ACESFilmicToneMapping,
        outputColorSpace: SRGBColorSpace,
        toneMappingExposure: 1.04,
      }}
    >
      <Scene progress={progress} paused={paused} />
    </Canvas>
  );
}
