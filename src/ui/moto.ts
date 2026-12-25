// Corven Triax 150 de costado, copiada de la muestra "La Triax de Zoe" (96x72 píxeles).
const W = '#f4f4f0', G = '#c8ccd0', K = '#17151c', D = '#3a3742', R = '#d8283c', P = '#ff3d94', M = '#8d929a';

export function dibujarTriax(c: CanvasRenderingContext2D): void {
  const box = (x: number, y: number, w: number, h: number, f: string) => { c.fillStyle = f; c.fillRect(Math.round(x), Math.round(y), w, h); };
  const line = (x: number, y: number, X: number, Y: number, f: string, t = 1) => {
    const n = Math.max(Math.abs(X - x), Math.abs(Y - y)) || 1;
    for (let i = 0; i <= n; i++) box(x + (X - x) * i / n - t / 2, y + (Y - y) * i / n - t / 2, t, t, f);
  };
  const disc = (x: number, y: number, r: number, f: string) => {
    for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r - j * j + r * 0.8)); box(x - w, y + j, 2 * w + 1, 1, f); }
  };
  const poly = (p: number[][], f: string) => {
    for (let y = 0; y < 72; y++) {
      const x: number[] = [];
      p.forEach((a, i) => { const b = p[(i + 1) % p.length]; if ((a[1] <= y) !== (b[1] <= y)) x.push(a[0] + (y - a[1]) * (b[0] - a[0]) / (b[1] - a[1])); });
      x.sort((a, b) => a - b);
      for (let i = 0; i < x.length; i += 2) box(x[i], y, Math.round(x[i + 1] - x[i]), 1, f);
    }
  };
  const wheel = (x: number) => {
    disc(x, 54, 13, K);
    for (let a = 0; a < 14; a++) box(x + Math.cos(a * 0.45) * 13.5 - 1, 54 + Math.sin(a * 0.45) * 13.5 - 1, 2, 2, K);
    disc(x, 54, 9, M); disc(x, 54, 8, '#55505f');
    for (let a = 0; a < 6; a++) line(x, 54, x + Math.cos(a * 1.05) * 8, 54 + Math.sin(a * 1.05) * 8, G);
    disc(x, 54, 2, K);
  };

  wheel(20); wheel(76);
  line(20, 54, 42, 48, D, 3);
  poly([[36, 40], [56, 39], [58, 53], [40, 56]], K); box(43, 44, 12, 10, M); for (let y = 42; y < 49; y += 2) box(46, y, 10, 1, G);
  line(48, 55, 30, 50, M, 2); line(30, 50, 13, 38, D, 3); line(17, 41, 8, 35, G, 5);
  line(76, 54, 66, 25, G, 2); line(73, 44, 68, 32, K, 4);
  poly([[6, 31], [24, 32], [42, 36], [36, 45], [24, 40]], W); line(24, 37, 35, 41, R);
  poly([[24, 30], [50, 28], [54, 33], [30, 36]], K);
  poly([[46, 28], [58, 26], [68, 32], [60, 45], [46, 40]], W); line(48, 36, 62, 33, K, 2); line(49, 39, 61, 37, R, 2);
  poly([[66, 35], [80, 37], [92, 44], [78, 42], [68, 40]], W);
  poly([[63, 22], [72, 23], [74, 33], [66, 33]], W); box(72, 26, 3, 4, '#ffe9a0');
  line(66, 24, 62, 20, K, 2); line(62, 21, 57, 22, K, 2); line(62, 20, 60, 13, K); box(56, 11, 6, 4, K);
  poly([[59, 18], [68, 18], [70, 22], [60, 23]], W); line(61, 20, 67, 20, R);

  // el casco de Zoe apoyado en el asiento
  c.save(); c.translate(-8, 13);
  disc(44, 8, 7, K); poly([[45, 1], [58, 3], [56, 5], [47, 5]], K); box(46, 6, 6, 4, '#9fd8e8');
  poly([[46, 11], [55, 11], [52, 15], [45, 14]], K);
  line(38, 5, 45, 3, P); line(39, 11, 45, 13, P);
  c.restore();
}
