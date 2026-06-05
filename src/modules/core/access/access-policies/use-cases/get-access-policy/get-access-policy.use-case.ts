import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ClassTransformerUtils } from 'src/shared/common/utils/class-transformer.utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import {
  ACCESS_POLICY_ENTITY_INCLUDE_ENUM,
  AccessPolicy,
} from '../../entities/access-policy.entity';
import { GetAccessPolicyDto } from './get-access-policy.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetAccessPolicyUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    getAccessPolicyDto: GetAccessPolicyDto,
  ): Promise<CommonSingleResponseDto<AccessPolicy>> {
    // INPUT DESTRUCTURING

    const { id, code, includeDeleted, fields, includeRelations } =
      getAccessPolicyDto;

    // INPUT VALIDATION

    if (!id && (!code || String(code).trim().length === 0)) {
      throw new BadRequestException(`Either 'id' or 'code' is required.`);
    }

    // REPOSITORY

    const accessPolicyRepository: Repository<AccessPolicy> =
      await this.repositoryService.getRepository(AccessPolicy);

    const normalizedCode = code ? String(code).trim().toUpperCase() : undefined;

    // BUILD QUERY

    const queryBuilder =
      accessPolicyRepository.createQueryBuilder('accessPolicy');

    // WHERE CONDITIONS

    if (id) {
      queryBuilder.where('accessPolicy.id = :id', { id });
    } else {
      queryBuilder.where('TRIM(UPPER(accessPolicy.code)) = :code', {
        code: normalizedCode,
      });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'accessPolicy',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: accessPolicyRepository,
      alias: 'accessPolicy',
      fields,
    });

    // INCLUDE RELATIONS

    const normalizedIncludeRelations = includeRelations
      ? (ClassTransformerUtils.transformToStringArray(
          includeRelations,
        ) as ACCESS_POLICY_ENTITY_INCLUDE_ENUM[])
      : undefined;

    const eagerJoinIncludes = new Set([
      ACCESS_POLICY_ENTITY_INCLUDE_ENUM.CREATED_BY,
      ACCESS_POLICY_ENTITY_INCLUDE_ENUM.OWNER,
      ACCESS_POLICY_ENTITY_INCLUDE_ENUM.ACCESS_CREDENTIALS,
      ACCESS_POLICY_ENTITY_INCLUDE_ENUM.BUILDINGS,
      ACCESS_POLICY_ENTITY_INCLUDE_ENUM.FLOORS,
      ACCESS_POLICY_ENTITY_INCLUDE_ENUM.SPACES,
      ACCESS_POLICY_ENTITY_INCLUDE_ENUM.SUB_SPACES,
    ]);

    const deferredRelations =
      normalizedIncludeRelations?.filter(
        relation => !eagerJoinIncludes.has(relation),
      ) ?? [];

    for (const relation of normalizedIncludeRelations ?? []) {
      if (eagerJoinIncludes.has(relation)) {
        queryBuilder.leftJoinAndSelect(`accessPolicy.${relation}`, relation);
      }
    }

    RepositoryUtils.ensureDeferredRelationJoinColumns({
      queryBuilder,
      repository: accessPolicyRepository,
      alias: 'accessPolicy',
      relations: deferredRelations,
      fields,
    });

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: accessPolicyRepository,
      alias: 'accessPolicy',
      relations: deferredRelations,
    });

    // QUERY EXECUTION

    const accessPolicy =
      await RepositoryUtils.getEntityByQueryBuilder<AccessPolicy>({
        queryBuilder,
        logger: this.logger,
      });

    if (!accessPolicy) {
      if (id) {
        throw new NotFoundException(
          `AccessPolicy with ID ${id} not found. Please provide a valid identifier.`,
        );
      }
      throw new NotFoundException(
        `AccessPolicy with code '${normalizedCode}' not found. Please provide a valid reservation code.`,
      );
    }

    // RESPONSE

    return { data: accessPolicy };
  }
}
