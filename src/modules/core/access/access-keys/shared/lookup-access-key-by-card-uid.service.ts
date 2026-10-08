import { Injectable, Scope } from '@nestjs/common';
import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import {
  ACCESS_KEY_ENTITY_INCLUDE_ENUM,
  AccessKey,
} from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { buildCardUidLookupCandidates } from './card-uid-lookup-candidates.util';
import { cardUidsMatch } from './card-uids-match.util';
import { pickLatestAccessKeyByCardUid } from './pick-latest-access-key-by-card-uid.util';

/** Decimal length of a UID longer than 4 bytes. Same cutoff as OSAccess 1 AF170. */
const LONG_STORED_UID_MIN_LENGTH = 11;
/** A 10-byte UID is at most 25 decimal digits. Unrecorded keys hold UPSM JSON. */
const LONG_STORED_UID_MAX_LENGTH = 32;

const KEYCARD_LOOKUP_TYPES = [
  ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_ONLINE,
  ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM.KEYCARD_OFFLINE,
] as const;

@Injectable({ scope: Scope.REQUEST })
export class LookupAccessKeyByCardUidService {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  /**
   * Finds the most recently used access key whose value matches any known UID
   * representation for keycards (including inactive / reissued cards).
   *
   * `extension` is optional so lock audits can match a card without knowing
   * whether it was issued for hotel or staff. A 4-byte UID reported by the
   * lock is matched against a stored 7-byte UID by reducing the stored value
   * (the reduction is not invertible, so that pass cannot be an IN-list).
   */
  async findByCardUid(params: {
    cardUid: string;
    extension?: SETTINGS_ENTITY_EXTENSION_LIST_ENUM;
  }): Promise<AccessKey | null> {
    const candidates = buildCardUidLookupCandidates(params.cardUid);

    if (candidates.length === 0) {
      return null;
    }

    const keyRepository: Repository<AccessKey> =
      await this.repositoryService.getRepository(AccessKey);

    const directMatches = await this.loadKeycards(keyRepository, params, {
      candidates,
    });
    if (directMatches.length > 0) {
      return pickLatestAccessKeyByCardUid(directMatches);
    }

    const longStored = await this.loadLongStoredUidValues(
      keyRepository,
      params,
    );
    const matchedIds = longStored
      .filter(
        key => Boolean(key.value) && cardUidsMatch(key.value, params.cardUid),
      )
      .map(key => key.id);

    if (matchedIds.length === 0) {
      return null;
    }

    const reducedMatches = await this.loadKeycards(keyRepository, params, {
      ids: matchedIds,
    });
    return pickLatestAccessKeyByCardUid(reducedMatches);
  }

  private async loadKeycards(
    keyRepository: Repository<AccessKey>,
    params: { extension?: SETTINGS_ENTITY_EXTENSION_LIST_ENUM },
    filter: { candidates?: string[]; ids?: number[] },
  ): Promise<AccessKey[]> {
    const queryBuilder = keyRepository.createQueryBuilder('accessKey');

    queryBuilder.where('accessKey.type IN (:...types)', {
      types: [...KEYCARD_LOOKUP_TYPES],
    });

    if (params.extension) {
      queryBuilder.andWhere('accessKey.extension = :extension', {
        extension: params.extension,
      });
    }

    if (filter.candidates) {
      queryBuilder.andWhere('accessKey.value IN (:...candidates)', {
        candidates: filter.candidates,
      });
    }

    if (filter.ids) {
      queryBuilder.andWhere('accessKey.id IN (:...ids)', { ids: filter.ids });
    }

    queryBuilder
      .orderBy(
        'COALESCE(accessKey.recordedAt, accessKey.updatedAt, accessKey.createdAt)',
        'DESC',
        'NULLS LAST',
      )
      .addOrderBy('accessKey.id', 'DESC');

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'accessKey',
      includeDeleted: true,
    });

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: keyRepository,
      alias: 'accessKey',
      relations: [
        ACCESS_KEY_ENTITY_INCLUDE_ENUM.LOCK_SLOT,
        ACCESS_KEY_ENTITY_INCLUDE_ENUM.ACCESS_CREDENTIAL,
      ],
    });

    const [keys] = await RepositoryUtils.getEntitiesByQueryBuilder<AccessKey>({
      queryBuilder,
      logger: this.logger,
    });

    return keys;
  }

  private async loadLongStoredUidValues(
    keyRepository: Repository<AccessKey>,
    params: { extension?: SETTINGS_ENTITY_EXTENSION_LIST_ENUM },
  ): Promise<Array<Pick<AccessKey, 'id' | 'value'>>> {
    const queryBuilder = keyRepository
      .createQueryBuilder('accessKey')
      .select(['accessKey.id', 'accessKey.value'])
      .where('accessKey.type IN (:...types)', {
        types: [...KEYCARD_LOOKUP_TYPES],
      })
      .andWhere('accessKey.value IS NOT NULL')
      .andWhere('LENGTH(accessKey.value) BETWEEN :minLength AND :maxLength', {
        minLength: LONG_STORED_UID_MIN_LENGTH,
        maxLength: LONG_STORED_UID_MAX_LENGTH,
      });

    if (params.extension) {
      queryBuilder.andWhere('accessKey.extension = :extension', {
        extension: params.extension,
      });
    }

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'accessKey',
      includeDeleted: true,
    });

    return queryBuilder.getMany();
  }
}
