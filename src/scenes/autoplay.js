// Reprodução automática: a página rola sozinha e leva a cena junto.
// Rolar ou segurar o clique por mais de 1 segundo passa o controle para a pessoa.
import { curve } from './rig.js'
import { limita, menosMovimento, teste } from './util.js'

const SEGURAR = 1000 // ms segurando ou rolando até assumir o controle
const PAUSA = 600 // ms sem rolar que cancelam a contagem
const TETO = 1.6 // alturas de janela por segundo que a pessoa consegue rolar dentro de uma cena
const RAPIDO = 1.4 // acima disso, um gesto que chega a uma cena ainda não vista para na porta dela
const ESPERA = 4000 // ms segurando a página na porta de uma cena que ainda está carregando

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

let gesto = -1e9 // último gesto de rolagem da pessoa; um salto por link não conta
let freio = null // rolagem com velocidade limitada: { alvo, antes }
let preso = null // página parada na porta de uma cena que carrega: { c, y, ate }
let firme = 0 // até quando a página segura a posição, para o embalo do dedo acabar
let surdo = 0 // até quando ignorar o resto do gesto rápido que trouxe a pessoa até a cena
let ultimaY = 0
let ultimoN = 0

const agora = () => performance.now()
const vaiPara = (y) => {
  scrollTo({ top: y, behavior: 'instant' })
  paraOnde = scrollY
}
// dentro de uma cena? (com o jogo aberto na tela, a página rola normalmente)
const zona = (y) => cenas.find((c) => c.faixa && y >= c.faixa()[0] - 1 && y < c.faixa()[1] - 2)
const livre = () => menosMovimento.matches || teste.manual || travada()
// o embalo do dedo continua no aparelho mesmo depois de mudar a posição: sem barra por um instante, ele acaba
const freia = (y) => {
  const raiz = document.documentElement
  firme = agora() + 160
  if (toque || agora() - gesto > 60 || matchMedia('(pointer: coarse)').matches) {
    raiz.style.overflow = 'hidden'
    // com o dedo ainda na tela, espera ele sair (até 0,7 s)
    const solta = (n) => (toque && n ? setTimeout(solta, 80, n - 1) : (raiz.style.overflow = ''))
    setTimeout(solta, 140, 7)
  }
  freio = null
  if (toque) toque.v = 0
  vaiPara(y)
}
// chegou à porta de uma cena que ainda não foi vista
const porta = (c, y) => {
  surdo = agora() + 2200
  freia(y)
  if (!c.pronta || c.pronta()) return toca(c)
  preso = { c, y, ate: agora() + ESPERA }
}
// de a até b, onde a página precisa parar? devolve true se parou
const barra = (a, b, veloz) => {
  if (b <= a || livre() || atual || preso) return false
  for (const c of cenas) {
    if (!c.faixa || c.solta) continue
    const [y0, y1] = c.faixa(), cedo = c.porta?.() ?? y0
    if (!c.vista && veloz && a < cedo && b >= cedo) return porta(c, cedo), true
    if (!c.vista && a < y0 && b >= y0) return porta(c, y0), true
    if (c.parada && !c.parou && a < y1 - 3 && b >= y1 - 3) {
      c.parou = true
      freia(y1)
      gesto = -1e9
      return true
    }
  }
  return false
}
// anda d pixels respeitando as paradas
const anda = (d) => {
  const y = scrollY
  if (barra(y, y + d, true)) return false
  scrollBy({ top: d, behavior: 'instant' })
  return true
}
const rodaFreio = (ms) => {
  if (!freio || atual || preso) return (freio = null)
  const dt = Math.min(0.05, (ms - freio.antes) / 1000), falta = freio.alvo - scrollY, max = TETO * innerHeight * dt
  freio.antes = ms
  if (Math.abs(falta) < 1) return (freio = null)
  const d = limita(falta * (1 - Math.exp(-dt * 9)), -max, max)
  if (!anda(Math.abs(d) < 1 ? Math.sign(d) : d)) return (freio = null)
  requestAnimationFrame(rodaFreio)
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
    c.chegada = Math.max(0, c.chegada - dt / c.chegaEm)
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

export const tocandoAgora = () => !!atual
export const toca = (c) => {
  if (atual || menosMovimento.matches || teste.manual || travada()) return
  monta(c)
  const y = scrollY
  c.ritmo = c.chegada = c.t = 0
  if (y < c.mapa(0) - 2) {
    c.y0 = y
    c.chegada = 1
    c.chegaEm = 0.9 + limita((c.mapa(0) - y) / innerHeight) * 1.1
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
  c.vista = c.parou = true
  freio = null
  paraOnde = y
  desde = agora() > surdo && agora() - roda < 150 ? agora() + 700 : 0
  ultimo = agora()
  muda(c, 'play')
  raf = requestAnimationFrame(passo)
}

const confere = () => {
  if (atual || menosMovimento.matches || teste.manual) return
  if (preso) {
    // solta quando a cena carregar, ou depois de um tempo, para ninguém ficar preso
    const { c, ate } = preso
    if (c.pronta() || agora() > ate) {
      preso = null
      if (c.pronta()) toca(c)
      else c.solta = true
    }
    return
  }
  const c = cenas.find((c) => !c.vista && c.quando())
  if (c) toca(c)
}

const escuta = () => {
  ultimaY = scrollY
  ouvintes = new AbortController()
  const { signal } = ouvintes
  addEventListener(
    'wheel',
    (e) => {
      const n = agora()
      if (e.ctrlKey) return
      gesto = n
      if (atual || preso || n < firme) {
        e.preventDefault()
        if (atual && !desde && n > surdo) desde = n
      } else if (!livre() && !e.target.closest?.('[role="dialog"]') && zona(scrollY)) {
        // dentro da cena a roda empurra um alvo próximo: não dá para atropelar
        e.preventDefault()
        const d = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1), perto = innerHeight * 0.4
        const novo = !freio
        freio ??= { alvo: scrollY, antes: n }
        freio.alvo = limita(freio.alvo + d, scrollY - perto, scrollY + perto)
        if (novo) requestAnimationFrame(rodaFreio)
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
      toque = { y: e.touches[0].clientY, nosso: !!atual || !!preso || (!livre() && !e.target.closest?.('.vila') && !!zona(scrollY)), v: 0, n: agora() }
      if (atual && !desde && agora() > surdo) desde = agora()
    },
    { passive: true, signal }
  )
  addEventListener('touchmove', () => (gesto = agora()), { passive: true, signal })
  // depois de um clique, o que rola a página é o link ou o botão, não o gesto
  addEventListener('click', () => ((gesto = -1e9), (freio = null)), { capture: true, signal })
  // o gesto que assume o controle continua valendo como rolagem, sem precisar levantar o dedo
  addEventListener(
    'touchmove',
    (e) => {
      if (!toque?.nosso || e.touches.length > 1) return
      const y = e.touches[0].clientY
      const d = toque.y - y
      const n = agora()
      if (e.cancelable) e.preventDefault()
      if (!atual && !preso && n > firme) {
        const max = (TETO * innerHeight) / 1000, passou = Math.max(8, n - toque.n)
        const c = limita(d, -max * passou * 1.6, max * passou * 1.6)
        anda(c)
        toque.v = limita(toque.v * 0.6 + (c / passou) * 0.4, -max, max)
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
          if (toque || atual || preso) return
          if (anda(v * d) && Math.abs(v) > 0.03) requestAnimationFrame(desliza)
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
      const y = scrollY, n = agora(), a = ultimaY, veloz = (y - a) / Math.max(8, n - ultimoN) > (RAPIDO * innerHeight) / 1000
      ultimaY = y
      ultimoN = n
      if (n < firme || preso) {
        // o embalo ainda empurra a página: fica onde está
        const q = preso ? preso.y : paraOnde
        if (!atual && Math.abs(y - q) > 1) vaiPara(q)
        if (Math.abs(y - q) > 1) return
      }
      // só quem rolou agora há pouco é parado; links e atalhos passam direto
      if (!atual && n - gesto < 2500 && barra(a, y, veloz)) return
      if (atual) {
        // barra de rolagem ou link: a posição mudou por fora, o controle já é da pessoa
        if (Math.abs(scrollY - paraOnde) <= 60) return
        // resto do gesto rápido que trouxe a pessoa até aqui: a cena continua de onde estava
        if (n < surdo) return vaiPara(paraOnde)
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

// faixa(): [começo, fim] em pixels, onde a rolagem tem velocidade limitada · porta(): onde parar um gesto rápido
// pronta(): já carregou? · parada: a página para uma vez no fim da cena
// cena: { roteiro(): [[segundo, scrollY]...], quando(): bool, aoPular(), aoMudar(estado), aoSegurar(0 a 1) }
export const registra = (cena) => {
  Object.assign(cena, { vista: false, parou: false, estado: '' })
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
      cena.vista = cena.parou = true
      preso = freio = null
      gesto = -1e9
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
