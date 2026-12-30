// Toda a arte do jogo é desenhada aqui, pixel a pixel. Nada vem de outro jogo.
// As medidas dos desenhos estão em meias casas de 16; cada unidade vale 2 px na tela do jogo.
export const T = 32
const tela = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h })
const lapis = (c) => c.getContext('2d', { willReadFrequently: true })
export const acaso = (i, j = 0) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s) }
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16)
export const trama = (x, y) => BAYER[(y & 3) * 4 + (x & 3)]
export const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
export const mistura = (a, b, k) => '#' + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * k).toString(16).padStart(2, '0')).join('')

// caneta: r, disco e linha medem em unidades; .c é o desenho e .e só o que acende no escuro
export const caneta = (w, h) => {
  const c = tela(w * 2, h * 2), x = lapis(c), p = { c, x }
  p.r = (a, b, l, k, cor) => { x.fillStyle = cor; x.fillRect(Math.round(a * 2), Math.round(b * 2), Math.round(l * 2), Math.round(k * 2)); return p }
  p.f = (a, b, l, k, cor) => { x.fillStyle = cor; x.fillRect(a, b, l, k); return p }
  p.disco = (cx, cy, r, cor) => {
    x.fillStyle = cor
    cx = Math.round(cx * 2); cy = Math.round(cy * 2); r *= 2
    for (let j = Math.floor(-r); j <= r; j++) { const m = r * r - (j + 0.5) ** 2; if (m > 0) { const l = Math.round(Math.sqrt(m)); x.fillRect(cx - l, cy + j, l * 2, 1) } }
    return p
  }
  p.linha = (x0, y0, x1, y1, cor, g = 1) => {
    ;[x0, y0, x1, y1, g] = [x0, y0, x1, y1, g].map((v) => v * 2)
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1
    x.fillStyle = cor
    for (let i = 0; i <= n; i++) x.fillRect(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), g, g)
    return p
  }
  p.luz = (a, b, l, k, cor) => {
    p.e ||= tela(w * 2, h * 2)
    const y = p.e.getContext('2d')
    y.fillStyle = cor
    y.fillRect(Math.round(a * 2), Math.round(b * 2), Math.round(l * 2), Math.round(k * 2))
    return p
  }
  // cada pixel opaco passa por fn(x, y, [r,g,b]) e pode mudar de cor
  p.tinge = (fn) => {
    const im = x.getImageData(0, 0, c.width, c.height), d = im.data
    for (let j = 0, o = 0; j < c.height; j++) for (let i = 0; i < c.width; i++, o += 4) if (d[o + 3]) { const n = fn(i, j, [d[o], d[o + 1], d[o + 2]]); if (n) { d[o] = n[0]; d[o + 1] = n[1]; d[o + 2] = n[2] } }
    x.putImageData(im, 0, 0)
    return p
  }
  return p
}
const CLARO = [255, 236, 176], ESCURO = [26, 32, 84]
const puxa = (c, alvo, k) => c.map((v, i) => v + (alvo[i] - v) * k)
// volume: a luz vem da esquerda e de cima; degraus com trama, como em pixel art
const volume = (p, forca) => {
  const w = p.c.width, h = p.c.height, a = p.x.getImageData(0, 0, w, h).data
  const op = (i, j) => a[(j * w + i) * 4 + 3] > 0, L = new Float32Array(w * h), V = new Float32Array(w * h)
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (op(i, j)) { let f = i; while (f < w && op(f, j)) f++; for (let k = i; k < f; k++) L[j * w + k] = 1 - (2 * (k - i + 0.5)) / (f - i); i = f }
  for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) if (op(i, j)) { let f = j; while (f < h && op(i, f)) f++; for (let k = j; k < f; k++) V[k * w + i] = 1 - (2 * (k - j + 0.5)) / (f - j); j = f }
  return p.tinge((i, j, c) => {
    const s = L[j * w + i] * 0.62 + V[j * w + i] * 0.38
    const n = Math.floor(s * 3 + trama(i, j) * 0.8) / 3
    return n > 0 ? puxa(c, CLARO, n * forca * Math.min(1, 0.3 + (c[0] + c[1] + c[2]) / 420)) : puxa(c, ESCURO, -n * forca * 1.25)
  })
}
// acabamento: contorno na cor do próprio desenho, fio de sol à esquerda, silhueta para a sombra e parte que acende
const acaba = (p, forca = 0.3) => {
  if (forca) volume(p, forca)
  const w = p.c.width + 2, h = p.c.height + 2, s = tela(w, h), x = lapis(s)
  x.drawImage(p.c, 1, 1)
  const im = x.getImageData(0, 0, w, h), d = im.data, src = d.slice(), sol = tela(w, h), xs = sol.getContext('2d'), sil = tela(w, h), xl = sil.getContext('2d')
  const op = (i, j) => i >= 0 && j >= 0 && i < w && j < h && src[(j * w + i) * 4 + 3] > 0
  xs.fillStyle = '#ffd9a0'
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const o = (j * w + i) * 4
    if (op(i, j)) {
      if (!op(i - 1, j) || (!op(i - 2, j) && (i + j) % 2)) xs.fillRect(i, j, 1, 1)
      continue
    }
    for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) if (op(i + a, j + b)) {
      const q = ((j + b) * w + i + a) * 4, c = puxa([src[q], src[q + 1], src[q + 2]], [16, 22, 46], 0.74)
      d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255
      break
    }
  }
  x.putImageData(im, 0, 0)
  xl.drawImage(s, 0, 0)
  xl.globalCompositeOperation = 'source-in'
  xl.fillStyle = '#1b2458'
  xl.fillRect(0, 0, w, h)
  if (p.e) { s.e = tela(w, h); s.e.getContext('2d').drawImage(p.e, 1, 1) }
  return Object.assign(s, { sol, sil })
}
const vira = (c) => { const s = tela(c.width, c.height), x = s.getContext('2d'); x.scale(-1, 1); x.drawImage(c, -c.width, 0); return s }
// espelhar o desenho não muda o lado do sol
const espelha = (p) => { const q = caneta(p.c.width / 2, p.c.height / 2); q.x.drawImage(vira(p.c), 0, 0); return q }
// grade de letras em 1x, ampliada arredondando as quinas (Scale2x)
const amplia = (linhas, cores, w, h, ox = 0, oy = 0) => {
  const p = caneta(w, h), m = Array.from({ length: h }, (_, j) => Array.from({ length: w }, (_, i) => cores[linhas[j - oy]?.[i - ox]] || 0)), v = (i, j) => m[j]?.[i] || 0
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const e = v(i, j), b = v(i, j - 1), d = v(i - 1, j), f = v(i + 1, j), k = v(i, j + 1)
    const q = b !== k && d !== f ? [d === b ? d : e, b === f ? f : e, d === k ? d : e, k === f ? f : e] : [e, e, e, e]
    q.forEach((c, n) => c && p.f(i * 2 + (n % 2), j * 2 + (n >> 1), 1, 1, c))
  }
  return p
}
const letras = (p, linhas, cor, ox, oy, k = 1) => { linhas.forEach((l, j) => [...l].forEach((c, i) => c !== '.' && p.f(ox + i * k, oy + j * k, k, k, cor))); return p }
const dobra = (meia) => meia.map((l) => l + [...l].reverse().join(''))
const LETRA = { A: ['.#.', '#.#', '###', '#.#', '#.#'], D: ['##.', '#.#', '#.#', '#.#', '##.'], L: ['#..', '#..', '#..', '#..', '###'], O: ['###', '#.#', '#.#', '#.#', '###'], C: ['###', '#..', '#..', '#..', '###'], F: ['###', '#..', '##.', '#..', '#..'], E: ['###', '#..', '##.', '#..', '###'], M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'], N: ['#..#', '##.#', '#.##', '#..#', '#..#'], S: ['###', '#..', '###', '..#', '###'], T: ['###', '.#.', '.#.', '.#.', '.#.'], R: ['##.', '#.#', '##.', '#.#', '#.#'], U: ['#.#', '#.#', '#.#', '#.#', '###'], V: ['#.#', '#.#', '#.#', '#.#', '.#.'], P: ['##.', '#.#', '##.', '#..', '#..'], J: ['..#', '..#', '..#', '#.#', '###'], B: ['##.', '#.#', '##.', '#.#', '##.'], 'Ç': ['###', '#..', '#..', '#..', '###', '.#.'], 'Ã': ['###', '...', '.#.', '#.#', '###', '#.#', '#.#'] }
export const escreve = (p, texto, cor, x, y, k = 1) => {
  for (const l of texto) {
    const g = LETRA[l]
    if (g) letras(p, g, cor, x, y - (g.length === 7 ? 2 * k : 0), k)
    x += ((g ? g[0].length : 2) + 1) * k
  }
  return p
}

/* ---------- gente ---------- */
const CABELO = ['......hh', '...hhhhH', '..hhHhhh', '.hhhhhHh', '.hHhhhhh']
const CORPO = ['...nnnnN', '..nnnnnN', '.nNnnnnn', '.ssnnnnn', '...jjjjj', '...jjjjJ', '...jjjJ.', '...ooo..']
const FRENTE = [...CABELO, '.hhssssh', '.hssssss', '.hgggggg', '.sgwewgg', '.ssggggs', '..bbsssS', '..bbbbbb', '...bbbbb', '....bbbb', ...CORPO]
const COSTAS = [...CABELO, '.hhhhhhh', '.hhHhhhh', '.hhhhhHh', '.shhhhhh', '.shhHhhh', '..hhhhhh', '...hhhhh', '....ssss', '....ssss', ...CORPO]
const LADO = ['.....hhhhh......', '...hhhHhhhhh....', '..hhHhhhhHhhh...', '..hhhhhHhhhhh...', '..hhhhhhhhHhh...', '..sssshhhhhhh...', '..ssssshhhhhh...', '..ggggggghhhh...', '..gwegsssshh....', '..ggggsSssh.....', '.sssssbbbss.....', '..bbbbbbbb......', '..bbbbbb........', '...bbbbb........', '....nnnnnn......', '....nnNNnnn.....', '....nnNNnnn.....', '....nnssnn......', '....jjjjjj......', '....jjjjjj......', '....jjjJJ.......', '...ooooo........']
const passoLado = [...LADO.slice(0, 17), '....nnnssn......', '....jjjjjj......', '...jjjjjjj......', '..jjj..JJJ......', '..oo....ooo.....']
const passoReto = (l) => {
  const q = [...l], v = (s, novo) => novo + s.slice(8)
  q[19] = v(q[19], '...jjjjJ')
  q[20] = v(q[20], '...ooo..')
  q[21] = v(q[21], '........')
  q[17] = v(q[17], '..snnnnn')
  return q
}
// rosto em tamanho final: olhos, óculos e boca são finos demais para a grade
const rosto = (p, dir, c, pisca) => {
  const olho = (x, y) => (pisca ? p.f(x, y + 2, 3, 1, c.e) : p.f(x, y, 2, 4, c.e).f(x, y, 1, 1, '#ffffff'))
  if (dir === 'b') {
    p.f(4, 17, 24, 7, c.s)
    if (c.oculos) for (const x of [5, 18]) {
      p.f(x, 17, 9, 7, c.g).f(x + 1, 18, 7, 5, mistura(c.s, '#ffffff', 0.45)).f(x + 1, 18, 2, 1, '#ffffff').f(x + 1, 19, 1, 1, '#ffffff')
      olho(x + 4, 19)
      p.f(x + 1, 15, 6, 1, c.h)
    } else { olho(9, 18); olho(21, 18); p.f(8, 16, 4, 1, c.h).f(20, 16, 4, 1, c.h).f(6, 23, 3, 2, mistura(c.s, '#ff6a6a', 0.35)).f(23, 23, 3, 2, mistura(c.s, '#ff6a6a', 0.35)).f(13, 27, 6, 1, c.S).f(14, 28, 4, 1, c.S) }
    if (c.oculos) p.f(14, 19, 4, 1, c.g).f(2, 18, 3, 1, c.g).f(27, 18, 3, 1, c.g)
    p.f(15, 22, 2, 3, c.S).f(15, 22, 1, 1, c.s)
    if (c.barba) p.f(11, 26, 10, 2, c.b).f(12, 28, 8, 2, '#ffffff').f(12, 30, 8, 1, '#b5605a')
    p.f(11, 32, 4, 2, c.N).f(17, 32, 4, 2, c.N).f(14, 33, 4, 1, c.S).f(16, 35, 1, 1, c.N).f(16, 38, 1, 1, c.N)
  } else if (dir === 'e') {
    p.f(4, 17, 13, 7, c.s)
    if (c.oculos) p.f(4, 17, 8, 7, c.g).f(5, 18, 6, 5, mistura(c.s, '#ffffff', 0.45)).f(5, 18, 1, 2, '#ffffff').f(12, 19, 9, 1, c.g)
    olho(7, c.oculos ? 19 : 18)
    p.f(5, 15, 6, 1, c.h).f(2, 22, 2, 2, c.s).f(17, 20, 3, 4, c.S).f(18, 21, 1, 2, c.s)
    if (!c.barba) p.f(6, 27, 4, 1, c.S).f(9, 23, 3, 2, mistura(c.s, '#ff6a6a', 0.35))
    else p.f(6, 28, 3, 1, '#ffffff')
  }
  return p
}
const cachos = (p, c) => {
  const h = rgb(c.h).join(), H = rgb(c.H), S = rgb(mistura(c.h, '#0b0a18', 0.4))
  return p.tinge((i, j, k) => {
    if (k.join() !== h) return null
    const u = (i + (Math.floor(j / 4) % 2) * 3) % 6, v = j % 4
    return (u === 1 && v === 1) || (u === 2 && v === 0) || (u === 3 && v === 0) ? H : (u === 4 && v > 1) || (u === 3 && v === 3) ? S : null
  })
}
export const gente = (cores, chapeu) => {
  const f = (l, dir, pisca) => {
    const p = rosto(cachos(amplia(l, cores, 16, 24, 0, 2), cores), dir, cores, pisca)
    chapeu?.(p, dir)
    return p
  }
  const quadros = (a, b, c) => [a, b, a, c].map((q) => acaba(q, 0.32))
  const reto = (m, d) => { const l = dobra(m), q = l.map((s) => s), r = passoReto(l), v = r.map((s, i) => (i > 16 ? [...s].reverse().join('') : s)); return quadros(f(q, d), f(r, d), f(v, d)) }
  const e = f(LADO, 'e'), ep = f(passoLado, 'e'), lado = quadros(e, ep, ep)
  const s = { b: reto(FRENTE, 'b'), c: reto(COSTAS, 'c'), e: lado, d: quadros(espelha(e), espelha(ep), espelha(ep)) }
  s.pisca = { b: acaba(f(dobra(FRENTE), 'b', 1), 0.32) }
  return s
}
const PELE = { s: '#f2b88c', S: '#c9805a' }
const semBarba = (pele) => ({ ...pele, b: pele.s, g: pele.s, w: pele.s, e: '#1b1f2b', m: pele.s })
export const LUIS = { ...PELE, barba: 1, oculos: 1, h: '#33211d', H: '#7a5442', b: '#3c2822', g: '#10131c', w: '#ffffff', e: '#1b1f2b', m: '#3c2822', n: '#27406b', N: '#4a72b3', j: '#4f86cf', J: '#2f5b9c', o: '#7a4a2c' }

/* ---------- bichos ---------- */
const PELO = { k: '#33353f', K: '#50535f', w: '#ffffff', y: '#c8e05a', p: '#f29bb0' }
const GATO_E = ['..k..k..........', '..kkkk.......kk.', '.kkkkkk.......k.', '.kykkkk......kk.', '.wwkkkkkKKkkkk..', '.pwwwkkkkkkkkk..', '...wwkkkkkkkkk..', '...wwkkkkkkkk...', '...wwwwwwwwkk...']
const GATO_B = ['...k....', '...kk...', '...kkkkk', '...kkkkk', '...kykkw', '...kkkww', '...wwwwp', '....wwww', '....kwww', '....kkww', '....kkww', '....ww..']
const GATO_C = ['...k....', '...kk...', '...kkkkk', '...kkKkk', '...kkkkk', '....kkkk', '....kKkk', '....kkkk', '....kkkk', '....kkkk', '....kkkk', '....ww..']
export const gato = () => {
  const lado = (pes) => {
    const p = amplia([...GATO_E, ...pes], PELO, 16, 14, 0, 2)
    return p.f(4, 10, 2, 2, '#d8f25a').f(5, 10, 1, 2, '#11141d').f(0, 14, 2, 1, '#f29bb0').f(5, 5, 1, 2, '#f29bb0').f(11, 5, 1, 2, '#f29bb0')
  }
  const reto = (m, cauda) => [0, 1].map((k) => {
    const p = amplia(dobra(m), PELO, 16, 14, 0, 1 + k)
    if (cauda) p.f(k ? 17 : 14, 11, 3, 14, '#50535f').f(k ? 17 : 14, 9, 3, 3, '#6b6f7e')
    else { const y = 2 * k; p.f(9, 10 + y, 3, 3, '#d8f25a').f(20, 10 + y, 3, 3, '#d8f25a').f(10, 10 + y, 1, 3, '#11141d').f(21, 10 + y, 1, 3, '#11141d').f(15, 14 + y, 2, 1, '#f29bb0').f(4, 14 + y, 3, 1, '#c8cede').f(25, 14 + y, 3, 1, '#c8cede') }
    if (k) p.x.clearRect(8, 26, 8, 2)
    return p
  })
  const a = lado(['...k.k....k.k...', '...w.w....w.w...']), b = lado(['..k...k..k...k..', '..w...w..w...w..']), q = (x, y) => [x, y, x, y].map((v) => acaba(v, 0.3)), quatro = ([x, y]) => [x, y, x, espelha(y)].map((v) => acaba(v, 0.3))
  return { b: quatro(reto(GATO_B)), c: quatro(reto(GATO_C, 1)), e: q(a, b), d: q(espelha(a), espelha(b)) }
}
export const galinha = () => {
  const g = (pes, bica) => amplia(bica
    ? ['', '', '........w.', '...wwwwww.', '..wwwwwww.', '.rwwwWWw..', '.kwwwwww..', 'owr.......', pes]
    : ['..rr......', '..www.....', '.owkw...w.', '..www..ww.', '..rwwwwww.', '...wwWWww.', '...wwwww..', '....o.o...', pes], { r: '#e2453c', w: '#fff8ea', W: '#cfd3e2', k: '#1b1f2b', o: '#f2a02e' }, 12, 11, 1, 1)
  const l = [g('....o.o...'), g('...o...o..'), g('....o.o...', 1)]
  return { e: l.map((p) => acaba(p, 0.28)), d: l.map((p) => acaba(espelha(p), 0.28)) }
}
export const luna = () => {
  const l = [0, 1].map((k) => {
    const c = { d: '#b56b41', D: '#8a4f2f', k: '#1b1f2b' }
    const p = amplia(['..dddd................', '.dddddD...............', 'kdddDDD..............d', '.ddd.DDddddddddddddddd', '.....ddddddddddddddd..', '.....dDDDddddddDDdd...', '......dd........dd....', '......d..........d....'], c, 26, 20, 1, 9)
    p.f(7, 20, 2, 3, '#1b1f2b').f(7, 20, 1, 1, '#ffffff')
    // asas em penas
    const pena = (x, y, l, dy, cor) => { for (let i = 0; i < l; i++) p.f(x + i, y + Math.round((i / l) * dy), 1, 5 - Math.floor((i / l) * 2), cor) }
    for (let i = 0; i < 4; i++) k ? pena(17 + i * 2, 21 - i, 16 - i * 2, -17 + i * 4, i % 2 ? '#ffffff' : '#d5e2f0') : pena(18 + i, 24 - i * 2, 15 - i, 7 - i * 2, i % 2 ? '#ffffff' : '#d5e2f0')
    p.f(7, 11, 7, 1, '#ffe98a').f(5, 12, 2, 1, '#ffd84d').f(14, 12, 2, 1, '#ffd84d').f(7, 13, 7, 1, '#e8a91c')
    p.luz(3.5, 5.5, 3.5, 0.5, '#ffe98a').luz(3.5, 6.5, 3.5, 0.5, '#ffd84d')
    return p
  })
  return { e: l.map((p) => acaba(p, 0.25)), d: l.map((p) => { const q = espelha(p); q.e = vira(p.e); return acaba(q, 0.25) }) }
}
export const moto = () => {
  const p = caneta(46, 34), pneu = '#20242e', aro = '#9aa7b8', q = '#2f3646'
  for (const x of [9, 36]) {
    p.disco(x, 24, 8.5, pneu).disco(x, 24, 6.5, aro).disco(x, 24, 5.8, '#2a3040')
    for (let i = 0; i < 8; i++) p.linha(x - 0.5, 23.5, x - 0.5 + Math.cos(i * 0.785 + 0.2) * 5.6, 23.5 + Math.sin(i * 0.785 + 0.2) * 5.6, '#7d899b', 0.5)
    p.disco(x, 24, 2.6, '#c3ccd8').disco(x, 24, 1.2, '#59657a')
    for (let i = 0; i < 26; i++) p.f(Math.round(x * 2 + Math.cos(i * 0.2417) * 16.4), Math.round(48 + Math.sin(i * 0.2417) * 16.4), 1, 1, '#4b5468')
  }
  p.linha(36, 23, 31, 7, '#dfe6ee', 1.5).linha(35, 23, 30, 7, '#8d99aa', 1).linha(9, 23, 21, 21, '#b5bfcc', 1.5).linha(12, 22, 20, 12, '#d84a3a', 1.5)
  p.r(17, 16, 12, 9, '#59657a').r(18, 17, 10, 7, '#7b879a')
  for (let i = 0; i < 6; i++) p.r(18.5, 17.5 + i, 9, 0.5, i % 2 ? '#a9b5c5' : '#4a5468')
  p.r(12, 21, 9, 2, '#c3ccd8').r(4, 18.5, 11, 2.5, '#dfe6ee').r(4, 20, 11, 1, '#8d99aa').r(3, 18.5, 1.5, 2.5, '#20242e')
  p.r(20, 9, 11, 7, q).r(23, 8, 8, 2, '#4b5468').r(21, 9.5, 8, 0.5, '#8794ad').r(28, 11, 6, 6, q).r(29, 12, 4, 0.5, '#6d7a92').r(22, 12, 7, 1, '#4c8df2').r(23, 13.5, 5, 0.5, '#a9c9ff')
  p.r(4, 10, 17, 3, '#1a1e28').r(4, 10, 17, 0.5, '#5b657a').r(2, 11, 6, 2, q).r(6, 9, 12, 1, '#3a4252').r(6, 9, 12, 0.5, '#6b768c')
  p.r(32, 13, 11, 1.5, q).r(32, 13, 11, 0.5, '#6b768c').r(30, 5, 2, 3, '#1d222c').r(27, 4, 5, 1.5, '#1d222c').r(34, 7, 3, 4, '#ffe9a8').r(34.5, 7.5, 1.5, 2, '#ffffff').r(33, 3, 1.5, 5, '#a9c9e6').r(1, 12, 2, 2, '#e2453c').r(26, 2, 3, 2, '#2a3040').r(26, 2, 2, 1, '#a9c9e6')
  p.luz(34, 7, 3, 4, '#ffe9a8').luz(1, 12, 2, 2, '#ff5a4a')
  return acaba(p, 0.2)
}

/* ---------- natureza ---------- */
const VERDES = [['#123f45', '#1b5f52', '#2a8259', '#48a661', '#82cb6c', '#c0e889'], ['#12403f', '#1f6a4c', '#36904f', '#5cb258', '#98d268', '#d3ee8c']]
const IPE = ['#5b2350', '#8c3568', '#c04f85', '#e573a0', '#f9a5bf', '#ffdbe2']
// copa feita de muitos tufos pequenos, cada um com seu lado de luz
export const arvore = (n, ipe) => {
  const p = caneta(34, 41), cor = ipe ? IPE : VERDES[n % 2]
  p.r(14.5, 30, 6, 11, '#6b4530').r(14.5, 30, 2, 11, '#a8764c').r(18, 30, 2.5, 11, '#452a24').r(12, 39.5, 11, 1.5, '#6b4530').r(12, 39.5, 5, 0.5, '#a8764c')
  for (let i = 0; i < 7; i++) p.f(30 + (i * 5) % 9, 64 + i * 2, 1, 3, '#452a24')
  const tufos = []
  for (const [x, y, r, q] of [[17, 22, 12.5, 46], [9, 21, 7.5, 18], [25, 21, 7.5, 18], [17, 13, 11, 40], [17, 7.5, 6.5, 18]]) for (let i = 0; i < q; i++) {
    const g = acaso(i, n * 7 + y) * 6.283, d = Math.sqrt(acaso(i + 50, n * 3 + x)) * r
    tufos.push([x + Math.cos(g) * d, y + Math.sin(g) * d * 0.92])
  }
  for (const [x, y] of [[17, 22], [17, 13]]) p.disco(x, y, 11, cor[1])
  tufos.sort((a, b) => a[1] - b[1] + (acaso(a[0], b[1]) - 0.5) * 5)
  for (const [x, y] of tufos.reverse()) {
    const s = ((17 - x) / 15) * 0.75 + ((18 - y) / 17) * 0.85, t = Math.max(0, Math.min(3, Math.floor(1.45 + s * 1.7 + acaso(x, y) * 0.9)))
    p.disco(x + 0.5, y + 0.7, 2.7, cor[Math.max(0, t - 1)]).disco(x, y, 2.4, cor[t]).disco(x - 0.6, y - 0.7, 1.3, cor[t + 1])
    if (acaso(y, x) > 0.45) p.f(Math.round(x * 2) - 2, Math.round(y * 2) - 3, 2, 1, cor[Math.min(5, t + 2)])
  }
  return acaba(p, 0)
}
export const matoAlto = () => [0, 1, 2].map((k) => {
  const c = tela(32, 32), x = c.getContext('2d')
  const folha = (a, b, h, inc, cor) => { x.fillStyle = cor; for (let i = 0; i < h; i++) x.fillRect(Math.round(a + inc * (i / h) ** 2), b - i, i > h * 0.6 ? 1 : 2, 1) }
  for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) {
    const a = i * 4 + (j % 2) * 2 - 2, b = 8 + j * 8 - 1, s = acaso(i, j + 3)
    folha(a, b, 7 + Math.floor(s * 5), (s - 0.5) * 6 + (k - 1) * 1.5, ['#1b5f52', '#2a8259', '#48a661', '#82cb6c'][Math.floor(s * 3.99)])
  }
  return c
})
export const flor = (cor, miolo = '#fff3b0') => [0, 1].map((k) => {
  const c = tela(32, 32), x = c.getContext('2d'), f = (a, b, l, h, q) => { x.fillStyle = q; x.fillRect(a, b, l, h) }
  for (const [a, b] of [[4, 6], [20, 2], [12, 17], [24, 20], [2, 23]]) {
    f(a + 2, b + 4, 1, 6, '#1f6a4c'); f(a + 3, b + 7, 3, 1, '#48a661'); f(a, b + 8, 2, 1, '#48a661')
    const u = a + k
    f(u + 1, b - 1, 3, 7, cor); f(u - 1, b + 1, 7, 3, cor); f(u, b, 5, 5, cor)
    f(u + 1, b + 5, 3, 1, mistura(cor, '#4a2a7a', 0.35)); f(u + 5, b + 2, 1, 2, mistura(cor, '#4a2a7a', 0.35)); f(u, b, 2, 1, '#ffffff'); f(u + 2, b + 2, 1, 1, miolo); f(u + 2, b + 1, 1, 1, miolo); f(u + 1, b + 2, 1, 1, miolo); f(u + 2, b + 3, 1, 1, mistura(miolo, '#b0601c', 0.5))
  }
  return c
})

