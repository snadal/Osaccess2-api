import { Controller, Delete, Param, Body } from '@nestjs/common';
import { DeleteLockDto } from './delete-lock.dto';
import { DeleteLockUseCase } from './delete-lock.use-case';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Core - Locks')
@Controller()
export class DeleteLockController {
  constructor(private readonly deleteLockUseCase: DeleteLockUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('v1/locks/:id')
  async deleteLock(
    @Param('id') id: string,
    @Body() deleteLockDto: DeleteLockDto,
  ): Promise<{ message: string }> {
    deleteLockDto.id = parseInt(id);
    return await this.deleteLockUseCase.execute(deleteLockDto);
  }
}
