<template>
<div  style="font-family: 'DM Sans', sans-serif; color: #0E1B2B; background: #E6EAED; overflow: hidden">

<header class="lp-pad" style="max-width: 1280px; margin: 0 auto; padding: 24px 40px; display: flex; flex-wrap: wrap; gap: 16px; align-items: center; justify-content: space-between">
<a href="#topo" style="display: flex; align-items: center; gap: 10px; text-decoration: none; font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 22px" target="_blank" rel="noopener noreferrer">
<svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="17" fill="#0E1B2B"></circle><circle cx="18" cy="18" r="11" fill="none" stroke="#33414F" stroke-width="1.5"></circle><circle cx="18" cy="18" r="6" fill="#4C8DF2"></circle><circle cx="18" cy="18" r="1.6" fill="#E6EAED"></circle></svg>
luis.eduardo</a>
<nav :aria-label="ui.ariaNav" style="display: flex; flex-wrap: wrap; gap: 28px; font-weight: 500; font-size: 16px">
<a href="#faixas" style="text-decoration: none" target="_blank" rel="noopener noreferrer">{{ ui.navFaixas }}</a><a href="#singles" style="text-decoration: none" target="_blank" rel="noopener noreferrer">{{ ui.navSingles }}</a><a href="#cafe" style="text-decoration: none" target="_blank" rel="noopener noreferrer">{{ ui.navContato }}</a>
<span role="group" aria-label="Idioma / Language" style="display: inline-flex; border: 2px solid #0E1B2B; border-radius: 999px; overflow: hidden; font-family: 'JetBrains Mono', monospace; font-size: 13px">
<button type="button" :aria-pressed="lang === 'pt'" @click="setLang('pt')" :style="`border: 0; padding: 4px 12px; cursor: pointer; font: inherit; background: ${lang === 'pt' ? '#0E1B2B' : 'transparent'}; color: ${lang === 'pt' ? '#E6EAED' : '#0E1B2B'}`">PT</button>
<button type="button" :aria-pressed="lang === 'en'" @click="setLang('en')" :style="`border: 0; padding: 4px 12px; cursor: pointer; font: inherit; background: ${lang === 'en' ? '#0E1B2B' : 'transparent'}; color: ${lang === 'en' ? '#E6EAED' : '#0E1B2B'}`">EN</button>
</span>
</nav>
</header>

<section id="topo" class="lp-pad" style="max-width: 1280px; margin: 0 auto; padding: 24px 40px 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 500px), 1fr)); gap: 32px; align-items: center">
<div style="display: flex; flex-direction: column; gap: 24px">
<div style="display: inline-flex; align-self: flex-start; align-items: center; gap: 10px; background: #0E1B2B; color: #E6EAED; border-radius: 999px; padding: 8px 16px 8px 12px; font-size: 14px">
<span class="eq" style="display: flex; align-items: flex-end; gap: 3px; height: 20px"><span></span><span></span><span></span></span>
{{ ui.nowPlaying }} <strong style="font-weight: 700">Next.js + TypeScript</strong></div>
<h1 style="margin: 0; font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: clamp(56px, 7vw, 104px); line-height: .92; letter-spacing: -0.03em">{{ ui.h1 }}</h1>
<p style="margin: 0; font-family: 'Caveat', cursive; font-size: 32px; color: #1A5FC2; transform: rotate(-2deg)">{{ ui.tagline }}</p>
<p style="margin: 0; font-size: 19px; line-height: 1.6; max-width: 34em; color: #33414F">{{ ui.intro }}</p>
<div style="display: flex; flex-wrap: wrap; gap: 14px; padding-top: 8px">
<a class="btn" href="#faixas" style="display: inline-flex; align-items: center; gap: 10px; min-height: 52px; padding: 0 26px; border-radius: 999px; background: #4C8DF2; color: #0E1B2B; font-weight: 700; font-size: 17px; text-decoration: none; border: 2.5px solid #0E1B2B; box-shadow: 4px 4px 0 #0E1B2B; transition: transform .2s" target="_blank" rel="noopener noreferrer">
<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="#0E1B2B"></path></svg>{{ ui.ctaListen }}</a>
<a class="btn" href="#cafe" style="display: inline-flex; align-items: center; min-height: 52px; padding: 0 26px; border-radius: 999px; background: #E6EAED; color: #0E1B2B; font-weight: 700; font-size: 17px; text-decoration: none; border: 2.5px solid #0E1B2B; transition: transform .2s" target="_blank" rel="noopener noreferrer">{{ ui.ctaCafe }}</a>
</div>
</div>

