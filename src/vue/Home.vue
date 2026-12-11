<template>
<div  style="font-family: 'DM Sans', sans-serif; color: #0E1B2B; background: #E6EAED; overflow: hidden">

<header style="max-width: 1280px; margin: 0 auto; padding: 24px 40px; display: flex; flex-wrap: wrap; gap: 16px; align-items: center; justify-content: space-between">
<a href="#topo" style="display: flex; align-items: center; gap: 10px; text-decoration: none; font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 22px">
<svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="17" fill="#0E1B2B"></circle><circle cx="18" cy="18" r="11" fill="none" stroke="#33414F" stroke-width="1.5"></circle><circle cx="18" cy="18" r="6" fill="#4C8DF2"></circle><circle cx="18" cy="18" r="1.6" fill="#E6EAED"></circle></svg>
luis.eduardo</a>
<nav aria-label="Principal" style="display: flex; flex-wrap: wrap; gap: 28px; font-weight: 500; font-size: 16px">
<a href="#faixas" style="text-decoration: none">faixas</a><a href="#singles" style="text-decoration: none">singles</a><a href="#cafe" style="text-decoration: none">contato</a>
<span style="font-family: 'JetBrains Mono', monospace; font-size: 13px; border: 2px solid #0E1B2B; border-radius: 999px; padding: 2px 10px">PT</span>
</nav>
</header>

<section id="topo" style="max-width: 1280px; margin: 0 auto; padding: 24px 40px 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 500px), 1fr)); gap: 32px; align-items: center">
<div style="display: flex; flex-direction: column; gap: 24px">
<div style="display: inline-flex; align-self: flex-start; align-items: center; gap: 10px; background: #0E1B2B; color: #E6EAED; border-radius: 999px; padding: 8px 16px 8px 12px; font-size: 14px">
<span class="eq" style="display: flex; align-items: flex-end; gap: 3px; height: 20px"><span></span><span></span><span></span></span>
Tocando agora: <strong style="font-weight: 700">Next.js + TypeScript</strong></div>
<h1 style="margin: 0; font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: clamp(56px, 7vw, 104px); line-height: .92; letter-spacing: -0.03em">Oi! Eu sou o Luis.</h1>
<p style="margin: 0; font-family: 'Caveat', cursive; font-size: 32px; color: #1A5FC2; transform: rotate(-2deg)">dev de dia, baterista aspirante à noite</p>
<p style="margin: 0; font-size: 19px; line-height: 1.6; max-width: 34em; color: #33414F">Desenvolvedor full stack desde 2020. Já construí produtos para saúde, indústria, educação e gestão patrimonial, com foco em interfaces rápidas, dados em tempo real e componentes reutilizáveis. Tudo isso com um café coado do lado e a Amora em cima do teclado.</p>
<div style="display: flex; flex-wrap: wrap; gap: 14px; padding-top: 8px">
<a class="btn" href="#faixas" style="display: inline-flex; align-items: center; gap: 10px; min-height: 52px; padding: 0 26px; border-radius: 999px; background: #4C8DF2; color: #0E1B2B; font-weight: 700; font-size: 17px; text-decoration: none; border: 2.5px solid #0E1B2B; box-shadow: 4px 4px 0 #0E1B2B; transition: transform .2s">
<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="#0E1B2B"></path></svg>Ouvir as faixas</a>
<a class="btn" href="#cafe" style="display: inline-flex; align-items: center; min-height: 52px; padding: 0 26px; border-radius: 999px; background: #E6EAED; color: #0E1B2B; font-weight: 700; font-size: 17px; text-decoration: none; border: 2.5px solid #0E1B2B; transition: transform .2s">Bora tomar um café?</a>
</div>
</div>

