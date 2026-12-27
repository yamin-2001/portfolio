import type { DiagramSpec } from './types';

/**
 * The three architecture diagrams, as data.
 *
 * Every box, port, topic and figure here was read out of the project's own
 * source — the READMEs, the `application.yml` files, the Kafka container
 * configs and the migration scripts. Nothing is invented, and nothing is
 * carried over from an earlier drawing that was wrong.
 *
 * The three deliberately use different grammars, because the three systems
 * are different shapes:
 *
 * - **banking** is a *command bus*. The gateway routes three prefixes to three
 *   services, and everything else — the ledger, the fee policy, the OTP — is
 *   reached only by a command on Kafka. That is the whole point of the design,
 *   and it is what the previous drawing got backwards.
 * - **testimonial** is a *layered stack* with one proxy hop in the middle: the
 *   browser never talks to Spring Boot, it talks to Next.js, which rewrites
 *   `/api/*`.
 * - **ekyc** is a *worker behind an outbox*. The API writes, a relay publishes,
 *   and exactly two consumers read the bus.
 *
 * The canvas is 1280 units wide rather than 900. Rendered size is
 * `fontSize * panelWidth / viewBoxWidth`, so a wider canvas with
 * proportionally wider type is the only way to get legible text out of the
 * same amount of content.
 */

