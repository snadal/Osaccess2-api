import { Module, ValidationPipe, Scope } from '@nestjs/common';
import { CoreModule } from './modules/core/core.module';
import { ServicesModule } from './modules/services/services.module';
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { LoggingExceptionFilter } from './modules/core/log/exception-filter/log.exception-filter';
import { LoggingInterceptor } from './modules/core/log/interceptor/log.interceptor';
import { ExtensionModule } from './modules/extension/extension.module';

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
  ],
})
export class AppModule {}