<div role="img" aria-label="Ilustração em estilo pop art do Luis pilotando sua Yamaha Lander preta numa estrada, com a gata Amora na garupa, a cachorrinha Luna voando com auréola e asinhas e um disco de vinil girando" style="position: relative; width: 100%; aspect-ratio: 1 / 1; border-radius: 28px; overflow: hidden; border: 3px solid #0E1B2B; box-shadow: 8px 8px 0 #0E1B2B">
<div class="bump" style="position: absolute; inset: 0"><img src="/images/home/hero.webp" alt="" style="position: absolute; inset: 0; width: 100%; height: 100%; display: block"><svg class="wspin" viewBox="-1 -1 2 2" aria-hidden="true" style="position: absolute; left: 14.06%; top: 67.77%; width: 22.27%; height: 22.27%; overflow: visible"><g stroke="#FFFFFF" stroke-opacity=".45" stroke-width=".022" stroke-linecap="round"><line x1="0.200" y1="0.000" x2="0.800" y2="0.000"/><line x1="0.173" y1="0.100" x2="0.693" y2="0.400"/><line x1="0.100" y1="0.173" x2="0.400" y2="0.693"/><line x1="0.000" y1="0.200" x2="0.000" y2="0.800"/><line x1="-0.100" y1="0.173" x2="-0.400" y2="0.693"/><line x1="-0.173" y1="0.100" x2="-0.693" y2="0.400"/><line x1="-0.200" y1="0.000" x2="-0.800" y2="0.000"/><line x1="-0.173" y1="-0.100" x2="-0.693" y2="-0.400"/><line x1="-0.100" y1="-0.173" x2="-0.400" y2="-0.693"/><line x1="-0.000" y1="-0.200" x2="-0.000" y2="-0.800"/><line x1="0.100" y1="-0.173" x2="0.400" y2="-0.693"/><line x1="0.173" y1="-0.100" x2="0.693" y2="-0.400"/></g><circle r=".93" fill="none" stroke="#FFFFFF" stroke-opacity=".35" stroke-width=".04" stroke-dasharray=".07 .16"/></svg><svg class="wspin" viewBox="-1 -1 2 2" aria-hidden="true" style="position: absolute; left: 66.99%; top: 67.77%; width: 22.27%; height: 22.27%; overflow: visible"><g stroke="#FFFFFF" stroke-opacity=".45" stroke-width=".022" stroke-linecap="round"><line x1="0.200" y1="0.000" x2="0.800" y2="0.000"/><line x1="0.173" y1="0.100" x2="0.693" y2="0.400"/><line x1="0.100" y1="0.173" x2="0.400" y2="0.693"/><line x1="0.000" y1="0.200" x2="0.000" y2="0.800"/><line x1="-0.100" y1="0.173" x2="-0.400" y2="0.693"/><line x1="-0.173" y1="0.100" x2="-0.693" y2="0.400"/><line x1="-0.200" y1="0.000" x2="-0.800" y2="0.000"/><line x1="-0.173" y1="-0.100" x2="-0.693" y2="-0.400"/><line x1="-0.100" y1="-0.173" x2="-0.400" y2="-0.693"/><line x1="-0.000" y1="-0.200" x2="-0.000" y2="-0.800"/><line x1="0.100" y1="-0.173" x2="0.400" y2="-0.693"/><line x1="0.173" y1="-0.100" x2="0.693" y2="-0.400"/></g><circle r=".93" fill="none" stroke="#FFFFFF" stroke-opacity=".35" stroke-width=".04" stroke-dasharray=".07 .16"/></svg></div>
<svg class="dspin" viewBox="0 0 100 100" aria-hidden="true" style="position: absolute; left: 72.75%; top: 9.28%; width: 19.53%; height: 19.53%; mix-blend-mode: screen"><path d="M50 6a44 44 0 0 1 38 22" stroke="#FFFFFF" stroke-opacity=".6" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M50 94a44 44 0 0 1-38-22" stroke="#FFFFFF" stroke-opacity=".45" stroke-width="4" fill="none" stroke-linecap="round"/></svg>
</div>
</section>

<div aria-hidden="true" style="position: relative; height: 120px; max-width: 1440px; margin: 0 auto">
<svg viewBox="0 0 1440 120" preserveAspectRatio="none" style="position: absolute; inset: 0; width: 100%; height: 100%"><path d="M0 70c160-50 300-50 460-10s300 40 480 0 340-50 500 0v60H0z" fill="#2AC38B"></path><path d="M0 95c200-30 400-30 620 0s440 20 820-10v35H0z" fill="#1F9E70"></path></svg>
</div>

