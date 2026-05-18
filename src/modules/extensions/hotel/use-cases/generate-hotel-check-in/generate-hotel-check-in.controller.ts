import { Body, Controller, Post, Request, Version } from '@nestjs/common';
import { GenerateHotelCheckInDto } from 'src/modules/extensions/hotel/use-cases/generate-hotel-check-in/generate-hotel-check-in.dto';
import { GenerateHotelCheckInUseCase } from 'src/modules/extensions/hotel/use-cases/generate-hotel-check-in/generate-hotel-check-in.use-case';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

@SwaggerDecorator('Extensions - Hotel')
@Controller()
export class GenerateHotelCheckInController {
  constructor(
    private readonly generateHotelCheckInUseCase: GenerateHotelCheckInUseCase,
  ) {}

  @Version('1')
  @RequireRights('hotel.checkin.create')
  @Post('extensions/hotel/check-in')
  async generateHotelCheckIn(
    @Request() req: any,
    @Body()
    generateHotelCheckInDto: GenerateHotelCheckInDto,
  ): Promise<any> {
    generateHotelCheckInDto.userCreatorId = req.user.id;
    return await this.generateHotelCheckInUseCase.execute(
      generateHotelCheckInDto,
    );
  }
}
