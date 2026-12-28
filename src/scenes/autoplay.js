// Reprodução automática: a página rola sozinha e leva a cena junto.
// Rolar ou segurar o clique por mais de 1 segundo passa o controle para a pessoa.
import { curve } from './rig.js'
import { limita, menosMovimento, teste } from './util.js'

const SEGURAR = 1000 // ms segurando ou rolando até assumir o controle
const PAUSA = 600 // ms sem rolar que cancelam a contagem

const cenas = []
let atual = null
let desde = 0 // quando a pessoa começou a segurar ou rolar
let roda = -1e9 // último movimento da roda do mouse
let mouse = false
let toque = null
let paraOnde = 0 // última posição que a própria reprodução definiu
let raf = 0
let ultimo = 0
let ouvintes = null
let vigia = 0

const agora = () => performance.now()
const vaiPara = (y) => {
  scrollTo({ top: y, behavior: 'instant' })
  paraOnde = scrollY
}
const naInterface = (e) => e.target.closest?.('button, a, input, textarea, [role="dialog"]')
// com um modal aberto, a página fica travada e nada deve começar
const travada = () => document.body.style.position === 'fixed'

const muda = (c, estado) => {
  c.estado = estado
  c.aoMudar?.(estado)
}
const carga = (v) => atual?.aoSegurar?.(limita(v))

const encerra = (estado) => {
  if (!atual) return
  const c = atual
  carga(0)
  atual = null
  cancelAnimationFrame(raf)
  raf = 0
  desde = 0
  muda(c, estado)
}

const passo = (ms) => {
  raf = 0
  const c = atual
  if (!c) return
  if (travada()) return encerra('hand')
  const dt = Math.min(0.12, (ms - ultimo) / 1000)
  ultimo = ms
  if (desde) {
    const segurando = toque || mouse
    const tempo = ms - desde
    carga(tempo / SEGURAR)
    if (tempo > SEGURAR && (segurando || ms - roda < PAUSA)) return encerra('hand')
    if (!segurando && ms - roda > PAUSA) {
      desde = 0
      carga(0)
    }
  }
  c.ritmo = Math.min(1, c.ritmo + dt * 1.8)
  if (c.chegada > 0) {
    // primeiro desliza até o começo da cena
    c.chegada = Math.max(0, c.chegada - dt / 0.9)
    const e = 1 - c.chegada
    vaiPara(c.y0 + (c.mapa(0) - c.y0) * e * e * (3 - 2 * e))
  } else {
    c.t += dt * c.ritmo
    vaiPara(c.mapa(c.t))
    c.aposRolar?.()
    if (c.t >= c.total) return encerra('done')
  }
  raf = requestAnimationFrame(passo)
}

const monta = (c) => {
  const m = c.roteiro()
  c.mapa = curve(m)
  c.total = m[m.length - 1][0]
}

export const toca = (c) => {
  if (atual || menosMovimento.matches || teste.manual || travada()) return
  monta(c)
  const y = scrollY
  c.ritmo = c.chegada = c.t = 0
  if (y < c.mapa(0) - 2) {
    c.y0 = y
    c.chegada = 1
  } else {
    // retoma do ponto em que a página está
    let a = 0
    let b = c.total
    for (let i = 0; i < 30; i++) {
      const m = (a + b) / 2
      if (c.mapa(m) < y) a = m
      else b = m
    }
    c.t = a
  }
  atual = c
  c.vista = true
  paraOnde = y
  desde = agora() - roda < 150 ? agora() + 700 : 0
  ultimo = agora()
  muda(c, 'play')
  raf = requestAnimationFrame(passo)
}

const confere = () => {
  if (atual || menosMovimento.matches || teste.manual) return
  const c = cenas.find((c) => !c.vista && c.quando())
  if (c) toca(c)
}

