import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { EmailTemplate } from '../../entities/email-template.entity';
import { ListEmailTemplatesDto } from './list-email-templates.dto';
import { ListEmailTemplatesUseCase } from './list-email-templates.use-case';

@SwaggerDecorator('Core - Email Templates')
@Controller()
export class ListEmailTemplatesController {
  constructor(
    private readonly listEmailTemplatesUseCase: ListEmailTemplatesUseCase,
  ) {}

  @Get('email-templates')
  @Version('1')
  @RequireRights('notifications.emailTemplates.list')
  @ApiOperation({
    summary: 'List email templates',
  })
  async listEmailTemplates(
    @Query() listEmailTemplatesDto: ListEmailTemplatesDto,
  ): Promise<CommonListResponseDto<EmailTemplate>> {
    return await this.listEmailTemplatesUseCase.execute(listEmailTemplatesDto);
  }
}
