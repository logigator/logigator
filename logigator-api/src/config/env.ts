import { z } from 'zod';

/**
 * The session secret a development machine runs on. A fixed constant rather
 * than a per-boot random value: the dev loop restarts on every edit, and a
 * fresh secret each time would sign every developer out.
 */
export const DEVELOPMENT_SESSION_SECRET =
  'logigator-development-session-secret';

/**
 * Every environment variable the API reads, validated once at bootstrap so a
 * misconfigured deployment fails immediately with a readable report.
 */
const variables = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  HOST: z.string().min(1).default('0.0.0.0'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  /**
   * Where `GET /metrics` is served, on `HOST`, by a listener of its own that
   * no proxy route reaches. Unset serves no metrics.
   */
  METRICS_PORT: z.coerce.number().int().min(1).max(65535).optional(),
  LOG_LEVEL: z
    .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])
    .default('info'),
  /**
   * Fastify's `bodyLimit`, for every route. It bounds the *decompressed* body
   * and the raw one with the same number, so one value is the whole story and
   * no route needs a limit of its own.
   *
   * 10 MiB is a ceiling worth keeping in view rather than a comfortable
   * multiple: the largest board on hand, `rendering_bench.json`, is 5.42 MB of
   * JSON (99,328 components), so a board twice that size is refused. One worth
   * looking at before this is raised.
   *
   * It is *not* what governs an upload: a multipart file never meets
   * `bodyLimit`, because `@fastify/multipart` registers a streaming parser and
   * bounds each file by `UPLOAD_MAX_BYTES` below. The two move together.
   */
  REQUEST_MAX_BYTES: z.coerce
    .number()
    .int()
    .min(1024)
    .default(10 * 1024 * 1024),

  DATABASE_URL: z
    .string()
    .min(1)
    .default('postgresql://logigator:logigator@postgres:5432/logigator'),
  DATABASE_POOL_MAX: z.coerce.number().int().min(1).default(10),
  /**
   * Whether boot requires the database to be on exactly the migrations this
   * build carries. On by default: a schema the code does not expect is a
   * failure that surfaces as a wrong answer on some later request, and a
   * process that refuses to start is the one shape a deploy notices. Turn it
   * off only to force a boot the check would refuse, on the operator's word
   * that the schema is compatible.
   */
  DATABASE_MIGRATION_CHECK: z.stringbool().default(true),

  REDIS_URL: z.string().min(1).default('redis://redis:6379'),
  /**
   * Namespace for every key this API writes, so a Redis instance it shares with
   * another application never confuses the two's keys.
   */
  REDIS_KEY_PREFIX: z.string().min(1).default('lg:'),

  /**
   * Where the site is reachable from outside. Mails build their links from it,
   * so it must be an address a recipient can open, not the container's.
   */
  PUBLIC_URL: z.string().min(1).default('http://logigator.test'),
  /**
   * `smtps://user:pass@smtp.example.com:465`. Unset means mails are logged
   * instead of sent.
   */
  SMTP_URL: z.string().optional(),
  MAIL_FROM: z.string().min(1).default('Logigator <noreply@logigator.com>'),
  /**
   * The reply-to of every mail sent to a user, so answering one reaches the
   * public contact address rather than the sender, which nobody reads. Unset
   * means the mails carry no reply-to.
   */
  MAIL_REPLY_TO: z.string().optional(),
  /**
   * Where client-side error reports and document reports are mailed. Unset
   * means logged only; document reports are stored either way.
   */
  REPORT_MAIL_TO: z.string().optional(),
  /**
   * The accounts that may moderate on the site, by id, comma-separated: they
   * open a report from its mail and act on it there. Empty means nobody does,
   * and `db:moderate` is the only way.
   */
  MODERATOR_USER_IDS: z
    .string()
    .transform((value) =>
      value
        .split(',')
        .map((id) => id.trim())
        .filter(Boolean)
    )
    .pipe(z.array(z.uuid()))
    .default([]),

  /**
   * Both unset means Google sign-in is off; `GET /meta` reports whether it is
   * available, so a client never discovers that from a failing route.
   */
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  /** Defaults to this API's callback route under `PUBLIC_URL`. */
  GOOGLE_CALLBACK_URL: z.string().optional(),
  /**
   * Where the browser lands after an OAuth round trip, reading `?error=` on
   * failure. Fixed rather than taken from the request: a redirect a caller can
   * choose is an open redirect.
   */
  OAUTH_RETURN_URL: z.string().optional(),

  /**
   * Root of the volume that holds derived, browser-served files. Relative paths
   * resolve from the working directory.
   */
  STORAGE_DIR: z.string().min(1).default('data/storage'),
  /**
   * The largest file a multipart upload may carry, per file. This is the limit
   * an avatar or a preview render actually meets — `REQUEST_MAX_BYTES` never
   * sees one — so the two are raised together or an upload notices nothing.
   */
  UPLOAD_MAX_BYTES: z.coerce
    .number()
    .int()
    .min(1024)
    .default(10 * 1024 * 1024),
  /**
   * How long an asset directory no row points at survives the sweep. An upload
   * in flight is a directory nothing names *yet*, indistinguishable from an
   * orphan except by age.
   */
  STORAGE_SWEEP_GRACE_MINUTES: z.coerce.number().int().min(0).default(1440),
  /**
   * How much one account's projects and components may hold, documents and
   * previews together. A write that would take an account past it is refused;
   * one that grows nothing never is, so an account over it, after this is
   * lowered, can still save smaller and delete.
   */
  STORAGE_QUOTA_BYTES: z.coerce
    .number()
    .int()
    .min(0)
    .default(20 * 1024 * 1024),

  /**
   * Signs the session cookie: a comma-separated list, each of 32+ characters.
   * The first signs and every one verifies, so a new secret goes in front and
   * the one it replaces stays listed until `SESSION_MAX_AGE_DAYS` have passed;
   * a session that comes back in between is re-signed with the new one.
   */
  SESSION_SECRET: z
    .string()
    .transform((value) =>
      value
        .split(',')
        .map((secret) => secret.trim())
        .filter(Boolean)
    )
    .pipe(z.array(z.string().min(32)).min(1))
    .default([DEVELOPMENT_SESSION_SECRET]),
  SESSION_COOKIE_NAME: z.string().min(1).default('lg_sid'),
  /** How long a session survives its last refresh. */
  SESSION_MAX_AGE_DAYS: z.coerce.number().int().min(1).default(30),
  /**
   * How stale a session may get before a response refreshes it. Sessions slide,
   * and sliding is not free — a store write and two `Set-Cookie` headers on
   * every response — while a session pushed out to its full lifetime is no
   * shorter for having been pushed an hour ago. `0` refreshes on every
   * response, which is what a lifetime measured in minutes would want.
   */
  SESSION_TOUCH_INTERVAL_MINUTES: z.coerce.number().int().min(0).default(60),
  /**
   * Defaults to on in production, where Caddy terminates TLS, and off elsewhere
   * so a plain-HTTP development origin can still hold a session.
   */
  COOKIE_SECURE: z.stringbool().optional(),
  /** Set to share cookies across subdomains; unset keeps them host-only. */
  COOKIE_DOMAIN: z.string().optional(),

  /**
   * Which callers' `X-Forwarded-*` headers to believe, so `request.ip` is the
   * real client address. `false` (the default) believes none, `true` believes
   * everyone — safe only where nothing but the proxy can reach the process —
   * and anything else names the proxy: the presets `loopback`, `linklocal`,
   * `uniquelocal`, or a comma-separated list of addresses and CIDR ranges. A
   * hop count cannot say who may be in the chain, so anyone reaching the
   * process directly passes for the proxy (Fastify GHSA-3m5p-2c4r-xxw2). Bare
   * digits are refused here because Fastify's matcher would read `1` as the
   * address `0.0.0.1` and boot trusting nothing real.
   */
  TRUST_PROXY: z
    .string()
    .min(1)
    .refine((value) => !/^\d+$/.test(value.trim()), {
      error:
        'must name the proxies rather than count them: a preset (loopback, linklocal, uniquelocal), a comma-separated list of addresses and CIDR ranges, true where nothing but the proxy can reach the process, or false to trust none'
    })
    .default('false'),

  /**
   * Whether new names and descriptions are sent for text analysis, the one
   * call that detects their language, translates them and moderates them.
   * `false` stops new translations and automatic moderation alike; reader
   * reports still work, and translations made earlier are still served,
   * because reads answer from the database and never consult this switch.
   */
  TEXT_ANALYSIS_ENABLED: z.stringbool().default(true),
  /**
   * The OpenRouter key text analysis runs on, a key of its own: its daily limit
   * is the feature's spend budget, and its usage is the feature's cost. Unset
   * means nothing is ever sent, which is the development default.
   */
  OPENROUTER_API_KEY: z.string().optional(),
  /**
   * The OpenRouter preset's slug, sent as `@preset/<slug>`. The model, its
   * fallbacks, its token cap, its reasoning effort and its routing are the
   * preset's, so the API names none of them and a model change needs no deploy.
   */
  OPENROUTER_PRESET: z
    .string()
    .refine((value) => !value.includes('/') && !value.startsWith('@'), {
      error: 'must be the slug alone — the API sends it as @preset/<slug>'
    })
    .optional(),
  /**
   * Whether a severe verdict the model is certain of hides the document at
   * once. Off, every verdict only opens a report. Requires `REPORT_MAIL_TO`,
   * so nothing is taken offline without the operator hearing of it.
   */
  MODERATION_AUTO_HIDE: z.stringbool().default(false),
  /** How often the text analysis worker looks for documents to analyze. */
  TEXT_ANALYSIS_POLL_SECONDS: z.coerce.number().int().min(1).default(30),
  /**
   * How long a document's text has to stay unchanged before it is claimed, so
   * autosave and typing settle first and one edit session costs one call.
   */
  TEXT_ANALYSIS_DEBOUNCE_SECONDS: z.coerce.number().int().min(0).default(120),
  /** How many documents of each kind one tick claims. */
  TEXT_ANALYSIS_BATCH: z.coerce.number().int().min(1).default(5),
  /**
   * Text analysis calls one owner's documents may cost per UTC day.
   * OpenRouter's key limit is the global budget, and it knows nothing of our
   * users; this is what keeps one account mass-creating documents from
   * spending it.
   */
  TEXT_ANALYSIS_DAILY_LIMIT_PER_USER: z.coerce
    .number()
    .int()
    .min(1)
    .default(50),

  /**
   * The site's Turnstile widget: its secret, and the site key `GET /meta` hands
   * the site. Set, registering, asking for a password reset and reporting a
   * document need a solved challenge; unset turns the check off and any token
   * is ignored, which is the development default.
   */
  TURNSTILE_SECRET_KEY: z.string().optional(),
  TURNSTILE_SITE_KEY: z.string().optional(),

  /**
   * The PostHog project key the site and the editor send analytics to, handed
   * to them by `GET /meta`. Public by design: every browser that consents
   * receives it. Unset means no analytics, which is the development default.
   */
  POSTHOG_KEY: z.string().optional(),

  /** Lifetime of the one-shot mail tokens (verification, password reset). */
  AUTH_TOKEN_TTL_MINUTES: z.coerce.number().int().min(1).default(60),
  /** Cost of new hashes; existing ones carry their own and still verify. */
  BCRYPT_COST: z.coerce.number().int().min(4).max(15).default(12)
});

