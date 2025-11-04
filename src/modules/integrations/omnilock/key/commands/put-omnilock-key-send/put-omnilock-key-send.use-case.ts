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

import {
  PutOmnilockKeySendDto,
  PutOmnilockKeySendResponseDto,
} from './put-omnilock-key-send.dto';

@Injectable({ scope: Scope.REQUEST })
export class PutOmnilockKeySendUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getOmnilockCredentialsUseCase: GetOmnilockCredentialsUseCase,
    private readonly postHttpLogUseCase: PostHttpLogUseCase,
  ) {}

  async execute(
    putOmnilockKeySendDto: PutOmnilockKeySendDto,
  ): Promise<PutOmnilockKeySendResponseDto> {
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

    const {
      ID,
      user,
      keyName,
      startDate,
      endDate,
      details,
      remote,
      keyRight,
      keyType,
      weekDays,
      startDay,
      endDay,
      reference,
    } = putOmnilockKeySendDto;

    let { clientId, token } = putOmnilockKeySendDto;

    // Validar campos requeridos
    if (!ID) {
      throw new NotFoundException('Missing required field: ID.');
    }
    if (!user) {
      throw new NotFoundException('Missing required field: user.');
    }

    // Obtener credenciales si no están proporcionadas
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

    const url = `${omnilockServiceUrl}/api/key/send`;
    const query = {};

    try {
      // Body x-www-form-urlencoded (exactamente como el cURL que funciona)
      const form = new URLSearchParams();
      form.set('clientId', clientId);
      form.set('token', token);
      form.set('ID', ID.toString());
      form.set('user', user);

      // Agregar campos opcionales solo si están presentes
      if (keyName !== undefined) {
        form.set('keyName', keyName);
      }
      if (startDate !== undefined) {
        form.set('startDate', startDate.toString());
      }
      if (endDate !== undefined) {
        form.set('endDate', endDate.toString());
      }
      if (details !== undefined) {
        form.set('details', details);
      }
      if (remote !== undefined) {
        form.set('remote', remote.toString());
      }
      if (keyRight !== undefined) {
        form.set('keyRight', keyRight.toString());
      }
      if (keyType !== undefined) {
        form.set('keyType', keyType.toString());
      }
      if (weekDays !== undefined) {
        form.set('weekDays', weekDays);
      }
      if (startDay !== undefined) {
        form.set('startDay', startDay.toString());
      }
      if (endDay !== undefined) {
        form.set('endDay', endDay.toString());
      }
      if (reference !== undefined) {
        form.set('reference', reference);
      }

      const response = await axios.put<PutOmnilockKeySendResponseDto>(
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

      // Validar todos los formatos de error
      const payload = response.data;

      const keyId =
        typeof payload?.data?.keyId === 'number'
          ? payload.data.keyId
          : typeof payload?.keyId === 'number'
            ? payload.keyId
            : 0;

      // Validar que la respuesta tenga los datos esperados
      if (!response.data || typeof response.data !== 'object') {
        throw new BadRequestException(
          'Invalid response format from Omnilock API',
        );
      }

      // Validar que tenga keyId válido
      if (keyId === 0) {
        throw new BadRequestException(
          'Missing or invalid keyId in response from Omnilock API',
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

      return { data: { keyId } };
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
