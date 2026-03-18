import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto/common-response.dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Permission } from '../../entities/permission.entity';
import { ValidatePermissionDto } from './validate-permission.dto';

export interface ValidatePermissionResponse {
  isValid: boolean;
  reason?: string;
}

@Injectable({ scope: Scope.REQUEST })
export class ValidatePermissionUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    validatePermissionDto: ValidatePermissionDto,
  ): Promise<CommonSingleResponseDto<ValidatePermissionResponse>> {
    const { id, includeDetails = false } = validatePermissionDto;

    if (!id) {
      throw new BadRequestException('Permission ID is required.');
    }

    const permissionRepository: Repository<Permission> =
      await this.repositoryService.getRepository(Permission);

    const queryBuilder = permissionRepository.createQueryBuilder('permission');

    queryBuilder.where('permission.id = :id', { id });

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'permission',
      includeDeleted: false,
    });

    if (includeDetails) {
      queryBuilder
        .leftJoinAndSelect('permission.buildings', 'buildings')
        .leftJoinAndSelect('permission.floors', 'floors')
        .leftJoinAndSelect('permission.spaces', 'spaces')
        .leftJoinAndSelect('permission.subSpaces', 'subSpaces');
    }

    const permission = await queryBuilder.getOne();

    if (!permission) {
      throw new NotFoundException(`Permission with ID ${id} not found.`);
    }

    const validationResult = this.validateForMethod(permission);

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
   * Validates if a permission is valid for creating a Method (keycard, PIN, mobile key).
   * A permission is valid if it has:
   * - Valid dates (validFrom and validTo)
   * - At least one entity (building, floor, space, or subSpace)
   */
  validateForMethod(permission: Permission): ValidatePermissionResponse {
    const hasValidDates =
      !!permission.validFrom &&
      !!permission.validTo &&
      new Date(permission.validFrom) <= new Date(permission.validTo);

    if (!hasValidDates) {
      return {
        isValid: false,
        reason:
          'Permission does not have valid date range (validFrom and validTo are required).',
      };
    }

    const hasEntities =
      (permission.buildings && permission.buildings.length > 0) ||
      (permission.floors && permission.floors.length > 0) ||
      (permission.spaces && permission.spaces.length > 0) ||
      (permission.subSpaces && permission.subSpaces.length > 0);

    if (!hasEntities) {
      return {
        isValid: false,
        reason:
          'Permission does not have any entities (building, floor, space, or subSpace required).',
      };
    }

    return {
      isValid: true,
    };
  }
}
