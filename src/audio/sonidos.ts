let ctx: AudioContext | undefined;
export const audio = { activo: true };

export function notificacion(): void {
  if (!audio.activo) return;
  ctx ??= new AudioContext();
  void ctx.resume();
  [880, 1320].forEach((f, i) => {
    const o = ctx!.createOscillator(), g = ctx!.createGain(), t = ctx!.currentTime + i * 0.09;
    o.type = 'square';
    o.frequency.value = f;
    g.gain.setValueAtTime(0.06, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    o.connect(g).connect(ctx!.destination);
    o.start(t);
    o.stop(t + 0.15);
  });
}
