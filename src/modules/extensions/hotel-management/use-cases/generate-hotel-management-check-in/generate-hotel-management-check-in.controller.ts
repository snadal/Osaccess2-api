import { Body, Controller, Post, Request, Version } from '@nestjs/common';
import { GenerateHotelManagementCheckInDto } from 'src/modules/extensions/hotel-management/use-cases/generate-hotel-management-check-in/generate-hotel-management-check-in.dto';
import { GenerateHotelManagementCheckInUseCase } from 'src/modules/extensions/hotel-management/use-cases/generate-hotel-management-check-in/generate-hotel-management-check-in.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class GenerateHotelManagementCheckInController {
  constructor(
    private readonly generateHotelManagementCheckInUseCase: GenerateHotelManagementCheckInUseCase,
  ) {}

  @Version('1')
  @Post('extensions/hotel-management/check-in')
  async generateHotelManagementCheckIn(
    @Request() req: any,
    @Body()
    generateHotelManagementCheckInDto: GenerateHotelManagementCheckInDto,
  ): Promise<any> {
    generateHotelManagementCheckInDto.userCreatorId = req.user.id;
    return await this.generateHotelManagementCheckInUseCase.execute(
      generateHotelManagementCheckInDto,
    );
  }
}
