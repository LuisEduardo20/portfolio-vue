// Conteúdo da home (pt-br). Texto aprovado no protótipo Oceano.
export const EXTRA = [{"desc": "Plataforma de gestão patrimonial e sucessória para Multi Family Office. Construí módulos como o cadastro de clientes a partir do IRPF e a árvore familiar, com interfaces sobre um Design System e foco em carregamento rápido. Também participei da definição de requisitos e critérios de aceite com o time, usando IA na análise de alternativas e na prototipação de fluxos.", "allTags": ["React", "Next.js", "TypeScript", "Design System", "APIs REST", "IA aplicada", "SDD"], "placeFull": "Finvity · gestão patrimonial"}, {"desc": "Plataforma de dados em tempo real para a indústria, na web e no celular. Trabalhei com atualizações ao vivo via WebSocket, no front-end web e num app de tarefas mobile. Reduzi em cerca de 5 segundos o carregamento da página de sensores, simplificando a interface e otimizando as chamadas às APIs, e ajudei em testes e documentação pra deixar o sistema mais estável.", "allTags": ["Vue.js", "React Native", "TypeScript", "WebSocket", "Performance", "Testes"], "placeFull": "NAVIT Digital · dados em tempo real"}, {"desc": "Aplicações web para clientes de vários segmentos, como teleconsulta, serviços sob demanda e cursos online. Transformei protótipos do Figma em interfaces, mantive APIs em Node.js, participei dos deploys e apoiei os desenvolvedores que estavam chegando no time.", "allTags": ["React", "Angular", "TypeScript", "Node.js", "Figma", "Mentoria"], "placeFull": "Clicksoft · software sob demanda"}, {"desc": "Meu primeiro lado A. Desenvolvi portais e soluções para a área de saúde e para parceiros institucionais do Núcleo de Telessaúde, incluindo um portal de informações sobre COVID-19, com WordPress, Node.js e Moodle.", "allTags": ["WordPress", "Node.js", "JavaScript", "Figma", "Saúde"], "placeFull": "NUTES · Núcleo de Telessaúde do HC/UFPE"}]

export const PROJECTS = [
      { cat: 'PRODUTOS · SAAS', key: 'products', title: 'AgendaAqui', long: 'SaaS de agendamento para salões, barbearias e outros negócios de serviço. O dono cadastra serviços com duração e preço, monta a equipe com a jornada de cada profissional e compartilha um link. O cliente escolhe serviço, profissional e horário sozinho, a qualquer hora, e só vê horários realmente livres.', features: ['Página pública de agendamento com a cara da empresa', 'Agenda da equipe por dia, semana, mês ou lista', 'Cadastro de clientes com histórico', 'Financeiro com previsto, recebido e serviços que puxam a receita', 'Confirmação de agendamento por e-mail', 'Design system próprio e back-office de super-admin'], shots: [{ src: '/images/home/ag-desk.png', cap: 'Página pública de agendamento (proposta visual)' }, { src: '/images/home/ag-mob.png', cap: 'A mesma página no celular' }], desc: 'Plataforma de agendamento online para negócios de serviço: página pública de agendamento, agenda da equipe por profissional, clientes, serviços, financeiro e avisos por e-mail.', tags: ['saas', 'agendamento', 'design system'], img: '/images/home/capa-agendaaqui.png', href: 'https://agenda-aqui.app.br/', hasLink: true },
      { cat: 'PRODUTOS · UTILIDADES', key: 'products', title: 'Controle da Venda de Ovos', long: 'App simples para quem vende ovos no bairro controlar o negócio sem planilha. Registra vendas por dúzia, meia dúzia, bandeja ou unidade, separa o que é fiado, lança gastos por categoria e mostra lucro, margem, valor a receber e estoque estimado.', features: ['Indicadores de vendas, gastos, lucro, a receber e estoque', 'Vendas com forma de pagamento e botão de recebido para o fiado', 'Gastos por categoria, com custo dos ovos por dúzia', 'Resumo mês a mês e preço x custo por dúzia', 'Exportação em CSV para planilha'], shots: [{ src: '/images/home/ovos-vendas.png', cap: 'Aba de vendas (dados de exemplo)' }, { src: '/images/home/ovos-resumo.png', cap: 'Resumo do período (dados de exemplo)' }], desc: 'App para pequeno produtor registrar vendas por dúzia, meia dúzia ou bandeja, gastos por categoria, fiado e resumo do período com indicadores.', tags: ['dashboard', 'finanças', 'mobile first'], img: '/images/home/capa-ovos.webp', href: 'https://eggs-control-tau.vercel.app', hasLink: true },
      { cat: 'JOGOS', key: 'games', title: 'Adivinhe a cor', long: 'Jogo rápido de navegador: aparece uma cor e você precisa acertar o código hexadecimal dela entre as opções, somando pontos a cada acerto.', features: ['Rodadas rápidas com pontuação', 'Treina o olho para códigos de cor', 'Feito em React'], shots: [], desc: 'Jogo simples em que o objetivo é acertar o valor hexadecimal da cor e fazer a maior pontuação possível.', tags: ['jogo', 'react', 'web'], img: '/images/home/capa-adivinhe.webp', href: 'https://guess-the-color-eight.vercel.app', hasLink: true },
      { cat: 'UTILIDADES', key: 'utilities', title: 'GitHub Searcher', long: 'Busca usuários do GitHub pelo nickname e mostra as informações públicas do perfil em uma interface limpa.', features: ['Busca por nickname', 'Dados públicos do perfil', 'Feito em React'], shots: [], desc: 'Hub de pesquisa de usuários do GitHub: busque pelo nickname e veja as informações daquele perfil.', tags: ['react', 'pesquisa', 'web'], img: '/images/home/capa-github.webp', href: 'https://github-searcher-v2.vercel.app', hasLink: true }
    ]

