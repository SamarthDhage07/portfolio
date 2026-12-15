import type { MediaSlotConfig, StatChip } from './content';

export interface NewspaperMeta {
  masthead: string;
  shortName: string;
  editionLabel: string;
  volumeLabel: string;
  locationLabel: string;
  tagline: string;
  frontPageTitle: string;
  frontPageNote: string;
}

export interface ProjectKeyFigure {
  value: string;
  label: string;
  note: string;
}

export interface ProjectClassifiedEntry {
  item: string;
  specification: string;
}

export interface ProjectResearchSections {
  problem: string[];
  method: string[];
  findings: string[];
  conclusion: string[];
  references: string[];
}

export interface ProjectGalleryItem {
  id: string;
  type: 'image' | 'video';
  caption: string;
  halftoneVariant: 'overview' | 'diagram' | 'detail';
  media: MediaSlotConfig;
}

export interface PortfolioProject {
  number: string;
  pageNumber: string;
  pageLabel: string;
  year: string;
  slug: string;
  isLead: boolean;
  displayWord: string;
  plateTitle: string;
  title: string;
  deck: string;
  dateline: string;
  byline: string;
  tags: string[];
  description: string;
  lede: string;
  keyTerms: string[];
  pullQuote: string;
  keyFigures: ProjectKeyFigure[];
  problemSolution: {
    problemHeading: string;
    problemBody: string;
    solutionHeading: string;
    solutionBody: string;
  };
  research: ProjectResearchSections;
  sideBoxes: {
    classifiedTitle: string;
    classified: ProjectClassifiedEntry[];
    correctionsTitle: string;
    corrections: string[];
    insideTitle: string;
    insideNote: string;
    secondEditionTitle: string;
    secondEdition: string[];
  };
  halftoneSeed: 'cesac' | 'patient-tap' | 'margadarshak' | 'bear-bull';
  plateColor: 'cyan' | 'magenta' | 'yellow';
  imageCaption: string;
  about: string;
  facets: Array<{ label: string; summary: string; detail: string }>;
  overview: string[];
  stats: StatChip[];
  mediaType: 'image' | 'video';
  media: MediaSlotConfig;
  gallery: ProjectGalleryItem[];
  links: {
    live?: string;
    github?: string;
    paper?: string;
    caseStudyHref: string;
  };
  external?: boolean;
}

export const newspaperMeta: NewspaperMeta = {
  masthead: 'The Samarth Times',
  shortName: 'TST',
  editionLabel: 'Edition No. 1',
  volumeLabel: 'Vol. I · Research & Engineering Dispatch',
  locationLabel: 'PUNE, INDIA',
  tagline: 'Systems built offline-first, verified in the field, and printed in CMYK press registration.',
  frontPageTitle: 'Selected Research & Systems',
  frontPageNote: 'CMYK archival press · 45° ink + 75° cyan, magenta & yellow halftone plates',
};

