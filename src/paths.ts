import { CatmullRomCurve3, Vector3 } from "three";
type Point = [number, number];
const letters: Record<string, string> = {
  J: "07 08 19 39 48.6 57 50|50 20",
  R: "09 00 30 4.60.6 52 4.74 35 05|35 59",
  A: "09 2.30 2.70 59|16 46",
  B: "09 00 30 51 53 34.5 04.5|34.5 56 58 39 09",
  H: "00 09|04.5 54.5|50 59",
  I: "00 50|2.50 2.59|09 59",
  S: "51 40 10 01 03 14 45 56 58 49 19 08",
  E: "50 00 09 59|04.5 44.5",
  K: "00 09|06 50|23.6 59",
};
export const step = 84;
export function paths(mobile: boolean, egg: number, aspect: number) {
  const tiles: {
    p: Vector3;
    yaw: number;
    time: number;
    size: number;
    lane: number;
    kind: string;
  }[] = [];
  function line(
    points: Point[],
    from: number,
    duration: number,
    size = 1,
    lane = -1,
    kind = "",
    count = 0,
  ) {
    const curve = new CatmullRomCurve3(
      points.map(([x, z]) => new Vector3(x, 0, z)),
    );
    const n =
      count ||
      Math.max(
        2,
        Math.round(curve.getLength() / ((mobile ? 0.87 : 0.72) * size)) + 1,
      );
    for (let i = 0; i < n; i++) {
      const u = n === 1 ? 0 : i / (n - 1),
        v = curve.getTangentAt(u);
      tiles.push({
        p: curve.getPointAt(u),
        yaw: Math.atan2(v.x, v.z),
        time: from + duration * u,
        size,
        lane,
        kind: kind === "first" && i ? "" : kind,
      });
    }
  }
  const height =
    Math.max(mobile ? 62 : 84, (mobile ? 39 : 37) * aspect) / aspect;
  const top = mobile
    ? (-height * 0.13) / 0.83 - 13
    : (-height * 0.13) / 0.83 - 3.7;
  const start: Point = mobile
    ? [-24, top + 1]
    : [-25, Math.min(23, height * 0.44)];
  line(
    mobile
      ? [start, [-20, top + 7], [-15, top + 11], [-10, top + 10]]
      : [start, [-33, 15], [-38, 8], [-39, 2], [-37.5, top + 7]],
    0,
    0.115,
    mobile ? 1.7 : 2.05,
    -1,
    "first",
  );
  let index = 0;
  for (const [row, word] of (mobile
    ? ["JR", "ABHISHEK"]
    : ["JRABHISHEK"]
  ).entries()) {
    for (const [j, c] of [...word].entries()) {
      const scale = mobile && row === 0 ? 1.45 : 1;
      const gap = mobile ? 0 : j < 2 ? -2 : 2;
      const x = ((j - (word.length - 1) / 2) * 7.1 - 2.5) * scale + gap;
      for (const stroke of letters[c].split("|")) {
        const pts = stroke.split(" ").map((t) => {
          const a = t === "4.60.6" ? "4.6" : t.match(/^\d(?:\.\d)?/)![0];
          return [
            x + Number(a) * scale,
            top + row * 18 + Number(t.slice(a.length)) * scale,
          ] as Point;
        });
        line(pts, 0.12 + index * 0.039, 0.045, scale, -1, "letter");
      }
      index++;
    }
  }
  const arc = (x: number, z: number, r: number): Point[] =>
    Array.from({ length: 17 }, (_, i) => [
      x + r * Math.sin((i * Math.PI) / 8),
      z - r * Math.cos((i * Math.PI) / 8),
    ]);
  line(
    [
      mobile ? [28, top + 27] : [37, top + 9],
      mobile ? [35, 26] : [38, 20],
      mobile ? [36, 66] : [19, 37],
      [-3, 51],
      [-11, 73],
      [0, 75],
    ],
    0.52,
    0.45,
  );
  line(
    [
      [0, 75],
      [8, 79],
      [9, 87],
      [1, 93],
      [-7, 89],
      [-4, 82],
      [2, 83],
      [2, 87],
    ],
    0.97,
    0.28,
    1.45,
  );
  for (let k = 0; k < 7; k++) {
    const x = (k - 3) * 2.8;
    line(
      [
        [0, 155],
        [x, 164],
        [x, 172],
        [0, 181],
      ],
      1.8,
      0.48,
      0.95,
      k,
    );
  }
  for (const [x, z] of [
    [-5, -3],
    [5, -3],
    [0, 5],
  ])
    line(arc(x, 252 + z, 4.4), 2.85, 0.45, 1, -1, "network");
  line(
    [
      [-5, 249],
      [5, 249],
      [0, 257],
      [-5, 249],
    ],
    2.89,
    0.32,
    0.8,
  );
  for (let i = 0; i < 8; i++)
    line(
      [
        [(i - 3.5) * 2, 329],
        [(i - 3.5) * 2, 343],
      ],
      3.88 + i * 0.02,
      0.27,
      1.45,
      -1,
      "board",
      8,
    );
  for (let i = -2; i <= 2; i++)
    line(
      [
        [i * 4, 410],
        [i * 3, 417],
        [i * 1.3, 423],
        [i * 1.3, 430],
      ],
      4.83,
      0.5,
    );
  for (let i = -1.5; i <= 1.5; i++)
    line(
      [
        [i * 4, 494],
        [i * 4, 509],
        [0, 515],
      ],
      5.87,
      0.43,
      1.25,
    );
  if (egg === 1)
    line(
      [
        [-4, 588],
        [9, 588],
      ],
      10,
      1,
      1.4,
      -1,
      "egg",
    );
  else if (egg === 2)
    line(
      [
        [-9, 591],
        [-6, 582],
        [1, 584],
        [9, 581],
        [7, 589],
        [0, 595],
        [-9, 591],
      ],
      10,
      1,
      1,
      -1,
      "egg",
    );
  else if (egg !== 0) line(arc(0, 588, 9), 6.85, 0.45);
  for (let i = -1; i <= 1; i++)
    line(
      [
        [i * 8, 660],
        [i * 4, 664],
        [0, 669],
      ],
      7.65,
      0.23,
    );
  line(
    [
      [0, 671],
      [0, 672],
    ],
    7.89,
    0,
    4,
    -1,
    "last",
    1,
  );
  for (let i = 1; i < 8; i++) {
    const z = i * step;
    line(
      [
        [0, z + [9, 13, 9, 7, 10, 11, 9][i - 1]],
        [7, z + 27],
        [-7, z + 54],
        [0, z + [71, 76, 77, 74, 74, 75, 72][i - 1]],
      ],
      i + 0.32,
      0.42,
    );
  }
  return tiles;
}
