import { audio, pausa } from './sonidos';

// "Drive": suena sin cortes desde el viaje al hotel hasta el final, aunque cambie la escena
const VOLUMEN = 0.6;
let pista: HTMLAudioElement | undefined;
let cambio: ReturnType<typeof setInterval> | undefined;

const tocar = () => { if (audio.activo && !pausa.activa && !document.hidden) void pista?.play().catch(() => {}); };
addEventListener('pointerdown', tocar);
addEventListener('keydown', tocar);
document.addEventListener('visibilitychange', () => { if (document.hidden) pista?.pause(); else tocar(); });

function fundir(destino: number, ms: number, fin?: () => void) {
  const p = pista;
  if (!p) return;
  clearInterval(cambio);
  const desde = p.volume, inicio = performance.now();
  cambio = setInterval(() => {
    const k = ms ? Math.min(1, (performance.now() - inicio) / ms) : 1;
    p.volume = desde + (destino - desde) * k;
    if (k === 1) { clearInterval(cambio); fin?.(); }
  }, 50);
}

export const cancionFinal = {
  // si ya está sonando, no vuelve a empezar
  empezar() {
    if (!audio.activo) return;
    if (!pista) {
      pista = new Audio('assets/audio/drive.mp3');
      pista.loop = true; // por si tarda más de lo que dura la canción
      pista.volume = 0;
    }
    fundir(VOLUMEN, 1200);
    tocar();
  },
  pausar() { pista?.pause(); },
  seguir() { tocar(); },
  bajar(ms: number) { fundir(0, ms); },
  subir(ms: number) { fundir(VOLUMEN, ms); },
  parar(ms = 0) { fundir(0, ms, () => { pista?.pause(); pista = undefined; }); },
};
