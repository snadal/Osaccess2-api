import { Body, Controller, Param, ParseIntPipe, Put } from '@nestjs/common';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PutMethodUseCase } from './put-method.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { PutMethodDto } from './put-method.dto';
import { Method } from '../../entities/method.entity';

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