<div style="background: #0E1B2B; color: #E6EAED; overflow: hidden; padding: 18px 0; border-top: 3px solid #0E1B2B">
<div class="marq" style="display: flex; width: max-content; gap: 40px; font-family: 'Bricolage Grotesque', sans-serif; font-weight: 700; font-size: 28px; white-space: nowrap">
<span>React ✦ Next.js ✦ Vue ✦ TypeScript ✦ Node.js ✦ café coado ✦ bateria ✦ gatos ✦ duas rodas ✦ trilhas ✦ crossfit ✦ corrida ✦ natação ✦</span>
<span>React ✦ Next.js ✦ Vue ✦ TypeScript ✦ Node.js ✦ café coado ✦ bateria ✦ gatos ✦ duas rodas ✦ trilhas ✦ crossfit ✦ corrida ✦ natação ✦</span>
</div>
</div>

<section id="faixas" style="background: #0E1B2B; color: #E6EAED; padding: 72px 0 88px">
<div style="max-width: 1280px; margin: 0 auto; padding: 0 40px; display: flex; flex-direction: column; gap: 36px">
<div style="display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px">
<div><p style="margin: 0 0 8px; font-family: 'JetBrains Mono', monospace; font-size: 14px; color: #2AC38B">LADO A — EXPERIÊNCIA</p>
<h2 style="margin: 0; font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 64px; line-height: 1; letter-spacing: -0.02em">As faixas da carreira</h2></div>
<p style="margin: 0; font-family: 'Caveat', cursive; font-size: 28px; color: #2AC38B">clique numa faixa pra abrir o encarte</p>
</div>
<div :class="alt ? 'pb' : 'pa'" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr)); gap: 40px; align-items: start">
<div class="scene" role="img" aria-label="Luis de barista, no quarto com o setup (AgendaAqui no notebook, VS Code num monitor e Claude no outro) e o balcão de café, com a gata Amora deitada na cabeça e o disco Lado A girando na vitrola" style="position: relative; width: 100%; max-width: 420px; aspect-ratio: 864 / 1152; border-radius: 28px; overflow: hidden; border: 3px solid #E6EAED; box-shadow: 8px 8px 0 #000">
<img src="/images/home/quarto.webp" alt="" style="position: absolute; inset: 0; width: 100%; height: 100%; display: block">
<div aria-hidden="true" style="position: absolute; left: 66.5%; top: 66%; width: 19.7%; aspect-ratio: 1 / 1; transform: scaleY(.29); pointer-events: none">
<svg class="dspin" viewBox="0 0 100 100" style="width: 100%; height: 100%; display: block; mix-blend-mode: screen"><path d="M50 4a46 46 0 0 1 40 23" stroke="#FFFFFF" stroke-opacity=".7" stroke-width="6" fill="none" stroke-linecap="round"></path><path d="M50 96a46 46 0 0 1-40-23" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="5" fill="none" stroke-linecap="round"></path><path d="M50 18a32 32 0 0 1 26 14" stroke="#FFFFFF" stroke-opacity=".3" stroke-width="3" fill="none" stroke-linecap="round"></path><circle cx="60" cy="50" r="3.5" fill="#0E1B2B" fill-opacity=".55"></circle></svg>
</div>
<span class="note n1" aria-hidden="true" style="position: absolute; left: 70%; top: 63%; font-size: 30px; color: #1A5FC2">♪</span>
<span class="note n2" aria-hidden="true" style="position: absolute; left: 78%; top: 66%; font-size: 26px; color: #5A6878">♫</span>
<span class="note n3" aria-hidden="true" style="position: absolute; left: 86%; top: 62%; font-size: 28px; color: #1A5FC2">♪</span>
<span class="stm" aria-hidden="true" style="position: absolute; left: 48%; top: 67%; width: 6px; height: 34px; border-radius: 6px; background: rgba(255,255,255,.7)"></span>
<span class="stm s2" aria-hidden="true" style="position: absolute; left: 33%; top: 69%; width: 6px; height: 28px; border-radius: 6px; background: rgba(255,255,255,.6)"></span>
<span class="nowp" style="position: absolute; left: 14px; top: 14px; font-family: 'JetBrains Mono', monospace; font-size: 12px; background: #2AC38B; color: #0E1B2B; padding: 6px 10px; border-radius: 999px; border: 2px solid #0E1B2B">♪ tocando lado A</span>
</div>
<div style="display: flex; flex-direction: column; gap: 16px">
<ol style="list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; border-top: 1px solid #33414F">
<template v-for="(t, ti) in tracks" :key="ti">
<li class="tin" :style="`animation-delay: ${t.delay}`"><button class="track" type="button" @click="selIdx = ti" :aria-label="`Ver detalhes: ${t.role} na ${t.place}`" style="width: 100%; text-align: left; background: none; border: 0; border-bottom: 1px solid #33414F; color: inherit; font: inherit; cursor: pointer; display: grid; grid-template-columns: 64px minmax(0, 1fr) auto; gap: 24px; align-items: center; padding: 24px 16px; border-radius: 12px; transition: background .2s">
<span style="font-family: 'JetBrains Mono', monospace; font-size: 20px; color: #2AC38B">{{t.n}}</span>
<div style="display: flex; flex-direction: column; gap: 8px; min-width: 0">
<div style="display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 14px"><strong style="font-family: 'Bricolage Grotesque', sans-serif; font-size: 28px; font-weight: 700">{{ t.role }}</strong><span style="font-size: 18px; color: #B4C0CC">{{t.place}}</span></div>
<div style="display: flex; flex-wrap: wrap; gap: 8px"><template v-for="(tag, tagi) in t.tags" :key="tagi"><span style="font-family: 'JetBrains Mono', monospace; font-size: 13px; padding: 4px 10px; border: 1.5px solid #5A6878; border-radius: 999px; color: #D3DAE1">{{tag}}</span></template></div>
</div>
<span style="display: flex; flex-direction: column; align-items: flex-end; gap: 6px; font-family: 'JetBrains Mono', monospace; font-size: 15px; color: #B4C0CC; white-space: nowrap">{{t.period}}<span style="font-size: 13px; color: #2AC38B">ver encarte +</span></span>
</button></li>
</template>
</ol>
<button type="button" @click="alt = !alt" style="align-self: flex-start; min-height: 44px; padding: 0 18px; border-radius: 999px; border: 2px solid #2AC38B; background: none; color: #2AC38B; font: 700 15px 'DM Sans', sans-serif; cursor: pointer">↺ tocar o disco de novo</button>
</div>
</div>
</div>
</section>

