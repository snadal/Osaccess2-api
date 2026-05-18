import {
  Body,
  Controller,
  Param,
  ParseIntPipe,
  Put,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { AccessCredential } from '../../entities/access-credential.entity';
import { UpdateAccessCredentialDto } from './update-access-credential.dto';
import { UpdateAccessCredentialUseCase } from './update-access-credential.use-case';

@SwaggerDecorator('Core - AccessCredentials')
@Controller()
export class UpdateAccessCredentialController {
  constructor(
    private readonly updateAccessCredentialUseCase: UpdateAccessCredentialUseCase,
  ) {}

  @Put('access-credentials/:id')
  @Version('1')
  @RequireRights('staff.users.update')
  @ApiOperation({
    summary: 'Update access-credential by ID',
  })
  async updateAccessCredentialById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateAccessCredentialDto: UpdateAccessCredentialDto,
  ): Promise<CommonSingleResponseDto<AccessCredential>> {
    updateAccessCredentialDto.id = id;
    return await this.updateAccessCredentialUseCase.execute(
      updateAccessCredentialDto,
    );
  }
}
