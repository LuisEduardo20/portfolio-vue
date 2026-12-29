import * as T from 'three'
import { EXRLoader } from 'three/examples/jsm/loaders/EXRLoader.js'
import { curve } from '/src/scenes/rig.js'
import { fluxo } from '/src/scenes/trilha.js'
import { limita, mistura as mix, suave } from '/src/scenes/util.js'
import * as P from './pecas.js'
import { liquidos } from './fisica.js'
import { monta as montaPos } from './pos.js'

export const FIM = 22 // a câmera chegou ao primeiro monitor
export const FIM2 = 29.5 // e aqui, ao segundo
const V = (x, y, z) => new T.Vector3(x, y, z)
// movimento de quem leva um objeto com a mão: acelera e freia sem solavanco
const vai = (t, a, b) => {
  const u = limita((t - a) / (b - a))
  return u * u * u * (10 + u * (6 * u - 15))
}
// louça que toca a mesa: treme rápido e para
const treme = (t, t0, f = 34, a = 0.02) => (t > t0 ? a * Math.exp(-(t - t0) * 7) * Math.sin((t - t0) * f) : 0)
const FONE = { x: -0.42, z: -0.75, giro: 0.1 }
const TELA = { x: 2.7, z: -1.35, giro: -0.12 }, TELA2 = { x: 6.4, z: -0.45, giro: -0.42 }

