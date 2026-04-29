import { Module } from '@nestjs/common';

import { BuildingsModule } from './buildings/buildings.module';
import { CardReadersModule } from './card-readers/card-readers.module';
import { FloorsModule } from './floors/floors.module';
import { GatewaySlotsModule } from './gateway-slots/gateway-slots.module';
import { GatewaysModule } from './gateways/gateways.module';
import { LockSlotsModule } from './lock-slots/lock-slots.module';
import { LocksModule } from './locks/locks.module';
import { SpaceGroupsModule } from './space-groups/space-groups.module';
import { SpaceTagsModule } from './space-tags/space-tags.module';
import { SpacesModule } from './spaces/spaces.module';
import { SubSpacesModule } from './sub-spaces/sub-spaces.module';

@Module({
  imports: [
    BuildingsModule,
    CardReadersModule,
    FloorsModule,
    GatewaysModule,
    GatewaySlotsModule,
    LocksModule,
    LockSlotsModule,
    SpacesModule,
    SpaceGroupsModule,
    SpaceTagsModule,
    SubSpacesModule,
  ],
  exports: [
    BuildingsModule,
    CardReadersModule,
    FloorsModule,
    GatewaysModule,
    GatewaySlotsModule,
    LocksModule,
    LockSlotsModule,
    SpacesModule,
    SpaceGroupsModule,
    SpaceTagsModule,
    SubSpacesModule,
  ],
})
export class FacilitiesModule {}
