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

import { DeleteKeycardDataOnLockDto } from './delete-keycard-data-on-lock.dto';
import { DeleteKeycardDataOnLockUseCase } from './delete-keycard-data-on-lock.use-case';

@SwaggerDecorator('Core - Keys - Keycard Data On Lock')
@Controller()
export class DeleteKeycardDataOnLockController {
  constructor(
    private readonly deleteKeycardDataOnLockUseCase: DeleteKeycardDataOnLockUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('keys/keycard-data-on-lock/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete keycard data on lock by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteKeycardDataOnLock(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteKeycardDataOnLockDto: DeleteKeycardDataOnLockDto = { id };
    return await this.deleteKeycardDataOnLockUseCase.execute(
      deleteKeycardDataOnLockDto,
    );
  }
}
