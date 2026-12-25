import Phaser from 'phaser';
import { face } from '../characters/personajes';

export const ROSA = 0xff6fb5, NOCHE = 0x1b1230;
export const letra = (size: number, color = '#ffffff', negrita = false) => ({
  fontFamily: 'Arial, sans-serif', fontSize: `${size}px`, color, fontStyle: negrita ? 'bold' : '', resolution: 2,
});
export function panel(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, borde = ROSA) {
  return g.fillStyle(NOCHE, 0.94).fillRoundedRect(x, y, w, h, 12).lineStyle(3, borde).strokeRoundedRect(x, y, w, h, 12);
}
export type Quien = 'zoe' | 'val' | 'cano' | 'mozo';
export function cara(s: Phaser.Scene, quien: Quien): string {
  const k = `cara-${quien}`;
  if (!s.textures.exists(k)) s.textures.addCanvas(k, face(quien))!.setFilter(Phaser.Textures.FilterMode.NEAREST);
  return k;
}
// Retrato con fondo de atardecer
export function retrato(s: Phaser.Scene, quien: Quien, x: number, y: number, lado: number) {
  const g = s.add.graphics().fillGradientStyle(0x5b3a8c, 0x5b3a8c, 0xf0746f, 0xf0746f).fillRect(x, y, lado, lado);
  const i = s.add.image(x + lado / 2, y + lado, cara(s, quien)).setOrigin(0.5, 1).setScale(lado / 72);
  return [g, i];
}