<div role="img" :aria-label="ui.ariaHero" style="position: relative; width: 100%; aspect-ratio: 1 / 1; border-radius: 28px; overflow: hidden; border: 3px solid #0E1B2B; box-shadow: 8px 8px 0 #0E1B2B">
<div class="bump" style="position: absolute; inset: 0"><img src="/images/home/hero.webp" alt="" style="position: absolute; inset: 0; width: 100%; height: 100%; display: block"><svg class="wspin" viewBox="-1 -1 2 2" aria-hidden="true" style="position: absolute; left: 14.06%; top: 67.77%; width: 22.27%; height: 22.27%; overflow: visible"><g stroke="#FFFFFF" stroke-opacity=".45" stroke-width=".022" stroke-linecap="round"><line x1="0.200" y1="0.000" x2="0.800" y2="0.000"/><line x1="0.173" y1="0.100" x2="0.693" y2="0.400"/><line x1="0.100" y1="0.173" x2="0.400" y2="0.693"/><line x1="0.000" y1="0.200" x2="0.000" y2="0.800"/><line x1="-0.100" y1="0.173" x2="-0.400" y2="0.693"/><line x1="-0.173" y1="0.100" x2="-0.693" y2="0.400"/><line x1="-0.200" y1="0.000" x2="-0.800" y2="0.000"/><line x1="-0.173" y1="-0.100" x2="-0.693" y2="-0.400"/><line x1="-0.100" y1="-0.173" x2="-0.400" y2="-0.693"/><line x1="-0.000" y1="-0.200" x2="-0.000" y2="-0.800"/><line x1="0.100" y1="-0.173" x2="0.400" y2="-0.693"/><line x1="0.173" y1="-0.100" x2="0.693" y2="-0.400"/></g><circle r=".93" fill="none" stroke="#FFFFFF" stroke-opacity=".35" stroke-width=".04" stroke-dasharray=".07 .16"/></svg><svg class="wspin" viewBox="-1 -1 2 2" aria-hidden="true" style="position: absolute; left: 66.99%; top: 67.77%; width: 22.27%; height: 22.27%; overflow: visible"><g stroke="#FFFFFF" stroke-opacity=".45" stroke-width=".022" stroke-linecap="round"><line x1="0.200" y1="0.000" x2="0.800" y2="0.000"/><line x1="0.173" y1="0.100" x2="0.693" y2="0.400"/><line x1="0.100" y1="0.173" x2="0.400" y2="0.693"/><line x1="0.000" y1="0.200" x2="0.000" y2="0.800"/><line x1="-0.100" y1="0.173" x2="-0.400" y2="0.693"/><line x1="-0.173" y1="0.100" x2="-0.693" y2="0.400"/><line x1="-0.200" y1="0.000" x2="-0.800" y2="0.000"/><line x1="-0.173" y1="-0.100" x2="-0.693" y2="-0.400"/><line x1="-0.100" y1="-0.173" x2="-0.400" y2="-0.693"/><line x1="-0.000" y1="-0.200" x2="-0.000" y2="-0.800"/><line x1="0.100" y1="-0.173" x2="0.400" y2="-0.693"/><line x1="0.173" y1="-0.100" x2="0.693" y2="-0.400"/></g><circle r=".93" fill="none" stroke="#FFFFFF" stroke-opacity=".35" stroke-width=".04" stroke-dasharray=".07 .16"/></svg></div>
<svg class="dspin" viewBox="0 0 100 100" aria-hidden="true" style="position: absolute; left: 72.75%; top: 9.28%; width: 19.53%; height: 19.53%; mix-blend-mode: screen"><path d="M50 6a44 44 0 0 1 38 22" stroke="#FFFFFF" stroke-opacity=".6" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M50 94a44 44 0 0 1-38-22" stroke="#FFFFFF" stroke-opacity=".45" stroke-width="4" fill="none" stroke-linecap="round"/></svg>
</div>
</section>

<div aria-hidden="true" style="position: relative; height: 120px; max-width: 1440px; margin: 0 auto">
<svg viewBox="0 0 1440 120" preserveAspectRatio="none" style="position: absolute; inset: 0; width: 100%; height: 100%"><path d="M0 70c160-50 300-50 460-10s300 40 480 0 340-50 500 0v60H0z" fill="#2AC38B"></path><path d="M0 95c200-30 400-30 620 0s440 20 820-10v35H0z" fill="#1F9E70"></path></svg>
</div>

<div style="background: #0E1B2B; color: #E6EAED; overflow: hidden; padding: 18px 0; border-top: 3px solid #0E1B2B">
<div class="marq" style="display: flex; width: max-content; gap: 40px; font-family: 'Bricolage Grotesque', sans-serif; font-weight: 700; font-size: 28px; white-space: nowrap">
<span>{{ ui.marquee }}</span>
<span>{{ ui.marquee }}</span>
</div>
</div>

