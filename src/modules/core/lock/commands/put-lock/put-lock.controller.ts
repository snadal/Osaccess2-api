import { Body, Controller, Param, ParseIntPipe, Put } from '@nestjs/common';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PutLockUseCase } from './put-lock.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { PutLockDto } from './put-lock.dto';

@SwaggerDecorator('Core - Locks')
@Controller()
export class PutLockController {
  constructor(private readonly putLockUseCase: PutLockUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('v1/locks/:id')
  async putLockById(
    @Param('id', ParseIntPipe) id: number,
    @Body() putLockDto: PutLockDto,
  ): Promise<any> {
    putLockDto.id = id;
    return await this.putLockUseCase.execute(putLockDto);
  }
}
