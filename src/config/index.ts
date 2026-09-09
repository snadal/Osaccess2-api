import { type CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface';
import { DocumentBuilder, type SwaggerDocumentOptions } from '@nestjs/swagger';
import * as dotenv from 'dotenv';
import { existsSync, readFileSync } from 'fs';
import * as os from 'os';
import { join } from 'path';
import { z } from 'zod';

// Load environment variables from .env file
dotenv.config();

// Single source of truth: package.json (health, Swagger, bootstrap log, response meta)
// Resolve from cwd (npm scripts) or relative to this file (src/config vs dist/src/config).
function readApiVersion(): string {
  const candidates = [
    join(process.cwd(), 'package.json'),
    join(__dirname, '..', '..', '..', 'package.json'), // dist/src/config
    join(__dirname, '..', '..', 'package.json'), // src/config
  ];
  for (const path of candidates) {
    if (existsSync(path)) {
      return (JSON.parse(readFileSync(path, 'utf8')) as { version: string })
        .version;
    }
  }
  throw new Error('Unable to resolve package.json for API_VERSION');
}

export const API_VERSION = readApiVersion();

// ---------------------------------------------------------------------------
// Environment schema — validated at startup, fails fast on misconfiguration
// ---------------------------------------------------------------------------

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(56220),

  // OSAdmin integration
  OSADMIN_SERVICE_ENV: z.enum(['local', 'production']).default('local'),
  OSADMIN_SERVICE_URL_PRODUCTION: z
    .string()
    .url()
    .default('https://api.osadmin.cloud'),
  OSADMIN_SERVICE_URL_LOCAL: z.string().url().default('http://localhost:56210'),
  OSADMIN_INTEGRATION_API_KEY: z
    .string()
    .min(1)
    .default('omnitec-osaccess-osadmin-integration-api-key'),

  // Database
  DB_SYNCRONIZE: z.enum(['true', 'false']).default('false'),
  DB_SQL_LOGGING: z.enum(['true', 'false']).default('false'),
  DB_MIGRATIONS_ENABLED: z.enum(['true', 'false']).default('true'),
  DB_MIGRATIONS_TIMEOUT_MS: z.coerce.number().int().positive().default(30000),
  DB_MIGRATIONS_CACHE_TTL_MS: z.coerce
    .number()
    .int()
    .positive()
    .default(300000),
  DB_MIGRATIONS_TABLE_NAME: z.string().min(1).default('typeorm_migrations'),

  // Percentage of total system RAM to use as the memory health-check threshold (0–100).
  // The same percentage is applied to both heap and RSS limits.
  // Node's heap is also capped at this value via NODE_OPTIONS="--max-old-space-size=<MB>".
  // Recommended: 75 (leaves headroom for the OS and other processes).
  HEALTH_MEMORY_PERCENT: z.coerce.number().min(1).max(100).default(75),

  // Auth / JWT
  JWT_SECRET: z.string().min(1).default('your_jwt_secret'),
  JWT_EXPIRES_IN: z.string().default('30d'),

  // Upkey integration (x-upkey-api-key on @UpkeyAuth routes)
  UPKEY_INTEGRATION_API_KEY: z
    .string()
    .min(1)
    .default('omnitec-osaccess2-upkey-integration-api-key'),

  // OSAdmin integration (x-osadmin-api-key; same value as osadmin2-api)
  OSADMIN_INTEGRATION_API_KEY: z
    .string()
    .min(1)
    .default('omnitec-osaccess-osadmin-integration-api-key'),

  // Auth cookie
  AUTH_COOKIE_NAME: z.string().default('osaccess_at'),
  AUTH_COOKIE_DOMAIN: z.string().default(''),
  AUTH_COOKIE_SECURE: z.string().default(''),
  AUTH_COOKIE_SAMESITE: z.enum(['lax', 'strict', 'none']).default('lax'),
  AUTH_COOKIE_MAX_AGE_MS: z.string().default(''),

  // Rate limiting (in-memory per process; tracker = tenant + user or tenant + ip)
  RATE_LIMIT_ENABLED: z.enum(['true', 'false']).default('true'),
  RATE_LIMIT_TTL_MS: z.coerce.number().int().positive().default(60_000),
  RATE_LIMIT_MAX_PER_USER: z.coerce.number().int().positive().default(120),

  // Prometheus metrics (GET /metrics — sin versión, convención Prometheus)
  METRICS_ENABLED: z.enum(['true', 'false']).default('true'),
  METRICS_API_KEY: z.string().default(''),

  // AWS SES
  AWS_SES_ACCESS_KEY_ID: z.string().default('************'),
  AWS_SES_SECRET_ACCESS_KEY: z
    .string()
    .default('********************************'),
  AWS_SES_REGION: z.string().default('us-east-1'),
  EDGE_INCIDENCE_REPORT_EMAIL: z
    .string()
    .email()
    .default('alexander.faci@omnitecsystems.com'),
});

const _parsed = envSchema.safeParse(process.env);

if (!_parsed.success) {
  const issues = _parsed.error.issues
    .map(i => `  - ${i.path.join('.')}: ${i.message}`)
    .join('\n');
  throw new Error(`Invalid environment configuration:\n${issues}`);
}

const env = _parsed.data;

// ---------------------------------------------------------------------------
// Named exports (typed, validated)
// ---------------------------------------------------------------------------

