import {
  BadRequestException,
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { AccessCredential } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { GetAccessCredentialUseCase } from 'src/modules/core/access/access-credentials/use-cases/get-access-credential/get-access-credential.use-case';
import { UpdateAccessCredentialDto } from 'src/modules/core/access/access-credentials/use-cases/update-access-credential/update-access-credential.dto';
import { UpdateAccessCredentialUseCase } from 'src/modules/core/access/access-credentials/use-cases/update-access-credential/update-access-credential.use-case';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

import { StaffUpdateAccessCredentialDto } from './staff-update-access-credential.dto';

/** Validated request body plus route `id` (`id` is not accepted in JSON). */
export type StaffUpdateAccessCredentialCommand =
  StaffUpdateAccessCredentialDto & { id: number };

@Injectable({ scope: Scope.REQUEST })
export class StaffUpdateAccessCredentialUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly getAccessCredentialUseCase: GetAccessCredentialUseCase,
    private readonly updateAccessCredentialUseCase: UpdateAccessCredentialUseCase,
  ) {}

  async execute(
    dto: StaffUpdateAccessCredentialCommand,
  ): Promise<CommonSingleResponseDto<AccessCredential>> {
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
        'AccessCredential does not belong to Staff extension.',
      );
    }

    const { extension: _extension, ...rest } = dto as UpdateAccessCredentialDto;

    return this.updateAccessCredentialUseCase.execute(
      rest as UpdateAccessCredentialDto,
    );
  }
}
