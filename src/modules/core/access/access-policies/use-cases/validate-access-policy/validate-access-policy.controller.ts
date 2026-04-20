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

import { ValidateAccessPolicyDto } from './validate-access-policy.dto';
import { ValidateAccessPolicyUseCase } from './validate-access-policy.use-case';

@SwaggerDecorator('Core - AccessPolicies')
@Controller()
export class ValidateAccessPolicyController {
  constructor(
    private readonly validateAccessPolicyUseCase: ValidateAccessPolicyUseCase,
  ) {}

  @Get('access-policies/:id/validate')
  @Version('1')
  @ApiOperation({
    summary:
      'Validate if a access-policy is valid for access-credential creation',
    description:
      'Checks if the access-policy has valid dates and at least one entity (building, floor, space, or subSpace). Returns validation status and reason if invalid.',
  })
  async validateAccessPolicy(
    @Param('id', ParseIntPipe) id: number,
    @Query() validateAccessPolicyDto: ValidateAccessPolicyDto,
  ): Promise<CommonSingleResponseDto<{ isValid: boolean; reason?: string }>> {
    validateAccessPolicyDto.id = id;
    return await this.validateAccessPolicyUseCase.execute(
      validateAccessPolicyDto,
    );
  }
}
