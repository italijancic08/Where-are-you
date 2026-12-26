import Phaser from 'phaser';
import { ALTO, ANCHO } from '../config/juego';
import { tecla } from '../audio/sonidos';
import { letra } from './tema';

const MANO = "'Segoe Script', 'Bradley Hand', 'Comic Sans MS', cursive";
const tinta = (size: number, color = '#4a2a44') => ({ fontFamily: MANO, fontSize: `${size}px`, color, resolution: 2 });

// Sobre que se abre y muestra la carta. Devuelve la función para avanzar (tecla E o toque)
export function mostrarCarta(s: Phaser.Scene, n: number, texto: string, donde: string, alCerrar: () => void) {
  const piezas: Phaser.GameObjects.GameObject[] = [];
  const fijar = <T extends Phaser.GameObjects.Graphics | Phaser.GameObjects.Text | Phaser.GameObjects.Container | Phaser.GameObjects.Zone>(o: T, z: number) => {
    o.setScrollFactor(0).setDepth(2200 + z);
    piezas.push(o);
    return o;
  };
  const velo = fijar(s.add.graphics().fillStyle(0x120a24, 0.85).fillRect(0, 0, ANCHO, ALTO), 0);
  const titulo = fijar(s.add.text(ANCHO / 2, 40, donde, letra(18)).setOrigin(0.5), 3);
  const ayuda = fijar(s.add.text(ANCHO / 2, 510, 'Tocá o apretá E para abrir el sobre', letra(15, '#ff8fc8')).setOrigin(0.5), 3);

  // sobre cerrado con sello de corazón
  const cuerpo = s.add.graphics()
    .fillStyle(0xf3d9c4).fillRoundedRect(-170, -105, 340, 210, 8)
    .fillStyle(0xe9c6b0).fillTriangle(-170, 105, 0, -5, 170, 105)
    .fillStyle(0xfbe7d6).fillTriangle(-170, -105, 0, 25, 170, -105)
    .lineStyle(2, 0xc99a8a).strokeTriangle(-170, -105, 0, 25, 170, -105)
    .fillStyle(0xc4264a).fillCircle(0, 22, 27);
  const sello = s.add.text(0, 22, '♥', letra(28, '#ffd0dc', true)).setOrigin(0.5);
  const sobre = fijar(s.add.container(ANCHO / 2, ALTO / 2, [cuerpo, sello]), 1).setScale(0.2).setAngle(-10);
  s.tweens.add({ targets: sobre, scale: 1, angle: -3, duration: 450, ease: 'Back.out' });

  // hoja de papel con renglones
  const papel = s.add.graphics()
    .fillStyle(0x000000, 0.3).fillRect(-222, -192, 460, 400)
    .fillStyle(0xfff6e6).fillRect(-230, -200, 460, 400)
    .lineStyle(2, 0xe58aa8).strokeRect(-218, -188, 436, 376);
  for (let y = -90; y <= 110; y += 40) papel.lineStyle(1, 0xd9c3d6).lineBetween(-190, y, 190, y);
  const cuerpoCarta = s.add.text(0, 0, texto, { ...tinta(22), align: 'center', lineSpacing: 10, wordWrap: { width: 390 } }).setOrigin(0.5);
  // las cartas largas usan letra un poco más chica para entrar en la hoja
  for (let t = 21; cuerpoCarta.height > 250 && t >= 14; t--) cuerpoCarta.setFontSize(t).setLineSpacing(6);
  const hoja = fijar(s.add.container(ANCHO / 2, ALTO / 2 + 6, [
    papel,
    s.add.text(-190, -160, 'Para Zoe,', tinta(26, '#c4264a')),
    cuerpoCarta,
    s.add.text(190, 150, 'Con amor, Valen ♥', tinta(20, '#c4264a')).setOrigin(1, 0.5),
    s.add.text(-190, 150, `${n} de 4`, letra(13, '#9a7a94')).setOrigin(0, 0.5),
  ]), 2).setVisible(false);

  let abierta = false, desde = s.time.now;
  const zona = fijar(s.add.zone(0, 0, ANCHO, ALTO).setOrigin(0).setInteractive({ useHandCursor: true }), 4);
  const tocar = () => {
    if (s.time.now - desde < 600) return;
    desde = s.time.now;
    tecla();
    if (!abierta) {
      abierta = true;
      titulo.setVisible(false);
      ayuda.setText('Tocá o apretá E para guardarla');
      s.tweens.add({ targets: sobre, y: ALTO + 160, alpha: 0, duration: 350, ease: 'Cubic.in' });
      hoja.setVisible(true).setScale(0.3, 0.05).setAngle(-8);
      s.tweens.add({ targets: hoja, scaleX: 1, scaleY: 1, angle: 1.5, delay: 200, duration: 500, ease: 'Back.out' });
      return;
    }
    piezas.forEach((o) => o.destroy());
    velo.destroy();
    alCerrar();
  };
  zona.on('pointerdown', tocar);
  return tocar;
}
