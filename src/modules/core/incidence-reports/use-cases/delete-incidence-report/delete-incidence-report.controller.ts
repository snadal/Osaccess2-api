import { Controller, Delete, Param, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

import { DeleteIncidenceReportDto } from './delete-incidence-report.dto';
import { DeleteIncidenceReportUseCase } from './delete-incidence-report.use-case';

@SwaggerDecorator('Core - IncidenceReports')
@Controller()
export class DeleteIncidenceReportController {
  constructor(
    private readonly deleteIncidenceReportUseCase: DeleteIncidenceReportUseCase,
  ) {}

  @Delete('incidence-reports/:id')
  @Version('1')
  @ApiOperation({ summary: 'Delete incidence report by ID' })
  async deleteIncidenceReport(
    @Param('id') id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteIncidenceReportDto: DeleteIncidenceReportDto = {
      id: Number(id),
    };
    return await this.deleteIncidenceReportUseCase.execute(
      deleteIncidenceReportDto,
    );
  }
}
