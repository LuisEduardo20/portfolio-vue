// Carrega uma cena só quando ela está perto da tela e desmonta junto com o componente.
import { onBeforeUnmount, onMounted, ref } from 'vue'

export function usaCena(raiz, monta, margem = '100% 0px') {
  const falhou = ref(false)
  let cena = null
  let fim = false
  let olho = null
  onMounted(() => {
    olho = new IntersectionObserver(
      async ([e]) => {
        if (!e.isIntersecting) return
        olho.disconnect()
        try {
          const c = await monta(() => fim)
          if (fim) c?.destroi()
          else cena = c
        } catch (erro) {
          // sem WebGL, sem rede ou navegador antigo: o conteúdo continua legível, só que parado
          console.warn('Cena animada indisponível:', erro)
          falhou.value = true
        }
      },
      { rootMargin: margem }
    )
    olho.observe(raiz.value)
  })
  onBeforeUnmount(() => {
    fim = true
    olho?.disconnect()
    cena?.destroi()
  })
  return { falhou, cena: () => cena }
}
