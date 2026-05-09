import { Controller, Get, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';

import {
  FacilitiesListDevicesData,
  FacilitiesListDevicesUseCase,
} from './list-devices.use-case';

@SwaggerDecorator('Extensions - Facilities')
@Controller()
export class FacilitiesListDevicesController {
  constructor(
    private readonly facilitiesListDevicesUseCase: FacilitiesListDevicesUseCase,
  ) {}

  @Get('extensions/facilities/devices')
  @Version('1')
  @ApiOperation({
    summary: 'List facilities devices (locks, gateways, card readers)',
  })
  async listDevices(): Promise<
    CommonSingleResponseDto<FacilitiesListDevicesData>
  > {
    return await this.facilitiesListDevicesUseCase.execute();
  }
}
