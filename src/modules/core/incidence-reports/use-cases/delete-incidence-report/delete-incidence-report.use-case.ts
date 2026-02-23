import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { IncidenceReport } from '../../entities/incidence-report.entity';
import { DeleteIncidenceReportDto } from './delete-incidence-report.dto';

@Injectable({ scope: Scope.REQUEST })
export class DeleteIncidenceReportUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    deleteIncidenceReportDto: DeleteIncidenceReportDto,
  ): Promise<CommonDeleteResponseDto> {
    const { id } = deleteIncidenceReportDto;

    ValidationUtils.validateRequiredFields({ id });

    const incidenceReportRepository: Repository<IncidenceReport> =
      await this.repositoryService.getRepository(IncidenceReport);

    const existingIncidenceReport = await incidenceReportRepository.findOne({
      where: { id, isActive: true },
    });

    if (!existingIncidenceReport) {
      throw new NotFoundException(`Incidence report with id ${id} not found.`);
    }

    existingIncidenceReport.isActive = false;
    existingIncidenceReport.deletedAt = new Date();
    await RepositoryUtils.save({
      repository: incidenceReportRepository,
      entity: existingIncidenceReport,
      operation: 'deleting',
      logger: this.logger,
    });

    return { data: { message: 'Incidence report deleted successfully' } };
  }
}
