import { Controller, Param, ParseIntPipe, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { AccessCredential } from '../../../entities/access-credential.entity';
import { CreateIcCardDto } from './create-ic-card.dto';
import { CreateIcCardUseCase } from './create-ic-card.use-case';

@SwaggerDecorator('Core - AccessCredentials')
@Controller()
export class CreateIcCardController {
  constructor(private readonly createIcCardUseCase: CreateIcCardUseCase) {}

  @Post('access-credential/:id/ic-card')
  @Version('1')
  @RequireRights('staff.users.create')
  @ApiOperation({
    summary: 'Create IC card for access-credential by ID',
  })
  async createIcCard(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonSingleResponseDto<AccessCredential>> {
    const createIcCardDto: CreateIcCardDto = { accessCredentialId: id };
    return await this.createIcCardUseCase.execute(createIcCardDto);
  }
}
