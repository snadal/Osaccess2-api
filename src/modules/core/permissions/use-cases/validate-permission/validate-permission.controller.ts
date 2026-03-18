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

import { ValidatePermissionDto } from './validate-permission.dto';
import { ValidatePermissionUseCase } from './validate-permission.use-case';

@SwaggerDecorator('Core - Permissions')
@Controller()
export class ValidatePermissionController {
  constructor(
    private readonly validatePermissionUseCase: ValidatePermissionUseCase,
  ) {}

  @Get('permissions/:id/validate')
  @Version('1')
  @ApiOperation({
    summary: 'Validate if a permission is valid for method creation',
    description:
      'Checks if the permission has valid dates and at least one entity (building, floor, space, or subSpace). Returns validation status and reason if invalid.',
  })
  async validatePermission(
    @Param('id', ParseIntPipe) id: number,
    @Query() validatePermissionDto: ValidatePermissionDto,
  ): Promise<CommonSingleResponseDto<{ isValid: boolean; reason?: string }>> {
    validatePermissionDto.id = id;
    return await this.validatePermissionUseCase.execute(validatePermissionDto);
  }
}
