import { BadRequestException, Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { GetOmnilockCredentialsUseCase } from '../../../manager/get-omnilock-credentials/get-omnilock-credentials.use-case';
import { PostHttpLogUseCase } from 'src/modules/core/log/commands/post-http-log/post-http-log.use-case';
import axios from 'axios';
import { GetOmnilockLockDetailDto } from './get-omnilock-lock-detail.dto';
import { Request } from 'express';
import { OmnilockLockDetailResponseDto } from './get-omnilock-lock-detail.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetOmnilockLockDetailUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getOmnilockCredentialsUsecase: GetOmnilockCredentialsUseCase,
    private readonly postHttpLogUseCase: PostHttpLogUseCase,
  ) {}

  async execute(
    getOmnilockLockDto: GetOmnilockLockDetailDto,
  ): Promise<{ data: OmnilockLockDetailResponseDto }> {
    try {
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

      if (!ID) {
        throw new BadRequestException('Missing required field: ID.');
      }

      const url = `${omnilockServiceUrl}/api/lock/detail?clientId=${clientId}&token=${token}&ID=${ID}`;
      const query = Object.fromEntries(new URL(url).searchParams.entries());

      try {
        // Enviar Solicitud a Omnilock API
        const response = await axios.get<OmnilockLockDetailResponseDto>(url);

        await this.postHttpLogUseCase.execute({
          direction: 'outgoing',
          source: 'omnilock',
          method: response.config.method?.toUpperCase() || 'GET',
          url: url.split('?')[0],
          statusCode: response.status,
          query,
          body: this.request.body,
          response: JSON.stringify(response.data),
          exception: null,
          responseTime: `${Date.now() - now}ms`,
        });

        // Validar si la respuesta contiene un error (formato 1: errcode/errmsg)
        if (response.data?.errcode) {
          const errorData = response.data;
          throw new BadRequestException(
            errorData.errmsg || 'Omnilock API error',
          );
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

        return { data: response.data };
      } catch (error) {
        const statusCode = error.response?.status || 500;
        const responseData = error.response?.data || {};
        const exceptionMessage =
          error.response?.statusText || error.message || 'Unknown error';

        // Determinar el mensaje de error basado en el formato
        let errorMessage = exceptionMessage;
        if (responseData?.errmsg) {
          errorMessage = responseData.errmsg;
        } else if (responseData?.error?.message) {
          errorMessage = responseData.error.message;
        }

        await this.postHttpLogUseCase.execute({
          direction: 'outgoing',
          source: 'omnilock',
          method: 'GET',
          url: url.split('?')[0],
          statusCode,
          message: errorMessage,
          query,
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
    } catch (error) {
      throw error;
    }
  }
}
