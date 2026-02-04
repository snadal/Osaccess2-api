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
