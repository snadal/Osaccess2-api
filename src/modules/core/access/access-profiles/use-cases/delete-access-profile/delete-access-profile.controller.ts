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
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

import { DeleteAccessProfileDto } from './delete-access-profile.dto';
import { DeleteAccessProfileUseCase } from './delete-access-profile.use-case';

@SwaggerDecorator('Core - AccessProfiles')
@Controller()
export class DeleteAccessProfileController {
  constructor(
    private readonly deleteAccessProfileUseCase: DeleteAccessProfileUseCase,
  ) {}

  @Delete('access-profiles/:id')
  @Version('1')
  @RequireRights('staff.accessProfiles.delete')
  @ApiOperation({
    summary: 'Delete access-profile by ID',
  })
  @HttpCode(HttpStatus.OK)
  async deleteAccessProfileById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteAccessProfileDto: DeleteAccessProfileDto = { id };
    return await this.deleteAccessProfileUseCase.execute(
      deleteAccessProfileDto,
    );
  }
}