export const BONUS = [
        { n: '01', t: 'Baterista', d: 'A música me ensinou constância e perseverança. Numa banda, ninguém brilha sozinho: aprendi a trabalhar junto por um objetivo e a me adaptar a públicos e ambientes diferentes.', img: '/images/home/bonus-bateria.webp', alt: 'Luis tocando bateria num palco diante de um estádio lotado', anim: 'kb', fit: 'cover', pos: '40% 30%', r: '-2deg' },
        { n: '02', t: 'Garçom', d: 'No salão cheio, sempre tem algo a fazer. Ganhei agilidade, iniciativa e desenvoltura pra conversar com gente de todo tipo.', img: '/images/home/bonus-garcom.webp', alt: 'Luis como garçom servindo drinks numa festa', anim: 'kb', fit: 'cover', pos: 'center 8%', r: '-1deg' },
        { n: '03', t: 'Entregas e corridas', d: 'Usar aplicativos o dia inteiro, na rua, afiou meu olhar pra usabilidade. Hoje levo esse olhar de usuário pra cada tela que desenvolvo.', img: '/images/home/bonus-entregas.webp', alt: 'Luis de capacete pilotando a moto com uma passageira na garupa, com a cidade ao fundo', anim: 'kb', fit: 'cover', pos: 'center', r: '2deg' },
        { n: '04', t: 'Vendedor', d: 'Entender a dor do cliente e mostrar o que ele ainda não sabe que precisa. É a chave de qualquer negócio, e de qualquer produto.', img: '/images/home/bonus-vendedor.webp', alt: 'Luis como vendedor num mercado de produtos da fazenda, segurando uma bandeja de ovos', anim: 'kb', fit: 'cover', pos: 'center 8%', r: '-1.5deg' }
      ]

export const TRACKS = [
        { n: '04', role: 'Engenheiro de Software', place: 'Finvity', period: '2026.02 — 2026.09', tags: ['React', 'Next.js', 'TypeScript', 'Design System'] },
        { n: '03', role: 'Engenheiro de Software', place: 'NAVIT Digital', period: '2024.08 — 2026.01', tags: ['Vue.js', 'React Native', 'WebSocket', 'Performance'] },
        { n: '02', role: 'Desenvolvedor Full Stack', place: 'Clicksoft', period: '2022.03 — 2024.08', tags: ['React', 'Angular', 'Node.js', 'APIs REST'] },
        { n: '01', role: 'Desenvolvedor Web', place: 'NUTES — HC/UFPE', period: '2020.05 — 2022.03', tags: ['WordPress', 'Node.js', 'JavaScript'] }
      ]

export const FILTERS = [['all', 'Todos'], ['products', 'Produtos'], ['games', 'Jogos'], ['utilities', 'Utilidades'], ['landing-pages', 'Landing pages']]

