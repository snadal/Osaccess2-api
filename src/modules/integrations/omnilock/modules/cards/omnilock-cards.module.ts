import { Module } from '@nestjs/common';

import { OmnilockSharedModule } from '../../shared/omnilock-shared.module';
// import { OmnilockCreateCardController } from './use-cases/omnilock-create-card/omnilock-create-card.controller';
import { OmnilockCreateCardUseCase } from './use-cases/omnilock-create-card/omnilock-create-card.use-case';
// import { OmnilockDeleteCardController } from './use-cases/omnilock-delete-card/omnilock-delete-card.controller';
import { OmnilockDeleteCardUseCase } from './use-cases/omnilock-delete-card/omnilock-delete-card.use-case';
// import { OmnilockListCardsController } from './use-cases/omnilock-list-cards/omnilock-list-cards.controller';
import { OmnilockListCardsUseCase } from './use-cases/omnilock-list-cards/omnilock-list-cards.use-case';

@Module({
  imports: [OmnilockSharedModule],
  // controllers: [
  //   OmnilockListCardsController,
  //   OmnilockDeleteCardController,
  //   OmnilockCreateCardController,
  // ],
  controllers: [],
  providers: [
    OmnilockListCardsUseCase,
    OmnilockDeleteCardUseCase,
    OmnilockCreateCardUseCase,
  ],
  exports: [
    OmnilockListCardsUseCase,
    OmnilockDeleteCardUseCase,
    OmnilockCreateCardUseCase,
  ],
})
export class OmnilockCardsModule {}
