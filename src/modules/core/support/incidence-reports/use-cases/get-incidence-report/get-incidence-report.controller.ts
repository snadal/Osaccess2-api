import { Controller, Get, Param, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { IncidenceReport } from '../../entities/incidence-report.entity';
import { GetIncidenceReportDto } from './get-incidence-report.dto';
import { GetIncidenceReportUseCase } from './get-incidence-report.use-case';

@SwaggerDecorator('Core - IncidenceReports')
@Controller()
export class GetIncidenceReportController {
  constructor(
    private readonly getIncidenceReportUseCase: GetIncidenceReportUseCase,
  ) {}

  @Get('incidence-reports/:id')
  @Version('1')
  @ApiOperation({ summary: 'Get incidence report by ID' })
  async getIncidenceReportById(
    @Param('id') id: number,
    @Query() getIncidenceReportDto: GetIncidenceReportDto,
  ): Promise<CommonSingleResponseDto<IncidenceReport>> {
    getIncidenceReportDto.id = Number(id);
    return await this.getIncidenceReportUseCase.execute(getIncidenceReportDto);
  }
}
