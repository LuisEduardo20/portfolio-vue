// Minijogo do Controle da Venda de Ovos: um minuto de feira, montando o pedido e anotando se foi pago ou fiado.
import { caneta, galinha } from './arte.js'
import { ROSTOS, anima, botao, criaPartida, el, grupo, rosto, sorte, um } from './partida.js'

// preços de brincadeira
const EMBALAGENS = [
  { nome: 'Unidade', n: 1, preco: 1 }, { nome: 'Meia dúzia', n: 6, preco: 5.5 }, { nome: 'Dúzia', n: 12, preco: 10 }, { nome: 'Bandeja', n: 30, preco: 24 },
]
const CUSTO = 0.5, DURA = 60
const PEDIDOS = [
  [[6, 'meia dúzia'], [12, 'uma dúzia'], [30, 'uma bandeja']],
  [[18, 'uma dúzia e meia'], [24, 'duas dúzias'], [36, 'uma bandeja e meia dúzia'], [3, '3 ovos'], [13, 'uma dúzia e mais um ovo']],
  [[18, '18 ovos'], [8, '8 ovos'], [14, '14 ovos'], [42, 'uma bandeja e uma dúzia'], [36, '36 ovos'], [31, '31 ovos']],
]
const NOMES = ['Caio', 'Dita', 'Nando', 'Bela', 'Rosa', 'Seu Tião']
const reais = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

// as embalagens vistas de cima, na mesma escala: dá para contar os ovos
const desenho = (n) => {
  const p = caneta(32, 26), [c, l] = { 1: [1, 1], 6: [3, 2], 12: [6, 2], 30: [6, 5] }[n], e = 4.8, x0 = 16 - (c * e) / 2, y0 = 13 - (l * e) / 2, [base, claro, fundo] = n === 30 ? ['#8b93a8', '#c6cfde', '#6f7a92'] : ['#3f9a6c', '#8bd0a8', '#2c7450']
  if (n === 1) p.disco(16, 13.5, 4, '#c99a6c').disco(16, 13, 4, '#f3d9b8').disco(14.8, 11.6, 1.2, '#fffaf0')
  else {
    p.r(x0 - 1, y0 - 1, c * e + 2, l * e + 2.5, fundo).r(x0 - 1, y0 - 1, c * e + 2, l * e + 1.5, base).r(x0 - 1, y0 - 1, c * e + 2, 0.5, claro)
    for (let b = 0; b < l; b++) for (let a = 0; a < c; a++) {
      const x = x0 + (a + 0.5) * e, y = y0 + (b + 0.5) * e
      p.disco(x, y + 0.5, 2, fundo).disco(x, y, 1.9, (a * 2 + b) % 5 ? '#f3d9b8' : '#e2b48a').disco(x - 0.6, y - 0.7, 0.6, '#fffaf0')
    }
  }
  p.c.setAttribute('aria-hidden', 'true')
  return p.c
}

