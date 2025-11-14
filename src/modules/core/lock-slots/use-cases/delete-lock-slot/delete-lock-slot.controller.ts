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

import { DeleteLockSlotDto } from './delete-lock-slot.dto';
import { DeleteLockSlotUseCase } from './delete-lock-slot.use-case';

@SwaggerDecorator('Core - LockSlots')
@Controller()
export class DeleteLockSlotController {
  constructor(private readonly deleteLockSlotUseCase: DeleteLockSlotUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('lock-slots/:id')
  @Version('1')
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
