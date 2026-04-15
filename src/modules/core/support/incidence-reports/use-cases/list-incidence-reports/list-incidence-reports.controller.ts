import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { IncidenceReport } from '../../entities/incidence-report.entity';
import { ListIncidenceReportsDto } from './list-incidence-reports.dto';
import { ListIncidenceReportsUseCase } from './list-incidence-reports.use-case';

@SwaggerDecorator('Core - IncidenceReports')
@Controller()
export class ListIncidenceReportsController {
  constructor(
    private readonly listIncidenceReportsUseCase: ListIncidenceReportsUseCase,
  ) {}

  @Get('incidence-reports')
  @Version('1')
  @ApiOperation({ summary: 'List incidence reports' })
  async listIncidenceReports(
    @Query() listIncidenceReportsDto: ListIncidenceReportsDto,
  ): Promise<CommonListResponseDto<IncidenceReport>> {
    return await this.listIncidenceReportsUseCase.execute(
      listIncidenceReportsDto,
    );
  }
}
