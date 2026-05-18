import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { AccessPolicy } from '../../entities/access-policy.entity';
import { CreateAccessPolicyDto } from './create-access-policy.dto';
import { CreateAccessPolicyUseCase } from './create-access-policy.use-case';

@SwaggerDecorator('Core - AccessPolicies')
@Controller()
export class CreateAccessPolicyController {
  constructor(
    private readonly createAccessPolicyUseCase: CreateAccessPolicyUseCase,
  ) {}

  @Post('access-policies')
  @Version('1')
  @RequireRights('staff.users.create')
  @ApiOperation({
    summary: 'Create a new access-policy for a user',
  })
  async createAccessPolicy(
    @Body() createAccessPolicyDto: CreateAccessPolicyDto,
  ): Promise<CommonSingleResponseDto<AccessPolicy>> {
    return await this.createAccessPolicyUseCase.execute(createAccessPolicyDto);
  }
}
