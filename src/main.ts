import { Logger, VersioningType } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { SwaggerModule } from '@nestjs/swagger';
import * as cookieParser from 'cookie-parser';
import { AppModule } from 'src/app.module';
import {
  API_VERSION,
  corsOptions,
  NODE_ENV,
  PORT,
  swaggerConfig,
  swaggerDocumentOptions,
} from 'src/config';

async function bootstrap(): Promise<void> {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);

  // Enable CORS with the configured options.
  app.enableCors(corsOptions);

  // Cookie parsing for HttpOnly auth cookies.
  app.use(cookieParser());

  // Set global API prefix and versioning BEFORE Swagger configuration
  // This ensures Swagger includes the correct paths with api/v1/ prefix
  app.setGlobalPrefix('api'); // All routes will be prefixed with /api
  app.enableVersioning({
    type: VersioningType.URI, // Version in URL path (e.g., /api/v1/tenants)
    defaultVersion: '1', // Default version when none specified
  });

  // Configure Swagger API documentation
  // Must be done AFTER setting global prefix and versioning
  const document = SwaggerModule.createDocument(
    app,
    swaggerConfig,
    swaggerDocumentOptions,
  );
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true, // Persist authorization across page refreshes
    },
  });

  // App listen.
  await app.listen(PORT);

  logger.log(
    `DOSAccessService 2.0 with version ${API_VERSION} server running at http://localhost:${PORT} in ${NODE_ENV} mode.`,
  );
}
void bootstrap();
