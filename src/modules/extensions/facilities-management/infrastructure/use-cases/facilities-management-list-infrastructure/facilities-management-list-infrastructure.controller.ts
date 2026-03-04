import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Zone } from 'src/modules/core/zones/entities/zone.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { FacilitiesManagementListInfrastructureDto } from './facilities-management-list-infrastructure.dto';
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
    summary: 'List facilities infrastructure (zones, nested children)',
  })
  async listInfrastructure(
    @Query() dto: FacilitiesManagementListInfrastructureDto,
  ): Promise<CommonListResponseDto<Zone>> {
    return await this.facilitiesManagementListInfrastructureUseCase.execute(
      dto,
    );
  }
}
