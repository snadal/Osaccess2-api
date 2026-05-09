import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { SpaceGroup } from 'src/modules/core/facilities/infrastructure/space-groups/entities/space-group.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { GetSpaceGroupDto } from './get-space-group.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetSpaceGroupUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    getSpaceGroupDto: GetSpaceGroupDto,
  ): Promise<CommonSingleResponseDto<SpaceGroup>> {
    // INPUT DESTRUCTURING
    const { id, name, includeDeleted, fields, includeRelations } =
      getSpaceGroupDto;

    // INPUT VALIDATION
    if (!id && !name) {
      throw new BadRequestException(
        'Missing required fields. Please provide id or name.',
      );
    }

    // REPOSITORY
    const spaceGroupRepository: Repository<SpaceGroup> =
      await this.repositoryService.getRepository(SpaceGroup);

    // BUILD QUERY
    const queryBuilder = spaceGroupRepository.createQueryBuilder('spaceGroup');

    // WHERE CONDITIONS
    if (id) {
      queryBuilder.where('spaceGroup.id = :id', { id });
    } else if (name) {
      queryBuilder.where('spaceGroup.name = :name', { name });
    }

    // INCLUDE DELETED RECORDS
    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'spaceGroup',
      includeDeleted,
    });

    // FIELD SELECTION
    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: spaceGroupRepository,
      alias: 'spaceGroup',
      fields: fields as unknown as string[],
    });

    // INCLUDE RELATIONS
    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: spaceGroupRepository,
      alias: 'spaceGroup',
      relations: includeRelations as unknown as string[],
    });

    // QUERY EXECUTION
    const spaceGroup =
      await RepositoryUtils.getEntityByQueryBuilder<SpaceGroup>({
        queryBuilder,
        logger: this.logger,
      });

    if (!spaceGroup) {
      const identifier = id ? `ID ${id}` : `name ${name}`;
      throw new NotFoundException(
        `Space group with ${identifier} not found. Please provide a valid identifier.`,
      );
    }

    // RESPONSE
    return { data: spaceGroup };
  }
}
