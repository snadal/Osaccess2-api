import {
  MiddlewareConsumer,
  Module,
  RequestMethod,
  Scope,
  ValidationPipe,
} from '@nestjs/common';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { CoreModule } from 'src/modules/core/core.module';
import { LoggingExceptionFilter } from 'src/modules/core/log/exception-filter/log.exception-filter';
import { LoggingInterceptor } from 'src/modules/core/log/interceptor/log.interceptor';
import { RequestMiddleware } from 'src/modules/core/tenant/middleware/request.middleware';
import { ApiKeyOrJwtGuard } from 'src/modules/extension/auth/guards/api-key-or-jwt.guard';
import { RolesGuard } from 'src/modules/extension/auth/guards/roles.guard';
import { ExtensionModule } from 'src/modules/extension/extension.module';
import { IntegrationModule } from 'src/modules/integration/integration.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';

@Module({
  imports: [RepositoryModule, CoreModule, ExtensionModule, IntegrationModule],
  controllers: [],
  providers: [
    {
      // Global validation pipe. Validate the request body.
      provide: APP_PIPE,
      useClass: ValidationPipe,
    },
    {
      // Global interceptor. Intercepts all the requests and responses after guards.
      provide: APP_INTERCEPTOR,
      scope: Scope.REQUEST,
      useClass: LoggingInterceptor,
    },
    {
      // Global exception filter. Catch guards exceptions thrown by the application.
      provide: APP_FILTER,
      scope: Scope.REQUEST,
      useClass: LoggingExceptionFilter,
    },
    {
      // Global authentication guard
      provide: APP_GUARD,
      useClass: ApiKeyOrJwtGuard,
    },
    {
      // Global roles guard, mandatory after the api-key-or-jwt guard.
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {
  // Middleware for adding tenant to request.
  // Middleware for adding requestId to request.
  configure(consumer: MiddlewareConsumer): void {
    consumer
      .apply(RequestMiddleware)
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}

/*
Request → Middleware → Guards → Interceptors → Pipes → Controller → Response
                ↓
         Exception Filter (si hay errores)
*/