<section id="singles" style="max-width: 1280px; margin: 0 auto; padding: 96px 40px 0; display: flex; flex-direction: column; gap: 40px">
<div style="display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px">
<div><p style="margin: 0 0 8px; font-family: 'JetBrains Mono', monospace; font-size: 14px; color: #1A5FC2">SINGLES — PROJETOS PESSOAIS</p>
<h2 style="margin: 0; font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 64px; line-height: 1; letter-spacing: -0.02em">Lançamentos independentes</h2></div>
<div role="tablist" aria-label="Filtrar projetos" style="display: flex; flex-wrap: wrap; gap: 8px">
<template v-for="(f, fi) in filters" :key="fi"><button type="button" role="tab" :aria-selected="f.on" @click="cat = f.key" :style="`min-height: 44px; padding: 0 18px; border-radius: 999px; border: 2.5px solid #0E1B2B; background: ${f.bg}; color: #0E1B2B; font: 700 15px 'DM Sans', sans-serif; cursor: pointer`">{{f.label}}</button></template>
</div>
</div>
<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr)); gap: 36px">
<template v-for="(pj, pji) in projects" :key="pji">
<article class="single" style="display: flex; flex-direction: column; gap: 14px">
<button type="button" @click="selPIdx = pj.idx" :aria-label="`Ver detalhes de ${pj.title}`" style="position: relative; aspect-ratio: 1 / 1; padding: 0; border: 0; background: none; cursor: pointer; display: block; width: 100%">
<div class="disc" aria-hidden="true" style="position: absolute; top: 4%; right: 4%; width: 92%; height: 92%; border-radius: 999px; background: repeating-radial-gradient(circle, #0E1B2B 0 3px, #16273D 3px 6px); display: flex; align-items: center; justify-content: center; transition: transform .4s"><div style="width: 30%; height: 30%; border-radius: 999px; background: #4C8DF2"></div></div>
<img :src="pj.img" :alt="`Capa do projeto ${pj.title}`" style="position: relative; width: 100%; height: 100%; object-fit: cover; border: 3px solid #0E1B2B; border-radius: 16px; box-shadow: 6px 6px 0 #0E1B2B; display: block">
</button>
<div style="display: flex; flex-direction: column; gap: 6px">
<span style="font-family: 'JetBrains Mono', monospace; font-size: 12px; color: #33414F">{{pj.cat}}</span>
<strong style="font-family: 'Bricolage Grotesque', sans-serif; font-size: 26px">{{pj.title}}</strong>
<span style="font-size: 15px; line-height: 1.5; color: #33414F">{{pj.desc}}</span>
<div style="display: flex; flex-wrap: wrap; gap: 6px; padding-top: 4px"><template v-for="(tg, tgi) in pj.tags" :key="tgi"><span style="font-family: 'JetBrains Mono', monospace; font-size: 12px; padding: 3px 10px; border: 1.5px solid #5A6878; border-radius: 999px">{{tg}}</span></template></div>
<div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center"><button type="button" @click="selPIdx = pj.idx" style="margin-top: 6px; min-height: 44px; padding: 0 18px; border-radius: 999px; border: 2.5px solid #0E1B2B; background: #4C8DF2; color: #0E1B2B; font: 700 15px 'DM Sans', sans-serif; cursor: pointer">Ver encarte +</button><template v-if="pj.hasLink"><a :href="pj.href" style="align-self: flex-start; margin-top: 6px; display: inline-flex; align-items: center; min-height: 44px; padding: 0 18px; border-radius: 999px; background: #0E1B2B; color: #E6EAED; font-weight: 700; text-decoration: none">Ouvir o single ↗</a></template><template v-if="pj.noLink"><span style="align-self: flex-start; margin-top: 6px; font-family: 'JetBrains Mono', monospace; font-size: 13px; padding: 8px 14px; border: 2px dashed #5A6878; border-radius: 999px">demo em breve</span></template></div>
</div>
</article>
</template>
</div>
<template v-if="noProjects"><p style="margin: 0; font-family: 'Caveat', cursive; font-size: 30px; color: #1A5FC2">A Amora ainda está gravando esse lado do disco. Em breve!</p></template>
</section>

