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
import { User } from 'src/modules/core/iam/users/entities/user.entity';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { StaffUpdateUserDto } from './staff-update-user.dto';
import { StaffUpdateUserUseCase } from './staff-update-user.use-case';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffUpdateUserController {
  constructor(
    private readonly staffUpdateUserUseCase: StaffUpdateUserUseCase,
  ) {}

  @Put('extensions/staff/users/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update staff management user by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateStaffUserById(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: StaffUpdateUserDto,
  ): Promise<CommonSingleResponseDto<User>> {
    dto.id = id;
    return await this.staffUpdateUserUseCase.execute(dto);
  }
}
