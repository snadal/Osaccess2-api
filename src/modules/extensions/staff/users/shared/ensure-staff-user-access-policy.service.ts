import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import {
  ACCESS_POLICY_ENTITY_TYPE_ENUM,
  AccessPolicy,
} from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import { CreateAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/create-access-policy/create-access-policy.use-case';
import { GetAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/get-access-policy/get-access-policy.use-case';
import { ListAccessPolicyUseCase } from 'src/modules/core/access/access-policies/use-cases/list-access-policy/list-access-policy.use-case';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

const ONE_YEAR_MS = 365 * 24 * 60 * 60 * 1000;

/**
 * Guarantees every staff user has an active access policy.
 * Creates an empty INDIVIDUAL policy (no buildings/spaces required) when missing.
 */
@Injectable({ scope: Scope.REQUEST })
export class EnsureStaffUserAccessPolicyService {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly requestContext: RequestContextService,
    private readonly createAccessPolicyUseCase: CreateAccessPolicyUseCase,
    private readonly getAccessPolicyUseCase: GetAccessPolicyUseCase,
    private readonly listAccessPolicyUseCase: ListAccessPolicyUseCase,
  ) {}

  /** Returns the active staff access policy, creating an empty INDIVIDUAL one when absent. */
  async ensureForUser(user: User): Promise<AccessPolicy> {
    const existing = await this.resolveActiveAccessPolicyForUser(user);
    if (existing) {
      return existing;
    }

    return this.createEmptyIndividualPolicy(user);
  }

  async resolveActiveAccessPolicyForUser(
    user: User,
  ): Promise<AccessPolicy | null> {
    const embedded = this.resolveActiveOwnedAccessPolicy(user);

    if (embedded?.id !== null && embedded?.id !== undefined) {
      const loaded = await this.loadActiveAccessPolicyById(embedded.id);
      if (loaded) {
        return loaded;
      }
    }

    return this.findActiveAccessPolicyByOwner(user.id);
  }

  private resolveActiveOwnedAccessPolicy(user: User): AccessPolicy | null {
    const policies = user.ownedAccessPolicies ?? [];
    return policies.find(policy => policy.isActive !== false) ?? null;
  }

  private async loadActiveAccessPolicyById(
    policyId: number,
  ): Promise<AccessPolicy | null> {
    try {
      const response = await this.getAccessPolicyUseCase.execute({
        id: policyId,
      });
      if (response.data.isActive === false) {
        return null;
      }
      return response.data;
    } catch (error) {
      if (error instanceof NotFoundException) {
        this.logger.info(
          'EnsureStaffUserAccessPolicyService',
          `Access-policy ${policyId} is not accessible for staff user provisioning`,
        );
        return null;
      }
      throw error;
    }
  }

  private async findActiveAccessPolicyByOwner(
    ownerId: number,
  ): Promise<AccessPolicy | null> {
    const response = await this.listAccessPolicyUseCase.execute({
      ownerIds: [ownerId],
      extensions: [SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF],
      limit: -1,
    });

    const policies = response.data ?? [];
    return policies.find(policy => policy.isActive !== false) ?? null;
  }

  private async createEmptyIndividualPolicy(user: User): Promise<AccessPolicy> {
    const validFrom = new Date();
    const validTo = new Date(Date.now() + ONE_YEAR_MS);
    const createdById = this.requestContext.currentUser?.id ?? user.id;

    this.logger.info(
      'EnsureStaffUserAccessPolicyService',
      `Creating empty INDIVIDUAL access-policy for staff user ${user.id}`,
    );

    const createAccessPolicyResponse =
      await this.createAccessPolicyUseCase.execute({
        createdById,
        ownerId: user.id,
        type: ACCESS_POLICY_ENTITY_TYPE_ENUM.INDIVIDUAL,
        extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF,
        validFrom,
        validTo,
      });

    return createAccessPolicyResponse.data;
  }
}
