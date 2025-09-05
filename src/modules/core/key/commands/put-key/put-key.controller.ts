import { Body, Controller, Param, ParseIntPipe, Put } from '@nestjs/common';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PutKeyUseCase } from './put-key.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { PutKeyDto } from './put-key.dto';
import { Key } from '../../entities/key.entity';

@SwaggerDecorator('Core - Keys')
@Controller()
export class PutKeyController {
  constructor(private readonly putKeyUseCase: PutKeyUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('v1/keys/:id')
  async putKeyById(
    @Param('id', ParseIntPipe) id: number,
    @Body() putKeyDto: PutKeyDto,
  ): Promise<Key> {
    putKeyDto.id = id;
    return await this.putKeyUseCase.execute(putKeyDto);
  }
}