/* ---------- construções ---------- */
// telhas uma a uma, com luz caindo da esquerda e sombra embaixo de cada fileira
const telhado = (p, x, y, w, h, [claro, meio, escuro]) => {
  x *= 2; y *= 2; w *= 2; h *= 2
  for (let j = 0; j < h; j++) {
    const d = Math.max(0, Math.round((1 - j / (h * 0.55)) * 14)), fila = Math.floor(j / 7), v = j % 7
    for (let i = d; i < w - d; i++) {
      const u = (i + (fila % 2) * 6) % 12, telha = Math.floor((i + (fila % 2) * 6) / 12), n = acaso(telha, fila * 3.1 + w)
      let c = mistura(meio, n > 0.5 ? claro : escuro, Math.abs(n - 0.5) * 0.55)
      if (v === 0) c = mistura(claro, '#ffffff', 0.18)
      else if (v === 6 || (u === 11 && v > 0)) c = escuro
      else if (v === 5 || u === 10) c = mistura(c, escuro, 0.45)
      else if (u === 0 && v < 4) c = claro
      if (j > h * 0.72 && trama(i, j) < (j / h - 0.72) * 1.6) c = mistura(c, escuro, 0.5)
      p.f(x + i, y + j, 1, 1, c)
    }
  }
  p.f(x + 12, y - 2, w - 24, 3, escuro).f(x + 12, y - 2, w - 24, 1, claro)
  p.f(x - 4, y + h - 7, w + 8, 7, mistura(escuro, '#101638', 0.25)).f(x - 4, y + h - 7, w + 8, 2, claro).f(x - 4, y + h - 5, w + 8, 1, meio)
}
const parede = (p, x, y, w, h, [cor, sombra, base], tabua = 0) => {
  p.r(x, y, w, h, cor)
  for (let j = 0; j < h * 2; j++) for (let i = 0; i < w * 2; i++) {
    const n = acaso(i + x, j)
    let c = null
    if (j < 16 && trama(i, j) < 1.05 - j / 15) c = mistura(cor, sombra, j < 6 ? 1 : 0.75)
    else if (n > 0.975) c = mistura(cor, sombra, 0.45)
    else if (n < 0.012) c = mistura(cor, '#ffffff', 0.4)
    if (tabua && i % tabua === 0) c = mistura(sombra, base, 0.5)
    else if (tabua && i % tabua === 1) c = mistura(cor, '#ffffff', 0.16)
    if (c) p.f(x * 2 + i, y * 2 + j, 1, 1, c)
  }
  // rodapé de pedra
  for (let i = 0; i < w * 2; i += 10) { const n = acaso(i, w); p.f(x * 2 + i, (y + h) * 2 - 11, 10, 11, mistura(base, n > 0.5 ? '#ffffff' : '#101638', n * 0.2)).f(x * 2 + i, (y + h) * 2 - 11, 9, 1, mistura(base, '#ffffff', 0.35)).f(x * 2 + i + 9, (y + h) * 2 - 11, 1, 11, mistura(base, '#101638', 0.4)).f(x * 2 + i, (y + h) * 2 - 1, 10, 1, mistura(base, '#101638', 0.45)) }
}
const QUENTE = '#ffd489'
const janela = (p, x, y, w, h, moldura = '#ffffff', vidro = '#8fd0f5', acende = QUENTE) => {
  p.r(x - 1, y - 1, w + 2, h + 2, mistura(moldura, '#27325c', 0.6)).r(x - 0.5, y - 0.5, w + 1, h + 1, moldura).r(x + 1, y + 1, w - 2, h - 2, vidro)
  const a = (x + 1) * 2, b = (y + 1) * 2, l = (w - 2) * 2, k = (h - 2) * 2
  for (let j = 0; j < k; j++) for (let i = 0; i < l; i++) { const d = (i + j) % 26; if (d < 5 || d === 7) p.f(a + i, b + j, 1, 1, mistura(vidro, '#ffffff', 0.55)); else if (j < 3) p.f(a + i, b + j, 1, 1, mistura(vidro, '#1b2a55', 0.4)); else if (trama(i, j) < j / k - 0.35) p.f(a + i, b + j, 1, 1, mistura(vidro, '#ffffff', 0.2)) }
  p.r(x - 1.5, y + h, w + 3, 1.5, moldura).r(x - 1.5, y + h + 1, w + 3, 0.5, mistura(moldura, '#27325c', 0.5))
  if (acende) p.luz(x + 1, y + 1, w - 2, h - 2, acende)
  return p
}
const travessa = (p, x, y, w, h, cor = '#ffffff') => p.r(x + w / 2 - 0.5, y, 1, h, cor).r(x, y + h / 2 - 0.5, w, 1, cor)
const jardineira = (p, x, y, w, cores) => {
  p.r(x, y, w, 3, '#8a5a3a').r(x, y, w, 0.5, '#c48a5a').r(x, y + 2.5, w, 0.5, '#5b3a2a')
  for (let i = 0; i < w * 2; i += 2) p.f(x * 2 + i, y * 2 - 2 - (i % 4), 2, 3 + (i % 4), i % 6 ? '#48a661' : '#2a8259')
  for (let i = 1; i < w * 2 - 2; i += 5) p.f(x * 2 + i, y * 2 - 5 + (i % 3), 3, 3, cores[i % cores.length]).f(x * 2 + i, y * 2 - 5 + (i % 3), 1, 1, '#ffffff')
}
const porta = (p, x, y, cor, luz) => {
  const e = mistura(cor, '#101638', 0.45)
  p.r(x - 1, y - 1, 18, 23, '#e8e2f2').r(x - 1, y - 1, 18, 1, '#ffffff').r(x, y, 16, 22, e).r(x + 1, y + 1, 14, 21, cor).r(x + 1, y + 1, 14, 1, luz).r(x + 1, y + 1, 0.5, 20, luz)
  p.r(x + 3, y + 4, 10, 8, e).r(x + 3.5, y + 4.5, 9, 7, '#bfe6ff').r(x + 3.5, y + 4.5, 9, 1, '#7db4dd').r(x + 4, y + 6, 1.5, 4, '#ffffff').r(x + 7.5, y + 4.5, 1, 7, e)
  p.r(x + 3, y + 14, 10, 5, e).r(x + 3.5, y + 14.5, 9.5, 4.5, mistura(cor, luz, 0.25)).r(x + 12.5, y + 12.5, 1.5, 2, '#ffd84d').r(x + 12.5, y + 12.5, 0.5, 0.5, '#ffffff')
  p.r(x - 1, y + 21, 18, 1, '#b8bccb').r(x - 1, y + 21, 18, 0.5, '#ffffff')
  p.luz(x + 3.5, y + 4.5, 4, 7, QUENTE).luz(x + 8.5, y + 4.5, 4, 7, QUENTE)
}
const placa = (p, x, y, w, h, cor) => p.r(x - 1, y - 1, w + 2, h + 2, mistura(cor, '#101638', 0.7)).r(x, y, w, h, cor).r(x, y, w, 0.5, mistura(cor, '#ffffff', 0.5)).r(x, y + h - 0.5, w, 0.5, mistura(cor, '#101638', 0.35))
const hera = (p, x, y, h, n) => { for (let i = 0; i < h * 3; i++) { const a = x * 2 + (acaso(i, n) - 0.5) * 9, b = y * 2 + (i / 3) * 2, s = acaso(i, n + 5); p.f(Math.round(a), Math.round(b), 3, 3, ['#1b5f52', '#2a8259', '#48a661'][Math.floor(s * 3)]).f(Math.round(a), Math.round(b), 1, 1, '#82cb6c') } }

