<!-- A vila em pixel art que aparece no monitor e depois ocupa a janela. O jogo mexe no próprio HTML, por isso v-once. -->
<template>
  <section id="singles" ref="raiz" class="vila" aria-label="Projetos pessoais: Vila Lado A">
    <div v-once class="monitor">
    <div class="tela" data-modo="titulo">
      <canvas tabindex="0" role="application" aria-label="Mapa da vila. Use as setas para andar, Enter para interagir e P para abrir a lista de projetos."></canvas>
      <div class="barra">
        <button data-lista>Projetos <span data-conta>0/4</span></button>
        <button data-luz aria-label="Luz: Pôr do sol. Trocar a hora do dia">Pôr do sol</button>
        <button data-som aria-pressed="false">Sem som</button>
      </div>
      <p class="area" aria-live="polite"></p>
      <div class="titulo">
        <p>Projetos pessoais</p>
        <h2 class="nome">Vila Lado A</h2>
        <button class="cheio" data-comeca>Começar</button>
        <button data-direto>Só ver a lista</button>
        <p class="teclas"><span><kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd> andar</span><span><kbd>Enter</kbd> interagir</span><span><kbd>Esc</kbd> voltar</span><span><kbd>P</kbd> projetos</span><span><kbd>L</kbd> luz</span><span>ou clique no mapa</span></p>
      </div>
      <button class="segue" data-segue>Ir para o outro monitor →</button>
      <div class="fala" hidden><b></b><p aria-hidden="true"></p><span class="oculto" aria-live="polite"></span><button aria-label="Continuar"></button></div>
      <div class="lista" role="dialog" aria-label="Lista de projetos" hidden>
        <h2>Aonde o Luis vai?</h2>
        <ul></ul>
        <button data-fecha>Voltar para a vila</button>
      </div>
      <article class="encarte" role="dialog" aria-label="Detalhes do projeto" hidden>
        <header>
          <img class="capa" alt="" width="360" height="360">
          <div>
            <small></small>
            <h2 tabindex="-1"></h2>
            <p class="texto"></p>
            <div class="acoes"><a class="abre" target="_blank" rel="noopener">Ouvir o single ↗</a><button data-sai>Voltar para a vila</button></div>
          </div>
        </header>
        <h3>Faixas deste single</h3>
        <ul class="itens"></ul>
        <div class="prints"></div>
      </article>
    </div>
    </div>
    <div v-once class="moldura">
    <div class="controle">
    <div class="pad" aria-hidden="true"><i></i><i></i></div>
    <div class="ab"><button data-b aria-label="B: voltar">B</button><button data-a aria-label="A: interagir">A</button></div>
  </div>
    </div>
  </section>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

const emit = defineEmits(['segue'])
const raiz = ref(null)
let vila = null, saiu = false
onMounted(async () => {
  const { montaVila } = await import('/src/scenes/vila/main.js')
  if (!saiu) vila = montaVila(raiz.value, { segue: () => emit('segue') })
})
onBeforeUnmount(() => {
  saiu = true
  vila?.destroi()
})
</script>

