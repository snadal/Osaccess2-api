import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { METHOD_ENTITY_INCLUDE_ENUM } from 'src/modules/core/methods/entities/method.entity';
import { GetMethodUseCase } from 'src/modules/core/methods/use-cases/get-method/get-method.use-case';
import { User } from 'src/modules/core/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/users/use-cases/get-user/get-user.use-case';
import { UpdateUserUseCase } from 'src/modules/core/users/use-cases/update-user/update-user.use-case';
import { DeleteOmnilockKeyUseCase } from 'src/modules/integrations/omnilock/key/commands/delete-omnilock-key/delete-omnilock-key.use-case';
import { GetOmnilockCredentialsUseCase } from 'src/modules/integrations/omnilock/manager/get-omnilock-credentials/get-omnilock-credentials.use-case';
import { GetOmnilockSigninTokenUseCase } from 'src/modules/integrations/omnilock/signin/queries/get-omnilock-signin-token/get-omnilock-signin-token.use-case';
import { PostOmnilockUserRegisterUseCase } from 'src/modules/integrations/omnilock/user/commands/post-omnilock-user-register/post-omnilock-user-register.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Key } from '../../../entities/key.entity';
import { DeleteMobileKeyDto } from './delete-mobile-key.dto';

/*
  Mobile Key deletion flow (step-by-step):
  1) Read tenant context and validate input.
  2) Load the key and validate externalId.
  3) Load the method to resolve owner user.
  4) Resolve owner user Omnilock credentials (register if missing).
  5) Retrieve master credentials (clientId/clientSecret).
  6) Sign in as the owner user to obtain access token.
  7) Call Omnilock delete key using externalId.
  8) Soft delete the local key record.
*/
@Injectable({ scope: Scope.REQUEST })
export class DeleteMobileKeyUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly getMethodUseCase: GetMethodUseCase,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly postOmnilockUserRegisterUseCase: PostOmnilockUserRegisterUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
    private readonly getOmnilockSigninTokenUseCase: GetOmnilockSigninTokenUseCase,
    private readonly getOmnilockCredentialsUseCase: GetOmnilockCredentialsUseCase,
    private readonly deleteOmnilockKeyUseCase: DeleteOmnilockKeyUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    deleteMobileKeyDto: DeleteMobileKeyDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { id } = deleteMobileKeyDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // TENANT VALIDATION FROM REQUEST

    const tenant = this.request.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    // REPOSITORY

    const keyRepository: Repository<Key> =
      await this.repositoryService.getRepository(Key);

    // FIND EXISTING KEY

    const key = await RepositoryUtils.getEntityByFieldName<Key>({
      repository: keyRepository,
      id,
      logger: this.logger,
    });

    if (!key) {
      throw new NotFoundException('Key not found.');
    }

    if (!key.externalId) {
      throw new UnprocessableEntityException(
        'Key externalId not valid. A mobile key is required to delete.',
      );
    }
    const externalKeyId = parseInt(key.externalId, 10);
    if (Number.isNaN(externalKeyId)) {
      throw new UnprocessableEntityException(
        'Key externalId not valid. Expected a numeric mobile key id.',
      );
    }

    // METHOD VALIDATION

    let ownerId: number;
    try {
      const methodResponse = await this.getMethodUseCase.execute({
        id: key.methodId,
        includeRelations: [METHOD_ENTITY_INCLUDE_ENUM.PERMISSION],
      });
      ownerId = methodResponse?.data?.permission?.ownerId;
    } catch (error) {
      this.logger.error(
        'DeleteMobileKeyUseCase',
        'Error getting method',
        error,
      );
    }

    if (!ownerId) {
      throw new BadRequestException('Method ownerId is required.');
    }

    // OWNER USER VALIDATION

    let ownerUser: User;
    try {
      const ownerUserResponse = await this.getUserUseCase.execute({
        id: ownerId,
        includeSensitiveFields: true,
      });
      ownerUser = ownerUserResponse?.data;
    } catch (error) {
      this.logger.error(
        'DeleteMobileKeyUseCase',
        'Error getting owner user',
        error,
      );
    }

    if (!ownerUser) {
      throw new NotFoundException('Owner user not found.');
    }

    // VALIDATE OWNER USER OMINLOCK CREDENTIALS

    let ownerOmnilockUsername: string;
    let ownerOmnilockPassword: string;

    if (ownerUser?.omnilockUsername && ownerUser?.omnilockPassword) {
      // Reuse existing Omnilock credentials if present.
      ownerOmnilockUsername = ownerUser.omnilockUsername;
      ownerOmnilockPassword = ownerUser.omnilockPassword;
    } else {
      // Create Omnilock credentials for the owner user.
      // Password is generated randomly (6 digits only).
      const generateOmnilockPassword = (): string =>
        Math.floor(Math.random() * 900000 + 100000).toString();

      ownerOmnilockUsername = `${tenant.subdomain}-user-${ownerUser.id}`;
      ownerOmnilockPassword = generateOmnilockPassword();

      // Register the Omnilock user for the owner user.
      try {
        await this.postOmnilockUserRegisterUseCase.execute({
          username: ownerOmnilockUsername,
          password: ownerOmnilockPassword,
        });
      } catch (error) {
        this.logger.error(
          'DeleteMobileKeyUseCase',
          'Error registering Omnilock user',
          error,
        );
        throw new UnprocessableEntityException(
          'Failed to register Omnilock user.',
        );
      }

      // Save the Omnilock credentials in the owner user.
      try {
        await this.updateUserUseCase.execute({
          id: ownerUser.id,
          omnilockUsername: ownerOmnilockUsername,
          omnilockPassword: ownerOmnilockPassword,
        });
      } catch (error) {
        this.logger.error(
          'DeleteMobileKeyUseCase',
          'Error updating user with Omnilock credentials',
          error,
        );
        throw new UnprocessableEntityException(
          'Failed to persist Omnilock credentials in user.',
        );
      }
    }

    // VALIDATE OMINLOCK CREDENTIALS

    const tenantOmnilockServiceUrl = tenant.omnilockServiceUrl;
    if (!tenantOmnilockServiceUrl) {
      throw new BadRequestException(
        'Omnilock service URL not found in tenant.',
      );
    }

    let masterOmnilockCredentials: any;
    try {
      const omnilockCredentialsResponse =
        await this.getOmnilockCredentialsUseCase.execute({
          doLogin: false,
        });

      masterOmnilockCredentials = omnilockCredentialsResponse.data;
    } catch (error) {
      this.logger.error(
        'DeleteMobileKeyUseCase',
        'Error getting Omnilock credentials',
        error,
      );
    }

    if (
      !masterOmnilockCredentials?.clientId ||
      !masterOmnilockCredentials?.clientSecret
    ) {
      throw new BadRequestException(
        'Failed to retrieve Omnilock credentials for key deletion.',
      );
    }

    // SIGN IN AS THE OWNER USER TO FETCH THEIR ACCESS TOKEN

    let signin: any;
    try {
      const signinResponse = await this.getOmnilockSigninTokenUseCase.execute({
        omnilockServiceUrl: tenantOmnilockServiceUrl,
        clientId: masterOmnilockCredentials.clientId,
        clientSecret: masterOmnilockCredentials.clientSecret,
        username: ownerOmnilockUsername,
        password: ownerOmnilockPassword,
      });
      signin = signinResponse.data;
    } catch (error) {
      this.logger.error(
        'DeleteMobileKeyUseCase',
        'Error logging in to Omnilock',
        error,
      );
      throw new BadRequestException(
        `Error authenticating in Omnilock: ${error?.message || 'Unknown error'}`,
      );
    }

    if (!signin?.access_token || signin.errcode !== undefined) {
      throw new BadRequestException(
        signin?.errmsg || 'Error getting Omnilock authentication token.',
      );
    }

    const ownerAccessToken = signin.access_token;

    // DELETE KEY IN OMINLOCK

    try {
      await this.deleteOmnilockKeyUseCase.execute({
        clientId: masterOmnilockCredentials.clientId,
        token: ownerAccessToken,
        key: externalKeyId,
      });
    } catch (error) {
      const errorMessage = error?.message || 'Unknown error';
      this.logger.error(
        'DeleteMobileKeyUseCase',
        'Error deleting mobile key in Omnilock',
        error,
      );
      // Se maneja error de Invalid Key como success. Significa que la llave ya no existe.
      if (!errorMessage.includes('invalid key')) {
        throw new UnprocessableEntityException(
          `Failed to delete mobile key. Error: ${errorMessage}`,
        );
      }
    }

    // SOFT DELETE LOCAL KEY

    if (key.isActive) {
      key.isActive = false;
      key.deletedAt = new Date();
      await RepositoryUtils.save({
        repository: keyRepository,
        entity: key,
        operation: 'deleting',
        logger: this.logger,
      });
    }

    return { data: { message: 'Mobile key deleted successfully' } };
  }
}
