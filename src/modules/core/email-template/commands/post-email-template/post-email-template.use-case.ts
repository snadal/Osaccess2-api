import { Injectable, Scope, BadRequestException, Inject } from '@nestjs/common';
import { RepositoryService } from 'src/modules/core/repository/repository.service';
import { PostEmailTemplateDto } from './post-email-template.dto';
import { EmailTemplate } from '../../entities/email-template.entity';
import { Repository } from 'typeorm';
import { REQUEST } from '@nestjs/core';

@Injectable({ scope: Scope.REQUEST })
export class PostEmailTemplateUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    @Inject(REQUEST) private readonly request: any,
  ) {}

  async execute(postEmailTemplateDto: PostEmailTemplateDto): Promise<any> {
    try {
      // INPUT DESTRUCTURE

      const { reference, version, name, subject, body } = postEmailTemplateDto;

      // INPUT VALIDATION

      if (!reference || !name || !version || !subject || !body) {
        throw new BadRequestException(
          `Missing required fields. Please provide reference, name and version.${this.request.requestId}`,
        );
      }

      // REPOSITORY

      const emailTemplateRepository: Repository<EmailTemplate> =
        await this.repositoryService.getRepository(EmailTemplate);

      // CREATE MODEL

      const createsEmailTemplateModel =
        emailTemplateRepository.create(postEmailTemplateDto);

      // SAVE MODEL TO DATABASE

      const savedEmailTemplate = await emailTemplateRepository.save(
        createsEmailTemplateModel,
      );

      // RESPONSE

      return savedEmailTemplate;
    } catch (error) {
      throw error;
    }
  }
}
