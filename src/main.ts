import { Logger, VersioningType } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { SwaggerModule } from '@nestjs/swagger';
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

  // Configure Swagger API documentation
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

  // Set global API prefix and versioning
  app.setGlobalPrefix('api'); // All routes will be prefixed with /api
  app.enableVersioning({
    type: VersioningType.URI, // Version in URL path (e.g., /api/v1/tenants)
    defaultVersion: '1', // Default version when none specified
  });

  // App listen.
  await app.listen(PORT);

  logger.log(
    `DOSAccessService 2.0 with version ${API_VERSION} server running at http://localhost:${PORT} in ${NODE_ENV} mode.`,
  );
}
void bootstrap();
