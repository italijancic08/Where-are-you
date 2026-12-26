import { audio, pausa } from './sonidos';

// Musiquita cómica para el final del "NO", generada por el navegador. Devuelve cómo apagarla.
export function musicaComica(): () => void {
  if (!audio.activo) return () => {};
  const ac = new AudioContext();
  void ac.resume();
  const notas = [262, 392, 330, 392, 294, 440, 349, 440, 262, 392, 330, 523, 494, 440, 392, 0];
  let i = 0;
  const tocar = () => {
    const f = notas[i++ % notas.length];
    if (!f || document.hidden || !audio.activo || pausa.activa) return;
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.type = 'square';
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * 0.94, t + 0.16);
    g.gain.setValueAtTime(0.05, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    o.connect(g).connect(ac.destination);
    o.start(t);
    o.stop(t + 0.2);
  };
  const reloj = setInterval(tocar, 210);
  return () => { clearInterval(reloj); void ac.close(); };
}
