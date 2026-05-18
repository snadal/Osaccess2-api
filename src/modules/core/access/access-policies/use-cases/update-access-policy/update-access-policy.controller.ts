import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Put,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { AccessPolicy } from '../../entities/access-policy.entity';
import { UpdateAccessPolicyDto } from './update-access-policy.dto';
import { UpdateAccessPolicyUseCase } from './update-access-policy.use-case';

@SwaggerDecorator('Core - AccessPolicies')
@Controller()
export class UpdateAccessPolicyController {
  constructor(
    private readonly updateAccessPolicyUseCase: UpdateAccessPolicyUseCase,
  ) {}

  @Put('access-policies/:id')
  @Version('1')
  @RequireRights('staff.users.update')
  @ApiOperation({
    summary: 'Update access-policy by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateAccessPolicyById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateAccessPolicyDto: UpdateAccessPolicyDto,
  ): Promise<CommonSingleResponseDto<AccessPolicy>> {
    updateAccessPolicyDto.id = id;
    return await this.updateAccessPolicyUseCase.execute(updateAccessPolicyDto);
  }
}
