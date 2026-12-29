<!-- Voltar e avançar de seção. Durante a animação, os dois pulam o que falta dela. -->
<template>
  <div class="ctl" role="group" :aria-label="ui.cnNav">
    <button type="button" @click="$emit('volta')">{{ ui.cnBack }}</button>
    <button v-if="!ultima || estado !== 'done'" type="button" class="ctl-pula" @click="$emit('avanca')">{{ (estado === 'done' && proximo) || ui.cnSkip }}</button>
    <button v-if="comSom && estado === 'play'" type="button" class="ctl-som" data-som :aria-pressed="som.audivel" :aria-label="ui.cnSound" :title="som.audivel ? ui.cnSoundOn : ui.cnSoundOff" @click="alternaSom">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M4 9.5v5h3.5L12 18.5V5.5L7.5 9.5z" fill="currentColor" />
        <path v-if="som.audivel" d="M15.5 9a4.5 4.5 0 0 1 0 6M18.2 6.3a8.2 8.2 0 0 1 0 11.4" />
        <path v-else d="M16 9.5l5 5M21 9.5l-5 5" />
      </svg>
    </button>
    <slot />
  </div>
</template>

<script setup>
import { alternaSom, som } from '/src/scenes/som.js'

defineProps({
  ui: { type: Object, required: true },
  estado: { type: String, default: 'idle' }, // idle, play ou done
  proximo: { type: String, default: '' }, // texto do botão de avançar depois que a cena acaba
  ultima: { type: Boolean, default: false }, // sem próxima seção: o botão de avançar só pula a animação
  comSom: { type: Boolean, default: false },
})
defineEmits(['volta', 'avanca'])
</script>

<style scoped>
.ctl { display: flex; flex-wrap: wrap; gap: 10px; align-items: center }
button { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; padding: 0 18px; border-radius: 99px; border: 2px solid #5A6878; background: #0E1B2BD9; color: #E6EAED; font: 700 15px 'DM Sans', sans-serif; cursor: pointer; white-space: nowrap }
button:hover { border-color: #2AC38B }
.ctl-pula { background: #2AC38B; border-color: #2AC38B; color: #0E1B2B }
.ctl-pula:hover { background: #E6EAED; border-color: #E6EAED }
.ctl-som { width: 44px; padding: 0 }
@media (max-width: 860px) { .ctl { gap: 8px } button { padding: 0 14px } }
</style>