export const criaFeira = (raiz, meio) => {
  let p, cliente, cesta, fiados, livro, atendidos, perdidos, espera, ultimo, vCliente, vCesta, vFiados, vConta, bLimpa, produtos
  const total = () => cesta.reduce((s, e) => s + e.n, 0), valor = () => cesta.reduce((s, e) => s + e.preco, 0)

  const chama = () => {
    let r
    // quem deve volta logo, e o caderno não passa de dois nomes
    do r = fiados.length && Math.random() < 0.4 ? um(fiados).quem : sorte(ROSTOS); while (r === ultimo && !(fiados.length && Math.random() < 0.1))
    ultimo = r
    const passou = 1 - p.resta / DURA, deve = fiados.find((f) => f.quem === r)
    cliente = { quem: r, acerto: !!deve && Math.random() < 0.85 }
    if (!cliente.acerto) {
      const nivel = atendidos < 2 ? 0 : sorte(passou > 0.35 ? 3 : 2);
      [cliente.ovos, cliente.fala] = um(PEDIDOS[nivel])
      cliente.fiado = !deve && atendidos > 0 && fiados.length < 2 && Math.random() < 0.4
    }
    cliente.max = cliente.calma = 15 - 5 * passou
    cesta = []
    const fala = el('p', 'balao')
    fala.append(el('b', '', NOMES[r]))
    if (cliente.acerto) fala.append('Vim acertar o meu fiado.')
    else fala.append(`Quero ${cliente.fala}. `, el('mark', '', cliente.fiado ? um(['Anota para mim?', 'Pago no fim do mês.', 'Pode ser fiado?']) : um(['Pago no Pix.', 'Pago em dinheiro.', 'Já vou pagar.'])))
    const c = el('span', 'calma')
    c.append((cliente.barra = el('i')))
    vCliente.replaceChildren(rosto(r), fala, c)
    anima(vCliente, 'chega')
    pinta()
  }
  const pinta = () => {
    const n = total()
    vCesta.replaceChildren(...(cesta.length
      ? [...cesta.map((e, i) => { const b = botao(e.nome, 'item', () => { cesta.splice(i, 1); pinta(); p.som.volta(); produtos[0].focus({ preventScroll: true }) }); b.setAttribute('aria-label', `Tirar ${e.nome} da cesta`); return b }), el('strong', '', `${n} ${n === 1 ? 'ovo' : 'ovos'} · ${reais(valor())}`)]
      : [el('span', '', cliente?.acerto ? 'Toque no nome no caderno.' : 'A cesta está vazia.')]))
    bLimpa.disabled = !cesta.length
    vFiados.replaceChildren(...(fiados.length
      ? fiados.map((f) => { const b = botao(NOMES[f.quem], 'fiado', () => recebe(f, b)); b.append(el('small', '', reais(f.valor))); b.setAttribute('aria-label', `Receber o fiado de ${NOMES[f.quem]}, ${reais(f.valor)}`); return b })
      : [el('span', '', 'Nenhum fiado anotado.')]))
    const deve = fiados.reduce((s, f) => s + f.valor, 0)
    vConta.replaceChildren(...[['Vendas', livro.vendas], ['Custo', livro.custo], ['A receber', deve]].map(([k, v]) => { const d = el('div'); d.append(el('dt', '', k), el('dd', '', reais(v))); return d }))
    // o lucro só conta o dinheiro que já entrou
    p.poe(livro.vendas - deve - livro.custo)
  }
  const poe = (e) => {
    if (!cliente) return
    if (cliente.acerto) { p.avisa('Essa pessoa só veio pagar. Procure o nome no caderno.'); anima(vCesta, 'nao'); return p.som.volta() }
    if (cesta.length >= 10) return
    cesta.push(e)
    p.som.letra()
    pinta()
  }
  const erra = (texto) => { p.avisa(texto); anima(vCliente, 'nao'); cliente.calma -= 2; p.som.volta() }
  const vende = (fiado) => {
    if (!cliente) return
    if (cliente.acerto) return erra('Essa pessoa só veio pagar. Procure o nome no caderno.')
    const n = total()
    if (n !== cliente.ovos) return erra(n ? `A cesta tem ${n} ${n === 1 ? 'ovo' : 'ovos'}. O pedido é outro.` : 'Monte o pedido antes de anotar.')
    if (fiado !== cliente.fiado) return erra(cliente.fiado ? 'Ainda não pagou: anote como fiado.' : 'Já pagou: anote como pago.')
    livro.vendas += valor()
    livro.custo += n * CUSTO
    if (fiado) fiados.push({ quem: cliente.quem, valor: valor() })
    p.avisa(`${fiado ? 'Fiado anotado' : 'Venda anotada'}: ${reais(valor())}.`)
    pronto()
  }
  const recebe = (f, b) => {
    if (!cliente?.acerto || cliente.quem !== f.quem) { p.avisa(`${NOMES[f.quem]} ainda não veio pagar.`); anima(b, 'nao'); return p.som.volta() }
    fiados.splice(fiados.indexOf(f), 1)
    p.avisa(`${NOMES[f.quem]} pagou ${reais(f.valor)}.`)
    pronto()
  }
  const pronto = () => { atendidos++; p.som.ladrilho(atendidos % 9); libera() }
  const libera = () => {
    cliente = null
    cesta = []
    espera = 0.45
    vCliente.replaceChildren()
    pinta()
    // o botão usado pode ter saído da tela: o teclado continua de onde faz sentido
    if (!raiz.contains(document.activeElement)) produtos[0].focus({ preventScroll: true })
  }

  return criaPartida(raiz, {
    chave: 'vila-feira', classe: 'feira', titulo: 'Feira da granja', abrir: 'Abrir a banca', app: 'Controle da Venda de Ovos', dura: DURA, placar: reais,
    regras: ['Monte o pedido com as embalagens até dar o número certo de ovos.', 'Anote se a venda foi paga ou se ficou fiado.', 'Quando alguém voltar para acertar, toque no nome no caderno.'],
    licao: 'No Controle da Venda de Ovos, essa conta fica pronta: o app separa o fiado e mostra lucro, margem e valor a receber.',
    final: (v) => (v < 0 ? `Prejuízo de ${reais(-v)}` : `Lucro de ${reais(v)}`),
    figuras: () => { const g = galinha().d[0], c = el('canvas'); c.width = g.width; c.height = g.height; c.getContext('2d').drawImage(g, 0, 0); return [desenho(6), c, desenho(12)] },
    monta(q) {
      p = q
      cesta = []; fiados = []; livro = { vendas: 0, custo: 0 }
      atendidos = perdidos = espera = 0
      ultimo = -1
      const banca = el('div', 'banca'), caderno = el('div', 'caderno'), prod = grupo('produtos', 'Embalagens'), linha = el('div', 'linha'), fecha = grupo('fecha', 'Anotar a venda')
      vCliente = el('div', 'freguesia')
      vCliente.setAttribute('aria-live', 'polite')
      vCesta = grupo('cesta', 'Cesta')
      bLimpa = botao('Limpar', '', () => { cesta = []; pinta(); p.som.volta(); produtos[0].focus({ preventScroll: true }) })
      linha.append(vCesta, bLimpa)
      produtos = EMBALAGENS.map((e) => { const b = botao('', '', () => poe(e)); b.append(desenho(e.n), el('span', '', e.nome), el('small', '', reais(e.preco))); return b })
      prod.append(...produtos)
      fecha.append(botao('Pago', 'cheio', () => vende(false)), botao('Fiado', 'anota', () => vende(true)))
      vFiados = grupo('fiados', 'Fiado')
      vConta = el('dl')
      caderno.append(el('b', '', 'Caderno do fiado'), vFiados, vConta)
      banca.append(vCliente, linha, prod, fecha)
      const tudo = el('div', 'feirinha')
      tudo.append(banca, caderno)
      queueMicrotask(() => { chama(); p.avisa('Monte o pedido e anote a venda.') })
      return [tudo]
    },
    foco: () => produtos[2].focus({ preventScroll: true }),
    passo(dt) {
      if (!cliente) { if ((espera -= dt) <= 0) chama(); return }
      cliente.calma -= dt
      cliente.barra.style.transform = `scaleX(${Math.max(0, cliente.calma / cliente.max)})`
      cliente.barra.classList.toggle('pouca', cliente.calma < cliente.max * 0.3)
      if (cliente.calma > 0) return
      perdidos++
      p.avisa(`${NOMES[cliente.quem]} cansou de esperar.`)
      p.som.volta()
      libera()
    },
    resumo: () => { const deve = fiados.reduce((s, f) => s + f.valor, 0); return `${atendidos} ${atendidos === 1 ? 'atendimento' : 'atendimentos'}, ${perdidos} ${perdidos === 1 ? 'desistência' : 'desistências'}${deve ? ` e ${reais(deve)} ainda a receber` : ''}.` },
    tecla(e) {
      if (/^[1-4]$/.test(e.key)) produtos[e.key - 1].click()
      else if (/^p$/i.test(e.key)) vende(false)
      else if (/^f$/i.test(e.key)) vende(true)
      else if (e.key === 'Backspace') { cesta.pop(); pinta() }
      else return false
      return true
    },
    estado: () => ({ cliente, fiados, livro, atendidos, perdidos }),
  }, meio)
}
