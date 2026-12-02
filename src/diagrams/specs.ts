import type { DiagramSpec } from './types';

/**
 * The two architecture diagrams, as data.
 *
 * Every node label, connection and figure here is copied **verbatim** from
 * the animated GIF in the project's own repository. Nothing is invented.
 *
 * If a project's architecture changes, the GIF in that repository and this
 * file must both be updated — the live diagram and the lightbox image have to
 * agree.
 *
 * The two diagrams deliberately use different grammars. The banking platform
 * is a wide fan-out: one entry point on the left, a vertical column of
 * services, a data rail on the right, and the Kafka path dropping below the
 * main axis. The testimonial SaaS is a layered stack: three actors on the
 * left, a web tier, an API, a column of modules, and the third parties
 * below. Drawing both with the same layout is what made the old set read as
 * five copies of one picture.
 */

export const bankingSpec: DiagramSpec = {
  id: 'banking',
  title: 'Banking Microservices Platform',
  subtitle: 'Spring Boot 3.5 · Java 17 · Eureka · Kafka · PostgreSQL · Redis',
  viewBox: '0 0 900 520',
  width: 900,
  height: 520,
  legend: [
    { kind: 'service', label: 'sync / HTTP' },
    { kind: 'queue', label: 'async / event' },
    { kind: 'store', label: 'data store' },
  ],
  footer:
    '11 services · 22 Kafka topics (11 business + 11 dead-letter) · transactional outbox · Resilience4j circuit breakers',
  nodes: [
    // Entry point.
    {
      id: 'client',
      label: 'Client / UI',
      sub: ':3000 · static',
      kind: 'client',
      x: 24,
      y: 226,
      w: 132,
      h: 50,
    },

    // The gateway.
    {
      id: 'gateway',
      label: 'API Gateway',
      sub: 'JWT · :8080',
      kind: 'service',
      x: 190,
      y: 226,
      w: 140,
      h: 50,
    },

    // The service column. Seven services, fanned out from the gateway.
    {
      id: 'user',
      label: 'user-service',
      sub: ':8083',
      kind: 'service',
      x: 372,
      y: 88,
      w: 140,
      h: 44,
    },
    {
      id: 'account',
      label: 'account-service',
      sub: ':8081',
      kind: 'service',
      x: 372,
      y: 140,
      w: 140,
      h: 44,
    },
    {
      id: 'transfer',
      label: 'fund-transfer',
      sub: ':8082 · saga',
      kind: 'service',
      x: 372,
      y: 192,
      w: 140,
      h: 44,
    },
    {
      id: 'otp',
      label: 'otp-service',
      sub: ':8086',
      kind: 'service',
      x: 372,
      y: 244,
      w: 140,
      h: 44,
    },
    {
      id: 'notification',
      label: 'notification-service',
      sub: ':8087',
      kind: 'service',
      x: 372,
      y: 296,
      w: 140,
      h: 44,
    },
    {
      id: 'fee',
      label: 'charge-fee',
      sub: ':8085',
      kind: 'service',
      x: 372,
      y: 348,
      w: 140,
      h: 44,
    },
    {
      id: 'core',
      label: 'core-banking',
      sub: ':8084 · ledger',
      kind: 'service',
      x: 372,
      y: 400,
      w: 140,
      h: 44,
    },

    // The data rail.
    {
      id: 'redis',
      label: 'Redis 7',
      sub: ':6379 · OTP state',
      kind: 'store',
      x: 654,
      y: 106,
      w: 150,
      h: 46,
    },
    {
      id: 'postgres',
      label: 'PostgreSQL 16',
      sub: ':5433 · 5 databases',
      kind: 'store',
      x: 654,
      y: 178,
      w: 150,
      h: 46,
    },

    // The event path, dropping below the main axis.
    {
      id: 'kafka',
      label: 'Kafka',
      sub: ':9092 · 22 topics',
      kind: 'queue',
      x: 570,
      y: 372,
      w: 132,
      h: 46,
    },
    {
      id: 'saga',
      label: 'Saga + Outbox',
      sub: 'compensating tx',
      kind: 'queue',
      x: 742,
      y: 372,
      w: 132,
      h: 46,
    },
  ],
  edges: [
    { from: 'client', to: 'gateway', label: 'JWT', kind: 'sync', order: 0 },

    // The gateway fans out to every service.
    { from: 'gateway', to: 'user', kind: 'sync', order: 1 },
    { from: 'gateway', to: 'account', kind: 'sync', order: 2 },
    { from: 'gateway', to: 'transfer', kind: 'sync', order: 3 },
    { from: 'gateway', to: 'otp', kind: 'sync', order: 4 },
    { from: 'gateway', to: 'notification', kind: 'sync', order: 5 },
    { from: 'gateway', to: 'fee', kind: 'sync', order: 6 },
    { from: 'gateway', to: 'core', kind: 'sync', order: 7 },

    // The data rail.
    { from: 'user', to: 'redis', kind: 'store', order: 8 },
    { from: 'account', to: 'postgres', kind: 'store', order: 9 },
    { from: 'transfer', to: 'postgres', kind: 'store', order: 10 },

    // The event path.
    { from: 'fee', to: 'kafka', label: 'publish', kind: 'async', order: 11 },
    { from: 'kafka', to: 'saga', kind: 'async', order: 12 },
  ],
};

