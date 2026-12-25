// Esqueleto: dobra um recorte ao longo de uma coluna e devolve onde cada junta foi parar.
const { sin, cos, min, max, exp, abs } = Math

// b: caixa da peça · (ax,ay): quadril em repouso · a0: giro do quadril · a1: giro do topo · low: atraso da barra, abaixo do quadril
export const spine = (b, { ax, ay, at = [ax, ay], a0 = 0, a1 = 0, low = 0, n = 30 }) => {
  const up = ay - b[1],
    dn = b[3] - ay,
    ang = (v) => {
      if (v <= ay) {
        const h = min(1, (ay - v) / up)
        return a0 + (a1 - a0) * h * h * (3 - 2 * h)
      }
      const h = min(1, (v - ay) / max(1, dn))
      return a0 + low * h * h
    }
  const N = max(8, n),
    st = (b[3] - b[1]) / N,
    ys = [],
    P = []
  for (let i = 0; i <= N; i++) ys.push(b[1] + i * st)
  let k = ys.findIndex((y) => y >= ay)
  if (k < 0) k = N
  const walk = (v0, v1, p) => {
    const a = ang((v0 + v1) / 2),
      d = v1 - v0
    return [p[0] - sin(a) * d, p[1] + cos(a) * d]
  }
  P[k] = walk(ay, ys[k], at)
  for (let i = k - 1; i >= 0; i--) P[i] = i === k - 1 ? walk(ay, ys[i], at) : walk(ys[i + 1], ys[i], P[i + 1])
  for (let i = k + 1; i <= N; i++) P[i] = walk(ys[i - 1], ys[i], P[i - 1])
  const mid = (v) => {
    const f = (v - b[1]) / st,
      i = max(0, min(N - 1, Math.floor(f)))
    return walk(ys[i], v, P[i])
  }
  const r = {
    at: (u, v) => {
      const a = ang(v),
        p = mid(v)
      return [p[0] + cos(a) * (u - ax), p[1] + sin(a) * (u - ax), a]
    },
    on: (x, u, v, fn) => {
      const q = r.at(u, v)
      x.save()
      x.translate(q[0], q[1])
      x.rotate(q[2])
      x.translate(-u, -v)
      fn(q)
      x.restore()
    },
    draw: (x, i) => {
      if (!i) return
      const iw = i.naturalWidth || i.width,
        ih = i.naturalHeight || i.height,
        sh = ih / N,
        o = 1.3
      if (abs(a1 - a0) < 0.0015 && abs(low) < 0.0015) {
        x.save()
        x.translate(at[0], at[1])
        x.rotate(a0)
        x.drawImage(i, b[0] - ax, b[1] - ay, b[2] - b[0], b[3] - b[1])
        x.restore()
        return
      }
      for (let j = 0; j < N; j++) {
        const m = (ys[j] + ys[j + 1]) / 2,
          p = mid(m),
          sy = j * sh,
          e = min(sh + (o * ih) / (b[3] - b[1]), ih - sy)
        x.save()
        x.translate(p[0], p[1])
        x.rotate(ang(m))
        x.drawImage(i, 0, sy, iw, e, b[0] - ax, -st / 2, b[2] - b[0], (e * (b[3] - b[1])) / ih)
        x.restore()
      }
    },
  }
  return r
}
// curva contínua por vários pontos, sem parar em cada um (Hermite monótona)
export const curve = (pts) => {
  const n = pts.length,
    h = [],
    d = [],
    m = []
  for (let i = 0; i < n - 1; i++) {
    h[i] = pts[i + 1][0] - pts[i][0]
    d[i] = (pts[i + 1][1] - pts[i][1]) / h[i]
  }
  m[0] = 0
  m[n - 1] = 0
  for (let i = 1; i < n - 1; i++)
    m[i] =
      d[i - 1] * d[i] <= 0
        ? 0
        : ((h[i - 1] + h[i]) * 3) / ((2 * h[i] + h[i - 1]) / d[i - 1] + (h[i] + 2 * h[i - 1]) / d[i])
  return (t) => {
    if (t <= pts[0][0]) return pts[0][1]
    if (t >= pts[n - 1][0]) return pts[n - 1][1]
    let i = 0
    while (t > pts[i + 1][0]) i++
    const u = (t - pts[i][0]) / h[i],
      a = u * u,
      c = a * u
    return (
      (2 * c - 3 * a + 1) * pts[i][1] +
      (c - 2 * a + u) * h[i] * m[i] +
      (3 * a - 2 * c) * pts[i + 1][1] +
      (c - a) * h[i] * m[i + 1]
    )
  }
}
// vapor: nuvens macias em vez de traços
export const puff = document.createElement('canvas')
puff.width = puff.height = 64
{
  const p = puff.getContext('2d'),
    g = p.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, 'rgba(255,251,243,.85)')
  g.addColorStop(0.5, 'rgba(255,251,243,.32)')
  g.addColorStop(1, 'rgba(255,251,243,0)')
  p.fillStyle = g
  p.fillRect(0, 0, 64, 64)
}
export const steam = (x, u, v, h, a, t) => {
  if (a <= 0.01) return
  const z = h / 70
  x.save()
  for (let i = 0; i < 14; i++) {
    const q = (t * 0.3 + i / 14) % 1,
      s = (7 + q * 19) * z,
      w = (sin(q * 5 + t * 1.1 + i * 0.4) * (3 + q * 13) + sin(i * 7.3) * 7 * (1 - q)) * z
    x.globalAlpha = a * min(1, q * 6) * (1 - q) * (1 - q) * 0.8
    x.drawImage(puff, u + w - s, v - q * h * 1.35 - s, s * 2, s * 2)
  }
  x.restore()
}
// balanço que se acalma: 0 antes, oscila e some depois
export const settle = (v, f, k) => (v <= 0 ? 0 : sin(v * f) * exp(-v * k))
