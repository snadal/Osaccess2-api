import { Body, Controller, Param, ParseIntPipe, Put } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PutMethodDto } from 'src/modules/core/method/commands/put-method/put-method.dto';
import { PutMethodUseCase } from 'src/modules/core/method/commands/put-method/put-method.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Methods')
@Controller()
export class PutMethodController {
  constructor(private readonly putMethodUseCase: PutMethodUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('v1/methods/:id')
  async putMethodById(
    @Param('id', ParseIntPipe) id: number,
    @Body() putMethodDto: PutMethodDto,
  ): Promise<any> {
    putMethodDto.id = id;
    return await this.putMethodUseCase.execute(putMethodDto);
  }
}
