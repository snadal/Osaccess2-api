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
import { ValidateAccessPolicyDto } from './validate-access-policy.dto';

export interface ValidateAccessPolicyResponse {
  isValid: boolean;
  reason?: string;
}

@Injectable({ scope: Scope.REQUEST })
export class ValidateAccessPolicyUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    validateAccessPolicyDto: ValidateAccessPolicyDto,
  ): Promise<CommonSingleResponseDto<ValidateAccessPolicyResponse>> {
    const { id, includeDetails = false } = validateAccessPolicyDto;

    if (!id) {
      throw new BadRequestException('AccessPolicy ID is required.');
    }

    const accessPolicyRepository: Repository<AccessPolicy> =
      await this.repositoryService.getRepository(AccessPolicy);

    const queryBuilder =
      accessPolicyRepository.createQueryBuilder('accessPolicy');

    queryBuilder.where('accessPolicy.id = :id', { id });

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'accessPolicy',
      includeDeleted: false,
    });

    if (includeDetails) {
      queryBuilder
        .leftJoinAndSelect('accessPolicy.buildings', 'buildings')
        .leftJoinAndSelect('accessPolicy.floors', 'floors')
        .leftJoinAndSelect('accessPolicy.spaces', 'spaces')
        .leftJoinAndSelect('accessPolicy.subSpaces', 'subSpaces');
    }

    const accessPolicy =
      await RepositoryUtils.getEntityByQueryBuilder<AccessPolicy>({
        queryBuilder,
        logger: this.logger,
      });

    if (!accessPolicy) {
      throw new NotFoundException(`AccessPolicy with ID ${id} not found.`);
    }

    const validationResult = this.validateForAccessCredential(accessPolicy);

    if (includeDetails) {
      return {
        data: {
          isValid: validationResult.isValid,
          reason: validationResult.reason,
        },
      };
    }

    return {
      data: {
        isValid: validationResult.isValid,
        reason: validationResult.reason,
      },
    };
  }

  /**
   * Validates if a accessPolicy is valid for creating a AccessCredential (accessKeycard, PIN, mobile accessKey).
   * A accessPolicy is valid if it has:
   * - Valid dates (validFrom and validTo)
   * - At least one entity (building, floor, space, or subSpace)
   */
  validateForAccessCredential(
    accessPolicy: AccessPolicy,
  ): ValidateAccessPolicyResponse {
    const hasValidDates =
      !!accessPolicy.validFrom &&
      !!accessPolicy.validTo &&
      new Date(accessPolicy.validFrom) <= new Date(accessPolicy.validTo);

    if (!hasValidDates) {
      return {
        isValid: false,
        reason:
          'AccessPolicy does not have valid date range (validFrom and validTo are required).',
      };
    }

    const hasEntities =
      (accessPolicy.buildings && accessPolicy.buildings.length > 0) ||
      (accessPolicy.floors && accessPolicy.floors.length > 0) ||
      (accessPolicy.spaces && accessPolicy.spaces.length > 0) ||
      (accessPolicy.subSpaces && accessPolicy.subSpaces.length > 0) ||
      (accessPolicy.buildingIds && accessPolicy.buildingIds.length > 0) ||
      (accessPolicy.floorIds && accessPolicy.floorIds.length > 0) ||
      (accessPolicy.spaceIds && accessPolicy.spaceIds.length > 0) ||
      (accessPolicy.subSpaceIds && accessPolicy.subSpaceIds.length > 0);

    if (!hasEntities) {
      return {
        isValid: false,
        reason:
          'AccessPolicy does not have any entities (building, floor, space, or subSpace required).',
      };
    }

    return {
      isValid: true,
    };
  }
}
