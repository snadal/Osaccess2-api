import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Building } from '../../entities/building.entity';
import { GetBuildingDto } from './get-building.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetBuildingUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    getBuildingDto: GetBuildingDto,
  ): Promise<CommonSingleResponseDto<Building>> {
    // INPUT DESTRUCTURING

    const { id, name, includeDeleted, fields, includeRelations } =
      getBuildingDto;

    // INPUT VALIDATION

    // At least one of id or name must be provided
    if (!id && !name) {
      throw new BadRequestException(
        'Missing required fields. Please provide id or name.',
      );
    }

    // REPOSITORY

    const buildingRepository: Repository<Building> =
      await this.repositoryService.getRepository(Building);

    // BUILD QUERY

    const queryBuilder = buildingRepository.createQueryBuilder('building');

    // WHERE CONDITIONS

    if (id) {
      queryBuilder.where('building.id = :id', { id });
    } else if (name) {
      queryBuilder.where('building.name = :name', { name });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'building',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: buildingRepository,
      alias: 'building',
      fields,
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: buildingRepository,
      alias: 'building',
      relations: includeRelations,
    });

    // QUERY EXECUTION

    const building = await RepositoryUtils.getEntityByQueryBuilder<Building>({
      queryBuilder,
      logger: this.logger,
    });

    if (!building) {
      const identifier = id ? `ID ${id}` : `name ${name}`;
      throw new NotFoundException(
        `Building with ${identifier} not found. Please provide a valid identifier.`,
      );
    }

    // RESPONSE
    return { data: building };
  }
}
