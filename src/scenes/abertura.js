// Abertura do toca-discos: só o disco. Ele chega da ilustração do topo de frente para a câmera,
// deita no ar, pousa no prato e a agulha desce. o: 0 (acabou de chegar) a 1 (tocando).
import * as T from 'three'
import { settle } from './rig.js'
import { limita as clamp, mistura as mix, suave as ease } from './util.js'

const V = (x, y, z) => new T.Vector3(x, y, z)
const POUSO = 0.62
export const DISCO = '/images/home/disco.webp'
export const FOLGA = 150 / 148 // o recorte sobra um pouco em volta do disco

export function criaAbertura({ disc, spin, deck, C, RD, wake }) {
  const cA = V(0.9, 3.3, 10.2), lA = V(0, 0.75, 0)
  const chega = V(0.05, 2.2, 1.2), alto = V(C.x, 1.75, 0.1)
  const reto = new T.Quaternion(), deita = new T.Quaternion().setFromAxisAngle(V(1, 0, 0), Math.PI / 2)
  const olho = new T.PerspectiveCamera(32, 1, 0.1, 60), frente = new T.Quaternion()

  // o desenho da ilustração cobre o disco 3D e some enquanto ele deita
  const lado = RD * 2 * FOLGA
  const pintura = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false })
  const capa = new T.Mesh(new T.PlaneGeometry(lado, lado).rotateX(-Math.PI / 2), pintura)
  capa.position.y = 0.03
  capa.visible = false
  spin.add(capa)
  let carregou = false
  const pronto = new Promise((ok) => {
    pintura.map = new T.TextureLoader().load(DISCO, () => { carregou = true; ok(); wake() }, undefined, ok)
    pintura.map.colorSpace = T.SRGBColorSpace
    pintura.map.anisotropy = 8
  })
  const mira = (fit, aspect) => {
    olho.position.copy(cA).sub(lA).multiplyScalar(fit).add(lA)
    olho.lookAt(lA)
    olho.aspect = aspect
    olho.updateProjectionMatrix()
    olho.updateMatrixWorld()
    frente.copy(olho.quaternion).multiply(deita)
  }
  return {
    lA,
    pronto,
    olho,
    // centro e raio do disco, em pixels do palco, no instante em que ele chega
    alvo(w, h, fit) {
      mira(fit, w / h)
      const q = chega.clone().applyMatrix4(olho.matrixWorldInverse), a = Math.tan((16 * Math.PI) / 180)
      return { x: w / 2 + (q.x / -q.z / a) * (h / 2), y: h / 2 - (q.y / -q.z / a) * (h / 2), r: (RD / -q.z / a) * (h / 2) }
    },
    aquece() {
      capa.visible = true
    },
    move(o, fit, aspect) {
      capa.visible = carregou && o < 0.45
      if (o >= 1) return
      mira(fit, aspect)
      const sobe = ease(o, 0, 0.44), cai = clamp((o - 0.42) / (POUSO - 0.42)), baque = settle(clamp(o - POUSO), 55, 20) * 0.07
      disc.position.lerpVectors(chega, alto, sobe)
      disc.position.y += Math.sin(sobe * Math.PI) * 0.25
      disc.position.lerp(C, cai * cai * mix(0.8, 1, cai))
      disc.quaternion.slerpQuaternions(frente, reto, ease(o, 0.08, 0.5))
      deck.position.y -= baque
      if (o >= POUSO) disc.position.y -= baque
      pintura.opacity = 1 - ease(o, 0.1, 0.42)
    },
  }
}
