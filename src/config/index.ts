import { type CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface';
import { DocumentBuilder, type SwaggerDocumentOptions } from '@nestjs/swagger';
import * as dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

// Load environment variables
export const {
  API_VERSION = '0.36.0',
  NODE_ENV = 'development',
  PORT = 56220,
  OSADMIN_SERVICE_ENV = 'local', // 'local' or 'production' replace it with ENV.
  OSADMIN_SERVICE_URL_PRODUCTION = 'https://service.osadmin.cloud',
  OSADMIN_SERVICE_URL_LOCAL = 'http://localhost:56210',
  DB_SYNCRONIZE = 'false',
  DB_SQL_LOGGING = 'false',
  JWT_SECRET = 'your_jwt_secret',
  JWT_EXPIRES_IN = '30d',
  AUTH_COOKIE_NAME = 'osaccess_at',
  AUTH_COOKIE_DOMAIN = '', // e.g. ".osaccess.cloud" in production; empty for local
  AUTH_COOKIE_SECURE = '', // "true"/"false" override
  AUTH_COOKIE_SAMESITE = 'lax', // lax|strict|none
  AUTH_COOKIE_MAX_AGE_MS = '', // override; empty = default (30 days)
  AWS_SES_ACCESS_KEY_ID = '************',
  AWS_SES_SECRET_ACCESS_KEY = '********************************',
  AWS_SES_REGION = 'us-east-1',
} = process.env;

export const authCookieName = AUTH_COOKIE_NAME;
export const authCookieDomain = AUTH_COOKIE_DOMAIN?.trim() || undefined;
export const authCookieSameSite = (AUTH_COOKIE_SAMESITE?.toLowerCase() ||
  'lax') as 'lax' | 'strict' | 'none';
export const authCookieSecure =
  AUTH_COOKIE_SECURE?.trim() === ''
    ? NODE_ENV === 'production'
    : AUTH_COOKIE_SECURE?.trim().toLowerCase() === 'true';
export const authCookieMaxAgeMs = AUTH_COOKIE_MAX_AGE_MS?.trim()
  ? Number(AUTH_COOKIE_MAX_AGE_MS)
  : 30 * 24 * 60 * 60 * 1000;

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
      'http://localhost:5173',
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
  methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'x-tenant-id'],
  credentials: true,
};

// Swagger configuration
export const swaggerConfig = new DocumentBuilder()
  .setTitle('OSAccess API Documentation')
  .setDescription('The API description')
  .setVersion('1.0')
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
  .build();

export const swaggerDocumentOptions: SwaggerDocumentOptions = {
  deepScanRoutes: true,
  operationIdFactory: (_: string, methodKey: string) => methodKey,
};
