import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { USER_ENTITY_INCLUDE_ENUM } from '../../entities/user.entity';
import {
  applyUserRelations,
  USER_QUERY_ALIAS,
} from '../../utils/apply-user-relations';
import { GetUserDto } from './get-user.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetUserUseCase {
  constructor(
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

    const queryBuilder = userRepository.createQueryBuilder(USER_QUERY_ALIAS);

    // WHERE CONDITIONS

    if (id) {
      queryBuilder.where(`${USER_QUERY_ALIAS}.id = :id`, { id });
    } else if (email) {
      queryBuilder.where(`${USER_QUERY_ALIAS}.email = :email`, { email });
    } else if (omnilockUsername) {
      queryBuilder.where(
        `${USER_QUERY_ALIAS}.omnilockUsername = :omnilockUsername`,
        {
          omnilockUsername,
        },
      );
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: USER_QUERY_ALIAS,
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: userRepository,
      alias: USER_QUERY_ALIAS,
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
        alias: USER_QUERY_ALIAS,
        sensitiveFields,
      });
    }

    // INCLUDE RELATIONS

    const normalizedIncludeRelations = includeRelations
      ? (ClassTransformerUtils.transformToStringArray(
          includeRelations,
        ) as USER_ENTITY_INCLUDE_ENUM[])
      : undefined;

    applyUserRelations({
      queryBuilder,
      repository: userRepository,
      alias: USER_QUERY_ALIAS,
      includeRelations: normalizedIncludeRelations,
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

    // RESPONSE

    return { data: user };
  }
}
