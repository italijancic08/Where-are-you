import Phaser from 'phaser';
import { ANCHO, COLOR } from '../config/juego';

export function boton(escena: Phaser.Scene, y: number, texto: string, accion: () => void) {
  return escena.add.text(ANCHO / 2, y, texto, {
    fontFamily: 'monospace', fontSize: '22px', color: COLOR.claro,
    backgroundColor: '#46286e', padding: { x: 18, y: 12 },
  }).setOrigin(0.5).setInteractive({ useHandCursor: true }).on('pointerup', accion);
}
