<template>
  <div ref="raiz">
    <div v-for="(linha, i) in linhas" :key="i" class="linha">
    <article v-for="c in linha" :key="c.cena" class="bn" :style="{ '--r': c.r }">
      <img v-if="falhou" class="quadro" :src="c.img" :alt="c.alt" :style="{ objectPosition: c.pos }" />
      <button v-else type="button" class="quadro" :data-cena="c.cena" :aria-label="`${c.alt}. ${ui.cnTapAria}`"><canvas></canvas></button>
      <span class="num">{{ ui.bonus }} {{ c.n }}</span>
      <h3>{{ c.t }}</h3>
      <p>{{ c.d }}</p>
    </article>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { usaCena } from './usaCena.js'

const props = defineProps({
  ui: { type: Object, required: true },
  bonus: { type: Array, required: true }, // na ordem de BONUS, em src/content/home.js
})
const CENAS = [['bateria', 16 / 9], ['garcom', 3 / 4], ['moto', 4 / 3], ['vendedor', 3 / 4]]
// duas linhas, com o quadro largo de um lado e depois do outro
const linhas = computed(() =>
  [[0, 1], [3, 2]].map((l) => l.map((i) => ({ ...props.bonus[i], cena: CENAS[i][0], r: CENAS[i][1] })))
)
const raiz = ref(null)

const { falhou } = usaCena(raiz, async (saiu) => {
  const { montaBonus } = await import('/src/scenes/bonus.js')
  return saiu() ? null : montaBonus([...raiz.value.querySelectorAll('[data-cena]')])
})
</script>

<style scoped>
.linha { display: flex; gap: 24px; margin-bottom: 24px; align-items: stretch }
.bn { flex: var(--r) 1 0; background: #D3DAE1; border: 3px solid #0E1B2B; border-radius: 26px; box-shadow: 6px 6px 0 #0E1B2B; padding: 14px 14px 22px; display: flex; flex-direction: column; gap: 8px }
.quadro { all: unset; display: block; box-sizing: border-box; width: 100%; cursor: pointer; border-radius: 16px; overflow: hidden; border: 3px solid #0E1B2B; aspect-ratio: var(--r); background: #33414F; margin-bottom: 8px }
img.quadro { object-fit: cover; cursor: auto }
button.quadro { will-change: transform }
.quadro:focus-visible { outline: 3px solid #1A5FC2; outline-offset: 3px }
canvas { display: block; width: 100%; height: 100% }
.bn > :not(.quadro) { margin: 0 4px }
.num { font: 500 12px 'JetBrains Mono', monospace; color: #33414F }
h3 { font: 800 clamp(24px, 2.3vw, 30px)/1.1 'Bricolage Grotesque', sans-serif }
p { color: #33414F; max-width: 62ch; font-size: 16px; line-height: 1.55 }
@media (max-width: 860px) { .linha { flex-direction: column } .bn { flex: none } }
@container (max-width: 700px) { .linha { flex-direction: column } .bn { flex: none } }
</style>
