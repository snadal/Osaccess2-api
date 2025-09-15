import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import {
  corsOptions,
  API_VERSION,
  PORT,
  swaggerConfig,
  swaggerDocumentOptions,
  NODE_ENV,
} from './config';
import { SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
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
  await app.listen(PORT, () =>
    console.log(
      `DOSAccessService 2.0 with version ${API_VERSION} server running at http://localhost:${PORT} in ${NODE_ENV} mode.`,
    ),
  );
}
bootstrap();
