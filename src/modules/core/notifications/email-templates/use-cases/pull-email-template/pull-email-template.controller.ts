import {
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { PullEmailTemplateUseCase } from './pull-email-template.use-case';

@SwaggerDecorator('Core - Email Templates')
@Controller()
export class PullEmailTemplateController {
  constructor(
    private readonly pullEmailTemplateUseCase: PullEmailTemplateUseCase,
  ) {}

  @Version('1')
  @Post('email-templates/pull')
  @RequireRights('notifications.emailTemplates.sync')
  @ApiOperation({
    summary: 'Pull email template',
  })
  @HttpCode(HttpStatus.OK)
  async pullEmailTemplates(): Promise<any> {
    return await this.pullEmailTemplateUseCase.execute();
  }
}
