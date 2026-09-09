import { ConflictException, Injectable, Scope } from '@nestjs/common';
import { CardReader } from 'src/modules/core/facilities/devices/card-readers/entities/card-reader.entity';
import { CreateCardReaderUseCase } from 'src/modules/core/facilities/devices/card-readers/use-cases/create-card-reader/create-card-reader.use-case';
import { GetCardReaderUseCase } from 'src/modules/core/facilities/devices/card-readers/use-cases/get-card-reader/get-card-reader.use-case';
import { UpdateCardReaderUseCase } from 'src/modules/core/facilities/devices/card-readers/use-cases/update-card-reader/update-card-reader.use-case';
import { SEED_CARD_READER } from 'src/modules/core/organization/tenant/shared/tenant-seed.constants';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

export type EnsureSeedCardReaderAction = 'created' | 'updated';

@Injectable({ scope: Scope.REQUEST })
export class EnsureSeedCardReaderUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly createCardReaderUseCase: CreateCardReaderUseCase,
    private readonly getCardReaderUseCase: GetCardReaderUseCase,
    private readonly updateCardReaderUseCase: UpdateCardReaderUseCase,
  ) {}

  async execute(): Promise<
    CommonSingleResponseDto<{
      action: EnsureSeedCardReaderAction;
      cardReader: CardReader;
    }>
  > {
    try {
      const created = await this.createCardReaderUseCase.execute({
        ...SEED_CARD_READER,
      });

      this.logger.info(
        this.constructor.name,
        `Seed card reader created (id=${created.data.id}, name=${SEED_CARD_READER.name}).`,
      );

      return {
        data: {
          action: 'created',
          cardReader: created.data,
        },
      };
    } catch (error) {
      if (!(error instanceof ConflictException)) {
        throw error;
      }

      const existing = await this.getCardReaderUseCase.execute({
        name: SEED_CARD_READER.name,
      });

      const updated = await this.updateCardReaderUseCase.execute({
        id: existing.data.id,
        type: SEED_CARD_READER.type,
        url: SEED_CARD_READER.url,
        isACR: SEED_CARD_READER.isACR,
      });

      this.logger.info(
        this.constructor.name,
        `Seed card reader updated (id=${updated.data.id}, name=${SEED_CARD_READER.name}).`,
      );

      return {
        data: {
          action: 'updated',
          cardReader: updated.data,
        },
      };
    }
  }
}
