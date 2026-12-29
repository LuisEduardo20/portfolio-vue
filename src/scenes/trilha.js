// Som da cena: uma música toca do começo ao fim, e por cima dela a água e o café seguem o que acontece na tela.
// A música foi composta e sintetizada em scripts/cafe/musica.py.
// A água é a gravação do vídeo do Luis, emendada em si mesma para não ter fim.
import { registraMidia, som } from './som.js'
import { limita, menosMovimento, suave } from './util.js'

// quanto de água e de café está caindo em cada momento, de 0 a 1
export const fluxo = (t) => ({ agua: suave(t, 3.85, 4.15) * (1 - suave(t, 8.05, 8.3)), cafe: suave(t, 13.3, 13.5) * (1 - suave(t, 14.95, 15.15)) })

// batidas: [tempo da cena, frequências, duração, volume]
const batidas = (pousa) => [
  [10.05, [410, 1130, 2240, 3610], 0.16, 0.1],
  [12.05, [1480, 2960, 4730], 0.11, 0.07],
  [16.75, [980, 2350, 3900], 0.12, 0.07],
  [pousa, [1720, 3380, 5240, 6900], 0.2, 0.09],
]

// pousa: quando a xícara encosta na mesa, ao lado do aparelho
export const criaTrilha = (url, urlMusica, pousa) => {
  const BATIDAS = batidas(pousa)
  const trilha = { acompanha() {}, gota() {}, ctx: null, geral: null }
  if (menosMovimento.matches) return trilha
  const arquivo = fetch(url).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.status))))
  arquivo.catch(() => {})
  const disco = fetch(urlMusica).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.status))))
  disco.catch(() => {})
  let faixa = null, toca = null
  let ctx, geral, agua, cafe, sala, antes = 0, ultima = 0

  const emenda = (b) => {
    // iguala o volume ao longo do trecho e cruza o fim com o começo
    const sr = b.sampleRate, a = b.getChannelData(0), i0 = Math.floor(0.2 * sr), n = Math.floor(3.3 * sr), x = Math.floor(0.6 * sr), j = Math.floor(0.2 * sr)
    const q = new Float32Array(n)
    let e = 0
    for (let i = -j; i < n; i++) {
      const v = a[i0 + i] || 0
      e += (v * v - e) / j
      if (i >= 0) q[i] = (v * 0.09) / Math.sqrt(e + 1e-5)
    }
    const s = ctx.createBuffer(1, n - x, sr), d = s.getChannelData(0)
    for (let i = 0; i < n - x; i++) {
      const k = Math.min(1, i / x)
      d[i] = q[i] * Math.sin((k * Math.PI) / 2) + (i < x ? q[n - x + i] * Math.cos((k * Math.PI) / 2) : 0)
    }
    return s
  }
  const fonte = (buffer, tom, corte) => {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain()
    s.buffer = buffer
    s.loop = true
    s.playbackRate.value = tom
    f.type = 'lowpass'
    f.frequency.value = corte
    g.gain.value = 0
    s.connect(f).connect(g).connect(geral)
    s.start()
    return g.gain
  }
  const abre = () => {
    if (ctx) {
      if (ctx.state !== 'running') ctx.resume()
      return
    }
    ctx = trilha.ctx = new (window.AudioContext || window.webkitAudioContext)()
    geral = trilha.geral = ctx.createGain()
    geral.gain.value = 0
    geral.connect(ctx.destination)
    ctx.resume()
    // ar da sala, bem baixo, para o silêncio não soar como falha
    const n = ctx.sampleRate * 4, r = ctx.createBuffer(1, n, ctx.sampleRate), d = r.getChannelData(0)
    let p = 0
    for (let i = 0; i < n; i++) d[i] = p = p * 0.985 + (Math.random() * 2 - 1) * 0.05
    for (let i = 0, x = ctx.sampleRate / 2; i < x; i++) d[i] = d[i] * (i / x) + d[n - x + i] * (1 - i / x)
    sala = fonte(r, 1, 900)
    disco.then((b) => ctx.decodeAudioData(b.slice(0))).then((b) => (faixa = b)).catch((e) => console.warn('Cena sem a música:', e.message))
    arquivo.then((b) => ctx.decodeAudioData(b.slice(0))).then((b) => {
      const s = emenda(b)
      agua = fonte(s, 1, 9000)
      cafe = fonte(s, 0.8, 3400)
    }).catch((e) => console.warn('Cena sem o som da água:', e.message))
  }
  // a música anda junto com o relógio da cena: entra no ponto certo mesmo se o som for ligado no meio
  const paraMusica = () => {
    if (!toca) return
    const { s, g } = toca
    toca = null
    g.gain.cancelScheduledValues(ctx.currentTime)
    g.gain.setTargetAtTime(0, ctx.currentTime, 0.1)
    s.stop(ctx.currentTime + 0.6)
  }
  const musica = (t, ativa) => {
    if (!faixa || ctx.state !== 'running') return
    if (!ativa || t >= faixa.duration - 0.1) return paraMusica()
    if (toca && Math.abs(ctx.currentTime - toca.t0 - t) < 0.6) return
    paraMusica()
    const s = ctx.createBufferSource(), g = ctx.createGain()
    s.buffer = faixa
    g.gain.value = 0
    g.gain.setTargetAtTime(0.8, ctx.currentTime, 0.05)
    s.connect(g).connect(geral)
    s.start(0, t)
    toca = { s, g, t0: ctx.currentTime - t }
  }
  const sino = (fs, dur, vol) => {
    const t = ctx.currentTime
    fs.forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain()
      o.frequency.value = f * (0.985 + Math.random() * 0.03)
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(vol / (i + 1), t + 0.002)
      g.gain.exponentialRampToValueAtTime(1e-4, t + dur / (1 + i * 0.4))
      o.connect(g).connect(geral)
      o.start(t)
      o.stop(t + dur + 0.05)
    })
  }
  const ouve = () => ctx?.state === 'running' && som.audivel
  // gota que cai no líquido: a bolha de ar faz o tom subir
  trilha.gota = () => {
    if (!ouve() || ctx.currentTime - ultima < 0.09) return
    const t = (ultima = ctx.currentTime), o = ctx.createOscillator(), g = ctx.createGain(), f = 700 + Math.random() * 700
    o.frequency.setValueAtTime(f, t)
    o.frequency.exponentialRampToValueAtTime(f * 1.7, t + 0.05)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(0.012 + Math.random() * 0.018, t + 0.004)
    g.gain.exponentialRampToValueAtTime(1e-4, t + 0.075)
    o.connect(g).connect(geral)
    o.start(t)
    o.stop(t + 0.1)
  }
  // t: tempo da cena · fluxo: { agua, cafe } de 0 a 1 · ativa: a cena está na tela
  trilha.acompanha = (t, fluxo, ativa) => {
    if (som.audivel && !ctx) abre()
    if (!ctx) return
    const vai = (p, v, s) => p?.setTargetAtTime(v, ctx.currentTime, s)
    vai(geral.gain, som.audivel && ativa ? 1 : 0, 0.12)
    musica(t, ativa)
    vai(sala, 0.05 * limita((21 - t) / 2), 0.3)
    vai(agua, fluxo.agua * 0.6, 0.25)
    vai(cafe, fluxo.cafe * 0.55, 0.15)
    if (ativa && ouve() && t > antes && t - antes < 0.5) for (const [q, ...b] of BATIDAS) if (antes < q && t >= q) sino(...b)
    antes = t
  }
  // o navegador só libera o som dentro de um clique
  registraMidia({ destrava: abre })
  return trilha
}
