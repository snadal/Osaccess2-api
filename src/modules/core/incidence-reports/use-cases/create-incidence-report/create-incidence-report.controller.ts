import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { IncidenceReport } from '../../entities/incidence-report.entity';
import { CreateIncidenceReportDto } from './create-incidence-report.dto';
import { CreateIncidenceReportUseCase } from './create-incidence-report.use-case';

@SwaggerDecorator('Core - IncidenceReports')
@Controller()
export class CreateIncidenceReportController {
  constructor(
    private readonly createIncidenceReportUseCase: CreateIncidenceReportUseCase,
  ) {}

  @Post('incidence-reports')
  @Version('1')
  @ApiOperation({ summary: 'Create incidence report' })
  async createIncidenceReport(
    @Body() createIncidenceReportDto: CreateIncidenceReportDto,
  ): Promise<CommonSingleResponseDto<IncidenceReport>> {
    return await this.createIncidenceReportUseCase.execute(
      createIncidenceReportDto,
    );
  }
}
