// Faixas bônus: as quatro ilustrações em camadas, animadas quadro a quadro. Um toque dispara uma graça em cada uma.
import { BONUS as META } from './recortes.js'
import { settle, spine } from './rig.js'
import { janela as span, limita as clamp, menosMovimento as calm, suave as soft, teste } from './util.js'

const { PI, sin, cos, abs, min, max, exp } = Math
// peça com coluna: dobra do quadril para cima em vez de girar inteira
const bend = (x, c, n, ax, ay, a0, a1, low = 0) => {
  const R = spine(c.m[n], { ax, ay, a0, a1, low, n: 26 })
  R.draw(x, c.img[n])
  return R
}
// peça recortada: gira em torno de (px,py) e desloca (dx,dy), em pixels da ilustração
const piece = (x, c, n, px = 0, py = 0, a = 0, dx = 0, dy = 0) => {
  const b = c.m[n],
    i = c.img[n]
  if (!i) return
  x.save()
  x.translate(px + dx, py + dy)
  x.rotate(a)
  x.drawImage(i, b[0] - px, b[1] - py, b[2] - b[0], b[3] - b[1])
  x.restore()
}
const glow = (x, cx, cy, r, col, a) => {
  const g = x.createRadialGradient(cx, cy, 0, cx, cy, r)
  g.addColorStop(0, col)
  g.addColorStop(1, 'rgba(0,0,0,0)')
  x.save()
  x.globalCompositeOperation = 'screen'
  x.globalAlpha = a
  x.fillStyle = g
  x.fillRect(cx - r, cy - r, r * 2, r * 2)
  x.restore()
}
const egg = (x, cx, cy, a) => {
  x.save()
  x.translate(cx, cy)
  x.rotate(a)
  x.beginPath()
  x.moveTo(0, -27)
  x.bezierCurveTo(13, -27, 21, -6, 21, 5)
  x.bezierCurveTo(21, 18, 11, 25, 0, 25)
  x.bezierCurveTo(-11, 25, -21, 18, -21, 5)
  x.bezierCurveTo(-21, -6, -13, -27, 0, -27)
  const g = x.createLinearGradient(-12, -20, 14, 22)
  g.addColorStop(0, '#f0b88c')
  g.addColorStop(1, '#cf8656')
  x.fillStyle = g
  x.fill()
  x.lineWidth = 3
  x.strokeStyle = '#2a1a10'
  x.stroke()
  x.fillStyle = 'rgba(255,240,222,.55)'
  x.beginPath()
  x.ellipse(-6, -11, 4, 7, 0.5, 0, 7)
  x.fill()
  x.restore()
}
const heart = (x, u, v, s, a) => {
  if (a <= 0) return
  x.save()
  x.globalAlpha = min(1, a)
  x.translate(u, v)
  x.scale(s, s)
  x.beginPath()
  x.moveTo(0, 10)
  x.bezierCurveTo(-26, -8, -14, -28, 0, -14)
  x.bezierCurveTo(14, -28, 26, -8, 0, 10)
  x.fillStyle = '#F2594B'
  x.fill()
  x.lineWidth = 3
  x.strokeStyle = '#2a1a10'
  x.stroke()
  x.restore()
}
// trecho suave entre a e b, que sobe e depois desce em c e d
const chick = (x, cx, cy, blink) => {
  x.save()
  x.translate(cx, cy)
  x.scale(1.5, 1.5)
  x.lineWidth = 3
  x.strokeStyle = '#2a1a10'
  x.fillStyle = '#FFD45C'
  x.beginPath()
  x.arc(0, 0, 20, 0, 7)
  x.fill()
  x.stroke()
  x.fillStyle = '#F2C9A5'
  x.beginPath()
  x.moveTo(-17, -10)
  x.quadraticCurveTo(0, -42, 17, -10)
  x.lineTo(10, -16)
  x.lineTo(4, -8)
  x.lineTo(-3, -16)
  x.lineTo(-9, -8)
  x.closePath()
  x.fill()
  x.stroke()
  x.fillStyle = '#2a1a10'
  for (const s of [-7, 7]) {
    x.beginPath()
    x.ellipse(s, 0, 2.6, blink ? 0.6 : 3.2, 0, 0, 7)
    x.fill()
  }
  x.fillStyle = '#F28A2E'
  x.beginPath()
  x.moveTo(-5, 6)
  x.lineTo(5, 6)
  x.lineTo(0, 13)
  x.closePath()
  x.fill()
  x.lineWidth = 2
  x.stroke()
  x.restore()
}

