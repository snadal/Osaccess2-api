import { Controller, Get, Query, Version } from '@nestjs/common';
import { USER_ENTITY_ROLE_ENUM } from 'src/lib/constants/entity-enum.constant';
import { GetOmnilockCardListDto } from 'src/modules/integrations/omnilock/card/queries/get-omnilock-card-list/get-omnilock-card-list.dto';
import { GetOmnilockCardListUseCase } from 'src/modules/integrations/omnilock/card/queries/get-omnilock-card-list/get-omnilock-card-list.use-case';
import { Roles } from 'src/shared/auth/decorators/roles.decorator';
import { SwaggerDecorator } from 'src/shared/common/decorators/swagger.decorator';

import { GetOmnilockCardListResponseData } from '../../../common/omnilock-build-response';

@SwaggerDecorator('Integrations - Omnilock - Card')
@Controller()
export class GetOmnilockCardListController {
  constructor(
    private readonly getOmnilockCardListUseCase: GetOmnilockCardListUseCase,
  ) {}

  @Roles(USER_ENTITY_ROLE_ENUM.ANY)
  @Get('integrations/omnilock/card/list')
  @Version('1')
  async getCardList(
    @Query() getOmnilockCardListDto: GetOmnilockCardListDto,
  ): Promise<{ data: GetOmnilockCardListResponseData }> {
    return this.getOmnilockCardListUseCase.execute(getOmnilockCardListDto);
  }
}
