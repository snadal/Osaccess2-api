import { Body, Controller, Param, ParseIntPipe, Put } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { PutLockDto } from 'src/modules/core/lock/commands/put-lock/put-lock.dto';
import { PutLockUseCase } from 'src/modules/core/lock/commands/put-lock/put-lock.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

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
