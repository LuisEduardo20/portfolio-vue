// O navegador das telas: a barra, o esqueleto da página e o carregamento da vila.
// O mesmo desenho aparece no vídeo gravado (scripts/cafe) e na página, para a passagem de um para o outro não aparecer.
export const ENDERECO = { vila: ['luisantos.com.br', '/projetos'], bonus: ['luisantos.com.br', '/bonus'] }
export const BARRA = { vila: 0.062, bonus: 0.056 } // altura da barra em relação à tela

const caixa = (x, a, b, l, h, r) => (x.beginPath(), x.roundRect(a, b, l, h, r), x.fill())

export const barra = (x, w, h, [casa, resto]) => {
  const m = h / 2, u = h / 40
  x.fillStyle = '#1b2b40'
  x.fillRect(0, 0, w, h)
  x.fillStyle = '#0a1420'
  x.fillRect(0, h - u, w, u)
  ;['#ff6258', '#ffbe2f', '#2ac38b'].forEach((c, i) => ((x.fillStyle = c), x.beginPath(), x.arc((18 + i * 18) * u, m, 5.5 * u, 0, 7), x.fill()))
  x.lineWidth = 2 * u
  x.lineCap = x.lineJoin = 'round'
  const seta = (a, s, cor) => ((x.strokeStyle = cor), x.beginPath(), x.moveTo(a + 3 * s * u, m - 5 * u), x.lineTo(a - 2.5 * s * u, m), x.lineTo(a + 3 * s * u, m + 5 * u), x.stroke())
  seta(84 * u, 1, '#c9d4e0')
  seta(106 * u, -1, '#5f7288')
  const ini = 126 * u, larg = Math.min(w - ini - 14 * u, 520 * u)
  x.fillStyle = '#0e1b2b'
  caixa(x, ini, 6 * u, larg, h - 13 * u, 99)
  const c = ini + 17 * u, meio = m - 0.5 * u
  x.fillStyle = x.strokeStyle = '#9fb0c2'
  caixa(x, c - 4.5 * u, meio - 1 * u, 9 * u, 7 * u, 1.5 * u)
  x.lineWidth = 1.6 * u
  x.beginPath(), x.arc(c, meio - 1.5 * u, 2.8 * u, Math.PI, 0), x.stroke()
  x.font = `500 ${14 * u}px 'DM Sans', sans-serif`
  x.textAlign = 'left'
  x.textBaseline = 'middle'
  x.fillStyle = '#e6eaed'
  x.fillText(casa, c + 13 * u, meio + u)
  const l = x.measureText(casa).width
  x.fillStyle = '#9fb0c2'
  x.fillText(resto, c + 13 * u + l, meio + u)
  x.textBaseline = 'alphabetic'
}

// linha verde embaixo da barra · p de 0 a 1
export const linha = (x, w, y, h, p) => ((x.fillStyle = '#1a5fc2'), x.fillRect(0, y, w * p, h * 0.075))

// página das faixas bônus ainda sem o conteúdo · q: quanto já surgiu · brilho: posição do reflexo, de -1 a 2 (fora disso, nenhum)
export const esqueleto = (x, w, h, q = 1, brilho = 9) => {
  x.fillStyle = '#e6eaed'
  x.fillRect(0, 0, w, h)
  const p = w * 0.075, l = w - 2 * p, blocos = [
    [p, 0.1, l * 0.52, 0.026], [p, 0.155, l * 0.86, 0.085], [p, 0.258, l * 0.94, 0.085], [p, 0.361, l * 0.58, 0.085], [p, 0.485, l * 0.4, 0.045],
  ]
  x.fillStyle = '#b9c5d1'
  if (brilho > -1 && brilho < 2) {
    const g = x.createLinearGradient(w * (brilho - 0.35), 0, w * (brilho + 0.35), h * 0.12)
    g.addColorStop(0, '#b9c5d1')
    g.addColorStop(0.5, '#dfe5eb')
    g.addColorStop(1, '#b9c5d1')
    x.fillStyle = g
  }
  blocos.forEach(([a, b, c, d], i) => ((x.globalAlpha = Math.max(0, Math.min(1, q * 7 - i))), caixa(x, a, b * w, c, d * w, w * 0.014)))
  x.globalAlpha = Math.max(0, Math.min(1, q * 7 - 5))
  // cartão: moldura, imagem e linhas de texto
  caixa(x, p, 0.6 * w, l, h, w * 0.045)
  x.fillStyle = '#9fafbf'
  caixa(x, p + w * 0.03, 0.63 * w, l - w * 0.06, w * 0.4, w * 0.03)
  caixa(x, p + w * 0.045, 1.07 * w, l * 0.36, w * 0.045, w * 0.012)
  for (let i = 0; i < 3; i++) caixa(x, p + w * 0.045, (1.15 + i * 0.05) * w, l * [0.86, 0.8, 0.55][i], w * 0.024, w * 0.012)
  x.globalAlpha = 1
}

// carregamento da vila, em pixels grandes: um disco girando e a barra de blocos · p de 0 a 1 · t em segundos
let pq = null
export const carregaVila = (x, w, h, p, t) => {
  const lado = Math.min(w, h) / 92, W = Math.ceil(w / lado), H = Math.ceil(h / lado)
  pq ||= document.createElement('canvas')
  pq.width = W
  pq.height = H
  const y = pq.getContext('2d'), cx = W >> 1, cy = (H >> 1) - 9, giro = Math.floor(t * 9) * (Math.PI / 8)
  y.fillStyle = '#0e1b2b'
  y.fillRect(0, 0, W, H)
  for (let b = -19; b <= 19; b++) for (let a = -19; a <= 19; a++) {
    const r = Math.hypot(a, b)
    if (r > 19.3) continue
    const ang = Math.cos((Math.atan2(b, a) - giro) * 2)
    y.fillStyle = r < 1.4 ? '#0e1b2b' : r < 6.4 ? (ang > 0.75 && r > 3 ? '#ffd9c4' : '#f2662f') : r > 18.2 ? '#05080d' : ang > 0.86 ? '#6d7f95' : Math.round(r) % 3 ? '#1a2434' : '#2a384c'
    y.fillRect(cx + a, cy + b, 1, 1)
  }
  const n = 14, bx = cx - n * 2 - 2, by = cy + 27
  y.fillStyle = '#e6eaed'
  y.fillRect(bx, by, n * 4 + 3, 8)
  y.fillStyle = '#16273d'
  y.fillRect(bx + 1, by + 1, n * 4 + 1, 6)
  y.fillStyle = '#2ac38b'
  for (let i = 0; i < Math.round(p * n); i++) y.fillRect(bx + 2 + i * 4, by + 2, 3, 4)
  x.imageSmoothingEnabled = false
  x.drawImage(pq, 0, 0, W * lado, H * lado)
  x.imageSmoothingEnabled = true
}

// desenha em um canvas da página, na resolução da tela
export const pinta = (cv, w, h, f) => {
  const d = Math.min(3, devicePixelRatio || 1)
  cv.width = Math.round(w * d)
  cv.height = Math.round(h * d)
  cv.style.width = `${w}px`
  cv.style.height = `${h}px`
  f(cv.getContext('2d'), cv.width, cv.height)
}
