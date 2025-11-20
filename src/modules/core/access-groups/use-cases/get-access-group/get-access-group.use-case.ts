import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { AccessGroup } from '../../entities/access-group.entity';
import { GetAccessGroupDto } from './get-access-group.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetAccessGroupUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    getAccessGroupDto: GetAccessGroupDto,
  ): Promise<CommonSingleResponseDto<AccessGroup>> {
    // INPUT DESTRUCTURING

    const { id, name, includeDeleted } = getAccessGroupDto;

    // INPUT VALIDATION

    // At least one of id or name must be provided
    if (!id && !name) {
      throw new BadRequestException(
        'Missing required fields. Please provide id or name.',
      );
    }

    // REPOSITORY

    const accessGroupRepository: Repository<AccessGroup> =
      await this.repositoryService.getRepository(AccessGroup);

    // BUILD QUERY

    const queryBuilder =
      accessGroupRepository.createQueryBuilder('accessGroup');

    // WHERE CONDITIONS

    if (id) {
      queryBuilder.where('accessGroup.id = :id', { id });
    } else if (name) {
      queryBuilder.where('accessGroup.name = :name', { name });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'accessGroup',
      includeDeleted,
    });

    // QUERY EXECUTION

    const accessGroup =
      await RepositoryUtils.getEntityByQueryBuilder<AccessGroup>({
        queryBuilder,
        logger: this.logger,
      });

    if (!accessGroup) {
      const identifier = id ? `ID ${id}` : `name ${name}`;
      throw new NotFoundException(
        `Access group with ${identifier} not found. Please provide a valid identifier.`,
      );
    }

    // RESPONSE

    return { data: accessGroup };
  }
}
