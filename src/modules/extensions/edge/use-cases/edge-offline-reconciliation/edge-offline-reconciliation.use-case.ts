import {
  Injectable,
  Scope,
  UnauthorizedException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { LookupAccessKeyByCardUidService } from 'src/modules/core/access/access-keys/shared/lookup-access-key-by-card-uid.service';
import {
  AccessPolicy,
  EDGE_ACCESS_POLICY_CODE_UNIQUE_INDEX,
} from 'src/modules/core/access/access-policies/entities/access-policy.entity';
import {
  Space,
  SPACE_ENTITY_TYPE_ENUM,
} from 'src/modules/core/facilities/infrastructure/spaces/entities/space.entity';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import {
  edgeCheckoutWindow,
  EdgeCheckoutWindowError,
} from 'src/modules/extensions/edge/shared/edge-checkout-window.util';
import { spaceCodeOf } from 'src/modules/extensions/edge/shared/map-edge-hotel-snapshot';
import { roleCanEncodeCards } from 'src/modules/extensions/edge/shared/select-edge-encode-users';
import { GenerateHotelCheckInUseCase } from 'src/modules/extensions/hotel/use-cases/generate-hotel-check-in/generate-hotel-check-in.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';

import {
  EdgeOfflineReconciliationDto,
  EdgeOfflineReconciliationEventDto,
  EdgeOfflineReconciliationResult,
} from './edge-offline-reconciliation.dto';

/**
 * The card was already encoded on the Edge device. This marker only satisfies
 * the KEYCARD_OFFLINE credential shape so the physical uid can be stored.
 * It is not a sector payload and must not be sent back to the encoder.
 */
export function isEdgeCodeUniqueViolation(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const driver = (
    error as { driverError?: { code?: string; constraint?: string } }
  ).driverError;
  return (
    driver?.code === '23505' &&
    driver.constraint === EDGE_ACCESS_POLICY_CODE_UNIQUE_INDEX
  );
}

const EDGE_RECORDED_CARD_UPSM = JSON.stringify({
  useACR: '1',
  cHotel: null,
  hotelInfo: 'edge-recorded-offline',
  upkeySectors: 'edge-recorded-offline',
  icKey: 'edge-recorded-offline',
  signature: 'edge-recorded-offline',
  upkeyList: [],
});

@Injectable({ scope: Scope.REQUEST })
export class EdgeOfflineReconciliationUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly requestContext: RequestContextService,
    private readonly generateHotelCheckInUseCase: GenerateHotelCheckInUseCase,
    private readonly lookupAccessKeyByCardUidService: LookupAccessKeyByCardUidService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    dto: EdgeOfflineReconciliationDto,
  ): Promise<EdgeOfflineReconciliationResult> {
    const apiKeyUserId = this.requestContext.currentUser?.id;
    if (!apiKeyUserId) {
      throw new UnauthorizedException('Authentication is required');
    }

    const timeZone = this.requestContext.tenant?.timeZone || 'UTC';
    const rooms = await this.loadRooms();
    let passcodeEvents = 0;
    let cardEvents = 0;

    for (const event of dto.passcodeEvents ?? []) {
      const created = await this.recordStay({
        event,
        kind: 'passcode',
        userCreatorId: await this.resolveCreatorId(event, apiKeyUserId),
        timeZone,
        rooms,
      });
      if (created) {
        passcodeEvents += 1;
      }
    }

    for (const event of dto.cardEvents ?? []) {
      if (!event.uid?.trim()) {
        this.logger.warn(
          'POST /extensions/edge/offline-reconciliation',
          `skipped.cardNoUid room=${event.roomCode} date=${event.date}`,
        );
        continue;
      }
      const created = await this.recordStay({
        event,
        kind: 'card',
        userCreatorId: await this.resolveCreatorId(event, apiKeyUserId),
        timeZone,
        rooms,
      });
      if (created) {
        cardEvents += 1;
      }
    }

    return { ok: true, processed: { passcodeEvents, cardEvents } };
  }

  private async recordStay(params: {
    event: EdgeOfflineReconciliationEventDto;
    kind: 'passcode' | 'card';
    userCreatorId: number;
    timeZone: string;
    rooms: Space[];
  }): Promise<boolean> {
    const { event, kind, userCreatorId, timeZone, rooms } = params;
    const roomCode = event.roomCode?.trim();
    const recordedAt = event.recordedAt?.trim();
    if (!roomCode || !recordedAt || !event.date?.trim()) {
      throw new UnprocessableEntityException(
        'roomCode, date and recordedAt are required.',
      );
    }

    const externalId = `edge:${kind}:${roomCode}:${event.date.trim()}:${recordedAt}`;
    const policyRepository =
      await this.repositoryService.getRepository(AccessPolicy);
    const existingPolicy = await policyRepository.findOne({
      where: { code: externalId },
    });
    if (existingPolicy) {
      this.logger.warn(
        'POST /extensions/edge/offline-reconciliation',
        `skipped.alreadyApplied ${externalId}`,
      );
      return false;
    }

    const uid = event.uid?.trim();
    if (kind === 'card') {
      if (!uid) {
        throw new UnprocessableEntityException('Card uid is required.');
      }
      const existingKey =
        await this.lookupAccessKeyByCardUidService.findByCardUid({
          cardUid: uid,
          extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM.HOTEL,
        });
      if (existingKey) {
        this.logger.warn(
          'POST /extensions/edge/offline-reconciliation',
          `skipped.cardUidExists uid=${uid}`,
        );
        return false;
      }
    }

    if (kind === 'passcode' && event.passcode?.trim()) {
      this.logger.debug(
        'POST /extensions/edge/offline-reconciliation',
        `passcode received for ${externalId}; not stored as a credential`,
      );
    }

    const space = this.findRoom(rooms, roomCode, event.roomName);
    if (!space) {
      throw new UnprocessableEntityException(`Unknown room ${roomCode}.`);
    }

    let window: { validFrom: Date; validTo: Date };
    try {
      window = edgeCheckoutWindow(event.date.trim(), timeZone);
    } catch (error) {
      if (error instanceof EdgeCheckoutWindowError) {
        throw new UnprocessableEntityException(error.message);
      }
      throw error;
    }

    try {
      await this.generateHotelCheckInUseCase.execute({
        userCreatorId,
        validFrom: window.validFrom,
        validTo: window.validTo,
        spaceIds: [space.id],
        code: externalId,
        skipWarningForInvalidLockSlots: true,
        skipWarningForConflictingAccessPolicies: true,
        // Edge already handed the PIN to the guest. PIN_CODE_OFFLINE would
        // mint a different one and email it. The received passcode is not stored.
        accessCredentialTypes:
          kind === 'card'
            ? [ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE]
            : [],
        ...(kind === 'card' && uid
          ? {
              keycardUid: uid,
              recordedCardUid: uid,
              precomputedUpsm: EDGE_RECORDED_CARD_UPSM,
              skipBlacklistAssert: true,
            }
          : {}),
      });
    } catch (error) {
      if (!isEdgeCodeUniqueViolation(error)) throw error;
      this.logger.warn(
        'POST /extensions/edge/offline-reconciliation',
        `skipped.alreadyApplied ${externalId}`,
      );
      return false;
    }

    return true;
  }

  /**
   * The API key belongs to whoever last signed in online. The stay is attributed
   * to the person who encoded when that user can still record a check-in.
   */
  private async resolveCreatorId(
    event: EdgeOfflineReconciliationEventDto,
    fallbackUserId: number,
  ): Promise<number> {
    const rawId = event.operatorUserId?.trim() ?? '';
    const login = event.operatorLogin?.trim() ?? '';
    const operatorId = /^\d+$/.test(rawId) ? Number(rawId) : NaN;
    if (!Number.isInteger(operatorId) && !login) return fallbackUserId;

    const operator = await this.findEncodeOperator(
      Number.isInteger(operatorId) ? operatorId : undefined,
      login,
    );
    if (!operator) {
      this.logger.warn(
        'POST /extensions/edge/offline-reconciliation',
        `operator ignored id=${rawId || '-'}; using api key user ${fallbackUserId}`,
      );
      return fallbackUserId;
    }
    return operator;
  }

  private async findEncodeOperator(
    operatorId: number | undefined,
    login: string,
  ): Promise<number | null> {
    const userRepository = await this.repositoryService.getRepository(User);
    const load = async (
      apply: (query: ReturnType<typeof userRepository.createQueryBuilder>) => void,
    ): Promise<User | null> => {
      const query = userRepository
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.role', 'role')
        .where('user.isActive = :isActive', { isActive: true })
        .andWhere('user.deletedAt IS NULL');
      apply(query);
      return query.getOne();
    };
    const accept = (user: User | null): number | null =>
      user && roleCanEncodeCards(user.role?.rights) ? user.id : null;

    if (operatorId !== undefined) {
      const byId = accept(
        await load(query => {
          query.andWhere('user.id = :id', { id: operatorId });
        }),
      );
      if (byId) return byId;
    }
    if (!login) return null;
    return accept(
      await load(query => {
        query.andWhere('LOWER(user.email) = LOWER(:login)', { login });
      }),
    );
  }

  private async loadRooms(): Promise<Space[]> {
    const spaceRepository = await this.repositoryService.getRepository(Space);
    return spaceRepository.find({
      where: { type: SPACE_ENTITY_TYPE_ENUM.ROOM, isActive: true },
    });
  }

  private findRoom(
    rooms: Space[],
    roomCode: string,
    roomName?: string,
  ): Space | null {
    const named = roomName?.trim();
    return (
      rooms.find(space => spaceCodeOf(space) === roomCode) ??
      rooms.find(space => named && space.name === named) ??
      null
    );
  }
}
