import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Sheduler } from '../../entities/shedulers.entity';
import { DeleteShedulerDto } from './delete-sheduler.dto';

@Injectable({ scope: Scope.REQUEST })
export class DeleteShedulerUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    deleteShedulerDto: DeleteShedulerDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { id } = deleteShedulerDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY

    const shedulerRepository: Repository<Sheduler> =
      await this.repositoryService.getRepository(Sheduler);

    // FIND EXISTING MODEL (only active shedulers)

    const existingSheduler = await shedulerRepository.findOne({
      where: { id, isActive: true },
    });

    if (!existingSheduler) {
      throw new NotFoundException(`Sheduler with id ${id} not found.`);
    }

    // SOFT DELETE MODEL (set isActive to false)

    existingSheduler.isActive = false;
    existingSheduler.isEnabled = false;
    existingSheduler.deletedAt = new Date();
    await RepositoryUtils.save({
      repository: shedulerRepository,
      entity: existingSheduler,
      operation: 'deleting',
      logger: this.logger,
    });

    // RESPONSE

    return { data: { message: 'Sheduler deleted successfully' } };
  }
}