const SCENES = {
  // Baterista: braços batem no tempo, pratos vibram, plateia pula e os canhões de luz varrem o palco
  bateria(x, c, t, e, par) {
    const solo = e < 3.2,
      b = t * (solo ? 3.6 : 1.8),
      hit = (p) => {
        const f = (((b + p) % 1) + 1) % 1
        return f < 0.35 ? soft(f, 0, 0.35) : 1 - soft(f, 0.35, 1)
      },
      r = hit(0),
      l = hit(0.5),
      ring = (q) => exp(-q * 3.2) * sin(q * 24)
    x.drawImage(c.img.bg, 0, 0)
    for (let i = 0; i < 34; i++) {
      const u = 150 + i * 26,
        j = abs(sin(b * PI + i * 1.7)) * 7 * (solo ? 1.6 : 1)
      x.drawImage(c.img.bg, u, 248, 27, 150, u + par[0] * 3, 248 - j, 27, 150 + j)
    }
    // o kit fica na frente da plateia que pula
    x.save()
    x.beginPath()
    x.moveTo(430, 398)
    x.lineTo(440, 300)
    x.lineTo(700, 300)
    x.lineTo(700, 398)
    x.clip()
    x.drawImage(c.img.bg, 0, 0)
    x.restore()
    const L = [
      [167, 58, '#ffc766', 0.5],
      [232, 47, '#4fd6e8', 0.2],
      [307, 34, '#ffc766', 0.1],
      [899, 22, '#e86be0', 0],
      [969, 36, '#4fd6e8', -0.2],
      [1033, 51, '#e86be0', -0.5],
    ]
    L.forEach(([u, v, k, a], i) => {
      const g = a + sin(t * (solo ? 3 : 1.1) + i * 1.3) * 0.35
      x.save()
      x.globalCompositeOperation = 'screen'
      x.globalAlpha = 0.2 + 0.16 * (solo ? r : 0.5 + 0.5 * sin(t * 2 + i))
      x.translate(u, v)
      x.rotate(-g)
      const q = x.createLinearGradient(0, 0, 0, 430)
      q.addColorStop(0, k)
      q.addColorStop(1, 'rgba(0,0,0,0)')
      x.fillStyle = q
      x.beginPath()
      x.moveTo(-8, 0)
      x.lineTo(8, 0)
      x.lineTo(74, 430)
      x.lineTo(-74, 430)
      x.fill()
      x.restore()
      glow(x, u, v, 34, k, 0.8)
    })
    for (let i = 0; i < 26; i++) {
      const u = ((i * 173.3) % 900) + 150,
        v = 170 + ((i * 61.7) % 150)
      glow(x, u, v, 13, '#fff3cf', 0.9 * max(0, sin(t * 2.6 + i * 2.4)) ** 6)
    }
    const px = par[0] * 5,
      q1 = ((b / 2) % 1) * 1.1,
      nod = sin(b * 2 * PI) * 0.045 + 0.02,
      dy = abs(sin(b * PI)) * 4
    x.save()
    x.translate(px * 0.6, 0)
    piece(x, c, 'cr', 746, 310, ring(q1) * 0.13)
    piece(x, c, 'cl', 498, 306, ring((q1 + 0.55) % 1.1) * 0.12)
    x.restore()
    x.save()
    x.translate(px, 0)
    const tw = (r - l) * 0.022,
      R = spine(c.m.body, { ax: 390, ay: 520, at: [390, 520 + dy * 0.4], a0: 0, a1: tw + nod * 0.5, n: 26 })
    R.on(x, 318, 396, () => piece(x, c, 'larm', 318, 396, l * 0.34 - 0.08 - tw))
    R.draw(x, c.img.body)
    R.on(x, 398, 288, () =>
      piece(x, c, 'head', 398, 288, sin(b * 2 * PI - 0.9) * 0.05 + 0.02 - tw * 0.5, 0, abs(sin(b * PI - 0.4)) * 3)
    )
    R.on(x, 482, 384, () => piece(x, c, 'arm', 482, 384, r * 0.72 - tw))
    x.restore()
    if (r > 0.86) {
      x.save()
      x.translate(588 + px, 366)
      x.strokeStyle = '#ffe9a8'
      x.lineWidth = 5
      x.lineCap = 'round'
      for (let i = -2; i < 3; i++) {
        x.rotate(i === -2 ? -1 : 0.5)
        x.beginPath()
        x.moveTo(0, -26)
        x.lineTo(0, -46)
        x.stroke()
      }
      x.restore()
    }
  },
  // Garçom: abaixa a bandeja, o convidado pega a taça, brinda e depois devolve
  garcom(x, c, t, e, par) {
    const k = t % 8.4,
      oops = e > 0 && e < 2.4 ? sin(e * PI * 2.1) * exp(-e * 1.1) : 0,
      s = sin(t * 1.7),
      px = par[0] * 10
    const low = max(span(k, 0.7, 1.5, 2.5, 3.2), span(k, 6, 6.7, 7.4, 8.1)),
      go = k < 4 ? soft(k, 1.6, 2.3) : 1 - soft(k, 6.7, 7.35),
      toast = span(k, 2.9, 3.4, 5.3, 5.9),
      joy = toast * abs(sin(t * 6))
    x.drawImage(c.img.bg, -par[0] * 6 - 10, -6, 884, 1179)
    for (const [i, [u, v]] of (c.m.lights || []).entries())
      glow(x, u * 1.023 - par[0] * 6 - 10, v * 1.023 - 6, 26, '#ffd98a', [0.5 + 0.28 * sin(t * 1.6 + i * 2.1)][0])
    const sh = (u, v, w) => {
      x.fillStyle = 'rgba(70,32,14,.34)'
      x.beginPath()
      x.ellipse(u, v, w, 17, 0, 0, 7)
      x.fill()
    }
    sh(132 + px * 1.2, 1078, 100)
    sh(575 + px, 1092, 150)
    // Luis, um pouco menor e à direita para abrir espaço ao convidado
    const Z = 0.8,
      X = 572 + px + s * 3 - low * 26 + oops * 8,
      Y = 1086
    x.save()
    x.translate(X, Y)
    x.rotate(s * 0.008 - low * 0.045 + oops * 0.03)
    x.scale(Z, Z * (1 + sin(t * 2.6) * 0.0025))
    x.translate(-470, -1076)
    const R = spine(c.m.body, {
      ax: 470,
      ay: 760,
      a0: s * 0.006,
      a1: -low * 0.075 + s * 0.016 + oops * 0.05,
      low: -s * 0.012 + low * 0.02,
      n: 30,
    })
    R.draw(x, c.img.body)
    R.on(x, 458, 300, () => piece(x, c, 'head', 458, 300, -sin(t * 1.7 - 0.5) * 0.026 - low * 0.05 - oops * 0.1))
    const a = -s * 0.03 - low * 0.34 + oops * 0.13,
      ex = 305,
      ey = 488,
      rx = ex + (232 - ex) * cos(a) - (324 - ey) * sin(a) - 232,
      ry = ey + (232 - ex) * sin(a) + (324 - ey) * cos(a) - 324,
      lean = R.at(ex, ey)[2],
      ta = s * 0.02 + low * 0.03 - oops * 0.3 - lean,
      sl = clamp(-oops * 26, -26, 22)
    let M
    R.on(x, ex, ey, () => {
      piece(x, c, 'arm', ex, ey, a)
      piece(x, c, 'tray', 232, 318, ta, rx, ry)
      piece(x, c, 'drinks', 232, 312, ta * 1.25 - oops * 0.12, rx + sl, ry + ta * sl - abs(oops) * 9)
      if (go <= 0) piece(x, c, 'martini', 232, 312, ta * 1.25 - oops * 0.12, rx + sl, ry + ta * sl - abs(oops) * 9)
      M = x.getTransform()
    })
    x.restore()
    // convidado
    const G = 1.86,
      gx = 134 + px * 1.3,
      gy = 1096 - joy * 12,
      ar = -toast * 0.5 - (go > 0 && go < 1 ? 0.3 * sin(go * PI) : 0)
    const q = x.getTransform().inverse().multiply(M),
      tp = { x: q.a * (166 + rx) + q.c * (262 + ry) + q.e, y: q.b * (166 + rx) + q.d * (262 + ry) + q.f }
    x.save()
    x.translate(gx, gy)
    x.rotate(sin(t * 2.1) * 0.012 + joy * 0.015)
    x.scale(G, G * (1 + sin(t * 2.3 + 1) * 0.003))
    x.translate(-680, -836)
    const G2 = bend(
      x,
      c,
      'man',
      680,
      720,
      sin(t * 2.1) * 0.006,
      sin(t * 2.1 - 0.5) * 0.018 - toast * 0.05 - (go > 0 && go < 1 ? 0.06 * sin(go * PI) : 0)
    )
    let N
    const hx = 692 - 648,
      hy = 566 - 580,
      wx = 648 + hx * cos(ar) - hy * sin(ar),
      wy = 580 + hx * sin(ar) + hy * cos(ar)
    G2.on(x, 648, 580, () => {
      N = x.getTransform()
    })
    x.restore()
    const n = x.getTransform().inverse().multiply(N),
      hp = { x: n.a * wx + n.c * wy + n.e, y: n.b * wx + n.d * wy + n.f }
    if (go > 0) {
      const gz = 0.86,
        b = c.m.martini,
        u = tp.x + (hp.x - tp.x) * go,
        v = tp.y + (hp.y - tp.y) * go - sin(go * PI) * 46,
        i = c.img.martini
      if (i) {
        x.save()
        x.translate(u, v)
        x.rotate(go < 1 ? -sin(go * PI) * 0.2 : ar * 0.35)
        x.drawImage(i, (b[0] - 166) * gz, (b[1] - 262) * gz - go * 12, (b[2] - b[0]) * gz, (b[3] - b[1]) * gz)
        x.restore()
      }
    }
    x.save()
    x.setTransform(N)
    piece(x, c, 'manarm', 648, 580, ar)
    x.restore()
    for (let i = 0; i < 3; i++) {
      const f = clamp((k - 3.3 - i * 0.45) / 1.7)
      if (f > 0 && f < 1)
        heart(x, 176 + px + i * 34 + sin(f * 7 + i) * 10, 330 - f * 150 - i * 14, 1.15 + 0.2 * i, sin(f * PI) * 1.4)
    }
    if (abs(oops) > 0.28) {
      x.save()
      x.strokeStyle = '#fff6df'
      x.lineWidth = 6
      x.lineCap = 'round'
      for (const [u, v, g] of [
        [650, 300, 0.9],
        [672, 335, 1.3],
        [636, 270, 0.5],
      ]) {
        x.beginPath()
        x.moveTo(u + px, v)
        x.lineTo(u + px + sin(g) * 30, v - cos(g) * 30)
        x.stroke()
      }
      x.restore()
    }
  },
  // Entregas: cidade e estrada passam em velocidades diferentes; o toque faz empinar
  moto(x, c, t, e, par) {
    const im = c.img.bg,
      W = im ? im.width : 1,
      run = c.dist || 0,
      tile = (sy, sh, v, off) => {
        let o = -(((run * v + off) % W) + W) % W
        for (; o < 1152; o += W - 1) x.drawImage(im, 0, sy, W, sh, o, sy, W, sh)
      }
    if (im) {
      tile(0, 463, 0.16, par[0] * 14 + 300)
      tile(462, 402, 1, par[0] * 20 + 300)
    }
    const wh = e < 2.4 ? soft(e, 0, 0.5) * (1 - soft(e, 1.5, 2.2)) : 0,
      k = t % 3.4,
      jump = k < 0.5 ? sin((k / 0.5) * PI) : 0,
      jit = sin(t * 38) * 0.7 + sin(t * 23 + 1) * 0.6,
      y = -jump * 13 - jit
    x.fillStyle = 'rgba(60,34,18,.32)'
    x.beginPath()
    x.ellipse(590, 826, 470 - jump * 30, 17, 0, 0, 7)
    x.fill()
    for (let i = 0; i < 5; i++) {
      const u = (t * 1.5 + i / 5) % 1
      x.fillStyle = `rgba(255,240,214,${(1 - u) * 0.62})`
      x.beginPath()
      x.arc(190 - u * 230, 815 - u * 46 + sin(i * 4) * 12, 12 + u * 30, 0, 7)
      x.fill()
    }
    x.save()
    x.translate(284, 820)
    x.rotate(-wh * 0.2 + jump * sin(k * 14) * 0.008)
    x.translate(-284, -820 + y)
    for (const [u, v] of [
      [284, 703],
      [908, 697],
    ]) {
      x.save()
      x.translate(u, v)
      x.rotate(run / 112)
      x.strokeStyle = '#3a332c'
      x.lineWidth = 2.4
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * 2 * PI,
          b = a + (i % 2 ? 0.5 : -0.5)
        x.beginPath()
        x.moveTo(cos(b) * 20, sin(b) * 20)
        x.lineTo(cos(a) * 93, sin(a) * 93)
        x.stroke()
      }
      x.fillStyle = '#a8a196'
      x.strokeStyle = '#1d1814'
      x.lineWidth = 3
      x.beginPath()
      x.arc(0, 0, 45, 0, 7)
      x.fill()
      x.stroke()
      x.fillStyle = '#3d3730'
      for (let i = 0; i < 20; i++) {
        x.beginPath()
        x.arc(cos((i / 10) * PI) * (i % 2 ? 37 : 30), sin((i / 10) * PI) * (i % 2 ? 37 : 30), 2.4, 0, 7)
        x.fill()
      }
      x.beginPath()
      x.arc(0, 0, 20, 0, 7)
      x.fill()
      x.restore()
    }
    piece(x, c, 'body')
    piece(
      x,
      c,
      'pass',
      322,
      252,
      sin(t * 3) * 0.03 + wh * 0.12 + (k > 0.12 && k < 0.75 ? sin(((k - 0.12) / 0.63) * PI) * 0.03 : 0),
      0,
      -(k > 0.08 && k < 0.62 ? sin(((k - 0.08) / 0.54) * PI) : 0) * 11 - wh * 4
    )
    piece(
      x,
      c,
      'head',
      530,
      318,
      sin(t * 2.1) * 0.018 + wh * 0.1 - settle(k - 0.5, 15, 5) * 0.05,
      0,
      -(k > 0.05 && k < 0.58 ? sin(((k - 0.05) / 0.53) * PI) : 0) * 6
    )
    x.restore()
    x.strokeStyle = 'rgba(255,247,230,.75)'
    x.lineWidth = 5
    x.lineCap = 'round'
    for (let i = 0; i < 6; i++) {
      const u = 1 - ((t * (1.6 + wh) + i * 0.37) % 1)
      x.beginPath()
      x.moveTo(u * 1300 - 80, 150 + i * 98)
      x.lineTo(u * 1300 + 30 + wh * 80, 150 + i * 98)
      x.globalAlpha = (0.25 + wh * 0.6) * (i % 2 ? 0.8 : 1)
      x.stroke()
    }
    x.globalAlpha = 1
  },
  // Vendedor: pega uma caixa de ovos da banca e entrega à cliente; ao toque, nasce um pintinho
  vendedor(x, c, t, e, par) {
    const px = par[0] * 10,
      s = sin(t * 1.9),
      k = t % 8,
      peep = e > 0.7 && e < 3.7 ? soft(e, 0.7, 1) * (1 - soft(e, 3.3, 3.7)) : 0,
      fly = e > 0 && e < 0.8 ? e / 0.8 : 0
    const reach = span(k, 0.6, 1.2, 1.5, 2),
      give = span(k, 2, 2.7, 3.1, 3.8),
      up = soft(k, 1.15, 1.75),
      pass = soft(k, 2.6, 3.15),
      drop = soft(k, 5.5, 6),
      back = soft(k, 6.7, 7.2),
      glad = span(k, 3, 3.3, 5.2, 5.6),
      hop = glad * abs(sin(t * 5.5))
    x.drawImage(c.img.bg, -par[0] * 6 - 10, -6, 884, 1179)
    piece(x, c, 'sign', 612, 106, sin(t * 1.6) * 0.055, -par[0] * 4)
    // cliente atrás da banca
    const W = 2.05,
      wx = 738 + par[0] * 2,
      wy = 692
    x.save()
    x.translate(wx, wy + 22 - hop * 13)
    x.rotate(sin(t * 1.7) * 0.012 - give * 0.035 + hop * 0.012)
    x.scale(W, W * (1 + sin(t * 2.2) * 0.003))
    x.translate(-778, -662)
    bend(x, c, 'woman', 778, 662, 0, sin(t * 1.7 - 0.4) * 0.02 - give * 0.06 + hop * 0.03)
    x.restore()
    const hold = [706 + par[0] * 2, 508 - hop * 13],
      box = (u, v, a, z = 1) => {
        const b = c.m.box,
          i = c.img.box
        if (!i) return
        x.save()
        x.translate(u, v)
        x.rotate(a)
        x.scale(z, z)
        x.drawImage(i, b[0] - 591, b[1] - 585)
        x.restore()
      }
    if (drop > 0 && drop < 1) box(hold[0], hold[1] + drop * 150, 0, 1.12)
    piece(x, c, 'front')
    box(591, 636, 0)
    if (k < 1.15 || back >= 1) box(591, 585, 0)
    else if (back > 0) box(591, 585 - (1 - back) * 190, (1 - back) * 0.3, 0.6 + back * 0.4)
    // Luis
    const ar = reach * 0.34 - give * 0.13 - (1 - reach) * (1 - give) * (0.02 - sin(t * 3.2) * 0.05),
      LX = -58 + px + give * 20
    x.save()
    x.translate(355 + LX, 1085)
    x.scale(1, 1 + sin(t * 2.4) * 0.003)
    x.rotate(s * 0.006 + give * 0.028 + reach * 0.018)
    x.translate(-355, -1085)
    const R = spine(c.m.body, { ax: 355, ay: 800, a0: s * 0.004, a1: s * 0.012 + reach * 0.06 + give * 0.075, n: 30 })
    let M
    R.on(x, 474, 527, () => {
      piece(x, c, 'arm', 474, 527, ar)
      M = x.getTransform()
    })
    R.draw(x, c.img.body)
    R.on(x, 345, 350, () =>
      piece(x, c, 'head', 345, 350, sin(t * 1.9 - 0.6) * 0.024 - reach * 0.02 + give * 0.03 + peep * 0.05)
    )
    const E = R.at(367, 566)
    x.save()
    x.translate(E[0], E[1])
    x.rotate(E[2])
    x.translate(-367, -566)
    if (fly || peep) {
      x.beginPath()
      x.ellipse(367, 566, 21, 25, 0, 0, 7)
      x.fillStyle = '#5d4029'
      x.fill()
    }
    if (peep) {
      x.save()
      x.beginPath()
      x.rect(320, 440, 100, 143)
      x.clip()
      chick(x, 367, 604 - peep * 52, t % 1.9 < 0.14)
      x.restore()
    }
    if (fly) egg(x, 367 - sin(fly * PI) * 70, 565 - sin(fly * PI) * 190, -fly * 2 * PI)
    const hx = 640 - 474,
      hy = 428 - 527,
      ox = 474 + hx * cos(ar) - hy * sin(ar),
      oy = 527 + hx * sin(ar) + hy * cos(ar)
    x.restore()
    x.restore()
    const q = x.getTransform().inverse().multiply(M),
      hand = [q.a * ox + q.c * oy + q.e, q.b * ox + q.d * oy + q.f - 26]
    if (up > 0 && pass <= 0) {
      const u = 591 + (hand[0] - 591) * up,
        v = 585 + (hand[1] - 585) * up - sin(up * PI) * 70
      box(u, v, sin(up * PI) * -0.2 + ar * 0.3)
    }
    if (pass > 0 && drop <= 0)
      box(
        hand[0] + (hold[0] - hand[0]) * pass,
        hand[1] + (hold[1] - hand[1]) * pass - sin(pass * PI) * 34,
        0,
        1 + 0.12 * pass
      )
    for (let i = 0; i < 3; i++) {
      const f = clamp((k - 3.2 - i * 0.45) / 1.6)
      if (f > 0 && f < 1)
        heart(x, 700 + i * 40 + sin(f * 7 + i) * 9, 232 - f * 130 - i * 8, 1.1 + 0.2 * i, sin(f * PI) * 1.4)
    }
  },
}

