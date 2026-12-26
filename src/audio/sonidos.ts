let ctx: AudioContext | undefined;
// "Sonido: no" se recuerda al pasar por el viaje (nivel 2), que es otra página
const mudo = (): boolean => { try { return sessionStorage.getItem('mudo') === '1'; } catch { return false; } };
let activo = !mudo();
// mientras está en pausa, ningún tema puede volver a arrancar solo
export const pausa = { activa: false };
export const audio = {
  get activo() { return activo; },
  set activo(valor: boolean) {
    activo = valor;
    try { sessionStorage.setItem('mudo', valor ? '0' : '1'); } catch { /* sin almacenamiento */ }
  },
};

function tonos(frecuencias: number[], paso: number, dura: number, volumen: number, tipo: OscillatorType): void {
  if (!audio.activo) return;
  ctx ??= new AudioContext();
  void ctx.resume();
  frecuencias.forEach((f, i) => {
    const o = ctx!.createOscillator(), g = ctx!.createGain(), t = ctx!.currentTime + i * paso;
    o.type = tipo;
    o.frequency.value = f;
    g.gain.setValueAtTime(volumen, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dura);
    o.connect(g).connect(ctx!.destination);
    o.start(t);
    o.stop(t + dura);
  });
}

export const notificacion = (): void => tonos([880, 1320], 0.09, 0.15, 0.06, 'square');
export const tecla = (): void => tonos([1500 + Math.random() * 300], 0, 0.03, 0.025, 'triangle');
export const paso = (): void => tonos([1500 + Math.random() * 300], 0, 0.04, 0.08, 'triangle');
export const enviado = (): void => tonos([520, 780, 1170], 0.05, 0.12, 0.07, 'sine');
