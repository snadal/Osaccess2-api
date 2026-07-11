import { Logger, VersioningType } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import type { Express } from 'express';
import { AppModule } from 'src/app.module';
import {
  API_VERSION,
  corsOptions,
  JWT_SECRET,
  metricsApiKey,
  metricsEnabled,
  NODE_ENV,
  PORT,
  swaggerConfig,
  swaggerDocumentOptions,
} from 'src/config';

async function bootstrap(): Promise<void> {
  const logger = new Logger('Bootstrap');

  // Fail fast in production if JWT_SECRET is missing or still the insecure default
  const isProduction = NODE_ENV === 'production';
  const isInsecureSecret = !JWT_SECRET || JWT_SECRET === 'your_jwt_secret';
  if (isProduction && isInsecureSecret) {
    logger.error(
      'JWT_SECRET environment variable is not set or is using the insecure default value. ' +
        'Set a strong, unique secret before starting the service in production.',
    );
    process.exit(1);
  }
  if (!isProduction && isInsecureSecret) {
    logger.warn(
      'JWT_SECRET is using the insecure default value. ' +
        'This is only permitted in development — never deploy this to production.',
    );
  }

  if (isProduction && metricsEnabled && !metricsApiKey) {
    logger.error(
      'METRICS_API_KEY is not set. Set a strong secret when METRICS_ENABLED=true in production.',
    );
    process.exit(1);
  }

  const app = await NestFactory.create(AppModule);

  if (isProduction) {
    (app.getHttpAdapter().getInstance() as Express).set('trust proxy', 1);
  }

  // Enable CORS with the configured options.
  app.enableCors(corsOptions);

  // Cookie parsing for HttpOnly auth cookies.
  app.use(cookieParser());

  // Enable URI versioning. Routes will be exposed under /v1/*
  app.enableVersioning({
    type: VersioningType.URI, // Version in URL path (e.g., /v1/tenants)
    defaultVersion: '1', // Default version when none specified
  });

  // Configure Swagger API documentation
  // Must be done AFTER versioning is configured
  const document = SwaggerModule.createDocument(
    app,
    swaggerConfig,
    swaggerDocumentOptions,
  );
  SwaggerModule.setup('docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true, // Persist authorization across page refreshes
    },
  });

  // App listen.
  await app.listen(PORT);

  logger.log(
    `OSAccess 2 API with version ${API_VERSION} server running at http://localhost:${PORT} in ${NODE_ENV} mode.`,
  );
}
void bootstrap();