export const portfolioProjects: PortfolioProject[] = [
  {
    number: '01',
    pageNumber: '2',
    pageLabel: 'Page 2',
    year: '2026',
    slug: 'cesac',
    isLead: true,
    displayWord: 'CESAC',
    plateTitle: 'PAGE 2 · THE CYAN PLATE',
    title: 'CESAC',
    deck: 'Community platform, Postgres RLS event console, and Capacitor mobile app for VIT Pune Computer Engineering.',
    dateline: 'PUNE, 2026',
    byline: 'Computer Engineering · VIT Pune',
    tags: ['Next.js 16', 'Supabase RLS', 'Capacitor App', 'Attack on Token'],
    description:
      'Official community site, 4-role Postgres-enforced event console, and Capacitor mobile shell for CESAC at VIT Pune.',
    lede:
      'Built for the Computer Engineering Student Activities Committee at VIT Pune, CESAC serves the public community site alongside a four-role student, verifier, organiser, and owner console plus a Capacitor mobile app (/m) from one Next.js 16 deployment. It powers Attack on Token, a three-chapter prompt engineering hackathon.',
    keyTerms: ['Supabase RLS', 'Attack on Token', 'Capacitor', 'Postgres', 'RBAC'],
    pullQuote:
      'Organiser powers ride on the signed-in user role and Postgres row-level security rather than hidden routes.',
    keyFigures: [
      { value: '50', label: 'Duo Team Cap', note: '100 students across Vision, Trials & Build' },
      { value: '4', label: 'Postgres Roles', note: 'Student, Verifier, 7-cap Organiser & Owner' },
      { value: '0', label: 'Analytics Cookies', note: 'No third-party trackers before opt-in' },
    ],
    problemSolution: {
      problemHeading: 'Problem',
      problemBody: 'Event sites duplicate rules across portals and check permissions only in the UI.',
      solutionHeading: 'Solution',
      solutionBody: 'Single-source pages paired with Supabase security-definer RLS and shared /m routes.',
    },
    research: {
      problem: [
        'Committee portals must run team sign-ups, UPI fee checks, record scoring, and certificate archives without shipping a service role key.',
      ],
      method: [
        'Next.js 16, React 19, TypeScript 5, Tailwind CSS 4, and Supabase enforce admin_can() capabilities, immutable Chapter II locks, and EXIF-stripped avatar uploads in Postgres.',
      ],
      findings: [
        '26+ row-level security policies and triggers enforce vit.edu email checks, immutable user emails, and single-partner duplicate guards while sharing one server action layer with Android/iOS (/m).',
      ],
      conclusion: [
        'Keeping authority in Postgres lets the public site, grading console, and Capacitor shell evolve together cleanly.',
      ],
      references: [
        'github.com/viralala/CESAC · www.cesac.in · MIT License · VIT Pune CESAC',
      ],
    },
    sideBoxes: {
      classifiedTitle: 'Classified · Stack',
      classified: [
        { item: 'Web & Mobile', specification: 'Next.js 16 · React 19 · TypeScript 5 · Capacitor 8' },
        { item: 'Data & Auth', specification: 'Supabase Postgres · 26+ RLS Policies · Drive Archive' },
      ],
      correctionsTitle: 'Roadmap',
      corrections: ['SMTP confirmation config, OAuth redirect setup, and legal review queued for launch.'],
      insideTitle: 'Inside · Links',
      insideNote: 'Source repository and live CESAC community deployment.',
      secondEditionTitle: 'Second Edition',
      secondEdition: ['Automated Chapter II adversarial benchmark runner replacing manual grading scores.'],
    },
    halftoneSeed: 'cesac',
    plateColor: 'cyan',
    imageCaption: 'Fig. 01 — CESAC VIT Pune 10s promo (/images/projects/cesac/promo.mp4).',
    about: 'Department community hub, four-role event grading console, and native Capacitor app.',
    facets: [
      { label: 'Architecture', summary: 'Next.js 16 + Supabase RLS', detail: 'Database-enforced RBAC across web and /m mobile.' },
      { label: 'Event Engine', summary: 'Attack on Token', detail: '3-chapter prompt hackathon with UPI verification and locked hand-ins.' },
    ],
    overview: [
      'Unified web platform and Capacitor /m mobile app served from one Next.js deployment.',
      'Postgres security-definer policies with audit logs, verifier desk, and 50-team cap.',
    ],
    stats: [
      { label: 'Team Cap', value: '50' },
      { label: 'DB Roles', value: '4' },
      { label: 'Tracking', value: 'Zero' },
    ],
    mediaType: 'video',
    media: {
      src: '/images/projects/cesac/promo.mp4',
      placeholderPath: '/images/projects/cesac/promo.mp4',
      placeholderLabel: 'VIDEO · /images/projects/cesac/promo.mp4',
      alt: 'CESAC Computer Engineering Student Activities Committee 10s promo video',
      aspectRatio: '16/9',
      tone: 'dark',
    },
    gallery: [
      {
        id: 'cesac-1',
        type: 'image',
        halftoneVariant: 'overview',
        caption: 'Plate 01 — CESAC crest & community hub (/images/projects/cesac/cover.png).',
        media: {
          src: '/images/projects/cesac/cover.png',
          placeholderPath: '/images/projects/cesac/cover.png',
          placeholderLabel: 'CESAC · PLATE 01',
          alt: 'CESAC committee crest',
          aspectRatio: '16/10',
          tone: 'dark',
        },
      },
      {
        id: 'cesac-2',
        type: 'image',
        halftoneVariant: 'diagram',
        caption: 'Plate 02 — 4-role Postgres RBAC & capability console.',
        media: {
          src: '',
          placeholderPath: '/images/projects/cesac/02.webp',
          placeholderLabel: 'CESAC · PLATE 02',
          alt: 'CESAC Postgres RBAC console diagram',
          aspectRatio: '16/10',
          tone: 'dark',
        },
      },
      {
        id: 'cesac-3',
        type: 'image',
        halftoneVariant: 'detail',
        caption: 'Plate 03 — Attack on Token 3-chapter funnel & Capacitor /m shell.',
        media: {
          src: '',
          placeholderPath: '/images/projects/cesac/03.webp',
          placeholderLabel: 'CESAC · PLATE 03',
          alt: 'Attack on Token 3-chapter funnel schematic',
          aspectRatio: '16/10',
          tone: 'dark',
        },
      },
    ],
    links: {
      live: 'https://www.cesac.in',
      github: 'https://github.com/viralala/CESAC',
      caseStudyHref: '/projects/cesac',
    },
  },
  {
    number: '02',
    pageNumber: '3',
    pageLabel: 'Page 3',
    year: '2026',
    slug: 'patient-tap',
    isLead: false,
    displayWord: 'Tap',
    plateTitle: 'PAGE 3 · THE MAGENTA PLATE',
    title: 'Patient-Tap',
    deck: 'Offline-first NFC emergency medical ID built to surface critical records before a network signal arrives.',
    dateline: 'PUNE, 2026',
    byline: 'By Samarth Dhage',
    tags: ['Offline-First', 'NFC Systems', 'Emergency ID'],
    description:
      'Offline-first NFC medical card exposing vital allergies and ICE contacts cleanly in zero-signal zones.',
    lede:
      '[Placeholder Abstract] During roadside triage or trauma intake, waiting on cloud portals or OTP screens wastes critical seconds. Patient-Tap pairs a physical NFC NDEF record with an offline-first browser reader so responders inspect allergies, blood group, and emergency contacts in one tap.',
    keyTerms: ['offline-first', 'NFC', 'NDEF', 'IndexedDB', 'triage'],
    pullQuote: 'Critical health context only helps if it loads before the cellular modem finds a bar.',
    keyFigures: [
      { value: 'TBD', label: 'Tap-to-Render', note: '[Placeholder — awaiting paper timing]' },
      { value: 'NDEF', label: 'Offline Storage', note: 'Direct tag payload without cloud login' },
      { value: 'TBD', label: 'Read Accuracy', note: '[Placeholder — awaiting field trials]' },
    ],
    problemSolution: {
      problemHeading: 'Problem',
      problemBody: 'Cloud portals stall behind logins and dead zones during emergency intake.',
      solutionHeading: 'Solution',
      solutionBody: 'Compact NFC NDEF payload synced with offline-first IndexedDB caching.',
    },
    research: {
      problem: [
        '[Placeholder] Emergency responders lack patient credentials in basements and highway dead zones where cloud health apps stall.',
      ],
      method: [
        '[Placeholder] Minimal JSON/NDEF schema prioritizes blood group, allergies, and ICE contacts with local PWA caching.',
      ],
      findings: [
        '[Placeholder Findings] Device-level tap latency and payload benchmark tables withheld pending final paper logs.',
      ],
      conclusion: [
        '[Placeholder] Decoupling emergency reads from cloud auth cuts triage friction in zero-connectivity settings.',
      ],
      references: [
        '[Citation Pending] NFC Forum NDEF Specification & trauma-intake manuscript reference.',
      ],
    },
    sideBoxes: {
      classifiedTitle: 'Classified · Stack',
      classified: [
        { item: 'Hardware', specification: 'NFC NDEF Compact Payload [TBD]' },
        { item: 'Client', specification: 'Offline-First PWA + IndexedDB' },
      ],
      correctionsTitle: 'Corrections',
      corrections: ['[Placeholder] Empirical timing logs withheld until paper experiments complete.'],
      insideTitle: 'Inside · Links',
      insideNote: 'Wire live site, GitHub, and paper PDF in src/data/projects.ts.',
      secondEditionTitle: 'Second Edition',
      secondEdition: ['Asymmetric responder signature checks and regional language cards.'],
    },
    halftoneSeed: 'patient-tap',
    plateColor: 'cyan',
    imageCaption: 'Fig. 02 — Patient-Tap emergency NFC walkthrough (/images/projects/patient-tap/story.mp4).',
    about: 'Sub-second emergency triage accessibility via physical NFC triggers and local storage.',
    facets: [
      { label: 'Overview', summary: 'Offline NFC ID', detail: 'Zero-signal emergency card built for paramedics.' },
      { label: 'Stack', summary: 'NDEF + PWA', detail: 'Local cache architecture awaiting paper specs.' },
    ],
    overview: [
      'Physical NFC tag payload structured for zero-signal emergency triage.',
      'Offline-first PWA reader surface with high-contrast field hierarchy.',
    ],
    stats: [
      { label: 'Mode', value: 'Offline' },
      { label: 'Surface', value: 'NFC' },
      { label: 'Metrics', value: 'TBD' },
    ],
    mediaType: 'video',
    media: {
      src: '/images/projects/patient-tap/story.mp4',
      placeholderPath: '/images/projects/patient-tap/story.mp4',
      placeholderLabel: 'VIDEO · /images/projects/patient-tap/story.mp4',
      alt: 'Patient-Tap offline-first NFC emergency medical ID story video',
      aspectRatio: '16/9',
      tone: 'dark',
    },
    gallery: [
      {
        id: 'patient-tap-1',
        type: 'image',
        halftoneVariant: 'overview',
        caption: 'Plate 01 — NFC card & emergency intake (/public/images/projects/patient-tap/01.webp).',
        media: {
          src: '',
          placeholderPath: '/images/projects/patient-tap/01.webp',
          placeholderLabel: 'PATIENT-TAP · PLATE 01',
          alt: 'Patient-Tap halftone gallery slot 01',
          aspectRatio: '16/10',
          tone: 'dark',
        },
      },
      {
        id: 'patient-tap-2',
        type: 'image',
        halftoneVariant: 'diagram',
        caption: 'Plate 02 — Offline-first cache flow (/public/images/projects/patient-tap/02.webp).',
        media: {
          src: '',
          placeholderPath: '/images/projects/patient-tap/02.webp',
          placeholderLabel: 'PATIENT-TAP · PLATE 02',
          alt: 'Patient-Tap halftone gallery slot 02',
          aspectRatio: '16/10',
          tone: 'dark',
        },
      },
      {
        id: 'patient-tap-3',
        type: 'image',
        halftoneVariant: 'detail',
        caption: 'Plate 03 — Responder read view (/public/images/projects/patient-tap/03.webp).',
        media: {
          src: '',
          placeholderPath: '/images/projects/patient-tap/03.webp',
          placeholderLabel: 'PATIENT-TAP · PLATE 03',
          alt: 'Patient-Tap halftone gallery slot 03',
          aspectRatio: '16/10',
          tone: 'dark',
        },
      },
    ],
    links: {
      caseStudyHref: '/projects/patient-tap',
    },
  },
  {
    number: '03',
    pageNumber: '4',
    pageLabel: 'Page 4',
    year: '2025',
    slug: 'margadarshak',
    isLead: false,
    displayWord: 'Peer',
    plateTitle: 'PAGE 4 · THE YELLOW PLATE',
    title: 'MargaDarshak',
    deck: 'Verified peer-mentorship platform pairing prospective engineering students with grounded AI admissions help.',
    dateline: 'PUNE, 2025',
    byline: 'By Samarth Dhage',
    tags: ['EdTech', 'Peer Mentorship', 'AI Chatbot'],
    description:
      'Verified student mentors paired with a policy-grounded AI chatbot for engineering admissions counselling.',
    lede:
      '[Placeholder Abstract] Engineering admissions suffer from anonymous forum rumours and outdated cutoff rumours. MargaDarshak pairs verified senior student mentorship with a scoped AI chatbot grounded in official counselling policy.',
    keyTerms: ['peer mentorship', 'AI chatbot', 'verification', 'admissions'],
    pullQuote: 'Reliable guidance blends official seat policy with lived senior student perspective.',
    keyFigures: [
      { value: 'TBD', label: 'Verified Mentors', note: '[Placeholder — awaiting paper count]' },
      { value: '2-Tier', label: 'Guidance Stack', note: 'Grounded AI FAQ + verified human mentors' },
      { value: 'TBD', label: 'Resolution Rate', note: '[Placeholder — awaiting evaluation metrics]' },
    ],
    problemSolution: {
      problemHeading: 'Problem',
      problemBody: 'Candidates rely on conflicting social chats and unverified cutoff spreadsheets.',
      solutionHeading: 'Solution',
      solutionBody: 'Student-ID-verified mentors joined with a retrieval-scoped admissions chatbot.',
    },
    research: {
      problem: [
        '[Placeholder] Applicants navigate irreversible choice-filling rounds surrounded by fragmented forum rumours.',
      ],
      method: [
        '[Placeholder] Two-stage pipeline gates mentor onboarding by college verification while constraining LLM policy replies.',
      ],
      findings: [
        '[Placeholder Findings] Answer accuracy and turnaround distributions omitted until final evaluation tables arrive.',
      ],
      conclusion: [
        '[Placeholder] Pairing scoped AI for policy FAQs with human seniors keeps advice grounded and personal.',
      ],
      references: [
        '[Citation Pending] Retrieval-grounded educational assistant & CAP counselling docs.',
      ],
    },
    sideBoxes: {
      classifiedTitle: 'Classified · Stack',
      classified: [
        { item: 'Assistant', specification: 'Scoped Admissions Chatbot [TBD]' },
        { item: 'Trust', specification: 'Enrolment ID Verification Flow' },
      ],
      correctionsTitle: 'Corrections',
      corrections: ['[Placeholder] Cutoff accuracy depends on annual counselling cycle syncs.'],
      insideTitle: 'Inside · Links',
      insideNote: 'Wire live demo, GitHub, and paper PDF in src/data/projects.ts.',
      secondEditionTitle: 'Second Edition',
      secondEdition: ['Scheduled mentor booking windows and counselling circular diff alerts.'],
    },
    halftoneSeed: 'margadarshak',
    plateColor: 'magenta',
    imageCaption: 'Fig. 03 — MargaDarshak 10s teaser walkthrough (/images/projects/margadarshak/teaser.mp4).',
    about: 'Connects engineering applicants with verified mentors backed by an admissions AI assistant.',
    facets: [
      { label: 'Overview', summary: 'Mentorship + AI', detail: 'Reduces noisy advice during engineering counselling.' },
      { label: 'Pipeline', summary: 'Scoped RAG', detail: 'Retrieval specs awaiting paper insert.' },
    ],
    overview: [
      'Identity verification gate for authentic senior mentors.',
      'AI admissions assistant handling structured counselling FAQs.',
    ],
    stats: [
      { label: 'Channel', value: 'Peer+AI' },
      { label: 'Trust', value: 'Verified' },
      { label: 'Metrics', value: 'TBD' },
    ],
    mediaType: 'video',
    media: {
      src: '/images/projects/margadarshak/teaser.mp4',
      placeholderPath: '/images/projects/margadarshak/teaser.mp4',
      placeholderLabel: 'VIDEO · /images/projects/margadarshak/teaser.mp4',
      alt: 'MargaDarshak verified peer-mentorship and AI chatbot 10s teaser video',
      aspectRatio: '16/9',
      tone: 'dark',
    },
    gallery: [
      {
        id: 'margadarshak-1',
        type: 'image',
        halftoneVariant: 'overview',
        caption: 'Plate 01 — Mentor directory (/public/images/projects/margadarshak/01.webp).',
        media: {
          src: '',
          placeholderPath: '/images/projects/margadarshak/01.webp',
          placeholderLabel: 'MARGADARSHAK · PLATE 01',
          alt: 'MargaDarshak halftone gallery slot 01',
          aspectRatio: '16/10',
          tone: 'dark',
        },
      },
      {
        id: 'margadarshak-2',
        type: 'image',
        halftoneVariant: 'diagram',
        caption: 'Plate 02 — AI counselling assistant (/public/images/projects/margadarshak/02.webp).',
        media: {
          src: '',
          placeholderPath: '/images/projects/margadarshak/02.webp',
          placeholderLabel: 'MARGADARSHAK · PLATE 02',
          alt: 'MargaDarshak halftone gallery slot 02',
          aspectRatio: '16/10',
          tone: 'dark',
        },
      },
      {
        id: 'margadarshak-3',
        type: 'image',
        halftoneVariant: 'detail',
        caption: 'Plate 03 — Verification workflow (/public/images/projects/margadarshak/03.webp).',
        media: {
          src: '',
          placeholderPath: '/images/projects/margadarshak/03.webp',
          placeholderLabel: 'MARGADARSHAK · PLATE 03',
          alt: 'MargaDarshak halftone gallery slot 03',
          aspectRatio: '16/10',
          tone: 'dark',
        },
      },
    ],
    links: {
      caseStudyHref: '/projects/margadarshak',
    },
  },
  {
    number: '04',
    pageNumber: '5',
    pageLabel: 'Page 5',
    year: '2025',
    slug: 'bear-bull',
    isLead: false,
    displayWord: 'Tape',
    plateTitle: 'PAGE 5 · THE ARCHIVAL PLATE',
    title: 'Bear_Bull',
    deck: 'Reproducible market-regime analysis research suite and open GitHub toolkit tracking trend transitions.',
    dateline: 'PUNE, 2025',
    byline: 'By Samarth Dhage',
    tags: ['Quantitative Research', 'Open Source', 'GitHub'],
    description:
      'Market-regime research study and GitHub repository structured for transparent backtest inspection.',
    lede:
      '[Placeholder Abstract] Ad-hoc trading scripts often conflate curve-fitted backtests with structural edge. Bear_Bull organizes market expansion and drawdown study into an open GitHub codebase where signals and risk bounds remain reproducible.',
    keyTerms: ['market regimes', 'drawdown', 'GitHub', 'backtest'],
    pullQuote: 'A signal worth publishing is one whose assumptions survive out-of-sample inspection.',
    keyFigures: [
      { value: 'TBD', label: 'Test Window', note: '[Placeholder — insert paper dataset horizon]' },
      { value: 'Open', label: 'Repository', note: 'Modular GitHub research pipeline ready to link' },
      { value: 'TBD', label: 'Regime Risk', note: '[Placeholder — awaiting empirical table]' },
    ],
    problemSolution: {
      problemHeading: 'Problem',
      problemBody: 'Early quant notebooks mix data prep and indicators, hiding lookahead bias.',
      solutionHeading: 'Solution',
      solutionBody: 'Deterministic GitHub modules separating features, regime labels, and risk checks.',
    },
    research: {
      problem: [
        '[Placeholder] Financial time series shift volatility regimes abruptly, punishing naive in-sample trend filters.',
      ],
      method: [
        '[Placeholder] Reproducible Python pipeline isolating normalization, regime classification, and walk-forward validation.',
      ],
      findings: [
        '[Placeholder Findings] Sharpe, drawdown, and transition precision withheld until verified test outputs arrive.',
      ],
      conclusion: [
        '[Placeholder] Clean pipeline boundaries keep research focus on risk behaviour rather than curve fit.',
      ],
      references: [
        '[Citation Pending] Regime-switching benchmark & statistical backtest hygiene citations.',
      ],
    },
    sideBoxes: {
      classifiedTitle: 'Classified · Stack',
      classified: [
        { item: 'Pipeline', specification: 'Python Time-Series Modules [TBD]' },
        { item: 'Release', specification: 'Open GitHub Research Suite' },
      ],
      correctionsTitle: 'Corrections',
      corrections: ['[Placeholder] Empirical regime tables withheld pending verified runs.'],
      insideTitle: 'Inside · Links',
      insideNote: 'Supply the Bear_Bull GitHub URL and manuscript in src/data/projects.ts.',
      secondEditionTitle: 'Second Edition',
      secondEdition: ['Multi-asset transaction cost stress suites and digest exports.'],
    },
    halftoneSeed: 'bear-bull',
    plateColor: 'yellow',
    imageCaption: 'Fig. 04 — BearBull 10s quantitative regime teaser (/images/projects/bear-bull/teaser.mp4).',
    about: 'Structured market-regime research and reproducible public GitHub experimentation.',
    facets: [
      { label: 'Overview', summary: 'Regime toolkit', detail: 'Auditable market-state analysis separated by stage.' },
      { label: 'Codebase', summary: 'GitHub suite', detail: 'Links and empirical metrics ready to attach.' },
    ],
    overview: [
      'Clean separation of feature transforms and regime labelling.',
      'Open-source workflow structured for repeatable verification.',
    ],
    stats: [
      { label: 'Focus', value: 'Regimes' },
      { label: 'Code', value: 'GitHub' },
      { label: 'Metrics', value: 'TBD' },
    ],
    mediaType: 'video',
    media: {
      src: '/images/projects/bear-bull/teaser.mp4',
      placeholderPath: '/images/projects/bear-bull/teaser.mp4',
      placeholderLabel: 'VIDEO · /images/projects/bear-bull/teaser.mp4',
      alt: 'Bear_Bull quantitative research 10s teaser video',
      aspectRatio: '16/9',
      tone: 'dark',
    },
    gallery: [
      {
        id: 'bear-bull-1',
        type: 'image',
        halftoneVariant: 'overview',
        caption: 'Plate 01 — Regime transitions (/public/images/projects/bear-bull/01.webp).',
        media: {
          src: '',
          placeholderPath: '/images/projects/bear-bull/01.webp',
          placeholderLabel: 'BEAR_BULL · PLATE 01',
          alt: 'Bear_Bull halftone gallery slot 01',
          aspectRatio: '16/10',
          tone: 'dark',
        },
      },
      {
        id: 'bear-bull-2',
        type: 'image',
        halftoneVariant: 'diagram',
        caption: 'Plate 02 — Walk-forward method (/public/images/projects/bear-bull/02.webp).',
        media: {
          src: '',
          placeholderPath: '/images/projects/bear-bull/02.webp',
          placeholderLabel: 'BEAR_BULL · PLATE 02',
          alt: 'Bear_Bull halftone gallery slot 02',
          aspectRatio: '16/10',
          tone: 'dark',
        },
      },
      {
        id: 'bear-bull-3',
        type: 'image',
        halftoneVariant: 'detail',
        caption: 'Plate 03 — Drawdown envelope (/public/images/projects/bear-bull/03.webp).',
        media: {
          src: '',
          placeholderPath: '/images/projects/bear-bull/03.webp',
          placeholderLabel: 'BEAR_BULL · PLATE 03',
          alt: 'Bear_Bull halftone gallery slot 03',
          aspectRatio: '16/10',
          tone: 'dark',
        },
      },
    ],
    links: {
      caseStudyHref: '/projects/bear-bull',
    },
  },
];
