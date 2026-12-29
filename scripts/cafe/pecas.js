// Peças da cena, todas modeladas em código
import * as NAV from '/src/scenes/navegador.js'
import * as T from 'three'
import { balanco, comOnda, onda } from './fisica.js'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
export const COR = { navy: '#0E1B2B', navy2: '#1B3350', mist: '#E6EAED', azul: '#4C8DF2', menta: '#2AC38B', cafe: '#3a1d10', madeira: '#c4834e', creme: '#f6f0e4' }
const V = (x, y, z) => new T.Vector3(x, y, z)
export const mat = (color, o = {}) => new T.MeshPhysicalMaterial({ color, roughness: 0.55, ...o })
export const malha = (g, m, x = 0, y = 0, z = 0, sombra = true) => {
  const o = new T.Mesh(g, m)
  o.position.set(x, y, z)
  o.castShadow = !!sombra
  o.receiveShadow = sombra === true
  return o
}
const torno = (p, n = 128) => new T.LatheGeometry(p.map(([a, b]) => new T.Vector2(a, b)), n)
// perfil suave que passa pelos pontos
const macio = (p, n = 40) => new T.SplineCurve(p.map(([a, b]) => new T.Vector2(a, b))).getPoints(n).map((v) => [Math.max(0, v.x), v.y])
export const caixa = (w, h, d, r = 0.08) => new RoundedBoxGeometry(w, h, d, w < 1.1 && h < 0.1 ? 2 : 4, Math.min(r, w / 2.01, h / 2.01, d / 2.01))
// tubo com raio variável
const cano = (pts, raio, n = 90, m = 32) => {
  const c = new T.CatmullRomCurve3(pts.map((p) => V(...p))), g = new T.TubeGeometry(c, n, 1, m), P = g.attributes.position, q = V()
  for (let i = 0; i <= n; i++) {
    const o = c.getPointAt(i / n), r = raio(i / n)
    for (let j = 0; j <= m; j++) {
      const k = i * (m + 1) + j
      q.fromBufferAttribute(P, k).sub(o).multiplyScalar(r).add(o)
      P.setXYZ(k, q.x, q.y, q.z)
    }
  }
  g.computeVertexNormals()
  return g
}
const tela = (w, h, f) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  f(c.getContext('2d'), w, h)
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 8
  return t
}

const img = new T.TextureLoader(), foto = (u, cor, rx = 1, ry = 1, gira = 0) => {
  const t = img.load(u)
  t.wrapS = t.wrapT = u.includes('reboco') ? T.MirroredRepeatWrapping : T.RepeatWrapping
  t.repeat.set(rx, ry)
  t.rotation = gira
  t.anisotropy = 8
  if (cor) t.colorSpace = T.SRGBColorSpace
  return t
}
const madeira = (rx, ry, o = {}, gira = 0) => new T.MeshPhysicalMaterial({ map: foto('/cafe3d/madeira.webp', true, rx, ry, gira), normalMap: foto('/cafe3d/madeira-n.webp', false, rx, ry, gira), normalScale: new T.Vector2(0.7, 0.7), roughnessMap: foto('/cafe3d/madeira-r.webp', false, rx, ry, gira), roughness: 1, color: '#e9efe9', ...o })
export const metais = []
const aco = (o = {}) => {
  const m = new T.MeshPhysicalMaterial({ color: '#dcdbd8', metalness: 1, roughness: 0.4, roughnessMap: foto('/cafe3d/aco-r.webp', false, 2, 1), ...o })
  metais.push(m)
  return m
}
const preto = (o = {}) => new T.MeshPhysicalMaterial({ color: '#141414', roughness: 0.46, ...o })
// esmalte de cerâmica, com pintinhas
const pintas = tela(1024, 512, (x) => {
  x.fillStyle = '#f1ebdf'
  x.fillRect(0, 0, 1024, 512)
  for (let i = 0; i < 1500; i++) {
    x.fillStyle = `rgba(${90 + Math.random() * 50},${62 + Math.random() * 30},38,${0.12 + Math.random() * 0.5})`
    x.beginPath()
    x.arc(Math.random() * 1024, Math.random() * 512, 0.35 + Math.random() ** 5 * 2.1, 0, 7)
    x.fill()
  }
})
pintas.wrapS = pintas.wrapT = T.RepeatWrapping
const louca = (o = {}) => new T.MeshPhysicalMaterial({ map: pintas, roughness: 0.34, clearcoat: 0.55, clearcoatRoughness: 0.18, ...o })

export const chaleira = () => {
  const g = new T.Group(), m = aco(), esc = preto()
  g.add(malha(torno(macio([[0, 0], [0.6, 0], [0.66, 0.025], [0.675, 0.07], [0.64, 0.35], [0.565, 0.72], [0.5, 0.93], [0.485, 0.985]], 90)), m))
  g.add(malha(torno([[0.5, 0.975], [0.512, 0.985], [0.512, 1.0], [0.5, 1.012], [0.47, 1.012]]), m))
  g.add(malha(torno(macio([[0.475, 1.01], [0.45, 1.035], [0.3, 1.075], [0.1, 1.095], [0, 1.1]], 40)), m))
  g.add(malha(torno(macio([[0, 1.09], [0.045, 1.1], [0.042, 1.15], [0.1, 1.18], [0.115, 1.225], [0.09, 1.265], [0, 1.275]], 50)), madeira(0.4, 0.3)))
  g.add(malha(cano([[0.52, 0.16, 0], [0.74, 0.17, 0], [0.88, 0.32, 0], [0.92, 0.62, 0], [0.98, 0.94, 0], [1.14, 1.11, 0], [1.34, 1.1, 0], [1.42, 1.05, 0]], (t) => 0.082 - 0.044 * Math.min(1, t * 1.3)), m))
  g.add(malha(torno([[0.0, 0], [0.12, 0], [0.105, 0.05], [0.085, 0.07]], 40).rotateZ(-Math.PI / 2), m, 0.6, 0.165))
  g.add(malha(cano([[-0.5, 0.94, 0], [-0.68, 1.03, 0], [-0.9, 1.04, 0]], () => 0.034), m))
  g.add(malha(cano([[-0.86, 1.05, 0], [-1.03, 1.02, 0], [-1.09, 0.86, 0], [-1.07, 0.6, 0], [-1.0, 0.34, 0]], (t) => 0.066 * Math.sqrt(Math.max(0.03, 1 - Math.abs(t * 2 - 1) ** 14))), esc))
  g.userData.bico = V(1.41, 1.05, 0)
  return g
}

