import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { EmailTemplate } from '../../entities/email-template.entity';
import { DeleteEmailTemplateDto } from './delete-email-template.dto';

@Injectable({ scope: Scope.REQUEST })
export class DeleteEmailTemplateUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
  ) {}

  async execute(
    deleteEmailTemplateDto: DeleteEmailTemplateDto,
  ): Promise<CommonDeleteResponseDto> {
    // INPUT DESTRUCTURING

    const { id } = deleteEmailTemplateDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // REPOSITORY

    const emailTemplateRepository: Repository<EmailTemplate> =
      await this.repositoryService.getRepository(EmailTemplate);

    // FIND EXISTING MODEL

    const existingEmailTemplate = await RepositoryUtils.getEntityByFieldName({
      repository: emailTemplateRepository,
      id,
      logger: this.logger,
    });

    // SOFT DELETE MODEL

    if (existingEmailTemplate.isActive) {
      existingEmailTemplate.isActive = false;
      await RepositoryUtils.save({
        repository: emailTemplateRepository,
        entity: existingEmailTemplate,
        operation: 'deleting',
        logger: this.logger,
      });
    }

    // RESPONSE

    return {
      data: {
        message: `Email template with id ${id} has been successfully deleted.`,
      },
    };
  }
}
