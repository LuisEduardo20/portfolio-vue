// Cena do café em 3D dentro da página: o scroll é o tempo. No fim a câmera entra no monitor (a vila);
// depois dela, recua e entra no segundo monitor, em pé (as faixas bônus). É a mesma cena nos dois trechos.
import { registra, tocandoAgora, trecho } from '../autoplay.js'
import { limita, menosMovimento, teste } from '../util.js'
import { FIM, FIM2, fluxo, monta } from './cena.js'
import { criaTrilha } from './trilha.js'

const PERTO = 0.02
const FRASES = [0, 3.4, 13, 16.6]
export const montaCafe3d = ({ box, stage: palco, cv, txt, page: pag, troca, palco2, txt2, page2: pag2, linhas, aoFrase, aoMudar, aoSegurar, aoMudar2, aoSegurar2 }) => {
  const trilha = criaTrilha('/cafe3d/cafe-agua.mp3'), cena = monta(cv, () => trilha.gota(), linhas)
  const fecha = new AbortController(), { signal } = fecha
  const calmo = () => menosMovimento.matches
  let W = 0, H = 0, t = 0, alvo = 0, mx = 0, my = 0, ax = 0, ay = 0, visivel = false, auto, auto2, quad = null, atual = -1, fase = '', pronto = false, vivo = true, raf = 0
  let antes = 0, lentos = 0, parados = 0
  const topo = (b) => b.getBoundingClientRect().top + scrollY
  const curso = (b) => b.offsetHeight - H
  const andou = (b) => limita(-b.getBoundingClientRect().top / curso(b))
  const le = () => {
    const n = calmo() ? 15.6 : troca.getBoundingClientRect().top < -2 ? FIM + andou(troca) * (FIM2 - FIM) : andou(box) * FIM
    if (Math.abs(n - alvo) > 5) t = n
    alvo = n
  }
  // leva os cantos de uma folha de W por h pixels até os cantos do vidro
  const homografia = ([a, b, c, d], h0) => {
    const dx1 = b[0] - c[0], dx2 = d[0] - c[0], dy1 = b[1] - c[1], dy2 = d[1] - c[1]
    const sx = a[0] - b[0] + c[0] - d[0], sy = a[1] - b[1] + c[1] - d[1], D = dx1 * dy2 - dx2 * dy1
    const g = (sx * dy2 - dx2 * sy) / D, h = (dx1 * sy - sx * dy1) / D
    const m = [(b[0] - a[0] + g * b[0]) / W, (b[1] - a[1] + g * b[1]) / W, 0, g / W, (d[0] - a[0] + h * d[0]) / h0, (d[1] - a[1] + h * d[1]) / h0, 0, h / h0, 0, 0, 1, 0, a[0], a[1], 0, 1]
    return `matrix3d(${m.map((v) => +v.toFixed(9)).join()})`
  }
  // off: onde o topo da folha está em relação à janela; a transformação desconta isso
  const cola = (el, off, p, alto, luz, lado = 0) => {
    el.style.cssText = p && luz > 0 ? `visibility:visible;will-change:transform;opacity:${luz};clip-path:inset(0 -${lado}px max(0px, calc(100% - ${alto}px)) -${lado}px);box-shadow:0 0 0 ${lado}px #E6EAED;transform:translateY(${-off}px) ${homografia(p, alto)}` : ''
  }
  // cafe · vila (tela cheia) · troca (entre os monitores) · bonus (tela cheia)
  const qual = () => (t < FIM - PERTO ? 'cafe' : t <= FIM + PERTO ? 'vila' : t < FIM2 - PERTO ? 'troca' : 'bonus')
  const encaixa = () => {
    if (calmo()) return
    const f = qual()
    if (f !== fase) {
      fase = f
      pag.inert = f !== 'vila'
      pag2.inert = f !== 'bonus'
      txt.inert = f !== 'cafe'
      txt2.inert = f !== 'troca'
      // o mesmo canvas serve aos dois trechos
      const casa = f === 'cafe' || f === 'vila' ? palco : palco2
      if (cv.parentNode !== casa) casa.prepend(cv)
    }
    const naTroca = f === 'troca'
    if (f === 'vila' || f === 'bonus') pag.style.cssText = 'visibility:visible'
    else cola(pag, naTroca ? troca.getBoundingClientRect().top : box.getBoundingClientRect().bottom - H, quad?.p, H, quad?.aceso)
    if (f === 'bonus') pag2.style.cssText = 'visibility:visible'
    else cola(pag2, troca.getBoundingClientRect().bottom - H, naTroca && quad?.p2, quad?.alto2, quad?.aceso2, quad?.sobra2)
  }
  const passo = (rel) => {
    const f = qual()
    if (f === 'cafe' || f === 'troca' || f !== fase) quad = cena.desenha(t, rel, ax, ay)
    encaixa()
    const n = FRASES.findLastIndex((f) => t >= f)
    if (n !== atual) aoFrase((atual = n))
    const some = 1 - limita((t - 18.6) / 0.8)
    txt.style.opacity = some
    palco.style.setProperty('--veu', some)
    txt2.style.opacity = limita((t - FIM - 0.8) / 0.6) * (1 - limita((t - FIM2 + 2.4) / 0.6))
  }
  const laco = (ms) => {
    if (!vivo) return
    raf = requestAnimationFrame(laco)
    const bruto = ms - antes, dt = Math.min(0.06, bruto / 1000)
    antes = ms
    if (teste.manual) return
    const f = qual(), anda = f === 'cafe' || f === 'troca'
    trilha.acompanha(t, fluxo(t), visivel && !document.hidden && anda)
    if (!visivel || document.hidden) return
    if (calmo() && pronto && parados++ > 4) return
    t += (alvo - t) * (1 - Math.exp(-dt * 8))
    if (Math.abs(alvo - t) < 0.004) t = alvo
    ax += (mx - ax) * (1 - Math.exp(-dt * 4))
    ay += (my - ay) * (1 - Math.exp(-dt * 4))
    if (bruto < 300 && anda) lentos = Math.max(0, lentos + (bruto > 45 ? 3 : bruto > 24 ? 1 : -1))
    if (lentos > 18) {
      lentos = 0
      cena.alivia()
    }
    passo(calmo() ? 3 : ms / 1000)
  }
  // vai direto para o fim de um trecho
  const chega = (b, fim, foca) => {
    scrollTo({ top: topo(b) + curso(b) + (b === box ? 1 : 2), behavior: 'instant' })
    t = alvo = fim
    passo(performance.now() / 1000)
    requestAnimationFrame(() => foca()?.focus({ preventScroll: true }))
  }
  auto = registra({
    roteiro: () => trecho(0, topo(box), FIM + 1, topo(box) + curso(box) + 1, 12),
    faixa: () => [topo(box), topo(box) + curso(box) + 1],
    pronta: () => pronto,
    parada: true,
    aoMudar,
    aoSegurar,
    aposRolar: encaixa,
    quando: () => {
      const v = box.getBoundingClientRect().top
      return pronto && v <= H * 0.35 && v > -H * 0.5
    },
    aoPular: () => (calmo() ? pag.scrollIntoView() : chega(box, FIM, () => pag.querySelector('[data-comeca]'))),
  })
  auto2 = registra({
    roteiro: () => trecho(0, topo(troca), FIM2 - FIM, topo(troca) + curso(troca) + 2, 12),
    faixa: () => [topo(troca) + 1, topo(troca) + curso(troca) + 2],
    porta: () => topo(troca) + H * 0.13,
    pronta: () => pronto,
    aoMudar: aoMudar2,
    aoSegurar: aoSegurar2,
    aposRolar: encaixa,
    // só depois que a pessoa rola para fora da vila; durante o jogo a página não sai do lugar
    quando: () => {
      const v = troca.getBoundingClientRect().top
      return pronto && v < -H * 0.12 && v > -H * 1.5
    },
    aoPular: () => chega(troca, FIM2, () => pag2),
  })
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return
    mx = (e.clientX / innerWidth) * 2 - 1
    my = (e.clientY / innerHeight) * 2 - 1
  }, { signal })
  addEventListener('scroll', le, { passive: true, signal })
  const mede = new ResizeObserver(() => {
    W = palco.clientWidth
    H = palco.clientHeight
    cena.mede(W, H)
    le()
    parados = 0
  })
  mede.observe(palco)
  const perto = new Map(), olho = new IntersectionObserver((es) => {
    for (const e of es) perto.set(e.target, e.isIntersecting)
    visivel = [...perto.values()].some(Boolean)
    // quem pula por um link não vê a página presa ao monitor
    if (!visivel && !menosMovimento.matches) {
      t = alvo
      passo(performance.now() / 1000)
    }
  })
  olho.observe(box)
  olho.observe(troca)
  // prepara tudo antes de a pessoa chegar: sem isso, o primeiro quadro da cena trava a página
  Promise.all([cena.luz, document.fonts.ready]).then(async () => {
    await cena.prepara(() => vivo && !tocandoAgora())
    if (vivo && !visivel && !calmo()) cena.desenha(0, 0, 0, 0)
    pronto = true
  })
  teste.cafe3d = (v, rel = v) => {
    scrollTo({ top: v > FIM ? topo(troca) + (curso(troca) * (v - FIM)) / (FIM2 - FIM) + (v >= FIM2 ? 2 : 0) : topo(box) + (curso(box) * v) / FIM + (v >= FIM ? 1 : 0), behavior: 'instant' })
    t = alvo = v
    passo(rel)
  }
  raf = requestAnimationFrame(laco)
  return {
    alterna: auto.alterna,
    pula: auto.pula,
    alterna2: auto2.alterna,
    pula2: auto2.pula,
    segue: () => (calmo() ? pag2.scrollIntoView() : auto2.toca()),
    destroi() {
      vivo = false
      cancelAnimationFrame(raf)
      fecha.abort()
      mede.disconnect()
      olho.disconnect()
      auto.destroi()
      auto2.destroi()
      trilha.ctx?.close()
      cena.r.dispose()
      for (const p of [pag, pag2]) (p.style.cssText = ''), (p.inert = false)
    },
  }
}
