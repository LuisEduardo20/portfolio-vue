// Minijogo do AgendaAqui: um minuto no balcão do salão, encaixando cada cliente em um horário que esteja mesmo livre.
import { gente } from './arte.js'

const EQUIPE = ['Bia', 'Rafa', 'Duda'], MEIAS = 8, MEIO = 4 // das 9h às 13h, de meia em meia hora; MEIO = 11h
const DURA = 60, FILA = 3
const SERVICOS = [
  { nome: 'Barba', n: 1, cor: '#2ac38b', tempo: '30 min' },
  { nome: 'Corte', n: 2, cor: '#7fb0ff', tempo: '1 h' },
  { nome: 'Coloração', n: 3, cor: '#c39dff', tempo: '1 h 30' },
]
const VISUAIS = [
  ['#f2b88c', '#c9805a', '#33211d', '#7a5442', '#d8483b', '#f07a63'], ['#8a5638', '#5e3622', '#1b1512', '#4a3830', '#e0a020', '#ffd25e'],
  ['#c98a62', '#8f5637', '#7a2f1c', '#b8583a', '#1f8f6a', '#4fd0a0'], ['#f6cda6', '#d09a72', '#d9a13b', '#f6d27a', '#3566b8', '#6f9fe8'],
  ['#a86c48', '#744328', '#2a2230', '#5f4c70', '#b0408a', '#e07fc0'], ['#f2b88c', '#c9805a', '#b9bfc8', '#e6eaed', '#46566b', '#7b8ea6'],
]
const hora = (i) => `${9 + (i >> 1)}h${i % 2 ? '30' : ''}`
const sorte = (n) => Math.floor(Math.random() * n)
const el = (tag, classe, texto) => { const e = document.createElement(tag); if (classe) e.className = classe; if (texto !== undefined) e.textContent = texto; return e }

let rostos = null
const rosto = (k) => {
  rostos ||= VISUAIS.map(([s, S, h, H, n, N]) => gente({ s, S, h, H, n, N, b: s, g: s, w: s, m: s, e: '#1b1f2b', j: '#2a3b52', J: '#1b2738', o: '#1b1f2b' }).b[0])
  const c = el('canvas'), q = rostos[k]
  c.width = c.height = 32
  c.getContext('2d').drawImage(q.c ?? q, 0, 4, 32, 32, 0, 0, 32, 32)
  c.setAttribute('aria-hidden', 'true')
  return c
}

