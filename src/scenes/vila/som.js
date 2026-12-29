// Efeitos curtos feitos na hora, só depois que a pessoa liga o som.
let ctx = null, ligado = false
const nota = (f, dur, vol, tipo = 'square', atraso = 0, ate = f) => {
  if (!ligado || !ctx) return
  const t = ctx.currentTime + atraso, o = ctx.createOscillator(), g = ctx.createGain()
  o.type = tipo
  o.frequency.setValueAtTime(f, t)
  o.frequency.exponentialRampToValueAtTime(ate, t + dur)
  g.gain.setValueAtTime(vol, t)
  g.gain.exponentialRampToValueAtTime(1e-4, t + dur)
  o.connect(g).connect(ctx.destination)
  o.start(t)
  o.stop(t + dur + 0.02)
}
const PENTA = [262, 294, 330, 392, 440, 523, 587, 659, 784]
export const som = {
  alterna() {
    ligado = !ligado
    if (ligado) { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); som.ok() }
    return ligado
  },
  passo: () => nota(150, 0.04, 0.015, 'triangle', 0, 90),
  letra: () => nota(620, 0.025, 0.012),
  ok: () => { nota(660, 0.07, 0.03); nota(990, 0.1, 0.03, 'square', 0.07) },
  porta: () => { nota(520, 0.1, 0.035, 'square', 0, 390); nota(390, 0.16, 0.035, 'square', 0.1, 260) },
  volta: () => nota(330, 0.1, 0.03, 'square', 0, 495),
  ladrilho: (i) => nota(PENTA[i % 9], 0.22, 0.05, 'triangle'),
  nota: (i) => nota(PENTA[i % 9] * 2, 0.3, 0.035, 'triangle'),
  fim: () => [523, 659, 784, 1047].forEach((f, i) => nota(f, 0.18, 0.035, 'square', i * 0.12)),
}
