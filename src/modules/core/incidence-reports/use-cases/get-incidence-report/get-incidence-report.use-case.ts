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

import { IncidenceReport } from '../../entities/incidence-report.entity';
import { GetIncidenceReportDto } from './get-incidence-report.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetIncidenceReportUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    getIncidenceReportDto: GetIncidenceReportDto,
  ): Promise<CommonSingleResponseDto<IncidenceReport>> {
    const { id, traceId, includeDeleted, fields, includeRelations } =
      getIncidenceReportDto;

    if (!id && !traceId) {
      throw new BadRequestException(
        'Missing required fields. Please provide id or traceId.',
      );
    }

    const incidenceReportRepository: Repository<IncidenceReport> =
      await this.repositoryService.getRepository(IncidenceReport);

    const queryBuilder =
      incidenceReportRepository.createQueryBuilder('incidenceReport');

    if (id) {
      queryBuilder.where('incidenceReport.id = :id', { id });
    } else if (traceId) {
      queryBuilder.where('incidenceReport.traceId = :traceId', { traceId });
    }

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'incidenceReport',
      includeDeleted,
    });

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: incidenceReportRepository,
      alias: 'incidenceReport',
      fields,
    });

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: incidenceReportRepository,
      alias: 'incidenceReport',
      relations: includeRelations as any[],
    });

    const incidenceReport =
      await RepositoryUtils.getEntityByQueryBuilder<IncidenceReport>({
        queryBuilder,
        logger: this.logger,
      });

    if (!incidenceReport) {
      const identifier = id ? `ID ${id}` : `traceId ${traceId}`;
      throw new NotFoundException(
        `IncidenceReport with ${identifier} not found. Please provide a valid identifier.`,
      );
    }

    return { data: incidenceReport };
  }
}
