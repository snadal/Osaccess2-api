import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { Gateway } from 'src/modules/core/gateways/entities/gateway.entity';
import { ListGatewaysDto } from 'src/modules/core/gateways/use-cases/list-gateways/list-gateways.dto';
import { Lock } from 'src/modules/core/locks/entities/lock.entity';
import { OmnilockListGatewayLocksUseCase } from 'src/modules/integrations/omnilock/modules/gateways/use-cases/omnilock-list-gateway-locks/omnilock-list-gateway-locks.use-case';
import { OmnilockListGatewaysUseCase } from 'src/modules/integrations/omnilock/modules/gateways/use-cases/omnilock-list-gateways/omnilock-list-gateways.use-case';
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

@Injectable({ scope: Scope.REQUEST })
export class ListGatewaysUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly omnilockGetCredentialsUseCase: OmnilockGetCredentialsUseCase,
    private readonly omnilockListGatewaysUseCase: OmnilockListGatewaysUseCase,
    private readonly omnilockListGatewayLocksUseCase: OmnilockListGatewayLocksUseCase,
  ) {}

  async execute(
    listGatewaysDto: ListGatewaysDto,
  ): Promise<CommonListResponseDto<Gateway>> {
    // INPUT DESTRUCTURING
    const {
      ids,
      externalIds,
      name,
      includeDeleted,
      fields,
      includeRelations,
      page = 1,
      limit = 10,
      sort = COMMON_PAGINATION_SORT_ENUM.ID,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listGatewaysDto;

    // REPOSITORY
    const gatewayRepository: Repository<Gateway> =
      await this.repositoryService.getRepository(Gateway);

    // BUILD QUERY
    const queryBuilder = gatewayRepository.createQueryBuilder('gateway');

    // WHERE CONDITIONS
    if (ids?.length > 0) {
      queryBuilder.andWhere('gateway.id IN (:...ids)', { ids });
    }
    if (externalIds?.length > 0) {
      queryBuilder.andWhere('gateway.externalId IN (:...externalIds)', {
        externalIds,
      });
    }
    if (name) {
      queryBuilder.andWhere('LOWER(gateway.name) LIKE LOWER(:name)', {
        name: `%${name}%`,
      });
    }

    // INCLUDE DELETED RECORDS
    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'gateway',
      includeDeleted,
    });

    // FIELD SELECTION
    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: gatewayRepository,
      alias: 'gateway',
      fields,
    });

    // INCLUDE RELATIONS
    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: gatewayRepository,
      alias: 'gateway',
      relations: includeRelations,
    });

    // SORTING & ORDERING
    RepositoryUtils.applySorting({
      queryBuilder,
      repository: gatewayRepository,
      alias: 'gateway',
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
    const [gateways, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<Gateway>({
        queryBuilder,
        logger: this.logger,
      });

    // VALIDATION
    if (ids?.length > 0) {
      const foundIds = gateways.map(item => item.id);
      const missingIds = ids.filter(id => !foundIds.includes(id));
      if (missingIds.length > 0) {
        throw new NotFoundException(
          `Some gateways were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested.`,
        );
      }
    }

    // ENRICH WITH ISONLINE AND CONNECTIVITY INFO FROM OMNILOCK

    /* try {
      const omnilockCredentialsResponse =
        await this.omnilockGetCredentialsUseCase.execute({
          doLogin: true,
        });

      const { omnilockClientId, omnilockMasterAccessToken } =
        omnilockCredentialsResponse.data;

      const omnilockGatewaysResponse =
        await this.omnilockListGatewaysUseCase.execute({
          clientId: omnilockClientId,
          token: omnilockMasterAccessToken,
          itemsPerPage: 1000,
          firstPage: 1,
        });

      const omnilockIsOnlineMap = new Map<string, boolean | undefined>();

      for (const omnilockGateway of omnilockGatewaysResponse.data.list || []) {
        if (omnilockGateway.gatewayId) {
          omnilockIsOnlineMap.set(
            omnilockGateway.gatewayId.toString(),
            omnilockGateway.isOnline,
          );
        }
      }

      for (const gateway of gateways) {
        if (
          gateway.externalId &&
          omnilockIsOnlineMap.has(gateway.externalId.toString())
        ) {
          gateway.isOnline = omnilockIsOnlineMap.get(
            gateway.externalId.toString(),
          );
        }
      }

      // ENRICH WITH CONNECTIVITY INFO

      const lockRepository: Repository<Lock> =
        await this.repositoryService.getRepository(Lock);

      for (const gateway of gateways) {
        if (!gateway.externalId) {
          continue;
        }

        const gatewayLocksResponse =
          await this.omnilockListGatewayLocksUseCase.execute({
            clientId: omnilockClientId,
            token: omnilockMasterAccessToken,
            gateway: gateway.externalId,
            itemsPerPage: 1000,
            firstPage: 1,
          });

        const lockIds = (gatewayLocksResponse.data.list || [])
          .map(l => l.lockId)
          .filter((id): id is number => id !== undefined);

        if (lockIds.length === 0) {
          continue;
        }

        const internalLocks = await lockRepository
          .createQueryBuilder('lock')
          .where('lock.externalId IN (:...externalIds)', {
            externalIds: lockIds,
          })
          .getMany();

        const lockExternalIdToInternalIdMap = new Map<string, number>();
        for (const lock of internalLocks) {
          if (lock.externalId) {
            lockExternalIdToInternalIdMap.set(
              lock.externalId.toString(),
              lock.id,
            );
          }
        }

        const connectivity: Array<{ lockId: number; rssi: number }> = [];
        for (const gatewayLock of gatewayLocksResponse.data.list || []) {
          if (gatewayLock.lockId && gatewayLock.rssi !== undefined) {
            const internalLockId = lockExternalIdToInternalIdMap.get(
              gatewayLock.lockId.toString(),
            );
            if (internalLockId) {
              connectivity.push({
                lockId: internalLockId,
                rssi: gatewayLock.rssi,
              });
            }
          }
        }

        if (connectivity.length > 0) {
          gateway.connectivity = connectivity;
        }
      }
    } catch (error) {
      this.logger.warn(
        'ListGatewaysUseCase',
        `Failed to enrich gateways with isOnline and connectivity info from Omnilock: ${JSON.stringify(error)}`,
      );
    } */

    // BUILD RESPONSE
    return buildListResponse<Gateway>({
      data: gateways,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
