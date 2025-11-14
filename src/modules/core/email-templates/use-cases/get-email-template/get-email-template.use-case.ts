import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  Scope,
} from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { EmailTemplate } from '../../entities/email-template.entity';
import { GetEmailTemplateDto } from './get-email-template.dto';

@Injectable({ scope: Scope.REQUEST })
export class GetEmailTemplateUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    getEmailTemplateDto: GetEmailTemplateDto,
  ): Promise<CommonSingleResponseDto<EmailTemplate>> {
    // INPUT DESTRUCTURING

    const { id, reference, includeDeleted, fields, includeRelations } =
      getEmailTemplateDto;

    // INPUT VALIDATION

    // At least one of id or reference must be provided
    if (!id && !reference) {
      throw new BadRequestException(
        'Missing required fields. Please provide id or reference.',
      );
    }

    // REPOSITORY

    const emailTemplateRepository: Repository<EmailTemplate> =
      await this.repositoryService.getRepository(EmailTemplate);

    // BUILD QUERY

    const queryBuilder =
      emailTemplateRepository.createQueryBuilder('emailTemplate');

    // WHERE CONDITIONS

    if (id) {
      queryBuilder.where('emailTemplate.id = :id', { id });
    } else if (reference) {
      queryBuilder.where('emailTemplate.reference = :reference', {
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
      relations: includeRelations,
    });

    // QUERY EXECUTION

    const emailTemplate =
      await RepositoryUtils.getEntityByQueryBuilder<EmailTemplate>({
        queryBuilder,
        logger: this.logger,
      });

    if (!emailTemplate) {
      const identifier = id ? `ID ${id}` : `reference ${reference}`;
      throw new NotFoundException(
        `Email template with ${identifier} not found. Please provide a valid identifier.`,
      );
    }

    // RESPONSE

    return { data: emailTemplate };
  }
}