const escuta = () => {
  ouvintes = new AbortController()
  const { signal } = ouvintes
  addEventListener(
    'wheel',
    (e) => {
      const n = agora()
      if (atual && !e.ctrlKey) {
        e.preventDefault()
        if (!desde) desde = n
      }
      roda = n
    },
    { passive: false, signal }
  )
  addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || !atual || naInterface(e)) return
      mouse = true
      desde = desde || agora()
    },
    { capture: true, signal }
  )
  for (const n of ['pointerup', 'pointercancel', 'blur']) {
    addEventListener(n, () => (mouse = false), { capture: true, signal })
  }
  addEventListener(
    'touchstart',
    (e) => {
      if (naInterface(e) || e.touches.length > 1) return
      toque = { y: e.touches[0].clientY, nosso: !!atual, v: 0, n: agora() }
      if (atual && !desde) desde = agora()
    },
    { passive: true, signal }
  )
  // o gesto que assume o controle continua valendo como rolagem, sem precisar levantar o dedo
  addEventListener(
    'touchmove',
    (e) => {
      if (!toque?.nosso || e.touches.length > 1) return
      const y = e.touches[0].clientY
      const d = toque.y - y
      const n = agora()
      if (e.cancelable) e.preventDefault()
      if (!atual) {
        scrollBy({ top: d, behavior: 'instant' })
        toque.v = toque.v * 0.6 + (d / Math.max(8, n - toque.n)) * 0.4
      }
      toque.y = y
      toque.n = n
      roda = n
    },
    { passive: false, signal }
  )
  addEventListener(
    'touchend',
    () => {
      if (toque?.nosso && !atual && Math.abs(toque.v) > 0.05) {
        let v = toque.v
        let antes = agora()
        const desliza = (t) => {
          const d = t - antes
          antes = t
          v *= Math.exp(-d / 320)
          scrollBy({ top: v * d, behavior: 'instant' })
          if (Math.abs(v) > 0.03 && !toque && !atual) requestAnimationFrame(desliza)
        }
        requestAnimationFrame(desliza)
      }
      toque = null
    },
    { signal }
  )
  addEventListener('touchcancel', () => (toque = null), { signal })
  addEventListener(
    'keydown',
    (e) => {
      const rola = ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' ']
      if (atual && rola.includes(e.key) && !naInterface(e)) encerra('hand')
    },
    { signal }
  )
  addEventListener(
    'scroll',
    () => {
      if (atual) {
        // barra de rolagem ou link: a posição mudou por fora, o controle já é da pessoa
        if (Math.abs(scrollY - paraOnde) <= 60) return
        encerra('hand')
      }
      confere()
    },
    { passive: true, signal }
  )
  document.addEventListener(
    'visibilitychange',
    () => {
      if (!atual) return
      ultimo = agora()
      cancelAnimationFrame(raf)
      raf = document.hidden ? 0 : requestAnimationFrame(passo)
    },
    { signal }
  )
  addEventListener('resize', () => atual && monta(atual), { signal })
  menosMovimento.addEventListener('change', () => encerra('hand'), { signal })
  // as imagens podem terminar de carregar depois que a pessoa já parou na cena
  vigia = setInterval(() => !document.hidden && confere(), 400)
}

// cena: { roteiro(): [[segundo, scrollY]...], quando(): bool, aoPular(), aoMudar(estado), aoSegurar(0 a 1) }
export const registra = (cena) => {
  Object.assign(cena, { vista: false, estado: '' })
  cenas.push(cena)
  if (!ouvintes) escuta()
  muda(cena, menosMovimento.matches ? 'done' : 'idle')
  return {
    alterna: () => {
      const era = atual === cena
      encerra('hand')
      if (!era) toca(cena)
    },
    toca: () => {
      encerra('hand')
      toca(cena)
    },
    pula: () => {
      encerra('done')
      cena.vista = true
      muda(cena, 'done')
      cena.aoPular()
    },
    // a cena está andando sozinha agora (e a aba está visível)?
    get tocando() {
      return atual === cena && !cena.chegada && !document.hidden
    },
    destroi: () => {
      if (atual === cena) encerra('done')
      cenas.splice(cenas.indexOf(cena), 1)
      if (cenas.length) return
      ouvintes.abort()
      ouvintes = null
      clearInterval(vigia)
    },
  }
}

// velocidade constante entre dois pontos do roteiro, para o vídeo tocar no ritmo certo
export const trecho = (t0, y0, t1, y1, n = 8) =>
  Array.from({ length: n + 1 }, (_, i) => [t0 + ((t1 - t0) * i) / n, y0 + ((y1 - y0) * i) / n])
