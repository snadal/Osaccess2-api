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

import { Zone } from '../../entities/zone.entity';
import { GetZoneDto } from './get-zone.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetZoneUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    getZoneDto: GetZoneDto,
  ): Promise<CommonSingleResponseDto<Zone>> {
    // INPUT DESTRUCTURING

    const { id, name, includeDeleted, fields, includeRelations } = getZoneDto;

    // INPUT VALIDATION

    // At least one of id or name must be provided
    if (!id && !name) {
      throw new BadRequestException(
        'Missing required fields. Please provide id or name.',
      );
    }

    // REPOSITORY

    const zoneRepository: Repository<Zone> =
      await this.repositoryService.getRepository(Zone);

    // BUILD QUERY

    const queryBuilder = zoneRepository.createQueryBuilder('zone');

    // WHERE CONDITIONS

    if (id) {
      queryBuilder.where('zone.id = :id', { id });
    } else if (name) {
      queryBuilder.where('zone.name = :name', { name });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'zone',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: zoneRepository,
      alias: 'zone',
      fields,
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: zoneRepository,
      alias: 'zone',
      relations: includeRelations,
    });

    // QUERY EXECUTION

    const zone = await RepositoryUtils.getEntityByQueryBuilder<Zone>({
      queryBuilder,
      logger: this.logger,
    });

    if (!zone) {
      const identifier = id ? `ID ${id}` : `name ${name}`;
      throw new NotFoundException(
        `Zone with ${identifier} not found. Please provide a valid identifier.`,
      );
    }

    // RESPONSE
    return { data: zone };
  }
}
