import * as T from 'three'
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js'
import { curve } from '../rig.js'
import { limita, mistura as mix, suave } from '../util.js'
import * as P from './pecas.js'
import { liquidos } from './fisica.js'
import { monta as montaPos } from './pos.js'

export const FIM = 22 // a câmera chegou ao primeiro monitor
export const FIM2 = 29.5 // e aqui, ao segundo
// quanto de água e de café está caindo em cada momento, de 0 a 1
export const fluxo = (t) => ({ agua: suave(t, 3.85, 4.15) * (1 - suave(t, 8.05, 8.3)), cafe: suave(t, 13.3, 13.5) * (1 - suave(t, 14.95, 15.15)) })
const V = (x, y, z) => new T.Vector3(x, y, z)
// movimento de quem leva um objeto com a mão: acelera e freia sem solavanco
const vai = (t, a, b) => {
  const u = limita((t - a) / (b - a))
  return u * u * u * (10 + u * (6 * u - 15))
}
// louça que toca a mesa: treme rápido e para
const treme = (t, t0, f = 34, a = 0.02) => (t > t0 ? a * Math.exp(-(t - t0) * 7) * Math.sin((t - t0) * f) : 0)
const TELA = { x: 2.7, z: -1.35, giro: -0.12 }, TELA2 = { x: 6.12, z: -0.52, giro: -0.42 }

