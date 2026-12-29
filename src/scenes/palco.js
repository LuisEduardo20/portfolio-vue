// Quem manda nas cenas animadas: ao chegar em uma cena ainda não vista, a rolagem é desligada e ela toca sozinha.
// Avançar ou voltar de seção pula a animação. Depois de vista, a cena fica no estado final e a página rola normalmente.
import { menosMovimento, teste } from './util.js'

const ESPERA = 5000 // ms esperando uma cena que ainda está carregando
const cenas = []
let atual = null // cena que está tocando, com a rolagem desligada
let donde = 0 // posição que a própria cena definiu
let raf = 0
let salto = -1e9 // última rolagem feita por link ou botão
let ultimaY = 0
let resto = 0 // até quando ignorar o embalo do gesto que ficou para trás
let ouvintes = null

const agora = () => performance.now()
const modal = () => document.body.style.position === 'fixed'
const poe = (y) => {
  salto = agora()
  scrollTo({ top: y, behavior: 'instant' })
  ultimaY = donde = scrollY
}
const trava = (sim) => {
  // no toque, só isto acaba com o embalo do dedo; com mouse, a barra continua no lugar para a página não mudar de largura
  if (matchMedia('(pointer: coarse)').matches) document.documentElement.style.overflow = sim ? 'hidden' : ''
  resto = agora() + 200
}
// leva a página até y em ms, com partida e chegada suaves
const desliza = (y, ms, depois) => {
  const a = scrollY, d = y - a
  if (Math.abs(d) < 2 || ms < 1) return poe(y), depois()
  let t0 = 0
  const passo = (n) => {
    t0 ||= n
    const u = Math.min(1, (n - t0) / ms), e = u * u * u * (10 + u * (6 * u - 15))
    poe(a + d * e)
    if (u < 1) raf = requestAnimationFrame(passo)
    else depois()
  }
  raf = requestAnimationFrame(passo)
}
const muda = (c, estado) => c.aoMudar?.((c.estado = estado))
const larga = () => {
  cancelAnimationFrame(raf)
  atual = null
  trava(false)
}

const toca = (c) => {
  if (atual) return
  atual = c
  c.vista = c.viu = true
  trava(true)
  muda(c, 'play')
  poe(scrollY)
  const vale = () => atual === c
  desliza(c.topo(), c.chega ?? 0, () => {
    const t0 = agora()
    const comeca = () => {
      if (!vale()) return
      if (!c.pronta()) return agora() - t0 > ESPERA ? avanca(c) : void setTimeout(comeca, 100)
      c.toca(() => {
        if (!vale()) return
        c.fim()
        desliza(c.depois?.() ?? c.topo(), c.depois ? 1500 : 0, () => {
          if (!vale()) return
          larga()
          muda(c, 'done')
        })
      })
    }
    comeca()
  })
}
// pula para o estado final
const conclui = (c) => {
  c.para()
  c.vista = true
  c.fim()
  muda(c, 'done')
}
const avanca = (c) => {
  if (atual) larga()
  conclui(c)
  poe(c.depois?.() ?? c.topo())
}
const volta = (c) => {
  if (atual) larga()
  // no meio da animação, ela volta ao começo; depois de vista, continua pronta
  if (c.estado === 'play') {
    c.para()
    c.zera()
    c.vista = false
    muda(c, 'idle')
  }
  poe(c.antes())
}

// link ou botão: vai direto à seção, com as cenas do caminho já no estado final
export const irPara = (el) => {
  if (!el) return
  if (atual) {
    const c = atual
    larga()
    conclui(c)
  }
  // o que está dentro de uma tela da cena aparece com a cena inteira na janela
  const casa = cenas.find((c) => c.cheia && c.el.contains(el)), y = () => casa?.topo() ?? el.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0), dono = cenas.find((c) => c.el === el)
  if (dono && !dono.viu && !menosMovimento.matches) {
    for (const c of cenas) if (c !== dono && !c.vista && c.topo() < y()) conclui(c)
    dono.para()
    dono.zera()
    poe(Math.max(0, dono.topo() - innerHeight * 0.4))
    return toca(dono)
  }
  for (const c of cenas) if (!c.vista && c.topo() <= y() + 2) conclui(c)
  poe(y())
}
export const tocandoAgora = () => !!atual

const escuta = () => {
  ouvintes = new AbortController()
  const { signal } = ouvintes, forte = { passive: false, capture: true, signal }
  ultimaY = scrollY
  addEventListener('wheel', (e) => {
    if (e.ctrlKey || (!atual && agora() > resto)) return
    e.preventDefault()
    // o embalo do trackpad continua depois que a cena acaba: espera ele parar
    if (!atual) resto = agora() + 120
  }, forte)
  addEventListener('touchmove', (e) => atual && e.cancelable && e.preventDefault(), forte)
  addEventListener('keydown', (e) => {
    if (!atual || e.ctrlKey || e.metaKey || e.altKey) return
    const c = atual
    if (['ArrowDown', 'ArrowRight', 'PageDown', 'End', 'Escape'].includes(e.key)) e.preventDefault(), e.stopPropagation(), avanca(c)
    else if (['ArrowUp', 'ArrowLeft', 'PageUp', 'Home'].includes(e.key)) e.preventDefault(), e.stopPropagation(), volta(c)
    else if (e.key === ' ' && !e.target.closest?.('button, a')) e.preventDefault()
  }, forte)
  addEventListener('scroll', () => {
    const y = scrollY, desce = y > ultimaY
    ultimaY = y
    if (atual) return void (Math.abs(y - donde) > 1 && poe(donde))
    if (!desce || agora() - salto < 200 || menosMovimento.matches || teste.manual || modal()) return
    const c = cenas.find((c) => !c.vista && y >= c.porta())
    if (c) toca(c)
  }, { passive: true, signal })
  addEventListener('resize', () => atual && poe(atual.topo()), { signal })
}

// cena: { el, cheia (cabe inteira na janela), topo(), porta(), antes(), depois?(), chega (ms até alinhar), pronta(), toca(fim), para(), zera(), fim(), aoMudar(estado) }
export const registra = (c) => {
  Object.assign(c, { vista: false, estado: 'idle' })
  cenas.push(c)
  cenas.sort((a, b) => a.topo() - b.topo())
  if (!ouvintes) escuta()
  // a página abriu mais abaixo ou sem animações: a cena já aparece pronta
  if (menosMovimento.matches || scrollY > c.porta() + 2) conclui(c)
  else muda(c, 'idle')
  return {
    avanca: () => avanca(c),
    volta: () => volta(c),
    toca: () => {
      if (atual) return
      if (menosMovimento.matches) return poe(c.topo())
      c.para()
      c.zera()
      toca(c)
    },
    destroi() {
      if (atual === c) larga()
      c.para()
      cenas.splice(cenas.indexOf(c), 1)
      if (!cenas.length) ouvintes.abort(), (ouvintes = null)
    },
  }
}
