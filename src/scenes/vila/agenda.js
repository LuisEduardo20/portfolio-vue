// Minijogo do AgendaAqui: um minuto no balcão do salão, encaixando cada cliente em um horário que esteja mesmo livre.
import { ROSTOS, anima, botao, criaPartida, el, grupo, rosto, sorte } from './partida.js'

const EQUIPE = ['Bia', 'Rafa', 'Duda'], MEIAS = 8, MEIO = 4 // das 9h às 13h, de meia em meia hora; MEIO = 11h
const DURA = 60, FILA = 3
const SERVICOS = [
  { nome: 'Barba', n: 1, cor: '#2ac38b', tempo: '30 min' },
  { nome: 'Corte', n: 2, cor: '#7fb0ff', tempo: '1 h' },
  { nome: 'Coloração', n: 3, cor: '#c39dff', tempo: '1 h 30' },
]
const hora = (i) => `${9 + (i >> 1)}h${i % 2 ? '30' : ''}`

export const criaAgenda = (raiz, meio) => {
  let p, ocupado, fila, escolhido, feitos, perdidos, chega, celulas = [], ultimoRosto = -1, vFila, vDia, bVira

  const cabe = (c, q, i) => i >= 0 && i + c.s.n <= MEIAS && (c.com === null || c.com === q) && (c.quando !== 'tarde' || i >= MEIO) && (c.quando !== 'cedo' || i + c.s.n <= MEIO) && Array.from({ length: c.s.n }, (_, k) => ocupado[q][i + k]).every((v) => !v)
  // tocar em qualquer parte do espaço livre serve: procura o começo que cabe
  const comeco = (c, q, i) => { for (let k = 0; k < c.s.n; k++) if (cabe(c, q, i - k)) return i - k; return -1 }
  const temLugar = (c) => EQUIPE.some((_, q) => Array.from({ length: MEIAS }, (_, i) => i).some((i) => cabe(c, q, i)))
  const pedido = (c) => [c.com !== null && `com ${EQUIPE[c.com]}`, c.quando === 'cedo' && 'até as 11h', c.quando === 'tarde' && 'depois das 11h'].filter(Boolean).join(', ') || 'qualquer horário'

  const novo = () => {
    let c
    for (let k = 0; k < 25; k++) {
      const r = Math.random(), q = Math.random()
      c = { s: SERVICOS[r < 0.36 ? 0 : r < 0.76 ? 1 : 2], com: q < 0.35 ? sorte(EQUIPE.length) : null, quando: q > 0.7 ? (q > 0.85 ? 'cedo' : 'tarde') : null }
      if (temLugar(c)) break
    }
    do c.rosto = sorte(ROSTOS); while (c.rosto === ultimoRosto)
    ultimoRosto = c.rosto
    // a paciência encurta conforme o minuto passa
    c.max = c.calma = 17 - 6 * (1 - p.resta / DURA)
    return c
  }
  const montaDia = () => {
    const horas = el('div', 'trilho horas')
    for (let i = 0; i < MEIAS; i++) horas.append(el('span', '', i % 2 ? '' : hora(i)))
    vDia.replaceChildren(el('span'), horas)
    celulas = EQUIPE.map((nome, q) => {
      const tr = el('div', 'trilho')
      const c = Array.from({ length: MEIAS }, (_, i) => {
        const b = botao('', 'vaga', () => marca(q, i))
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
      const b = botao('', 'cliente', () => { escolhido = i; pintaFila(); p.som.letra() }), d = el('span', 'quer'), s = el('strong', '', c.s.nome)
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
    celulas.forEach((l, q) => l.forEach((b, i) => {
      const livre = !ocupado[q][i], serve = !!c && livre && comeco(c, q, i) >= 0
      b.classList.toggle('serve', serve)
      b.setAttribute('aria-label', `${EQUIPE[q]}, ${hora(i)}, ${livre ? (serve ? 'livre' : 'livre, mas não serve') : 'ocupado'}`)
    }))
    bVira.disabled = ocupado.flat().filter(Boolean).length < 8
  }
  const marca = (q, i) => {
    const c = fila[escolhido]
    if (!c) return
    const k = comeco(c, q, i), b = celulas[q][i]
    if (k < 0) {
      p.avisa(ocupado[q][i] ? 'Esse horário já está ocupado.' : c.com !== null && c.com !== q ? `Esse cliente quer ${EQUIPE[c.com]}.` : c.quando === 'tarde' && i < MEIO ? 'Só pode depois das 11h.' : c.quando === 'cedo' && i >= MEIO ? 'Precisa terminar até as 11h.' : `Não cabe: precisa de ${c.s.tempo} seguidos.`)
      anima(b, 'nao')
      return p.som.volta()
    }
    ocupado[q].fill(1, k, k + c.s.n)
    const bloco = el('div', 'bloco')
    bloco.style.cssText = `--i:${k + 1};--n:${c.s.n};--cor:${c.s.cor}`
    bloco.append(rosto(c.rosto), el('span', '', c.s.nome))
    celulas[q][0].parentNode.append(bloco)
    const rapido = c.calma > c.max * 0.6 ? 5 : 0
    p.soma(c.s.n * 10 + rapido)
    feitos++
    p.avisa(`${c.s.nome} com ${EQUIPE[q]} às ${hora(k)}.${rapido ? ' Atendimento rápido!' : ''}`)
    p.som.ladrilho(feitos % 9)
    fila[escolhido] = null
    pintaFila()
    if (ocupado.every((l) => l.every(Boolean))) vira(true)
  }
  const vira = (cheio) => {
    const parte = ocupado.flat().filter(Boolean).length / (EQUIPE.length * MEIAS), bonus = cheio ? 100 : parte >= 0.75 ? 40 : 0
    p.soma(bonus)
    ocupado = EQUIPE.map(() => Array(MEIAS).fill(0))
    vDia.querySelectorAll('.bloco').forEach((b) => b.remove())
    p.avisa(cheio ? 'Dia lotado! Bônus de 100.' : bonus ? 'Dia bem cheio! Bônus de 40.' : 'Novo dia, agenda livre.')
    p.som.porta()
    pintaDia()
    celulas[0][0].focus({ preventScroll: true })
  }

  return criaPartida(raiz, {
    chave: 'vila-agenda', classe: 'agenda', titulo: 'Encaixe os clientes', abrir: 'Abrir o salão', app: 'AgendaAqui', dura: DURA,
    regras: ['Escolha um cliente da fila e toque em um horário livre.', 'Olhe o tempo do serviço, o profissional e o período que cada um pede.', 'Encha o dia para ganhar bônus, antes que alguém desista de esperar.'],
    licao: 'No AgendaAqui, esse encaixe é automático: o cliente abre o link e só vê os horários realmente livres.',
    figuras: () => [rosto(0), rosto(2), rosto(4)],
    monta(q) {
      p = q
      ocupado = EQUIPE.map(() => Array(MEIAS).fill(0))
      escolhido = feitos = perdidos = chega = 0
      vFila = grupo('fila', 'Clientes esperando')
      vDia = el('div', 'dia')
      bVira = botao('Virar o dia', '', () => vira(false))
      montaDia()
      fila = Array(FILA).fill(null)
      for (let i = 0; i < FILA; i++) fila[i] = novo()
      pintaFila()
      queueMicrotask(() => p.avisa('Toque em um horário livre.'))
      return [vFila, vDia]
    },
    rodape: () => [bVira],
    foco: () => celulas[0][0].focus({ preventScroll: true }),
    passo(dt) {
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
        p.avisa('Um cliente cansou de esperar.')
        p.som.volta()
      })
      if (fila.includes(null)) {
        chega += dt
        if (chega > 0.45) { chega = 0; fila[fila.indexOf(null)] = novo(); mudou = true }
      }
      if (mudou) pintaFila()
    },
    resumo: () => `${feitos} ${feitos === 1 ? 'cliente atendido' : 'clientes atendidos'}, ${perdidos} ${perdidos === 1 ? 'desistência' : 'desistências'}.`,
    tecla(e) {
      if (/^[1-3]$/.test(e.key) && fila[e.key - 1]) { escolhido = e.key - 1; pintaFila(); return true }
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
      if (!d) return false
      const q = celulas.findIndex((l) => l.includes(document.activeElement))
      if (q < 0) { celulas[0][0].focus({ preventScroll: true }); return true }
      // no celular os profissionais ficam em colunas, e as setas acompanham
      const i = celulas[q].indexOf(document.activeElement), deitado = celulas[0][1].offsetLeft > celulas[0][0].offsetLeft, [di, dq] = deitado ? d : [d[1], d[0]]
      celulas[Math.max(0, Math.min(EQUIPE.length - 1, q + dq))][Math.max(0, Math.min(MEIAS - 1, i + di))].focus({ preventScroll: true })
      return true
    },
    estado: () => ({ fila, ocupado, feitos, perdidos }),
  }, meio)
}
