import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { Key } from 'src/modules/core/keys/entities/key.entity';
import { CreateKeyUseCase } from 'src/modules/core/keys/use-cases/create-key/create-key.use-case';
import { GetMethodUseCase } from 'src/modules/core/methods/use-cases/get-method/get-method.use-case';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

import { HotelManagementCreateKeyDto } from './hotel-management-create-key.dto';

@Injectable({ scope: Scope.REQUEST })
export class HotelManagementCreateKeyUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly createKeyUseCase: CreateKeyUseCase,
    private readonly getMethodUseCase: GetMethodUseCase,
  ) {}

  async execute(
    dto: HotelManagementCreateKeyDto,
  ): Promise<CommonSingleResponseDto<Key>> {
    const tenant = this.requestContext.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    const { methodId } = dto;
    if (!methodId) {
      throw new BadRequestException('methodId is required');
    }

    const methodResponse = await this.getMethodUseCase.execute({
      id: methodId,
    });
    const method = methodResponse.data;

    if (
      method.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT
    ) {
      throw new BadRequestException(
        'Method does not belong to Hotel Management extension.',
      );
    }

    return this.createKeyUseCase.execute(dto);
  }
}