<section id="faixas" style="background: #0E1B2B; color: #E6EAED; padding: 72px 0 88px">
<div class="lp-pad" style="max-width: 1280px; margin: 0 auto; padding: 0 40px; display: flex; flex-direction: column; gap: 32px">
<div style="display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px">
<div><p style="margin: 0 0 8px; font-family: 'JetBrains Mono', monospace; font-size: 14px; color: #2AC38B">{{ ui.expKicker }}</p>
<h2 class="lp-h2" style="margin: 0; font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 64px; line-height: 1; letter-spacing: -0.02em">{{ ui.expTitle }}</h2></div>
<ul :aria-label="ui.ariaStats" style="list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 12px">
<template v-for="(st, sti) in stats" :key="sti"><li style="border: 2px solid #33414F; border-radius: 16px; padding: 10px 18px; display: flex; align-items: baseline; gap: 10px"><strong style="font-family: 'Bricolage Grotesque', sans-serif; font-size: 28px; color: #2AC38B">{{st.v}}</strong><span style="font-size: 15px; color: #B4C0CC">{{st.l}}</span></li></template>
</ul>
</div>
<div :class="alt ? 'pb' : 'pa'" style="display: flex; flex-direction: column; gap: 20px">
<template v-if="featured">
<article class="lp-feat" style="display: grid; grid-template-columns: minmax(0, 300px) minmax(0, 1fr); gap: 36px; align-items: center; background: #E6EAED; color: #0E1B2B; border: 3px solid #E6EAED; border-radius: 28px; box-shadow: 10px 10px 0 #2AC38B; padding: 28px">
<div class="scene" role="img" :aria-label="ui.ariaRoom" style="position: relative; width: 100%; aspect-ratio: 864 / 1152; border-radius: 20px; overflow: hidden; border: 3px solid #0E1B2B">
<img src="/images/home/quarto.webp" alt="" style="position: absolute; inset: 0; width: 100%; height: 100%; display: block">
<div aria-hidden="true" style="position: absolute; left: 66.5%; top: 66%; width: 19.7%; aspect-ratio: 1 / 1; transform: scaleY(.29); pointer-events: none">
<svg class="dspin" viewBox="0 0 100 100" style="width: 100%; height: 100%; display: block; mix-blend-mode: screen"><path d="M50 4a46 46 0 0 1 40 23" stroke="#FFFFFF" stroke-opacity=".7" stroke-width="6" fill="none" stroke-linecap="round"></path><path d="M50 96a46 46 0 0 1-40-23" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="5" fill="none" stroke-linecap="round"></path><path d="M50 18a32 32 0 0 1 26 14" stroke="#FFFFFF" stroke-opacity=".3" stroke-width="3" fill="none" stroke-linecap="round"></path><circle cx="60" cy="50" r="3.5" fill="#0E1B2B" fill-opacity=".55"></circle></svg>
</div>
<span class="note n1" aria-hidden="true" style="position: absolute; left: 70%; top: 63%; font-size: 30px; color: #1A5FC2">♪</span>
<span class="note n2" aria-hidden="true" style="position: absolute; left: 78%; top: 66%; font-size: 26px; color: #5A6878">♫</span>
<span class="note n3" aria-hidden="true" style="position: absolute; left: 86%; top: 62%; font-size: 28px; color: #1A5FC2">♪</span>
<span class="stm" aria-hidden="true" style="position: absolute; left: 48%; top: 67%; width: 6px; height: 34px; border-radius: 6px; background: rgba(255,255,255,.7)"></span>
<span class="stm s2" aria-hidden="true" style="position: absolute; left: 33%; top: 69%; width: 6px; height: 28px; border-radius: 6px; background: rgba(255,255,255,.6)"></span>
</div>
<div class="tin" :style="`animation-delay: ${featured.delay}; display: flex; flex-direction: column; gap: 14px; min-width: 0`">
<div style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center"><span class="nowp" style="font-family: 'JetBrains Mono', monospace; font-size: 13px; background: #2AC38B; color: #0E1B2B; padding: 5px 12px; border-radius: 999px; border: 2px solid #0E1B2B">{{ ui.latestTrack }}</span><span style="font-family: 'JetBrains Mono', monospace; font-size: 14px; color: #33414F">{{ ui.track }} {{featured.n}} · {{featured.period}} · {{featured.dur}}</span></div>
<h3 class="lp-feat-title" style="margin: 0; font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 52px; line-height: 1; letter-spacing: -0.02em">{{featured.role}}</h3>
<p style="margin: 0; font-size: 22px; color: #1A5FC2; font-weight: 700">{{featured.placeFull}}</p>
<p style="margin: 0; font-size: 17px; line-height: 1.65; color: #33414F">{{featured.desc}}</p>
<div style="display: flex; flex-wrap: wrap; gap: 8px"><template v-for="(tag, tagi) in featured.allTags" :key="tagi"><span style="font-family: 'JetBrains Mono', monospace; font-size: 13px; padding: 4px 10px; border: 1.5px solid #5A6878; border-radius: 999px; color: #33414F">{{tag}}</span></template></div>
</div>
</article>
</template>
<ol style="list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 20px">
<template v-for="(t, ti) in olderTracks" :key="ti">
<li class="tin" :style="`animation-delay: ${t.delay}; background: #16273D; border: 2px solid #33414F; border-radius: 22px; padding: 24px; display: flex; flex-direction: column; gap: 12px`">
<div style="display: flex; justify-content: space-between; align-items: center; gap: 12px"><span style="font-family: 'JetBrains Mono', monospace; font-size: 18px; color: #2AC38B">{{t.n}}</span><span style="font-family: 'JetBrains Mono', monospace; font-size: 13px; color: #B4C0CC">{{t.period}}</span></div>
<h3 style="margin: 0; font-family: 'Bricolage Grotesque', sans-serif; font-size: 26px; font-weight: 700; line-height: 1.1">{{t.role}}</h3>
<p style="margin: 0; font-size: 17px; color: #B4C0CC">{{t.placeFull}} · <span style="color: #2AC38B; white-space: nowrap">{{t.dur}}</span></p>
<p style="margin: 0; font-size: 15px; line-height: 1.6; color: #D3DAE1">{{t.desc}}</p>
<div style="display: flex; flex-wrap: wrap; gap: 8px; margin-top: auto; padding-top: 4px"><template v-for="(tag, tagi) in t.tags" :key="tagi"><span style="font-family: 'JetBrains Mono', monospace; font-size: 13px; padding: 4px 10px; border: 1.5px solid #5A6878; border-radius: 999px; color: #D3DAE1">{{tag}}</span></template></div>
</li>
</template>
</ol>
<button type="button" @click="alt = !alt" style="align-self: flex-start; min-height: 44px; padding: 0 18px; border-radius: 999px; border: 2px solid #2AC38B; background: none; color: #2AC38B; font: 700 15px 'DM Sans', sans-serif; cursor: pointer">{{ ui.replay }}</button>
</div>
</div>
</section>