export const monta = (canvas, aoPingar, linhas = []) => {
  const r = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })
  r.localClippingEnabled = true
  r.shadowMap.enabled = true
  r.transmissionResolutionScale = innerWidth < 861 ? 0.4 : 1
  r.shadowMap.type = T.PCFShadowMap
  const c = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 90)
  c.background = new T.Color('#0E1B2B')
  c.fog = new T.Fog('#0E1B2B', 17, 38)
  // luz de um apartamento de verdade, fotografada em 360 graus
  const luz = new EXRLoader().loadAsync('/cafe3d/luz.exr').then((t) => {
    t.mapping = T.EquirectangularReflectionMapping
    c.environment = t
    return new EXRLoader().loadAsync('/cafe3d/metal.exr')
  }).then((t) => {
    t.mapping = T.EquirectangularReflectionMapping
    P.metais.forEach((m) => {
      m.envMap = t
      m.envMapIntensity = 0.95
      m.envMapRotation.y = 1.2
      m.needsUpdate = true
    })
  }).catch(() => c.add(new T.HemisphereLight('#dfe8ff', '#5a4030', 2)))
  c.environmentIntensity = 0.52
  c.environmentRotation.y = 2.2
  // sol baixo, atrás da janela: contraluz, sombras longas e reflexo no tampo
  const sol = new T.DirectionalLight('#ff9a4d', 9)
  sol.position.set(-0.1, 2.55, -10).multiplyScalar(1.35)
  sol.castShadow = true
  sol.shadow.mapSize.setScalar(innerWidth < 861 ? 2048 : 4096)
  Object.assign(sol.shadow.camera, { left: -7.5, right: 7.5, top: 6.6, bottom: -3.4, near: 2, far: 24 })
  sol.shadow.radius = innerWidth < 861 ? 2.5 : 5
  sol.shadow.bias = -0.0004
  sol.shadow.normalBias = 0.02
  const contra = new T.DirectionalLight('#c9c2dc', 0.9)
  contra.position.set(-5, 6, 8)
  c.add(sol, contra)
  const poe = (o, x, y, z, ry = 0) => {
    o.position.set(x, y, z)
    o.rotation.y = ry
    c.add(o)
    return o
  }
  const quarto = poe(P.quarto(), 0, 0, 0), balanca = poe(P.balanca(), -2.4, 0, 0.2), jarra = poe(P.jarra(), -2.4, 0.14, 0.2), coador = poe(P.coador(), -2.4, 1.33, 0.2),
    chaleira = poe(P.chaleira(), -4.5, 0, 0.5), xic = poe(P.xicara(), 0, 0, 1.05, 0.0), tela = poe(P.monitor(), TELA.x, 0, TELA.z, TELA.giro), planta = poe(P.planta(), 5.0, 0, -2.45), tela2 = poe(P.monitorEmPe(linhas), TELA2.x, 0, TELA2.z, TELA2.giro)
  const tecl = poe(P.teclado(), 2.6, 0, 0.55, -0.06)
  const graos = poe(P.graos(), -4.7, 0, -1.55)
  const mouse = poe(new T.Group(), 4.35, 0, 0.6), corpo = P.malha(new T.SphereGeometry(1, 32, 24), P.mat('#1b1c1f', { roughness: 0.5 }), 0, 0.05, 0)
  corpo.scale.set(0.2, 0.13, 0.31)
  mouse.add(corpo)

  // sombra de contato: escurece o tampo logo abaixo de cada peça e some quando ela sobe
  const manchas = [[chaleira, 0.95], [xic, 0.72], [coador, 0.85], [planta, 0.62], [tela2, 0.85, 0.72], [mouse, 0.4], [balanca, 1.18], [graos, 0.66], [tecl, 1.5, 0.42], [tela, 0.95, 0.72]].map(([o, w, h = w]) => {
    const m = P.mancha(w * 2, h * 2)
    c.add(m)
    return [o, m]
  })
  // água e café em queda
  const mAgua = new T.MeshPhysicalMaterial({ color: '#ffffff', transmission: 1, thickness: 0.05, ior: 1.33, roughness: 0.02, envMapIntensity: 1.6 }), mCafe = new T.MeshPhysicalMaterial({ color: '#1a0803', roughness: 0.1, envMapIntensity: 0.25, specularIntensity: 0.3, emissive: '#5a1c04', emissiveIntensity: 0.12 })
  const liq = liquidos(c), respingos = liq.gotas(mCafe, 200), agua = liq.jato(mAgua, 0.05, 3.2, respingos, 0.3), cafe = liq.jato(mCafe, 0.052, 3, respingos, 0.42)
  const vap = [P.vapor(1.9, 2.6), P.vapor(1.4, 1.5), P.vapor(1.3, 2.1)]
  vap.forEach((v) => c.add(v))

  graos.traverse((o) => o.isInstancedMesh && o.layers.set(1))
  const pos = montaPos({ r, c, cam, sol, tampo: quarto.userData.tampo, moveis: [chaleira, jarra, coador, xic] })

  // inclinação em que o café chega à boca da jarra, para cada volume
  const inclina = Array.from({ length: 16 }, (_, i) => {
    const vol = 0.3 + i * 0.024
    let a = 0, b = 1.75
    for (let k = 0; k < 16; k++) {
      const m = (a + b) / 2
      if (jarra.userData.nivel(vol, -m) > 0.4 * Math.sin(-m) + 1.1 * Math.cos(m)) b = m
      else a = m
    }
    return b
  })
  const tomba = (v) => {
    const k = limita((v - 0.3) / 0.024, 0, 14.99), i = Math.floor(k)
    return mix(inclina[i], inclina[i + 1], k - i)
  }
  // posição do objeto para que o bico fique em um ponto, já inclinado
  const peloBico = (o, alvo, ang) => {
    const b = o.userData.bico, cs = Math.cos(ang), s = Math.sin(ang)
    return V(alvo.x - (b.x * cs - b.y * s), alvo.y - (b.x * s + b.y * cs), alvo.z)
  }

  // câmera: [tempo, alvo x y z, giro, altura (graus), largura e altura que precisam caber, deslocamento]
  const PL = [
    [0, 0.1, 1.9, -0.6, -24, 17, 12.6, 7.4, 1],
    [1.4, -0.5, 1.8, -0.5, -21, 17, 11.4, 6.8, 1],
    [3.6, -2.7, 2.0, 0.2, -10, 22, 5.4, 5, 1],
    [6, -2.6, 1.8, 0.2, 8, 29, 4.4, 4.6, 1],
    [8.4, -2.45, 1.2, 0.2, 22, 13, 3.9, 3.5, 1],
    [11, -2.2, 1.1, 0.5, 14, 15, 5, 3.8, 1],
    [13.4, -0.45, 0.95, 0.9, 16, 24, 3.6, 3, 1],
    [15.4, -0.1, 0.75, 1, 24, 22, 2.7, 2.4, 1],
    [17, 1.4, 1.1, 0.4, 12, 17, 6, 4.2, 1],
    [18.6, 2.7, 1.8, -0.5, 1, 9, 6.6, 4.8, 0.75],
  ]
  const alvoFim = V(0, P.VIDRO.y, 0.085).applyAxisAngle(V(0, 1, 0), TELA.giro).add(tela.position)
  const eixo = V(0, 1, 0), noVidro2 = (x, y) => V(x, y, 0.085).applyAxisAngle(eixo, TELA2.giro).add(tela2.position)
  let folha = { w: 1, h: 1, px: 1 }
  let nitidez = innerWidth < 861 ? 1.3 : 2, canais, W = 1, H = 1, reg = { w: 1, h: 1 }
  const mede = (w, h) => {
    W = w
    H = h
    r.setPixelRatio(Math.min(devicePixelRatio, w < 861 ? 1.75 : 1.5, nitidez))
    r.setSize(w, h, false)
    pos.mede()
    cam.aspect = w / h
    const a = w / h, q = P.VIDRO
    reg = a > q.w / q.h ? { w: q.w, h: q.w / a } : { w: q.h * a, h: q.h }
    const tg = Math.tan((cam.fov / 2) * (Math.PI / 180)), util = w > 860 ? 0.66 : 1, alt = w > 860 ? 1 : 0.7
    const dist = (lw, lh) => Math.log(Math.max(lh / 2 / tg / alt, lw / 2 / (tg * a * util)))
    const L = PL.map((k) => [k[0], k[1], k[2], k[3], k[4], k[5], dist(k[6] * (a < 0.8 ? (k[6] > 8 ? 0.66 : 0.85) : 1), k[7]), k[8]])
    const f = [alvoFim.x, alvoFim.y, alvoFim.z, (TELA.giro * 180) / Math.PI, 0]
    L.push([20, ...f, Math.log(reg.h / 2 / tg) + 0.42, 0.2], [21.7, ...f, Math.log(reg.h / 2 / tg), 0])
    // no monitor em pé a página cabe pela largura e continua para baixo; a câmera para no topo dela
    const q2 = P.VIDRO2, lw = Math.min(q2.w, q2.h * a), lh = lw / a, g2 = (TELA2.giro * 180) / Math.PI
    folha = { w: lw, h: q2.h, px: (q2.h * w) / lw, sobra: (((q2.w - lw) / 2) * w) / lw }
    const topo = noVidro2(0, q2.y + q2.h / 2 - lh / 2), m2 = noVidro2(0, q2.y), f2 = [topo.x, topo.y, topo.z, g2, 0]
    const estreita = a < 0.8
    L.push([FIM + 0.1, ...f, Math.log(reg.h / 2 / tg), 0],
      [24.1, estreita ? 4 : 4.35, 2.05, -0.9, -13, 7, Math.max(Math.log(5.9 / 2 / tg), Math.log((estreita ? 5.4 : 8.6) / 2 / (tg * a))), 0],
      [26.2, m2.x, m2.y - 0.05, m2.z, g2 + 3, 3, Math.max(Math.log(5.3 / 2 / tg), Math.log(3.3 / 2 / (tg * a))), 0],
      [FIM2 - 0.3, ...f2, Math.log(lh / 2 / tg), 0])
    canais = [1, 2, 3, 4, 5, 6, 7].map((i) => curve(L.map((k) => [k[0], k[i]])))
  }

  const olha = V(), bico = V()
  let tAntes = 0
  // ---- simulação: anda em passos fixos, com o relógio real
  let ant = null, pinga = 0
  const S = V(), vS = V(), dS = V()
  const fisica = (t, rel, e) => {
    let dt = ant ? rel - ant.rel : 0
    const salto = !ant || dt < 0 || dt > 0.25 || Math.abs(t - ant.t) > 0.4
    const cj = { x: jarra.position.x, z: jarra.position.z, y: e.nJ, raio: 0.6, fundo: jarra.position.y, borda: jarra.position.y + 1.1, onda: jarra.userData.onda, pinga: salto ? null : aoPingar }, cx = { x: xic.position.x, z: xic.position.z, y: Math.max(e.nX, 0.17), raio: 0.41, fundo: xic.position.y, borda: xic.position.y + 0.64, onda: xic.userData.onda }
    const cf = { x: coador.position.x, z: coador.position.z, y: e.pY, raio: 0.52, borda: coador.position.y + 0.9, fundo: coador.position.y + 0.1 }, copos = [cx, cf, cj]
    if (salto) {
      // a pessoa pulou para outro ponto: recomeça já em regime
      respingos.zera()
      agua.zera()
      cafe.zera()
      for (const o of [jarra, xic]) o.userData.onda.zera(), o.userData.bal.zera(o.position)
      dt = 0.5
      ant = { ...e, t, rel }
    } else if (dt > 0.0005) for (const o of [jarra, xic]) o.userData.bal.anda(o.position, dt)
    const n = Math.min(120, Math.round(dt / liq.PASSO)), h = liq.PASSO
    for (let i = 0; i < n; i++) {
      const k = (i + 1) / n
      const boca = (j, a, b, f, ga, gb, alvo) => {
        S.lerpVectors(a, b, k)
        vS.subVectors(b, a).divideScalar(dt).clampLength(0, 6)
        const g = mix(ga, gb, k)
        dS.set(Math.cos(g * 0.8), Math.sin(g * 0.8) * 0.8, 0).multiplyScalar(0.42)
        j.anda(h, f, S, dS, vS, alvo)
      }
      boca(agua, ant.bA, e.bA, e.fA, ant.angA, e.angA, cf)
      boca(cafe, ant.bC, e.bC, e.fC, ant.angC, e.angC, cx)
      // gotejo do filtro para a jarra
      pinga -= h * (t > 4.5 && t < 9.4 ? 1 : 0.35)
      if (pinga < 0 && t > 4.4 && t < 10.3) {
        pinga = 0.03 + Math.random() * 0.05
        respingos.nasce(S.set(coador.position.x + 0.02, coador.position.y - 0.06, coador.position.z), vS.set((Math.random() - 0.5) * 0.4, -1, (Math.random() - 0.5) * 0.4), 0.02 + Math.random() * 0.012)
      }
      respingos.anda(h, copos)
      if (e.cheiaJ > 0.02) jarra.userData.onda.anda(h)
      if (e.cheiaX > 0.01) xic.userData.onda.anda(h)
    }
    if (n || salto) ant = { ...e, t, rel }
    agua.envia()
    cafe.envia()
    respingos.envia()
    xic.userData.onda.centro.copy(xic.position)
    jarra.userData.onda.envia()
    xic.userData.onda.envia()
  }
  const cantos = [[-1, 1], [1, 1], [1, -1], [-1, -1]]
  // t: tempo da cena · rel: relógio contínuo · mx, my: mouse de -1 a 1. Devolve os cantos da página na tela.
  const desenha = (t, rel, mx, my) => {
    // ---- chaleira
    const sai = vai(t, 1.3, 3.5), volta = vai(t, 8.5, 10.1), k = sai - volta
    const rega = suave(t, 3.7, 4.4) * (1 - suave(t, 7.6, 8.3)), ang = -0.5 * (suave(t, 3.1, 3.9) - suave(t, 8.1, 8.8))
    const roda = t * 2.6, raio = rega * (0.14 + 0.13 * Math.sin(t * 0.9))
    const bAlvo = V(-2.42 + Math.cos(roda) * raio, 2.98, 0.2 + Math.sin(roda) * raio), pr = peloBico(chaleira, bAlvo, ang)
    chaleira.position.set(mix(-4.5, pr.x, k), mix(0, pr.y, k) + 0.55 * Math.sin(Math.PI * limita(k)) , mix(0.5, pr.z, k))
    if (chaleira.position.y < 0) chaleira.position.y = 0
    chaleira.rotation.z = ang + 0.1 * Math.sin(limita((t - 1.3) / 1.6) * Math.PI) * (t < 3 ? 1 : 0)
    // ---- coador
    const cheio = suave(t, 4.1, 6) * (1 - suave(t, 8.1, 10.2))
    const tira = vai(t, 10.5, 12.1)
    coador.position.set(mix(-2.4, -3.35, tira), mix(1.33, 0.05, suave(t, 11, 12.1)) + 0.7 * Math.sin(Math.PI * limita((t - 10.5) / 1.6)), mix(0.2, 1.75, tira))
    const pY = coador.position.y + coador.userData.po(0.12 + 0.8 * cheio, suave(t, 4, 4.6), roda * 0.12 * rega + 0.4)
    chaleira.rotation.x = treme(t, 10, 27, 0.014)
    coador.rotation.x = treme(t, 12, 36, 0.016)
    chaleira.updateMatrixWorld()
    bico.copy(chaleira.userData.bico).applyMatrix4(chaleira.matrixWorld)
    const bA = bico.clone(), { agua: fA, cafe: fC } = fluxo(t)
    // ---- jarra e xícara
    const servido = suave(t, 13.35, 15.1), vol = 0.62 * limita((t - 4.8) / 5.2) ** 1.05 - 0.2 * servido
    const leva = vai(t, 11.8, 13.2), traz = vai(t, 15.3, 16.8), j = leva - traz
    const boca = tomba(vol), aJ = -(suave(t, 12.5, 13.4) - suave(t, 15.05, 15.8)) * boca * (0.88 + 0.12 * suave(t, 13.1, 13.4) * (1 - suave(t, 15, 15.2)))
    const pj = peloBico(jarra, V(-0.2, 1.14 + 0.85 * (1 - limita(-aJ / (boca * 0.88))), 1.05), aJ)
    jarra.position.set(mix(-2.4, pj.x, j), mix(0.14, pj.y, j) + 0.85 * Math.sin(Math.PI * limita(j)), mix(0.2, pj.z, j))
    if (jarra.position.y < 0.14) jarra.position.y = 0.14
    jarra.rotation.z = aJ
    jarra.rotation.x = treme(t, 16.7, 30, 0.012)
    jarra.updateMatrixWorld()
    const nJ = jarra.userData.nivel(vol, aJ) + jarra.position.y
    const xv = vai(t, 16.7, 18.2)
    xic.position.set(mix(0, 5.38, xv), 0.95 * Math.sin(Math.PI * limita((t - 16.7) / 1.5)) ** 1.0, mix(1.05, 0.95, xv))
    xic.rotation.z = -0.05 * Math.sin(limita((t - 16.7) / 1.5) * Math.PI * 2)
    xic.rotation.x = treme(t, 18.05)
    xic.rotation.z += treme(t, 18.1, 41, 0.014)
    const nX = xic.userData.nivel(0.86 * servido) + xic.position.y
    bico.set(0.385, 1.06, 0).applyMatrix4(jarra.matrixWorld)
    fisica(t, rel, { fA, bA, angA: ang, pY, fC, bC: bico.clone(), angC: aJ, nJ, nX, cheiaJ: vol, cheiaX: servido })
    balanca.userData.mostra(limita(t - 3.8, 0, 6.4) * 28, limita((t - 3.8) / 4.6) * 300)
    manchas.forEach(([o, m]) => {
      m.position.set(o.position.x, 0.004, o.position.z)
      m.material.opacity = 0.62 * Math.max(0, 1 - o.position.y / 0.5) ** 2
    })
    // ---- ambiente
    planta.userData.vive(rel)
    quarto.userData.vive(rel)
    const aceso = suave(t, 18.2, 18.9)
    tela.userData.acende(aceso)
    const aceso2 = suave(t, 23.6, 24.8)
    tela2.userData.acende(aceso2)
    // ---- câmera
    const m = canais.map((f) => f(t)), livre = 1 - suave(t, 18.4, 20.4) + 0.6 * suave(t, 22.8, 24) * (1 - suave(t, 26, 28))
    const az = ((m[3] + mx * 5 * livre) * Math.PI) / 180, el = ((m[4] - my * 3 * livre) * Math.PI) / 180, d = Math.exp(m[5])
    olha.set(m[0], m[1], m[2])
    cam.position.set(olha.x + Math.sin(az) * Math.cos(el) * d, olha.y + Math.sin(el) * d, olha.z + Math.cos(az) * Math.cos(el) * d)
    cam.lookAt(olha)
    c.fog.near = d + 5
    c.fog.far = d + 27
    const larga = W > 860
    cam.setViewOffset(W, H, larga ? -0.155 * W * m[6] : 0, larga ? 0 : 0.15 * H * m[6], W, H)
    cam.updateMatrixWorld()
    // ---- vapor
    const onde = [[coador.position, pY - 0.05, suave(t, 4.3, 5.4) * (1 - suave(t, 9.6, 11))], [jarra.position, jarra.position.y + 1.05, suave(t, 10.8, 11.8) * (1 - suave(t, 12, 12.7)) * 0.8], [xic.position, nX - 0.02, suave(t, 13.7, 15) * (1 - suave(t, 19, 19.8)) + 0.7 * suave(t, 23, 24.2)]]
    vap.forEach((v, i) => {
      const [p, y, f] = onde[i]
      v.visible = f > 0.01
      v.position.set(p.x, y, p.z)
      v.rotation.y = Math.atan2(cam.position.x - p.x, cam.position.z - p.z)
      v.material.uniforms.t.value = rel
      v.material.uniforms.f.value = f
    })
    // na troca de monitor nada se move na mesa: a sombra do quadro anterior serve
    pos.pinta(rel, Math.min(t, tAntes) > 18.4)
    tAntes = t
    // cantos de uma folha na tela; null se algum ficou atrás da câmera
    const projeta = (pts) => {
      const p = pts.map((v) => {
        const frente = v.clone().applyMatrix4(cam.matrixWorldInverse).z < -0.05
        v.project(cam)
        return frente && [((v.x + 1) / 2) * W, ((1 - v.y) / 2) * H]
      })
      return p.every(Boolean) ? p : null
    }
    const y2 = P.VIDRO2.y + folha.h / 2
    return {
      aceso, aceso2, alto2: folha.px, sobra2: folha.sobra,
      p: aceso > 0 ? projeta(cantos.map(([x, y]) => V((x * reg.w) / 2, P.VIDRO.y + (y * reg.h) / 2, 0.085).applyAxisAngle(eixo, TELA.giro).add(tela.position))) : null,
      p2: aceso2 > 0 ? projeta(cantos.map(([x, y]) => noVidro2((x * folha.w) / 2, y > 0 ? y2 : y2 - folha.h))) : null,
    }
  }
  // aparelho lento: menos pontos, mais fluidez
  const alivia = () => {
    // já no mínimo de pontos: abre mão dos efeitos mais caros, um por vez
    if (nitidez <= 1) {
      const k = ['reflexo', 'volume', 'borrao'].find((e) => pos.usa[e])
      if (k) pos.usa[k] = false
      return
    }
    nitidez = Math.max(1, Math.min(nitidez, devicePixelRatio, W < 861 ? 1.75 : 1.5) - 0.25)
    mede(W, H)
  }
  // compila os materiais e envia as imagens aos poucos, enquanto a pessoa vê outra coisa
  const prepara = async (folga) => {
    const pausa = () => new Promise((ok) => (window.requestIdleCallback ? requestIdleCallback(ok, { timeout: 400 }) : setTimeout(ok, 60)))
    await r.compileAsync(c, cam).catch(() => {})
    const imgs = new Set()
    c.traverse((o) => [o.material].flat().forEach((m) => m && Object.values(m).forEach((v) => v?.isTexture && v.image && !v.isRenderTargetTexture && imgs.add(v))))
    for (const t of imgs) {
      await pausa()
      if (t.image.complete !== false) r.initTexture(t)
    }
    for (let i = 0; i < 40 && !folga(); i++) await new Promise((ok) => setTimeout(ok, 250))
  }
  return { mede, desenha, alivia, prepara, luz, r, c, pos, jarra, xic }
}