const vidro = (o = {}) => new T.MeshPhysicalMaterial({ color: '#ffffff', transmission: 1, thickness: 0.04, ior: 1.2,  roughness: 0.02, specularIntensity: 1, envMapIntensity: 1.6, side: T.DoubleSide, ...o })
export const PERFIL = [[0, 0.04], [0.5, 0.04], [0.62, 0.12], [0.64, 0.3], [0.56, 0.62], [0.4, 0.88], [0.33, 1.0], [0.4, 1.16]]
// o avesso do volume recortado, iluminado como se fosse um plano na horizontal
const superficie = (plano) => {
  const m = new T.MeshPhysicalMaterial({ color: '#1c0a04', roughness: 0.08, envMapIntensity: 0.6, side: T.BackSide, clippingPlanes: [plano] })
  m.onBeforeCompile = (h) => {
    h.fragmentShader = h.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz);')
  }
  return m
}
export const jarra = () => {
  const g = new T.Group(), p = macio(PERFIL, 60)
  const v = malha(torno(p.map(([r, y]) => [r + 0.025, y - 0.03]), 80), vidro(), 0, 0, 0, false)
  v.renderOrder = 5
  g.add(v)
  const plano = new T.Plane(V(0, -1, 0), 0), dentro = torno([...p.filter(([, y]) => y < 1.12), [0, 1.12]].map(([r, y]) => [r * 0.97, y]), 72)
  const liq = malha(dentro, new T.MeshPhysicalMaterial({ color: '#0d0401', roughness: 0.12, envMapIntensity: 0.35, clippingPlanes: [plano] }), 0, 0, 0, false)
  // o avesso do líquido, visto por cima, vira a superfície plana do café
  const ond = onda(0.64), bal = balanco(0.6)
  const topo = malha(dentro, comOnda(superficie(plano), ond, bal.incl), 0, 0, 0, false)
  g.add(topo, liq)
  topo.userData.semAO = liq.userData.semAO = true
  g.add(malha(torno([[0.36, 0.9], [0.425, 0.89], [0.435, 0.91], [0.4, 0.985], [0.425, 1.06], [0.415, 1.075], [0.345, 1.07], [0.36, 0.9]]), madeira(1.4, 0.12)))
  const alca = malha(cano([[-0.39, 0.99, 0], [-0.66, 1.03, 0], [-0.88, 0.88, 0], [-0.86, 0.58, 0], [-0.62, 0.34, 0]], () => 0.042), vidro({ thickness: 0.1, ior: 1.45 }), 0, 0, 0, false)
  g.add(alca)
  v.userData.semAO = alca.userData.semAO = true
  // nível para qualquer inclinação: amostras do volume, ordenadas pela altura
  const am = []
  while (am.length < 1400) {
    const y = 0.04 + Math.random() * 1.06, r = Math.sqrt(Math.random()) * 0.64, a = Math.random() * 6.283
    let k = p.findIndex((q) => q[1] >= y && q[0] > 0.3)
    if (k >= 0 && r < p[k][0] * 0.97) am.push([r * Math.cos(a), y])
  }
  const h = new Float32Array(am.length)
  g.userData = {
    onda: ond,
    bal,
    bico: V(0.42, 1.15, 0),
    nivel(vol, ang) {
      const c = Math.cos(ang), s = Math.sin(ang)
      liq.visible = topo.visible = vol > 0.004
      am.forEach(([x, y], i) => (h[i] = x * s + y * c))
      h.sort()
      const l = h[Math.min(h.length - 1, Math.floor(vol * h.length))]
      const w = g.getWorldPosition(V())
      ond.centro.set(w.x - s * 0.45, w.y + l, w.z)
      plano.normal.set(bal.incl.x, -1, bal.incl.y).normalize()
      plano.constant = -plano.normal.dot(ond.centro)
      return l
    },
  }
  return g
}

export const coador = () => {
  const g = new T.Group(), m = new T.MeshPhysicalMaterial({ color: '#f4f2ee', roughness: 0.2, clearcoat: 0.8, clearcoatRoughness: 0.08, side: T.DoubleSide })
  g.add(malha(torno([...macio([[0.2, 0.08], [0.45, 0.42], [0.69, 0.75]], 20), ...macio([[0.69, 0.75], [0.715, 0.775], [0.745, 0.765], [0.735, 0.73]], 12), ...macio([[0.735, 0.73], [0.5, 0.36], [0.33, 0.1], [0.32, 0.03]], 24), ...macio([[0.32, 0.03], [0.5, 0.015], [0.6, 0.005], [0.615, -0.02], [0.59, -0.04]], 16), [0.2, -0.04], [0.2, 0.08]], 144), m))
  g.add(malha(cano([[-0.56, 0.5, 0], [-0.78, 0.57, 0], [-0.93, 0.42, 0], [-0.8, 0.22, 0], [-0.44, 0.23, 0]], (t) => 0.055 + 0.02 * Math.abs(t * 2 - 1) ** 3), m))
  // filtro de papel com a borda ondulada
  const f = new T.CylinderGeometry(0.765, 0.17, 0.82, 128, 24, true), P = f.attributes.position
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(z, x), k = Math.max(0, (y + 0.1) / 0.52)
    const e = 1 + k * (0.012 * Math.sin(a * 3 + 1) + 0.006 * Math.sin(a * 11)) + (Math.abs(a - 2.2) < 0.05 ? 0.012 : 0)
    P.setXYZ(i, x * e, y + 0.018 * k * Math.sin(a * 2 + 0.6), z * e)
  }
  f.computeVertexNormals()
  g.add(malha(f, new T.MeshPhysicalMaterial({ color: '#e9ddc8', roughness: 1, side: T.DoubleSide, normalMap: foto('/cafe3d/reboco-n.webp', false, 5, 2), normalScale: new T.Vector2(0.35, 0.35), roughnessMap: foto('/cafe3d/reboco-r.webp', false, 5, 2) }), 0, 0.5))
  const po = tela(512, 512, (x) => {
    x.scale(2, 2)
    const r = x.createRadialGradient(128, 128, 10, 128, 128, 128)
    r.addColorStop(0, '#6b3f20')
    r.addColorStop(0.55, '#4a2715')
    r.addColorStop(1, '#2a140a')
    x.fillStyle = r
    x.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 5200; i++) {
      const a = Math.random() * 6.28, d = Math.random() * 126
      x.fillStyle = ['#8d5a33', '#2a140a', '#b98050'][i % 3] + '88'
      x.beginPath()
      x.arc(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 0.25 + Math.random() ** 4 * 2.6, 0, 7)
      x.fill()
    }
  })
  const cama = malha(new T.CircleGeometry(1, 56).rotateX(-Math.PI / 2), new T.MeshPhysicalMaterial({ map: po, roughness: 0.9, envMapIntensity: 0.25, specularIntensity: 0.12 }), 0, 0.3, 0, false)
  cama.receiveShadow = true
  g.add(cama)
  g.userData.po = (n, molhado, giro) => {
    // n: altura do café no cone, de 0 a 1
    const y = 0.26 + n * 0.42
    cama.position.y = y
    cama.scale.setScalar(0.17 + ((y - 0.08) / 0.84) * 0.6)
    cama.rotation.y = giro
    cama.material.roughness = 0.95 - 0.75 * molhado
    return y
  }
  return g
}

