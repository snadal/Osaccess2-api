import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { AccessCredential } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { ListAccessCredentialsUseCase } from 'src/modules/core/access/access-credentials/use-cases/list-access-credentials/list-access-credentials.use-case';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { CommonListResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

import { StaffManagementListAccessCredentialsDto } from './staff-management-list-access-credentials.dto';

@Injectable({ scope: Scope.REQUEST })
export class StaffManagementListAccessCredentialsUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly listAccessCredentialsUseCase: ListAccessCredentialsUseCase,
  ) {}

  async execute(
    dto: StaffManagementListAccessCredentialsDto,
  ): Promise<CommonListResponseDto<AccessCredential>> {
    const tenant = this.requestContext.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    const { extensions, ...rest } = dto;

    return this.listAccessCredentialsUseCase.execute({
      ...rest,
      extensions: [EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT],
    });
  }
}
