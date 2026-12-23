import React, { useMemo, useRef, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { AdaptiveDpr } from "@react-three/drei";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { paths, step } from "./paths";
type Props = {
  journey: { value: number };
  skill: number;
  egg: { id: number };
  start: () => void;
  fail: () => void;
};
const clamp = (x: number) => Math.min(1, Math.max(0, x));
function surface() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "white";
  g.fillRect(0, 0, 128, 256);
  g.fillStyle = "#434942";
  g.fillRect(12, 127, 104, 2);
  for (const [x, y] of [
    [32, 32],
    [96, 96],
    [64, 64],
    [32, 160],
    [96, 224],
    [32, 224],
    [96, 160],
    [64, 192],
  ]) {
    g.beginPath();
    g.arc(x, y, 10, 0, 7);
    g.fill();
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}
function World({ journey, skill, egg, start, fail }: Props) {
  const { size, gl, invalidate } = useThree(),
    aspect = size.width / size.height,
    mobile = aspect < 1.1;
  const tiles = useMemo(
    () => paths(mobile, egg.id, aspect),
    [mobile, egg.id, aspect],
  );
  const mesh = useRef<T.InstancedMesh>(null!),
    sun = useRef<T.DirectionalLight>(null!),
    ball = useRef<T.Mesh>(null!),
    light = useRef<T.PointLight>(null!);
  const hovered = useRef(-1),
    since = useRef(0);
  const resources = useMemo(() => {
    const geometry = new RoundedBoxGeometry(1, 2, 0.36, 2, 0.09);
    const uv = geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++)
      if (Math.abs(geometry.attributes.normal.getZ(i)) < 0.99)
        uv.setXY(i, 0.04, 0.04);
    return {
      geometry,
      map: surface(),
      dummy: new T.Object3D(),
      color: new T.Color(),
    };
  }, []);
  useEffect(() => {
    const lost = () => fail();
    gl.domElement.addEventListener("webglcontextlost", lost);
    return () => gl.domElement.removeEventListener("webglcontextlost", lost);
  }, [fail, gl]);
  useEffect(
    () => () => {
      resources.map.dispose();
      resources.geometry.dispose();
    },
    [resources],
  );
  useEffect(() => {
    since.current = performance.now();
    invalidate();
  }, [egg, invalidate]);
  useEffect(() => {
    const refresh = () => invalidate();
    window.addEventListener("scroll", refresh);
    window.addEventListener("pointermove", refresh);
    return () => {
      window.removeEventListener("scroll", refresh);
      window.removeEventListener("pointermove", refresh);
    };
  }, [invalidate]);
  const track = useMemo(
    () =>
      new T.CatmullRomCurve3(
        Array.from(
          { length: 17 },
          (_, i) => new T.Vector3(i % 2 ? 3 : 0, 0, (i * step) / 2),
        ),
      ),
    [],
  );
  useFrame(({ camera, pointer }) => {
    const t = journey.value,
      c = camera as T.OrthographicCamera;
    const ease = clamp((t - 0.22) * 1.6),
      blend = ease * ease * (3 - 2 * ease);
    const width = T.MathUtils.lerp(
      Math.max(mobile ? 45 : 80, (mobile ? 39 : 37) * aspect),
      mobile ? 26 : Math.max(46, 29 * aspect),
      blend,
    );
    c.zoom = size.width / width;
    c.updateProjectionMatrix();
    const motion = t < 1 ? t ** 3 * (3 - 2 * t) : t;
    const target = track.getPoint(motion / 8);
    if (t < 1)
      target.x += Math.sin(Math.PI * t) ** 2 * (t - 0.33) * (mobile ? 15 : 65);
    target.x -= mobile ? 0 : width * 0.231 * blend;
    target.z += mobile ? (width / aspect) * 0.32 * blend : 0;
    const angle =
      0.98 -
      0.31 * blend +
      0.28 * Math.cos(t * Math.PI * 2) * blend +
      0.16 * Math.exp(-((t - 4) ** 2) * 10);
    const yaw = (mobile ? 0 : 1) * blend * Math.sin(t * 2.8) * 0.22;
    c.position.set(
      target.x + 90 * Math.sin(yaw) * Math.cos(angle) + pointer.x * 1.3,
      target.y + 90 * Math.sin(angle) + pointer.y,
      target.z + 90 * Math.cos(yaw) * Math.cos(angle),
    );
    c.lookAt(target);
    const lamp = sun.current;
    lamp.position.set(-24, 35, t * step + 18);
    lamp.target.position.set(0, 0, t * step);
    lamp.target.updateMatrixWorld();
    const elapsed = (performance.now() - since.current) / 1000;
    if (egg.id > 0 && elapsed < 2.3) invalidate();
    const u = clamp((elapsed - 0.48) / 1.6);
    ball.current.visible = egg.id === 1;
    ball.current.position.set(-10 + 6 * clamp(elapsed / 0.48), 1, 588);
    ball.current.rotation.z = -6 * clamp(elapsed / 0.48);
    light.current.intensity = egg.id === 2 && u < 1 ? 24 : 0;
    const { dummy, color } = resources;
    let count = 0;
    for (let i = 0; i < tiles.length; i++) {
      const { p, time, size: s, yaw: a, kind, lane } = tiles[i];
      if (Math.abs(p.z - target.z) > Math.max(48, (width / aspect) * 1.2))
        continue;
      const progress =
        kind === "egg"
          ? (10 + u * 1.1 - time) * 14
          : (t - time) * (kind === "letter" ? 82 : kind === "last" ? 12 : 38);
      if (kind === "egg" && progress >= 0 && progress < 1)
        light.current.position.copy(p).y = 3;
      const q = clamp(progress);
      const tilt =
        (kind === "last" ? Math.PI / 2 : 1.16) * (q * q * (2 - q)) +
        0.035 * Math.sin(q * Math.PI * 2) ** 2;
      dummy.position.copy(p);
      dummy.rotation.set(0, a, 0);
      dummy.translateZ(0.18 * s);
      dummy.rotateX(tilt);
      dummy.translateZ(-0.18 * s);
      dummy.translateY(s);
      dummy.scale.setScalar(s * (hovered.current === i ? 1.08 : 1));
      dummy.updateMatrix();
      const mint =
        kind === "first" ||
        kind === "last" ||
        lane === skill ||
        (kind === "board" && i % 7 === 0) ||
        (kind === "network" && i % 11 === 0) ||
        (kind === "egg" && progress > 0) ||
        hovered.current === i;
      mesh.current.setMatrixAt(count, dummy.matrix);
      mesh.current.setColorAt(
        count,
        color
          .set(mint ? "#58ffa1" : "#ffefd5")
          .multiplyScalar(kind === "first" ? 2.7 : 1),
      );
      mesh.current.userData[count++] = i;
    }
    mesh.current.count = count;
    mesh.current.instanceMatrix.needsUpdate = true;
    if (mesh.current.instanceColor)
      mesh.current.instanceColor.needsUpdate = true;
    mesh.current.boundingSphere = new T.Sphere(target, 130);
  });
  return (
    <>
      <pointLight
        position={[-25, 6, 23]}
        color="#a4ffcd"
        intensity={100}
        distance={17}
      />
      <hemisphereLight args={["#fffceb", "#8dc5ad", 1.55]} />
      <directionalLight
        ref={sun}
        castShadow
        intensity={2.25}
        shadow-mapSize={[mobile ? 1024 : 2048, mobile ? 1024 : 2048]}
        shadow-camera-left={-44}
        shadow-camera-right={44}
        shadow-camera-top={44}
        shadow-camera-bottom={-44}
        shadow-camera-far={110}
        shadow-normalBias={0.023}
        shadow-bias={-0.00012}
        shadow-radius={3}
      />
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.01, 330]} receiveShadow>
        <planeGeometry args={[500, 1200]} />
        <meshStandardMaterial color="#08402f" roughness={0.67} />
      </mesh>
      <instancedMesh
        ref={mesh}
        args={[resources.geometry, undefined, tiles.length]}
        castShadow
        receiveShadow
        frustumCulled={false}
        onPointerMove={(e) => {
          hovered.current = mesh.current.userData[e.instanceId!];
          gl.domElement.style.cursor =
            journey.value < 0.1 ? "pointer" : "default";
        }}
        onPointerOut={() => {
          hovered.current = -1;
          gl.domElement.style.cursor = "default";
        }}
        onClick={() => {
          if (journey.value < 0.1) start();
        }}
      >
        <meshStandardMaterial
          map={resources.map}
          roughness={0.38}
          metalness={0.045}
        />
      </instancedMesh>
      <mesh ref={ball}>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color="ivory" flatShading />
        <mesh>
          <icosahedronGeometry args={[1.005, 0]} />
          <meshBasicMaterial color="#031e17" wireframe />
        </mesh>
      </mesh>
      <pointLight ref={light} color="#72f5ab" distance={9} />
      {egg.id === 0 &&
        Array.from({ length: 64 }, (_, i) => (
          <mesh
            key={i}
            rotation-x={-Math.PI / 2}
            position={[
              ((i % 8) - 3.5) * 1.5,
              0.01,
              588 + (Math.floor(i / 8) - 3.5) * 1.5,
            ]}
          >
            <planeGeometry args={[1.5, 1.5]} />
            <meshStandardMaterial
              color={(i + Math.floor(i / 8)) % 2 ? "#ecdcc7" : "#062d23"}
            />
          </mesh>
        ))}
    </>
  );
}
export default function Scene(props: Props) {
  return (
    <div className="stage" aria-hidden="true">
      <Canvas
        frameloop="demand"
        orthographic
        shadows="soft"
        dpr={[1, innerWidth < 800 ? 1.25 : 1.6]}
        gl={{ antialias: true, toneMapping: T.ACESFilmicToneMapping }}
        onCreated={() => document.body.classList.add("ready")}
      >
        <AdaptiveDpr />
        <World {...props} />
      </Canvas>
    </div>
  );
}