export const xicara = () => {
  const g = new T.Group(), m = louca({ side: T.DoubleSide })
  const pires = malha(torno([...macio([[0, 0.02], [0.28, 0.02], [0.33, 0.0], [0.4, 0.03], [0.6, 0.075], [0.745, 0.125]], 50), ...macio([[0.745, 0.125], [0.76, 0.14], [0.742, 0.148], [0.6, 0.1], [0.4, 0.062], [0.3, 0.052], [0.27, 0.06], [0, 0.06]], 60)]), m)
  const c = new T.Group()
  c.position.y = 0.055
  c.add(malha(torno([...macio([[0, 0.02], [0.2, 0.018], [0.235, 0.0], [0.255, 0.03], [0.34, 0.11], [0.425, 0.27], [0.452, 0.45], [0.462, 0.575]], 60), ...macio([[0.462, 0.575], [0.456, 0.59], [0.442, 0.585], [0.43, 0.46], [0.405, 0.3], [0.32, 0.14], [0.2, 0.075], [0, 0.065]], 60)], 144), m))
  c.add(malha(cano([[0.435, 0.475, 0], [0.56, 0.515, 0], [0.685, 0.455, 0], [0.69, 0.32, 0], [0.57, 0.195, 0], [0.375, 0.17, 0]], (t) => 0.036 + 0.016 * Math.abs(t * 2 - 1) ** 4).scale(1, 1, 1.25), m))
  const creme = tela(512, 512, (x) => {
    x.scale(2, 2)
    const r = x.createRadialGradient(128, 128, 20, 128, 128, 128)
    r.addColorStop(0, '#1d0a04')
    r.addColorStop(0.88, '#210c05')
    r.addColorStop(0.965, '#5a2f14')
    r.addColorStop(1, '#8a5227')
    x.fillStyle = r
    x.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 90; i++) {
      const a = 0.4 + Math.random() * 1.9 + (i % 3 ? 0 : 3), d = 124 - Math.random() ** 2 * 26
      x.strokeStyle = `rgba(196,138,84,${0.25 + Math.random() * 0.5})`
      x.lineWidth = 0.6
      x.beginPath()
      x.arc(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 0.5 + Math.random() ** 3 * 3.4, 0, 7)
      x.stroke()
    }
  })
  const ond = onda(0.44), bal = balanco(0.42)
  const cafe = malha(new T.CircleGeometry(1, 56).rotateX(-Math.PI / 2), comOnda(new T.MeshPhysicalMaterial({ map: creme, roughness: 0.06, envMapIntensity: 0.5 }), ond, bal.incl), 0, 0, 0, false)
  c.add(cafe)
  g.add(pires, c)
  g.userData = {
    copo: c,
    onda: ond,
    bal,
    nivel(v) {
      const y = 0.09 + v * 0.38
      cafe.visible = v > 0.005
      cafe.position.y = y
      cafe.rotation.set(-bal.incl.y, 0, bal.incl.x)
      cafe.scale.setScalar(0.25 + 0.185 * v ** 0.4)
      return y + 0.07
    },
  }
  return g
}

export const balanca = () => {
  const g = new T.Group()
  g.add(malha(caixa(1.55, 0.13, 1.8, 0.045), preto({ roughness: 0.6 }), 0, 0.065, 0.08), malha(caixa(1.51, 0.016, 1.76, 0.008), new T.MeshPhysicalMaterial({ color: '#0a0a0b', roughness: 0.16, clearcoat: 1 }), 0, 0.133, 0.08))
  const c = document.createElement('canvas')
  c.width = 384
  c.height = 80
  const x = c.getContext('2d'), t = new T.CanvasTexture(c), m = malha(new T.PlaneGeometry(0.98, 0.204).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: t, toneMapped: false }), 0, 0.1425, 0.83, false)
  t.colorSpace = T.SRGBColorSpace
  g.add(m)
  let antes = ''
  g.userData.mostra = (s, gr) => {
    const v = `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}|${Math.round(gr)} g`
    if (v === antes) return
    antes = v
    x.fillStyle = '#0a0a0b'
    x.fillRect(0, 0, 384, 80)
    x.fillStyle = '#e8f4ff'
    x.font = "56px 'JetBrains Mono', monospace"
    x.textBaseline = 'middle'
    x.fillText(v.split('|')[0], 10, 42)
    x.textAlign = 'right'
    x.fillText(v.split('|')[1], 374, 42)
    x.textAlign = 'left'
    t.needsUpdate = true
  }
  return g
}

