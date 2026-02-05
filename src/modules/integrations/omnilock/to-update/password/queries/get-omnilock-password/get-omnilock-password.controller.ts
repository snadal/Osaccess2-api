import { Controller, Get, Query, Version } from '@nestjs/common';
import { GetOmnilockPasswordDto } from 'src/modules/integrations/omnilock/password/queries/get-omnilock-password/get-omnilock-password.dto';
import { GetOmnilockPasswordUseCase } from 'src/modules/integrations/omnilock/password/queries/get-omnilock-password/get-omnilock-password.use-case';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { OmnilockGetPasswordResponseDto } from 'src/modules/integrations/omnilock/password/queries/get-omnilock-password/get-omnilock-password.dto';

@SwaggerDecorator('Integrations - Omnilock - Password')
@Controller()
export class GetOmnilockPasswordController {
  constructor(
    private readonly getOmnilockPasswordUseCase: GetOmnilockPasswordUseCase,
  ) {}

  @Get('integrations/omnilock/password')
  @Version('1')
  async getOmnilockPassword(
    @Query() getOmnilockPasswordDto: GetOmnilockPasswordDto,
  ): Promise<{ data: OmnilockGetPasswordResponseDto }> {
    return await this.getOmnilockPasswordUseCase.execute(
      getOmnilockPasswordDto,
    );
  }
}