// cel: enquadramento de celular, em que a câmera termina no celular e não no monitor
export const monta = (canvas, linhas = [], cel = false, pagina = null) => {
  if (cel) Object.assign(P.VIDRO2, { w: 2.3, h: 4.4, y: 2.56 })
  const aoPingar = null
  const r = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })
  r.localClippingEnabled = true
  r.shadowMap.enabled = true
  r.transmissionResolutionScale = 1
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
  sol.shadow.mapSize.setScalar(4096)
  Object.assign(sol.shadow.camera, { left: -7.5, right: 7.5, top: 6.6, bottom: -3.4, near: 2, far: 24 })
  sol.shadow.radius = 5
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
    chaleira = poe(P.chaleira(), -4.5, 0, 0.5), xic = poe(P.xicara(), 0, 0, 1.05, 0.0), tela = poe(P.monitor(!cel), TELA.x, 0, TELA.z, TELA.giro), planta = poe(P.planta(), 5.0, 0, -2.45), tela2 = poe(P.monitorEmPe(pagina, linhas), TELA2.x, 0, TELA2.z, TELA2.giro)
  const fone = poe(P.celular(cel), FONE.x, 0, FONE.z, FONE.giro)
  const tecl = poe(P.teclado(), 2.6, 0, 0.55, -0.06)
  const graos = poe(P.graos(), -4.7, 0, -1.55)
  const mouse = poe(new T.Group(), 4.35, 0, 0.6), corpo = P.malha(new T.SphereGeometry(1, 32, 24), P.mat('#1b1c1f', { roughness: 0.5 }), 0, 0.05, 0)
  corpo.scale.set(0.2, 0.13, 0.31)
  mouse.add(corpo)

  // sombra de contato: escurece o tampo logo abaixo de cada peça e some quando ela sobe
  const manchas = [[chaleira, 0.95], [xic, 0.72], [coador, 0.85], [planta, 0.62], [tela2, 0.85, 0.72], [mouse, 0.4], [balanca, 1.18], [graos, 0.66], [tecl, 1.5, 0.42], [tela, 0.95, 0.72], [fone, 0.42, 0.36]].map(([o, w, h = w]) => {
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
    ...(cel ? [[17, 0.3, 0.95, 0.2, 15, 17, 3.1, 3.4, 1], [18.6, -0.1, 1, -0.5, 9, 9, 2.6, 3, 0.6]] : [[17, 1.4, 1.1, 0.4, 12, 17, 6, 4.2, 1], [18.6, 2.7, 1.8, -0.5, 1, 9, 6.6, 4.8, 0.75]]),
  ]
  const casa = cel ? FONE : TELA, V1 = cel ? P.VIDRO3 : P.VIDRO, Z1 = cel ? 0.052 : 0.085, alvoFim = V(0, V1.y, Z1).applyAxisAngle(V(0, 1, 0), casa.giro).add((cel ? fone : tela).position)
  const eixo = V(0, 1, 0), noVidro2 = (x, y) => V(x, y, 0.085).applyAxisAngle(eixo, TELA2.giro).add(tela2.position)
  // parte da altura do quadro que o vidro em pé ocupa quando a câmera chega: sobra espaço para a moldura inteira
  const CABE = cel ? 0.74 : 0.6
  let canais, W = 1, H = 1
  const mede = (w, h) => {
    W = w
    H = h
    r.setPixelRatio(1)
    r.setSize(w, h, false)
    pos.mede()
    cam.aspect = w / h
    // o vídeo é cortado para caber em cada janela: o assunto fica no miolo do quadro
    const a = w / h, tg = Math.tan((cam.fov / 2) * (Math.PI / 180)), util = cel ? 0.84 : 0.66, alt = cel ? 0.7 : 0.8
    const dist = (lw, lh) => Math.log(Math.max(lh / 2 / tg / alt, lw / 2 / (tg * a * util)))
    const L = PL.map((k) => [k[0], k[1], k[2], k[3], k[4], k[5], dist(k[6] * (cel ? (k[6] > 8 ? 0.66 : 0.85) : 1), k[7]), k[8]])
    const giro = (casa.giro * 180) / Math.PI, d1 = cel ? V1.h / 0.7 / 2 / tg : V1.w / 0.74 / 2 / (tg * a), f = [alvoFim.x, alvoFim.y, alvoFim.z, giro, 0]
    L.push([20, ...f, Math.log(d1) + 0.3, 0.2], [21.7, ...f, Math.log(d1), 0])
    const q2 = P.VIDRO2, g2 = (TELA2.giro * 180) / Math.PI, m2 = noVidro2(0, q2.y), f2 = [m2.x, m2.y, m2.z, g2, 0]
    L.push([FIM + 0.1, ...f, Math.log(d1), 0],
      [24.1, cel ? 3 : 4.35, 2.05, -0.9, -13, 7, Math.max(Math.log(6.6 / 2 / tg), Math.log((cel ? 6.4 : 9.6) / 2 / (tg * a))), 0],
      [26.2, m2.x, m2.y - 0.05, m2.z, g2 + 3, 3, Math.log((q2.h / CABE / 2 / tg) * 1.12), 0],
      [FIM2 - 0.3, ...f2, Math.log(q2.h / CABE / 2 / tg), 0])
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
  // t: tempo da cena · rel: relógio contínuo · quando: instante mostrado nas telas, se a câmera anda para trás · mx, my: mouse de -1 a 1. Devolve os cantos da página na tela.
  const desenha = (t, rel, sem, quando = t) => {
    const mx = 0, my = 0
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
    // a xícara vai para perto de quem vai mostrar a vila: ao lado do celular ou do outro lado do monitor, junto ao mouse
    const pousa = cel ? 18.2 : 18.6, dura = pousa - 16.7, xv = vai(t, 16.7, pousa)
    xic.position.set(mix(0, cel ? 0.72 : 4, xv), (cel ? 0.95 : 1.05) * Math.sin(Math.PI * limita((t - 16.7) / dura)), mix(1.05, cel ? 0.1 : -0.3, xv))
    xic.rotation.z = -0.05 * Math.sin(limita((t - 16.7) / dura) * Math.PI * 2)
    xic.rotation.x = treme(t, pousa - 0.15)
    xic.rotation.z += treme(t, pousa - 0.1, 41, 0.014)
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
    const casaT = cel ? 18.3 : 17.9
    ;(cel ? fone : tela).userData.acende(quando - casaT)
    tela2.userData.acende(quando - 24)
    // ---- câmera
    const m = canais.map((f) => f(t)), livre = 1 - suave(t, 18.4, 20.4) + 0.6 * suave(t, 22.8, 24) * (1 - suave(t, 26, 28))
    const az = ((m[3] + mx * 5 * livre) * Math.PI) / 180, el = ((m[4] - my * 3 * livre) * Math.PI) / 180, d = Math.exp(m[5])
    olha.set(m[0], m[1], m[2])
    cam.position.set(olha.x + Math.sin(az) * Math.cos(el) * d, olha.y + Math.sin(el) * d, olha.z + Math.cos(az) * Math.cos(el) * d)
    cam.lookAt(olha)
    c.fog.near = d + 5
    c.fog.far = d + 27
    const larga = !cel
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
    if (sem) return
    pos.pinta(rel, Math.min(t, tAntes) > 18.6)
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
    const vidro = (o, v, z, giro) => projeta(cantos.map(([x, y]) => V((x * v.w) / 2, v.y + (y * v.h) / 2, z).applyAxisAngle(eixo, giro).add(o.position)))
    return { p: vidro(cel ? fone : tela, V1, Z1, casa.giro), p2: vidro(tela2, P.VIDRO2, 0.085, TELA2.giro) }
  }
  return { mede, desenha, luz, r, c }
}
