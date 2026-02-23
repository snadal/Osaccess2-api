import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { IncidenceReport } from '../../entities/incidence-report.entity';
import { CreateIncidenceReportDto } from './create-incidence-report.dto';

@Injectable({ scope: Scope.REQUEST })
export class CreateIncidenceReportUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    createIncidenceReportDto: CreateIncidenceReportDto,
  ): Promise<CommonSingleResponseDto<IncidenceReport>> {
    const { traceId, message } = createIncidenceReportDto;

    const incidenceReportRepository: Repository<IncidenceReport> =
      await this.repositoryService.getRepository(IncidenceReport);

    await RepositoryUtils.checkConflictByFieldName({
      repository: incidenceReportRepository,
      value: traceId,
      fieldName: 'traceId',
      logger: this.logger,
    });

    const createdIncidenceReportModel = incidenceReportRepository.create({
      traceId,
      message,
    });

    const savedIncidenceReport = await RepositoryUtils.save({
      repository: incidenceReportRepository,
      entity: createdIncidenceReportModel,
      operation: 'creating',
      logger: this.logger,
    });

    return { data: savedIncidenceReport };
  }
}