<section id="bonus" style="max-width: 1280px; margin: 0 auto; padding: 96px 40px 24px; display: flex; flex-direction: column; gap: 40px">
<div style="display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px">
<div><p style="margin: 0 0 8px; font-family: 'JetBrains Mono', monospace; font-size: 14px; color: #1A5FC2">FAIXAS BÔNUS — ANTES DO CÓDIGO</p>
<h2 style="margin: 0; font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 64px; line-height: 1; letter-spacing: -0.02em">O que a vida me ensinou fora da tela</h2></div>
<p style="margin: 0; font-family: 'Caveat', cursive; font-size: 28px; color: #1A5FC2">cada trampo, uma lição</p>
</div>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr)); gap: 24px">
<template v-for="(b, bi) in bonus" :key="bi">
<article class="bcard" :style="`background: #D3DAE1; border: 3px solid #0E1B2B; border-radius: 24px; box-shadow: 6px 6px 0 #0E1B2B; padding: 18px 18px 22px; display: flex; flex-direction: column; gap: 10px; transform: rotate(${b.r}); transition: transform .25s`">
<div style="height: 220px; background: #E6EAED; border-radius: 16px; overflow: hidden">
<img :class="b.anim" :src="b.img" :alt="b.alt" :style="`width: 100%; height: 100%; object-fit: ${b.fit}; object-position: center 35%; display: block`"></div>
<span style="font-family: 'JetBrains Mono', monospace; font-size: 12px; color: #33414F">BÔNUS {{b.n}}</span>
<strong style="font-family: 'Bricolage Grotesque', sans-serif; font-size: 24px; line-height: 1.1">{{b.t}}</strong>
<span style="font-size: 15px; line-height: 1.5; color: #33414F">{{b.d}}</span>
</article>
</template>
</div>
</section>

