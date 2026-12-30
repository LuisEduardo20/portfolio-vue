// Cena do café: a cena 3D foi gravada em vídeo (scripts/cafe) e o arquivo inteiro baixa logo no começo da visita.
// No fim, a câmera para diante da tela do computador ou do celular, e o conteúdo entra exatamente no lugar dela.
import { BARRA, ENDERECO, barra, esqueleto, pinta } from './navegador.js'
import { registra } from './palco.js'
import { criaTrilha, fluxo } from './trilha.js'
import { VOLTA } from './volta.js'
import { limita, menosMovimento, mistura as mix, suave } from './util.js'

const FIM = 22 // instante em que começa a troca de monitor
const FRASES = [0, 3.4, 13, 16.6]
// quadro do vídeo e lugar das telas nele, em frações do quadro: primeira tela e monitor em pé
const FORMATOS = {
  pc: { a: 4 / 3, tela: { w: 0.74, h: 0.5824 }, pe: { w: 0.3293, h: 0.6 } },
  cel: { a: 9 / 16, tela: { w: 0.59, h: 0.7 }, pe: { w: 0.6877, h: 0.74 } },
}
// no celular (e em qualquer janela muito baixa) a câmera entra até a tela da cena virar a tela inteira
export const telaCheia = () => formato() === 'cel' || innerHeight < 480
const FAIXA = 64 // altura reservada para os botões, embaixo da tela

// a gravação em alta só vai para quem tem tela para ela e conexão que aguente
const LARGURA = { pc: 1440, cel: 720 }
const alta = (f) => {
  const c = navigator.connection, cobre = Math.max(innerWidth, innerHeight * FORMATOS[f].a) * (devicePixelRatio || 1)
  return cobre > LARGURA[f] * 1.1 && !c?.saveData && !/2g|3g/.test(c?.effectiveType || '') && !(navigator.deviceMemory < 4) ? '-hd' : ''
}

export const formato = () => (innerWidth / innerHeight < 0.8 ? 'cel' : 'pc')

