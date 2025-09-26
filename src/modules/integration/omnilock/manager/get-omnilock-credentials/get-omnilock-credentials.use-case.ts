import { BadRequestException, Inject, Injectable, Scope } from '@nestjs/common';
import {
  GetOmnilockCredentialsDto,
  GetOmnilockCredentialsResDto,
} from './get-omnilock-credentials.dto';
import { OMNILOCK_KEYS } from 'src/lib/constants/omnilock-keys.constant';
import { GetOmnilockSigninTokenUseCase } from '../../signin/queries/get-omnilock-signin-token/get-omnilock-signin-token.use-case';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';

@Injectable({ scope: Scope.REQUEST })
export class GetOmnilockCredentialsUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly getOmnilockSigninTokenUseCase: GetOmnilockSigninTokenUseCase,
  ) {}

  async execute(
    getOmnilockCredentialsDto: GetOmnilockCredentialsDto,
  ): Promise<GetOmnilockCredentialsResDto> {
    try {
      const { omnilockId, doLogin } = getOmnilockCredentialsDto;

      // Retrieve tenant information
      const tenant = this.request.tenant;

      // Determine the effective omnilockId (prioritize DTO over tenant)
      const effectiveOmnilockId = omnilockId || tenant?.omnilockId;

      if (!effectiveOmnilockId) {
        throw new BadRequestException(
          'Omnilock ID is required. Please provide it in the request or configure it in the tenant.',
        );
      }

      // Retrieve Omnilock credentials from the predefined list
      const omnilockCredentials = OMNILOCK_KEYS.find(
        key => key.id === effectiveOmnilockId,
      );

      if (!omnilockCredentials) {
        throw new BadRequestException(
          `Omnilock ID ${effectiveOmnilockId} is not configured.`,
        );
      }

      // Validate tenant credentials when using tenant's omnilockId
      if (
        !omnilockId &&
        (!tenant?.omnilockUsername || !tenant?.omnilockPassword)
      ) {
        throw new BadRequestException(
          'Omnilock username or password is missing in tenant configuration. Please check the tenant configuration.',
        );
      }

      // Construct response DTO
      const getOmnilockCredentialsResDto: GetOmnilockCredentialsResDto = {
        clientId: omnilockCredentials.clientId,
        clientSecret: omnilockCredentials.clientSecret,
        username: tenant?.omnilockUsername || '',
        password: tenant?.omnilockPassword || '',
      };

      // If login is required, obtain authentication token
      if (doLogin) {
        const accessToken = await this.getOmnilockSigninTokenUseCase.execute(
          getOmnilockCredentialsResDto,
        );

        if (accessToken && accessToken.errcode) {
          throw new BadRequestException('Bad Omnilock credentials from db.');
        }

        (getOmnilockCredentialsResDto as any).access_token =
          accessToken.access_token;
      }

      return getOmnilockCredentialsResDto;
    } catch (error) {
      throw error;
    }
  }
}
