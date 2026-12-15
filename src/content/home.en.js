// English version of the home content. Same shape as home.js; only text fields are overridden.
export const EXTRA_EN = [
  {
    desc: 'Wealth and succession management platform for a Multi Family Office. I built modules such as client onboarding from tax returns (IRPF) and the family tree, with interfaces on top of a Design System and a focus on fast loading. I also helped define requirements and acceptance criteria with the team, using AI to compare alternatives and prototype flows.',
    allTags: ['React', 'Next.js', 'TypeScript', 'Design System', 'REST APIs', 'Applied AI', 'SDD'],
    placeFull: 'Finvity · wealth management',
  },
  {
    desc: 'Real-time data platform for industry, on web and mobile. I worked with live updates over WebSocket, on the web front end and on a mobile task app. I cut the sensors page load time by about 5 seconds by simplifying the interface and optimizing API calls, and helped with tests and documentation to make the system more stable.',
    allTags: ['Vue.js', 'React Native', 'TypeScript', 'WebSocket', 'Performance', 'Testing'],
    placeFull: 'NAVIT Digital · real-time data',
  },
  {
    desc: 'Web applications for clients in several segments, such as telehealth, on-demand services and online courses. I turned Figma prototypes into interfaces, maintained Node.js APIs, took part in deployments and supported developers who were new to the team.',
    allTags: ['React', 'Angular', 'TypeScript', 'Node.js', 'Figma', 'Mentoring'],
    placeFull: 'Clicksoft · custom software',
  },
  {
    desc: 'My first Side A. I built portals and solutions for healthcare and for institutional partners of the Telehealth Center, including a COVID-19 information portal, using WordPress, Node.js and Moodle.',
    allTags: ['WordPress', 'Node.js', 'JavaScript', 'Figma', 'Healthcare'],
    placeFull: 'NUTES · Telehealth Center, HC/UFPE',
  },
]

export const TRACKS_EN = [
  { role: 'Software Engineer' },
  { role: 'Software Engineer' },
  { role: 'Full Stack Developer', tags: ['React', 'Angular', 'Node.js', 'REST APIs'] },
  { role: 'Web Developer' },
]

export const BONUS_EN = [
  {
    t: 'Drummer',
    d: 'Music taught me consistency and perseverance. In a band, nobody shines alone: I learned to work together toward a goal and to adapt to different audiences and settings.',
    alt: 'Luis playing drums on stage in front of a packed stadium',
  },
  {
    t: 'Waiter',
    d: 'In a packed room there is always something to do. I gained agility, initiative and the ease to talk to all kinds of people.',
    alt: 'Luis as a waiter serving drinks at a party',
  },
  {
    t: 'Deliveries and rides',
    d: 'Using apps all day, out on the street, sharpened my eye for usability. Today I bring that user perspective to every screen I build.',
    alt: 'Luis wearing a helmet riding the motorcycle with a passenger on the back, with the city behind',
  },
  {
    t: 'Sales',
    d: 'Understanding the customer’s pain and showing what they don’t yet know they need. It is the key to any business, and to any product.',
    alt: 'Luis as a salesperson in a farm products market, holding a tray of eggs',
  },
]

export const PROJECTS_EN = [
  {
    cat: 'PRODUCTS · SAAS',
    long: 'Scheduling SaaS for salons, barbershops and other service businesses. Owners register services with duration and price, set up the team with each professional’s working hours and share a link. Customers pick the service, professional and time on their own, at any hour, and only see slots that are really free.',
    features: [
      'Public booking page with the company’s branding',
      'Team calendar by day, week, month or list',
      'Customer records with history',
      'Finance with expected, received and top-earning services',
      'Booking confirmation by e-mail',
      'Own design system and a super-admin back office',
    ],
    caps: ['Public booking page (visual proposal)', 'The same page on mobile'],
    desc: 'Online scheduling platform for service businesses: public booking page, team calendar by professional, customers, services, finance and e-mail notifications.',
    tags: ['saas', 'scheduling', 'design system'],
  },
  {
    cat: 'PRODUCTS · UTILITIES',
    long: 'A simple app for people who sell eggs in the neighborhood to run the business without a spreadsheet. It records sales by dozen, half dozen, tray or unit, tracks what is on credit, logs expenses by category and shows profit, margin, amount receivable and estimated stock.',
    features: [
      'Indicators for sales, expenses, profit, receivables and stock',
      'Sales with payment method and a “received” button for credit sales',
      'Expenses by category, with egg cost per dozen',
      'Month-by-month summary and price vs. cost per dozen',
      'CSV export for spreadsheets',
    ],
    caps: ['Sales tab (sample data)', 'Period summary (sample data)'],
    desc: 'App for small producers to record sales by dozen, half dozen or tray, expenses by category, credit sales and a period summary with indicators.',
    tags: ['dashboard', 'finance', 'mobile first'],
  },
  {
    cat: 'GAMES',
    long: 'A quick browser game: a color appears and you have to pick its hexadecimal code among the options, scoring points for each correct answer.',
    features: ['Quick rounds with scoring', 'Trains your eye for color codes', 'Built with React'],
    caps: [],
    desc: 'A simple game where the goal is to guess the hexadecimal value of the color and get the highest score possible.',
    tags: ['game', 'react', 'web'],
  },
  {
    cat: 'UTILITIES',
    long: 'Searches GitHub users by nickname and shows the public profile information in a clean interface.',
    features: ['Search by nickname', 'Public profile data', 'Built with React'],
    caps: [],
    desc: 'GitHub user search hub: look up a nickname and see that profile’s information.',
    tags: ['react', 'search', 'web'],
  },
]