export const bankingSpec: DiagramSpec = {
  id: 'banking',
  title: 'Banking Microservices Platform',
  subtitle: 'Spring Boot 3.5 · Java 17 · Eureka · Kafka · PostgreSQL · Redis',
  viewBox: '0 0 1280 830',
  width: 1280,
  height: 830,
  legend: [
    { kind: 'service', label: 'sync / HTTP' },
    { kind: 'queue', label: 'async / event' },
    { kind: 'store', label: 'data store' },
  ],
  footer:
    '11 services · 22 Kafka topics (11 + 11 .DLT) · transactional outbox · core-banking is the only balance writer',
  nodes: [
    // The front door.
    {
      id: 'webui',
      label: 'banking-web-ui',
      sub: ':3000 · vanilla JS',
      kind: 'client',
      x: 40,
      y: 130,
      w: 150,
      h: 64,
    },
    {
      id: 'gateway',
      label: 'api-gateway',
      sub: ':8080 · JWT · limits',
      kind: 'service',
      x: 230,
      y: 130,
      w: 170,
      h: 64,
    },

    // The three services the gateway actually routes to. Its route table is
    // /api/auth/**, /api/accounts/** and /api/transfers/** — and nothing else,
    // which is why the other four are not reachable from here at all.
    {
      id: 'user',
      label: 'user-service',
      sub: ':8083 · user_db',
      kind: 'service',
      x: 540,
      y: 130,
      w: 180,
      h: 60,
    },
    {
      id: 'account',
      label: 'account-service',
      sub: ':8081 · account_db',
      kind: 'service',
      x: 540,
      y: 220,
      w: 180,
      h: 60,
    },
    {
      id: 'transfer',
      label: 'fund-transfer',
      sub: ':8082 · saga engine',
      kind: 'service',
      x: 540,
      y: 310,
      w: 180,
      h: 60,
    },

    // The bus.
    {
      id: 'kafka',
      label: 'Kafka',
      sub: ':9092 · 22 topics',
      kind: 'queue',
      x: 830,
      y: 220,
      w: 150,
      h: 64,
    },

    // The four services that are only ever reached by a command on the bus.
    // The topic is on the box rather than on the connector, because a connector
    // label wide enough to say `cbs.commands` does not fit in the gap.
    {
      id: 'core',
      label: 'core-banking',
      sub: ':8084 · cbs.commands',
      kind: 'service',
      x: 1060,
      y: 130,
      w: 180,
      h: 60,
    },
    {
      id: 'fee',
      label: 'charge-fee',
      sub: ':8085 · fee.commands',
      kind: 'service',
      x: 1060,
      y: 220,
      w: 180,
      h: 60,
    },
    {
      id: 'otp',
      label: 'otp-service',
      sub: ':8086 · otp.commands',
      kind: 'service',
      x: 1060,
      y: 310,
      w: 180,
      h: 60,
    },
    {
      id: 'notif',
      label: 'notification',
      sub: ':8087 · events',
      kind: 'service',
      x: 1060,
      y: 400,
      w: 180,
      h: 60,
    },

    // The stores.
    {
      id: 'postgres',
      label: 'PostgreSQL 16',
      sub: ':5433 · 5 databases',
      kind: 'store',
      x: 830,
      y: 400,
      w: 150,
      h: 64,
    },
    {
      id: 'redis',
      label: 'Redis 7',
      sub: ':6379 · OTP state',
      kind: 'store',
      x: 830,
      y: 520,
      w: 150,
      h: 64,
    },

    // The platform. None of it is on the request path, so it gets no arrows —
    // a group box says what it is instead of inventing a call nobody makes.
    {
      id: 'eureka',
      label: 'discovery',
      sub: ':8761 · Eureka',
      kind: 'external',
      x: 40,
      y: 700,
      w: 150,
      h: 60,
    },
    {
      id: 'eventbus',
      label: 'event-bus',
      sub: ':8090 · topic catalog',
      kind: 'external',
      x: 230,
      y: 700,
      w: 170,
      h: 60,
    },
    {
      id: 'grafana',
      label: 'Grafana',
      sub: ':3001 · dashboards',
      kind: 'external',
      x: 540,
      y: 700,
      w: 180,
      h: 60,
    },
    {
      id: 'tempo',
      label: 'Tempo',
      sub: ':3200 · traces',
      kind: 'external',
      x: 830,
      y: 700,
      w: 150,
      h: 60,
    },
  ],
  groups: [{ label: 'platform — not on the request path', x: 24, y: 656, w: 972, h: 124 }],
  edges: [
    { from: 'webui', to: 'gateway', label: 'JWT', kind: 'sync', order: 0 },

    // The three prefixes the gateway routes. The label is the prefix, not the
    // service, because the prefix is the thing the gateway decides on. Each
    // sits in the gap to the right of the trunk and just above its own run,
    // which is the only place the three do not sit on a line.
    { from: 'gateway', to: 'user', label: 'auth', kind: 'sync', order: 1, labelAt: [505, 154] },
    {
      from: 'gateway',
      to: 'account',
      label: 'accounts',
      kind: 'sync',
      order: 2,
      labelAt: [505, 244],
    },
    {
      from: 'gateway',
      to: 'transfer',
      label: 'transfers',
      kind: 'sync',
      order: 3,
      labelAt: [505, 328],
    },

    // The gateway keeps its rate-limit counters in Redis. Routed by hand: the
    // automatic elbow would run straight down the service column.
    {
      from: 'gateway',
      to: 'redis',
      label: 'rate limit',
      kind: 'store',
      order: 4,
      path: [
        [315, 194],
        [315, 620],
        [905, 620],
        [905, 584],
      ],
      labelAt: [600, 614],
    },

    // The saga. fund-transfer-service is the orchestrator, and every step is a
    // command on the bus with its answer as a fact. The label sits below the
    // elbow rather than on it: the three database runs come down the same gap,
    // and a label at the elbow has one of them drawn through it.
    {
      from: 'transfer',
      to: 'kafka',
      label: 'saga',
      kind: 'async',
      order: 5,
      bend: 800,
      labelAt: [818, 358],
    },

    // The step the previous drawing left out entirely: the ledger is what moves
    // the money, and it is reached only by cbs.commands.
    { from: 'kafka', to: 'core', kind: 'async', order: 6 },
    { from: 'kafka', to: 'fee', kind: 'async', order: 7 },
    { from: 'kafka', to: 'otp', kind: 'async', order: 8 },
    { from: 'kafka', to: 'notif', kind: 'async', order: 9 },

    // The answer comes back over the top, so it does not have to share a
    // vertical run with the four commands going out.
    {
      from: 'core',
      to: 'kafka',
      label: 'cbs.events',
      kind: 'async',
      order: 10,
      path: [
        [1240, 160],
        [1266, 160],
        [1266, 104],
        [905, 104],
        [905, 220],
      ],
      labelAt: [1100, 98],
    },

    // Each of the three gateway-routed services owns a database in the one
    // Postgres instance. Hand-laid so the three runs down the gap are distinct
    // rather than drawn on top of each other.
    {
      from: 'user',
      to: 'postgres',
      kind: 'store',
      order: 11,
      path: [
        [720, 160],
        [790, 160],
        [790, 420],
        [830, 420],
      ],
    },
    {
      from: 'account',
      to: 'postgres',
      kind: 'store',
      order: 12,
      path: [
        [720, 250],
        [775, 250],
        [775, 432],
        [830, 432],
      ],
    },
    {
      from: 'transfer',
      to: 'postgres',
      kind: 'store',
      order: 13,
      path: [
        [720, 340],
        [760, 340],
        [760, 444],
        [830, 444],
      ],
    },

    // OTP state lives in Redis and nowhere else — the service has no database.
    {
      from: 'otp',
      to: 'redis',
      kind: 'store',
      order: 14,
      path: [
        [1240, 340],
        [1266, 340],
        [1266, 552],
        [980, 552],
      ],
    },
  ],
};

