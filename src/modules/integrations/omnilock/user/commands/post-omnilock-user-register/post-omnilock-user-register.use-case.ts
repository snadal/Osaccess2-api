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
import { GetOmnilockCredentialsUseCase } from 'src/modules/integrations/omnilock/manager/get-omnilock-credentials/get-omnilock-credentials.use-case';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { PostOmnilockUserRegisterResponseData } from '../../../common/omnilock-build-response';
import { PostOmnilockUserRegisterDto } from './post-omnilock-user-register.dto';

@Injectable({ scope: Scope.REQUEST })
export class PostOmnilockUserRegisterUseCase {
  private readonly url = 'https://api.rentandpass.com/api/user/register';

  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getOmnilockCredentialsUseCase: GetOmnilockCredentialsUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    postOmnilockUserRegisterDto: PostOmnilockUserRegisterDto,
  ): Promise<{ data: PostOmnilockUserRegisterResponseData }> {
    // INPUT DESTRUCTURING

    const { username, password } = postOmnilockUserRegisterDto;
    let { clientId, token } = postOmnilockUserRegisterDto;

    // INPUT VALIDATION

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

    // CONSTRUCTION OF THE BODY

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
      this.logger.log(
        'INFO',
        'Omnilock user registered successfully',
        JSON.stringify(response.data),
      );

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
      this.logger.log(
        'ERROR',
        'Omnilock user registration failed',
        JSON.stringify(responseData),
      );

      if (statusCode === 401) {
        throw new BadRequestException(errorMessage || 'Unauthorized access.');
      }
      throw new BadRequestException(exceptionMessage);
    }
  }
}
