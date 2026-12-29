// Horas do dia e pontos de luz. Tudo é multiplicado sobre a cena já desenhada.
import { rgb, trama } from './arte.js'
export const HORAS = ['Pôr do sol', 'Noite', 'Dia']
// amb: cor geral · curta/longa: força das sombras · acesa: lâmpadas e janelas · ouro: sol baixo · brisa: vaga-lumes
export const CLIMA = [
  { amb: [255, 214, 184], curta: 0, longa: 0.46, acesa: 0.42, ouro: 1, lua: 0, dia: 0 },
  { amb: [74, 90, 168], curta: 0.24, longa: 0, acesa: 1, ouro: 0, lua: 1, dia: 0 },
  { amb: [255, 252, 244], curta: 0.34, longa: 0, acesa: 0, ouro: 0, lua: 0, dia: 1 },
]
export const entre = (a, b, k) => {
  const m = (x, y) => x + (y - x) * k, o = {}
  for (const i in a) o[i] = Array.isArray(a[i]) ? a[i].map((v, j) => m(v, b[i][j])) : m(a[i], b[i])
  return o
}
const prontas = new Map()
// clarão redondo em degraus com trama, para a luz também parecer pixel
export const clarao = (raio, cor) => {
  const k = raio + cor
  if (prontas.has(k)) return prontas.get(k)
  const c = Object.assign(document.createElement('canvas'), { width: raio * 2, height: raio * 2 }), x = c.getContext('2d'), im = x.createImageData(raio * 2, raio * 2), q = rgb(cor)
  for (let j = 0, o = 0; j < raio * 2; j++) for (let i = 0; i < raio * 2; i++, o += 4) {
    const r = Math.hypot(i + 0.5 - raio, j + 0.5 - raio) / raio
    if (r >= 1) continue
    const v = Math.floor((1 - r) ** 1.6 * 9 + trama(i >> 1, j >> 1)) / 9
    im.data[o] = q[0]; im.data[o + 1] = q[1]; im.data[o + 2] = q[2]; im.data[o + 3] = Math.min(255, v * 255)
  }
  x.putImageData(im, 0, 0)
  prontas.set(k, c)
  return c
}
