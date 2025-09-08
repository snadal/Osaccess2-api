import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { GetOmnilockCredentialsUseCase } from '../../../manager/get-omnilock-credentials/get-omnilock-credentials.use-case';
import { PostHttpLogUseCase } from 'src/modules/core/log/commands/post-http-log/post-http-log.use-case';
import { PutOmnilockLockUnlockDto } from './put-omnilock-lock-unlock.dto';
import { OMNILOCK_SERVICE_URL } from 'src/config';
import axios from 'axios';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class PutOmnilockLockUnlockUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getOmnilockCredentialsUseCase: GetOmnilockCredentialsUseCase,
    private readonly postHttpLogUseCase: PostHttpLogUseCase,
  ) {}

  async execute(
    putOmnilockLockUnlockDto: PutOmnilockLockUnlockDto,
  ): Promise<any> {
    const now = Date.now();

    const { ID } = putOmnilockLockUnlockDto;

    let { clientId, token } = putOmnilockLockUnlockDto;

    if (!ID) {
      throw new NotFoundException(
        `Missing required field: ID. ${this.request.requestId}`,
      );
    }

    if (!clientId || !token) {
      const credentials = await this.getOmnilockCredentialsUseCase.execute({
        doLogin: true,
      });
      clientId = credentials?.clientId;
      token = credentials?.access_token;

      if (!clientId || !token) {
        throw new BadRequestException(
          `Could not retrieve Omnilock credentials. ${this.request.requestId}`,
        );
      }
    }

    const url = `${OMNILOCK_SERVICE_URL}/api/lock/unlock`;
    const query = Object.fromEntries(new URL(url).searchParams.entries());

    try {
      const response = await axios.put(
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

      if (response.data?.errcode && response.data.errocode !== 0) {
        throw new BadRequestException(
          response.data.errmsg || 'Unknown Omnilock error',
        );
      }

      await this.postHttpLogUseCase.execute({
        requestId: this.request.requestId,
        direction: 'outgoing',
        source: 'omnilock',
        method: 'PUT',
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
      const exceptionMessage = responseData?.errmsg || error.message;

      await this.postHttpLogUseCase.execute({
        requestId: this.request.requestId,
        direction: 'outgoing',
        source: 'omnilock',
        method: 'PUT',
        url: url.split('?')[0],
        statusCode,
        message: exceptionMessage,
        query,
        body: this.request.body,
        response: responseData,
        exception: exceptionMessage,
        responseTime: `${Date.now() - now}`,
      });

      throw new BadRequestException(exceptionMessage);
    }
  }
}
