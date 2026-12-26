// @ts-nocheck
// Sonidos del nivel 2: ciudad, motor, otros autos y música
import { audio, pausa } from './sonidos';

export function sonidosViaje(conMusica = true) {
  if (!audio.activo) return { actualizar: () => {}, desvanecer: (_ms) => {}, apagar: () => {}, pausar: () => {}, seguir: () => {} };
  const VOL_MUSICA = 0.6; // subir o bajar la canción (0 a 1)
  const musica = conMusica ? new Audio('assets/audio/i-ran.mp3') : { loop: true, volume: 0, play: () => Promise.resolve(), pause: () => {} };
  musica.loop = true;
  musica.volume = VOL_MUSICA;

  const ac = new AudioContext();
  const general = ac.createGain();
  general.gain.value = conMusica ? 1 : 0.55; // más bajo para que se escuche la canción del final
  general.connect(ac.destination);

  // ruido suave que se repite: base de la ciudad y de los autos
  const ruido = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const datos = ruido.getChannelData(0);
  for (let i = 0, v = 0; i < datos.length; i++) { v = (v + 0.02 * (Math.random() * 2 - 1)) / 1.02; datos[i] = v * 3.5; }

  const ganancia = (destino) => { const g = ac.createGain(); g.gain.value = 0; g.connect(destino); return g; };
  const filtro = (tipo, f, destino) => { const n = ac.createBiquadFilter(); n.type = tipo; n.frequency.value = f; n.connect(destino); return n; };
  const fuenteRuido = (destino) => { const s = ac.createBufferSource(); s.buffer = ruido; s.loop = true; s.connect(destino); s.start(); };
  const oscilador = (tipo, f, destino) => { const o = ac.createOscillator(); o.type = tipo; o.frequency.value = f; o.connect(destino); o.start(); return o; };
  const ir = (param, valor, t = 0.08) => param.setTargetAtTime(valor, ac.currentTime, t);

  // ciudad
  const ciudad = ganancia(general);
  fuenteRuido(filtro('lowpass', 700, ciudad));

  // motor: dos ondas y un "golpeteo" de monocilíndrico
  const motor = ganancia(general);
  const golpe = ac.createGain();
  golpe.gain.value = 0.7;
  golpe.connect(motor);
  const tono = filtro('lowpass', 500, golpe);
  const osc1 = oscilador('sawtooth', 45, tono);
  const osc2 = oscilador('square', 22, tono);
  const profundidad = ac.createGain();
  profundidad.gain.value = 0.3;
  profundidad.connect(golpe.gain);
  const pulso = oscilador('sine', 22, profundidad);

  // autos: uno de frente y otro en tu mismo sentido
  const vozAuto = () => {
    const lado = ac.createStereoPanner();
    lado.connect(general);
    const g = ganancia(lado);
    fuenteRuido(filtro('bandpass', 500, g));
    const zumbido = ac.createGain();
    zumbido.gain.value = 0.25;
    zumbido.connect(g);
    return { g, lado, o: oscilador('sawtooth', 80, filtro('lowpass', 350, zumbido)) };
  };
  const enContra = vozAuto(), aFavor = vozAuto();

  const bocina = (volumen) => {
    const g = ac.createGain(), t = ac.currentTime;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(volumen, t + 0.03);
    g.gain.setValueAtTime(volumen, t + 0.28);
    g.gain.linearRampToValueAtTime(0, t + 0.36);
    g.connect(filtro('lowpass', 1400, general));
    for (const f of [392, 494]) {
      const o = ac.createOscillator();
      o.type = 'square'; o.frequency.value = f; o.connect(g); o.start(t); o.stop(t + 0.4);
    }
  };

  const choque = () => {
    const g = ac.createGain(), t = ac.currentTime;
    g.gain.setValueAtTime(0.6, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    g.connect(filtro('lowpass', 900, general));
    const s = ac.createBufferSource();
    s.buffer = ruido; s.connect(g); s.start(t); s.stop(t + 0.4);
  };

  const despertar = () => {
    if (document.hidden || pausa.activa || !audio.activo) return;
    void ac.resume().catch(() => {});
    void musica.play().catch(() => {});
  };
  addEventListener('pointerdown', despertar);
  addEventListener('keydown', despertar);
  const visibilidad = () => {
    if (document.hidden) { musica.pause(); void ac.suspend().catch(() => {}); } else despertar();
  };
  document.addEventListener('visibilitychange', visibilidad);
  despertar();

  let proximaBocina = 4, golpeado = false;
  // se llama en cada cuadro con el estado del viaje
  const actualizar = (dt, { v, acelera, llego, choco, urbano, d, x, autos }) => {
    // motor con 4 marchas: el tono sube y vuelve a caer en cada cambio
    const q = v / 45, marcha = Math.min(3, Math.floor(q * 4));
    const vueltas = marcha ? 0.45 + (q * 4 - marcha) * 0.55 : q * 4;
    const f = 34 + vueltas * 62 + marcha * 5;
    ir(osc1.frequency, f); ir(osc2.frequency, f / 2); ir(pulso.frequency, f / 2);
    ir(tono.frequency, 320 + vueltas * 600 + (acelera ? 350 : 0));
    ir(motor.gain, llego ? 0 : 0.07 + q * 0.04 + (acelera ? 0.04 : 0), llego ? 0.5 : 0.1);

    ir(ciudad.gain, llego ? 0.1 : urbano ? 0.45 : 0.18, 0.8);
    proximaBocina -= dt;
    if (proximaBocina <= 0) {
      if (urbano && !llego) bocina(0.03 + Math.random() * 0.03);
      proximaBocina = 5 + Math.random() * 7;
    }

    for (const [voz, contra] of [[enContra, true], [aFavor, false]]) {
      let cerca, dist = 70;
      for (const a of autos) {
        const r = Math.abs(a.d - d);
        if ((a.v < 0) === contra && r < dist) { cerca = a; dist = r; }
      }
      const fuerza = cerca && !llego ? (1 - dist / 70) ** 2 : 0;
      ir(voz.g.gain, fuerza * 0.75);
      if (!cerca) continue;
      // efecto Doppler: más agudo al acercarse, más grave al alejarse
      ir(voz.o.frequency, (contra ? 95 : 75) * (cerca.d > d ? 1.12 : 0.85));
      ir(voz.lado.pan, Math.max(-0.8, Math.min(0.8, cerca.u - x)));
    }

    if (choco && !golpeado) choque();
    golpeado = choco;
  };

  // baja todo de a poco: canción, motor, ciudad y autos
  const desvanecer = (ms) => {
    general.gain.setTargetAtTime(0, ac.currentTime, ms / 4000);
    const desde = musica.volume, inicio = performance.now();
    const bajar = setInterval(() => {
      const resto = Math.max(0, 1 - (performance.now() - inicio) / ms);
      musica.volume = desde * resto;
      if (!resto) clearInterval(bajar);
    }, 50);
  };

  const apagar = () => {
    musica.pause();
    removeEventListener('pointerdown', despertar);
    removeEventListener('keydown', despertar);
    document.removeEventListener('visibilitychange', visibilidad);
    void ac.close();
  };
  const pausar = () => { musica.pause(); void ac.suspend().catch(() => {}); };
  return { actualizar, desvanecer, apagar, pausar, seguir: despertar };
}
