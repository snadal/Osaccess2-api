import { Injectable, Scope } from '@nestjs/common';
import { DeleteKeyUseCase } from 'src/modules/core/keys/use-cases/delete-key/delete-key.use-case';
import { METHOD_ENTITY_INCLUDE_ENUM } from 'src/modules/core/methods/entities/method.entity';
import { GetMethodUseCase } from 'src/modules/core/methods/use-cases/get-method/get-method.use-case';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RequestContextService } from 'src/shared/common/request-context/request-context.service';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { Method } from '../../entities/method.entity';
import { DeleteMethodDto } from './delete-method.dto';

@Injectable({ scope: Scope.REQUEST })
export class DeleteMethodUseCase {
  constructor(
    private readonly requestContext: RequestContextService,
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
    private readonly deleteKeyUseCase: DeleteKeyUseCase,
    private readonly getMethodUseCase: GetMethodUseCase,
  ) {}

  async execute(
    deleteMethodDto: DeleteMethodDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { id } = deleteMethodDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY

    const methodRepository: Repository<Method> =
      await this.repositoryService.getRepository(Method);

    // FIND EXISTING MODEL WITH KEYS RELATION

    const methodResponse = await this.getMethodUseCase.execute({
      id,
      includeRelations: [METHOD_ENTITY_INCLUDE_ENUM.KEYS],
    });
    const existingMethod = methodResponse?.data;

    // DELETE ALL KEYS FOR THIS METHOD

    const methodKeys = (existingMethod?.keys ?? []).filter(
      key => key?.isActive,
    );

    const requestUser = this.requestContext.currentUser;
    this.logger.debug(
      'DeleteMethodUseCase',
      `User ${requestUser?.id} has started to delete method ${id} with keys [${methodKeys.map(key => key.id).join(', ')}]`,
    );

    for (const key of methodKeys) {
      await this.deleteKeyUseCase.execute({ id: key.id });
    }

    // SOFT DELETE MODEL

    existingMethod.isActive = false;
    existingMethod.deletedAt = new Date();
    await RepositoryUtils.save({
      repository: methodRepository,
      entity: existingMethod,
      operation: 'deleting',
      logger: this.logger,
    });

    this.logger.debug(
      'DeleteMethodUseCase',
      `User ${requestUser?.id} has deleted successfully method ${id} with keys [${methodKeys.map(key => key.id).join(', ')}]`,
    );

    // RESPONSE

    return {
      data: {
        message: `Method ${id} deleted successfully with keys [${methodKeys.map(key => key.id).join(', ')}]`,
      },
    };
  }
}