<section id="singles" class="lp-pad" style="max-width: 1280px; margin: 0 auto; padding: 80px 40px 0; display: flex; flex-direction: column; gap: 28px">
<div style="display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px">
<div><p style="margin: 0 0 8px; font-family: 'JetBrains Mono', monospace; font-size: 14px; color: #1A5FC2">{{ ui.sgKicker }}</p>
<h2 class="lp-h2s" style="margin: 0; font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 40px; line-height: 1; letter-spacing: -0.02em">{{ ui.sgTitle }}</h2></div>
<div role="tablist" :aria-label="ui.ariaFilter" style="display: flex; flex-wrap: wrap; gap: 8px">
<template v-for="(f, fi) in filters" :key="fi"><button type="button" role="tab" :aria-selected="f.on" @click="cat = f.key" :style="`min-height: 40px; padding: 0 16px; border-radius: 999px; border: 2px solid #0E1B2B; background: ${f.bg}; color: #0E1B2B; font: 700 14px 'DM Sans', sans-serif; cursor: pointer`">{{f.label}}</button></template>
</div>
</div>
<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 480px), 1fr)); gap: 16px">
<template v-for="(pj, pji) in projects" :key="pji">
<article class="single lp-single" style="display: grid; grid-template-columns: 96px minmax(0, 1fr); gap: 18px; align-items: start; padding: 16px; border: 2px solid #9FB0C2; border-radius: 18px">
<button type="button" @click="selPIdx = pj.idx" :aria-label="`${ui.seeDetails}: ${pj.title}`" style="padding: 0; border: 0; background: none; cursor: pointer; display: block; width: 96px; height: 96px">
<img :src="pj.img" :alt="`${ui.cover} ${pj.title}`" style="width: 96px; height: 96px; object-fit: cover; border: 2px solid #0E1B2B; border-radius: 12px; display: block">
</button>
<div style="display: flex; flex-direction: column; gap: 4px; min-width: 0">
<span style="font-family: 'JetBrains Mono', monospace; font-size: 11px; color: #33414F">{{pj.cat}}</span>
<strong style="font-family: 'Bricolage Grotesque', sans-serif; font-size: 21px">{{pj.title}}</strong>
<span style="font-size: 14px; line-height: 1.5; color: #33414F; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden">{{pj.desc}}</span>
<div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center; padding-top: 6px"><button type="button" @click="selPIdx = pj.idx" style="min-height: 36px; padding: 0 14px; border-radius: 999px; border: 2px solid #0E1B2B; background: none; color: #0E1B2B; font: 700 14px 'DM Sans', sans-serif; cursor: pointer">{{ ui.seeSleeveBtn }}</button><template v-if="pj.hasLink"><a :href="pj.href" style="display: inline-flex; align-items: center; min-height: 36px; padding: 0 14px; border-radius: 999px; color: #1A5FC2; font-weight: 700; font-size: 14px; text-decoration: none" target="_blank" rel="noopener noreferrer">{{ ui.listen }}</a></template><template v-if="pj.noLink"><span style="font-family: 'JetBrains Mono', monospace; font-size: 12px; padding: 6px 12px; border: 2px dashed #5A6878; border-radius: 999px">{{ ui.demoSoon }}</span></template></div>
</div>
</article>
</template>
</div>
<template v-if="noProjects"><p style="margin: 0; font-family: 'Caveat', cursive; font-size: 30px; color: #1A5FC2">{{ ui.noProjects }}</p></template>
</section>

