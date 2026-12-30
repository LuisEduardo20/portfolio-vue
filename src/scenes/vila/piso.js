// Minijogo do Adivinhe a cor: aparece um código, e é preciso estar no piso certo antes de os outros caírem.
import { LUIS, gente } from './arte.js'
import { anima, botao, criaPartida, el, grupo, sorte } from './partida.js'

const RODADAS = 12, VIDAS = 3
const hex = (c) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()
const quanto = (v) => (v > 170 ? 'alto' : v > 85 ? 'médio' : 'baixo')

export const criaPiso = (raiz, meio) => {
  const eu = gente(LUIS)
  let p, rodada, vidas, certo, cores, onde, fase, tempo, max, acertos, vCodigo, vDica, vPista, vBoneco, vVidas, bFico, pisos = []

  const desenha = (dir = 'b', n = 0) => { const q = eu[dir][n], x = vBoneco.getContext('2d'); x.clearRect(0, 0, 32, 48); x.drawImage(q, Math.round((32 - q.width) / 2), 48 - q.height) }
  const pousa = (dir, corre) => {
    const b = pisos[onde]
    vBoneco.style.transform = `translate(${b.offsetLeft + b.offsetWidth / 2 - vBoneco.offsetWidth / 2}px,${b.offsetTop + b.offsetHeight * 0.62 - vBoneco.offsetHeight}px)`
    pisos.forEach((q, i) => q.setAttribute('aria-pressed', i === onde))
    desenha(dir, corre ? 1 : 0)
    if (corre) setTimeout(() => vBoneco.isConnected && desenha(dir, 0), 170)
  }
  const vai = (i) => {
    if (fase !== 'corre' || i === onde || !pisos[i]) return
    const de = pisos[onde], b = pisos[i], x = b.offsetLeft - de.offsetLeft, y = b.offsetTop - de.offsetTop
    onde = i
    pousa(Math.abs(x) > Math.abs(y) ? (x > 0 ? 'd' : 'e') : y > 0 ? 'b' : 'c', true)
    p.som.passo()
  }
  const nova = () => {
    rodada++
    const n = rodada <= 3 ? 6 : rodada <= 7 ? 9 : 12, longe = Math.max(46, 175 - rodada * 12)
    const base = [0, 0, 0].map(() => 20 + sorte(216))
    cores = [base]
    // cada cor fica longe o bastante das outras para existir uma resposta só; a distância encolhe a cada rodada
    for (let k = 0, d = longe; cores.length < n; k++) {
      if (k % 80 === 79) d *= 0.9
      const c = base.map((v) => Math.max(0, Math.min(255, Math.round(v + (Math.random() - 0.5) * 2 * (d * 1.7)))))
      if (cores.every((q) => Math.hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2]) > d)) cores.push(c)
    }
    certo = sorte(n);
    [cores[0], cores[certo]] = [cores[certo], cores[0]]
    const alvo = cores[certo], h = hex(alvo)
    vCodigo.replaceChildren('#', ...[0, 1, 2].map((i) => el('span', '', h.slice(1 + i * 2, 3 + i * 2))))
    vDica.textContent = rodada <= 4 ? `vermelho ${quanto(alvo[0])}, verde ${quanto(alvo[1])}, azul ${quanto(alvo[2])}` : `Rodada ${rodada} de ${RODADAS}`
    onde = Math.min(onde, n - 1)
    pisos = cores.map((c, i) => {
      const b = botao('', 'piso', () => vai(i))
      b.style.setProperty('--cor', hex(c))
      b.setAttribute('aria-label', `Piso ${i + 1}: vermelho ${c[0]}, verde ${c[1]}, azul ${c[2]}`)
      return b
    })
    vPista.dataset.n = n
    vPista.replaceChildren(...pisos, vBoneco)
    vBoneco.classList.remove('caiu')
    max = tempo = Math.max(4, 8 - rodada * 0.35)
    fase = 'corre'
    bFico.disabled = false
    pousa('b')
  }
  const cai = () => {
    if (fase !== 'corre') return
    fase = 'cai'
    bFico.disabled = true
    const acertou = onde === certo
    pisos.forEach((b, i) => b.classList.add(i === certo ? 'certo' : 'caiu'))
    if (acertou) {
      acertos++
      const ganho = 10 + Math.round((tempo / max) * 10)
      p.soma(ganho)
      p.avisa(`Era esse mesmo! Mais ${ganho} pontos.`)
      p.som.ladrilho(acertos % 9)
    } else {
      vidas--
      vBoneco.classList.add('caiu')
      p.avisa(`${hex(cores[certo])} era o piso ${certo + 1}. Você estava em ${hex(cores[onde])}.`)
      p.som.volta()
      anima(vVidas, 'nao')
    }
    pintaVidas()
    tempo = acertou ? 1 : 2
  }
  const pintaVidas = () => { vVidas.textContent = '♥'.repeat(vidas) + '♡'.repeat(VIDAS - vidas); vVidas.setAttribute('aria-label', `${vidas} ${vidas === 1 ? 'vida' : 'vidas'}`) }
  let tamanho = null

  const partida = criaPartida(raiz, {
    chave: 'vila-piso', classe: 'pisos', titulo: 'Piso colorido', abrir: 'Entrar na pista', app: 'Adivinhe a cor',
    regras: ['Aparece um código de cor. Vá até o piso que tem essa cor.', 'No código, os dois primeiros sinais são o vermelho, os do meio o verde e os últimos o azul. 00 é nada e FF é o máximo.', 'Quando o tempo acaba, os outros pisos caem. Você tem 3 vidas.'],
    licao: 'No Adivinhe a cor é o contrário: aparece a cor, e você acerta o código dela.',
    figuras: () => [[232, 72, 60], [42, 195, 139], [76, 141, 242]].map((c) => { const s = el('span', 'piso certo'); s.style.setProperty('--cor', hex(c)); return s }),
    monta(q) {
      p = q
      rodada = onde = acertos = 0
      vidas = VIDAS
      const alto = el('div', 'letreiro'), t = el('div')
      vCodigo = el('strong', 'codigo')
      vCodigo.setAttribute('aria-live', 'polite')
      vDica = el('span')
      vVidas = el('span', 'vidas')
      vVidas.setAttribute('role', 'img')
      vPista = grupo('pista', 'Pisos')
      vBoneco = el('canvas', 'boneco')
      vBoneco.width = 32
      vBoneco.height = 48
      vBoneco.setAttribute('aria-hidden', 'true')
      bFico = botao('Fico aqui', 'cheio', cai)
      t.append(vCodigo, vDica)
      alto.append(t, vVidas)
      pintaVidas()
      tamanho?.disconnect()
      tamanho = new ResizeObserver(() => vPista.isConnected && pousa('b'))
      tamanho.observe(vPista)
      return [alto, vPista]
    },
    rodape: () => [bFico],
    foco() { nova(); p.avisa('Corra até a cor do código.'); bFico.focus({ preventScroll: true }) },
    passo(dt) {
      tempo -= dt
      if (fase === 'corre') { p.barra(tempo / max, tempo < 2); if (tempo <= 0) cai() }
      else if (tempo <= 0) { if (!vidas || rodada >= RODADAS) p.acaba(); else nova() }
    },
    resumo: () => `${acertos} ${acertos === 1 ? 'cor certa' : 'cores certas'} em ${rodada} ${rodada === 1 ? 'rodada' : 'rodadas'}.`,
    tecla(e) {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1], a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1] }[e.key.length === 1 ? e.key.toLowerCase() : e.key]
      if (!d) return false
      const col = pisos.filter((b) => b.offsetTop === pisos[0].offsetTop).length, c = (onde % col) + d[0], i = onde + d[0] + d[1] * col
      if (c >= 0 && c < col) vai(i)
      return true
    },
    estado: () => ({ certo, onde, fase, rodada, vidas, acertos }),
  }, meio)
  return partida
}
