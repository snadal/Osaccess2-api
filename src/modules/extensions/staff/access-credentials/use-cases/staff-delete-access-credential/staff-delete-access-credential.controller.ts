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

import { StaffDeleteAccessCredentialUseCase } from './staff-delete-access-credential.use-case';

@SwaggerDecorator('Extensions - Staff')
@Controller()
export class StaffDeleteAccessCredentialController {
  constructor(
    private readonly staffDeleteAccessCredentialUseCase: StaffDeleteAccessCredentialUseCase,
  ) {}

  @Delete('extensions/staff/access-credentials/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete staff management access-credential by id',
  })
  @HttpCode(HttpStatus.OK)
  async deleteAccessCredentialById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    return await this.staffDeleteAccessCredentialUseCase.execute({
      id,
    });
  }
}
