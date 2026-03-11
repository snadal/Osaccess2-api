import { User } from 'src/modules/core/users/entities/user.entity';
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

import { Building } from '../../buildings/entities/building.entity';
import { EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM } from '../../extension-settings/entities/extension-settings.entity';
import { Floor } from '../../floors/entities/floor.entity';
import { Space } from '../../spaces/entities/space.entity';
import { SubSpace } from '../../sub-spaces/entities/sub-space.entity';

export enum PROFILE_ENTITY_FIELDS_ENUM {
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

export enum PROFILE_ENTITY_INCLUDE_ENUM {
  USERS = 'users',
  BUILDINGS = 'buildings',
  FLOORS = 'floors',
  SPACES = 'spaces',
  SUB_SPACES = 'subSpaces',
}

@Entity({ name: 'profile' })
export class Profile {
  /* PRIMARY COLUMNS */

  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @Column({ nullable: true })
  deletedAt: Date;

  @Column({ nullable: false, default: true })
  isActive: boolean;

  /* RELATIONS */

  @OneToMany(() => User, user => user.profile)
  users: User[];

  @RelationId((profile: Profile) => profile.users)
  userIds: number[];

  @ManyToMany(() => Building, building => building.profiles)
  @JoinTable({
    name: 'join_profile_zone',
    joinColumn: { name: 'profile_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'zone_id', referencedColumnName: 'id' },
  })
  buildings: Building[];

  @RelationId((profile: Profile) => profile.buildings)
  buildingIds: number[];

  @ManyToMany(() => Floor, floor => floor.profiles)
  @JoinTable({
    name: 'join_profile_floor',
    joinColumn: { name: 'profile_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'floor_id', referencedColumnName: 'id' },
  })
  floors: Floor[];

  @RelationId((profile: Profile) => profile.floors)
  floorIds: number[];

  @ManyToMany(() => Space, space => space.profiles)
  @JoinTable({
    name: 'join_profile_space',
    joinColumn: { name: 'profile_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'space_id', referencedColumnName: 'id' },
  })
  spaces: Space[];

  @RelationId((profile: Profile) => profile.spaces)
  spaceIds: number[];

  @ManyToMany(() => SubSpace, subSpace => subSpace.profiles)
  @JoinTable({
    name: 'join_profile_sub_space',
    joinColumn: { name: 'profile_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'sub_space_id', referencedColumnName: 'id' },
  })
  subSpaces: SubSpace[];

  @RelationId((profile: Profile) => profile.subSpaces)
  subSpaceIds: number[];

  /* PROPERTIES */

  @Column({ nullable: true })
  extension: EXTENSION_SETTINGS_MANAGEMENT_LIST_ENUM;

  @Column({ nullable: false })
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column({ nullable: true })
  validFrom: Date;

  @Column({ nullable: true })
  validTo: Date;
}
