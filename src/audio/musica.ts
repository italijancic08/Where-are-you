import Phaser from 'phaser';
import { audio, pausa } from './sonidos';

// Música de fondo de un nivel, en bucle.
// Se apaga de a poco al pasar de nivel con irA() y se corta al salir de la escena.
// Devuelve una función para subir o bajar el volumen de a poco; con .cambiar(ruta) pone otro tema
// y con .actualizar() la corta o la reanuda según la opción de sonido.
export function musica(escena: Phaser.Scene, ruta: string, volumen: number) {
  const pista = new Audio(ruta);
  pista.loop = true;
  pista.volume = volumen;
  const tocar = () => { if (audio.activo && !pausa.activa && !document.hidden) void pista.play().catch(() => {}); };
  const visibilidad = () => { if (document.hidden) pista.pause(); else tocar(); };
  const desvanecer = (ms: number) => { escena.tweens.add({ targets: pista, volume: 0, duration: ms }); };
  // si el navegador bloquea el sonido, arranca con el primer toque o tecla
  addEventListener('pointerdown', tocar);
  addEventListener('keydown', tocar);
  document.addEventListener('visibilitychange', visibilidad);
  const frenar = () => pista.pause();
  escena.events.on('pause', frenar);
  escena.events.on('resume', tocar);
  escena.events.once('salida', desvanecer);
  escena.events.once('shutdown', () => {
    pista.pause();
    removeEventListener('pointerdown', tocar);
    removeEventListener('keydown', tocar);
    document.removeEventListener('visibilitychange', visibilidad);
    escena.events.off('salida', desvanecer);
    escena.events.off('pause', frenar);
    escena.events.off('resume', tocar);
  });
  tocar();
  return Object.assign(
    (destino: number, ms: number) => { escena.tweens.add({ targets: pista, volume: destino, duration: ms }); },
    {
      cambiar: (otra: string) => { pista.src = otra; tocar(); },
      actualizar: () => { if (audio.activo) tocar(); else pista.pause(); },
    },
  );
}
