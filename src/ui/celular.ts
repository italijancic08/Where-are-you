import Phaser from 'phaser';
import { ALTO, ANCHO } from '../config/juego';
import { enviado, tecla } from '../audio/sonidos';
import { letra, panel, retrato } from './tema';

const ANCHO_GLOBO = 370;
const estilo = (color: string) => ({
  fontFamily: 'Arial, sans-serif', fontSize: '15px', color, resolution: 2,
  wordWrap: { width: ANCHO_GLOBO - 106 },
});

// Notificaciones abajo a la derecha: globo oscuro + pastilla blanca con el contacto
export function crearCelular(s: Phaser.Scene) {
  const pila: Phaser.GameObjects.Container[] = [];
  // sube los globos; "libre" deja lugar abajo para el cuadro de escritura
  const acomodar = (libre = 0) => {
    let base = ALTO - 20 - libre;
    pila.forEach((c) => {
      base -= c.height;
      s.tweens.add({ targets: c, y: base, duration: 220, ease: 'Cubic.out' });
      base -= 10;
    });
  };

  const enviar = (texto: string, contacto: string) => {
    // tarjeta con retrato, nombre y "Ahora"
    const t = s.add.text(92, 34, texto, estilo('#ffffff'));
    const alto = Math.max(88, t.height + 46);
    const g = panel(s.add.graphics(), 0, 0, ANCHO_GLOBO, alto, 0x8f7ab8);
    const foto = retrato(s, contacto === 'Zoe' ? 'zoe' : 'val', 12, 12, 66);
    const globo = s.add.graphics().fillStyle(0x2ecc71).fillCircle(76, 74, 10).fillStyle(0xffffff).fillRoundedRect(70, 70, 12, 8, 3);
    const n = s.add.text(92, 11, `${contacto} ♡`, letra(16, '#ffffff', true));
    const h = s.add.text(ANCHO_GLOBO - 14, 12, 'Ahora', letra(13, '#b9aed0')).setOrigin(1, 0);
    const caja = s.add.container(ANCHO - ANCHO_GLOBO - 20, ALTO, [g, ...foto, globo, t, n, h]).setSize(ANCHO_GLOBO, alto).setDepth(10);
    pila.unshift(caja);
    acomodar();
  };

  // Zoe escribe letra por letra y recién después se envía
  const escribir = (texto: string, contacto: string, alEnviar: () => void) => {
    const t = s.add.text(18, 12, texto, { ...estilo('#ffffff'), wordWrap: { width: ANCHO_GLOBO - 70 } });
    const alto = Math.max(44, t.height + 24);
    t.setText('|');
    const g = panel(s.add.graphics(), 0, 0, ANCHO_GLOBO, alto);
    const boton = s.add.circle(ANCHO_GLOBO - 23, alto - 22, 16, 0x9a9aa2);
    const flecha = s.add.text(boton.x, boton.y, '➤', estilo('#ffffff')).setOrigin(0.5);
    const caja = s.add.container(ANCHO - ANCHO_GLOBO - 20, ALTO - alto - 20, [g, t, boton, flecha]).setDepth(10);
    acomodar(alto + 10);

    const letras = Array.from(texto);
    let i = 0;
    const siguiente = () => {
      if (i < letras.length) {
        const letra = letras[i++];
        t.setText(letras.slice(0, i).join('') + '|');
        if (letra !== ' ') tecla();
        s.time.delayedCall(Phaser.Math.Between(60, 130) + ('.?!,'.includes(letra) ? 220 : 0), siguiente);
        return;
      }
      t.setText(texto);
      s.time.delayedCall(450, () => {
        boton.setFillStyle(0xff5fa2);
        s.tweens.add({ targets: [boton, flecha], scale: 1.25, duration: 100, yoyo: true });
        s.time.delayedCall(250, () => {
          caja.destroy();
          enviar(texto, contacto);
          enviado();
          alEnviar();
        });
      });
    };
    s.time.delayedCall(400, siguiente);
  };

  return { enviar, escribir };
}
