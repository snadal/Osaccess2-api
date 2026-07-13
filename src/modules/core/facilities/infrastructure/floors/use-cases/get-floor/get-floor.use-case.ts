import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Floor } from '../../entities/floor.entity';
import { GetFloorDto } from './get-floor.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetFloorUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    getFloorDto: GetFloorDto,
  ): Promise<CommonSingleResponseDto<Floor>> {
    // INPUT DESTRUCTURING

    const { id, name, includeDeleted, fields, includeRelations } = getFloorDto;

    // INPUT VALIDATION

    // At least one of id or name must be provided
    if (!id && !name) {
      throw new BadRequestException(
        'Missing required fields. Please provide id or name.',
      );
    }

    // REPOSITORY

    const floorRepository: Repository<Floor> =
      await this.repositoryService.getRepository(Floor);

    // BUILD QUERY

    const queryBuilder = floorRepository.createQueryBuilder('floor');

    // WHERE CONDITIONS

    if (id) {
      queryBuilder.where('floor.id = :id', { id });
    } else if (name) {
      queryBuilder.where('floor.name = :name', { name });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'floor',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: floorRepository,
      alias: 'floor',
      fields,
    });

    RepositoryUtils.ensureDeferredRelationJoinColumns({
      queryBuilder,
      repository: floorRepository,
      alias: 'floor',
      relations: includeRelations,
      fields,
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: floorRepository,
      alias: 'floor',
      relations: includeRelations,
    });

    // QUERY EXECUTION

    const floor = await RepositoryUtils.getEntityByQueryBuilder<Floor>({
      queryBuilder,
      logger: this.logger,
    });

    if (!floor) {
      const identifier = id ? `ID ${id}` : `name ${name}`;
      throw new NotFoundException(
        `Floor with ${identifier} not found. Please provide a valid identifier.`,
      );
    }

    // RESPONSE

    return { data: floor };
  }
}
