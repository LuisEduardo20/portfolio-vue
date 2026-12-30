// O mapa da vila, medido em quadrados de 16 px.
import { T, acaso, caneta, escreve, rgb, trama } from './arte.js'
export const L = 40, A = 30
const cheio = (v) => Array.from({ length: A }, () => Array(L).fill(v))
export const chao = cheio('g'), solido = cheio(false)
const pinta = (x0, y0, x1, y1, v) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) chao[y][x] = v }
const trava = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (solido[y]?.[x] === false) solido[y][x] = true }

// caminhos
pinta(8, 13, 32, 14, 'p'); pinta(8, 9, 9, 14, 'p'); pinta(30, 9, 31, 14, 'p'); pinta(19, 9, 20, 25, 'p'); pinta(7, 22, 32, 23, 'p')
pinta(16, 11, 23, 17, 'q'); pinta(0, 26, 39, 27, 'r'); pinta(6, 9, 11, 11, 'c'); pinta(34, 9, 37, 14, 'a'); pinta(33, 10, 33, 13, 'a')
pinta(33, 18, 36, 20, 't')
for (let y = 9; y < 15; y++) for (let x = 33; x < 38; x++) if (chao[y][x] === 'a') solido[y][x] = true

// matinho alto e flores
export const mato = [], flores = []
for (let y = 15; y <= 18; y++) for (let x = 2; x <= 4; x++) mato.push([x, y])
for (let y = 6; y <= 9; y++) for (let x = 24; x <= 26; x++) mato.push([x, y])
for (const [x, y] of [[4, 10], [5, 11], [5, 12], [13, 9], [14, 10], [13, 12], [15, 10], [24, 11], [24, 12], [28, 10], [33, 16], [32, 15], [24, 16], [15, 15], [15, 16], [22, 24], [16, 24], [10, 24], [26, 21], [12, 4], [13, 5], [26, 19], [13, 19], [14, 20]]) flores.push([x, y, Math.floor(acaso(x, y) * 3)])

// árvores ocupam 2 x 2
export const arvores = []
const planta = (x, y) => { arvores.push([x, y]); trava(x, y, x + 1, y + 1) }
for (let x = 0; x < L; x += 2) { planta(x, 0); planta(x, 28) }
for (let y = 2; y < 26; y += 2) { planta(0, y); planta(38, y) }
for (const [x, y] of [[2, 2], [4, 2], [12, 2], [14, 2], [2, 4], [24, 2], [26, 2], [22, 2], [34, 2], [36, 2], [36, 4], [14, 6], [2, 12], [2, 20], [2, 22], [4, 24], [2, 24], [12, 24], [26, 16], [24, 24], [30, 24], [32, 24], [36, 22], [36, 24], [34, 24], [34, 15]]) planta(x, y)

// a ordem do caminho é a ordem dos projetos: quem sai do começo passa primeiro pelo mais relevante
// construções: x, y, largura e altura do pé · dx: coluna da porta
export const casas = [
  { id: 'agenda', arte: 'salao', x: 6, y: 18, l: 6, a: 4, porta: [8, 21] },
  { id: 'ovos', arte: 'granja', x: 28, y: 18, l: 5, a: 4, porta: [30, 21] },
  { id: 'github', arte: 'observatorio', x: 28, y: 4, l: 6, a: 5, porta: [30, 8] },
  { id: 'cor', arte: 'fliperama', x: 6, y: 4, l: 6, a: 5, porta: [8, 8] },
  // o terreno do próximo projeto: frente é onde a pessoa para, olhando para ele
  { arte: 'obra', x: 17, y: 5, l: 6, a: 4, fala: 'obra', frente: [19, 9] },
  { arte: 'cafe', x: 22, y: 19, l: 3, a: 2, fala: 'barista' },
]
for (const c of casas) trava(c.x, c.y, c.x + c.l - 1, c.y + c.a - 1)

export const cercas = []
const cercado = (x, y) => { cercas.push([x, y]); solido[y][x] = true }
for (let x = 33; x <= 37; x++) cercado(x, 17)
for (let y = 18; y <= 21; y++) cercado(37, y)
for (const x of [33, 34, 36]) cercado(x, 21)

