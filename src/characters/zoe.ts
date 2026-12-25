import Phaser from 'phaser';

// Cuadros: zoe-{abajo|arriba|lado}-{0|1}, dibujados en píxeles de 2x2
export function crearZoe(s: Phaser.Scene): void {
  for (const dir of ['abajo', 'arriba', 'lado']) for (const paso of [0, 1]) {
    const clave = `zoe-${dir}-${paso}`;
    if (s.textures.exists(clave)) continue;
    const g = s.make.graphics({}, false);
    const r = (c: number, x: number, y: number, w: number, h: number) => g.fillStyle(c).fillRect(x * 2, y * 2, w * 2, h * 2);
    r(0x141018, 3, 0, 10, 16);                       // pelo largo
    r(0x1f4a38, 5, 16, 6, 4);                        // parte de abajo
    r(0xffffff, 5, paso ? 20 : 21, 2, 2); r(0xffffff, 9, paso ? 21 : 20, 2, 2);
    r(0xfff1e6, 4, 10, 8, 6);                        // remera
    r(0xc98e6c, 3, 11, 1, 5); r(0xc98e6c, 12, 11, 1, 5);
    r(0x22202a, 3, 14, 1, 1);                        // reloj
    if (dir === 'arriba') r(0x141018, 4, 2, 8, 13);
    else {
      const d = dir === 'lado' ? 1 : 0;
      r(0xc98e6c, 5 + d, 3, 6, 6);
      r(0x4a3b48, 5 + d, 5, 2, 2); r(0x4a3b48, 9 + d, 5, 2, 2); r(0x4a3b48, 7 + d, 5, 2, 1);
      r(0xd8283c, 6 + d, 12, 1, 2); r(0xd8283c, 8 + d, 12, 1, 2); r(0xff5fa2, 7 + d, 10, 2, 1);
    }
    g.generateTexture(clave, 32, 48);
    g.destroy();
  }
}
