import {
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { LockSlot } from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { getActiveSettings } from 'src/modules/core/organization/settings/shared/get-active-settings.util';
import { GetSettingsUseCase } from 'src/modules/core/organization/settings/use-cases/get-settings/get-settings.use-case';
import { Tenant } from 'src/modules/core/organization/tenant/entities/tenant.entity';
import { applyActiveTenantFilter } from 'src/modules/core/organization/tenant/shared/tenant-singleton.util';
import { buildEdgeOfflineSyncPayload } from 'src/modules/extensions/edge/shared/build-edge-offline-sync-payload';
import {
  EdgeOfflineSyncError,
  type EdgeOfflineSyncPayload,
} from 'src/modules/extensions/edge/shared/edge-offline-sync.types';
import { mapEdgeHotelSnapshot } from 'src/modules/extensions/edge/shared/map-edge-hotel-snapshot';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { IsNull } from 'typeorm';

import { EdgeOfflineSyncDto } from './edge-offline-sync.dto';

@Injectable({ scope: Scope.REQUEST })
export class EdgeOfflineSyncUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly getSettingsUseCase: GetSettingsUseCase,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(dto: EdgeOfflineSyncDto): Promise<EdgeOfflineSyncPayload> {
    const tenant = await this.loadTenant();
    const settings = await getActiveSettings(this.getSettingsUseCase);
    const cardEncoderSectors = settings?.cardEncoderSectors?.trim() ?? '';
    if (!tenant.omnilockHotelData) {
      throw new UnprocessableEntityException(
        'omnilockHotelData is not configured.',
      );
    }
    if (!cardEncoderSectors) {
      throw new UnprocessableEntityException(
        'cardEncoderSectors is not configured.',
      );
    }

    const lockSlotRepository =
      await this.repositoryService.getRepository(LockSlot);
    const slots = await lockSlotRepository.find({
      where: { isActive: true, deletedAt: IsNull() },
      relations: {
        lock: true,
        subSpace: {
          space: {
            floor: { building: true },
            spaceGroups: { spaces: true },
          },
        },
      },
    });

    try {
      const snapshot = mapEdgeHotelSnapshot(slots);
      if (snapshot.timezoneOffsetConflict) {
        this.logger.warn(
          'EdgeOfflineSyncUseCase',
          `Locks disagree on timezoneOffset (${snapshot.timezoneOffsetConflict.join(', ')}); signing with ${snapshot.timezoneRawOffset}.`,
        );
      }
      return buildEdgeOfflineSyncPayload({
        dates: dto.dates,
        timeZone: tenant.timeZone || 'UTC',
        timezoneRawOffset: snapshot.timezoneRawOffset,
        hotelName: tenant.name || tenant.subdomain || null,
        cardEncoderSectors,
        omnilockHotelData: tenant.omnilockHotelData,
        useCardOSAccess3GenerateSectorDataV2:
          settings?.useCardOSAccess3GenerateSectorDataV2 === true,
        locks: snapshot.locks,
        rooms: snapshot.rooms,
      });
    } catch (error) {
      if (error instanceof EdgeOfflineSyncError) {
        throw new UnprocessableEntityException(error.message);
      }
      throw error;
    }
  }

  private async loadTenant(): Promise<Tenant> {
    const tenantRepository = await this.repositoryService.getRepository(Tenant);
    const queryBuilder = tenantRepository.createQueryBuilder('tenant');
    applyActiveTenantFilter(queryBuilder);
    queryBuilder
      .addSelect('tenant.omnilockHotelData')
      .orderBy('tenant.id', 'ASC')
      .take(1);

    const tenant = await queryBuilder.getOne();
    if (!tenant) {
      throw new UnprocessableEntityException('Tenant is not configured.');
    }
    return tenant;
  }
}
