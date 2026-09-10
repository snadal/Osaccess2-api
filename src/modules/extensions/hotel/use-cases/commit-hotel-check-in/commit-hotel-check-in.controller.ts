import { Body, Controller, Post, Request, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { CommitHotelCheckInDto } from './commit-hotel-check-in.dto';
import { CommitHotelCheckInUseCase } from './commit-hotel-check-in.use-case';

@SwaggerDecorator('Extensions - Hotel')
@Controller()
export class CommitHotelCheckInController {
  constructor(
    private readonly commitHotelCheckInUseCase: CommitHotelCheckInUseCase,
  ) {}

  @Version('1')
  @RequireRights('hotel.checkin.create')
  @Post('extensions/hotel/check-in/commit')
  @ApiOperation({
    summary:
      'Commit hotel check-in after KEYCARD_OFFLINE encode using prepared UPSM',
  })
  async commit(
    @Request() req: { user: { id: number } },
    @Body() dto: CommitHotelCheckInDto,
  ): Promise<any> {
    dto.userCreatorId = req.user.id;
    return this.commitHotelCheckInUseCase.execute(dto);
  }
}
