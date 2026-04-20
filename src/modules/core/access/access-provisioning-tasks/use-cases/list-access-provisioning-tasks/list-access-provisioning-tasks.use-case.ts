import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { AccessProvisioningTask } from 'src/modules/core/access/access-provisioning-tasks/entities/access-provisioning-task.entity';
import { ListAccessProvisioningTasksDto } from 'src/modules/core/access/access-provisioning-tasks/use-cases/list-access-provisioning-tasks/list-access-provisioning-tasks.dto';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonListResponseDto } from 'src/shared/common/dto';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/shared/common/dto/common-pagination.dto';
import { buildListResponse, RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class ListAccessProvisioningTasksUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    listAccessProvisioningTasksDto: ListAccessProvisioningTasksDto,
  ): Promise<CommonListResponseDto<AccessProvisioningTask>> {
    const {
      ids,
      keyIds,
      name,
      queueName,
      status,
      includeDeleted,
      fields,
      includeRelations,
      page = 1,
      limit = 10,
      sort = COMMON_PAGINATION_SORT_ENUM.ID,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listAccessProvisioningTasksDto;

    const accessProvisioningTaskRepository: Repository<AccessProvisioningTask> =
      await this.repositoryService.getRepository(AccessProvisioningTask);

    const queryBuilder = accessProvisioningTaskRepository.createQueryBuilder(
      'access-provisioning-task',
    );

    if (ids?.length > 0) {
      queryBuilder.andWhere('access-provisioning-task.id IN (:...ids)', {
        ids,
      });
    }
    if (keyIds?.length > 0) {
      queryBuilder.andWhere(
        'access-provisioning-task.access-keyId IN (:...access-keyIds)',
        { keyIds },
      );
    }
    if (name) {
      queryBuilder.andWhere(
        'LOWER(access-provisioning-task.name) LIKE LOWER(:name)',
        {
          name: `%${name}%`,
        },
      );
    }
    if (queueName) {
      queryBuilder.andWhere(
        'LOWER(access-provisioning-task.queueName) LIKE LOWER(:queueName)',
        {
          queueName: `%${queueName}%`,
        },
      );
    }
    if (status) {
      queryBuilder.andWhere('access-provisioning-task.status = :status', {
        status,
      });
    }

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

    RepositoryUtils.applySorting({
      queryBuilder,
      repository: accessProvisioningTaskRepository,
      alias: 'access-provisioning-task',
      sort,
      order,
    });

    RepositoryUtils.applyPagination({
      queryBuilder,
      page,
      limit,
    });

    const [accessProvisioningTasks, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<AccessProvisioningTask>({
        queryBuilder,
        logger: this.logger,
      });

    if (ids?.length > 0) {
      const foundIds = accessProvisioningTasks.map(item => item.id);
      const missingIds = ids.filter(id => !foundIds.includes(id));
      if (missingIds.length > 0) {
        throw new NotFoundException(
          `Some access-provisioning-tasks were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested.`,
        );
      }
    }

    return buildListResponse<AccessProvisioningTask>({
      data: accessProvisioningTasks,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
