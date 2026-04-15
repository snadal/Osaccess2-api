import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { Scheduler } from 'src/modules/core/access/access-schedulers/entities/schedulers.entity';
import { ListSchedulersDto } from 'src/modules/core/access/access-schedulers/use-cases/list-schedulers/list-schedulers.dto';
import { ListSchedulersUseCase } from 'src/modules/core/access/access-schedulers/use-cases/list-schedulers/list-schedulers.use-case';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from 'src/modules/core/organization/extension-settings/entities/extension-settings.entity';
import { CommonListResponseDto } from 'src/shared/common/dto';
import { COMMON_PAGINATION_ORDER_ENUM } from 'src/shared/common/dto/common-pagination.dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

@Injectable({ scope: Scope.REQUEST })
export class StaffManagementListSchedulersUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly listSchedulersUseCase: ListSchedulersUseCase,
  ) {}

  async execute(
    dto: ListSchedulersDto,
  ): Promise<CommonListResponseDto<Scheduler>> {
    const tenant = this.requestContext.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    return this.listSchedulersUseCase.execute({
      ...(dto as any),
      limit:
        dto.limit === null ||
        dto.limit === undefined ||
        dto.limit <= 0 ||
        dto.limit === -1
          ? 30
          : dto.limit,
      page:
        dto.page === null || dto.page === undefined || dto.page <= 0
          ? 1
          : dto.page,
      fields:
        dto.fields && dto.fields.length > 0
          ? dto.fields
          : (['id', 'name', 'isEnabled', 'deletedAt'] as any),
      order: dto.order ?? COMMON_PAGINATION_ORDER_ENUM.DESC,
      extensions: [EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM.STAFF_MANAGEMENT],
    });
  }
}
