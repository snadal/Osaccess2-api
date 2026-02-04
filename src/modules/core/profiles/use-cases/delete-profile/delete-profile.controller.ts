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

import { DeleteProfileDto } from './delete-profile.dto';
import { DeleteProfileUseCase } from './delete-profile.use-case';

@SwaggerDecorator('Core - Profiles')
@Controller()
export class DeleteProfileController {
  constructor(private readonly deleteProfileUseCase: DeleteProfileUseCase) {}

  @Delete('profiles/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Delete profile by ID',
  })
  @HttpCode(HttpStatus.OK)
  async deleteProfileById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CommonDeleteResponseDto> {
    const deleteProfileDto: DeleteProfileDto = { id };
    return await this.deleteProfileUseCase.execute(deleteProfileDto);
  }
}
