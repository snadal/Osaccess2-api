import { Body, Controller, Param, Put } from '@nestjs/common';
import { PutFloorUseCase } from './put-floor.use-case';
import { PutFloorDto } from './put-floor.dto';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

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
