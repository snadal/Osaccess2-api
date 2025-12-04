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

import { UnlinkLockSlotLockDto } from './unlink-lock-slot-lock.dto';
import { UnlinkLockSlotLockUseCase } from './unlink-lock-slot-lock.use-case';

@SwaggerDecorator('Core - LockSlots')
@Controller()
export class UnlinkLockSlotLockController {
  constructor(
    private readonly unlinkLockSlotLockUseCase: UnlinkLockSlotLockUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Delete('lock-slots/:lockSlotId/lock')
  @Version('1')
  @ApiOperation({
    summary: 'Unlink Lock from LockSlot (deletes Lock, keeps LockSlot active)',
  })
  @HttpCode(HttpStatus.OK)
  async unlinkLockSlotLock(
    @Param('lockSlotId', ParseIntPipe) lockSlotId: number,
  ): Promise<CommonDeleteResponseDto> {
    const unlinkLockSlotLockDto: UnlinkLockSlotLockDto = { lockSlotId };
    return await this.unlinkLockSlotLockUseCase.execute(unlinkLockSlotLockDto);
  }
}
