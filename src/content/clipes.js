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
    cena: [0.285, 0.575], // com o 1B emendado (e o moto-1 inteiro): [0.285, 1]
    duracao: 3.29,
    tela: 3.8,
  },
  cafe: {
    ativo: false, // espera 2A + 2B + 2C, todos no quarto novo
    arquivo: '/clipes/cafe',
    cena: [1, 7.98],
    duracao: 21,
    tela: 21,
    // segundos do clipe em que entram a segunda, a terceira e a quarta frase
    frases: [1, 5, 13],
    // onde olhar no celular, que mostra só uma faixa do vídeo: [segundo do clipe, x de 0 a 1280]
    foco: [
      [0, 640],
      [21, 640],
    ],
    // vidro do monitor no ÚLTIMO quadro, em pixels de 1280 x 720, a partir do canto de cima à esquerda, em sentido horário
    monitor: [
      [560, 200],
      [860, 200],
      [860, 370],
      [560, 370],
    ],
  },
}

// Sons que tocam por cima das cenas desenhadas (scripts/som.sh). O do café sai de cena quando o clipe dele entrar.
export const SONS = {
  cafe: { arquivo: '/clipes/cafe-agua.mp3', cena: [1.88, 3.75], duracao: 3.85 },
}