// o que se passa na tela depois que ela acende: a janela abre, a página carrega e o conteúdo aparece · s: segundos desde que acendeu
const telas = []
export const telasProntas = () => Promise.all(telas)
const janela = (g, pag, w, h, arquivo, tipo) => {
  const cv = document.createElement('canvas'), x = cv.getContext('2d'), vila = arquivo && Object.assign(new Image(), { src: arquivo }), bh = tipo === 'app' ? 0 : h * NAV.BARRA[tipo]
  const de = (s, a, b) => { const u = Math.max(0, Math.min(1, (s - a) / (b - a))); return u * u * (3 - 2 * u) }
  if (vila) telas.push(vila.decode())
  cv.width = w
  cv.height = h
  const tx = new T.CanvasTexture(cv)
  tx.colorSpace = T.SRGBColorSpace
  tx.anisotropy = 8
  pag.material.map = tx
  pag.material.color.set('#ffffff')
  pag.visible = false
  g.userData.acende = (s) => {
    pag.visible = s > 0
    if (s <= 0) return
    const abre = de(s, 0, 0.35)
    pag.material.opacity = Math.min(1, abre * 1.6)
    pag.scale.setScalar(0.9 + 0.1 * abre)
    if (tipo === 'bonus') {
      x.save()
      x.translate(0, bh)
      // na volta, a página já está carregada
      if (vila) x.drawImage(vila, 0, 0, w, h - bh)
      else NAV.esqueleto(x, w, h - bh, de(s, 0.25, 1.7), s > 1 && s < 4.7 ? (((s - 1) % 1.6) / 1.6) * 3 - 1 : 9)
      x.restore()
      NAV.barra(x, w, bh, NAV.ENDERECO.bonus)
      if (!vila) NAV.linha(x, w, bh, bh, 0.12 * de(s, 0.3, 0.7) + 0.4 * de(s, 0.9, 2.2) + 0.33 * de(s, 2.6, 4.8))
    } else {
      const p = 0.3 * de(s, 0.35, 0.8) + 0.35 * de(s, 0.95, 1.5) + 0.35 * de(s, 1.6, 2.1), iris = de(s, 2.25, 2.8)
      x.save()
      x.translate(0, bh)
      NAV.carregaVila(x, w, h - bh, p, s)
      if (iris > 0) {
        x.beginPath()
        x.arc(w / 2, (h - bh) / 2, iris * Math.hypot(w, h) * 0.52, 0, 7)
        x.clip()
        x.drawImage(vila, 0, 0, w, h - bh)
      }
      x.restore()
      if (bh) NAV.barra(x, w, bh, NAV.ENDERECO.vila)
    }
    tx.needsUpdate = true
  }
}
export const VIDRO = { w: 4.1, h: 2.42, y: 2.12 }
export const monitor = (vila) => {
  const g = new T.Group(), esc = preto({ roughness: 0.38 }), al = aco({ color: '#8d8f92', roughness: 0.42 })
  g.add(malha(caixa(VIDRO.w + 0.09, VIDRO.h + 0.09, 0.09, 0.035), preto({ color: '#050505', roughness: 1, specularIntensity: 0.2 }), 0, VIDRO.y, 0.032, 'so'), malha(caixa(2.4, 1.3, 0.16, 0.07), esc, 0, VIDRO.y - 0.1, -0.07))
  g.add(malha(caixa(0.34, 1.9, 0.07, 0.03), al, 0, 1.0, -0.2), malha(caixa(1.45, 0.05, 1.05, 0.024), al, 0, 0.026, -0.02))
  const L = `<script setup>
import { ref, computed } from 'vue'
import { projetos } from '@/content'
import Encarte from './Encarte.vue'

const filtro = ref('todos')
const lista = computed(() =>
  projetos.filter((p) =>
    filtro.value === 'todos' || p.tipo === filtro.value
  )
)
</script>

<template>
  <section id="singles" class="lado-b">
    <h2>Lançamentos independentes</h2>
    <Encarte v-for="p in lista" :key="p.id" :projeto="p" />
  </section>
</template>`.split('\n')
  const cod = tela(2048, 1209, (x, w, h) => {
    x.fillStyle = '#10151d'
    x.fillRect(0, 0, w, h)
    x.fillStyle = '#0b0f15'
    x.fillRect(0, 0, 330, h)
    x.fillRect(0, 0, w, 62)
    x.fillStyle = '#10151d'
    x.fillRect(330, 0, 300, 62)
    x.fillStyle = '#1A5FC2'
    x.fillRect(0, h - 38, w, 38)
    x.font = "25px 'JetBrains Mono', monospace"
    x.fillStyle = '#d5dde6'
    x.fillText('Projetos.vue', 372, 41)
    x.fillStyle = '#ffffff'
    x.font = "20px 'JetBrains Mono', monospace"
    x.fillText('main   Vue   UTF-8', 24, h - 12)
    ;['src', '  components', '    Encarte.vue', '    Projetos.vue', '    Vinil.vue', '    Cafe.vue', '  content', '    index.js', '  scenes', '  App.vue', '  main.js', 'package.json', 'vite.config.js'].forEach((n, i) => {
      if (i === 3) (x.fillStyle = '#1c2836'), x.fillRect(0, 96 + i * 42, 330, 40)
      x.fillStyle = i === 3 ? '#ffffff' : '#8c9aab'
      x.fillText(n, 26, 124 + i * 42)
    })
    x.font = "29px 'JetBrains Mono', monospace"
    const lg = x.measureText('m').width
    L.forEach((l, i) => {
      const y = 122 + i * 47
      x.fillStyle = '#4a5768'
      x.fillText(String(i + 1).padStart(2), 356, y)
      let col = 0
      for (const p of l.match(/'[^']*'|"[^"]*"|\b(?:import|from|const|return)\b|<\/?[\w-]+|[A-Za-zÀ-ú]+(?=\()|[\s\S]/g) || []) {
        x.fillStyle = /^['"]/.test(p) ? '#a5d6a0' : /^(import|from|const|return)$/.test(p) ? '#c792ea' : /^<\/?\w/.test(p) ? '#5fb3f5' : /^[A-Za-z]{2,}$/.test(p) ? '#f2c57c' : '#d5dde6'
        x.fillText(p, 430 + col * lg, y)
        col += p.length
      }
    })
  })
  const vid = malha(new T.PlaneGeometry(VIDRO.w, VIDRO.h), new T.MeshBasicMaterial({ map: cod, toneMapped: false }), 0, VIDRO.y, 0.083, false)
  const pag = malha(new T.PlaneGeometry(VIDRO.w, VIDRO.h), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, toneMapped: false }), 0, VIDRO.y, 0.085, false)
  g.add(vid, pag)
  if (vila) janela(g, pag, 1968, 1162, '/cafe3d/tela-pc.jpg', 'vila')
  else g.userData.acende = () => (pag.visible = false)
  return g
}

