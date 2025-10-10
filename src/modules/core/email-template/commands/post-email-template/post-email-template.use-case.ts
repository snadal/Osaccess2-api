import { BadRequestException, Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { PostEmailTemplateDto } from 'src/modules/core/email-template/commands/post-email-template/post-email-template.dto';
import { EmailTemplate } from 'src/modules/core/email-template/entities/email-template.entity';
import { RepositoryService } from 'src/modules/repository/repository.service';
import { Repository } from 'typeorm';

@Injectable({ scope: Scope.REQUEST })
export class PostEmailTemplateUseCase {
  constructor(
    private readonly repositoryService: RepositoryService,
    @Inject(REQUEST) private readonly request: any,
  ) {}

  async execute(postEmailTemplateDto: PostEmailTemplateDto): Promise<any> {
    // INPUT DESTRUCTURE

    const { reference, version, name, subject, body } = postEmailTemplateDto;

    // INPUT VALIDATION
    if (!reference || !name || !version || !subject || !body) {
      throw new BadRequestException(
        `Missing required fields. Please provide reference, name and version.`,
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
  }
}
