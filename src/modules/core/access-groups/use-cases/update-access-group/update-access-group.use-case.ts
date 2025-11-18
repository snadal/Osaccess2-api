import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { AccessGroup } from '../../entities/access-group.entity';
import { GetAccessGroupUseCase } from '../get-access-group/get-access-group.use-case';
import { UpdateAccessGroupDto } from './update-access-group.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpdateAccessGroupUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly getAccessGroupUseCase: GetAccessGroupUseCase,
  ) {}

  async execute(
    updateAccessGroupDto: UpdateAccessGroupDto,
  ): Promise<CommonSingleResponseDto<AccessGroup>> {
    // INPUT DESTRUCTURING

    const { id } = updateAccessGroupDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      id,
    });

    // GET EXISTING ACCESS GROUP

    let existingAccessGroup: AccessGroup;
    try {
      const response = await this.getAccessGroupUseCase.execute({ id });
      existingAccessGroup = response.data;
    } catch (error) {
      this.logger.warn('PUT /access-groups', error.message);
      throw new NotFoundException(`Access group not found.`);
    }

    // CHECK THAT THERE IS DATA TO UPDATE

    if (Object.keys(updateAccessGroupDto).length === 0) {
      return {
        data: existingAccessGroup,
      };
    }

    // REPOSITORY

    const accessGroupRepository: Repository<AccessGroup> =
      await this.repositoryService.getRepository(AccessGroup);

    // UPDATE

    const updatedAccessGroup = await RepositoryUtils.save({
      repository: accessGroupRepository,
      entity: {
        ...existingAccessGroup,
        ...updateAccessGroupDto,
      } as AccessGroup,
      operation: 'updating',
      logger: this.logger,
    });

    // RESPONSE

    return {
      data: updatedAccessGroup,
    };
  }
}

