import { Injectable, Scope } from '@nestjs/common';
import { RemigrationService } from 'src/database/use-cases/remigration/remigration.service';
import { EnsureSeedCardReaderUseCase } from 'src/modules/core/organization/tenant/use-cases/ensure-seed-card-reader/ensure-seed-card-reader.use-case';
import type { EnsureSeedCardReaderAction } from 'src/modules/core/organization/tenant/use-cases/ensure-seed-card-reader/ensure-seed-card-reader.use-case';
import { CardReader } from 'src/modules/core/facilities/devices/card-readers/entities/card-reader.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { RemigrateTenantDto } from './remigrate-tenant.dto';

type RemigrateTenantResponseData = {
  message: string;
  cardReader: {
    action: EnsureSeedCardReaderAction;
    cardReader: CardReader;
  };
};

@Injectable({ scope: Scope.REQUEST })
export class RemigrateTenantUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly remigrationService: RemigrationService,
    private readonly ensureSeedCardReaderUseCase: EnsureSeedCardReaderUseCase,
    private readonly requestContext: RequestContextService,
  ) {}

  async execute(
    remigrateTenantDto: RemigrateTenantDto,
  ): Promise<CommonSingleResponseDto<RemigrateTenantResponseData>> {
    const tenantId =
      remigrateTenantDto.subdomain?.trim() ||
      this.requestContext.tenantId ||
      'unknown';

    this.logger.info(
      this.constructor.name,
      `Starting remigration data reset for tenant '${tenantId}'.`,
    );

    const dataSource = await this.repositoryService.getDataSource();
    await this.remigrationService.resetTenantData(dataSource);

    const cardReaderResult = await this.ensureSeedCardReaderUseCase.execute();

    this.logger.info(
      this.constructor.name,
      `Remigration data reset completed for tenant '${tenantId}' (card reader ${cardReaderResult.data.action}).`,
    );

    return {
      data: {
        message:
          'Tenant remigrated: infrastructure wiped; only Root kept; Master Access profile kept empty; seed card reader ensured.',
        cardReader: cardReaderResult.data,
      },
    };
  }
}
