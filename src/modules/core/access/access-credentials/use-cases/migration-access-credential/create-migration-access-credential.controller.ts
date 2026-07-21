import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { AccessCredential } from '../../entities/access-credential.entity';
import { CreateMigrationAccessCredentialDto } from './create-migration-access-credential.dto';
import { CreateMigrationAccessCredentialUseCase } from './create-migration-access-credential.use-case';

@SwaggerDecorator('Core - AccessCredentials')
@Controller()
export class CreateMigrationAccessCredentialController {
  constructor(
    private readonly createMigrationAccessCredentialUseCase: CreateMigrationAccessCredentialUseCase,
  ) {}

  @Post('access-credentials/migration')
  @Version('1')
  @RequireRights('staff.users.create')
  @ApiOperation({
    summary:
      'Create KEYCARD_OFFLINE access-credential from migrated OSA1 keyResult (xmldata)',
  })
  async createMigrationAccessCredential(
    @Body() dto: CreateMigrationAccessCredentialDto,
  ): Promise<CommonSingleResponseDto<AccessCredential>> {
    return this.createMigrationAccessCredentialUseCase.execute(dto);
  }
}
