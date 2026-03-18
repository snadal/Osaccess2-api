import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { CardReader } from 'src/modules/core/card-readers/entities/card-reader.entity';
import { GetCardReaderUseCase } from 'src/modules/core/card-readers/use-cases/get-card-reader/get-card-reader.use-case';
import { UpdateCardReaderDto } from 'src/modules/core/card-readers/use-cases/update-card-reader/update-card-reader.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class UpdateCardReaderUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly getCardReaderUseCase: GetCardReaderUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    updateCardReaderDto: UpdateCardReaderDto,
  ): Promise<CommonSingleResponseDto<CardReader>> {
    // INPUT DESTRUCTURE
    const { id } = updateCardReaderDto;

    // INPUT VALIDATION
    ValidationUtils.validateRequiredFields({
      id,
    });

    // GET EXISTING CARD READER
    let existingCardReader: CardReader;
    try {
      const response = await this.getCardReaderUseCase.execute({ id });
      existingCardReader = response.data;
    } catch (error) {
      this.logger.warn('PUT /card-readers', error.message);
      throw new NotFoundException(`Card reader not found.`);
    }

    // NAME CONFLICT VALIDATION
    if (
      updateCardReaderDto.name &&
      updateCardReaderDto.name !== existingCardReader.name
    ) {
      try {
        await RepositoryUtils.checkConflictByFieldName({
          repository: await this.repositoryService.getRepository(CardReader),
          value: updateCardReaderDto.name,
          fieldName: 'name',
          logger: this.logger,
        });
      } catch (error) {
        if (error instanceof ConflictException) {
          throw new ConflictException(
            `CardReader with name ${updateCardReaderDto.name} already exists.`,
          );
        }
        throw error;
      }
    }

    // MAC CONFLICT VALIDATION
    if (
      updateCardReaderDto.mac &&
      updateCardReaderDto.mac !== existingCardReader.mac
    ) {
      try {
        await RepositoryUtils.checkConflictByFieldName({
          repository: await this.repositoryService.getRepository(CardReader),
          value: updateCardReaderDto.mac,
          fieldName: 'mac',
          logger: this.logger,
        });
      } catch (error) {
        if (error instanceof ConflictException) {
          throw new ConflictException(
            `CardReader with mac ${updateCardReaderDto.mac} already exists.`,
          );
        }
        throw error;
      }
    }

    // CHECK THAT THERE IS DATA TO UPDATE
    const { id: _, ...updateData } = updateCardReaderDto;
    if (Object.keys(updateData).length === 0) {
      return {
        data: existingCardReader,
      };
    }

    // REPOSITORY
    const cardReaderRepository: Repository<CardReader> =
      await this.repositoryService.getRepository(CardReader);

    // If there is only one card reader (per tenant), mark it as default by default
    // unless the client explicitly sends isDefault = false.
    let effectiveUpdateData = updateData;
    if (effectiveUpdateData.isDefault === undefined) {
      const totalExisting = await cardReaderRepository.count();
      if (totalExisting === 1 && existingCardReader.isDefault !== true) {
        effectiveUpdateData = { ...effectiveUpdateData, isDefault: true };
      }
    }

    // Ensure only one default card reader (per tenant)
    if (effectiveUpdateData.isDefault === true) {
      await cardReaderRepository
        .createQueryBuilder()
        .update(CardReader)
        .set({ isDefault: false })
        .where('isDefault = :isDefault', { isDefault: true })
        .andWhere('id != :id', { id })
        .execute();
    }

    // UPDATE

    await RepositoryUtils.update({
      repository: cardReaderRepository,
      criteria: id,
      partialEntity: effectiveUpdateData,
      operation: 'updating',
      logger: this.logger,
    });

    // GET UPDATED CARD READER
    const updatedCardReaderResponse = await this.getCardReaderUseCase.execute({
      id,
    });
    const updated = updatedCardReaderResponse.data;

    // RESPONSE
    return {
      data: updated,
    };
  }
}
