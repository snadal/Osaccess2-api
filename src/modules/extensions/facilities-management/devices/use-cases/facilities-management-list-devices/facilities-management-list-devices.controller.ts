import { Controller, Get, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';

import {
  FacilitiesManagementListDevicesData,
  FacilitiesManagementListDevicesUseCase,
} from './facilities-management-list-devices.use-case';

@SwaggerDecorator('Extensions - Facilities Management')
@Controller()
export class FacilitiesManagementListDevicesController {
  constructor(
    private readonly facilitiesManagementListDevicesUseCase: FacilitiesManagementListDevicesUseCase,
  ) {}

  @Get('extensions/facilities-management/devices')
  @Version('1')
  @ApiOperation({
    summary: 'List facilities devices (locks, gateways, card readers)',
  })
  async listDevices(): Promise<
    CommonSingleResponseDto<FacilitiesManagementListDevicesData>
  > {
    return await this.facilitiesManagementListDevicesUseCase.execute();
  }
}
