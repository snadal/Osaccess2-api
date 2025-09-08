import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { GetOmnilockCredentialsUseCase } from '../../../manager/get-omnilock-credentials/get-omnilock-credentials.use-case';
import { PostHttpLogUseCase } from 'src/modules/core/log/commands/post-http-log/post-http-log.use-case';
import { OMNILOCK_SERVICE_URL } from 'src/config';
import axios from 'axios';
import { REQUEST } from '@nestjs/core';
import { PostOmnilockLockInitializeDto } from './post-omnilock-lock-initialize.dto';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class PostOmnilockLockInitializeUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getOmnilockCredentialsUseCase: GetOmnilockCredentialsUseCase,
    private readonly postHttpLogUseCase: PostHttpLogUseCase,
  ) {}

  async execute(
    postOmnilockLockInitializeDto: PostOmnilockLockInitializeDto,
  ): Promise<any> {
    const now = Date.now();

    const { data, alias } = postOmnilockLockInitializeDto;
    let { clientId, token } = postOmnilockLockInitializeDto;

    if (!data) {
      throw new NotFoundException(
        `Missing required field: data. ${this.request.requestId}`,
      );
    }

    if (!alias) {
      throw new NotFoundException(
        `Missing required field: Alias. ${this.request.requestId}`,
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

    const url = `${OMNILOCK_SERVICE_URL}/api/lock/initialize`;
    const query = Object.fromEntries(new URL(url).searchParams.entries());

    try {
      const response = await axios.post(url, {
        headers: {
          // 'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'application/json',
        },
      });

      if (response.data?.errcode && response.data.errocode !== 0) {
        throw new BadRequestException(
          response.data.errmsg || 'Unknown Omnilock error',
        );
      }

      await this.postHttpLogUseCase.execute({
        requestId: this.request.requestId,
        direction: 'outgoing',
        source: 'omnilock',
        method: 'POST',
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
        method: 'POST',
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