<section id="cafe" style="max-width: 1280px; margin: 0 auto; padding: 96px 40px; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr)); gap: 48px; align-items: center">
<div style="display: flex; flex-direction: column; gap: 20px">
<p style="margin: 0; font-family: 'Caveat', cursive; font-size: 30px; color: #1A5FC2">tem um projeto na cabeça?</p>
<h2 style="margin: 0; font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: clamp(48px, 6vw, 88px); line-height: .95; letter-spacing: -0.03em">Bora tomar um café e conversar.</h2>
<div style="display: flex; flex-wrap: wrap; gap: 14px">
<a class="btn" href="mailto:luiseduardo20.dev@gmail.com" style="display: inline-flex; align-items: center; min-height: 52px; padding: 0 26px; border-radius: 999px; background: #0E1B2B; color: #E6EAED; font-weight: 700; font-size: 17px; text-decoration: none; box-shadow: 4px 4px 0 #4C8DF2; transition: transform .2s">Mandar um e-mail</a>
<a class="btn" href="https://linkedin.com/in/luiseduardo20" target="_blank" rel="noopener" style="display: inline-flex; align-items: center; min-height: 52px; padding: 0 22px; border-radius: 999px; border: 2.5px solid #0E1B2B; font-weight: 700; text-decoration: none; transition: transform .2s">LinkedIn ↗</a>
<a class="btn" href="https://github.com/LuisEduardo20" target="_blank" rel="noopener" style="display: inline-flex; align-items: center; min-height: 52px; padding: 0 22px; border-radius: 999px; border: 2.5px solid #0E1B2B; font-weight: 700; text-decoration: none; transition: transform .2s">GitHub ↗</a>
</div>
</div>
<div style="background: #D3DAE1; border: 3px solid #0E1B2B; border-radius: 28px; padding: 28px; box-shadow: 8px 8px 0 #0E1B2B; display: flex; flex-direction: column; gap: 14px; transform: rotate(1.5deg)">
<p style="margin: 0; font-family: 'JetBrains Mono', monospace; font-size: 13px">CARDÁPIO DO DIA</p>
<div style="display: flex; justify-content: space-between; gap: 12px; font-size: 18px; border-bottom: 2px dashed #5A6878; padding-bottom: 10px"><span>Front-end caprichado</span><strong>React · Vue</strong></div>
<div style="display: flex; justify-content: space-between; gap: 12px; font-size: 18px; border-bottom: 2px dashed #5A6878; padding-bottom: 10px"><span>Back-end sem açúcar</span><strong>Node · SQL</strong></div>
<div style="display: flex; justify-content: space-between; gap: 12px; font-size: 18px; border-bottom: 2px dashed #5A6878; padding-bottom: 10px"><span>IA aplicada (pós em andamento)</span><strong>em preparo</strong></div>
<p style="margin: 0; font-family: 'Caveat', cursive; font-size: 24px; color: #33414F">* o gato não está incluso</p>
</div>
</section>

