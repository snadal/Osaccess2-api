import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { ListHttpLogsUseCase } from 'src/modules/core/http-logs/use-cases/list-http-logs/list-http-logs.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonListResponseDto } from 'src/shared/common/dto';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/shared/common/dto/common-pagination.dto';
import { buildListResponse, RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { IncidenceReport } from '../../entities/incidence-report.entity';
import { ListIncidenceReportsDto } from './list-incidence-reports.dto';

@Injectable({ scope: Scope.REQUEST })
export class ListIncidenceReportsUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly listHttpLogsUseCase: ListHttpLogsUseCase,
  ) {}

  async execute(
    listIncidenceReportsDto: ListIncidenceReportsDto,
  ): Promise<CommonListResponseDto<IncidenceReport>> {
    const {
      ids,
      traceId,
      message,
      includeDeleted,
      fields,
      includeRelations,
      page = 1,
      limit = 10,
      sort = COMMON_PAGINATION_SORT_ENUM.ID,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listIncidenceReportsDto;

    const incidenceReportRepository: Repository<IncidenceReport> =
      await this.repositoryService.getRepository(IncidenceReport);

    const queryBuilder =
      incidenceReportRepository.createQueryBuilder('incidenceReport');

    if (ids?.length > 0) {
      queryBuilder.andWhere('incidenceReport.id IN (:...ids)', { ids });
    }
    if (traceId) {
      queryBuilder.andWhere(
        'LOWER(incidenceReport.traceId) LIKE LOWER(:traceId)',
        { traceId: `%${traceId}%` },
      );
    }
    if (message) {
      queryBuilder.andWhere(
        'LOWER(incidenceReport.message) LIKE LOWER(:message)',
        { message: `%${message}%` },
      );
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

    RepositoryUtils.applySorting({
      queryBuilder,
      repository: incidenceReportRepository,
      alias: 'incidenceReport',
      sort,
      order,
    });

    RepositoryUtils.applyPagination({
      queryBuilder,
      page,
      limit,
    });

    const [incidenceReports, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<IncidenceReport>({
        queryBuilder,
        logger: this.logger,
      });

    if (ids?.length > 0) {
      const foundIds = incidenceReports.map(item => item.id);
      const missingIds = ids.filter(id => !foundIds.includes(id));
      if (missingIds.length > 0) {
        throw new NotFoundException(
          `Some incidence reports were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested.`,
        );
      }
    }

    await Promise.all(
      incidenceReports.map(async incidenceReport => {
        const traceIdValue = incidenceReport.traceId?.trim();

        if (!traceIdValue) {
          (incidenceReport as any).httpLogs = [];
          return;
        }

        const httpLogsResponse = await this.listHttpLogsUseCase.execute({
          traceId: traceIdValue,
          page: 1,
          limit: 1000,
        });

        (incidenceReport as any).httpLogs = httpLogsResponse.data;
      }),
    );

    return buildListResponse<IncidenceReport>({
      data: incidenceReports,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
