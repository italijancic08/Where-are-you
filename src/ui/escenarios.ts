import Phaser from 'phaser';
import { ALTO, ANCHO } from '../config/juego';

export function ciudadNeon(s: Phaser.Scene): void {
  const g = s.add.graphics();
  [0x1b1035, 0x2a1846, 0x46286e, 0x7a3b85, 0xc2508a].forEach((c, i) => g.fillStyle(c).fillRect(0, i * 80, ANCHO, 80));
  g.fillStyle(0xffe08a).fillCircle(790, 100, 44);
  for (let i = 0; i < 21; i++) {
    const x = i * 46, h = 70 + ((i * 53) % 130), y = 420 - h;
    g.fillStyle(0x17102c).fillRect(x, y, 42, h);
    g.fillStyle(i % 2 ? 0xff5fa2 : 0x6fe0e0).fillRect(x, y, 42, 4);
    g.fillStyle(0xffe9a0);
    for (let v = y + 16; v < 404; v += 22) g.fillRect(x + 8 + ((v + i) % 2) * 18, v, 8, 8);
  }
  g.fillStyle(0x1d5f86).fillRect(0, 420, ANCHO, ALTO - 420);
  g.fillStyle(0x9fe8e8, 0.6);
  for (let i = 0; i < 90; i++) g.fillRect((i * 97) % ANCHO, 430 + ((i * 31) % 100), 18, 2);
}

export function habitacion(s: Phaser.Scene): void {
  const g = s.add.graphics();
  const r = (c: number, x: number, y: number, w: number, h: number) => g.fillStyle(c).fillRect(x, y, w, h);
  r(0xf3c9b5, 0, 0, ANCHO, 340);
  r(0xa8714f, 0, 340, ANCHO, ALTO - 340);
  for (let y = 370; y < ALTO; y += 30) r(0x8f5c40, 0, y, ANCHO, 2);
  r(0xffffff, 100, 60, 220, 170); r(0x8fd6f0, 110, 70, 200, 150); r(0xffffff, 207, 70, 6, 150);
  r(0x6b3a3c, 800, 120, 100, 230);
  [0xff5fa2, 0x6fe0e0, 0xf2a65a].forEach((c, i) => r(c, 812, 140 + i * 68, 76, 40));
  r(0x6b3a5c, 390, 250, 260, 180); r(0xfff1e6, 400, 260, 240, 52); r(0xff8fbc, 400, 312, 240, 126);
}
