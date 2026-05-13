import { BadRequestException, Injectable, Scope } from '@nestjs/common';
import { AccessScheduler } from 'src/modules/core/access/access-schedulers/entities/access-scheduler.entity';
import { ListAccessSchedulersDto } from 'src/modules/core/access/access-schedulers/use-cases/list-access-schedulers/list-access-schedulers.dto';
import { ListAccessSchedulersUseCase } from 'src/modules/core/access/access-schedulers/use-cases/list-access-schedulers/list-access-schedulers.use-case';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { CommonListResponseDto } from 'src/shared/common/dto';
import { COMMON_PAGINATION_ORDER_ENUM } from 'src/shared/common/dto/common-pagination.dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';

@Injectable({ scope: Scope.REQUEST })
export class StaffListAccessSchedulersUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly listAccessSchedulersUseCase: ListAccessSchedulersUseCase,
  ) {}

  async execute(
    dto: ListAccessSchedulersDto,
  ): Promise<CommonListResponseDto<AccessScheduler>> {
    const tenant = this.requestContext.tenant;
    if (!tenant) {
      throw new BadRequestException('Tenant not found');
    }

    return this.listAccessSchedulersUseCase.execute({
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
      extensions: [SETTINGS_ENTITY_EXTENSION_LIST_ENUM.STAFF],
    });
  }
}
