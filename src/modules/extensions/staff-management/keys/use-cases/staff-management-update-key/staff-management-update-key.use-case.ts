import {
  BadRequestException,
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { Key } from 'src/modules/core/keys/entities/key.entity';
import { GetKeyUseCase } from 'src/modules/core/keys/use-cases/get-key/get-key.use-case';
import { UpdateKeyDto } from 'src/modules/core/keys/use-cases/update-key/update-key.dto';
import { UpdateKeyUseCase } from 'src/modules/core/keys/use-cases/update-key/update-key.use-case';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

import { StaffManagementUpdateKeyDto } from './staff-management-update-key.dto';

@Injectable({ scope: Scope.REQUEST })
export class StaffManagementUpdateKeyUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly getKeyUseCase: GetKeyUseCase,
    private readonly updateKeyUseCase: UpdateKeyUseCase,
  ) {}

  async execute(
    dto: StaffManagementUpdateKeyDto,
  ): Promise<CommonSingleResponseDto<Key>> {
    const tenant = this.requestContext.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    const { id } = dto;
    if (!id) {
      throw new BadRequestException('Key id is required');
    }

    const keyResponse = await this.getKeyUseCase.execute({ id });
    const key = keyResponse.data;

    if (
      key.extension !== EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'Key does not belong to Staff Management extension.',
      );
    }

    const { extension, ...rest } = dto as any;

    return this.updateKeyUseCase.execute(rest as UpdateKeyDto);
  }
}
