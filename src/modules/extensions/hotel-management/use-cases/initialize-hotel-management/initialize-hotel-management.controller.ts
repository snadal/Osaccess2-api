import {
  Body,
  Controller,
  Param,
  Post,
  Request,
  Version,
} from '@nestjs/common';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { InitializeHotelManagementDto } from './initialize-hotel-management.dto';
import { InitializeHotelManagementUseCase } from './initialize-hotel-management.use-case';

@SwaggerDecorator('Extensions - Hotel Management')
@Controller()
export class InitializeHotelManagementController {
  constructor(
    private readonly initializeHotelManagementUseCase: InitializeHotelManagementUseCase,
  ) {}

  @Version('1')
  @Post('extensions/hotel-management/reservation/:id/method')
  async initializeHotelManagement(
    @Request() req: any,
    @Param('id') id: number,
    @Body()
    initializeHotelManagementDto: InitializeHotelManagementDto,
  ): Promise<any> {
    initializeHotelManagementDto.userCreatorId = req.user.id;
    return await this.initializeHotelManagementUseCase.execute(
      initializeHotelManagementDto,
    );
  }
}
