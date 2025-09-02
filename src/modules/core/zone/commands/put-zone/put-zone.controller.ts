import { Body, Controller, Param, ParseIntPipe, Put } from '@nestjs/common';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PutZoneUseCase } from './put-zone.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { PutZoneDto } from './put-zone.dto';
import { Zone } from '../../entities/zone.entity';

@SwaggerDecorator('Core - Zone')
@Controller()
export class PutZoneController {
  constructor(private readonly putZoneUseCase: PutZoneUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('v1/zones/:id')
  async putZoneById(
    @Param('id', ParseIntPipe) id: number,
    @Body() putZoneDto: PutZoneDto,
  ): Promise<Zone> {
    putZoneDto.id = id;
    return await this.putZoneUseCase.execute(putZoneDto);
  }
}
