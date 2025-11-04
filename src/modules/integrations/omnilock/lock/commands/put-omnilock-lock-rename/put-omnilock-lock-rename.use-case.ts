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
import { PostHttpLogUseCase } from 'src/modules/core/log/commands/post-http-log/post-http-log.use-case';
import { GetOmnilockCredentialsUseCase } from 'src/modules/integrations/omnilock/manager/get-omnilock-credentials/get-omnilock-credentials.use-case';

import { PutOmnilockLockRenameResponseData } from '../../../common/omnilock-build-response';
import { PutOmnilockLockRenameDto } from './put-omnilock-lock-rename.dto';

@Injectable({ scope: Scope.REQUEST })
export class PutOmnilockLockRenameUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getOmnilockCredentialsUseCase: GetOmnilockCredentialsUseCase,
    private readonly postHttpLogUseCase: PostHttpLogUseCase,
  ) {}

  async execute(
    putOmnilockLockRenameDto: PutOmnilockLockRenameDto,
  ): Promise<{ data: PutOmnilockLockRenameResponseData }> {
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

    const { ID, name } = putOmnilockLockRenameDto;

    let { clientId, token } = putOmnilockLockRenameDto;

    if (!ID) {
      throw new NotFoundException('Missing required field: ID.');
    }
    if (!name) {
      throw new NotFoundException('Missing required field: name.');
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

    const url = `${omnilockServiceUrl}/api/lock/rename`;
    const query = {};

    try {
      // Body x-www-form-urlencoded (exactamente como el cURL que funciona)
      const form = new URLSearchParams();
      form.set('clientId', clientId);
      form.set('token', token);
      form.set('ID', ID);
      form.set('name', name);

      const response = await axios.put<PutOmnilockLockRenameResponseData>(
        url,
        form.toString(), // Datos en formato x-www-form-urlencoded
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Accept: 'application/json',
            // Agregar Authorization header si está disponible en el request
            ...(this.request.headers.authorization && {
              Authorization: this.request.headers.authorization,
            }),
          },
        },
      );

      // 2) Validar todos los formatos de error
      const payload = response.data;

      const errcode =
        typeof payload?.data?.errcode === 'number'
          ? payload.data.errcode
          : typeof payload?.errcode === 'number'
            ? payload.errcode
            : 0;

      const errmsg =
        payload?.data?.errmsg ||
        payload?.errmsg ||
        payload?.error?.message ||
        null;

      if (errcode !== 0 || payload?.error) {
        throw new BadRequestException(errmsg || 'Omnilock API error');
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
        method: 'PUT',
        url: url, // URL base sin query params para el log
        statusCode: response.status,
        query,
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
        responseData?.errmsg ||
        error.response?.statusText ||
        error.message ||
        'Unknown error';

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
        method: 'PUT',
        url: url, // URL base sin query params para el log
        statusCode,
        message: errorMessage,
        query,
        body: this.request.body,
        response: JSON.stringify(responseData),
        exception: exceptionMessage,
        responseTime: `${Date.now() - now}`,
      });

      throw new BadRequestException(exceptionMessage);
    }
  }
}
