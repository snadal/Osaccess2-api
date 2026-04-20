import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { GetAccessCredentialUseCase } from 'src/modules/core/access/access-credentials/use-cases/get-access-credential/get-access-credential.use-case';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/iam/users/use-cases/get-user/get-user.use-case';
import { OmnilockDeleteKeyUseCase } from 'src/modules/integrations/omnilock/modules/keys/use-cases/omnilock-delete-key/omnilock-delete-key.use-case';
import { OmnilockLoginUseCase } from 'src/modules/integrations/omnilock/modules/signin/use-cases/omnilock-login/omnilock-login.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { AccessKey } from '../../../entities/access-key.entity';
import { DeleteMobileAccessKeyDto } from './delete-mobile-access-key.dto';

/*
  Mobile AccessKey deletion flow (step-by-step):
  1) Read tenant context and validate input.
  2) Load the accessKey and validate externalId.
  3) Load the accessCredential to resolve owner user.
  4) Resolve owner user Omnilock accessCredentials (register if missing).
  5) Retrieve master accessCredentials (clientId/clientSecret).
  6) Sign in as the owner user to obtain access token.
  7) Call Omnilock delete accessKey using externalId.
  8) Soft delete the local accessKey record.
*/
@Injectable({ scope: Scope.REQUEST })
export class DeleteMobileAccessKeyUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly repositoryService: RepositoryService,
    private readonly getAccessCredentialUseCase: GetAccessCredentialUseCase,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly omnilockLoginUseCase: OmnilockLoginUseCase,
    private readonly omnilockDeleteKeyUseCase: OmnilockDeleteKeyUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    deleteMobileAccessKeyDto: DeleteMobileAccessKeyDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { id } = deleteMobileAccessKeyDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // TENANT VALIDATION FROM REQUEST

    const tenant = this.requestContext.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    // REPOSITORY

    const keyRepository: Repository<AccessKey> =
      await this.repositoryService.getRepository(AccessKey);

    // FIND EXISTING ACCESS_KEY

    const key = await RepositoryUtils.getEntityByFieldName<AccessKey>({
      repository: keyRepository,
      id,
      logger: this.logger,
    });

    if (!key) {
      throw new NotFoundException('AccessKey not found.');
    }

    if (!key.externalId) {
      throw new UnprocessableEntityException(
        'AccessKey externalId not valid. A mobile access-key is required to delete.',
      );
    }
    const externalAccessKeyId = parseInt(key.externalId, 10);
    if (Number.isNaN(externalAccessKeyId)) {
      throw new UnprocessableEntityException(
        'AccessKey externalId not valid. Expected a numeric mobile access-key id.',
      );
    }

    // ACCESS_CREDENTIAL VALIDATION

    let ownerId: number;
    try {
      const accessCredentialResponse =
        await this.getAccessCredentialUseCase.execute({
          id: key.accessCredentialId,
          includeRelations: [
            ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM.ACCESS_POLICY,
          ],
        });
      ownerId = accessCredentialResponse?.data?.accessPolicy?.ownerId;
    } catch (error) {
      this.logger.error(
        'DeleteMobileAccessKeyUseCase',
        'Error getting access-credential',
        error,
      );
    }

    if (!ownerId) {
      throw new BadRequestException('AccessCredential ownerId is required.');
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
        'DeleteMobileAccessKeyUseCase',
        'Error getting owner user',
        error,
      );
    }

    if (!ownerUser) {
      throw new NotFoundException('Owner user not found.');
    }

    // VALIDATE OWNER USER OMINLOCK ACCESS_CREDENTIALS

    let ownerOmnilockUsername: string;
    let ownerOmnilockPassword: string;

    if (ownerUser?.omnilockUsername && ownerUser?.omnilockPassword) {
      // Reuse existing Omnilock accessCredentials if present.
      ownerOmnilockUsername = ownerUser.omnilockUsername;
      ownerOmnilockPassword = ownerUser.omnilockPassword;
    } else {
      // Error because the owner user does not have Omnilock accessCredentials.
      throw new UnprocessableEntityException(
        'Owner user does not have Omnilock access-credentials.',
      );
    }

    // SIGN IN AS THE OWNER USER TO FETCH THEIR ACCESS TOKEN

    let signin: any;
    try {
      this.logger.debug(
        'DeleteMobileAccessKeyUseCase',
        `Signing in to Omnilock with username: ${ownerOmnilockUsername} and password: ${ownerOmnilockPassword}`,
      );
      const signinResponse = await this.omnilockLoginUseCase.execute({
        username: ownerOmnilockUsername,
        password: ownerOmnilockPassword,
      });
      signin = signinResponse.data;
    } catch (error) {
      this.logger.error(
        'DeleteMobileAccessKeyUseCase',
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

    // DELETE ACCESS_KEY IN OMINLOCK

    try {
      this.logger.debug(
        'DeleteMobileAccessKeyUseCase',
        `Deleting mobile access-key with id ${id} in Omnilock with externalAccessKeyId: ${externalAccessKeyId}`,
      );
      const deleteAccessKeyResponse =
        await this.omnilockDeleteKeyUseCase.execute({
          token: ownerAccessToken,
          key: externalAccessKeyId,
        });
      this.logger.debug(
        'DeleteMobileAccessKeyUseCase',
        `Omnilock delete access-key response: ${JSON.stringify(deleteAccessKeyResponse)}`,
      );
      this.logger.debug(
        'DeleteMobileAccessKeyUseCase',
        `Mobile access-key with id ${id} deleted successfully in Omnilock with externalAccessKeyId: ${externalAccessKeyId}`,
      );
    } catch (error) {
      const errorMessage = error?.message || 'Unknown error';
      const isInvalidAccessKey = errorMessage
        .toLowerCase()
        .includes('invalid access-key');
      const isAccessKeyOverwritten =
        errorMessage.includes(
          'Correspondence relationship between access-key id and lock id and user',
        ) ||
        (error?.response?.status === 400 &&
          String(error?.response?.message || '').includes(
            'Correspondence relationship',
          ));

      if (isInvalidAccessKey) {
        // AccessKey no longer exists in Omnilock; treat as success.
        this.logger.debug(
          'DeleteMobileAccessKeyUseCase',
          `AccessKey with id ${id} and externalAccessKeyId ${externalAccessKeyId} already invalid/absent in Omnilock (invalid access-key).`,
        );
      } else if (isAccessKeyOverwritten) {
        // AccessKey was overwritten by another for the same user (accessKeyId changed); treat as success.
        this.logger.debug(
          'DeleteMobileAccessKeyUseCase',
          `AccessKey no longer matches in Omnilock (overwritten). Treating as success.`,
        );
      } else {
        this.logger.error(
          'DeleteMobileAccessKeyUseCase',
          'Error deleting mobile access-key in Omnilock',
          error,
        );
        throw new UnprocessableEntityException(
          `Failed to delete mobile access-key. Error: ${errorMessage}`,
        );
      }
    }

    return { data: { message: 'Mobile access-key deleted successfully' } };
  }
}
