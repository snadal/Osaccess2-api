import { Injectable, Scope } from '@nestjs/common';
import { OmnilockGetClientHotelInfoUseCase } from 'src/modules/integrations/omnilock/modules/clients/use-cases/omnilock-get-client-hotel-info/omnilock-get-client-hotel-info.use-case';

import type { UpkeyGetOmnilockClientHotelInfoResponseDto } from './upkey-get-omnilock-client-hotel-info.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpkeyGetOmnilockClientHotelInfoUseCase {
  constructor(
    private readonly omnilockGetClientHotelInfoUseCase: OmnilockGetClientHotelInfoUseCase,
  ) {}

  // Flow: get Omnilock client hotel info for Upkey
  // 1. Upkey auth is enforced at the controller
  // 2. Delegate to Omnilock (resolves tenant URL + client credentials)
  // 3. Return hotelInfo payload
  async execute(): Promise<{
    data: UpkeyGetOmnilockClientHotelInfoResponseDto;
  }> {
    return this.omnilockGetClientHotelInfoUseCase.execute({});
  }
}