// celular em um apoio, ao lado do monitor: mostra a hora e depois abre a vila
export const VIDRO3 = { w: 0.74, h: 1.56, y: 1.0 }
export const celular = (vila) => {
  const q = VIDRO3, g = new T.Group(), al = aco({ color: '#8d8f92', roughness: 0.38 })
  g.add(malha(caixa(q.w + 0.07, q.h + 0.07, 0.085, 0.04), al, 0, q.y, 0), malha(caixa(q.w + 0.045, q.h + 0.045, 0.03, 0.014), preto({ color: '#050505', roughness: 0.3 }), 0, q.y, 0.034, false))
  g.add(malha(caixa(0.2, 0.95, 0.05, 0.02), al, 0, 0.5, -0.13), malha(caixa(0.62, 0.045, 0.5, 0.02), al, 0, 0.023, -0.04), malha(caixa(0.5, 0.06, 0.2, 0.02), al, 0, 0.15, 0.0))
  const espera = tela(740, 1560, (x, w, h) => {
    const d = x.createLinearGradient(0, 0, 0, h)
    d.addColorStop(0, '#16324f')
    d.addColorStop(1, COR.navy)
    x.fillStyle = d
    x.fillRect(0, 0, w, h)
    x.textAlign = 'center'
    x.fillStyle = COR.mist
    x.font = "800 190px 'Bricolage Grotesque', sans-serif"
    x.fillText('17:42', w / 2, 420)
    x.font = "500 44px 'DM Sans', sans-serif"
    x.fillText('Hora do café', w / 2, 500)
    for (let r = 230; r > 90; r -= 7) (x.fillStyle = (r / 7) % 2 < 1 ? '#0a1019' : '#182638'), x.beginPath(), x.arc(w / 2, 1000, r, 0, 7), x.fill()
    x.fillStyle = '#E4502F'
    x.beginPath(), x.arc(w / 2, 1000, 88, 0, 7), x.fill()
  })
  const plano = new T.PlaneGeometry(q.w, q.h), pag = malha(plano, new T.MeshBasicMaterial({ transparent: true, opacity: 0, toneMapped: false }), 0, q.y, 0.052, false)
  g.add(malha(plano, new T.MeshBasicMaterial({ map: espera, toneMapped: false }), 0, q.y, 0.0505, false), pag)
  pag.visible = false
  if (vila) janela(g, pag, 922, 1944, '/cafe3d/tela-cel.jpg', 'app')
  return g
}

// segundo monitor, girado em pé: espera com a capa das faixas bônus e depois vira a página
export const VIDRO2 = { w: 3, h: 4.1, y: 2.4 }
export const monitorEmPe = (pagina, linhas) => {
  const q = VIDRO2, g = new T.Group(), al = aco({ color: '#8d8f92', roughness: 0.42 })
  g.add(malha(caixa(q.w + 0.09, q.h + 0.09, 0.09, 0.035), preto({ color: '#050505', roughness: 1, specularIntensity: 0.2 }), 0, q.y, 0.032, 'so'), malha(caixa(1.3, 2.2, 0.16, 0.07), preto({ roughness: 0.38 }), 0, q.y, -0.07))
  g.add(malha(caixa(0.34, 2.3, 0.07, 0.03), al, 0, 1.18, -0.2), malha(caixa(1.3, 0.05, 1.05, 0.024), al, 0, 0.026, -0.02))
  const capa = tela(Math.round((1640 * q.w) / q.h), 1640, (x, w, h) => {
    x.fillStyle = COR.navy
    x.fillRect(0, 0, w, h)
    const cx = w / 2, cy = 640
    for (let r = 400; r > 150; r -= 7) (x.fillStyle = (r / 7) % 2 < 1 ? '#0a1019' : '#182638'), x.beginPath(), x.arc(cx, cy, r, 0, 7), x.fill()
    x.fillStyle = COR.menta
    x.beginPath(), x.arc(cx, cy, 150, 0, 7), x.fill()
    x.fillStyle = COR.navy
    x.beginPath(), x.arc(cx, cy, 16, 0, 7), x.fill()
    x.textAlign = 'center'
    x.font = "700 40px 'DM Sans', sans-serif"
    x.fillText('BÔNUS', cx, cy - 62)
    x.textAlign = 'left'
    linhas.forEach((l, i) => {
      const y = 1190 + i * 96
      x.fillStyle = COR.menta
      x.font = "30px 'JetBrains Mono', monospace"
      x.fillText(String(i + 1).padStart(2, '0'), 90, y)
      x.fillStyle = COR.mist
      x.font = "700 42px 'DM Sans', sans-serif"
      x.fillText(l, 170, y, w - 250)
      x.fillStyle = '#24364d'
      x.fillRect(90, y + 32, w - 180, 2)
    })
  })
  const pag = malha(new T.PlaneGeometry(q.w, q.h), new T.MeshBasicMaterial({ color: COR.mist, transparent: true, opacity: 0, toneMapped: false }), 0, q.y, 0.085, false)
  g.add(malha(new T.PlaneGeometry(q.w, q.h), new T.MeshBasicMaterial({ map: capa, toneMapped: false }), 0, q.y, 0.083, false), pag)
  janela(g, pag, Math.round((1640 * q.w) / q.h), 1640, pagina, 'bonus')
  return g
}

