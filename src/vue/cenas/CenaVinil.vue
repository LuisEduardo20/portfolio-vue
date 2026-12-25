<template>
  <section id="faixas" ref="raiz" class="vinil">
    <div class="trilho">
      <div ref="palco" class="palco">
        <img v-if="falhou" class="parada" src="/images/home/quarto.webp" :alt="ui.ariaRoom" />
        <template v-else>
          <canvas ref="tela" role="img" :aria-label="ui.cnAriaVinyl"></canvas>
          <div ref="moldura" class="moldura" aria-hidden="true"></div>
          <p ref="dica" class="dica" aria-hidden="true">{{ ui.cnDrag }}</p>
        </template>
      </div>
      <div ref="passos">
        <div class="passo abertura" :class="{ curta: falhou }">
          <div class="pino">
            <p class="kick">{{ ui.expKicker }}</p>
            <h2>{{ ui.expTitle }}</h2>
            <p class="lead">{{ ui.cnVinylLead }}</p>
            <ControlesCena v-if="!falhou" :ui="ui" :estado="estado" :segura="segura" :com-som="comSom" @pula="cena()?.pula()" @alterna="cena()?.alterna()" />
          </div>
        </div>
        <div v-for="(t, i) in tracks" :key="t.n" class="passo">
          <article class="cartao" :class="{ primeira: !i }" data-cartao>
            <div class="meta">
              <span v-if="!i" class="pill">{{ ui.latestTrack }}</span>
              <span>{{ ui.track }} {{ t.n }}</span><span>{{ t.period }}</span><span>{{ t.dur }}</span>
            </div>
            <h3>{{ t.role }}</h3>
            <p class="lugar">{{ t.placeFull }}</p>
            <p>{{ t.desc }}</p>
            <ul><li v-for="tag in t.allTags" :key="tag">{{ tag }}</li></ul>
          </article>
        </div>
        <div class="passo fim">
          <h2>{{ ui.cnEndA }}</h2>
          <ul class="stats" :aria-label="ui.ariaStats">
            <li v-for="st in stats" :key="st.l"><strong>{{ st.v }}</strong>{{ st.l }}</li>
          </ul>
          <p class="lead">{{ ui.cnEndLead }}</p>
          <button v-if="!falhou" type="button" class="replay" @click="cena()?.deNovo()">{{ ui.replay }}</button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref } from 'vue'
import { CLIPES } from '/src/content/clipes.js'
import ControlesCena from './ControlesCena.vue'
import { usaCena } from './usaCena.js'

const props = defineProps({
  ui: { type: Object, required: true },
  tracks: { type: Array, required: true }, // da mais recente para a mais antiga, com "meses"
  stats: { type: Array, required: true },
})
const raiz = ref(null), palco = ref(null), tela = ref(null), moldura = ref(null), dica = ref(null), passos = ref(null)
const estado = ref('idle')
const segura = ref(0)
const comSom = CLIPES.moto.ativo

const { falhou, cena } = usaCena(raiz, async (saiu) => {
  const { montaVinil } = await import('/src/scenes/vinil.js')
  if (saiu()) return null
  return montaVinil({
    stage: palco.value,
    canvas: tela.value,
    hint: dica.value,
    moldura: moldura.value,
    passos: [...passos.value.children],
    meses: props.tracks.map((t) => t.meses),
    aoMudar: (e) => (estado.value = e),
    aoSegurar: (v) => (segura.value = v),
  })
})
</script>

