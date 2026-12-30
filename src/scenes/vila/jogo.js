// Motor do jogo: mapa, movimento, câmera e desenho. Não sabe nada de HTML: avisa tudo por eventos.
import * as arte from './arte.js'
import { ORDEM } from './dados.js'
import { CLIMA, clarao, entre } from './luz.js'
import { A, L, agua, arvores, casas, cercas, chao, desenhaChao, flores, inicio, livre as chaoLivre, mato, nenufares, objetos } from './mapa.js'
const { T } = arte
const VET = { c: [0, -1], b: [0, 1], e: [-1, 0], d: [1, 0] }
const OPOSTO = { c: 'b', b: 'c', e: 'd', d: 'e' }
const ARCO = ['#e2453c', '#f28a2e', '#ffd84d', '#7ccf4b', '#2fb98a', '#38b6e8', '#6d8bff', '#a56bff', '#e04fae']
const NOMES = Object.keys(VET)

export const criaJogo = (canvas, avisa, calmo) => {
  const x = canvas.getContext('2d')
  const chaoPronto = desenhaChao(), lago = agua(), luis = arte.gente(arte.LUIS), amoraArte = arte.gato(), galinhaArte = arte.galinha(), lunaArte = arte.luna()
  const matoArte = arte.matoAlto(), florArte = [arte.flor('#fff6ee', '#ffc83d'), arte.flor('#ff8fb0'), arte.flor('#7da2ff')], arvoreArte = [0, 1, 2, 3].map((n) => arte.arvore(n)), ipeArte = [5, 6].map((n) => arte.arvore(n, true))
  const vila = arte.moradores(), nuvem = arte.nuvem()
  const pessoas = [['cabeleireira', 13, 21], ['astronoma', 28, 11], ['granjeira', 34, 19], ['menino', 13, 11], ['barista', 24, 21]].map(([id, px, py]) => ({ id, x: px, y: py, dir: 'b', arte: vila[id] }))
  const galinhas = [[35, 18], [36, 19], [33, 20]].map(([a, b], i) => ({ x: a, y: b, ox: a, oy: b, k: 1, dir: i % 2 ? 'e' : 'd', espera: i }))
  const eu = { x: inicio[0], y: inicio[1], ox: inicio[0], oy: inicio[1], k: 1, dir: 'c', passo: 0 }
  const amora = { x: inicio[0], y: inicio[1] + 1, ox: inicio[0], oy: inicio[1] + 1, k: 1, dir: 'c' }
  const pista = chao.flatMap((l, b) => l.flatMap((k, a) => (k === 'c' ? [[a, b]] : [])))
  const visto = new Set(), piso = new Map(), notas = []
  const teclas = []
  let W = 0, H = 0, esc = 1, dpr = 1, t = 0, abertura = true, travado = false, rota = null, aoFim = null, area = null, iris = 1, irisAlvo = 1, aposIris = null, camX = 0, camY = 0, folga = 0, marca = null, ladrilho = 0, tamanho = [0, 0]

  const alguem = (a, b) => pessoas.find((p) => p.x === a && p.y === b)
  const livre = (a, b) => chaoLivre(a, b) && !alguem(a, b)
  const casaEm = (a, b) => casas.find((c) => a >= c.x && a < c.x + c.l && b >= c.y && b < c.y + c.a)
  const objetoEm = (a, b) => objetos.find((o) => o.fala && b === o.y && a >= o.x && a < o.x + (o.l || 1))

  // --- partes fixas do cenário, já com a linha de base que decide quem fica na frente
  const IPES = [[14, 6], [26, 16], [2, 12], [34, 15], [24, 24]]
  const fixos = [], luzes = [], lampada = (x, y, raio, cor, forca = 1, treme = 0) => luzes.push({ x, y, raio, cor, forca, treme })
  arvores.forEach(([a, b], i) => {
    const ipe = IPES.findIndex((q) => q[0] === a && q[1] === b), c = ipe >= 0 ? ipeArte[ipe % 2] : arvoreArte[(i * 7 + b) % 4]
    fixos.push({ c, x: a * T - 3, y: (b + 2) * T - c.height + 1, base: (b + 2) * T - 8, copa: i + 1, ipe: ipe >= 0 })
  })
  for (const c of casas) {
    const im = arte[c.arte](), pe = (c.y + c.a) * T, f = { c: im, x: c.x * T + Math.round((c.l * T - im.width) / 2), y: pe - im.height + 1, base: pe - 8, casa: true }
    fixos.push(f)
    if (c.id) {
      const px = c.porta[0] * T + 16, frio = c.id === 'github', neon = c.id === 'cor'
      lampada(px, pe - 4, 78, neon ? '#ff6fc8' : frio ? '#9cc4ff' : '#ffc070', 0.85)
      lampada(f.x + im.width * 0.76, pe - 34, neon ? 92 : 74, neon ? '#58b8ff' : frio ? '#ffd9a0' : '#ffb860', 0.5)
      lampada(f.x + im.width * 0.2, pe - 34, 58, neon ? '#ffc04a' : '#ffbf70', 0.45)
      if (neon) lampada(f.x + im.width / 2, f.y + 40, 96, '#c08cff', 0.75, 0.12)
    } else if (c.arte === 'cafe') { lampada(f.x + im.width / 2, pe - 40, 96, '#ffb35c', 1); lampada(f.x + im.width / 2, pe + 6, 70, '#ffb35c', 0.7) }
  }
  for (const o of objetos) {
    const im = arte[o.arte](), f = { c: im, x: o.x * T + Math.round(((o.l || 1) * T - im.width) / 2), y: (o.y + 1) * T - im.height, base: (o.y + 1) * T - 6 }
    fixos.push(f)
    if (o.arte === 'poste') { lampada(f.x + 15, f.y + 14, 62, '#ffe0a0', 1, 0.05); lampada(f.x + 15, f.base + 2, 112, '#ffc67a', 0.95, 0.05) }
  }
  const temCerca = (a, b) => cercas.some((c) => c[0] === a && c[1] === b)
  for (const [a, b] of cercas) { const c = arte.cerca(temCerca(a - 1, b), temCerca(a + 1, b), temCerca(a, b - 1), temCerca(a, b + 1)); fixos.push({ c, x: a * T - 1, y: (b + 1) * T - c.height + 1, base: (b + 1) * T - 8 }) }

  // sombra: a silhueta deitada no chão, para o lado oposto ao sol
  const SOL = { longa: [1.05, 0.24], curta: [0.42, 0.34] }
  const deita = (y, im, px, pe, [kx, ky], ox = 0, oy = 0) => {
    const j0 = im.height - 3
    y.setTransform(1, 0, -kx, ky, Math.round(px + j0 * kx - ox), Math.round(pe - ky * j0 - oy))
    y.drawImage(im.sil, 0, 0)
    y.setTransform(1, 0, 0, 1, 0, 0)
  }
  const folha = () => { const c = document.createElement('canvas'); return { c, x: c.getContext('2d') } }
  const sombras = {}
  for (const k in SOL) {
    const q = (sombras[k] = folha())
    q.c.width = L * T
    q.c.height = A * T
    q.x.imageSmoothingEnabled = false
    for (const f of fixos) deita(q.x, f.c, f.x, f.y + f.c.height - (f.copa ? 5 : 3), SOL[k])
  }
  const camada = { sombra: folha(), luz: folha(), acesa: folha(), brilho: folha() }
  let hora = 0, clima = CLIMA[0], deClima = CLIMA[0], kClima = 1

  // --- movimento
  const anda = (q, dir) => {
    const [a, b] = VET[dir]
    Object.assign(q, { ox: q.x, oy: q.y, x: q.x + a, y: q.y + b, k: 0, dir })
  }
  const dirDe = (a, b, c, d) => (c > a ? 'd' : c < a ? 'e' : d > b ? 'b' : 'c')
  const caminho = (chega) => {
    const fila = [[eu.x, eu.y]], veio = new Map([[eu.y * L + eu.x, null]])
    while (fila.length) {
      const [a, b] = fila.shift()
      if (chega(a, b)) {
        const r = []
        for (let k = b * L + a; veio.get(k); k = veio.get(k)[0]) r.unshift(veio.get(k)[1])
        return r
      }
      for (const n of NOMES) {
        const c = a + VET[n][0], d = b + VET[n][1], k = d * L + c
        if (livre(c, d) && !veio.has(k)) veio.set(k, [b * L + a, n]), fila.push([c, d])
      }
    }
    return null
  }
  const entra = (casa) => {
    rota = null
    teclas.length = 0
    travado = true
    eu.dir = 'c'
    avisa('porta')
    fecha(() => {
      visto.add(casa.id)
      avisa('projeto', casa.id)
    })
  }
  const fecha = (f) => {
    aposIris = f
    irisAlvo = 0
    if (calmo()) iris = 0
  }
  const tenta = (dir) => {
    eu.dir = dir
    const a = eu.x + VET[dir][0], b = eu.y + VET[dir][1]
    const casa = dir === 'c' && casas.find((c) => c.id && c.porta[0] === a && c.porta[1] === b)
    if (casa) return entra(casa)
    if (!livre(a, b)) return
    const ax = eu.x, ay = eu.y
    anda(eu, dir)
    eu.passo++
    if (amora.x !== ax || amora.y !== ay) {
      Object.assign(amora, { ox: amora.x, oy: amora.y, x: ax, y: ay, k: 0, dir: dirDe(amora.x, amora.y, ax, ay) })
    }
  }
  const chegou = () => {
    const k = chao[eu.y][eu.x]
    if (k === 'c') {
      ladrilho = (ladrilho + 1 + Math.floor(Math.random() * 7)) % 9
      piso.set(eu.y * L + eu.x, { cor: ARCO[ladrilho], t })
      avisa('ladrilho', ladrilho)
    } else if (Math.hypot(eu.x + 0.5 - 20, eu.y + 0.5 - 14.5) < 2.3) {
      notas.push({ x: eu.x * T + 16, y: eu.y * T - 12, t, cor: ARCO[(eu.x + eu.y) % 9] })
      avisa('nota', eu.x + eu.y)
    } else avisa('passo')
    let perto = null, d = 5
    for (const c of casas) if (c.id || c.frente) { const [a, b] = c.porta || c.frente, n = Math.hypot(a - eu.x, b - eu.y); if (n < d) d = n, perto = c.id || c.arte }
    if (perto !== area) avisa('area', (area = perto))
  }
  const olha = () => {
    const a = eu.x + VET[eu.dir][0], b = eu.y + VET[eu.dir][1], p = alguem(a, b)
    if (p) {
      p.dir = OPOSTO[eu.dir]
      p.volta = t + 6
      return p.id
    }
    const casa = casaEm(a, b)
    if (casa?.id && casa.porta[0] === a && casa.porta[1] === b) return entra(casa), 'entrou'
    return casa?.fala || objetoEm(a, b)?.fala || (amora.x === a && amora.y === b && 'amora') || null
  }

  const jogo = {
    visto,
    get area() { return area },
    // pe: altura coberta pelos controles de toque; a vila rola um pouco mais para nada ficar escondido neles
    mede(larg, alt, pe = 0) {
      tamanho = [larg, alt, pe]
      dpr = window.devicePixelRatio || 1
      const quadros = abertura ? (larg < 560 ? 17 : 26) : larg < 560 ? 12 : larg < 900 ? 15 : 18
      esc = Math.max(1, Math.round((larg * dpr) / (quadros * T)), Math.ceil((alt * dpr) / (A * T)))
      folga = abertura ? 0 : Math.round((pe * dpr) / esc)
      W = canvas.width = Math.ceil((larg * dpr) / esc)
      H = canvas.height = Math.ceil((alt * dpr) / esc)
      canvas.style.width = `${(W * esc) / dpr}px`
      canvas.style.height = `${(H * esc) / dpr}px`
      for (const k of ['sombra', 'luz', 'acesa']) camada[k].c.width = W, (camada[k].c.height = H), (camada[k].x.imageSmoothingEnabled = false)
      camada.brilho.c.width = Math.ceil(W / 6)
      camada.brilho.c.height = Math.ceil(H / 6)
      x.imageSmoothingEnabled = false
      desenha()
    },
    comeca() {
      travado = true
      fecha(() => {
        abertura = false
        jogo.mede(...tamanho)
        irisAlvo = 1
        travado = false
        chegou()
      })
    },
    aperta(d) {
      if (!teclas.includes(d)) teclas.push(d)
      if (!travado) rota = marca = null
    },
    solta(d) { const i = teclas.indexOf(d); if (i >= 0) teclas.splice(i, 1) },
    soltaTudo() { teclas.length = 0 },
    trava(v) { travado = v; if (v) teclas.length = 0, (rota = marca = null) },
    acao() {
      if (travado || abertura) return
      if (eu.k < 1) return
      const f = olha()
      if (f && f !== 'entrou') avisa('fala', f)
    },
    vaiAte(id) {
      const c = casas.find((q) => (q.id || q.arte) === id), [px, py] = c.frente || [c.porta[0], c.porta[1] + 1], r = caminho((a, b) => a === px && b === py)
      if (!r) return false
      rota = r
      marca = [px, py - 1]
      aoFim = () => { if (c.id) return tenta('c'); eu.dir = 'c'; jogo.acao() }
      return true
    },
    // toque ou clique no mapa: anda até lá; se for algo para ver, vai até ele e olha
    toque(cx, cy) {
      if (travado || abertura) return
      const mx = (cx * dpr) / esc + camX, my = (cy * dpr) / esc + camY, [lx, ly] = ondeLuna()
      if (Math.abs(mx - lx) < 36 && Math.abs(my - ly) < 32) return avisa('fala', 'luna')
      const a = Math.floor(mx / T), b = Math.floor(my / T), casa = casaEm(a, b)
      if (casa?.id) return jogo.vaiAte(casa.id)
      const alvo = alguem(a, b) || alguem(a, b + 1) || objetoEm(a, b) || casa
      if (alvo?.id || alvo?.fala) {
        const l = alvo.l || 1, alt = alvo.a || 1
        const lado = (p, q) => (p >= alvo.x && p < alvo.x + l && (q === alvo.y - 1 || q === alvo.y + alt)) || (q >= alvo.y && q < alvo.y + alt && (p === alvo.x - 1 || p === alvo.x + l))
        const r = caminho(lado)
        if (r) {
          rota = r
          marca = [alvo.x, alvo.y]
          aoFim = () => {
            eu.dir = eu.x < alvo.x ? 'd' : eu.x >= alvo.x + l ? 'e' : eu.y < alvo.y ? 'b' : 'c'
            jogo.acao()
          }
        }
        return
      }
      const r = livre(a, b) && caminho((p, q) => p === a && q === b)
      if (r) {
        rota = r
        marca = [a, b]
        aoFim = null
      }
    },
    abre(id) { const c = casas.find((q) => q.id === id); Object.assign(eu, { x: c.porta[0], y: c.porta[1] + 1, ox: c.porta[0], oy: c.porta[1] + 1, k: 1 }); Object.assign(amora, { x: eu.x + 1, y: eu.y, ox: eu.x + 1, oy: eu.y, k: 1 }); entra(c) },
    sai() {
      eu.dir = 'b'
      if (amora.x === eu.x && amora.y === eu.y + 1) amora.dir = 'c'
      irisAlvo = 1
      if (calmo()) iris = 1
      travado = false
    },
    luz(n) { hora = n; deClima = clima; kClima = calmo() ? 1 : 0; if (calmo()) clima = CLIMA[n] },
    onde: () => ({ x: eu.x, y: eu.y, dir: eu.dir, rota: rota?.length ?? null, travado, esc, W, H }),
  }

  // --- tempo
  const atualiza = (dt) => {
    t += dt
    if (kClima < 1) clima = entre(deClima, CLIMA[hora], (kClima = Math.min(1, kClima + dt / 1.6)))
    if (iris !== irisAlvo) {
      iris = irisAlvo > iris ? Math.min(irisAlvo, iris + dt * 2.4) : Math.max(irisAlvo, iris - dt * 2.4)
    }
    if (iris === 0 && aposIris) { const f = aposIris; aposIris = null; f() }
    for (const g of galinhas) {
      if (g.k < 1) g.k = Math.min(1, g.k + dt * 2.2)
      else if ((g.espera -= dt) < 0) {
        g.espera = 0.8 + Math.random() * 3
        g.bica = Math.random() < 0.5
        const d = NOMES[Math.floor(Math.random() * 4)], a = g.x + VET[d][0], b = g.y + VET[d][1]
        if (!g.bica && !calmo() && a >= 33 && a <= 36 && b >= 18 && b <= 20 && livre(a, b) && !(eu.x === a && eu.y === b) && !galinhas.some((o) => o.x === a && o.y === b)) {
          const lado = VET[d][0] ? d : g.dir
          anda(g, d)
          g.dir = lado
        }
      }
    }
    for (const p of pessoas) if (p.volta && t > p.volta) p.volta = 0, (p.dir = 'b')
    const vel = dt / (rota ? 0.125 : 0.18)
    amora.k = Math.min(1, amora.k + vel)
    let sobra = vel
    if (eu.k < 1) {
      sobra = eu.k + vel - 1
      eu.k = Math.min(1, eu.k + vel)
      if (eu.k < 1) return
      chegou()
    }
    if (travado || abertura) return
    if (rota) {
      if (rota.length) {
        const d = rota.shift()
        tenta(d)
      } else {
        const f = aoFim
        rota = marca = aoFim = null
        f?.()
      }
    } else if (teclas.length) tenta(teclas[teclas.length - 1])
    if (eu.k === 0) eu.k = Math.min(0.99, Math.max(0, sobra)), (amora.k = Math.min(amora.k, eu.k))
  }

  // --- desenho
  const lugar = (q) => [Math.round((q.ox + (q.x - q.ox) * q.k) * T), Math.round((q.oy + (q.y - q.oy) * q.k) * T)]
  const ondeLuna = () => (calmo() ? [18 * T, 19 * T] : [20 * T + Math.sin(t * 0.22) * 156, 16 * T + Math.sin(t * 0.44) * 60])
  // algarismos de 1 a 9 em 3 x 5, um bit por ponto
  const ALGARISMO = [[2, 6, 2, 2, 7], [7, 1, 7, 4, 7], [7, 1, 3, 1, 7], [5, 5, 7, 1, 1], [7, 4, 7, 1, 7], [7, 4, 7, 5, 7], [7, 1, 2, 2, 2], [7, 5, 7, 5, 7], [7, 5, 7, 1, 7]]
  const numero = (n, a, b) => {
    x.fillStyle = '#16202e'; x.fillRect(a - 9, b - 8, 18, 16); x.fillRect(a - 8, b - 9, 16, 18)
    x.fillStyle = '#fff'; x.fillRect(a - 7, b - 7, 14, 14)
    x.fillStyle = '#1a5fc2'
    ALGARISMO[n].forEach((l, j) => { for (let i = 0; i < 3; i++) if (l & (4 >> i)) x.fillRect(a - 3 + i * 2, b - 5 + j * 2, 2, 2) })
  }
  const seta = (a, b) => {
    const forma = (cor, g) => { x.fillStyle = cor; x.fillRect(a - 4 - g, b - 13 - g, 8 + 2 * g, 13 + g); for (let i = -g; i < 9 + g; i++) x.fillRect(a - 9 - g + Math.max(0, i), b + i, 18 + 2 * g - 2 * Math.max(0, i), 1) }
    forma('#3a2410', 2); forma('#ffc62e', 0)
    x.fillStyle = '#fff0b0'; x.fillRect(a - 4, b - 13, 2, 13); x.fillRect(a - 9, b, 18, 1); x.fillStyle = '#e08a1c'; x.fillRect(a + 2, b - 13, 2, 13)
  }
  const desenha = () => {
    if (!W) return
    const [ex, ey] = lugar(eu), parado = calmo()
    let fx = ex + 16, fy = ey + 8
    if (abertura) {
      fx = L * T / 2 + (parado ? 0 : Math.sin(t * 0.1) * 200)
      fy = (tamanho[0] < 560 ? 12.9 : 12.1) * T + (parado ? 0 : Math.sin(t * 0.17) * 90)
    }
    const prende = (v, max) => (max < 0 ? Math.round(max / 2) : Math.round(Math.max(0, Math.min(max, v))))
    camX = prende(fx - W / 2, L * T - W)
    camY = prende(fy - (H - folga * 0.4) / 2, A * T - H + folga)
    x.fillStyle = '#123f45'
    x.fillRect(0, 0, W, H)
    x.save()
    x.translate(-camX, -camY)
    x.drawImage(chaoPronto, 0, 0)
    // depois da última fileira, a cerca viva continua
    for (let y = A * T; y < camY + H; y += T) x.drawImage(chaoPronto, 0, (A - 1) * T, L * T, T, 0, y, L * T, T)
    const ve = (a, b, l, h) => a < camX + W && a + l > camX && b < camY + H && b + h > camY
    const q = Math.floor(t * 2)
    const luzNoChao = []

    // lago: linhas de luz, sol ou lua refletidos e vitórias-régias
    if (ve(lago.x, lago.y, 5 * T, 6 * T)) {
      x.globalAlpha = 0.75
      x.drawImage(lago.quadros[parado ? 0 : Math.floor(t * 5) % 8], lago.x, lago.y)
      const cor = clima.lua > 0.5 ? '#e6efff' : '#ffd08a', forca = Math.max(clima.lua, clima.ouro)
      x.fillStyle = cor
      for (let i = 0; i < 26; i++) {
        const onda = Math.sin(t * 2.2 + i * 1.7), l = (4 + arte.acaso(i, 4) * 20) * (1 - i / 40) * (0.7 + onda * 0.3)
        x.globalAlpha = forca * (0.35 + 0.5 * arte.acaso(i, q))
        x.fillRect(Math.round(lago.x + 92 - l / 2 + onda * 3), lago.y + 26 + i * 5, Math.round(l), 2)
      }
      x.globalAlpha = 1
      for (const [a, b, f] of nenufares) {
        const px = Math.round(a * T), py = Math.round(b * T + (parado ? 0 : Math.sin(t * 1.3 + a) * 1.2))
        x.fillStyle = '#1a4f86'; x.fillRect(px + 1, py + 3, 20, 7)
        for (const [cor2, g] of [['#1f6a4c', 0], ['#48a661', 1]]) { x.fillStyle = cor2; x.fillRect(px + 3 + g, py - g, 14 - g, 9 - g); x.fillRect(px + g, py + 2, 20 - 2 * g, 5 - g) }
        x.fillStyle = '#82cb6c'; x.fillRect(px + 4, py + 1, 8, 1); x.fillStyle = '#2a74c0'; x.fillRect(px + 11, py + 5, 3, 4)
        if (f) { x.fillStyle = '#e573a0'; x.fillRect(px + 4, py - 4, 9, 6); x.fillStyle = '#ffdbe2'; x.fillRect(px + 6, py - 6, 5, 6); x.fillStyle = '#ffd84d'; x.fillRect(px + 8, py - 3, 2, 2) }
      }
    }
    // piso do fliperama
    for (const [a, b] of pista) {
      const p = piso.get(b * L + a), idade = p ? t - p.t : 99, X = a * T, Y = b * T
      const vivo = idade < 7, cor = vivo ? p.cor : ARCO[(a * 2 + b * 5 + (parado ? 0 : Math.floor(t * 0.8))) % 9], v = vivo ? Math.min(1, (7 - idade) / 2) : 0.4
      x.globalAlpha = v; x.fillStyle = cor; x.fillRect(X + 4, Y + 4, 25, 25)
      x.fillStyle = '#ffffff'; x.globalAlpha = v * 0.55; x.fillRect(X + 4, Y + 4, 25, 2); x.fillRect(X + 4, Y + 4, 2, 25); x.globalAlpha = v * 0.3; x.fillRect(X + 8, Y + 8, 9, 3); x.fillRect(X + 8, Y + 8, 3, 9)
      x.fillStyle = '#101638'; x.fillRect(X + 4, Y + 27, 25, 2)
      x.globalAlpha = 1
      luzNoChao.push([X + 16, Y + 16, vivo ? 54 : 26, cor, vivo ? v : 0.5])
    }
    for (const [a, b, k] of flores) if (ve(a * T, b * T, T, T)) x.drawImage(florArte[k][!parado && (q + a) % 4 === 0 ? 1 : 0], a * T, b * T)
    const mexe = (a, b) => (parado ? 1 : [0, 1, 2, 1][Math.floor(t * 2.4 + a * 0.7 + b * 0.3) % 4])
    for (const [a, b] of mato) if (ve(a * T - 4, b * T, T + 8, T)) x.drawImage(matoArte[mexe(a, b)], a * T, b * T)

    // quem está na tela, de trás para a frente
    const fila = fixos.filter((f) => ve(f.x - 4, f.y, f.c.width + 8, f.c.height))
    const vivos = []
    const figura = (im, cx, base) => { const f = { c: im, x: cx - Math.floor(im.width / 2), y: base - im.height + 1, base, vivo: true }; fila.push(f); vivos.push(f) }
    const quadro = (q2, n) => (q2.k < 1 ? (n % 2 ? 1 : 3) * (q2.k < 0.6 ? 1 : 0) : 0), meu = quadro(eu, eu.passo)
    figura(!meu && !parado && t % 4.3 < 0.14 && luis.pisca[eu.dir] ? luis.pisca[eu.dir] : luis[eu.dir][meu], ex + 16, ey + 28 - (meu ? 1 : 0))
    const [gx, gy] = lugar(amora)
    if (gx !== ex || gy !== ey) figura(amoraArte[amora.dir][amora.k < 1 ? Math.floor(t * 9) % 4 : amora.dir !== 'c' || parado ? 0 : Math.floor(t * 1.5) % 2], gx + 16, gy + 26)
    for (const p of pessoas) if (ve(p.x * T - 8, p.y * T - 24, 48, 64)) figura(p.arte[p.dir][0], p.x * T + 16, p.y * T + 28)
    for (const g of galinhas) { const [a, b] = lugar(g); if (ve(a, b, T, T)) figura(galinhaArte[g.dir === 'd' ? 'd' : 'e'][g.k < 1 ? Math.floor(t * 8) % 2 : g.bica && Math.floor(t * 3) % 2 ? 2 : 0], a + 16, b + 24) }
    fila.sort((a, b) => a.base - b.base)

    // sombras no chão, somadas numa camada só para não escurecer duas vezes
    const S = camada.sombra
    for (const k in SOL) if (clima[k] > 0.01) {
      S.x.globalCompositeOperation = 'copy'
      S.x.drawImage(sombras[k].c, -camX, -camY)
      S.x.globalCompositeOperation = 'source-over'
      for (const f of vivos) deita(S.x, f.c, f.x, f.y + f.c.height - 2, SOL[k], camX, camY)
      x.globalAlpha = clima[k]
      x.drawImage(S.c, camX, camY)
    }
    x.fillStyle = '#1b2458'
    x.globalAlpha = 0.24
    for (const f of fila) { const l = f.copa ? 26 : f.c.width - 4, cx = f.x + f.c.width / 2, b = f.y + f.c.height; x.fillRect(Math.round(cx - l / 2 + 2), b - 4, l - 4, 6); x.fillRect(Math.round(cx - l / 2), b - 3, l, 4) }
    x.globalAlpha = 1
    const doisPesos = [eu, amora].filter((k) => k.k > 0.4 && mato.some(([a, b]) => a === k.x && b === k.y))
    for (const f of fila) {
      const w = f.c.width, h = f.c.height
      if (f.copa && !parado) {
        // a copa balança mais em cima do que embaixo
        const s = Math.sin(t * 0.9 + f.copa * 1.3) + Math.sin(t * 1.7 + f.x * 0.01) * 0.5, d = Math.round(s * 1.1), m = Math.round(s * 0.6)
        x.drawImage(f.c, 0, 0, w, 30, f.x + d, f.y, w, 30)
        x.drawImage(f.c, 0, 30, w, 24, f.x + m, f.y + 30, w, 24)
        x.drawImage(f.c, 0, 54, w, h - 54, f.x, f.y + 54, w, h - 54)
      } else x.drawImage(f.c, f.x, f.y)
      if (clima.ouro > 0.02 && !f.copa) { x.globalAlpha = clima.ouro * 0.8; x.drawImage(f.c.sol, f.x, f.y); x.globalAlpha = 1 }
    }
    for (const k of doisPesos) x.drawImage(matoArte[k.k < 1 ? 2 : 1], 0, 16, 32, 16, k.x * T, k.y * T + 16, 32, 16)

    // Luna voando
    const [lx, ly] = ondeLuna(), im = lunaArte[Math.cos(t * 0.22) > 0 ? 'd' : 'e'][parado ? 0 : Math.floor(t * 5) % 2], lX = Math.round(lx - im.width / 2), lY = Math.round(ly - im.height / 2)
    x.globalAlpha = 0.2; x.fillStyle = '#1b2458'; x.fillRect(Math.round(lx) - 15, Math.round(ly) + 66, 30, 5); x.fillRect(Math.round(lx) - 11, Math.round(ly) + 64, 22, 9); x.globalAlpha = 1
    x.drawImage(im, lX, lY)
    if (clima.ouro > 0.02) { x.globalAlpha = clima.ouro * 0.8; x.drawImage(im.sol, lX, lY); x.globalAlpha = 1 }
    // sombra de nuvens
    if (!parado) {
      x.globalAlpha = 0.13 * (1 - clima.lua * 0.6)
      for (let i = 0; i < 3; i++) x.drawImage(nuvem, Math.round(((t * 16 + i * 580) % (L * T + 600)) - 300), 80 + i * 270)
      x.globalAlpha = 1
    }
    x.restore()

    // --- luz
    const E = camada.acesa, Z = camada.luz, B = camada.brilho
    if (clima.acesa > 0.01) {
      // o que acende, já recortado por quem está na frente
      E.x.clearRect(0, 0, W, H)
      for (const f of fila) {
        E.x.globalCompositeOperation = f.c.e ? 'source-over' : 'destination-out'
        E.x.drawImage(f.c.e || f.c.sil, f.x - camX, f.y - camY)
      }
      E.x.globalCompositeOperation = 'source-over'
      E.x.drawImage(im.e, lX - camX, lY - camY)
    }
    Z.x.globalCompositeOperation = 'source-over'
    Z.x.globalAlpha = 1
    Z.x.fillStyle = `rgb(${clima.amb.map(Math.round)})`
    Z.x.fillRect(0, 0, W, H)
    Z.x.globalCompositeOperation = 'lighter'
    const joga = (cx, cy, raio, cor, forca) => {
      if (forca < 0.02 || !ve(cx - raio, cy - raio, raio * 2, raio * 2)) return
      Z.x.globalAlpha = Math.min(1, forca)
      Z.x.drawImage(clarao(raio, cor), Math.round(cx - raio - camX), Math.round(cy - raio - camY))
    }
    if (clima.acesa > 0.01) {
      for (const l of luzes) joga(l.x, l.y, l.raio, l.cor, clima.acesa * l.forca * (parado ? 1 : 1 + l.treme * (Math.sin(t * 13 + l.x) * 0.5 + Math.sin(t * 5.3 + l.y))))
      for (const [a, b, raio, cor, v] of luzNoChao) joga(a, b, raio, cor, clima.acesa * v)
      if (!abertura) joga(ex + 16, ey, 84, '#b8c4ff', clima.lua * 0.5)
      joga(lx, ly - 6, 60, '#ffe9a8', clima.acesa * 0.7)
      Z.x.globalAlpha = clima.acesa * 0.72
      Z.x.drawImage(E.c, 0, 0)
    }
    // vaga-lumes à noite, pólen dourado à tarde, pétalas dos ipês sempre
    const ciscos = []
    if (!parado) {
      const n = 46
      for (let i = 0; i < n; i++) {
        const r1 = arte.acaso(i, 21), r2 = arte.acaso(i, 22)
        const a = (((r1 * (W + 60) + t * (clima.ouro * 9 + 3) + Math.sin(t * 0.6 + i) * 14 - camX * 1) % (W + 60)) + W + 60) % (W + 60) - 30
        const b = (((r2 * (H + 60) + Math.sin(t * 0.8 + i * 2.1) * 12 - camY * 1) % (H + 60)) + H + 60) % (H + 60) - 30
        const pisca = Math.max(0, Math.sin(t * (0.9 + r1) + i * 2.4))
        if (i < 24 && clima.lua > 0.05) { joga(a + camX, b + camY, 18, '#c8ff70', clima.lua * pisca * 0.8); ciscos.push([a, b, 2, '#eaffa0', clima.lua * pisca]) }
        if (clima.ouro > 0.05) ciscos.push([a, b, i % 5 ? 1 : 2, '#ffe6ae', clima.ouro * (0.25 + pisca * 0.6)])
      }
    }
    if (clima.acesa > 0.01) { x.globalAlpha = clima.acesa * 0.5; x.drawImage(E.c, 0, 0); x.globalAlpha = 1 }
    x.globalCompositeOperation = 'multiply'
    x.drawImage(Z.c, 0, 0)
    x.globalCompositeOperation = 'lighter'
    if (clima.acesa > 0.01) {
      // halo macio em volta do que acende
      B.x.globalCompositeOperation = 'copy'
      B.x.drawImage(E.c, 0, 0, B.c.width, B.c.height)
      x.imageSmoothingEnabled = true
      x.globalAlpha = clima.acesa * 0.32
      x.drawImage(B.c, 0, 0, W, H)
      x.imageSmoothingEnabled = false
      for (const l of luzes) if (l.treme && l.raio < 90 && ve(l.x - 40, l.y - 40, 80, 80)) { x.globalAlpha = clima.acesa * 0.5; x.drawImage(clarao(34, '#ffb45a'), Math.round(l.x - 34 - camX), Math.round(l.y - 34 - camY)) }
    }
    if (clima.ouro > 0.02) {
      const g = x.createLinearGradient(0, 0, W * 0.9, H * 0.7)
      g.addColorStop(0, 'rgba(255,132,44,.26)')
      g.addColorStop(0.55, 'rgba(255,110,60,.06)')
      g.addColorStop(1, 'rgba(120,40,120,.05)')
      x.globalAlpha = clima.ouro
      x.fillStyle = g
      x.fillRect(0, 0, W, H)
      // feixes de sol, em degraus
      for (let i = 0; i < 4; i++) {
        const larg = 26 + i * 13, vai = (((i * 190 - camX * 0.5 + Math.sin(t * 0.12 + i) * 24) % (W + 420)) + W + 420) % (W + 420) - 320
        x.globalAlpha = clima.ouro * (0.05 + 0.02 * Math.sin(t * 0.5 + i * 2))
        x.fillStyle = '#ffc27a'
        for (let j = 0; j < H; j += 4) x.fillRect(Math.round((vai + j * 0.62) / 4) * 4, j, larg, 4)
      }
    }
    x.globalCompositeOperation = 'source-over'
    for (const [a, b, l, cor, v] of ciscos) { x.globalAlpha = Math.min(1, v); x.fillStyle = cor; x.fillRect(Math.round(a), Math.round(b), l, l) }
    x.globalAlpha = 1
    x.save()
    x.translate(-camX, -camY)
    if (!parado) for (const f of fila) if (f.ipe) for (let i = 0; i < 5; i++) {
      const k = (t * 0.16 + arte.acaso(i, f.x)) % 1, a = f.x + 10 + arte.acaso(f.y, i) * 50 + k * 34 + Math.sin(k * 14 + i) * 5, b = f.y + 34 + k * 62
      x.globalAlpha = k > 0.85 ? (1 - k) * 6 : 1
      x.fillStyle = clima.lua > 0.5 ? '#a0689c' : i % 2 ? '#f9a5bf' : '#e573a0'
      x.fillRect(Math.round(a), Math.round(b), Math.sin(k * 20 + i) > 0 ? 3 : 2, 2)
    }
    // borboletas de dia
    if (!parado && clima.dia > 0.05) for (let i = 0; i < 4; i++) {
      const [fa, fb] = flores[(i * 5 + 1) % flores.length], a = Math.round(fa * T + 16 + Math.sin(t * 0.7 + i) * 34), b = Math.round(fb * T + 4 + Math.sin(t * 1.3 + i * 2) * 16), g = Math.floor(t * 9 + i) % 2 ? 2 : 4
      x.globalAlpha = clima.dia; x.fillStyle = ['#ffd84d', '#ffffff', '#7da2ff', '#ff8fb0'][i]; x.fillRect(a - g, b - 2, g, 4); x.fillRect(a + 1, b - 2, g, 4); x.fillStyle = '#2a2038'; x.fillRect(a, b - 2, 1, 5)
    }
    x.globalAlpha = 1

    if (marca && rota) { x.fillStyle = '#fff'; const s = (Math.floor(t * 5) % 2) * 2, a = marca[0] * T, b = marca[1] * T; for (const [i, j, l, h] of [[2, 2, 9, 2], [2, 2, 2, 9], [21, 2, 9, 2], [28, 2, 2, 9], [2, 28, 9, 2], [2, 21, 2, 9], [21, 28, 9, 2], [28, 21, 2, 9]]) x.fillRect(a + i + (i > 14 ? -s : s), b + j + (j > 14 ? -s : s), l, h) }
    // notas do disco
    for (let i = notas.length - 1; i >= 0; i--) {
      const n = notas[i], k = (t - n.t) / 1.1
      if (k > 1) { notas.splice(i, 1); continue }
      const a = Math.round(n.x + Math.sin(k * 7) * 8), b = Math.round(n.y - k * 44)
      x.fillStyle = '#16202e'; x.fillRect(a - 1, b + 9, 10, 8); x.fillRect(a + 5, b - 3, 11, 16)
      x.fillStyle = n.cor; x.fillRect(a, b + 10, 8, 6); x.fillRect(a + 6, b - 2, 2, 14); x.fillRect(a + 6, b - 2, 9, 3); x.fillRect(a + 13, b, 2, 5)
      x.fillStyle = '#fff'; x.fillRect(a + 1, b + 11, 2, 2)
    }
    // setas sobre as portas
    for (const c of casas) if (c.id && !abertura) {
      const a = c.porta[0] * T + 16, b = c.porta[1] * T - 28 + (parado ? 0 : Math.round(Math.sin(t * 4) * 3))
      if (!visto.has(c.id)) { seta(a, b); numero(ORDEM.indexOf(c.id), a, b - 25); continue }
      x.fillStyle = '#0f4a38'; x.fillRect(a - 12, b - 6, 24, 20); x.fillRect(a - 10, b - 8, 20, 24)
      x.fillStyle = '#2ac38b'; x.fillRect(a - 10, b - 6, 20, 20); x.fillStyle = '#7be3bd'; x.fillRect(a - 10, b - 6, 20, 2)
      x.fillStyle = '#fff'; for (let i = 0; i < 11; i++) x.fillRect(a - 6 + i, b + 3 + (i < 4 ? i : 7 - i) , 2, 4)
    }
    x.restore()

    if (iris < 1) {
      const cx = abertura ? W / 2 : ex + 16 - camX, cy = abertura ? H / 2 : ey + 4 - camY, raio = iris * iris * Math.hypot(W, H)
      x.fillStyle = '#0e1b2b'
      for (let j = 0; j < H; j += 2) {
        const d = Math.abs(j - cy), m = d < raio ? Math.round(Math.sqrt(raio * raio - d * d) / 2) * 2 : 0
        x.fillRect(0, j, Math.max(0, Math.round(cx - m)), 2)
        x.fillRect(Math.round(cx + m), j, W, 2)
      }
    }
  }
  let antes = 0, ativo = true
  const laco = (ms) => {
    if (!ativo) return
    requestAnimationFrame(laco)
    const dt = Math.min(0.05, (ms - antes) / 1000)
    antes = ms
    if (document.hidden || jogo.manual || jogo.dorme || canvas.closest('[inert]')) return
    atualiza(dt)
    desenha()
  }
  jogo.mapaTodo = () => jogo.mede((L * T) / dpr, (A * T) / dpr)
  jogo.avanca = (s) => { for (let i = 0; i < s * 60; i++) atualiza(1 / 60); desenha() }
  jogo.fim = () => (ativo = false)
  requestAnimationFrame(laco)
  return jogo
}
