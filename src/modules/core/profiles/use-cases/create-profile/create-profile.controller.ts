import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { Profile } from '../../entities/profile.entity';
import { CreateProfileDto } from './create-profile.dto';
import { CreateProfileUseCase } from './create-profile.use-case';

@SwaggerDecorator('Core - Profiles')
@Controller()
export class CreateProfileController {
  constructor(private readonly createProfileUseCase: CreateProfileUseCase) {}

  @Post('profiles')
  @Version('1')
  @ApiOperation({
    summary: 'Create a new profile',
  })
  async createProfile(
    @Body() createProfileDto: CreateProfileDto,
  ): Promise<CommonSingleResponseDto<Profile>> {
    return await this.createProfileUseCase.execute(createProfileDto);
  }
}
