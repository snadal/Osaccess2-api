import { Injectable, Scope } from '@nestjs/common';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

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
