import {
  Injectable,
  Scope,
  NotFoundException,
  BadRequestException,
  Inject,
  ConflictException,
} from '@nestjs/common';

import axios from 'axios';
import { OMNILOCK_SERVICE_URL } from 'src/config';
import { GetOmnilockCredentialsUseCase } from '../../../manager/get-omnilock-credentials/get-omnilock-credentials.use-case';
import { PostLogUseCase } from 'src/modules/core/log/commands/post-log/post-log.use-case';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { GetOmnilockPasswordDto } from './get-omnilock-password.dto';
@Injectable({ scope: Scope.REQUEST })
export class GetOmnilockPasswordUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getOmnilockCredentialsUsecase: GetOmnilockCredentialsUseCase,
    private readonly postLogUseCase: PostLogUseCase,
  ) {}

  async execute(
    getOmnilockPasswordDto: GetOmnilockPasswordDto,
  ): Promise<any> {
    try {
      const now = Date.now();

      /* console.log(
        'PostOmnilockPasswordUseCase with postOmnilockPasswordDto:',
        postOmnilockPasswordDto,
      ); */

      // Descructure DTO fields.
      const { ID, name, startDate, endDate, reference } =
        getOmnilockPasswordDto;

      // Validate the required fields.
      if (!ID || !startDate || !endDate) {
        throw new NotFoundException(
          'Missing required fields. Please provide all required fields.',
        );
      }

      // Destructuring DTO fields.
      let { clientId, token, type } = getOmnilockPasswordDto;

      if (!type) {
        type = '2';
      }

      // Auto-login if clientId or token is missing.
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

      // Construct the body.
      const body = {
        startDate,
        endDate,
        type,
        reference: reference || '', // Default to empty string
        clientId: clientId,
        token: token,
        ID,
        name: name || '', // Default to empty string if undefined
      };

      // Construct the URL.
      const url = `${OMNILOCK_SERVICE_URL}/api/password?clientId=${clientId}&token=${token}&ID=${ID}&type=${type}&name=${name}&startDate=${startDate}&endDate=${endDate}`;
      const query = Object.fromEntries(new URL(url).searchParams.entries());

      try {
        // Make the request.
        const response = await axios.get(url,  {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Accept: 'application/json',
          },
        });

        // Switch on error.
        if (response && response.data) {
          switch (response.data.errcode) {
            case -3007:
              throw new ConflictException('Password already exist on Lock.');
            case 20009:
              throw new NotFoundException('Invalid lockid');
            default:
              return response.data;
          }
        }

        // Log successful request
        await this.postLogUseCase.execute({
          direction: 'outgoing',
          source: 'omnilock',
          method: response.config.method?.toUpperCase() || 'GET',
          url: url.split('?')[0],
          statusCode: response.status,
          query,
          body: this.request.body,
          response: response.data,
          exception: null,
          responseTime: `${Date.now() - now}ms`,
        });
      } catch (error) {
        // Extract error details
        const statusCode = error.response?.status || 500;
        const responseData = error.response?.data || {};
        const exceptionMessage =
          error.response?.statusText || error.message || 'Unknown error';

        // Log error details
        await this.postLogUseCase.execute({
          direction: 'outgoing',
          source: 'omnilock',
          method: 'GET',
          url: url.split('?')[0],
          statusCode,
          message: responseData?.error?.message || exceptionMessage,
          query,
          body: this.request.body,
          response: responseData,
          exception: exceptionMessage,
          responseTime: `${Date.now() - now}ms`,
        });

        // Throw appropriate error
        if (statusCode === 401) {
          throw new BadRequestException(
            responseData?.error?.message || 'Unauthorized access.',
          );
        }

        throw new BadRequestException(exceptionMessage);
      }
    } catch (error) {
      throw error;
    }
  }
}
