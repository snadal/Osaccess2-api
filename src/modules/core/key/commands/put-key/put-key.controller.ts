import { Body, Controller, Param, ParseIntPipe, Put } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PutKeyDto } from 'src/modules/core/key/commands/put-key/put-key.dto';
import { PutKeyUseCase } from 'src/modules/core/key/commands/put-key/put-key.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';

@SwaggerDecorator('Core - Keys')
@Controller()
export class PutKeyController {
  constructor(private readonly putKeyUseCase: PutKeyUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('v1/keys/:id')
  async putKeyById(
    @Param('id', ParseIntPipe) id: number,
    @Body() putKeyDto: PutKeyDto,
  ): Promise<any> {
    putKeyDto.id = id;
    return await this.putKeyUseCase.execute(putKeyDto);
  }
}
