/**
 * The single source of truth for the Projects section.
 *
 * To add a project: append an entry here. The title, the tech tags, the
 * highlights and — where one is drawn — the architecture diagram are all
 * rendered from this array.
 *
 * Two projects are *featured*: they carry a `diagram` and are laid out large,
 * with the live architecture diagram beside the prose. The rest are listed in
 * the index below them, as compact entries.
 */

export type Accent = 'cyan' | 'violet' | 'amber';

export type DiagramMeta = {
  /** Alt text for the diagram. */
  alt: string;
  /** Short caption under the diagram. */
  caption: string;
  /** Key into the diagram specs in src/diagrams/specs.ts. */
  spec: string;
};

export type Project = {
  /** Stable slug, also used as the diagram filename. */
  slug: string;
  title: string;
  /** One line under the title. */
  summary: string;
  /** Accent used for the card border and the tag chips. */
  accent: Accent;
  tech: string[];
  /** The 2-3 strongest points, taken from the CV. */
  highlights: string[];
  github: string;
  /** Live demo, only where one exists. */
  demo?: string;
  /** Present only where an architecture diagram is rendered. */
  diagram?: DiagramMeta;
  /** Short label for the index entry, e.g. 'Full-stack · MERN'. */
  kind?: string;
};

export const projects: Project[] = [
  {
    slug: 'banking-microservices',
    title: 'Banking Microservices Platform',
    summary:
      'Event-driven core banking: 11 services, Kafka, Saga compensation and a double-entry ledger.',
    accent: 'cyan',
    tech: ['Java 17', 'Spring Boot', 'Spring Cloud', 'Kafka', 'Eureka', 'Redis', 'PostgreSQL'],
    highlights: [
      'Built 11 microservices (gateway, identity, ledger, transfer, fee, OTP, notification, discovery, event bus, account, web UI) with Eureka routing and a Kafka topology of 22 topics with auto-create disabled.',
      'Prevented lost or double-applied events with a transactional outbox and idempotent consumers, plus a Saga orchestrator driving 16-state transfers and compensating reversals so failed transfers never leave money in limbo.',
      'Secured the platform with gateway-level JWT validation, BCrypt hashing, AES-GCM encrypted OTPs, Redis rate limiting, per-topic dead-letter queues, and a zero-trust boundary blocking all internal routes.',
    ],
    github: 'https://github.com/yamin-2001/banking-microservices',
    kind: 'Event-driven banking · Java, Kafka',
    diagram: {
      alt: 'Animated architecture diagram of the banking platform: a browser front end calls the API gateway, which routes three prefixes — auth, accounts and transfers — to the user, account and fund-transfer services. The fund-transfer saga then drives the rest over Kafka: core-banking writes the ledger, charge-fee prices the transfer, otp-service issues the code and notification sends the e-mail. Postgres and Redis hold the state, and Eureka, the event bus and the Grafana stack sit alongside.',
      caption:
        'The gateway routes three prefixes; everything else — the ledger, the fee, the OTP — is a command on Kafka, driven by the saga in fund-transfer-service.',
      spec: 'banking',
    },
  },
  {
    slug: 'testimonial-platform',
    title: 'Testimonial SaaS',
    summary:
      'Multi-tenant testimonial collection: shareable pages, guest submissions and an owner inbox.',
    accent: 'violet',
    tech: ['Java 21', 'Spring Boot 4.1', 'Next.js', 'PostgreSQL', 'Flyway', 'Stripe'],
    highlights: [
      'Built a multi-tenant SaaS where users create shareable collection pages, guests submit testimonials without an account, and owners curate an inbox, with a vanilla-JS embed widget needing no React.',
      'Wrote 269 backend tests plus 67 browser end-to-end tests, and a Flyway migration with a trigram index that keeps inbox queries fast as data scales.',
      'Enforced plan entitlements at the backend layer with Stripe billing, signature-verified, event-ID-idempotent webhooks, and Cloudflare Turnstile bot protection.',
    ],
    github: 'https://github.com/yamin-2001/testimonial-platform',
    kind: 'Multi-tenant SaaS · Java, Next.js',
    diagram: {
      alt: 'Animated architecture diagram of the testimonial SaaS: a guest, an owner and a customer site embedding the widget all reach the Next.js app, whose rewrite proxies /api to a Spring Boot modular monolith. The API fans out to six packages — auth, spaces, testimonials, embed, billing and analytics — backed by one PostgreSQL database, with Stripe, Cloudflare Turnstile and Bucket4j alongside.',
      caption:
        'Three entry points, one Next.js origin, and the rewrite that proxies /api to a modular monolith of six feature packages.',
      spec: 'testimonial',
    },
  },
  {
    slug: 'ekyc-platform',
    title: 'eKYC Platform',
    summary:
      'Multi-tenant e-KYC for Bangladeshi banks: a bank onboards as configuration, and its customers verify on their own phones.',
    accent: 'amber',
    tech: [
      'Java 21',
      'Spring Boot',
      'React 19',
      'TypeScript',
      'PostgreSQL',
      'Apache Kafka',
      'AWS Rekognition',
      'Tesseract OCR',
    ],
    highlights: [
      'Own the async worker and the browser app of a five-repository platform — eight capability modules (document, OCR, face, screening, risk, notification, webhook, audit) across 184 Java files, and a React front end of 206 TypeScript files carrying the whole customer journey in Bangla and English.',
      'Built the parts a bank has to be able to trust: HMAC-SHA256 webhook verdicts signed over the raw bytes with a fixed 1m/5m/30m/2h/12h retry schedule and a dead-letter hop, a hash-chained audit trail, and a screening rule that a list hit routes to human review — barred from auto-rejecting by a database CHECK constraint, with every skip recorded rather than omitted.',
      'Backed by 869 backend tests including 31 integration suites, 1,017 frontend unit tests and 60 Playwright end-to-end tests, plus a CI check that fails the build when the browser and server capture-quality thresholds drift apart.',
    ],
    github: 'https://github.com/Md-Jahid-Hasan-10/ekyc-worker',
    kind: 'Multi-tenant e-KYC · Java, React',
    diagram: {
      alt: 'Animated architecture diagram of the eKYC platform: a customer phone and the React web app capture the journey behind nginx, the API writes to PostgreSQL, and an outbox relay publishes to Kafka. The worker consumes two of those topics into eight capability modules — document, OCR, face, screening, risk, notification, webhook and audit — which call AWS Rekognition, Tesseract, AWS KMS, a PEP and sanctions provider, Amazon SES and SSL Wireless SMS, and deliver a signed verdict to the bank.',
      caption:
        'Capture behind a proxy, an outbox relay onto Kafka, and the eight worker capabilities calling their providers — ending in a signed verdict for the bank.',
      spec: 'ekyc',
    },
  },
  {
    slug: 'cp-platform',
    title: 'CPLab',
    summary:
      'Competitive programming trainer that syncs Codeforces history and recommends unsolved problems.',
    accent: 'amber',
    tech: ['React', 'Vite', 'Express', 'MongoDB', 'Tailwind CSS'],
    highlights: [
      'Engineered a full-stack training platform integrating the Codeforces API, tracking across 11,000+ problems with paginated history sync handling 20,000+ submissions per user.',
      'Secured the platform with JWT, HttpOnly cookies, bcrypt and NoSQL-injection-safe validation, and built a multi-strategy recommendation engine (upsolve, stretch, random) via MongoDB aggregation.',
      'Backed by 41 integration tests against a live MongoDB instance and 4 headless-Chrome end-to-end scripts, with rate-limited auth endpoints.',
    ],
    github: 'https://github.com/yamin-2001/cp-platform',
    kind: 'Full-stack trainer · React, Express',
  },
  {
    slug: 'securebank-labs',
    title: 'SecureBank Labs',
    summary:
      'A deliberately vulnerable banking app with 25 OWASP Top 10 labs and a verdict harness.',
    accent: 'cyan',
    tech: ['Java 21', 'Spring Boot 4.1', 'PostgreSQL', 'React', 'Tailwind CSS', 'Python'],
    highlights: [
      'Built 25 vulnerable-by-design labs spanning A01 to A10, each reproducing a real OWASP Top 10 weakness in a banking domain.',
      'Wrote a Python harness that fires a real exploit at the running API and judges the HTTP response alone, returning vulnerable, fixed or inconclusive without ever reading the source.',
      'Added an isolation matrix that applies one fix at a time and asserts exactly one verdict flips, so each lab is independently provable.',
    ],
    github: 'https://github.com/yamin-2001/securebank-labs',
    kind: 'Security labs · Java, Python',
  },
  {
    slug: 'expensetracker',
    title: 'ExpenseTracker',
    summary: 'Full-stack expense tracker with JWT auth, category tagging and a financial summary.',
    accent: 'violet',
    tech: ['React', 'Vite', 'Express', 'MongoDB', 'Tailwind CSS'],
    highlights: [
      'Built a full-stack MERN app where users register, log in and track income and expenses against owner-scoped categories.',
      'Protected every route with JWT bearer middleware that re-checks ownership on update and delete, so one user can never touch another user’s records.',
      'Deployed the frontend to Vercel and the API to Render, with the summary endpoint aggregating totals by category.',
    ],
    github: 'https://github.com/yamin-2001/ExpenseTracker',
    demo: 'https://expense-tracker-cyan-omega-70.vercel.app/',
    kind: 'Full-stack MERN · React, Express',
  },
];

/** The projects that carry an architecture diagram, in order. */
export const featuredProjects = projects.filter((p) => p.diagram);

/** The projects listed in the compact index below the featured ones. */
export const otherProjects = projects.filter((p) => !p.diagram);
