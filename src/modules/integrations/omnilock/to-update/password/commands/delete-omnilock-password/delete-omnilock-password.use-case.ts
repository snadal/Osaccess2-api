import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import axios from 'axios';
import { Request } from 'express';
import { OmnilockGetCredentialsUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-get-credentials/omnilock-get-credentials.use-case';
import { DeleteOmnilockPasswordDto } from 'src/modules/integrations/omnilock/password/commands/delete-omnilock-password/delete-omnilock-password.dto';

import { DeleteOmnilockPasswordResponseData } from '../../../shared/omnilock-build-response';

@Injectable({ scope: Scope.REQUEST })
export class DeleteOmnilockPasswordUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getOmnilockCredentialsUsecase: OmnilockGetCredentialsUseCase,
  ) {}

  async execute(
    deleteOmnilockPasswordDto: DeleteOmnilockPasswordDto,
  ): Promise<{ data: DeleteOmnilockPasswordResponseData }> {
    // Retrieve tenant information
    const tenant = this.request.tenant;
    if (!tenant) {
      throw new Error('Tenant not found on request.');
    }

    // Retrieve Omnilock service URL from tenant.
    const omnilockServiceUrl = tenant.omnilockServiceUrl;
    if (!omnilockServiceUrl) {
      throw new Error('Omnilock service URL not found on tenant.');
    }

    let { clientId, token, type } = deleteOmnilockPasswordDto;
    const { ID, passID, reference } = deleteOmnilockPasswordDto;

    if (!type) {
      type = '2';
    }
    if (!clientId || !token) {
      const { data: omnilockCredentials } =
        await this.getOmnilockCredentialsUsecase.execute({ doLogin: true });
      if (
        omnilockCredentials?.omnilockClientId &&
        omnilockCredentials?.omnilockMasterAccessToken
      ) {
        clientId = omnilockCredentials.omnilockClientId;
        token = omnilockCredentials.omnilockMasterAccessToken;
      } else {
        throw new BadRequestException(
          'Failed to retrieve Omnilock credentials.',
        );
      }
    }

    const body = new URLSearchParams({
      ID,
      passID,
      reference: reference || '',
      type,
      clientId,
      token,
    });

    const url = `${omnilockServiceUrl}/api/password`;

    try {
      const response = await axios.delete<DeleteOmnilockPasswordResponseData>(
        url,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Accept: 'application/json',
          },
          data: body.toString(),
        },
      );
      if (response?.data) {
        switch (response.data.errcode) {
          case -3007:
            throw new ConflictException(`Password already exists on Lock.`);
          case 20009:
            throw new NotFoundException(`Invalid lockid.`);
          default:
            return { data: response.data };
        }
      }

      return { data: response.data };
    } catch (error) {
      const exceptionMessage =
        error.response?.statusText || error.message || 'Unknown error';

      throw new BadRequestException(exceptionMessage);
    }
  }
}
