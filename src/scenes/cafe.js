// Pausa pro café: Luis passa um café, dá um gole e vai para o computador. A câmera entra no monitor,
// que mostra a seção de projetos de verdade, encolhida, até ela ocupar a janela inteira.
// s vai de 0 a 10 ao longo da rolagem. Sem o clipe de vídeo, o quarto é a ilustração em camadas.
import { CLIPES, SONS } from '/src/content/clipes.js'
import { registra, trecho } from './autoplay.js'
import { criaClipe, criaSom } from './midia.js'
import { CAFE as META } from './recortes.js'
import { puff, settle, spine, steam as vapor } from './rig.js'
import {
  janela as span,
  limita as clamp,
  menosMovimento as calm,
  mistura as mix,
  suave as ease,
  teste,
} from './util.js'

const { PI, sin, cos, abs, min, max, hypot, atan2, acos, exp } = Math

// box: seção alta que rola · stage: palco fixo · cv: canvas · txt: coluna de texto · page: página dos projetos
export function montaCafe({ box, stage, cv, txt, page, aoFrase, aoMudar, aoSegurar }) {
  const x = cv.getContext('2d'),
    fecha = new AbortController(),
    { signal } = fecha
  const clip = criaClipe(CLIPES.cafe),
    agua = criaSom(SONS.cafe, 0.94)
  let filma = false,
    fim = false,
    auto = null
  const img = {}
  let loaded = false
  const load = () => {
    if (loaded) return
    loaded = true
    clip?.carrega()
    agua?.carrega()
    for (const k of ['room', ...Object.keys(META)]) {
      const i = new Image()
      i.onload = () => {
        img[k] = i
        dirty = true
        kick()
      }
      i.src = `/images/cenas/cafe/${k}.webp`
    }
  }

  // ---- desenho das peças (coordenadas da ilustração, 864 x 1152)
  const put = (n, px = 0, py = 0, at = [px, py], a = 0, sx = 1, sy = sx) => {
    const b = META[n],
      i = img[n]
    if (!i) return
    x.save()
    x.translate(at[0], at[1])
    x.rotate(a)
    x.scale(sx, sy)
    x.drawImage(i, b[0] - px, b[1] - py, b[2] - b[0], b[3] - b[1])
    x.restore()
  }
  const arc = (a, b, t, h) => [mix(a[0], b[0], t), mix(a[1], b[1], t) - sin(t * PI) * h]
  const oval = (u, v, a, b, f) => {
    x.beginPath()
    x.ellipse(u, v, a, b, 0, 0, 7)
    x.fillStyle = f
    x.fill()
  }
  const steam = (...a) => vapor(x, ...a)
  const pour = (a, b, w, c, l) => {
    x.save()
    x.lineCap = 'round'
    for (const [q, k] of [
      [w + 3, '#3b2414'],
      [w, c],
      [w * 0.35, l],
    ]) {
      x.lineWidth = q
      x.strokeStyle = k
      x.beginPath()
      x.moveTo(...a)
      x.quadraticCurveTo(b[0], mix(a[1], b[1], 0.25), ...b)
      x.stroke()
    }
    x.restore()
  }
  const drops = (u, v, t) => {
    for (let i = 0; i < 3; i++) {
      const q = (t * 3 + i / 3) % 1
      oval(u, v + q * 22, 1.7, 3, '#4a2614')
    }
  }
  // jarra: o vidro fica vazio e o café sobe até o nível f (0 a 1)
  const INK = '#3a2820',
    form = (p, f, w = 2.2, k = INK) => {
      const P = new Path2D(p)
      if (f) {
        x.fillStyle = f
        x.fill(P)
      }
      if (w) {
        x.lineWidth = w
        x.lineJoin = x.lineCap = 'round'
        x.strokeStyle = k
        x.stroke(P)
      }
      return P
    }
  const grad = (u0, v0, u1, v1, ...s) => {
    const g = x.createLinearGradient(u0, v0, u1, v1)
    s.forEach(([a, k]) => g.addColorStop(a, k))
    return g
  }
  const carafe = (at, a, f, t) => {
    x.save()
    x.translate(at[0], at[1])
    x.rotate(a)
    x.translate(-413, -945)
    form('M388 917C366 908 359 926 363 942C365 954 372 962 379 963', null, 9)
    form('M388 917C366 908 359 926 363 942C365 954 372 962 379 963', null, 5.2, '#efe6d8')
    const B =
        'M387 914L440 914C443 930 451 942 451 956C451 970 436 977 413 977C390 977 376 970 376 956C376 942 384 930 387 914Z',
      P = form(B, 'rgba(248,240,226,.42)', 0)
    x.save()
    x.clip(P)
    if (f > 0.01) {
      const y = mix(974, 938, f)
      x.save()
      x.translate(413, y)
      x.rotate(-a * 0.8)
      x.fillStyle = grad(-36, 0, 38, 0, [0, '#2a130a'], [0.5, '#42200f'], [1, '#25110a'])
      x.fillRect(-90, 0, 180, 90)
      oval(0, 0, 36, 6.6, '#7d4a28')
      oval(-3, -0.6, 28, 4, '#93592f')
      x.restore()
    }
    x.fillStyle = 'rgba(255,250,240,.38)'
    for (const p of [
      'M390 922L396 922C394 938 387 946 387 960L382 958C382 944 389 936 390 922Z',
      'M432 922L435 922C438 938 445 946 445 957L442 961C441 944 434 936 432 922Z',
    ])
      x.fill(new Path2D(p))
    x.restore()
    form(B, null, 2.2)
    x.lineWidth = 2
    x.strokeStyle = INK
    x.beginPath()
    x.ellipse(413.5, 914, 26.8, 4.6, 0, 0, 7)
    x.fillStyle = 'rgba(255,250,240,.35)'
    x.fill()
    x.stroke()
    x.restore()
  }
  // balança, pires, base da prensa e coador, no mesmo traço da ilustração
  const balanca = () => {
    sombra(396, 990, 70, 20)
    form(
      'M362 962Q361 958 365 956L406 941Q412 939 418 941L459 957Q463 959 463 963L463 973Q463 976 460 977.5L418 998Q412 1001 406 998L365 978Q362 976.500 362 973Z',
      '#262325',
      2.2,
      '#171314'
    )
    form(
      'M365 958.500L407 942.500Q412 941 417 942.500L460 959.500L417 981Q412 983.500 407 981Z',
      grad(370, 945, 455, 980, [0, '#5b5655'], [0.6, '#454142'], [1, '#383536']),
      0
    )
    x.fillStyle = '#8fd8bb'
    x.globalAlpha = 0.85
    x.fill(new Path2D('M420 989L434 982.500L434 987L420 993.500Z'))
    x.globalAlpha = 1
  }
  const prensa = () => {
    sombra(500, 1022, 58, 13)
    form('M563 958C561 972 553 976 546 975', null, 10.5)
    form('M563 958C561 971 553 974.500 546 973.500', null, 6, '#322b27')
    const P = form('M484 958L543 958L543 1008Q530 1016 513 1016Q496 1016 484 1008Z', '#2b160d', 0)
    x.save()
    x.clip(P)
    x.fillStyle = grad(
      484,
      0,
      543,
      0,
      [0, 'rgba(214,190,170,.55)'],
      [0.09, 'rgba(150,108,80,.35)'],
      [0.2, 'rgba(60,30,18,0)'],
      [0.8, 'rgba(60,30,18,0)'],
      [1, 'rgba(150,108,80,.4)']
    )
    x.fillRect(480, 955, 70, 64)
    x.restore()
    for (const [u, w] of [
      [482.2, 4.6],
      [524.3, 6.4],
      [539.4, 5],
    ]) {
      x.fillStyle = grad(u, 0, u + w, 0, [0, '#8b8580'], [0.45, '#e6e2dc'], [1, '#7a746f'])
      x.fillRect(u, 933, w, 75 + (u > 520 && u < 530 ? 6 : 0))
      x.lineWidth = 1.3
      x.strokeStyle = INK
      x.beginPath()
      x.moveTo(u, 933)
      x.lineTo(u, 1010)
      x.moveTo(u + w, 933)
      x.lineTo(u + w, 1010)
      x.stroke()
    }
    form(
      'M481 1003Q482 1014.500 513 1015.500Q544 1014.500 545.500 1003L545.500 1012Q544 1023.500 513 1024.500Q482 1023.500 481 1012Z',
      grad(480, 0, 547, 0, [0, '#77716c'], [0.3, '#dcd7d1'], [0.6, '#a39d97'], [1, '#6d6762']),
      2.2
    )
  }
  const coador = (dy) => {
    x.save()
    x.translate(0, dy)
    form('M380 858C361 856 361 875 374 884C381 889 389 893 395 895', null, 8.6)
    form('M380 858C361 856 361 875 374 884C381 889 389 893 395 895', null, 5, '#f0e0c2')
    x.lineWidth = 2.2
    x.strokeStyle = INK
    x.beginPath()
    x.ellipse(413, 905, 32, 12.5, 0, 0, 7)
    x.fillStyle = grad(381, 0, 445, 0, [0, '#f6e8cd'], [1, '#dcc49c'])
    x.fill()
    x.stroke()
    x.beginPath()
    x.ellipse(413, 901.5, 22, 6.5, 0, 0, 7)
    x.fillStyle = 'rgba(150,108,66,.28)'
    x.fill()
    form(
      'M377 852L401 900Q413 907 425 900L449 852Z',
      grad(378, 0, 448, 0, [0, '#f8ecd4'], [0.45, '#ecd9b6'], [1, '#cfb288']),
      2.2
    )
    x.lineWidth = 1.3
    x.strokeStyle = 'rgba(128,90,56,.65)'
    for (const [u, w] of [
      [389, 404],
      [399, 409],
      [410, 412],
      [422, 416],
      [433, 421],
    ]) {
      x.beginPath()
      x.moveTo(u, 868)
      x.lineTo(w, 899)
      x.stroke()
    }
    form(
      'M376 850C378 842 384 840 390 839Q396 835 403 837Q412 833 421 836Q429 834 435 838Q443 839 450 850Q452 857 444 862Q430 869 413 869Q394 869 382 862Q374 857 376 850Z',
      grad(0, 836, 0, 869, [0, '#fbf1dc'], [1, '#e3cda5']),
      2
    )
    x.beginPath()
    x.ellipse(413, 853.5, 30.5, 10, 0, 0, 7)
    x.fillStyle = '#d9bd8f'
    x.fill()
    x.restore()
  }
  // xícara: café preto sobre o desenho do latte
  const cup = (at, a, f, s = 1) => {
    x.save()
    x.translate(at[0], at[1])
    x.rotate(a)
    x.scale(s, s)
    x.translate(-301, -1062)
    put('cup')
    oval(353, 1048.5, 37.5, 17, '#cdb48c')
    if (f > 0) {
      x.save()
      x.beginPath()
      x.ellipse(353, 1048.5, 36.5, 16.3, 0, 0, 7)
      x.clip()
      oval(353, 1048.5 + (1 - f) * 17, 37, 16.5, '#3d1e10')
      oval(345, 1045 + (1 - f) * 17, 20, 6, 'rgba(168,100,54,.45)')
      x.restore()
    }
    x.restore()
  }

  // ---- braço direito dele: ombro, cotovelo e mão
  const SH = [118, 530],
    EL = [80, 650],
    GR = [202, 700],
    L1 = hypot(EL[0] - SH[0], EL[1] - SH[1]),
    L2 = hypot(GR[0] - EL[0], GR[1] - EL[1]),
    A1 = atan2(EL[1] - SH[1], EL[0] - SH[0]),
    A2 = atan2(GR[1] - EL[1], GR[0] - EL[0])
  // alcance: o cotovelo dobra por conta própria; se o alvo fica perto da câmera, o braço cresce em perspectiva
  const reach = (g) => {
    let dx = g[0] - SH[0],
      dy = g[1] - SH[1],
      d = hypot(dx, dy)
    const z = max(1, d / (L1 + L2 - 6)),
      l1 = L1 * z,
      l2 = L2 * z
    const u = atan2(dy, dx) + acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)),
      e = [SH[0] + cos(u) * l1, SH[1] + sin(u) * l1]
    return { e, w: g, a: u, b: atan2(g[1] - e[1], g[0] - e[0]), z }
  }
  const bone = (n, p, at, rest, a, z) => {
    x.save()
    x.translate(at[0], at[1])
    x.rotate(a)
    x.scale(z, 1 + (z - 1) * 0.4)
    x.rotate(-rest)
    x.translate(-p[0], -p[1])
    put(n)
    x.restore()
  }
  const KET = [285, 812],
    CUPH = [160, 866],
    CARH = [366, 934],
    REST = [202, 700],
    SIP = [204, 478],
    CHEST = [214, 660]
  const FRONT = [
    [0, 842],
    [28, 832],
    [173, 783],
    [414.6, 904],
    [620, 802],
    [684, 768],
    [770, 768],
    [830, 738],
    [864, 760],
    [864, 1152],
    [0, 1152],
  ]

  // tela do meio (computador) e tela vertical (celular): canto, lado e altura do vidro
  const MON = {
    wide: {
      o: [566.5, 478.5],
      u: [157, 23],
      v: [0, 117],
      out: [
        [561, 474],
        [733, 495.5],
        [733, 629],
        [561, 595],
      ],
      glass: [
        [566.5, 482],
        [723, 501.5],
        [723, 619],
        [566.5, 586],
      ],
    },
    tall: {
      o: [746.5, 449],
      u: [57, 22],
      v: [0, 216.5],
      out: [
        [741, 446],
        [809, 466],
        [809, 697],
        [741, 658],
      ],
      glass: [
        [746.5, 453],
        [803.5, 470.5],
        [803.5, 687.5],
        [746.5, 653.5],
      ],
    },
  }

  // estado que atrasa em relação à rolagem: cabeça, gata e barra do avental chegam depois do corpo
  let lagA = 0,
    lagB = 0
  const mix2 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)],
    path = (p) => {
      x.beginPath()
      p.forEach((v, i) => (i ? x.lineTo(...v) : x.moveTo(...v)))
      x.closePath()
    }
  const body = (q) => {
    const brew = span(q, 1.15, 1.75, 3.95, 4.4),
      lean = span(q, 4.15, 4.55, 4.6, 4.95),
      serve = span(q, 4.6, 4.95, 5.25, 5.6),
      w = ease(q, 6.9, 7.62)
    return {
      bx: brew * 48 + lean * 74 + w * 190 - serve * 6,
      cr: brew * 20 + lean * 34 + serve * 12,
      a:
        brew * 0.11 +
        lean * 0.2 +
        serve * 0.05 -
        span(q, 5.95, 6.25, 6.6, 6.85) * 0.05 +
        (ease(q, 6.85, 7.05) - ease(q, 7.05, 7.62) * 1.35 + ease(q, 7.62, 7.72) * 0.35) * 0.09,
      w,
    }
  }
  const shadow = (u, v, a, b, o) => {
    if (o <= 0) return
    x.save()
    x.globalAlpha = o
    oval(u, v, a, b, 'rgba(120,76,44,.34)')
    x.restore()
  }
  const sombra = (u, v, a, b) => {
    const g = x.createRadialGradient(0, 0, 0, 0, 0, 1)
    g.addColorStop(0, 'rgba(176,112,72,.42)')
    g.addColorStop(0.6, 'rgba(186,124,84,.26)')
    g.addColorStop(1, 'rgba(196,140,100,0)')
    x.save()
    x.translate(u, v)
    x.scale(a, b)
    x.fillStyle = g
    x.fillRect(-1, -1, 2, 2)
    x.restore()
  }
  const saucer = () => {
    sombra(198, 903, 72, 26)
    oval(208, 896, 56, 21.5, INK)
    oval(208, 894.5, 54, 20.6, '#d9bf93')
    oval(208, 892.5, 54, 20.2, '#f7ead0')
    x.lineWidth = 2
    x.strokeStyle = INK
    x.beginPath()
    x.ellipse(208, 893.5, 55, 21.4, 0, 0, 7)
    x.stroke()
    const g = grad(170, 880, 246, 905, [0, '#e6d2ab'], [1, '#f4e5c8'])
    oval(208, 893.5, 38, 12.8, g)
    x.lineWidth = 1.5
    x.strokeStyle = 'rgba(140,98,62,.7)'
    x.beginPath()
    x.ellipse(208, 893.5, 38, 12.8, 0, 0, 7)
    x.stroke()
    x.strokeStyle = 'rgba(255,252,242,.9)'
    x.beginPath()
    x.ellipse(208, 893, 47.5, 16.8, 0, 3.5, 4.9)
    x.stroke()
  }
  // lentes, para o embaçado seguir o desenho da armação
  const LENS = [
    'M214 366Q234 362.500 255 366.500Q259 368 258 377Q257 392 249 398.500Q242 402 228 400.500Q215 399 212.500 390Q210.500 380 211.500 370Q212 366.500 214 366Z',
    'M282 374.500Q297 370.500 312 374.500Q319 377 319 382Q318 394 312.500 403Q309 407 297 407Q285 406 281.500 396Q279 386 279.700 378Q280 375 282 374.500Z',
  ]
  const embaca = (f, t) => {
    for (const [i, p] of LENS.entries()) {
      const P = new Path2D(p),
        c = i ? 299 : 235,
        g = x.createRadialGradient(c - 4, i ? 411 : 405, 3, c, i ? 398 : 392, 37)
      g.addColorStop(0, `rgba(253,250,244,${0.86 * f})`)
      g.addColorStop(0.55, `rgba(250,245,236,${0.6 * f})`)
      g.addColorStop(1, `rgba(248,240,228,${0.1 * f})`)
      x.save()
      x.clip(P)
      x.fillStyle = g
      x.fillRect(c - 30, 355, 60, 60)
      x.globalAlpha = 0.5 * f
      for (let n = 0; n < 5; n++) {
        const r = 11 + (n % 3) * 4,
          u = c - 18 + n * 9 + sin(t * 0.6 + n * 2) * 2,
          v = (i ? 400 : 394) - (n % 2) * 9 + cos(t * 0.5 + n) * 1.5
        x.drawImage(puff, u - r, v - r, r * 2, r * 2)
      }
      x.globalAlpha = 0.7 * f
      x.strokeStyle = '#fff'
      x.lineWidth = 1.8
      x.lineCap = 'round'
      x.beginPath()
      x.moveTo(c - 14, i ? 380 : 373)
      x.lineTo(c - 19, i ? 390 : 384)
      x.stroke()
      x.restore()
    }
  }
  let hands = null
  const soft = () => {
    hands = []
    const i = img.sit,
      b = META.sit,
      k = i.naturalWidth / (b[2] - b[0])
    for (const [u, v, r] of [
      [551, 668, 31],
      [622, 689, 36],
    ]) {
      const c = document.createElement('canvas')
      c.width = c.height = r * 2 * k
      const p = c.getContext('2d')
      p.drawImage(i, (u - r - b[0]) * k, (v - r - b[1]) * k, r * 2 * k, r * 2 * k, 0, 0, c.width, c.height)
      p.globalCompositeOperation = 'destination-in'
      const g = p.createRadialGradient(r * k, r * k, r * k * 0.45, r * k, r * k, r * k)
      g.addColorStop(0, '#000')
      g.addColorStop(1, 'rgba(0,0,0,0)')
      p.fillStyle = g
      p.fillRect(0, 0, c.width, c.height)
      hands.push([c, u - r, v - r, r * 2])
    }
  }

  function room(s, t, mon, open) {
    const live = !calm.matches,
      q = s,
      k = live ? t : 0,
      idle = live ? 1 : 0
    x.drawImage(img.room, 0, 0)
    for (const [i, [u, v]] of [
      [32, 127],
      [72, 137],
      [112, 140],
      [152, 132],
      [196, 136],
      [234, 156],
      [272, 171],
      [308, 168],
      [342, 154],
      [366, 157],
      [396, 162],
      [428, 152],
      [444, 131],
    ].entries()) {
      x.save()
      x.globalCompositeOperation = 'screen'
      x.globalAlpha = 0.36 + 0.22 * sin(k * 1.3 + i * 2.1)
      const g = x.createRadialGradient(u, v, 0, u, v, 30)
      g.addColorStop(0, '#ffd27a')
      g.addColorStop(1, 'rgba(0,0,0,0)')
      x.fillStyle = g
      x.fillRect(u - 30, v - 30, 60, 60)
      x.restore()
    }
    // poeira na luz da janela
    for (let i = 0; i < 16; i++) {
      const f = (k * 0.035 + i * 0.137) % 1,
        u = 560 - f * 230 + sin(k * 0.5 + i * 2) * 16,
        v = 250 + ((i * 61) % 190) + f * 150
      x.save()
      x.globalAlpha = sin(f * PI) * (0.35 + 0.3 * sin(k * 1.7 + i))
      x.drawImage(puff, u - 3.5, v - 3.5, 7, 7)
      x.restore()
    }
    const B = body(q),
      L = body(lagA),
      M = body(lagB),
      brew = span(q, 1.15, 1.75, 3.95, 4.4),
      walk = B.w,
      sip = span(q, 5.95, 6.3, 6.6, 6.85),
      turn = ease(q, 7.55, 7.8),
      back = ease(q, 7.67, 7.72)
    const seat = q >= 7.66
    if (seat) {
      x.save()
      x.globalAlpha = back
      x.globalCompositeOperation = 'screen'
      x.globalAlpha = back * (0.35 + 0.25 * open + 0.03 * sin(k * 3))
      const g = x.createRadialGradient(648, 550, 30, 648, 550, 230)
      g.addColorStop(0, open > 0.5 ? '#dfe9f2' : '#4C8DF2')
      g.addColorStop(1, 'rgba(0,0,0,0)')
      x.fillStyle = g
      x.fillRect(418, 320, 446, 460)
      x.restore()
      put('telas')
      if (open < 1 && live && k % 1 < 0.55) {
        x.fillStyle = '#8fe3c0'
        x.fillRect(640, 574, 1.8, 9)
      }
    } else put('telas')
    if (open > 0) {
      x.save()
      path(mon.glass)
      x.clip()
      x.fillStyle = '#E6EAED'
      x.globalAlpha = open
      x.fillRect(540, 430, 300, 280)
      x.restore()
    }
    if (s > 8.4) {
      x.save()
      x.globalAlpha = ease(s, 8.4, 8.9)
      x.beginPath()
      for (const p of [mon.out, [...mon.glass].reverse()]) {
        p.forEach((c, i) => (i ? x.lineTo(...c) : x.moveTo(...c)))
        x.closePath()
      }
      x.fillStyle = '#1d1c20'
      x.fill('evenodd')
      x.lineWidth = 0.5
      x.strokeStyle = '#3a383d'
      x.stroke()
      x.restore()
    }
    // Amora: se encolhe, salta esticada e amassa ao pousar no gabinete
    const jump = clamp((q - 7.28) / 0.36),
      fly = jump * jump * (3 - 2 * jump),
      land = q - 7.64,
      crouch = span(q, 7.08, 7.26, 7.27, 7.34),
      squash = settle(land, 24, 9) * 0.16
    const cat = (at, a, sx, sy) => {
      x.save()
      x.translate(...at)
      x.rotate(a)
      x.scale(sx, sy)
      x.translate(-236, -318)
      const b = META.cat
      spine(b, { ax: 236, ay: 318, a1: (M.a - L.a) * 0.9 + sin(k * 1.3) * 0.014 * idle, n: 14 }).draw(x, img.cat)
      if (live && (k + 1.3) % 4.3 < 0.16)
        for (const [u, v] of [
          [273.5, 250],
          [302.5, 253],
        ]) {
          oval(u, v, 8.6, 8.8, '#2b2523')
          x.strokeStyle = '#0f0c0b'
          x.lineWidth = 1.8
          x.beginPath()
          x.ellipse(u, v - 1, 6.5, 4, 0, 0.2, PI - 0.2)
          x.stroke()
        }
      x.restore()
    }
    const purr = 1 + sin(k * 2.2) * 0.012 * idle
    if (jump >= 1) cat([486, 470], 0, 0.86 * (1 + squash), 0.86 * (1 - squash) * purr)
    const leap = () => {
      const st = sin(jump * PI)
      cat(
        arc([236 + B.bx, 322 - abs(sin(clamp((q - 6.9) / 0.72) * 3.5 * PI)) * 5], [486, 470], fly, 128),
        mix(-0.42, 0.3, jump) * st,
        mix(1, 0.86, fly) * (1 + st * 0.16),
        mix(1, 0.86, fly) * (1 - st * 0.1)
      )
    }
    const roll = ease(q, 6.75, 7.25)
    if (jump > 0.55 && jump < 1) leap()
    if (roll < 1) put('chair', 0, 0, [-roll * 230, roll * 8], 0)
    // corpo: peso nos quadris, coluna curva, ombros e cabeça atrasados
    const ph = clamp((q - 6.9) / 0.72) * 3.5 * PI,
      go = min(1, min(clamp((q - 6.9) / 0.12), clamp((7.68 - q) / 0.14))),
      bob = abs(sin(ph)) * 9 * go,
      sw = sin(ph) * go,
      br = sin(k * 1.9) * idle,
      stir = sin(k * 3.6 - 0.7) * brew
    let arm = null,
      W = null
    if (back < 1) {
      const face = mix(1, 0.3, turn)
      const R = spine(META.torso, {
        ax: 200,
        ay: 880,
        at: [200, 880 + B.cr],
        a0: sw * 0.022 + B.a * 0.25,
        a1: B.a + (L.a - B.a) * 0.5 - sw * 0.04 + br * 0.007 + stir * 0.012,
        low: 0,
        n: 36,
      })
      x.save()
      x.globalAlpha = 1 - back
      x.translate(215 + B.bx + turn * 26, 0)
      x.scale(face, 1)
      x.translate(-215, -bob + turn * 64)
      R.draw(x, img.torso)
      const look = span(q, 1.2, 1.7, 3.9, 4.2) * 0.07 + span(q, 4.2, 4.6, 5.3, 5.6) * 0.06 - sip * 0.12 + walk * 0.03
      R.on(x, 225, 470, () => {
        x.translate(225, 470 - br * 0.8)
        x.rotate(-B.a * 0.55 + (L.a - B.a) * 0.8 + look + sin(k * 1.3 - 0.6) * 0.012 * idle + sw * 0.02)
        x.translate(-225, -470)
        put('head')
        if (jump > 0) put('crown')
        const shut = max(ease(q, 6.05, 6.18) * (1 - ease(q, 6.7, 6.78)), live && k % 3.9 < 0.14 ? 1 : 0)
        if (shut > 0.02)
          for (const [u, v, r] of [
            [232, 381, 17],
            [290.5, 387, 15.5],
          ]) {
            x.save()
            x.beginPath()
            x.rect(u - r - 2, v - 19, r * 2 + 4, 38 * shut)
            x.clip()
            oval(u, v, r, 17.5, '#df9a69')
            x.restore()
            if (shut > 0.6) {
              x.strokeStyle = '#2a1a12'
              x.lineWidth = 3
              x.lineCap = 'round'
              x.beginPath()
              x.ellipse(u, v - 1, r * 0.8, 8, 0, 0.25, PI - 0.25)
              x.stroke()
            }
          }
        const fog = ease(q, 6.22, 6.5) * (1 - ease(q, 6.8, 7.3))
        if (fog > 0) embaca(fog, k)
        if (jump <= 0)
          cat([236 + (M.bx - B.bx) * 0.04, 318], (L.a - B.a) * 0.5, 1 + crouch * 0.07, (1 - crouch * 0.12) * purr)
      })
      R.on(x, 335, 635, () =>
        put(
          'larm',
          335,
          635,
          [335, 635],
          B.a * -0.4 +
            clamp(B.bx / 48, 0, 1.6) * 0.34 +
            walk * 0.5 +
            sin(ph + 0.6) * 0.16 * go +
            (L.bx - B.bx) * 0.004 +
            br * 0.01
        )
      )
      // mão: leva o disco, pega a chaleira, serve com a jarra, pega a xícara, bebe
      let g = [...REST]
      const to = (a, b, p, h = 0) => {
        const e = ease(q, a, b)
        g = mix2(g, p, e)
        g[1] -= sin(e * PI) * h
      }
      const T = x.getTransform(),
        J = R.at(...SH),
        toArm = (p) => {
          const c = cos(-J[2]),
            n = sin(-J[2]),
            u = p[0] - (215 + B.bx + turn * 26),
            dx = u / face + 215 - J[0],
            dy = p[1] + bob - turn * 64 - J[1]
          return [SH[0] + dx * c - dy * n, SH[1] + dx * n + dy * c]
        }
      to(0.45, 0.85, [186, 790])
      to(0.95, 1.25, REST)
      x.save()
      x.translate(J[0], J[1])
      x.rotate(J[2])
      x.translate(-SH[0], -SH[1])
      W = x.getTransform()
      x.restore()
      // alvos no balcão são fixos no quarto; os do corpo andam com ele
      g = [g[0], g[1]]
      const wt = (a, b, p, h = 0) => to(a, b, toArm(p), h)
      const pr = [262 + cos(k * 3.6) * 7 * idle, 754 + sin(k * 3.6) * 4 * idle]
      wt(1.15, 1.5, KET, 20)
      wt(1.58, 1.95, pr, 10)
      wt(3.75, 4.1, KET, 6)
      wt(4.18, 4.55, CARH, 10)
      wt(4.62, 4.92, [118, 794], 36)
      wt(5.24, 5.46, [66, 828], 14)
      wt(5.5, 5.7, CUPH, 16)
      to(5.76, 5.98, CHEST)
      to(6, 6.28, SIP)
      to(6.6, 6.88, CHEST)
      g[1] += sw * 3 + br * 1.2
      arm = reach(g)
      x.restore()
    }
    const hand = () => {
      const m = x.getTransform().inverse().multiply(W),
        p = arm.w
      return [m.a * p[0] + m.c * p[1] + m.e, m.b * p[0] + m.d * p[1] + m.f]
    }
    if (jump > 0 && jump <= 0.55) leap()
    if (seat) {
      x.save()
      x.globalAlpha = back
      put('pad')
      const f = mix(0.34, 1, ease(q, 7.62, 7.84)) + settle(q - 7.84, 26, 11) * 0.03,
        dn = (1 - ease(q, 7.7, 7.9)) * -26 + settle(q - 7.9, 28, 10) * 7
      x.translate(410 - (1 - ease(q, 7.66, 8)) * 30, dn)
      x.scale(f, 1)
      x.translate(-410, 0)
      const S = spine(META.sit, { ax: 420, ay: 1000, a1: br * 0.0035 + settle(q - 7.86, 20, 8) * 0.02, n: 26 })
      S.draw(x, img.sit)
      if (!hands) soft()
      if (q > 7.95)
        hands.forEach(([c, u, v, w], i) => {
          const y = max(0, sin(k * (i ? 11 : 9.3) + i * 2)) * 3.2 * (0.5 + 0.5 * sin(k * 1.3 + i))
          x.drawImage(c, u + sin(k * 4 + i) * 0.8, v - y, w, w)
        })
      x.restore()
    }
    x.save()
    path(FRONT)
    x.clip()
    x.drawImage(img.room, 0, 0)
    x.restore()
    const away = ease(q, 0.4, 1)
    if (away < 1) {
      x.save()
      x.beginPath()
      x.moveTo(0, 0)
      x.lineTo(864, 0)
      x.lineTo(864, 904)
      x.lineTo(414.6, 904)
      x.lineTo(173, 783)
      x.lineTo(28, 832)
      x.lineTo(0, 842)
      x.clip()
      put('vinyl', 262, 694, [262 - away * 24, 694 + away * away * 215], away * 0.55 - sin(away * PI) * 0.12)
      x.restore()
    }
    // ---- balcão: chaleira, jarra, coador e xícara, cada um com sua sombra
    const kHeld = q > 1.52 && q < 4.1 && arm,
      kp = kHeld ? hand() : KET,
      flow = span(q, 1.92, 2.1, 3.55, 3.75),
      lift = clamp((KET[1] - kp[1]) / 60),
      tilt = kHeld ? span(q, 1.6, 2, 3.6, 4.02) * (0.12 + 0.3 * flow) + sin(k * 3.6) * 0.015 * brew : 0
    shadow(352 + lift * 20, 890, 58 - lift * 8, 14, 1 - lift * 0.6)
    if (flow > 0.03) {
      const tip = [
          kp[0] + (157 * cos(tilt) + 30 * sin(tilt)) * 0.92,
          kp[1] + (157 * sin(tilt) - 30 * cos(tilt)) * 0.92,
        ],
        e = [413 + cos(k * 3.6) * 10, 853 + sin(k * 3.6) * 3]
      pour(tip, e, 3.6 * flow + sin(k * 17) * 0.25, '#bfe0ee', '#ffffff')
    }
    put('kettle', 560, 1017, kp, tilt, -0.92, 0.92)
    x.save()
    x.translate(...kp)
    x.rotate(tilt)
    x.scale(-0.92, 0.92)
    x.translate(-560, -1017)
    form('M482 968C483 976 487 979 488 984Q496 988 505 984C506 979 510 976 511 968Z', '#2a2422', 2)
    x.beginPath()
    x.ellipse(496.5, 967.5, 14.6, 5.2, 0, 0, 7)
    x.fillStyle = '#5a504c'
    x.fill()
    x.lineWidth = 2.2
    x.strokeStyle = '#1f1917'
    x.stroke()
    x.restore()
    x.save()
    path([
      [262, 900],
      [280, 893],
      [312, 893],
      [328, 902],
      [332, 940],
      [332, 1006],
      [318, 1014],
      [270, 1014],
      [258, 1004],
      [258, 940],
    ])
    x.clip()
    x.drawImage(img.room, 0, 0)
    x.restore()
    const fill = ease(q, 2.15, 3.95) * 0.98,
      cGot = q > 4.56 && arm && q < 5.47,
      cDown = q >= 5.47,
      cp = cGot ? hand() : cDown ? [66, 828] : CARH,
      ct = cGot ? span(q, 4.8, 5, 5.14, 5.3) * 0.92 + sin(q * 9) * 0.02 : 0,
      off = [(413 - 366) * cos(ct) - 11 * sin(ct), (413 - 366) * sin(ct) + 11 * cos(ct)],
      cc = [cp[0] + off[0], cp[1] + off[1]],
      inCup = ease(q, 4.96, 5.18),
      pourC = span(q, 4.92, 4.99, 5.12, 5.18),
      sat = ease(q, 4.62, 4.8)
    const level = fill - inCup * 0.5
    if (cDown) shadow(cc[0] + 4, cc[1] + 28, 42, 13, 1)
    prensa()
    balanca()
    if (!cGot && !cDown) carafe(cc, 0, level, k)
    if (q > 2.1 && q < 4.2) drops(413, 918, k)
    const drop = sat * 44 + settle(q - 4.8, 40, 14) * 5
    coador(drop)
    if (q > 1.95) {
      const v = 855 + drop,
        wet = ease(q, 1.95, 2.3)
      x.save()
      x.globalAlpha = wet
      oval(413, v, 27, 7.5, '#4a2614')
      x.strokeStyle = 'rgba(214,160,108,.55)'
      x.lineWidth = 1.6
      for (let i = 0; i < 3; i++) {
        const r = (k * 0.7 + i / 3) % 1
        x.globalAlpha = (1 - r) * max(flow, 0.12)
        x.beginPath()
        x.ellipse(413, v, 4 + r * 22, 1.2 + r * 6, 0, 0, 7)
        x.stroke()
      }
      x.restore()
    }
    steam(413, 846 + drop, 78, 0.95 * span(q, 2, 2.6, 4.7, 5.6), k)
    saucer()
    const held = q > 5.72 && arm,
      cup0 = !held && !seat,
      mz = 0.92
    if (cDown) carafe(cc, 0, level, k)
    if (cup0) {
      cup(CUPH, 0, inCup, mz)
      steam(208, 846, 60, inCup, k)
    }
    if (cGot) {
      const lip = [cc[0] + cos(ct) * 26 + sin(ct) * 32, cc[1] + sin(ct) * 26 - cos(ct) * 32]
      if (pourC > 0) pour(lip, [209 + sin(k * 5) * 1.5, 853], 4.4 * pourC, '#5a2f18', '#9a5a30')
      carafe(cc, ct, level, k)
    }
    if (held) {
      const h = hand(),
        a = 1 - back
      x.save()
      x.globalAlpha = a
      cup(
        h,
        -sip * 0.34 + (lagA - q) * 0.12 + sw * 0.03,
        mix(1, 0.55, ease(q, 6.25, 6.6)),
        mz * mix(1, 0.36, turn * 0.9)
      )
      x.restore()
      steam(h[0] + 48 * (1 - turn), h[1] - 24, 64, 0.9 * (1 - sip * 0.4) * a, k - (M.bx - B.bx) * 0.002)
    }
    if (arm) {
      x.save()
      x.globalAlpha = 1 - back
      x.setTransform(W)
      bone('up', SH, SH, A1, arm.a, arm.z)
      bone('fore', EL, arm.e, A2, arm.b, arm.z)
      x.restore()
    }
    if (seat) {
      const d = ease(q, 7.66, 7.92)
      x.save()
      x.globalAlpha = back
      const at = arc([520, 650], [704, 690], d, 44)
      sombra(at[0] + 20, 699, 34 * d + 0.1, 9)
      cup(at, settle(q - 7.92, 30, 12) * 0.08, 0.55, 0.42)
      x.restore()
      steam(at[0] + 22, at[1] - 12, 34, d * 0.6, k)
    }
  }

  // ---- clipe do café: quando existe, o vídeo é o mundo inteiro da cena, em pixels de 1280 x 720
  const meio = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)]
  const telaDoClipe = (asp) => {
    const [A, B, C, D] = clip.monitor,
      larg = hypot(B[0] - A[0], B[1] - A[1]),
      alt = hypot(D[0] - A[0], D[1] - A[1])
    // no celular, a página ocupa só o meio do monitor, para não esticar
    const k = min(1, (alt * asp) / larg),
      a = (1 - k) / 2,
      P = meio(A, B, a),
      Q = meio(A, B, 1 - a),
      S = meio(D, C, a),
      U = meio(D, C, 1 - a)
    return {
      o: P,
      u: [Q[0] - P[0], Q[1] - P[1]],
      v: [S[0] - P[0], S[1] - P[1]],
      glass: [P, Q, U, S],
      vidro: clip.monitor,
    }
  }
  const focoDoClipe = (v) => {
    const f = clip.foco
    let i = 0
    while (i < f.length - 2 && v > f[i + 1][0]) i++
    return mix(f[i][1], f[i + 1][1], ease(v, f[i][0], f[i + 1][0]))
  }
  const quadro = (mon, open) => {
    x.drawImage(clip.el, 0, 0, 1280, 720)
    if (open > 0) {
      x.save()
      x.globalAlpha = open
      path(mon.vidro)
      x.fillStyle = '#E6EAED'
      x.fill()
      x.restore()
    }
  }

  // ---- câmera: enquadra a moldura e, no fim, a tela do computador
  // recorte do mundo (o quarto desenhado, ou o vídeo) com a proporção da moldura
  const fit = (cx, cy, w, asp, MW = 864, MH = 1152) => {
    let h = w / asp
    if (h > MH) {
      h = MH
      w = h * asp
    }
    if (w > MW) {
      w = MW
      h = w / asp
    }
    return [clamp(cx - w / 2, 0, MW - w), clamp(cy - h / 2, 0, MH - h), w, h]
  }
  let W = 0,
    H = 0,
    D = 1,
    goal = 0,
    s = 0,
    dirty = true,
    on = false,
    id = 0,
    last = 0,
    ended = null
  const size = () => {
    W = stage.clientWidth
    H = stage.clientHeight
    D = min(devicePixelRatio || 1, W > 1500 ? 1.25 : 1.75)
    cv.width = W * D
    cv.height = H * D
    dirty = true
    read()
  }
  const read = () => {
    const r = box.getBoundingClientRect(),
      run = r.height - H,
      antes = goal
    goal = calm.matches ? 2.6 : clamp(-r.top / run) * 10
    off = max(0, r.bottom - H)
    // link ou salto do teclado: vai direto, sem passar por tudo no caminho
    if (abs(goal - antes) > 2.5) {
      s = lagA = lagB = goal
      dirty = true
    }
    if (r.top < innerHeight * 2) load()
    kick()
  }
  let off = 0,
    frase = -1
  let naTela = null
  const encaixa = () => {
    if (!naTela) return
    const [a, b, c, d, e, f] = naTela
    page.style.transform = `matrix(${[a, b, c, d, e, f - off].map((v) => v.toFixed(5)).join()})`
  }
  function draw(t) {
    naTela = null
    if (!on || s < 0.05 || s > 9.9) filma = !!clip?.pronta
    if (!img.room && !filma) return
    const small = W <= 860,
      tall = W / H < 0.9,
      mon = filma ? telaDoClipe(W / H) : tall ? MON.tall : MON.wide,
      wide = ease(s, 8.35, 9.4),
      open = ease(s, 8, 8.3)
    const F0 = small
      ? ((h) => {
          const w = min(W - 24, h * 0.88)
          return { x: (W - w) / 2, y: 12, w, h }
        })(H * 0.62)
      : ((h) => {
          const w = filma ? min(W * 0.56, (h * 4) / 3) : min(W * 0.52, h * 0.88)
          if (filma) h = (w * 3) / 4
          return { x: W - max(40, (W - 1320) / 2) - w, y: (H - h) / 2, w, h }
        })(H * 0.86)
    const F = { x: mix(F0.x, 0, wide), y: mix(F0.y, 0, wide), w: mix(F0.w, W, wide), h: mix(F0.h, H, wide) },
      asp = F.w / F.h
    let R = fit(432, 800, 864, asp)
    const cut = (a, b, q) => {
      const e = ease(s, a, b)
      R = R.map((v, i) => mix(v, q[i], e))
    }
    if (filma)
      R = fit(
        small ? focoDoClipe(clamp((s - clip.inicio) / (clip.fim - clip.inicio)) * clip.duracao) : 640,
        360,
        1280,
        asp,
        1280,
        720
      )
    else {
      cut(1.4, 2.4, fit(340, 652, 800, asp))
      cut(4.3, 4.7, fit(330, 770, 790, asp))
      cut(5.35, 5.95, fit(258, 470, 580, asp))
      cut(6.7, 7.3, fit(tall ? 470 : 432, 700, 864, asp))
      if (tall) cut(8.1, 8.8, fit(760, 600, 864, asp))
    }
    const z = ease(s, 8.4, 9.85),
      w0 = R[2],
      w1 = hypot(...mon.u),
      wz = w0 * (w1 / w0) ** z,
      m = (w0 - wz) / (w0 - w1)
    const O = [mix(R[0], mon.o[0], m), mix(R[1], mon.o[1], m)],
      U = [mix(R[2], mon.u[0], m), mix(0, mon.u[1], m)],
      V = [mix(0, mon.v[0], m), mix(R[3], mon.v[1], m)],
      det = U[0] * V[1] - V[0] * U[1]
    const a = (V[1] / det) * F.w,
      c = (-V[0] / det) * F.w,
      b = (-U[1] / det) * F.h,
      d = (U[0] / det) * F.h,
      e = F.x - a * O[0] - c * O[1],
      f = F.y - b * O[0] - d * O[1]
    x.setTransform(1, 0, 0, 1, 0, 0)
    x.clearRect(0, 0, cv.width, cv.height)
    x.setTransform(D, 0, 0, D, 0, 0)
    const rad = mix(small ? 20 : 28, 0, wide)
    if (s < 9.995 || calm.matches) {
      x.save()
      x.beginPath()
      x.roundRect(F.x, F.y, F.w, F.h, rad)
      x.clip()
      x.transform(a, b, c, d, e, f)
      if (filma) quadro(mon, open)
      else room(s, t, mon, open)
      x.restore()
      if (wide < 1) {
        x.lineWidth = 3 * (1 - wide)
        x.strokeStyle = '#E6EAED'
        x.beginPath()
        x.roundRect(F.x + 1.5, F.y + 1.5, F.w - 3, F.h - 3, rad)
        x.stroke()
      }
    }
    txt.style.opacity = 1 - ease(s, 8.1, 8.5)
    txt.style.visibility = s > 8.5 ? 'hidden' : ''
    const troca = filma
        ? clip.frases.map((v) => clip.inicio + (v / clip.duracao) * (clip.fim - clip.inicio))
        : [1.3, 5.4, 6.9],
      n = troca.filter((v) => s >= v).length
    if (n !== frase) {
      frase = n
      aoFrase(n)
    }
    // a seção de projetos é a página de verdade, encolhida dentro da tela
    if (calm.matches) return
    const done = s >= 9.995 && goal >= 9.995
    if (done !== ended) {
      ended = done
      page.inert = !done
      page.style.willChange = 'auto'
    }
    if (done) {
      page.style.transform = page.style.clipPath = ''
      page.style.visibility = ''
      return
    }
    page.style.visibility = open > 0 ? 'visible' : 'hidden'
    if (open <= 0) {
      page.style.transform = ''
      return
    }
    const S = [mon.u[0] / W, mon.u[1] / W, mon.v[0] / H, mon.v[1] / H],
      p = [
        a * S[0] + c * S[1],
        b * S[0] + d * S[1],
        a * S[2] + c * S[3],
        b * S[2] + d * S[3],
        a * mon.o[0] + c * mon.o[1] + e,
        b * mon.o[0] + d * mon.o[1] + f,
      ]
    naTela = p
    encaixa()
    const g = (1 - open) * 0.5 * H // recorte no formato do vidro, que se abre até a janela inteira
    const D2 = mon.u[0] * mon.v[1] - mon.v[0] * mon.u[1],
      full = ease(s, 8.9, 9.7),
      Q = [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]
    page.style.clipPath = `polygon(${mon.glass
      .map(([u, v], i) => {
        const dx = u - mon.o[0],
          dy = v - mon.o[1],
          A = mix((dx * mon.v[1] - dy * mon.v[0]) / D2, Q[i][0], full),
          B = mix((dy * mon.u[0] - dx * mon.u[1]) / D2, Q[i][1], full)
        return `${(A * W).toFixed(1)}px ${(g + B * (H - 2 * g)).toFixed(1)}px`
      })
      .join()})`
  }
  const loop = (ms) => {
    id = 0
    const dt = min(0.05, (ms - last) / 1000)
    last = ms
    const o = s
    s = calm.matches ? goal : s + (goal - s) * (1 - exp(-dt * 7))
    lagA += (s - lagA) * (1 - exp(-dt * 5))
    lagB += (s - lagB) * (1 - exp(-dt * 3.2))
    if (abs(goal - s) < 0.002) s = goal
    const t = ms / 1000,
      tick = calm.matches ? 0 : t,
      sozinha = !!auto?.tocando
    if (filma) clip.acompanha((s - clip.inicio) / (clip.fim - clip.inicio), sozinha)
    agua?.acompanha((s - agua.inicio) / (agua.fim - agua.inicio), sozinha && !filma)
    if (dirty || o !== s || tick !== loop.k || off !== loop.o) {
      draw(t)
      dirty = false
      loop.k = tick
      loop.o = off
    }
    if (on && !calm.matches) kick()
  }
  const kick = () => {
    if (!id && !fim && !document.hidden && !teste.manual) id = requestAnimationFrame(loop)
  }
  const visto = new IntersectionObserver(
    ([e]) => {
      on = e.isIntersecting
      if (!on) {
        clip?.para()
        agua?.para()
      }
      if (on) kick()
      else if (goal >= 10 || goal <= 0) {
        s = goal
        draw(0)
      }
    },
    { rootMargin: '100px' }
  )
  visto.observe(box)
  addEventListener('scroll', read, { passive: true, signal })
  document.addEventListener('visibilitychange', kick, { signal })
  calm.addEventListener(
    'change',
    () => {
      page.style.cssText = ''
      page.inert = false
      ended = null
      size()
    },
    { signal }
  )
  const sizer = new ResizeObserver(size)
  sizer.observe(stage)
  size()
  // ---- reprodução automática: [segundo, momento da cena]
  const topo = () => box.getBoundingClientRect().top + scrollY
  const roteiro = () => {
    const y = topo(),
      r = (box.offsetHeight - H) / 10,
      Y = (l) => l.map(([a, b]) => [a, y + b * r])
    if (clip?.pronta) {
      const t = 2.6 + clip.tela
      return [
        ...Y([
          [0, 0],
          [1.4, 0.4],
        ]),
        ...trecho(2.6, y + clip.inicio * r, t, y + clip.fim * r, 40),
        ...Y([
          [t + 1.8, 8.35],
          [t + 5.4, 10],
        ]),
      ]
    }
    return Y([
      [0, 0],
      [1.4, 0.4],
      [2.6, 1],
      [4, 1.55],
      [5, 1.95],
      [8.6, 3.6],
      [9.8, 4.15],
      [10.9, 4.58],
      [12, 4.94],
      [13, 5.2],
      [14, 5.5],
      [14.7, 5.74],
      [15.9, 6.05],
      [17.6, 6.56],
      [18.6, 6.88],
      [20.8, 7.55],
      [21.7, 7.86],
      [23.4, 8.32],
      [27, 10],
    ])
  }
  let limite = 0
  auto = registra({
    roteiro,
    aoMudar,
    aoSegurar,
    // a página rolou depois do desenho deste quadro: mantém a seção presa ao vidro do monitor
    aposRolar: () => {
      if (!naTela) return
      off = max(0, box.getBoundingClientRect().bottom - H)
      encaixa()
    },
    quando: () => {
      const v = box.getBoundingClientRect().top
      if (!(v <= H * 0.35 && v > -H * 0.5 && img.room && img.sit)) return false
      limite = limite || performance.now() + 4000
      return !clip || clip.pronta || clip.falhou || performance.now() > limite
    },
    aoPular: () => {
      scrollTo({ top: topo() + box.offsetHeight - H, behavior: 'instant' })
      s = goal = 10
      lagA = lagB = 10
      read()
      dirty = true
      page.animate([{ opacity: 0 }, { opacity: 1 }], 350)
      page.querySelector('h2')?.focus({ preventScroll: true })
    },
  })

  teste.cafe = (v, t = 1.23) => {
    const r = box.getBoundingClientRect()
    scrollTo({ top: scrollY + r.top + ((r.height - H) * v) / 10, behavior: 'instant' })
    load()
    read()
    s = goal = v
    lagA = v - 0.04
    lagB = v - 0.07
    off = max(0, box.getBoundingClientRect().bottom - H)
    if (filma) clip.acompanha((v - clip.inicio) / (clip.fim - clip.inicio), false)
    draw(t)
    return Object.keys(img).length
  }
  return {
    alterna: auto.alterna,
    pula: auto.pula,
    destroi() {
      fim = true
      cancelAnimationFrame(id)
      fecha.abort()
      visto.disconnect()
      sizer.disconnect()
      auto.destroi()
      clip?.destroi()
      agua?.destroi()
      page.style.cssText = ''
      page.inert = false
    },
  }
}
