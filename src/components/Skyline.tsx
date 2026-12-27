// A tiny East River scene drawn on a two-pixel grid.
export default function Skyline() {
  const ink = "#334568",
    shadow = "#536b91",
    sun = "#ff9560",
    light = "#ffd18a";
  const sky = "#b2d6ee",
    blue = "#7aa8d2";
  const paths: { fill: string; d: string }[] = [];
  function rect(x: number, y: number, w: number, h: number, fill: string) {
    // Combine adjacent shapes of the same color without changing paint order.
    if (paths.at(-1)?.fill !== fill) paths.push({ fill, d: "" });
    paths.at(-1)!.d += "M" + x + " " + y + "h" + w + "v" + h + "h-" + w + "Z";
  }
  for (let i = -13; i <= 13; i++) {
    const r = Math.round(Math.sqrt(177 - i * i));
    rect(51 - r, 40 + i, 2 * r, 1, i > 6 ? "#ffb266" : sun);
  }
  for (const [x, y, w] of [
    [13, 35, 26],
    [67, 17, 22],
    [119, 28, 34],
    [151, 48, 15],
    [31, 48, 28],
  ]) {
    rect(x, y, w, 1, sky);
    rect(x + 5, y - 2, w - 8, 2, sky);
    rect(x + 8, y - 4, 6, 2, sky);
  }
  for (const [x, y] of [
    [76, 35],
    [83, 30],
    [21, 55],
  ]) {
    rect(x, y, 2, 1, ink);
    rect(x + 2, y + 1, 1, 1, ink);
    rect(x + 3, y, 2, 1, ink);
  }
  function building(
    x: number,
    w: number,
    h: number,
    color: string,
    side: string,
  ) {
    const y = 86 - h;
    rect(x, y, w, h, color);
    rect(x + w - 3, y, 3, h, side);
    rect(x + 2, y - 2, Math.ceil(w / 3), 2, color);
    for (let j = y + 3; j < 85; j += 4)
      for (let i = x + 1; i < x + w - 3; i += 3) {
        if ((i * j) % 7 !== 0)
          rect(i, j, 1, 2, (i + j) % 5 === 0 ? light : sky);
      }
  }
  for (let i = 0; i < 19; i++)
    building(13 + i * 8, 8, 10 + ((i * 17) % 18), sky, blue);
  for (const [x, w, h] of [
    [73, 10, 25],
    [84, 9, 37],
    [96, 11, 29],
    [108, 12, 53],
    [123, 9, 32],
    [134, 12, 43],
    [150, 8, 23],
  ]) {
    building(x, w, h, blue, shadow);
  }
  rect(110, 26, 8, 8, shadow);
  rect(112, 21, 4, 7, shadow);
  rect(113, 6, 1, 16, ink);
  rect(113, 6, 1, 2, sun);
  rect(137, 38, 5, 5, shadow);
  rect(139, 32, 1, 7, shadow);
  for (const [x, w, h] of [
    [18, 8, 9],
    [29, 8, 15],
    [40, 11, 11],
    [66, 10, 13],
    [79, 10, 18],
    [91, 8, 22],
    [103, 10, 14],
    [116, 9, 35],
    [127, 11, 16],
    [140, 9, 24],
    [152, 10, 13],
  ])
    building(x, w, h, shadow, ink);
  rect(10, 85, 155, 2, ink);
  for (let i = 0; i < 6; i++) {
    const x = 3 + i * 9,
      w = 168 - 18 * i;
    rect(x, 87 + i * 3, w, 2, sky);
    for (let j = 0; j < 8; j++)
      rect(
        x + ((j * 37 + i * 7) % (w - 12)),
        87 + i * 3,
        3 + ((i + j) % 8),
        1,
        blue,
      );
    rect(44 + (i % 3) * 4, 87 + i * 3, 12 - i, 1, sun);
  }
  // Suspension cables, deck and stone towers
  for (let x = 2; x < 107; x++) {
    const t = x < 36 ? (36 - x) / 34 : x < 86 ? (x - 36) / 50 : (x - 86) / 32;
    const y = Math.round(
      x < 36
        ? 45 + 28 * (2 * t - t * t)
        : x < 86
          ? 45 + 11 * t + 66 * t * (1 - t)
          : 56 + 17 * (2 * t - t * t),
    );
    const base = 73 + Math.floor(x / 24);
    rect(x, y, 1, 1, ink);
    if (x % 4 === 0) rect(x, y, 1, base - y, shadow);
    rect(x, base, 1, 3, ink);
    rect(x, base + 1, 1, 1, "#c48c71");
  }
  for (const [x, y] of [
    [36, 43],
    [86, 54],
  ]) {
    rect(x - 6, y, 13, 5, ink);
    rect(x - 6, y + 1, 12, 2, "#ce926d");
    for (const i of [-6, -1, 4]) {
      rect(x + i, y - 1, 3, 88 - y, ink);
      rect(x + i, y, 2, 85 - y, "#ad705c");
      rect(x + i, y, 1, 84 - y, "#edaf7d");
      rect(x + i - 1, y + 4, 5, 3, ink);
    }
    rect(x - 7, 83, 15, 5, ink);
    rect(x - 6, 84, 11, 2, shadow);
  }
  // Ferry
  rect(114, 91, 22, 2, ink);
  rect(116, 93, 18, 1, ink);
  rect(118, 87, 14, 4, "#fff8ea");
  rect(117, 86, 16, 1, sun);
  rect(122, 83, 6, 3, ink);
  for (let i = 119; i < 132; i += 3) rect(i, 88, 2, 2, ink);
  return (
    <svg
      className="skyline"
      aria-hidden="true"
      viewBox="0 0 174 106"
      shapeRendering="crispEdges"
    >
      {paths.map((props, i) => (
        <path key={i} {...props} />
      ))}
    </svg>
  );
}
