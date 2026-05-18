import {
  Controller,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { ExecuteLockSlotRemoteOpeningDto } from './execute-lock-slot-remote-opening.dto';
import { ExecuteLockSlotRemoteOpeningUseCase } from './execute-lock-slot-remote-opening.use-case';

@SwaggerDecorator('Core - Lock Slots')
@Controller()
export class RemoteOpeningLockSlotController {
  constructor(
    private readonly executeLockSlotRemoteOpeningUseCase: ExecuteLockSlotRemoteOpeningUseCase,
  ) {}

  @Post('lock-slots/:id/remote-opening')
  @Version('1')
  @RequireRights('facilities.devices.remoteOpen')
  @ApiOperation({
    summary: 'Abrir un LockSlot de forma remota usando ekey',
  })
  async remoteOpeningLockSlot(
    @Param('id', ParseIntPipe) id: number,
    @Query() executeLockSlotRemoteOpeningDto: ExecuteLockSlotRemoteOpeningDto,
  ): Promise<any> {
    // Get id from path param and assign it to DTO
    executeLockSlotRemoteOpeningDto.id = id;
    return await this.executeLockSlotRemoteOpeningUseCase.execute(
      executeLockSlotRemoteOpeningDto,
    );
  }
}
