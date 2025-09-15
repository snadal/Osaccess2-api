import {
  Module,
  ValidationPipe,
  Scope,
  MiddlewareConsumer,
  RequestMethod,
} from '@nestjs/common';
import { CoreModule } from './modules/core/core.module';
import { ServicesModule } from './modules/services/services.module';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { LoggingExceptionFilter } from './modules/core/log/exception-filter/log.exception-filter';
import { LoggingInterceptor } from './modules/core/log/interceptor/log.interceptor';
import { ExtensionModule } from './modules/extension/extension.module';
import { RolesGuard } from './modules/core/auth/guards/roles.guard';
import { ApiKeyOrJwtGuard } from './modules/core/auth/guards/api-key-or-jwt.guard';
import { TenantThroughRequestMiddleware } from './modules/core/tenant/middleware/tenant-through-request.middleware';

@Module({
  imports: [CoreModule, ExtensionModule, ServicesModule],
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
  // Middleware for adding tenant to request. Tenant has the API-KEY.
  // Middleware for adding requestId to request.
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(TenantThroughRequestMiddleware)
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }
}
