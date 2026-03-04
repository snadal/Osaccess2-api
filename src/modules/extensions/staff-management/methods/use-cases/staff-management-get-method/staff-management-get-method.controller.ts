import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Method } from 'src/modules/core/methods/entities/method.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementGetMethodDto } from './staff-management-get-method.dto';
import { StaffManagementGetMethodUseCase } from './staff-management-get-method.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementGetMethodController {
  constructor(
    private readonly staffManagementGetMethodUseCase: StaffManagementGetMethodUseCase,
  ) {}

  @Get('extensions/staff-management/methods/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get staff management method by id',
  })
  async getMethodById(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: Omit<StaffManagementGetMethodDto, 'id'>,
  ): Promise<CommonSingleResponseDto<Method>> {
    return await this.staffManagementGetMethodUseCase.execute({
      ...query,
      id,
    });
  }
}
