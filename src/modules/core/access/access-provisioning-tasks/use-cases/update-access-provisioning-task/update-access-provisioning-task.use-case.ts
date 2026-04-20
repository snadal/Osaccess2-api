import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { GetAccessKeyUseCase } from 'src/modules/core/access/access-keys/use-cases/get-access-key/get-access-key.use-case';
import { AccessProvisioningTask } from 'src/modules/core/access/access-provisioning-tasks/entities/access-provisioning-task.entity';
import { GetAccessProvisioningTaskUseCase } from 'src/modules/core/access/access-provisioning-tasks/use-cases/get-access-provisioning-task/get-access-provisioning-task.use-case';
import { UpdateAccessProvisioningTaskDto } from 'src/modules/core/access/access-provisioning-tasks/use-cases/update-access-provisioning-task/update-access-provisioning-task.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class UpdateAccessProvisioningTaskUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly getAccessProvisioningTaskUseCase: GetAccessProvisioningTaskUseCase,
    private readonly getAccessKeyUseCase: GetAccessKeyUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    updateAccessProvisioningTaskDto: UpdateAccessProvisioningTaskDto,
  ): Promise<CommonSingleResponseDto<AccessProvisioningTask>> {
    const { id, keyId, ...rest } = updateAccessProvisioningTaskDto;

    ValidationUtils.validateRequiredFields({ id });

    let existingAccessProvisioningTask: AccessProvisioningTask;
    try {
      const response = await this.getAccessProvisioningTaskUseCase.execute({
        id,
      });
      existingAccessProvisioningTask = response.data;
    } catch (error) {
      this.logger.warn('PUT /access-provisioning-tasks', error.message);
      throw new NotFoundException(`AccessProvisioningTask not found.`);
    }

    if (keyId !== undefined) {
      try {
        const keyResponse = await this.getAccessKeyUseCase.execute({
          id: keyId,
        });
        existingAccessProvisioningTask.key = keyResponse.data;
        existingAccessProvisioningTask.keyId = keyId;
      } catch (error) {
        this.logger.warn('PUT /access-provisioning-tasks', error.message);
        throw new NotFoundException(`AccessKey with id ${keyId} not found.`);
      }
    }

    const { id: _, ...updateData } = updateAccessProvisioningTaskDto;
    if (Object.keys(updateData).length === 0 && keyId === undefined) {
      return { data: existingAccessProvisioningTask };
    }

    const accessProvisioningTaskRepository: Repository<AccessProvisioningTask> =
      await this.repositoryService.getRepository(AccessProvisioningTask);

    // UPDATE FIELDS
    await RepositoryUtils.update({
      repository: accessProvisioningTaskRepository,
      criteria: id,
      partialEntity: rest,
      operation: 'updating',
      logger: this.logger,
    });

    // UPDATE ACCESS_KEY RELATION (if provided)
    if (keyId !== undefined) {
      if (keyId === null) {
        await accessProvisioningTaskRepository
          .createQueryBuilder()
          .relation(AccessProvisioningTask, 'access-key')
          .of(id)
          .set(null);
      } else {
        await accessProvisioningTaskRepository
          .createQueryBuilder()
          .relation(AccessProvisioningTask, 'access-key')
          .of(id)
          .set(keyId);
      }
    }

    // GET UPDATED ACCESS_PROVISIONING_TASK
    const updatedAccessProvisioningTaskResponse =
      await this.getAccessProvisioningTaskUseCase.execute({ id });
    const updated = updatedAccessProvisioningTaskResponse.data;

    return { data: updated };
  }
}
