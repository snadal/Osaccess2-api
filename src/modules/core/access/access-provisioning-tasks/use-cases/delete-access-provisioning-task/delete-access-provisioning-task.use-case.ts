import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { AccessProvisioningTask } from 'src/modules/core/access/access-provisioning-tasks/entities/access-provisioning-task.entity';
import { DeleteAccessProvisioningTaskDto } from 'src/modules/core/access/access-provisioning-tasks/use-cases/delete-access-provisioning-task/delete-access-provisioning-task.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class DeleteAccessProvisioningTaskUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    deleteAccessProvisioningTaskDto: DeleteAccessProvisioningTaskDto,
  ): Promise<CommonDeleteResponseDto> {
    const { id } = deleteAccessProvisioningTaskDto;

    ValidationUtils.validateRequiredFields({ id });

    const accessProvisioningTaskRepository: Repository<AccessProvisioningTask> =
      await this.repositoryService.getRepository(AccessProvisioningTask);

    const qb = accessProvisioningTaskRepository.createQueryBuilder(
      'accessProvisioningTask',
    );
    qb.where('accessProvisioningTask.id = :id', { id });
    RepositoryUtils.applyActiveFilter({
      queryBuilder: qb,
      alias: 'accessProvisioningTask',
      includeDeleted: false,
    });
    const existingAccessProvisioningTask =
      await RepositoryUtils.getEntityByQueryBuilder<AccessProvisioningTask>({
        queryBuilder: qb,
        logger: this.logger,
      });

    if (!existingAccessProvisioningTask) {
      throw new NotFoundException(
        `AccessProvisioningTask with id ${id} not found.`,
      );
    }

    existingAccessProvisioningTask.isActive = false;
    existingAccessProvisioningTask.deletedAt = new Date();
    await RepositoryUtils.save({
      repository: accessProvisioningTaskRepository,
      entity: existingAccessProvisioningTask,
      operation: 'deleting',
      logger: this.logger,
    });

    return { data: { message: 'AccessProvisioningTask deleted successfully' } };
  }
}