export const testimonialSpec: DiagramSpec = {
  id: 'testimonial',
  title: 'Testimonial SaaS',
  subtitle: 'Java 21 · Spring Boot 4.1 · Next.js 16 · PostgreSQL 17 · Flyway · Stripe',
  viewBox: '0 0 1280 640',
  width: 1280,
  height: 640,
  legend: [
    { kind: 'service', label: 'sync / HTTP' },
    { kind: 'queue', label: 'async / event' },
    { kind: 'store', label: 'data store' },
  ],
  footer:
    'multi-tenant · 269 backend tests · 67 Playwright E2E · trigram-indexed inbox · Bucket4j per-IP · Turnstile',
  nodes: [
    // The three ways in.
    {
      id: 'guest',
      label: 'Guest',
      sub: 'no account needed',
      kind: 'client',
      x: 40,
      y: 150,
      w: 160,
      h: 60,
    },
    {
      id: 'owner',
      label: 'Owner',
      sub: 'signs in · dashboard',
      kind: 'client',
      x: 40,
      y: 240,
      w: 160,
      h: 60,
    },
    {
      id: 'host',
      label: 'Customer site',
      sub: 'embeds the widget',
      kind: 'client',
      x: 40,
      y: 330,
      w: 160,
      h: 60,
    },

    // The web tier, and the rewrite that makes the whole thing one origin.
    {
      id: 'next',
      label: 'Next.js 16',
      sub: 'dashboard · inbox',
      kind: 'service',
      x: 280,
      y: 170,
      w: 160,
      h: 64,
    },
    {
      id: 'embedjs',
      label: 'embed.js',
      sub: 'vanilla JS · no React',
      kind: 'service',
      x: 280,
      y: 270,
      w: 160,
      h: 60,
    },
    {
      id: 'rewrite',
      label: 'next.config',
      sub: '/api/* → Spring Boot',
      kind: 'service',
      x: 280,
      y: 400,
      w: 160,
      h: 60,
    },

    // The API.
    {
      id: 'api',
      label: 'Spring Boot API',
      sub: 'modular monolith',
      kind: 'service',
      x: 545,
      y: 170,
      w: 160,
      h: 64,
    },
    {
      id: 'smtp',
      label: 'SMTP mail',
      sub: 'auth + Stripe mail',
      kind: 'external',
      x: 545,
      y: 400,
      w: 160,
      h: 60,
    },

    // The modules, packaged by feature. There is no "Inbox" package — the inbox
    // is `testimonials/web/InboxController` inside the testimonials module,
    // which is why the box is named for the package and not for the screen.
    {
      id: 'auth',
      label: 'auth',
      sub: 'JWT · OAuth2',
      kind: 'service',
      x: 790,
      y: 130,
      w: 150,
      h: 60,
    },
    {
      id: 'spaces',
      label: 'spaces',
      sub: 'slug · theme',
      kind: 'service',
      x: 790,
      y: 200,
      w: 150,
      h: 60,
    },
    {
      id: 'testimonials',
      label: 'testimonials',
      sub: 'submit · inbox',
      kind: 'service',
      x: 790,
      y: 270,
      w: 150,
      h: 60,
    },
    {
      id: 'embed',
      label: 'embed',
      sub: 'public content',
      kind: 'service',
      x: 790,
      y: 340,
      w: 150,
      h: 60,
    },
    {
      id: 'billing',
      label: 'billing',
      sub: 'Stripe · plans',
      kind: 'service',
      x: 790,
      y: 410,
      w: 150,
      h: 60,
    },
    {
      id: 'analytics',
      label: 'analytics',
      sub: 'aggregates',
      kind: 'service',
      x: 790,
      y: 480,
      w: 150,
      h: 60,
    },

    // The stores and the third parties.
    {
      id: 'postgres',
      label: 'PostgreSQL 17',
      sub: 'Flyway · trigram index',
      kind: 'store',
      x: 1050,
      y: 170,
      w: 180,
      h: 64,
    },
    {
      id: 'stripe',
      label: 'Stripe',
      sub: 'checkout · webhooks',
      kind: 'external',
      x: 1050,
      y: 280,
      w: 180,
      h: 60,
    },
    {
      id: 'turnstile',
      label: 'Turnstile',
      sub: 'Cloudflare · bot check',
      kind: 'external',
      x: 1050,
      y: 370,
      w: 180,
      h: 60,
    },
    {
      id: 'ratelimit',
      label: 'Bucket4j',
      sub: 'per-IP · in process',
      kind: 'store',
      x: 1050,
      y: 460,
      w: 180,
      h: 60,
    },
  ],
  groups: [{ label: 'modular monolith', x: 776, y: 88, w: 178, h: 480 }],
  edges: [
    // The three actors fan into the web tier. The gap between the two columns
    // is 80 units with the elbows down the middle of it, so each label sits in
    // the one y-window where no elbow passes: `GET` above the guest run,
    // `session` in the window between the owner and host elbows, `script`
    // below the host run.
    { from: 'guest', to: 'next', label: 'GET', kind: 'sync', order: 0, labelAt: [255, 175] },
    { from: 'owner', to: 'next', label: 'session', kind: 'sync', order: 1, labelAt: [250, 290] },
    { from: 'host', to: 'embedjs', label: 'script', kind: 'sync', order: 2, labelAt: [225, 375] },

    // Both the app and the widget call the Next.js origin, and the rewrite is
    // what turns that into a Spring Boot call. The widget does not reach the
    // API directly: it derives API_BASE from its own script src.
    {
      from: 'next',
      to: 'rewrite',
      kind: 'sync',
      order: 3,
      path: [
        [440, 202],
        [455, 202],
        [455, 430],
        [440, 430],
      ],
    },
    {
      from: 'embedjs',
      to: 'rewrite',
      kind: 'sync',
      order: 4,
      path: [
        [440, 300],
        [455, 300],
        [455, 430],
        [440, 430],
      ],
    },
    { from: 'rewrite', to: 'api', kind: 'sync', order: 5, bend: 500 },

    // The API into its modules.
    { from: 'api', to: 'auth', kind: 'sync', order: 6 },
    { from: 'api', to: 'spaces', kind: 'sync', order: 7 },
    { from: 'api', to: 'testimonials', kind: 'sync', order: 8 },
    { from: 'api', to: 'embed', kind: 'sync', order: 9 },
    { from: 'api', to: 'billing', kind: 'sync', order: 10 },
    { from: 'api', to: 'analytics', kind: 'sync', order: 11 },

    // Straight down from the API — there is nothing between the two boxes.
    {
      from: 'api',
      to: 'smtp',
      kind: 'async',
      order: 12,
      path: [
        [625, 234],
        [625, 400],
      ],
    },

    { from: 'spaces', to: 'postgres', kind: 'store', order: 13, bend: 995 },
    { from: 'testimonials', to: 'postgres', kind: 'store', order: 14, bend: 995 },

    // Abuse protection belongs to the public submission path, so it hangs off
    // `testimonials` — not off the API, which is what the previous drawing said.
    // Neither connector is labelled: the gap between the module column and the
    // third-party column is 110 units with four elbows in it, so there is no
    // window wide enough for a label that a line does not pass through — and
    // both boxes already say it in their own sub-line.
    { from: 'testimonials', to: 'turnstile', kind: 'async', order: 15, bend: 1010 },
    { from: 'testimonials', to: 'ratelimit', kind: 'store', order: 16, bend: 1025 },
    { from: 'billing', to: 'stripe', kind: 'async', order: 17, bend: 1040 },
  ],
};

