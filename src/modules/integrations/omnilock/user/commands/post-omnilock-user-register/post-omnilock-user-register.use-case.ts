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

import { PostOmnilockUserRegisterResponseData } from '../../../common/omnilock-build-response';
import { PostOmnilockUserRegisterDto } from './post-omnilock-user-register.dto';

@Injectable({ scope: Scope.REQUEST })
export class PostOmnilockUserRegisterUseCase {
  private readonly url = 'https://api.rentandpass.com/api/user/register';

  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly postHttpLogUseCase: PostHttpLogUseCase,
    private readonly getOmnilockCredentialsUseCase: GetOmnilockCredentialsUseCase,
  ) {}

  async execute(
    postOmnilockUserRegisterDto: PostOmnilockUserRegisterDto,
  ): Promise<{ data: PostOmnilockUserRegisterResponseData }> {
    const now = Date.now();

    // 1) Validación mínima requerida por la API (como lock-initialize)
    const { username, password } = postOmnilockUserRegisterDto;
    let { clientId, token } = postOmnilockUserRegisterDto;

    if (!username) {
      throw new NotFoundException('Missing required field: username.');
    }
    if (!password) {
      throw new NotFoundException('Missing required field: password.');
    }

    // 1.1) Credenciales por defecto si no vienen por query (como en otros endpoints)
    if (!clientId || !token) {
      const omnilockCredentials =
        await this.getOmnilockCredentialsUseCase.execute({
          doLogin: false,
        } as any);
      if (omnilockCredentials?.clientId && omnilockCredentials?.clientSecret) {
        clientId = clientId || omnilockCredentials.clientId;
        token = token || omnilockCredentials.clientSecret; // mapear a clientSecret
      } else {
        throw new BadRequestException(
          'Failed to retrieve Omnilock credentials.',
        );
      }
    }

    // 2) Construir body x-www-form-urlencoded (igual al cURL)
    const form = new URLSearchParams();
    // Campos obligatorios
    form.set('username', username);
    form.set('password', password);
    // Opcionales si vienen por query o desde fallback
    if (clientId) {
      form.set('clientId', clientId);
    }
    if (token) {
      form.set('clientSecret', token);
    }
    const body = form.toString();

    try {
      // 3) Llamada idéntica al cURL
      const response = await axios.post<PostOmnilockUserRegisterResponseData>(
        this.url,
        body,
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Accept: 'application/json',
          },
        },
      );

      // 4) Validación de posibles formatos de error
      if (response.data?.errcode) {
        throw new BadRequestException(
          response.data.errmsg || 'Omnilock API error',
        );
      }
      if (response.data?.error) {
        throw new BadRequestException(
          response.data.error.message || 'Omnilock API error',
        );
      }

      if (!response.data || typeof response.data !== 'object') {
        throw new BadRequestException(
          'Invalid response format from Omnilock API',
        );
      }

      // 5) Logging OK
      await this.postHttpLogUseCase.execute({
        direction: 'outgoing',
        source: 'omnilock',
        method: 'POST',
        url: this.url,
        statusCode: response.status,
        query: this.request.query,
        body: this.request.body,
        response: JSON.stringify(response.data),
        exception: null,
        responseTime: `${Date.now() - now}ms`,
      });

      return { data: response.data };
    } catch (error) {
      const statusCode: number = error?.response?.status ?? 500;
      const responseData: Partial<PostOmnilockUserRegisterResponseData> =
        (error?.response
          ?.data as Partial<PostOmnilockUserRegisterResponseData>) ?? {};
      const exceptionMessage: string =
        error?.response?.statusText || error?.message || 'Unknown error';

      // Mensaje amable según formato de error
      let errorMessage = exceptionMessage;
      if (responseData?.errmsg) {
        errorMessage = responseData.errmsg;
      } else if (responseData?.error?.message) {
        errorMessage = responseData.error.message;
      }

      // Logging KO
      await this.postHttpLogUseCase.execute({
        direction: 'outgoing',
        source: 'omnilock',
        method: 'POST',
        url: this.url,
        statusCode,
        message: errorMessage,
        query: this.request.query,
        body: this.request.body,
        response: JSON.stringify(responseData),
        exception: exceptionMessage,
        responseTime: `${Date.now() - now}ms`,
      });

      if (statusCode === 401) {
        throw new BadRequestException(errorMessage || 'Unauthorized access.');
      }
      throw new BadRequestException(exceptionMessage);
    }
  }
}
