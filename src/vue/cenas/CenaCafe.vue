<template>
  <section id="pausa" ref="raiz" class="cafe" :class="{ parado: falhou }">
    <div ref="palco" class="palco">
      <img v-if="falhou" class="parada" src="/images/home/quarto.webp" :alt="ui.ariaRoom" />
      <canvas v-else ref="tela" role="img" :aria-label="ui.cnAriaCoffee"></canvas>
      <div ref="texto" class="texto">
        <p class="kick">{{ ui.cnCoffeeKicker }}</p>
        <div class="frases">
          <h2 v-for="(f, i) in ui.cnCoffeeLines" :key="i" :class="{ on: i === frase }">{{ f }}</h2>
        </div>
        <ControlesCena v-if="!falhou" :ui="ui" :estado="estado" :segura="segura" com-som @pula="cena()?.pula()" @alterna="cena()?.alterna()" />
      </div>
    </div>
  </section>
  <!-- o site que aparece dentro do monitor e depois ocupa a janela inteira -->
  <div ref="pagina" class="pagina" :class="{ parado: falhou }"><slot /></div>
</template>

<script setup>
import { ref } from 'vue'
import ControlesCena from './ControlesCena.vue'
import { usaCena } from './usaCena.js'

defineProps({ ui: { type: Object, required: true } })
const raiz = ref(null), palco = ref(null), tela = ref(null), texto = ref(null), pagina = ref(null)
const frase = ref(0)
const estado = ref('idle')
const segura = ref(0)

const { falhou, cena } = usaCena(raiz, async (saiu) => {
  const { montaCafe } = await import('/src/scenes/cafe.js')
  if (saiu()) return null
  return montaCafe({
    box: raiz.value,
    stage: palco.value,
    cv: tela.value,
    txt: texto.value,
    page: pagina.value,
    aoFrase: (n) => (frase.value = n),
    aoMudar: (e) => (estado.value = e),
    aoSegurar: (v) => (segura.value = v),
  })
})
</script>

<style scoped>
.cafe { height: 680vh; height: 680svh; background: #0E1B2B; color: #E6EAED }
.palco { position: sticky; top: 0; height: 100vh; height: 100svh; overflow: hidden }
canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block }
.texto { position: absolute; left: max(40px, calc(50vw - 660px)); top: 0; bottom: 0; width: min(36vw, 480px); display: flex; flex-direction: column; justify-content: center; gap: 24px }
.kick { margin: 0; font: 500 14px 'JetBrains Mono', monospace; color: #2AC38B }
.frases { display: grid }
h2 { margin: 0; grid-area: 1 / 1; font: 800 clamp(36px, 4.4vw, 64px)/1 'Bricolage Grotesque', sans-serif; letter-spacing: -.02em; text-wrap: balance; opacity: 0; transform: translateY(16px); transition: opacity .35s, transform .35s; visibility: hidden }
h2.on { opacity: 1; transform: none; visibility: visible }
.pagina { position: relative; z-index: 3; margin-top: -100vh; margin-top: -100svh; min-height: 100vh; min-height: 100svh; background: #E6EAED; transform-origin: 0 0 }
.cafe.parado { height: 100vh; height: 100svh }
.pagina.parado { margin-top: 0 }
.parada { position: absolute; right: 8vw; top: 7%; height: 86%; border-radius: 28px; border: 3px solid #E6EAED }
@media (max-width: 860px) {
  .cafe { height: 600svh }
  .texto { left: 20px; right: 20px; width: auto; top: calc(62% + 24px); bottom: 16px; gap: 14px; justify-content: flex-start }
  h2 { font-size: 32px }
  .parada { left: 20px; right: 20px; top: 12px; width: calc(100% - 40px); height: 60%; object-fit: cover }
}
@media (prefers-reduced-motion: reduce) {
  .cafe { height: 100vh; height: 100svh }
  .pagina { margin-top: 0 }
  h2 { transition: none }
}
</style>
