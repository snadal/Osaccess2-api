import { Injectable, NotFoundException, Scope } from '@nestjs/common';
import { ListGatewaysUseCase } from 'src/modules/core/facilities/devices/gateways/use-cases/list-gateways/list-gateways.use-case';
import { Lock } from 'src/modules/core/facilities/devices/locks/entities/lock.entity';
import { OmnilockListGatewayLocksUseCase } from 'src/modules/integrations/omnilock/modules/gateways/use-cases/omnilock-list-gateway-locks/omnilock-list-gateway-locks.use-case';
import { OmnilockListGatewaysUseCase } from 'src/modules/integrations/omnilock/modules/gateways/use-cases/omnilock-list-gateways/omnilock-list-gateways.use-case';
import { OmnilockListLocksUseCase } from 'src/modules/integrations/omnilock/modules/locks/use-cases/omnilock-list-locks/omnilock-list-locks.use-case';
import { OmnilockGetCredentialsUseCase } from 'src/modules/integrations/omnilock/shared/omnilock-get-credentials/omnilock-get-credentials.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonListResponseDto } from 'src/shared/common/dto';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/shared/common/dto/common-pagination.dto';
import { buildListResponse, RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { ListLocksDto } from './list-locks.dto';

@Injectable({ scope: Scope.REQUEST })
export class ListLocksUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly omnilockGetCredentialsUseCase: OmnilockGetCredentialsUseCase,
    private readonly omnilockListLocksUseCase: OmnilockListLocksUseCase,
    private readonly omnilockListGatewaysUseCase: OmnilockListGatewaysUseCase,
    private readonly omnilockListGatewayLocksUseCase: OmnilockListGatewayLocksUseCase,
    private readonly listGatewaysUseCase: ListGatewaysUseCase,
  ) {}

  async execute(
    listLocksDto: ListLocksDto,
  ): Promise<CommonListResponseDto<Lock>> {
    // INPUT DESTRUCTURING

    const {
      ids,
      externalIds,
      types,
      fields,
      include,
      createdAtStart,
      createdAtEnd,
      sort = COMMON_PAGINATION_SORT_ENUM.UPDATED_AT,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
      limit = 10,
      page = 1,
    } = listLocksDto;

    // REPOSITORY

    const lockRepository: Repository<Lock> =
      await this.repositoryService.getRepository(Lock);

    // BUILD QUERY

    const queryBuilder = lockRepository.createQueryBuilder('Lock');

    // WHERE CONDITIONS

    if (ids?.length > 0) {
      queryBuilder.andWhere('Lock.id IN (:...ids)', { ids });
    }

    if (externalIds?.length > 0) {
      queryBuilder.andWhere('Lock.externalId IN (:...externalIds)', {
        externalIds,
      });
    }

    if (types?.length > 0) {
      queryBuilder.andWhere('Lock.type IN (:...types)', { types });
    }

    // DATE RANGE FILTER

    if (createdAtStart) {
      queryBuilder.andWhere('Lock.createdAt >= :createdAtStart', {
        createdAtStart,
      });
    }
    if (createdAtEnd) {
      queryBuilder.andWhere('Lock.createdAt <= :createdAtEnd', {
        createdAtEnd,
      });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'Lock',
      includeDeleted: false,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: lockRepository,
      alias: 'Lock',
      fields,
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: lockRepository,
      alias: 'Lock',
      relations: include,
    });

    // SORTING & ORDERING

    RepositoryUtils.applySorting({
      queryBuilder,
      repository: lockRepository,
      alias: 'Lock',
      sort,
      order,
    });

    // PAGINATION

    RepositoryUtils.applyPagination({
      queryBuilder,
      page,
      limit,
    });

    // QUERY EXECUTION

    const [locks, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<Lock>({
        queryBuilder,
        logger: this.logger,
      });

    // OUTPUT VALIDATION

    if (ids?.length > 0) {
      const foundIds = locks.map(item => item.id);
      const missingIds = ids.filter(id => !foundIds.includes(id));
      if (missingIds.length > 0) {
        throw new NotFoundException(
          `Some locks were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested`,
        );
      }
    }

    // ENRICH WITH BATTERY INFO FROM OMNILOCK

    /* try {
      const omnilockAccessCredentialsResponse =
        await this.omnilockGetCredentialsUseCase.execute({
          doLogin: true,
        });

      const { omnilockClientId, omnilockMasterAccessToken } =
        omnilockAccessCredentialsResponse.data;

      const omnilockLocksResponse = await this.omnilockListLocksUseCase.execute(
        {
          clientId: omnilockClientId,
          token: omnilockMasterAccessToken,
          itemsPerPage: 1000,
          firstPage: 1,
        },
      );

      const omnilockElectricQuantityMap = new Map<string, number | undefined>();

      for (const omnilockLock of omnilockLocksResponse.data.list || []) {
        if (omnilockLock.lockId) {
          omnilockElectricQuantityMap.set(
            omnilockLock.lockId.toString(),
            omnilockLock.electricQuantity,
          );
        }
      }

      for (const lock of locks) {
        if (
          lock.externalId &&
          omnilockElectricQuantityMap.has(lock.externalId)
        ) {
          lock.battery = omnilockElectricQuantityMap.get(lock.externalId);
        }
      }

      // ENRICH WITH CONNECTIVITY INFO FROM OMNILOCK

      const omnilockGatewaysResponse =
        await this.omnilockListGatewaysUseCase.execute({
          clientId: omnilockClientId,
          token: omnilockMasterAccessToken,
          itemsPerPage: 1000,
          firstPage: 1,
        });

      const omnilockGatewayIdToInternalGatewayIdMap = new Map<string, number>();

      const omnilockGatewayIds = (omnilockGatewaysResponse.data.list || [])
        .map(g => g.gatewayId)
        .filter((id): id is number => id !== undefined);

      const internalGatewaysResponse = await this.listGatewaysUseCase.execute({
        externalIds: omnilockGatewayIds,
        limit: 1000,
      });

      for (const internalGateway of internalGatewaysResponse.data) {
        if (internalGateway.externalId) {
          omnilockGatewayIdToInternalGatewayIdMap.set(
            internalGateway.externalId.toString(),
            internalGateway.id,
          );
        }
      }

      const lockConnectivityMap = new Map<
        string,
        Array<{ gatewayId: number; rssi: number }>
      >();

      for (const omnilockGateway of omnilockGatewaysResponse.data.list || []) {
        if (omnilockGateway.gatewayId) {
          const gatewayLocksResponse =
            await this.omnilockListGatewayLocksUseCase.execute({
              clientId: omnilockClientId,
              token: omnilockMasterAccessToken,
              gateway: omnilockGateway.gatewayId,
              itemsPerPage: 1000,
              firstPage: 1,
            });

          const internalGatewayId = omnilockGatewayIdToInternalGatewayIdMap.get(
            omnilockGateway.gatewayId.toString(),
          );

          if (internalGatewayId) {
            for (const gatewayLock of gatewayLocksResponse.data.list || []) {
              if (gatewayLock.lockId && gatewayLock.rssi !== undefined) {
                const lockIdStr = gatewayLock.lockId.toString();
                if (!lockConnectivityMap.has(lockIdStr)) {
                  lockConnectivityMap.set(lockIdStr, []);
                }
                lockConnectivityMap.get(lockIdStr).push({
                  gatewayId: internalGatewayId,
                  rssi: gatewayLock.rssi,
                });
              }
            }
          }
        }
      }

      for (const lock of locks) {
        if (lock.externalId && lockConnectivityMap.has(lock.externalId)) {
          lock.connectivity = lockConnectivityMap.get(lock.externalId);
        }
      }
    } catch (error) {
      this.logger.warn(
        'ListLocksUseCase',
        `Failed to enrich locks with battery and connectivity info from Omnilock: ${JSON.stringify(error)}`,
      );
    } */

    // BUILD RESPONSE

    return buildListResponse<Lock>({
      data: locks,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
