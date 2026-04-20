import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { GetUserUseCase } from 'src/modules/core/iam/users/use-cases/get-user/get-user.use-case';
import { ExtensionSettings } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { GetExtensionSettingsUseCase } from 'src/modules/core/organization/extension-settings/use-cases/get-extension-settings/get-extension-settings.use-case';
import { Tenant } from 'src/modules/core/organization/tenant/entities/tenant.entity';
import { GetTenantUseCase } from 'src/modules/core/organization/tenant/use-cases/get-tenant/get-tenant.use-case';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

import { SessionManagementGetSessionDto } from './session-management-get-session.dto';

export interface SessionManagementSessionData {
  tenant: Tenant;
  user: User;
  extensionSettings: ExtensionSettings | null;
}

@Injectable({ scope: Scope.REQUEST })
export class SessionManagementGetSessionUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly getTenantUseCase: GetTenantUseCase,
    private readonly getUserUseCase: GetUserUseCase,
    private readonly getExtensionSettingsUseCase: GetExtensionSettingsUseCase,
  ) {}

  async execute(
    dto: SessionManagementGetSessionDto,
  ): Promise<CommonSingleResponseDto<SessionManagementSessionData>> {
    const requestUser = this.requestContext.currentUser;

    if (!requestUser?.id) {
      throw new BadRequestException('Authenticated user not found in request.');
    }

    // TENANT (singleton: one or none)
    const tenantResponse = await this.getTenantUseCase.execute({
      includeDeleted: false,
      includeSensitiveData: dto?.includeTenantSensitiveData ?? false,
    } as any);
    const tenant = tenantResponse.data;

    // EXTENSION SETTINGS (singleton: one or none)
    let extensionSettings: ExtensionSettings | null = null;
    try {
      const extensionSettingsResponse =
        await this.getExtensionSettingsUseCase.execute({
          includeDeleted: false,
        } as any);
      extensionSettings = extensionSettingsResponse.data;
    } catch (err) {
      if (!(err instanceof NotFoundException)) {
        throw err;
      }
      extensionSettings = null;
    }

    // USER (ME)
    const userResponse = await this.getUserUseCase.execute({
      id: requestUser.id,
      includeDeleted: false,
      includeSensitiveFields: dto?.includeUserSensitiveFields ?? false,
    } as any);
    const user = userResponse.data;

    return {
      data: {
        tenant,
        extensionSettings,
        user,
      },
    };
  }
}
