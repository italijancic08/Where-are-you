import Phaser from 'phaser';
import { ALTO, ANCHO } from '../config/juego';
import { enviado, tecla } from '../audio/sonidos';

const ANCHO_GLOBO = 270;
const estilo = (color: string) => ({
  fontFamily: 'Arial, sans-serif', fontSize: '15px', color, resolution: 2,
  wordWrap: { width: ANCHO_GLOBO - 28 },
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
    const t = s.add.text(14, 10, texto, estilo('#ffffff'));
    const alto = t.height + 20;
    const g = s.add.graphics();
    g.fillStyle(0x3b302c, 0.85).fillRoundedRect(0, 0, ANCHO_GLOBO, alto, 14);
    g.fillStyle(0xffffff).fillRoundedRect(24, alto + 4, ANCHO_GLOBO - 24, 28, 14);
    const n = s.add.text(38, alto + 10, `➜  ${contacto}`, { ...estilo('#1b1b1f'), fontStyle: 'bold' });
    const caja = s.add.container(ANCHO - ANCHO_GLOBO - 20, ALTO, [g, t, n]).setSize(ANCHO_GLOBO, alto + 32).setDepth(10);
    pila.unshift(caja);
    acomodar();
  };

  // Zoe escribe letra por letra y recién después se envía
  const escribir = (texto: string, contacto: string, alEnviar: () => void) => {
    const t = s.add.text(18, 12, texto, { ...estilo('#1b1b1f'), wordWrap: { width: ANCHO_GLOBO - 70 } });
    const alto = Math.max(44, t.height + 24);
    t.setText('|');
    const g = s.add.graphics().fillStyle(0xffffff).fillRoundedRect(0, 0, ANCHO_GLOBO, alto, 22);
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

  // saca las notificaciones de la pantalla
  const limpiar = () => {
    pila.splice(0).forEach((c) => s.tweens.add({ targets: c, x: ANCHO, alpha: 0, duration: 350, onComplete: () => c.destroy() }));
  };

  return { enviar, escribir, limpiar };
}
