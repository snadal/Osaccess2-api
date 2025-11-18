import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { AccessGroup } from '../../entities/access-group.entity';
import { DeleteAccessGroupDto } from './delete-access-group.dto';

@Injectable({ scope: Scope.REQUEST })
export class DeleteAccessGroupUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    deleteAccessGroupDto: DeleteAccessGroupDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { id } = deleteAccessGroupDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY

    const accessGroupRepository: Repository<AccessGroup> =
      await this.repositoryService.getRepository(AccessGroup);

    // FIND EXISTING MODEL

    const existingAccessGroup = await RepositoryUtils.getEntityByFieldName({
      repository: accessGroupRepository,
      id,
      logger: this.logger,
    });

    // SOFT DELETE MODEL

    if (existingAccessGroup.isActive) {
      existingAccessGroup.isActive = false;
      await RepositoryUtils.save({
        repository: accessGroupRepository,
        entity: existingAccessGroup,
        operation: 'deleting',
        logger: this.logger,
      });
    }

    // RESPONSE

    return { data: { message: 'Access group deleted successfully' } };
  }
}