export const FILTER_LABELS_EN = ['All', 'Products', 'Games', 'Utilities', 'Landing pages']

export const UI_EN = {
  cfDialog: "Contact form",
  cfFormTitle: "Let’s talk",
  cfName: "YOUR NAME",
  cfEmail: "YOUR E-MAIL",
  cfMessage: "MESSAGE",
  cfSend: "Send message",
  cfSending: "Sending…",
  cfSent: "Message sent! I’ll reply as soon as the coffee cools down.",
  cfError: "I couldn’t send it right now. Try again or write straight to my e-mail.",
  cfNoKey: "The contact form isn’t switched on yet. For now, write straight to my e-mail:",

  navFaixas: 'tracks',
  navSingles: 'singles',
  navContato: 'contact',
  nowPlaying: 'Now playing:',
  h1: 'Hi! I’m Luis.',
  tagline: 'dev by day, aspiring drummer by night',
  intro:
    'Full stack developer since 2020. I have built products for healthcare, industry, education and wealth management, focused on fast interfaces, real-time data and reusable components. All of it with a fresh-brewed coffee beside me and Amora on top of the keyboard.',
  ctaListen: 'Listen to the tracks',
  ctaCafe: 'Coffee chat?',
  marquee: 'React ✦ Next.js ✦ Vue ✦ TypeScript ✦ Node.js ✦ brewed coffee ✦ drums ✦ cats ✦ two wheels ✦ trails ✦ crossfit ✦ running ✦ swimming ✦',
  expKicker: 'SIDE A — EXPERIENCE',
  expTitle: 'Career tracks',
  expHint: 'click a track to open the sleeve',
  nowA: '♪ playing side A',
  seeSleeve: 'open sleeve +',
  seeSleeveBtn: 'Open sleeve +',
  replay: '↺ play the record again',
  latestTrack: '♪ latest track',
  statYears: 'years on the road',
  statCompanies: 'companies',
  ariaStats: 'Career summary',
  sgKicker: 'SINGLES — SIDE PROJECTS',
  sgTitle: 'Independent releases',
  listen: 'Listen to the single ↗',
  demoSoon: 'demo coming soon',
  noProjects: 'Amora is still recording this side of the record. Coming soon!',
  bnKicker: 'BONUS TRACKS — BEFORE THE CODE',
  bnTitle: 'What life taught me away from the screen',
  bnHint: 'every gig, a lesson',
  cfKicker: 'got a project in mind?',
  cfTitle: 'Let’s grab a coffee and talk.',
  email: 'Send an e-mail',
  menuTitle: 'TODAY’S MENU',
  menu1: 'Polished front end',
  menu2: 'Sugar-free back end',
  menu3: 'Applied AI (postgrad in progress)',
  menu3v: 'in the oven',
  menuNote: '* cat not included',
  mSleeve: 'SLEEVE NOTES',
  mTools: 'INSTRUMENTS USED',
  mHint: 'click outside the sleeve to go back to the record',
  mNoShots: 'screenshots coming soon, Amora is taking the photos',
  mFeatures: 'TRACKS ON THIS SINGLE',
  footer: 'Handmade with Vue, brewed coffee and a supervising cat.',
  track: 'TRACK',
  single: 'SINGLE',
  bonus: 'BONUS',
  ariaNav: 'Main',
  ariaHero:
    'Pop art illustration of Luis riding his black Yamaha Lander on a road, with Amora the cat on the back, Luna the dog flying with a halo and little wings, and a big vinyl record in the background',
  ariaRoom:
    'Luis as a barista, in his room with the setup (AgendaAqui on the laptop, VS Code on one monitor and Claude on the other) and the coffee counter, with Amora the cat lying on his head and the Side A record spinning on the turntable',
  ariaFilter: 'Filter projects',
  ariaExp: 'Experience details',
  ariaProj: 'Project details',
  closeDetails: 'Close details',
  close: 'Close',
  seeDetails: 'See details',
  cover: 'Cover of project',
}
