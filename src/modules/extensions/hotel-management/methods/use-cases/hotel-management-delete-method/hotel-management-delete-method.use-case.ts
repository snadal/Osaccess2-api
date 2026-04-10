import {
  BadRequestException,
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/extension-settings/entities/extension-settings.entity';
import { DeleteMethodDto } from 'src/modules/core/methods/use-cases/delete-method/delete-method.dto';
import { DeleteMethodUseCase } from 'src/modules/core/methods/use-cases/delete-method/delete-method.use-case';
import { GetMethodUseCase } from 'src/modules/core/methods/use-cases/get-method/get-method.use-case';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

import { HotelManagementDeleteMethodDto } from './hotel-management-delete-method.dto';

@Injectable({ scope: Scope.REQUEST })
export class HotelManagementDeleteMethodUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly getMethodUseCase: GetMethodUseCase,
    private readonly deleteMethodUseCase: DeleteMethodUseCase,
  ) {}

  async execute(
    dto: HotelManagementDeleteMethodDto,
  ): Promise<CommonDeleteResponseDto> {
    const tenant = this.requestContext.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    const { id } = dto;
    if (!id) {
      throw new BadRequestException('Method id is required');
    }

    const methodResponse = await this.getMethodUseCase.execute({ id });
    const method = methodResponse.data;

    if (
      method.extension !==
      EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.HOTEL_MANAGEMENT
    ) {
      throw new UnprocessableEntityException(
        'Method does not belong to Hotel Management extension.',
      );
    }

    return this.deleteMethodUseCase.execute({ id } as DeleteMethodDto);
  }
}