<section id="bonus" class="lp-pad" style="max-width: 1280px; margin: 0 auto; padding: 96px 40px 24px; display: flex; flex-direction: column; gap: 40px">
<div style="display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px">
<div><p style="margin: 0 0 8px; font-family: 'JetBrains Mono', monospace; font-size: 14px; color: #1A5FC2">{{ ui.bnKicker }}</p>
<h2 class="lp-h2" style="margin: 0; font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 64px; line-height: 1; letter-spacing: -0.02em">{{ ui.bnTitle }}</h2></div>
<p style="margin: 0; font-family: 'Caveat', cursive; font-size: 28px; color: #1A5FC2">{{ ui.bnHint }}</p>
</div>
<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr)); gap: 24px">
<template v-for="(b, bi) in bonus" :key="bi">
<article class="bcard" :style="`background: #D3DAE1; border: 3px solid #0E1B2B; border-radius: 24px; box-shadow: 6px 6px 0 #0E1B2B; padding: 18px 18px 22px; display: flex; flex-direction: column; gap: 10px; transform: rotate(${b.r}); transition: transform .25s`">
<div style="aspect-ratio: 4 / 3; background: #E6EAED; border-radius: 16px; overflow: hidden">
<img :class="b.anim" :src="b.img" :alt="b.alt" :style="`width: 100%; height: 100%; object-fit: ${b.fit}; object-position: ${b.pos || 'center'}; transform-origin: ${b.pos || 'center'}; display: block`"></div>
<span style="font-family: 'JetBrains Mono', monospace; font-size: 12px; color: #33414F">{{ ui.bonus }} {{b.n}}</span>
<strong style="font-family: 'Bricolage Grotesque', sans-serif; font-size: 24px; line-height: 1.1">{{b.t}}</strong>
<span style="font-size: 15px; line-height: 1.5; color: #33414F">{{b.d}}</span>
</article>
</template>
</div>
</section>

<section id="cafe" class="lp-pad" style="max-width: 1280px; margin: 0 auto; padding: 96px 40px; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 420px), 1fr)); gap: 48px; align-items: center">
<div style="display: flex; flex-direction: column; gap: 20px">
<p style="margin: 0; font-family: 'Caveat', cursive; font-size: 30px; color: #1A5FC2">{{ ui.cfKicker }}</p>
<h2 style="margin: 0; font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: clamp(48px, 6vw, 88px); line-height: .95; letter-spacing: -0.03em">{{ ui.cfTitle }}</h2>
<div style="display: flex; flex-wrap: wrap; gap: 14px">
<button class="btn" type="button" @click="openContact" style="display: inline-flex; align-items: center; min-height: 52px; padding: 0 26px; border-radius: 999px; background: #0E1B2B; color: #E6EAED; font-weight: 700; font-size: 17px; border: 0; cursor: pointer; font-family: inherit; box-shadow: 4px 4px 0 #4C8DF2; transition: transform .2s">{{ ui.email }}</button>
<a class="btn" href="https://linkedin.com/in/luiseduardo20" target="_blank" rel="noopener" style="display: inline-flex; align-items: center; min-height: 52px; padding: 0 22px; border-radius: 999px; border: 2.5px solid #0E1B2B; font-weight: 700; text-decoration: none; transition: transform .2s">LinkedIn ↗</a>
<a class="btn" href="https://github.com/LuisEduardo20" target="_blank" rel="noopener" style="display: inline-flex; align-items: center; min-height: 52px; padding: 0 22px; border-radius: 999px; border: 2.5px solid #0E1B2B; font-weight: 700; text-decoration: none; transition: transform .2s">GitHub ↗</a>
</div>
</div>
<div style="background: #D3DAE1; border: 3px solid #0E1B2B; border-radius: 28px; padding: 28px; box-shadow: 8px 8px 0 #0E1B2B; display: flex; flex-direction: column; gap: 14px; transform: rotate(1.5deg)">
<p style="margin: 0; font-family: 'JetBrains Mono', monospace; font-size: 13px">{{ ui.menuTitle }}</p>
<div style="display: flex; justify-content: space-between; gap: 12px; font-size: 18px; border-bottom: 2px dashed #5A6878; padding-bottom: 10px"><span>{{ ui.menu1 }}</span><strong>React · Vue</strong></div>
<div style="display: flex; justify-content: space-between; gap: 12px; font-size: 18px; border-bottom: 2px dashed #5A6878; padding-bottom: 10px"><span>{{ ui.menu2 }}</span><strong>Node · SQL</strong></div>
<div style="display: flex; justify-content: space-between; gap: 12px; font-size: 18px; border-bottom: 2px dashed #5A6878; padding-bottom: 10px"><span>{{ ui.menu3 }}</span><strong>{{ ui.menu3v }}</strong></div>
<p style="margin: 0; font-family: 'Caveat', cursive; font-size: 24px; color: #33414F">{{ ui.menuNote }}</p>
</div>
</section>

