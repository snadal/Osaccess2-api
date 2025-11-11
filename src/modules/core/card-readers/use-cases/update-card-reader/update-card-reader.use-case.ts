import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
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

@Injectable()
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

    // VALIDATE ISACTIVE STATE
    if (
      updateCardReaderDto.isActive !== undefined &&
      existingCardReader.isActive === updateCardReaderDto.isActive
    ) {
      throw new BadRequestException(
        `Card reader is already ${updateCardReaderDto.isActive ? 'active' : 'inactive'}.`,
      );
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

    // UPDATE
    const updatedCardReader = await RepositoryUtils.save({
      repository: cardReaderRepository,
      entity: {
        ...existingCardReader,
        ...updateCardReaderDto,
      } as CardReader,
      operation: 'updating',
      logger: this.logger,
    });

    // RESPONSE
    return {
      data: updatedCardReader,
    };
  }
}
