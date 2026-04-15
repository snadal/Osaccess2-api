import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { AccessPolicy } from '../../entities/access-policy.entity';
import { ListAccessPolicyDto } from './list-access-policy.dto';
import { ListAccessPolicyUseCase } from './list-access-policy.use-case';

@SwaggerDecorator('Core - AccessPolicies')
@Controller()
export class ListAccessPolicyController {
  constructor(
    private readonly listAccessPolicyUseCase: ListAccessPolicyUseCase,
  ) {}

  @Get('access-policies')
  @Version('1')
  @ApiOperation({
    summary: 'Get a list of access-policies',
  })
  async listAccessPolicy(
    @Query() listAccessPolicyDto: ListAccessPolicyDto,
  ): Promise<CommonListResponseDto<AccessPolicy>> {
    return await this.listAccessPolicyUseCase.execute(listAccessPolicyDto);
  }
}
