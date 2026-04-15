import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { GetAccessKeyUseCase } from 'src/modules/core/access/access-keys/use-cases/get-access-key/get-access-key.use-case';
import { AccessProvisioningTask } from 'src/modules/core/access/access-provisioning-tasks/entities/access-provisioning-task.entity';
import { CreateAccessProvisioningTaskDto } from 'src/modules/core/access/access-provisioning-tasks/use-cases/create-access-provisioning-task/create-access-provisioning-task.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class CreateAccessProvisioningTaskUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly getAccessKeyUseCase: GetAccessKeyUseCase,
  ) {}

  async execute(
    createAccessProvisioningTaskDto: CreateAccessProvisioningTaskDto,
  ): Promise<CommonSingleResponseDto<AccessProvisioningTask>> {
    const { keyId, name, queueName, status, payload } =
      createAccessProvisioningTaskDto;

    ValidationUtils.validateRequiredFields({ keyId });

    const accessProvisioningTaskRepository: Repository<AccessProvisioningTask> =
      await this.repositoryService.getRepository(AccessProvisioningTask);

    let key;
    try {
      const keyResponse = await this.getAccessKeyUseCase.execute({ id: keyId });
      key = keyResponse.data;
    } catch (error) {
      this.logger.warn('POST /access-provisioning-tasks', error.message);
      throw new NotFoundException(`AccessKey with id ${keyId} not found.`);
    }

    const createdAccessProvisioningTaskModel =
      accessProvisioningTaskRepository.create({
        key,
        name,
        queueName,
        status,
        payload,
      });

    const savedAccessProvisioningTask = await RepositoryUtils.save({
      repository: accessProvisioningTaskRepository,
      entity: createdAccessProvisioningTaskModel,
      operation: 'creating',
      logger: this.logger,
    });

    return { data: savedAccessProvisioningTask };
  }
}
