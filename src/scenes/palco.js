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
let pausa = 180 // ms sem rolar que separam um gesto do seguinte; maior logo depois de trocar de seção
let ouvintes = null
let preso = 0 // até quando a página fica onde a troca de seção a deixou
let dedo = false // há um dedo na tela
let gasto = false // o gesto desse dedo já trocou de seção: só vale de novo depois que ele sair da tela
let indo = false // deslizando de uma seção para a vizinha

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
  resto = Math.max(resto, agora() + 200)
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

// cena "sobre": ocupa o mesmo lugar da anterior, na frente dela; um gesto troca as duas, sem rolar de uma para a outra
// (só depois que a primeira já foi vista: antes disso, é ela que precisa tocar)
const sobre = () => cenas.find((c, i) => c.sobre && (c.naFrente || cenas[i - 1]?.vista))
const poeNaFrente = (c, sim) => c.sobre && c.naFrente !== sim && c.frente((c.naFrente = sim))
// segura o embalo do gesto, para não atravessar a seção
const segura = () => {
  resto = preso = agora() + 320
  pausa = 450
  gasto = dedo
  trava(true)
  setTimeout(() => atual || indo || gasto || trava(false), 340)
}
// entre a seção de cima e a cena do café a página nunca para no meio do caminho
const passa = (y) => {
  preso = 0
  indo = true
  trava(true)
  desliza(y, 550, () => {
    indo = false
    segura()
  })
}
const soltou = () => {
  if (!gasto) return
  gasto = false
  if (!atual && !indo && agora() >= preso) trava(false)
}
const paraDeIr = () => {
  if (!indo) return
  cancelAnimationFrame(raf)
  indo = gasto = false
  trava(false)
}
// a cena da frente sai devagar para mostrar a de trás; só depois ela volta ao estado final
const saiDaFrente = (c) => {
  poeNaFrente(c, false)
  muda(c, 'done')
  setTimeout(() => c.estado === 'done' && c.fim(), 400)
}
const podeRegressar = (c) => c.regressa && c.naFrente && c.estado === 'done' && !atual && !menosMovimento.matches && c.prontaVolta()
// a câmera faz o caminho de volta até a cena anterior
const regressa = (c) => {
  atual = c
  preso = 0
  trava(true)
  muda(c, 'volta')
  // o conteúdo sobe até o começo, que é o que o vídeo mostra na tela
  // (só ele se move: rolar a página faria a moldura tremer)
  const d = Math.max(0, scrollY - c.topo())
  poe(c.topo())
  c.sobe(d, Math.min(600, d), () => {
    if (atual !== c) return
    c.regressa(() => {
      if (atual !== c) return
      larga()
      saiDaFrente(c)
      poe(c.antes())
      segura()
    })
  })
}
const vira = (c, sim) => {
  if (!sim && podeRegressar(c)) return regressa(c)
  poe(c.topo())
  if (sim && !c.viu && !menosMovimento.matches) return toca(c)
  poeNaFrente(c, sim)
  segura()
}
const rolaDentro = (e) => {
  for (let n = e.target; n instanceof Element && n !== document.body; n = n.parentElement) if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY)) return true
}

const toca = (c) => {
  if (atual) return
  atual = c
  preso = 0
  poeNaFrente(c, true)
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
  paraDeIr()
  if (atual) larga()
  conclui(c)
  poeNaFrente(c, true)
  poe(c.depois?.() ?? c.topo())
}
const volta = (c) => {
  paraDeIr()
  if (atual) larga()
  if (c.estado === 'volta') {
    // pula o que falta do caminho de volta
    c.para()
    saiDaFrente(c)
    poe(c.antes())
    return segura()
  }
  if (podeRegressar(c)) return regressa(c)
  // no meio da animação, ela volta ao começo; depois de vista, continua pronta
  if (c.estado === 'play') {
    c.para()
    c.zera()
    c.vista = false
    muda(c, 'idle')
  }
  poeNaFrente(c, false)
  poe(c.antes())
  segura()
}

// link ou botão: vai direto à seção, com as cenas do caminho já no estado final
export const irPara = (el) => {
  if (!el) return
  paraDeIr()
  if (atual) {
    const c = atual
    larga()
    conclui(c)
  }
  // o que está dentro de uma tela da cena aparece com a cena inteira na janela
  const casa = cenas.find((c) => c.cheia && c.el.contains(el)), s = cenas.find((c) => c.sobre), y = () => casa?.topo() ?? el.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0), dono = cenas.find((c) => c.el === el)
  if (s) poeNaFrente(s, s.el.contains(el))
  if (dono && !dono.viu && !menosMovimento.matches) {
    for (const c of cenas) if (c !== dono && !c.vista && c.topo() < y()) conclui(c)
    dono.para()
    dono.zera()
    poe(Math.max(0, dono.topo() - innerHeight * 0.4))
    return toca(dono)
  }
  for (const c of cenas) if (!c.vista && c.topo() <= y() + 2 && !(c.sobre && !c.el.contains(el))) conclui(c)
  poe(y())
}
export const tocandoAgora = () => !!atual

