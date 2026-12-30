<template>
  <section id="pausa" ref="raiz" class="cafe" :class="{ cheia: curto }" :aria-label="ui.cnAriaCoffee">
    <i ref="regua" class="regua"></i>
    <div class="quadro" data-mostra="inicio">
      <img class="q-inicio" :src="`/clipes/cafe-${f}-inicio.webp`" alt="" />
      <video ref="video" muted playsinline preload="auto" aria-hidden="true"></video>
      <img class="q-fim" :src="`/clipes/cafe-${f}-fim.webp`" alt="" />
    </div>
    <div ref="texto" class="texto" aria-hidden="true">
      <p class="kick">{{ ui.cnCoffeeKicker }}</p>
      <div class="frases">
        <h2 v-for="(t, i) in ui.cnCoffeeLines" :key="i" :class="{ on: i === frase }">{{ t }}</h2>
      </div>
    </div>
    <!-- o conteúdo fica dentro da tela do computador ou do celular da cena -->
    <div ref="pagina" class="vidro" inert><canvas v-show="!curto" ref="barra1" aria-hidden="true"></canvas><div class="site"><slot /></div></div>
    <ControlesCena class="nav" :class="{ alto: curto && estado === 'done' }" :ui="ui" :estado="estado" com-som :proximo="curto ? ui.cnNextScreenShort : ui.cnNextScreen" @volta="cena?.c1.volta()" @avanca="estado === 'done' ? segue() : cena?.c1.avanca()">
      <button v-if="estado === 'done'" type="button" class="rever" @click="cena?.c1.toca()">{{ ui.cnReplay }}</button>
    </ControlesCena>
  </section>
  <!-- a troca de visão: a câmera vai para o monitor em pé, e a página segue na largura dele -->
  <section ref="raiz2" class="lado" inert :aria-label="ui.cnAriaSwitch">
    <div class="palco">
      <i ref="linha2" class="linha2"></i>
      <div class="quadro" data-mostra="inicio">
        <img class="q-inicio" :src="`/clipes/cafe-${f}-fim.webp`" alt="" />
        <video ref="video2" muted playsinline preload="auto" aria-hidden="true"></video>
        <video ref="video3" class="q-volta" muted playsinline preload="auto" aria-hidden="true"></video>
        <img class="q-fim" :src="`/clipes/troca-${f}-fim.webp`" alt="" />
      </div>
      <canvas ref="barra2" class="barra2" aria-hidden="true"></canvas>
      <ControlesCena class="nav" :ui="ui" :estado="estado2" ultima @volta="cena?.c2.volta()" @avanca="cena?.c2.avanca()" />
    </div>
    <div ref="pagina2" class="folha" inert><canvas ref="esq" class="esq" aria-hidden="true"></canvas><div class="miolo"><slot name="lado" /></div></div>
  </section>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { formato, montaCafe, telaCheia } from '/src/scenes/cafe.js'
import { menosMovimento } from '/src/scenes/util.js'
import ControlesCena from './ControlesCena.vue'

const props = defineProps({ ui: { type: Object, required: true }, lang: { type: String, default: 'pt' } })
const raiz = ref(null), regua = ref(null), raiz2 = ref(null), video = ref(null), video2 = ref(null), video3 = ref(null), pagina = ref(null), pagina2 = ref(null), texto = ref(null)
const barra1 = ref(null), barra2 = ref(null), esq = ref(null), linha2 = ref(null)
const f = ref(formato()), frase = ref(0), estado = ref('idle'), estado2 = ref('idle'), cena = shallowRef(null), curto = ref(false)
const segue = () => (menosMovimento.matches ? cena.value?.c2.avanca() : estado2.value === 'done' ? cena.value?.c2.avanca() : cena.value?.c2.toca())

const monta = () => {
  curto.value = telaCheia()
  cena.value = montaCafe({
    raiz: raiz.value, regua: regua.value, raiz2: raiz2.value, video: video.value, video2: video2.value, video3: video3.value, lingua: props.lang, pagina: pagina.value, pagina2: pagina2.value, barra1: barra1.value, barra2: barra2.value, esq: esq.value, linha2: linha2.value, texto: texto.value,
    aoFrase: (n) => (frase.value = n), aoMudar: (e) => (estado.value = e), aoMudar2: (e) => (estado2.value = e),
  })
}
watch(() => props.lang, (l) => cena.value?.lingua(l))
// girou o aparelho: troca para a gravação do outro formato
const gira = () => {
  curto.value = telaCheia()
  if (formato() === f.value) return
  f.value = formato()
  cena.value?.destroi()
  monta()
}
onMounted(() => {
  monta()
  addEventListener('resize', gira)
})
onBeforeUnmount(() => {
  removeEventListener('resize', gira)
  cena.value?.destroi()
})
</script>

<style scoped>
/* a cena tem a altura da janela com a barra do navegador escondida (--alto, se o navegador der ainda mais espaço);
   a regua mede a janela com a barra à vista, que é onde os botões e o monitor precisam caber */
