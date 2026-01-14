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

import { Profile } from '../../entities/profile.entity';
import { GetProfileDto } from './get-profile.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetProfileUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    getProfileDto: GetProfileDto,
  ): Promise<CommonSingleResponseDto<Profile>> {
    // INPUT DESTRUCTURING

    const { id, name, includeDeleted, includeRelations, fields } =
      getProfileDto;

    // INPUT VALIDATION

    // At least one of id or name must be provided
    if (!id && !name) {
      throw new BadRequestException(
        'Missing required fields. Please provide id or name.',
      );
    }

    // REPOSITORY

    const profileRepository: Repository<Profile> =
      await this.repositoryService.getRepository(Profile);

    // BUILD QUERY

    const queryBuilder =
      profileRepository.createQueryBuilder('profile');

    // WHERE CONDITIONS

    if (id) {
      queryBuilder.where('profile.id = :id', { id });
    } else if (name) {
      queryBuilder.where('profile.name = :name', { name });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'profile',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: profileRepository,
      alias: 'profile',
      fields,
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: profileRepository,
      alias: 'profile',
      relations: includeRelations,
    });

    // QUERY EXECUTION

    const profile =
      await RepositoryUtils.getEntityByQueryBuilder<Profile>({
        queryBuilder,
        logger: this.logger,
      });

    if (!profile) {
      const identifier = id ? `ID ${id}` : `name ${name}`;
      throw new NotFoundException(
        `Profile with ${identifier} not found. Please provide a valid identifier.`,
      );
    }

    // RESPONSE

    return { data: profile };
  }
}
