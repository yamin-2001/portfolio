/**
 * The single source of truth for the Projects section.
 *
 * To add a project: append an entry here. The card, the tech tags, the
 * highlights and the architecture diagram are all rendered from this array.
 */

export type Project = {
  /** Stable slug, also used as the diagram filename. */
  slug: string;
  title: string;
  /** One line under the title. */
  summary: string;
  /** Accent used for the card border and the tag chips. */
  accent: 'cyan' | 'violet' | 'amber';
  tech: string[];
  /** The 2-3 strongest points, taken from the CV. */
  highlights: string[];
  github: string;
  /** Live demo, only where one exists. */
  demo?: string;
  /** Alt text for the architecture diagram. */
  diagramAlt: string;
  /** Short caption under the diagram. */
  diagramCaption: string;
};

export const projects: Project[] = [
  {
    slug: 'banking-microservices',
    title: 'Banking Microservices Platform',
    summary:
      'Event-driven core banking: 11 services, Kafka, Saga compensation and a double-entry ledger.',
    accent: 'cyan',
    tech: [
      'Java 17',
      'Spring Boot',
      'Spring Cloud',
      'Kafka',
      'Eureka',
      'Redis',
      'PostgreSQL',
    ],
    highlights: [
      'Built 11 microservices (gateway, identity, ledger, transfer, fee, OTP, notification, discovery, event bus, account, web UI) with Eureka routing and a Kafka topology of 22 topics with auto-create disabled.',
      'Prevented lost or double-applied events with a transactional outbox and idempotent consumers, plus a Saga orchestrator driving 16-state transfers and compensating reversals so failed transfers never leave money in limbo.',
      'Secured the platform with gateway-level JWT validation, BCrypt hashing, AES-GCM encrypted OTPs, Redis rate limiting, per-topic dead-letter queues, and a zero-trust boundary blocking all internal routes.',
    ],
    github: 'https://github.com/yamin-2001/banking-microservices',
    diagramAlt:
      'Animated architecture diagram of the banking platform: a client reaches an API Gateway, which fans out to seven service boxes; services connect to Redis, PostgreSQL and Kafka, and Kafka connects to a Saga and outbox box.',
    diagramCaption:
      'Gateway fan-out over Eureka routing, service-to-store access, and the Kafka path into the Saga orchestrator.',
  },
  {
    slug: 'testimonial-platform',
    title: 'Testimonial SaaS',
    summary:
      'Multi-tenant testimonial collection: shareable pages, guest submissions and an owner inbox.',
    accent: 'violet',
    tech: [
      'Java 21',
      'Spring Boot 4.1',
      'Next.js',
      'PostgreSQL',
      'Flyway',
      'Stripe',
    ],
    highlights: [
      'Built a multi-tenant SaaS where users create shareable collection pages, guests submit testimonials without an account, and owners curate an inbox, with a vanilla-JS embed widget needing no React.',
      'Wrote 269 backend tests plus 67 browser end-to-end tests, and a Flyway migration with a trigram index that keeps inbox queries fast as data scales.',
      'Enforced plan entitlements at the backend layer with Stripe billing, signature-verified, event-ID-idempotent webhooks, and Cloudflare Turnstile bot protection.',
    ],
    github: 'https://github.com/yamin-2001/testimonial-platform',
    diagramAlt:
      'Animated architecture diagram of the testimonial SaaS: guests, an embed widget and an owner reach a Next.js app, which proxies to a Spring Boot API that fans out to auth, spaces, inbox and billing modules backed by PostgreSQL, with Stripe, Turnstile and SMTP alongside.',
    diagramCaption:
      'Guest and owner entry points, the single-origin API proxy, and the module fan-out over one shared route.',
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
    diagramAlt:
      'Animated architecture diagram of CPLab: a learner reaches a React app, which proxies to an Express API that fans out to auth, Codeforces sync, recommendation and practice-set modules backed by MongoDB, with outbound arrows to the Codeforces API.',
    diagramCaption:
      'Module fan-out, plus the two outbound Codeforces pulls for submission history and the problem bank.',
  },
  {
    slug: 'securebank-labs',
    title: 'SecureBank Labs',
    summary:
      'A deliberately vulnerable banking app with 25 OWASP Top 10 labs and a verdict harness.',
    accent: 'cyan',
    tech: [
      'Java 21',
      'Spring Boot 4.1',
      'PostgreSQL',
      'React',
      'Tailwind CSS',
      'Python',
    ],
    highlights: [
      'Built 25 vulnerable-by-design labs spanning A01 to A10, each reproducing a real OWASP Top 10 weakness in a banking domain.',
      'Wrote a Python harness that fires a real exploit at the running API and judges the HTTP response alone, returning vulnerable, fixed or inconclusive without ever reading the source.',
      'Added an isolation matrix that applies one fix at a time and asserts exactly one verdict flips, so each lab is independently provable.',
    ],
    github: 'https://github.com/yamin-2001/securebank-labs',
    diagramAlt:
      'Animated architecture diagram of the OWASP lab: a browser reaches a React app, which proxies to a Spring Boot API that fans out to lab modules grouped by OWASP category; a Python harness sends exploits to the same API and judges the response.',
    diagramCaption:
      'The lab modules grouped by OWASP category, and the Python harness that judges each exploit by HTTP response alone.',
  },
  {
    slug: 'expensetracker',
    title: 'ExpenseTracker',
    summary:
      'Full-stack expense tracker with JWT auth, category tagging and a financial summary.',
    accent: 'violet',
    tech: ['React', 'Vite', 'Express', 'MongoDB', 'Tailwind CSS'],
    highlights: [
      'Built a full-stack MERN app where users register, log in and track income and expenses against owner-scoped categories.',
      'Protected every route with JWT bearer middleware that re-checks ownership on update and delete, so one user can never touch another user’s records.',
      'Deployed the frontend to Vercel and the API to Render, with the summary endpoint aggregating totals by category.',
    ],
    github: 'https://github.com/yamin-2001/ExpenseTracker',
    demo: 'https://expense-tracker-cyan-omega-70.vercel.app/',
    diagramAlt:
      'Animated architecture diagram of the expense tracker: a browser loads a static app from Vercel, which calls an Express API with a bearer JWT, and the API reads and writes MongoDB.',
    diagramCaption:
      'The deployed path: static app on Vercel, API on Render, records in MongoDB.',
  },
];
