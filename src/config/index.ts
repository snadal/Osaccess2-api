import * as dotenv from 'dotenv';
import { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface';
import { DocumentBuilder } from '@nestjs/swagger';
import { SwaggerDocumentOptions } from '@nestjs/swagger';

// Load environment variables from .env file.
dotenv.config();

// Load environment variables.
export const {
  TENANT_HEADER = 'x-tenant-id',
  OSADMIN_SERVICE_URL = 'http://localhost:6000',
  RENT_AND_PASS_SERVICE_URL = 'http://192.168.77.132:3009',
  API_KEY = 'your_api_key',
  JWT_SECRET = 'your_jwt_secret',
  JWT_EXPIRES_IN = '30d',
  B_DATA_SOURCE_SYNCRONIZE = 'false',
  B_DATA_SOURCE_LOGGING = 'false',
  B_HANDLE_EXCEPTION_LOGGING = 'false',
  AWS_ACCESS_KEY_ID = '************',
  AWS_SECRET_ACCESS_KEY = '********************************',
  AWS_REGION = 'us-east-1',
} = process.env;

// CORS options.
export const corsOptions: CorsOptions = {
  origin: ['*'],
  methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  credentials: true,
};

// Swagger configuration.
export const swaggerConfig = new DocumentBuilder()
  .setTitle('OSAcess API Documentation')
  .setDescription('The API description')
  .setVersion('1.0')
  .build();

export const swaggerDocumentOptions: SwaggerDocumentOptions = {
  deepScanRoutes: true,
  operationIdFactory: (controllerKey: string, methodKey: string) => methodKey,
};
