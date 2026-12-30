// O que todo minijogo tem em comum: tela de abertura, relógio, placar, avisos, recorde e tela final.
import { gente } from './arte.js'

export const sorte = (n) => Math.floor(Math.random() * n)
export const um = (l) => l[sorte(l.length)]
export const el = (tag, classe, texto) => { const e = document.createElement(tag); if (classe) e.className = classe; if (texto !== undefined) e.textContent = texto; return e }
export const botao = (texto, classe, f) => { const b = el('button', classe, texto); b.type = 'button'; b.onclick = f; return b }
export const grupo = (classe, nome) => { const e = el('div', classe); e.setAttribute('role', 'group'); e.setAttribute('aria-label', nome); return e }
// a mesma animação curta, também quando repete
export const anima = (e, classe) => { e.classList.remove(classe); void e.offsetWidth; e.classList.add(classe) }

const VISUAIS = [
  ['#f2b88c', '#c9805a', '#33211d', '#7a5442', '#d8483b', '#f07a63'], ['#8a5638', '#5e3622', '#1b1512', '#4a3830', '#e0a020', '#ffd25e'],
  ['#c98a62', '#8f5637', '#7a2f1c', '#b8583a', '#1f8f6a', '#4fd0a0'], ['#f6cda6', '#d09a72', '#d9a13b', '#f6d27a', '#3566b8', '#6f9fe8'],
  ['#a86c48', '#744328', '#2a2230', '#5f4c70', '#b0408a', '#e07fc0'], ['#f2b88c', '#c9805a', '#b9bfc8', '#e6eaed', '#46566b', '#7b8ea6'],
]
export const ROSTOS = VISUAIS.length
let rostos = null
export const rosto = (k) => {
  rostos ||= VISUAIS.map(([s, S, h, H, n, N]) => gente({ s, S, h, H, n, N, b: s, g: s, w: s, m: s, e: '#1b1f2b', j: '#2a3b52', J: '#1b2738', o: '#1b1f2b' }).b[0])
  const c = el('canvas'), q = rostos[k]
  c.width = c.height = 32
  c.getContext('2d').drawImage(q, 0, 4, 32, 32, 0, 0, 32, 32)
  c.setAttribute('aria-hidden', 'true')
  return c
}

/* jogo: { chave, classe, titulo, regras, abrir, app, licao, figuras(), monta(p) → nós, foco(), passo(dt), resumo(), tecla(e), dura, placar(v), rodape }
   parado(): a tela saiu de vista · sai(): volta para o projeto */
export const criaPartida = (raiz, jogo, { som, link, parado, sai }) => {
  let raf = 0, antes = 0, resta = 0, pontos = 0, valendo = false, vTempo, vPontos, vAviso
  const recorde = { le: () => { try { return +localStorage.getItem(jogo.chave) || 0 } catch { return 0 } }, poe: (v) => { try { localStorage.setItem(jogo.chave, v) } catch { /* sem armazenamento, sem recorde */ } } }
  const mostra = jogo.placar || ((v) => `${v}`)
  const limpa = (classe) => { raiz.className = `jogo ${classe}`; raiz.replaceChildren() }

  const p = {
    som,
    get resta() { return resta },
    gasta(s) { resta -= s },
    avisa(texto) { vAviso.textContent = texto },
    poe(v) { pontos = v; vPontos.textContent = mostra(v) },
    soma(v) { p.poe(pontos + v) },
    barra(f, pouca) { vTempo.style.transform = `scaleX(${Math.max(0, Math.min(1, f))})`; raiz.classList.toggle('acabando', pouca) },
    acaba,
  }
  const inicio = () => {
    limpa('capa-jogo')
    const l = el('ul'), caras = el('div', 'caras'), a = el('div', 'acoes'), b = botao(jogo.abrir, 'cheio', comeca)
    l.append(...jogo.regras.map((r) => el('li', '', r)))
    caras.append(...jogo.figuras())
    a.append(b, botao('Voltar ao projeto', '', fecha))
    raiz.append(caras, el('h2', '', jogo.titulo), l, a)
    b.focus({ preventScroll: true })
  }
  const comeca = () => {
    cancelAnimationFrame(raf)
    limpa(`valendo ${jogo.classe}`)
    resta = jogo.dura || 0
    const topo = el('div', 'topo'), t = el('div', 'tempo'), pe = el('div', 'pe')
    t.append((vTempo = el('i')))
    topo.append(el('b', '', 'Tempo'), t, (vPontos = el('strong')))
    vAviso = el('p')
    vAviso.setAttribute('aria-live', 'polite')
    p.poe(0)
    const nos = jogo.monta(p)
    pe.append(vAviso, ...(jogo.rodape?.() || []), botao('Sair', '', fecha))
    raiz.append(topo, ...nos, pe)
    jogo.foco?.()
    valendo = true
    antes = 0
    raf = requestAnimationFrame(passo)
    som.ok()
  }
  const passo = (n) => {
    const dt = antes ? Math.min(0.1, (n - antes) / 1000) : 0
    antes = n
    raf = requestAnimationFrame(passo)
    if (document.hidden || parado()) return
    if (jogo.dura) {
      resta -= dt
      p.barra(resta / jogo.dura, resta < 10)
    }
    jogo.passo(dt)
    if (jogo.dura && resta <= 0) acaba()
  }
  function acaba() {
    if (!valendo) return
    valendo = false
    cancelAnimationFrame(raf)
    const melhor = recorde.le(), bateu = pontos > melhor, r = jogo.resumo()
    if (bateu) recorde.poe(pontos)
    limpa('capa-jogo')
    const a = el('div', 'acoes'), b = botao('Jogar de novo', 'cheio', comeca), v = el('a', 'abre fora', `Abrir o ${jogo.app} ↗`)
    Object.assign(v, { href: link, target: '_blank', rel: 'noopener' })
    a.append(b, v, botao('Voltar ao projeto', '', fecha))
    raiz.append(el('h2', '', jogo.final ? jogo.final(pontos) : `${pontos} pontos`), el('p', 'placar', `${r} ${bateu ? 'Novo recorde!' : `Recorde: ${mostra(melhor)}.`}`), el('p', '', jogo.licao), a)
    som.fim()
    // quem estava tocando sem parar não aperta um botão sem querer
    a.inert = true
    setTimeout(() => { a.inert = false; if (b.isConnected) b.focus({ preventScroll: true }) }, 700)
  }
  const para = () => { valendo = false; cancelAnimationFrame(raf) }
  const fecha = () => { para(); raiz.onkeydown = null; raiz.replaceChildren(); sai() }
  return {
    inicio() { raiz.onkeydown = (e) => { if (valendo && !e.ctrlKey && !e.metaKey && !e.altKey && jogo.tecla?.(e)) { e.preventDefault(); e.stopPropagation() } }; inicio() },
    fecha, para, acaba, estado: () => ({ pontos, resta, ...jogo.estado?.() }),
  }
}
