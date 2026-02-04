import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

import { DeleteEmailTemplateDto } from './delete-email-template.dto';
import { DeleteEmailTemplateUseCase } from './delete-email-template.use-case';

@SwaggerDecorator('Core - Email Templates')
@Controller()
export class DeleteEmailTemplateController {
  constructor(
    private readonly deleteEmailTemplateUseCase: DeleteEmailTemplateUseCase,
  ) {}

  @Delete('email-templates/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete email template by ID',
  })
  @HttpCode(HttpStatus.OK)
  async deleteEmailTemplateById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteEmailTemplateDto: DeleteEmailTemplateDto = { id };
    return await this.deleteEmailTemplateUseCase.execute(
      deleteEmailTemplateDto,
    );
  }
}