const SIZE = { bateria: [1200, 675], garcom: [864, 1152], moto: [1152, 864], vendedor: [864, 1152] }

// botoes: elementos com data-cena e um canvas dentro
export function montaBonus(botoes) {
  const cards = [],
    fecha = new AbortController(),
    { signal } = fecha
  let fim = false
  for (const el of botoes) {
    const n = el.dataset.cena,
      cv = el.querySelector('canvas'),
      c = {
        n,
        el,
        cv,
        x: cv.getContext('2d'),
        m: META[n],
        img: {},
        on: false,
        fire: -99,
        frame: -1,
        mx: 0,
        my: 0,
        lx: 0,
        ly: 0,
        dist: 0,
      }
    cards.push(c)
    c.load = () => {
      c.load = null
      for (const k of ['bg', ...Object.keys(c.m).filter((k) => !['size', 'lights'].includes(k))]) {
        const i = new Image()
        i.onload = () => {
          c.img[k] = i
          c.frame = -1
          kick()
        }
        i.src = `/images/cenas/bonus/${n}-${k}.webp`
      }
    }
    el.addEventListener(
      'click',
      () => {
        c.fire = c.t || 0
        c.frame = -1
        kick()
      },
      { signal }
    )
    el.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType !== 'mouse') return
        const b = el.getBoundingClientRect()
        c.mx = ((e.clientX - b.left) / b.width) * 2 - 1
        c.my = ((e.clientY - b.top) / b.height) * 2 - 1
      },
      { signal }
    )
    el.addEventListener(
      'pointerleave',
      () => {
        c.mx = c.my = 0
      },
      { signal }
    )
  }
  const paint = (c, t) => {
    const [w, h] = SIZE[c.n],
      r = c.el.getBoundingClientRect(),
      q = min(1.25, (c.el.offsetWidth * min(devicePixelRatio, 2)) / w) || 1,
      W = Math.round(w * q),
      H = Math.round(h * q)
    if (c.cv.width !== W || c.cv.height !== H) {
      c.cv.width = W
      c.cv.height = H
    }
    if (!c.img.bg) return
    c.x.setTransform(q, 0, 0, q, 0, 0)
    const drift = clamp((r.top + r.height / 2 - innerHeight / 2) / innerHeight, -1, 1)
    SCENES[c.n](c.x, c, t, t - c.fire, [clamp(c.lx + drift * 0.5, -1, 1), c.ly])
  }
  let id = 0,
    prev = 0,
    volta = 0
  const loop = (ms) => {
    id = 0
    const dt = min(0.1, (ms - prev) / 1000)
    prev = ms
    let live = false,
      espera = false
    for (const c of cards) {
      if (!c.on) continue
      // ainda dentro do monitor: um quadro parado basta
      if (c.el.closest('[inert]')) {
        if (c.frame < 0 && c.img.bg) {
          c.frame = 1
          paint(c, c.t || 0)
        }
        espera = true
        continue
      }
      live = true
      c.t = (c.t || 0) + (calm.matches ? 0 : dt)
      if (!calm.matches) {
        c.lx += (c.mx - c.lx) * 0.12
        c.ly += (c.my - c.ly) * 0.12
        c.el.style.transform = `perspective(1100px) rotateX(${(-c.ly * 5).toFixed(2)}deg) rotateY(${(c.lx * 7).toFixed(2)}deg)`
      }
      c.spd = (c.spd || 430) + ((c.t - c.fire < 2.2 ? 760 : 430) - (c.spd || 430)) * min(1, dt * 3)
      if (!calm.matches) c.dist += c.spd * dt
      if (!calm.matches || c.frame < 0) {
        c.frame = 1
        paint(c, c.t)
      }
    }
    if (live && !calm.matches) kick()
    else if (espera) {
      clearTimeout(volta)
      volta = setTimeout(kick, 200)
    }
  }
  const kick = () => {
    if (!id && !fim && !document.hidden && !teste.manual) id = requestAnimationFrame(loop)
  }
  const near = new IntersectionObserver(
    (es) => {
      for (const e of es) {
        const c = cards.find((c) => c.el === e.target)
        if (e.isIntersecting && c.load) c.load()
        c.on = e.isIntersecting
        kick()
      }
    },
    { rootMargin: '200px' }
  )
  cards.forEach((c) => near.observe(c.el))
  document.addEventListener('visibilitychange', kick, { signal })
  calm.addEventListener('change', kick, { signal })
  teste.bonus = (t, e) => {
    for (const c of cards) {
      c.fire = t - e
      c.dist = t * 430
      paint(c, t)
    }
  }

  return {
    destroi() {
      fim = true
      cancelAnimationFrame(id)
      near.disconnect()
      fecha.abort()
    },
  }
}
