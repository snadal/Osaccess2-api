import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { AccessPolicy } from '../../entities/access-policy.entity';
import { GetAccessPolicyDto } from './get-access-policy.dto';
import { GetAccessPolicyUseCase } from './get-access-policy.use-case';

@SwaggerDecorator('Core - AccessPolicies')
@Controller()
export class GetAccessPolicyController {
  constructor(
    private readonly getAccessPolicyUseCase: GetAccessPolicyUseCase,
  ) {}

  @Get('access-policies/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get a access-policy by ID',
  })
  async getAccessPolicyById(
    @Param('id', ParseIntPipe) id: number,
    @Query() getAccessPolicyDto: GetAccessPolicyDto,
  ): Promise<CommonSingleResponseDto<AccessPolicy>> {
    getAccessPolicyDto.id = id;
    return await this.getAccessPolicyUseCase.execute(getAccessPolicyDto);
  }
}
