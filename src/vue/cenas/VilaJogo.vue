<!-- A vila em pixel art que aparece no monitor ou no celular da cena. O jogo mexe no próprio HTML, por isso v-once. -->
<template>
  <section id="singles" ref="raiz" class="vila" aria-label="Projetos pessoais: Vila Lado A">
    <div v-once class="monitor">
    <div class="tela" data-modo="titulo">
      <canvas tabindex="0" role="application" aria-label="Mapa da vila. Use as setas para andar, Enter para interagir e P para abrir a lista de projetos."></canvas>
      <div class="barra">
        <button data-lista>Projetos <span data-conta>0/4</span></button>
        <button data-luz aria-label="Luz: Pôr do sol. Trocar a hora do dia"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/></svg><span>Pôr do sol</span></button>
        <button data-som aria-pressed="false" aria-label="Som"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5V5.5L7.5 9.5z" fill="currentColor"/><path class="liga" d="M15.5 9a4.5 4.5 0 0 1 0 6M18.2 6.3a8.2 8.2 0 0 1 0 11.4"/><path class="desliga" d="M16 9.5l5 5M21 9.5l-5 5"/></svg><span>Sem som</span></button>
      </div>
      <p class="area" aria-live="polite"></p>
      <div class="titulo">
        <p>Projetos pessoais</p>
        <h2 class="nome">Vila Lado A</h2>
        <button class="cheio" data-comeca>Começar</button>
        <button data-direto>Só ver a lista</button>
        <p class="teclas"><span><kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd> andar</span><span><kbd>Enter</kbd> interagir</span><span><kbd>Esc</kbd> voltar</span><span><kbd>P</kbd> projetos</span><span><kbd>L</kbd> luz</span><span>ou clique no mapa</span></p>
      </div>
      <div class="fala" hidden><b></b><p aria-hidden="true"></p><span class="oculto" aria-live="polite"></span><button aria-label="Continuar"></button></div>
      <div class="lista" role="dialog" aria-label="Lista de projetos" hidden>
        <h2>Aonde o Luis vai?</h2>
        <ol></ol>
        <button data-fecha>Voltar para a vila</button>
      </div>
      <article class="encarte" role="dialog" aria-label="Detalhes do projeto" hidden>
        <header>
          <img class="capa" alt="" width="360" height="360">
          <div>
            <small></small>
            <h2 tabindex="-1"></h2>
            <p class="texto"></p>
            <div class="acoes"><a class="abre" target="_blank" rel="noopener">Ouvir o single ↗</a><button data-joga>Jogar: encaixe os clientes</button><button data-sai>Voltar para a vila</button></div>
          </div>
        </header>
        <h3>Faixas deste single</h3>
        <ul class="itens"></ul>
        <div class="prints"></div>
        <div class="acoes fim"><button class="cheio" data-prox></button><button data-sai>Voltar para a vila</button></div>
      </article>
      <div class="jogo" role="dialog" aria-label="Minijogo: encaixe os clientes" hidden></div>
      <!-- controles por toque, flutuando sobre o mapa -->
      <div class="controle">
        <div class="pad" aria-hidden="true"><i></i><i></i><i></i><i></i><b></b></div>
        <button data-a aria-label="A: interagir">A</button>
      </div>
    </div>
    </div>
  </section>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

const raiz = ref(null)
let vila = null, saiu = false
onMounted(async () => {
  const { montaVila } = await import('/src/scenes/vila/main.js')
  if (!saiu) vila = montaVila(raiz.value)
})
onBeforeUnmount(() => {
  saiu = true
  vila?.destroi()
})
</script>

