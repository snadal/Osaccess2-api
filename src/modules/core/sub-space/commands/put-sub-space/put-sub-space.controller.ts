import { Body, Controller, Param, ParseIntPipe, Put } from '@nestjs/common';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { PutSubSpaceUseCase } from './put-sub-space.use-case';
import { Roles } from 'src/modules/core/auth/decorators/roles.decorator';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { PutSubSpaceDto } from './put-sub-space.dto';
import { SubSpace } from '../../entities/sub-space.entity';

@SwaggerDecorator('Core - SubSpace')
@Controller()
export class PutSubSpaceController {
  constructor(private readonly putSubSpaceUseCase: PutSubSpaceUseCase) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Put('v1/sub-spaces/:id')
  async putSubSpaceById(
    @Param('id', ParseIntPipe) id: number,
    @Body() putSubSpaceDto: PutSubSpaceDto,
  ): Promise<SubSpace> {
    putSubSpaceDto.id = id;
    return await this.putSubSpaceUseCase.execute(putSubSpaceDto);
  }
}
