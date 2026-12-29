// O disco da ilustração do topo sai dela e vai até o palco. A ilustração fica parada, com o sol no lugar dele.
// Enquanto voa, o disco é uma imagem na página; ao chegar, o disco 3D continua do mesmo ponto e do mesmo tamanho.
import { DISCO, FOLGA } from './abertura.js'
import { limita, menosMovimento, mistura, suave } from './util.js'

// centro e raio do disco na ilustração, em frações do lado dela
const X = 803 / 1024, Y = 253 / 1024, R = 148 / 1024

// alvo(): onde o disco 3D aparece, em pixels do palco
export const criaVoo = (palco, alvo) => {
  const capa = document.getElementById('capa'), sol = capa?.querySelector('[data-sol]')
  if (!sol || menosMovimento.matches) return { leva() {}, destroi() {}, noAr: false, giro: 0 }
  const el = new Image()
  el.src = DISCO
  el.alt = ''
  el.setAttribute('aria-hidden', 'true')
  el.style.cssText = 'position:absolute;left:0;top:0;width:300px;height:300px;margin:-150px 0 0 -150px;border-radius:50%;z-index:5;pointer-events:none;visibility:hidden;will-change:transform'
  document.body.append(el)
  const voo = {
    noAr: true,
    giro: 0,
    // chegou: o disco 3D já assumiu e a ilustração volta a ter o disco dela
    leva(chegou) {
      if (chegou) {
        voo.noAr = false
        el.style.visibility = sol.style.visibility = 'hidden'
        return
      }
      const a = capa.getBoundingClientRect(), p = palco.getBoundingClientRect()
      const x0 = a.left + a.width * X, y0 = a.top + a.height * Y, fim = palco.parentNode.getBoundingClientRect().top + scrollY
      // 0: no lugar dele, na ilustração · 1: o palco chegou ao alto da janela
      const sai = limita(y0 + scrollY - innerHeight * 0.4, 0, fim - innerHeight * 0.75), u = limita((scrollY - sai) / (fim - sai))
      const e = suave(u, 0, 1), voa = u > 0 && u < 1
      voo.noAr = u < 1
      voo.giro = e * Math.PI * 2
      sol.style.visibility = u > 0 ? 'visible' : 'hidden'
      el.style.visibility = voa ? 'visible' : 'hidden'
      if (!voa) return
      const b = alvo(), base = document.body.getBoundingClientRect(), r = mistura(a.width * R, b.r, e)
      // desce primeiro e só depois atravessa, para não passar na frente dos rostos
      const x = mistura(x0, p.left + b.x, suave(u, 0.3, 1)), y = mistura(y0, p.top + b.y, suave(u, 0, 0.92))
      el.style.transform = `translate(${x - base.left}px, ${y - base.top}px) rotate(${voo.giro}rad) scale(${(r * FOLGA) / 150})`
      el.style.boxShadow = `0 0 ${50 * Math.sin(u * Math.PI)}px rgba(14, 27, 43, ${0.55 * Math.sin(u * Math.PI)})`
    },
    destroi() {
      el.remove()
      sol.style.visibility = 'hidden'
    },
  }
  return voo
}