<template v-if="selP">
<div style="position: fixed; inset: 0; z-index: 50; display: flex; align-items: center; justify-content: center; padding: 24px">
<button type="button" :aria-label="ui.close" @click="selPIdx = null" style="position: absolute; inset: 0; background: rgba(8,20,30,.72); border: 0; cursor: pointer"></button>
<div role="dialog" aria-modal="true" :aria-label="ui.ariaProj" class="pop lp-modal" style="position: relative; width: min(920px, 100%); max-height: 88vh; overflow: auto; background: #E6EAED; color: #0E1B2B; border: 3px solid #0E1B2B; border-radius: 28px; box-shadow: 10px 10px 0 #4C8DF2">
<div style="background: #0E1B2B; color: #E6EAED; padding: 24px 28px; display: flex; gap: 20px; align-items: center">
<img :src="selP.img" alt="" style="width: 76px; height: 76px; border-radius: 14px; object-fit: cover; border: 2px solid #E6EAED; flex: none">
<div style="display: flex; flex-direction: column; gap: 4px; min-width: 0; flex: 1"><span style="font-family: 'JetBrains Mono', monospace; font-size: 13px; color: #2AC38B">{{ ui.single }} · {{selP.cat}}</span><strong style="font-family: 'Bricolage Grotesque', sans-serif; font-size: 32px; line-height: 1.05">{{selP.title}}</strong></div>
<button type="button" :aria-label="ui.closeDetails" @click="selPIdx = null" style="flex: none; width: 44px; height: 44px; border-radius: 999px; border: 2px solid #E6EAED; background: none; color: #E6EAED; font-size: 22px; cursor: pointer">×</button>
</div>
<div style="padding: 28px; display: flex; flex-direction: column; gap: 24px">
<p style="margin: 0; font-size: 18px; line-height: 1.65; color: #33414F">{{selP.long}}</p>
<template v-if="selP.hasShots">
<div style="display: flex; gap: 16px; overflow-x: auto; padding-bottom: 8px">
<template v-for="(sh, shi) in selP.shots" :key="shi"><figure style="margin: 0; flex: none; display: flex; flex-direction: column; gap: 8px"><img :src="sh.src" :alt="sh.cap" style="height: 340px; width: auto; border: 3px solid #0E1B2B; border-radius: 16px; box-shadow: 5px 5px 0 #0E1B2B; display: block"><figcaption style="font-family: 'Caveat', cursive; font-size: 22px; color: #1A5FC2">{{sh.cap}}</figcaption></figure></template>
</div>
</template>
<template v-if="selP.noShots"><p style="margin: 0; font-family: 'Caveat', cursive; font-size: 24px; color: #1A5FC2">{{ ui.mNoShots }}</p></template>
<div style="display: flex; flex-direction: column; gap: 10px"><span style="font-family: 'JetBrains Mono', monospace; font-size: 13px; color: #1A5FC2">{{ ui.mFeatures }}</span>
<ul style="margin: 0; padding-left: 20px; display: flex; flex-direction: column; gap: 6px; font-size: 16px; line-height: 1.5"><template v-for="(ft, fti) in selP.features" :key="fti"><li>{{ft}}</li></template></ul></div>
<div style="display: flex; flex-wrap: wrap; gap: 8px"><template v-for="(tg, tgi) in selP.tags" :key="tgi"><span style="font-family: 'JetBrains Mono', monospace; font-size: 13px; padding: 5px 12px; border: 2px solid #0E1B2B; border-radius: 999px; background: #D3DAE1">{{tg}}</span></template></div>
<template v-if="selP.hasLink"><a :href="selP.href" style="align-self: flex-start; display: inline-flex; align-items: center; min-height: 48px; padding: 0 22px; border-radius: 999px; background: #0E1B2B; color: #E6EAED; font-weight: 700; text-decoration: none" target="_blank" rel="noopener noreferrer">{{ ui.listen }}</a></template>
</div>
</div>
</div>
</template>
<template v-if="contactOpen">
<div style="position: fixed; inset: 0; z-index: 50; display: flex; align-items: center; justify-content: center; padding: 24px">
<button type="button" :aria-label="ui.close" @click="closeContact" style="position: absolute; inset: 0; background: rgba(8,20,30,.72); border: 0; cursor: pointer"></button>
<div role="dialog" aria-modal="true" :aria-label="ui.cfDialog" class="pop lp-modal" style="position: relative; width: min(560px, 100%); max-height: 90vh; overflow: auto; background: #E6EAED; color: #0E1B2B; border: 3px solid #0E1B2B; border-radius: 28px; box-shadow: 10px 10px 0 #4C8DF2">
<div style="background: #0E1B2B; color: #E6EAED; padding: 24px 28px; display: flex; gap: 16px; align-items: center">
<div style="flex: 1; display: flex; flex-direction: column; gap: 4px"><span style="font-family: 'JetBrains Mono', monospace; font-size: 13px; color: #2AC38B">{{ ui.cfKicker }}</span><strong style="font-family: 'Bricolage Grotesque', sans-serif; font-size: 28px; line-height: 1.1">{{ ui.cfFormTitle }}</strong></div>
<button type="button" :aria-label="ui.close" @click="closeContact" style="flex: none; width: 44px; height: 44px; border-radius: 999px; border: 2px solid #E6EAED; background: none; color: #E6EAED; font-size: 22px; cursor: pointer">×</button>
</div>
<div style="padding: 28px; display: flex; flex-direction: column; gap: 16px">
<template v-if="sent"><p style="margin: 0; font-family: 'Caveat', cursive; font-size: 30px; color: #1A5FC2">{{ ui.cfSent }}</p></template>
<template v-else-if="!web3Key">
<p style="margin: 0; font-size: 17px; line-height: 1.6; color: #33414F">{{ ui.cfNoKey }}</p>
<a href="mailto:luiseduardo20.dev@gmail.com" style="font-weight: 700; font-size: 18px; color: #1A5FC2">luiseduardo20.dev@gmail.com</a>
</template>
<form v-else @submit.prevent="sendContact" style="display: flex; flex-direction: column; gap: 16px">
<label style="display: flex; flex-direction: column; gap: 6px"><span style="font-family: 'JetBrains Mono', monospace; font-size: 13px; color: #1A5FC2">{{ ui.cfName }}</span><input v-model.trim="form.name" required maxlength="80" autocomplete="name" style="width: 100%; min-height: 48px; padding: 10px 14px; border: 2.5px solid #0E1B2B; border-radius: 14px; background: #FFFFFF; color: #0E1B2B; font: 500 16px 'DM Sans', sans-serif"></label>
<label style="display: flex; flex-direction: column; gap: 6px"><span style="font-family: 'JetBrains Mono', monospace; font-size: 13px; color: #1A5FC2">{{ ui.cfEmail }}</span><input v-model.trim="form.email" type="email" required maxlength="120" autocomplete="email" style="width: 100%; min-height: 48px; padding: 10px 14px; border: 2.5px solid #0E1B2B; border-radius: 14px; background: #FFFFFF; color: #0E1B2B; font: 500 16px 'DM Sans', sans-serif"></label>
<label style="display: flex; flex-direction: column; gap: 6px"><span style="font-family: 'JetBrains Mono', monospace; font-size: 13px; color: #1A5FC2">{{ ui.cfMessage }}</span><textarea v-model.trim="form.message" required rows="5" maxlength="2000" style="width: 100%; min-height: 48px; padding: 10px 14px; border: 2.5px solid #0E1B2B; border-radius: 14px; background: #FFFFFF; color: #0E1B2B; font: 500 16px 'DM Sans', sans-serif; resize: vertical"></textarea></label>
<input v-model="form.botcheck" type="checkbox" tabindex="-1" autocomplete="off" aria-hidden="true" style="position: absolute; left: -9999px">
<p v-if="error" role="alert" style="margin: 0; font-size: 15px; color: #B3261E">{{ ui.cfError }}</p>
<button type="submit" :disabled="sending" style="align-self: flex-start; min-height: 48px; padding: 0 26px; border-radius: 999px; border: 2.5px solid #0E1B2B; background: #4C8DF2; color: #0E1B2B; font: 700 16px 'DM Sans', sans-serif; cursor: pointer; box-shadow: 4px 4px 0 #0E1B2B">{{ sending ? ui.cfSending : ui.cfSend }}</button>
</form>
</div>
</div>
</div>
</template>
<footer class="lp-pad" style="border-top: 3px solid #0E1B2B; padding: 24px 40px; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; max-width: 1280px; margin: 0 auto; font-size: 15px; color: #33414F">
<span>{{ ui.footer }}</span>
<span style="font-family: 'JetBrains Mono', monospace">© 2026 Luis Eduardo</span>
</footer>
</div>

