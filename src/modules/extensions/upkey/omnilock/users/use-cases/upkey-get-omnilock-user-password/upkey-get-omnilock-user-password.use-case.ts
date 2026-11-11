import { createHash } from 'node:crypto';

import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { OmnilockGetCredentialsUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-get-credentials/omnilock-get-credentials.use-case';

import type { UpkeyGetOmnilockUserPasswordResponseDto } from './upkey-get-omnilock-user-password.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpkeyGetOmnilockUserPasswordUseCase {
  constructor(
    private readonly omnilockGetCredentialsUseCase: OmnilockGetCredentialsUseCase,
  ) {}

  async execute(): Promise<{ data: UpkeyGetOmnilockUserPasswordResponseDto }> {
    const { data: credentials } =
      await this.omnilockGetCredentialsUseCase.execute({});

    const masterPassword = credentials.omnilockMasterPassword;
    if (!masterPassword) {
      throw new BadRequestException(
        'Omnilock master password is missing on the tenant.',
      );
    }

    return {
      data: {
        password: createHash('md5').update(masterPassword).digest('hex'),
      },
    };
  }
}
