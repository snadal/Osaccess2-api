import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { Space } from 'src/modules/core/spaces/entities/space.entity';
import { GetSpaceDto } from 'src/modules/core/spaces/use-cases/get-space/get-space.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class GetSpaceUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    getSpaceDto: GetSpaceDto,
  ): Promise<CommonSingleResponseDto<Space>> {
    // INPUT DESTRUCTURING
    const { id, type, code, includeDeleted, fields, includeRelations } =
      getSpaceDto;

    // INPUT VALIDATION
    if (!id && !code && !(type && code)) {
      throw new BadRequestException(
        `No identifier was provided. Please provide either id, code, or type and code.`,
      );
    }

    // REPOSITORY
    const spaceRepository: Repository<Space> =
      await this.repositoryService.getRepository(Space);

    // BUILD QUERY
    const queryBuilder = spaceRepository.createQueryBuilder('space');

    // WHERE CONDITIONS
    if (id) {
      queryBuilder.where('space.id = :id', { id });
    } else if (code) {
      if (type) {
        queryBuilder.where('space.type = :type AND space.code = :code', {
          type,
          code,
        });
      } else {
        queryBuilder.where('space.code = :code', { code });
      }
    }

    // INCLUDE DELETED RECORDS
    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'space',
      includeDeleted,
    });

    // FIELD SELECTION
    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: spaceRepository,
      alias: 'space',
      fields,
    });

    // INCLUDE RELATIONS
    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: spaceRepository,
      alias: 'space',
      relations: includeRelations,
    });

    // QUERY EXECUTION
    const space = await RepositoryUtils.getEntityByQueryBuilder<Space>({
      queryBuilder,
      logger: this.logger,
    });

    if (!space) {
      throw new NotFoundException(
        `Space not found. Please provide a valid identifier.`,
      );
    }

    // RESPONSE
    return { data: space };
  }
}
