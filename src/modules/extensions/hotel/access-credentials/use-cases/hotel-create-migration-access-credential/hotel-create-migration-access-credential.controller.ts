import { Body, Controller, Post, Version } from '@nestjs/common';
import { ApiOperation } from '@nestjs/swagger';
import { AccessCredential } from 'src/modules/core/access/access-credentials/entities/access-credential.entity';
import { RequireRights } from 'src/shared/auth/decorators/require-rights.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';
import { CommonSingleResponseDto } from 'src/shared/common/dto';

import { HotelCreateMigrationAccessCredentialDto } from './hotel-create-migration-access-credential.dto';
import { HotelCreateMigrationAccessCredentialUseCase } from './hotel-create-migration-access-credential.use-case';

@SwaggerDecorator('Extensions - Hotel')
@Controller()
export class HotelCreateMigrationAccessCredentialController {
  constructor(
    private readonly hotelCreateMigrationAccessCredentialUseCase: HotelCreateMigrationAccessCredentialUseCase,
  ) {}

  @Post('extensions/hotel/access-credentials/migration')
  @Version('1')
  @RequireRights('hotel.checkin.create')
  @ApiOperation({
    summary:
      'Create hotel KEYCARD_OFFLINE credential from OSA1 migrated keyResult (xmldata)',
  })
  async createMigrationAccessCredential(
    @Body() dto: HotelCreateMigrationAccessCredentialDto,
  ): Promise<CommonSingleResponseDto<AccessCredential>> {
    return await this.hotelCreateMigrationAccessCredentialUseCase.execute(dto);
  }
}
