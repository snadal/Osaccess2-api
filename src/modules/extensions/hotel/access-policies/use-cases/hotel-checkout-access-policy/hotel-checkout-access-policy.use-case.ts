import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import {
  ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM,
  AccessCredential,
} from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { GetAccessCredentialUseCase } from 'src/modules/core/access/access-credentials/use-cases/get-access-credential/get-access-credential.use-case';
import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { DeleteAccessKeyUseCase } from 'src/modules/core/access/access-keys/use-cases/delete-access-key/delete-access-key.use-case';
import {
  ACCESS_POLICY_ENTITY_INCLUDE_ENUM,
  AccessPolicy,
} from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { GetAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/get-access-policy/get-access-policy.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { EntityManager, In } from 'typeorm';

import { HotelCheckoutAccessPolicyDto } from './hotel-checkout-access-policy.dto';

/**
 * Records guest checkout on a hotel stay: revokes active credentials/keys but
 * keeps the access-policy row (no deletedAt) with checkOutAt set.
 */
@Injectable({ scope: Scope.REQUEST })
export class HotelCheckoutAccessPolicyUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly deleteAccessKeyUseCase: DeleteAccessKeyUseCase,
    private readonly getAccessPolicyUseCase: GetAccessPolicyUseCase,
    private readonly getAccessCredentialUseCase: GetAccessCredentialUseCase,
  ) {}

  async execute(
    dto: HotelCheckoutAccessPolicyDto,
  ): Promise<CommonSingleResponseDto<AccessPolicy>> {
    const tenant = this.requestContext.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    const { id, checkOutAt = new Date() } = dto;
    ValidationUtils.validateRequiredFields({ id });

    const accessPolicyResponse = await this.getAccessPolicyUseCase.execute({
      id,
      includeRelations: [ACCESS_POLICY_ENTITY_INCLUDE_ENUM.ACCESS_CREDENTIALS],
    });
    const existingAccessPolicy = accessPolicyResponse?.data;

    if (
      existingAccessPolicy?.extension !==
      SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL
    ) {
      throw new UnprocessableEntityException(
        'AccessPolicy does not belong to Hotel extension.',
      );
    }

    if (!existingAccessPolicy?.isActive) {
      throw new NotFoundException(`AccessPolicy with id ${id} not found.`);
    }

    if (
      existingAccessPolicy.checkOutAt !== null &&
      existingAccessPolicy.checkOutAt !== undefined
    ) {
      throw new UnprocessableEntityException(
        'AccessPolicy is already checked out.',
      );
    }

    const activeAccessCredentials = (
      existingAccessPolicy.accessCredentials ?? []
    ).filter(credential => credential?.isActive);

    const accessCredentialsWithAccessKeys: Array<{
      accessCredential: AccessCredential;
      keys: AccessKey[];
    }> = [];

    for (const accessCredential of activeAccessCredentials) {
      const accessCredentialResponse =
        await this.getAccessCredentialUseCase.execute({
          id: accessCredential.id,
          includeRelations: [ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM.ACCESS_KEYS],
        });
      const fullAccessCredential = accessCredentialResponse?.data;
      const activeAccessKeys = (fullAccessCredential?.keys ?? []).filter(
        key => key?.isActive,
      );
      accessCredentialsWithAccessKeys.push({
        accessCredential: fullAccessCredential,
        keys: activeAccessKeys,
      });
    }

    const requestUser = this.requestContext.currentUser;
    const allAccessKeyIds = accessCredentialsWithAccessKeys.flatMap(entry =>
      entry.keys.map(key => key.id),
    );
    const allAccessCredentialIds = accessCredentialsWithAccessKeys.map(
      entry => entry.accessCredential.id,
    );

    this.logger.debug(
      'POST /hotel/access-policies/:id/checkout',
      `User ${requestUser?.id} checking out access-policy ${id} — access-credentials [${allAccessCredentialIds.join(', ')}] access-keys [${allAccessKeyIds.join(', ')}]`,
    );

    for (const { accessCredential, keys } of accessCredentialsWithAccessKeys) {
      for (const key of keys) {
        const { error } =
          await this.deleteAccessKeyUseCase.invokeExternalInvalidation(
            key,
            accessCredential.type,
          );
        if (error) {
          this.logger.warn(
            'HotelCheckoutAccessPolicyUseCase',
            `External invalidation for access-key ${key.id} (access-credential ${accessCredential.id}) failed: ${error}. Continuing checkout.`,
          );
        }
      }
    }

    const dataSource = await this.repositoryService.getDataSource();
    const now = new Date();

    await dataSource.transaction(async (manager: EntityManager) => {
      if (allAccessKeyIds.length > 0) {
        await manager.update(
          AccessKey,
          { id: In(allAccessKeyIds), isActive: true },
          {
            isActive: false,
            deletedAt: now,
            isInvalidated: true,
            invalidatedAt: now,
          },
        );
      }

      if (allAccessCredentialIds.length > 0) {
        await manager.update(
          AccessCredential,
          { id: In(allAccessCredentialIds), isActive: true },
          { isActive: false, deletedAt: now },
        );
      }

      await manager.update(
        AccessPolicy,
        { id, isActive: true },
        { checkOutAt },
      );
    });

    const updatedAccessPolicyResponse =
      await this.getAccessPolicyUseCase.execute({ id });

    return updatedAccessPolicyResponse;
  }
}
