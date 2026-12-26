// Interfaz de juego con el mismo aspecto que el nivel 1:
// objetivo, cuadro de diálogo con retrato y etiqueta "E" sobre lo que está cerca.
import Phaser from 'phaser';
import { cara, letra, panel, retrato, Quien, ROSA } from './tema';

// el tercer dato, opcional, cambia el nombre que se muestra
export type Linea = [Quien, string, string?];
const NOMBRES: Record<Quien, string> = { zoe: 'Zoe', val: 'Valen', cano: 'Cano', mozo: 'Mozo' };
// x, y, ancho y alto en el mundo
export type Zona = [number, number, number, number];

export function crearInterfaz(s: Phaser.Scene) {
  // objetivo
  const g = s.add.graphics();
  panel(g, 660, 12, 288, 84);
  const circulo = s.add.circle(684, 34, 12, ROSA);
  const signo = s.add.text(684, 34, '!', letra(17, '#ffffff', true)).setOrigin(0.5);
  const titulo = s.add.text(704, 20, 'Objetivo:', letra(16, '#ff8fc8', true));
  const meta = s.add.text(704, 44, '', letra(13));
  const cartas = s.add.text(704, 68, '', letra(13, '#ffe38a', true));
  [g, circulo, signo, titulo, meta, cartas].forEach((o) => o.setScrollFactor(0).setDepth(2000));

  // cuadro de diálogo
  const fondo = panel(s.add.graphics(), 20, 372, 920, 154);
  const linea = s.add.graphics().fillStyle(ROSA).fillRect(176, 388, 2, 122).fillRect(196, 420, 724, 2);
  const [atardecer, foto] = retrato(s, 'zoe', 34, 384, 130);
  const nombre = s.add.text(196, 388, '', letra(22, '#ff8fc8', true));
  const frase = s.add.text(196, 432, '', { ...letra(19), wordWrap: { width: 710 } });
  const seguir = s.add.text(922, 508, 'E  Continuar ▶', letra(14)).setOrigin(1, 0.5);
  const zona = s.add.zone(20, 372, 920, 154).setOrigin(0).setInteractive({ useHandCursor: true });
  const caja = s.add.container(0, 0, [fondo, atardecer, foto, linea, nombre, frase, seguir, zona]).setDepth(2100).setVisible(false);
  caja.setScrollFactor(0, 0, true);

  let cola: Linea[] = [];
  let alCerrar: (() => void) | undefined;
  const mostrar = ([quien, texto, alias]: Linea) => {
    (foto as Phaser.GameObjects.Image).setTexture(cara(s, quien));
    nombre.setText(alias ?? NOMBRES[quien]);
    frase.setText(texto);
    caja.setVisible(true);
  };
  const decir = (lineas: Linea[], fin?: () => void) => {
    cola = lineas.slice(1);
    alCerrar = fin;
    mostrar(lineas[0]);
  };
  const avanzar = () => {
    const sig = cola.shift();
    if (sig) { mostrar(sig); return; }
    caja.setVisible(false);
    const fin = alCerrar;
    alCerrar = undefined;
    fin?.();
  };
  zona.on('pointerdown', avanzar);

  // marco amarillo + etiqueta "E  Examinar"
  const marca = s.add.graphics().setDepth(1500);
  const aviso = s.add.container(0, 0).setDepth(1600).setVisible(false);
  const avisar = (r?: Zona, texto = '', alTocar?: () => void, conMarco = true) => {
    marca.clear();
    aviso.removeAll(true).setVisible(!!r);
    if (!r) return;
    const [x, y, w, h] = r;
    if (conMarco) marca.lineStyle(3, 0xffe38a).strokeRoundedRect(x - 4, y - 4, w + 8, h + 8, 6);
    const t = s.add.text(42, 9, texto, letra(15, '#ffffff', true));
    const ancho = t.width + 56;
    const f = panel(s.add.graphics(), 0, 0, ancho, 36);
    f.fillStyle(0xffffff).fillRoundedRect(9, 7, 23, 22, 5);
    const e = s.add.text(20, 18, 'E', letra(14, '#1b1230', true)).setOrigin(0.5);
    const toque = s.add.zone(0, 0, ancho, 36).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerdown', () => alTocar?.());
    const mundo = s.cameras.main.getBounds().width;
    aviso.add([f, t, e, toque]).setPosition(
      Phaser.Math.Clamp(x + w / 2 - ancho / 2, 8, mundo - ancho - 8), Math.max(104, y - 44));
  };

  return {
    decir, avanzar, avisar,
    get abierto() { return caja.visible; },
    objetivo: (texto: string) => meta.setText(texto),
    contarCartas: (n: number) => cartas.setText(`💌 Cartas de amor ${n}/4`),
  };
}
