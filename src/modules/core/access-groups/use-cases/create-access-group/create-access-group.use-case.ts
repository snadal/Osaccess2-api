import { Injectable, Scope } from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { AccessGroup } from '../../entities/access-group.entity';
import { CreateAccessGroupDto } from './create-access-group.dto';

@Injectable({ scope: Scope.REQUEST })
export class CreateAccessGroupUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    createAccessGroupDto: CreateAccessGroupDto,
  ): Promise<CommonSingleResponseDto<AccessGroup>> {
    // INPUT DESTRUCTURING

    const { name, ...rest } = createAccessGroupDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      name,
    });

    // REPOSITORY

    const accessGroupRepository: Repository<AccessGroup> =
      await this.repositoryService.getRepository(AccessGroup);

    // CONFLICT VALIDATION

    await RepositoryUtils.checkConflictByFieldName({
      repository: accessGroupRepository,
      value: name,
      fieldName: 'name',
      logger: this.logger,
    });

    // CREATE MODEL

    const createdAccessGroupModel = accessGroupRepository.create({
      name,
      ...rest,
    });

    // SAVE NEW MODEL TO DATABASE

    const savedAccessGroup = await RepositoryUtils.save({
      repository: accessGroupRepository,
      entity: createdAccessGroupModel,
      operation: 'creating',
      logger: this.logger,
    });

    // RESPONSE

    return { data: savedAccessGroup };
  }
}

