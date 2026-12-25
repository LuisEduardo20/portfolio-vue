// Som das cenas: a preferência da pessoa e a permissão do navegador.
// Navegadores bloqueiam som até a primeira interação (clique, toque ou tecla). Até lá, as cenas tocam mudas.
import { reactive } from 'vue'

const lePreferencia = () => {
  try {
    return localStorage.getItem('som') !== 'desligado'
  } catch (e) {
    return true
  }
}

export const som = reactive({
  ligado: lePreferencia(),
  liberado: !!navigator.userActivation?.hasBeenActive,
  get audivel() {
    return this.ligado && this.liberado
  },
})

const midias = new Set()
export const registraMidia = (m) => {
  midias.add(m)
  return () => midias.delete(m)
}

const GESTOS = ['pointerup', 'click', 'keydown']
const libera = (e) => {
  // o próprio botão de som decide sozinho; senão o mesmo clique ligaria e desligaria
  if (e.target.closest?.('[data-som]')) return
  if (navigator.userActivation && !navigator.userActivation.isActive) return
  // o Safari libera um elemento de cada vez, e só dentro do gesto
  if (som.ligado) for (const m of midias) m.destrava()
  som.liberado = true
  for (const g of GESTOS) removeEventListener(g, libera, true)
}
const espera = () => {
  for (const g of GESTOS) addEventListener(g, libera, true)
}
if (!som.liberado) espera()

// o navegador recusou tocar com som: volta a esperar uma interação
export const bloqueiaSom = () => {
  som.liberado = false
  espera()
}

export const alternaSom = () => {
  som.ligado = !(som.ligado && som.liberado)
  som.liberado = true
  if (som.ligado) for (const m of midias) m.destrava()
  try {
    localStorage.setItem('som', som.ligado ? 'ligado' : 'desligado')
  } catch (e) {
    /* sem armazenamento, vale só para esta visita */
  }
}
