import { Controller, Post, Query, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { PostOmnilockUserRegisterResponseData } from '../../../common/omnilock-build-response';
import { PostOmnilockUserRegisterDto } from './post-omnilock-user-register.dto';
import { PostOmnilockUserRegisterUseCase } from './post-omnilock-user-register.use-case';

@SwaggerDecorator('Integrations - Omnilock - User')
@Controller()
export class PostOmnilockUserRegisterController {
  constructor(
    private readonly postOmnilockUserRegisterUseCase: PostOmnilockUserRegisterUseCase,
  ) {}

  @Post('integrations/omnilock/user/register')
  @Version('1')
  @ApiOperation({
    summary: 'Register Omnilock user',
  })
  async postOmnilockUserRegister(
    @Query() queryDto: PostOmnilockUserRegisterDto,
  ): Promise<{ data: PostOmnilockUserRegisterResponseData }> {
    return this.postOmnilockUserRegisterUseCase.execute(queryDto);
  }
}
