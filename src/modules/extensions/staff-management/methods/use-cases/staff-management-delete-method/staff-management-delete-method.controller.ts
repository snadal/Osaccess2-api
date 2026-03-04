import {
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Version,
} from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

import { StaffManagementDeleteMethodUseCase } from './staff-management-delete-method.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementDeleteMethodController {
  constructor(
    private readonly staffManagementDeleteMethodUseCase: StaffManagementDeleteMethodUseCase,
  ) {}

  @Delete('extensions/staff-management/methods/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete staff management method by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteMethodById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    return await this.staffManagementDeleteMethodUseCase.execute({ id });
  }
}
