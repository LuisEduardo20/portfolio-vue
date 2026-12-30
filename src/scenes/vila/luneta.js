// Minijogo do GitHub Searcher: cada estrela é um perfil, e a luneta mostra qual delas bate com as pistas.
import { acaso, caneta } from './arte.js'
import { ROSTOS, anima, botao, criaPartida, el, grupo, rosto, sorte, um } from './partida.js'

const DURA = 60, ESTRELAS = 12
const LINGUAGENS = ['Vue', 'TypeScript', 'Python', 'Go', 'Rust', 'Java', 'PHP']
// o GitHub não aceita sublinhado em nickname, então nenhum destes pode ser de alguém
const COMECOS = ['luna', 'pixel', 'cafe', 'vinil', 'moto', 'byte', 'nuvem', 'sapo', 'trilha', 'gato', 'sol', 'onda', 'pipoca', 'lobo'], FINS = ['dev', 'js', 'web', 'lab', 'code', '42']

const estrela = (g) => {
  const p = caneta(12, 12), c = 6, k = [2, 3, 4.5][g]
  p.r(c - 0.5, c - k - 0.5, 1, k * 2 + 1, '#ffe9a8').r(c - k - 0.5, c - 0.5, k * 2 + 1, 1, '#ffe9a8').r(c - k / 2, c - k / 2, k, k, '#ffd84d').r(c - 1, c - 1, 2, 2, '#ffffff')
  p.c.setAttribute('aria-hidden', 'true')
  return p.c
}
const ceu = () => {
  const p = caneta(160, 100)
  for (let j = 0; j < 200; j++) p.f(0, j, 320, 1, ['#0b1430', '#0d1836', '#101d40', '#15254c', '#1c2f5a'][Math.min(4, Math.floor(j / 40 + (j % 2) * 0.35))])
  for (let i = 0; i < 150; i++) p.f(Math.floor(acaso(i, 61) * 320), Math.floor(acaso(i, 62) * 176), 1, 1, i % 4 ? '#5a6fa8' : '#b8c8f0')
  for (let x = 0; x < 320; x++) { const h = 16 + Math.sin(x * 0.024) * 8 + Math.sin(x * 0.07 + 1) * 4; p.f(x, 200 - Math.round(h), 1, 40, '#0a1226') }
  p.c.className = 'fundo'
  p.c.setAttribute('aria-hidden', 'true')
  return p.c
}

const PISTAS = {
  linguagem: (a) => ({ texto: `Programa em ${a.linguagem}`, bate: (q) => q.linguagem === a.linguagem, nao: 'A linguagem não bate.' }),
  repos: (a) => { const n = Math.floor((a.repos - 1) / 20) * 20; return n ? { texto: `Mais de ${n} repositórios`, bate: (q) => q.repos > n, nao: 'Tem poucos repositórios.' } : { texto: 'Menos de 21 repositórios', bate: (q) => q.repos < 21, nao: 'Tem repositórios demais.' } },
  seguidores: (a) => (a.brilho === 2 ? { texto: 'Mais de 500 seguidores', bate: (q) => q.brilho === 2, nao: 'Tem poucos seguidores.' } : a.brilho ? { texto: 'Entre 100 e 500 seguidores', bate: (q) => q.brilho === 1, nao: 'Os seguidores não batem.' } : { texto: 'Menos de 100 seguidores', bate: (q) => !q.brilho, nao: 'Tem seguidores demais.' }),
  nick: (a) => { const f = a.nick.split('_')[1]; return { texto: `Nickname termina em ${f}`, bate: (q) => q.nick.endsWith(f), nao: 'O nickname não bate.' } },
}

