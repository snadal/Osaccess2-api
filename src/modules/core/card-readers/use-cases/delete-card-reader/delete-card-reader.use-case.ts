import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { CardReader } from 'src/modules/core/card-readers/entities/card-reader.entity';
import { DeleteCardReaderDto } from 'src/modules/core/card-readers/use-cases/delete-card-reader/delete-card-reader.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class DeleteCardReaderUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    deleteCardReaderDto: DeleteCardReaderDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING
    const { id } = deleteCardReaderDto;

    // INPUT VALIDATION
    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY
    const cardReaderRepository: Repository<CardReader> =
      await this.repositoryService.getRepository(CardReader);

    // FIND EXISTING MODEL (only active card readers)

    const existingCardReader = await cardReaderRepository.findOne({
      where: { id, isActive: true },
    });

    if (!existingCardReader) {
      throw new NotFoundException(`Card reader with id ${id} not found.`);
    }

    // SOFT DELETE MODEL

    existingCardReader.isActive = false;
    existingCardReader.deletedAt = new Date();
    await RepositoryUtils.save({
      repository: cardReaderRepository,
      entity: existingCardReader,
      operation: 'deleting',
      logger: this.logger,
    });

    // RESPONSE
    return { data: { message: 'Card reader deleted successfully' } };
  }
}
