import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { AccessCredential } from '../../entities/access-credential.entity';
import { GetAccessCredentialDto } from './get-access-credential.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetAccessCredentialUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    private readonly logger: ConsoleLoggerService,
  ) {}

  async execute(
    getAccessCredentialDto: GetAccessCredentialDto,
  ): Promise<CommonSingleResponseDto<AccessCredential>> {
    // INPUT DESTRUCTURING

    const { id, includeDeleted, fields, includeRelations } =
      getAccessCredentialDto;

    // INPUT VALIDATION

    if (!id) {
      throw new BadRequestException(
        'Missing required fields. Please provide id.',
      );
    }

    // REPOSITORY

    const accessCredentialRepository: Repository<AccessCredential> =
      await this.repositoryService.getRepository(AccessCredential);

    // BUILD QUERY

    const queryBuilder =
      accessCredentialRepository.createQueryBuilder('access-credential');

    // WHERE CONDITIONS

    queryBuilder.where('access-credential.id = :id', { id });

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'access-credential',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: accessCredentialRepository,
      alias: 'access-credential',
      fields,
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: accessCredentialRepository,
      alias: 'access-credential',
      relations: includeRelations,
    });

    // QUERY EXECUTION

    const accessCredential =
      await RepositoryUtils.getEntityByQueryBuilder<AccessCredential>({
        queryBuilder,
        logger: this.logger,
      });

    if (!accessCredential) {
      throw new NotFoundException(
        `AccessCredential with ID ${id} not found. Please provide a valid identifier.`,
      );
    }

    // RESPONSE

    return { data: accessCredential };
  }
}