<style lang="scss">
@font-face{font-family:Pixel;src:url(/vila/pixel.woff2);font-display:swap}
.vila{
height:100vh;height:100svh;position:relative;display:flex;flex-direction:column;overflow:hidden;background:#0e1b2b;color:#e6eaed;font:400 16px/1.55 'DM Sans',sans-serif;
*{box-sizing:border-box;min-width:0}
p,h2,h3,ul,figure{margin:0}
.moldura{display:contents}
[hidden]{display:none!important}
--navy:#0e1b2b;--navy2:#16273d;--mist:#e6eaed;--ink:#33414f;--slate:#9fb0c2;--blue:#4c8df2;--fundo:#1a5fc2;--mint:#2ac38b;--desk:150px;
button,.fala{-webkit-tap-highlight-color:transparent}
button{font:600 15px/1 DM Sans,sans-serif;color:inherit;background:none;border:2px solid #4d6480;border-radius:8px;padding:12px 16px;min-height:44px;cursor:pointer}
button:hover{border-color:var(--slate)}
:focus-visible{outline:3px solid #ffd84d;outline-offset:2px}canvas:focus-visible{outline:0}
h2{outline:0}
.cheio{background:var(--mint);border-color:var(--mint);color:var(--navy)}.cheio:hover{background:#55dba9;border-color:#55dba9}

.monitor{position:relative;z-index:1;flex:1;min-height:0;width:100%}
.tela{container-type:size;position:relative;width:100%;height:100%;overflow:hidden;background:var(--navy)}
canvas{display:block;image-rendering:pixelated;touch-action:manipulation;cursor:pointer;-webkit-tap-highlight-color:transparent}
.teclas{margin-top:14px;padding:9px 16px;border-radius:8px;background:#0e1b2be0;display:flex;flex-wrap:wrap;justify-content:center;gap:6px 18px;font:500 14px/1.4 DM Sans,sans-serif!important;color:#fff}
.teclas span{display:flex;gap:4px;align-items:center}
kbd{font:600 13px/1 DM Sans,sans-serif;background:#f3f5f7;color:var(--navy);border-radius:5px;padding:5px 7px;box-shadow:0 2px 0 #7a8898}

.barra{position:absolute;top:10px;right:10px;display:flex;gap:8px;transition:opacity .3s}
.barra button{background:var(--navy);border-color:#fff;border-radius:6px;padding:8px 12px;font-weight:600}
[data-modo=titulo] .barra,[data-modo=lista] .barra,[data-modo=projeto] .barra{opacity:0;visibility:hidden}
.area{position:absolute;top:10px;left:10px;height:44px;padding:0 16px;display:flex;align-items:center;font:400 25px/1 Pixel,DM Sans,sans-serif;background:#fff;color:var(--navy);border:3px solid var(--navy);border-radius:6px;transform:translateY(-70px);transition:transform .25s}
.area.sim{transform:none}
.titulo{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;background:radial-gradient(60% 60% at 50% 50%,#0e1b2bb3,#0e1b2b26);transition:opacity .35s,visibility .35s}
.tela:not([data-modo=titulo]) .titulo{opacity:0;visibility:hidden}
.titulo p{font:400 32px/1.1 Pixel,DM Sans,sans-serif}
.nome{font:400 clamp(64px,10vw,132px)/.85 Pixel,DM Sans,sans-serif;color:#fff;text-shadow:0 5px 0 var(--fundo),0 9px 0 var(--navy);margin-bottom:22px}
.titulo button{min-width:200px;font-size:17px;padding:14px 20px}
.titulo button:not(.cheio){background:var(--navy);border-color:#fff}

.fala{position:absolute;left:12px;right:12px;bottom:12px;max-width:720px;margin:auto;min-height:104px;padding:24px 46px 16px 20px;background:#fff;color:var(--navy);border:4px solid var(--navy);border-radius:10px;box-shadow:inset 0 0 0 3px var(--slate);cursor:pointer}
.fala b{position:absolute;top:-17px;left:14px;font:400 22px/1 Pixel,DM Sans,sans-serif;background:var(--navy);color:#fff;padding:7px 12px;border-radius:6px}
.fala p{font:400 27px/1.2 Pixel,DM Sans,sans-serif}
.fala button{position:absolute;right:6px;bottom:4px;border:0;width:44px;padding:0}
.fala button::after{content:'';display:block;margin:auto;width:0;border:8px solid #0000;border-top-color:var(--fundo);border-bottom:0;animation:pula .7s steps(2) infinite}
@keyframes pula{50%{transform:translateY(4px)}}
.oculto{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}

.lista,.encarte{position:absolute;inset:0;overflow-y:auto;overscroll-behavior:contain;background:var(--navy);padding:clamp(18px,3.4vw,40px)}
.lista{display:flex;flex-direction:column;gap:14px;background:#0e1b2bf2}
.lista h2,.encarte h2{font:400 clamp(38px,4.4vw,58px)/.95 Pixel,DM Sans,sans-serif;color:#fff;text-wrap:balance}
.lista ul{list-style:none;padding:0;display:grid;gap:8px;width:100%;max-width:720px}
.lista li{display:flex;align-items:center;gap:14px;background:var(--navy2);border-radius:8px;padding:10px 12px}
.lista img{border-radius:6px;flex:none}
.lista strong{flex:1;font-size:17px;line-height:1.25}.lista strong i{display:block;font:400 14px/1.4 DM Sans;color:var(--mint)}
.lista li div{display:flex;gap:8px;flex-wrap:wrap}.lista>button{align-self:flex-start;margin-top:auto}
.encarte>*{max-width:1040px;margin-inline:auto}
.encarte header{display:grid;grid-template-columns:minmax(150px,290px) minmax(0,1fr);gap:clamp(18px,3vw,36px);align-items:start}
.capa{width:100%;height:auto;border-radius:10px;border:3px solid #fff}
.encarte small{font-size:15px;color:var(--slate)}
.encarte h2{margin:4px 0 12px}
.texto{max-width:62ch}
.acoes{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}
.abre{display:inline-flex;align-items:center;min-height:44px;padding:0 18px;border-radius:8px;background:var(--mint);color:var(--navy);font-weight:700;text-decoration:none}.abre:hover{background:#55dba9}
h3{font:400 30px/1.1 Pixel,DM Sans,sans-serif;margin-top:30px;margin-bottom:12px}
.itens{padding:0;list-style:none;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr));gap:8px}
.itens li{background:var(--navy2);border-radius:8px;padding:11px 14px;line-height:1.4}
.prints{display:flex;flex-wrap:wrap;gap:18px;margin-top:22px;align-items:flex-start}
figure{flex:1 1 280px;max-width:520px}figure img{display:block;width:100%;height:auto;max-height:440px;object-fit:contain;object-position:left top;border-radius:8px}
figcaption{font-size:14px;color:var(--slate);margin-top:6px}

.controle{display:none}
@media(pointer:coarse),(max-width:700px){
 .teclas{display:none}
 .controle{position:relative;z-index:1;display:flex;flex:none;width:100%;max-width:640px;justify-content:space-between;align-items:center;height:190px;padding:10px 22px max(14px,env(safe-area-inset-bottom));user-select:none;-webkit-user-select:none;touch-action:none}
 .pad{position:relative;width:152px;height:152px;border-radius:50%;background:#0e1b2bb3;touch-action:none}
 .pad i{position:absolute;inset:14px 52px;background:#eef2f6;border-radius:9px;box-shadow:0 4px 0 #7a8898}.pad i+i{inset:52px 14px;box-shadow:none;background:linear-gradient(#eef2f6,#d9e0e8)}
 .pad::after{content:'';position:absolute;z-index:1;inset:63px;border-radius:50%;background:#b8c4d2;transition:transform .08s}
 .pad[data-dir=c]::after{transform:translateY(-34px)}.pad[data-dir=b]::after{transform:translateY(34px)}.pad[data-dir=e]::after{transform:translateX(-34px)}.pad[data-dir=d]::after{transform:translateX(34px)}
 .ab{display:flex;gap:14px}
 .ab button{width:68px;height:68px;padding:0;border-radius:50%;border:0;font:400 38px/1 Pixel,DM Sans,sans-serif;background:#eef2f6;color:var(--navy);box-shadow:0 5px 0 #7a8898;touch-action:manipulation;transform:translateY(16px)}
 .ab [data-a]{background:var(--mint);box-shadow:0 5px 0 #14704f;transform:translateY(-12px)}
 .ab button:active{box-shadow:0 1px 0 #14704f;filter:brightness(.92)}
}
@container(max-width:600px){.encarte header{grid-template-columns:1fr}.capa{width:132px}}
@container(max-width:480px){.lista li{flex-wrap:wrap}.lista li div{width:100%}.lista li button{flex:1}}
@media(max-width:560px){
 .area{top:62px;font-size:22px;height:38px}.barra{left:10px;justify-content:space-between}
 .area:not(.sim){transform:translateX(-120%)}
}
@media(pointer:coarse) and (orientation:landscape) and (max-height:560px){
 .monitor{padding:0 176px}
 .controle{position:absolute;inset:auto 0 0;max-width:none;height:auto;padding:0 12px 14px;pointer-events:none}.controle>*{pointer-events:auto}
 .ab{flex-direction:column-reverse;gap:18px;padding-right:40px}.ab button,.ab [data-a]{transform:none}
}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
.segue{position:absolute;right:10px;bottom:10px;background:var(--navy);border-color:#fff;border-radius:6px}
[data-modo=fala] .segue,[data-modo=lista] .segue,[data-modo=projeto] .segue{visibility:hidden}
}
</style>
