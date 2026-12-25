// Clipe de vídeo (com som) ou som avulso preso ao andamento de uma cena.
// Na reprodução automática a mídia toca de verdade e acompanha a cena; com a pessoa no scroll, vira quadro a quadro e fica muda.
import { bloqueiaSom, registraMidia, som } from './som.js'
import { limita, menosMovimento } from './util.js'

const DESVIO = 0.45 // segundos de diferença tolerados antes de saltar para o ponto certo

const criaMidia = (tag, url, { duracao, ritmo = 1 }) => {
  const el = document.createElement(tag)
  el.preload = 'auto'
  el.muted = true
  el.playsInline = true
  el.setAttribute('playsinline', '')
  let pedido = null
  let blob = ''
  let erro = false
  let tocando = false
  let volume = 0

  const carrega = () => {
    if (pedido) return pedido
    pedido = new AbortController()
    // o arquivo inteiro na memória: sem isso, cada salto do scroll viraria um pedido de rede
    fetch(url, { signal: pedido.signal })
      .then((r) => {
        if (!r.ok) throw new Error(`${r.status} em ${url}`)
        return r.blob()
      })
      .then((b) => {
        blob = URL.createObjectURL(b)
        el.src = blob
        el.load()
      })
      .catch((e) => {
        if (e.name === 'AbortError') return
        erro = true
        console.warn('Cena sem o clipe:', e.message)
      })
    return pedido
  }

  const toca = () => {
    tocando = true
    el.muted = !som.audivel
    el.play().catch((e) => {
      if (e.name !== 'NotAllowedError' || !tocando) return
      // o navegador ainda não aceita som: segue mudo
      bloqueiaSom()
      el.muted = true
      el.play().catch(() => {})
    })
  }
  const para = () => {
    if (!tocando) return
    tocando = false
    volume = 0
    el.pause()
  }

  const midia = {
    el,
    carrega,
    get pronta() {
      return !erro && el.readyState >= 2
    },
    get falhou() {
      return erro
    },
    // q: de 0 a 1 dentro do trecho · automatico: a cena está andando sozinha
    acompanha(q, automatico) {
      if (!midia.pronta) return
      const alvo = limita(q) * duracao
      if (automatico && q > 0 && q < 1) {
        if (!tocando) {
          el.currentTime = alvo
          toca()
        }
        const falta = alvo - el.currentTime
        if (Math.abs(falta) > DESVIO && !el.seeking) el.currentTime = alvo
        el.playbackRate = ritmo * (1 + limita(falta * 0.8, -0.12, 0.12))
        el.muted = !som.audivel
        // entra e sai sem estalo
        volume = limita(volume + 0.06, 0, limita(Math.min(alvo, duracao - alvo) / 0.25))
        el.volume = volume
        return
      }
      para()
      if (tag === 'video' && !el.seeking && Math.abs(alvo - el.currentTime) > 1 / 48) {
        el.currentTime = Math.min(alvo, duracao - 0.02)
      }
    },
    para,
    destrava() {
      if (tocando) {
        el.muted = false
        return
      }
      if (!el.src) return
      el.muted = false
      el.play()
        .then(() => tocando || el.pause())
        .catch(() => {})
      el.pause()
    },
    destroi() {
      esquece()
      para()
      pedido?.abort()
      el.removeAttribute('src')
      el.load()
      if (blob) URL.revokeObjectURL(blob)
    },
  }
  const esquece = registraMidia(midia)
  return midia
}

// Vídeo de uma cena, conforme src/content/clipes.js. Devolve null quando a cena deve usar o desenho.
export const criaClipe = (c) => {
  if (!c?.ativo || menosMovimento.matches) return null
  const tamanho = innerWidth <= 860 ? 'p' : 'g'
  const m = criaMidia('video', `${c.arquivo}-${tamanho}.mp4`, { duracao: c.duracao, ritmo: c.duracao / c.tela })
  return Object.assign(m, { ...c, inicio: c.cena[0], fim: c.cena[1] })
}

export const criaSom = (c, ritmo = 1) => {
  if (!c || menosMovimento.matches) return null
  const m = criaMidia('audio', c.arquivo, { duracao: c.duracao, ritmo })
  return Object.assign(m, { inicio: c.cena[0], fim: c.cena[1] })
}
