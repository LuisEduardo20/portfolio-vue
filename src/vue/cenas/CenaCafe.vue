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
  <div ref="pagina" class="pagina" :class="{ parado: falhou }"><slot :segue="segue" /></div>
  <!-- a troca de visão: a câmera recua e vai para o monitor em pé -->
  <section ref="troca" class="troca" :class="{ parado: falhou }" :aria-label="ui.cnAriaSwitch">
    <div ref="palco2" class="palco">
      <div ref="texto2" class="texto2">
        <ControlesCena :ui="ui" :estado="estado2" :segura="segura2" com-som @pula="cena()?.pula2()" @alterna="cena()?.alterna2()" />
      </div>
    </div>
  </section>
  <div ref="pagina2" class="pagina pagina2" tabindex="-1" :class="{ parado: falhou }"><slot name="lado" /></div>
</template>

<script setup>
import { ref } from 'vue'
import ControlesCena from './ControlesCena.vue'
import { usaCena } from './usaCena.js'

const props = defineProps({ ui: { type: Object, required: true }, linhas: { type: Array, default: () => [] } })
const raiz = ref(null), palco = ref(null), tela = ref(null), texto = ref(null), pagina = ref(null)
const frase = ref(0)
const estado = ref('idle')
const segura = ref(0)
const troca = ref(null), palco2 = ref(null), texto2 = ref(null), pagina2 = ref(null)
const estado2 = ref('idle'), segura2 = ref(0)
const segue = () => (cena() ? cena().segue() : pagina2.value.scrollIntoView())

const { falhou, cena } = usaCena(raiz, async (saiu) => {
  // montar o café é pesado: espera o disco terminar de pousar
  const { tocandoAgora } = await import('/src/scenes/autoplay.js')
  while (tocandoAgora() && !saiu()) await new Promise((ok) => setTimeout(ok, 200))
  const { montaCafe3d } = await import('/src/scenes/cafe3d/index.js')
  if (saiu()) return null
  return montaCafe3d({
    box: raiz.value,
    stage: palco.value,
    cv: tela.value,
    txt: texto.value,
    page: pagina.value,
    troca: troca.value,
    palco2: palco2.value,
    txt2: texto2.value,
    page2: pagina2.value,
    linhas: props.linhas,
    aoMudar2: (e) => (estado2.value = e),
    aoSegurar2: (v) => (segura2.value = v),
    aoFrase: (n) => (frase.value = n),
    aoMudar: (e) => (estado.value = e),
    aoSegurar: (v) => (segura.value = v),
  })
}, '500% 0px')
</script>

<style scoped>
.troca { height: 520vh; height: 520svh; margin-top: -100vh; margin-top: -100svh; background: #0E1B2B; color: #E6EAED }
.troca.parado { display: none }
.texto2 :deep(button:not(.ctl-pula)) { background: #0E1B2BD9 }
.texto2 :deep(p:empty) { display: none }
.texto2 :deep(p:not(:empty)) { justify-self: start; padding: 2px 12px; border-radius: 8px; background-color: #0E1B2BD9; flex: none }
.texto2 { position: absolute; z-index: 1; left: 40px; bottom: 24px; opacity: 0 }
.cafe { height: 900vh; height: 900svh; background: #0E1B2B; color: #E6EAED }
.palco { position: sticky; top: 0; height: 100vh; height: 100svh; overflow: hidden }
.cafe .palco::after { content: ''; position: absolute; inset: 0; pointer-events: none; opacity: var(--veu, 1); background: linear-gradient(90deg, #0E1B2B 0, #0E1B2Bf0 20%, #0E1B2Bcc 30%, #0E1B2B80 39%, #0E1B2B33 48%, transparent 57%) }
canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block }
.texto { position: absolute; z-index: 1; left: max(40px, calc(50vw - 660px)); top: 0; bottom: 0; width: min(30vw, 380px); display: flex; flex-direction: column; justify-content: center; gap: 24px }
.kick { margin: 0; font: 500 14px 'JetBrains Mono', monospace; color: #2AC38B }
.frases { display: grid }
h2 { margin: 0; grid-area: 1 / 1; font: 800 clamp(32px, 3.6vw, 52px)/1 'Bricolage Grotesque', sans-serif; letter-spacing: -.02em; text-wrap: balance; opacity: 0; transform: translateY(16px); transition: opacity .35s, transform .35s; visibility: hidden }
h2.on { opacity: 1; transform: none; visibility: visible }
.pagina { position: relative; z-index: 3; margin-top: -100vh; margin-top: -100svh; min-height: 100vh; min-height: 100svh; background: #0E1B2B; visibility: hidden; transform-origin: 0 0 }
.pagina2 { background: #E6EAED; color: #0E1B2B; outline: 0 }
.cafe.parado { height: 100vh; height: 100svh }
.pagina.parado { margin-top: 0; visibility: visible }
.parada { position: absolute; right: 8vw; top: 7%; height: 86%; border-radius: 28px; border: 3px solid #E6EAED }
@media (max-width: 860px) {
  .texto2 { left: 20px; right: 20px; bottom: 12px }
  .cafe .palco::after { background: linear-gradient(0deg, #0E1B2B 0, #0E1B2Bf2 22%, #0E1B2B99 34%, transparent 46%) }
  .cafe { height: 900svh }
  .texto { left: 20px; right: 20px; width: auto; top: 66%; bottom: 16px; gap: 14px; justify-content: flex-start }
  h2 { font-size: 29px }
  .parada { left: 20px; right: 20px; top: 12px; width: calc(100% - 40px); height: 60%; object-fit: cover }
}
@media (prefers-reduced-motion: reduce) {
  .cafe { height: 100vh; height: 100svh }
  .troca { display: none }
  .pagina { margin-top: 0; visibility: visible }
  h2 { transition: none }
}
</style>
