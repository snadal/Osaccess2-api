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
import { PostHttpLogUseCase } from 'src/modules/core/log/commands/post-http-log/post-http-log.use-case';
import { GetOmnilockCredentialsUseCase } from 'src/modules/integrations/omnilock/manager/get-omnilock-credentials/get-omnilock-credentials.use-case';
import { DeleteOmnilockPasswordDto } from 'src/modules/integrations/omnilock/password/commands/delete-omnilock-password/delete-omnilock-password.dto';

import { DeleteOmnilockPasswordResponseData } from '../../../common/omnilock-build-response';

@Injectable({ scope: Scope.REQUEST })
export class DeleteOmnilockPasswordUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getOmnilockCredentialsUsecase: GetOmnilockCredentialsUseCase,
    private readonly postHttpLogUseCase: PostHttpLogUseCase,
  ) {}

  async execute(
    deleteOmnilockPasswordDto: DeleteOmnilockPasswordDto,
  ): Promise<{ data: DeleteOmnilockPasswordResponseData }> {
    const now = Date.now();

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
      const omnilockCredentials =
        await this.getOmnilockCredentialsUsecase.execute({ doLogin: true });
      if (omnilockCredentials?.clientId && omnilockCredentials?.access_token) {
        clientId = omnilockCredentials.clientId;
        token = omnilockCredentials.access_token;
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

      await this.postHttpLogUseCase.execute({
        direction: 'outgoing',
        source: 'omnilock',
        method: 'DELETE',
        url,
        statusCode: response.status,
        query: {}, // No query in DELETE
        body: this.request.body,
        response: JSON.stringify(response.data),
        exception: null,
        responseTime: `${Date.now() - now}ms`,
      });

      return { data: response.data };
    } catch (error) {
      const statusCode = error.response?.status || 500;
      const responseData = error.response?.data || {};
      const exceptionMessage =
        error.response?.statusText || error.message || 'Unknown error';

      await this.postHttpLogUseCase.execute({
        direction: 'outgoing',
        source: 'omnilock',
        method: 'DELETE',
        url,
        statusCode,
        message: responseData?.error?.message || exceptionMessage,
        query: {},
        body: this.request.body,
        response: responseData,
        exception: exceptionMessage,
        responseTime: `${Date.now() - now}ms`,
      });

      throw new BadRequestException(exceptionMessage);
    }
  }
}
