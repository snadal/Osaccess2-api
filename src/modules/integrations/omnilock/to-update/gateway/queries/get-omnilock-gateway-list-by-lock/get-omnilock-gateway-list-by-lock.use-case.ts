import { BadRequestException, Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import axios from 'axios';
import { Request } from 'express';
import { GetOmnilockCredentialsUseCase } from 'src/modules/integrations/omnilock/manager/get-omnilock-credentials/get-omnilock-credentials.use-case';

import { GetOmnilockGatewayListByLockResponseDto } from '../../../shared/omnilock-build-response';
import { GetOmnilockGatewayListByLockDto } from './get-omnilock-gateway-list-by-lock.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetOmnilockGatewayListByLockUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getOmnilockCredentialsUseCase: GetOmnilockCredentialsUseCase,
  ) {}

  async execute(
    getOmnilockGatewayListByLockDto: GetOmnilockGatewayListByLockDto,
  ): Promise<{ data: GetOmnilockGatewayListByLockResponseDto }> {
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

    let { clientId, token } = getOmnilockGatewayListByLockDto;
    const { ID } = getOmnilockGatewayListByLockDto;

    if (!clientId || !token) {
      const { data: omnilockCredentials } =
        await this.getOmnilockCredentialsUseCase.execute({ doLogin: true });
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

    if (!ID) {
      throw new BadRequestException('Missing required field: ID.');
    }

    const url = `${omnilockServiceUrl}/api/gateway/listByLock?clientId=${clientId}&token=${token}&ID=${ID}`;

    try {
      // Enviar Solicitud a Omnilock API
      const response =
        await axios.get<GetOmnilockGatewayListByLockResponseDto>(url);

      // Validar si la respuesta contiene un error (formato 1: errcode/errmsg)
      if (response.data?.errcode) {
        const errorData = response.data;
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

      return { data: response.data };
    } catch (error) {
      const statusCode = error.response?.status || 500;
      const responseData = error.response?.data || {};
      const exceptionMessage =
        error.response?.statusText || error.message || 'Unknown error';

      if (statusCode === 401) {
        const errorMessage =
          responseData?.errmsg ||
          responseData?.error?.message ||
          exceptionMessage;
        throw new BadRequestException(errorMessage || 'Unauthorized access.');
      }

      throw new BadRequestException(exceptionMessage);
    }
  }
}
