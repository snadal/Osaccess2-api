import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { OmnilockLoginUseCase } from 'src/modules/integrations/omnilock/modules/signin/use-cases/omnilock-login/omnilock-login.use-case';

import { OMNILOCK_KEYS } from '../../constants/omnilock-keys.constant';
import {
  OmnilockGetCredentialsDto,
  OmnilockGetCredentialsResponseDto,
} from './omnilock-get-credentials.dto';

@Injectable({ scope: Scope.REQUEST })
export class OmnilockGetCredentialsUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly omnilockLoginUseCase: OmnilockLoginUseCase,
  ) {}

  async execute(
    getOmnilockCredentialsDto: OmnilockGetCredentialsDto,
  ): Promise<{ data: OmnilockGetCredentialsResponseDto }> {
    // Destructure DTO fields
    const { omnilockServiceUrl, omnilockId, doLogin } =
      getOmnilockCredentialsDto;

    // Retrieve tenant information
    const tenant = this.request.tenant;

    if (!tenant) {
      throw new NotFoundException('Tenant not found.');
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
    const getOmnilockCredentialsResDto: OmnilockGetCredentialsResponseDto = {
      omnilockServiceUrl: effectiveOmnilockServiceUrl,
      omnilockId: effectiveOmnilockId,
      omnilockClientId: omnilockCredentials.clientId,
      omnilockClientSecret: omnilockCredentials.clientSecret,
      omnilockMasterUsername: tenant?.omnilockUsername || null,
      omnilockMasterPassword: tenant?.omnilockPassword || null,
    };

    // If login is required, obtain authentication token
    if (doLogin) {
      const accessToken = await this.omnilockLoginUseCase.execute({
        omnilockServiceUrl: effectiveOmnilockServiceUrl,
        clientId: omnilockCredentials.clientId,
        clientSecret: omnilockCredentials.clientSecret,
        username: tenant?.omnilockUsername || null,
        password: tenant?.omnilockPassword || null,
      });
      if (accessToken?.data?.errcode) {
        throw new BadRequestException('Bad Omnilock credentials from db.');
      }

      getOmnilockCredentialsResDto.omnilockMasterAccessToken =
        accessToken.data?.access_token;
    }

    return { data: getOmnilockCredentialsResDto };
  }
}
