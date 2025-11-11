import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Put,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Gateway } from '../../entities/gateway.entity';
import { UpdateGatewayDto } from './update-gateway.dto';
import { UpdateGatewayUseCase } from './update-gateway.use-case';

@SwaggerDecorator('Core - Gateways')
@Controller()
export class UpdateGatewayController {
  constructor(private readonly updateGatewayUseCase: UpdateGatewayUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('gateways/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update gateway by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateGatewayById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateGatewayDto: UpdateGatewayDto,
  ): Promise<CommonSingleResponseDto<Gateway>> {
    updateGatewayDto.id = id;
    return await this.updateGatewayUseCase.execute(updateGatewayDto);
  }
}