export const teclado = () => {
  const g = new T.Group(), linhas = ['~1234567890-=<', '>qwertyuiop[]|', '^asdfghjklç~]/', '+zxcvbnm,.;/ *']
  g.add(malha(caixa(2.62, 0.09, 0.98, 0.035), aco({ color: '#6d7074', roughness: 0.45 }), 0, 0.045))
  const tc = preto({ color: '#ffffff', roughness: 0.68 }), D = new T.Object3D()
  const topos = tela(1400, 500, (x) => {
    x.fillStyle = '#1b1c1f'
    x.fillRect(0, 0, 1400, 500)
    x.fillStyle = '#c9ccd1'
    x.font = "34px 'DM Sans', sans-serif"
    x.textAlign = 'center'
    linhas.forEach((l, j) => [...l].forEach((k, i) => /[a-z0-9ç]/.test(k) && x.fillText(k.toUpperCase(), i * 100 + 50, j * 100 + 62)))
  })
  const mt = new T.MeshPhysicalMaterial({ map: topos, roughness: 0.68 })
  const tecla = (x, z, w, i, j) => {
    g.add(malha(caixa(w, 0.085, 0.155, 0.022), i === 0 && j === 0 ? mat('#a8542c') : preto({ color: '#1b1c1f', roughness: 0.68 }), x, 0.115, z))
    if (i === undefined || (i === 0 && j === 0)) return
    const p = new T.PlaneGeometry(0.115, 0.115).rotateX(-Math.PI / 2), uv = p.attributes.uv
    for (let k = 0; k < 4; k++) uv.setXY(k, (i + uv.getX(k)) / 14, 1 - (j + 1 - uv.getY(k)) / 5)
    g.add(malha(p, mt, x, 0.1585, z, false))
  }
  for (let j = 0; j < 4; j++) for (let i = 0; i < 14; i++) tecla(-1.17 + i * 0.18, -0.36 + j * 0.18, 0.155, i, j)
  ;[[-1.13, 0.235], [-0.86, 0.235], [-0.59, 0.235], [0.1, 1.05], [0.8, 0.235], [1.03, 0.155], [1.17, 0.1]].forEach(([x, w]) => tecla(x, 0.36, w))
  return g
}

export const planta = () => {
  const g = new T.Group(), folhas = []
  g.add(malha(torno([...macio([[0, 0], [0.32, 0], [0.36, 0.03], [0.42, 0.4], [0.46, 0.72]], 40), ...macio([[0.46, 0.72], [0.455, 0.74], [0.43, 0.735], [0.41, 0.6]], 12)]), new T.MeshPhysicalMaterial({ color: '#b9b2a7', roughness: 0.9, normalMap: foto('/cafe3d/reboco-n.webp', false, 3, 1), normalScale: new T.Vector2(0.8, 0.8), roughnessMap: foto('/cafe3d/reboco-r.webp', false, 3, 1), side: T.DoubleSide })))
  g.add(malha(new T.CircleGeometry(0.42, 48).rotateX(-Math.PI / 2), mat('#2a1a10', { roughness: 1, normalMap: foto('/cafe3d/reboco-n.webp', false, 3, 3), normalScale: new T.Vector2(0.8, 0.8), roughnessMap: foto('/cafe3d/reboco-r.webp', false, 3, 3) }), 0, 0.66))
  // folha com nervuras
  const pele = tela(256, 512, (x) => {
    const r = x.createLinearGradient(0, 0, 256, 0)
    r.addColorStop(0, '#24522c')
    r.addColorStop(0.5, '#3d7a40')
    r.addColorStop(1, '#224d2a')
    x.fillStyle = r
    x.fillRect(0, 0, 256, 512)
    for (let i = 0; i < 700; i++) (x.fillStyle = `rgba(${i % 2 ? '110,160,90' : '14,44,22'},.10)`), x.fillRect(Math.random() * 256, Math.random() * 512, 2 + Math.random() * 14, 1 + Math.random() * 5)
    x.strokeStyle = 'rgba(178,208,140,.75)'
    x.lineWidth = 5
    x.beginPath()
    x.moveTo(128, 0)
    x.lineTo(128, 512)
    x.stroke()
    x.lineWidth = 1.6
    x.strokeStyle = 'rgba(170,200,130,.45)'
    for (let y = 30; y < 560; y += 34) for (const s of [-1, 1]) x.beginPath(), x.moveTo(128, y), x.quadraticCurveTo(128 + s * 70, y - 20, 128 + s * 128, y - 78), x.stroke()
  })
  const nx = 16, ny = 30, geo = new T.PlaneGeometry(1, 1, nx, ny), P = geo.attributes.position, uv = geo.attributes.uv
  for (let i = 0; i < P.count; i++) {
    const u = uv.getX(i) * 2 - 1, v = uv.getY(i), l = 0.27 * Math.sin(Math.PI * Math.min(1, v ** 0.72)) ** 0.8 * (1 - 0.25 * v) + 0.004
    P.setXYZ(i, u * l, v, -0.34 * v * v + 0.16 * Math.abs(u) * l * 2.2 + 0.012 * Math.sin(v * 24 + Math.abs(u) * 5) * Math.abs(u))
  }
  geo.computeVertexNormals()
  const m = new T.MeshPhysicalMaterial({ map: pele, roughness: 0.42, side: T.DoubleSide, clearcoat: 0.25, clearcoatRoughness: 0.4 }), talo = mat('#4c7a3c')
  for (let i = 0; i < 24; i++) {
    const o = new T.Group(), a = i * 2.4, h = 0.25 + ((i * 7) % 10) * 0.075, ab = 0.35 + ((i * 3) % 7) * 0.13, f = malha(geo, m, 0, h, ab * 0.45)
    f.rotation.set(0.35 + ab * 0.9, 0, ((i * 5) % 7) * 0.07 - 0.2)
    f.scale.setScalar(0.55 + ((i * 4) % 6) * 0.075)
    o.add(f, malha(cano([[0, -0.05, 0], [0, h * 0.55, ab * 0.12], [0, h, ab * 0.45]], () => 0.013, 16, 8), talo))
    o.rotation.y = a
    o.position.y = 0.68
    folhas.push([f, f.rotation.x])
    g.add(o)
  }
  g.userData.vive = (t) => folhas.forEach(([f, r], i) => (f.rotation.x = r + 0.02 * Math.sin(t * 0.9 + i)))
  return g
}

