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
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Profile } from '../../entities/profile.entity';
import { UpdateProfileDto } from './update-profile.dto';
import { UpdateProfileUseCase } from './update-profile.use-case';

@SwaggerDecorator('Core - Profiles')
@Controller()
export class UpdateProfileController {
  constructor(
    private readonly updateProfileUseCase: UpdateProfileUseCase,
  ) {}
  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('profiles/:id')
  @Version('1')
  @ApiOperation({
    summary: 'Update profile by id',
  })
  @HttpCode(HttpStatus.OK)
  async updateProfileById(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProfileDto: UpdateProfileDto,
  ): Promise<CommonSingleResponseDto<Profile>> {
    updateProfileDto.id = id;
    return await this.updateProfileUseCase.execute(updateProfileDto);
  }
}
