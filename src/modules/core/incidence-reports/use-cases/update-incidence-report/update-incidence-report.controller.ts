import {
  Body,
  Controller,
  Param,
  ParseIntPipe,
  Put,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { IncidenceReport } from '../../entities/incidence-report.entity';
import { UpdateIncidenceReportDto } from './update-incidence-report.dto';
import { UpdateIncidenceReportUseCase } from './update-incidence-report.use-case';

@SwaggerDecorator('Core - IncidenceReports')
@Controller()
export class UpdateIncidenceReportController {
  constructor(
    private readonly updateIncidenceReportUseCase: UpdateIncidenceReportUseCase,
  ) {}

  @Put('incidence-reports/:id')
  @Version('1')
  @ApiOperation({ summary: 'Update incidence report by ID' })
  async updateIncidenceReportById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateIncidenceReportDto: UpdateIncidenceReportDto,
  ): Promise<CommonSingleResponseDto<IncidenceReport>> {
    updateIncidenceReportDto.id = id;
    return await this.updateIncidenceReportUseCase.execute(
      updateIncidenceReportDto,
    );
  }
}
