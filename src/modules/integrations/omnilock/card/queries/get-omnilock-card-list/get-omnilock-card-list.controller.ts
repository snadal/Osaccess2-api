import { Controller, Get, Query } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { SwaggerDecorator } from 'src/lib/utils/swagger/swagger.decorator';
import { Roles } from 'src/modules/extension/auth/decorators/roles.decorator';
import { GetOmnilockCardListDto } from 'src/modules/integrations/omnilock/card/queries/get-omnilock-card-list/get-omnilock-card-list.dto';
import { GetOmnilockCardListUseCase } from 'src/modules/integrations/omnilock/card/queries/get-omnilock-card-list/get-omnilock-card-list.use-case';

import { GetOmnilockCardListResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Card')
@Controller()
export class GetOmnilockCardListController {
  constructor(
    private readonly getOmnilockCardListUseCase: GetOmnilockCardListUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('v1/integrations/omnilock/card/list')
  async getCardList(
    @Query() getOmnilockCardListDto: GetOmnilockCardListDto,
  ): Promise<{ data: GetOmnilockCardListResponseData }> {
    return this.getOmnilockCardListUseCase.execute(getOmnilockCardListDto);
  }
}
