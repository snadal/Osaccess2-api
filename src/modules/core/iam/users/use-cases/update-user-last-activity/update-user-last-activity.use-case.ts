import { Injectable, Scope } from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { User } from '../../entities/user.entity';

@Injectable({ scope: Scope.REQUEST })
export class UpdateUserLastActivityUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(userId: number): Promise<void> {
    const userRepository = await this.repositoryService.getRepository(User);

    await RepositoryUtils.update({
      repository: userRepository,
      criteria: userId,
      partialEntity: { lastActivityAt: new Date() },
      operation: 'updating',
      logger: this.logger,
    });
  }
}
