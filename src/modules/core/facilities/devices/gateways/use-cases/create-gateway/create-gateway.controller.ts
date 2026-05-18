import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Gateway } from '../../entities/gateway.entity';
import { CreateGatewayDto } from './create-gateway.dto';
import { CreateGatewayUseCase } from './create-gateway.use-case';

@SwaggerDecorator('Core - Gateways')
@Controller()
export class CreateGatewayController {
  constructor(private readonly createGatewayUseCase: CreateGatewayUseCase) {}

  @Post('gateways')
  @Version('1')
  @RequireRights('facilities.devices.create')
  @ApiOperation({
    summary: 'Create gateway',
  })
  async createGateway(
    @Body() createGatewayDto: CreateGatewayDto,
  ): Promise<CommonSingleResponseDto<Gateway>> {
    return await this.createGatewayUseCase.execute(createGatewayDto);
  }
}
