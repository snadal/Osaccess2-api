import { Injectable, Scope } from '@nestjs/common';
import { ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { GetAccessCredentialUseCase } from 'src/modules/core/access/access-credentials/use-cases/get-access-credential/get-access-credential.use-case';
import { DeleteAccessKeyUseCase } from 'src/modules/core/access/access-keys/use-cases/delete-access-key/delete-access-key.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { AccessCredential } from '../../entities/access-credential.entity';
import { DeleteAccessCredentialDto } from './delete-access-credential.dto';

@Injectable({ scope: Scope.REQUEST })
export class DeleteAccessCredentialUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly deleteAccessKeyUseCase: DeleteAccessKeyUseCase,
    private readonly getAccessCredentialUseCase: GetAccessCredentialUseCase,
  ) {}

  async execute(
    deleteAccessCredentialDto: DeleteAccessCredentialDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { id } = deleteAccessCredentialDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY

    const accessCredentialRepository: Repository<AccessCredential> =
      await this.repositoryService.getRepository(AccessCredential);

    // FIND EXISTING MODEL WITH ACCESS_KEYS RELATION

    const accessCredentialResponse =
      await this.getAccessCredentialUseCase.execute({
        id,
        includeRelations: [ACCESS_CREDENTIAL_ENTITY_INCLUDE_ENUM.ACCESS_KEYS],
      });
    const existingAccessCredential = accessCredentialResponse?.data;

    // DELETE ALL ACCESS_KEYS FOR THIS ACCESS_CREDENTIAL

    const accessCredentialAccessKeys = (
      existingAccessCredential?.keys ?? []
    ).filter(key => key?.isActive);

    const requestUser = this.requestContext.currentUser;
    this.logger.debug(
      'DeleteAccessCredentialUseCase',
      `User ${requestUser?.id} has started to delete access-credential ${id} with access-keys [${accessCredentialAccessKeys.map(accessKey => accessKey.id).join(', ')}]`,
    );

    for (const key of accessCredentialAccessKeys) {
      await this.deleteAccessKeyUseCase.execute({ id: key.id });
    }

    // SOFT DELETE MODEL

    existingAccessCredential.isActive = false;
    existingAccessCredential.deletedAt = new Date();
    await RepositoryUtils.save({
      repository: accessCredentialRepository,
      entity: existingAccessCredential,
      operation: 'deleting',
      logger: this.logger,
    });

    this.logger.debug(
      'DeleteAccessCredentialUseCase',
      `User ${requestUser?.id} has deleted successfully access-credential ${id} with access-keys [${accessCredentialAccessKeys.map(accessKey => accessKey.id).join(', ')}]`,
    );

    // RESPONSE

    return {
      data: {
        message: `AccessCredential ${id} deleted successfully with access-keys [${accessCredentialAccessKeys.map(accessKey => accessKey.id).join(', ')}]`,
      },
    };
  }
}
