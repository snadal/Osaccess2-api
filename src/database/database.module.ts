import { Module } from '@nestjs/common';

import { MigrationService } from './use-cases/migration/migration.service';
import { RemigrationService } from './use-cases/remigration/remigration.service';

@Module({
  providers: [MigrationService, RemigrationService],
  exports: [MigrationService, RemigrationService],
})
export class DatabaseModule {}
