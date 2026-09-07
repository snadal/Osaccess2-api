import { Injectable, Scope, UnauthorizedException } from '@nestjs/common';
import { randomBytes } from 'crypto';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

export interface EdgeApiKeyPayload {
  apiKey: string;
}

@Injectable({ scope: Scope.REQUEST })
export class GetEdgeApiKeyUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly requestContext: RequestContextService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(): Promise<CommonSingleResponseDto<EdgeApiKeyPayload>> {
    const userId = this.requestContext.currentUser?.id;
    if (!userId) {
      throw new UnauthorizedException('Authentication is required');
    }

    const userRepository = await this.repositoryService.getRepository(User);
    const user = await userRepository
      .createQueryBuilder('user')
      .addSelect('user.apiKey')
      .where('user.id = :id', { id: userId })
      .andWhere('user.isActive = :isActive', { isActive: true })
      .getOne();

    if (!user) {
      throw new UnauthorizedException('Invalid user');
    }

    if (!user.apiKey?.trim()) {
      user.apiKey = `osa_${randomBytes(32).toString('hex')}`;
      await userRepository.save(user);
      this.logger.info(
        'GetEdgeApiKeyUseCase',
        `Generated Edge API key for user ${userId}`,
      );
    }

    return { data: { apiKey: user.apiKey } };
  }
}