</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { BONUS, EXTRA, FILTERS, PROJECTS, TRACKS, UI_PT } from '/src/content/home.js'
import { BONUS_EN, EXTRA_EN, FILTER_LABELS_EN, PROJECTS_EN, TRACKS_EN, UI_EN } from '/src/content/home.en.js'

defineProps({ motion: { type: Boolean, default: true } })

const _initialLang = () => {
  const saved = typeof localStorage !== 'undefined' ? localStorage.getItem('lang') : null
  if (saved === 'pt' || saved === 'en') return saved
  return typeof navigator !== 'undefined' && /^en/i.test(navigator.language || '') ? 'en' : 'pt'
}

const lang = ref(_initialLang())
const cat = ref('all')
const alt = ref(false)
const selPIdx = ref(null)

// Contact form (Web3Forms, free tier). The public access key is set in .env as VITE_WEB3FORMS_KEY.
const web3Key = import.meta.env.VITE_WEB3FORMS_KEY || ''
const contactOpen = ref(false)
const sending = ref(false)
const sent = ref(false)
const error = ref(false)
const form = ref({ name: '', email: '', message: '', botcheck: false })
const openContact = () => {
  sent.value = false
  error.value = false
  contactOpen.value = true
}
const closeContact = () => {
  contactOpen.value = false
}
const sendContact = async () => {
  if (sending.value || form.value.botcheck) return
  sending.value = true
  error.value = false
  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: web3Key,
        subject: 'Contato pelo portfólio',
        from_name: form.value.name,
        name: form.value.name,
        email: form.value.email,
        message: form.value.message,
      }),
    })
    const json = await res.json()
    if (!res.ok || !json.success) throw new Error('send failed')
    sent.value = true
    form.value = { name: '', email: '', message: '', botcheck: false }
  } catch (e) {
    error.value = true
  } finally {
    sending.value = false
  }
}

