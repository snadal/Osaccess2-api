import { MiddlewareConsumer, Module } from '@nestjs/common';
import { CoreModule } from 'src/modules/core/core.module';
import { ExtensionsModule } from 'src/modules/extensions/extensions.module';
import { HealthModule } from 'src/modules/health/health.module';
import { IntegrationsModule } from 'src/modules/integrations/integrations.module';
import { MetricsModule } from 'src/modules/metrics/metrics.module';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { TraceIdMiddleware } from 'src/shared/logging/middleware';
import { SharedModule } from 'src/shared/shared.module';

@Module({
  imports: [
    MetricsModule,
    RepositoryModule,
    SharedModule, // Import the SharedModule first so it is globally available
    HealthModule,
    CoreModule,
    ExtensionsModule,
    IntegrationsModule,
  ],
  controllers: [],
  providers: [],
  exports: [],
})
export class AppModule {
  // Middleware for adding traceId to the request object
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(TraceIdMiddleware).forRoutes('*');
  }
}

/*
Flow of the request:
Request → Middleware → Guards → Interceptors → Pipes → Controller → Response
                ↓
         Exception Filter (if there are errors)
*/
