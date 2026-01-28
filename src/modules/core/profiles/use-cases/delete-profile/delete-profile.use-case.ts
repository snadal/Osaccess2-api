import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Profile } from '../../entities/profile.entity';
import { DeleteProfileDto } from './delete-profile.dto';

@Injectable({ scope: Scope.REQUEST })
export class DeleteProfileUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    deleteProfileDto: DeleteProfileDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { id } = deleteProfileDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY

    const profileRepository: Repository<Profile> =
      await this.repositoryService.getRepository(Profile);

    // FIND EXISTING MODEL (only active profiles)

    const existingProfile = await profileRepository.findOne({
      where: { id, isActive: true },
    });

    if (!existingProfile) {
      throw new NotFoundException(`Profile with id ${id} not found.`);
    }

    // SOFT DELETE MODEL

    existingProfile.isActive = false;
    existingProfile.deletedAt = new Date();
    existingProfile.users = [];
    await RepositoryUtils.save({
      repository: profileRepository,
      entity: existingProfile,
      operation: 'deleting',
      logger: this.logger,
    });

    // RESPONSE

    return { data: { message: 'Profile deleted successfully' } };
  }
}
