import { Injectable, Scope } from '@nestjs/common';
import { GetLockParamsUseCase } from 'src/modules/core/facilities/devices/locks/use-cases/get-lock-params/get-lock-params.use-case';

import type { UpkeyGetLockInitializeParamsResponseDto } from './upkey-get-lock-initialize-params.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpkeyGetLockInitializeParamsUseCase {
  constructor(private readonly getLockParamsUseCase: GetLockParamsUseCase) {}

  async execute(): Promise<{ data: UpkeyGetLockInitializeParamsResponseDto }> {
    return this.getLockParamsUseCase.execute();
  }
}
