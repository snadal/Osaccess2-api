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

import { AccessPolicy } from '../../entities/access-policy.entity';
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
      accessPolicyRepository.createQueryBuilder('access-policy');

    // WHERE CONDITIONS

    if (id) {
      queryBuilder.where('access-policy.id = :id', { id });
    } else {
      queryBuilder.where('TRIM(UPPER(access-policy.code)) = :code', {
        code: normalizedCode,
      });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'access-policy',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: accessPolicyRepository,
      alias: 'access-policy',
      fields,
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: accessPolicyRepository,
      alias: 'access-policy',
      relations: includeRelations,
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
