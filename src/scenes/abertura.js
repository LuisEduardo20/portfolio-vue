// Abertura do lado A: Luis chega de moto, desce, pega o disco (que é o sol) e leva até o toca-discos.
// Recortes de papel dentro da cena 3D, com um clipe de vídeo no trecho definido em src/content/clipes.js.
import * as T from 'three'
import { CLIPES } from '/src/content/clipes.js'
import { criaClipe } from './midia.js'
import { ABERTURA as PARTS } from './recortes.js'
import { curve, settle, spine } from './rig.js'
import { limita as clamp, menosMovimento as calm, mistura as mix, suave as ease, teste } from './util.js'

const { PI, min, max, sin, cos, acos, atan2, hypot, abs } = Math
const V = (x, y, z) => new T.Vector3(x, y, z)

// C: centro do prato, onde o disco pousa
export function criaAbertura({ scene, disc, cam, C, wake, frameEl }) {
  const qA = new T.Quaternion(),
    E = new T.Euler()
  // ---------- Cena de abertura: recortes de papel ----------
  // Coordenadas em pixels da ilustração original (chão em y=925); K converte para a cena
  const K = 0.0121,
    GY = -3.8,
    PX = 430,
    BX = -11.6,
    WALK = (BX + 3.75) / -K
  const show = new T.Group()
  scene.add(show)
  const pics = {},
    load = Object.keys(PARTS).map(
      (n) =>
        new Promise((ok) => {
          const i = new Image()
          i.onload = () => {
            pics[n] = i
            ok()
          }
          i.onerror = ok
          i.src = `/images/cenas/abertura/${n}.webp`
        })
    )
  const flat = (map, o = {}) => new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, ...o })
  const wx = (x) => (x - PX) * K,
    wy = (y) => (925 - y) * K
  // malha com ossos: cada vértice, em pixels da ilustração, é movido por f(x,y) -> [x,y]
  const skin = (m, f) => {
    const g = m.geometry.attributes.position,
      b = m.userData.b,
      cx = (b[0] + b[2]) / 2,
      cy = (b[1] + b[3]) / 2
    m.userData.o ??= g.array.slice()
    const o = m.userData.o
    for (let i = 0; i < g.count; i++) {
      const [u, v] = f(cx + o[i * 3] / K, cy - o[i * 3 + 1] / K)
      g.array[i * 3] = (u - cx) * K
      g.array[i * 3 + 1] = (cy - v) * K
    }
    g.needsUpdate = true
  }
  const turn = (u, v, px, py, a) => [
    px + (u - px) * cos(a) - (v - py) * sin(a),
    py + (u - px) * sin(a) + (v - py) * cos(a),
  ]
  const pic = (n, parent, z, ord, seg = 1) => {
    const b = PARTS[n],
      t = new T.Texture()
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 8
    const m = new T.Mesh(new T.PlaneGeometry((b[2] - b[0]) * K, (b[3] - b[1]) * K, seg, seg), flat(t))
    m.userData.b = b
    m.position.set(wx((b[0] + b[2]) / 2), wy((b[1] + b[3]) / 2), z)
    m.renderOrder = ord
    parent.add(m)
    Promise.all(load).then(() => {
      t.image = pics[n]
      t.needsUpdate = true
    })
    return m
  }
  const paperShape = (pts, color, z, ord) => {
    const m = new T.Mesh(
      new T.ShapeGeometry(new T.Shape(pts)),
      new T.MeshBasicMaterial({ color, depthWrite: false, transparent: true })
    )
    m.position.z = z
    m.renderOrder = ord
    show.add(m)
    return m
  }
  // sol, morros e estrada
  const sky = new T.Group()
  show.add(sky)
  const rays = []
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * 2 * PI,
      q = i % 2 ? 2.35 : 3.25 + (i % 4 ? 0.45 : 0)
    rays.push(new T.Vector2(cos(a) * q, sin(a) * q))
  }
  const burst = new T.Mesh(
    new T.ShapeGeometry(new T.Shape(rays)),
    new T.MeshBasicMaterial({ color: '#F5B65F', depthWrite: false, transparent: true })
  )
  burst.renderOrder = -8
  sky.add(burst)
  const core = new T.Mesh(
    new T.CircleGeometry(2.1, 48),
    new T.MeshBasicMaterial({ color: '#FBE3A6', depthWrite: false, transparent: true })
  )
  core.renderOrder = -7
  sky.add(core)
  const hill = (h, f, o) => {
    const p = [new T.Vector2(-70, -12)]
    for (let x = -70; x <= 50; x += 0.6)
      p.push(new T.Vector2(x, h + sin(x * f + o) * 1.05 + sin(x * f * 0.43 + o * 2) * 0.8))
    p.push(new T.Vector2(50, -12))
    return p
  }
  paperShape(hill(0.9, 0.33, 1), '#1B4A5E', -9, -6)
  paperShape(hill(-0.9, 0.42, 4), '#1F9E70', -6, -5)
  paperShape(hill(-2.5, 0.36, 2), '#2AC38B', -3.5, -4)
  const road = new T.Mesh(new T.PlaneGeometry(120, 30), new T.MeshBasicMaterial({ color: '#24364D' }))
  road.rotation.x = -PI / 2
  road.position.set(-10, GY - 0.02, 12)
  road.renderOrder = -3
  show.add(road)
  const dashes = new T.Group()
  for (let i = 0; i < 30; i++) {
    const d = new T.Mesh(new T.PlaneGeometry(1.5, 0.16), new T.MeshBasicMaterial({ color: '#E6EAED' }))
    d.rotation.x = -PI / 2
    d.position.set(-52 + i * 3, GY, 1.9)
    dashes.add(d)
  }
  show.add(dashes)
  const shade = (w, parent, z = 0) => {
    const m = new T.Mesh(
      new T.CircleGeometry(1, 40),
      new T.MeshBasicMaterial({ color: '#0B1523', transparent: true, opacity: 0.55, depthWrite: false })
    )
    m.rotation.x = -PI / 2
    m.scale.set(w, 0.38, 1)
    m.position.set(0, 0.02, z)
    m.renderOrder = -1
    parent.add(m)
    return m
  }
  // moto, com as rodas girando atrás do quadro
  const moto = new T.Group()
  moto.position.y = GY
  show.add(moto)
  const mBody = new T.Group()
  moto.add(mBody)
  shade(5.1, moto).position.x = wx(530)
  const wheelTex = (() => {
    const c = document.createElement('canvas')
    c.width = c.height = 384
    const x = c.getContext('2d')
    x.translate(192, 192)
    x.strokeStyle = '#2b2722'
    x.lineWidth = 4
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * 2 * PI,
        b = a + (i % 2 ? 0.5 : -0.5)
      x.beginPath()
      x.moveTo(cos(b) * 40, sin(b) * 40)
      x.lineTo(cos(a) * 188, sin(a) * 188)
      x.stroke()
    }
    x.fillStyle = '#b9b3a8'
    x.beginPath()
    x.arc(0, 0, 86, 0, 7)
    x.fill()
    x.lineWidth = 5
    x.stroke()
    x.fillStyle = '#4b4640'
    for (let i = 0; i < 22; i++) {
      const a = (i / 11) * PI,
        q = i % 2 ? 72 : 60
      x.beginPath()
      x.arc(cos(a) * q, sin(a) * q, 4, 0, 7)
      x.fill()
    }
    x.beginPath()
    x.arc(0, 0, 40, 0, 7)
    x.fill()
    x.stroke()
    x.fillStyle = '#cfc9be'
    x.beginPath()
    x.arc(0, 0, 13, 0, 7)
    x.fill()
    const t = new T.CanvasTexture(c)
    t.colorSpace = T.SRGBColorSpace
    return t
  })()
  const wheels = [
    [253, 812, 84],
    [806, 806, 86],
  ].map(([x, y, q]) => {
    const m = new T.Mesh(new T.PlaneGeometry(q * 2 * K, q * 2 * K), flat(wheelTex))
    m.position.set(wx(x), wy(y), -0.03)
    m.renderOrder = 1
    mBody.add(m)
    return m
  })
  const bike = pic('bike', mBody, 0, 2, 24)
  const rider = pic('rider', mBody, 0.02, 3, 22)
  let lunaM
  const luna = new T.Group()
  show.add(luna)
  {
    lunaM = pic('luna', luna, 0, 0, 20)
    lunaM.position.set(0, 0, 0)
  }

  const dust = []
  for (let i = 0; i < 12; i++) {
    const m = new T.Mesh(
      new T.CircleGeometry(1, 24),
      new T.MeshBasicMaterial({ color: '#C3CED9', transparent: true, opacity: 0, depthWrite: false })
    )
    m.renderOrder = 1
    show.add(m)
    dust.push(m)
  }
  // Boneco: duas folhas, uma atrás e outra na frente da moto
  const CW = 800,
    HH = 800,
    CX = 330,
    CY = 180,
    Q = 1.25,
    man = new T.Group()
  man.position.y = GY
  show.add(man)
  shade(1.25, man, 0.1)
  const sheet = (z, ord) => {
    const c = document.createElement('canvas')
    c.width = CW * Q
    c.height = HH * Q
    const t = new T.CanvasTexture(c)
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 8
    t.generateMipmaps = false
    t.minFilter = T.LinearFilter
    const m = new T.Mesh(new T.PlaneGeometry(CW * K, HH * K), flat(t))
    m.position.set((CW / 2 - CX) * K, (925 - CY - HH / 2) * K, z)
    m.renderOrder = ord
    man.add(m)
    return { c, x: c.getContext('2d'), t, m }
  }
  const behind = sheet(-0.06, 1),
    front = sheet(0.62, 12)
  const tmp = document.createElement('canvas')
  tmp.width = CW * Q
  tmp.height = HH * Q
  const tx2 = tmp.getContext('2d')
  const joint = (a, b, l1, l2, s) => {
    let dx = b[0] - a[0],
      dy = b[1] - a[1],
      d = hypot(dx, dy),
      m = l1 + l2 - 1
    if (d > m) {
      b = [a[0] + (dx / d) * m, a[1] + (dy / d) * m]
      dx = b[0] - a[0]
      dy = b[1] - a[1]
      d = m
    }
    d = max(d, 20)
    const u = acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)),
      g = atan2(dy, dx) + s * u
    return [[a[0] + cos(g) * l1, a[1] + sin(g) * l1], b]
  }
  const limb = (x, pts, rad, fill, lit, dark) => {
    const P = []
    for (let i = 0; i <= 30; i++) {
      const t = i / 30,
        j = t < 0.5 ? 0 : 1,
        u = t < 0.5 ? t * 2 : t * 2 - 1
      P.push([mix(pts[j][0], pts[j + 1][0], u), mix(pts[j][1], pts[j + 1][1], u), mix(rad[j], rad[j + 1], u)])
    }
    const blob = (o, dx, dy) => {
      x.beginPath()
      for (const [a, b, q] of P) {
        x.moveTo(a + dx + q + o, b + dy)
        x.arc(a + dx, b + dy, max(1, q + o), 0, 7)
      }
    }
    blob(3.4, 0, 0)
    x.fillStyle = '#14110f'
    x.fill()
    blob(0, 0, 0)
    x.fillStyle = dark
    x.fill()
    x.save()
    blob(0, 0, 0)
    x.clip('nonzero')
    blob(-2, 3.5, -3)
    x.fillStyle = fill
    x.fill()
    blob(-rad[0] * 0.55, rad[0] * 0.42, -rad[0] * 0.38)
    x.fillStyle = lit
    x.fill()
    x.restore()
  }
  const JEAN = ['#40617c', '#4a6f8c', '#2f4a61'],
    COAT = ['#37332f', '#413c37', '#262321'],
    DJ = ['#34506a', '#3a5873', '#263c50'],
    DC = ['#292623', '#2e2a27', '#1d1a18']
  const stamp = (x, n, px, py, a, at) => {
    const b = PARTS[n]
    x.save()
    x.translate(at[0], at[1])
    x.rotate(a)
    x.drawImage(pics[n], b[0] - px, b[1] - py)
    x.restore()
  }
  const leg = (x, hip, f, c, a) => {
    const [k, e] = joint(hip, f, 125, 124, -1)
    stamp(x, 'boot', 484, 774, a, e)
    limb(x, [hip, k, e], [29, 23, 20], ...c)
  }
  const armo = (x, sh, h, c) => {
    const [k, e] = joint(sh, h, 80, 80, 1),
      a = atan2(e[1] - k[1], e[0] - k[0])
    stamp(x, 'hand', 571, 526, a, e)
    limb(x, [sh, k, e], [24, 20, 18], ...c)
    x.save()
    x.translate(e[0], e[1])
    x.rotate(a)
    x.strokeStyle = '#14110f'
    x.lineWidth = 2.4
    x.beginPath()
    x.moveTo(-13, -18)
    x.lineTo(-13, 18)
    x.stroke()
    x.restore()
    return e
  }
  // cola a folha com a borda branca de adesivo
  const glue = (s, fn) => {
    tx2.setTransform(1, 0, 0, 1, 0, 0)
    tx2.clearRect(0, 0, tmp.width, tmp.height)
    tx2.setTransform(Q, 0, 0, Q, -CX * 0, -CY * Q)
    tx2.save()
    fn(tx2)
    tx2.restore()
    const x = s.x
    x.setTransform(1, 0, 0, 1, 0, 0)
    x.globalCompositeOperation = 'source-over'
    x.clearRect(0, 0, s.c.width, s.c.height)
    for (let i = 0; i < 12; i++) x.drawImage(tmp, cos((i / 6) * PI) * 6 * Q, sin((i / 6) * PI) * 6 * Q)
    x.globalCompositeOperation = 'source-in'
    x.fillStyle = '#E6EAED'
    x.fillRect(0, 0, s.c.width, s.c.height)
    x.globalCompositeOperation = 'source-over'
    x.drawImage(tmp, 0, 0)
    s.t.needsUpdate = true
  }
  // Poses-chave: [tempo, quadril x,y, inclinação, cabeça, pé perto x,y,giro, pé longe x,y,giro, mão perto x,y, mão longe x,y]
  const KEY = [
    [0.29, 420, 625, 0, 0, 487, 772, 0, 540, 760, 0, 572, 526, 560, 520],
    [0.325, 414, 612, -0.05, 0.04, 462, 868, 0, 550, 735, -0.1, 470, 610, 575, 515],
    [0.35, 408, 600, -0.16, 0.02, 440, 873, 0, 575, 660, -0.45, 372, 590, 590, 500],
    [0.375, 408, 600, -0.2, -0.03, 436, 873, 0, 592, 610, -0.55, 366, 580, 600, 480],
    [0.4, 412, 606, -0.1, -0.03, 430, 873, 0, 578, 730, -0.3, 380, 610, 590, 540],
    [0.43, 420, 622, 0.04, 0, 418, 873, 0, 520, 868, 0, 410, 650, 530, 610],
    [0.46, 424, 624, 0, 0, 404, 873, 0, 466, 873, 0, 432, 655, 520, 630],
    [0.49, 424, 622, -0.04, -0.08, 404, 873, 0, 466, 873, 0, 428, 652, 592, 440],
    [0.52, 424, 618, -0.08, -0.14, 404, 873, 0, 466, 873, 0, 420, 650, 600, 398],
    [0.56, 424, 618, -0.08, -0.12, 404, 873, 0, 466, 873, 0, 420, 650, 600, 398],
    [0.6, 424, 624, 0, 0, 404, 873, 0, 466, 873, 0, 432, 655, 612, 540],
    [0.72, 424, 624, 0, 0.02, 404, 873, 0, 466, 873, 0, 432, 655, 612, 530],
    [0.8, 424, 624, 0, 0.02, 404, 873, 0, 466, 873, 0, 432, 655, 618, 446],
    [0.84, 428, 625, 0.05, 0.05, 402, 873, 0, 472, 873, 0, 425, 652, 626, 440],
    [0.875, 434, 630, 0.13, 0.1, 398, 873, 0.1, 482, 873, 0, 415, 640, 640, 480],
    [0.9, 430, 627, 0.08, 0.08, 400, 873, 0, 474, 873, 0, 430, 640, 560, 600],
    [0.96, 424, 622, -0.04, -0.04, 404, 873, 0, 466, 873, 0, 452, 606, 520, 630],
    [1.01, 424, 622, -0.05, 0.05, 404, 873, 0, 466, 873, 0, 452, 606, 520, 630],
  ]
  // com o clipe, o boneco entra na pose do último quadro do vídeo: disco erguido ao lado e a mão de cá voltando para baixo
  const clip = criaClipe(CLIPES.moto),
    C0 = clip?.inicio ?? 0,
    C1 = clip?.fim ?? 0,
    emendaCurta = clip && C1 < 0.6
  if (emendaCurta)
    KEY.splice(
      9,
      2,
      [0.56, 424, 620, -0.06, -0.03, 392, 873, 0, 476, 873, 0, 395, 625, 608, 402],
      [0.585, 424, 620, -0.06, -0.03, 392, 873, 0, 476, 873, 0, 395, 630, 608, 404],
      [0.64, 424, 624, 0, 0, 404, 873, 0, 466, 873, 0, 430, 655, 612, 500]
    )
  const CH = KEY[0].map((_, j) => (j ? curve(KEY.map((k) => [k[0], k[j]])) : null))
  const keyAt = (s) => CH.map((f) => (f ? f(s) : s))
  const W0 = 0.6,
    W1 = 0.82,
    STEPS = 5,
    hand = { x: 0, y: 0 }
  let drawn = '',
    ready = false
  Promise.all(load).then(() => {
    ready = ['head', 'torso', 'hand', 'boot'].every((n) => pics[n])
    drawn = ''
    wake()
  })
  const glide = (w) => {
    w = clamp(w)
    const a = 0.16
    return w < a
      ? (w * w) / (2 * a * (1 - a))
      : w > 1 - a
        ? 1 - ((1 - w) * (1 - w)) / (2 * a * (1 - a))
        : (w - a / 2) / (1 - a)
  }
  let lagS = 0,
    lagL = 0
  function puppet(s, t, live) {
    const k = keyAt(s),
      kl = keyAt(lagS)
    let [, hx, hy, lean, nod, nx, ny, na, fx, fy, fa, ax, ay, bx, by] = k
    const w = glide((s - W0) / (W1 - W0)),
      idle = live ? 1 : 0,
      br = sin(t * 2.1) * idle
    let sw = 0
    if (w > 0 && w < 1) {
      const c = w * STEPS,
        g = min(1, min(w, 1 - w) * 7),
        st = (u) => {
          u = ((u % 1) + 1) % 1
          if (u < 0.5) {
            const v = u * 2
            return [mix(66, -66, v), 0, v < 0.18 ? -(0.18 - v) * 1.5 : v > 0.72 ? (v - 0.72) * 1.5 : 0]
          }
          const v = (u - 0.5) * 2,
            e = v * v * (3 - 2 * v)
          return [mix(-66, 66, e), -sin(v * PI) * 46, mix(0.55, -0.28, e)]
        },
        A = st(c),
        B = st(c + 0.5)
      nx = mix(nx, 430 + A[0], g)
      ny += A[1] * g
      na = A[2] * g
      fx = mix(fx, 440 + B[0], g)
      fy += B[1] * g
      fa = B[2] * g
      sw = sin(c * 2 * PI) * g
      hy += (5 - cos(c * 4 * PI) * 6) * g
      hx += sin(c * 4 * PI) * 3 * g
      lean += 0.05 * g
      nod -= 0.03 * g
      by += sin(c * 4 * PI - 0.8) * 6 * g
      ax = mix(ax, 428 - A[0] * 0.95, g)
      ay -= abs(A[0]) * 0.28 * g
    }
    // coluna: o quadril vai na frente e o peito chega depois
    const drag = clamp((kl[1] - k[1]) * 0.012 + (kl[3] - k[3]) * 0.9, -0.16, 0.16)
    const rig = spine(PARTS.torso, {
      ax: 420,
      ay: 628,
      at: [hx, hy],
      a0: lean * 0.55 + sw * 0.03,
      a1: lean * 1.25 + drag - sw * 0.045 + br * 0.012,
      low: -drag * 0.9 - sw * 0.09,
      n: 20,
    })
    const sh = rig.at(424, 512),
      fs = rig.at(500, 520),
      nk = rig.at(478, 470)
    let e
    const back = s < 0.345
    const farLeg = (x) => leg(x, [hx + 8, hy + 2], [fx, fy], DJ, fa)
    glue(behind, (x) => {
      if (back) farLeg(x)
    })
    glue(front, (x) => {
      e = armo(x, fs, [bx, by + br * 1.5], DC)
      if (!back) farLeg(x)
      leg(x, [hx - 2, hy + 4], [nx, ny], JEAN, na)
      rig.draw(x, pics.torso)
      x.save()
      x.translate(nk[0], nk[1] - br * 1.2)
      x.rotate(nk[2] * 0.35 + mix(nod, kl[4], 0.6) + drag * 0.5 + sw * 0.02)
      x.translate(-478, -470)
      stamp(x, 'head', 478, 470, 0, [478, 470])
      if (live && t % 3.7 < 0.13)
        for (const u of [441, 512]) {
          x.fillStyle = '#dd9d74'
          x.beginPath()
          x.ellipse(u, 360, 15, 13, 0, 0, 7)
          x.fill()
          x.strokeStyle = '#1d130e'
          x.lineWidth = 2.6
          x.beginPath()
          x.ellipse(u, 358, 11, 6, 0, 0.3, PI - 0.3)
          x.stroke()
        }
      x.restore()
      armo(x, sh, [ax, ay + br * 2], COAT)
    })
    man.rotation.z = 0
    hand.x = e[0]
    hand.y = e[1]
  }
  let lente = 32,
    lx = 0,
    ly = 0,
    rollT = 0
  const cA = V(0, 0, 0),
    lA = V(0, 0, 0),
    dq = new T.Quaternion(),
    skyDisc = V(0, 0, 0),
    grab = V(0, 0, 0)
  // s: 0 a 1 na cena de abertura · p: 0 a 1 leva a câmera até o disco
  const span3 = (v, a, b, c) => ease(v, a, b) * (1 - ease(v, b, c))
  // clipe da moto: o quadro inteiro da câmera de abertura, na mesma distância do desenho
  const wideCam = !!clip,
    HG = 13.9
  let film = null,
    filma = false
  if (clip) {
    clip.carrega()
    const g = document.createElement('canvas')
    g.width = innerWidth <= 860 ? 720 : 1280
    g.height = (g.width * 9) / 16
    const tx = new T.CanvasTexture(g)
    tx.colorSpace = T.SRGBColorSpace
    film = new T.Mesh(
      new T.PlaneGeometry((HG * 16) / 9, HG),
      new T.MeshBasicMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })
    )
    film.renderOrder = 90
    film.visible = false
    film.userData = { g, x: g.getContext('2d'), tx, f: -1 }
    scene.add(film)
  }
  // decide antes de a moto parar se o clipe já carregou, para não trocar de cena no meio
  function rolo(s, fx, automatico, some) {
    if (!film) return
    if (s < C0 - 0.04 || s > C1 + 0.04) filma = clip.pronta
    const q = (s - C0) / (C1 - C0),
      a = filma ? ease(s, C0, C0 + 0.008) * (C1 >= 1 ? some : 1 - ease(s, C1 - 0.005, C1)) : 0
    clip.acompanha(q, automatico && a > 0)
    film.visible = a > 0 && (s < C1 || C1 >= 1)
    if (!film.visible) return
    film.material.opacity = a
    const u = film.userData
    if (u.f !== clip.el.currentTime || !clip.el.paused) {
      u.f = clip.el.seeking ? -1 : clip.el.currentTime
      const W = u.g.width,
        H = u.g.height
      u.x.globalCompositeOperation = 'copy'
      u.x.drawImage(clip.el, 0, 0, W, H)
      // borda de cima e de baixo desfeita, para casar com o céu e a estrada da cena
      const m = u.x.createLinearGradient(0, 0, 0, H)
      m.addColorStop(0, 'rgba(0,0,0,0)')
      m.addColorStop(0.03, '#000')
      m.addColorStop(0.97, '#000')
      m.addColorStop(1, 'rgba(0,0,0,0)')
      u.x.globalCompositeOperation = 'destination-in'
      u.x.fillStyle = m
      u.x.fillRect(0, 0, W, H)
      u.tx.needsUpdate = true
    }
    const y = GY + HG / 2 - 1.5,
      d = HG / 2 / Math.tan((16 * PI) / 180)
    film.position.set(fx, y, 0)
    film.up.set(0, 1, 0)
    film.lookAt(fx, y + 1.6, d)
  }
  function opening(s, p, t, automatico, mouseX, mouseY) {
    lx = mouseX
    ly = mouseY
    frameEl.style.opacity = 1 - ease(p, 0.05, 0.45)
    show.visible = p < 0.98
    if (!show.visible) {
      if (film) film.visible = false
      clip?.para()
      disc.visible = true
      return
    }
    const live = !calm.matches,
      q = s,
      gone = ease(p, 0.12, 0.8)
    const dt = clamp(t - lagL, 0, 0.05)
    lagL = t
    lagS = live && !teste.manual ? lagS + (s - lagS) * (1 - Math.exp(-dt * 7)) : max(0, s - 0.012)
    const ride = ease(s, -0.12, 0.27),
      bx = mix(BX - 15, BX, ride),
      spd = 1 - ease(s, 0.17, 0.27),
      run = live ? spd : 0
    // suspensão: mergulha na freada, volta e ainda sobe quando ele desce
    const dive = span3(s, 0.14, 0.235, 0.29) * 0.05 - settle(s - 0.27, 75, 26) * 0.022,
      sag = settle(s - 0.345, 70, 20) * 3.2,
      rough = run * (sin(t * 31) * 0.5 + sin(t * 47 + 1) * 0.35 + sin(t * 19) * 0.6)
    moto.position.set(bx, GY - gone * 9, 0)
    mBody.position.y = rough * 0.018 - dive * 0.55 + sag * 0.014
    mBody.rotation.z = -dive + run * sin(t * 13) * 0.004
    const wind = run * (0.6 + 0.4 * sin(t * 5.3)),
      nodR = dive * 2.1 + sin(t * 2.4) * 0.012 * (live ? 1 : 0)
    if (rider.visible)
      skin(rider, (u, v) => {
        const w = ease(-v, -645, -470) * (1 - ease(u, 545, 600) * ease(v, 440, 470)),
          a = -wind * 0.025 + dive * 1.5 + rough * 0.008
        let r = turn(u, v, 425, 645, a * w)
        const h = ease(-v, -500, -455)
        if (h > 0) {
          const n = turn(478, 480, 425, 645, a)
          r = turn(r[0], r[1], n[0], n[1], nodR * h)
        }
        const hem = ease(v, 540, 620) * (1 - ease(v, 622, 650)) * (1 - ease(u, 370, 430))
        r[0] -= hem * wind * (6 + 4 * sin(t * 21 + v * 0.08))
        r[1] -= hem * wind * 3
        const hair = ease(-v, -300, -225)
        r[0] -= hair * wind * (3 + 2 * sin(t * 17 + u * 0.06))
        return r
      })
    // Amora inclina com a freada e abana o rabo
    skin(bike, (u, v) => {
      if (u > 335 || v > 597) return [u, v]
      const w = ease(-v, -597, -420),
        tail = (1 - ease(u, 196, 226)) * ease(-v, -590, -480)
      let r = turn(u, v, 262, 596, (dive * 2.4 - wind * 0.05 + (live ? sin(t * 1.9) * 0.02 : 0)) * w)
      r[0] += live ? tail * sin(t * 3.1 + v * 0.02) * 9 : 0
      return r
    })
    dust.forEach((m, i) => {
      const u = ((live ? t * 1.7 : 0) + i / 12) % 1,
        a = run * (1 - u) * 0.34 * ease(s, 0.02, 0.08)
      m.visible = a > 0.01
      m.material.opacity = a
      m.position.set(bx + wx(230) - u * 3.4, GY + 0.16 + u * (0.5 + (i % 3) * 0.3) - gone * 9, 0.3)
      m.scale.setScalar(0.12 + u * 0.5)
    })
    const roll = -(bx / 1.45) - (live ? rollT : 0)
    for (const w of wheels) w.rotation.z = roll
    dashes.position.x = -((live ? rollT * 1.45 : 0) % 3)
    const seated = q < 0.295
    rider.visible = seated || !ready
    man.visible = !seated && ready
    const walk = glide((q - W0) / (W1 - W0)) * WALK
    const near = emendaCurta && filma ? 1 - ease(q, C1, 0.8) : 0,
      mk = 1 + 0.09 * near
    man.position.set(BX + walk * K - 0.85 * near, GY - gone * 9 - 0.28 * near, 0)
    man.scale.setScalar(mk)
    if (man.visible) {
      const key = live ? s + '|' + t : s
      if (drawn !== key) {
        drawn = key
        puppet(q, t, live)
      }
    }
    const hx = man.position.x + (hand.x - 330) * K * mk - 1.21,
      hy = man.position.y + wy(hand.y) * mk
    // câmera acompanha o Luis e depois enquadra o aparelho
    const fx = s < 0.3 ? bx + wx(545) : mix(BX + wx(545), -2.5, ease(s, emendaCurta ? C1 : 0.44, 0.84)),
      hgt = wideCam ? HG : max(11.4, 12.4 / cam.aspect),
      still = wideCam ? 1 - ease(s, C0 - 0.04, C0) * (1 - ease(s, C1, C1 + 0.04)) : 1,
      dist = hgt / 2 / Math.tan((16 * PI) / 180)
    rolo(s, fx, automatico, 1 - ease(p, 0, 0.05))
    lA.set(fx, GY + hgt / 2 - 1.5, 0)
    cA.set(fx + lx * 1.4 * still, lA.y + 1.6 - ly * 0.8 * still, dist)
    lente = wideCam ? (2 * Math.atan(max(HG, 12.4 / cam.aspect) / 2 / dist) * 180) / PI : 32
    // o vinil é o sol da ilustração até ele pegar
    const top = GY + hgt - 1.5
    sky.position.set(fx + (wideCam ? 3.4 : min(3.4, hgt * cam.aspect * 0.27)), top - 2.75 - gone * 14, -7)
    const wide = wideCam ? 0.95 : clamp((hgt * cam.aspect) / 13, 0.72, 1.15)
    sky.scale.setScalar(wide * (1 - 0.0 * s))
    burst.rotation.z = live ? t * 0.14 : 0
    luna.position.set(
      fx - (wideCam ? 3.7 : min(3.7, hgt * cam.aspect * 0.3)) + (live ? sin(t * 0.9) * 0.18 : 0),
      top - 1.95 + (live ? sin(t * 2.2) * 0.16 : 0) - gone * 14,
      -2
    )
    // Luna: asas batem, patas galopam e o rabo balança
    if (live && luna.position.y > -9) {
      const f = sin(t * 7.5),
        g = t * 5
      luna.position.y += -f * 0.07
      luna.rotation.z = sin(t * 1.7) * 0.05
      skin(lunaM, (u, v) => {
        let r = [u, v]
        const wg = ease(-v, -210, -120) * ease(u, 122, 140) * (1 - ease(u, 246, 262))
        if (wg > 0) r = turn(u, v, u < 222 ? 212 : 236, 206, (f * 0.34 + 0.1) * wg * (u < 222 ? 1 : 0.8))
        const lg = ease(v, 238, 285)
        if (lg > 0) r[0] += lg * sin(g + (u > 220 ? 1.4 : 0) + (u > 250 || u < 118 ? 0.9 : 0)) * 9
        const tl = (1 - ease(u, 80, 125)) * (1 - ease(v, 215, 240))
        r[1] += tl * sin(t * 9) * 7
        return r
      })
    }
    for (const h of show.children) if (h.renderOrder <= -4) h.position.y = -gone * 12
    road.position.y = GY - 0.02 - gone * 9
    dashes.position.y = -gone * 9
    // caminho do disco: céu, mão, prato
    const got = ease(q, 0.5, 0.56),
      put = ease(s, 0.862, 0.95)
    skyDisc.copy(sky.position)
    skyDisc.z = -6.4
    grab.set(hx + 1.72 + 0.45 * near, hy + 0.05 + 0.42 * near, 0.45)
    disc.position.lerpVectors(skyDisc, grab, got)
    disc.position.y += sin(got * PI) * 0.6
    disc.scale.setScalar(mix(1.22 * wide, 1, got))
    const land = V(C.x, C.y, C.z)
    if (put > 0) {
      disc.position.lerp(land, put)
      disc.position.y += sin(put * PI) * 0.5
      disc.position.z -= sin(put * PI) * 1.0
    }
    qA.setFromEuler(E.set(PI / 2, 0, 0))
    dq.identity()
    disc.quaternion.slerpQuaternions(qA, dq, put)
    const so = !(film && film.visible && film.material.opacity > 0.99)
    sky.visible = luna.visible = disc.visible = so
  }

  return {
    opening,
    cA,
    lA,
    clip,
    pronto: Promise.all(load),
    get lente() {
      return lente
    },
    gira(d) {
      rollT += d
    },
    destroi() {
      clip?.destroi()
    },
  }
}
