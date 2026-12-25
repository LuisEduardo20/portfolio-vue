<template>
  <div class="ctl" :style="{ '--segura': segura }">
    <button type="button" class="ctl-pula" @click="$emit('pula')">{{ ui.cnSkip }}</button>
    <button v-if="estado !== 'done'" type="button" class="ctl-toca" @click="$emit('alterna')">
      {{ estado === 'play' ? ui.cnPause : ui.cnPlay }}
    </button>
    <button v-if="comSom" type="button" class="ctl-som" data-som :aria-pressed="som.audivel" :aria-label="ui.cnSound" :title="som.audivel ? ui.cnSoundOn : ui.cnSoundOff" @click="alternaSom">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M4 9.5v5h3.5L12 18.5V5.5L7.5 9.5z" fill="currentColor" />
        <path v-if="som.audivel" d="M15.5 9a4.5 4.5 0 0 1 0 6M18.2 6.3a8.2 8.2 0 0 1 0 11.4" />
        <path v-else d="M16 9.5l5 5M21 9.5l-5 5" />
      </svg>
      <span>{{ som.audivel ? ui.cnSoundOn : ui.cnSoundOff }}</span>
    </button>
    <p aria-live="polite">{{ estado === 'play' ? ui.cnHintPlay : estado === 'hand' ? ui.cnHintHand : '' }}</p>
  </div>
</template>

<script setup>
import { alternaSom, som } from '/src/scenes/som.js'

defineProps({
  ui: { type: Object, required: true },
  estado: { type: String, default: 'idle' }, // idle, play, hand (a pessoa assumiu) ou done
  segura: { type: Number, default: 0 }, // quanto falta para assumir o controle, de 0 a 1
  comSom: { type: Boolean, default: false },
})
defineEmits(['pula', 'alterna'])
</script>

<style scoped>
.ctl { display: flex; flex-wrap: wrap; gap: 12px; align-items: center }
button { display: inline-flex; align-items: center; gap: 8px; min-height: 48px; padding: 0 20px; border-radius: 99px; border: 2px solid #5A6878; background: none; color: #E6EAED; font: 700 16px 'DM Sans', sans-serif; cursor: pointer }
button:hover { border-color: #2AC38B }
.ctl-pula { background: #2AC38B; border-color: #2AC38B; color: #0E1B2B }
.ctl-pula:hover { background: #E6EAED; border-color: #E6EAED }
.ctl-toca { min-width: 172px; justify-content: center }
p { flex-basis: 100%; margin: 0; min-height: 1.6em; font-size: 14px; line-height: 1.6; color: #B4C0CC; background: linear-gradient(#2AC38B, #2AC38B) 0 100% / calc(var(--segura, 0) * 100%) 2px no-repeat }
@media (max-width: 860px) {
  .ctl { gap: 8px }
  button { min-height: 44px; padding: 0 14px; font-size: 15px }
  .ctl-toca { min-width: 0 }
  .ctl-som span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%) }
}
@media (prefers-reduced-motion: reduce) { .ctl-toca, .ctl-som { display: none } }
</style>
