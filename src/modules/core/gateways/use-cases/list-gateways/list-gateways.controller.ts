import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { Gateway } from '../../entities/gateway.entity';
import { ListGatewaysDto } from './list-gateways.dto';
import { ListGatewaysUseCase } from './list-gateways.use-case';

@SwaggerDecorator('Core - Gateways')
@Controller()
export class ListGatewaysController {
  constructor(private readonly listGatewaysUseCase: ListGatewaysUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('gateways')
  @Version('1')
  @ApiOperation({
    summary: 'Get gateway list',
  })
  async listGateways(
    @Query() listGatewaysDto: ListGatewaysDto,
  ): Promise<CommonListResponseDto<Gateway>> {
    return this.listGatewaysUseCase.execute(listGatewaysDto);
  }
}
