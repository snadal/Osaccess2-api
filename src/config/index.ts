import * as dotenv from 'dotenv';
import { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface';
import { DocumentBuilder } from '@nestjs/swagger';
import { SwaggerDocumentOptions } from '@nestjs/swagger';

// Load environment variables from .env file.
dotenv.config();

// Load environment variables.
export const {
  API_VERSION = '0.14.0',
  NODE_ENV = 'development',
  PORT = 56220,
  TENANT_HEADER = 'x-tenant-id',
  OSADMIN_SERVICE_ENV = 'local', // 'local' or 'production' replace it with ENV.
  // OSADMIN_SERVICE_ENV = 'production', // 'local' or 'production' replace it with ENV.
  OSADMIN_SERVICE_URL_PRODUCTION = 'https://service.osadmin.cloud/api',
  OSADMIN_SERVICE_URL_LOCAL = 'http://localhost:56210/api',
  OMNILOCK_SERVICE_URL = 'https://api.rentandpass.com', //'http://localhost:3009',
  OSQUEUE_SERVICE_URL = '',
  JWT_SECRET = 'your_jwt_secret',
  JWT_EXPIRES_IN = '30d',
  B_DATA_SOURCE_SYNCRONIZE = 'false',
  B_DATA_SOURCE_LOGGING = 'false',
  B_DATA_SOURCE_SSL = 'false',
  B_HANDLE_EXCEPTION_LOGGING = 'false',
  AWS_ACCESS_KEY_ID = '************',
  AWS_SECRET_ACCESS_KEY = '********************************',
  AWS_REGION = 'us-east-1',
} = process.env;

// OSADMIN_SERVICE_URL.
export const OSADMIN_SERVICE_URL =
  OSADMIN_SERVICE_ENV === 'production'
    ? OSADMIN_SERVICE_URL_PRODUCTION
    : OSADMIN_SERVICE_URL_LOCAL;

// CORS options.
export const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    // Allow localhost and specific domains.
    const allowedOrigins = [
      'https://d8xu27di2wrb6.cloudfront.net',
      'http://osaccess-web-2.s3-website.eu-south-2.amazonaws.com',
      'http://localhost:5173',
    ];

    // Validate domains ending in .localhost:56221
    if (origin && origin.endsWith('.localhost:56221')) {
      callback(null, true);
      return;
    }

    // Validate domains ending in .osaccess.cloud
    if (origin && origin.endsWith('.osaccess.cloud')) {
      callback(null, true);
      return;
    }

    // Validate other allowed origins.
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

// Swagger configuration.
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
  operationIdFactory: (controllerKey: string, methodKey: string) => methodKey,
};
