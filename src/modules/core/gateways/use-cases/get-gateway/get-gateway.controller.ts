import { Controller, Get, Param, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Gateway } from '../../entities/gateway.entity';
import { GetGatewayDto } from './get-gateway.dto';
import { GetGatewayUseCase } from './get-gateway.use-case';

@SwaggerDecorator('Core - Gateways')
@Controller()
export class GetGatewayController {
  constructor(private readonly getGatewayUseCase: GetGatewayUseCase) {}

  @Get('gateways/:id')
  @Version('1')
  @ApiOperation({ summary: 'Get gateway by ID' })
  async getGatewayById(
    @Param('id') id: number,
    @Query() getGatewayDto: GetGatewayDto,
  ): Promise<CommonSingleResponseDto<Gateway>> {
    getGatewayDto.id = Number(id);
    return await this.getGatewayUseCase.execute(getGatewayDto);
  }
}
