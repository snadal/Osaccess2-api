import { Injectable, Scope } from '@nestjs/common';
import { ACCESS_CREDENTIAL_ENTITY_TYPE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { ACCESS_KEY_ENTITY_INCLUDE_ENUM } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { AccessKey } from 'src/modules/core/access/access-keys/entities/access-key.entity';
import { SETTINGS_ENTITY_EXTENSION_LIST_ENUM } from 'src/modules/core/organization/settings/entities/settings.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { buildCardUidLookupCandidates } from './card-uid-lookup-candidates.util';
import { pickLatestAccessKeyByCardUid } from './pick-latest-access-key-by-card-uid.util';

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
   */
  async findByCardUid(params: {
    cardUid: string;
    extension: SETTINGS_ENTITY_EXTENSION_LIST_ENUM;
  }): Promise<AccessKey | null> {
    const candidates = buildCardUidLookupCandidates(params.cardUid);

    if (candidates.length === 0) {
      return null;
    }

    const keyRepository: Repository<AccessKey> =
      await this.repositoryService.getRepository(AccessKey);

    const queryBuilder = keyRepository.createQueryBuilder('accessKey');

    queryBuilder
      .where('accessKey.extension = :extension', {
        extension: params.extension,
      })
      .andWhere('accessKey.type IN (:...types)', {
        types: [...KEYCARD_LOOKUP_TYPES],
      })
      .andWhere('accessKey.value IN (:...candidates)', { candidates })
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

    if (keys.length === 0) {
      return null;
    }

    return pickLatestAccessKeyByCardUid(keys);
  }
}
