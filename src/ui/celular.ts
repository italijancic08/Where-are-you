import Phaser from 'phaser';
import { ALTO, ANCHO } from '../config/juego';

const ANCHO_GLOBO = 270;
const estilo = (color: string) => ({
  fontFamily: 'Arial, sans-serif', fontSize: '15px', color, resolution: 2,
  wordWrap: { width: ANCHO_GLOBO - 28 },
});

// Notificaciones abajo a la derecha: globo oscuro + pastilla blanca con el contacto
export function crearCelular(s: Phaser.Scene) {
  const pila: Phaser.GameObjects.Container[] = [];
  return (texto: string, contacto: string) => {
    const t = s.add.text(14, 10, texto, estilo('#ffffff'));
    const alto = t.height + 20;
    const g = s.add.graphics();
    g.fillStyle(0x3b302c, 0.85).fillRoundedRect(0, 0, ANCHO_GLOBO, alto, 14);
    g.fillStyle(0xffffff).fillRoundedRect(24, alto + 4, ANCHO_GLOBO - 24, 28, 14);
    const n = s.add.text(38, alto + 10, `➜  ${contacto}`, { ...estilo('#1b1b1f'), fontStyle: 'bold' });
    const caja = s.add.container(ANCHO - ANCHO_GLOBO - 20, ALTO, [g, t, n]).setSize(ANCHO_GLOBO, alto + 32).setDepth(10);
    pila.unshift(caja);
    let base = ALTO - 20;
    pila.forEach((c) => {
      base -= c.height;
      s.tweens.add({ targets: c, y: base, duration: 220, ease: 'Cubic.out' });
      base -= 10;
    });
  };
}