export const {
  NODE_ENV,
  PORT,
  OSADMIN_SERVICE_ENV,
  OSADMIN_SERVICE_URL_PRODUCTION,
  OSADMIN_SERVICE_URL_LOCAL,
  OSADMIN_INTEGRATION_API_KEY,
  DB_SYNCRONIZE,
  DB_SQL_LOGGING,
  DB_MIGRATIONS_ENABLED,
  DB_MIGRATIONS_TIMEOUT_MS,
  DB_MIGRATIONS_CACHE_TTL_MS,
  DB_MIGRATIONS_TABLE_NAME,
  HEALTH_MEMORY_PERCENT,
  JWT_SECRET,
  JWT_EXPIRES_IN,
  UPKEY_INTEGRATION_API_KEY,
  OSADMIN_INTEGRATION_API_KEY,
  AUTH_COOKIE_NAME,
  AUTH_COOKIE_DOMAIN,
  AUTH_COOKIE_SECURE,
  AUTH_COOKIE_SAMESITE,
  AUTH_COOKIE_MAX_AGE_MS,
  RATE_LIMIT_ENABLED,
  RATE_LIMIT_TTL_MS,
  RATE_LIMIT_MAX_PER_USER,
  METRICS_ENABLED,
  METRICS_API_KEY,
  AWS_SES_ACCESS_KEY_ID,
  AWS_SES_SECRET_ACCESS_KEY,
  AWS_SES_REGION,
  EDGE_INCIDENCE_REPORT_EMAIL,
} = env;

// Memory limit in bytes for the health check threshold.
// - development: fixed 512 MB ceiling (avoids inflated values on dev machines with lots of RAM)
// - production:  75% of total system RAM so it adapts to any container size automatically
export const HEALTH_MEMORY_LIMIT_BYTES =
  env.NODE_ENV === 'production'
    ? Math.floor((os.totalmem() * HEALTH_MEMORY_PERCENT) / 100)
    : 512 * 1024 * 1024;

export const authCookieName = AUTH_COOKIE_NAME;
export const authCookieDomain = AUTH_COOKIE_DOMAIN?.trim() || undefined;
export const authCookieSameSite = AUTH_COOKIE_SAMESITE;
export const authCookieSecure =
  AUTH_COOKIE_SECURE?.trim() === ''
    ? NODE_ENV === 'production'
    : AUTH_COOKIE_SECURE?.trim().toLowerCase() === 'true';
export const authCookieMaxAgeMs = AUTH_COOKIE_MAX_AGE_MS?.trim()
  ? Number(AUTH_COOKIE_MAX_AGE_MS)
  : 30 * 24 * 60 * 60 * 1000;

export const metricsEnabled = METRICS_ENABLED === 'true';
export const metricsApiKey = METRICS_API_KEY.trim();

// OSADMIN_SERVICE_URL
export const OSADMIN_SERVICE_URL =
  OSADMIN_SERVICE_ENV === 'production'
    ? OSADMIN_SERVICE_URL_PRODUCTION
    : OSADMIN_SERVICE_URL_LOCAL;

// CORS options
export const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    // Allow localhost and specific domains
    const allowedOrigins = [
      'https://d8xu27di2wrb6.cloudfront.net',
      'http://osaccess-web-2.s3-website.eu-south-2.amazonaws.com',
      'http://localhost:56221',
      'http://127.0.0.1:56221',
      'http://localhost:5173',
      // migration-api (dev + cloud)
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      'http://migration.osadmin.cloud',
      'https://migration.osadmin.cloud',
    ];

    // Validate domains ending in .localhost:56221
    if (origin?.endsWith('.localhost:56221')) {
      callback(null, true);
      return;
    }

    // Validate domains ending in .osaccess.cloud
    if (origin?.endsWith('.osaccess.cloud')) {
      callback(null, true);
      return;
    }

    // Validate other allowed origins
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }

    callback(null, false);
  },
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'Accept',
    'x-tenant-id',
    'x-api-key',
    'x-upkey-api-key',
    'x-metrics-api-key',
  ],
  credentials: true,
};

// Swagger configuration
export const swaggerConfig = new DocumentBuilder()
  .setTitle('OSAccess API Documentation')
  .setDescription('The API description')
  .setVersion(API_VERSION)
  .addBearerAuth(
    {
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      name: 'Authorization',
      in: 'header',
    },
    'bearer',
  )
  .addApiKey(
    {
      type: 'apiKey',
      name: 'x-tenant-id',
      in: 'header',
    },
    'x-tenant-id',
  )
  .addApiKey(
    {
      type: 'apiKey',
      name: 'x-api-key',
      in: 'header',
      description:
        'User API key (validated against User.apiKey; alternative to JWT)',
    },
    'x-api-key',
  )
  .addApiKey(
    {
      type: 'apiKey',
      name: 'x-upkey-api-key',
      in: 'header',
      description:
        'Upkey integration API key (@UpkeyAuth and @UpkeyGuestAuth routes)',
    },
    'x-upkey-api-key',
  )
  .addApiKey(
    {
      type: 'apiKey',
      name: 'x-metrics-api-key',
      in: 'header',
      description:
        'Metrics scrape API key (GET /metrics when METRICS_API_KEY is set)',
    },
    'metrics-api-key',
  )
  .build();

export const swaggerDocumentOptions: SwaggerDocumentOptions = {
  deepScanRoutes: true,
  operationIdFactory: (_: string, methodKey: string) => methodKey,
};
