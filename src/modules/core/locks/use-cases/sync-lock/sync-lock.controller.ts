import {
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Lock } from '../../entities/lock.entity';
import { SyncLockUseCase } from './sync-lock.use-case';

@SwaggerDecorator('Core - Locks')
@Controller()
export class SyncLockController {
  constructor(private readonly syncLockUseCase: SyncLockUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('locks/:id/sync')
  @Version('1')
  @ApiOperation({
    summary: 'Sync lock data from Omnilock',
    description:
      'Retrieves the latest lock details from Omnilock and updates the local lock record with the synchronized data.',
  })
  @HttpCode(HttpStatus.OK)
  async syncLock(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonSingleResponseDto<Lock>> {
    return await this.syncLockUseCase.execute({ id });
  }
}
