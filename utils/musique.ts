// Musique originale, fabriquée par le navigateur : aucun fichier, aucun extrait de l'émission.
export type Ambiance = 'salle' | 'lecture' | 'suspense' | 'juste' | 'faux' | 'victoire';

const PAS = 60 / 104 / 2; // une croche
const hz = (note: number) => 440 * 2 ** ((note - 69) / 12);
// Une mesure de 8 croches par accord : basse puis trois notes tenues.
const ACCORDS = [[38, 62, 65, 69], [38, 62, 67, 70], [36, 60, 63, 69], [37, 61, 64, 67]];

function note(ctx: BaseAudioContext, sortie: AudioNode, t: number, n: number, duree: number, volume: number, forme: OscillatorType, coupure: number, attaque = 0.01) {
  const o = ctx.createOscillator();
  const f = ctx.createBiquadFilter();
  const g = ctx.createGain();
  o.type = forme;
  o.frequency.value = hz(n);
  f.type = 'lowpass';
  f.frequency.value = coupure;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(volume, t + attaque);
  g.gain.setValueAtTime(volume, Math.max(t + attaque, t + duree * 0.5));
  g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  o.connect(f).connect(g).connect(sortie);
  o.start(t);
  o.stop(t + duree + 0.02);
}

// Joue la croche numéro « pas ». La lecture n'a que la nappe et un battement, pour laisser entendre la voix.
export function croche(ctx: BaseAudioContext, sortie: AudioNode, ambiance: Ambiance, pas: number, t: number) {
  const accord = ACCORDS[Math.floor(pas / 8) % ACCORDS.length];
  const temps = pas % 8;
  if (temps === 0) for (const n of accord.slice(1)) for (const ecart of [-0.06, 0.06]) note(ctx, sortie, t, n + ecart, PAS * 8.6, 0.035, 'sawtooth', ambiance === 'salle' ? 1100 : 750, 0.5);
  if (temps === 0) note(ctx, sortie, t, accord[0], PAS * 7, 0.2, 'triangle', 500, 0.03);
  if (ambiance === 'salle') note(ctx, sortie, t, accord[1 + [0, 1, 2, 1][temps % 4]] + 12, PAS * 1.6, 0.045, 'triangle', 2500);
  if (ambiance === 'lecture' && (temps === 0 || temps === 1)) note(ctx, sortie, t, 33, 0.22, 0.22, 'sine', 300);
  if (ambiance === 'suspense') {
    note(ctx, sortie, t, accord[0] + (temps === 7 ? 1 : 0), PAS * 0.8, 0.14, 'sawtooth', 420);
    if (temps % 2 === 0) note(ctx, sortie, t, 33, 0.2, 0.28, 'sine', 300);
    note(ctx, sortie, t, 98, 0.04, temps % 2 ? 0.018 : 0.035, 'square', 6000, 0.002);
  }
}

// Les fins : montée claire, chute sombre, ou fanfare.
export function signal(ctx: BaseAudioContext, sortie: AudioNode, ambiance: Ambiance, t: number) {
  if (ambiance === 'juste') {
    [62, 66, 69, 74].forEach((n, i) => note(ctx, sortie, t + i * 0.09, n, 0.5, 0.13, 'triangle', 3500));
    for (const n of [50, 62, 66, 69, 78]) note(ctx, sortie, t + 0.4, n, 1.8, 0.08, 'sawtooth', 1800, 0.03);
  } else if (ambiance === 'faux') {
    [57, 56, 53].forEach((n, i) => note(ctx, sortie, t + i * 0.22, n, 0.5, 0.13, 'sawtooth', 900));
    for (const n of [26, 38, 44, 50]) note(ctx, sortie, t + 0.66, n, 1.8, 0.11, 'sawtooth', 500, 0.03);
  } else if (ambiance === 'victoire') {
    [[62, 0], [62, 0.18], [62, 0.36], [69, 0.54], [67, 0.9], [69, 1.08], [74, 1.26]].forEach(([n, d]) => { note(ctx, sortie, t + d, n, 0.4, 0.12, 'sawtooth', 2600); note(ctx, sortie, t + d, n - 12, 0.4, 0.08, 'triangle', 2000); });
    for (const n of [38, 50, 57, 62, 66, 69, 74]) note(ctx, sortie, t + 1.44, n, 3, 0.06, 'sawtooth', 2200, 0.05);
  }
}

export function creerMusique() {
  let ctx: AudioContext | undefined;
  let bus: GainNode | undefined;
  let scene: GainNode | undefined;
  let boucle: ReturnType<typeof setInterval> | undefined;
  let courante: Ambiance | undefined;

  const arreter = () => {
    clearInterval(boucle);
    courante = undefined;
    if (!ctx || !scene) return;
    const s = scene;
    s.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
    setTimeout(() => s.disconnect(), 600);
    scene = undefined;
  };
  return {
    arreter,
    // À appeler après un geste : les navigateurs refusent le son avant.
    jouer(ambiance: Ambiance) {
      if (ambiance === courante) { ctx?.resume(); return; }
      if (!ctx) {
        if (!window.AudioContext) return;
        const session = (navigator as any).audioSession;
        if (session) session.type = 'playback'; // iPhone : sonne même en mode silencieux
        ctx = new AudioContext();
        bus = ctx.createGain();
        bus.gain.value = 0.8;
        bus.connect(ctx.createDynamicsCompressor()).connect(ctx.destination);
      }
      ctx.resume();
      arreter();
      courante = ambiance;
      const c = ctx;
      const s = scene = c.createGain();
      s.connect(bus!);
      let t = c.currentTime + 0.08;
      if (ambiance === 'juste' || ambiance === 'faux' || ambiance === 'victoire') return signal(c, s, ambiance, t);
      let pas = 0;
      const remplir = () => {
        if (t < c.currentTime) t = c.currentTime + 0.05; // page restée en arrière-plan
        while (t < c.currentTime + 1.3) { croche(c, s, ambiance, pas++, t); t += PAS; }
      };
      remplir();
      boucle = setInterval(remplir, 250);
    },
    fermer() { arreter(); ctx?.close(); ctx = undefined; },
  };
}