export const montaCafe = ({ raiz, regua, raiz2, video, video2, video3, lingua, pagina, pagina2, barra1, barra2, esq, linha2, texto, aoFrase, aoMudar, aoMudar2 }) => {
  const f = formato(), F = FORMATOS[f], trilha = criaTrilha('/clipes/cafe-som.mp3', '/clipes/cafe-musica.mp3', f === 'cel' ? 18.12 : 18.52), fecha = new AbortController(), { signal } = fecha
  let raf = 0, W = 0, H = 0, vivo = true, zoom = {}, k1 = 0, k2 = 0
  const blobs = []

  // ---------- arquivos ----------
  const carrega = async (v, url) => {
    try {
      const r = await fetch(url, { signal })
      if (!r.ok) throw new Error(`${r.status} em ${url}`)
      const u = URL.createObjectURL(await r.blob())
      blobs.push(u)
      if (vivo) v.src = u
    } catch (e) {
      if (e.name !== 'AbortError') v.src = url
    }
    v.load()
  }
  // a volta mostra a página das faixas bônus na tela, então há um vídeo para cada língua
  const q = alta(f), mudaLingua = (l) => vivo && carrega(video3, `/clipes/volta-${f}-${(lingua = l)}${q}.mp4`)
  carrega(video, `/clipes/cafe-${f}${q}.mp4`).then(() => vivo && carrega(video2, `/clipes/troca-${f}${q}.mp4`)).then(() => mudaLingua(lingua))

  // ---------- enquadramento ----------
  // o vídeo cobre a janela no começo e, no fim, a tela dele fica no maior tamanho que cabe com a moldura em volta
  // em tela cheia, a vila acompanha a barra do navegador: cresce quando ela some e encolhe quando ela volta
  const cabe = () => telaCheia() && (pagina.style.height = `${Math.min(raiz.clientHeight, innerHeight)}px`)
  const alto = () => {
    for (const e of [raiz, raiz2]) e.style.setProperty('--alto', `${innerHeight}px`)
    cabe()
  }
  const mede = () => {
    W = raiz.clientWidth
    H = regua.offsetHeight
    // T: a cena inteira, com a barra do navegador escondida. A sobra embaixo só tem imagem, nunca botões
    const T = raiz.clientHeight, sobra = (T - H) / 2
    for (const e of [raiz, raiz2]) e.style.setProperty('--folga', `${T - H}px`)
    const cobre = Math.max(W, T * F.a), cheia = telaCheia(), baixo = cheia ? 0 : FAIXA, cima = cheia ? 0 : 28
    const l1 = cheia ? Math.max(W / F.tela.w, (T / F.tela.h) * F.a) * 1.01 : Math.min((W * 0.88) / F.tela.w, ((H - baixo - cima) / F.tela.h) * F.a)
    // monitor em pé: cabe inteiro, com a moldura; com o celular deitado não há altura, e ele passa da janela
    const baixa = H < 480, cima2 = baixa ? 0 : f === 'cel' ? 12 : 24
    const l2 = baixa ? (W * 0.66) / F.pe.w : Math.min((W * 0.93) / F.pe.w, ((H - FAIXA - cima2) / F.pe.h) * F.a)
    // desce: quanto o centro da tela sobe para dar lugar aos botões
    const c1 = (baixo - cima) / 2, c2 = baixa ? 0 : (FAIXA - cima2) / 2
    zoom = { cobre, l1, l2, sobe: cheia ? 0 : c1 + sobra, sobe2: baixa ? 0 : c2 + sobra }
    const w = cheia ? W : l1 * F.tela.w, h = cheia ? T : (l1 / F.a) * F.tela.h
    for (const v of [video, video2]) Object.assign(v.parentNode.style, { width: `${cobre}px`, height: `${cobre / F.a}px` })
    Object.assign(pagina.style, { width: `${w}px`, height: `${h}px`, left: `${(W - w) / 2}px`, top: `${cheia ? 0 : (H - h) / 2 - c1}px` })
    cabe()
    // a página rola por baixo da cena, que tem um recorte no lugar do vidro: a moldura fica parada em volta
    const palco = video2.parentNode.parentNode, P = palco.offsetHeight, w2 = l2 * F.pe.w, t2 = baixa ? P : (l2 / F.a) * F.pe.h, x2 = (W - w2) / 2, y0 = baixa ? 0 : (H - t2) / 2 - c2
    // a barra do navegador ocupa o alto do vidro; o recorte começa embaixo dela
    const b1 = cheia ? 0 : h * BARRA.vila, b2 = baixa ? 36 : t2 * BARRA.bonus, y2 = y0 + b2, h2 = t2 - b2
    if (b1) pinta(barra1, w, b1, (x, a, b) => barra(x, a, b, ENDERECO.vila))
    pinta(barra2, w2, b2, (x, a, b) => barra(x, a, b, ENDERECO.bonus))
    pinta(esq, w2, h2, (x, a, b) => {
      esqueleto(x, a, b)
      // o tom quente da última imagem do vídeo; vira a cor da página enquanto o esqueleto some
      x.fillStyle = 'rgba(234, 228, 219, .55)'
      x.fillRect(0, 0, a, b)
    })
    Object.assign(barra2.style, { left: `${x2}px`, top: `${y0}px` })
    Object.assign(linha2.style, { left: `${x2}px`, top: `${y2}px`, width: `${w2}px`, height: `${b2 * 0.075}px` })
    palco.style.setProperty('--recorte', `path(evenodd, "M0 0H${W}V${P}H0ZM${x2} ${y2}V${y2 + h2}H${x2 + w2}V${y2}Z")`)
    pagina2.style.setProperty('--vidro', `${h2}px`)
    Object.assign(pagina2.style, { width: `${w2}px`, minHeight: `${h2}px`, margin: `${y2 - P}px 0 ${P - y2 - h2}px ${x2}px` })
    for (const e of pagina2.querySelectorAll('[id], a, button')) e.style.scrollMargin = `${y2 + 8}px 0 ${H - y2 - h2 + 8}px`
    poe1(k1)
    poe2(k2)
  }
  const aplica = (v, l, sobe) => {
    const q = v.parentNode
    q.style.transform = `translate(-50%, calc(-50% - ${sobe}px)) scale(${l / zoom.cobre})`
    q.classList.toggle('estreito', l < W - 2)
    // com a barra do navegador escondida, a imagem pode acabar antes da janela: a borda de baixo se desfaz
    const h = l / F.a, falta = raiz.clientHeight / 2 + sobe - h / 2
    q.classList.toggle('raso', falta > 1 && l >= W - 2)
    q.style.setProperty('--some', `${100 - limita((falta * 1.6) / h) * 100}%`)
  }
  const log = (a, b, u) => Math.exp(mix(Math.log(a), Math.log(b), u))
  // k: 0 cobre a janela · 1 parado diante da tela
  const poe1 = (k) => aplica(video, log(zoom.cobre, zoom.l1, (k1 = k)), zoom.sobe * k)
  const poe2 = (t) => {
    k2 = t
    const sai = suave(t, 0, 2), entra = suave(t, 4.2, 7)
    aplica(video2, entra ? log(zoom.cobre, zoom.l2, entra) : log(zoom.l1, zoom.cobre, sai), zoom.sobe * (1 - sai) + zoom.sobe2 * entra)
  }
  const olho = new ResizeObserver(mede)
  olho.observe(raiz)
  olho.observe(regua)
  addEventListener('resize', alto, { signal })
  alto()
  mede()
  document.fonts?.ready.then(() => vivo && mede())

  // ---------- reprodução ----------
  const roda = (v, t0, quadro, acabou, nome = 'video') => {
    let feito = false
    const termina = () => {
      if (feito) return
      feito = true
      cancelAnimationFrame(raf)
      v.pause()
      trilha.acompanha(t0 + v.currentTime, { agua: 0, cafe: 0 }, false)
      acabou()
    }
    const laco = () => {
      const t = v.currentTime
      quadro(t)
      trilha.acompanha(t0 + t, fluxo(t0 + t), !document.hidden)
      if (v.ended || t > v.duration - 0.04) return termina()
      if (v.paused && !document.hidden) v.play().catch(termina)
      raf = requestAnimationFrame(laco)
    }
    v.currentTime = 0
    v.play().then(() => {
      if (feito) return
      v.parentNode.dataset.mostra = nome
      laco()
    }, termina)
    return () => {
      feito = true
      cancelAnimationFrame(raf)
      v.pause()
      trilha.acompanha(0, { agua: 0, cafe: 0 }, false)
    }
  }
  const mostra = (el, sim) => {
    el.inert = !sim
    el.classList.toggle('sim', sim)
  }
  const palco2 = video2.parentNode.parentNode
  const topo = (el) => el.getBoundingClientRect().top + scrollY
  let para1 = () => {}, para2 = () => {}, frase = -1
  const escreve = (t) => {
    const n = FRASES.findLastIndex((q) => t >= q), some = 1 - limita((t - 18.2) / 0.7)
    if (n !== frase) aoFrase((frase = n))
    texto.style.opacity = some
    raiz.style.setProperty('--veu', some)
  }
  const pronta = (v) => () => v.readyState >= 3
  const c1 = registra({
    el: raiz,
    cheia: true,
    topo: () => topo(raiz),
    chega: 700,
    porta: () => topo(raiz) - H * 0.6,
    antes: () => topo(raiz) - innerHeight,
    pronta: pronta(video),
    toca(acabou) {
      para1 = roda(video, 0, (t) => (escreve(t), poe1(suave(t, 18.4, 21.7))), acabou)
    },
    para: () => para1(),
    zera() {
      mostra(pagina, false)
      escreve(0)
      poe1(0)
      video.parentNode.dataset.mostra = 'inicio'
    },
    fim() {
      mostra(pagina, true)
      escreve(FIM)
      poe1(1)
      video.parentNode.dataset.mostra = 'fim'
    },
    aoMudar,
  })
  const c2 = registra({
    el: raiz2,
    sobre: true,
    frente(sim) {
      raiz2.classList.toggle('frente', sim)
      raiz2.inert = !sim
      raiz.inert = sim
    },
    topo: () => topo(raiz2),
    // o primeiro quadro é igual ao da tela anterior: a troca não aparece
    chega: 0,
    porta: () => Infinity,
    antes: () => topo(raiz),
    pronta: pronta(video2),
    toca(acabou) {
      para2 = roda(video2, FIM, poe2, acabou)
    },
    prontaVolta: pronta(video3),
    sobe(px, ms, depois) {
      if (ms < 20) return depois()
      const a = pagina2.querySelector('.miolo').animate([{ transform: `translateY(${-px}px)` }, { transform: 'none' }], { duration: ms, easing: 'cubic-bezier(.45, 0, .2, 1)' })
      a.onfinish = depois
      para2 = () => a.cancel()
    },
    regressa(acabou) {
      para2 = roda(video3, FIM, (t) => {
        // no primeiro quadro, o conteúdo de verdade se desfaz sobre a imagem dele no vídeo
        palco2.classList.remove('vazado')
        pagina2.classList.add('sai')
        poe2(VOLTA.quando(t) - FIM)
      }, acabou, 'volta')
    },
    para: () => para2(),
    zera() {
      pagina2.classList.remove('sai')
      mostra(pagina2, false)
      video2.parentNode.parentNode.classList.remove('vazado')
      poe2(0)
      video2.parentNode.dataset.mostra = 'inicio'
    },
    fim() {
      pagina2.classList.remove('sai')
      mostra(pagina2, true)
      video2.parentNode.parentNode.classList.add('vazado')
      poe2(7.4)
      video2.parentNode.dataset.mostra = 'fim'
    },
    aoMudar: aoMudar2,
  })
  if (c1 && !menosMovimento.matches) escreve(pagina.classList.contains('sim') ? FIM : 0)
  return {
    c1,
    c2,
    lingua: (l) => l !== lingua && mudaLingua(l),
    destroi() {
      vivo = false
      fecha.abort()
      olho.disconnect()
      c1.destroi()
      c2.destroi()
      trilha.ctx?.close()
      blobs.forEach((u) => URL.revokeObjectURL(u))
    },
  }
}
