import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { SubSpace } from 'src/modules/core/facilities/infrastructure/sub-spaces/entities/sub-space.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { GetSubSpaceDto } from './get-sub-space.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetSubSpaceUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    getSubSpaceDto: GetSubSpaceDto,
  ): Promise<CommonSingleResponseDto<SubSpace>> {
    // INPUT DESTRUCTURING

    const { id, type, name, includeDeleted, fields, includeRelations } =
      getSubSpaceDto;

    // INPUT VALIDATION

    // At least one of id, name, or type and name must be provided
    if (!id && !name && !(type && name)) {
      throw new BadRequestException(
        'Missing required fields. Please provide id, name, or type and name.',
      );
    }

    // REPOSITORY

    const subSpaceRepository: Repository<SubSpace> =
      await this.repositoryService.getRepository(SubSpace);

    // BUILD QUERY

    const queryBuilder = subSpaceRepository.createQueryBuilder('subSpace');

    // WHERE CONDITIONS

    if (id) {
      queryBuilder.where('subSpace.id = :id', { id });
    } else if (name) {
      if (type) {
        queryBuilder.where('subSpace.type = :type AND subSpace.name = :name', {
          type,
          name,
        });
      } else {
        queryBuilder.where('subSpace.name = :name', { name });
      }
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'subSpace',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: subSpaceRepository,
      alias: 'subSpace',
      fields,
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: subSpaceRepository,
      alias: 'subSpace',
      relations: includeRelations,
    });

    // QUERY EXECUTION

    const subSpace = await RepositoryUtils.getEntityByQueryBuilder<SubSpace>({
      queryBuilder,
      logger: this.logger,
    });

    if (!subSpace) {
      const identifier = id
        ? `ID ${id}`
        : type && name
          ? `type ${type} and name ${name}`
          : `name ${name}`;
      throw new NotFoundException(
        `SubSpace with ${identifier} not found. Please provide a valid identifier.`,
      );
    }

    // RESPONSE

    return { data: subSpace };
  }
}
