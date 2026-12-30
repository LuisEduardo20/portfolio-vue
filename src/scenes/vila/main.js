import { criaAgenda } from './agenda.js'
import { criaFeira } from './feira.js'
import { criaLuneta } from './luneta.js'
import { criaPiso } from './piso.js'
import { FALAS, ORDEM, PROJETOS } from './dados.js'
import { criaJogo } from './jogo.js'
import { HORAS } from './luz.js'
import { som } from './som.js'

export const montaVila = (raiz) => {
const $ = (s) => raiz.querySelector(s), fim = new AbortController(), { signal } = fim
const menos = matchMedia('(prefers-reduced-motion:reduce)'), calmo = () => menos.matches
const tela = $('.tela'), canvas = $('canvas'), caixa = $('.fala'), lista = $('.lista'), encarte = $('.encarte'), area = $('.area')
let modo = 'titulo', falando = null, fimContado = false, somLigado = false, relogio = 0

const jogo = criaJogo(canvas, (evento, valor) => {
  if (evento === 'projeto') return mostra(valor)
  if (evento === 'fala') return fala(valor)
  if (evento === 'area') return lugar(valor)
  som[evento]?.(valor)
}, calmo)

const muda = (m) => {
  modo = tela.dataset.modo = m
  jogo.trava(m !== 'vila')
}
const conta = () => { $('[data-conta]').textContent = `${jogo.visto.size}/${ORDEM.length}` }
conta()
const lugar = (id) => {
  area.classList.toggle('sim', !!id)
  if (id) area.textContent = PROJETOS[id]?.titulo ?? 'Em construção'
}

/* conversa */
const fala = (chave) => {
  const [quem, linhas] = FALAS[chave]
  falando = { linhas, i: -1, n: 0 }
  caixa.querySelector('b').textContent = quem
  caixa.hidden = false
  muda('fala')
  segue()
}
const segue = () => {
  const p = caixa.querySelector('p'), viva = caixa.querySelector('[aria-live]')
  clearInterval(relogio)
  if (falando.n < (falando.linhas[falando.i]?.length ?? 0)) {
    falando.n = falando.linhas[falando.i].length
    p.textContent = falando.linhas[falando.i]
    return
  }
  if (++falando.i >= falando.linhas.length) {
    caixa.hidden = true
    muda('vila')
    return
  }
  const texto = falando.linhas[falando.i]
  viva.textContent = texto
  falando.n = calmo() ? texto.length : 0
  p.textContent = calmo() ? texto : ''
  if (!calmo()) relogio = setInterval(() => {
    p.textContent = texto.slice(0, ++falando.n)
    if (falando.n % 3 === 1) som.letra()
    if (falando.n >= texto.length) clearInterval(relogio)
  }, 26)
}
caixa.onclick = () => segue()

/* projeto */
const el = (tag, texto, classe) => Object.assign(document.createElement(tag), { textContent: texto ?? '', className: classe ?? '' })
let ultimo = null
const mostra = (id) => {
  ultimo = id
  const p = PROJETOS[id]
  $('.capa').src = p.capa
  encarte.querySelector('small').textContent = p.cat
  encarte.querySelector('h2').textContent = p.titulo
  $('.texto').textContent = p.texto
  $('.itens').replaceChildren(...p.itens.map((i) => el('li', i)))
  $('.prints').replaceChildren(...p.prints.map(([src, leg, width, height]) => {
    const f = el('figure')
    f.append(Object.assign(new Image(width, height), { src, alt: leg }), el('figcaption', leg))
    return f
  }))
  $('.abre').href = p.link
  $('[data-joga]').hidden = !JOGOS[id]
  if (JOGOS[id]) $('[data-joga]').textContent = `Jogar: ${JOGOS[id][0]}`
  // próximo da ordem ainda não visitado
  const i = ORDEM.indexOf(id), prox = [...ORDEM.slice(i + 1), ...ORDEM.slice(0, i)].find((k) => !jogo.visto.has(k)), b = $('[data-prox]')
  b.hidden = !prox
  b.textContent = prox ? `Próximo: ${PROJETOS[prox].titulo}` : ''
  b.onclick = () => jogo.abre(prox)
  encarte.hidden = false
  encarte.scrollTop = 0
  conta()
  lugar(null)
  muda('projeto')
  encarte.querySelector('h2').focus({ preventScroll: true })
}
const sai = () => {
  encarte.hidden = true
  modo = tela.dataset.modo = 'vila'
  jogo.sai()
  lugar(ultimo)
  som.volta()
  canvas.focus({ preventScroll: true })
  if (jogo.visto.size === ORDEM.length && !fimContado) {
    fimContado = true
    jogo.trava(true)
    setTimeout(() => { som.fim(); fala('fim') }, calmo() ? 0 : 700)
  }
}
raiz.querySelectorAll('[data-sai]').forEach((b) => (b.onclick = sai))

/* minijogo de cada projeto, para quem quiser: [nome, quem cria] */
const JOGOS = { agenda: ['Encaixe os clientes', criaAgenda], ovos: ['Feira da granja', criaFeira], github: ['Luneta', criaLuneta], cor: ['Piso colorido', criaPiso] }
const mesa = $('.jogo')
let partida = null
$('[data-joga]').onclick = () => {
  const [nome, cria] = JOGOS[ultimo]
  partida = cria(mesa, {
    som, link: PROJETOS[ultimo].link,
    parado: () => jogo.dorme || !!raiz.closest('[inert]'),
    sai() {
      partida = null
      jogo.manual = false
      mesa.hidden = true
      encarte.hidden = false
      muda('projeto')
      $('[data-joga]').focus({ preventScroll: true })
    },
  })
  mesa.setAttribute('aria-label', `Minijogo: ${nome}`)
  encarte.hidden = true
  mesa.hidden = false
  muda('jogo')
  // a vila fica parada por baixo: o aparelho cuida só do minijogo
  jogo.manual = true
  partida.inicio()
}

/* lista: o caminho curto para quem não quer jogar */
const emObras = () => {
  const li = el('li', '', 'obras'), nome = el('strong', 'Novo projeto'), ir = el('button', 'Ver a obra'), d = el('div'), marca = el('span', '+')
  marca.setAttribute('aria-hidden', 'true')
  nome.prepend(el('b', `${ORDEM.length + 1}`))
  nome.append(el('em', 'Em construção'), el('small', 'O próximo projeto do Luis vai abrir aqui.'))
  ir.onclick = () => { fechaLista(); jogo.vaiAte('obra') }
  d.append(ir)
  li.append(marca, nome, d)
  return li
}
const abreLista = () => {
  $('.lista ol').replaceChildren(...ORDEM.map((id, i) => {
    const li = el('li'), img = Object.assign(new Image(48, 48), { src: PROJETOS[id].capa, alt: '' }), nome = el('strong', PROJETOS[id].titulo)
    const ir = el('button', 'Ir andando'), ver = el('button', 'Ver agora', 'cheio')
    ir.setAttribute('aria-label', `Ir andando até ${PROJETOS[id].titulo}`)
    ver.setAttribute('aria-label', `Ver ${PROJETOS[id].titulo} agora`)
    ir.onclick = () => { fechaLista(); jogo.vaiAte(id) }
    ver.onclick = () => { lista.hidden = true; jogo.abre(id); modo = 'porta' }
    const d = el('div')
    d.append(ir, ver)
    li.append(img, nome, d)
    nome.prepend(el('b', `${i + 1}`))
    if (i === 0) nome.append(el('em', 'Destaque'))
    if (jogo.visto.has(id)) nome.append(el('i', 'visitado'))
    return li
  }), emObras())
  lista.hidden = false
  muda('lista')
  som.ok()
  lista.querySelector('.cheio').focus({ preventScroll: true })
}
const fechaLista = () => {
  lista.hidden = true
  muda('vila')
  canvas.focus({ preventScroll: true })
}
$('[data-lista]').onclick = () => (modo === 'vila' ? abreLista() : modo === 'lista' && fechaLista())
$('[data-fecha]').onclick = fechaLista
$('[data-som]').onclick = (e) => {
  somLigado = som.alterna()
  e.currentTarget.querySelector('span').textContent = somLigado ? 'Som ligado' : 'Sem som'
  e.currentTarget.setAttribute('aria-pressed', somLigado)
}

let hora = 0
$('[data-luz]').onclick = (e) => {
  hora = (hora + 1) % 3
  jogo.luz(hora)
  e.currentTarget.querySelector('span').textContent = HORAS[hora]
  e.currentTarget.setAttribute('aria-label', `Luz: ${HORAS[hora]}. Trocar a hora do dia`)
  som.ok()
}

/* começo */
const comeca = (depois) => {
  if (modo !== 'titulo') return
  $('.titulo').inert = true
  modo = tela.dataset.modo = 'vila'
  jogo.comeca()
  canvas.focus({ preventScroll: true })
  if (depois) setTimeout(depois, calmo() ? 60 : 950)
}
$('[data-comeca]').onclick = () => comeca()
$('[data-direto]').onclick = () => comeca(abreLista)

/* botões A e B, comuns ao teclado e ao toque */
const A = () => {
  if (modo === 'titulo') comeca()
  else if (modo === 'fala') segue()
  else if (modo === 'vila') jogo.acao()
}
const B = () => {
  if (modo === 'jogo') partida?.fecha()
  else if (modo === 'projeto') sai()
  else if (modo === 'lista') fechaLista()
  else if (modo === 'fala') segue()
}
const DIR = { ArrowUp: 'c', ArrowDown: 'b', ArrowLeft: 'e', ArrowRight: 'd', KeyW: 'c', KeyS: 'b', KeyA: 'e', KeyD: 'd' }
// as teclas só são do jogo quando ele ocupa a janela; no resto da página elas rolam normalmente
const noJogo = () => { const r = raiz.getBoundingClientRect(); return !raiz.closest('[inert]') && Math.abs(r.top) < innerHeight * 0.35 && document.body.style.position !== 'fixed' }
addEventListener('keydown', (e) => {
  if (!noJogo() || (modo === 'titulo' && !raiz.contains(e.target) && !(e.key === 'Enter' && e.target === document.body))) return
  if (e.ctrlKey || e.metaKey || e.altKey) return
  const d = DIR[e.code], botao = e.target.closest?.('button,a')
  if (d) {
    if (modo === 'projeto' && (d === 'c' || d === 'b')) { e.preventDefault(); encarte.scrollBy({ top: d === 'b' ? 90 : -90 }) }
    if (modo === 'vila') { e.preventDefault(); jogo.aperta(d) }
    if (modo === 'fala') e.preventDefault()
  } else if (['Enter', 'Space', 'KeyE'].includes(e.code)) {
    if (botao && e.code !== 'KeyE') return
    if (modo !== 'projeto' && modo !== 'lista') e.preventDefault()
    if (!e.repeat) A()
  } else if (e.code === 'Escape' || e.code === 'Backspace') {
    e.preventDefault()
    if (!e.repeat) B()
  } else if (e.code === 'KeyP' && !e.repeat) $('[data-lista]').click()
  else if (e.code === 'KeyL' && !e.repeat && modo === 'vila') $('[data-luz]').click()
}, { signal })
addEventListener('keyup', (e) => DIR[e.code] && jogo.solta(DIR[e.code]), { signal })
addEventListener('blur', () => jogo.soltaTudo(), { signal })

/* direcional por toque: dá para deslizar o dedo sem soltar */
const pad = $('.pad')
let dedo = null, dirPad = null
const doPad = (d) => {
  if (d === dirPad) return
  if (dirPad) jogo.solta(dirPad)
  dirPad = d
  pad.dataset.dir = d || ''
  if (d && modo === 'vila') jogo.aperta(d)
  if (modo === 'projeto' && (d === 'c' || d === 'b')) encarte.scrollBy({ top: d === 'b' ? 160 : -160, behavior: 'smooth' })
}
const le = (e) => {
  const r = pad.getBoundingClientRect(), a = e.clientX - r.left - r.width / 2, b = e.clientY - r.top - r.height / 2
  if (Math.hypot(a, b) < 10) return
  doPad(Math.abs(a) > Math.abs(b) ? (a > 0 ? 'd' : 'e') : b > 0 ? 'b' : 'c')
}
pad.addEventListener('pointerdown', (e) => { dedo = e.pointerId; pad.setPointerCapture(dedo); le(e) })
pad.addEventListener('pointermove', (e) => e.pointerId === dedo && le(e))
for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(n, (e) => { if (e.pointerId === dedo) { dedo = null; doPad(null) } })
// no toque o A responde ao encostar: com outro dedo no direcional, o navegador não gera clique
$('[data-a]').addEventListener('pointerdown', (e) => { e.preventDefault(); A() })
$('[data-a]').addEventListener('click', (e) => e.detail === 0 && A())
$('.controle').addEventListener('contextmenu', (e) => e.preventDefault())
canvas.addEventListener('click', (e) => { const r = canvas.getBoundingClientRect(); jogo.toque(e.clientX - r.left, e.clientY - r.top) })

const observa = new ResizeObserver(() => jogo.mede(tela.clientWidth, tela.clientHeight, getComputedStyle($('.controle')).display === 'none' || tela.clientHeight < 480 ? 0 : 190))
observa.observe(tela)
conta()
// fora da tela, o jogo dorme
const olho = new IntersectionObserver(([e]) => { jogo.dorme = !e.isIntersecting; if (jogo.dorme) jogo.soltaTudo() })
olho.observe(raiz)
if (import.meta.env.DEV || location.hash === '#teste') window.vila = Object.defineProperty(jogo, 'partida', { get: () => partida })
return { destroi() { partida?.para(); fim.abort(); olho.disconnect(); observa.disconnect(); clearInterval(relogio); jogo.fim() } }
}