<template v-if="sel">
<div style="position: fixed; inset: 0; z-index: 50; display: flex; align-items: center; justify-content: center; padding: 24px">
<button type="button" aria-label="Fechar" @click="selIdx = null" style="position: absolute; inset: 0; background: rgba(8,20,30,.72); border: 0; cursor: pointer"></button>
<div role="dialog" aria-modal="true" aria-label="Detalhes da experiência" class="pop" style="position: relative; width: min(720px, 100%); max-height: 86vh; overflow: auto; background: #E6EAED; color: #0E1B2B; border: 3px solid #0E1B2B; border-radius: 28px; box-shadow: 10px 10px 0 #4C8DF2; display: flex; flex-direction: column">
<div style="background: #0E1B2B; color: #E6EAED; padding: 28px 28px 24px; display: flex; gap: 20px; align-items: center">
<svg class="spin" width="72" height="72" viewBox="0 0 72 72" aria-hidden="true" style="flex: none"><circle cx="36" cy="36" r="35" fill="#16273D"></circle><circle cx="36" cy="36" r="26" fill="none" stroke="#33414F" stroke-width="2"></circle><circle cx="36" cy="36" r="13" fill="#4C8DF2"></circle><circle cx="36" cy="36" r="2.5" fill="#E6EAED"></circle></svg>
<div style="display: flex; flex-direction: column; gap: 4px; min-width: 0; flex: 1">
<span style="font-family: 'JetBrains Mono', monospace; font-size: 13px; color: #2AC38B">FAIXA {{sel.n}} · {{sel.period}}</span>
<strong style="font-family: 'Bricolage Grotesque', sans-serif; font-size: 32px; line-height: 1.05">{{sel.role}}</strong>
<span style="font-size: 17px; color: #B4C0CC">{{sel.placeFull}}</span>
</div>
<button type="button" aria-label="Fechar detalhes" @click="selIdx = null" style="flex: none; width: 44px; height: 44px; border-radius: 999px; border: 2px solid #E6EAED; background: none; color: #E6EAED; font-size: 22px; cursor: pointer">×</button>
</div>
<div style="padding: 28px; display: flex; flex-direction: column; gap: 20px">
<div style="display: flex; flex-direction: column; gap: 8px"><span style="font-family: 'JetBrains Mono', monospace; font-size: 13px; color: #1A5FC2">ENCARTE</span>
<p style="margin: 0; font-size: 17px; line-height: 1.65; color: #33414F">{{sel.desc}}</p></div>
<div style="display: flex; flex-direction: column; gap: 10px"><span style="font-family: 'JetBrains Mono', monospace; font-size: 13px; color: #1A5FC2">INSTRUMENTOS USADOS</span>
<div style="display: flex; flex-wrap: wrap; gap: 8px"><template v-for="(tag, tagi) in sel.allTags" :key="tagi"><span style="font-family: 'JetBrains Mono', monospace; font-size: 13px; padding: 5px 12px; border: 2px solid #0E1B2B; border-radius: 999px; background: #D3DAE1">{{tag}}</span></template></div></div>
<p style="margin: 0; font-family: 'Caveat', cursive; font-size: 24px; color: #1A5FC2">aperte fora do encarte pra voltar ao disco</p>
</div>
</div>
</div>
</template>
<template v-if="selP">
<div style="position: fixed; inset: 0; z-index: 50; display: flex; align-items: center; justify-content: center; padding: 24px">
<button type="button" aria-label="Fechar" @click="selPIdx = null" style="position: absolute; inset: 0; background: rgba(8,20,30,.72); border: 0; cursor: pointer"></button>
<div role="dialog" aria-modal="true" aria-label="Detalhes do projeto" class="pop" style="position: relative; width: min(920px, 100%); max-height: 88vh; overflow: auto; background: #E6EAED; color: #0E1B2B; border: 3px solid #0E1B2B; border-radius: 28px; box-shadow: 10px 10px 0 #4C8DF2">
<div style="background: #0E1B2B; color: #E6EAED; padding: 24px 28px; display: flex; gap: 20px; align-items: center">
<img :src="selP.img" alt="" style="width: 76px; height: 76px; border-radius: 14px; object-fit: cover; border: 2px solid #E6EAED; flex: none">
<div style="display: flex; flex-direction: column; gap: 4px; min-width: 0; flex: 1"><span style="font-family: 'JetBrains Mono', monospace; font-size: 13px; color: #2AC38B">SINGLE · {{selP.cat}}</span><strong style="font-family: 'Bricolage Grotesque', sans-serif; font-size: 32px; line-height: 1.05">{{selP.title}}</strong></div>
<button type="button" aria-label="Fechar detalhes" @click="selPIdx = null" style="flex: none; width: 44px; height: 44px; border-radius: 999px; border: 2px solid #E6EAED; background: none; color: #E6EAED; font-size: 22px; cursor: pointer">×</button>
</div>
<div style="padding: 28px; display: flex; flex-direction: column; gap: 24px">
<p style="margin: 0; font-size: 18px; line-height: 1.65; color: #33414F">{{selP.long}}</p>
<template v-if="selP.hasShots">
<div style="display: flex; gap: 16px; overflow-x: auto; padding-bottom: 8px">
<template v-for="(sh, shi) in selP.shots" :key="shi"><figure style="margin: 0; flex: none; display: flex; flex-direction: column; gap: 8px"><img :src="sh.src" :alt="sh.cap" style="height: 340px; width: auto; border: 3px solid #0E1B2B; border-radius: 16px; box-shadow: 5px 5px 0 #0E1B2B; display: block"><figcaption style="font-family: 'Caveat', cursive; font-size: 22px; color: #1A5FC2">{{sh.cap}}</figcaption></figure></template>
</div>
</template>
<template v-if="selP.noShots"><p style="margin: 0; font-family: 'Caveat', cursive; font-size: 24px; color: #1A5FC2">prints em breve, a Amora está tirando as fotos</p></template>
<div style="display: flex; flex-direction: column; gap: 10px"><span style="font-family: 'JetBrains Mono', monospace; font-size: 13px; color: #1A5FC2">FAIXAS DESTE SINGLE</span>
<ul style="margin: 0; padding-left: 20px; display: flex; flex-direction: column; gap: 6px; font-size: 16px; line-height: 1.5"><template v-for="(ft, fti) in selP.features" :key="fti"><li>{{ft}}</li></template></ul></div>
<div style="display: flex; flex-wrap: wrap; gap: 8px"><template v-for="(tg, tgi) in selP.tags" :key="tgi"><span style="font-family: 'JetBrains Mono', monospace; font-size: 13px; padding: 5px 12px; border: 2px solid #0E1B2B; border-radius: 999px; background: #D3DAE1">{{tg}}</span></template></div>
<template v-if="selP.hasLink"><a :href="selP.href" style="align-self: flex-start; display: inline-flex; align-items: center; min-height: 48px; padding: 0 22px; border-radius: 999px; background: #0E1B2B; color: #E6EAED; font-weight: 700; text-decoration: none">Ouvir o single ↗</a></template>
</div>
</div>
</div>
</template>
<footer style="border-top: 3px solid #0E1B2B; padding: 24px 40px; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; max-width: 1280px; margin: 0 auto; font-size: 15px; color: #33414F">
<span>Feito à mão com Vue, café coado e um gato supervisionando.</span>
<span style="font-family: 'JetBrains Mono', monospace">© 2026 Luis Eduardo</span>
</footer>
</div>

