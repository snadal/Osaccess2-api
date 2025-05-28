import { BadRequestException, Inject, Injectable, Scope } from '@nestjs/common';
import {
  GetOmnilockCredentialsDto,
  GetOmnilockCredentialsResDto,
} from './get-omnilock-credentials.dto';
import { OMNILOCK_KEYS } from 'src/lib/constants/omnilock-keys.constant';
import { GetTenantUseCase } from 'src/modules/core/tenant/queries/get-tenant/get-tenant.use-case';
import { Tenant } from 'src/modules/core/tenant/entities/tenant.entity';
import { GetOmnilockSigninTokenUseCase } from '../../signin/queries/get-omnilock-signin-token/get-omnilock-signin-token.use-case';

@Injectable({ scope: Scope.REQUEST })
export class GetOmnilockCredentialsUseCase {
  constructor(
    private readonly getTenantUseCase: GetTenantUseCase,
    private readonly getOmnilockSigninTokenUseCase: GetOmnilockSigninTokenUseCase,
  ) {}

  async execute(
    getOmnilockCredentialsDto: GetOmnilockCredentialsDto,
  ): Promise<GetOmnilockCredentialsResDto> {
    try {
      const { doLogin } = getOmnilockCredentialsDto;

      // Retrieve tenant information
      const tenant: Tenant = await this.getTenantUseCase.execute({});

      if (!tenant || !tenant.omnilockId) {
        throw new BadRequestException(
          'Tenant Omnilock configuration is missing or invalid.',
        );
      }

      // Retrieve Omnilock credentials from the predefined list
      const omnilockCredentials = OMNILOCK_KEYS.find(
        key => key.id === tenant.omnilockId,
      );

      if (!omnilockCredentials) {
        throw new BadRequestException(
          `Omnilock ID ${tenant.omnilockId} is not configured.`,
        );
      }

      if (!tenant.omnilockUsername || !tenant.omnilockPassword) {
        throw new BadRequestException(
          'Omnilock username or password is missing in tenant configuration.',
        );
      }

      // Construct response DTO
      const getOmnilockCredentialsResDto: GetOmnilockCredentialsResDto = {
        clientId: omnilockCredentials.clientId,
        clientSecret: omnilockCredentials.clientSecret,
        username: tenant.omnilockUsername,
        password: tenant.omnilockPassword,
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
