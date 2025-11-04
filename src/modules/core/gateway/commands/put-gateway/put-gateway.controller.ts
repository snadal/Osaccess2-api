import { Body, Controller, Param, ParseIntPipe, Put } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PutGatewayDto } from 'src/modules/core/gateway/commands/put-gateway/put-gateway.dto';
import { PutGatewayUseCase } from 'src/modules/core/gateway/commands/put-gateway/put-gateway.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Gateways')
@Controller()
export class PutGatewayController {
  constructor(private readonly putGatewayUseCase: PutGatewayUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('v1/gateways/:id')
  async putGatewayById(
    @Param('id', ParseIntPipe) id: number,
    @Body() putGatewayDto: PutGatewayDto,
  ): Promise<any> {
    putGatewayDto.id = id;
    return await this.putGatewayUseCase.execute(putGatewayDto);
  }
}