export const graos = () => {
  const g = new T.Group()
  const v = malha(torno([[0, 0.02], [0.4, 0.02], [0.44, 0.05], [0.45, 0.1], [0.45, 0.95], [0.41, 1.02], [0.41, 1.06]]), vidro(), 0, 0, 0, false)
  v.userData.semAO = true
  g.add(v, malha(torno([[0, 1.04], [0.43, 1.04], [0.445, 1.055], [0.445, 1.15], [0.43, 1.165], [0, 1.165]]), madeira(0.8, 0.5)))
  // grão de verdade: metade achatada, com o sulco no meio
  const geo = new T.SphereGeometry(1, 18, 12), A = geo.attributes.position
  for (let i = 0; i < A.count; i++) {
    let x = A.getX(i), y = A.getY(i), z = A.getZ(i)
    if (y > 0) y *= 0.5
    y -= y > 0.1 ? 0.42 * Math.exp(-((z + 0.09 * Math.sin(x * 2.6)) ** 2) / 0.012) * (1 - x * x) : 0
    A.setXYZ(i, x * 0.078, y * 0.05, z * 0.056)
  }
  geo.computeVertexNormals()
  const n = 380, k = new T.InstancedMesh(geo, mat('#fff', { roughness: 0.36, clearcoat: 0.3 }), n), M = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color()
  k.castShadow = k.receiveShadow = true
  for (let i = 0; i < n; i++) {
    const solto = i > n - 17, a = Math.random() * 6.283, r = solto ? 0.6 + Math.random() ** 1.6 * 0.75 : Math.sqrt(Math.random()) * 0.36
    q.setFromEuler(solto ? new T.Euler(i % 3 ? 0 : Math.PI, a * 3, 0) : new T.Euler(a, a * 3, a * 7))
    k.setMatrixAt(i, M.compose(solto ? V(Math.abs(Math.cos(a)) * r, i % 3 ? 0.048 : 0.026, Math.abs(Math.sin(a)) * r) : V(Math.cos(a) * r, 0.08 + Math.random() * 0.62, Math.sin(a) * r), q, V(1, 1, 1)))
    k.setColorAt(i, c.set(['#3b1c0d', '#4a2713', '#2c1409'][i % 3]))
  }
  g.add(k)
  return g
}

