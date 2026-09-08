import { Injectable, Scope } from '@nestjs/common';
import { EDGE_INCIDENCE_REPORT_EMAIL } from 'src/config';
import { PostSESSendEmailUseCase } from 'src/modules/integrations/aws/ses/post-ses-send-email/post-ses-send-email.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { IncidenceReport } from '../../entities/incidence-report.entity';
import { CreateIncidenceReportDto } from './create-incidence-report.dto';

export const EDGE_LOG_TAIL_MARKER = '--- osaccess-edge.log (tail) ---';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function splitEdgeIncidenceReportMessage(message: string): {
  body: string;
  logTail: string | null;
} {
  const idx = message.indexOf(EDGE_LOG_TAIL_MARKER);
  if (idx < 0) {
    return { body: message, logTail: null };
  }
  return {
    body: message.slice(0, idx).trim(),
    logTail: message.slice(idx + EDGE_LOG_TAIL_MARKER.length).trim() || null,
  };
}

@Injectable({ scope: Scope.REQUEST })
export class CreateIncidenceReportUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly requestContext: RequestContextService,
    private readonly postSESSendEmailUseCase: PostSESSendEmailUseCase,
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

    await this.sendReportEmail(savedIncidenceReport);

    return { data: savedIncidenceReport };
  }

  private async sendReportEmail(report: IncidenceReport): Promise<void> {
    const tenant =
      this.requestContext.tenant?.subdomain ??
      this.requestContext.tenantId ??
      'unknown';
    const createdAt =
      report.createdAt instanceof Date
        ? report.createdAt.toISOString()
        : new Date().toISOString();
    const { body, logTail } = splitEdgeIncidenceReportMessage(
      report.message ?? '',
    );
    const subject = `[Edge] Incidence report — ${tenant} — ${report.traceId}`;
    const logSection = logTail
      ? `<p><strong>osaccess-edge.log (tail):</strong></p>
      <pre style="white-space:pre-wrap;word-break:break-word;font-size:12px;">${escapeHtml(logTail)}</pre>`
      : '';
    const content = `
      <p>OSAccess Edge envió un reporte de incidencia.</p>
      <p><strong>Tenant:</strong> ${escapeHtml(tenant)}<br/>
      <strong>Trace ID:</strong> ${escapeHtml(report.traceId ?? '')}<br/>
      <strong>Fecha:</strong> ${escapeHtml(createdAt)}</p>
      <p><strong>Mensaje:</strong></p>
      <pre style="white-space:pre-wrap;word-break:break-word;">${escapeHtml(body)}</pre>
      ${logSection}
    `.trim();

    try {
      await this.postSESSendEmailUseCase.execute({
        to: EDGE_INCIDENCE_REPORT_EMAIL,
        subject,
        content,
      });
      this.logger.info(
        'CreateIncidenceReportUseCase',
        `Incidence report email sent tenant=${tenant} traceId=${report.traceId}`,
      );
    } catch (error) {
      this.logger.error(
        'CreateIncidenceReportUseCase',
        `Incidence report persisted but email failed tenant=${tenant} traceId=${report.traceId}: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }
}
