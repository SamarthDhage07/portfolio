export interface StatChip {
  value: string;
  label: string;
}

export interface MediaSlotConfig {
  /** Leave empty ("") until you drop the real file into /public/images or /public/videos, then set e.g. "/images/portrait.webp". */
  src: string;
  /** Shown inside the empty placeholder box so you know which file and aspect ratio belongs here. */
  placeholderPath: string;
  placeholderLabel: string;
  alt: string;
  aspectRatio: '4/5' | '3/2' | '4/3' | '16/10' | '16/9' | '3/4' | '1/1';
  /** Editorial tonal palette used for the placeholder slot so grayscale-to-colour hover is visible immediately. */
  tone?: 'amber' | 'sage' | 'terracotta' | 'slate' | 'ochre' | 'plum';
}

export interface AchievementItem {
  id: string;
  title: string;
  year: string;
  description: string;
  label: string;
  media: MediaSlotConfig;
}

export interface ProjectItem {
  slug: string;
  title: string;
  /** Concise 2-line editorial description shown on the carousel card. */
  description: string;
  /** Optional extended case-study paragraphs shown on /projects/[slug]. */
  overview: string[];
  tags: string[];
  stats: StatChip[];
  actionLabel: string;
  actionHref: string;
  external?: boolean;
  mediaType: 'image' | 'video';
  media: MediaSlotConfig;
  poster?: string;
}

export interface HobbyPhoto {
  id: string;
  title: string;
  caption: string;
  media: MediaSlotConfig;
}