const isEn = computed(() => lang.value === 'en')
const ui = computed(() => (isEn.value ? { ...UI_PT, ...UI_EN } : UI_PT))
const bonus = computed(() => BONUS.map((b, i) => ({ ...b, ...(isEn.value ? BONUS_EN[i] : {}) })))
const tracks = computed(() =>
  TRACKS.map((t, i) => ({
    ...t,
    ...EXTRA[i],
    ...(isEn.value ? { ...TRACKS_EN[i], ...EXTRA_EN[i] } : {}),
    delay: (1.2 + i * 0.25) + 's',
  }))
)
const allProjects = computed(() =>
  PROJECTS.map((p, i) => {
    if (!isEn.value) return { ...p, idx: i }
    const { caps, ...en } = PROJECTS_EN[i]
    return { ...p, ...en, shots: p.shots.map((s, k) => ({ ...s, cap: caps[k] ?? s.cap })), idx: i }
  })
)
const filters = computed(() =>
  FILTERS.map(([key, label], i) => ({
    key,
    label: isEn.value ? FILTER_LABELS_EN[i] : label,
    on: cat.value === key ? 'true' : 'false',
    bg: cat.value === key ? '#2AC38B' : '#E6EAED',
  }))
)
const projects = computed(() =>
  allProjects.value.filter((p) => cat.value === 'all' || p.key === cat.value).map((p) => ({ ...p, noLink: !p.hasLink }))
)
const noProjects = computed(() => !PROJECTS.some((p) => cat.value === 'all' || p.key === cat.value))
const _months = (period) => {
  const [a, b] = period.split('—').map((s) => s.trim().split('.').map(Number))
  return (b[0] - a[0]) * 12 + (b[1] - a[1])
}
const _dur = (m) => {
  const y = Math.floor(m / 12)
  const r = m % 12
  const yl = isEn.value ? (y === 1 ? 'year' : 'years') : y === 1 ? 'ano' : 'anos'
  const ml = isEn.value ? (r === 1 ? 'month' : 'months') : r === 1 ? 'mês' : 'meses'
  if (!y) return `${r} ${ml}`
  if (!r) return `${y} ${yl}`
  return `${y} ${yl} ${isEn.value ? 'and' : 'e'} ${r} ${ml}`
}
const tracksD = computed(() => tracks.value.map((t) => ({ ...t, dur: _dur(_months(t.period)) })))
const featured = computed(() => tracksD.value[0] || null)
const olderTracks = computed(() => tracksD.value.slice(1))
const stats = computed(() => {
  const periods = TRACKS.map((t) => t.period)
  const first = periods[periods.length - 1].split('—')[0].trim()
  const last = periods[0].split('—')[1].trim()
  const years = Math.floor(_months(`${first} — ${last}`) / 12)
  return [
    { v: `${years}+`, l: ui.value.statYears },
    { v: String(TRACKS.length), l: ui.value.statCompanies },
  ]
})
const selP = computed(() => {
  if (selPIdx.value === null) return null
  const p = allProjects.value[selPIdx.value]
  return { ...p, hasShots: p.shots.length > 0, noShots: p.shots.length === 0 }
})

const setLang = (l) => {
  lang.value = l
  try {
    localStorage.setItem('lang', l)
  } catch (e) {
    /* storage unavailable */
  }
  document.documentElement.lang = l === 'en' ? 'en' : 'pt-BR'
}

const _onKey = (e) => {
  if (e.key === 'Escape') {
    selPIdx.value = null
    contactOpen.value = false
  }
}
// Trava o scroll da página enquanto um modal está aberto (inclusive touch no iOS),
// para o scroll interno do modal não "vazar" para o conteúdo de fundo.
let _lockedY = 0
const _lockScroll = (on) => {
  const b = document.body
  if (on) {
    _lockedY = window.scrollY
    const gap = window.innerWidth - document.documentElement.clientWidth
    b.style.position = 'fixed'
    b.style.top = `-${_lockedY}px`
    b.style.left = '0'
    b.style.right = '0'
    b.style.paddingRight = gap > 0 ? `${gap}px` : ''
  } else {
    b.style.position = ''
    b.style.top = ''
    b.style.left = ''
    b.style.right = ''
    b.style.paddingRight = ''
    window.scrollTo({ top: _lockedY, behavior: 'instant' })
  }
}
const anyModalOpen = computed(() => selPIdx.value !== null || contactOpen.value)
watch(anyModalOpen, _lockScroll)

onMounted(() => {
  document.documentElement.lang = lang.value === 'en' ? 'en' : 'pt-BR'
  window.addEventListener('keydown', _onKey)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', _onKey)
  if (anyModalOpen.value) _lockScroll(false)
})
</script>
