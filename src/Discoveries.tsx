import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

function piece(type: string) {
  const height: Record<string, number> = {
    p: 0.72,
    r: 1.02,
    n: 0.58,
    b: 1.13,
    q: 1.36,
    k: 1.38,
  };
  const h = height[type];
  const profile = [
    [0, 0],
    [0.54, 0],
    [0.59, 0.1],
    [0.56, 0.19],
    [0.45, 0.24],
    [0.46, 0.31],
    [0.31, 0.35],
    [0.22, h * 0.82],
    [0.34, h - 0.09],
    [0.37, h],
    [0, h],
  ];
  const parts: T.BufferGeometry[] = [
    new T.LatheGeometry(
      profile.map(([r, y]) => new T.Vector2(r, y)),
      24,
    ),
  ];
  function orb(radius: number, y: number, stretch = 1) {
    parts.push(
      new T.SphereGeometry(radius, 20, 12)
        .scale(1, stretch, 1)
        .translate(0, y, 0),
    );
  }
  if (type === "p") orb(0.32, h + 0.26);
  if (type === "b") {
    orb(0.32, h + 0.3, 1.36);
    orb(0.1, h + 0.76);
  }
  if (type === "k") {
    orb(0.39, h + 0.27);
    parts.push(
      new T.BoxGeometry(0.14, 0.64, 0.14).translate(0, h + 0.86, 0),
      new T.BoxGeometry(0.53, 0.13, 0.14).translate(0, h + 0.94, 0),
    );
  }
  if (type === "n") {
    const horse = new T.Shape();
    horse.moveTo(-0.44, 0);
    horse.bezierCurveTo(-0.4, 0.65, -0.37, 0.88, 0.06, 1.24);
    for (const [x, y] of [
      [0.11, 1],
      [0.49, 0.57],
      [0.38, 0.41],
      [0.1, 0.51],
      [0.29, 0],
    ])
      horse.lineTo(x, y);
    horse.closePath();
    parts.push(
      new T.ExtrudeGeometry(horse, {
        depth: 0.34,
        bevelSegments: 2,
        bevelThickness: 0.06,
        bevelSize: 0.04,
      }).translate(0, h, -0.17),
    );
  }
  if (type === "q" || type === "r") {
    const queen = type === "q";
    parts.push(
      new T.CylinderGeometry(0.48, 0.34, 0.38, 24).translate(0, h + 0.18, 0),
    );
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const tip = queen
        ? new T.SphereGeometry(0.105, 10, 8)
        : new T.BoxGeometry(0.22, 0.22, 0.2);
      parts.push(tip.translate(0, h + 0.44, 0.37).rotateY(a));
    }
    if (queen) orb(0.19, h + 0.53);
  }
  return mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g)));
}

function boardTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;
  for (let i = 0; i < 64; i++) {
    const file = i % 8,
      row = Math.floor(i / 8);
    ctx.fillStyle =
      i === 36
        ? "#72f5ab"
        : i === 52
          ? "#3e9668"
          : (row + file) % 2
            ? "#28604e"
            : "#e8d9b8";
    ctx.fillRect(file * 128, row * 128, 128, 128);
  }
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}

export function Chess({
  turn,
  still,
  scale,
}: {
  turn: object;
  still: boolean;
  scale: number;
}) {
  const board = useMemo(boardTexture, []);
  const pieces = useMemo(
    () => Object.fromEntries([..."pnbrqk"].map((key) => [key, piece(key)])),
    [],
  );
  const moving = useRef<T.Mesh>(null!);
  const start = useRef(-1);
  useEffect(() => {
    start.current = -1;
  }, [turn]);
  useEffect(
    () => () => {
      board.dispose();
      Object.values(pieces).forEach((g) => g.dispose());
    },
    [board, pieces],
  );
  useFrame(({ clock, invalidate }) => {
    if (start.current < 0) start.current = clock.elapsedTime;
    const t = still
      ? 1
      : T.MathUtils.smoothstep(clock.elapsedTime - start.current, 0.42, 1.62);
    moving.current.position.set(
      1,
      0.36 + 0.4 * Math.sin(Math.PI * t),
      5 - 4 * t,
    );
    if (t < 1) invalidate();
  });
  return (
    <group scale={scale} position={[0, 0, 588]}>
      <mesh receiveShadow position-y={0.16}>
        <boxGeometry args={[16.55, 0.32, 16.55]} />
        <meshStandardMaterial color="#946e45" />
      </mesh>
      <mesh receiveShadow position-y={0.33} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[16, 16]} />
        <meshStandardMaterial map={board} />
      </mesh>
      {[..."rnbqkbnrpppppppppppppppprnbqkbnr"].map((type, i) => {
        const white = i >= 16;
        const rank = [-7, -5, 5, 7][Math.floor(i / 8)];
        return (
          <mesh
            key={i}
            ref={i === 20 ? moving : undefined}
            castShadow
            receiveShadow
            position={[(i % 8) * 2 - 7, 0.36, rank]}
            rotation-y={i % 8 > 3 ? Math.PI : 0}
            geometry={pieces[type]}
          >
            <meshStandardMaterial
              color={white ? "#fff2d9" : "#132626"}
              roughness={0.29}
              metalness={0.1}
            />
          </mesh>
        );
      })}
    </group>
  );
}

// A truncated icosahedron has twelve pentagons and twenty hexagons.
export function Football() {
  const geometry = useMemo(() => {
    const ico = new T.IcosahedronGeometry(1, 0);
    const p = ico.attributes.position;
    const vertices = new Map<string, T.Vector3[]>();
    const positions: number[] = [],
      colors: number[] = [];
    function panel(points: T.Vector3[], ink: string) {
      const center = points
        .reduce((sum, v) => sum.add(v), new T.Vector3())
        .normalize();
      const x = points[0].clone().sub(center).normalize(),
        y = center.clone().cross(x);
      const angle = (v: T.Vector3) =>
        Math.atan2(v.dot(y), v.clone().sub(center).dot(x));
      points.sort((a, b) => angle(a) - angle(b));
      const color = new T.Color(ink);
      points.forEach((v, i) => {
        for (const point of [center, v, points[(i + 1) % points.length]]) {
          positions.push(...point.toArray());
          colors.push(...color.toArray());
        }
      });
    }
    for (let i = 0; i < p.count; i += 3) {
      const face = [0, 1, 2].map((n) =>
        new T.Vector3().fromBufferAttribute(p, i + n),
      );
      const hex: T.Vector3[] = [];
      for (const a of face) {
        const key = a.toArray().join(",");
        const group = vertices.get(key) ?? [];
        for (const b of face)
          if (a !== b) {
            const point = a
              .clone()
              .lerp(b, 1 / 3)
              .normalize();
            hex.push(point);
            if (!group.some((v) => v.equals(point))) group.push(point);
          }
        vertices.set(key, group);
      }
      panel(hex, "#fff5df");
    }
    for (const points of vertices.values()) panel(points, "#102422");
    ico.dispose();
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    g.setAttribute("normal", g.attributes.position.clone());
    return g;
  }, []);
  return (
    <mesh geometry={geometry} castShadow>
      <meshStandardMaterial vertexColors roughness={0.54} />
    </mesh>
  );
}
