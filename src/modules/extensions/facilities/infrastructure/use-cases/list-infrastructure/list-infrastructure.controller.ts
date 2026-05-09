import { Controller, Get, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Building } from 'src/modules/core/facilities/infrastructure/buildings/entities/building.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { FacilitiesListInfrastructureUseCase } from './list-infrastructure.use-case';

@SwaggerDecorator('Extensions - Facilities')
@Controller()
export class FacilitiesListInfrastructureController {
  constructor(
    private readonly facilitiesListInfrastructureUseCase: FacilitiesListInfrastructureUseCase,
  ) {}

  @Get('extensions/facilities/infrastructure')
  @Version('1')
  @ApiOperation({
    summary: 'List facilities infrastructure (buildings, nested children)',
  })
  async listInfrastructure(): Promise<CommonListResponseDto<Building>> {
    return await this.facilitiesListInfrastructureUseCase.execute();
  }
}
