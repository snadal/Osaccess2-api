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
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

import { DeleteAccessKeycardDataOnLockDto } from './delete-access-keycard-data-on-lock.dto';
import { DeleteAccessKeycardDataOnLockUseCase } from './delete-access-keycard-data-on-lock.use-case';

@SwaggerDecorator('Core - AccessKeys - AccessKeycard Data On Lock')
@Controller()
export class DeleteAccessKeycardDataOnLockController {
  constructor(
    private readonly deleteAccessKeycardDataOnLockUseCase: DeleteAccessKeycardDataOnLockUseCase,
  ) {}

  @Delete('access-keys/access-keycard-data-on-lock/:id')
  @Version('1')
  @RequireRights('staff.users.delete')
  @ApiOperation({
    summary: 'Delete access-keycard data on lock by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteAccessKeycardDataOnLock(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteAccessKeycardDataOnLockDto: DeleteAccessKeycardDataOnLockDto = {
      id,
    };
    return await this.deleteAccessKeycardDataOnLockUseCase.execute(
      deleteAccessKeycardDataOnLockDto,
    );
  }
}
