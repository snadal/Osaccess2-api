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
import { PutOmnilockPasswordDto } from 'src/modules/integrations/omnilock/password/commands/put-omnilock-password/put-omnilock-password.dto';

import { PutOmnilockPasswordResponseData } from '../../../shared/omnilock-build-response';

@Injectable({ scope: Scope.REQUEST })
export class PutOmnilockPasswordUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getOmnilockCredentialsUsecase: OmnilockGetCredentialsUseCase,
  ) {}

  async execute(
    putOmnilockPasswordDto: PutOmnilockPasswordDto,
  ): Promise<{ data: PutOmnilockPasswordResponseData }> {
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

    /* console.log(
        'PutOmnilockPasswordUseCase with PutOmnilockPasswordDto:',
        PutOmnilockPasswordDto,
      ); */

    // Destructure DTO fields.
    let { clientId, token, type } = putOmnilockPasswordDto;
    const { ID, password, passID, startDate, endDate, reference } =
      putOmnilockPasswordDto;

    // Validate the required fields.
    if (!ID || !password || !startDate || !endDate) {
      throw new NotFoundException(
        `issing required fields. Please provide all required fields.`,
      );
    }

    if (!type) {
      type = '2';
    }

    // Auto-login if clientId or token is missing.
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
          `Failed to retrieve Omnilock credentials.`,
        );
      }
    }

    // Construct the body.
    const body = {
      clientId: clientId,
      token: token,
      ID,
      passID,
      password,
      type,
      startDate,
      endDate,
      reference: reference || '', // Default to empty string
    };

    // Construct the URL.
    const url = `${omnilockServiceUrl}/api/password`;

    try {
      // Make the request.
      const response = await axios.put<PutOmnilockPasswordResponseData>(
        url,
        body,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Accept: 'application/json',
          },
        },
      );

      // Switch on error.
      if (response?.data) {
        switch (response.data.errcode) {
          case -3007:
            throw new ConflictException(`Password already exist on Lock.`);
          case 20009:
            throw new NotFoundException(`Invalid lockid. `);
          default:
            return { data: response.data };
        }
      }
    } catch (error) {
      // Extract error details
      const statusCode = error.response?.status || 500;
      const responseData = error.response?.data || {};
      const exceptionMessage =
        error.response?.statusText || error.message || 'Unknown error';

      // Throw appropriate error
      if (statusCode === 401) {
        throw new BadRequestException(
          responseData?.error?.message || `Unauthorized access.`,
        );
      }

      throw new BadRequestException(exceptionMessage);
    }
  }
}