export const UI_PT = {
  "cfDialog": "Formulário de contato",
  "cfFormTitle": "Vamos conversar",
  "cfName": "SEU NOME",
  "cfEmail": "SEU E-MAIL",
  "cfMessage": "MENSAGEM",
  "cfSend": "Enviar mensagem",
  "cfSending": "Enviando…",
  "cfSent": "Mensagem enviada! Respondo assim que o café esfriar.",
  "cfError": "Não consegui enviar agora. Tente de novo ou escreva direto pro meu e-mail.",
  "cfNoKey": "O envio por formulário ainda não está ligado. Por enquanto, escreva direto pro meu e-mail:",

  "navFaixas": "faixas",
  "navSingles": "singles",
  "navContato": "contato",
  "nowPlaying": "Tocando agora:",
  "h1": "Oi! Eu sou o Luis.",
  "tagline": "dev de dia, baterista aspirante à noite",
  "intro": "Desenvolvedor full stack desde 2020. Já construí produtos para saúde, indústria, educação e gestão patrimonial, com foco em interfaces rápidas, dados em tempo real e componentes reutilizáveis. Tudo isso com um café coado do lado e a Amora em cima do teclado.",
  "ctaCafe": "Bora tomar um café?",
  "marquee": "React ✦ Next.js ✦ Vue ✦ TypeScript ✦ Node.js ✦ café coado ✦ bateria ✦ gatos ✦ duas rodas ✦ trilhas ✦ crossfit ✦ corrida ✦ natação ✦",
  "expKicker": "LADO A — EXPERIÊNCIA",
  "expTitle": "As faixas da carreira",
  "expHint": "clique numa faixa pra abrir o encarte",
  "nowA": "♪ tocando lado A",
  "seeSleeve": "ver encarte +",
  "replay": "↺ tocar o disco de novo",
  "latestTrack": "♪ faixa mais recente",
  "statYears": "anos de estrada",
  "statCompanies": "empresas",
  "ariaStats": "Resumo da carreira",
  "sgKicker": "SINGLES — PROJETOS PESSOAIS",
  "sgTitle": "Lançamentos independentes",
  "seeSleeveBtn": "Ver encarte +",
  "listen": "Ouvir o single ↗",
  "demoSoon": "demo em breve",
  "noProjects": "A Amora ainda está gravando esse lado do disco. Em breve!",
  "bnKicker": "FAIXAS BÔNUS — ANTES DO CÓDIGO",
  "bnTitle": "O que a vida me ensinou fora da tela",
  "bnHint": "cada trampo, uma lição",
  "cfKicker": "tem um projeto na cabeça?",
  "cfTitle": "Bora tomar um café e conversar.",
  "email": "Mandar um e-mail",
  "menuTitle": "CARDÁPIO DO DIA",
  "menu1": "Front-end caprichado",
  "menu2": "Back-end sem açúcar",
  "menu3": "IA aplicada (pós em andamento)",
  "menu3v": "em preparo",
  "menuNote": "* o gato não está incluso",
  "mSleeve": "ENCARTE",
  "mTools": "INSTRUMENTOS USADOS",
  "mHint": "aperte fora do encarte pra voltar ao disco",
  "mNoShots": "prints em breve, a Amora está tirando as fotos",
  "mFeatures": "FAIXAS DESTE SINGLE",
  "footer": "Feito à mão com Vue, café coado e um gato supervisionando.",
  "ctaListen": "Ouvir as faixas",
  "track": "FAIXA",
  "single": "SINGLE",
  "bonus": "BÔNUS",
  "ariaNav": "Principal",
  "ariaHero": "Ilustração em estilo pop art do Luis pilotando sua Yamaha Lander preta numa estrada, com a gata Amora na garupa, a cachorrinha Luna voando com auréola e asinhas e um grande disco de vinil ao fundo",
  "ariaRoom": "Luis de barista, no quarto com o setup (AgendaAqui no notebook, VS Code num monitor e Claude no outro) e o balcão de café, com a gata Amora deitada na cabeça e o disco Lado A girando na vitrola",
  "ariaFilter": "Filtrar projetos",
  "ariaExp": "Detalhes da experiência",
  "ariaProj": "Detalhes do projeto",
  "closeDetails": "Fechar detalhes",
  "close": "Fechar",
  "seeDetails": "Ver detalhes",
  "cover": "Capa do projeto"
}
