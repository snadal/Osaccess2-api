import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { EmailTemplate } from '../../entities/email-template.entity';
import { GetEmailTemplateDto } from './get-email-template.dto';
import { GetEmailTemplateUseCase } from './get-email-template.use-case';

@SwaggerDecorator('Core - Email Templates')
@Controller()
export class GetEmailTemplateController {
  constructor(
    private readonly getEmailTemplateUseCase: GetEmailTemplateUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('email-templates/reference/:reference')
  @Version('1')
  @ApiOperation({
    summary: 'Get email template by reference',
  })
  async getEmailTemplateByReference(
    @Param('reference') reference: string,
    @Query() getEmailTemplateDto: GetEmailTemplateDto,
  ): Promise<CommonSingleResponseDto<EmailTemplate>> {
    getEmailTemplateDto.reference = reference;
    return await this.getEmailTemplateUseCase.execute(getEmailTemplateDto);
  }

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('email-templates/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get email template by ID',
  })
  async getEmailTemplateById(
    @Param('id', ParseIntPipe) id: number,
    @Query() getEmailTemplateDto: GetEmailTemplateDto,
  ): Promise<CommonSingleResponseDto<EmailTemplate>> {
    getEmailTemplateDto.id = id;
    return await this.getEmailTemplateUseCase.execute(getEmailTemplateDto);
  }
}