export const salao = () => {
  const p = caneta(100, 80)
  parede(p, 4, 40, 92, 40, ['#f1ebff', '#b7a6e0', '#8f7ccb'])
  telhado(p, 2, 6, 96, 38, ['#b98bff', '#8b45f2', '#5422a6'])
  p.r(76, 1, 9, 12, '#b9654a').r(76, 1, 2, 12, '#e08d6a').r(75, 0, 11, 2.5, '#7a3d32').r(77, 6, 5, 0.5, '#7a3d32').r(79, 9, 5, 0.5, '#7a3d32')
  porta(p, 34, 58, '#6d35d8', '#a77bff')
  janela(p, 56, 52, 34, 17, '#ffffff', '#a8dcf8')
  // quem está sendo atendido
  for (const [x, pele, cab, roupa] of [[66, '#f2b88c', '#5e3022', '#6d35d8'], [79, '#c98a62', '#22222c', '#2fb98a']]) p.disco(x + 2, 60, 2.8, pele).r(x - 1, 55.5, 6, 3, cab).r(x - 1.5, 57, 1.5, 4, cab).r(x - 1.5, 63, 7, 5, roupa).r(x - 1.5, 63, 7, 0.5, mistura(roupa, '#ffffff', 0.4)).r(x + 0.5, 60, 0.5, 1, '#1b1f2b').r(x + 3, 60, 0.5, 1, '#1b1f2b')
  // toldo
  for (let i = 0; i < 36; i++) { const c = Math.floor(i / 4.5) % 2 ? '#ffffff' : '#d6f24a', b = i % 4.5 > 0.4 && i % 4.5 < 4 ? 1 : 0; p.r(55 + i, 46, 1, 6 + b, c).r(55 + i, 46, 1, 0.5, '#ffffff').r(55 + i, 50.5, 1, 1.5 + b, mistura(c, '#4a3a90', 0.25)) }
  p.r(20.5, 51, 8, 2, '#e8eef5').r(20.5, 69, 8, 2, '#98a4b6').r(22, 53, 5, 16, '#ffffff')
  for (let j = 0; j < 32; j++) for (let i = 0; i < 10; i++) { const k = (i + j) % 12; if (k < 3) p.f(44 + i, 106 + j, 1, 1, '#e2453c'); else if (k > 5 && k < 9) p.f(44 + i, 106 + j, 1, 1, '#3472dd') }
  p.r(23, 53, 0.5, 16, '#ffffff').luz(22, 53, 5, 16, '#ffffff')
  janela(p, 8, 53, 10, 13); travessa(p, 8, 53, 10, 13); jardineira(p, 7, 68, 12, ['#ff8fb0', '#ffd84d', '#ffffff'])
  placa(p, 36, 14, 28, 27, '#8b45f2')
  p.r(36, 14, 28, 6, '#5f24b8').r(36, 14, 28, 0.5, '#b98bff').r(41, 10, 3, 7, '#d6f24a').r(41, 10, 1, 7, '#f3ffa8').r(56, 10, 3, 7, '#d6f24a').r(56, 10, 1, 7, '#f3ffa8').r(39, 22, 22, 16, '#1b1430').linha(44, 30, 48, 34, '#d6f24a', 2).linha(48, 34, 56, 26, '#d6f24a', 2)
  p.e.getContext('2d').drawImage(p.c, 78, 44, 44, 32, 78, 44, 44, 32)
  return acaba(p, 0.1)
}
export const granja = () => {
  const p = caneta(84, 80)
  parede(p, 4, 40, 76, 40, ['#d9543f', '#8f2e2c', '#8a6a5c'], 8)
  telhado(p, 2, 8, 80, 36, ['#ffd98c', '#f0a63a', '#a65c1a'])
  porta(p, 34, 58, '#f6ead2', '#ffffff')
  p.linha(36, 72, 47, 77, '#d9543f').linha(47, 72, 36, 77, '#d9543f')
  for (const x of [12, 58]) {
    janela(p, x, 54, 14, 12, '#f6ead2', '#4a3040')
    p.r(x + 1, 61.5, 12, 3.5, '#f2b93a')
    for (let i = 0; i < 22; i += 2) p.f(x * 2 + 2 + i, 122 - (i % 5), 1, 5, i % 4 ? '#ffe28a' : '#b97a1c')
    for (const [a, c] of [[4, '#fff8ea'], [7.5, '#f0cfa8'], [10.5, '#fff8ea']]) p.disco(x + a, 61, 1.9, c).r(x + a - 1, 60, 0.5, 0.5, '#ffffff')
  }
  p.disco(42, 29, 11.4, '#5b3418').disco(42, 22, 9, '#5b3418').disco(42, 29, 10.4, '#f3d7b0').disco(42, 22, 8, '#f3d7b0').disco(41, 28, 9.3, '#fff3dc').disco(41, 21.5, 7, '#fff3dc').disco(38.5, 20, 2.2, '#ffffff')
  p.r(36, 31, 3.5, 5, '#2a3b52').r(40.5, 28, 3.5, 8, '#2a3b52').r(45, 25, 3.5, 11, '#2fb98a').r(36, 31, 1, 5, '#5b7396').r(40.5, 28, 1, 8, '#5b7396').r(45, 25, 1, 11, '#7be3bd')
  return acaba(p, 0.1)
}
const ARCO = ['#e2453c', '#f28a2e', '#ffd84d', '#7ccf4b', '#2fb98a', '#38b6e8', '#4c6df2', '#8b45f2', '#e04fae']
export const fliperama = () => {
  const p = caneta(100, 84)
  parede(p, 4, 38, 92, 46, ['#2d3870', '#171e44', '#3a4170'], 23)
  p.r(2, 28, 96, 14, '#3b4788').r(2, 28, 96, 1, '#8794e0').r(2, 29, 96, 1, '#5563b0').r(2, 40, 96, 2, '#171e44')
  for (let i = 0; i < 12; i++) { const c = ARCO[i % 9]; p.disco(8 + i * 8 - 0.5, 35, 2.4, mistura(c, '#101638', 0.5)).disco(8 + i * 8 - 0.5, 35, 1.8, c).r(6.5 + i * 8, 34, 0.5, 0.5, '#ffffff').luz(6 + i * 8, 33.5, 3, 3, c) }
  porta(p, 34, 62, '#e04fae', '#ff93d2')
  for (const [a, b, l, h] of [[32, 59.5, 20, 1], [32, 59.5, 1, 22], [51, 59.5, 1, 22]]) p.r(a, b, l, h, '#ff7ad0').luz(a, b, l, h, '#ff7ad0')
  janela(p, 58, 50, 34, 22, '#6675c4', '#10152e', null)
  for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const c = ARCO[(i * 2 + j * 4) % 9]; p.r(60 + i * 5, 52 + j * 4.5, 4.5, 4, c).r(60 + i * 5, 52 + j * 4.5, 4.5, 0.5, mistura(c, '#ffffff', 0.6)).r(60 + i * 5, 55.5 + j * 4.5, 4.5, 0.5, mistura(c, '#101638', 0.4)).luz(60 + i * 5, 52 + j * 4.5, 4.5, 4, c) }
  // máquina
  p.r(9, 50, 18, 28, '#7a5a10').r(10, 50.5, 16, 27.5, '#ffd84d').r(10, 50.5, 1, 27, '#fff0a8').r(24.5, 50.5, 1.5, 27.5, '#d49a1c').r(10, 50.5, 16, 5, '#e2453c').r(12, 57, 12, 9, '#0c1024').r(10, 68, 16, 3, '#c98f1c').r(10, 68, 16, 0.5, '#ffe98a').r(13, 65.5, 1, 3, '#16202e').disco(13.5, 65.5, 1.4, '#e2453c').disco(20, 69, 0.9, '#ffffff').disco(23, 69, 0.9, '#38b6e8').r(15, 73, 6, 3, '#8a6212')
  p.r(14, 59, 2.5, 2.5, '#2fe0a0').r(19.5, 61, 2.5, 2.5, '#ff5fc0').r(17, 63.5, 3, 1, '#ffd84d').r(12.5, 52, 11, 0.5, '#ffd0c0').r(14, 53.5, 8, 0.5, '#ffd0c0')
  p.luz(12, 57, 12, 9, '#1d3a5c').luz(14, 59, 2.5, 2.5, '#2fe0a0').luz(19.5, 61, 2.5, 2.5, '#ff5fc0').luz(10, 50.5, 16, 5, '#ff6a5a')
  const cx = 100, cy = 38, E = p.e.getContext('2d')
  p.disco(50, 19, 18.8, '#141a35')
  for (let j = -37; j <= 37; j++) for (let i = -37; i <= 37; i++) {
    const d = Math.hypot(i + 0.5, j + 0.5)
    if (d > 35.6) continue
    const g = ((Math.atan2(j + 0.5, i + 0.5) / 6.2832 + 1) % 1) * 9, k = ARCO[Math.floor(g)], junta = (g % 1) * d * 0.7 < 0.9
    const c = d > 33 ? '#f4f6ff' : d > 31.6 || junta ? '#141a35' : d > 24 ? mistura(k, '#ffffff', 0.22) : d > 22.8 ? mistura(k, '#141a35', 0.35) : k
    p.f(cx + i, cy + j, 1, 1, c)
    if (d > 15) { E.fillStyle = c; E.fillRect(cx + i, cy + j, 1, 1) }
  }
  p.disco(50, 19, 7.6, '#f4f6ff').disco(50, 19, 6.6, '#1d2549')
  letras(p, ['.####.', '##..##', '....##', '...##.', '..##..', '......', '..##..', '..##..'], '#ffffff', 97, 34)
  return acaba(p, 0.08)
}
export const observatorio = () => {
  const p = caneta(100, 100)
  parede(p, 4, 60, 92, 40, ['#dfe6f3', '#93a4c6', '#7c8bb0'])
  for (let j = 0; j < 5; j++) for (let i = 0; i < 12; i++) if (acaso(i, j + 9) > 0.45) { const a = 12 + i * 15 + (j % 2) * 7, b = 142 + j * 8; p.f(a, b, 12, 6, mistura('#dfe6f3', acaso(j, i) > 0.5 ? '#ffffff' : '#93a4c6', 0.35)).f(a, b + 6, 12, 1, '#a9b7d2').f(a + 12, b, 1, 6, '#a9b7d2') }
  p.r(0, 54, 100, 8, '#3f629c').r(0, 54, 100, 1, '#9dc0f5').r(0, 55, 100, 1, '#6a93d6').r(0, 60, 100, 2, '#223762')
  for (let i = 0; i < 100; i += 8) p.r(i + 2, 57, 4, 1.5, '#2c4a80')
  // cúpula com luz esférica
  const R = 72, tons = ['#234a9c', '#3468c8', '#4c8df2', '#7db1ff', '#b8d8ff']
  for (let j = 0; j < 84; j++) for (let i = -R; i < R; i++) {
    const y = (84 - j) / 84, x = (i + 0.5) / R, z = 1 - x * x - y * y
    if (z < 0) continue
    const l = -x * 0.62 + y * 0.5 + Math.sqrt(z) * 0.55, gomo = Math.abs(((Math.asin(Math.max(-1, Math.min(1, x / Math.sqrt(1 - y * y || 1)))) / 0.3927 + 8.5) % 1) - 0.5) < 0.035
    p.f(100 + i, 28 + j, 1, 1, tons[Math.max(0, Math.min(4, Math.floor(l * 4.3 + trama(i & 3, j) * 0.7 - 0.1) - (gomo ? 1 : 0)))])
  }
  p.r(43, 15, 15, 39, '#101a34').r(44.5, 16.5, 12, 37.5, '#0b1226').r(43, 15, 0.5, 39, '#7db1ff')
  for (const [x, y, k] of [[46, 34, 1], [53, 45, 1], [47, 47, 0.5], [54, 30, 0.5], [50, 50, 0.5], [46, 22, 0.5]]) p.r(x, y, k, k, '#ffffff').luz(x, y, k, k, '#ffffff')
  const tubo = (a0, a1, raio, cores) => {
    for (let j = 0; j < 112; j++) for (let i = 70; i < 196; i++) {
      const u = (i / 2 - 50) * 0.64 - (j / 2 - 42) * 0.77, v = (i / 2 - 50) * 0.77 + (j / 2 - 42) * 0.64
      if (u < a0 || u > a1 || Math.abs(v) > raio) continue
      const q = (v / raio + 1) / 2 + (trama(i, j) - 0.5) * 0.16
      p.f(i, j, 1, 1, cores[Math.max(0, Math.min(cores.length - 1, Math.floor(q * cores.length)))])
    }
  }
  const metal = ['#cfdaea', '#ffffff', '#e6edf6', '#c3cfe0', '#94a5c0', '#6d7f9e']
  tubo(-2, 41.5, 5.8, ['#101a34']); tubo(-1, 30, 5, metal); tubo(8, 10.5, 5.3, ['#ffe98a', '#ffd84d', '#f0a63a', '#a65c1a']); tubo(19, 20, 5.2, ['#6d7f9e'])
  tubo(28, 42.6, 8, ['#101a34']); tubo(29, 39.5, 7.2, ['#7ba3e0', '#a9c9ff', '#5c86cc', '#3f629c', '#2c4a80', '#1c3160']); tubo(39.5, 41.8, 6.4, ['#e8f7ff', '#b8e4ff', '#8fd0f5', '#5fa8dc'])
  porta(p, 34, 78, '#27406b', '#4c8df2')
  janela(p, 12, 72, 14, 13); travessa(p, 12, 72, 14, 13); janela(p, 58, 72, 12, 13); travessa(p, 58, 72, 12, 13)
  p.disco(84, 74, 9, '#2a3550').disco(84, 74, 8.2, '#dfe8f2').disco(84, 74, 6.6, '#5b6f94').disco(84, 74, 6, '#8fd0f5').disco(84, 72.5, 2, '#27406b').r(80.5, 75.5, 7, 3, '#27406b').linha(80, 73, 83, 70, '#ffffff', 1).linha(89, 80, 93, 85, '#2a3550', 4).linha(90, 81, 93, 84, '#d99a2c', 2)
  p.luz(79, 69, 10, 10, '#8fd0f5')
  p.e.getContext('2d').drawImage(p.c, 156, 136, 24, 24, 156, 136, 24, 24)
  hera(p, 95, 62, 28, 3)
  return acaba(p, 0.1)
}
export const cafe = () => {
  const p = caneta(54, 54)
  p.r(4, 18, 46, 34, '#5b3a2a').r(6, 20, 42, 13, '#3a2219')
  for (let i = 0; i < 4; i++) p.r(8 + i * 10, 23, 8, 0.5, '#8a5a3a')
  p.luz(6, 20, 42, 13, '#a8602c')
  p.r(10, 24, 7, 9, '#c3ccd8').r(10, 24, 1, 9, '#ffffff').r(11.5, 26.5, 4, 5, '#6b3d22').r(11.5, 26.5, 4, 1, '#a86a3c').r(20, 29, 5, 4, '#ffffff').r(24.5, 30, 2, 2, '#dfe8f2').r(21, 29, 3, 0.5, '#6b3d22').r(32, 26, 3, 7, '#e2453c').r(36, 27, 3, 6, '#f2a02e').r(40, 25, 3, 8, '#2fb98a').r(32, 26, 0.5, 7, '#ff9a8a').r(36, 27, 0.5, 6, '#ffd88a').r(40, 25, 0.5, 8, '#8af0cb').disco(29, 31.5, 1.5, '#d49a5c')
  p.r(2, 33, 50, 5, '#c98a4e').r(2, 33, 50, 1, '#f6cf98').r(2, 37, 50, 1.5, '#7b4d33')
  parede(p, 4, 38.5, 46, 14, ['#8a583a', '#4a2b20', '#5b3a2a'], 8)
  p.r(21, 41, 12, 7, '#2a3b34').r(21, 41, 12, 0.5, '#d49a5c').r(22.5, 43, 7, 0.5, '#dfe8f2').r(22.5, 45, 9, 0.5, '#9fc2b0')
  for (let i = 0; i < 104; i++) { const c = Math.floor(i / 12) % 2 ? '#ffffff' : '#2ac38b', u = i % 12, b = u > 0 && u < 11 ? (u > 2 && u < 9 ? 5 : 4) : 0; p.f(2 + i, 16, 1, 26 + b, c).f(2 + i, 16, 1, 2, mistura(c, '#ffffff', 0.6)); for (let j = 16; j < 26 + b; j++) if (trama(i, j) < (j - 14) / 24) p.f(2 + i, 16 + j, 1, 1, mistura(c, '#1b3a6a', 0.3)) }
  placa(p, 17, 0, 20, 14, '#fff3dc')
  p.r(21, 5, 9, 6, '#27406b').r(21, 5, 1, 6, '#4c72b0').r(30, 6, 2.5, 3.5, '#27406b').r(30, 7, 1.5, 1.5, '#fff3dc').r(20, 11.5, 11, 0.5, '#27406b').r(23, 1.5, 0.5, 2.5, '#9fb0c2').r(26, 1, 0.5, 3, '#9fb0c2')
  p.luz(17, 0, 20, 14, '#ffe2ac')
  p.e.getContext('2d').drawImage(p.c, 40, 4, 28, 20, 40, 4, 28, 20)
  return acaba(p, 0.1)
}
export const obra = () => {
  const p = caneta(96, 84), viga = (x, y, w, h) => { p.r(x, y, w, h, '#d99a4e'); w > h ? p.r(x, y, w, 0.5, '#ffd596').r(x, y + h - 1, w, 1, '#9a5f28') : p.r(x, y, 0.5, h, '#ffd596').r(x + w - 1, y, 1, h, '#9a5f28'); for (let i = 0; i < Math.max(w, h) - 4; i += 7) w > h ? p.r(x + i, y + 1.5, 4, 0.5, '#b97a34') : p.r(x + 1.5, y + i, 0.5, 4, '#b97a34') }
  // terreno revirado
  p.r(2, 72, 92, 10, '#a88765').r(2, 72, 92, 1, '#dcc09a')
  for (let i = 0; i < 150; i++) p.f(6 + Math.floor(acaso(i, 1) * 180), 147 + Math.floor(acaso(i, 2) * 15), 2, 1, i % 2 ? '#7f6248' : '#cdae86')
  // fundo escuro do prédio e paredes de tijolo pela metade
  p.r(8, 24, 80, 49, '#4a4358').r(8, 24, 80, 1, '#6b6480')
  for (let j = 0; j < 8; j++) for (let i = 0; i < 14; i++) {
    const a = 8 + i * 6 - (j % 2 ? 3 : 0), topo = [6, 7, 5, 4, 2, 2, 1, 1, 2, 3, 4, 6, 7, 6][i], b = 69 - j * 3.5
    if (j >= topo || a < 8 || a > 83) continue
    const n = acaso(i, j)
    p.r(a, b, 5.5, 3, mistura('#d9704f', n > 0.5 ? '#ffb08a' : '#8a3a2c', n * 0.3)).r(a, b, 5.5, 0.5, '#f59a78')
  }
  // andaime e guindaste
  for (const x of [5, 32, 60, 87]) viga(x, 20, 4, 54)
  viga(3, 58, 90, 4)
  p.linha(10, 57, 31, 47, '#a56b2d', 2)
  p.r(74, 1, 4, 20, '#e0a020').r(74, 1, 1, 20, '#ffe28a').r(40, 2, 48, 3, '#e0a020').r(40, 2, 48, 0.5, '#ffe28a').r(83, 5, 6, 5, '#7f8aa6').r(83, 5, 6, 0.5, '#c6cfde')
  for (let i = 0; i < 8; i++) p.r(42 + i * 4, 3, 1, 1.5, '#9a6a10')
  p.r(47, 5, 0.5, 10, '#2a3048').r(44, 14, 7, 4, '#d9704f').r(44, 14, 7, 0.5, '#ffb08a')
  // a placa grande, que se lê de longe
  placa(p, 3, 23, 90, 30, '#ffd84d')
  for (const y0 of [46, 98]) for (let j = 0; j < 8; j++) for (let i = 0; i < 180; i++) if ((i + 400 - j) % 18 < 9) p.f(6 + i, y0 + j, 1, 1, '#2a3048')
  escreve(p, 'EM CONSTRUÇÃO', '#16202e', 13, 62, 3)
  escreve(p, 'NOVO PROJETO EM BREVE', '#8a4a10', 9, 85, 2)
  // cavaletes, cones e balde na frente
  for (const x of [8, 66]) {
    p.r(x + 2, 71, 1.5, 10, '#8a5a3a').r(x + 17, 71, 1.5, 10, '#8a5a3a').r(x, 70, 21, 5, '#fff6ea').r(x, 74.5, 21, 0.5, '#b39d7e')
    for (let j = 0; j < 9; j++) for (let i = 0; i < 42; i++) if ((i + j) % 14 < 7) p.f(x * 2 + i, 140 + j, 1, 1, '#e2453c')
    p.r(x + 9, 66.5, 4, 3.5, '#ff9a2e').r(x + 9.5, 67, 1, 1, '#fff0b0')
    p.luz(x + 9, 66.5, 4, 3.5, '#ffb23c')
  }
  for (const x of [34, 57]) p.r(x, 80, 8, 1.5, '#c2521a').r(x + 1.5, 76, 5, 4, '#ff7a2e').r(x + 2.5, 72, 3, 4, '#ff7a2e').r(x + 3, 71, 2, 1, '#ff9a5a').r(x + 1.5, 76.5, 5, 1.5, '#ffffff').r(x + 2.5, 73, 0.5, 6, '#ffb27a')
  p.luz(3, 27, 90, 22, '#ffd98a')
  p.e.getContext('2d').drawImage(p.c, 12, 54, 170, 44, 12, 54, 170, 44)
  return acaba(p, 0.12)
}
export const letreiro = () => {
  const p = caneta(16, 18)
  p.r(7, 11, 3, 7, '#8a5a3a').r(7, 11, 1, 7, '#c48a5a').r(1, 2, 14, 10, '#d49a5c').r(1, 2, 14, 0.5, '#ffdca8').r(1, 11, 14, 1, '#8a5a3a').r(1, 6.5, 14, 0.5, '#a56b2d').r(3, 4, 9, 1, '#5b3a2a').r(3, 8.5, 7, 1, '#5b3a2a').r(1.5, 2.5, 0.5, 0.5, '#5b3a2a').r(14, 2.5, 0.5, 0.5, '#5b3a2a')
  return acaba(p, 0.12)
}
export const cerca = (e, d, c, b) => {
  const p = caneta(16, 19), v = (x, l) => { for (const y of [6, 11]) p.r(x, y, l, 3, '#efe3cd').r(x, y, l, 0.5, '#ffffff').r(x, y + 2, l, 1, '#b39d7e') }
  if (c) p.r(6, 0, 3.5, 9, '#d9c7a6').r(6, 0, 1, 9, '#fff8e8')
  if (e) v(0, 8)
  if (d) v(8, 8)
  if (b) p.r(6, 12, 3.5, 7, '#d9c7a6').r(6, 12, 1, 7, '#fff8e8')
  p.r(5, 3, 6, 14, '#7d6650').r(6, 2.5, 4, 1, '#ffffff').r(5.5, 3.5, 5, 13, '#fff8e8').r(9, 3.5, 1.5, 13, '#cdb893').r(5.5, 15, 5, 1.5, '#9db07a')
  return Object.assign(acaba(p, 0))
}
export const poste = () => {
  const p = caneta(14, 36)
  p.r(6, 11, 2.5, 23, '#33415e').r(6, 11, 0.5, 23, '#8397ba').r(5, 14, 4.5, 1, '#4b5d80').r(5, 28, 4.5, 1, '#4b5d80').r(3.5, 32, 7.5, 3, '#26324c').r(3.5, 32, 7.5, 0.5, '#6d80a4').r(3, 2, 8.5, 9, '#26324c').r(2, 1.5, 10.5, 1, '#4b5d80').r(5, 0, 4.5, 1.5, '#33415e').r(4, 3, 6.5, 7, '#ffe9a8').r(4.5, 3.5, 2.5, 4, '#ffffff').r(7, 3, 0.5, 7, '#c99a4c')
  p.luz(4, 3, 6.5, 7, '#fff0c0')
  return acaba(p, 0)
}
export const banco = () => {
  const p = caneta(28, 15)
  for (const y of [1, 3.5]) p.r(1, y, 26, 2, '#cf935a').r(1, y, 26, 0.5, '#ffd9a6').r(1, y + 1.5, 26, 0.5, '#8a5a3a')
  p.r(1, 7, 26, 3, '#b97a40').r(1, 7, 26, 0.5, '#f0c48c').r(1, 8.5, 26, 0.5, '#8a5a3a')
  for (const x of [3, 23]) p.r(x, 0.5, 1.5, 14, '#2a3b52').r(x, 0.5, 0.5, 14, '#6d80a4')
  return acaba(p, 0.1)
}
export const nuvem = () => {
  const p = caneta(150, 70)
  for (const [a, b, r] of [[35, 42, 22], [66, 30, 28], [98, 38, 25], [122, 48, 16]]) p.disco(a, b, r, '#1b2458')
  return p.c
}

