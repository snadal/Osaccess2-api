import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Gateway } from '../../entities/gateway.entity';
import { CreateGatewayDto } from './create-gateway.dto';
import { CreateGatewayUseCase } from './create-gateway.use-case';

@SwaggerDecorator('Core - Gateways')
@Controller()
export class CreateGatewayController {
  constructor(private readonly createGatewayUseCase: CreateGatewayUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('gateways')
  @Version('1')
  @ApiOperation({
    summary: 'Create gateway',
  })
  async createGateway(
    @Body() createGatewayDto: CreateGatewayDto,
  ): Promise<CommonSingleResponseDto<Gateway>> {
    return await this.createGatewayUseCase.execute(createGatewayDto);
  }
}
