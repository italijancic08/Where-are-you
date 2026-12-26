import Phaser from 'phaser';

// Fondo del menú: atardecer en la bahía con la moto. Se dibuja a 480x270 y se agranda al doble
export function fondoMenu(s: Phaser.Scene) {
  if (s.textures.exists('fondo-menu')) s.textures.remove('fondo-menu');
  const tex = s.textures.createCanvas('fondo-menu', 480, 270)!;
  tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
  s.add.image(0, 0, 'fondo-menu').setOrigin(0).setScale(2);
  const c = tex.getContext();
  const R = (x: number, y: number, w: number, h: number, k: string) => { c.fillStyle = k; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const linea = (a: number, b: number, x: number, y: number, g: number, k: string) => { c.strokeStyle = k; c.lineWidth = g; c.beginPath(); c.moveTo(a, b); c.lineTo(x, y); c.stroke(); };
  const luz = (x: number, y: number, r: number, k: string) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, k); g.addColorStop(1, '#0000'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  const palmera = (x: number, y: number, alto: number, lado: number, t: number) => {
    linea(x, y, x + lado * 8, y - alto, 5, '#160a30');
    for (let i = 0; i < 8; i++) {
      const a = i * 0.8 + Math.sin(t + i) * 0.04, ex = x + lado * 8 + Math.cos(a) * 46, ey = y - alto + Math.sin(a) * 24 + 10;
      c.strokeStyle = '#160a30'; c.lineWidth = 5; c.beginPath(); c.moveTo(x + lado * 8, y - alto);
      c.quadraticCurveTo((x + ex) / 2 + lado * 4, ey - 30, ex, ey); c.stroke();
    }
  };

  // moto de enduro mirando a la izquierda (apoyada en y = 232)
  const forma = (puntos: number[], k: string) => {
    c.beginPath(); puntos.forEach((v, i) => { if (!(i % 2)) c[i ? 'lineTo' : 'moveTo'](v, puntos[i + 1]); });
    c.closePath(); c.fillStyle = k; c.fill(); c.strokeStyle = '#140820'; c.lineWidth = 1.5; c.stroke();
  };
  const aro = (x: number, y: number, r: number, g: number, k: string) => { c.strokeStyle = k; c.lineWidth = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); };
  const rueda = (x: number) => {
    aro(x, 204, 25, 7, '#140a1e');
    c.setLineDash([3, 3]); aro(x, 204, 29, 2, '#140a1e'); c.setLineDash([]);
    aro(x, 204, 20, 2, '#a9a4bc');
    for (let i = 0; i < 9; i++) { const a = (i * Math.PI) / 9; linea(x - Math.cos(a) * 20, 204 - Math.sin(a) * 20, x + Math.cos(a) * 20, 204 + Math.sin(a) * 20, 0.8, '#8d87a4'); }
    aro(x, 204, 8, 2, '#5a546c'); aro(x, 204, 2, 4, '#d8d4e4');
  };
  const moto = () => {
    rueda(292); rueda(400);
    linea(400, 204, 354, 203, 6, '#3a3448');                       // basculante
    linea(390, 172, 374, 204, 4, '#d8283c');                       // amortiguador
    linea(348, 212, 340, 233, 3, '#140a1e');                       // pie de apoyo
    linea(292, 204, 312, 158, 6, '#2a2438'); linea(294, 201, 309, 166, 2, '#d8a64a'); // horquilla
    forma([320, 180, 350, 176, 362, 196, 350, 214, 326, 212, 316, 198], '#77718c'); // motor
    for (let y = 184; y < 208; y += 4) linea(322, y, 342, y, 1.5, '#2a2438');
    aro(347, 203, 8, 3, '#4a445c');
    linea(322, 196, 334, 217, 4, '#8d87a4'); linea(334, 217, 368, 214, 4, '#8d87a4'); // escape
    linea(368, 214, 406, 182, 7, '#2a2438');
    linea(312, 160, 356, 196, 4, '#d8283c'); linea(356, 196, 380, 172, 4, '#d8283c');   // cuadro
    forma([306, 162, 328, 154, 348, 166, 334, 190, 318, 180], '#f4f2fa');               // carenado
    forma([328, 154, 346, 150, 360, 164, 348, 168], '#f4f2fa');                          // tanque
    forma([344, 160, 384, 156, 398, 164, 354, 172], '#1a1426');                          // asiento
    forma([356, 172, 398, 163, 424, 152, 418, 164, 390, 184, 368, 186], '#f4f2fa');      // cola
    forma([418, 154, 427, 153, 424, 161], '#ff3d5c');
    forma([316, 171, 341, 169, 339, 173, 319, 176], '#d8283c');
    forma([374, 172, 408, 160, 404, 166, 376, 178], '#d8283c');
    forma([258, 179, 280, 166, 312, 168, 307, 174, 282, 173], '#f4f2fa');                // guardabarros
    forma([297, 147, 313, 143, 320, 159, 303, 167], '#f4f2fa');                          // máscara
    forma([298, 151, 305, 149, 307, 157, 300, 160], '#ffe9a0');
    luz(298, 155, 18, '#ffe9a066');
    linea(314, 146, 319, 135, 3, '#2a2438'); linea(311, 134, 333, 136, 4, '#140a1e');    // manubrio
    linea(322, 135, 326, 127, 1.5, '#8d87a4'); aro(327, 126, 2, 3, '#140a1e');
    c.fillStyle = '#d8283c'; c.font = 'italic bold 10px sans-serif'; c.textAlign = 'center'; c.fillText('TRIAX', 329, 166);
  };

  return (t: number) => {
    const cielo = c.createLinearGradient(0, 0, 0, 150);
    [[0, '#14093a'], [0.45, '#3d1470'], [0.75, '#97248c'], [1, '#ff7a7a']].forEach(([p, k]) => cielo.addColorStop(p as number, k as string));
    c.fillStyle = cielo; c.fillRect(0, 0, 480, 150);
    for (let i = 0; i < 70; i++) if ((i + Math.floor(t * 2)) % 9) R((i * 97) % 480, (i * 37) % 80, 1, 1, '#e8d8ff');
    // sol
    luz(205, 130, 70, '#ffb07a88');
    for (let j = -30; j < 20; j++) {
      const w = Math.sqrt(900 - j * j);
      if (j < 0 || j % 4) R(205 - w, 130 + j, w * 2, 1, j < -12 ? '#ffe08a' : '#ffad66');
    }
    // ciudad
    for (let i = 0; i < 17; i++) {
      const x = 250 + i * 14, alto = 16 + ((i * 41) % 37) + (i > 3 && i < 10 ? 22 : 0);
      R(x, 150 - alto, 13, alto, i % 2 ? '#2a1260' : '#1f0f4d');
      R(x, 150 - alto, 13, 1, i % 3 ? '#ff5fd0' : '#6fe0e0');
      for (let y = 154 - alto; y < 147; y += 5) for (let q = 2; q < 12; q += 4) if ((i * 7 + y + q) % 4 === 0) R(x + q, y, 2, 2, (y + i) % 3 ? '#ff8fe0' : '#ffd98a');
    }
    // vuelta al mundo
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6 + t * 0.15, x = 412 + Math.cos(a) * 26, y = 122 + Math.sin(a) * 26;
      linea(412, 122, x, y, 1, '#c04bd8');
      R(x - 1.5, y - 1.5, 3, 3, i % 2 ? '#ffe08a' : '#ff5fd0');
    }
    c.strokeStyle = '#ff5fd0'; c.lineWidth = 1.5; c.beginPath(); c.arc(412, 122, 26, 0, 7); c.stroke();
    linea(412, 122, 402, 150, 2, '#7a2a9a'); linea(412, 122, 422, 150, 2, '#7a2a9a');
    // mar y reflejos
    R(0, 150, 480, 64, '#2c146a');
    for (let i = 0; i < 28; i++) {
      const y = 151 + i * 2.2, w = 52 - i + Math.sin(t * 2 + i) * 10;
      R(205 - w / 2 + Math.sin(t + i * 2) * 4, y, w, 1, i < 10 ? '#ffb37a' : '#e2589a');
      R(255 + ((i * 83) % 215) + Math.sin(t + i) * 3, y, 8 + (i % 4) * 3, 1, i % 2 ? '#c04bd8aa' : '#6f7ae0aa');
    }
    // vereda y baranda
    R(0, 213, 480, 57, '#321650');
    for (let y = 222; y < 270; y += 13) R(0, y, 480, 1, '#22103c');
    for (let i = -8; i <= 8; i++) linea(205 + i * 34, 213, 205 + i * 62, 270, 1, '#22103c');
    luz(205, 230, 60, '#ff6fa055');
    for (let x = 8; x < 480; x += 46) R(x, 185, 5, 30, '#170a30');
    R(0, 188, 480, 4, '#170a30'); R(0, 187, 480, 1, '#d060c0'); R(0, 201, 480, 3, '#170a30');
    palmera(14, 200, 170, 1, t); palmera(470, 215, 190, -1, t + 2);
    // moto
    luz(345, 222, 100, '#c04bd844');
    c.fillStyle = '#12062888'; c.beginPath(); c.ellipse(345, 232, 82, 7, 0, 0, 7); c.fill();
    moto();
    tex.refresh();
  };
}
