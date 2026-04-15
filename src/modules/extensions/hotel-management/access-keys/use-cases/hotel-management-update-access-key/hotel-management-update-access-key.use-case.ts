import {
  BadRequestException,
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { GetAccessKeyUseCase } from 'src/modules/core/access/access-keys/use-cases/get-access-key/get-access-key.use-case';
import { UpdateAccessKeyDto } from 'src/modules/core/access/access-keys/use-cases/update-access-key/update-access-key.dto';
import { UpdateAccessKeyUseCase } from 'src/modules/core/access/access-keys/use-cases/update-access-key/update-access-key.use-case';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

import { HotelManagementUpdateAccessKeyDto } from './hotel-management-update-access-key.dto';

@Injectable({ scope: Scope.REQUEST })
export class HotelManagementUpdateAccessKeyUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly getAccessKeyUseCase: GetAccessKeyUseCase,
    private readonly updateAccessKeyUseCase: UpdateAccessKeyUseCase,
  ) {}

  async execute(
    dto: HotelManagementUpdateAccessKeyDto,
  ): Promise<CommonSingleResponseDto<AccessKey>> {
    const tenant = this.requestContext.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    const { id } = dto;
    if (!id) {
      throw new BadRequestException('AccessKey id is required');
    }

    const keyResponse = await this.getAccessKeyUseCase.execute({ id });
    const key = keyResponse.data;

    if (
      key.extension !== EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'AccessKey does not belong to Hotel Management extension.',
      );
    }

    const { extension, ...rest } = dto as any;

    return this.updateAccessKeyUseCase.execute(rest as UpdateAccessKeyDto);
  }
}