export const criaLuneta = (raiz, meio) => {
  let p, perfis, alvo, pistas, atual, achados, erros, desde, tocou, vCeu, vPistas, vFicha, vLente, estrelas = []

  const sorteia = () => {
    const usados = new Set()
    perfis = Array.from({ length: ESTRELAS }, () => {
      let nick
      do nick = `${um(COMECOS)}_${um(FINS)}`; while (usados.has(nick))
      usados.add(nick)
      const brilho = sorte(3)
      return { nick, brilho, linguagem: um(LINGUAGENS), repos: 3 + sorte(110), seguidores: [5 + sorte(94), 101 + sorte(398), 501 + sorte(900)][brilho], rosto: sorte(ROSTOS) }
    })
    alvo = sorte(ESTRELAS)
    const nomes = Object.keys(PISTAS)
    // duas pistas bastam no começo; se não apontarem para um perfil só, entra mais uma
    for (let k = 0; k < 200; k++) {
      const quais = [...nomes].sort(() => Math.random() - 0.5).slice(0, k < 60 ? 2 : k < 199 ? 3 : 4)
      pistas = quais.map((n) => PISTAS[n](perfis[alvo]))
      if (perfis.filter((q) => pistas.every((c) => c.bate(q))).length === 1) return
    }
    sorteia()
  }
  const rodada = () => {
    sorteia()
    atual = -1
    desde = p.resta
    vPistas.replaceChildren(el('b', '', 'Procura-se'), ...pistas.map((c) => el('span', '', c.texto)))
    const col = vCeu.clientWidth > vCeu.clientHeight * 1.15 ? 4 : 3, lin = ESTRELAS / col
    estrelas.forEach((b) => b.remove())
    estrelas = perfis.map((q, i) => {
      const b = botao('', 'estrela', (e) => { if (e.detail === 0 || tocou === i) confirma(i); else mira(i) })
      b.style.left = `${((i % col) + 0.5 + (Math.random() - 0.5) * 0.42) * (100 / col)}%`
      b.style.top = `${(Math.floor(i / col) + 0.46 + (Math.random() - 0.5) * 0.34) * (94 / lin)}%`
      b.append(estrela(q.brilho), el('small'))
      b.setAttribute('aria-label', `Estrela ${i + 1}, ${['fraca', 'média', 'forte'][q.brilho]}`)
      b.onfocus = () => mira(i)
      return b
    })
    vCeu.append(...estrelas)
    vLente.classList.remove('sim')
    ficha()
  }
  const ficha = () => {
    const q = perfis[atual]
    if (!q) return vFicha.replaceChildren(el('p', '', 'Leve a luneta até uma estrela para ver o perfil.'))
    const d = el('dl'), t = el('div')
    for (const [k, v] of [['Linguagem', q.linguagem], ['Repositórios', q.repos], ['Seguidores', q.seguidores]]) { const l = el('div'); l.append(el('dt', '', k), el('dd', '', v)); d.append(l) }
    t.append(el('strong', '', q.nick), d)
    vFicha.replaceChildren(rosto(q.rosto), t, botao('É este perfil', 'cheio', () => confirma(atual)))
  }
  const mira = (i) => {
    if (i === atual) return
    atual = i
    const b = estrelas[i], q = perfis[i]
    vLente.style.left = b.style.left
    vLente.style.top = b.style.top
    vLente.classList.add('sim')
    estrelas.forEach((e, k) => e.classList.toggle('mira', k === i))
    // o que já foi visto fica com o nome, para ninguém procurar duas vezes
    b.classList.add('vista')
    b.querySelector('small').textContent = q.nick
    b.setAttribute('aria-label', `${q.nick}, ${q.linguagem}, ${q.repos} repositórios, ${q.seguidores} seguidores`)
    ficha()
    p.som.letra()
  }
  const confirma = (i) => {
    if (i < 0) return
    mira(i)
    const falha = pistas.find((c) => !c.bate(perfis[i]))
    if (falha) {
      erros++
      p.gasta(3)
      p.avisa(`${falha.nao} Menos 3 segundos.`)
      anima(vFicha, 'nao')
      estrelas[i].classList.add('errada')
      return p.som.volta()
    }
    achados++
    const rapido = desde - p.resta < 8 ? 10 : 0
    p.soma(20 + rapido)
    p.avisa(`Achou ${perfis[i].nick}!${rapido ? ' Bônus de rapidez.' : ''}`)
    p.som.nota(achados)
    const noCeu = raiz.contains(document.activeElement)
    rodada()
    if (noCeu) vCeu.focus({ preventScroll: true })
  }

  return criaPartida(raiz, {
    chave: 'vila-luneta', classe: 'luneta', titulo: 'Luneta', abrir: 'Abrir a cúpula', app: 'GitHub Searcher', dura: DURA,
    regras: ['Cada estrela é um perfil. Quanto mais seguidores, mais ela brilha.', 'Toque em uma estrela, ou arraste a luneta, para ver os dados do perfil.', 'Ache o perfil que bate com todas as pistas. Errar custa 3 segundos.'],
    licao: 'No GitHub Searcher é mais direto: você digita o nickname e vê as informações públicas do perfil. Os perfis deste jogo são inventados.',
    figuras: () => [estrela(1), estrela(2), estrela(1)],
    monta(q) {
      p = q
      achados = erros = 0
      tocou = -1
      vPistas = el('div', 'pistas')
      vPistas.setAttribute('aria-live', 'polite')
      vCeu = grupo('ceu', 'Céu')
      vCeu.tabIndex = -1
      vLente = el('i', 'lente')
      vFicha = el('div', 'ficha')
      vFicha.setAttribute('aria-live', 'polite')
      vCeu.append(ceu(), vLente)
      estrelas = []
      vCeu.addEventListener('pointerdown', () => (tocou = atual), true)
      vCeu.addEventListener('pointermove', (e) => {
        // só arrastando: passar o mouse a caminho do botão não pode trocar de estrela
        if (!e.buttons) return
        const r = vCeu.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top
        let perto = -1, d = 34
        estrelas.forEach((b, i) => { const n = Math.hypot(b.offsetLeft + b.offsetWidth / 2 - x, b.offsetTop + b.offsetHeight / 2 - y); if (n < d) d = n, perto = i })
        if (perto >= 0) mira(perto)
      })
      const tudo = el('div', 'observa')
      tudo.append(vPistas, vCeu, vFicha)
      return [tudo]
    },
    foco() { rodada(); p.avisa('Procure o perfil das pistas.'); vCeu.focus({ preventScroll: true }) },
    passo() {},
    resumo: () => `${achados} ${achados === 1 ? 'perfil encontrado' : 'perfis encontrados'}, ${erros} ${erros === 1 ? 'engano' : 'enganos'}.`,
    tecla(e) {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
      if (!d) return false
      const de = estrelas[atual]
      let melhor = atual < 0 ? 0 : -1, menor = Infinity
      if (de) estrelas.forEach((b, i) => {
        const x = b.offsetLeft - de.offsetLeft, y = b.offsetTop - de.offsetTop, frente = x * d[0] + y * d[1], lado = Math.abs(x * d[1]) + Math.abs(y * d[0])
        if (frente > 8 && frente + lado * 2 < menor) menor = frente + lado * 2, melhor = i
      })
      if (melhor >= 0) estrelas[melhor].focus({ preventScroll: true })
      return true
    },
    estado: () => ({ alvo, achados, erros, pistas: pistas?.map((c) => c.texto), perfis }),
  }, meio)
}
