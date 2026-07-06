import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { GetRoleUseCase } from 'src/modules/core/iam/roles/use-cases/get-role/get-role.use-case';
import {
  User,
  USER_ENTITY_INCLUDE_ENUM,
} from 'src/modules/core/iam/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/iam/users/use-cases/get-user/get-user.use-case';
import { Settings } from 'src/modules/core/organization/settings/entities/settings.entity';
import { GetSettingsUseCase } from 'src/modules/core/organization/settings/use-cases/get-settings/get-settings.use-case';
import { Tenant } from 'src/modules/core/organization/tenant/entities/tenant.entity';
import { GetTenantUseCase } from 'src/modules/core/organization/tenant/use-cases/get-tenant/get-tenant.use-case';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { UpdateUserLastActivityUseCase } from '../../../../../core/iam/users/use-cases/update-user-last-activity/update-user-last-activity.use-case';
import { GetSessionDto } from './get-session.dto';

export interface SessionData {
  tenant: Tenant;
  user: User;
  settings: Settings | null;
}

@Injectable({ scope: Scope.REQUEST })
export class GetSessionUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly updateUserLastActivityUseCase: UpdateUserLastActivityUseCase,
    private readonly requestContext: RequestContextService,
    private readonly getTenantUseCase: GetTenantUseCase,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly getRoleUseCase: GetRoleUseCase,
    private readonly getSettingsUseCase: GetSettingsUseCase,
  ) {}

  async execute(
    dto: GetSessionDto,
  ): Promise<CommonSingleResponseDto<SessionData>> {
    const requestUser = this.requestContext.currentUser;

    if (!requestUser?.id) {
      throw new BadRequestException('Authenticated user not found in request.');
    }

    try {
      await this.updateUserLastActivityUseCase.execute(requestUser.id);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.warn(
        'GetSessionUseCase',
        `Failed to update user last activity: ${message}`,
      );
    }

    const tenantResponse = await this.getTenantUseCase.execute({
      includeDeleted: false,
      includeSensitiveData: dto?.includeTenantSensitiveData ?? false,
    } as any);
    const tenant = tenantResponse.data;

    // EXTENSION SETTINGS (singleton: one or none)
    let settings: Settings | null = null;
    try {
      const settingsResponse = await this.getSettingsUseCase.execute({
        includeDeleted: false,
      } as any);
      settings = settingsResponse.data;
    } catch (err) {
      if (!(err instanceof NotFoundException)) {
        throw err;
      }
      settings = null;
    }

    const userResponse = await this.getUserUseCase.execute({
      id: requestUser.id,
      includeDeleted: false,
      includeSensitiveFields: dto?.includeUserSensitiveFields ?? false,
      includeRelations: [USER_ENTITY_INCLUDE_ENUM.ROLE],
    } as any);
    const user = userResponse.data;

    if (
      user.roleId !== null &&
      user.roleId !== undefined &&
      (user.role === null || user.role === undefined)
    ) {
      const roleResponse = await this.getRoleUseCase.execute({
        id: user.roleId,
        includeDeleted: false,
      });
      user.role = roleResponse.data;
    }

    return {
      data: {
        tenant,
        settings,
        user,
      },
    };
  }
}