// parado(): a tela saiu de vista · sai(): volta para o projeto
export const criaAgenda = (raiz, { som, link, parado, sai }) => {
  let ocupado, fila, escolhido, pontos, feitos, perdidos, resta, chega, raf = 0, antes = 0, celulas = [], ultimoRosto = -1
  const recorde = { le: () => { try { return +localStorage.getItem('vila-agenda') || 0 } catch { return 0 } }, poe: (v) => { try { localStorage.setItem('vila-agenda', v) } catch { /* sem armazenamento, sem recorde */ } } }

  const cabe = (c, p, i) => i >= 0 && i + c.s.n <= MEIAS && (c.com === null || c.com === p) && (c.quando !== 'tarde' || i >= MEIO) && (c.quando !== 'cedo' || i + c.s.n <= MEIO) && Array.from({ length: c.s.n }, (_, k) => ocupado[p][i + k]).every((v) => !v)
  // tocar em qualquer parte do espaço livre serve: procura o começo que cabe
  const comeco = (c, p, i) => { for (let k = 0; k < c.s.n; k++) if (cabe(c, p, i - k)) return i - k; return -1 }
  const temLugar = (c) => EQUIPE.some((_, p) => Array.from({ length: MEIAS }, (_, i) => i).some((i) => cabe(c, p, i)))
  const pedido = (c) => [c.com !== null && `com ${EQUIPE[c.com]}`, c.quando === 'cedo' && 'até as 11h', c.quando === 'tarde' && 'depois das 11h'].filter(Boolean).join(', ') || 'qualquer horário'

  const novo = () => {
    let c
    for (let k = 0; k < 25; k++) {
      const r = Math.random(), q = Math.random()
      c = { s: SERVICOS[r < 0.36 ? 0 : r < 0.76 ? 1 : 2], com: q < 0.35 ? sorte(EQUIPE.length) : null, quando: q > 0.7 ? (q > 0.85 ? 'cedo' : 'tarde') : null }
      if (temLugar(c)) break
    }
    do c.rosto = sorte(VISUAIS.length); while (c.rosto === ultimoRosto)
    ultimoRosto = c.rosto
    // a paciência encurta conforme o minuto passa
    c.max = c.calma = 17 - 6 * (1 - resta / DURA)
    return c
  }

  // ---------- telas ----------
  const limpa = (classe) => { raiz.className = `jogo ${classe}`; raiz.replaceChildren() }
  const botao = (texto, classe, f) => { const b = el('button', classe, texto); b.type = 'button'; b.onclick = f; return b }
  const inicio = () => {
    limpa('capa-jogo')
    const l = el('ul')
    l.append(el('li', '', 'Escolha um cliente da fila e toque em um horário livre.'), el('li', '', 'Olhe o tempo do serviço, o profissional e o período que cada um pede.'), el('li', '', 'Encha o dia para ganhar bônus, antes que alguém desista de esperar.'))
    const caras = el('div', 'caras')
    caras.append(rosto(0), rosto(2), rosto(4))
    const a = el('div', 'acoes'), b = botao('Abrir o salão', 'cheio', comeca)
    a.append(b, botao('Voltar ao projeto', '', fecha))
    raiz.append(caras, el('h2', '', 'Encaixe os clientes'), l, a)
    b.focus({ preventScroll: true })
  }

  let vTempo, vPontos, vFila, vAviso, vDia, bVira
  const comeca = () => {
    ocupado = EQUIPE.map(() => Array(MEIAS).fill(0))
    fila = Array(FILA).fill(null)
    Object.assign(raiz.dataset, { escolha: '' })
    escolhido = pontos = feitos = perdidos = chega = 0
    resta = DURA
    limpa('valendo')
    const topo = el('div', 'topo'), t = el('div', 'tempo')
    t.append((vTempo = el('i')))
    topo.append(el('b', '', 'Tempo'), t, (vPontos = el('strong', '', '0')))
    vFila = el('div', 'fila')
    vFila.setAttribute('role', 'group')
    vFila.setAttribute('aria-label', 'Clientes esperando')
    vDia = el('div', 'dia')
    const pe = el('div', 'pe')
    vAviso = el('p', '', 'Toque em um horário livre.')
    vAviso.setAttribute('aria-live', 'polite')
    bVira = botao('Virar o dia', '', () => vira(false))
    pe.append(vAviso, bVira, botao('Sair', '', fecha))
    raiz.append(topo, vFila, vDia, pe)
    montaDia()
    for (let i = 0; i < FILA; i++) fila[i] = novo()
    pintaFila()
    celulas[0][0].focus({ preventScroll: true })
    antes = 0
    cancelAnimationFrame(raf)
    raf = requestAnimationFrame(passo)
    som.ok()
  }
  const montaDia = () => {
    const horas = el('div', 'trilho horas')
    for (let i = 0; i < MEIAS; i++) horas.append(el('span', '', i % 2 ? '' : hora(i)))
    vDia.replaceChildren(el('span'), horas)
    celulas = EQUIPE.map((nome, p) => {
      const tr = el('div', 'trilho')
      const c = Array.from({ length: MEIAS }, (_, i) => {
        const b = botao('', 'vaga', () => marca(p, i))
        b.style.setProperty('--i', i + 1)
        b.style.setProperty('--n', 1)
        tr.append(b)
        return b
      })
      vDia.append(el('b', '', nome), tr)
      return c
    })
  }
  const pintaFila = () => {
    if (!fila[escolhido]) { const k = fila.findIndex(Boolean); if (k >= 0) escolhido = k }
    const foco = [...vFila.children].indexOf(document.activeElement)
    vFila.replaceChildren(...fila.map((c, i) => {
      if (!c) return el('div', 'cliente vazio')
      const b = botao('', 'cliente', () => { escolhido = i; pintaFila(); som.letra() }), d = el('span', 'quer'), s = el('strong', '', c.s.nome)
      s.append(el('small', '', c.s.tempo))
      d.append(s, el('em', '', pedido(c)))
      b.style.setProperty('--cor', c.s.cor)
      b.setAttribute('aria-pressed', i === escolhido)
      c.barra = el('i')
      const e = el('span', 'calma')
      e.append(c.barra)
      b.append(rosto(c.rosto), d, e)
      return b
    }))
    if (foco >= 0) vFila.children[foco]?.focus?.({ preventScroll: true })
    pintaDia()
  }
  const pintaDia = () => {
    const c = fila[escolhido]
    celulas.forEach((l, p) => l.forEach((b, i) => {
      const livre = !ocupado[p][i], serve = !!c && livre && comeco(c, p, i) >= 0
      b.classList.toggle('serve', serve)
      b.setAttribute('aria-label', `${EQUIPE[p]}, ${hora(i)}, ${livre ? (serve ? 'livre' : 'livre, mas não serve') : 'ocupado'}`)
    }))
    const cheias = ocupado.flat().filter(Boolean).length
    bVira.disabled = cheias < 8
  }
  const avisa = (texto) => { vAviso.textContent = texto }
  const soma = (v) => { pontos += v; vPontos.textContent = pontos }

  const marca = (p, i) => {
    const c = fila[escolhido]
    if (!c) return
    const k = comeco(c, p, i), b = celulas[p][i]
    if (k < 0) {
      avisa(ocupado[p][i] ? 'Esse horário já está ocupado.' : c.com !== null && c.com !== p ? `Esse cliente quer ${EQUIPE[c.com]}.` : c.quando === 'tarde' && i < MEIO ? 'Só pode depois das 11h.' : c.quando === 'cedo' && i >= MEIO ? 'Precisa terminar até as 11h.' : `Não cabe: precisa de ${c.s.tempo} seguidos.`)
      b.classList.remove('nao')
      void b.offsetWidth
      b.classList.add('nao')
      return som.volta()
    }
    ocupado[p].fill(1, k, k + c.s.n)
    const bloco = el('div', 'bloco')
    bloco.style.cssText = `--i:${k + 1};--n:${c.s.n};--cor:${c.s.cor}`
    bloco.append(rosto(c.rosto), el('span', '', c.s.nome))
    celulas[p][0].parentNode.append(bloco)
    const rapido = c.calma > c.max * 0.6 ? 5 : 0
    soma(c.s.n * 10 + rapido)
    feitos++
    avisa(`${c.s.nome} com ${EQUIPE[p]} às ${hora(k)}.${rapido ? ' Atendimento rápido!' : ''}`)
    som.ladrilho(Math.min(8, feitos % 9))
    fila[escolhido] = null
    pintaFila()
    if (ocupado.every((l) => l.every(Boolean))) vira(true)
  }
  const vira = (cheio) => {
    const parte = ocupado.flat().filter(Boolean).length / (EQUIPE.length * MEIAS), bonus = cheio ? 100 : parte >= 0.75 ? 40 : 0
    soma(bonus)
    ocupado = EQUIPE.map(() => Array(MEIAS).fill(0))
    vDia.querySelectorAll('.bloco').forEach((b) => b.remove())
    avisa(cheio ? 'Dia lotado! Bônus de 100.' : bonus ? 'Dia bem cheio! Bônus de 40.' : 'Novo dia, agenda livre.')
    som.porta()
    pintaDia()
    celulas[0][0].focus({ preventScroll: true })
  }

  const passo = (n) => {
    const dt = antes ? Math.min(0.1, (n - antes) / 1000) : 0
    antes = n
    raf = requestAnimationFrame(passo)
    if (document.hidden || parado()) return
    resta -= dt
    vTempo.style.transform = `scaleX(${Math.max(0, resta / DURA)})`
    raiz.classList.toggle('acabando', resta < 10)
    let mudou = false
    fila.forEach((c, i) => {
      if (!c) return
      c.calma -= dt
      c.barra.style.transform = `scaleX(${Math.max(0, c.calma / c.max)})`
      c.barra.classList.toggle('pouca', c.calma < c.max * 0.3)
      if (c.calma > 0) return
      fila[i] = null
      perdidos++
      mudou = true
      avisa('Um cliente cansou de esperar.')
      som.volta()
    })
    if (fila.includes(null)) {
      chega += dt
      if (chega > 0.45) { chega = 0; fila[fila.indexOf(null)] = novo(); mudou = true }
    }
    if (mudou) pintaFila()
    if (resta <= 0) acaba()
  }
  const acaba = () => {
    cancelAnimationFrame(raf)
    const melhor = recorde.le(), bateu = pontos > melhor
    if (bateu) recorde.poe(pontos)
    limpa('capa-jogo')
    const a = el('div', 'acoes'), b = botao('Jogar de novo', 'cheio', comeca), v = el('a', 'abre fora', 'Abrir o AgendaAqui ↗')
    Object.assign(v, { href: link, target: '_blank', rel: 'noopener' })
    a.append(b, v, botao('Voltar ao projeto', '', fecha))
    raiz.append(el('h2', '', `${pontos} pontos`), el('p', 'placar', `${feitos} ${feitos === 1 ? 'cliente atendido' : 'clientes atendidos'}, ${perdidos} ${perdidos === 1 ? 'desistência' : 'desistências'}. ${bateu ? 'Novo recorde!' : `Recorde: ${melhor}.`}`), el('p', '', 'No AgendaAqui, esse encaixe é automático: o cliente abre o link e só vê os horários realmente livres.'), a)
    som.fim()
    // quem estava tocando sem parar não aperta um botão sem querer
    a.inert = true
    setTimeout(() => { a.inert = false; if (b.isConnected) b.focus({ preventScroll: true }) }, 700)
  }
  const fecha = () => { cancelAnimationFrame(raf); raiz.replaceChildren(); sai() }

  raiz.onkeydown = (e) => {
    if (!raiz.classList.contains('valendo') || e.ctrlKey || e.metaKey || e.altKey) return
    if (/^[1-3]$/.test(e.key) && fila[e.key - 1]) { escolhido = e.key - 1; pintaFila(); return }
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
    if (!d) return
    e.preventDefault()
    const p = celulas.findIndex((l) => l.includes(document.activeElement))
    if (p < 0) return celulas[0][0].focus({ preventScroll: true })
    // no celular os profissionais ficam em colunas, e as setas acompanham
    const i = celulas[p].indexOf(document.activeElement), deitado = celulas[0][1].offsetLeft > celulas[0][0].offsetLeft, [di, dp] = deitado ? d : [d[1], d[0]]
    celulas[Math.max(0, Math.min(EQUIPE.length - 1, p + dp))][Math.max(0, Math.min(MEIAS - 1, i + di))].focus({ preventScroll: true })
  }
  return { inicio, fecha, para: () => cancelAnimationFrame(raf), estado: () => ({ fila, ocupado, pontos, resta, feitos, perdidos }), acaba: () => (resta = 0) }
}
