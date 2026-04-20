import { Injectable, Scope } from '@nestjs/common';
import { HttpLog } from 'src/modules/core/observability/http-logs/entities/http-log.entity';
import { ListHttpLogsUseCase } from 'src/modules/core/observability/http-logs/use-cases/list-http-logs/list-http-logs.use-case';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { DebugToolsListHttpLogsDto } from './debug-tools-list-http-logs.dto';

@Injectable({ scope: Scope.REQUEST })
export class DebugToolsListHttpLogsUseCase {
  constructor(private readonly listHttpLogsUseCase: ListHttpLogsUseCase) {}

  async execute(
    dto: DebugToolsListHttpLogsDto,
  ): Promise<CommonListResponseDto<HttpLog>> {
    return await this.listHttpLogsUseCase.execute(dto);
  }
}
