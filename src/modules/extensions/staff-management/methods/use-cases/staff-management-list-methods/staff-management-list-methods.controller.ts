import { Controller, Get, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Method } from 'src/modules/core/methods/entities/method.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonListResponseDto } from 'src/shared/common/dto';

import { StaffManagementListMethodsDto } from './staff-management-list-methods.dto';
import { StaffManagementListMethodsUseCase } from './staff-management-list-methods.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementListMethodsController {
  constructor(
    private readonly staffManagementListMethodsUseCase: StaffManagementListMethodsUseCase,
  ) {}

  @Get('extensions/staff-management/methods')
  @Version('1')
  @ApiOperation({
    summary: 'List staff management methods',
  })
  async listMethods(
    @Query() dto: StaffManagementListMethodsDto,
  ): Promise<CommonListResponseDto<Method>> {
    return await this.staffManagementListMethodsUseCase.execute(dto);
  }
}
