import { User } from 'src/modules/core/iam/users/entities/user.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinTable,
  ManyToMany,
  OneToMany,
  PrimaryGeneratedColumn,
  RelationId,
  UpdateDateColumn,
} from 'typeorm';

import { Building } from '../../../facilities/infrastructure/buildings/entities/building.entity';
import { Floor } from '../../../facilities/infrastructure/floors/entities/floor.entity';
import { Space } from '../../../facilities/infrastructure/spaces/entities/space.entity';
import { SubSpace } from '../../../facilities/infrastructure/sub-spaces/entities/sub-space.entity';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from '../../../organization/extension-settings/entities/extension-settings.entity';

export enum ACCESS_PROFILE_ENTITY_FIELDS_ENUM {
  ID = 'id',
  CREATED_AT = 'createdAt',
  UPDATED_AT = 'updatedAt',
  DELETED_AT = 'deletedAt',
  IS_ACTIVE = 'isActive',
  USERS = 'users',
  USER_IDS = 'userIds',
  BUILDINGS = 'buildings',
  BUILDING_IDS = 'buildingIds',
  FLOORS = 'floors',
  FLOOR_IDS = 'floorIds',
  SPACES = 'spaces',
  SPACE_IDS = 'spaceIds',
  SUB_SPACES = 'subSpaces',
  SUB_SPACE_IDS = 'subSpaceIds',
  EXTENSION = 'extension',
  NAME = 'name',
  DESCRIPTION = 'description',
  VALID_FROM = 'validFrom',
  VALID_TO = 'validTo',
}

export enum ACCESS_PROFILE_ENTITY_INCLUDE_ENUM {
  USERS = 'users',
  BUILDINGS = 'buildings',
  FLOORS = 'floors',
  SPACES = 'spaces',
  SUB_SPACES = 'subSpaces',
}

@Entity()
export class AccessProfile {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @Column({ type: 'timestamptz', nullable: true })
  deletedAt: Date;

  @Column({ nullable: false, default: true })
  isActive: boolean;

  /* RELATIONS */

  @OneToMany(() => User, user => user.accessProfile)
  users: User[];

  @RelationId((accessProfile: AccessProfile) => accessProfile.users)
  userIds: number[];

  @ManyToMany(() => Building, building => building.accessProfiles)
  @JoinTable({
    name: 'join_access_access_profile_zone',
    joinColumn: {
      name: 'access_profile_id',
      referencedColumnName: 'id',
    },
    inverseJoinColumn: { name: 'zone_id', referencedColumnName: 'id' },
  })
  buildings: Building[];

  @RelationId((accessProfile: AccessProfile) => accessProfile.buildings)
  buildingIds: number[];

  @ManyToMany(() => Floor, floor => floor.accessProfiles)
  @JoinTable({
    name: 'join_access_access_profile_floor',
    joinColumn: {
      name: 'access_profile_id',
      referencedColumnName: 'id',
    },
    inverseJoinColumn: { name: 'floor_id', referencedColumnName: 'id' },
  })
  floors: Floor[];

  @RelationId((accessProfile: AccessProfile) => accessProfile.floors)
  floorIds: number[];

  @ManyToMany(() => Space, space => space.accessProfiles)
  @JoinTable({
    name: 'join_access_access_profile_space',
    joinColumn: {
      name: 'access_profile_id',
      referencedColumnName: 'id',
    },
    inverseJoinColumn: { name: 'space_id', referencedColumnName: 'id' },
  })
  spaces: Space[];

  @RelationId((accessProfile: AccessProfile) => accessProfile.spaces)
  spaceIds: number[];

  @ManyToMany(() => SubSpace, subSpace => subSpace.accessProfiles)
  @JoinTable({
    name: 'join_access_access_profile_sub_space',
    joinColumn: {
      name: 'access_profile_id',
      referencedColumnName: 'id',
    },
    inverseJoinColumn: { name: 'sub_space_id', referencedColumnName: 'id' },
  })
  subSpaces: SubSpace[];

  @RelationId((accessProfile: AccessProfile) => accessProfile.subSpaces)
  subSpaceIds: number[];

  /* PROPERTIES */

  @Column({ nullable: true })
  extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM;

  @Column({ nullable: false })
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column({ type: 'timestamptz', nullable: true })
  validFrom: Date;

  @Column({ type: 'timestamptz', nullable: true })
  validTo: Date;
}
