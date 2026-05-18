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

import { DeleteLockSlotDto } from './delete-lock-slot.dto';
import { DeleteLockSlotUseCase } from './delete-lock-slot.use-case';

@SwaggerDecorator('Core - LockSlots')
@Controller()
export class DeleteLockSlotController {
  constructor(private readonly deleteLockSlotUseCase: DeleteLockSlotUseCase) {}

  @Delete('lock-slots/:id')
  @Version('1')
  @RequireRights('facilities.lockSlots.delete')
  @ApiOperation({
    summary: 'Delete lock slot by ID',
  })
  @HttpCode(HttpStatus.OK)
  async deleteLockSlotById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteLockSlotDto: DeleteLockSlotDto = { id };
    return await this.deleteLockSlotUseCase.execute(deleteLockSlotDto);
  }
}
