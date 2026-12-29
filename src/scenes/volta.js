// A volta do monitor em pé para a primeira tela: a câmera refaz a ida ao contrário, em menos tempo.
// [segundo do vídeo da volta, instante da ida em que a câmera está]
const P = [[0, 29.2], [0.5, 27.6], [1.2, 26], [2.4, 24.2], [3.4, 22.7], [4.2, 22]]
const incl = P.map((_, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)]; return (b[1] - a[1]) / (b[0] - a[0]) })
export const VOLTA = {
  DURA: P.at(-1)[0],
  quando(t) {
    const i = Math.max(0, Math.min(P.length - 2, P.findLastIndex((p) => t >= p[0]))), [t0, y0] = P[i], [t1, y1] = P[i + 1], d = t1 - t0, u = Math.max(0, Math.min(1, (t - t0) / d))
    const h = u * u * (3 - 2 * u)
    return y0 + (y1 - y0) * h + d * u * (1 - u) * ((1 - u) * incl[i] - u * incl[i + 1])
  },
}
