import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { Public } from 'src/shared/auth/decorators';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { PostHotelManagementRemoteOpeningDto } from './post-hotel-management-remote-opening.dto';
import { PostHotelManagementRemoteOpeningUseCase } from './post-hotel-management-remote-opening.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class PostHotelManagementRemoteOpeningController {
  constructor(
    private readonly postHotelManagementRemoteOpeningUseCase: PostHotelManagementRemoteOpeningUseCase,
  ) {}

  @Public()
  @Version('1')
  @Post('extensions/hotel-management/remote-opening')
  @ApiOperation({
    summary:
      'Guest remote opening by reservation code and lock slot ID (public)',
  })
  async postHotelManagementRemoteOpening(
    @Body() dto: PostHotelManagementRemoteOpeningDto,
  ): Promise<any> {
    return this.postHotelManagementRemoteOpeningUseCase.execute(dto);
  }
}
