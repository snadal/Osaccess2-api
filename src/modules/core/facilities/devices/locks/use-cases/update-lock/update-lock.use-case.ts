import { ForbiddenException, Injectable, Scope } from '@nestjs/common';
import { Lock } from 'src/modules/core/facilities/devices/locks/entities/lock.entity';

import { UpdateLockDto } from './update-lock.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpdateLockUseCase {
  async execute(_updateLockDto: UpdateLockDto): Promise<{ data: Lock }> {
    throw new ForbiddenException(
      'Locks are read-only in OS Access. Update device data via Omnilock sync.',
    );
  }
}
