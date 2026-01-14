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
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonDeleteResponseDto } from 'src/shared/common/dto';

import { DeleteProfileDto } from './delete-profile.dto';
import { DeleteProfileUseCase } from './delete-profile.use-case';

@SwaggerDecorator('Core - Profiles')
@Controller()
export class DeleteProfileController {
  constructor(
    private readonly deleteProfileUseCase: DeleteProfileUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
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
