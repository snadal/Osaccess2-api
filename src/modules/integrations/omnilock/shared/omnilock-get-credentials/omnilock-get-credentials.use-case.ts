import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { OmnilockLoginUseCase } from 'src/modules/integrations/omnilock/modules/signin/use-cases/omnilock-login/omnilock-login.use-case';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { OMNILOCK_KEYS } from '../../constants/omnilock-keys.constant';
import {
  OmnilockGetCredentialsDto,
  OmnilockGetCredentialsResponseDto,
} from './omnilock-get-credentials.dto';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockGetCredentialsUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly omnilockLoginUseCase: OmnilockLoginUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    getOmnilockCredentialsDto: OmnilockGetCredentialsDto,
  ): Promise<{ data: OmnilockGetCredentialsResponseDto }> {
    // Destructure DTO fields
    const { omnilockServiceUrl, omnilockId, doLogin } =
      getOmnilockCredentialsDto;

    // Retrieve tenant information
    const tenant = this.requestContext.tenant;

    if (!omnilockServiceUrl && !omnilockId && !tenant) {
      throw new BadRequestException(
        'Omnilock service URL or ID is required. Please provide it in the request or configure it in the tenant.',
      );
    }

    const effectiveOmnilockId = omnilockId || tenant?.omnilockId;
    const effectiveOmnilockServiceUrl =
      omnilockServiceUrl || tenant?.omnilockServiceUrl;
    if (!effectiveOmnilockId) {
      throw new BadRequestException(
        'Omnilock ID is required. Please provide it in the request or configure it in the tenant.',
      );
    }

    if (!effectiveOmnilockServiceUrl) {
      throw new BadRequestException(
        'Omnilock service URL is required. Please provide it in the request or configure it in the tenant.',
      );
    }

    // Retrieve Omnilock credentials from the predefined list
    const omnilockCredentials = OMNILOCK_KEYS.find(
      key => key.id === effectiveOmnilockId,
    );
    if (!omnilockCredentials) {
      throw new BadRequestException(
        `Omnilock ID ${effectiveOmnilockId} is not configured.`,
      );
    }

    // Validate tenant credentials when using tenant's omnilockId
    if (
      !omnilockId &&
      (!tenant?.omnilockUsername ||
        !tenant?.omnilockPassword ||
        !effectiveOmnilockServiceUrl)
    ) {
      throw new BadRequestException(
        'Omnilock username or password is missing in tenant configuration. Please check the tenant configuration.',
      );
    }

    // Construct response DTO
    const omnilockCredentialsResponseDto: OmnilockGetCredentialsResponseDto = {
      omnilockServiceUrl: effectiveOmnilockServiceUrl,
      omnilockId: effectiveOmnilockId,
      omnilockClientId: omnilockCredentials.clientId,
      omnilockClientSecret: omnilockCredentials.clientSecret,
      omnilockMasterUsername: tenant?.omnilockUsername,
      omnilockMasterPassword: tenant?.omnilockPassword,
    };

    // If login is required, obtain authentication token
    if (doLogin) {
      try {
        const omnilockLoginResponse = await this.omnilockLoginUseCase.execute({
          omnilockServiceUrl: effectiveOmnilockServiceUrl,
          clientId: omnilockCredentials.clientId,
          clientSecret: omnilockCredentials.clientSecret,
          username: tenant?.omnilockUsername,
          password: tenant?.omnilockPassword,
        });

        omnilockCredentialsResponseDto.omnilockMasterAccessToken =
          omnilockLoginResponse?.data?.access_token;
      } catch (error) {
        this.logger.error(
          'OmnilockGetCredentialsUseCase',
          `Failed to login to Omnilock. Error: ${JSON.stringify(error)}`,
        );
        throw new BadRequestException('Bad Omnilock credentials from db.');
      }
    }

    return { data: omnilockCredentialsResponseDto };
  }
}
