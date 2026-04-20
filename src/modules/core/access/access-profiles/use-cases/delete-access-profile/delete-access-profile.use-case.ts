import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { AccessProfile } from '../../entities/access-profile.entity';
import { DeleteAccessProfileDto } from './delete-access-profile.dto';

@Injectable({ scope: Scope.REQUEST })
export class DeleteAccessProfileUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    deleteAccessProfileDto: DeleteAccessProfileDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { id } = deleteAccessProfileDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY

    const accessProfileRepository: Repository<AccessProfile> =
      await this.repositoryService.getRepository(AccessProfile);

    // FIND EXISTING MODEL (only active accessProfiles)

    const qb = accessProfileRepository.createQueryBuilder('accessProfile');
    qb.where('accessProfile.id = :id', { id });
    RepositoryUtils.applyActiveFilter({
      queryBuilder: qb,
      alias: 'accessProfile',
      includeDeleted: false,
    });
    const existingAccessProfile =
      await RepositoryUtils.getEntityByQueryBuilder<AccessProfile>({
        queryBuilder: qb,
        logger: this.logger,
      });

    if (!existingAccessProfile) {
      throw new NotFoundException(`AccessProfile with id ${id} not found.`);
    }

    // SOFT DELETE MODEL

    existingAccessProfile.isActive = false;
    existingAccessProfile.deletedAt = new Date();
    existingAccessProfile.users = [];
    await RepositoryUtils.save({
      repository: accessProfileRepository,
      entity: existingAccessProfile,
      operation: 'deleting',
      logger: this.logger,
    });

    // RESPONSE

    return { data: { message: 'AccessProfile deleted successfully' } };
  }
}
