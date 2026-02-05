import {
  Body,
  Controller,
  Post,
  HttpCode,
  HttpStatus,
  Version,
  Patch,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { PullEmailTemplateUseCase } from './pull-email-template.use-case';

@SwaggerDecorator('Core - Email Templates')
@Controller()
export class PullEmailTemplateController {
  constructor(
    private readonly pullEmailTemplateUseCase: PullEmailTemplateUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Version('1')
  @Patch('email-templates')
  @ApiOperation({
    summary: 'Pull email template',
  })
  @HttpCode(HttpStatus.OK)
  async pullEmailTemplates(): Promise<any> {
    return await this.pullEmailTemplateUseCase.execute();
  }
}
