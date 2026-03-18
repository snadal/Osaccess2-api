import { Inject, Injectable, NotFoundException, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { CommonSingleResponseDto } from 'src/shared/common/dto';
import { RepositoryUtils, ValidationUtils } from 'src/shared/common/utils';
import { ConsoleLoggerService } from 'src/shared/logging/console-logger/console-logger.service';
import { Repository } from 'typeorm';

import { EmailTemplate } from '../../entities/email-template.entity';
import { GetEmailTemplateUseCase } from '../get-email-template/get-email-template.use-case';
import { UpdateEmailTemplateDto } from './update-email-template.dto';

@Injectable({ scope: Scope.REQUEST })
export class UpdateEmailTemplateUseCase {
  constructor(
    @Inject(REQUEST) private readonly request: Request,
    private readonly logger: ConsoleLoggerService,
    private readonly repositoryService: RepositoryService,
    private readonly getEmailTemplateUseCase: GetEmailTemplateUseCase,
  ) {}

  async execute(
    updateEmailTemplateDto: UpdateEmailTemplateDto,
  ): Promise<CommonSingleResponseDto<EmailTemplate>> {
    // INPUT DESTRUCTURE

    const { id } = updateEmailTemplateDto;

    // INPUT VALIDATION

    ValidationUtils.validateRequiredFields({ id });

    // GET EXISTING EMAIL TEMPLATE

    let existingEmailTemplate: EmailTemplate;
    try {
      const response = await this.getEmailTemplateUseCase.execute({ id });
      existingEmailTemplate = response.data;
    } catch (error) {
      this.logger.warn(
        'PUT /email-templates',
        `Email template with id ${id} not found. ${JSON.stringify(error)}`,
      );
      throw new NotFoundException(`Email template not found.`);
    }

    // REPOSITORY

    const emailTemplateRepository: Repository<EmailTemplate> =
      await this.repositoryService.getRepository(EmailTemplate);

    // REFERENCE CONFLICT VALIDATION

    if (
      updateEmailTemplateDto.reference &&
      updateEmailTemplateDto.reference !== existingEmailTemplate.reference
    ) {
      await RepositoryUtils.checkConflictByFieldName({
        repository: emailTemplateRepository,
        value: updateEmailTemplateDto.reference,
        fieldName: 'reference',
        logger: this.logger,
      });
    }

    // CHECK THAT THERE IS DATA TO UPDATE

    const { id: _, ...updateData } = updateEmailTemplateDto;
    if (Object.keys(updateData).length === 0) {
      return {
        data: existingEmailTemplate,
      };
    }

    // UPDATE

    await RepositoryUtils.update({
      repository: emailTemplateRepository,
      criteria: id,
      partialEntity: updateData,
      operation: 'updating',
      logger: this.logger,
    });

    // GET UPDATED EMAIL TEMPLATE
    const updatedEmailTemplateResponse =
      await this.getEmailTemplateUseCase.execute({ id });
    const updated = updatedEmailTemplateResponse.data;

    // RESPONSE

    return {
      data: updated,
    };
  }
}