const escuta = () => {
  ouvintes = new AbortController()
  const { signal } = ouvintes, forte = { passive: false, capture: true, signal }
  ultimaY = scrollY
  addEventListener('wheel', (e) => {
    if (e.ctrlKey) return
    // vale a hora em que o gesto aconteceu: em aparelho lento, os eventos chegam aqui atrasados
    if (!atual && !indo && e.timeStamp > resto) {
      pausa = 180
      const s = sobre()
      if (!s || modal() || !e.deltaY || (s.naFrente && e.deltaY > 0) || Math.abs(scrollY - s.topo()) > 2 || rolaDentro(e)) return
      e.preventDefault()
      return !s.naFrente && e.deltaY < 0 ? passa(s.topo() - innerHeight) : vira(s, !s.naFrente)
    }
    e.preventDefault()
    // o embalo do trackpad continua depois que a cena acaba: espera ele parar
    if (!atual && !indo) resto = Math.max(resto, e.timeStamp + pausa)
  }, forte)
  addEventListener('touchstart', (e) => {
    dedo = true
    // um dedo novo: se o anterior sumiu sem avisar, a página não fica presa
    if (e.touches.length === 1) soltou()
  }, { passive: true, capture: true, signal })
  for (const n of ['touchend', 'touchcancel']) addEventListener(n, (e) => {
    if (e.touches.length) return
    dedo = false
    soltou()
  }, { passive: true, capture: true, signal })
  addEventListener('touchmove', (e) => (atual || indo || gasto || agora() < preso) && e.cancelable && e.preventDefault(), forte)
  addEventListener('keydown', (e) => {
    if (!atual || e.ctrlKey || e.metaKey || e.altKey) return
    const c = atual
    if (['ArrowDown', 'ArrowRight', 'PageDown', 'End', 'Escape'].includes(e.key)) e.preventDefault(), e.stopPropagation(), avanca(c)
    else if (['ArrowUp', 'ArrowLeft', 'PageUp', 'Home'].includes(e.key)) e.preventDefault(), e.stopPropagation(), volta(c)
    else if (e.key === ' ' && !e.target.closest?.('button, a')) e.preventDefault()
  }, forte)
  addEventListener('scroll', () => {
    const y = scrollY, desce = y > ultimaY, antes = ultimaY
    ultimaY = y
    if (atual || indo || gasto || agora() < preso) {
      if (Math.abs(y - donde) < 2) return
      // o navegador ainda está gastando o embalo: espera ele acabar
      if (preso) preso = Math.max(preso, agora() + 180)
      return poe(donde)
    }
    if (agora() - salto < 200 || modal()) return
    if (desce && !menosMovimento.matches && !teste.manual) {
      const c = cenas.find((c) => !c.vista && y >= c.porta())
      if (c) return toca(c)
    }
    const s = sobre()
    if (!s) return
    const d = y - s.topo()
    if (s.naFrente && d < -1) vira(s, false)
    else if (!s.naFrente && d < -1 && d > 1 - innerHeight) passa(s.topo() - (desce ? 0 : innerHeight))
    else if (!s.naFrente && d > 1) {
      // chegou de cima: para na primeira cena; já estava nela: vai para a segunda
      if (antes < y - d - 2) poe(y - d), segura()
      else if (d > 10) vira(s, true)
      else ultimaY = antes
    }
  }, { passive: true, signal })
  addEventListener('resize', () => {
    const s = sobre()
    if (atual) poe(atual.topo())
    else if (s && !s.naFrente && s.parada) poe(s.topo())
    else salto = agora()
  }, { signal })
  addEventListener('scroll', () => { const s = sobre(); if (s && agora() - salto > 50) s.parada = Math.abs(scrollY - s.topo()) < 12 }, { passive: true, signal })
}

// cena: { el, cheia (cabe inteira na janela), topo(), porta(), antes(), depois?(), chega (ms até alinhar), pronta(), prontaVolta?(), sobe?(px, ms, fim), regressa?(fim), toca(fim), para(), zera(), fim(), aoMudar(estado) }
export const registra = (c) => {
  Object.assign(c, { vista: false, estado: 'idle', naFrente: false })
  cenas.push(c)
  cenas.sort((a, b) => a.topo() - b.topo())
  if (!ouvintes) escuta()
  // a página abriu mais abaixo ou sem animações: a cena já aparece pronta
  const passou = scrollY > (c.sobre ? c.topo() : c.porta()) + 2
  if (menosMovimento.matches || passou) conclui(c)
  else muda(c, 'idle')
  if (passou) poeNaFrente(c, true)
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