export const quarto = () => {
  const g = new T.Group()
  const tampo = malha(caixa(15, 0.26, 5.5, 0.035), madeira(1, 1), 0, -0.13, -0.1)
  g.userData.tampo = tampo
  g.add(tampo)
  // a caixa usa a mesma imagem em todas as faces; o tampo fica com a madeira na proporção certa
  for (const x of [-6.6, 6.6]) for (const z of [-2.2, 2]) g.add(malha(caixa(0.22, 3.6, 0.22, 0.02), preto(), x, -2.05, z))
  // parede com o vão da janela
  const J = { a: -2.62, b: 1.28, c: 0.32, d: 5.9 }, forma = new T.Shape([[-30, -9], [30, -9], [30, 21], [-30, 21]].map((v) => new T.Vector2(...v)))
  forma.holes.push(new T.Path([[J.a, J.c], [J.a, J.d], [J.b, J.d], [J.b, J.c]].map((v) => new T.Vector2(...v))))
  const reb = { normalMap: foto('/cafe3d/reboco-n.webp', false, 0.15, 0.15), normalScale: new T.Vector2(0.4, 0.4), roughnessMap: foto('/cafe3d/reboco-r.webp', false, 0.15, 0.15) }
  const par = malha(new T.ShapeGeometry(forma), new T.MeshPhysicalMaterial({ color: '#2f4560', roughness: 0.93, shadowSide: T.DoubleSide, ...reb }), 0, 0, -3.2)
  g.add(par)
  const cx = (J.a + J.b) / 2, cy = (J.c + J.d) / 2, lw = J.b - J.a, lh = J.d - J.c, esq = preto({ color: '#1a1c20', roughness: 0.5 }), rev = mat('#31475f', { roughness: 0.9 })
  // vão, peitoril e caixilhos
  for (const [w, h, x, y] of [[0.05, lh, J.a, cy], [0.05, lh, J.b, cy], [lw, 0.05, cx, J.d]]) g.add(malha(caixa(w, h, 0.42, 0.01), rev, x, y, -3.4))
  g.add(malha(caixa(lw + 0.3, 0.08, 0.62, 0.02), madeira(0.6, 0.1), cx, J.c - 0.03, -3.3))
  for (const [w, h, x, y] of [[0.1, lh, J.a + 0.07, cy], [0.1, lh, J.b - 0.07, cy], [0.09, lh, cx, cy], [lw, 0.1, cx, J.c + 0.07], [lw, 0.1, cx, J.d - 0.07], [lw, 0.07, cx, 3.95]]) g.add(malha(caixa(w, h, 0.1, 0.015), esq, x, y, -3.45))
  // céu de fim de tarde, com o disco do sol na mesma direção da luz
  const ceu = new T.ShaderMaterial({ fog: false, uniforms: { t: { value: 0 } }, vertexShader: 'varying vec2 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xy;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `varying vec2 p;uniform float t;
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 q){return n(q)*.5+n(q*2.1+3.)*.27+n(q*4.3+7.)*.14+n(q*8.7)*.09;}
void main(){float y=(p.y-.2)/7.;vec3 c=mix(vec3(1.9,.62,.13),vec3(1.25,.36,.2),smoothstep(0.,.28,y));c=mix(c,vec3(.5,.24,.36),smoothstep(.2,.62,y));c=mix(c,vec3(.12,.16,.36),smoothstep(.5,1.15,y));
 float d=length((p-vec2(SOLX,SOLY))*vec2(1.,1.));
 float nu=fb(vec2(p.x*.33+t*.006,p.y*1.5))*smoothstep(.4,1.8,p.y);nu=smoothstep(.42,.72,nu);
 c=mix(c,mix(vec3(.42,.17,.2),vec3(2.4,.85,.3),exp(-d*.42)),nu*.75);
 c+=vec3(3.2,1.25,.3)*exp(-d*1.15)+vec3(1.1,.4,.1)*exp(-d*.4);c=mix(c,vec3(34.,19.,8.),smoothstep(.47,.42,d)*(1.-nu*.35));
 float m1=.62+.55*fb(vec2(p.x*.32+4.,1.))*2.-.45,m2=.1+.5*fb(vec2(p.x*.55+9.,5.))+.03*n(vec2(p.x*9.,1.));
 c=mix(c,vec3(.55,.2,.16),smoothstep(m1+.03,m1-.03,p.y)*.9);c=mix(c,vec3(.11,.055,.07),smoothstep(m2+.02,m2-.02,p.y));
 gl_FragColor=vec4(c*.62,1.);}` })
  ceu.defines = { SOLX: '(-.1)', SOLY: '2.55' }
  g.add(malha(new T.PlaneGeometry(40, 24), ceu, 0, 4, -10, false))
  // prateleira com discos e livros
  g.add(malha(caixa(3.9, 0.12, 0.8, 0.012), madeira(0.8, 0.15), 3.3, 4.35, -2.8))
  const cs = ['#8c3b2a', '#d8cfbd', '#22303f', '#c9963f', '#3f5a4b', '#e6dfd0', '#1b1c1f', '#7a8a94', '#a65a35', '#ddd3bf', '#27475e', '#5b2f2a', '#c7bca6', '#30453a', '#b0562f', '#e2dccd']
  cs.forEach((c, i) => {
    const h = 1.05 - ((i * 5) % 4) * 0.012, l = 0.035 + ((i * 7) % 5) * 0.012, o = malha(caixa(l, h, 0.62, 0.004), mat(c, { roughness: 0.8 }), 1.75 + i * 0.078, 4.41 + h / 2, -2.8 + ((i * 3) % 4) * 0.012)
    o.rotation.z = i === 15 ? 0.13 : 0
    if (i === 15) o.position.x += 0.09
    g.add(o)
  })
  const vaso = malha(torno(macio([[0, 0], [0.2, 0], [0.27, 0.15], [0.25, 0.38], [0.12, 0.55], [0.1, 0.66], [0.13, 0.72]], 50)), louca({ map: null, color: '#d9d0c1', roughness: 0.85, clearcoat: 0, side: T.DoubleSide }), 4.5, 4.41, -2.78)
  g.add(vaso)
  // quadros com a ilustração da moto e um disco
  const f = foto('/cafe3d/quadro.webp', true)
  const moldura = (x, y, l) => {
    const q = new T.Group(), b = madeira(0.5, 0.06), e = 0.09
    q.position.set(x, y, -3.14)
    for (const s of [-1, 1]) q.add(malha(caixa(l + e, e, 0.13, 0.01), b, 0, (s * l) / 2, 0), malha(caixa(e, l + e, 0.13, 0.01), b, (s * l) / 2, 0, 0))
    q.add(malha(new T.PlaneGeometry(l, l), mat('#efeae0', { roughness: 0.95 }), 0, 0, 0.0))
    g.add(q)
    return q
  }
  moldura(-3.9, 3.75, 2.1).add(malha(new T.PlaneGeometry(1.56, 1.56), new T.MeshStandardMaterial({ map: f, roughness: 0.9 }), 0, 0, 0.006))
  const d = moldura(3.72, 4.98, 1.6)
  d.scale.setScalar(0.6)
  d.position.z = -2.72
  d.rotation.x = -0.1
  d.add(malha(new T.CircleGeometry(0.62, 96), new T.MeshPhysicalMaterial({ color: '#0c0c0d', roughness: 0.32, anisotropy: 1, bumpMap: tela(512, 512, (x) => {
    for (let r = 256; r > 0; r -= 3) (x.fillStyle = r % 2 ? '#fff' : '#666'), x.beginPath(), x.arc(256, 256, r, 0, 7), x.fill()
  }), bumpScale: 1 }), 0, 0, 0.012), malha(new T.CircleGeometry(0.21, 64), mat('#1A5FC2'), 0, 0, 0.016), malha(new T.CircleGeometry(0.02, 24), mat('#efeae0'), 0, 0, 0.019))
  g.userData.vive = (rel) => (ceu.uniforms.t.value = rel)
  return g
}

// vapor: placas com ruído, sempre de frente para a câmera
export const vapor = (w, h) => {
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { t: { value: 0 }, f: { value: 0 } },
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 u;uniform float t,f;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h(i),h(i+vec2(1,0)),q.x),mix(h(i+vec2(0,1)),h(i+1.),q.x),q.y);}
void main(){float y=u.y;float d=(n(vec2(y*2.2-t*.55,3.))-.5)*.75*y+(n(vec2(y*5.-t*.9,9.))-.5)*.22*y;
float x=u.x-.5-d;float w=.045+.17*y;float a=exp(-x*x/(w*w)*1.6);
a*=.35+.95*n(vec2((x/w)*1.6+4.,y*3.6-t*.85))*n(vec2((x/w)*.8,y*1.7-t*.5)+7.)*1.7;
a*=smoothstep(0.,.32,y)*(1.-smoothstep(.45,1.,y))*smoothstep(.5,.3,abs(u.x-.5));gl_FragColor=vec4(1.,.985,.96,clamp(a*f*.34,0.,1.));}`,
  })
  const o = malha(new T.PlaneGeometry(w, h).translate(0, h / 2, 0), m, 0, 0, 0, false)
  o.renderOrder = 9
  o.userData.semAO = true
  return o
}

const borrao = tela(256, 256, (x) => {
  const r = x.createRadialGradient(128, 128, 0, 128, 128, 128)
  r.addColorStop(0, 'rgba(12,6,2,1)')
  r.addColorStop(0.55, 'rgba(12,6,2,.85)')
  r.addColorStop(0.75, 'rgba(12,6,2,.35)')
  r.addColorStop(1, 'rgba(12,6,2,0)')
  x.fillStyle = r
  x.fillRect(0, 0, 256, 256)
})
export const mancha = (w, h) => malha(new T.PlaneGeometry(w, h).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: borrao, transparent: true, depthWrite: false }), 0, 0, 0, false)