export const testimonialSpec: DiagramSpec = {
  id: 'testimonial',
  title: 'Testimonial SaaS',
  subtitle: 'Java 21 · Spring Boot 4.1 · Next.js 16 · PostgreSQL 17 · Flyway · Stripe',
  viewBox: '0 0 900 520',
  width: 900,
  height: 520,
  legend: [
    { kind: 'service', label: 'sync / HTTP' },
    { kind: 'queue', label: 'async / event' },
    { kind: 'store', label: 'data store' },
  ],
  footer:
    'multi-tenant · 269 backend tests · 67 Playwright E2E · trigram-indexed inbox · Turnstile bot protection',
  nodes: [
    // The three actors, stacked on the left.
    {
      id: 'guest',
      label: 'Guest',
      sub: 'no account needed',
      kind: 'client',
      x: 22,
      y: 156,
      w: 124,
      h: 46,
    },
    {
      id: 'embed',
      label: 'Embed Widget',
      sub: 'vanilla JS · no React',
      kind: 'client',
      x: 22,
      y: 214,
      w: 124,
      h: 46,
    },
    { id: 'owner', label: 'Owner', sub: 'signs in', kind: 'client', x: 22, y: 272, w: 124, h: 46 },

    // The web tier.
    {
      id: 'next',
      label: 'Next.js 16 App',
      sub: 'dashboard · inbox',
      kind: 'service',
      x: 186,
      y: 168,
      w: 156,
      h: 62,
    },
    {
      id: 'embedjs',
      label: 'embed.js',
      sub: 'static asset',
      kind: 'service',
      x: 186,
      y: 262,
      w: 156,
      h: 54,
    },

    // The API.
    {
      id: 'api',
      label: 'Spring Boot API',
      sub: '/api/public/**',
      kind: 'service',
      x: 392,
      y: 168,
      w: 158,
      h: 62,
    },
    {
      id: 'smtp',
      label: 'SMTP Mail',
      sub: 'verify · reset',
      kind: 'external',
      x: 392,
      y: 262,
      w: 158,
      h: 46,
    },

    // The module column.
    {
      id: 'auth',
      label: 'Auth',
      sub: 'JWT · OAuth2 · email',
      kind: 'service',
      x: 600,
      y: 108,
      w: 140,
      h: 44,
    },
    {
      id: 'spaces',
      label: 'Spaces',
      sub: 'slug · theme · limits',
      kind: 'service',
      x: 600,
      y: 160,
      w: 140,
      h: 44,
    },
    {
      id: 'inbox',
      label: 'Inbox',
      sub: 'curate · trigram search',
      kind: 'service',
      x: 600,
      y: 212,
      w: 140,
      h: 44,
    },
    {
      id: 'billing',
      label: 'Billing',
      sub: 'Stripe · entitlements',
      kind: 'service',
      x: 600,
      y: 264,
      w: 140,
      h: 44,
    },

    // The third parties.
    {
      id: 'postgres',
      label: 'PostgreSQL 17',
      sub: 'app_users · spaces',
      kind: 'store',
      x: 772,
      y: 160,
      w: 128,
      h: 58,
    },
    {
      id: 'ratelimit',
      label: 'Rate Limiter',
      sub: 'Caffeine · per IP',
      kind: 'store',
      x: 772,
      y: 248,
      w: 128,
      h: 48,
    },
    {
      id: 'stripe',
      label: 'Stripe',
      sub: 'checkout · webhooks',
      kind: 'external',
      x: 600,
      y: 340,
      w: 140,
      h: 46,
    },
    {
      id: 'turnstile',
      label: 'Cloudflare Turnstile',
      sub: 'bot check',
      kind: 'external',
      x: 772,
      y: 340,
      w: 128,
      h: 46,
    },
  ],
  edges: [
    // The actors.
    { from: 'guest', to: 'next', label: 'GET s/{slug}', kind: 'sync', order: 0 },
    { from: 'embed', to: 'next', kind: 'sync', order: 1 },
    { from: 'owner', to: 'next', label: 'session', kind: 'sync', order: 2 },
    { from: 'embed', to: 'embedjs', kind: 'sync', order: 3 },

    // The web tier to the API.
    { from: 'next', to: 'api', label: '/api', kind: 'sync', order: 4 },
    { from: 'embedjs', to: 'api', label: '/api/public/embed', kind: 'sync', order: 5 },

    // The API to the modules.
    { from: 'api', to: 'auth', kind: 'sync', order: 6 },
    { from: 'api', to: 'spaces', kind: 'sync', order: 7 },
    { from: 'api', to: 'inbox', kind: 'sync', order: 8 },
    { from: 'api', to: 'billing', kind: 'sync', order: 9 },

    // The stores and third parties.
    { from: 'spaces', to: 'postgres', kind: 'store', order: 10 },
    { from: 'inbox', to: 'postgres', kind: 'store', order: 11 },
    { from: 'billing', to: 'ratelimit', kind: 'store', order: 12 },
    { from: 'api', to: 'turnstile', kind: 'async', order: 13 },
    { from: 'billing', to: 'stripe', kind: 'async', order: 14 },
    { from: 'api', to: 'smtp', kind: 'async', order: 15 },
  ],
};

export const specs: Record<string, DiagramSpec> = {
  [bankingSpec.id]: bankingSpec,
  [testimonialSpec.id]: testimonialSpec,
};

/** Look up a spec by its key. */
export function getSpec(id: string): DiagramSpec | undefined {
  return specs[id];
}
