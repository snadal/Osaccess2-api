import { BadRequestException, Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { GetOmnilockCredentialsUseCase } from '../../../manager/get-omnilock-credentials/get-omnilock-credentials.use-case';
import { PostHttpLogUseCase } from 'src/modules/core/log/commands/post-http-log/post-http-log.use-case';

import { OMNILOCK_SERVICE_URL } from 'src/config';
import axios from 'axios';
import { GetOmnilockLockDetailDto } from './get-omnilock-lock-detail.dto';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class GetOmnilockLockDetailUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getOmnilockCredentialsUsecase: GetOmnilockCredentialsUseCase,
    private readonly postHttpLogUseCase: PostHttpLogUseCase,
  ) {}

  async execute(getOmnilockLockDto: GetOmnilockLockDetailDto): Promise<any> {
    try {
      const now = Date.now();

      let { clientId, token, ID } = getOmnilockLockDto;

      if (!clientId || !token) {
        const omnilockCredentials =
          await this.getOmnilockCredentialsUsecase.execute({ doLogin: true });

        if (
          omnilockCredentials?.clientId &&
          omnilockCredentials?.access_token
        ) {
          clientId = omnilockCredentials.clientId;
          token = omnilockCredentials.access_token;
        } else {
          throw new BadRequestException(
            'Failed to retrieve Omnilock credentials.',
          );
        }
      }

      // Construct the body.
      const body = {
        ID,
        clientId: clientId,
        token: token,
      };

      const url = `${OMNILOCK_SERVICE_URL}/api/lock/detail?clientId=${clientId}&token=${token}&ID=${ID}`;
      const query = Object.fromEntries(new URL(url).searchParams.entries());
      console.log(body, 'GET OMNILOCK DETAILS ');
      try {
        // Enviar Solicitud a Omnilock API
        const response = await axios.get(url);

        await this.postHttpLogUseCase.execute({
          direction: 'outgoing',
          source: 'omnilock',
          method: response.config.method?.toUpperCase() || 'GET',
          url: url.split('?')[0],
          statusCode: response.status,
          query,
          body: this.request.body,
          response: response.data,
          exception: null,
          responseTime: `${Date.now() - now}ms`,
        });

        return response.data;
      } catch (error) {
        const statusCode = error.response?.status || 500;
        const responseData = error.response?.data || {};
        const exceptionMessage =
          error.response?.statusText || error.message || 'Unknown error';

        await this.postHttpLogUseCase.execute({
          direction: 'outgoing',
          source: 'omnilock',
          method: 'GET',
          url: url.split('?')[0],
          statusCode,
          message: responseData?.error?.message || exceptionMessage,
          query,
          body: this.request.body,
          response: responseData,
          exception: exceptionMessage,
          responseTime: `${Date.now() - now}ms`,
        });

        if (statusCode == 401) {
          throw new BadRequestException(
            responseData?.error?.message || 'Unauthorized access.',
          );
        }

        throw new BadRequestException(exceptionMessage);
      }
    } catch (error) {
      throw error;
    }
  }
}
