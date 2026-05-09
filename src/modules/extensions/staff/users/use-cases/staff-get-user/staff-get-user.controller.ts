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

import { StaffGetUserDto } from './staff-get-user.dto';
import { StaffGetUserUseCase } from './staff-get-user.use-case';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffGetUserController {
  constructor(
    private readonly staffGetUserUseCase: StaffGetUserUseCase,
  ) {}

  @Get('extensions/staff/users/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Get staff management user by id',
  })
  async getStaffUserById(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: Omit<StaffGetUserDto, 'id'>,
  ): Promise<CommonSingleResponseDto<User>> {
    return await this.staffGetUserUseCase.execute({ ...query, id });
  }
}