export const ekycSpec: DiagramSpec = {
  id: 'ekyc',
  title: 'eKYC Platform',
  subtitle: 'Java 21 · Spring Boot · React 19 · PostgreSQL · Kafka · AWS Rekognition',
  viewBox: '0 0 1280 770',
  width: 1280,
  height: 770,
  legend: [
    { kind: 'service', label: 'sync / HTTP' },
    { kind: 'queue', label: 'async / event' },
    { kind: 'store', label: 'data store' },
  ],
  footer:
    '8 worker capabilities · 10 worker schema roles · outbox relay + per-topic .dlt · a screening hit never auto-rejects · 869 backend tests · 60 Playwright E2E',
  nodes: [
    // Capture.
    {
      id: 'phone',
      label: 'Customer phone',
      sub: 'en + bn · resumable',
      kind: 'client',
      x: 40,
      y: 150,
      w: 170,
      h: 60,
    },
    {
      id: 'web',
      label: 'ekyc-web',
      sub: 'React 19 · 206 files',
      kind: 'service',
      x: 40,
      y: 240,
      w: 170,
      h: 60,
    },
    {
      id: 'proxy',
      label: 'nginx',
      sub: 'or Vite dev proxy',
      kind: 'service',
      x: 40,
      y: 330,
      w: 170,
      h: 60,
    },

    // Intake.
    {
      id: 'api',
      label: 'ekyc-api',
      sub: 'Spring Boot · :8080',
      kind: 'service',
      x: 290,
      y: 240,
      w: 170,
      h: 64,
    },
    {
      id: 'postgres',
      label: 'PostgreSQL',
      sub: 'one DB · 10 roles',
      kind: 'store',
      x: 290,
      y: 400,
      w: 170,
      h: 64,
    },

    // The bus, and the one thing Redis is used for.
    {
      id: 'kafka',
      label: 'Kafka',
      sub: 'outbox → topic.dlt',
      kind: 'queue',
      x: 540,
      y: 240,
      w: 170,
      h: 64,
    },
    {
      id: 'redis',
      label: 'Redis',
      sub: 'retention lock',
      kind: 'store',
      x: 540,
      y: 400,
      w: 170,
      h: 60,
    },

    // The worker. Eight capabilities, each with its own schema and its own
    // database role. They are one process, so they sit in a group rather than
    // being joined by arrows that would claim they call each other.
    {
      id: 'document',
      label: 'document',
      sub: 'quality · KMS',
      kind: 'service',
      x: 790,
      y: 130,
      w: 150,
      h: 56,
    },
    {
      id: 'ocr',
      label: 'ocr',
      sub: 'Tesseract engine',
      kind: 'service',
      x: 790,
      y: 196,
      w: 150,
      h: 56,
    },
    {
      id: 'face',
      label: 'face',
      sub: 'liveness · match',
      kind: 'service',
      x: 790,
      y: 262,
      w: 150,
      h: 56,
    },
    {
      id: 'screening',
      label: 'screening',
      sub: 'hit → review',
      kind: 'service',
      x: 790,
      y: 328,
      w: 150,
      h: 56,
    },
    {
      id: 'risk',
      label: 'risk',
      sub: 'maker → final',
      kind: 'service',
      x: 790,
      y: 394,
      w: 150,
      h: 56,
    },
    {
      id: 'notification',
      label: 'notification',
      sub: 'SES · SMS',
      kind: 'service',
      x: 790,
      y: 460,
      w: 150,
      h: 56,
    },
    {
      id: 'webhook',
      label: 'webhook',
      sub: '3 topics · HMAC',
      kind: 'service',
      x: 790,
      y: 526,
      w: 150,
      h: 56,
    },
    {
      id: 'audit',
      label: 'audit',
      sub: 'audit.event',
      kind: 'service',
      x: 790,
      y: 592,
      w: 150,
      h: 56,
    },

    // The providers, and the bank. The column is in CAPABILITY order, not in
    // alphabetical or importance order, and each box sits on its capability's
    // own row. That is what keeps the seven connectors from crossing: an
    // earlier arrangement had document → KMS and face → Rekognition running in
    // opposite directions across the same rows, which no bend could untangle.
    {
      id: 'kms',
      label: 'AWS KMS + S3',
      sub: 'document encryption',
      kind: 'external',
      x: 1050,
      y: 130,
      w: 180,
      h: 58,
    },
    {
      id: 'tesseract',
      label: 'Tesseract',
      sub: 'OCR engine',
      kind: 'external',
      x: 1050,
      y: 196,
      w: 180,
      h: 58,
    },
    {
      id: 'rekognition',
      label: 'AWS Rekognition',
      sub: 'liveness · face match',
      kind: 'external',
      x: 1050,
      y: 262,
      w: 180,
      h: 58,
    },
    {
      id: 'screenprov',
      label: 'PEP / sanctions',
      sub: 'provider interface',
      kind: 'external',
      x: 1050,
      y: 328,
      w: 180,
      h: 58,
    },
    {
      id: 'ses',
      label: 'Amazon SES',
      sub: 'e-mail',
      kind: 'external',
      x: 1050,
      y: 394,
      w: 180,
      h: 58,
    },
    {
      id: 'sms',
      label: 'SSL Wireless',
      sub: 'SMS · smsplus',
      kind: 'external',
      x: 1050,
      y: 460,
      w: 180,
      h: 58,
    },
    {
      id: 'bank',
      label: 'Bank',
      sub: 'signed verdict',
      kind: 'external',
      x: 1050,
      y: 592,
      w: 180,
      h: 64,
    },
  ],
  groups: [{ label: 'ekyc-worker', x: 776, y: 88, w: 178, h: 600 }],
  edges: [
    // Capture, then onto the proxy and the API. Hand-laid because the three
    // boxes are stacked in one column, which the automatic route cannot draw.
    {
      from: 'phone',
      to: 'web',
      kind: 'sync',
      order: 0,
      path: [
        [210, 180],
        [230, 180],
        [230, 270],
        [40, 270],
      ],
    },
    {
      from: 'web',
      to: 'proxy',
      kind: 'sync',
      order: 1,
      path: [
        [210, 270],
        [250, 270],
        [250, 360],
        [40, 360],
      ],
    },
    {
      from: 'proxy',
      to: 'api',
      label: 'verify/v1',
      kind: 'sync',
      order: 2,
      bend: 250,
      labelAt: [250, 396],
    },

    // Intake: the write, then the relay that carries it onto the bus.
    {
      from: 'api',
      to: 'postgres',
      label: 'JDBC',
      kind: 'store',
      order: 3,
      path: [
        [460, 272],
        [480, 272],
        [480, 432],
        [460, 432],
      ],
      labelAt: [480, 250],
    },
    {
      from: 'postgres',
      to: 'kafka',
      label: 'outbox',
      kind: 'async',
      order: 4,
      bend: 500,
      labelAt: [500, 456],
    },

    // The two consumers the worker actually runs — the audit container on
    // `audit.event`, and the webhook container on three platform topics.
    // Everything else in the worker is a capability waiting behind one of them.
    { from: 'kafka', to: 'audit', kind: 'async', order: 5, bend: 750 },
    { from: 'kafka', to: 'webhook', kind: 'async', order: 6, bend: 750 },

    // The providers each capability calls. One bend each, in ascending order,
    // so the seven runs down the gap are seven lines rather than one — and so
    // that no connector has to cross another to reach its provider.
    { from: 'document', to: 'kms', kind: 'async', order: 7, bend: 955 },
    { from: 'ocr', to: 'tesseract', kind: 'async', order: 8, bend: 965 },
    { from: 'face', to: 'rekognition', kind: 'async', order: 9, bend: 975 },
    { from: 'screening', to: 'screenprov', kind: 'async', order: 10, bend: 985 },
    { from: 'notification', to: 'ses', kind: 'async', order: 11, bend: 995 },
    { from: 'notification', to: 'sms', kind: 'async', order: 12, bend: 995 },

    // The verdict leaves the platform: HMAC-SHA256 over the raw bytes, five
    // attempts on a 1m / 5m / 30m / 2h / 12h schedule, then a dead-letter hop.
    { from: 'webhook', to: 'bank', kind: 'sync', order: 13, bend: 1005 },

    // The audit retention job takes a Redis lock, so two workers cannot delete
    // the same tenant's rows at the same time.
    {
      from: 'audit',
      to: 'redis',
      kind: 'store',
      order: 14,
      path: [
        [865, 648],
        [865, 700],
        [625, 700],
        [625, 460],
      ],
    },
  ],
};

export const specs: Record<string, DiagramSpec> = {
  [bankingSpec.id]: bankingSpec,
  [testimonialSpec.id]: testimonialSpec,
  [ekycSpec.id]: ekycSpec,
};

/** Look up a spec by its key. */
export function getSpec(id: string): DiagramSpec | undefined {
  return specs[id];
}