export const envSchema = variables
  .check((ctx) => {
    if (
      ctx.value.NODE_ENV === 'production' &&
      ctx.value.SESSION_SECRET.includes(DEVELOPMENT_SESSION_SECRET)
    ) {
      ctx.issues.push({
        code: 'custom',
        input: ctx.value.SESSION_SECRET,
        path: ['SESSION_SECRET'],
        message:
          'must be set to a private value in production — the development default is public'
      });
    }
  })
  .check((ctx) => {
    // Resolved here rather than read off the transform, which has not run yet.
    const secure =
      ctx.value.COOKIE_SECURE ?? ctx.value.NODE_ENV === 'production';
    if (secure && resolveTrustProxy(ctx.value.TRUST_PROXY) === false) {
      // `@fastify/session` refuses a `Secure` cookie over a connection it
      // believes is plain, and it believes that whenever `X-Forwarded-Proto` is
      // untrusted. The login then 200s with no session, so this is a boot
      // failure rather than a warning.
      ctx.issues.push({
        code: 'custom',
        input: ctx.value.TRUST_PROXY,
        path: ['TRUST_PROXY'],
        message:
          'must name the proxy when cookies are Secure — the process serves plain HTTP, so a TLS-terminating proxy sits in front and its forwarding headers have to be trusted for sessions to be written at all'
      });
    }
  })
  .check((ctx) => {
    const lifetimeMinutes = ctx.value.SESSION_MAX_AGE_DAYS * 24 * 60;
    if (ctx.value.SESSION_TOUCH_INTERVAL_MINUTES >= lifetimeMinutes) {
      // A session refreshed less often than it expires never slides at all, and
      // the symptom is every account being signed out a fixed time after
      // signing in — a week later, with nothing in the logs to connect it.
      ctx.issues.push({
        code: 'custom',
        input: ctx.value.SESSION_TOUCH_INTERVAL_MINUTES,
        path: ['SESSION_TOUCH_INTERVAL_MINUTES'],
        message:
          'must be shorter than SESSION_MAX_AGE_DAYS, which is the window it refreshes a session within'
      });
    }
  })
  .check((ctx) => {
    const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } = ctx.value;
    // Half-configured is the dangerous state: it looks enabled and fails at the
    // token exchange, after the user has already been to Google and back.
    if (Boolean(GOOGLE_CLIENT_ID) !== Boolean(GOOGLE_CLIENT_SECRET)) {
      ctx.issues.push({
        code: 'custom',
        input: GOOGLE_CLIENT_ID,
        path: ['GOOGLE_CLIENT_ID'],
        message:
          'GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET must be set together, or neither (which disables Google sign-in)'
      });
    }
  })
  .check((ctx) => {
    const { TURNSTILE_SECRET_KEY, TURNSTILE_SITE_KEY } = ctx.value;
    // Half-configured either way breaks a form: a secret without a site key
    // demands a token no widget can mint, and a site key without a secret
    // shows a challenge nothing checks.
    if (Boolean(TURNSTILE_SECRET_KEY) !== Boolean(TURNSTILE_SITE_KEY)) {
      ctx.issues.push({
        code: 'custom',
        input: TURNSTILE_SITE_KEY,
        path: ['TURNSTILE_SITE_KEY'],
        message:
          'TURNSTILE_SECRET_KEY and TURNSTILE_SITE_KEY must be set together, or neither (which turns the challenge off)'
      });
    }
  })
  .check((ctx) => {
    // A key with no preset would send every document to a model nobody chose,
    // or to none: the request names the preset and nothing else.
    if (ctx.value.OPENROUTER_API_KEY && !ctx.value.OPENROUTER_PRESET) {
      ctx.issues.push({
        code: 'custom',
        input: ctx.value.OPENROUTER_PRESET,
        path: ['OPENROUTER_PRESET'],
        message:
          'must be set together with OPENROUTER_API_KEY — the preset is what names the model'
      });
    }
  })
  .check((ctx) => {
    if (ctx.value.MODERATION_AUTO_HIDE && !ctx.value.REPORT_MAIL_TO) {
      ctx.issues.push({
        code: 'custom',
        input: ctx.value.REPORT_MAIL_TO,
        path: ['REPORT_MAIL_TO'],
        message:
          'must be set with MODERATION_AUTO_HIDE — every automatic hide is mailed to it'
      });
    }
  })
  // Resolved here so every consumer reads a value rather than re-deriving the
  // rules.
  .transform((env) => ({
    ...env,
    COOKIE_SECURE: env.COOKIE_SECURE ?? env.NODE_ENV === 'production',
    TRUST_PROXY: resolveTrustProxy(env.TRUST_PROXY),
    GOOGLE_CALLBACK_URL:
      env.GOOGLE_CALLBACK_URL ?? `${env.PUBLIC_URL}/api/auth/google/callback`,
    OAUTH_RETURN_URL: env.OAUTH_RETURN_URL ?? `${env.PUBLIC_URL}/login`,
    // Off without a key as well as when switched off: either way nothing may
    // be claimed, since a claimed document is one somebody expects sent.
    TEXT_ANALYSIS_WORKER_ENABLED:
      env.TEXT_ANALYSIS_ENABLED && Boolean(env.OPENROUTER_API_KEY)
  }));

/**
 * The configured value in the shape Fastify's `trustProxy` takes. An address
 * list or a preset is Fastify's own vocabulary and is handed over untouched, so
 * a malformed one is rejected by the matcher that uses it.
 */
function resolveTrustProxy(value: string): boolean | string {
  const configured = value.trim();
  if (configured === 'false') return false;
  if (configured === 'true') return true;
  return configured;
}

export type Env = z.infer<typeof envSchema>;

export const ENV = Symbol('ENV');

/**
 * Validates a raw environment. Blank values are treated as absent: an unset
 * variable in a compose file arrives as `''` and falls back to the default.
 *
 * @throws if any value is missing or malformed, listing every problem at once.
 */
export function loadEnv(source: Record<string, string | undefined>): Env {
  const present = Object.fromEntries(
    Object.entries(source).filter(([, value]) => value?.trim())
  );

  const result = envSchema.safeParse(present);
  if (!result.success) {
    throw new Error(
      `Invalid environment configuration:\n${z.prettifyError(result.error)}`
    );
  }

  return result.data;
}
