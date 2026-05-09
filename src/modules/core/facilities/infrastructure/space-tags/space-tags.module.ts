import { Module } from '@nestjs/common';
import { CreateSpaceTagController } from 'src/modules/core/facilities/infrastructure/space-tags/use-cases/create-space-tag/create-space-tag.controller';
import { CreateSpaceTagUseCase } from 'src/modules/core/facilities/infrastructure/space-tags/use-cases/create-space-tag/create-space-tag.use-case';
import { DeleteSpaceTagController } from 'src/modules/core/facilities/infrastructure/space-tags/use-cases/delete-space-tag/delete-space-tag.controller';
import { DeleteSpaceTagUseCase } from 'src/modules/core/facilities/infrastructure/space-tags/use-cases/delete-space-tag/delete-space-tag.use-case';
import { GetSpaceTagController } from 'src/modules/core/facilities/infrastructure/space-tags/use-cases/get-space-tag/get-space-tag.controller';
import { GetSpaceTagUseCase } from 'src/modules/core/facilities/infrastructure/space-tags/use-cases/get-space-tag/get-space-tag.use-case';
import { ListSpaceTagsController } from 'src/modules/core/facilities/infrastructure/space-tags/use-cases/list-space-tags/list-space-tags.controller';
import { ListSpaceTagsUseCase } from 'src/modules/core/facilities/infrastructure/space-tags/use-cases/list-space-tags/list-space-tags.use-case';
import { UpdateSpaceTagController } from 'src/modules/core/facilities/infrastructure/space-tags/use-cases/update-space-tag/update-space-tag.controller';
import { UpdateSpaceTagUseCase } from 'src/modules/core/facilities/infrastructure/space-tags/use-cases/update-space-tag/update-space-tag.use-case';
import { RepositoryModule } from 'src/modules/repository/repository.module';
import { ConsoleLoggerModule } from 'src/shared/logging/console-logger/console-logger.module';

@Module({
  imports: [RepositoryModule, ConsoleLoggerModule],
  controllers: [
    CreateSpaceTagController,
    GetSpaceTagController,
    ListSpaceTagsController,
    UpdateSpaceTagController,
    DeleteSpaceTagController,
  ],
  providers: [
    CreateSpaceTagUseCase,
    GetSpaceTagUseCase,
    ListSpaceTagsUseCase,
    UpdateSpaceTagUseCase,
    DeleteSpaceTagUseCase,
  ],
  exports: [
    CreateSpaceTagUseCase,
    GetSpaceTagUseCase,
    ListSpaceTagsUseCase,
    UpdateSpaceTagUseCase,
    DeleteSpaceTagUseCase,
  ],
})
export class SpaceTagsModule {}
