import { Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';

import {
  FacilitiesManagementPullGatewaysData,
  FacilitiesManagementPullGatewaysUseCase,
} from './facilities-management-pull-gateways.use-case';

@SwaggerDecorator('Extensions - Facilities Management')
@Controller()
export class FacilitiesManagementPullGatewaysController {
  constructor(
    private readonly facilitiesManagementPullGatewaysUseCase: FacilitiesManagementPullGatewaysUseCase,
  ) {}

  @Post('extensions/facilities-management/devices/pull-gateways')
  @Version('1')
  @ApiOperation({
    summary: 'Pull gateways from Omnilock and create missing core gateways',
  })
  async pullGateways(): Promise<
    CommonSingleResponseDto<FacilitiesManagementPullGatewaysData>
  > {
    return await this.facilitiesManagementPullGatewaysUseCase.execute();
  }
}