</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { BONUS, EXTRA, FILTERS, PROJECTS, TRACKS } from '/src/content/home.js'

defineProps({ motion: { type: Boolean, default: true } })

const cat = ref('all')
const alt = ref(false)
const selIdx = ref(null)
const selPIdx = ref(null)

const bonus = BONUS
const tracks = computed(() => TRACKS.map((t, i) => ({ ...t, ...EXTRA[i], delay: (1.2 + i * 0.25) + 's' })))
const filters = computed(() => FILTERS.map(([key, label]) => ({ key, label, on: cat.value === key ? 'true' : 'false', bg: cat.value === key ? '#2AC38B' : '#E6EAED' })))
const projects = computed(() => PROJECTS.map((p, i) => ({ ...p, idx: i })).filter((p) => cat.value === 'all' || p.key === cat.value).map((p) => ({ ...p, noLink: !p.hasLink })))
const noProjects = computed(() => !PROJECTS.some((p) => cat.value === 'all' || p.key === cat.value))
const sel = computed(() => (selIdx.value === null ? null : tracks.value[selIdx.value]))
const selP = computed(() => {
  if (selPIdx.value === null) return null
  const p = PROJECTS[selPIdx.value]
  return { ...p, hasShots: p.shots.length > 0, noShots: p.shots.length === 0 }
})

const _onKey = (e) => {
  if (e.key === 'Escape') {
    selIdx.value = null
    selPIdx.value = null
  }
}
onMounted(() => window.addEventListener('keydown', _onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', _onKey))
</script>
