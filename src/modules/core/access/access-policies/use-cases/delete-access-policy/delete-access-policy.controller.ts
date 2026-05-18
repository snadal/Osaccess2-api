import {
  Controller,
  Delete,
  HttpCode,
  Param,
  ParseIntPipe,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto/common-response.dto';

import { DeleteAccessPolicyDto } from './delete-access-policy.dto';
import { DeleteAccessPolicyUseCase } from './delete-access-policy.use-case';

@SwaggerDecorator('Core - AccessPolicies')
@Controller()
export class DeleteAccessPolicyController {
  constructor(
    private readonly deleteAccessPolicyUseCase: DeleteAccessPolicyUseCase,
  ) {}

  @Delete('access-policies/:id')
  @Version('1')
  @RequireRights('staff.users.delete')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Delete access-policy by ID',
  })
  async deleteAccessPolicyById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteAccessPolicyDto: DeleteAccessPolicyDto = { id };
    return await this.deleteAccessPolicyUseCase.execute(deleteAccessPolicyDto);
  }
}
