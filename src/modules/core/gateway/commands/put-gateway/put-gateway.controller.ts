import { Body, Controller, Param, ParseIntPipe, Put } from '@nestjs/common';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PutGatewayUseCase } from './put-gateway.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { PutGatewayDto } from './put-gateway.dto';
import { Gateway } from '../../entities/gateway.entity';

@SwaggerDecorator('Core - Gateways')
@Controller()
export class PutGatewayController {
  constructor(private readonly putGatewayUseCase: PutGatewayUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('v1/gateways/:id')
  async putGatewayById(
    @Param('id', ParseIntPipe) id: number,
    @Body() putGatewayDto: PutGatewayDto,
  ): Promise<Gateway> {
    putGatewayDto.id = id;
    return await this.putGatewayUseCase.execute(putGatewayDto);
  }
}
