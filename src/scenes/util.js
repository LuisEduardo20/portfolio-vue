// Contas usadas por todas as cenas
export const limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const mistura = (a, b, t) => a + (b - a) * t
export const suave = (v, a, b) => {
  const t = limita((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
// sobe entre a e b, desce entre c e d
export const janela = (v, a, b, c, d) => suave(v, a, b) * (1 - suave(v, c, d))
export const menosMovimento = matchMedia('(prefers-reduced-motion: reduce)')

// Teste visual: em desenvolvimento, window.__cenas permite parar as cenas em um ponto exato
export const teste = { manual: false }
if (import.meta.env.DEV) window.__cenas = Object.assign(teste, window.__cenas)
