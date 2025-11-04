import { Body, Controller, Param, Put } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PutFloorDto } from 'src/modules/core/floor/commands/put-floor/put-floor.dto';
import { PutFloorUseCase } from 'src/modules/core/floor/commands/put-floor/put-floor.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Floors')
@Controller()
export class PutFloorController {
  constructor(private readonly putFloorUseCase: PutFloorUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('v1/floors/:id')
  async putFloor(
    @Param('id') id: string,
    @Body() putFloorDto: PutFloorDto,
  ): Promise<any> {
    putFloorDto.id = Number(id);
    return this.putFloorUseCase.execute(putFloorDto);
  }
}
