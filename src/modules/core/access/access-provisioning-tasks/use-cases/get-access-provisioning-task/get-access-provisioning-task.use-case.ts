import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { AccessProvisioningTask } from 'src/modules/core/access/access-provisioning-tasks/entities/access-provisioning-task.entity';
import { GetAccessProvisioningTaskDto } from 'src/modules/core/access/access-provisioning-tasks/use-cases/get-access-provisioning-task/get-access-provisioning-task.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class GetAccessProvisioningTaskUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    getAccessProvisioningTaskDto: GetAccessProvisioningTaskDto,
  ): Promise<CommonSingleResponseDto<AccessProvisioningTask>> {
    const { id, includeDeleted, fields, includeRelations } =
      getAccessProvisioningTaskDto;

    if (!id) {
      throw new BadRequestException(
        'Missing required field. Please provide id.',
      );
    }

    const accessProvisioningTaskRepository: Repository<AccessProvisioningTask> =
      await this.repositoryService.getRepository(AccessProvisioningTask);

    const queryBuilder = accessProvisioningTaskRepository.createQueryBuilder(
      'access-provisioning-task',
    );

    queryBuilder.where('access-provisioning-task.id = :id', { id });

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'access-provisioning-task',
      includeDeleted,
    });

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: accessProvisioningTaskRepository,
      alias: 'access-provisioning-task',
      fields,
    });

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: accessProvisioningTaskRepository,
      alias: 'access-provisioning-task',
      relations: includeRelations,
    });

    const accessProvisioningTask =
      await RepositoryUtils.getEntityByQueryBuilder<AccessProvisioningTask>({
        queryBuilder,
        logger: this.logger,
      });

    if (!accessProvisioningTask) {
      throw new NotFoundException(
        `AccessProvisioningTask with ID ${id} not found. Please provide a valid identifier.`,
      );
    }

    return { data: accessProvisioningTask };
  }
}
