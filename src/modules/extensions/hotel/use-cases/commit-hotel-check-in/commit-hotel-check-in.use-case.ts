import {
  BadRequestException,
  Injectable,
  Scope,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { LOCK_SLOT_ENTITY_INCLUDE_ENUM } from 'src/modules/core/facilities/infrastructure/lock-slots/entities/lock-slot.entity';
import { ListLockSlotsUseCase } from 'src/modules/core/facilities/infrastructure/lock-slots/use-cases/list-lock-slots/list-lock-slots.use-case';
import { ListSpacesUseCase } from 'src/modules/core/facilities/infrastructure/spaces/use-cases/list-spaces/list-spaces.use-case';
import { SUB_SPACE_ENTITY_INCLUDE_ENUM } from 'src/modules/core/facilities/infrastructure/sub-spaces/entities/sub-space.entity';
import { ListSubSpacesUseCase } from 'src/modules/core/facilities/infrastructure/sub-spaces/use-cases/list-sub-spaces/list-sub-spaces.use-case';
import { getActiveSettings } from 'src/modules/core/organization/settings/shared/get-active-settings.util';
import { GetSettingsUseCase } from 'src/modules/core/organization/settings/use-cases/get-settings/get-settings.use-case';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import { GenerateHotelCheckInUseCase } from '../generate-hotel-check-in/generate-hotel-check-in.use-case';
import { buildHotelCheckInPrepareInputHash } from '../hotel-check-in-prepare.util';
import { CommitHotelCheckInDto } from './commit-hotel-check-in.dto';

@Injectable({ scope: Scope.REQUEST })
export class CommitHotelCheckInUseCase {
  constructor(
    private readonly logger: ConsoleLoggerService,
    private readonly getSettingsUseCase: GetSettingsUseCase,
    private readonly listSpacesUseCase: ListSpacesUseCase,
    private readonly listSubSpacesUseCase: ListSubSpacesUseCase,
    private readonly listLockSlotsUseCase: ListLockSlotsUseCase,
    private readonly generateHotelCheckInUseCase: GenerateHotelCheckInUseCase,
  ) {}

  async execute(dto: CommitHotelCheckInDto): Promise<any> {
    await this.assertFastRecordingEnabled();

    if (dto.cardEncoded !== true) {
      throw new UnprocessableEntityException(
        'Card must be encoded before committing fast keycard check-in.',
      );
    }

    const keycardUid = dto.keycardUid?.trim();
    if (!keycardUid) {
      throw new BadRequestException('keycardUid is required.');
    }

    const types = dto.accessCredentialTypes ?? [];
    if (
      types.includes(ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE) &&
      (dto.upsm === null || dto.upsm === undefined)
    ) {
      throw new BadRequestException('upsm from prepare is required.');
    }

    const { validFrom, validTo, spaceIds, subSpaceIds } = dto;
    if (!validFrom || !validTo) {
      throw new BadRequestException('validFrom and validTo are required.');
    }
    if (!spaceIds?.length && !subSpaceIds?.length) {
      throw new BadRequestException(
        'At least one of spaceIds or subSpaceIds must be provided.',
      );
    }

    let spaces: Array<{ id: number }> = [];
    let subSpaces: Array<{ id: number }> = [];
    if (spaceIds?.length) {
      spaces = (await this.listSpacesUseCase.execute({ ids: spaceIds })).data;
    }
    if (subSpaceIds?.length) {
      subSpaces = (
        await this.listSubSpacesUseCase.execute({
          ids: subSpaceIds,
          includeRelations: [SUB_SPACE_ENTITY_INCLUDE_ENUM.SPACE],
        })
      ).data;
    }

    const policySpaceIds = spaces.map(space => space.id);
    const policySubSpaceIds = subSpaces.map(subSpace => subSpace.id);

    const allLockSlots = (
      await this.listLockSlotsUseCase.execute({
        spaceIds: policySpaceIds,
        subSpaceIds: policySubSpaceIds,
        includeRelations: [LOCK_SLOT_ENTITY_INCLUDE_ENUM.LOCK],
        includeNestedParents: true,
        checkLockRelation: false,
        limit: -1,
      })
    ).data;
    const lockSlotIds = (allLockSlots ?? [])
      .filter(
        lockSlot =>
          (lockSlot.lockId !== null && lockSlot.lockId !== undefined) ||
          (lockSlot.lock !== null && lockSlot.lock !== undefined),
      )
      .map(lockSlot => lockSlot.id);

    const upsm = this.parseUpsm(dto.upsm);
    const expectedHash = buildHotelCheckInPrepareInputHash({
      spaceIds: policySpaceIds,
      subSpaceIds: policySubSpaceIds,
      validFrom,
      validTo,
      keycardUid,
      lockSlotIds,
      upsm,
    });

    if (expectedHash !== dto.inputHash) {
      throw new UnprocessableEntityException({
        message:
          'Prepared check-in data is stale. Re-run prepare before commit.',
        extensions: { code: 'PREPARE_INPUT_MISMATCH' },
      });
    }

    const precomputedUpsm = JSON.stringify(upsm);

    this.logger.debug(
      'CommitHotelCheckInUseCase',
      `Committing prepared KEYCARD_OFFLINE stay for lock slots [${lockSlotIds.join(', ')}]`,
    );

    return this.generateHotelCheckInUseCase.execute({
      ...dto,
      keycardUid,
      precomputedUpsm,
      recordedCardUid: keycardUid,
      skipBlacklistAssert: true,
    });
  }

  private parseUpsm(
    upsm: CommitHotelCheckInDto['upsm'],
  ): Record<string, unknown> {
    if (typeof upsm === 'string') {
      return JSON.parse(upsm) as Record<string, unknown>;
    }
    return upsm as Record<string, unknown>;
  }

  private async assertFastRecordingEnabled(): Promise<void> {
    const settings = await getActiveSettings(this.getSettingsUseCase);
    if (!settings?.hotelFastKeycardRecording) {
      throw new UnprocessableEntityException(
        'Fast keycard recording is disabled for this tenant.',
      );
    }
  }
}
