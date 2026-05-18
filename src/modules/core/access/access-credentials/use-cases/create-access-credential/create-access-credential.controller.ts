import { Body, Controller, Post, Request, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { AccessCredential } from '../../entities/access-credential.entity';
import { CreateAccessCredentialDto } from './create-access-credential.dto';
import { CreateAccessCredentialUseCase } from './create-access-credential.use-case';

@SwaggerDecorator('Core - AccessCredentials')
@Controller()
export class CreateAccessCredentialController {
  constructor(
    private readonly createAccessCredentialUseCase: CreateAccessCredentialUseCase,
  ) {}

  @Post('access-credentials')
  @Version('1')
  @RequireRights('staff.users.create')
  @ApiOperation({
    summary: 'Create a new access-credential',
  })
  async createAccessCredential(
    @Request() req: any,
    @Body() createAccessCredentialDto: CreateAccessCredentialDto,
  ): Promise<CommonSingleResponseDto<AccessCredential>> {
    return this.createAccessCredentialUseCase.execute(
      createAccessCredentialDto,
    );
  }
}