<style lang="scss">
@font-face{font-family:Pixel;src:url(/vila/pixel.woff2);font-display:swap}
.vila{
height:100%;position:relative;display:flex;flex-direction:column;overflow:hidden;background:#0e1b2b;color:#e6eaed;font:400 16px/1.55 'DM Sans',sans-serif;
*{box-sizing:border-box;min-width:0}
p,h2,h3,ul,figure{margin:0}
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
.barra svg{display:none}
[aria-pressed=false] .liga,[aria-pressed=true] .desliga{display:none}
.fim{margin-top:28px!important}
.barra button{background:var(--navy);border-color:#fff;border-radius:6px;padding:8px 12px;font-weight:600}
[data-modo=titulo] .barra,[data-modo=lista] .barra,[data-modo=jogo] .barra,[data-modo=projeto] .barra{opacity:0;visibility:hidden}
.area{position:absolute;top:10px;left:10px;height:44px;padding:0 16px;display:flex;align-items:center;font:400 25px/1 Pixel,DM Sans,sans-serif;background:#fff;color:var(--navy);border:3px solid var(--navy);border-radius:6px;transform:translateY(-70px);transition:transform .25s}
.area.sim{transform:none}
.titulo{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;background:radial-gradient(60% 60% at 50% 50%,#0e1b2bb3,#0e1b2b26);transition:opacity .35s,visibility .35s}
.tela:not([data-modo=titulo]) .titulo{opacity:0;visibility:hidden}
.titulo p{font:400 32px/1.1 Pixel,DM Sans,sans-serif}
.nome{font:400 clamp(44px,17cqw,132px)/.85 Pixel,DM Sans,sans-serif;color:#fff;text-shadow:0 5px 0 var(--fundo),0 9px 0 var(--navy);margin-bottom:22px}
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
.lista ol{margin:0;list-style:none;padding:0;display:grid;gap:8px;width:100%;max-width:720px}
.lista li{display:flex;align-items:center;gap:14px;background:var(--navy2);border-radius:8px;padding:10px 12px}
.lista img{border-radius:6px;flex:none}
.lista strong{flex:1;font-size:17px;line-height:1.25}.lista strong i{display:block;font:400 14px/1.4 DM Sans;color:var(--mint)}
.lista strong b{display:inline-block;min-width:22px;font:400 24px/1 Pixel,DM Sans,sans-serif;color:var(--slate)}.lista strong em{display:inline-block;margin-left:8px;padding:3px 8px;border-radius:5px;background:var(--blue);color:var(--navy);font:700 13px/1.2 DM Sans,sans-serif}
.lista .obras{background:repeating-linear-gradient(135deg,#ffd84d14 0 10px,#0000 10px 20px),var(--navy);outline:2px dashed #ffd84d99;outline-offset:-2px}
.lista .obras>span{width:48px;height:48px;flex:none;display:grid;place-items:center;border-radius:6px;background:#ffd84d;color:var(--navy);font:400 34px/1 Pixel,DM Sans,sans-serif}
.lista .obras strong em{background:#ffd84d}.lista .obras small{display:block;margin-top:3px;font:400 14px/1.4 DM Sans,sans-serif;color:var(--mist)}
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

.jogo{position:absolute;inset:0;background:var(--navy);padding:clamp(10px,2.2cqw,22px);user-select:none;-webkit-user-select:none}
.jogo canvas{image-rendering:pixelated;cursor:inherit;flex:none}
.capa-jogo{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;text-align:center;overflow-y:auto;
 h2{font:400 clamp(40px,7cqw,76px)/.95 Pixel,DM Sans,sans-serif;color:#fff;text-wrap:balance}
 ul{padding:0;list-style:none;display:grid;gap:8px;max-width:52ch}
 p{max-width:52ch}.placar{font-size:18px;font-weight:600}
 .acoes{justify-content:center;margin-top:6px}.fora{background:none;border:2px solid var(--mint);color:#fff}.fora:hover{background:#17433f}
 .caras{display:flex;gap:10px}.caras canvas{width:64px;height:64px}
}
.valendo{display:flex;flex-direction:column;gap:clamp(8px,1.6cqh,14px);touch-action:none;
 .topo{display:flex;align-items:center;gap:12px;font-size:15px}
 .topo strong{font:400 34px/1 Pixel,DM Sans,sans-serif;min-width:72px;text-align:right;color:#fff}
 .tempo{flex:1;height:14px;border:2px solid #fff;border-radius:4px;padding:2px}
 .tempo i,.calma i{display:block;height:100%;background:var(--mint);transform-origin:0 0}
 .fila{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
 .cliente{position:relative;display:flex;align-items:center;gap:10px;min-height:76px;padding:8px 10px 16px;text-align:left;line-height:1.25;border:3px solid transparent;background:var(--navy2);overflow:hidden}
 .cliente canvas{width:48px;height:48px}
 .cliente[aria-pressed=true]{border-color:#ffd84d;background:#213a5a}
 .vazio{opacity:.45}
 .quer strong{display:block;font-size:16px;color:var(--cor)}.quer small{font:500 14px/1 DM Sans,sans-serif;color:#fff;margin-left:7px;white-space:nowrap}
 .quer em{display:block;margin-top:3px;font:500 14px/1.2 DM Sans,sans-serif;color:var(--mist)}
 .calma{position:absolute;left:0;right:0;bottom:0;height:6px;background:#0008}.calma i.pouca{background:#ff7a5c}
 .dia{flex:1;min-height:0;display:grid;grid-template:auto repeat(3,minmax(0,1fr))/auto minmax(0,1fr);gap:6px 10px;align-items:stretch}
 .dia>b{align-self:center;font-size:16px}
 .trilho{display:grid;grid-template:minmax(0,1fr)/repeat(8,minmax(0,1fr));gap:4px;min-height:0}
 .horas{font-size:14px;color:var(--slate);white-space:nowrap}
 .vaga,.bloco{grid-area:1/var(--i)/auto/span var(--n)}
 .vaga{min-height:0;padding:0;border:2px dashed #38506e;border-radius:6px;background:#122136}
 .vaga.serve{border:2px solid var(--mint);background:#17433f}.vaga.serve:hover{background:#1f6153}
 .vaga.nao{animation:nega .3s}
 .bloco{z-index:1;display:flex;align-items:center;justify-content:center;gap:6px;border-radius:6px;background:var(--cor);color:var(--navy);font-weight:700;font-size:14px;overflow:hidden;animation:senta .22s}
 .bloco canvas{width:32px;height:32px}
 .pe{display:flex;align-items:center;gap:8px}.pe p{flex:1;font-size:15px;line-height:1.3}
 .pe button:disabled{opacity:.4;cursor:default}
 &.acabando .tempo i{background:#ff7a5c}
}
@keyframes nega{25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
@keyframes senta{from{transform:scale(.8);opacity:.4}}
@container(max-width:640px){.valendo{
 .cliente{flex-direction:column;align-items:flex-start;gap:4px;padding:6px 7px 14px;height:132px}.cliente canvas{width:36px;height:36px}
 .quer strong{font-size:15px}.quer small{display:block;margin:2px 0 0}
 .dia{grid-template:auto minmax(0,1fr)/auto repeat(3,minmax(0,1fr));grid-auto-flow:column;gap:4px 6px}
 .dia>b{text-align:center}
 .trilho{grid-template:repeat(8,minmax(0,1fr))/minmax(0,1fr)}
 .vaga,.bloco{grid-area:var(--i)/1/span var(--n)/auto}
 .horas span{align-self:start}
 .bloco{font-size:13px;gap:3px}.bloco canvas{width:24px;height:24px}
}}
@container(max-width:640px) and (max-height:560px){.valendo .cliente{height:88px}.valendo .cliente canvas{display:none}}
@container(min-width:641px) and (max-height:430px){.valendo{padding-block:8px;.cliente{min-height:56px;padding-block:3px 9px}.cliente canvas{width:36px;height:36px}.horas{line-height:1}.pe button{min-height:36px;padding-block:8px}}}

.controle{display:none}
@media(pointer:coarse),(max-width:700px){
 .teclas{display:none}
 .controle{position:absolute;z-index:1;left:0;right:0;bottom:0;display:flex;justify-content:space-between;align-items:flex-end;padding:0 max(22px,env(safe-area-inset-right)) max(26px,env(safe-area-inset-bottom)) max(22px,env(safe-area-inset-left));pointer-events:none;user-select:none;-webkit-user-select:none;transition:opacity .2s}
 .tela:not([data-modo=vila]) .controle{opacity:0;visibility:hidden}
 .controle>*{pointer-events:auto;touch-action:none}
 .pad{position:relative;width:144px;height:144px;border-radius:50%;background:#0e1b2ba6;border:2px solid #ffffff80}
 .pad::before{content:'';position:absolute;inset:-22px;border-radius:50%}
 .pad i{position:absolute;left:50%;top:50%;width:0;height:0;margin:-6px -10px;border:10px solid #0000;border-top-width:0;border-bottom:12px solid #fff;opacity:.75}
 .pad i:nth-of-type(1){transform:translateY(-52px)}.pad i:nth-of-type(2){transform:rotate(90deg) translateY(-52px)}.pad i:nth-of-type(3){transform:rotate(180deg) translateY(-52px)}.pad i:nth-of-type(4){transform:rotate(270deg) translateY(-52px)}
 .pad b{position:absolute;left:50%;top:50%;width:58px;height:58px;margin:-29px;border-radius:50%;background:#fff;box-shadow:0 3px 0 #7a8898;transition:transform .08s}
 .pad[data-dir=c] b{transform:translateY(-26px)}.pad[data-dir=b] b{transform:translateY(26px)}.pad[data-dir=e] b{transform:translateX(-26px)}.pad[data-dir=d] b{transform:translateX(26px)}
 .controle [data-a]{width:84px;height:84px;margin-bottom:30px;padding:0;border-radius:50%;border:3px solid #fff;font:400 44px/1 Pixel,DM Sans,sans-serif;background:var(--mint);color:var(--navy);box-shadow:0 5px 0 #0e1b2b80}
 .controle [data-a]:active{transform:translateY(4px);box-shadow:none}
}
@container(max-width:600px){.encarte header{grid-template-columns:1fr}.capa{width:132px}}
@container(max-width:480px){.lista li{flex-wrap:wrap}.lista li div{width:100%}.lista li button{flex:1}}
@media(max-width:560px){
 .barra svg{display:block}.barra [data-luz],.barra [data-som]{width:44px;padding:0;display:grid;place-items:center}.barra [data-luz] span,.barra [data-som] span{display:none}
 .barra{left:10px}.barra [data-lista]{margin-right:auto}
}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
}
/* em tela cheia, a primeira linha é dos botões de seção da página */
.cheia .vila{
.barra{top:calc(max(10px,env(safe-area-inset-top)) + 52px)}
.area{top:calc(max(10px,env(safe-area-inset-top)) + 104px)}
.area:not(.sim){transform:translateX(calc(-100% - 14px))}
.fala{bottom:max(18px,env(safe-area-inset-bottom))}
.jogo{padding-top:max(12px,env(safe-area-inset-top));padding-bottom:max(18px,env(safe-area-inset-bottom))}
.lista,.encarte{padding-bottom:max(28px,env(safe-area-inset-bottom))}
@media(orientation:landscape){.barra{top:max(10px,env(safe-area-inset-top));left:50%;right:auto;transform:translateX(-50%)}.area{top:62px}.pad{width:124px;height:124px}.pad i{margin-block:-6px}.controle{padding-bottom:16px}}
}
.cheia:has(.tela:is([data-modo=lista],[data-modo=projeto],[data-modo=jogo]))>.nav{visibility:hidden}
</style>
