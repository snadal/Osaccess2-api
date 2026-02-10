import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { EmailTemplate } from '../../entities/email-template.entity';
import { CreateEmailTemplateDto } from './create-email-template.dto';

@Injectable({ scope: Scope.REQUEST })
export class CreateEmailTemplateUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    createEmailTemplateDto: CreateEmailTemplateDto,
  ): Promise<CommonSingleResponseDto<EmailTemplate>> {
    // -------------------------------------------------------------------------------------

    // DTO INPUT DESTRUCTURING
    const {
      reference,
      extension,
      isDefault = false,
      action,
      name,
      version,
      body,
      subject,
      ...rest
    } = createEmailTemplateDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({
      reference,
      name,
      version,
      subject,
      body,
    });

    // REPOSITORY

    const emailTemplateRepository: Repository<EmailTemplate> =
      await this.repositoryService.getRepository(EmailTemplate);

    // CONFLICT VALIDATION

    await RepositoryUtils.checkConflictByFieldName({
      repository: emailTemplateRepository,
      value: reference,
      fieldName: 'reference',
      logger: this.logger,
    });

    // VALIDATION TEMPLATE TEMPLATE

    ValidationUtils.validateRequiredFields({ reference });

    // CREATE MODEL

    const createdEmailTemplateModel = emailTemplateRepository.create({
      reference,
      extension,
      isDefault,
      action,
      name,
      version,
      body,
      subject,
      ...rest,
    });

    // SAVE NEW MODEL TO DATABASE

    const savedEmailTemplate = await RepositoryUtils.save({
      repository: emailTemplateRepository,
      entity: createdEmailTemplateModel,
      operation: 'creating',
      logger: this.logger,
    });

    // RESPONSE

    return { data: savedEmailTemplate };
  }
}
