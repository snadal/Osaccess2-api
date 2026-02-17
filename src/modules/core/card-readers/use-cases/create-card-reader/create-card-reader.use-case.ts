import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { CardReader } from 'src/modules/core/card-readers/entities/card-reader.entity';
import { CreateCardReaderDto } from 'src/modules/core/card-readers/use-cases/create-card-reader/create-card-reader.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class CreateCardReaderUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    createCardReaderDto: CreateCardReaderDto,
  ): Promise<CommonSingleResponseDto<CardReader>> {
    // INPUT DESTRUCTURING
    const {
      type,
      name,
      description,
      url,
      mac,
      isACR = false,
      isDefault,
    } = createCardReaderDto;

    // REPOSITORY
    const cardReaderRepository: Repository<CardReader> =
      await this.repositoryService.getRepository(CardReader);

    // If it's the first card reader (per tenant), mark it as default by default
    // unless the client explicitly sends isDefault = false.
    let effectiveIsDefault = isDefault;
    if (effectiveIsDefault === undefined) {
      const totalExisting = await cardReaderRepository.count();
      if (totalExisting === 0) {
        effectiveIsDefault = true;
      }
    }

    // Ensure only one default card reader (per tenant)
    if (effectiveIsDefault === true) {
      await cardReaderRepository
        .createQueryBuilder()
        .update(CardReader)
        .set({ isDefault: false })
        .where('isDefault = :isDefault', { isDefault: true })
        .execute();
    }

    // CONFLICT VALIDATION (if name is provided)
    if (name) {
      await RepositoryUtils.checkConflictByFieldName({
        repository: cardReaderRepository,
        value: name,
        fieldName: 'name',
        logger: this.logger,
      });
    }

    // CONFLICT VALIDATION (if mac is provided)
    if (mac) {
      await RepositoryUtils.checkConflictByFieldName({
        repository: cardReaderRepository,
        value: mac,
        fieldName: 'mac',
        logger: this.logger,
      });
    }

    // CREATE MODEL
    const createdCardReaderModel = cardReaderRepository.create({
      type,
      name,
      description,
      url,
      mac,
      isACR,
      isDefault: effectiveIsDefault ?? false,
    });

    // SAVE NEW MODEL TO DATABASE
    const savedCardReader = await RepositoryUtils.save({
      repository: cardReaderRepository,
      entity: createdCardReaderModel,
      operation: 'creating',
      logger: this.logger,
    });

    // RESPONSE
    return { data: savedCardReader };
  }
}
