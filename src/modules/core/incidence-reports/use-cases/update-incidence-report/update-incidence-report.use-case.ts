import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { IncidenceReport } from '../../entities/incidence-report.entity';
import { GetIncidenceReportUseCase } from '../get-incidence-report/get-incidence-report.use-case';
import { UpdateIncidenceReportDto } from './update-incidence-report.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpdateIncidenceReportUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly getIncidenceReportUseCase: GetIncidenceReportUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    updateIncidenceReportDto: UpdateIncidenceReportDto,
  ): Promise<CommonSingleResponseDto<IncidenceReport>> {
    const { id } = updateIncidenceReportDto;

    ValidationUtils.validateRequiredFields({ id });

    let existingIncidenceReport: IncidenceReport;
    try {
      const response = await this.getIncidenceReportUseCase.execute({ id });
      existingIncidenceReport = response.data;
    } catch (error) {
      this.logger.warn('PUT /incidence-reports', error.message);
      throw new NotFoundException(`Incidence report not found.`);
    }

    if (
      updateIncidenceReportDto.traceId &&
      updateIncidenceReportDto.traceId !== existingIncidenceReport.traceId
    ) {
      try {
        await RepositoryUtils.checkConflictByFieldName({
          repository:
            await this.repositoryService.getRepository(IncidenceReport),
          value: updateIncidenceReportDto.traceId,
          fieldName: 'traceId',
          logger: this.logger,
        });
      } catch (error) {
        if (error instanceof ConflictException) {
          throw new ConflictException(
            `IncidenceReport with traceId ${updateIncidenceReportDto.traceId} already exists.`,
          );
        }
        throw error;
      }
    }

    const { id: _, ...updateData } = updateIncidenceReportDto;
    if (Object.keys(updateData).length === 0) {
      return {
        data: existingIncidenceReport,
      };
    }

    const incidenceReportRepository: Repository<IncidenceReport> =
      await this.repositoryService.getRepository(IncidenceReport);

    await RepositoryUtils.update({
      repository: incidenceReportRepository,
      criteria: id,
      partialEntity: updateData,
      operation: 'updating',
      logger: this.logger,
    });

    // GET UPDATED INCIDENCE REPORT
    const updatedIncidenceReportResponse =
      await this.getIncidenceReportUseCase.execute({ id });
    const updated = updatedIncidenceReportResponse.data;

    return {
      data: updated,
    };
  }
}
