import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { GetOmnilockCredentialsUseCase } from '../../../manager/get-omnilock-credentials/get-omnilock-credentials.use-case';
import { PostHttpLogUseCase } from 'src/modules/core/log/commands/post-http-log/post-http-log.use-case';
import axios from 'axios';
import { REQUEST } from '@nestjs/core';
import {
  PostOmnilockLockInitializeDto,
  OmnilockLockInitializeResponseDto,
} from './post-omnilock-lock-initialize.dto';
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
  ): Promise<{ data: OmnilockLockInitializeResponseDto }> {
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

    const { data, alias } = postOmnilockLockInitializeDto;
    let { clientId, token } = postOmnilockLockInitializeDto;

    if (!data) {
      throw new NotFoundException(`Missing required field: data.`);
    }

    if (!alias) {
      throw new NotFoundException(`Missing required field: Alias. `);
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

    const url = `${omnilockServiceUrl}/api/lock/initialize`;

    console.log(clientId, token, data, alias);

    try {
      const response = await axios.post<OmnilockLockInitializeResponseDto>(
        url,
        {
          clientId,
          token,
          data,
          alias,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
        },
      );

      // Validar si la respuesta contiene un error (formato 1: errcode/errmsg)
      if (response.data?.errcode) {
        const errorData = response.data as OmnilockLockInitializeResponseDto;
        throw new BadRequestException(errorData.errmsg || 'Omnilock API error');
      }

      // Validar si la respuesta contiene un error (formato 2: error object)
      if (response.data?.error) {
        const errorData = response.data.error;
        throw new BadRequestException(
          errorData.message || 'Omnilock API error',
        );
      }

      // Validar que la respuesta tenga los datos esperados
      if (!response.data || typeof response.data !== 'object') {
        throw new BadRequestException(
          'Invalid response format from Omnilock API',
        );
      }

      await this.postHttpLogUseCase.execute({
        direction: 'outgoing',
        source: 'omnilock',
        method: 'POST',
        url: url.split('?')[0],
        statusCode: response.status,
        query: this.request.query,
        body: this.request.body,
        response: JSON.stringify(response.data),
        exception: null,
        responseTime: `${Date.now() - now}ms`,
      });

      return { data: response.data };
    } catch (error) {
      const statusCode = error.response?.status || 500;
      const responseData =
        (error.response?.data as OmnilockLockInitializeResponseDto) || {};
      const exceptionMessage =
        error.response?.statusText || error.message || 'Unknown error';

      // Determinar el mensaje de error basado en el formato
      let errorMessage = exceptionMessage;
      if ((responseData as OmnilockLockInitializeResponseDto)?.errmsg) {
        errorMessage = (responseData as OmnilockLockInitializeResponseDto)
          .errmsg;
      } else if (
        (responseData as OmnilockLockInitializeResponseDto)?.error?.message
      ) {
        errorMessage = (responseData as OmnilockLockInitializeResponseDto).error
          .message;
      }

      await this.postHttpLogUseCase.execute({
        direction: 'outgoing',
        source: 'omnilock',
        method: 'POST',
        url: url.split('?')[0],
        statusCode,
        message: errorMessage,
        query: this.request.query,
        body: this.request.body,
        response: JSON.stringify(responseData),
        exception: exceptionMessage,
        responseTime: `${Date.now() - now}ms`,
      });

      if (statusCode == 401) {
        throw new BadRequestException(errorMessage || 'Unauthorized access.');
      }

      throw new BadRequestException(exceptionMessage);
    }
  }
}
