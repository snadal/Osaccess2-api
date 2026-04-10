import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { User } from '../../entities/user.entity';
import { GetUserDto } from './get-user.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetUserUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    getUserDto: GetUserDto,
  ): Promise<CommonSingleResponseDto<User>> {
    // INPUT DESTRUCTURING

    const {
      id,
      email,
      omnilockUsername,
      includeDeleted,
      includeSensitiveFields,
      fields,
      includeRelations,
    } = getUserDto;

    // INPUT VALIDATION

    // At least one of id, email, or omnilockUsername must be provided
    if (!id && !email && !omnilockUsername) {
      throw new BadRequestException(
        'Missing required fields. Please provide id, email, or omnilockUsername.',
      );
    }

    // REPOSITORY

    const userRepository: Repository<User> =
      await this.repositoryService.getRepository(User);

    // BUILD QUERY

    const queryBuilder = userRepository.createQueryBuilder('user');

    // WHERE CONDITIONS

    if (id) {
      queryBuilder.where('user.id = :id', { id });
    } else if (email) {
      queryBuilder.where('user.email = :email', { email });
    } else if (omnilockUsername) {
      queryBuilder.where('user.omnilockUsername = :omnilockUsername', {
        omnilockUsername,
      });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'user',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: userRepository,
      alias: 'user',
      fields,
    });

    // INCLUDE SENSITIVE FIELDS

    if (includeSensitiveFields) {
      const sensitiveFields = [
        'password',
        'omnilockUsername',
        'omnilockPassword',
      ];
      RepositoryUtils.applySensitiveFields({
        queryBuilder,
        repository: userRepository,
        alias: 'user',
        sensitiveFields,
      });
    }

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: userRepository,
      alias: 'user',
      relations: includeRelations,
    });

    // QUERY EXECUTION

    const user = await RepositoryUtils.getEntityByQueryBuilder<User>({
      queryBuilder,
      logger: this.logger,
    });

    if (!user) {
      const identifier = id
        ? `ID ${id}`
        : email
          ? `email ${email}`
          : `omnilockUsername ${omnilockUsername}`;
      throw new NotFoundException(
        `User with ${identifier} not found. Please provide a valid identifier.`,
      );
    }

    // UPDATE LAST ACTIVITY AT WHEN GET USER/ME

    if (
      this.requestContext.currentUser &&
      user.id === this.requestContext.currentUser.id
    ) {
      // Use update() instead of save() to avoid overwriting fields that weren't loaded
      // (like password when select: false or not in fields array)
      await RepositoryUtils.update({
        repository: userRepository,
        criteria: user.id,
        partialEntity: {
          lastActivityAt: new Date(),
        },
        operation: 'updating',
        logger: this.logger,
      });
      user.lastActivityAt = new Date();
    }

    // RESPONSE

    return { data: user };
  }
}