/* ---------- pessoas da vila ---------- */
export const moradores = () => ({
  cabeleireira: gente({ ...semBarba({ s: '#c98a62', S: '#8f5637' }), h: '#5c2740', H: '#a3527a', n: '#8b45f2', N: '#c39dff', j: '#2a3b52', J: '#1b2738', o: '#1b1f2b' }, (p, d) => {
    if (d === 'c') p.f(4, 22, 24, 13, '#5c2740').f(7, 22, 1, 12, '#a3527a').f(13, 23, 1, 11, '#a3527a').f(20, 22, 1, 12, '#a3527a')
    else if (d === 'e') p.f(20, 18, 6, 16, '#5c2740').f(22, 19, 1, 14, '#a3527a')
    else p.f(2, 18, 4, 16, '#5c2740').f(26, 18, 4, 16, '#5c2740').f(3, 19, 1, 13, '#a3527a').f(27, 19, 1, 13, '#a3527a')
  }),
  granjeira: gente({ ...semBarba(PELE), h: '#a5521f', H: '#e0935a', n: '#e8704a', N: '#ffb08a', j: '#3f6fb0', J: '#2c5087', o: '#5b3a26' }, (p) => { p.r(3, 1, 10, 5, '#ffd97a').r(3, 1, 10, 0.5, '#fff0b8').r(3, 4, 10, 1.5, '#d9543f').r(0, 5.5, 16, 2, '#f0c04f').r(0, 5.5, 16, 0.5, '#ffe9a0').r(0, 7, 16, 0.5, '#a8741c'); for (let i = 0; i < 20; i += 3) p.f(7 + i, 3 + (i % 4), 1, 3, '#d9a53c') }),
  menino: gente({ ...semBarba({ s: '#8f5a3c', S: '#5f3722' }), h: '#1d1716', H: '#4a3a34', n: '#ffd84d', N: '#fff0b0', j: '#e2453c', J: '#a82e28', o: '#ffffff' }, (p, d) => p.r(2, 2, 12, 5, '#e04fae').r(3, 1.5, 10, 0.5, '#ff93d2').r(3, 2, 1, 4, '#ff93d2').r(d === 'e' ? 0 : 2, 6, d === 'e' ? 9 : 12, d === 'c' ? 1 : 1.5, '#8c1f66')),
  astronoma: gente({ ...semBarba(PELE), oculos: 1, h: '#c3ccd8', H: '#ffffff', g: '#27406b', w: '#d8f1ff', n: '#eef4fa', N: '#b8c8de', j: '#5f7391', J: '#43546e', o: '#2a3b52' }),
  barista: gente({ ...semBarba({ s: '#dba077', S: '#a5683f' }), h: '#7b3f1d', H: '#c07a44', n: '#2ac38b', N: '#8af0cb', j: '#5b3a2a', J: '#402619', o: '#1b1f2b' }, (p, d) => d === 'b' && p.f(10, 36, 12, 9, '#fff3dc').f(10, 36, 12, 1, '#ffffff').f(14, 39, 4, 3, '#5b3a2a')),
})