export const objetos = [
  { arte: 'letreiro', x: 6, y: 22, fala: 'placaAgenda' },
  { arte: 'letreiro', x: 32, y: 9, fala: 'placaGithub' },
  { arte: 'letreiro', x: 27, y: 22, fala: 'placaOvos' },
  { arte: 'letreiro', x: 12, y: 9, fala: 'placaCor' },
  { arte: 'letreiro', x: 18, y: 24, fala: 'placaVila' },
  { arte: 'moto', x: 21, y: 25, l: 3, fala: 'moto' },
  { arte: 'poste', x: 15, y: 11 }, { arte: 'poste', x: 24, y: 14 + 1 }, { arte: 'poste', x: 18, y: 21 },
  { arte: 'banco', x: 17, y: 10, l: 2 }, { arte: 'banco', x: 21, y: 10, l: 2 },
]
for (const o of objetos) trava(o.x, o.y, o.x + (o.l || 1) - 1, o.y)
export const inicio = [19, 25]
export const livre = (x, y) => x >= 0 && y >= 0 && x < L && y < A && !solido[y][x]

// chão inteiro desenhado uma vez: relevo, textura e bordas irregulares
const TIPOS = 'gpqratc', G = 0, P = 1, Q = 2, R = 3, W = 4, S = 5, C = 6
const suave = (x, y) => {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v)
  return (acaso(i, j) * (1 - a) + acaso(i + 1, j) * a) * (1 - b) + (acaso(i, j + 1) * (1 - a) + acaso(i + 1, j + 1) * a) * b
}
const CORES = {
  grama: ['#4f9d63', '#5fb06a', '#72c072', '#8bcf7c'], terra: ['#d3b27c', '#e2c691', '#eed7a6', '#f8e8c2'], areia: ['#b48a58', '#c89e68', '#d9b27a', '#e8c796'],
  pedra: ['#a3adc4', '#b5bfd2', '#c6cfde', '#d8dfe9'], asfalto: ['#454c63', '#4d556d', '#566078', '#616c84'], agua: ['#1d5aa3', '#2a74c0', '#3b8fd6', '#5cb0e8'],
}
const tabela = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v.map(rgb)]))
export let tipoEm = null
export const desenhaChao = () => {
  const w = L * T, h = A * T, p = caneta(w / 2, h / 2), im = p.x.createImageData(w, h), d = im.data, M = new Uint8Array(w * h), cor = tabela(CORES)
  const de = (x, y) => TIPOS.indexOf(chao[Math.min(A - 1, Math.max(0, y))][Math.min(L - 1, Math.max(0, x))])
  const macio = [0, 12, 5, 0, 18, 12, 0], solta = [0, 1, 0, 0, 1, 1, 0]
  const bruto = (px, py) => {
    const x = Math.floor(px / T), y = Math.floor(py / T), k = de(x, y), r = macio[k]
    if (!r) return k
    const i = px - x * T, j = py - y * T, sx = i < T / 2 ? -1 : 1, sy = j < T / 2 ? -1 : 1
    if (de(x + sx, y) !== G || de(x, y + sy) !== G) return k
    const a = sx < 0 ? i : T - 1 - i, b = sy < 0 ? j : T - 1 - j
    return a < r && b < r && Math.hypot(r - a, r - b) > r ? G : k
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let k = bruto(x, y)
    if (k === G || solta[k]) {
      const q = bruto(x + Math.round((suave(x / 5, y / 5) - 0.5) * 7), y + Math.round((suave(x / 5 + 40, y / 5) - 0.5) * 7))
      if ((k === G && solta[q]) || (solta[k] && q === G)) k = q
    }
    M[y * w + x] = k
  }
  const m = (x, y) => M[Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x))]
  tipoEm = m
  const degrau = (t, v, x, y) => t[Math.max(0, Math.min(3, Math.floor(v * 4 + (trama(x, y) - 0.5) * 0.5)))]
  const poe = (o, c, k = 1) => { d[o] = c[0] * k; d[o + 1] = c[1] * k; d[o + 2] = c[2] * k; d[o + 3] = 255 }
  for (let y = 0, o = 0; y < h; y++) for (let x = 0; x < w; x++, o += 4) {
    const k = M[y * w + x]
    if (k === G) {
      const v = suave(x / 46, y / 46) * 0.65 + suave(x / 15 + 9, y / 13) * 0.35
      poe(o, degrau(cor.grama, v * 1.1 - 0.05, x, y))
      if (m(x, y + 1) !== G || m(x + 1, y) !== G) poe(o, rgb('#3b7f57'))
      else if (m(x, y + 2) !== G && (x * 7) % 5 < 3) poe(o, rgb('#a6dc86'))
    } else if (k === P || k === S) {
      const t = k === P ? cor.terra : cor.areia, v = suave(x / 22, y / 14) * 0.6 + suave(x / 5, y / 4) * 0.4, n = acaso(x, y)
      let c = degrau(t, v, x, y)
      if (m(x, y - 1) === G || m(x - 1, y) === G) c = rgb(k === P ? '#8f7a50' : '#7a5c3c')
      else if (m(x, y - 4) === G || m(x - 3, y) === G) c = t[0]
      else if (m(x, y + 2) === G || m(x + 2, y) === G) c = t[3]
      if (n > 0.994) c = rgb(k === P ? '#b0935f' : '#8f6c44')
      poe(o, c)
    } else if (k === Q || k === R) {
      if (k === R) {
        const yy = y - 26 * T, bord = Math.min(yy, 2 * T - 1 - yy)
        if (bord < 6) poe(o, rgb(bord < 1 ? '#6d768c' : (x % 26 === 0 ? '#8d96aa' : yy < 6 ? '#ccd2de' : '#b4bccb')))
        else { const n = acaso(x, y); poe(o, bord < 8 ? cor.asfalto[0] : n > 0.96 ? cor.asfalto[3] : n < 0.05 ? cor.asfalto[0] : degrau(cor.asfalto, suave(x / 40, y / 9) * 0.6 + 0.12, x, y)) }
      } else {
        const fy = Math.floor(y / 12), v = y % 12, xx = x + (fy % 2) * 11, u = xx % 22, n = acaso(Math.floor(xx / 22), fy)
        let c = degrau(cor.pedra, n * 0.75 + suave(x / 30, y / 30) * 0.3, x, y)
        if (v === 11 || u === 21) c = acaso(x, y) > 0.86 ? rgb('#7fae7c') : rgb('#7f8aa6')
        else if (v === 0 || u === 0) c = rgb('#eef2f7')
        else if (v === 10 || u === 20) c = cor.pedra[0]
        else if (n > 0.9 && Math.abs(u - 9 - Math.round(suave(v / 2, n * 90) * 4)) < 1) c = rgb('#8b96b0')
        if (m(x, y + 3) === G || m(x + 3, y) === G || m(x - 3, y) === G || m(x, y - 3) === G) c = (x + y) % 24 < 2 ? rgb('#7f8aa6') : rgb('#99a5bf')
        poe(o, c)
      }
    } else if (k === W) {
      let q = 0
      for (; q < 24; q += 2) if (m(x, y - q) !== W || m(x - q, y) !== W || m(x + q, y) !== W || m(x, y + q) !== W) break
      let c = degrau(cor.agua, 0.95 - q / 28 + suave(x / 12, y / 8) * 0.15, x, y)
      if (m(x, y - 7) !== W) c = rgb(m(x, y - 5) !== W ? '#6b5a48' : '#4a4a5c')
      if (m(x, y - 1) !== W) c = rgb('#3b4a44')
      poe(o, c)
    } else {
      const u = x % T, v = y % T
      poe(o, rgb(u < 1 || v < 1 ? '#0f1430' : u < 3 || v < 3 ? '#4a55a0' : u > 29 || v > 29 ? '#1a2148' : '#2a3466'))
    }
  }
  p.x.putImageData(im, 0, 0)
  // tufos, trevos e pedrinhas na grama
  for (let i = 0; i < 5200; i++) {
    const x = Math.floor(acaso(i, 1) * w), y = Math.floor(acaso(i, 2) * h), n = acaso(i, 3)
    if (m(x, y) !== G || m(x + 5, y + 2) !== G || m(x - 2, y - 5) !== G) continue
    if (n < 0.7) p.f(x, y - 3, 1, 4, '#3f8b5a').f(x + 2, y - 4, 1, 5, '#a6dc86').f(x + 4, y - 2, 1, 3, '#4f9d63').f(x + 1, y, 3, 1, '#3f8b5a')
    else if (n < 0.9) p.f(x, y, 2, 1, '#a6dc86').f(x + 3, y + 1, 1, 1, '#3f8b5a')
    else if (n < 0.94) p.f(x, y, 4, 3, '#98a3a8').f(x, y, 3, 1, '#dfe6e4').f(x, y + 3, 4, 1, '#3b7f57')
    else p.f(x, y, 2, 2, ['#ffffff', '#ffe98a', '#ffc3d6'][i % 3]).f(x, y + 2, 1, 2, '#3f8b5a')
  }
  // capim caindo sobre a beira dos caminhos
  for (let y = 2; y < h - 3; y++) for (let x = 2; x < w - 3; x++) if (m(x, y) === G && m(x, y + 1) !== G && [P, S, W].includes(m(x, y + 1)) && acaso(x, y) > 0.55) p.f(x, y, 1, 2 + Math.floor(acaso(y, x) * 4), acaso(x, 5) > 0.5 ? '#5fb06a' : '#3b7f57')
  for (let x = 10; x < w; x += 48) p.f(x, 27 * T - 2, 24, 3, '#f2c84b').f(x, 27 * T - 2, 24, 1, '#ffe28a').f(x + 5 + (x % 9), 27 * T - 1, 3, 1, '#8a7c50')
  for (const [x, y] of [[23.4, 14], [26, 40], [4, 30]].map(([a, b]) => [a * T, 26 * T + b])) p.f(x, y, 14, 1, '#363c50').f(x + 5, y + 1, 9, 1, '#363c50').f(x + 12, y + 2, 8, 1, '#363c50')
  // palha no terreiro
  for (let i = 0; i < 70; i++) { const x = 33 * T + acaso(i, 7) * 4 * T, y = 18 * T + acaso(i, 8) * 3 * T; if (m(x | 0, y | 0) === S) p.f(x | 0, y | 0, 5, 1, i % 2 ? '#f6df9c' : '#a67c42') }
  // o disco Lado A no piso da praça
  const cx = 20 * T, cy = 14.5 * T, x0 = p.x.getImageData(cx - 90, cy - 90, 180, 180), v = x0.data
  for (let j = -90; j < 90; j++) for (let i = -90; i < 90; i++) {
    const r = Math.hypot(i + 0.5, j + 0.5), g = Math.atan2(j, i), o = ((j + 90) * 180 + i + 90) * 4
    let c = null
    if (r < 84 && r > 74) { const s = Math.floor(((g + 3.1416) / 6.2832) * 40); c = rgb(((g + 3.1416) / 6.2832) * 40 % 1 < 0.08 || r > 83 || r < 75 ? '#6f7a98' : s % 2 ? '#dfe5ee' : '#a9b4ca') }
    else if (r <= 74) {
      const brilho = Math.max(0, 1 - Math.abs(Math.abs(g + 0.85) < 1.6 ? g + 0.85 : Math.abs(g - 2.29)) / 0.42) * 0.95 + trama(i & 3, j & 3) * 0.25 - 0.1
      c = rgb(['#0f1526', '#161e33', '#1e2842', '#2c3a5c', '#4a5f8c', '#7d95c4'][Math.max(0, Math.min(5, Math.floor((r | 0) % 3 ? 1.2 + brilho * 3 : brilho * 3)))])
      if ([64, 52, 41].some((q) => Math.abs(r - q) < 1.2)) c = rgb('#0b1020')
      if (r > 72.5) c = rgb('#3a4870')
      if (r < 29) c = rgb(r > 27.6 ? '#7a2c10' : r > 26 ? '#ffb27a' : r < 3.4 ? '#c6cfde' : r < 4.6 ? '#7a2c10' : -i - j > 12 && trama(i & 3, j & 3) < 0.6 ? '#ff8748' : i + j > 18 && trama(i & 3, j & 3) < 0.6 ? '#e2551c' : '#ff6b2c')
      else if (r < 31) c = rgb('#0b1020')
    }
    if (c) v[o] = c[0], (v[o + 1] = c[1]), (v[o + 2] = c[2])
  }
  p.x.putImageData(x0, cx - 90, cy - 90)
  escreve(p, 'LADO', '#fff6ea', cx - 15, cy - 19, 2)
  escreve(p, 'A', '#fff6ea', cx - 3, cy + 9, 2)
  return p.c
}
// água do lago em 8 quadros, só onde há água: devolve as linhas de luz que andam na superfície
export const agua = () => {
  const x0 = 33 * T, y0 = 9 * T, w = 5 * T, h = 6 * T
  return { x: x0, y: y0, quadros: Array.from({ length: 8 }, (_, f) => {
    const p = caneta(w / 2, h / 2), a = (f / 8) * 6.2832
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (tipoEm(x0 + x, y0 + y) !== W || tipoEm(x0 + x, y0 + y - 8) !== W) continue
      const n = Math.sin(x * 0.17 + Math.sin(y * 0.21 + a) * 1.7) + Math.sin(y * 0.36 - x * 0.06 + Math.sin(x * 0.11 - a) * 1.5)
      if (Math.abs(n) < 0.09) p.f(x, y, 1, 1, '#a8e0ff')
      else if (n > 1.72) p.f(x, y, 1, 1, '#ffffff')
      else if (tipoEm(x0 + x, y0 + y - 10 - Math.round(Math.sin(a + x * 0.1))) !== W && (x + f) % 9 < 6) p.f(x, y, 1, 1, '#dff5ff')
    }
    return p.c
  }) }
}
export const nenufares = [[34.6, 11.2, 0], [36.3, 13, 1], [35.2, 13.4, 0], [36.9, 10.6, 1]]
