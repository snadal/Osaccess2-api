import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { CardReader } from 'src/modules/core/card-readers/entities/card-reader.entity';
import { GetCardReaderDto } from 'src/modules/core/card-readers/use-cases/get-card-reader/get-card-reader.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class GetCardReaderUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    getCardReaderDto: GetCardReaderDto,
  ): Promise<CommonSingleResponseDto<CardReader>> {
    // INPUT DESTRUCTURING
    const { id, name, mac, includeDeleted, fields, includeRelations } =
      getCardReaderDto;

    // INPUT VALIDATION
    // At least one of id, name, or mac must be provided
    if (!id && !name && !mac) {
      throw new BadRequestException(
        'Missing required fields. Please provide id, name, or mac.',
      );
    }

    // REPOSITORY
    const cardReaderRepository: Repository<CardReader> =
      await this.repositoryService.getRepository(CardReader);

    // BUILD QUERY
    const queryBuilder = cardReaderRepository.createQueryBuilder('cardReader');

    // WHERE CONDITIONS
    if (id) {
      queryBuilder.where('cardReader.id = :id', { id });
    } else if (name) {
      queryBuilder.where('cardReader.name = :name', { name });
    } else if (mac) {
      queryBuilder.where('cardReader.mac = :mac', { mac });
    }

    // INCLUDE DELETED RECORDS
    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'cardReader',
      includeDeleted,
    });

    // FIELD SELECTION
    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: cardReaderRepository,
      alias: 'cardReader',
      fields,
    });

    // INCLUDE RELATIONS
    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: cardReaderRepository,
      alias: 'cardReader',
      relations: includeRelations as any[],
    });

    // QUERY EXECUTION
    const cardReader =
      await RepositoryUtils.getEntityByQueryBuilder<CardReader>({
        queryBuilder,
        logger: this.logger,
      });

    if (!cardReader) {
      const identifier = id ? `ID ${id}` : name ? `name ${name}` : `mac ${mac}`;
      throw new NotFoundException(
        `CardReader with ${identifier} not found. Please provide a valid identifier.`,
      );
    }

    // RESPONSE
    return { data: cardReader };
  }
}
