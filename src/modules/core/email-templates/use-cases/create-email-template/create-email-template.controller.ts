import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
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

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Post('email-templates')
  @Version('1')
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
