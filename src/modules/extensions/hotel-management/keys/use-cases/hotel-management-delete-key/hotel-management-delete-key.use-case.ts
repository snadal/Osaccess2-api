import {
  BadRequestException,
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { DeleteKeyDto } from 'src/modules/core/keys/use-cases/delete-key/delete-key.dto';
import { DeleteKeyUseCase } from 'src/modules/core/keys/use-cases/delete-key/delete-key.use-case';
import { GetKeyUseCase } from 'src/modules/core/keys/use-cases/get-key/get-key.use-case';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

import { HotelManagementDeleteKeyDto } from './hotel-management-delete-key.dto';

@Injectable({ scope: Scope.REQUEST })
export class HotelManagementDeleteKeyUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly getKeyUseCase: GetKeyUseCase,
    private readonly deleteKeyUseCase: DeleteKeyUseCase,
  ) {}

  async execute(
    dto: HotelManagementDeleteKeyDto,
  ): Promise<CommonDeleteResponseDto> {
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
      key.extension !== EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'Key does not belong to Hotel Management extension.',
      );
    }

    return this.deleteKeyUseCase.execute({ id } as DeleteKeyDto);
  }
}
