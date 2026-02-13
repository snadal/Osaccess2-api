import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { EmailTemplate } from '../../entities/email-template.entity';
import { CreateEmailTemplateDto } from './create-email-template.dto';
import { CreateEmailTemplateUseCase } from './create-email-template.use-case';

@SwaggerDecorator('Core - Email Templates')
@Controller()
export class CreateEmailTemplateController {
  constructor(
    private readonly createEmailTemplateUseCase: CreateEmailTemplateUseCase,
  ) {}

  @Version('1')
  @Post('email-templates')
  @ApiOperation({
    summary: 'Create a new email template',
  })
  async createEmailTemplate(
    @Body() createEmailTemplateDto: CreateEmailTemplateDto,
  ): Promise<CommonSingleResponseDto<EmailTemplate>> {
    return await this.createEmailTemplateUseCase.execute(
      createEmailTemplateDto,
    );
  }
}
