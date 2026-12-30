// Textos dos projetos iguais aos do site (src/content/home.js). As falas da vila são novas.
export const PROJETOS = {
  agenda: { titulo: 'AgendaAqui', cat: 'Produtos · SaaS', capa: '/vila/capa-agenda.webp', lugar: 'o salão', texto: 'SaaS de agendamento para salões, barbearias e outros negócios de serviço. O dono cadastra serviços com duração e preço, monta a equipe com a jornada de cada profissional e compartilha um link. O cliente escolhe serviço, profissional e horário sozinho, a qualquer hora, e só vê horários realmente livres.', itens: ['Página pública de agendamento com a cara da empresa', 'Agenda da equipe por dia, semana, mês ou lista', 'Cadastro de clientes com histórico', 'Financeiro com previsto, recebido e serviços que puxam a receita', 'Confirmação de agendamento por e-mail', 'Design system próprio e back-office de super-admin'], prints: [['/vila/ag-desk.webp', 'Página pública de agendamento (proposta visual)', 820, 840], ['/vila/ag-mob.webp', 'A mesma página no celular', 350, 520]], link: 'https://agenda-aqui.app.br/' },
  ovos: { titulo: 'Controle da Venda de Ovos', cat: 'Produtos · utilidades', capa: '/vila/capa-ovos.webp', lugar: 'a granja', texto: 'App simples para quem vende ovos no bairro controlar o negócio sem planilha. Registra vendas por dúzia, meia dúzia, bandeja ou unidade, separa o que é fiado, lança gastos por categoria e mostra lucro, margem, valor a receber e estoque estimado.', itens: ['Indicadores de vendas, gastos, lucro, a receber e estoque', 'Vendas com forma de pagamento e botão de recebido para o fiado', 'Gastos por categoria, com custo dos ovos por dúzia', 'Resumo mês a mês e preço x custo por dúzia', 'Exportação em CSV para planilha'], prints: [['/vila/ovos-vendas.webp', 'Aba de vendas (dados de exemplo)', 980, 720], ['/vila/ovos-resumo.webp', 'Resumo do período (dados de exemplo)', 980, 720]], link: 'https://eggs-control-tau.vercel.app' },
  cor: { titulo: 'Adivinhe a cor', cat: 'Jogos', capa: '/vila/capa-cor.webp', lugar: 'o fliperama', texto: 'Jogo rápido de navegador: aparece uma cor e você precisa acertar o código hexadecimal dela entre as opções, somando pontos a cada acerto.', itens: ['Rodadas rápidas com pontuação', 'Treina o olho para códigos de cor', 'Feito em React'], prints: [], link: 'https://guess-the-color-eight.vercel.app' },
  github: { titulo: 'GitHub Searcher', cat: 'Utilidades', capa: '/vila/capa-github.webp', lugar: 'o observatório', texto: 'Busca usuários do GitHub pelo nickname e mostra as informações públicas do perfil em uma interface limpa.', itens: ['Busca por nickname', 'Dados públicos do perfil', 'Feito em React'], prints: [], link: 'https://github-searcher-v2.vercel.app' },
}
// do mais relevante para o menos: define a lista, os números sobre as portas e o próximo projeto
export const ORDEM = ['agenda', 'ovos', 'github', 'cor']
export const FALAS = {
  placaVila: ['Placa', ['Vila Lado A. Cada prédio guarda um projeto do Luis.', 'Entre pela porta para ver o encarte.']],
  placaAgenda: ['Placa', ['Salão AgendaAqui. Atendimento com hora marcada.']],
  placaGithub: ['Placa', ['Observatório GitHub Searcher. Aqui se procura gente, não estrela.']],
  placaOvos: ['Placa', ['Granja Controle da Venda de Ovos. Fiado, só com registro.']],
  placaCor: ['Placa', ['Fliperama Adivinhe a cor. Pise no chão colorido!']],
  obra: ['Em construção', ['Aqui vai abrir o próximo projeto do Luis.', 'A Amora ainda está gravando esse lado do disco. Em breve!']],
  moto: ['Moto', ['A Lander preta do Luis. O motor ainda está quente.']],
  amora: ['Amora', ['Miau.', '(Ela quer ver todos os projetos. Ou quer sachê.)']],
  luna: ['Luna', ['Au! A Luna abana o rabo lá de cima.']],
  cabeleireira: ['Cabeleireira', ['Os clientes marcam sozinhos pelo link, a qualquer hora.', 'Entre no salão para ver como o AgendaAqui funciona.']],
  granjeira: ['Granjeira', ['Vendi meia dúzia, duas bandejas e um fiado. Está tudo anotado.', 'O app que faz a conta está ali na granja.']],
  menino: ['Menino', ['Qual é o código dessa cor? Eu quase acertei!', 'Entre no fliperama e tente você.']],
  astronoma: ['Astrônoma', ['Me diga um nickname do GitHub e eu mostro o perfil.', 'A luneta fica dentro do observatório.']],
  barista: ['Barista', ['Um café coado, saindo!', 'Se quiser conversar com o Luis, o contato fica no fim da página.']],
  fim: ['Amora', ['Miau! Você visitou todos os projetos.', 'O café da praça está aberto. Bora tomar um?']],
}
