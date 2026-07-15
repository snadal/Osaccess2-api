import { Injectable, Scope } from '@nestjs/common';
import {
  CardUpsmBlackListInputEntry,
  findBlackListEntryForCardUid,
  mergeBlackListEntriesByUid,
} from 'src/lib/cardosaccess/generate-card-upsm-params.lib';
import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { throwKeycardUidBlacklistedException } from 'src/modules/core/access/access-keys/shared/keycard-offline-blacklist-error.util';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { AccessKey } from '../entities/access-key.entity';
import { cardUidValueToHex } from './card-uid-to-hex.util';
import { cardUidsMatch } from './card-uids-match.util';

export interface ResolveKeycardOfflineBlackListUidsParams {
  spaceIds: number[];
  subSpaceIds: number[];
  validFrom: Date;
  validTo: Date;
  /** Current credential being created — excluded from lookup. */
  excludeAccessCredentialId?: number;
  extension?: SETTINGS_ENTITY_EXTENSION_LIST_ENUM | null;
}

/**
 * Finds hex card UIDs from previously recorded KEYCARD_OFFLINE keys whose
 * validity overlaps the new credential window for the same spaces (room + common areas).
 *
 * Includes both invalidated/cancelled keys and still-active keys — the latter covers
 * hotel check-in when the conflicting reservation was deleted but the physical card UID
 * lives on another credential/key row that was not marked invalidated.
 *
 * Each UID carries the source key/credential validTo as blackList endDate.
 * Duplicate UIDs keep the latest validTo (most critical case).
 *
 * See src/lib/cardosaccess/README.md for inclusion rules and known gaps.
 */
@Injectable({ scope: Scope.REQUEST })
export class ResolveKeycardOfflineBlackListUidsService {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async resolve(
    params: ResolveKeycardOfflineBlackListUidsParams,
  ): Promise<CardUpsmBlackListInputEntry[]> {
    const {
      spaceIds,
      subSpaceIds,
      validFrom,
      validTo,
      excludeAccessCredentialId,
      extension,
    } = params;

    if (spaceIds.length === 0 && subSpaceIds.length === 0) {
      return [];
    }

    const keyRepository: Repository<AccessKey> =
      await this.repositoryService.getRepository(AccessKey);

    const queryBuilder = keyRepository
      .createQueryBuilder('accessKey')
      .innerJoin('accessKey.accessCredential', 'accessCredential')
      .innerJoin('accessCredential.accessPolicy', 'accessPolicy')
      .leftJoin('accessCredential.spaces', 'credentialSpace')
      .leftJoin('accessCredential.subSpaces', 'credentialSubSpace')
      .leftJoin('accessPolicy.spaces', 'policySpace')
      .leftJoin('accessPolicy.subSpaces', 'policySubSpace')
      .where('accessKey.type = :type', {
        type: ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE,
      })
      .andWhere('accessKey.isRecorded = :isRecorded', { isRecorded: true })
      .andWhere('accessKey.value IS NOT NULL')
      .andWhere("accessKey.value <> ''");

    if (excludeAccessCredentialId !== undefined) {
      queryBuilder.andWhere(
        'accessCredential.id <> :excludeAccessCredentialId',
        {
          excludeAccessCredentialId,
        },
      );
    }

    if (extension) {
      queryBuilder.andWhere(
        '(accessCredential.extension = :extension OR accessPolicy.extension = :extension)',
        { extension },
      );
    }

    const spaceConditions: string[] = [];
    const spaceParams: Record<string, number[]> = {};

    if (spaceIds.length > 0) {
      spaceConditions.push('credentialSpace.id IN (:...spaceIds)');
      spaceConditions.push('policySpace.id IN (:...spaceIds)');
      spaceParams.spaceIds = spaceIds;
    }

    if (subSpaceIds.length > 0) {
      spaceConditions.push('credentialSubSpace.id IN (:...subSpaceIds)');
      spaceConditions.push('policySubSpace.id IN (:...subSpaceIds)');
      spaceParams.subSpaceIds = subSpaceIds;
    }

    queryBuilder.andWhere(`(${spaceConditions.join(' OR ')})`, spaceParams);

    queryBuilder.andWhere(
      `COALESCE(accessKey.validFrom, accessCredential.validFrom) <= :validTo
       AND COALESCE(accessKey.validTo, accessCredential.validTo) >= :validFrom`,
      { validFrom, validTo },
    );

    queryBuilder.select([
      'accessKey.id',
      'accessKey.value',
      'accessKey.validTo',
      'accessCredential.validTo',
    ]);

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'accessKey',
      includeDeleted: true,
    });

    const [keys] = await RepositoryUtils.getEntitiesByQueryBuilder<AccessKey>({
      queryBuilder,
      logger: this.logger,
    });

    const candidateEntries: CardUpsmBlackListInputEntry[] = [];

    for (const key of keys) {
      const hexUid = cardUidValueToHex(key.value);
      const uidValidTo = key.validTo ?? key.accessCredential?.validTo;

      if (!hexUid || !uidValidTo) {
        continue;
      }

      candidateEntries.push({ uid: hexUid, validTo: uidValidTo });
    }

    const result = mergeBlackListEntriesByUid(candidateEntries);

    if (result.length > 0) {
      this.logger.debug(
        'ResolveKeycardOfflineBlackListUidsService',
        `Resolved ${result.length} blackList UID(s) for spaces [${spaceIds.join(', ')}] subSpaces [${subSpaceIds.join(', ')}]: ${result
          .map(entry => `${entry.uid}@${entry.validTo.toISOString()}`)
          .join(', ')}`,
      );
    }

    return result;
  }

  /**
   * Rejects the card UID when it appears in the resolved blackList for the scope.
   * Call before destructive steps (e.g. invalidating conflicting reservations).
   * Returns the resolved blackList for reuse (e.g. UPSM generation).
   */
  async assertCardUidNotBlacklisted(
    params: ResolveKeycardOfflineBlackListUidsParams & {
      keycardUid: string;
      /** Same physical card being re-issued — do not treat as blocked. */
      excludeCardUid?: string;
    },
  ): Promise<CardUpsmBlackListInputEntry[]> {
    const cardUid = params.keycardUid.trim();
    const excludeCardUid = params.excludeCardUid?.trim();
    const blackList = await this.resolve(params);

    if (!cardUid) {
      return blackList;
    }

    const blacklistedEntry = findBlackListEntryForCardUid(blackList, cardUid);
    if (blacklistedEntry) {
      if (
        excludeCardUid &&
        cardUidsMatch(blacklistedEntry.uid, excludeCardUid) &&
        cardUidsMatch(cardUid, excludeCardUid)
      ) {
        return blackList;
      }

      throwKeycardUidBlacklistedException(blacklistedEntry);
    }

    return blackList;
  }
}
