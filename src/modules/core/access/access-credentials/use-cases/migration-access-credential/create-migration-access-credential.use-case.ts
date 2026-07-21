import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { CreateAccessKeyUseCase } from 'src/modules/core/access/access-keys/use-cases/create-access-key/create-access-key.use-case';
import {
  ACCESS_POLICY_ENTITY_INCLUDE_ENUM,
  AccessPolicy,
} from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { GetAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/get-access-policy/get-access-policy.use-case';
import { ValidateAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/validate-access-policy/validate-access-policy.use-case';
import { LOCK_SLOT_ENTITY_INCLUDE_ENUM } from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { ListLockSlotsUseCase } from 'src/modules/core/facilities/infrastructure/lock-slots/use-cases/list-lock-slots/list-lock-slots.use-case';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/iam/users/use-cases/get-user/get-user.use-case';
import { getActiveSettings } from 'src/modules/core/organization/settings/shared/get-active-settings.util';
import { GetSettingsUseCase } from 'src/modules/core/organization/settings/use-cases/get-settings/get-settings.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import {
  ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM,
  AccessCredential,
} from '../../entities/access-credential.entity';
import { isAccessCredentialTypeExtensionEnabled } from '../../shared/access-credential-extension.util';
import { resolveAccessScopeIds } from '../../shared/resolve-access-scope-ids.util';
import { CreateMigrationAccessCredentialDto } from './create-migration-access-credential.dto';

/*
  Migration-only KEYCARD_OFFLINE create:
  - Requires keyResult (OSA1 xmldata UPSM JSON string).
  - Does NOT regenerate UPSM via CardOSAccess.
  - Does NOT send emails.
  - Does NOT require keycardUid (card already issued in OSA1).
  - Creates AccessKeys with the same keyResult when lockslots exist.
  - If no lockslots and skipWarningForInvalidLockSlots → credential + keyResult only.
*/

@Injectable({ scope: Scope.REQUEST })
export class CreateMigrationAccessCredentialUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly getAccessPolicyUseCase: GetAccessPolicyUseCase,
    private readonly validateAccessPolicyUseCase: ValidateAccessPolicyUseCase,
    private readonly listLockSlotsUseCase: ListLockSlotsUseCase,
    private readonly createAccessKeyUseCase: CreateAccessKeyUseCase,
    private readonly getSettingsUseCase: GetSettingsUseCase,
  ) {}

  async execute(
    dto: CreateMigrationAccessCredentialDto,
  ): Promise<CommonSingleResponseDto<AccessCredential>> {
    const {
      accessPolicyId,
      keyResult: keyResultRaw,
      skipWarningForInvalidLockSlots = false,
    } = dto;

    const type =
      dto.type ?? ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE;

    if (type !== ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE) {
      throw new BadRequestException(
        'Migration access-credential only supports KEYCARD_OFFLINE.',
      );
    }

    const keyResult =
      typeof keyResultRaw === 'string'
        ? keyResultRaw.trim()
        : String(keyResultRaw ?? '').trim();

    if (!keyResult) {
      throw new BadRequestException(
        'keyResult is required (OSA1 xmldata UPSM JSON string).',
      );
    }

    // Ensure stored value is a JSON string (object payloads from clients → stringify)
    let keyResultString = keyResult;
    try {
      const parsed = JSON.parse(keyResult);
      if (parsed !== null && typeof parsed === 'object') {
        keyResultString = JSON.stringify(parsed);
      }
    } catch {
      // keep as-is if not valid JSON; CardOSAccess may still accept opaque string
    }

    const extensionSettings = await getActiveSettings(this.getSettingsUseCase);

    const userCreatorId = this.requestContext.currentUser?.id;
    if (!userCreatorId || !accessPolicyId) {
      throw new BadRequestException(
        'User Creator Id and AccessPolicy Id are required.',
      );
    }

    if (!isAccessCredentialTypeExtensionEnabled(extensionSettings, type)) {
      throw new UnprocessableEntityException(
        `Access credential type ${type} is not enabled for this tenant.`,
      );
    }

    let userCreator: User = null;
    let accessPolicy: AccessPolicy = null;
    try {
      const userCreatorResponse = await this.getUserUseCase.execute({
        id: userCreatorId,
      });
      userCreator = userCreatorResponse.data;
      const accessPolicyResponse = await this.getAccessPolicyUseCase.execute({
        id: accessPolicyId,
        includeRelations: [
          ACCESS_POLICY_ENTITY_INCLUDE_ENUM.OWNER,
          ACCESS_POLICY_ENTITY_INCLUDE_ENUM.BUILDINGS,
          ACCESS_POLICY_ENTITY_INCLUDE_ENUM.FLOORS,
          ACCESS_POLICY_ENTITY_INCLUDE_ENUM.SPACES,
          ACCESS_POLICY_ENTITY_INCLUDE_ENUM.SUB_SPACES,
          ACCESS_POLICY_ENTITY_INCLUDE_ENUM.ACCESS_CREDENTIALS,
        ],
      });
      accessPolicy = accessPolicyResponse.data;
    } catch (error) {
      if (!(error instanceof NotFoundException)) {
        this.logger.warn(
          'CreateMigrationAccessCredentialUseCase',
          error.message,
        );
      }
    }

    if (!userCreator) {
      throw new UnprocessableEntityException('User Creator not found.');
    }
    if (!accessPolicy) {
      throw new UnprocessableEntityException('AccessPolicy not found.');
    }

    if (dto.extension && accessPolicy.extension !== dto.extension) {
      throw new BadRequestException(
        `AccessPolicy extension mismatch. Expected ${dto.extension}.`,
      );
    }

    const accessPolicyValidation =
      this.validateAccessPolicyUseCase.validateForAccessCredential(
        accessPolicy,
      );
    if (!accessPolicyValidation.isValid) {
      throw new UnprocessableEntityException(
        `AccessPolicy is not valid for access-credential creation. ${accessPolicyValidation.reason}`,
      );
    }

    if (
      accessPolicy.validFrom &&
      accessPolicy.validTo &&
      accessPolicy.validFrom > accessPolicy.validTo
    ) {
      throw new BadRequestException('Valid From must be before Valid To.');
    }

    const { spaceIds: policySpaceIds, subSpaceIds: policySubSpaceIds } =
      resolveAccessScopeIds(accessPolicy);

    const allLockSlots = (
      await this.listLockSlotsUseCase.execute({
        spaceIds: policySpaceIds,
        subSpaceIds: policySubSpaceIds,
        includeRelations: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK],
        checkLockRelation: false,
        limit: -1,
      })
    ).data;

    const lockSlotsWithLock =
      allLockSlots?.filter(
        lockSlot =>
          (lockSlot.lockId !== null && lockSlot.lockId !== undefined) ||
          (lockSlot.lock !== null && lockSlot.lock !== undefined),
      ) ?? [];

    if (lockSlotsWithLock.length === 0 && !skipWarningForInvalidLockSlots) {
      throw new UnprocessableEntityException(
        allLockSlots?.length
          ? 'There are no LockSlots with locks to send a access-key.'
          : 'There is no LockSlot in the access-policy scope to send a access-key.',
      );
    }

    const accessCredentialRepository: Repository<AccessCredential> =
      await this.repositoryService.getRepository(AccessCredential);

    const createdAccessCredentialModel = accessCredentialRepository.create({
      type,
      extension: dto.extension ?? accessPolicy.extension,
      accessPolicy,
      validFrom: accessPolicy.validFrom,
      validTo: accessPolicy.validTo,
      createdBy: userCreator,
      spaces: accessPolicy.spaces,
      subSpaces: accessPolicy.subSpaces,
      keyResult: keyResultString,
      invalidatePreviousAccessCredentials: false,
      isSuccess: false,
    });

    const savedAccessCredential = await RepositoryUtils.save({
      repository: accessCredentialRepository,
      entity: createdAccessCredentialModel,
      operation: 'creating',
      logger: this.logger,
    });

    savedAccessCredential.keyResult = keyResultString;

    const keys: AccessKey[] = [];
    for (const lockSlot of lockSlotsWithLock) {
      try {
        const keyResponse = await this.createAccessKeyUseCase.execute({
          accessCredentialId: savedAccessCredential.id,
          lockSlotId: lockSlot.id,
          value: keyResultString,
        });
        if (keyResponse.data) {
          keys.push(keyResponse.data);
        }
      } catch (error) {
        this.logger.warn(
          'CreateMigrationAccessCredentialUseCase',
          `Failed to create access-key for lock slot ${lockSlot.id}: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    }
    savedAccessCredential.keys = keys;

    await RepositoryUtils.save({
      repository: accessCredentialRepository,
      entity: savedAccessCredential,
      operation: 'updating',
      logger: this.logger,
    });

    this.logger.info(
      'CreateMigrationAccessCredentialUseCase',
      `Migrated KEYCARD_OFFLINE credential ${savedAccessCredential.id} for policy ${accessPolicyId} (keys=${keys.length})`,
    );

    return { data: savedAccessCredential };
  }
}
