import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

import { DeleteLockUseCase } from './delete-lock.use-case';

@SwaggerDecorator('Core - Locks')
@Controller()
export class DeleteLockController {
  constructor(private readonly deleteLockUseCase: DeleteLockUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('locks/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete lock by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteLock(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteLockDto = { id };
    return await this.deleteLockUseCase.execute(deleteLockDto);
  }
}
