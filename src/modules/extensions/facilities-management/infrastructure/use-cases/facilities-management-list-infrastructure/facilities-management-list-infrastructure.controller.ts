import { Controller, Get, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Building } from 'src/modules/core/infrastructure/buildings/entities/building.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { FacilitiesManagementListInfrastructureUseCase } from './facilities-management-list-infrastructure.use-case';

@SwaggerDecorator('Extensions - Facilities Management')
@Controller()
export class FacilitiesManagementListInfrastructureController {
  constructor(
    private readonly facilitiesManagementListInfrastructureUseCase: FacilitiesManagementListInfrastructureUseCase,
  ) {}

  @Get('extensions/facilities-management/infrastructure')
  @Version('1')
  @ApiOperation({
    summary: 'List facilities infrastructure (buildings, nested children)',
  })
  async listInfrastructure(): Promise<CommonListResponseDto<Building>> {
    return await this.facilitiesManagementListInfrastructureUseCase.execute();
  }
}