export interface HobbyVideo {
  id: string;
  title: string;
  caption: string;
  duration: string;
  /** Leave empty ("") until you drop the .mp4/.webm into /public/videos and set e.g. "/videos/hobby-01.mp4". */
  src: string;
  poster: string;
  placeholderPath: string;
  placeholderLabel: string;
  aspectRatio: '16/9' | '4/5' | '3/2';
  tone?: 'amber' | 'sage' | 'terracotta' | 'slate' | 'ochre' | 'plum';
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const siteContent = {
  meta: {
    siteTitle: 'Samarth Dhage — Frontend Developer & UI/UX Designer',
    description:
      'Personal portfolio of Samarth Dhage — Frontend developer and UI/UX designer based in Pune, India. Studying B.Tech Computer Science at VIT Pune and open to paid internships.',
    ownerName: 'Samarth Dhage',
    wordmark: 'SAMARTH',
  },

  /** Top bar & full-screen overlay menu items in exact order */
  nav: {
    homeLabel: 'Samarth Dhage — Home',
    brandText: 'Samarth',
    ctaLabel: 'Let’s talk',
    ctaHref: '/#contact',
    copyright: '©2026 Samarth Dhage',
    overlayTagline: 'Frontend developer & UI/UX designer',
    items: [
      { label: 'ABOUT', href: '/#about' },
      { label: 'WORK', href: '/#work' },
      { label: 'ACHIEVEMENTS', href: '/#achievements' },
      { label: 'HOBBY', href: '/#hobby' },
      { label: 'CONTACT', href: '/#contact' },
    ],
  },

  hero: {
    wordmark: 'SAMARTH',
    tagline: 'Frontend developer & UI/UX designer',
    intro:
      'Designing and engineering fast, editorial interfaces with sharp typography, tactile motion, and thoughtful user flows. Currently looking for a paid frontend or UI/UX internship.',
    marqueeItems: [
      { value: 'UI/UX', label: 'Interface & Interaction Design' },
      { value: 'Frontend', label: 'Responsive Web Engineering' },
      { value: 'Pune, IN', label: 'VIT Pune · B.Tech CS (2nd Year)' },
      { value: 'Motion', label: 'GSAP & Micro-interactions' },
      { value: 'Open', label: 'Seeking Paid Internship' },
      { value: 'Systems', label: 'Accessible Component Architecture' },
    ] satisfies StatChip[],
    backgroundImage: {
      src: '/images/hero-portrait.jpg',
      alt: 'Samarth Dhage evening street market portrait',
      width: 1376,
      height: 768,
    },
    revealImage: {
      src: '/images/hero-reveal.jpg',
      alt: 'Samarth Dhage smiling beside sunlit trees by a window',
      width: 1024,
      height: 571,
    },
    reel: {
      src: '',
      placeholderPath: '/videos/hero-reel.mp4',
      placeholderLabel: 'HERO SHOWREEL · DROP VIDEO OR STILLS',
      alt: 'Samarth Dhage interface and motion showreel preview',
      aspectRatio: '16/9',
      tone: 'terracotta',
    } satisfies MediaSlotConfig,
  },

  about: {
    eyebrow: 'About',
    headline: 'Crafting digital experiences where clarity meets character.',
    paragraphs: [
      'I’m Samarth Dhage, a 2nd-year B.Tech Computer Science student at VIT Pune who loves bridging visual design and clean frontend code. From prototyping typographic systems in Figma to shipping smooth, accessible web products, I care about every interaction.',
      'I’m currently looking for a paid frontend engineering or UI/UX design internship where I can contribute to real products, learn from experienced teams, and sweat the details.',
    ],
    facts: [
      { label: 'Based in', value: 'Pune, India' },
      { label: 'Studying', value: 'B.Tech Computer Science, VIT Pune (2nd year)' },
      { label: 'Focus', value: 'Frontend, UI/UX' },
      {
        label: 'Status',
        value: 'Looking for a paid internship · [PLACEHOLDER: Availability / preferred duration]',
      },
    ],
    portrait: {
      src: '/images/about-portrait.jpg',
      placeholderPath: '/images/portrait.webp',
      placeholderLabel: 'PORTRAIT · 4:5',
      alt: 'Samarth Dhage reading a book at a bookstore',
      aspectRatio: '4/5',
      tone: 'amber',
    } satisfies MediaSlotConfig,
    portraitCaption: 'Pune · 2026',
  },

  work: {
    eyebrow: 'Selected Work',
    headline: 'Projects built for clarity, speed, and real-world use.',
    dragCursorLabel: 'Drag',
    projects: [
      {
        slug: 'patient-tap',
        title: 'Patient-Tap',
        description:
          'An offline-first NFC emergency medical ID card and wristband that gives first responders instant access to critical health details when every second counts.',
        overview: [
          'Patient-Tap is designed around a straightforward reality: during a medical emergency, critical information like blood group, allergies, medications, and emergency contacts must be immediately accessible without relying on mobile data or unlocked phones.',
          'The product pairs a scannable NFC card and wearable wristband with a calm, high-contrast emergency profile interface engineered for rapid legibility under stress.',
          '[PLACEHOLDER: Add your specific design role, usability testing notes, and final outcome metrics here.]',
        ],
        tags: ['NFC', 'Offline-First', 'Emergency UX', 'Product Design'],
        stats: [
          { value: 'Offline', label: 'Works without network access' },
          { value: '< 1s', label: '[PLACEHOLDER: Instant tap target]' },
          { value: 'ID + Band', label: 'Dual physical form factors' },
        ],
        actionLabel: 'Case study',
        actionHref: '/projects/patient-tap',
        mediaType: 'image',
        media: {
          src: '',
          placeholderPath: '/images/work-patient-tap.webp',
          placeholderLabel: 'PATIENT-TAP · MOCKUP / PHOTO',
          alt: 'Patient-Tap NFC emergency medical ID card and wristband showcase',
          aspectRatio: '16/10',
          tone: 'terracotta',
        },
      },
      {
        slug: 'margadarshak',
        title: 'MargaDarshak',
        description:
          'A verified peer-mentorship web platform paired with an AI chatbot guiding students through engineering admissions across India.',
        overview: [
          'Navigating engineering entrance counseling, branch choices, and college cutoffs in India can be overwhelming. MargaDarshak brings verified senior peer mentors and an AI admissions assistant together in one focused web experience.',
          'Designed and structured to make complex admission timelines approachable, with verified mentor profiles, guided Q&A flows, and instant conversational assistance.',
          '[PLACEHOLDER: Add your tech stack, mentor count, or key UX breakthroughs here.]',
        ],
        tags: ['Web Platform', 'AI Chatbot', 'UI/UX', 'EdTech'],
        stats: [
          { value: 'Verified', label: 'Peer-mentorship network' },
          { value: 'AI Chat', label: '24/7 admissions guidance' },
          { value: '[TBD]', label: '[PLACEHOLDER: Key user metric]' },
        ],
        actionLabel: 'Case study',
        actionHref: '/projects/margadarshak',
        mediaType: 'image',
        media: {
          src: '',
          placeholderPath: '/images/work-margadarshak.webp',
          placeholderLabel: 'MARGADARSHAK · INTERFACE PREVIEW',
          alt: 'MargaDarshak verified peer-mentorship and AI chatbot web platform',
          aspectRatio: '16/10',
          tone: 'sage',
        },
      },
      {
        slug: 'bear-bull',
        title: 'Bear_Bull',
        description:
          '[PLACEHOLDER: 2-line description for Bear_Bull — research & GitHub project exploring market sentiment / financial workflows and clean data presentation.]',
        overview: [
          '[PLACEHOLDER: Replace with the real problem statement, research angle, and technical approach behind Bear_Bull.]',
          '[PLACEHOLDER: Summarize what you learned, key repository highlights, and UI/engineering decisions.]',
        ],
        tags: ['Research', 'GitHub', '[PLACEHOLDER: Stack]', 'Data UI'],
        stats: [
          { value: 'Open Source', label: 'GitHub research project' },
          { value: '[TBD]', label: '[PLACEHOLDER: Stars / commits / dataset]' },
          { value: '[TBD]', label: '[PLACEHOLDER: Core capability]' },
        ],
        actionLabel: 'Case study',
        actionHref: '/projects/bear-bull',
        mediaType: 'image',
        media: {
          src: '',
          placeholderPath: '/images/work-bear-bull.webp',
          placeholderLabel: 'BEAR_BULL · REPOSITORY / PREVIEW',
          alt: 'Bear_Bull research and GitHub project visual slot',
          aspectRatio: '16/10',
          tone: 'slate',
        },
      },
    ] satisfies ProjectItem[],
  },

  achievements: {
    eyebrow: 'Milestones & Recognition',
    headline: 'Achievements',
    intro:
      '[PLACEHOLDER: Short intro line — certificates, hackathons, papers, awards, and team milestones. Click any photo to open the full-size lightbox.]',
    items: [
      {
        id: 'achievement-1',
        title: '[PLACEHOLDER: Achievement Title 01]',
        year: '2026',
        description: '[PLACEHOLDER: One-line description of this hackathon, paper, or award.]',
        label: 'Hackathon',
        media: {
          src: '',
          placeholderPath: '/images/achievements/achievement-01.webp',
          placeholderLabel: 'ACHIEVEMENT 01 · CERTIFICATE / PHOTO',
          alt: '[PLACEHOLDER: Achievement 01 photo]',
          aspectRatio: '4/3',
          tone: 'amber',
        },
      },
      {
        id: 'achievement-2',
        title: '[PLACEHOLDER: Achievement Title 02]',
        year: '2025',
        description: '[PLACEHOLDER: One-line description of this publication, award, or event.]',
        label: 'Paper',
        media: {
          src: '',
          placeholderPath: '/images/achievements/achievement-02.webp',
          placeholderLabel: 'ACHIEVEMENT 02 · AWARD / TEAM PHOTO',
          alt: '[PLACEHOLDER: Achievement 02 photo]',
          aspectRatio: '4/3',
          tone: 'sage',
        },
      },
      {
        id: 'achievement-3',
        title: '[PLACEHOLDER: Achievement Title 03]',
        year: '2025',
        description: '[PLACEHOLDER: One-line description of this recognition or competition.]',
        label: 'Award',
        media: {
          src: '',
          placeholderPath: '/images/achievements/achievement-03.webp',
          placeholderLabel: 'ACHIEVEMENT 03 · EVENT / CERTIFICATE',
          alt: '[PLACEHOLDER: Achievement 03 photo]',
          aspectRatio: '4/3',
          tone: 'terracotta',
        },
      },
    ] satisfies AchievementItem[],
  },

  hobby: {
    eyebrow: 'Hobby & Visual Journal',
    headline: 'Frames, motion studies, and observations away from the IDE.',
    intro:
      'A personal archive of photography and short motion clips. Monochrome at rest—hover (or tap on touch devices) to reveal true colour; click any video tile to view full size.',
    photos: [
      {
        id: 'photo-1',
        title: '[PLACEHOLDER: Frame 01]',
        caption: '[PLACEHOLDER: Location / camera note — e.g., Pune monsoon light]',
        media: {
          src: '',
          placeholderPath: '/images/hobby-01.webp',
          placeholderLabel: 'PHOTO 01 · 4:5',
          alt: 'Hobby photography slot 01',
          aspectRatio: '4/5',
          tone: 'amber',
        },
      },
      {
        id: 'photo-2',
        title: '[PLACEHOLDER: Frame 02]',
        caption: '[PLACEHOLDER: Caption — street / architecture study]',
        media: {
          src: '',
          placeholderPath: '/images/hobby-02.webp',
          placeholderLabel: 'PHOTO 02 · 3:2',
          alt: 'Hobby photography slot 02',
          aspectRatio: '3/2',
          tone: 'sage',
        },
      },
      {
        id: 'photo-3',
        title: '[PLACEHOLDER: Frame 03]',
        caption: '[PLACEHOLDER: Caption — portrait / candid moment]',
        media: {
          src: '',
          placeholderPath: '/images/hobby-03.webp',
          placeholderLabel: 'PHOTO 03 · 4:5',
          alt: 'Hobby photography slot 03',
          aspectRatio: '4/5',
          tone: 'terracotta',
        },
      },
      {
        id: 'photo-4',
        title: '[PLACEHOLDER: Frame 04]',
        caption: '[PLACEHOLDER: Caption — minimal texture or light]',
        media: {
          src: '',
          placeholderPath: '/images/hobby-04.webp',
          placeholderLabel: 'PHOTO 04 · 3:2',
          alt: 'Hobby photography slot 04',
          aspectRatio: '3/2',
          tone: 'ochre',
        },
      },
      {
        id: 'photo-5',
        title: '[PLACEHOLDER: Frame 05]',
        caption: '[PLACEHOLDER: Caption — campus / late-night desk]',
        media: {
          src: '',
          placeholderPath: '/images/hobby-05.webp',
          placeholderLabel: 'PHOTO 05 · 4:5',
          alt: 'Hobby photography slot 05',
          aspectRatio: '4/5',
          tone: 'slate',
        },
      },
      {
        id: 'photo-6',
        title: '[PLACEHOLDER: Frame 06]',
        caption: '[PLACEHOLDER: Caption — weekend trail or travel]',
        media: {
          src: '',
          placeholderPath: '/images/hobby-06.webp',
          placeholderLabel: 'PHOTO 06 · 3:2',
          alt: 'Hobby photography slot 06',
          aspectRatio: '3/2',
          tone: 'plum',
        },
      },
    ] satisfies HobbyPhoto[],
    videos: [
      {
        id: 'video-1',
        title: '[PLACEHOLDER: Motion Reel 01]',
        caption: '[PLACEHOLDER: Hover to play muted preview · Click for full size]',
        duration: '0:12',
        src: '',
        poster: '',
        placeholderPath: '/videos/hobby-01.mp4',
        placeholderLabel: 'VIDEO 01 · 16:9',
        aspectRatio: '16/9',
        tone: 'terracotta',
      },
      {
        id: 'video-2',
        title: '[PLACEHOLDER: Motion Reel 02]',
        caption: '[PLACEHOLDER: Short visual clip / UI prototype capture]',
        duration: '0:08',
        src: '',
        poster: '',
        placeholderPath: '/videos/hobby-02.mp4',
        placeholderLabel: 'VIDEO 02 · 16:9',
        aspectRatio: '16/9',
        tone: 'sage',
      },
      {
        id: 'video-3',
        title: '[PLACEHOLDER: Motion Reel 03]',
        caption: '[PLACEHOLDER: Handheld / behind-the-scenes clip]',
        duration: '0:15',
        src: '',
        poster: '',
        placeholderPath: '/videos/hobby-03.mp4',
        placeholderLabel: 'VIDEO 03 · 16:9',
        aspectRatio: '16/9',
        tone: 'amber',
      },
    ] satisfies HobbyVideo[],
  },

  faq: {
    headline: 'Quick questions',
    visual: {
      src: '',
      placeholderPath: '/images/workspace.webp',
      placeholderLabel: 'DESK / WORKSPACE · 3:4',
      alt: 'Samarth Dhage workspace visual slot',
      aspectRatio: '3/4',
      tone: 'ochre',
    } satisfies MediaSlotConfig,
    items: [
      {
        question: 'What kind of internship is Samarth looking for?',
        answer:
          'A paid Frontend Engineering, UI/UX Design, or Product Design Engineering internship (remote, hybrid, or in-person in Pune/India) where I can ship user-facing features and craft polished interfaces.',
      },
      {
        question: 'What tools and technologies do you work with most?',
        answer:
          '[PLACEHOLDER: Update with your exact stack — e.g., TypeScript, React / Next.js, Astro, Tailwind CSS, GSAP, Figma, Git/GitHub, and modern responsive accessibility standards.]',
      },
      {
        question: 'How do you balance design and engineering?',
        answer:
          'I prototype directly with typography, spacing, and motion constraints in mind so nothing gets lost between Figma and production CSS/JS. Good performance and keyboard accessibility are part of the design.',
      },
      {
        question: 'Can you share more details or live demos of your projects?',
        answer:
          '[PLACEHOLDER: Yes—reach out via email or LinkedIn for live walkthroughs, repositories, and Figma files for Patient-Tap, MargaDarshak, and Bear_Bull.]',
      },
    ] satisfies FaqItem[],
  },

  contact: {
    eyebrow: 'Contact',
    headline: 'Let’s talk',
    subcopy:
      'Open to paid frontend and UI/UX internships, freelance collaborations, and interesting engineering conversations.',
    ctaLabel: 'Send an email',
    email: 'samarth.dhage@example.com', // [PLACEHOLDER]
    emailDisplay: '[PLACEHOLDER: samarth.dhage@example.com]',
    socials: [
      { label: 'LinkedIn', href: 'https://linkedin.com/in/PLACEHOLDER-samarth-dhage' },
      { label: 'GitHub', href: 'https://github.com/PLACEHOLDER-samarth-dhage' },
      { label: 'Instagram', href: 'https://instagram.com/PLACEHOLDER-samarth-dhage' },
    ],
    footerNote:
      'Thank you for exploring my portfolio. If you’re hiring for a paid internship or want to collaborate on a sharp web experience, let’s connect.',
  },
};
