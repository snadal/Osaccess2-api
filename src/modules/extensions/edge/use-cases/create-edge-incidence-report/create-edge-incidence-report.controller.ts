import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Version,
} from '@nestjs/common';
import { ApiOperation, ApiSecurity } from '@nestjs/swagger';
import { IncidenceReport } from 'src/modules/core/support/incidence-reports/entities/incidence-report.entity';
import { CreateIncidenceReportDto } from 'src/modules/core/support/incidence-reports/use-cases/create-incidence-report/create-incidence-report.dto';
import { CreateIncidenceReportUseCase } from 'src/modules/core/support/incidence-reports/use-cases/create-incidence-report/create-incidence-report.use-case';
import { ApiKey } from 'src/shared/auth/decorators';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

@SwaggerDecorator('Extensions - Edge')
@Controller()
export class CreateEdgeIncidenceReportController {
  constructor(
    private readonly createIncidenceReportUseCase: CreateIncidenceReportUseCase,
  ) {}

  @ApiKey()
  @ApiSecurity('x-api-key')
  @Post('extensions/edge/incidence-reports')
  @Version('1')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create an Edge incidence report and email it',
    description:
      'Edge-only. Auth: `x-api-key` (IAM User.apiKey / Edge key) or Bearer JWT, plus `x-tenant-id`. Persists then emails via SES; a mail failure does not fail the create.',
  })
  async createEdgeIncidenceReport(
    @Body() dto: CreateIncidenceReportDto,
  ): Promise<CommonSingleResponseDto<IncidenceReport>> {
    return await this.createIncidenceReportUseCase.execute(dto);
  }
}
