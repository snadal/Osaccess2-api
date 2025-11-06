import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import axios from 'axios';
import { Request } from 'express';
import { PutOmnilockLockUnlockDto } from 'src/modules/integrations/omnilock/lock/commands/put-omnilock-lock-unlock/put-omnilock-lock-unlock.dto';
import { GetOmnilockCredentialsUseCase } from 'src/modules/integrations/omnilock/manager/get-omnilock-credentials/get-omnilock-credentials.use-case';

import { PutOmnilockLockUnlockResponseData } from '../../../common/omnilock-build-response';

@Injectable({ scope: Scope.REQUEST })
export class PutOmnilockLockUnlockUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getOmnilockCredentialsUseCase: GetOmnilockCredentialsUseCase,
  ) {}

  async execute(
    putOmnilockLockUnlockDto: PutOmnilockLockUnlockDto,
  ): Promise<{ data: PutOmnilockLockUnlockResponseData }> {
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

    const { ID } = putOmnilockLockUnlockDto;

    let { clientId, token } = putOmnilockLockUnlockDto;
    if (!ID) {
      throw new NotFoundException(`Missing required field: ID.`);
    }
    if (!clientId || !token) {
      const credentials = await this.getOmnilockCredentialsUseCase.execute({
        doLogin: true,
      });
      clientId = credentials?.clientId;
      token = credentials?.access_token;
      if (!clientId || !token) {
        throw new BadRequestException(
          `Could not retrieve Omnilock credentials.`,
        );
      }
    }

    const url = `${omnilockServiceUrl}/api/lock/unlock`;
    const query = Object.fromEntries(new URL(url).searchParams.entries());

    try {
      const response = await axios.put<PutOmnilockLockUnlockResponseData>(
        url,
        {
          clientId,
          token,
          ID,
        },
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Accept: 'application/json',
          },
        },
      );
      if (response.data?.errcode && response.data.errcode !== 0) {
        throw new BadRequestException(
          response.data.errmsg || 'Unknown Omnilock error',
        );
      }

      return { data: response.data };
    } catch (error) {
      const statusCode = error.response?.status || 500;
      const responseData = error.response?.data || {};
      const exceptionMessage = responseData?.errmsg || error.message;

      throw new BadRequestException(exceptionMessage);
    }
  }
}
