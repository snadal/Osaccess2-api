import { Logger, ValidationPipe } from '@nestjs/common';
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

  // Pipes.
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true, // Transform input payload into class instances.
      whitelist: true, // Remove unknown fields from the DTO.
      forbidNonWhitelisted: true, // Throw an error if there are unallowed fields.
      validationError: { target: false }, // Do not include the validated object in errors.
    }),
  );

  // Swagger.
  const document = SwaggerModule.createDocument(
    app,
    swaggerConfig,
    swaggerDocumentOptions,
  );
  SwaggerModule.setup('api/docs', app, document);

  // Set the global prefix. // URL/api/v1/resourses
  app.setGlobalPrefix('api');

  // Set the versioning.
  /*   app.enableVersioning({
    type: VersioningType.URI,
defaultVersion: '1',
  }); */

  // App listen.
  await app.listen(PORT);

  logger.log(
    `DOSAccessService 2.0 with version ${API_VERSION} server running at http://localhost:${PORT} in ${NODE_ENV} mode.`,
  );
}
void bootstrap();
