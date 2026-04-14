import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { AccessProfile } from '../../entities/access-profile.entity';
import { GetAccessProfileDto } from './get-access-profile.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetAccessProfileUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    getAccessProfileDto: GetAccessProfileDto,
  ): Promise<CommonSingleResponseDto<AccessProfile>> {
    // INPUT DESTRUCTURING

    const { id, name, includeDeleted, includeRelations, fields } =
      getAccessProfileDto;

    // INPUT VALIDATION

    // At least one of id or name must be provided
    if (!id && !name) {
      throw new BadRequestException(
        'Missing required fields. Please provide id or name.',
      );
    }

    // REPOSITORY

    const accessProfileRepository: Repository<AccessProfile> =
      await this.repositoryService.getRepository(AccessProfile);

    // BUILD QUERY

    const queryBuilder =
      accessProfileRepository.createQueryBuilder('access-profile');

    // WHERE CONDITIONS

    if (id) {
      queryBuilder.where('access-profile.id = :id', { id });
    } else if (name) {
      queryBuilder.where('access-profile.name = :name', { name });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'access-profile',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: accessProfileRepository,
      alias: 'access-profile',
      fields,
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: accessProfileRepository,
      alias: 'access-profile',
      relations: includeRelations,
    });

    // QUERY EXECUTION

    const accessProfile =
      await RepositoryUtils.getEntityByQueryBuilder<AccessProfile>({
        queryBuilder,
        logger: this.logger,
      });

    if (!accessProfile) {
      const identifier = id ? `ID ${id}` : `name ${name}`;
      throw new NotFoundException(
        `AccessProfile with ${identifier} not found. Please provide a valid identifier.`,
      );
    }

    // RESPONSE

    return { data: accessProfile };
  }
}
