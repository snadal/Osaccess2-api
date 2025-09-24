import { Controller, Get, Query } from '@nestjs/common';
import { GetOmnilockCardListUseCase } from './get-omnilock-card-list.use-case';
import { GetOmnilockCardListDto } from './get-omnilock-card-list.dto';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/enum.constant';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';

@SwaggerDecorator('Service - Omnilock - Card')
@Controller()
export class GetOmnilockCardListController {
  constructor(
    private readonly getOmnilockCardListUseCase: GetOmnilockCardListUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/services/omnilock/card/list')
  async getCardList(
    @Query() getOmnilockCardListDto: GetOmnilockCardListDto,
  ): Promise<any> {
    return this.getOmnilockCardListUseCase.execute(getOmnilockCardListDto);
  }
}
