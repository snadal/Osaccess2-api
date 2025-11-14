import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Put,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { EmailTemplate } from '../../entities/email-template.entity';
import { UpdateEmailTemplateDto } from './update-email-template.dto';
import { UpdateEmailTemplateUseCase } from './update-email-template.use-case';

@SwaggerDecorator('Core - Email Templates')
@Controller()
export class UpdateEmailTemplateController {
  constructor(
    private readonly updateEmailTemplateUseCase: UpdateEmailTemplateUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('email-templates/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update email template by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateEmailTemplateById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateEmailTemplateDto: UpdateEmailTemplateDto,
  ): Promise<CommonSingleResponseDto<EmailTemplate>> {
    updateEmailTemplateDto.id = id;
    return await this.updateEmailTemplateUseCase.execute(
      updateEmailTemplateDto,
    );
  }
}
