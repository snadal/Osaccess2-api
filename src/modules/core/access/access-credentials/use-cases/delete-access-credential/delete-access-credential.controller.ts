import { Controller, Delete, Param, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

import { DeleteAccessCredentialDto } from './delete-access-credential.dto';
import { DeleteAccessCredentialUseCase } from './delete-access-credential.use-case';

@SwaggerDecorator('Core - AccessCredentials')
@Controller()
export class DeleteAccessCredentialController {
  constructor(
    private readonly deleteAccessCredentialUseCase: DeleteAccessCredentialUseCase,
  ) {}

  @Delete('access-credentials/:id')
  @Version('1')
  @RequireRights('staff.users.delete')
  @ApiOperation({
    summary: 'Delete access-credential by ID',
  })
  async deleteAccessCredential(
    @Param('id') id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteAccessCredentialDto: DeleteAccessCredentialDto = {
      id: Number(id),
    };
    return await this.deleteAccessCredentialUseCase.execute(
      deleteAccessCredentialDto,
    );
  }
}
