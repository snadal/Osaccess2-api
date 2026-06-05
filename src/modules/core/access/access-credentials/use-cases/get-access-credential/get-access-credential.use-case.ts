import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import {
  ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM,
  AccessCredential,
} from '../../entities/access-credential.entity';
import { GetAccessCredentialDto } from './get-access-credential.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetAccessCredentialUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    getAccessCredentialDto: GetAccessCredentialDto,
  ): Promise<CommonSingleResponseDto<AccessCredential>> {
    // INPUT DESTRUCTURING

    const { id, includeDeleted, fields, includeRelations } =
      getAccessCredentialDto;

    // INPUT VALIDATION

    if (!id) {
      throw new BadRequestException(
        'Missing required fields. Please provide id.',
      );
    }

    // REPOSITORY

    const accessCredentialRepository: Repository<AccessCredential> =
      await this.repositoryService.getRepository(AccessCredential);

    // BUILD QUERY

    const queryBuilder =
      accessCredentialRepository.createQueryBuilder('accessCredential');

    // WHERE CONDITIONS

    queryBuilder.where('accessCredential.id = :id', { id });

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'accessCredential',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: accessCredentialRepository,
      alias: 'accessCredential',
      fields,
    });

    // INCLUDE RELATIONS (eager join for M2O/M2M — deferred load fails on getOne)

    const joinSelectIncludes = new Set([
      ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM.CREATED_BY,
      ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM.ACCESS_POLICY,
      ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM.BUILDINGS,
      ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM.FLOORS,
      ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM.SPACES,
      ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM.SUB_SPACES,
    ]);

    const deferredRelations =
      includeRelations?.filter(relation => !joinSelectIncludes.has(relation)) ??
      [];

    for (const relation of includeRelations ?? []) {
      if (joinSelectIncludes.has(relation)) {
        queryBuilder.leftJoinAndSelect(
          `accessCredential.${relation}`,
          relation,
        );
      }
    }

    RepositoryUtils.ensureDeferredRelationJoinColumns({
      queryBuilder,
      repository: accessCredentialRepository,
      alias: 'accessCredential',
      relations: deferredRelations,
      fields,
    });

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: accessCredentialRepository,
      alias: 'accessCredential',
      relations: deferredRelations,
    });

    // QUERY EXECUTION

    const accessCredential =
      await RepositoryUtils.getEntityByQueryBuilder<AccessCredential>({
        queryBuilder,
        logger: this.logger,
      });

    if (!accessCredential) {
      throw new NotFoundException(
        `AccessCredential with ID ${id} not found. Please provide a valid identifier.`,
      );
    }

    // RESPONSE

    return { data: accessCredential };
  }
}
