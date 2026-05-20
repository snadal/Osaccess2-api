import { Module } from '@nestjs/common';
import { OmnilockCardsModule } from 'src/modules/integrations/omnilock/modules/cards/omnilock-cards.module';
import { OmnilockSharedModule } from 'src/modules/integrations/omnilock/shared/omnilock-shared.module';

import { UpkeyCreateOmnilockCardController } from './use-cases/upkey-create-omnilock-card/upkey-create-omnilock-card.controller';
import { UpkeyCreateOmnilockCardUseCase } from './use-cases/upkey-create-omnilock-card/upkey-create-omnilock-card.use-case';
import { UpkeyDeleteOmnilockCardController } from './use-cases/upkey-delete-omnilock-card/upkey-delete-omnilock-card.controller';
import { UpkeyDeleteOmnilockCardUseCase } from './use-cases/upkey-delete-omnilock-card/upkey-delete-omnilock-card.use-case';
import { UpkeyListOmnilockCardsController } from './use-cases/upkey-list-omnilock-cards/upkey-list-omnilock-cards.controller';
import { UpkeyListOmnilockCardsUseCase } from './use-cases/upkey-list-omnilock-cards/upkey-list-omnilock-cards.use-case';

@Module({
  imports: [OmnilockSharedModule, OmnilockCardsModule],
  controllers: [
    UpkeyListOmnilockCardsController,
    UpkeyCreateOmnilockCardController,
    UpkeyDeleteOmnilockCardController,
  ],
  providers: [
    UpkeyListOmnilockCardsUseCase,
    UpkeyCreateOmnilockCardUseCase,
    UpkeyDeleteOmnilockCardUseCase,
  ],
  exports: [
    UpkeyListOmnilockCardsUseCase,
    UpkeyCreateOmnilockCardUseCase,
    UpkeyDeleteOmnilockCardUseCase,
  ],
})
export class UpkeyOmnilockCardsModule {}
