import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { SpaceTag } from '../../entities/space-tag.entity';
import { GetSpaceTagDto } from './get-space-tag.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetSpaceTagUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    getSpaceTagDto: GetSpaceTagDto,
  ): Promise<CommonSingleResponseDto<SpaceTag>> {
    // INPUT DESTRUCTURING

    const { id, name, includeDeleted, fields, includeRelations } =
      getSpaceTagDto;

    // INPUT VALIDATION

    // At least one of id or name must be provided
    if (!id && !name) {
      throw new BadRequestException(
        'Missing required fields. Please provide id or name.',
      );
    }

    // REPOSITORY

    const spaceTagRepository: Repository<SpaceTag> =
      await this.repositoryService.getRepository(SpaceTag);

    // BUILD QUERY

    const queryBuilder = spaceTagRepository.createQueryBuilder('spaceTag');

    // WHERE CONDITIONS

    if (id) {
      queryBuilder.where('spaceTag.id = :id', { id });
    } else if (name) {
      queryBuilder.where('spaceTag.name = :name', { name });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'spaceTag',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: spaceTagRepository,
      alias: 'spaceTag',
      fields: fields as unknown as string[],
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: spaceTagRepository,
      alias: 'spaceTag',
      relations: includeRelations as unknown as string[],
    });

    // QUERY EXECUTION

    const spaceTag = await RepositoryUtils.getEntityByQueryBuilder<SpaceTag>({
      queryBuilder,
      logger: this.logger,
    });

    if (!spaceTag) {
      const identifier = id ? `ID ${id}` : `name ${name}`;
      throw new NotFoundException(
        `Space tag with ${identifier} not found. Please provide a valid identifier.`,
      );
    }

    // RESPONSE

    return { data: spaceTag };
  }
}
