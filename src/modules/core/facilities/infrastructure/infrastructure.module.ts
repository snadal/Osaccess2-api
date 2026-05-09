import { Module } from '@nestjs/common';

import { BuildingsModule } from './buildings/buildings.module';
import { FloorsModule } from './floors/floors.module';
import { LockSlotsModule } from './lock-slots/lock-slots.module';
import { SpaceGroupsModule } from './space-groups/space-groups.module';
import { SpaceTagsModule } from './space-tags/space-tags.module';
import { SpacesModule } from './spaces/spaces.module';
import { SubSpacesModule } from './sub-spaces/sub-spaces.module';

@Module({
  imports: [
    BuildingsModule,
    FloorsModule,
    LockSlotsModule,
    SpacesModule,
    SpaceGroupsModule,
    SpaceTagsModule,
    SubSpacesModule,
  ],
  exports: [
    BuildingsModule,
    FloorsModule,
    LockSlotsModule,
    SpacesModule,
    SpaceGroupsModule,
    SpaceTagsModule,
    SubSpacesModule,
  ],
})
export class InfrastructureModule {}
