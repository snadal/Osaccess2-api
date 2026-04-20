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

import { StaffManagementDeleteAccessCredentialUseCase } from './staff-management-delete-access-credential.use-case';

@SwaggerDecorator('Extensions - Staff Management')
@Controller()
export class StaffManagementDeleteAccessCredentialController {
  constructor(
    private readonly staffManagementDeleteAccessCredentialUseCase: StaffManagementDeleteAccessCredentialUseCase,
  ) {}

  @Delete('extensions/staff-management/access-credentials/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete staff management access-credential by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteAccessCredentialById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    return await this.staffManagementDeleteAccessCredentialUseCase.execute({
      id,
    });
  }
}
