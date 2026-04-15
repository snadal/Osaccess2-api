import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffManagementGetUserDto } from './staff-management-get-user.dto';
import { StaffManagementGetUserUseCase } from './staff-management-get-user.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementGetUserController {
  constructor(
    private readonly staffManagementGetUserUseCase: StaffManagementGetUserUseCase,
  ) {}

  @Get('extensions/staff-management/users/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get staff management user by id',
  })
  async getStaffUserById(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: Omit<StaffManagementGetUserDto, 'id'>,
  ): Promise<CommonSingleResponseDto<User>> {
    return await this.staffManagementGetUserUseCase.execute({ ...query, id });
  }
}
