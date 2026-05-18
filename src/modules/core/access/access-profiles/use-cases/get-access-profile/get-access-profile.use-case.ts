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

    const {
      id,
      name,
      includeDeleted,
      includeRelations: includeRelationsParam,
      include,
      fields,
    } = getAccessProfileDto;
    const includeRelations = includeRelationsParam ?? include;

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
      accessProfileRepository.createQueryBuilder('accessProfile');

    // WHERE CONDITIONS

    if (id) {
      queryBuilder.where('accessProfile.id = :id', { id });
    } else if (name) {
      queryBuilder.where('accessProfile.name = :name', { name });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'accessProfile',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: accessProfileRepository,
      alias: 'accessProfile',
      fields,
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: accessProfileRepository,
      alias: 'accessProfile',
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
