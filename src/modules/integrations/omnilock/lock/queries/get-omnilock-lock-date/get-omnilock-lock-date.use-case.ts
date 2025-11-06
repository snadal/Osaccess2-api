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
import { GetOmnilockLockDateDto } from 'src/modules/integrations/omnilock/lock/queries/get-omnilock-lock-date/get-omnilock-lock-date.dto';
import { GetOmnilockCredentialsUseCase } from 'src/modules/integrations/omnilock/manager/get-omnilock-credentials/get-omnilock-credentials.use-case';

import { GetOmnilockLockDateResponseData } from '../../../common/omnilock-build-response';

@Injectable({ scope: Scope.REQUEST })
export class GetOmnilockLockDateUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getOmnilockCredentialsUseCase: GetOmnilockCredentialsUseCase,
  ) {}

  async execute(
    getOmnilockLockDateDto: GetOmnilockLockDateDto,
  ): Promise<{ data: GetOmnilockLockDateResponseData }> {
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

    let { clientId, token } = getOmnilockLockDateDto;
    const { ID } = getOmnilockLockDateDto;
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

    const url = `${omnilockServiceUrl}/api/lock/date?clientId=${clientId}&token=${token}&ID=${ID}`;

    const query = Object.fromEntries(new URL(url).searchParams.entries());

    try {
      // Enviar Solicitud a Omnilock API
      const response = await axios.get<GetOmnilockLockDateResponseData>(url);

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

      // Determinar el mensaje de error basado en el formato
      let errorMessage = exceptionMessage;
      if (responseData?.errmsg) {
        errorMessage = responseData.errmsg;
      } else if (responseData?.error?.message) {
        errorMessage = responseData.error.message;
      }

      if (statusCode === 401) {
        throw new BadRequestException(errorMessage || 'Unauthorized access.');
      }

      throw new BadRequestException(exceptionMessage);
    }
  }
}
