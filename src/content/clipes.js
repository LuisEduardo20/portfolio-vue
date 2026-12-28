// Vídeos e sons das cenas animadas.
//
// Quando chegar um vídeo novo do Flow:
//   1. rode scripts/clipe.sh com as partes em ordem (ex.: scripts/clipe.sh moto moto-1.mp4 1B.mp4);
//   2. ajuste aqui "duracao" (o script imprime), "tela" e "cena";
//   3. ligue com ativo: true.
// O som vem junto no próprio MP4. Sem o clipe, a cena usa a versão desenhada.
//
// cena: trecho da animação que o clipe cobre · duracao: segundos do arquivo · tela: segundos na reprodução automática
export const CLIPES = {
  moto: {
    ativo: true,
    arquivo: '/clipes/moto',
    cena: [0.285, 1],
    duracao: 11.75,
    tela: 11.75,
  },
  cafe: {
    ativo: true,
    arquivo: '/clipes/cafe',
    cena: [1, 7.98],
    duracao: 20.04,
    tela: 20.04,
    // segundos do clipe em que entram a segunda, a terceira e a quarta frase
    frases: [1, 9, 13.6],
    // onde olhar no celular, que mostra só uma faixa do vídeo: [segundo do clipe, x de 0 a 1280]
    foco: [
      [0, 540],
      [5, 540],
      [8, 590],
      [13, 610],
      [15, 640],
      [17, 700],
      [20.04, 800],
    ],
    // vidro do monitor no ÚLTIMO quadro, em pixels de 1280 x 720, a partir do canto de cima à esquerda, em sentido horário
    monitor: [
      [644, 217],
      [1040, 222],
      [1038, 475],
      [646, 432],
    ],
  },
}

// Sons que tocam por cima das cenas desenhadas (scripts/som.sh). O do café só toca se o clipe dele não carregar.
export const SONS = {
  cafe: { arquivo: '/clipes/cafe-agua.mp3', cena: [1.88, 3.75], duracao: 3.85 },
}
