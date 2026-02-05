import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonListResponseDto } from 'src/shared/common/dto';
import {
  COMMON_PAGINATION_ORDER_ENUM,
  COMMON_PAGINATION_SORT_ENUM,
} from 'src/shared/common/dto/common-pagination.dto';
import { buildListResponse, RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { EmailTemplate } from '../../entities/email-template.entity';
import { ListEmailTemplatesDto } from './list-email-templates.dto';

@Injectable({ scope: Scope.REQUEST })
export class ListEmailTemplatesUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    listEmailTemplatesDto: ListEmailTemplatesDto,
  ): Promise<CommonListResponseDto<EmailTemplate>> {
    // INPUT DESTRUCTURING

    const {
      ids,
      reference,
      includeDeleted,
      fields,
      includeRelations,
      page = 1,
      limit = 10,
      sort = COMMON_PAGINATION_SORT_ENUM.UPDATED_AT,
      order = COMMON_PAGINATION_ORDER_ENUM.ASC,
    } = listEmailTemplatesDto;

    // REPOSITORY

    const emailTemplateRepository: Repository<EmailTemplate> =
      await this.repositoryService.getRepository(EmailTemplate);

    // BUILD QUERY

    const queryBuilder =
      emailTemplateRepository.createQueryBuilder('emailTemplate');

    // WHERE CONDITIONS

    if (ids?.length > 0) {
      queryBuilder.andWhere('emailTemplate.id IN (:...ids)', { ids });
    }

    if (reference) {
      queryBuilder.andWhere('emailTemplate.reference = :reference', {
        reference,
      });
    }

    // INCLUDE DELETED RECORDS

    RepositoryUtils.applyActiveFilter({
      queryBuilder,
      alias: 'emailTemplate',
      includeDeleted,
    });

    // FIELD SELECTION

    RepositoryUtils.applyFieldSelection({
      queryBuilder,
      repository: emailTemplateRepository,
      alias: 'emailTemplate',
      fields,
    });

    // INCLUDE RELATIONS

    RepositoryUtils.applyRelations({
      queryBuilder,
      repository: emailTemplateRepository,
      alias: 'emailTemplate',
      relations: includeRelations as unknown as string[],
    });

    // SORTING & ORDERING

    RepositoryUtils.applySorting({
      queryBuilder,
      repository: emailTemplateRepository,
      alias: 'emailTemplate',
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

    const [emailTemplates, total] =
      await RepositoryUtils.getEntitiesByQueryBuilder<EmailTemplate>({
        queryBuilder,
        logger: this.logger,
      });

    // OUTPUT VALIDATION

    if (ids?.length > 0) {
      const foundIds = emailTemplates.map(item => item.id);
      const missingIds = ids.filter(id => !foundIds.includes(id));
      if (missingIds.length > 0) {
        throw new NotFoundException(
          `Some email templates were not found. Missing IDs: ${missingIds.join(', ')}. Found: ${foundIds.length} out of ${ids.length} requested.`,
        );
      }
    }

    // BUILD RESPONSE

    return buildListResponse<EmailTemplate>({
      data: emailTemplates,
      total,
      page,
      limit,
      sort,
      order,
    });
  }
}