<style scoped>
.vinil { background: #0E1B2B; color: #E6EAED; font-size: 16px; line-height: 1.6 }
h2, h3, p, ul { margin: 0 }
ul { list-style: none; padding: 0 }
.trilho { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 540px); max-width: 1440px; margin: auto }
.palco { position: sticky; top: 0; height: 100vh; height: 100svh; overflow: hidden; background: #0E1B2B }
canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; touch-action: pan-y; cursor: grab }
canvas.held { cursor: grabbing }
.moldura { position: absolute; inset: 32px 40px; border: 3px solid #E6EAED; border-radius: 28px; box-shadow: 0 0 0 120px #0E1B2B; pointer-events: none }
.dica { position: absolute; left: 50%; translate: -50%; bottom: 20px; white-space: nowrap; padding: 6px 18px; border-radius: 99px; background: #0E1B2B; border: 2px solid #E6EAED; font: 600 22px/1.1 'Caveat', cursive; pointer-events: none; opacity: 0; transition: opacity .4s }
.parada { position: absolute; inset: 0; margin: auto; width: min(70%, 420px); max-height: 86%; object-fit: cover; border-radius: 20px; border: 3px solid #E6EAED }
.passo { min-height: 100vh; display: flex; flex-direction: column; justify-content: center; gap: 20px; padding: 48px 40px 48px 8px }
h2 { font: 800 clamp(44px, 5.4vw, 76px)/.98 'Bricolage Grotesque', sans-serif; letter-spacing: -.02em; text-wrap: balance }
.lead { font-size: 19px; color: #C3CED9; max-width: 30em }
.kick { font: 500 14px 'JetBrains Mono', monospace; color: #2AC38B }
.abertura { display: block; min-height: 0; height: 520vh; padding-top: 0; padding-bottom: 0 }
.abertura.curta { height: auto }
.pino { position: sticky; top: 0; height: 100vh; height: 100svh; display: flex; flex-direction: column; justify-content: center; gap: 20px }
.cartao { background: #16273D; border: 2px solid #33414F; border-radius: 24px; padding: 28px; display: flex; flex-direction: column; gap: 12px; transition: border-color .3s }
.passo[data-ativo] .cartao { border-color: #2AC38B }
.cartao h3 { font: 800 clamp(28px, 3vw, 40px)/1.05 'Bricolage Grotesque', sans-serif; letter-spacing: -.015em }
.meta { display: flex; flex-wrap: wrap; gap: 8px 12px; align-items: center; font: 500 14px 'JetBrains Mono', monospace; color: #B4C0CC }
.lugar { font-size: 19px; font-weight: 700; color: #2AC38B }
.cartao ul { display: flex; flex-wrap: wrap; gap: 8px }
.cartao li { font: 500 13px 'JetBrains Mono', monospace; padding: 4px 10px; border: 1.5px solid #5A6878; border-radius: 99px }
.primeira { background: #E6EAED; color: #0E1B2B; border-color: #E6EAED; box-shadow: 8px 8px 0 #2AC38B }
.primeira p, .primeira .meta, .primeira li { color: #33414F }
.primeira .lugar { color: #1A5FC2 }
.meta .pill { background: #2AC38B; color: #0E1B2B; border: 2px solid #0E1B2B; border-radius: 99px; padding: 4px 12px }
.stats { display: flex; flex-wrap: wrap; gap: 12px 36px }
.stats strong { font: 800 56px/1 'Bricolage Grotesque', sans-serif; color: #2AC38B; display: block }
.replay { align-self: flex-start; min-height: 48px; padding: 0 22px; border-radius: 99px; border: 2px solid #2AC38B; background: none; color: #2AC38B; font: 700 16px 'DM Sans', sans-serif; cursor: pointer }
.replay:hover { background: #2AC38B; color: #0E1B2B }
@media (max-width: 860px) {
  .trilho { display: block }
  .palco { height: 52vh; height: 52svh; z-index: 2; border-bottom: 2px solid #33414F }
  .moldura { inset: 12px; border-radius: 20px }
  .dica { bottom: 4px; font-size: 20px; padding: 4px 14px }
  .passo { min-height: 54svh; padding: 28px 20px; max-width: 640px; margin: auto }
  .passo + .passo { margin-top: 14svh }
  .abertura { height: 440svh; padding: 0 20px }
  .pino { top: 52svh; height: 48svh; gap: 12px }
  h2 { font-size: 38px }
  .cartao { padding: 20px }
  .primeira { box-shadow: 6px 6px 0 #2AC38B }
  .lead { font-size: 17px }
}
@media (prefers-reduced-motion: reduce) { .abertura { height: 200vh } .passo, .dica, .cartao { transition: none } }
</style>
