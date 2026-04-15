import {
  BadRequestException,
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { DeleteAccessCredentialDto } from 'src/modules/core/access/access-credentials/use-cases/delete-access-credential/delete-access-credential.dto';
import { DeleteAccessCredentialUseCase } from 'src/modules/core/access/access-credentials/use-cases/delete-access-credential/delete-access-credential.use-case';
import { GetAccessCredentialUseCase } from 'src/modules/core/access/access-credentials/use-cases/get-access-credential/get-access-credential.use-case';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

import { StaffManagementDeleteAccessCredentialDto } from './staff-management-delete-access-credential.dto';

@Injectable({ scope: Scope.REQUEST })
export class StaffManagementDeleteAccessCredentialUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly getAccessCredentialUseCase: GetAccessCredentialUseCase,
    private readonly deleteAccessCredentialUseCase: DeleteAccessCredentialUseCase,
  ) {}

  async execute(
    dto: StaffManagementDeleteAccessCredentialDto,
  ): Promise<CommonDeleteResponseDto> {
    const tenant = this.requestContext.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    const { id } = dto;
    if (!id) {
      throw new BadRequestException('AccessCredential id is required');
    }

    const accessCredentialResponse =
      await this.getAccessCredentialUseCase.execute({ id });
    const accessCredential = accessCredentialResponse.data;

    if (
      accessCredential.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'AccessCredential does not belong to Staff Management extension.',
      );
    }

    return this.deleteAccessCredentialUseCase.execute({
      id,
    } as DeleteAccessCredentialDto);
  }
}