.regua { position: absolute; top: 0; width: 0; height: 100vh; height: 100svh; visibility: hidden }
.cafe { position: relative; height: 100vh; height: max(100lvh, var(--alto, 0px)); overflow: hidden; box-shadow: 0 160px 0 #0E1B2B; background: #0E1B2B; color: #E6EAED }
.cafe::after { content: ''; position: absolute; inset: 0; pointer-events: none; opacity: var(--veu, 1); background: linear-gradient(90deg, #0E1B2B 0, #0E1B2Be6 20%, #0E1B2B99 32%, #0E1B2B4d 42%, transparent 55%) }
.quadro { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); transform-origin: 50% 50%; will-change: transform }
.quadro > * { position: absolute; inset: 0; width: 100%; height: 100%; display: block; object-fit: fill }
.quadro > img { opacity: 0 }
.quadro[data-mostra=inicio] > .q-inicio, .quadro[data-mostra=fim] > .q-fim { opacity: 1 }
.quadro[data-mostra=inicio] > video, .quadro > .q-volta { opacity: 0 }
.quadro[data-mostra=volta] > .q-volta { opacity: 1 }
.quadro[data-mostra=volta] > .q-fim { transition: none }
/* a imagem parada do fim entra por cima do último quadro do vídeo */
.quadro > .q-fim { transition: opacity .2s }
.estreito { -webkit-mask: linear-gradient(90deg, transparent, #000 9%, #000 91%, transparent); mask: linear-gradient(90deg, transparent, #000 9%, #000 91%, transparent) }
.raso { -webkit-mask: linear-gradient(#000 var(--some), transparent); mask: linear-gradient(#000 var(--some), transparent) }
.vidro { display: flex; flex-direction: column; position: absolute; z-index: 2; overflow: hidden; border-radius: 3px; opacity: 0; visibility: hidden; transition: opacity .35s, visibility .35s }
.vidro.sim { opacity: 1; visibility: visible }
.cheia .vidro { border-radius: 0 }
.nav { position: absolute; z-index: 3; left: 0; right: 0; bottom: calc(var(--folga, 0px) + 10px); justify-content: center }
.nav.alto { top: max(10px, env(safe-area-inset-top)); bottom: auto; padding: 0 10px; justify-content: space-between; pointer-events: none }
.alto :deep(button) { pointer-events: auto }
.alto .rever { position: absolute; width: 1px; height: 1px; min-height: 0; padding: 0; overflow: hidden; clip-path: inset(50%) }
.rever { min-height: 44px; padding: 0 16px; border: 0; background: none; color: #E6EAED; font: 700 15px 'DM Sans', sans-serif; cursor: pointer; text-shadow: 0 1px 6px #0E1B2B }
.texto { position: absolute; z-index: 1; left: max(40px, calc(50vw - 660px)); top: 0; bottom: var(--folga, 0px); width: min(30vw, 380px); display: flex; flex-direction: column; justify-content: center; gap: 24px; pointer-events: none }
.kick { margin: 0; font: 500 14px 'JetBrains Mono', monospace; color: #2AC38B }
.frases { display: grid }
h2 { margin: 0; grid-area: 1 / 1; font: 800 clamp(32px, 3.6vw, 52px)/1 'Bricolage Grotesque', sans-serif; letter-spacing: -.02em; text-wrap: balance; opacity: 0; transform: translateY(16px); transition: opacity .35s, transform .35s; visibility: hidden }
h2.on { opacity: 1; transform: none; visibility: visible }
/* mesmo lugar da cena anterior: as duas nunca aparecem uma embaixo da outra */
.lado { margin-top: -100vh; margin-top: calc(-1 * max(100lvh, var(--alto, 0px))); z-index: 4; opacity: 0; pointer-events: none; transition: opacity .35s; position: relative; display: flow-root; background: #0E1B2B; color: #0E1B2B; overflow: clip }
.lado.frente { opacity: 1; pointer-events: auto }
.palco { position: sticky; z-index: 3; top: 0; height: 100vh; height: max(100lvh, var(--alto, 0px)); overflow: hidden; background: #0E1B2B; pointer-events: none }
.palco.vazado { clip-path: var(--recorte) }
.palco > .nav :deep(button) { pointer-events: auto }
.folha :deep(section) { padding-top: 48px !important }
@media (max-height: 479px) { .palco > .nav { justify-content: flex-start; padding-left: 10px } }
.folha { position: relative; z-index: 2; background: #E6EAED; visibility: hidden; container-type: inline-size }
.site { flex: 1; min-height: 0 }
canvas { display: block; flex: none }
.barra2, .linha2 { position: absolute; z-index: 1; visibility: hidden }
.vazado > .barra2, .vazado > .linha2 { visibility: visible }
.linha2 { background: #1a5fc2; transform-origin: 0 0 }
.vazado > .linha2 { animation: termina .9s forwards }
@keyframes termina { 0% { transform: scaleX(.85) } 50% { transform: none; opacity: 1 } 100% { transform: none; opacity: 0 } }
/* fica por cima do conteúdo que chega: o esqueleto some quando a linha termina */
.esq { position: absolute; z-index: 1; left: 0; top: 0; pointer-events: none }
.sim > .esq { opacity: 0; transition: opacity .4s .45s }
.folha.sim { visibility: visible }
/* a câmera vai embora: só o que cabe na tela se desfaz, por cima do vídeo */
.folha.sai { z-index: 4; clip-path: inset(0 0 calc(100% - var(--vidro)) 0); opacity: 0; transition: opacity .3s; pointer-events: none }
.miolo { opacity: 0 }
.sim > .miolo { opacity: 1; transition: opacity .4s .45s }
@media (max-aspect-ratio: 4/5) {
  .cafe::after { background: linear-gradient(0deg, #0E1B2B 0, #0E1B2Bf2 20%, #0E1B2B99 32%, transparent 44%) }
  .texto { left: 20px; right: 20px; width: auto; top: 70%; bottom: 70px; gap: 12px; justify-content: flex-start }
  h2 { font-size: 29px }
}
@media (prefers-reduced-motion: reduce) { h2, .vidro, .miolo, .esq, .lado, .quadro > .q-fim { transition: none } .rever { display: none } }
</style>
